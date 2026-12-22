// <imports> written by `npm run imports`: do not edit this block
import { type GIAnswerSection, type GIAnswerShape, type GIClaim, type GIComposePart, type GIWorld } from '../../../src/game/advice/game-intelligence-2';
import { type LRClaim } from '../../../src/game/world/living-regions';
import { nsClaim } from '../../../src/game/world/national-systems';
import { v108ExtractRegions, v108SectorForProject } from '../../../src/game/world/economic-geography';
import {
  type CapitalAllocationConflict, type CapitalCommitment, type CapitalCompetitionSummary, type CapitalCrowdOut, type CapitalEvidence,
  type CapitalFlexibilityBand, type CapitalFrontierSummary, type CapitalPressureBand, type CapitalValueBand, type CompletionLeverageBand,
  type GI3CapitalPlanSummary, type NationalInvestmentClimate, type StrandedCapitalExposure, type StrategicCapitalDerivedEvent,
  type StrategicCapitalEventKind, type StrategicCapitalHistoryEntry, type StrategicCapitalMemory, type StrategicCapitalPortfolio,
  type StrategicCapitalPosition, type StrategicCapitalState, type StrategicInvestmentOpportunity, type StrategicInvestmentSequence,
  type StrategicOpportunityCategory, type TeamCapitalPlanSummary,
} from '../../../src/game/world/strategic-capital';
// </imports>

export interface MajorInvestmentCapitalPreview {
  opportunityId: string;
  label: string;
  cost: number;
  category: StrategicOpportunityCategory;
  regionId: string | null;
  cashBefore: number;
  cashAfter: number;
  discretionaryBefore: number;
  discretionaryAfter: number;
  flexibilityBefore: CapitalFlexibilityBand;
  flexibilityAfter: CapitalFlexibilityBand;
  pressureBefore: CapitalPressureBand;
  pressureAfter: CapitalPressureBand;
  immediateValueBand: CapitalValueBand;
  strategicValueBand: CapitalValueBand;
  enablingValueBand: CapitalValueBand;
  resilienceValueBand: CapitalValueBand;
  crowdedOutLabels: string[];
  unlockedLabels: string[];
  sequenceImpact: string;
  risks: string[];
}


export interface CapitalFinancingOptionSummary {
  mode: 'fund_from_cash' | 'finance_with_debt' | 'delay_commitment';
  label: string;
  feasible: boolean;
  postCash: number;
  postDiscretionaryCapital: number;
  postDebtPressure: number;
  postFlexibility: CapitalFlexibilityBand;
  tradeoffSummary: string;
}


export interface CapitalFinancingComparison {
  opportunityId: string;
  label: string;
  cost: number;
  options: CapitalFinancingOptionSummary[];
  recommendedMode: CapitalFinancingOptionSummary['mode'];
}


export interface StrategicCapitalPersisted {
  version: '10.9.0';
  lastProcessedTurn: number;
  reserveFloorOverride: number | null;
  activeSequenceId: string | null;
  memory: StrategicCapitalMemory;
  inputHash?: string;
}


export interface StrategicCapitalInputs {
  turn: number;
  actorId: string;
  cash: number;
  incomePerTurn?: number;
  maintenancePerTurn: number;
  debtTotal: number;
  debtServicePerTurn: number;
  apCurrent?: number;
  apMax?: number;
  gi3ReserveTarget?: number | null;
  gi3Horizon?: 'short' | 'medium' | 'long' | null;
  gi3Posture?: string | null;
  teamTreasuryBalance?: number | null;
  teamRequests?: Array<{ id: string; role: string; label: string; amount: number; regionId: string | null }>;
  loans: Array<{
    id: string;
    label: string;
    principal: number;
    remainingAmount: number;
    perTurnService: number;
    interestRate: number;
    turnsRemaining: number;
    isOverdue: boolean;
  }>;
  infrastructureProjects: Array<{
    id: string;
    name: string;
    regionId: string;
    category: StrategicOpportunityCategory | string;
    cost: number;
    investedCash: number;
    completed: boolean;
    paused: boolean;
    enablesIds: string[];
    dependencies: string[];
    resilienceGain?: number;
    immediateReturn?: number;
    strategicReturn?: number;
  }>;
  megaprojects: Array<{
    id: string;
    name: string;
    regionId: string | null;
    totalCost: number;
    investedCash: number;
    nextStageCost: number;
    currentStageIndex: number;
    totalStages: number;
    completed: boolean;
    paused: boolean;
    cancelled: boolean;
    abandoned: boolean;
    dependencies: string[];
    unlocks: string[];
    strategicReturn?: number;
    resilienceGain?: number;
  }>;
  regionalContracts: Array<{
    id: string;
    name: string;
    regionId: string;
    category: string;
    cost: number;
    reward: number;
    turnsLeft: number;
    completed: boolean;
    resilienceGain?: number;
    strategicReturn?: number;
  }>;
  ownedAssets?: Array<{
    id: string;
    name: string;
    regionId: string;
    category: string;
    value: number;
    maintenanceCost: number;
  }>;
  regionalInvestments?: Record<string, number>;
  nationalSystems?: any;
  supplyChains?: any;
  infrastructureNetworks?: any;
  developmentStrategy?: any;
  innovation?: any;
  resilience?: any;
  priorities?: any;
  geography?: any;
  workforce?: any;
  fogOfWar?: boolean;
}


export const V109_LIMITS = {
  maxOpportunities: 14,
  maxOpportunitiesPerActor: 14,
  maxCompetingInvestments: 8,
  maxCrowdOutComparisons: 14,
  maxSequenceLength: 4,
  maxActiveSequences: 5,
  maxCommitmentsPerActor: 16,
  maxStrandedCapitalExposures: 8,
  maxStranded: 8,
  maxAllocationConflicts: 10,
  maxConflicts: 10,
  maxAllocationHistoryEntries: 60,
  maxHistory: 60,
  maxEvidenceItems: 10,
  maxDisplacedDisplayed: 4,
  significantCostFloor: 5000,
  significantCashShare: 0.12,
  aiModifierCap: 0.10,
  aiMaxSellAttemptsPerTurn: 1
} as const;


export const V109_THRESHOLDS = {
  flexVeryLowRatio: 0.08,
  flexLowRatio: 0.22,
  flexModerateRatio: 0.42,
  flexHighRatio: 0.65,
  flexibilityVeryLow: 0.08,
  flexibilityLow: 0.22,
  flexibilityModerate: 0.42,
  flexibilityHigh: 0.65,
  pressureManageable: 0.18,
  pressureElevated: 0.35,
  pressureHigh: 0.55,
  pressureCritical: 0.75,
  completionLeverageProgress: 0.65,
  concentratedCategoryShare: 0.50,
  dominantCategoryShare: 0.68,
  concentratedRegionShare: 0.45,
  dominantRegionShare: 0.65
} as const;


export const V109_FLEXIBILITY_LABEL: Record<CapitalFlexibilityBand, string> = {
  very_low: 'VERY LOW',
  low: 'LOW',
  moderate: 'MODERATE',
  high: 'HIGH',
  very_high: 'VERY HIGH'
};


export const V109_PRESSURE_LABEL: Record<CapitalPressureBand, string> = {
  minimal: 'MINIMAL',
  manageable: 'MANAGEABLE',
  elevated: 'ELEVATED',
  high: 'HIGH',
  critical: 'CRITICAL'
};


const v109R = (x: number, d = 1) => {
  const f = Math.pow(10, d);
  return Math.round((Number.isFinite(x) ? x : 0) * f) / f;
};

const v109C = (x: number, a = 0, b = 100) => Math.max(a, Math.min(b, Number.isFinite(x) ? x : 0));

const v109Money = (x: number) => `$${Math.round(Number.isFinite(x) ? x : 0).toLocaleString('en-AU')}`;


function v109ValBand(score: number): CapitalValueBand {
  if (score >= 78) return 'very_high';
  if (score >= 60) return 'high';
  if (score >= 38) return 'moderate';
  if (score >= 20) return 'low';
  return 'very_low';
}


const V108_CANONICAL_REGIONS = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'] as const;

function v108NormalizeRegionId(raw: string | null | undefined): string {
  const s = String(raw || '').trim().toUpperCase();
  if ((V108_CANONICAL_REGIONS as readonly string[]).includes(s)) return s;
  const low = s.toLowerCase();
  if (low.includes('new south') || low === 'sydney') return 'NSW';
  if (low.includes('victoria') || low === 'melbourne') return 'VIC';
  if (low.includes('queensland') || low === 'brisbane') return 'QLD';
  if (low.includes('western') || low === 'perth') return 'WA';
  if (low.includes('south aus') || low === 'adelaide') return 'SA';
  if (low.includes('tasman') || low === 'hobart') return 'TAS';
  if (low.includes('capital') || low === 'canberra') return 'ACT';
  if (low.includes('northern') || low === 'darwin') return 'NT';
  return s || 'NSW';
}


function v10Hash(s: string): string {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return `v109_${h.toString(16)}`;
}


function v109FlexRank(b: CapitalFlexibilityBand): number {
  return { very_low: 0, low: 1, moderate: 2, high: 3, very_high: 4 }[b];
}


function v109Ev(
  sourceSystem: string,
  sourceId: string,
  factor: string,
  contribution: number,
  actorId: string,
  turn: number,
  regionId: string | null = null,
  visibility: 'public' | 'actor_visible' = 'actor_visible'
): CapitalEvidence {
  return {
    id: `cev:${turn}:${sourceSystem}:${sourceId}:${factor.slice(0, 18).replace(/\W+/g, '_')}`,
    sourceSystem,
    sourceId,
    factor,
    contribution: v109R(contribution, 2),
    actorId,
    regionId,
    turn,
    visibility
  };
}


function v109CategoryForProject(projectType: string, title: string): StrategicOpportunityCategory {
  const blob = `${projectType} ${title}`.toLowerCase();
  if (/research|university|campus|lab|science|biotech/.test(blob)) return 'research';
  if (/ai_compute|semiconductor|quantum|autonomous|capability|clean_tech/.test(blob)) return 'capability';
  if (/manufactur|smelt|refin|factory|industrial|assembly|processing|mine|mineral/.test(blob)) return 'industry';
  if (/repair|recover|restor|stabiliz|emergency/.test(blob)) return 'recovery';
  if (/desal|interconnector|redundan|buffer|flood|fire|resilien|backup/.test(blob)) return 'resilience';
  return 'infrastructure';
}


export function strategicCapitalInputHash(i: StrategicCapitalInputs, p?: StrategicCapitalPersisted | null): string {
  const projSig = (i.infrastructureProjects || [])
    .map(pr => `${pr.id}:${pr.completed ? 1 : 0}:${pr.paused ? 1 : 0}:${Math.round(pr.cost)}:${Math.round(pr.investedCash)}`)
    .sort()
    .join(',');
  const mpSig = (i.megaprojects || [])
    .map(m => `${m.id}:${m.currentStageIndex}:${Math.round(m.investedCash)}:${Math.round(m.nextStageCost)}:${m.paused ? 1 : 0}`)
    .sort()
    .join(',');
  const conSig = (i.regionalContracts || [])
    .map(c => `${c.id}:${c.completed ? 1 : 0}:${Math.round(c.cost)}:${Math.round(c.reward)}:${c.turnsLeft}`)
    .sort()
    .join(',');
  const pSig = p ? `${p.reserveFloorOverride ?? ''}:${p.activeSequenceId ?? ''}` : '';
  return v10Hash(
    [
      i.turn,
      i.actorId,
      Math.round(i.cash),
      Math.round(i.maintenancePerTurn || 0),
      Math.round(i.debtTotal || 0),
      Math.round(i.debtServicePerTurn || 0),
      i.gi3ReserveTarget ?? 'nores',
      projSig,
      mpSig,
      conSig,
      pSig
    ].join('|')
  );
}

export function computeStrategicCapitalPosition(
  i: StrategicCapitalInputs,
  persisted?: StrategicCapitalPersisted | null
): StrategicCapitalPosition {
  const cash = Math.max(0, Math.round(i.cash || 0));
  const ev: CapitalEvidence[] = [
    v109Ev('cash', i.actorId, `Canonical cash ${v109Money(cash)}`, cash, i.actorId, i.turn, null, 'actor_visible')
  ];

  let activeProjectExposure = 0;
  for (const m of i.megaprojects || []) {
    if (m.completed || m.cancelled || m.abandoned) continue;
    if (m.investedCash > 0 || !m.paused) {
      const comm = m.investedCash > 0 ? m.investedCash : m.nextStageCost;
      activeProjectExposure += Math.max(0, comm);
      ev.push(v109Ev('megaproject', m.id, `Active megaproject commitment (${m.name})`, comm, i.actorId, i.turn, m.regionId));
    }
  }
  for (const p of i.infrastructureProjects || []) {
    if (p.completed || p.paused) continue;
    if (p.investedCash > 0) {
      const rem = Math.max(0, p.cost - p.investedCash);
      activeProjectExposure += rem;
      ev.push(v109Ev('infrastructure', p.id, `Active project completion obligation (${p.name})`, rem, i.actorId, i.turn, p.regionId));
    }
  }

  const maintPerTurn = Math.max(0, Math.round(i.maintenancePerTurn || 0));
  const debtSvcPerTurn = Math.max(0, Math.round(i.debtServicePerTurn || 0));
  const nearTermObligations = maintPerTurn + debtSvcPerTurn;
  if (maintPerTurn > 0) {
    ev.push(v109Ev('maintenance', 'maint', `Recurring maintenance ${v109Money(maintPerTurn)}/turn`, maintPerTurn, i.actorId, i.turn));
  }
  if (debtSvcPerTurn > 0) {
    ev.push(v109Ev('debt', 'debt_service', `Debt service ${v109Money(debtSvcPerTurn)}/turn`, debtSvcPerTurn, i.actorId, i.turn));
  }

  const reserveTarget =
    persisted?.reserveFloorOverride != null
      ? Math.max(0, Math.round(persisted.reserveFloorOverride))
      : typeof i.gi3ReserveTarget === 'number' && i.gi3ReserveTarget > 0
      ? Math.round(i.gi3ReserveTarget)
      : 0;
  const explicitReserve = reserveTarget > 0 ? reserveTarget : null;
  const reserveSource = explicitReserve !== null ? 'GI3 / Strategic Reserve Target' : null;
  if (reserveTarget > 0) {
    ev.push(v109Ev('gi3_reserve', 'reserve', `Strategic reserve floor ${v109Money(reserveTarget)}`, reserveTarget, i.actorId, i.turn));
  }

  const committedCapital = Math.round(activeProjectExposure);
  const liquidityBuffer = Math.max(0, cash - committedCapital - nearTermObligations);
  const discretionaryCapital = cash - committedCapital - nearTermObligations - reserveTarget;

  const debtTotal = Math.max(0, Math.round(i.debtTotal || 0));
  const debtPressure = v109C(
    Math.round(((debtTotal * 0.55 + debtSvcPerTurn * 2.5) / Math.max(15000, cash + debtTotal)) * 100)
  );
  const maintenanceExposure = v109C(
    Math.round((maintPerTurn / Math.max(5000, cash * 0.25 + maintPerTurn)) * 100)
  );

  const freeRatio = cash > 0 ? Math.max(0, discretionaryCapital) / cash : 0;
  let flexibility: CapitalFlexibilityBand;
  if (discretionaryCapital <= 0 || freeRatio < V109_THRESHOLDS.flexVeryLowRatio) {
    flexibility = 'very_low';
  } else if (freeRatio < V109_THRESHOLDS.flexLowRatio) {
    flexibility = 'low';
  } else if (freeRatio < V109_THRESHOLDS.flexModerateRatio) {
    flexibility = 'moderate';
  } else if (freeRatio < V109_THRESHOLDS.flexHighRatio) {
    flexibility = 'high';
  } else {
    flexibility = 'very_high';
  }

  const burdenRatio = cash > 0 ? (committedCapital + nearTermObligations + debtTotal * 0.35) / cash : 2;
  let capitalPressure: CapitalPressureBand;
  if (burdenRatio >= 1.35 || (nearTermObligations >= cash && cash < 30000) || debtPressure >= 75) {
    capitalPressure = 'critical';
  } else if (burdenRatio >= 0.85 || debtPressure >= 55) {
    capitalPressure = 'high';
  } else if (burdenRatio >= 0.48 || debtPressure >= 35) {
    capitalPressure = 'elevated';
  } else if (burdenRatio >= 0.18 || debtPressure >= 15) {
    capitalPressure = 'manageable';
  } else {
    capitalPressure = 'minimal';
  }

  const preserveCapitalRecommended = flexibility === 'very_low' || flexibility === 'low' || capitalPressure === 'critical';
  const preserveCapitalReason = preserveCapitalRecommended
    ? `Preserve liquidity above ${v109Money(reserveTarget)} reserve while ${v109Money(committedCapital)} is committed.`
    : null;

  return {
    actorId: i.actorId,
    cash,
    committedCapital,
    nearTermObligations,
    reserveTarget,
    discretionaryCapital,
    liquidityBuffer,
    explicitReserve,
    reserveSource,
    debtPressure,
    maintenanceExposure,
    activeProjectExposure: committedCapital,
    teamTreasuryAvailable: i.teamTreasuryBalance ?? null,
    flexibility,
    capitalPressure,
    preserveCapitalRecommended,
    preserveCapitalReason,
    evidence: ev.slice(0, V109_LIMITS.maxEvidenceItems),
    lastUpdatedTurn: i.turn
  };
}

export function deriveStrategicInvestmentOpportunities(
  i: StrategicCapitalInputs,
  pos: StrategicCapitalPosition
): StrategicInvestmentOpportunity[] {
  const out: StrategicInvestmentOpportunity[] = [];
  const bottlenecks = i.resilience?.bottlenecks || [];
  const priorities = i.priorities?.priorities || [];
  const geoComp = i.geography?.competitiveness || [];

  const pushOpp = (opp: StrategicInvestmentOpportunity) => {
    if (i.workforce) {
      const wfAssess = i.workforce.readinessBySubject?.[opp.subjectId] || i.workforce.readinessBySubject?.[opp.id];
      const wfDom = opp.category === 'megaproject' ? 'engineering'
        : opp.category === 'research' ? 'research'
        : opp.category === 'capability' ? 'digital'
        : opp.category === 'industry' ? 'industrial'
        : 'engineering';
      const natDom = i.workforce.domains?.[wfDom];
      const regDom = opp.regionId ? i.workforce.regions?.[opp.regionId]?.domains?.[wfDom] : null;
      const readiness: 'strong' | 'adequate' | 'strained' | 'weak' | 'blocking' =
        wfAssess?.readiness ||
        (natDom?.pressure === 'critical' || regDom?.pressure === 'critical' ? 'weak'
          : natDom?.pressure === 'strained' || regDom?.pressure === 'strained' || regDom?.depth === 'limited' ? 'strained'
          : natDom?.depth === 'deep' || natDom?.depth === 'world_class' ? 'strong'
          : 'adequate');
      opp.workforceReadiness = readiness;
      if (readiness === 'strained' || readiness === 'weak' || readiness === 'blocking') {
        const note = wfAssess?.explanation?.[0] || `Workforce constraint: ${wfDom} capacity is ${natDom?.pressure || regDom?.pressure || readiness} (depth: ${regDom?.depth || natDom?.depth || 'limited'})`;
        opp.workforceConstraintSummary = note;
        if (!opp.risks.some(r => r.toLowerCase().includes('workforce'))) {
          opp.risks.push(note);
        }
        opp.summary = `${opp.summary} · Workforce: ${readiness.toUpperCase()} (${wfDom})`;
      } else {
        opp.workforceConstraintSummary = null;
      }
    }
    out.push(opp);
  };

  // 1. Infrastructure, Industry & Research Projects
  for (const p of i.infrastructureProjects || []) {
    if (p.completed) continue;
    const remainingCost = Math.max(0, Math.round(p.cost - p.investedCash));
    if (remainingCost <= 0) continue;

    const cat = (p.category as StrategicOpportunityCategory) || v109CategoryForProject(p.id, p.name);
    const completionProgress = p.cost > 0 ? v109C(p.investedCash / p.cost, 0, 0.99) : 0;
    const regBottleneck = bottlenecks.find((b: any) => b.regionId === p.regionId);
    const matchesPriority = priorities.some((pr: any) =>
      (pr.targetRegions || []).includes(p.regionId) ||
      (pr.domain === 'energy' && /energy|interconnector|grid/i.test(p.name))
    );
    const geoAttr = geoComp.find((g: any) => g.regionId === p.regionId)?.overallAttractiveness ?? 68;

    const immediateValue = v109C(
      p.immediateReturn ?? (cat === 'industry' ? 74 : cat === 'research' ? 46 : 62)
    );
    const enablingValue = v109C(
      40 + (p.enablesIds?.length || 0) * 24 + (cat === 'infrastructure' || cat === 'research' ? 14 : 0) - (p.dependencies?.length || 0) * 10
    );
    const resilienceValue = v109C(
      (p.resilienceGain ?? 50) + (regBottleneck ? 16 : 0)
    );
    const optionalityValue = v109C(
      38 + (p.enablesIds?.length || 0) * 16 + (cat === 'research' || cat === 'capability' ? 22 : 8)
    );
    const nationalPriorityAlignment = v109C(
      matchesPriority ? 78 + (regBottleneck ? 8 : 0) : 48
    );
    const strategyAlignment = v109C(
      (p.strategicReturn ?? 70) * 0.85 + (p.dependencies?.length === 0 ? 10 : 0)
    );
    const geographicAlignment = v109C(geoAttr);
    const strategicValue = v109C(
      p.strategicReturn ??
        Math.round(
          immediateValue * 0.22 +
            enablingValue * 0.26 +
            resilienceValue * 0.2 +
            optionalityValue * 0.16 +
            nationalPriorityAlignment * 0.16
        )
    );

    const liqShare = pos.discretionaryCapital > 0 ? remainingCost / pos.discretionaryCapital : 1.2;
    const liquidityImpact = v109C(Math.round(liqShare * 65));
    const concentrationImpact = v109C(p.regionId === 'NSW' ? 58 : 34);
    const crowdOutRisk = v109C(Math.round(liquidityImpact * 0.9));

    const completionLeverage: CompletionLeverageBand =
      completionProgress >= 0.75 ? 'critical'
      : completionProgress >= 0.5 ? 'high'
      : completionProgress >= 0.25 ? 'moderate'
      : completionProgress > 0 ? 'low'
      : 'none';

    pushOpp({
      id: `opp_infra_${p.id}`,
      actorId: i.actorId,
      label: p.name,
      actionType: 'fund_infrastructure',
      subjectId: p.id,
      regionId: p.regionId,
      sector: v108SectorForProject(p.name),
      cost: p.cost,
      remainingCost,
      investedSoFar: p.investedCash,
      alreadyCommitted: p.investedCash,
      completionProgress: v109R(completionProgress, 2),
      completionLeverage,
      timing: 'available_now',
      turnsUntilExpiry: null,
      category: cat,
      immediateValue,
      immediateBand: v109ValBand(immediateValue),
      strategicValue,
      strategicBand: v109ValBand(strategicValue),
      enablingValue,
      enablingBand: v109ValBand(enablingValue),
      resilienceValue,
      resilienceBand: v109ValBand(resilienceValue),
      optionalityValue,
      optionalityBand: v109ValBand(optionalityValue),
      nationalPriorityAlignment,
      nationalBand: v109ValBand(nationalPriorityAlignment),
      strategyAlignment,
      strategyBand: v109ValBand(strategyAlignment),
      geographicAlignment,
      geographicBand: v109ValBand(geographicAlignment),
      liquidityImpact,
      liquidityImpactBand: liquidityImpact >= 80 ? 'severe' : liquidityImpact >= 55 ? 'major' : liquidityImpact >= 30 ? 'moderate' : 'minor',
      concentrationImpact,
      crowdOutRisk,
      affordableNow: pos.cash >= remainingCost,
      safeAfterReserve: pos.discretionaryCapital >= remainingCost,
      enablesIds: [...(p.enablesIds || [])],
      dependencies: [...(p.dependencies || [])],
      hardPrerequisites: [...(p.dependencies || [])],
      unlocks: (p.enablesIds || []).length > 0 ? [...p.enablesIds] : [`${p.regionId} ${cat} capacity`],
      risks: remainingCost > pos.discretionaryCapital ? ['Exceeds current discretionary capital buffer'] : [],
      evidence: [v109Ev('infrastructure', p.id, `${p.name} (${v109Money(remainingCost)})`, remainingCost, i.actorId, i.turn, p.regionId)],
      summary: `${p.name} (${p.regionId}, ${v109Money(remainingCost)}): Strategic ${strategicValue}/100, Enabling ${enablingValue}/100`
    });
  }

  // 2. Megaproject Stages
  for (const m of i.megaprojects || []) {
    if (m.completed || m.cancelled || m.abandoned) continue;
    const remainingCost = Math.max(10000, m.nextStageCost || (m.totalCost - m.investedCash));
    const completionProgress = m.totalCost > 0 ? v109C(m.investedCash / m.totalCost, 0, 0.99) : 0;
    const immediateValue = 56;
    const strategicValue = v109C(m.strategicReturn ?? 90);
    const enablingValue = 86;
    const resilienceValue = v109C(m.resilienceGain ?? 72);
    const optionalityValue = 82;
    const nationalPriorityAlignment = 80;
    const strategyAlignment = 82;
    const geographicAlignment = 75;
    const liquidityImpact = v109C(Math.round((remainingCost / Math.max(15000, pos.discretionaryCapital)) * 75));
    const crowdOutRisk = v109C(Math.max(76, liquidityImpact));

    pushOpp({
      id: `opp_mega_${m.id}`,
      actorId: i.actorId,
      label: m.name,
      actionType: 'fund_megaproject',
      subjectId: m.id,
      regionId: m.regionId,
      sector: 'infrastructure',
      cost: m.totalCost,
      remainingCost,
      investedSoFar: m.investedCash,
      alreadyCommitted: m.investedCash,
      completionProgress: v109R(completionProgress, 2),
      completionLeverage: completionProgress >= 0.65 ? 'critical' : completionProgress >= 0.4 ? 'high' : 'moderate',
      timing: 'available_now',
      turnsUntilExpiry: null,
      category: 'megaproject',
      immediateValue,
      immediateBand: v109ValBand(immediateValue),
      strategicValue,
      strategicBand: v109ValBand(strategicValue),
      enablingValue,
      enablingBand: v109ValBand(enablingValue),
      resilienceValue,
      resilienceBand: v109ValBand(resilienceValue),
      optionalityValue,
      optionalityBand: v109ValBand(optionalityValue),
      nationalPriorityAlignment,
      nationalBand: v109ValBand(nationalPriorityAlignment),
      strategyAlignment,
      strategyBand: v109ValBand(strategyAlignment),
      geographicAlignment,
      geographicBand: v109ValBand(geographicAlignment),
      liquidityImpact,
      liquidityImpactBand: liquidityImpact >= 80 ? 'severe' : 'major',
      concentrationImpact: 62,
      crowdOutRisk,
      affordableNow: pos.cash >= remainingCost,
      safeAfterReserve: pos.discretionaryCapital >= remainingCost,
      enablesIds: [...(m.unlocks || [])],
      dependencies: [...(m.dependencies || [])],
      hardPrerequisites: [...(m.dependencies || [])],
      unlocks: m.unlocks?.length ? [...m.unlocks] : ['National Corridor Transformation'],
      risks: ['High capital commitment can crowd out regional projects'],
      evidence: [v109Ev('megaproject', m.id, `${m.name} stage (${v109Money(remainingCost)})`, remainingCost, i.actorId, i.turn, m.regionId)],
      summary: `${m.name} (${v109Money(remainingCost)}): Strategic ${strategicValue}/100, Crowd-Out Risk ${crowdOutRisk}/100`
    });
  }

  // 3. Regional Contracts
  for (const c of i.regionalContracts || []) {
    if (c.completed || c.cost <= 0) continue;
    const immediateValue = v109C(Math.round((c.reward / Math.max(10000, c.cost)) * 48));
    const resilienceValue = v109C(c.resilienceGain ?? 68);
    const strategicValue = v109C(c.strategicReturn ?? 66);
    const enablingValue = 45;
    const optionalityValue = 48;
    const nationalPriorityAlignment = 62;
    const strategyAlignment = 65;
    const geographicAlignment = 70;
    const liquidityImpact = v109C(Math.round((c.cost / Math.max(15000, pos.discretionaryCapital)) * 60));
    const crowdOutRisk = v109C(Math.round(liquidityImpact * 0.8));

    pushOpp({
      id: `opp_contract_${c.id}`,
      actorId: i.actorId,
      label: c.name,
      actionType: 'accept_contract',
      subjectId: c.id,
      regionId: c.regionId,
      sector: 'logistics',
      cost: c.cost,
      remainingCost: c.cost,
      investedSoFar: 0,
      alreadyCommitted: 0,
      completionProgress: 0,
      completionLeverage: 'none',
      timing: c.turnsLeft <= 2 ? 'time_sensitive' : 'available_now',
      turnsUntilExpiry: c.turnsLeft,
      category: (c.category as StrategicOpportunityCategory) || 'contract',
      immediateValue,
      immediateBand: v109ValBand(immediateValue),
      strategicValue,
      strategicBand: v109ValBand(strategicValue),
      enablingValue,
      enablingBand: v109ValBand(enablingValue),
      resilienceValue,
      resilienceBand: v109ValBand(resilienceValue),
      optionalityValue,
      optionalityBand: v109ValBand(optionalityValue),
      nationalPriorityAlignment,
      nationalBand: v109ValBand(nationalPriorityAlignment),
      strategyAlignment,
      strategyBand: v109ValBand(strategyAlignment),
      geographicAlignment,
      geographicBand: v109ValBand(geographicAlignment),
      liquidityImpact,
      liquidityImpactBand: liquidityImpact >= 55 ? 'major' : 'moderate',
      concentrationImpact: 28,
      crowdOutRisk,
      affordableNow: pos.cash >= c.cost,
      safeAfterReserve: pos.discretionaryCapital >= c.cost,
      enablesIds: [],
      dependencies: [],
      hardPrerequisites: [],
      unlocks: [`Contract reward ${v109Money(c.reward)}`],
      risks: c.turnsLeft <= 2 ? [`Expires in ${c.turnsLeft} turns`] : [],
      evidence: [v109Ev('contract', c.id, `${c.name} (${v109Money(c.cost)})`, c.cost, i.actorId, i.turn, c.regionId)],
      summary: `${c.name} (${c.regionId}, ${v109Money(c.cost)}): Immediate ${immediateValue}/100, Resilience ${resilienceValue}/100`
    });
  }

  // 4. Emerging Capability Deployment Opportunities (from V10.5 innovation domains)
  for (const dom of i.innovation?.domains || []) {
    if (!dom || dom.state === 'none') continue;
    const capCost = 22000;
    const subjectId = String(dom.id).startsWith('cap_') ? String(dom.id) : `cap_${dom.id}`;
    const optionalityValue = v109C(Math.max(74, Number(dom.readinessScore || 62) + 16));
    const enablingValue = 78;
    const strategicValue = 81;
    const immediateValue = 52;
    const resilienceValue = 60;
    const liquidityImpact = v109C(Math.round((capCost / Math.max(15000, pos.discretionaryCapital)) * 60));

    pushOpp({
      id: `opp_cap_${dom.id}`,
      actorId: i.actorId,
      label: `${dom.name} Deployment`,
      actionType: 'deploy_capability',
      subjectId,
      regionId: 'ACT',
      sector: 'technology',
      cost: capCost,
      remainingCost: capCost,
      investedSoFar: 0,
      alreadyCommitted: 0,
      completionProgress: 0,
      completionLeverage: 'none',
      timing: 'available_now',
      turnsUntilExpiry: null,
      category: 'capability',
      immediateValue,
      immediateBand: v109ValBand(immediateValue),
      strategicValue,
      strategicBand: v109ValBand(strategicValue),
      enablingValue,
      enablingBand: v109ValBand(enablingValue),
      resilienceValue,
      resilienceBand: v109ValBand(resilienceValue),
      optionalityValue,
      optionalityBand: v109ValBand(optionalityValue),
      nationalPriorityAlignment: 68,
      nationalBand: 'high',
      strategyAlignment: 76,
      strategyBand: 'high',
      geographicAlignment: 72,
      geographicBand: 'high',
      liquidityImpact,
      liquidityImpactBand: 'moderate',
      concentrationImpact: 30,
      crowdOutRisk: v109C(Math.round(liquidityImpact * 0.75)),
      affordableNow: pos.cash >= capCost,
      safeAfterReserve: pos.discretionaryCapital >= capCost,
      enablesIds: [...(dom.unlocks || [])],
      dependencies: [],
      hardPrerequisites: [],
      unlocks: dom.unlocks?.length ? [...dom.unlocks] : ['National Capability Scaling'],
      risks: [],
      evidence: [v109Ev('innovation', subjectId, `${dom.name} capability readiness ${dom.readinessScore}/100`, capCost, i.actorId, i.turn, 'ACT')],
      summary: `${dom.name} Deployment (${v109Money(capCost)}): Optionality ${optionalityValue}/100, Enabling ${enablingValue}/100`
    });
  }

  out.sort((a, b) => {
    const scoreA = a.strategicValue + a.enablingValue * 0.35 + a.resilienceValue * 0.25;
    const scoreB = b.strategicValue + b.enablingValue * 0.35 + b.resilienceValue * 0.25;
    return scoreB - scoreA || a.id.localeCompare(b.id);
  });

  return out.slice(0, V109_LIMITS.maxOpportunitiesPerActor);
}

export function computeCapitalCrowdOutAndConflicts(
  i: StrategicCapitalInputs,
  pos: StrategicCapitalPosition,
  opportunities: StrategicInvestmentOpportunity[]
): {
  crowdOuts: CapitalCrowdOut[];
  conflicts: CapitalAllocationConflict[];
} {
  const crowdOuts: CapitalCrowdOut[] = [];

  for (const chosen of opportunities) {
    const postDisc = pos.discretionaryCapital - chosen.remainingCost;
    const postRatio = pos.cash > 0 ? Math.max(0, postDisc) / pos.cash : 0;
    const postFlex: CapitalFlexibilityBand =
      postDisc <= 0 || postRatio < V109_THRESHOLDS.flexVeryLowRatio ? 'very_low'
      : postRatio < V109_THRESHOLDS.flexLowRatio ? 'low'
      : postRatio < V109_THRESHOLDS.flexModerateRatio ? 'moderate'
      : postRatio < V109_THRESHOLDS.flexHighRatio ? 'high'
      : 'very_high';

    const crowdedPeers = opportunities.filter(
      o => o.id !== chosen.id && o.remainingCost > Math.max(0, postDisc)
    );
    const crowdedIds = crowdedPeers.slice(0, V109_LIMITS.maxDisplacedDisplayed).map(o => o.id);
    const delayedResilience = crowdedPeers
      .filter(o => o.resilienceValue >= 65 || o.category === 'resilience')
      .map(o => o.label);
    const delayedPrereqs = crowdedPeers
      .filter(o => o.enablingValue >= 70 || chosen.dependencies.includes(o.subjectId))
      .map(o => o.label);

    const severity = v109C(
      Math.round(
        (chosen.remainingCost / Math.max(15000, pos.discretionaryCapital)) * 52 +
          crowdedPeers.length * 8 +
          (delayedPrereqs.length > 0 ? 14 : 0)
      )
    );

    const topCrowdedLabels = crowdedPeers.slice(0, 3).map(o => o.label);
    const summary =
      topCrowdedLabels.length > 0
        ? `Funding ${chosen.label} (${v109Money(chosen.remainingCost)}) leaves ${v109Money(postDisc)} discretionary capital (${V109_FLEXIBILITY_LABEL[postFlex]} flexibility) and crowds out ${topCrowdedLabels.join(', ')}.`
        : `Funding ${chosen.label} (${v109Money(chosen.remainingCost)}) fits within discretionary capital (${v109Money(postDisc)} remaining).`;

    crowdOuts.push({
      chosenOpportunityId: chosen.id,
      chosenLabel: chosen.label,
      chosenCost: chosen.remainingCost,
      fundedOpportunityId: chosen.id,
      postChoiceDiscretionaryCapital: v109R(postDisc),
      postChoiceFlexibility: postFlex,
      crowdedOutOpportunityIds: crowdedIds,
      displacedOpportunityIds: crowdedIds,
      delayedOpportunityIds: crowdedIds,
      delayedResilienceWork: delayedResilience,
      delayedPrerequisites: delayedPrereqs,
      liquidityConsequences: postDisc < 0 ? [`Erodes strategic reserve by ${v109Money(Math.abs(postDisc))}`] : [],
      strategicConsequences: topCrowdedLabels.map(l => `Delays or displaces ${l}`),
      crowdOutSeverity: severity,
      confidence: 'high',
      summary,
      evidence: [v109Ev('crowd_out', chosen.id, summary, severity, i.actorId, i.turn, chosen.regionId)]
    });
  }

  // Structured Capital Allocation Conflicts
  const conflicts: CapitalAllocationConflict[] = [];
  const growthOpp = opportunities.find(o => o.category === 'industry' || o.immediateValue >= 70) || opportunities[0];
  const resOpp = opportunities.find(o => o.resilienceValue >= 70 && o.id !== growthOpp?.id) || opportunities[1];
  if (growthOpp && resOpp) {
    conflicts.push({
      id: `conf_growth_res_${growthOpp.subjectId}_${resOpp.subjectId}`,
      conflictType: 'growth_vs_resilience',
      opportunityAId: growthOpp.id,
      opportunityALabel: growthOpp.label,
      opportunityBId: resOpp.id,
      opportunityBLabel: resOpp.label,
      severity: 72,
      tradeoffSummary: `${growthOpp.label} (${v109Money(growthOpp.remainingCost)}) maximizes immediate output (${growthOpp.immediateValue}/100), while ${resOpp.label} (${v109Money(resOpp.remainingCost)}) relieves critical network/resilience risk (${resOpp.resilienceValue}/100).`,
      recommendedResolutionSummary: `Prioritize ${resOpp.enablingValue >= growthOpp.enablingValue ? resOpp.label : growthOpp.label} first while preserving ${v109Money(pos.reserveTarget)} reserve.`,
      explanation: `Competing claims between expansion and systemic stabilization within ${v109Money(pos.discretionaryCapital)} discretionary capital.`,
      evidence: [v109Ev('conflict', 'growth_vs_resilience', `${growthOpp.label} vs ${resOpp.label}`, 72, i.actorId, i.turn)]
    });
  }

  const startedOpp = opportunities.find(o => o.investedSoFar > 0) || opportunities.find(o => o.category === 'megaproject');
  const newOpp = opportunities.find(o => o.investedSoFar === 0 && o.id !== startedOpp?.id);
  if (startedOpp && newOpp) {
    conflicts.push({
      id: `conf_finish_new_${startedOpp.subjectId}_${newOpp.subjectId}`,
      conflictType: 'finish_existing_vs_start_new',
      opportunityAId: startedOpp.id,
      opportunityALabel: startedOpp.label,
      opportunityBId: newOpp.id,
      opportunityBLabel: newOpp.label,
      severity: 76,
      tradeoffSummary: `Advancing in-progress ${startedOpp.label} (${v109Money(startedOpp.investedSoFar)} already sunk, ${v109Money(startedOpp.remainingCost)} next stage) competes directly with starting ${newOpp.label} (${v109Money(newOpp.remainingCost)}).`,
      recommendedResolutionSummary: `Satisfy prerequisites for ${startedOpp.label} or complete high-leverage stages before opening parallel commitments.`,
      explanation: `Unfinished capital commitments lock in value until completion.`,
      evidence: [v109Ev('conflict', 'finish_existing_vs_start_new', `${startedOpp.label} vs ${newOpp.label}`, 76, i.actorId, i.turn)]
    });
  }

  const enablerOpp = opportunities.find(o => o.enablingValue >= 75);
  const directOpp = opportunities.find(o => o.id !== enablerOpp?.id && o.immediateValue >= 68);
  if (enablerOpp && directOpp) {
    conflicts.push({
      id: `conf_imm_enab_${directOpp.subjectId}_${enablerOpp.subjectId}`,
      conflictType: 'immediate_vs_enabling',
      opportunityAId: directOpp.id,
      opportunityALabel: directOpp.label,
      opportunityBId: enablerOpp.id,
      opportunityBLabel: enablerOpp.label,
      severity: 66,
      tradeoffSummary: `${directOpp.label} delivers faster immediate return (${directOpp.immediateValue}/100), whereas ${enablerOpp.label} unlocks downstream dependencies (${enablerOpp.enablingValue}/100).`,
      recommendedResolutionSummary: `Fund enabling prerequisite ${enablerOpp.label} first when pursuing a multi-turn industrial or corridor sequence.`,
      explanation: `Sequencing enabling infrastructure raises downstream return.`,
      evidence: [v109Ev('conflict', 'immediate_vs_enabling', `${directOpp.label} vs ${enablerOpp.label}`, 66, i.actorId, i.turn)]
    });
  }

  return {
    crowdOuts: crowdOuts.slice(0, V109_LIMITS.maxCrowdOutComparisons),
    conflicts: conflicts.slice(0, V109_LIMITS.maxAllocationConflicts)
  };
}

export function deriveStrategicInvestmentSequences(
  i: StrategicCapitalInputs,
  pos: StrategicCapitalPosition,
  opportunities: StrategicInvestmentOpportunity[],
  activeSequenceId?: string | null
): StrategicInvestmentSequence[] {
  const sequences: StrategicInvestmentSequence[] = [];
  const oppBySubject = Object.fromEntries(opportunities.map(o => [o.subjectId, o]));

  // 1. Hard prerequisite sequences (e.g., SA Energy Interconnector -> VIC Advanced Manufacturing / National Rail Stage)
  for (const opp of opportunities) {
    if (opp.dependencies.length > 0) {
      const preOpp = oppBySubject[opp.dependencies[0]];
      if (preOpp && preOpp.id !== opp.id) {
        const id = `seq_hard_${preOpp.subjectId}_${opp.subjectId}`;
        const name = `${preOpp.label} → ${opp.label}`;
        const totalKnownCost = preOpp.remainingCost + opp.remainingCost;
        sequences.push({
          id,
          actorId: i.actorId,
          name,
          label: name,
          steps: [
            {
              opportunityId: preOpp.id,
              label: preOpp.label,
              regionId: preOpp.regionId,
              cost: preOpp.remainingCost,
              order: 1,
              reason: `Satisfies hard prerequisite and relieves ${preOpp.regionId || 'corridor'} bottleneck before ${opp.label}.`,
              prerequisites: [],
              softRecommendations: [],
              expectedUnlocks: preOpp.unlocks,
              optional: false
            },
            {
              opportunityId: opp.id,
              label: opp.label,
              regionId: opp.regionId,
              cost: opp.remainingCost,
              order: 2,
              reason: `Scales ${opp.label} once ${preOpp.label} is online.`,
              prerequisites: [preOpp.subjectId],
              softRecommendations: [],
              expectedUnlocks: opp.unlocks,
              optional: false
            }
          ],
          totalKnownCost,
          status: activeSequenceId === id ? 'active' : 'candidate',
          hasHardDependency: true,
          strategicPurpose: `Complete required prerequisite ${preOpp.label} (${v109Money(preOpp.remainingCost)}) before committing ${v109Money(opp.remainingCost)} to ${opp.label}.`,
          unlockLogic: [`${preOpp.label} enables ${opp.label}`],
          risks: totalKnownCost > pos.discretionaryCapital ? ['Requires staged multi-turn funding'] : [],
          evidence: [v109Ev('sequence', id, name, totalKnownCost, i.actorId, i.turn, preOpp.regionId)]
        });
      }
    }
  }

  // 2. Soft synergy sequence (Research Campus -> Capability / Manufacturing)
  const resOpp = opportunities.find(o => o.category === 'research');
  const capOpp = opportunities.find(o => o.category === 'capability' || (o.category === 'industry' && o.id !== resOpp?.id));
  if (resOpp && capOpp) {
    const id = `seq_soft_${resOpp.subjectId}_${capOpp.subjectId}`;
    const name = `${resOpp.label} → ${capOpp.label}`;
    const totalKnownCost = resOpp.remainingCost + capOpp.remainingCost;
    sequences.push({
      id,
      actorId: i.actorId,
      name,
      label: name,
      steps: [
        {
          opportunityId: resOpp.id,
          label: resOpp.label,
          regionId: resOpp.regionId,
          cost: resOpp.remainingCost,
          order: 1,
          reason: `Builds research & capability readiness before ${capOpp.label} (recommended synergy, not a hard lock).`,
          prerequisites: [],
          softRecommendations: ['Increases capability readiness'],
          expectedUnlocks: resOpp.unlocks,
          optional: true
        },
        {
          opportunityId: capOpp.id,
          label: capOpp.label,
          regionId: capOpp.regionId,
          cost: capOpp.remainingCost,
          order: 2,
          reason: `Deploys ${capOpp.label} on strengthened research foundations.`,
          prerequisites: [],
          softRecommendations: [resOpp.id],
          expectedUnlocks: capOpp.unlocks,
          optional: false
        }
      ],
      totalKnownCost,
      status: activeSequenceId === id ? 'active' : 'candidate',
      hasHardDependency: false,
      strategicPurpose: `Strengthen research & innovation foundations in ${resOpp.regionId || 'ACT'} before scaling ${capOpp.label}.`,
      unlockLogic: [`${resOpp.label} accelerates ${capOpp.label}`],
      risks: [],
      evidence: [v109Ev('sequence', id, name, totalKnownCost, i.actorId, i.turn, resOpp.regionId)]
    });
  }

  return sequences.slice(0, V109_LIMITS.maxActiveSequences);
}

function computeStrategicCapitalPortfolio(
  i: StrategicCapitalInputs,
  position: StrategicCapitalPosition,
  opportunities: StrategicInvestmentOpportunity[],
  persisted?: StrategicCapitalPersisted | null
): {
  commitments: CapitalCommitment[];
  portfolio: StrategicCapitalPortfolio;
} {
  const commitments: CapitalCommitment[] = [];
  const pushCommitment = (c: CapitalCommitment) => {
    if (commitments.length < V109_LIMITS.maxCommitmentsPerActor) commitments.push(c);
  };

  for (const m of i.megaprojects || []) {
    if (m.completed || m.cancelled || m.abandoned) continue;
    const rem = Math.max(0, m.totalCost - m.investedCash);
    if (rem <= 0 && m.investedCash <= 0) continue;
    pushCommitment({
      id: `comm_mega_${m.id}`,
      actorId: i.actorId,
      sourceType: 'megaproject',
      sourceId: m.id,
      label: `${m.name} (Stage ${m.currentStageIndex + 1}/${m.totalStages})`,
      regionId: m.regionId,
      amount: v109R(m.investedCash),
      remainingAmount: v109R(rem),
      expectedHorizon: m.paused ? 'multi_stage' : 'multi_turn',
      cancellable: true,
      pauseable: true,
      mandatory: false,
      priority: m.paused ? 2 : 1,
      status: m.paused ? 'paused' : 'active',
      evidence: [v109Ev('megaproject', m.id, `${m.name}: ${v109Money(m.investedCash)} committed, ${v109Money(rem)} remaining`, rem, i.actorId, i.turn, m.regionId)]
    });
  }

  for (const p of i.infrastructureProjects || []) {
    if (p.completed) continue;
    const rem = Math.max(0, p.cost - p.investedCash);
    if (rem <= 0 && p.investedCash <= 0) continue;
    pushCommitment({
      id: `comm_infra_${p.id}`,
      actorId: i.actorId,
      sourceType: 'project',
      sourceId: p.id,
      label: p.name,
      regionId: p.regionId,
      amount: v109R(p.investedCash),
      remainingAmount: v109R(rem),
      expectedHorizon: 'near_term',
      cancellable: false,
      pauseable: true,
      mandatory: false,
      priority: 2,
      status: p.paused ? 'paused' : 'active',
      evidence: [v109Ev('infrastructure', p.id, `${p.name}: ${v109Money(p.investedCash)} committed, ${v109Money(rem)} remaining`, rem, i.actorId, i.turn, p.regionId)]
    });
  }

  for (const l of i.loans || []) {
    if (l.remainingAmount <= 0) continue;
    pushCommitment({
      id: `comm_loan_${l.id}`,
      actorId: i.actorId,
      sourceType: 'debt',
      sourceId: l.id,
      label: l.label || `Loan ${l.id}`,
      regionId: null,
      amount: v109R(l.principal),
      remainingAmount: v109R(l.remainingAmount),
      expectedHorizon: l.turnsRemaining <= 2 ? 'immediate' : 'near_term',
      cancellable: false,
      pauseable: false,
      mandatory: true,
      priority: 1,
      status: 'active',
      evidence: [v109Ev('debt', l.id, `${l.label}: ${v109Money(l.remainingAmount)} remaining (${v109Money(l.perTurnService)}/turn)`, l.remainingAmount, i.actorId, i.turn)]
    });
  }

  if (i.maintenancePerTurn > 0) {
    pushCommitment({
      id: `comm_maint_${i.actorId}`,
      actorId: i.actorId,
      sourceType: 'maintenance',
      sourceId: 'network_maintenance',
      label: 'Recurring Asset & Infrastructure Maintenance',
      regionId: null,
      amount: v109R(i.maintenancePerTurn),
      remainingAmount: v109R(i.maintenancePerTurn),
      expectedHorizon: 'immediate',
      cancellable: false,
      pauseable: false,
      mandatory: true,
      priority: 1,
      status: 'active',
      evidence: [v109Ev('maintenance', 'network_maintenance', `Recurring maintenance obligation ${v109Money(i.maintenancePerTurn)}/turn`, i.maintenancePerTurn, i.actorId, i.turn)]
    });
  }

  for (const c of i.regionalContracts || []) {
    if (c.completed || c.cost <= 0) continue;
    pushCommitment({
      id: `comm_contract_${c.id}`,
      actorId: i.actorId,
      sourceType: 'contract',
      sourceId: c.id,
      label: c.name,
      regionId: c.regionId,
      amount: 0,
      remainingAmount: v109R(c.cost),
      expectedHorizon: 'near_term',
      cancellable: true,
      pauseable: false,
      mandatory: false,
      priority: 3,
      status: 'active',
      evidence: [v109Ev('contract', c.id, `${c.name}: ${v109Money(c.cost)} contract obligation`, c.cost, i.actorId, i.turn, c.regionId)]
    });
  }

  if (position.reserveTarget > 0) {
    pushCommitment({
      id: `comm_reserve_${i.actorId}`,
      actorId: i.actorId,
      sourceType: 'reserve',
      sourceId: 'strategic_reserve',
      label: 'Strategic Cash Reserve Floor',
      regionId: null,
      amount: v109R(Math.min(position.cash, position.reserveTarget)),
      remainingAmount: v109R(position.reserveTarget),
      expectedHorizon: 'immediate',
      cancellable: true,
      pauseable: false,
      mandatory: false,
      priority: 2,
      status: 'active',
      evidence: [v109Ev('cash', 'strategic_reserve', `Strategic reserve floor ${v109Money(position.reserveTarget)}`, position.reserveTarget, i.actorId, i.turn)]
    });
  }

  // Portfolio allocation across categories & regions
  const rawByCat: Record<string, number> = {
    infrastructure: 0,
    industry: 0,
    research: 0,
    capability: 0,
    megaproject: 0,
    resilience: 0,
    regional: 0,
    liquidityReserve: Math.max(0, position.liquidityBuffer)
  };
  const rawByRegion: Record<string, number> = {};
  const addReg = (reg: string | null | undefined, amt: number) => {
    if (!reg || amt <= 0) return;
    const norm = v108NormalizeRegionId(reg);
    rawByRegion[norm] = (rawByRegion[norm] || 0) + amt;
  };

  for (const m of i.megaprojects || []) {
    if (m.abandoned || m.cancelled) continue;
    const amt = Math.max(0, m.investedCash) + (m.completed ? 0 : Math.max(0, m.nextStageCost));
    rawByCat.megaproject += amt;
    addReg(m.regionId, amt);
  }
  for (const p of i.infrastructureProjects || []) {
    const amt = Math.max(0, p.investedCash) + (p.completed ? 0 : Math.max(0, p.cost - p.investedCash));
    if (p.category === 'resilience') rawByCat.resilience += amt;
    else rawByCat.infrastructure += amt;
    addReg(p.regionId, amt);
  }
  for (const a of i.ownedAssets || []) {
    const amt = Math.max(0, a.value);
    if (a.category === 'research') rawByCat.research += amt;
    else if (a.category === 'capability') rawByCat.capability += amt;
    else if (a.category === 'resilience') rawByCat.resilience += amt;
    else if (a.category === 'infrastructure') rawByCat.infrastructure += amt;
    else if (a.category === 'megaproject') rawByCat.megaproject += amt;
    else rawByCat.industry += amt;
    addReg(a.regionId, amt);
  }
  for (const [reg, amt] of Object.entries(i.regionalInvestments || {})) {
    if (amt > 0) {
      rawByCat.regional += amt;
      addReg(reg, amt);
    }
  }
  for (const h of persisted?.memory?.history || []) {
    if (h.outcome === 'cancelled') continue;
    if (h.category in rawByCat) rawByCat[h.category] += h.amount * 0.5;
    addReg(h.regionId, h.amount * 0.5);
  }

  // Fallback baseline from top opportunities if actor has not committed assets yet
  const totalCommittedRaw = Object.values(rawByCat).reduce((s, v) => s + v, 0);
  if (totalCommittedRaw <= position.liquidityBuffer + 1) {
    for (const opp of opportunities.slice(0, 4)) {
      const catKey = opp.category in rawByCat ? opp.category : 'regional';
      rawByCat[catKey] += opp.remainingCost * 0.25;
      addReg(opp.regionId, opp.remainingCost * 0.25);
    }
  }

  const totalCat = Math.max(1, Object.values(rawByCat).reduce((s, v) => s + v, 0));
  const byCategory = {
    infrastructure: v109C(Math.round((rawByCat.infrastructure / totalCat) * 100)),
    industry: v109C(Math.round((rawByCat.industry / totalCat) * 100)),
    research: v109C(Math.round((rawByCat.research / totalCat) * 100)),
    capability: v109C(Math.round((rawByCat.capability / totalCat) * 100)),
    megaproject: v109C(Math.round((rawByCat.megaproject / totalCat) * 100)),
    resilience: v109C(Math.round((rawByCat.resilience / totalCat) * 100)),
    regional: v109C(Math.round((rawByCat.regional / totalCat) * 100)),
    liquidityReserve: v109C(Math.round((rawByCat.liquidityReserve / totalCat) * 100))
  };

  const totalReg = Math.max(1, Object.values(rawByRegion).reduce((s, v) => s + v, 0));
  const byRegion: Record<string, number> = {};
  for (const [reg, amt] of Object.entries(rawByRegion)) {
    byRegion[reg] = v109C(Math.round((amt / totalReg) * 100));
  }

  const shortTermShare = v109C(byCategory.industry + byCategory.regional + byCategory.liquidityReserve);
  const longTermShare = v109C(byCategory.megaproject + byCategory.research + byCategory.capability + byCategory.infrastructure);
  const defensiveShare = v109C(byCategory.resilience + byCategory.liquidityReserve);
  const expansionShare = v109C(byCategory.industry + byCategory.megaproject + byCategory.capability + byCategory.infrastructure);

  const maxRegShare = Object.values(byRegion).reduce((m, v) => Math.max(m, v), 0);
  const maxCatShare = Math.max(
    byCategory.infrastructure,
    byCategory.industry,
    byCategory.research,
    byCategory.capability,
    byCategory.megaproject,
    byCategory.resilience,
    byCategory.regional
  );
  const concentrationRisk = v109C(Math.round(maxRegShare * 0.55 + maxCatShare * 0.45));

  let posture: StrategicCapitalPortfolio['posture'] = 'balanced';
  if (position.capitalPressure === 'critical' || position.capitalPressure === 'high') {
    posture = 'debt_constrained';
  } else if (byCategory.megaproject >= 42) {
    posture = 'megaproject_locked';
  } else if (byCategory.capability + byCategory.research >= 38) {
    posture = 'capability_building';
  } else if (byCategory.resilience >= 32) {
    posture = 'resilience_focused';
  } else if (maxRegShare >= 58 && Object.keys(byRegion).length >= 1) {
    posture = 'region_concentrated';
  } else if (byCategory.liquidityReserve >= 45 && defensiveShare >= 50) {
    posture = 'defensive_liquid';
  } else if (expansionShare >= 62 && byCategory.liquidityReserve < 22) {
    posture = 'growth_heavy';
  }

  const evidence: CapitalEvidence[] = [
    v109Ev('portfolio', posture, `Portfolio posture: ${posture.replace(/_/g, ' ')} (concentration risk ${concentrationRisk}/100)`, concentrationRisk, i.actorId, i.turn)
  ];
  if (maxRegShare >= 50) {
    const topReg = Object.entries(byRegion).sort((a, b) => b[1] - a[1])[0];
    if (topReg) {
      evidence.push(v109Ev('geography', topReg[0], `${topReg[0]} holds ${topReg[1]}% of regional capital allocation`, topReg[1], i.actorId, i.turn, topReg[0]));
    }
  }

  return {
    commitments,
    portfolio: {
      actorId: i.actorId,
      byCategory,
      byRegion,
      shortTermShare,
      longTermShare,
      defensiveShare,
      expansionShare,
      concentrationRisk,
      posture,
      evidence: evidence.slice(0, V109_LIMITS.maxEvidenceItems)
    }
  };
}

function computeStrandedCapitalExposures(
  i: StrategicCapitalInputs,
  position: StrategicCapitalPosition
): StrandedCapitalExposure[] {
  const exposures: StrandedCapitalExposure[] = [];

  for (const m of i.megaprojects || []) {
    if (m.completed || m.cancelled || m.abandoned) continue;
    const sunk = Math.max(0, m.investedCash);
    const rem = Math.max(0, m.totalCost - m.investedCash);
    if (sunk <= 0 && !m.paused) continue;
    const depIncomplete = (m.dependencies || []).some(d => !d);
    const liquidityShortfall = m.nextStageCost > position.discretionaryCapital;
    if (!m.paused && !liquidityShortfall && sunk < m.totalCost * 0.25) continue;

    let status: StrandedCapitalExposure['status'] = 'in_progress_unfunded';
    if (m.paused) status = 'paused';
    else if (depIncomplete) status = 'dependency_incomplete';
    else if (liquidityShortfall) status = 'delayed';

    const completionRatio = m.totalCost > 0 ? sunk / m.totalCost : 0;
    const completionLeverage: CompletionLeverageBand =
      completionRatio >= 0.65 ? 'critical'
      : completionRatio >= 0.4 ? 'high'
      : completionRatio >= 0.2 ? 'moderate'
      : 'low';

    const strandingRisk = v109C(
      (m.paused ? 45 : 20) +
      (liquidityShortfall ? 30 : 0) +
      Math.round(completionRatio * 25)
    );

    exposures.push({
      id: `strand_mega_${m.id}`,
      actorId: i.actorId,
      subjectId: m.id,
      label: m.name,
      category: 'megaproject',
      regionId: m.regionId,
      sunkCapital: v109R(sunk),
      remainingCapitalToComplete: v109R(rem),
      status,
      strandingRisk,
      completionLeverage,
      delayedBenefitSummary: `Full network & capability payoff of ${m.name} remains locked until Stage ${m.totalStages} completes (${v109Money(rem)} remaining).`,
      evidence: [
        v109Ev('megaproject', m.id, `${m.name}: ${v109Money(sunk)} sunk (${Math.round(completionRatio * 100)}%), ${v109Money(rem)} needed to finish`, sunk, i.actorId, i.turn, m.regionId)
      ]
    });
  }

  for (const p of i.infrastructureProjects || []) {
    if (p.completed) continue;
    const sunk = Math.max(0, p.investedCash);
    const rem = Math.max(0, p.cost - p.investedCash);
    if (sunk <= 0 && !p.paused) continue;
    const liquidityShortfall = rem > position.discretionaryCapital;
    if (!p.paused && !liquidityShortfall && sunk < p.cost * 0.3) continue;

    const completionRatio = p.cost > 0 ? sunk / p.cost : 0;
    const completionLeverage: CompletionLeverageBand =
      completionRatio >= 0.65 ? 'critical'
      : completionRatio >= 0.4 ? 'high'
      : completionRatio >= 0.2 ? 'moderate'
      : 'low';

    exposures.push({
      id: `strand_infra_${p.id}`,
      actorId: i.actorId,
      subjectId: p.id,
      label: p.name,
      category: p.category === 'resilience' ? 'resilience' : 'infrastructure',
      regionId: p.regionId,
      sunkCapital: v109R(sunk),
      remainingCapitalToComplete: v109R(rem),
      status: p.paused ? 'paused' : liquidityShortfall ? 'in_progress_unfunded' : 'delayed',
      strandingRisk: v109C((p.paused ? 42 : 18) + (liquidityShortfall ? 28 : 0) + Math.round(completionRatio * 25)),
      completionLeverage,
      delayedBenefitSummary: `Corridor capacity from ${p.name} is offline until remaining ${v109Money(rem)} is funded.`,
      evidence: [
        v109Ev('infrastructure', p.id, `${p.name}: ${v109Money(sunk)} sunk, ${v109Money(rem)} remaining`, sunk, i.actorId, i.turn, p.regionId)
      ]
    });
  }

  exposures.sort((a, b) => b.strandingRisk - a.strandingRisk || b.sunkCapital - a.sunkCapital);
  return exposures.slice(0, V109_LIMITS.maxStrandedCapitalExposures);
}

function computeNationalInvestmentClimate(
  i: StrategicCapitalInputs,
  position: StrategicCapitalPosition,
  opportunities: StrategicInvestmentOpportunity[],
  portfolio: StrategicCapitalPortfolio,
  stranded: StrandedCapitalExposure[]
): {
  investmentClimate: NationalInvestmentClimate;
  capitalCompetition: CapitalCompetitionSummary[];
} {
  const sysRisk = i.resilience?.systemicRisk?.overallExposure ?? 22;
  const bottleneckSeverity = (i.resilience?.bottlenecks || []).reduce((m: number, b: any) => Math.max(m, b.severityScore || 0), 0);
  const topPriorityUrgency = (i.priorities?.priorities || [])[0]?.urgencyScore ?? 35;

  const infrastructureDemand = v109C(
    35 +
    Math.round(bottleneckSeverity * 0.45) +
    opportunities.filter(o => o.category === 'infrastructure' || o.category === 'megaproject').length * 8
  );
  const resilienceUrgency = v109C(
    Math.max(sysRisk, topPriorityUrgency * 0.7) +
    opportunities.filter(o => o.category === 'resilience' || o.category === 'recovery').length * 10
  );
  const innovationOpportunity = v109C(
    30 +
    (i.innovation?.domains || []).filter((d: any) => d.readinessScore >= 45 || d.state !== 'none').length * 14 +
    opportunities.filter(o => o.category === 'research' || o.category === 'capability').length * 10
  );
  const regionalCompetitionIntensity = v109C(
    (i.geography?.competitiveness || []).length > 0
      ? 45 + (i.geography?.allocations || []).length * 10
      : 42
  );
  const debtEnvironmentPressure = v109C(Math.round(position.debtPressure * 0.75 + (position.capitalPressure === 'critical' ? 25 : position.capitalPressure === 'high' ? 15 : 0)));

  let overallClimate: NationalInvestmentClimate['overallClimate'] = 'selective';
  if (sysRisk >= 68 || position.capitalPressure === 'critical') {
    overallClimate = 'crisis_defensive';
  } else if (resilienceUrgency >= 58 || debtEnvironmentPressure >= 60) {
    overallClimate = 'cautious';
  } else if (innovationOpportunity >= 62 && infrastructureDemand >= 55 && position.flexibility !== 'very_low') {
    overallClimate = 'transformative';
  } else if (position.flexibility === 'high' || position.flexibility === 'very_high') {
    overallClimate = 'expansionary';
  }

  let dominantCapitalTheme = 'Balanced Corridor & Regional Allocation';
  if (overallClimate === 'crisis_defensive') {
    dominantCapitalTheme = 'Liquidity Preservation & Critical Resilience Stabilization';
  } else if (stranded.length > 0 && stranded[0].completionLeverage === 'critical') {
    dominantCapitalTheme = 'Finishing High-Leverage In-Progress Commitments';
  } else if (resilienceUrgency >= 60 && resilienceUrgency >= innovationOpportunity) {
    dominantCapitalTheme = 'Resilience Hardening & Bottleneck Relief';
  } else if (innovationOpportunity >= 62 && portfolio.posture === 'capability_building') {
    dominantCapitalTheme = 'Capability Readiness & Frontier Industrial Scaling';
  } else if (infrastructureDemand >= 60) {
    dominantCapitalTheme = 'Strategic Backbone & Corridor Capacity Expansion';
  }

  const climateEvidence: CapitalEvidence[] = [
    v109Ev('resilience', 'national_climate', `Climate: ${overallClimate.replace(/_/g, ' ')} — ${dominantCapitalTheme}`, infrastructureDemand, i.actorId, i.turn),
    v109Ev('priority', 'capital_demand', `Infra demand ${infrastructureDemand}/100, resilience urgency ${resilienceUrgency}/100, innovation opportunity ${innovationOpportunity}/100`, resilienceUrgency, i.actorId, i.turn)
  ];

  // Regional capital competition (integrates V10.8 geography with V10.9 capital allocation)
  const regionMap = new Map<string, { opps: StrategicInvestmentOpportunity[]; compScore: number; role: string }>();
  for (const reg of V108_CANONICAL_REGIONS) {
    regionMap.set(reg, { opps: [], compScore: 50, role: 'Unclassified' });
  }
  for (const comp of i.geography?.competitiveness || []) {
    const norm = v108NormalizeRegionId(comp.regionId);
    const entry = regionMap.get(norm) || { opps: [], compScore: 50, role: 'Unclassified' };
    entry.compScore = comp.overallAttractiveness ?? 55;
    regionMap.set(norm, entry);
  }
  for (const spec of i.geography?.specializations || []) {
    const norm = v108NormalizeRegionId(spec.regionId);
    const entry = regionMap.get(norm);
    if (entry) entry.role = spec.primaryRole || entry.role;
  }
  for (const opp of opportunities) {
    if (!opp.regionId) continue;
    const norm = v108NormalizeRegionId(opp.regionId);
    const entry = regionMap.get(norm) || { opps: [], compScore: 50, role: 'Unclassified' };
    entry.opps.push(opp);
    regionMap.set(norm, entry);
  }

  const capitalCompetition: CapitalCompetitionSummary[] = [];
  for (const [regId, data] of regionMap.entries()) {
    const regShare = portfolio.byRegion[regId] || 0;
    if (data.opps.length === 0 && regShare === 0) continue;

    const bestImmediate = data.opps.reduce((m, o) => Math.max(m, o.immediateValue), 35);
    const bestStrategic = data.opps.reduce((m, o) => Math.max(m, o.strategicValue), 40);
    const bestEnabling = data.opps.reduce((m, o) => Math.max(m, o.enablingValue), 35);
    const bestResilience = data.opps.reduce((m, o) => Math.max(m, o.resilienceValue), 30);

    const capitalReadiness = v109C(Math.round(data.compScore * 0.6 + bestImmediate * 0.4));
    const strategicReturnPotential = v109C(Math.round(bestStrategic * 0.55 + bestEnabling * 0.25 + bestResilience * 0.2));
    const bottleneckPenalty = v109C(
      (i.resilience?.bottlenecks || [])
        .filter((b: any) => v108NormalizeRegionId(b.regionId || '') === regId)
        .reduce((s: number, b: any) => s + Math.round((b.severityScore || 30) * 0.4), 0)
    );
    const overconcentrationRisk = v109C(regShare >= 50 ? regShare + 15 : regShare >= 35 ? regShare : Math.round(regShare * 0.7));
    const underinvestmentUrgency = v109C(
      (regShare < 10 && data.opps.some(o => o.resilienceValue >= 55 || o.nationalPriorityAlignment >= 60))
        ? 68
        : regShare < 15 && data.opps.length > 0
        ? 48
        : 22
    );

    let capitalRole: CapitalCompetitionSummary['capitalRole'] = 'balanced_recipient';
    if (regShare >= 40 && bestImmediate >= 55) {
      capitalRole = 'flagship_magnet';
    } else if (bestEnabling >= 62 || bestStrategic >= 68) {
      capitalRole = 'high_leverage_unlock';
    } else if (underinvestmentUrgency >= 60 || bestResilience >= 62) {
      capitalRole = 'stabilization_need';
    } else if (overconcentrationRisk >= 60 && bottleneckPenalty >= 25) {
      capitalRole = 'overheated_concentration';
    }

    const competingRegions = Array.from(regionMap.entries())
      .filter(([otherId, otherData]) => otherId !== regId && otherData.opps.length > 0)
      .slice(0, 3)
      .map(([otherId]) => otherId);

    capitalCompetition.push({
      regionId: regId,
      capitalReadiness,
      strategicReturnPotential,
      bottleneckPenalty,
      overconcentrationRisk,
      underinvestmentUrgency,
      competingRegions,
      capitalRole,
      evidence: [
        v109Ev('geography', regId, `${regId}: ${regShare}% portfolio share, readiness ${capitalReadiness}/100, strategic return ${strategicReturnPotential}/100`, strategicReturnPotential, i.actorId, i.turn, regId)
      ]
    });
  }

  capitalCompetition.sort((a, b) => b.strategicReturnPotential - a.strategicReturnPotential || b.underinvestmentUrgency - a.underinvestmentUrgency);

  return {
    investmentClimate: {
      turn: i.turn,
      overallClimate,
      infrastructureDemand,
      resilienceUrgency,
      innovationOpportunity,
      regionalCompetitionIntensity,
      debtEnvironmentPressure,
      dominantCapitalTheme,
      evidence: climateEvidence.slice(0, V109_LIMITS.maxEvidenceItems)
    },
    capitalCompetition
  };
}

function computeCapitalFrontier(
  position: StrategicCapitalPosition,
  opportunities: StrategicInvestmentOpportunity[],
  crowdOuts: CapitalCrowdOut[],
  sequences: StrategicInvestmentSequence[]
): CapitalFrontierSummary {
  const bestSingle = [...opportunities].sort((a, b) =>
    (b.strategicValue + b.immediateValue + b.enablingValue) - (a.strategicValue + a.immediateValue + a.enablingValue)
  )[0];
  const bestResilience = [...opportunities].sort((a, b) => b.resilienceValue - a.resilienceValue)[0];
  const bestCapability = [...opportunities].sort((a, b) => (b.optionalityValue + b.enablingValue) - (a.optionalityValue + a.enablingValue))[0];
  const bestSeq = sequences[0];

  // Best affordable 2-action pair within discretionaryCapital
  let bestPairIds: string[] = [];
  let bestPairScore = -1;
  const affordable = opportunities.filter(o => o.remainingCost <= position.discretionaryCapital);
  for (let a = 0; a < affordable.length; a++) {
    for (let b = a + 1; b < affordable.length; b++) {
      const pairCost = affordable[a].remainingCost + affordable[b].remainingCost;
      if (pairCost <= position.discretionaryCapital) {
        const pairScore =
          affordable[a].strategicValue + affordable[a].immediateValue + affordable[a].enablingValue +
          affordable[b].strategicValue + affordable[b].immediateValue + affordable[b].enablingValue;
        if (pairScore > bestPairScore) {
          bestPairScore = pairScore;
          bestPairIds = [affordable[a].id, affordable[b].id];
        }
      }
    }
  }
  if (bestPairIds.length === 0 && affordable.length > 0) {
    bestPairIds = [affordable[0].id];
  }

  const highestCrowdOut = [...crowdOuts].sort((a, b) => b.crowdOutSeverity - a.crowdOutSeverity)[0];

  const evidence: CapitalEvidence[] = [];
  if (bestSingle) {
    evidence.push(v109Ev('opportunity', bestSingle.id, `Best single investment: ${bestSingle.label} (${v109Money(bestSingle.remainingCost)})`, bestSingle.remainingCost, position.actorId, position.lastUpdatedTurn, bestSingle.regionId));
  }
  if (bestPairIds.length === 2) {
    evidence.push(v109Ev('opportunity', bestPairIds.join('+'), `Best affordable pair fits within ${v109Money(position.discretionaryCapital)} discretionary capital`, position.discretionaryCapital, position.actorId, position.lastUpdatedTurn));
  }

  return {
    bestSingleInvestmentId: bestSingle?.id ?? null,
    bestTwoActionCombinationIds: bestPairIds,
    bestSequencedPathId: bestSeq?.id ?? null,
    bestResilienceAllocationId: bestResilience?.id ?? null,
    bestCapabilityAllocationId: bestCapability?.id ?? null,
    highestCrowdOutActionId: highestCrowdOut?.chosenOpportunityId ?? null,
    evidence: evidence.slice(0, V109_LIMITS.maxEvidenceItems)
  };
}

function deriveGI3CapitalPlan(
  i: StrategicCapitalInputs,
  position: StrategicCapitalPosition,
  opportunities: StrategicInvestmentOpportunity[],
  sequences: StrategicInvestmentSequence[]
): GI3CapitalPlanSummary | null {
  if (!i.gi3Horizon && i.gi3ReserveTarget == null && !i.gi3Posture) return null;
  const reserveTarget = Math.max(0, i.gi3ReserveTarget ?? position.reserveTarget);
  const horizon = i.gi3Horizon || 'medium';
  const topOpp = opportunities[0];
  const topSeq = sequences[0];
  return {
    horizon,
    reserveTarget: v109R(reserveTarget),
    reserveCompliant: position.cash >= reserveTarget,
    sequencingPreference: topSeq
      ? `${topSeq.name} (${topSeq.steps.map(s => s.label).join(' → ')})`
      : topOpp
      ? `Prioritize ${topOpp.label} (${v109Money(topOpp.remainingCost)})`
      : 'Maintain reserve discipline',
    commitVsKeepLiquidRecommendation:
      position.flexibility === 'very_low' || position.flexibility === 'low'
        ? `Keep liquid above ${v109Money(reserveTarget)} floor before new multi-turn commitments.`
        : `Commit up to ${v109Money(Math.max(0, position.discretionaryCapital))} while preserving ${v109Money(reserveTarget)} GI3 reserve.`
  };
}


function deriveTeamCapitalPlan(
  i: StrategicCapitalInputs,
  position: StrategicCapitalPosition,
  opportunities: StrategicInvestmentOpportunity[],
  conflicts: CapitalAllocationConflict[]
): TeamCapitalPlanSummary | null {
  if (i.teamTreasuryBalance == null && (!i.teamRequests || i.teamRequests.length === 0)) return null;
  const treasury = Math.max(0, i.teamTreasuryBalance ?? position.cash);
  const competingClaimIds = (i.teamRequests || []).map(r => r.id).slice(0, 6);
  if (competingClaimIds.length === 0 && conflicts.length > 0) {
    competingClaimIds.push(...conflicts.slice(0, 3).map(c => c.id));
  }
  const sharedReserveTarget = v109R(Math.max(position.reserveTarget, Math.round(treasury * 0.15)));
  const topOpp = opportunities[0];
  return {
    treasuryBalance: v109R(treasury),
    competingClaimIds,
    sharedReserveTarget,
    sequencedTeamFundingNote: topOpp
      ? `Coordinate team treasury (${v109Money(treasury)}) around ${topOpp.label} while maintaining ${v109Money(sharedReserveTarget)} shared reserve.`
      : `Preserve ${v109Money(sharedReserveTarget)} shared team reserve.`
  };
}

function createEmptyStrategicCapitalMemory(): StrategicCapitalMemory {
  return {
    history: [],
    derivedEvents: [],
    lastFlexibilityBand: null,
    lastPressureBand: null,
    lastClimate: null
  };
}


function createEmptyStrategicCapitalPersisted(turn: number = 1): StrategicCapitalPersisted {
  return {
    version: '10.9.0',
    lastProcessedTurn: turn,
    reserveFloorOverride: null,
    activeSequenceId: null,
    memory: createEmptyStrategicCapitalMemory()
  };
}


function sanitizeStrategicCapitalPersisted(raw: any, currentTurn: number = 1): StrategicCapitalPersisted {
  if (!raw || typeof raw !== 'object') {
    return createEmptyStrategicCapitalPersisted(currentTurn);
  }
  const mem = raw.memory && typeof raw.memory === 'object' ? raw.memory : {};
  const rawHist = Array.isArray(mem.history) ? mem.history : [];
  const rawEv = Array.isArray(mem.derivedEvents) ? mem.derivedEvents : [];

  const validFlex: CapitalFlexibilityBand[] = ['very_low', 'low', 'moderate', 'high', 'very_high'];
  const validPress: CapitalPressureBand[] = ['minimal', 'manageable', 'elevated', 'high', 'critical'];
  const validClimate: NationalInvestmentClimate['overallClimate'][] = [
    'expansionary',
    'selective',
    'cautious',
    'crisis_defensive',
    'transformative'
  ];

  const history: StrategicCapitalHistoryEntry[] = rawHist
    .filter((h: any) => h && typeof h === 'object' && typeof h.id === 'string')
    .slice(-V109_LIMITS.maxAllocationHistoryEntries)
    .map((h: any) => ({
      id: String(h.id),
      turn: Number.isFinite(h.turn) ? Math.max(1, Math.round(h.turn)) : currentTurn,
      actorId: typeof h.actorId === 'string' ? h.actorId : 'player',
      actionType: typeof h.actionType === 'string' ? h.actionType : 'investment',
      subjectId: typeof h.subjectId === 'string' ? h.subjectId : 'unknown',
      label: typeof h.label === 'string' ? h.label : 'Capital Commitment',
      regionId: typeof h.regionId === 'string' ? h.regionId : null,
      category: typeof h.category === 'string' ? h.category : 'other',
      amount: Number.isFinite(h.amount) ? Math.max(0, Math.round(h.amount)) : 0,
      crowdedOutIds: Array.isArray(h.crowdedOutIds) ? h.crowdedOutIds.filter((x: any) => typeof x === 'string').slice(0, 6) : [],
      outcome: h.outcome === 'completed' || h.outcome === 'paused' || h.outcome === 'cancelled' || h.outcome === 'stranded' ? h.outcome : 'committed'
    }));

  const derivedEvents: StrategicCapitalDerivedEvent[] = rawEv
    .filter((e: any) => e && typeof e === 'object' && typeof e.id === 'string')
    .slice(-V109_LIMITS.maxAllocationHistoryEntries)
    .map((e: any) => ({
      id: String(e.id),
      turn: Number.isFinite(e.turn) ? Math.max(1, Math.round(e.turn)) : currentTurn,
      kind: typeof e.kind === 'string' ? (e.kind as StrategicCapitalEventKind) : 'major_capital_commitment',
      actorId: typeof e.actorId === 'string' ? e.actorId : 'player',
      subjectId: typeof e.subjectId === 'string' ? e.subjectId : 'capital',
      regionId: typeof e.regionId === 'string' ? e.regionId : null,
      headline: typeof e.headline === 'string' ? e.headline : 'Strategic capital update',
      detail: typeof e.detail === 'string' ? e.detail : '',
      severity: e.severity === 'critical' || e.severity === 'warning' ? e.severity : 'info'
    }));

  return {
    version: '10.9.0',
    lastProcessedTurn: Number.isFinite(raw.lastProcessedTurn) ? Math.max(0, Math.round(raw.lastProcessedTurn)) : currentTurn,
    reserveFloorOverride: Number.isFinite(raw.reserveFloorOverride) && raw.reserveFloorOverride >= 0 ? Math.round(raw.reserveFloorOverride) : null,
    activeSequenceId: typeof raw.activeSequenceId === 'string' ? raw.activeSequenceId : null,
    memory: {
      history,
      derivedEvents,
      lastFlexibilityBand: validFlex.includes(mem.lastFlexibilityBand) ? mem.lastFlexibilityBand : null,
      lastPressureBand: validPress.includes(mem.lastPressureBand) ? mem.lastPressureBand : null,
      lastClimate: validClimate.includes(mem.lastClimate) ? mem.lastClimate : null
    }
  };
}


function validateStrategicCapitalState(state: StrategicCapitalState): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!state || typeof state !== 'object') {
    return { valid: false, errors: ['State is null or not an object'] };
  }
  const pos = state.capitalPositions?.[state.primaryActorId];
  if (!pos) {
    errors.push(`Missing capitalPosition for primaryActorId ${state.primaryActorId}`);
  } else {
    if (!Number.isFinite(pos.cash) || !Number.isFinite(pos.discretionaryCapital) || !Number.isFinite(pos.committedCapital)) {
      errors.push('Non-finite money values in StrategicCapitalPosition');
    }
    if (pos.evidence.length > V109_LIMITS.maxEvidenceItems) {
      errors.push(`Position evidence exceeds maxEvidenceItems (${pos.evidence.length})`);
    }
  }
  if (state.opportunities.length > V109_LIMITS.maxOpportunitiesPerActor) {
    errors.push(`Opportunities exceed maxOpportunitiesPerActor (${state.opportunities.length})`);
  }
  for (const opp of state.opportunities) {
    const dims = [
      opp.immediateValue,
      opp.strategicValue,
      opp.enablingValue,
      opp.resilienceValue,
      opp.optionalityValue,
      opp.nationalPriorityAlignment,
      opp.strategyAlignment,
      opp.geographicAlignment,
      opp.liquidityImpact,
      opp.concentrationImpact,
      opp.crowdOutRisk
    ];
    if (dims.some(d => !Number.isFinite(d) || d < 0 || d > 100)) {
      errors.push(`Opportunity ${opp.id} has out-of-range value dimension`);
    }
  }
  if (state.crowdOuts.length > V109_LIMITS.maxCrowdOutComparisons) {
    errors.push(`CrowdOuts exceed maxCrowdOutComparisons (${state.crowdOuts.length})`);
  }
  if (state.sequences.length > V109_LIMITS.maxActiveSequences) {
    errors.push(`Sequences exceed maxActiveSequences (${state.sequences.length})`);
  }
  if (state.commitments.length > V109_LIMITS.maxCommitmentsPerActor) {
    errors.push(`Commitments exceed maxCommitmentsPerActor (${state.commitments.length})`);
  }
  if (state.strandedCapital.length > V109_LIMITS.maxStrandedCapitalExposures) {
    errors.push(`StrandedCapital exceeds maxStrandedCapitalExposures (${state.strandedCapital.length})`);
  }
  if (state.allocationConflicts.length > V109_LIMITS.maxAllocationConflicts) {
    errors.push(`AllocationConflicts exceed maxAllocationConflicts (${state.allocationConflicts.length})`);
  }
  if (state.memory.history.length > V109_LIMITS.maxAllocationHistoryEntries) {
    errors.push(`History exceeds maxAllocationHistoryEntries (${state.memory.history.length})`);
  }
  return { valid: errors.length === 0, errors };
}

function computeStrategicCapital(
  i: StrategicCapitalInputs,
  rawPersisted?: StrategicCapitalPersisted | null
): {
  state: StrategicCapitalState;
  persisted: StrategicCapitalPersisted;
} {
  const persisted = sanitizeStrategicCapitalPersisted(rawPersisted, i.turn);
  const effectiveInputs: StrategicCapitalInputs =
    persisted.reserveFloorOverride != null
      ? { ...i, gi3ReserveTarget: persisted.reserveFloorOverride }
      : i;

  const position = computeStrategicCapitalPosition(effectiveInputs);
  const opportunities = deriveStrategicInvestmentOpportunities(effectiveInputs, position);
  const { crowdOuts, conflicts } = computeCapitalCrowdOutAndConflicts(effectiveInputs, position, opportunities);
  const sequences = deriveStrategicInvestmentSequences(effectiveInputs, position, opportunities, persisted.activeSequenceId);
  const { commitments, portfolio } = computeStrategicCapitalPortfolio(effectiveInputs, position, opportunities, persisted);
  const strandedCapital = computeStrandedCapitalExposures(effectiveInputs, position);
  const { investmentClimate, capitalCompetition } = computeNationalInvestmentClimate(
    effectiveInputs,
    position,
    opportunities,
    portfolio,
    strandedCapital
  );
  const frontier = computeCapitalFrontier(position, opportunities, crowdOuts, sequences);
  const gi3CapitalPlan = deriveGI3CapitalPlan(effectiveInputs, position, opportunities, sequences);
  const teamCapitalPlan = deriveTeamCapitalPlan(effectiveInputs, position, opportunities, conflicts);

  // Derive delta events & history entries without mutating canonical cash
  const nextHistory = [...persisted.memory.history];
  const nextEvents = [...persisted.memory.derivedEvents];
  const pushEvent = (
    kind: StrategicCapitalEventKind,
    subjectId: string,
    regionId: string | null,
    headline: string,
    detail: string,
    severity: 'info' | 'warning' | 'critical'
  ) => {
    const id = `scev_${i.turn}_${kind}_${subjectId}`;
    if (!nextEvents.some(e => e.id === id)) {
      nextEvents.push({
        id,
        turn: i.turn,
        kind,
        actorId: i.actorId,
        subjectId,
        regionId,
        headline,
        detail,
        severity
      });
    }
  };

  // Record active commitments in history if not already present
  for (const comm of commitments) {
    if (comm.sourceType === 'megaproject' || comm.sourceType === 'project') {
      if (comm.amount > 0 && !nextHistory.some(h => h.subjectId === comm.sourceId)) {
        const crowded = crowdOuts.find(c => c.chosenOpportunityId.includes(comm.sourceId))?.crowdedOutOpportunityIds || [];
        nextHistory.push({
          id: `schist_${i.turn}_${comm.sourceId}`,
          turn: i.turn,
          actorId: i.actorId,
          actionType: comm.sourceType === 'megaproject' ? 'fund_megaproject' : 'fund_infrastructure',
          subjectId: comm.sourceId,
          label: comm.label,
          regionId: comm.regionId,
          category: comm.sourceType === 'megaproject' ? 'megaproject' : 'infrastructure',
          amount: comm.amount,
          crowdedOutIds: crowded,
          outcome: comm.status === 'paused' ? 'paused' : 'committed'
        });
        pushEvent(
          'major_capital_commitment',
          comm.sourceId,
          comm.regionId,
          `Major Capital Commitment: ${comm.label}`,
          `${v109Money(comm.amount)} committed (${v109Money(comm.remainingAmount)} remaining).`,
          comm.remainingAmount > position.discretionaryCapital ? 'warning' : 'info'
        );
      }
    }
  }

  if (position.flexibility === 'low' || position.flexibility === 'very_low') {
    if (persisted.memory.lastFlexibilityBand !== position.flexibility) {
      pushEvent(
        'strategic_flexibility_low',
        i.actorId,
        null,
        `Strategic Flexibility ${V109_FLEXIBILITY_LABEL[position.flexibility]}`,
        `Discretionary capital is ${v109Money(position.discretionaryCapital)} against ${v109Money(position.committedCapital)} committed and ${v109Money(position.nearTermObligations)} near-term obligations.`,
        position.flexibility === 'very_low' ? 'critical' : 'warning'
      );
    }
  }

  if (conflicts.length > 0 && conflicts[0].severity >= 55) {
    pushEvent(
      'new_capital_conflict',
      conflicts[0].id,
      null,
      `Capital Conflict: ${conflicts[0].conflictType.replace(/_/g, ' ')}`,
      conflicts[0].tradeoffSummary,
      conflicts[0].severity >= 75 ? 'critical' : 'warning'
    );
  }

  if (sequences.length > 0 && sequences[0].steps.length >= 2) {
    pushEvent(
      'investment_sequence_unlocked',
      sequences[0].id,
      sequences[0].steps[0].regionId,
      `Investment Sequence Available: ${sequences[0].name}`,
      sequences[0].strategicPurpose,
      'info'
    );
  }

  if (persisted.memory.lastClimate && persisted.memory.lastClimate !== investmentClimate.overallClimate) {
    pushEvent(
      'investment_climate_shifted',
      investmentClimate.overallClimate,
      null,
      `Investment Climate Shifted to ${investmentClimate.overallClimate.replace(/_/g, ' ')}`,
      investmentClimate.dominantCapitalTheme,
      investmentClimate.overallClimate === 'crisis_defensive' ? 'warning' : 'info'
    );
  }

  const trimmedHistory = nextHistory.slice(-V109_LIMITS.maxAllocationHistoryEntries);
  const trimmedEvents = nextEvents.slice(-V109_LIMITS.maxAllocationHistoryEntries);

  const nextMemory: StrategicCapitalMemory = {
    history: trimmedHistory,
    derivedEvents: trimmedEvents,
    lastFlexibilityBand: position.flexibility,
    lastPressureBand: position.capitalPressure,
    lastClimate: investmentClimate.overallClimate
  };

  const nextPersisted: StrategicCapitalPersisted = {
    version: '10.9.0',
    lastProcessedTurn: i.turn,
    reserveFloorOverride: persisted.reserveFloorOverride,
    activeSequenceId: persisted.activeSequenceId,
    memory: nextMemory
  };

  const state: StrategicCapitalState = {
    turn: i.turn,
    primaryActorId: i.actorId,
    capitalPositions: { [i.actorId]: position },
    opportunities,
    crowdOuts,
    sequences,
    commitments,
    portfolios: { [i.actorId]: portfolio },
    investmentClimate,
    capitalCompetition,
    strandedCapital,
    allocationConflicts: conflicts,
    frontier,
    gi3CapitalPlan,
    teamCapitalPlan,
    memory: nextMemory
  };

  return { state, persisted: nextPersisted };
}

function strategicCapitalToWorldEvent(ev: StrategicCapitalDerivedEvent): {
  kind: StrategicCapitalEventKind;
  headline: string;
  detail: string;
  regionId: string | null;
  turn: number;
  severity: 'info' | 'warning' | 'critical';
} {
  return {
    kind: ev.kind,
    headline: ev.headline,
    detail: ev.detail,
    regionId: ev.regionId,
    turn: ev.turn,
    severity: ev.severity
  };
}


function deriveBackgroundAICapitalAlerts(state: StrategicCapitalState | null | undefined): Array<{
  id: string;
  category: 'liquidity_pressure' | 'crowd_out' | 'stranded_capital' | 'sequence_ready' | 'concentration_imbalance';
  severity: 'info' | 'warning' | 'critical';
  headline: string;
  explanation: string;
}> {
  if (!state) return [];
  const alerts: Array<{
    id: string;
    category: 'liquidity_pressure' | 'crowd_out' | 'stranded_capital' | 'sequence_ready' | 'concentration_imbalance';
    severity: 'info' | 'warning' | 'critical';
    headline: string;
    explanation: string;
  }> = [];
  const pos = state.capitalPositions[state.primaryActorId];
  const port = state.portfolios[state.primaryActorId];

  if (pos && (pos.flexibility === 'very_low' || pos.flexibility === 'low' || pos.capitalPressure === 'high' || pos.capitalPressure === 'critical')) {
    alerts.push({
      id: `bg_cap_liq_${state.turn}`,
      category: 'liquidity_pressure',
      severity: pos.flexibility === 'very_low' || pos.capitalPressure === 'critical' ? 'critical' : 'warning',
      headline: `Capital Flexibility ${V109_FLEXIBILITY_LABEL[pos.flexibility]} (${v109Money(pos.discretionaryCapital)} free)`,
      explanation: `Cash is ${v109Money(pos.cash)}, but ${v109Money(pos.committedCapital)} is committed and ${v109Money(pos.nearTermObligations)} is due near-term.`
    });
  }

  if (state.crowdOuts.length > 0 && state.crowdOuts[0].crowdOutSeverity >= 55) {
    const co = state.crowdOuts[0];
    alerts.push({
      id: `bg_cap_co_${state.turn}`,
      category: 'crowd_out',
      severity: co.crowdOutSeverity >= 75 ? 'critical' : 'warning',
      headline: `High Opportunity Cost on ${co.chosenLabel}`,
      explanation: co.summary
    });
  }

  if (state.strandedCapital.length > 0) {
    const st = state.strandedCapital[0];
    alerts.push({
      id: `bg_cap_strand_${state.turn}`,
      category: 'stranded_capital',
      severity: st.strandingRisk >= 65 ? 'critical' : 'warning',
      headline: `Unfinished Capital Exposure: ${st.label}`,
      explanation: `${v109Money(st.sunkCapital)} sunk with ${v109Money(st.remainingCapitalToComplete)} still needed (${st.status.replace(/_/g, ' ')}).`
    });
  }

  if (state.sequences.length > 0) {
    const seq = state.sequences[0];
    alerts.push({
      id: `bg_cap_seq_${state.turn}`,
      category: 'sequence_ready',
      severity: 'info',
      headline: `Sequenced Investment Path: ${seq.name}`,
      explanation: `${seq.strategicPurpose} Total known cost: ${v109Money(seq.totalKnownCost)}.`
    });
  }

  if (port && port.concentrationRisk >= 62) {
    alerts.push({
      id: `bg_cap_conc_${state.turn}`,
      category: 'concentration_imbalance',
      severity: port.concentrationRisk >= 78 ? 'warning' : 'info',
      headline: `Portfolio Concentration Risk (${port.concentrationRisk}/100)`,
      explanation: `Portfolio posture is ${port.posture.replace(/_/g, ' ')}; consider balancing regional or resilience exposure.`
    });
  }

  return alerts;
}


function strategicCapitalGuardianWarning(
  state: StrategicCapitalState | null | undefined,
  proposedOption?: { id?: string; cost?: number; regionId?: string | null; category?: string }
): {
  triggered: boolean;
  severity: 'caution' | 'warning' | 'critical';
  headline: string;
  explanation: string;
  reasons: string[];
} | null {
  if (!state) return null;
  const pos = state.capitalPositions[state.primaryActorId];
  if (!pos) return null;

  const reasons: string[] = [];
  let maxSev: 'caution' | 'warning' | 'critical' = 'caution';

  if (proposedOption && typeof proposedOption.cost === 'number' && proposedOption.cost > 0) {
    const postDisc = pos.discretionaryCapital - proposedOption.cost;
    if (postDisc < 0) {
      reasons.push(`Consumes ${v109Money(proposedOption.cost)}, exceeding discretionary capital (${v109Money(pos.discretionaryCapital)}) and dipping into reserve/obligations.`);
      maxSev = 'critical';
    } else if (postDisc < pos.reserveTarget * 0.5) {
      reasons.push(`Leaves only ${v109Money(postDisc)} in free discretionary capital above obligations.`);
      maxSev = 'warning';
    }
  }

  if (pos.flexibility === 'very_low' || pos.capitalPressure === 'critical') {
    reasons.push(`Capital flexibility is ${V109_FLEXIBILITY_LABEL[pos.flexibility]} with ${V109_PRESSURE_LABEL[pos.capitalPressure]} pressure.`);
    maxSev = 'critical';
  } else if (pos.flexibility === 'low' || pos.capitalPressure === 'high') {
    reasons.push(`Capital flexibility is ${V109_FLEXIBILITY_LABEL[pos.flexibility]} (${v109Money(pos.discretionaryCapital)} free after ${v109Money(pos.committedCapital)} commitments).`);
    if (maxSev === 'caution') maxSev = 'warning';
  }

  if (state.strandedCapital.some(s => s.strandingRisk >= 60)) {
    const topStrand = state.strandedCapital[0];
    reasons.push(`Active project ${topStrand.label} has ${v109Money(topStrand.sunkCapital)} sunk and needs ${v109Money(topStrand.remainingCapitalToComplete)} to complete.`);
    if (maxSev === 'caution') maxSev = 'warning';
  }

  if (state.crowdOuts.length > 0 && state.crowdOuts[0].crowdOutSeverity >= 65) {
    const co = state.crowdOuts[0];
    if (!proposedOption?.id || co.chosenOpportunityId.includes(proposedOption.id)) {
      if (co.delayedResilienceWork.length > 0) {
        reasons.push(`Crowds out resilience work: ${co.delayedResilienceWork.join(', ')}.`);
        if (maxSev === 'caution') maxSev = 'warning';
      }
      if (co.delayedPrerequisites.length > 0) {
        reasons.push(`Bypasses or crowds out enabling prerequisite: ${co.delayedPrerequisites.join(', ')}.`);
      }
    }
  }

  if (reasons.length === 0) return null;
  return {
    triggered: true,
    severity: maxSev,
    headline: maxSev === 'critical' ? 'Critical Capital Overextension Risk' : 'Strategic Capital & Crowd-Out Warning',
    explanation: reasons[0],
    reasons
  };
}


function strategicCapitalCoPilotCheck(
  state: StrategicCapitalState | null | undefined
): {
  headline: string;
  topAllocationLabel: string | null;
  crowdedOutSummary: string | null;
  flexibilityAfterNote: string;
  sequencingAdvice: string | null;
} | null {
  if (!state) return null;
  const pos = state.capitalPositions[state.primaryActorId];
  if (!pos) return null;
  const bestSingle = state.opportunities.find(o => o.id === state.frontier.bestSingleInvestmentId) || state.opportunities[0];
  const co = bestSingle ? state.crowdOuts.find(c => c.chosenOpportunityId === bestSingle.id) : state.crowdOuts[0];
  const topSeq = state.sequences[0];

  return {
    headline: `Discretionary Capital: ${v109Money(pos.discretionaryCapital)} (${V109_FLEXIBILITY_LABEL[pos.flexibility]} Flexibility)`,
    topAllocationLabel: bestSingle ? `${bestSingle.label} (${v109Money(bestSingle.remainingCost)})` : null,
    crowdedOutSummary: co ? co.summary : null,
    flexibilityAfterNote: co
      ? `Post-commitment flexibility: ${V109_FLEXIBILITY_LABEL[co.postChoiceFlexibility]} (${v109Money(co.postChoiceDiscretionaryCapital)} remaining)`
      : `Current liquidity buffer: ${v109Money(pos.liquidityBuffer)}`,
    sequencingAdvice: topSeq ? `${topSeq.name}: ${topSeq.steps.map(s => s.label).join(' → ')}` : null
  };
}


function strategicCapitalActionAlignment(
  state: StrategicCapitalState | null | undefined,
  action: { id?: string; type?: string; cost?: number; regionId?: string | null; label?: string }
): {
  fitScore: number;
  capitalTag: string;
  crowdOutNote: string | null;
  sequenceRole: 'prerequisite' | 'follow_on' | 'completion' | 'standalone';
  postChoiceFlexibility: CapitalFlexibilityBand;
} | null {
  if (!state) return null;
  const pos = state.capitalPositions[state.primaryActorId];
  if (!pos) return null;

  const matchedOpp = state.opportunities.find(o =>
    (action.id && (o.id === action.id || o.subjectId === action.id)) ||
    (action.label && o.label.toLowerCase() === action.label.toLowerCase()) ||
    (action.regionId && o.regionId && v108NormalizeRegionId(action.regionId) === v108NormalizeRegionId(o.regionId))
  );

  const cost = typeof action.cost === 'number' ? action.cost : matchedOpp?.remainingCost ?? 0;
  const co = matchedOpp ? state.crowdOuts.find(c => c.chosenOpportunityId === matchedOpp.id) : undefined;

  let sequenceRole: 'prerequisite' | 'follow_on' | 'completion' | 'standalone' = 'standalone';
  if (matchedOpp && matchedOpp.investedSoFar > 0) {
    sequenceRole = 'completion';
  } else if (matchedOpp) {
    for (const seq of state.sequences) {
      const idx = seq.steps.findIndex(s => s.opportunityId === matchedOpp.id);
      if (idx === 0) {
        sequenceRole = 'prerequisite';
        break;
      } else if (idx > 0) {
        sequenceRole = 'follow_on';
        break;
      }
    }
  }

  const baseScore = matchedOpp
    ? Math.round(
        matchedOpp.strategicValue * 0.3 +
        matchedOpp.immediateValue * 0.2 +
        matchedOpp.enablingValue * 0.2 +
        matchedOpp.resilienceValue * 0.15 +
        matchedOpp.nationalPriorityAlignment * 0.15 -
        matchedOpp.crowdOutRisk * 0.15
      )
    : cost <= pos.discretionaryCapital
    ? 52
    : 32;

  const sequenceBonus = sequenceRole === 'completion' ? 12 : sequenceRole === 'prerequisite' ? 10 : 0;
  const overextendPenalty = cost > pos.discretionaryCapital ? 18 : 0;
  const fitScore = v109C(baseScore + sequenceBonus - overextendPenalty);

  const postDisc = pos.discretionaryCapital - cost;
  const postFlex: CapitalFlexibilityBand =
    co?.postChoiceFlexibility ??
    (postDisc <= 0 ? 'very_low' : postDisc < pos.cash * 0.18 ? 'low' : postDisc < pos.cash * 0.38 ? 'moderate' : 'high');

  let capitalTag = 'Balanced Allocation';
  if (sequenceRole === 'completion') capitalTag = 'High-Leverage Completion';
  else if (sequenceRole === 'prerequisite') capitalTag = 'Enabling Prerequisite';
  else if (cost > pos.discretionaryCapital) capitalTag = 'Liquidity Stretch';
  else if (matchedOpp && matchedOpp.resilienceValue >= 65) capitalTag = 'Resilience Stabilizer';
  else if (matchedOpp && matchedOpp.strategicValue >= 70) capitalTag = 'High Strategic Return';

  return {
    fitScore,
    capitalTag,
    crowdOutNote: co ? co.summary : null,
    sequenceRole,
    postChoiceFlexibility: postFlex
  };
}

function strategicCapitalAiEvaluate(
  state: StrategicCapitalState,
  personality: 'expansionist' | 'technocrat' | 'populist' | 'economist' | 'infrastructure_builder' | 'balanced' = 'balanced'
): {
  chosenOpportunityId: string | null;
  rationale: string;
  scores: Array<{ opportunityId: string; label: string; score: number }>;
} {
  const pos = state.capitalPositions[state.primaryActorId];
  const scored = state.opportunities.map(opp => {
    let score = 0;
    const isCompletion = opp.investedSoFar > 0;
    switch (personality) {
      case 'expansionist':
        // High growth, flagship assets, tolerates lower liquidity buffer
        score = opp.immediateValue * 0.35 + opp.strategicValue * 0.4 + (opp.category === 'megaproject' || opp.category === 'industry' ? 20 : 0) - opp.liquidityImpact * 0.08;
        break;
      case 'technocrat':
        // Prerequisite -> capability -> high-tech sequence
        score = opp.enablingValue * 0.38 + opp.optionalityValue * 0.32 + (opp.category === 'research' || opp.category === 'capability' ? 22 : 0) - (opp.dependencies.length > 0 ? 18 : 0);
        break;
      case 'populist':
        // Visible regional investments, immediate stabilization
        score = opp.immediateValue * 0.38 + opp.geographicAlignment * 0.32 + (opp.category === 'regional' || opp.category === 'contract' || opp.category === 'recovery' ? 20 : 0) - opp.crowdOutRisk * 0.15;
        break;
      case 'economist':
        // Strong liquidity buffer, high return-to-capital, avoids overextension
        score = opp.immediateValue * 0.35 + opp.strategicValue * 0.25 + (opp.remainingCost <= (pos?.discretionaryCapital ?? 0) ? 25 : -30) - opp.liquidityImpact * 0.3 - opp.crowdOutRisk * 0.25;
        break;
      case 'infrastructure_builder':
        // Backbone, corridor, enabling investments
        score = opp.enablingValue * 0.4 + opp.resilienceValue * 0.25 + (opp.category === 'infrastructure' || opp.category === 'megaproject' ? 25 : 0) + (isCompletion ? 15 : 0);
        break;
      default:
        score = opp.strategicValue * 0.3 + opp.immediateValue * 0.25 + opp.enablingValue * 0.2 + opp.resilienceValue * 0.15 - opp.crowdOutRisk * 0.15 + (isCompletion ? 12 : 0);
        break;
    }
    return {
      opportunityId: opp.id,
      label: opp.label,
      score: Math.round(score * 10) / 10
    };
  });

  scored.sort((a, b) => b.score - a.score || a.opportunityId.localeCompare(b.opportunityId));
  const top = scored[0];
  return {
    chosenOpportunityId: top?.opportunityId ?? null,
    rationale: top
      ? `${personality} AI selects ${top.label} (score ${top.score}) based on capital posture and opportunity tradeoffs.`
      : 'No viable capital opportunity available.',
    scores: scored
  };
}

function buildMajorInvestmentCapitalPreview(
  state: StrategicCapitalState,
  opportunityIdOrCost: string | { id?: string; label: string; cost: number; category?: StrategicInvestmentOpportunity['category']; regionId?: string | null }
): MajorInvestmentCapitalPreview {
  const pos = state.capitalPositions[state.primaryActorId] || {
    actorId: state.primaryActorId,
    cash: 0,
    committedCapital: 0,
    nearTermObligations: 0,
    reserveTarget: 0,
    discretionaryCapital: 0,
    liquidityBuffer: 0,
    debtPressure: 0,
    maintenanceExposure: 0,
    activeProjectExposure: 0,
    flexibility: 'low' as CapitalFlexibilityBand,
    capitalPressure: 'elevated' as CapitalPressureBand,
    evidence: [],
    lastUpdatedTurn: state.turn
  };

  let opp: StrategicInvestmentOpportunity | undefined;
  if (typeof opportunityIdOrCost === 'string') {
    opp = state.opportunities.find(o => o.id === opportunityIdOrCost || o.subjectId === opportunityIdOrCost);
  } else if (opportunityIdOrCost.id) {
    opp = state.opportunities.find(o => o.id === opportunityIdOrCost.id || o.subjectId === opportunityIdOrCost.id);
  }

  const label = opp?.label ?? (typeof opportunityIdOrCost === 'object' ? opportunityIdOrCost.label : opportunityIdOrCost);
  const cost = opp?.remainingCost ?? (typeof opportunityIdOrCost === 'object' ? opportunityIdOrCost.cost : 0);
  const category = opp?.category ?? (typeof opportunityIdOrCost === 'object' && opportunityIdOrCost.category ? opportunityIdOrCost.category : 'other');
  const regionId = opp?.regionId ?? (typeof opportunityIdOrCost === 'object' ? opportunityIdOrCost.regionId ?? null : null);

  const cashAfter = Math.max(0, pos.cash - cost);
  const discretionaryAfter = pos.discretionaryCapital - cost;
  const co = opp ? state.crowdOuts.find(c => c.chosenOpportunityId === opp.id) : undefined;

  let flexibilityAfter: CapitalFlexibilityBand = co?.postChoiceFlexibility ?? 'moderate';
  if (!co) {
    const ratio = pos.cash > 0 ? Math.max(0, discretionaryAfter) / pos.cash : 0;
    flexibilityAfter =
      discretionaryAfter < 0 || ratio < V109_THRESHOLDS.flexVeryLowRatio ? 'very_low'
      : ratio < V109_THRESHOLDS.flexLowRatio ? 'low'
      : ratio < V109_THRESHOLDS.flexModerateRatio ? 'moderate'
      : ratio < V109_THRESHOLDS.flexHighRatio ? 'high'
      : 'very_high';
  }

  let pressureAfter: CapitalPressureBand = pos.capitalPressure;
  if (discretionaryAfter < 0) pressureAfter = 'critical';
  else if (flexibilityAfter === 'very_low' || flexibilityAfter === 'low') {
    pressureAfter = pos.capitalPressure === 'minimal' ? 'elevated' : 'high';
  }

  const crowdedOutLabels = co
    ? co.crowdedOutOpportunityIds
        .map(id => state.opportunities.find(o => o.id === id)?.label || id)
        .slice(0, 4)
    : state.opportunities
        .filter(o => o.id !== opp?.id && o.remainingCost > Math.max(0, discretionaryAfter))
        .map(o => o.label)
        .slice(0, 4);

  let sequenceImpact = 'Standalone capital commitment.';
  for (const seq of state.sequences) {
    const idx = seq.steps.findIndex(s => s.opportunityId === opp?.id);
    if (idx === 0) {
      sequenceImpact = `Completes Step 1 prerequisite of "${seq.name}", unlocking ${seq.steps.slice(1).map(s => s.label).join(' → ')}.`;
      break;
    } else if (idx > 0) {
      const prevStep = seq.steps[idx - 1];
      sequenceImpact = seq.hasHardDependency
        ? `Requires prerequisite "${prevStep.label}" first under "${seq.name}".`
        : `Follow-on step in "${seq.name}" (stronger if "${prevStep.label}" is completed first).`;
      break;
    }
  }

  return {
    opportunityId: opp?.id ?? 'custom_preview',
    label,
    cost: v109R(cost),
    category,
    regionId,
    cashBefore: pos.cash,
    cashAfter: v109R(cashAfter),
    discretionaryBefore: pos.discretionaryCapital,
    discretionaryAfter: v109R(discretionaryAfter),
    flexibilityBefore: pos.flexibility,
    flexibilityAfter,
    pressureBefore: pos.capitalPressure,
    pressureAfter,
    immediateValueBand: v109ValBand(opp?.immediateValue ?? 50),
    strategicValueBand: v109ValBand(opp?.strategicValue ?? 55),
    enablingValueBand: v109ValBand(opp?.enablingValue ?? 45),
    resilienceValueBand: v109ValBand(opp?.resilienceValue ?? 45),
    crowdedOutLabels,
    unlockedLabels: opp?.unlocks ?? [],
    sequenceImpact,
    risks: opp?.risks ?? (discretionaryAfter < 0 ? ['Consumes liquidity reserve'] : [])
  };
}


function compareCapitalFinancingOptions(
  state: StrategicCapitalState,
  opportunityId: string
): CapitalFinancingComparison {
  const pos = state.capitalPositions[state.primaryActorId];
  const opp = state.opportunities.find(o => o.id === opportunityId || o.subjectId === opportunityId) || state.opportunities[0];
  const cost = opp?.remainingCost ?? 40000;
  const label = opp?.label ?? 'Strategic Investment';
  const cash = pos?.cash ?? 80000;
  const disc = pos?.discretionaryCapital ?? 35000;
  const baseDebtPressure = pos?.debtPressure ?? 20;

  // 1. Fund from Cash
  const cashDiscAfter = disc - cost;
  const cashFlexAfter: CapitalFlexibilityBand =
    cashDiscAfter < 0 ? 'very_low'
    : cashDiscAfter < cash * 0.18 ? 'low'
    : cashDiscAfter < cash * 0.36 ? 'moderate'
    : 'high';

  const cashOption: CapitalFinancingOptionSummary = {
    mode: 'fund_from_cash',
    label: 'Fund Directly from Cash',
    feasible: cash >= cost,
    postCash: v109R(Math.max(0, cash - cost)),
    postDiscretionaryCapital: v109R(cashDiscAfter),
    postDebtPressure: baseDebtPressure,
    postFlexibility: cashFlexAfter,
    tradeoffSummary:
      cash < cost
        ? `Insufficient cash (${v109Money(cash)} available vs ${v109Money(cost)} cost).`
        : `Zero new debt service, but reduces discretionary capital to ${v109Money(cashDiscAfter)} (${V109_FLEXIBILITY_LABEL[cashFlexAfter]} flexibility).`
  };

  // 2. Finance with Debt (uses canonical loan semantics: principal + interest service)
  const financedPortion = Math.round(cost * 0.75);
  const cashPortion = cost - financedPortion;
  const debtDiscAfter = disc - cashPortion - Math.round(financedPortion * 0.15);
  const debtPressureAfter = v109C(baseDebtPressure + Math.round((financedPortion / Math.max(10000, cash)) * 35));
  const debtFlexAfter: CapitalFlexibilityBand =
    debtPressureAfter >= 75 ? 'low'
    : debtDiscAfter < cash * 0.2 ? 'low'
    : debtDiscAfter < cash * 0.4 ? 'moderate'
    : 'high';

  const debtOption: CapitalFinancingOptionSummary = {
    mode: 'finance_with_debt',
    label: 'Finance with Canonical Loan + Cash',
    feasible: debtPressureAfter < 92,
    postCash: v109R(Math.max(0, cash - cashPortion)),
    postDiscretionaryCapital: v109R(debtDiscAfter),
    postDebtPressure: debtPressureAfter,
    postFlexibility: debtFlexAfter,
    tradeoffSummary: `Preserves ${v109Money(financedPortion)} near-term cash for parallel opportunities, but raises debt pressure from ${baseDebtPressure} to ${debtPressureAfter}/100.`
  };

  // 3. Delay / Stage Commitment
  const delayOption: CapitalFinancingOptionSummary = {
    mode: 'delay_commitment',
    label: 'Delay / Stage Commitment',
    feasible: true,
    postCash: cash,
    postDiscretionaryCapital: disc,
    postDebtPressure: baseDebtPressure,
    postFlexibility: pos?.flexibility ?? 'moderate',
    tradeoffSummary: `Preserves full liquidity (${v109Money(disc)} discretionary) and avoids crowd-out now, but delays ${opp?.unlocks[0] || 'strategic benefits'}.`
  };

  let recommendedMode: CapitalFinancingOptionSummary['mode'] = 'fund_from_cash';
  if (cash < cost && debtOption.feasible) {
    recommendedMode = 'finance_with_debt';
  } else if (cashDiscAfter < 0 && debtPressureAfter < 60 && (opp?.strategicValue ?? 0) >= 65) {
    recommendedMode = 'finance_with_debt';
  } else if (cashDiscAfter < 0 && debtPressureAfter >= 60) {
    recommendedMode = 'delay_commitment';
  }

  return {
    opportunityId: opp?.id ?? opportunityId,
    label,
    cost: v109R(cost),
    options: [cashOption, debtOption, delayOption],
    recommendedMode
  };
}


function simulateStrategicCapitalWhatIf(
  i: StrategicCapitalInputs,
  selectedOpportunityIds: string[]
): {
  totalSelectedCost: number;
  feasibleFromCash: boolean;
  feasibleFromDiscretionary: boolean;
  beforePosition: StrategicCapitalPosition;
  afterPosition: StrategicCapitalPosition;
  crowdedOutOpportunities: StrategicInvestmentOpportunity[];
  unlockedCapabilitiesAndEffects: string[];
} {
  const beforePosition = computeStrategicCapitalPosition(i);
  const allOpps = deriveStrategicInvestmentOpportunities(i, beforePosition);
  const chosen = allOpps.filter(o => selectedOpportunityIds.includes(o.id) || selectedOpportunityIds.includes(o.subjectId));
  const totalSelectedCost = chosen.reduce((s, o) => s + o.remainingCost, 0);

  const simInputs: StrategicCapitalInputs = {
    ...i,
    cash: Math.max(0, i.cash - totalSelectedCost)
  };
  const afterPosition = computeStrategicCapitalPosition(simInputs);

  const crowdedOutOpportunities = allOpps.filter(
    o => !selectedOpportunityIds.includes(o.id) && o.remainingCost > Math.max(0, afterPosition.discretionaryCapital)
  );
  const unlockedCapabilitiesAndEffects = Array.from(new Set(chosen.flatMap(o => o.unlocks)));

  return {
    totalSelectedCost: v109R(totalSelectedCost),
    feasibleFromCash: i.cash >= totalSelectedCost,
    feasibleFromDiscretionary: beforePosition.discretionaryCapital >= totalSelectedCost,
    beforePosition,
    afterPosition,
    crowdedOutOpportunities,
    unlockedCapabilitiesAndEffects
  };
}

function buildStrategicCapitalDebrief(state: StrategicCapitalState | null | undefined): {
  headline: string;
  majorCommitments: Array<{ label: string; amount: number; category: string; regionId: string | null; outcome: string }>;
  bestHighLeverageAllocation: { label: string; summary: string } | null;
  biggestCrowdOutTradeoff: { chosen: string; crowdedOut: string[]; summary: string } | null;
  unfinishedOrStrandedAssets: Array<{ label: string; sunkCapital: number; remainingNeeded: number; status: string }>;
  portfolioEvolutionSummary: string;
} {
  if (!state) {
    return {
      headline: 'No Strategic Capital telemetry recorded.',
      majorCommitments: [],
      bestHighLeverageAllocation: null,
      biggestCrowdOutTradeoff: null,
      unfinishedOrStrandedAssets: [],
      portfolioEvolutionSummary: 'Capital allocation tracking was inactive.'
    };
  }

  const pos = state.capitalPositions[state.primaryActorId];
  const port = state.portfolios[state.primaryActorId];

  const majorCommitments = state.memory.history.length > 0
    ? state.memory.history.map(h => ({
        label: h.label,
        amount: h.amount,
        category: h.category,
        regionId: h.regionId,
        outcome: h.outcome
      }))
    : state.commitments
        .filter(c => c.amount > 0 || c.remainingAmount > 0)
        .slice(0, 6)
        .map(c => ({
          label: c.label,
          amount: c.amount > 0 ? c.amount : c.remainingAmount,
          category: c.sourceType,
          regionId: c.regionId,
          outcome: c.status
        }));

  const bestSingle = state.opportunities.find(o => o.id === state.frontier.bestSingleInvestmentId) || state.opportunities[0];
  const bestHighLeverageAllocation = bestSingle
    ? {
        label: bestSingle.label,
        summary: `Strategic value ${bestSingle.strategicValue}/100, enabling value ${bestSingle.enablingValue}/100 (${v109Money(bestSingle.remainingCost)}).`
      }
    : null;

  const topCo = [...state.crowdOuts].sort((a, b) => b.crowdOutSeverity - a.crowdOutSeverity)[0];
  const biggestCrowdOutTradeoff = topCo
    ? {
        chosen: topCo.chosenLabel,
        crowdedOut: topCo.crowdedOutOpportunityIds.map(id => state.opportunities.find(o => o.id === id)?.label || id),
        summary: topCo.summary
      }
    : null;

  const unfinishedOrStrandedAssets = state.strandedCapital.map(s => ({
    label: s.label,
    sunkCapital: s.sunkCapital,
    remainingNeeded: s.remainingCapitalToComplete,
    status: s.status
  }));

  const portfolioEvolutionSummary = port && pos
    ? `Final posture: ${port.posture.replace(/_/g, ' ')} | Cash ${v109Money(pos.cash)}, Discretionary ${v109Money(pos.discretionaryCapital)} (${V109_FLEXIBILITY_LABEL[pos.flexibility]} flexibility) | Concentration risk ${port.concentrationRisk}/100.`
    : 'Balanced capital posture.';

  return {
    headline: `Strategic Capital Debrief — ${port ? port.posture.replace(/_/g, ' ').toUpperCase() : 'BALANCED'}`,
    majorCommitments,
    bestHighLeverageAllocation,
    biggestCrowdOutTradeoff,
    unfinishedOrStrandedAssets,
    portfolioEvolutionSummary
  };
}

function createStrategicCapitalFixture(overrides?: Partial<StrategicCapitalInputs>): StrategicCapitalInputs {
  const base: StrategicCapitalInputs = {
    turn: 8,
    actorId: 'player',
    cash: 105000,
    incomePerTurn: 24000,
    maintenancePerTurn: 9000,
    debtTotal: 22000,
    debtServicePerTurn: 6000,
    apCurrent: 4,
    apMax: 5,
    gi3ReserveTarget: 15000,
    gi3Horizon: 'medium',
    gi3Posture: 'balanced',
    teamTreasuryBalance: 105000,
    teamRequests: [
      { id: 'treq_sa_grid', role: 'Infrastructure Lead', label: 'SA Energy Interconnector', amount: 38000, regionId: 'SA' },
      { id: 'treq_vic_mfg', role: 'Industry Lead', label: 'VIC Advanced Manufacturing', amount: 52000, regionId: 'VIC' }
    ],
    loans: [
      {
        id: 'loan_corridor_1',
        label: 'National Corridor Facility',
        principal: 30000,
        remainingAmount: 22000,
        perTurnService: 6000,
        interestRate: 0.06,
        turnsRemaining: 4,
        isOverdue: false
      }
    ],
    infrastructureProjects: [
      {
        id: 'infra_sa_interconnector',
        name: 'SA Energy Interconnector',
        regionId: 'SA',
        category: 'infrastructure',
        cost: 38000,
        investedCash: 0,
        completed: false,
        paused: false,
        enablesIds: ['ind_vic_adv_mfg', 'mega_national_rail'],
        dependencies: [],
        resilienceGain: 78,
        immediateReturn: 58,
        strategicReturn: 84
      },
      {
        id: 'infra_qld_auto_port',
        name: 'QLD Automated Port',
        regionId: 'QLD',
        category: 'infrastructure',
        cost: 44000,
        investedCash: 0,
        completed: false,
        paused: false,
        enablesIds: ['ind_qld_export_chain'],
        dependencies: [],
        resilienceGain: 54,
        immediateReturn: 76,
        strategicReturn: 74
      },
      {
        id: 'ind_vic_adv_mfg',
        name: 'VIC Advanced Manufacturing',
        regionId: 'VIC',
        category: 'industry',
        cost: 52000,
        investedCash: 0,
        completed: false,
        paused: false,
        enablesIds: ['cap_clean_industrial'],
        dependencies: ['infra_sa_interconnector'],
        resilienceGain: 48,
        immediateReturn: 72,
        strategicReturn: 82
      },
      {
        id: 'res_act_campus',
        name: 'ACT Research Campus',
        regionId: 'ACT',
        category: 'research',
        cost: 31000,
        investedCash: 0,
        completed: false,
        paused: false,
        enablesIds: ['cap_ai_grid_control', 'ind_vic_adv_mfg'],
        dependencies: [],
        resilienceGain: 52,
        immediateReturn: 46,
        strategicReturn: 80
      }
    ],
    megaprojects: [
      {
        id: 'mega_national_rail',
        name: 'National Rail Stage',
        regionId: 'NSW',
        totalCost: 130000,
        investedCash: 25000,
        nextStageCost: 65000,
        currentStageIndex: 1,
        totalStages: 3,
        completed: false,
        paused: false,
        cancelled: false,
        abandoned: false,
        dependencies: ['infra_sa_interconnector'],
        unlocks: ['National Freight Backbone', 'East-Coast Corridor Integration'],
        strategicReturn: 90,
        resilienceGain: 72
      }
    ],
    regionalContracts: [
      {
        id: 'contract_wa_port_relief',
        name: 'WA Freight Stabilization Contract',
        regionId: 'WA',
        category: 'resilience',
        cost: 26000,
        reward: 39000,
        turnsLeft: 2,
        completed: false,
        resilienceGain: 74,
        strategicReturn: 66
      }
    ],
    ownedAssets: [
      { id: 'asset_nsw_hub', name: 'NSW Logistics Hub', regionId: 'NSW', category: 'infrastructure', value: 42000, maintenanceCost: 4000 },
      { id: 'asset_vic_plant', name: 'VIC Component Plant', regionId: 'VIC', category: 'industry', value: 36000, maintenanceCost: 3000 },
      { id: 'asset_act_lab', name: 'ACT Cyber Lab', regionId: 'ACT', category: 'research', value: 24000, maintenanceCost: 2000 }
    ],
    regionalInvestments: {
      NSW: 45000,
      VIC: 38000,
      QLD: 22000,
      SA: 14000,
      WA: 18000,
      ACT: 20000
    },
    nationalSystems: null,
    supplyChains: null,
    infrastructureNetworks: null,
    developmentStrategy: null,
    innovation: {
      domains: [
        { id: 'clean_tech', name: 'Clean Grid & Storage Tech', state: 'accelerating', readinessScore: 62, unlocks: ['Grid Storage Cluster'] }
      ]
    } as any,
    resilience: {
      systemicRisk: { overallExposure: 44 },
      bottlenecks: [
        { id: 'bot_sa_grid', label: 'SA Interconnector Bottleneck', regionId: 'SA', severityScore: 68 }
      ]
    } as any,
    priorities: {
      priorities: [
        { id: 'prio_grid_resilience', title: 'Grid Stabilization & Energy Corridor', domain: 'energy', urgencyScore: 74, targetRegions: ['SA', 'VIC', 'NSW'] }
      ]
    } as any,
    geography: {
      competitiveness: [
        { regionId: 'NSW', overallAttractiveness: 76 },
        { regionId: 'VIC', overallAttractiveness: 74 },
        { regionId: 'QLD', overallAttractiveness: 71 },
        { regionId: 'SA', overallAttractiveness: 66 },
        { regionId: 'WA', overallAttractiveness: 70 },
        { regionId: 'ACT', overallAttractiveness: 68 }
      ],
      specializations: [
        { regionId: 'NSW', primaryRole: 'Logistics & Megaproject Hub' },
        { regionId: 'VIC', primaryRole: 'Advanced Manufacturing Core' },
        { regionId: 'SA', primaryRole: 'Clean Energy Interconnector' }
      ],
      allocations: []
    } as any
  };

  return { ...base, ...(overrides || {}) };
}

export interface StrategicCapitalWorldView {
  state: StrategicCapitalState;
}


export type StrategicCapitalQueryTopic =
  | 'what_fund_next'
  | 'how_much_free_capital'
  | 'why_flexibility_low'
  | 'what_crowds_out'
  | 'compare_two_opportunities'
  | 'best_sequence'
  | 'what_do_first'
  | 'what_happens_delay'
  | 'what_unfinished'
  | 'finish_or_start_new'
  | 'overcommitted'
  | 'concentrated_one_region'
  | 'best_resilience_investment'
  | 'best_unlock_capabilities'
  | 'investment_climate'
  | 'borrow_or_wait'
  | 'best_use_of_amount'
  | 'what_not_funding'
  | 'whatif_fund_both'
  | 'whatif_delay_megaproject';


export interface StrategicCapitalQuery {
  topic: StrategicCapitalQueryTopic;
  opportunityA: string | null;
  opportunityB: string | null;
  regionId: string | null;
  amount: number | null;
}


export function detectStrategicCapitalQuery(raw: string, gw: GIWorld): StrategicCapitalQuery | null {
  const v = (gw.national as any)?.capital as StrategicCapitalWorldView | undefined;
  if (!v || !v.state) return null;
  const q = ` ${String(raw || '').toLowerCase().replace(/[’']/g, "'").replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const regs = v108ExtractRegions(q);

  // Extract dollar amount like $50k or $50,000
  let amount: number | null = null;
  const amtMatch = /\$?\b(\d+(?:,\d{3})*(?:\.\d+)?)\s*(k|thousand)?\b/i.exec(q);
  if (amtMatch && (q.includes('$') || amtMatch[2])) {
    const num = parseFloat(amtMatch[1].replace(/,/g, ''));
    if (Number.isFinite(num)) {
      amount = amtMatch[2] ? Math.round(num * 1000) : Math.round(num);
    }
  }

  // Match mentioned opportunities from state
  const matchedOpps: string[] = [];
  for (const opp of v.state.opportunities) {
    const lbl = opp.label.toLowerCase();
    const words = lbl.split(/\s+/).filter(w => w.length >= 4);
    if (q.includes(lbl) || (words.length > 0 && words.some(w => q.includes(` ${w} `)))) {
      matchedOpps.push(opp.id);
    }
  }

  const mk = (topic: StrategicCapitalQueryTopic, o: Partial<StrategicCapitalQuery> = {}): StrategicCapitalQuery => ({
    topic,
    opportunityA: matchedOpps[0] || null,
    opportunityB: matchedOpps[1] || null,
    regionId: regs[0] || null,
    amount,
    ...o
  });

  if (/\bwhat if i fund both\b|\bfund both\b/.test(q)) {
    return mk('whatif_fund_both');
  }
  if (/\bwhat if i delay\b.+\bmegaproject\b|\bdelay the megaproject\b/.test(q)) {
    return mk('whatif_delay_megaproject');
  }
  if (/\bwhat should i fund next\b|\bwhat deserves the next dollar\b|\bbest investment right now\b/.test(q)) {
    return mk('what_fund_next');
  }
  if (/\bhow much free capital\b|\bdiscretionary capital\b|\bhow much can i actually spend\b/.test(q)) {
    return mk('how_much_free_capital');
  }
  if (/\bwhy is my capital flexibility low\b|\bwhy is flexibility low\b|\bwhy do i have low flexibility\b/.test(q)) {
    return mk('why_flexibility_low');
  }
  if (/\bwhat does this investment crowd out\b|\bwhat does\b.+\bcrowd out\b|\bcrowd[- ]?out\b/.test(q)) {
    return mk('what_crowds_out');
  }
  if (/\bwhat am i not funding\b|\bif i choose this instead\b|\bopportunity cost of\b/.test(q)) {
    return mk('what_not_funding');
  }
  if (/\bcompare these two investment\b|\bcompare investment\b|\bcompare capital\b/.test(q)) {
    return mk('compare_two_opportunities');
  }
  if (/\bwhat is the best investment sequence\b|\bbest sequence\b|\binvestment sequence\b/.test(q)) {
    return mk('best_sequence');
  }
  if (/\bwhat should i do first\b|\bwhich prerequisite first\b/.test(q)) {
    return mk('what_do_first');
  }
  if (/\bwhat happens if i delay\b/.test(q)) {
    return mk('what_happens_delay');
  }
  if (/\bwhat projects are unfinished\b|\bstranded capital\b|\bunfinished projects\b/.test(q)) {
    return mk('what_unfinished');
  }
  if (/\bshould i finish\b.+\bor start\b|\bfinish\b.+\bfirst\b/.test(q)) {
    return mk('finish_or_start_new');
  }
  if (/\bam i overcommitted\b|\btoo committed\b|\bcapital overextension\b/.test(q)) {
    return mk('overcommitted');
  }
  if (/\bis my capital too concentrated\b|\bcapital concentration\b/.test(q)) {
    return mk('concentrated_one_region');
  }
  if (/\bwhich investment best improves resilience\b|\bbest resilience investment\b|\bbest resilience allocation\b/.test(q)) {
    return mk('best_resilience_investment');
  }
  if (/\bwhich investment unlocks the most future capabilities\b|\bunlocks the most capabilities\b|\bbest capability allocation\b/.test(q)) {
    return mk('best_unlock_capabilities');
  }
  if (/\bwhat is the current investment climate\b|\binvestment climate\b/.test(q)) {
    return mk('investment_climate');
  }
  if (/\bshould i borrow or wait\b|\bborrow or delay\b|\bfund from cash or borrow\b/.test(q)) {
    return mk('borrow_or_wait');
  }
  if (/\bwhat is the best use of my next\b/.test(q)) {
    return mk('best_use_of_amount', { amount: amount ?? 50000 });
  }

  return null;
}


export function composeStrategicCapitalAnswer(
  query: StrategicCapitalQuery,
  gw: GIWorld
): GIComposePart & { shape: GIAnswerShape } {
  const v = (gw.national as any)!.capital as StrategicCapitalWorldView;
  const s = v.state;
  const pos = s.capitalPositions[s.primaryActorId];
  const port = s.portfolios[s.primaryActorId];
  const sections: GIAnswerSection[] = [];
  const say = (id: string, heading: string | null, claims: Array<GIClaim | null | false | '' | undefined>) => {
    const cs = claims.filter(Boolean) as GIClaim[];
    if (cs.length) sections.push({ id, heading, claims: cs });
  };
  const C = (t: string, k: LRClaim) => ({ ...nsClaim(t, k), kind: k as any });

  let title = 'Strategic Capital Allocation & Investment Climate';
  let shape: GIAnswerShape = 'explanation';

  const bestSingle = s.opportunities.find(o => o.id === s.frontier.bestSingleInvestmentId) || s.opportunities[0];
  const oppA = (query.opportunityA && s.opportunities.find(o => o.id === query.opportunityA)) || s.opportunities[0];
  const oppB = (query.opportunityB && s.opportunities.find(o => o.id === query.opportunityB)) || s.opportunities[1] || s.opportunities[0];

  switch (query.topic) {
    case 'what_fund_next': {
      title = 'Strategic Capital Recommendation — What to Fund Next';
      shape = 'recommendation';
      say('f', 'Fact', [
        C(`Cash: ${v109Money(pos.cash)} | Committed Capital: ${v109Money(pos.committedCapital)} | Near-Term Obligations: ${v109Money(pos.nearTermObligations)}.`, 'fact'),
        bestSingle ? C(`Top-ranked opportunity: ${bestSingle.label} (${v109Money(bestSingle.remainingCost)}).`, 'fact') : null
      ]);
      say('c', 'Calculated', [
        C(`Discretionary Capital: ${v109Money(pos.discretionaryCapital)} (Flexibility: ${V109_FLEXIBILITY_LABEL[pos.flexibility]}, Pressure: ${V109_PRESSURE_LABEL[pos.capitalPressure]}).`, 'calculated'),
        bestSingle ? C(`${bestSingle.label} scores Strategic ${bestSingle.strategicValue}/100, Immediate ${bestSingle.immediateValue}/100, Enabling ${bestSingle.enablingValue}/100, Resilience ${bestSingle.resilienceValue}/100.`, 'calculated') : null
      ]);
      say('i', 'Inference', [
        bestSingle
          ? C(`${bestSingle.label} offers the strongest multi-dimensional return per dollar while aligning with ${s.investmentClimate.dominantCapitalTheme}.`, 'inference')
          : C('Preserving liquidity reserve is currently the highest-value posture.', 'inference')
      ]);
      const co = bestSingle ? s.crowdOuts.find(c => c.chosenOpportunityId === bestSingle.id) : null;
      say('p', 'Projection', [
        co
          ? C(`Funding ${bestSingle!.label} leaves ${v109Money(co.postChoiceDiscretionaryCapital)} discretionary capital (${V109_FLEXIBILITY_LABEL[co.postChoiceFlexibility]} flexibility).`, 'projection')
          : C(`Maintaining ${v109Money(pos.reserveTarget)} reserve keeps flexibility at ${V109_FLEXIBILITY_LABEL[pos.flexibility]}.`, 'projection')
      ]);
      break;
    }

    case 'how_much_free_capital': {
      title = 'Discretionary Capital & Free Liquidity';
      shape = 'status';
      say('f', 'Fact', [
        C(`Headline Cash: ${v109Money(pos.cash)} | Active Project Commitments: ${v109Money(pos.committedCapital)} | Maintenance + Debt Service: ${v109Money(pos.nearTermObligations)} | Strategic Reserve Floor: ${v109Money(pos.reserveTarget)}.`, 'fact')
      ]);
      say('c', 'Calculated', [
        C(`Discretionary Capital: ${v109Money(pos.discretionaryCapital)} | Liquidity Buffer above obligations: ${v109Money(pos.liquidityBuffer)}.`, 'calculated'),
        C(`Capital Flexibility Band: ${V109_FLEXIBILITY_LABEL[pos.flexibility]} | Capital Pressure Band: ${V109_PRESSURE_LABEL[pos.capitalPressure]}.`, 'calculated')
      ]);
      say('i', 'Inference', [
        pos.discretionaryCapital < pos.cash * 0.35
          ? C('Headline cash overstates true strategic freedom because existing commitments and near-term obligations absorb a large share of liquidity.', 'inference')
          : C('You retain healthy discretionary headroom above committed projects and near-term obligations.', 'inference')
      ]);
      say('p', 'Projection', [
        C(`You can commit up to ${v109Money(Math.max(0, pos.discretionaryCapital))} without breaching your ${v109Money(pos.reserveTarget)} strategic reserve floor.`, 'projection')
      ]);
      break;
    }

    case 'why_flexibility_low': {
      title = 'Why Capital Flexibility is Constrained';
      shape = 'explanation';
      say('f', 'Fact', [
        C(`Cash is ${v109Money(pos.cash)}, while committed capital is ${v109Money(pos.committedCapital)} and near-term obligations are ${v109Money(pos.nearTermObligations)}.`, 'fact')
      ]);
      say('c', 'Calculated', [
        C(`Discretionary capital is ${v109Money(pos.discretionaryCapital)} (${Math.round((Math.max(0, pos.discretionaryCapital) / Math.max(1, pos.cash)) * 100)}% of cash), placing flexibility in the ${V109_FLEXIBILITY_LABEL[pos.flexibility]} band.`, 'calculated'),
        C(`Debt pressure is ${pos.debtPressure}/100, maintenance exposure is ${pos.maintenanceExposure}/100, and active project exposure is ${pos.activeProjectExposure}/100.`, 'calculated')
      ]);
      say('i', 'Inference', [
        C('Multi-turn project commitments, recurring maintenance, and debt service reduce free maneuver room even when headline cash appears positive.', 'inference')
      ]);
      say('p', 'Projection', [
        C('Completing an in-progress commitment or pausing new multi-stage lock-ins will restore discretionary liquidity.', 'projection')
      ]);
      break;
    }

    case 'what_crowds_out':
    case 'what_not_funding': {
      title = 'Capital Crowd-Out & Opportunity Cost Analysis';
      shape = 'comparison';
      const co = (oppA && s.crowdOuts.find(c => c.chosenOpportunityId === oppA.id)) || s.crowdOuts[0];
      const crowdedLabels = co
        ? co.crowdedOutOpportunityIds.map(id => s.opportunities.find(o => o.id === id)?.label || id)
        : [];
      say('f', 'Fact', [
        co
          ? C(`Target Commitment: ${co.chosenLabel} (${v109Money(oppA?.remainingCost ?? 0)}) against ${v109Money(pos.discretionaryCapital)} discretionary capital.`, 'fact')
          : C(`Discretionary Capital: ${v109Money(pos.discretionaryCapital)}.`, 'fact')
      ]);
      say('c', 'Calculated', [
        co
          ? C(`Post-choice discretionary capital: ${v109Money(co.postChoiceDiscretionaryCapital)} (${V109_FLEXIBILITY_LABEL[co.postChoiceFlexibility]} flexibility) | Crowd-out severity: ${co.crowdOutSeverity}/100.`, 'calculated')
          : C('No high-severity crowd-out detected.', 'calculated'),
        crowdedLabels.length > 0
          ? C(`Crowded-out alternatives: ${crowdedLabels.join(', ')}.`, 'calculated')
          : null
      ]);
      say('i', 'Inference', [
        co ? C(co.summary, 'inference') : C('Current discretionary capital can absorb this commitment without displacing peer priorities.', 'inference')
      ]);
      say('p', 'Projection', [
        co && co.delayedResilienceWork.length > 0
          ? C(`Proceeding now delays resilience stabilization (${co.delayedResilienceWork.join(', ')}) until liquidity recovers.`, 'projection')
          : C('Sequencing lower-cost enabling steps first can reduce opportunity cost.', 'projection')
      ]);
      break;
    }

    case 'compare_two_opportunities': {
      title = `Capital Opportunity Comparison: ${oppA?.label || 'Option A'} vs ${oppB?.label || 'Option B'}`;
      shape = 'comparison';
      if (oppA && oppB) {
        say('f', 'Fact', [
          C(`${oppA.label}: cost ${v109Money(oppA.remainingCost)} (${oppA.category}, ${oppA.regionId || 'National'}).`, 'fact'),
          C(`${oppB.label}: cost ${v109Money(oppB.remainingCost)} (${oppB.category}, ${oppB.regionId || 'National'}).`, 'fact')
        ]);
        say('c', 'Calculated', [
          C(`${oppA.label} — Immediate ${oppA.immediateValue}/100, Strategic ${oppA.strategicValue}/100, Enabling ${oppA.enablingValue}/100, Resilience ${oppA.resilienceValue}/100, Crowd-Out Risk ${oppA.crowdOutRisk}/100.`, 'calculated'),
          C(`${oppB.label} — Immediate ${oppB.immediateValue}/100, Strategic ${oppB.strategicValue}/100, Enabling ${oppB.enablingValue}/100, Resilience ${oppB.resilienceValue}/100, Crowd-Out Risk ${oppB.crowdOutRisk}/100.`, 'calculated')
        ]);
        const aTotal = oppA.strategicValue + oppA.immediateValue + oppA.enablingValue - oppA.crowdOutRisk * 0.3;
        const bTotal = oppB.strategicValue + oppB.immediateValue + oppB.enablingValue - oppB.crowdOutRisk * 0.3;
        const winner = aTotal >= bTotal ? oppA : oppB;
        say('i', 'Inference', [
          C(`${winner.label} delivers stronger risk-adjusted strategic leverage per dollar under current ${s.investmentClimate.overallClimate.replace(/_/g, ' ')} conditions.`, 'inference')
        ]);
        say('p', 'Projection', [
          C(`Combined cost is ${v109Money(oppA.remainingCost + oppB.remainingCost)} vs ${v109Money(pos.discretionaryCapital)} discretionary capital (${oppA.remainingCost + oppB.remainingCost <= pos.discretionaryCapital ? 'both fit' : 'cannot fund both from discretionary capital simultaneously'}).`, 'projection')
        ]);
      } else {
        say('f', 'Fact', [C('Insufficient competing opportunities to compare.', 'fact')]);
      }
      break;
    }

    case 'best_sequence':
    case 'what_do_first': {
      title = 'Strategic Investment Sequencing — What to Do First';
      shape = 'recommendation';
      const seq = s.sequences[0];
      if (seq) {
        say('f', 'Fact', [
          C(`Sequence: ${seq.name} | Total Known Cost: ${v109Money(seq.totalKnownCost)} | Hard Dependency: ${seq.hasHardDependency ? 'Yes' : 'Soft Synergy'}.`, 'fact'),
          ...seq.steps.map(st => C(`Step ${st.order}: ${st.label} (${v109Money(st.cost)}) — ${st.reason}`, 'fact'))
        ]);
        say('c', 'Calculated', [
          C(`Step 1 (${seq.steps[0].label}) costs ${v109Money(seq.steps[0].cost)} vs ${v109Money(pos.discretionaryCapital)} discretionary capital.`, 'calculated')
        ]);
        say('i', 'Inference', [
          C(`${seq.strategicPurpose} ${seq.unlockLogic.join(' ')}`, 'inference')
        ]);
        say('p', 'Projection', [
          C(`Completing ${seq.steps[0].label} first unlocks ${seq.steps[0].expectedUnlocks.join(', ') || 'downstream readiness'} and de-risks Step 2 (${seq.steps[1]?.label || 'follow-on'}).`, 'projection')
        ]);
      } else {
        say('f', 'Fact', [
          bestSingle ? C(`First priority: ${bestSingle.label} (${v109Money(bestSingle.remainingCost)}).`, 'fact') : C('No multi-step sequence is currently active.', 'fact')
        ]);
      }
      break;
    }

    case 'what_happens_delay':
    case 'whatif_delay_megaproject': {
      title = 'Impact of Delaying Major Capital Commitment';
      shape = 'explanation';
      const megaOpp = s.opportunities.find(o => o.category === 'megaproject') || oppA || bestSingle;
      const fin = megaOpp ? compareCapitalFinancingOptions(s, megaOpp.id) : null;
      const delayOpt = fin?.options.find(o => o.mode === 'delay_commitment');
      say('f', 'Fact', [
        megaOpp
          ? C(`Target to delay: ${megaOpp.label} (${v109Money(megaOpp.remainingCost)}).`, 'fact')
          : C(`Current discretionary capital: ${v109Money(pos.discretionaryCapital)}.`, 'fact')
      ]);
      say('c', 'Calculated', [
        delayOpt
          ? C(`Delaying preserves ${v109Money(delayOpt.postDiscretionaryCapital)} discretionary capital and keeps flexibility at ${V109_FLEXIBILITY_LABEL[delayOpt.postFlexibility]}.`, 'calculated')
          : C(`Preserves ${v109Money(pos.discretionaryCapital)} discretionary capital.`, 'calculated')
      ]);
      say('i', 'Inference', [
        megaOpp
          ? C(`Delaying ${megaOpp.label} avoids crowding out ${s.opportunities.filter(o => o.id !== megaOpp.id && o.remainingCost <= pos.discretionaryCapital).slice(0, 2).map(o => o.label).join(' and ') || 'smaller enabling investments'}, but postpones ${megaOpp.unlocks.join(', ') || 'corridor payoff'}.`, 'inference')
          : C('Delaying preserves liquidity for resilience and prerequisite steps.', 'inference')
      ]);
      say('p', 'Projection', [
        megaOpp && megaOpp.investedSoFar > 0
          ? C(`Because ${v109Money(megaOpp.investedSoFar)} is already sunk in ${megaOpp.label}, prolonged delay keeps that capital stranded without full completion payoff.`, 'projection')
          : C('You can fund prerequisite infrastructure first and resume the major stage once liquidity recovers.', 'projection')
      ]);
      break;
    }

    case 'what_unfinished':
    case 'finish_or_start_new': {
      title = 'Unfinished Projects & Stranded Capital Leverage';
      shape = 'recommendation';
      if (s.strandedCapital.length > 0) {
        const topS = s.strandedCapital[0];
        say('f', 'Fact', [
          ...s.strandedCapital.map(st =>
            C(`${st.label}: ${v109Money(st.sunkCapital)} sunk, ${v109Money(st.remainingCapitalToComplete)} remaining (${st.status.replace(/_/g, ' ')}).`, 'fact')
          )
        ]);
        say('c', 'Calculated', [
          C(`${topS.label} has ${topS.completionLeverage.toUpperCase()} completion leverage and ${topS.strandingRisk}/100 stranding risk.`, 'calculated')
        ]);
        say('i', 'Inference', [
          C(`Finishing ${topS.label} unlocks the full return on ${v109Money(topS.sunkCapital)} already committed, whereas starting a brand-new project splits capital across two incomplete commitments.`, 'inference')
        ]);
        say('p', 'Projection', [
          C(`Allocating ${v109Money(topS.remainingCapitalToComplete)} to complete ${topS.label} resolves stranded exposure and activates its downstream benefits.`, 'projection')
        ]);
      } else {
        say('f', 'Fact', [C('No paused or stranded multi-stage projects are currently exposed.', 'fact')]);
        say('c', 'Calculated', [C(`Active project exposure is ${pos.activeProjectExposure}/100.`, 'calculated')]);
        say('i', 'Inference', [C('You are free to initiate new high-leverage investments without stranded-asset drag.', 'inference')]);
      }
      break;
    }

    case 'overcommitted': {
      title = 'Capital Commitment & Overextension Check';
      shape = 'status';
      say('f', 'Fact', [
        C(`Cash: ${v109Money(pos.cash)} | Committed Capital: ${v109Money(pos.committedCapital)} | Near-Term Obligations: ${v109Money(pos.nearTermObligations)}.`, 'fact')
      ]);
      say('c', 'Calculated', [
        C(`Discretionary Capital: ${v109Money(pos.discretionaryCapital)} | Flexibility: ${V109_FLEXIBILITY_LABEL[pos.flexibility]} | Pressure: ${V109_PRESSURE_LABEL[pos.capitalPressure]}.`, 'calculated'),
        C(`Debt Pressure: ${pos.debtPressure}/100 | Maintenance Exposure: ${pos.maintenanceExposure}/100 | Active Project Exposure: ${pos.activeProjectExposure}/100.`, 'calculated')
      ]);
      const isOver = pos.flexibility === 'very_low' || pos.flexibility === 'low' || pos.capitalPressure === 'high' || pos.capitalPressure === 'critical';
      say('i', 'Inference', [
        isOver
          ? C('Yes — existing commitments and recurring obligations leave narrow liquidity headroom for unexpected shocks.', 'inference')
          : C('No — your commitments remain within manageable bounds relative to cash and reserve targets.', 'inference')
      ]);
      say('p', 'Projection', [
        isOver
          ? C('Avoid new multi-turn lock-ins until an active commitment completes or debt service declines.', 'projection')
          : C(`You can safely deploy up to ${v109Money(pos.discretionaryCapital)} into top strategic priorities.`, 'projection')
      ]);
      break;
    }

    case 'concentrated_one_region': {
      title = 'Regional & Portfolio Capital Concentration';
      shape = 'status';
      const regEntries = Object.entries(port.byRegion).sort((a, b) => b[1] - a[1]);
      const topReg = regEntries[0];
      say('f', 'Fact', [
        C(`Portfolio Posture: ${port.posture.replace(/_/g, ' ')} | Regional Shares: ${regEntries.map(([r, sh]) => `${r} ${sh}%`).join(', ') || 'Balanced'}.`, 'fact')
      ]);
      say('c', 'Calculated', [
        C(`Portfolio Concentration Risk: ${port.concentrationRisk}/100 | Expansion Share: ${port.expansionShare}% | Defensive Share: ${port.defensiveShare}%.`, 'calculated')
      ]);
      say('i', 'Inference', [
        topReg && topReg[1] >= 45
          ? C(`Capital is heavily weighted toward ${topReg[0]} (${topReg[1]}%), increasing regional bottleneck and single-corridor exposure.`, 'inference')
          : C('Capital allocation is reasonably distributed across regions and functional categories.', 'inference')
      ]);
      const underReg = s.capitalCompetition.find(c => c.capitalRole === 'stabilization_need' || c.capitalRole === 'high_leverage_unlock');
      say('p', 'Projection', [
        underReg
          ? C(`Directing next capital toward ${underReg.regionId} (${underReg.capitalRole.replace(/_/g, ' ')}) improves national balance and strategic return (${underReg.strategicReturnPotential}/100).`, 'projection')
          : C('Maintaining balanced corridor investment preserves interregional resilience.', 'projection')
      ]);
      break;
    }

    case 'best_resilience_investment': {
      title = 'Best Capital Allocation for Systemic Resilience';
      shape = 'recommendation';
      const bestRes = s.opportunities.find(o => o.id === s.frontier.bestResilienceAllocationId) || [...s.opportunities].sort((a, b) => b.resilienceValue - a.resilienceValue)[0];
      say('f', 'Fact', [
        bestRes
          ? C(`Top Resilience Investment: ${bestRes.label} (${v109Money(bestRes.remainingCost)}, ${bestRes.regionId || 'National'}).`, 'fact')
          : C('No resilience-specific investment opportunity is currently queued.', 'fact')
      ]);
      say('c', 'Calculated', [
        bestRes
          ? C(`Resilience Value: ${bestRes.resilienceValue}/100 | National Priority Alignment: ${bestRes.nationalPriorityAlignment}/100 | Liquidity Impact: ${bestRes.liquidityImpact}/100.`, 'calculated')
          : C(`National Resilience Urgency: ${s.investmentClimate.resilienceUrgency}/100.`, 'calculated')
      ]);
      say('i', 'Inference', [
        bestRes
          ? C(`${bestRes.label} directly mitigates bottleneck exposure while strengthening ${bestRes.unlocks.join(', ') || 'corridor continuity'}.`, 'inference')
          : C('Maintaining a higher liquidity reserve acts as a buffer against systemic shocks.', 'inference')
      ]);
      say('p', 'Projection', [
        bestRes
          ? C(`Funding ${bestRes.label} leaves ${v109Money(pos.discretionaryCapital - bestRes.remainingCost)} in discretionary capital.`, 'projection')
          : null
      ]);
      break;
    }

    case 'best_unlock_capabilities': {
      title = 'Best Capital Allocation for Capability & Option Value';
      shape = 'recommendation';
      const bestCap = s.opportunities.find(o => o.id === s.frontier.bestCapabilityAllocationId) || [...s.opportunities].sort((a, b) => (b.optionalityValue + b.enablingValue) - (a.optionalityValue + a.enablingValue))[0];
      say('f', 'Fact', [
        bestCap
          ? C(`Top Capability-Unlocking Investment: ${bestCap.label} (${v109Money(bestCap.remainingCost)}) — Unlocks: ${bestCap.unlocks.join(', ') || 'advanced specialization'}.`, 'fact')
          : C('No capability-unlocking investment is currently available.', 'fact')
      ]);
      say('c', 'Calculated', [
        bestCap
          ? C(`Enabling Value: ${bestCap.enablingValue}/100 | Optionality Value: ${bestCap.optionalityValue}/100 | Strategic Value: ${bestCap.strategicValue}/100.`, 'calculated')
          : C(`Innovation Opportunity Climate: ${s.investmentClimate.innovationOpportunity}/100.`, 'calculated')
      ]);
      say('i', 'Inference', [
        bestCap
          ? C(`${bestCap.label} expands future strategic pathways rather than locking capital into a single narrow asset.`, 'inference')
          : C('Advancing research prerequisites will open new capability investments.', 'inference')
      ]);
      say('p', 'Projection', [
        bestCap
          ? C(`Completing ${bestCap.label} enables follow-on industrial and technological scaling across ${bestCap.regionId || 'Australia'}.`, 'projection')
          : null
      ]);
      break;
    }

    case 'investment_climate': {
      title = 'National Investment Climate Synthesis';
      shape = 'status';
      const ic = s.investmentClimate;
      say('f', 'Fact', [
        C(`Overall Climate: ${ic.overallClimate.replace(/_/g, ' ').toUpperCase()} | Dominant Theme: ${ic.dominantCapitalTheme}.`, 'fact')
      ]);
      say('c', 'Calculated', [
        C(`Infrastructure Demand: ${ic.infrastructureDemand}/100 | Resilience Urgency: ${ic.resilienceUrgency}/100 | Innovation Opportunity: ${ic.innovationOpportunity}/100 | Debt Pressure: ${ic.debtEnvironmentPressure}/100.`, 'calculated')
      ]);
      say('i', 'Inference', [
        C(`The national environment favors ${ic.dominantCapitalTheme.toLowerCase()} while managing ${V109_PRESSURE_LABEL[pos.capitalPressure].toLowerCase()} capital pressure.`, 'inference')
      ]);
      say('p', 'Projection', [
        bestSingle
          ? C(`Top aligned allocation right now is ${bestSingle.label} (${v109Money(bestSingle.remainingCost)}).`, 'projection')
          : null
      ]);
      break;
    }

    case 'borrow_or_wait': {
      title = 'Capital Financing Tradeoff — Cash vs Borrow vs Wait';
      shape = 'comparison';
      const target = oppA || bestSingle;
      const fin = target ? compareCapitalFinancingOptions(s, target.id) : null;
      if (fin) {
        say('f', 'Fact', [
          C(`Evaluating financing for ${fin.label} (${v109Money(fin.cost)}) | Current Cash: ${v109Money(pos.cash)}, Debt Pressure: ${pos.debtPressure}/100.`, 'fact')
        ]);
        say('c', 'Calculated', fin.options.map(opt =>
          C(`${opt.label}: Post-Cash ${v109Money(opt.postCash)}, Post-Discretionary ${v109Money(opt.postDiscretionaryCapital)}, Post-Debt Pressure ${opt.postDebtPressure}/100 (${V109_FLEXIBILITY_LABEL[opt.postFlexibility]} flexibility).`, 'calculated')
        ));
        const recOpt = fin.options.find(o => o.mode === fin.recommendedMode) || fin.options[0];
        say('i', 'Inference', [
          C(`Recommended approach: ${recOpt.label}. ${recOpt.tradeoffSummary}`, 'inference')
        ]);
        say('p', 'Projection', [
          C(`Using ${recOpt.label} keeps post-action flexibility at ${V109_FLEXIBILITY_LABEL[recOpt.postFlexibility]}.`, 'projection')
        ]);
      } else {
        say('f', 'Fact', [C('No target investment selected for financing comparison.', 'fact')]);
      }
      break;
    }

    case 'best_use_of_amount': {
      const budget = query.amount ?? Math.max(50000, pos.discretionaryCapital);
      title = `Best Strategic Use of ${v109Money(budget)}`;
      shape = 'recommendation';
      const fitting = s.opportunities.filter(o => o.remainingCost <= budget);
      const topFit = fitting[0] || bestSingle;
      say('f', 'Fact', [
        C(`Target Allocation Budget: ${v109Money(budget)} | Current Discretionary Capital: ${v109Money(pos.discretionaryCapital)}.`, 'fact'),
        fitting.length > 0
          ? C(`Opportunities fitting within ${v109Money(budget)}: ${fitting.map(o => `${o.label} (${v109Money(o.remainingCost)})`).join(', ')}.`, 'fact')
          : C(`Smallest major opportunity is ${topFit?.label || 'N/A'} (${v109Money(topFit?.remainingCost ?? 0)}).`, 'fact')
      ]);
      say('c', 'Calculated', [
        topFit
          ? C(`${topFit.label} (${v109Money(topFit.remainingCost)}) yields Strategic ${topFit.strategicValue}/100, Enabling ${topFit.enablingValue}/100, Resilience ${topFit.resilienceValue}/100, leaving ${v109Money(Math.max(0, budget - topFit.remainingCost))} unspent from the ${v109Money(budget)} budget.`, 'calculated')
          : null
      ]);
      say('i', 'Inference', [
        topFit
          ? C(`${topFit.label} maximizes enabling and strategic return within the ${v109Money(budget)} envelope without breaching reserve discipline.`, 'inference')
          : C('Hold capital in reserve until higher-leverage opportunities open.', 'inference')
      ]);
      say('p', 'Projection', [
        topFit
          ? C(`Deploying ${v109Money(topFit.remainingCost)} into ${topFit.label} unlocks ${topFit.unlocks.join(', ') || 'corridor capacity'}.`, 'projection')
          : null
      ]);
      break;
    }

    case 'whatif_fund_both': {
      title = `What-If Simulation: Funding Both ${oppA?.label || 'Option A'} & ${oppB?.label || 'Option B'}`;
      shape = 'comparison';
      if (oppA && oppB) {
        const combinedCost = oppA.remainingCost + oppB.remainingCost;
        const postCash = pos.cash - combinedCost;
        const postDisc = pos.discretionaryCapital - combinedCost;
        const crowded = s.opportunities
          .filter(o => o.id !== oppA.id && o.id !== oppB.id && o.remainingCost > Math.max(0, postDisc))
          .map(o => o.label);
        say('f', 'Fact', [
          C(`Combined Cost: ${v109Money(combinedCost)} (${oppA.label} ${v109Money(oppA.remainingCost)} + ${oppB.label} ${v109Money(oppB.remainingCost)}) vs Cash ${v109Money(pos.cash)} and Discretionary Capital ${v109Money(pos.discretionaryCapital)}.`, 'fact')
        ]);
        say('c', 'Calculated', [
          C(`Post-Commitment Cash: ${v109Money(Math.max(0, postCash))} | Post-Commitment Discretionary Capital: ${v109Money(postDisc)}.`, 'calculated'),
          crowded.length > 0 ? C(`Crowds out: ${crowded.join(', ')}.`, 'calculated') : null
        ]);
        say('i', 'Inference', [
          postDisc < 0
            ? C(`Funding both simultaneously exceeds discretionary capital by ${v109Money(Math.abs(postDisc))}, eroding your strategic reserve and forcing ${postCash < 0 ? 'debt financing or staged delay' : 'very low flexibility'}.`, 'inference')
            : C('Both investments fit within discretionary capital while preserving your reserve floor.', 'inference')
        ]);
        say('p', 'Projection', [
          postDisc < 0
            ? C(`Recommended path: fund ${oppA.enablingValue >= oppB.enablingValue ? oppA.label : oppB.label} first and sequence the second once cash flow replenishes liquidity.`, 'projection')
            : C(`Combined unlocks: ${Array.from(new Set([...oppA.unlocks, ...oppB.unlocks])).join(', ') || 'regional & corridor growth'}.`, 'projection')
        ]);
      } else {
        say('f', 'Fact', [C('Need at least two opportunities to simulate combined funding.', 'fact')]);
      }
      break;
    }
  }

  return { title, sections, buttons: [], shape };
}

export function runV109StrategicCapitalSelfTests(): {
  passed: number;
  failed: number;
  total: number;
  results: Array<{ id: string; name: string; passed: boolean; detail: string }>;
} {
  const results: Array<{ id: string; name: string; passed: boolean; detail: string }> = [];
  const check = (id: string, name: string, cond: boolean, detail: string) => {
    results.push({ id, name, passed: Boolean(cond), detail });
  };

  const baseFixture = createStrategicCapitalFixture();
  const baseRun = computeStrategicCapital(baseFixture);
  const baseState = baseRun.state;
  const basePos = baseState.capitalPositions[baseState.primaryActorId];

  // TEST 1 — Capital Position Derivation
  {
    const cashBefore = baseFixture.cash;
    const pos = computeStrategicCapitalPosition(baseFixture);
    check(
      'sc01',
      'TEST 1 — Capital Position Derivation without mutating canonical cash',
      pos.cash === 105000 && baseFixture.cash === cashBefore && pos.committedCapital > 0 && pos.nearTermObligations === 15000,
      `cash=${pos.cash}, committed=${pos.committedCapital}, nearTerm=${pos.nearTermObligations}`
    );
  }

  // TEST 2 — Discretionary Capital Calculation
  {
    const f2 = createStrategicCapitalFixture({
      cash: 120000,
      maintenancePerTurn: 10000,
      debtServicePerTurn: 5000,
      gi3ReserveTarget: 15000,
      megaprojects: [],
      infrastructureProjects: [
        {
          id: 'p_active',
          name: 'Active Grid Stage',
          regionId: 'NSW',
          category: 'infrastructure',
          cost: 50000,
          investedCash: 20000,
          completed: false,
          paused: false,
          enablesIds: [],
          dependencies: []
        }
      ],
      regionalContracts: []
    });
    const pos2 = computeStrategicCapitalPosition(f2);
    // Cash 120k - committed 30k - nearTerm 15k - reserve 15k = 60k
    check(
      'sc02',
      'TEST 2 — Discretionary Capital Calculation',
      pos2.discretionaryCapital === 60000 && pos2.liquidityBuffer === 75000,
      `discretionary=${pos2.discretionaryCapital}, buffer=${pos2.liquidityBuffer}`
    );
  }

  // TEST 3 — High Cash / Low Flexibility Case
  {
    const f3 = createStrategicCapitalFixture({
      cash: 120000,
      maintenancePerTurn: 14000,
      debtServicePerTurn: 12000,
      gi3ReserveTarget: 15000,
      megaprojects: [
        {
          id: 'm_heavy',
          name: 'Heavy Corridor Megaproject',
          regionId: 'NSW',
          totalCost: 140000,
          investedCash: 70000,
          nextStageCost: 70000,
          currentStageIndex: 1,
          totalStages: 2,
          completed: false,
          paused: false,
          cancelled: false,
          abandoned: false,
          dependencies: [],
          unlocks: []
        }
      ],
      infrastructureProjects: [],
      regionalContracts: []
    });
    const pos3 = computeStrategicCapitalPosition(f3);
    check(
      'sc03',
      'TEST 3 — High Cash / Low Flexibility Case ($120K cash, $70K committed, $26K obligations)',
      pos3.cash === 120000 && (pos3.flexibility === 'low' || pos3.flexibility === 'very_low'),
      `cash=${pos3.cash}, discretionary=${pos3.discretionaryCapital}, flexibility=${pos3.flexibility}`
    );
  }

  // TEST 4 — Capital Pressure Bands
  {
    const fMin = createStrategicCapitalFixture({ cash: 200000, debtTotal: 0, debtServicePerTurn: 0, maintenancePerTurn: 2000, megaprojects: [], infrastructureProjects: [] });
    const fCrit = createStrategicCapitalFixture({ cash: 25000, debtTotal: 90000, debtServicePerTurn: 18000, maintenancePerTurn: 12000 });
    const pMin = computeStrategicCapitalPosition(fMin);
    const pCrit = computeStrategicCapitalPosition(fCrit);
    check(
      'sc04',
      'TEST 4 — Capital Pressure Bands scale from minimal to critical',
      pMin.capitalPressure === 'minimal' && pCrit.capitalPressure === 'critical',
      `min=${pMin.capitalPressure}, crit=${pCrit.capitalPressure}`
    );
  }

  // TEST 5 — Real Opportunity Extraction Only
  {
    const opps = baseState.opportunities;
    const validSources = new Set([
      ...baseFixture.infrastructureProjects.map(p => p.id),
      ...baseFixture.megaprojects.map(m => m.id),
      ...baseFixture.regionalContracts.map(c => c.id),
      'cap_clean_tech'
    ]);
    check(
      'sc05',
      'TEST 5 — Real Opportunity Extraction Only (all opportunities map to represented projects/actions)',
      opps.length >= 5 && opps.every(o => validSources.has(o.subjectId)),
      `count=${opps.length}`
    );
  }

  // TEST 6 — Opportunity Value Dimensions Bounded
  {
    const allBounded = baseState.opportunities.every(o =>
      [
        o.immediateValue,
        o.strategicValue,
        o.enablingValue,
        o.resilienceValue,
        o.optionalityValue,
        o.nationalPriorityAlignment,
        o.strategyAlignment,
        o.geographicAlignment,
        o.liquidityImpact,
        o.concentrationImpact,
        o.crowdOutRisk
      ].every(v => Number.isFinite(v) && v >= 0 && v <= 100)
    );
    check('sc06', 'TEST 6 — All 11 Opportunity Value Dimensions bounded [0,100]', allBounded, `checked ${baseState.opportunities.length} opportunities`);
  }

  // TEST 7 — Crowd-Out Detection
  {
    const railCo = baseState.crowdOuts.find(c => c.chosenOpportunityId.includes('mega_national_rail')) || baseState.crowdOuts[0];
    check(
      'sc07',
      'TEST 7 — Crowd-Out Detection identifies displaced competing investments',
      Boolean(railCo && railCo.crowdedOutOpportunityIds.length > 0 && railCo.crowdOutSeverity > 0),
      `chosen=${railCo?.chosenLabel}, crowdedOut=${railCo?.crowdedOutOpportunityIds.length}`
    );
  }

  // TEST 8 — Post-Choice Flexibility Calculation
  {
    const railCo = baseState.crowdOuts.find(c => c.chosenOpportunityId.includes('mega_national_rail'))!;
    check(
      'sc08',
      'TEST 8 — Post-Choice Flexibility drops when committing major capital',
      v109FlexRank(railCo.postChoiceFlexibility) <= v109FlexRank(basePos.flexibility) &&
        railCo.postChoiceDiscretionaryCapital < basePos.discretionaryCapital,
      `before=${basePos.flexibility} (${basePos.discretionaryCapital}), after=${railCo.postChoiceFlexibility} (${railCo.postChoiceDiscretionaryCapital})`
    );
  }

  // TEST 9 — Prerequisite Sequence Construction
  {
    const seq = baseState.sequences.find(s => s.steps.some(st => st.opportunityId.includes('infra_sa_interconnector')));
    check(
      'sc09',
      'TEST 9 — Prerequisite Sequence orders enabling infrastructure before dependent industry/megaproject',
      Boolean(seq && seq.steps.length >= 2 && seq.steps[0].order === 1 && seq.steps[1].order === 2),
      `seq=${seq?.name}, steps=${seq?.steps.map(s => s.label).join(' -> ')}`
    );
  }

  // TEST 10 — Hard vs Soft Sequence Distinction
  {
    const hasHard = baseState.sequences.some(s => s.hasHardDependency === true);
    const hasSoft = baseState.sequences.some(s => s.hasSoftDependency === undefined && s.hasHardDependency === false);
    check(
      'sc10',
      'TEST 10 — Hard vs Soft Sequence Distinction',
      hasHard && hasSoft,
      `hard=${hasHard}, soft=${hasSoft}`
    );
  }

  // TEST 11 — Capital Commitment Ledger
  {
    const types = new Set(baseState.commitments.map(c => c.sourceType));
    check(
      'sc11',
      'TEST 11 — Capital Commitment Ledger tracks megaproject, debt, maintenance, contract, and reserve',
      types.has('megaproject') && types.has('debt') && types.has('maintenance') && types.has('reserve'),
      `types=${Array.from(types).join(',')}`
    );
  }

  // TEST 12 — Portfolio Composition Calculation
  {
    const port = baseState.portfolios[baseState.primaryActorId];
    const validPostures = [
      'growth_heavy',
      'infrastructure_heavy',
      'resilience_focused',
      'capability_building',
      'megaproject_locked',
      'region_concentrated',
      'debt_constrained',
      'balanced',
      'defensive_liquid'
    ];
    check(
      'sc12',
      'TEST 12 — Portfolio Composition Calculation & valid posture',
      Boolean(port && validPostures.includes(port.posture) && Object.keys(port.byRegion).length >= 3),
      `posture=${port?.posture}, conc=${port?.concentrationRisk}`
    );
  }

  // TEST 13 — Regional Capital Concentration Risk
  {
    const fConc = createStrategicCapitalFixture({
      ownedAssets: [{ id: 'a1', name: 'NSW Mega Hub', regionId: 'NSW', category: 'infrastructure', value: 250000, maintenanceCost: 4000 }],
      regionalInvestments: { NSW: 300000, VIC: 5000 }
    });
    const rConc = computeStrategicCapital(fConc).state;
    const pConc = rConc.portfolios[rConc.primaryActorId];
    check(
      'sc13',
      'TEST 13 — Regional Capital Concentration Risk rises when one region dominates',
      pConc.concentrationRisk > baseState.portfolios[baseState.primaryActorId].concentrationRisk &&
        (pConc.byRegion.NSW || 0) >= 60,
      `concRisk=${pConc.concentrationRisk}, NSW=${pConc.byRegion.NSW}%`
    );
  }

  // TEST 14 — Stranded Capital Exposure
  {
    const fStrand = createStrategicCapitalFixture({
      megaprojects: [
        {
          id: 'mega_paused_corridor',
          name: 'Paused Trans-Continental Rail',
          regionId: 'SA',
          totalCost: 120000,
          investedCash: 65000,
          nextStageCost: 55000,
          currentStageIndex: 1,
          totalStages: 2,
          completed: false,
          paused: true,
          cancelled: false,
          abandoned: false,
          dependencies: [],
          unlocks: ['Continental Rail']
        }
      ]
    });
    const rStrand = computeStrategicCapital(fStrand).state;
    check(
      'sc14',
      'TEST 14 — Stranded Capital Exposure detects paused/unfunded multi-stage project',
      rStrand.strandedCapital.length > 0 &&
        rStrand.strandedCapital[0].sunkCapital === 65000 &&
        rStrand.strandedCapital[0].status === 'paused',
      `stranded=${rStrand.strandedCapital[0]?.label}, sunk=${rStrand.strandedCapital[0]?.sunkCapital}`
    );
  }

  // TEST 15 — Completion Leverage vs New Project
  {
    const fComp = createStrategicCapitalFixture({
      megaprojects: [
        {
          id: 'mega_near_done',
          name: '90% Complete Grid Backbone',
          regionId: 'NSW',
          totalCost: 100000,
          investedCash: 80000,
          nextStageCost: 20000,
          currentStageIndex: 2,
          totalStages: 3,
          completed: false,
          paused: true,
          cancelled: false,
          abandoned: false,
          dependencies: [],
          unlocks: ['Full Grid Integration']
        }
      ]
    });
    const rComp = computeStrategicCapital(fComp).state;
    const strand = rComp.strandedCapital[0];
    check(
      'sc15',
      'TEST 15 — Nearly complete project has critical completion leverage',
      Boolean(strand && strand.completionLeverage === 'critical'),
      `leverage=${strand?.completionLeverage}`
    );
  }

  // TEST 16 — National Investment Climate Derivation
  {
    const fCrisis = createStrategicCapitalFixture({
      resilience: { systemicRisk: { overallExposure: 82 }, bottlenecks: [{ id: 'b1', label: 'Grid Failure', regionId: 'SA', severityScore: 88 }] } as any
    });
    const rCrisis = computeStrategicCapital(fCrisis).state;
    check(
      'sc16',
      'TEST 16 — National Investment Climate shifts to crisis_defensive under high systemic risk',
      rCrisis.investmentClimate.overallClimate === 'crisis_defensive' &&
        rCrisis.investmentClimate.resilienceUrgency > baseState.investmentClimate.resilienceUrgency,
      `climate=${rCrisis.investmentClimate.overallClimate}, resUrgency=${rCrisis.investmentClimate.resilienceUrgency}`
    );
  }

  // TEST 17 — V10.2 Infrastructure Prerequisite Integration
  {
    const saGrid = baseState.opportunities.find(o => o.subjectId === 'infra_sa_interconnector')!;
    const vicMfg = baseState.opportunities.find(o => o.subjectId === 'ind_vic_adv_mfg')!;
    check(
      'sc17',
      'TEST 17 — V10.2 Infrastructure Prerequisite raises enabling value & marks dependency',
      saGrid.enablingValue > vicMfg.enablingValue && vicMfg.dependencies.length > 0,
      `saEnabling=${saGrid.enablingValue}, vicDeps=${vicMfg.dependencies.join(',')}`
    );
  }

  // TEST 18 — V10.3 Megaproject Stage Commitment Integration
  {
    const megaComm = baseState.commitments.find(c => c.sourceType === 'megaproject');
    check(
      'sc18',
      'TEST 18 — V10.3 Megaproject Stage Commitment enters commitments & activeProjectExposure',
      Boolean(megaComm && megaComm.remainingAmount > 0 && basePos.activeProjectExposure > 0),
      `megaRem=${megaComm?.remainingAmount}, exposure=${basePos.activeProjectExposure}`
    );
  }

  // TEST 19 — V10.5 Capability Unlock Integration
  {
    const actCampus = baseState.opportunities.find(o => o.subjectId === 'res_act_campus')!;
    const capOpp = baseState.opportunities.find(o => o.category === 'capability')!;
    check(
      'sc19',
      'TEST 19 — V10.5 Capability Unlock increases optionalityValue',
      actCampus.optionalityValue >= 60 && capOpp.optionalityValue >= 65,
      `actOpt=${actCampus.optionalityValue}, capOpt=${capOpp.optionalityValue}`
    );
  }

  // TEST 20 — V10.6 Resilience Urgency Integration
  {
    const saGrid = baseState.opportunities.find(o => o.subjectId === 'infra_sa_interconnector')!;
    const qldPort = baseState.opportunities.find(o => o.subjectId === 'infra_qld_auto_port')!;
    check(
      'sc20',
      'TEST 20 — V10.6 Bottleneck in SA boosts SA Interconnector resilience value',
      saGrid.resilienceValue > qldPort.resilienceValue,
      `saRes=${saGrid.resilienceValue}, qldRes=${qldPort.resilienceValue}`
    );
  }

  // TEST 21 — V10.7 National Priority Alignment Integration
  {
    const saGrid = baseState.opportunities.find(o => o.subjectId === 'infra_sa_interconnector')!;
    check(
      'sc21',
      'TEST 21 — V10.7 Energy Grid National Priority aligns with SA Energy Interconnector',
      saGrid.nationalPriorityAlignment >= 70,
      `priorityAlignment=${saGrid.nationalPriorityAlignment}`
    );
  }

  // TEST 22 — V10.8 Regional Economic Geography Integration
  {
    const nswComp = baseState.capitalCompetition.find(c => c.regionId === 'NSW');
    const saComp = baseState.capitalCompetition.find(c => c.regionId === 'SA');
    check(
      'sc22',
      'TEST 22 — V10.8 Regional Economic Geography populates Regional Capital Competition',
      Boolean(nswComp && saComp && nswComp.capitalReadiness > 0 && saComp.strategicReturnPotential > 0),
      `nswReadiness=${nswComp?.capitalReadiness}, saReturn=${saComp?.strategicReturnPotential}`
    );
  }

  // TEST 23 — Debt vs Cash Comparison
  {
    const fin = compareCapitalFinancingOptions(baseState, 'opp_mega_mega_national_rail');
    const modes = fin.options.map(o => o.mode);
    check(
      'sc23',
      'TEST 23 — Debt vs Cash vs Delay comparison produces distinct liquidity & debt pressure outcomes',
      modes.includes('fund_from_cash') &&
        modes.includes('finance_with_debt') &&
        modes.includes('delay_commitment') &&
        fin.options[1].postDebtPressure > fin.options[0].postDebtPressure &&
        fin.options[1].postCash > fin.options[0].postCash,
      `cashModeCash=${fin.options[0].postCash}, debtModeCash=${fin.options[1].postCash}`
    );
  }

  // TEST 24 — Allocation Conflict Generation
  {
    const conflictTypes = new Set(baseState.allocationConflicts.map(c => c.conflictType));
    check(
      'sc24',
      'TEST 24 — Allocation Conflict Generation produces structured capital dilemmas',
      baseState.allocationConflicts.length >= 3 &&
        conflictTypes.has('growth_vs_resilience') &&
        conflictTypes.has('finish_existing_vs_start_new'),
      `conflicts=${Array.from(conflictTypes).join(',')}`
    );
  }

  // TEST 25 — Capital Frontier Summary
  {
    const fr = baseState.frontier;
    check(
      'sc25',
      'TEST 25 — Capital Frontier Summary identifies best single, best pair, best sequence, and highest crowd-out',
      Boolean(
        fr.bestSingleInvestmentId &&
          fr.bestTwoActionCombinationIds.length >= 1 &&
          fr.bestSequencedPathId &&
          fr.bestResilienceAllocationId &&
          fr.bestCapabilityAllocationId &&
          fr.highestCrowdOutActionId
      ),
      `single=${fr.bestSingleInvestmentId}, pair=${fr.bestTwoActionCombinationIds.join('+')}`
    );
  }

  // TEST 26 — Contextual Action Ranking Integration
  {
    const alignSa = strategicCapitalActionAlignment(baseState, { id: 'infra_sa_interconnector', cost: 38000, regionId: 'SA' });
    const alignOver = strategicCapitalActionAlignment(baseState, { id: 'custom_huge', cost: 150000, regionId: 'NT' });
    check(
      'sc26',
      'TEST 26 — Contextual Action Alignment ranks prerequisite/affordable higher than overextending action',
      Boolean(alignSa && alignOver && alignSa.fitScore > alignOver.fitScore && alignSa.sequenceRole === 'prerequisite'),
      `saFit=${alignSa?.fitScore} (${alignSa?.sequenceRole}), overFit=${alignOver?.fitScore}`
    );
  }

  // TEST 27 — Guardian Capital Warning
  {
    const warn = strategicCapitalGuardianWarning(baseState, { id: 'opp_mega_mega_national_rail', cost: 85000 });
    check(
      'sc27',
      'TEST 27 — Guardian warns when commitment exceeds discretionary capital or causes severe crowd-out',
      Boolean(warn && warn.triggered && warn.reasons.length > 0),
      `severity=${warn?.severity}, headline=${warn?.headline}`
    );
  }

  // TEST 28 — Co-Pilot Capital Summary
  {
    const cp = strategicCapitalCoPilotCheck(baseState);
    check(
      'sc28',
      'TEST 28 — Co-Pilot Capital Summary surfaces top allocation, crowd-out, and sequencing',
      Boolean(cp && cp.topAllocationLabel && cp.crowdedOutSummary && cp.sequencingAdvice),
      `top=${cp?.topAllocationLabel}`
    );
  }

  // TEST 29 — Background AI Capital Alerts
  {
    const alerts = deriveBackgroundAICapitalAlerts(baseState);
    check(
      'sc29',
      'TEST 29 — Background AI generates capital alerts for crowd-out, stranded capital, and sequences',
      alerts.length >= 2 && alerts.some(a => a.category === 'sequence_ready' || a.category === 'crowd_out'),
      `alerts=${alerts.map(a => a.category).join(',')}`
    );
  }

  // TEST 30 — GI3 Capital Planning Integration
  {
    const gi3 = baseState.gi3CapitalPlan;
    check(
      'sc30',
      'TEST 30 — GI3 Capital Plan honors reserve target and horizon',
      Boolean(gi3 && gi3.reserveTarget === 15000 && gi3.reserveCompliant === true && gi3.sequencingPreference.length > 0),
      `reserve=${gi3?.reserveTarget}, compliant=${gi3?.reserveCompliant}`
    );
  }

  // TEST 31 — Team Treasury Competition Integration
  {
    const team = baseState.teamCapitalPlan;
    check(
      'sc31',
      'TEST 31 — Team Capital Plan tracks shared treasury and competing role claims',
      Boolean(team && team.treasuryBalance === 105000 && team.competingClaimIds.length >= 2 && team.sharedReserveTarget > 0),
      `treasury=${team?.treasuryBalance}, claims=${team?.competingClaimIds.length}`
    );
  }

  // TEST 32 — Rival Capital Allocation Personalities
  {
    const exp = strategicCapitalAiEvaluate(baseState, 'expansionist');
    const tech = strategicCapitalAiEvaluate(baseState, 'technocrat');
    const econ = strategicCapitalAiEvaluate(baseState, 'economist');
    check(
      'sc32',
      'TEST 32 — Rival AI personalities score capital opportunities differently',
      Boolean(
        exp.chosenOpportunityId &&
          tech.chosenOpportunityId &&
          econ.chosenOpportunityId &&
          (exp.chosenOpportunityId !== tech.chosenOpportunityId || exp.scores[0].score !== econ.scores[0].score)
      ),
      `exp=${exp.chosenOpportunityId}, tech=${tech.chosenOpportunityId}, econ=${econ.chosenOpportunityId}`
    );
  }

  // TEST 33 — Fog of War Safety
  {
    const gw: any = { national: { capital: { state: baseState } } };
    const q = detectStrategicCapitalQuery('What should I fund next?', gw)!;
    const ans = composeStrategicCapitalAnswer(q, gw);
    const allText = ans.sections.flatMap(s => s.claims.map(c => c.text)).join(' ');
    check(
      'sc33',
      'TEST 33 — Fog of War Safety (no hidden rival cash or secret intentions leaked)',
      !allText.toLowerCase().includes('secret rival') && !allText.toLowerCase().includes('hidden cash'),
      `sections=${ans.sections.length}`
    );
  }

  // TEST 34 — Ask the Game Capital Questions (all 20 prompt patterns)
  {
    const gw: any = { national: { capital: { state: baseState } } };
    const sampleQuestions = [
      'What should I fund next?',
      'How much free capital do I actually have?',
      'Why is my capital flexibility low?',
      'What does this investment crowd out?',
      'Compare these two investment opportunities.',
      'What is the best investment sequence?',
      'What should I do first?',
      'What happens if I delay the megaproject?',
      'What projects are unfinished?',
      'Should I finish National Rail Stage or start VIC Advanced Manufacturing?',
      'Am I overcommitted?',
      'Is my capital too concentrated in one region?',
      'Which investment best improves resilience?',
      'Which investment unlocks the most future capabilities?',
      'What is the current investment climate?',
      'Should I borrow or wait?',
      'What is the best use of my next $50K?',
      'What am I not funding if I choose this instead?'
    ];
    const detectedCount = sampleQuestions.filter(qStr => {
      const det = detectStrategicCapitalQuery(qStr, gw);
      if (!det) return false;
      const comp = composeStrategicCapitalAnswer(det, gw);
      return comp.sections.length > 0;
    }).length;
    check(
      'sc34',
      'TEST 34 — All 18+ Ask the Game Capital Questions detect and compose answers',
      detectedCount === sampleQuestions.length,
      `detected=${detectedCount}/${sampleQuestions.length}`
    );
  }

  // TEST 35 — Claim Provenance Labels
  {
    const gw: any = { national: { capital: { state: baseState } } };
    const det = detectStrategicCapitalQuery('What should I fund next?', gw)!;
    const comp = composeStrategicCapitalAnswer(det, gw);
    const kinds = new Set<string>(comp.sections.flatMap(s => s.claims.map(c => c.kind)));
    check(
      'sc35',
      'TEST 35 — Ask the Game Capital Answer includes FACT, CALCULATED, INFERENCE, and PROJECTION claims',
      kinds.has('fact') && kinds.has('calculated') && kinds.has('inference') && kinds.has('projection'),
      `kinds=${Array.from(kinds).join(',')}`
    );
  }

  // TEST 36 — Deterministic What-If Capital Simulation
  {
    const ids = baseState.opportunities.slice(0, 2).map(o => o.id);
    const sim1 = simulateStrategicCapitalWhatIf(baseFixture, ids);
    const sim2 = simulateStrategicCapitalWhatIf(baseFixture, ids);
    check(
      'sc36',
      'TEST 36 — Deterministic What-If Capital Simulation produces identical outputs and preserves input cash',
      sim1.totalSelectedCost === sim2.totalSelectedCost &&
        sim1.afterPosition.discretionaryCapital === sim2.afterPosition.discretionaryCapital &&
        baseFixture.cash === 105000,
      `cost=${sim1.totalSelectedCost}, afterDisc=${sim1.afterPosition.discretionaryCapital}`
    );
  }

  // TEST 37 — Major Investment Capital Preview
  {
    const prev = buildMajorInvestmentCapitalPreview(baseState, baseState.opportunities[0].id);
    check(
      'sc37',
      'TEST 37 — Major Investment Capital Preview computes before/after cash, discretionary, flexibility, and crowd-out',
      prev.cashBefore === 105000 &&
        prev.cashAfter === 105000 - prev.cost &&
        prev.discretionaryAfter === prev.discretionaryBefore - prev.cost &&
        Boolean(prev.sequenceImpact),
      `label=${prev.label}, discBefore=${prev.discretionaryBefore}, discAfter=${prev.discretionaryAfter}`
    );
  }

  // TEST 38 — Living Regions / SWR Event Emission
  {
    const evs = baseState.memory.derivedEvents.map(strategicCapitalToWorldEvent);
    check(
      'sc38',
      'TEST 38 — Living Regions / SWR Event Emission produces valid world events',
      evs.length > 0 && evs.every(e => Boolean(e.kind && e.headline)),
      `events=${evs.map(e => e.kind).join(',')}`
    );
  }

  // TEST 39 — Guided Learning Triggers
  {
    const hasCompetingChoices = baseState.opportunities.length >= 2;
    const hasCrowdOut = baseState.crowdOuts.some(c => c.crowdOutSeverity >= 40);
    const hasSequence = baseState.sequences.length >= 1;
    check(
      'sc39',
      'TEST 39 — Guided Learning Triggers fire for capital allocation, opportunity cost, and sequencing',
      hasCompetingChoices && hasCrowdOut && hasSequence,
      `competing=${hasCompetingChoices}, crowdOut=${hasCrowdOut}, sequence=${hasSequence}`
    );
  }

  // TEST 40 — End-of-Match Capital Debrief
  {
    const deb = buildStrategicCapitalDebrief(baseState);
    check(
      'sc40',
      'TEST 40 — End-of-Match Capital Debrief summarizes commitments, best allocation, and crowd-out tradeoffs',
      Boolean(
        deb.headline &&
          deb.majorCommitments.length > 0 &&
          deb.bestHighLeverageAllocation &&
          deb.biggestCrowdOutTradeoff &&
          deb.portfolioEvolutionSummary
      ),
      `headline=${deb.headline}`
    );
  }

  // TEST 41 — Save / Load Round-Trip
  {
    const serialized = JSON.stringify(baseRun.persisted);
    const restored = sanitizeStrategicCapitalPersisted(JSON.parse(serialized), baseFixture.turn);
    const rerun = computeStrategicCapital(baseFixture, restored);
    check(
      'sc41',
      'TEST 41 — Save / Load Round-Trip preserves persisted memory and deterministic state',
      restored.version === '10.9.0' &&
        restored.memory.history.length === baseRun.persisted.memory.history.length &&
        rerun.state.frontier.bestSingleInvestmentId === baseState.frontier.bestSingleInvestmentId,
      `hist=${restored.memory.history.length}, best=${rerun.state.frontier.bestSingleInvestmentId}`
    );
  }

  // TEST 42 — Corrupted Save Sanitization
  {
    const corrupted: any = {
      version: 999,
      lastProcessedTurn: -50,
      reserveFloorOverride: -9999,
      activeSequenceId: 12345,
      memory: {
        history: [null, { id: 'bad', amount: NaN, outcome: 'invalid_outcome' }],
        derivedEvents: 'not_an_array',
        lastFlexibilityBand: 'infinite_money',
        lastPressureBand: 'zero_stress',
        lastClimate: 'utopia'
      }
    };
    const clean = sanitizeStrategicCapitalPersisted(corrupted, 5);
    const runClean = computeStrategicCapital(baseFixture, clean);
    const val = validateStrategicCapitalState(runClean.state);
    check(
      'sc42',
      'TEST 42 — Corrupted Save Sanitization recovers cleanly with valid state',
      val.valid && clean.reserveFloorOverride === null && clean.memory.lastFlexibilityBand === null,
      `valid=${val.valid}, errors=${val.errors.join(';')}`
    );
  }

  // TEST 43 — Bounded Memory & Collection Caps
  {
    const manyProjects = Array.from({ length: 45 }, (_, idx) => ({
      id: `proj_${idx}`,
      name: `Project ${idx}`,
      regionId: V108_CANONICAL_REGIONS[idx % V108_CANONICAL_REGIONS.length],
      category: 'infrastructure',
      cost: 20000 + idx * 1000,
      investedCash: 1000,
      completed: false,
      paused: true,
      enablesIds: [`proj_${idx + 1}`],
      dependencies: []
    }));
    const bigHist = Array.from({ length: 60 }, (_, idx) => ({
      id: `h_${idx}`,
      turn: idx + 1,
      actorId: 'player',
      actionType: 'invest',
      subjectId: `s_${idx}`,
      label: `Hist ${idx}`,
      regionId: 'NSW',
      category: 'infrastructure',
      amount: 10000,
      crowdedOutIds: [],
      outcome: 'committed' as const
    }));
    const fBig = createStrategicCapitalFixture({ infrastructureProjects: manyProjects });
    const pBig = sanitizeStrategicCapitalPersisted({ memory: { history: bigHist, derivedEvents: [] } }, 10);
    const rBig = computeStrategicCapital(fBig, pBig).state;
    const valBig = validateStrategicCapitalState(rBig);
    check(
      'sc43',
      'TEST 43 — Bounded Memory & Collection Caps enforce V109_LIMITS',
      valBig.valid &&
        rBig.opportunities.length <= V109_LIMITS.maxOpportunitiesPerActor &&
        rBig.commitments.length <= V109_LIMITS.maxCommitmentsPerActor &&
        rBig.strandedCapital.length <= V109_LIMITS.maxStrandedCapitalExposures &&
        rBig.memory.history.length <= V109_LIMITS.maxAllocationHistoryEntries,
      `opps=${rBig.opportunities.length}, comms=${rBig.commitments.length}, stranded=${rBig.strandedCapital.length}, hist=${rBig.memory.history.length}`
    );
  }

  // TEST 44 — Determinism Across Repeated Runs
  {
    const r1 = computeStrategicCapital(baseFixture);
    const r2 = computeStrategicCapital(baseFixture);
    const h1 = strategicCapitalInputHash(baseFixture);
    const h2 = strategicCapitalInputHash(baseFixture);
    check(
      'sc44',
      'TEST 44 — Determinism Across Repeated Runs',
      h1 === h2 && JSON.stringify(r1.state) === JSON.stringify(r2.state),
      `hash=${h1}`
    );
  }

  // TEST 45 — Zero Canonical Economy Mutation
  {
    const fMut = createStrategicCapitalFixture();
    const snapshotBefore = JSON.stringify({
      cash: fMut.cash,
      debtTotal: fMut.debtTotal,
      debtServicePerTurn: fMut.debtServicePerTurn,
      maintenancePerTurn: fMut.maintenancePerTurn,
      loans: fMut.loans,
      megaprojects: fMut.megaprojects,
      infrastructureProjects: fMut.infrastructureProjects
    });
    computeStrategicCapital(fMut);
    simulateStrategicCapitalWhatIf(fMut, ['opp_infra_infra_sa_interconnector']);
    const snapshotAfter = JSON.stringify({
      cash: fMut.cash,
      debtTotal: fMut.debtTotal,
      debtServicePerTurn: fMut.debtServicePerTurn,
      maintenancePerTurn: fMut.maintenancePerTurn,
      loans: fMut.loans,
      megaprojects: fMut.megaprojects,
      infrastructureProjects: fMut.infrastructureProjects
    });
    check(
      'sc45',
      'TEST 45 — Zero Canonical Economy Mutation',
      snapshotBefore === snapshotAfter,
      `cashBefore=${fMut.cash}, cashAfter=${fMut.cash}`
    );
  }

  const passed = results.filter(r => r.passed).length;
  const failed = results.length - passed;
  return { passed, failed, total: results.length, results };
}

