// <imports> written by `npm run imports`: do not edit this block
import { useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import { type PublicStabilityState } from '../data/types';
import { fnv1aHashString } from '../assistants/guardian';
import { type V9SelfTestResult } from '../screens/play-experience';
import { claim, type GIAnswerShape, type GIComposePart, type GIWorld } from '../advice/game-intelligence-2';
import { type LivingRegionsState } from './living-regions';
import { type RegionalFactionsState } from './factions';
import { type NationalSystemsState, type NationalSystemsWorldView } from './national-systems';
import { type IndustriesSupplyChainsState } from './industries';
import { type StrategicInfrastructureState } from './infrastructure';
import { MEGAPROJECT_DEF_BY_KIND, type MegaprojectKind, type MegaprojectsPersisted, megaprojectStageView } from './megaprojects';
import { type NationalDevelopmentProfile } from './development-strategy';
import { type InnovationCapabilitiesState } from './innovation';
import { type NationalSystemicRiskState } from './resilience';
import { type NationalPrioritiesState } from './national-priorities';
import { type EconomicGeographyState } from './economic-geography';
import { type StrategicCapitalState } from './strategic-capital';
import { type NationalWorkforceState } from './workforce';
import { type NationalStateCapacityState } from './state-capacity';
import { runIsolatedSuite } from '../core/engine-integrity';
import { isV111Match, v111CrisisIsLive, v111CrisisRegions } from '../data/foundations-v111';
// </imports>
// ============================================================================
// SECTION 20AE: V10.12 PUBLIC FINANCE, NATIONAL BUDGET & FISCAL CAPACITY
// ============================================================================
// PREREQUISITE AUDIT & ARCHITECTURAL BOUNDARY DOCUMENTATION (Parts 1–30, Invariants A–N):
// 1. Audited V10.0 (National Systems), V10.1 (Industries & Supply Chains), V10.2 (Strategic Infrastructure),
//    V10.3 (National Megaprojects), V10.4 (National Development Strategy), V10.5 (Innovation & Capabilities),
//    V10.6 (Resilience & Systemic Risk), V10.7 (Dynamic National Priorities), V10.8 (Economic Geography),
//    V10.9 (Strategic Capital Allocation), V10.10 (Workforce & Human Capital), and V10.11 (State Capacity).
// 2. Canonical Money & Boundary Audit:
//    - Actor Money (`player.money`, `aiPlayer.money`) = private actor cash. NEVER taxed or merged into national revenue.
//    - Actor Loans (`player.loans`, `calculateActorOutstandingDebt`) = private actor debt. NEVER treated as sovereign debt.
//    - Team Treasury (`team.treasuryBalance`, `teamTreasury`) = Team Mode shared tactical cash. NEVER taxed, borrowed from, or counted as fiscal headroom.
//    - Team Economy Governor = Team Mode internal liquidity allocator. Separate from national fiscal capacity.
//    - Auto Mode Modifiers (`taxReliefPct`, `incomeSubsidyPct`) = Auto Mode catch-up balance settings. NEVER treated as national tax/spending policy.
//    - Canonical Resources (`Government Grants`, `Research Funds`) = tradable/holdable actor resources. NEVER treated as the federal treasury balance.
// 3. Architecture Path Selection (Part 1):
//    - PATH B — NORMALIZED FISCAL CAPACITY selected. Uses bounded strategic capacity points (0..100 scale)
//      with qualitative player-facing bands in PLAY (STRONG / HEALTHY / TIGHT / STRAINED / CRITICAL) and
//      exact normalized diagnostics in LAB.

export type FiscalPressureBand =
  | 'comfortable'
  | 'healthy'
  | 'tight'
  | 'strained'
  | 'critical';

export type FiscalSustainabilityBand =
  | 'very_strong'
  | 'strong'
  | 'stable'
  | 'vulnerable'
  | 'unsustainable';

export type MaintenanceBurdenBand =
  | 'low'
  | 'moderate'
  | 'high'
  | 'very_high'
  | 'unsustainable';

export type PublicExpenditureCategory =
  | 'infrastructure'
  | 'maintenance'
  | 'recovery'
  | 'research'
  | 'innovation'
  | 'water'
  | 'energy'
  | 'regional_development'
  | 'resilience'
  | 'emergency'
  | 'administration';

export type PublicCommitmentType =
  | 'capital'
  | 'recurring'
  | 'maintenance'
  | 'emergency'
  | 'recovery'
  | 'contingent';

export type CommitmentFinancingApproach =
  | 'normal_funding'
  | 'debt_funded_acceleration'
  | 'staged_paygo';

export type NationalRevenuePolicy =
  | 'growth_focused'
  | 'balanced'
  | 'revenue_focused';

export type FiscalReservePolicy =
  | 'lean'
  | 'standard'
  | 'prudent';

export interface FiscalEvidence {
  id: string;
  sourceSystem: string;
  sourceId: string;
  factor: string;
  contribution: number;
  regionIds: string[];
  turn: number;
  visibility: 'public' | 'actor_visible';
}

export interface NationalRevenueCapacity {
  structuralCapacity: number;
  currentCapacity: number;
  volatility: number;
  resilience: number;
  trend: 'rising' | 'stable' | 'weakening';
  capacityBand: 'strong' | 'healthy' | 'moderate' | 'weak' | 'critical';
  sources: FiscalEvidence[];
}

export interface PublicCommitment {
  id: string;
  title: string;
  sourceSystem: string;
  sourceId: string;
  category: PublicExpenditureCategory;
  regionIds: string[];
  commitmentType: PublicCommitmentType;
  fiscalLoad: number;
  loadBand: 'low' | 'moderate' | 'high' | 'very_high';
  strategicImportance: number;
  mandatory: boolean;
  temporary: boolean;
  expiryTurn: number | null;
  financingApproach?: CommitmentFinancingApproach;
  privateCoFunded?: boolean;
  explanation: string;
  evidence: FiscalEvidence[];
}

export interface NationalExpenditureProfile {
  byCategory: Record<PublicExpenditureCategory, number>;
  byType: Record<PublicCommitmentType, number>;
  capitalShare: number;
  recurringShare: number;
  maintenanceShare: number;
  temporaryShare: number;
  maintenanceBand: MaintenanceBurdenBand;
  maintenanceByNetwork: Record<'freight' | 'energy' | 'water' | 'digital' | 'research' | 'megaprojects' | 'regional_infra', number>;
}

export interface NationalFiscalPosition {
  revenueCapacity: number;
  baselineCommitments: number;
  maintenanceLoad: number;
  capitalLoad: number;
  recoveryLoad: number;
  temporaryLoad: number;
  emergencyLoad: number;
  debtServiceLoad: number;
  reserveRequirement: number;
  fiscalHeadroom: number;
  headroomBand: 'high' | 'moderate' | 'low' | 'critical';
  pressure: FiscalPressureBand;
  sustainability: FiscalSustainabilityBand;
}

export interface SovereignDebtChange {
  id: string;
  turn: number;
  programId: string;
  deltaLevel: number;
  deltaServiceLoad: number;
  reason: string;
}

export interface SovereignFiscalDebtState {
  enabled: boolean;
  level: number;
  debtServiceLoad: number;
  pressure: 'minimal' | 'manageable' | 'elevated' | 'high' | 'critical';
  borrowingCapacity: number;
  recentChanges: SovereignDebtChange[];
  evidence: FiscalEvidence[];
}

export interface FiscalReserveState {
  target: number;
  available: number;
  adequacy: 'none' | 'weak' | 'adequate' | 'strong';
  emergencyDraw: number;
  recoveryNeed: number;
  evidence: FiscalEvidence[];
}

export interface FiscalPressure {
  id: string;
  category:
    | 'maintenance'
    | 'recovery'
    | 'debt'
    | 'megaproject'
    | 'priority'
    | 'revenue_shock'
    | 'reserve'
    | 'commitment';
  severity: 'minor' | 'meaningful' | 'major' | 'critical';
  sourceIds: string[];
  regionIds: string[];
  temporary: boolean;
  explanation: string;
  evidence: FiscalEvidence[];
}

export interface FiscalFundingConflict {
  id: string;
  commitmentAId: string;
  commitmentATitle: string;
  commitmentBId: string;
  commitmentBTitle: string;
  severity: 'minor' | 'meaningful' | 'major';
  reason:
    | 'limited_headroom'
    | 'reserve_protection'
    | 'debt_pressure'
    | 'maintenance_pressure'
    | 'emergency_priority';
  explanation: string;
}

export interface PriorityFundingGap {
  priorityId: string;
  title: string;
  urgency: string;
  estimatedFiscalNeed: number;
  availableSafeHeadroom: number;
  gapSize: number;
  severity: 'moderate' | 'high' | 'critical';
  mainConflicts: string[];
  explanation: string;
}

export interface RegionalPublicInvestmentExposure {
  regionId: string;
  totalFiscalLoad: number;
  capitalLoad: number;
  maintenanceLoad: number;
  recoveryLoad: number;
  band: 'low' | 'moderate' | 'high' | 'very_high';
  activeCommitmentTitles: string[];
  drivers: string[];
}

export interface FiscalCliffEvent {
  turnOffset: number;
  expectedTurn: number;
  label: string;
  loadDelta: number;
  category:
    | 'maintenance_activation'
    | 'recurring_activation'
    | 'debt_service_step'
    | 'reserve_expiry'
    | 'recovery_expiry';
}

export interface FiscalOutlook {
  horizonTurns: number;
  expectedPressure: 'improving' | 'stable' | 'tightening' | 'deteriorating';
  projectedPressureBand: FiscalPressureBand;
  projectedSustainabilityBand: FiscalSustainabilityBand;
  fiscalCliffDetected: boolean;
  fiscalCliffSummary: string | null;
  cliffEvents: FiscalCliffEvent[];
  upcomingCommitments: string[];
  expiringTemporaryLoads: string[];
  majorRisks: string[];
  majorReliefSources: string[];
  confidence: 'high' | 'moderate' | 'low';
}

export interface FiscalHistoryEntry {
  id: string;
  turn: number;
  kind:
    | 'fiscal_pressure_became_strained'
    | 'fiscal_pressure_became_critical'
    | 'fiscal_headroom_recovered'
    | 'fiscal_reserve_became_weak'
    | 'fiscal_reserve_restored'
    | 'debt_pressure_increased'
    | 'maintenance_burden_became_high'
    | 'funding_conflict_emerged'
    | 'funding_conflict_resolved'
    | 'major_commitment_completed'
    | 'recovery_spending_ended';
  pressure: FiscalPressureBand;
  sustainability: FiscalSustainabilityBand;
  headroom: number;
  maintenanceLoad: number;
  debtLevel: number;
  text: string;
  significance: 'minor' | 'meaningful' | 'major' | 'critical';
  regionIds: string[];
}

export interface MegaprojectFiscalProfile {
  megaprojectId: string;
  constructionLoad: number;
  recurringLoad: number;
  maintenanceLoad: number;
  contingentLoad: number;
  revenueSupportPotential: number;
  resilienceValue: number;
  defaultConstructionTurns?: number;
  category?: PublicExpenditureCategory;
}

export interface FullProgramConstraintSynthesis {
  programId: string;
  title: string;
  capitalReadiness: 'ready' | 'strained' | 'weak' | 'blocked';
  fiscalReadiness: 'ready' | 'strained' | 'weak' | 'blocked';
  workforceReadiness: 'ready' | 'strained' | 'weak' | 'blocked';
  infrastructureReadiness: 'ready' | 'strained' | 'weak' | 'blocked';
  stateCapacityReadiness: 'ready' | 'strained' | 'weak' | 'blocked';
  stakeholderReadiness: 'supportive' | 'mixed' | 'contested' | 'highly_contested';
  overallReadiness: 'ready' | 'caution' | 'strained' | 'high_risk';
  bindingConstraint:
    | 'capital'
    | 'fiscal'
    | 'workforce'
    | 'infrastructure'
    | 'state_capacity'
    | 'stakeholder'
    | 'none';
  fiscalHeadroomAfter: number;
  projectedPressureAfter: FiscalPressureBand;
  maintenanceImpact: number;
  financingApproach: CommitmentFinancingApproach;
  summary: string;
}

export interface NationalPublicFinanceState {
  schemaVersion: string;
  revision: number;
  mode: 'normalized_fiscal_capacity';
  revenuePolicy: NationalRevenuePolicy | null;
  revenue: NationalRevenueCapacity;
  commitments: PublicCommitment[];
  expenditureProfile: NationalExpenditureProfile;
  fiscalPosition: NationalFiscalPosition;
  debt: SovereignFiscalDebtState;
  reserves: FiscalReserveState;
  pressures: FiscalPressure[];
  fundingConflicts: FiscalFundingConflict[];
  priorityFundingGaps: PriorityFundingGap[];
  regionalExposure: Record<string, RegionalPublicInvestmentExposure>;
  programSyntheses: Record<string, FullProgramConstraintSynthesis>;
  outlook: FiscalOutlook;
  history: FiscalHistoryEntry[];
  inputHash: string;
  lastUpdatedTurn: number;
}

export interface PublicFinancePersisted {
  schemaVersion: string;
  revision: number;
  debtEnabled: boolean;
  debtLevel: number;
  debtChanges: SovereignDebtChange[];
  revenuePolicy: NationalRevenuePolicy | null;
  reservePolicy: FiscalReservePolicy;
  financingApproaches: Record<string, CommitmentFinancingApproach>;
  privateCoFundedPrograms: Record<string, boolean>;
  lastPressureBand: FiscalPressureBand;
  lastSustainabilityBand: FiscalSustainabilityBand;
  lastReserveAdequacy: FiscalReserveState['adequacy'];
  lastMaintenanceBand: MaintenanceBurdenBand;
  lastRevenueCapacity: number;
  activeConflictIds: string[];
  completedProgramIds: string[];
  activeRecoveryIds: string[];
  eventCooldowns: Record<string, number>;
  history: FiscalHistoryEntry[];
  lastInputHash: string;
  lastUpdatedTurn: number;
}

export const V1012_SCHEMA_VERSION = 'v10.12.0';

export const PUBLIC_EXPENDITURE_CATEGORIES: readonly PublicExpenditureCategory[] = [
  'infrastructure',
  'maintenance',
  'recovery',
  'research',
  'innovation',
  'water',
  'energy',
  'regional_development',
  'resilience',
  'emergency',
  'administration'
] as const;

export const FISCAL_PRESSURE_RANK: Record<FiscalPressureBand, number> = {
  comfortable: 0,
  healthy: 1,
  tight: 2,
  strained: 3,
  critical: 4
};

export const MAINTENANCE_BURDEN_RANK: Record<MaintenanceBurdenBand, number> = {
  low: 0,
  moderate: 1,
  high: 2,
  very_high: 3,
  unsustainable: 4
};

export const FISCAL_PRESSURE_PLAY_LABEL: Record<FiscalPressureBand, string> = {
  comfortable: 'STRONG',
  healthy: 'HEALTHY',
  tight: 'TIGHT',
  strained: 'STRAINED',
  critical: 'CRITICAL'
};

export const FISCAL_SUSTAINABILITY_LABEL: Record<FiscalSustainabilityBand, string> = {
  very_strong: 'VERY STRONG',
  strong: 'STRONG',
  stable: 'STABLE',
  vulnerable: 'VULNERABLE',
  unsustainable: 'UNSUSTAINABLE'
};

export const FISCAL_SUSTAINABILITY_PLAY_LABEL: Record<FiscalSustainabilityBand, string> = FISCAL_SUSTAINABILITY_LABEL;

export const MAINTENANCE_BURDEN_LABEL: Record<MaintenanceBurdenBand, string> = {
  low: 'LOW',
  moderate: 'MODERATE',
  high: 'HIGH',
  very_high: 'VERY HIGH',
  unsustainable: 'UNSUSTAINABLE'
};

export const V1012_LIMITS = {
  maxCommitments: 28,
  maxFiscalPressures: 14,
  maxFundingConflicts: 10,
  maxOutlookEvents: 10,
  maxFiscalHistory: 36,
  maxRegionalExposureEntries: 8,
  maxEvidencePerBucket: 12,
  maxDebtChanges: 16,
  eventCooldownTurns: 3,
  hysteresisDeadband: 2.0
} as const;

export const V1012_VALID_REGIONS = new Set<string>(['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT', 'ACT']);

export const MEGAPROJECT_FISCAL_PROFILES: Record<string, MegaprojectFiscalProfile> = {
  national_high_speed_rail: {
    megaprojectId: 'national_high_speed_rail',
    constructionLoad: 16,
    recurringLoad: 4,
    maintenanceLoad: 8,
    contingentLoad: 3,
    revenueSupportPotential: 7,
    resilienceValue: 5,
    defaultConstructionTurns: 4,
    category: 'infrastructure'
  },
  national_rail: {
    megaprojectId: 'national_rail',
    constructionLoad: 16,
    recurringLoad: 4,
    maintenanceLoad: 8,
    contingentLoad: 3,
    revenueSupportPotential: 7,
    resilienceValue: 5,
    defaultConstructionTurns: 4,
    category: 'infrastructure'
  },
  eastern_energy_supergrid: {
    megaprojectId: 'eastern_energy_supergrid',
    constructionLoad: 15,
    recurringLoad: 3,
    maintenanceLoad: 7,
    contingentLoad: 3,
    revenueSupportPotential: 6,
    resilienceValue: 7,
    defaultConstructionTurns: 4,
    category: 'energy'
  },
  energy_supergrid: {
    megaprojectId: 'energy_supergrid',
    constructionLoad: 15,
    recurringLoad: 3,
    maintenanceLoad: 7,
    contingentLoad: 3,
    revenueSupportPotential: 6,
    resilienceValue: 7,
    defaultConstructionTurns: 4,
    category: 'energy'
  },
  national_water_security: {
    megaprojectId: 'national_water_security',
    constructionLoad: 14,
    recurringLoad: 3,
    maintenanceLoad: 6,
    contingentLoad: 2,
    revenueSupportPotential: 4,
    resilienceValue: 9,
    defaultConstructionTurns: 4,
    category: 'water'
  },
  water_security: {
    megaprojectId: 'water_security',
    constructionLoad: 14,
    recurringLoad: 3,
    maintenanceLoad: 6,
    contingentLoad: 2,
    revenueSupportPotential: 4,
    resilienceValue: 9,
    defaultConstructionTurns: 4,
    category: 'water'
  },
  australian_ai_compute_network: {
    megaprojectId: 'australian_ai_compute_network',
    constructionLoad: 13,
    recurringLoad: 6,
    maintenanceLoad: 5,
    contingentLoad: 2,
    revenueSupportPotential: 6,
    resilienceValue: 4,
    defaultConstructionTurns: 3,
    category: 'innovation'
  },
  ai_compute_network: {
    megaprojectId: 'ai_compute_network',
    constructionLoad: 13,
    recurringLoad: 6,
    maintenanceLoad: 5,
    contingentLoad: 2,
    revenueSupportPotential: 6,
    resilienceValue: 4,
    defaultConstructionTurns: 3,
    category: 'innovation'
  },
  northern_export_gateway: {
    megaprojectId: 'northern_export_gateway',
    constructionLoad: 14,
    recurringLoad: 3,
    maintenanceLoad: 6,
    contingentLoad: 2,
    revenueSupportPotential: 7,
    resilienceValue: 5,
    defaultConstructionTurns: 4,
    category: 'infrastructure'
  },
  northern_export_corridor: {
    megaprojectId: 'northern_export_corridor',
    constructionLoad: 14,
    recurringLoad: 3,
    maintenanceLoad: 6,
    contingentLoad: 2,
    revenueSupportPotential: 7,
    resilienceValue: 5,
    defaultConstructionTurns: 4,
    category: 'infrastructure'
  },
  northern_corridor: {
    megaprojectId: 'northern_corridor',
    constructionLoad: 14,
    recurringLoad: 3,
    maintenanceLoad: 6,
    contingentLoad: 2,
    revenueSupportPotential: 7,
    resilienceValue: 5,
    defaultConstructionTurns: 4,
    category: 'infrastructure'
  },
  critical_minerals_program: {
    megaprojectId: 'critical_minerals_program',
    constructionLoad: 12,
    recurringLoad: 3,
    maintenanceLoad: 5,
    contingentLoad: 2,
    revenueSupportPotential: 6,
    resilienceValue: 5,
    defaultConstructionTurns: 3,
    category: 'infrastructure'
  }
};

export function createInitialPublicFinancePersisted(turn = 1): PublicFinancePersisted {
  return {
    schemaVersion: V1012_SCHEMA_VERSION,
    revision: 1,
    debtEnabled: true,
    debtLevel: 0,
    debtChanges: [],
    revenuePolicy: null,
    reservePolicy: 'standard',
    financingApproaches: {},
    privateCoFundedPrograms: {},
    lastPressureBand: 'healthy',
    lastSustainabilityBand: 'strong',
    lastReserveAdequacy: 'adequate',
    lastMaintenanceBand: 'low',
    lastRevenueCapacity: 68,
    activeConflictIds: [],
    completedProgramIds: [],
    activeRecoveryIds: [],
    eventCooldowns: {},
    history: [],
    lastInputHash: '',
    lastUpdatedTurn: Math.max(1, Math.floor(Number(turn) || 1))
  };
}

export function sanitizePublicFinancePersisted(raw: any): PublicFinancePersisted | null {
  if (!raw || typeof raw !== 'object') return null;
  const base = createInitialPublicFinancePersisted(Number(raw.lastUpdatedTurn) || 1);
  const validPressures = new Set<FiscalPressureBand>(['comfortable', 'healthy', 'tight', 'strained', 'critical']);
  const validSust = new Set<FiscalSustainabilityBand>(['very_strong', 'strong', 'stable', 'vulnerable', 'unsustainable']);
  const validRes = new Set<FiscalReserveState['adequacy']>(['none', 'weak', 'adequate', 'strong']);
  const validMaint = new Set<MaintenanceBurdenBand>(['low', 'moderate', 'high', 'very_high', 'unsustainable']);
  const validPol = new Set<NationalRevenuePolicy>(['growth_focused', 'balanced', 'revenue_focused']);
  const validResPol = new Set<FiscalReservePolicy>(['lean', 'standard', 'prudent']);
  const validFin = new Set<CommitmentFinancingApproach>(['normal_funding', 'debt_funded_acceleration', 'staged_paygo']);

  const financingApproaches: Record<string, CommitmentFinancingApproach> = {};
  if (raw.financingApproaches && typeof raw.financingApproaches === 'object') {
    for (const [k, v] of Object.entries(raw.financingApproaches)) {
      if (typeof k === 'string' && validFin.has(v as CommitmentFinancingApproach)) {
        financingApproaches[k] = v as CommitmentFinancingApproach;
      }
    }
  }

  const privateCoFundedPrograms: Record<string, boolean> = {};
  if (raw.privateCoFundedPrograms && typeof raw.privateCoFundedPrograms === 'object') {
    for (const [k, v] of Object.entries(raw.privateCoFundedPrograms)) {
      if (typeof k === 'string' && Boolean(v)) {
        privateCoFundedPrograms[k] = true;
      }
    }
  }

  const debtChanges: SovereignDebtChange[] = Array.isArray(raw.debtChanges)
    ? raw.debtChanges
        .filter((d: any) => d && typeof d.id === 'string' && Number.isFinite(Number(d.deltaLevel)))
        .slice(-V1012_LIMITS.maxDebtChanges)
        .map((d: any) => ({
          id: String(d.id),
          turn: Math.max(1, Math.floor(Number(d.turn) || 1)),
          programId: String(d.programId || 'national_program'),
          deltaLevel: Math.max(-50, Math.min(50, Number(d.deltaLevel) || 0)),
          deltaServiceLoad: Math.max(-20, Math.min(20, Number(d.deltaServiceLoad) || 0)),
          reason: String(d.reason || 'Debt adjustment')
        }))
    : [];

  const history: FiscalHistoryEntry[] = Array.isArray(raw.history)
    ? raw.history
        .filter((h: any) => h && typeof h.id === 'string' && typeof h.text === 'string')
        .slice(-V1012_LIMITS.maxFiscalHistory)
        .map((h: any) => ({
          id: String(h.id),
          turn: Math.max(1, Math.floor(Number(h.turn) || 1)),
          kind: h.kind || 'fiscal_pressure_became_strained',
          pressure: validPressures.has(h.pressure) ? h.pressure : 'healthy',
          sustainability: validSust.has(h.sustainability) ? h.sustainability : 'stable',
          headroom: Number.isFinite(Number(h.headroom)) ? Number(h.headroom) : 15,
          maintenanceLoad: Number.isFinite(Number(h.maintenanceLoad)) ? Math.max(0, Number(h.maintenanceLoad)) : 6,
          debtLevel: Number.isFinite(Number(h.debtLevel)) ? Math.max(0, Number(h.debtLevel)) : 0,
          text: String(h.text),
          significance: h.significance === 'critical' || h.significance === 'major' || h.significance === 'meaningful' ? h.significance : 'minor',
          regionIds: Array.isArray(h.regionIds) ? h.regionIds.filter((r: any) => V1012_VALID_REGIONS.has(String(r))) : []
        }))
    : [];

  const eventCooldowns: Record<string, number> = {};
  if (raw.eventCooldowns && typeof raw.eventCooldowns === 'object') {
    for (const [k, v] of Object.entries(raw.eventCooldowns)) {
      if (typeof k === 'string' && Number.isFinite(Number(v))) {
        eventCooldowns[k] = Math.max(0, Math.floor(Number(v)));
      }
    }
  }

  return {
    schemaVersion: V1012_SCHEMA_VERSION,
    revision: Math.max(1, Math.floor(Number(raw.revision) || 1)),
    debtEnabled: typeof raw.debtEnabled === 'boolean' ? raw.debtEnabled : true,
    debtLevel: Number.isFinite(Number(raw.debtLevel)) ? Math.max(0, Math.min(100, Number(raw.debtLevel))) : 0,
    debtChanges,
    revenuePolicy: validPol.has(raw.revenuePolicy) ? raw.revenuePolicy : null,
    reservePolicy: validResPol.has(raw.reservePolicy) ? raw.reservePolicy : 'standard',
    financingApproaches,
    privateCoFundedPrograms,
    lastPressureBand: validPressures.has(raw.lastPressureBand) ? raw.lastPressureBand : base.lastPressureBand,
    lastSustainabilityBand: validSust.has(raw.lastSustainabilityBand) ? raw.lastSustainabilityBand : base.lastSustainabilityBand,
    lastReserveAdequacy: validRes.has(raw.lastReserveAdequacy) ? raw.lastReserveAdequacy : base.lastReserveAdequacy,
    lastMaintenanceBand: validMaint.has(raw.lastMaintenanceBand) ? raw.lastMaintenanceBand : base.lastMaintenanceBand,
    lastRevenueCapacity: Number.isFinite(Number(raw.lastRevenueCapacity)) ? Math.max(20, Math.min(100, Number(raw.lastRevenueCapacity))) : base.lastRevenueCapacity,
    activeConflictIds: Array.isArray(raw.activeConflictIds) ? raw.activeConflictIds.map(String).slice(0, 20) : [],
    completedProgramIds: Array.isArray(raw.completedProgramIds) ? raw.completedProgramIds.map(String).slice(0, 40) : [],
    activeRecoveryIds: Array.isArray(raw.activeRecoveryIds) ? raw.activeRecoveryIds.map(String).slice(0, 30) : [],
    eventCooldowns,
    history,
    lastInputHash: typeof raw.lastInputHash === 'string' ? raw.lastInputHash : '',
    lastUpdatedTurn: Math.max(1, Math.floor(Number(raw.lastUpdatedTurn) || 1))
  };
}

export function setCommitmentFinancingApproach(
  persisted: PublicFinancePersisted | null | undefined,
  programId: string,
  approach: CommitmentFinancingApproach,
  privateCoFundedOrTurn?: boolean | number,
  maybeTurn = 1
): PublicFinancePersisted {
  const turn = typeof privateCoFundedOrTurn === 'number' ? privateCoFundedOrTurn : maybeTurn;
  const base = sanitizePublicFinancePersisted(persisted) || createInitialPublicFinancePersisted(turn);
  const prevApproach = base.financingApproaches[programId] || 'normal_funding';
  const nextApproaches = { ...base.financingApproaches, [programId]: approach };
  const nextCoFunded = { ...base.privateCoFundedPrograms };
  if (typeof privateCoFundedOrTurn === 'boolean') {
    if (privateCoFundedOrTurn) nextCoFunded[programId] = true;
    else delete nextCoFunded[programId];
  }
  let nextDebtLevel = base.debtLevel;
  const nextDebtChanges = [...base.debtChanges];

  if (base.debtEnabled && approach === 'debt_funded_acceleration' && prevApproach !== 'debt_funded_acceleration') {
    const prof = MEGAPROJECT_FISCAL_PROFILES[programId];
    const addDebt = prof ? Math.round(prof.constructionLoad * 0.75) : 10;
    nextDebtLevel = Math.min(100, nextDebtLevel + addDebt);
    nextDebtChanges.push({
      id: `debt_${programId}_t${turn}`,
      turn,
      programId,
      deltaLevel: addDebt,
      deltaServiceLoad: Math.round(addDebt * 0.35 * 10) / 10,
      reason: `Debt-funded acceleration selected for ${programId}`
    });
  } else if (base.debtEnabled && prevApproach === 'debt_funded_acceleration' && approach !== 'debt_funded_acceleration') {
    const prof = MEGAPROJECT_FISCAL_PROFILES[programId];
    const subDebt = prof ? Math.round(prof.constructionLoad * 0.75) : 10;
    nextDebtLevel = Math.max(0, nextDebtLevel - subDebt);
    nextDebtChanges.push({
      id: `debt_revert_${programId}_t${turn}`,
      turn,
      programId,
      deltaLevel: -subDebt,
      deltaServiceLoad: -Math.round(subDebt * 0.35 * 10) / 10,
      reason: `Switched ${programId} from debt-funded acceleration to ${approach}`
    });
  }

  return {
    ...base,
    revision: base.revision + 1,
    debtLevel: nextDebtLevel,
    debtChanges: nextDebtChanges.slice(-V1012_LIMITS.maxDebtChanges),
    financingApproaches: nextApproaches,
    privateCoFundedPrograms: nextCoFunded,
    lastUpdatedTurn: Math.max(base.lastUpdatedTurn, turn)
  };
}

export function setNationalRevenuePolicy(
  persisted: PublicFinancePersisted | null | undefined,
  policy: NationalRevenuePolicy | null,
  turn = 1
): PublicFinancePersisted {
  const base = sanitizePublicFinancePersisted(persisted) || createInitialPublicFinancePersisted(turn);
  return {
    ...base,
    revision: base.revision + 1,
    revenuePolicy: policy,
    lastUpdatedTurn: Math.max(base.lastUpdatedTurn, turn)
  };
}

export function setFiscalReservePolicy(
  persisted: PublicFinancePersisted | null | undefined,
  reservePolicy: FiscalReservePolicy,
  turn = 1
): PublicFinancePersisted {
  const base = sanitizePublicFinancePersisted(persisted) || createInitialPublicFinancePersisted(turn);
  return {
    ...base,
    revision: base.revision + 1,
    reservePolicy,
    lastUpdatedTurn: Math.max(base.lastUpdatedTurn, turn)
  };
}

// ---- Inputs & Domain Hash (Parts 130–131, Core Invariants A–F) --------------------------------------

export interface PublicFinanceProgramInput {
  id: string;
  kind?: string;
  title: string;
  subjectType: 'megaproject' | 'infrastructure_program' | 'research_program' | 'capability_program' | 'national_program';
  category: PublicExpenditureCategory;
  status: 'proposed' | 'active' | 'under_construction' | 'completed' | 'suspended' | 'abandoned';
  regionIds: string[];
  stageIndex?: number;
  totalStages?: number;
  completedStages?: number;
  turnsToCompletion?: number | null;
  financingApproach?: CommitmentFinancingApproach;
  privateCoFunded?: boolean;
  isOrdinaryLocalAction?: boolean;
}

export interface PublicFinanceCrisisInput {
  id: string;
  title: string;
  kind: 'crisis' | 'recovery' | 'emergency';
  severity: 'minor' | 'moderate' | 'major' | 'critical';
  status?: 'active' | 'recovering' | 'stabilizing' | 'resolved';
  regionIds: string[];
  remainingTurns: number | null;
  category?: PublicExpenditureCategory;
}

export interface PublicFinanceSystemInputs {
  turn: number;
  viewerId?: string;
  enabled?: boolean;
  livingRegions?: LivingRegionsState | null;
  nationalSystems?: NationalSystemsState | any | null;
  industries?: IndustriesSupplyChainsState | any | null;
  infraNetworks?: StrategicInfrastructureState | any | null;
  megaprojects?: MegaprojectsPersisted | null;
  nationalDevelopment?: NationalDevelopmentProfile | any | null;
  developmentStrategy?: any;
  innovation?: InnovationCapabilitiesState | any | null;
  systemicRisk?: NationalSystemicRiskState | any | null;
  nationalPriorities?: NationalPrioritiesState | any | null;
  economicGeography?: EconomicGeographyState | any | null;
  regionalGeography?: any;
  strategicCapital?: StrategicCapitalState | any | null;
  workforce?: NationalWorkforceState | any | null;
  stateCapacity?: NationalStateCapacityState | any | null;
  regionalFactions?: RegionalFactionsState | null;
  programs: PublicFinanceProgramInput[];
  crises: PublicFinanceCrisisInput[];
  completedInfrastructureCount: number;
  completedInfrastructureByNetwork: Record<'freight' | 'energy' | 'water' | 'digital' | 'research' | 'regional_infra', number>;
  publicStabilityScore?: number | null;
  debtEnabled?: boolean;
  revenuePolicy?: NationalRevenuePolicy | null;
  // Boundary-isolation audit fields (accepted in input object for self-test verification of Invariants A–F,
  // but NEVER hashed or used in any national fiscal calculation):
  actorMoneyIgnored?: number;
  actorLoansIgnored?: number;
  teamTreasuryIgnored?: number;
  autoModeTaxReliefPctIgnored?: number;
  autoModeIncomeSubsidyPctIgnored?: number;
  governmentGrantsResourceIgnored?: number;
  researchFundsResourceIgnored?: number;
}

/** V12.0 (P17): the text the inputs make is about 36 KB long. A save holds only its number. */
export function publicFinanceMark(hash: string): string { return hash.length < 60 ? hash : `#${fnv1aHashString(hash)}`; }

/** Whether the inputs are the ones a record was made from, whichever of the two forms it holds. */
export function publicFinanceUnchanged(kept: string | null | undefined, hash: string): boolean { return kept === hash || (Boolean(kept) && kept === publicFinanceMark(hash)); }

export function publicFinanceInputHash(
  inputs: PublicFinanceSystemInputs,
  persisted?: PublicFinancePersisted | null
): string {
  // CRITICAL INVARIANT A–F: Actor money, actor loans, Team Treasury, Auto Mode taxReliefPct/incomeSubsidyPct,
  // and player resource inventory (`Government Grants`, `Research Funds`) are intentionally EXCLUDED from this hash.
  const nsAny: any = inputs.nationalSystems;
  const nsSig = nsAny
    ? `${nsAny.revision ?? 0}:${Object.values(nsAny.networks || nsAny.national || {})
        .map((n: any) => `${n?.kind || n?.id || ''}:${n?.condition || ''}:${Math.round(n?.capacity || 0)}:${Math.round(n?.reliability || 0)}`)
        .join(',')}`
    : 'na';
  const indAny: any = inputs.industries;
  const indSig = indAny
    ? `${indAny.revision ?? 0}:${Object.values(indAny.sectors || indAny.industries || {})
        .map((s: any) => `${s?.id || s?.kind || ''}:${s?.status || s?.maturity || ''}:${Math.round(s?.output ?? s?.outputScore ?? 0)}`)
        .join(',')}:${(indAny.disruptions || indAny.bottlenecks || []).length}`
    : 'na';
  const infAny: any = inputs.infraNetworks;
  const infSig = infAny
    ? `${infAny.revision ?? 0}:${(infAny.networks || [])
        .map((n: any) => `${n?.id || ''}:${n?.maturity || ''}:${n?.condition || ''}`)
        .join(',')}`
    : 'na';
  const ndAny: any = inputs.nationalDevelopment || inputs.developmentStrategy;
  const ndSig = ndAny
    ? `${ndAny.primaryDirection || 'none'}:${ndAny.secondaryDirection || 'none'}:${JSON.stringify(ndAny.postures || {})}`
    : 'na';
  const icAny: any = inputs.innovation;
  const icSig = icAny
    ? `${icAny.revision ?? 0}:${Object.entries(icAny.capabilities || {})
        .map(([k, c]: [string, any]) => `${c?.id || k}:${c?.maturity || ''}`)
        .join(',')}`
    : 'na';
  const srAny: any = inputs.systemicRisk;
  const srSig = srAny
    ? `${srAny.revision ?? 0}:${srAny.posture?.fragilityBand || srAny.overallFragilityBand || 'na'}:${(srAny.activeCascades || srAny.cascades || []).length}:${(srAny.recovery || srAny.recoveries || []).map((r: any) => `${r?.id || ''}:${r?.status || ''}`).join(',')}`
    : 'na';
  const npAny: any = inputs.nationalPriorities;
  const npSig = npAny
    ? `${npAny.revision ?? 0}:${(npAny.active || []).map((a: any) => `${a?.definitionId || a?.id || ''}:${a?.urgency || ''}`).join(',')}`
    : 'na';
  const egAny: any = inputs.economicGeography || inputs.regionalGeography;
  const egSig = egAny
    ? `${egAny.revision ?? 0}:${egAny.concentration?.band || 'na'}:${(egAny.clusters || []).filter((c: any) => c?.status !== 'none').length}:${JSON.stringify(egAny.regions || {})}`
    : 'na';
  const wfAny: any = inputs.workforce;
  const wfSig = wfAny
    ? `${typeof wfAny.nationalSummary === 'object' ? wfAny.nationalSummary?.overallPressureBand : wfAny.nationalSummary || 'na'}`
    : 'na';
  const sc11Any: any = inputs.stateCapacity;
  const sc11Sig = sc11Any
    ? `${sc11Any.implementationLoad?.pressure || 'na'}:${Math.round(sc11Any.implementationLoad?.totalLoad || 0)}`
    : 'na';
  const progSig = (inputs.programs || [])
    .map(
      p =>
        `${p.id}:${p.status}:${p.stageIndex ?? 0}/${p.totalStages ?? 1}:${p.financingApproach || 'normal_funding'}:${p.privateCoFunded ? 1 : 0}:${(p.regionIds || []).join('+')}`
    )
    .sort()
    .join('|');
  const crisisSig = (inputs.crises || [])
    .map(c => `${c.id}:${c.kind}:${c.status || 'active'}:${c.severity}:${c.remainingTurns ?? -1}`)
    .sort()
    .join('|');
  const maintNetSig = Object.entries(inputs.completedInfrastructureByNetwork || {})
    .map(([k, v]) => `${k}:${v}`)
    .sort()
    .join(',');
  const pSig = persisted
    ? `${persisted.debtEnabled ? 1 : 0}:${persisted.debtLevel}:${persisted.revenuePolicy || 'none'}:${persisted.reservePolicy}:${Object.entries(persisted.financingApproaches || {})
        .map(([k, v]) => `${k}=${v}`)
        .sort()
        .join(',')}:${Object.keys(persisted.privateCoFundedPrograms || {}).sort().join(',')}`
    : 'init';

  return [
    `t:${inputs.turn}`,
    `ns:${nsSig}`,
    `ind:${indSig}`,
    `inf:${infSig}`,
    `nd:${ndSig}`,
    `ic:${icSig}`,
    `sr:${srSig}`,
    `np:${npSig}`,
    `eg:${egSig}`,
    `wf:${wfSig}`,
    `sc11:${sc11Sig}`,
    `prog:${progSig}`,
    `cr:${crisisSig}`,
    `cnt:${inputs.completedInfrastructureCount}:${maintNetSig}`,
    `ps:${inputs.publicStabilityScore ?? 'na'}`,
    `debtEn:${inputs.debtEnabled ?? persisted?.debtEnabled ?? true}`,
    `revPol:${inputs.revenuePolicy ?? persisted?.revenuePolicy ?? 'none'}`,
    `p:${pSig}`
  ].join('||');
}

export function buildPublicFinanceInputs(raw: {
  turn: number;
  viewerId?: string;
  gameState?: any;
  gameSettings?: any;
  player?: any;
  livingRegions?: LivingRegionsState | null;
  regionalFactions?: RegionalFactionsState | null;
  nationalSystems?: NationalSystemsState | null;
  industries?: IndustriesSupplyChainsState | null;
  infraNetworks?: StrategicInfrastructureState | null;
  megaprojects?: MegaprojectsPersisted | null;
  nationalDevelopment?: NationalDevelopmentProfile | null;
  innovation?: InnovationCapabilitiesState | null;
  systemicRisk?: NationalSystemicRiskState | null;
  nationalPriorities?: NationalPrioritiesState | null;
  economicGeography?: EconomicGeographyState | null;
  strategicCapital?: StrategicCapitalState | null;
  workforce?: NationalWorkforceState | null;
  stateCapacity?: NationalStateCapacityState | null;
  persisted?: PublicFinancePersisted | null;
}): PublicFinanceSystemInputs {
  const turn = Math.max(1, Math.floor(Number(raw.turn) || 1));
  const viewerId = String(raw.viewerId || raw.player?.id || 'player');
  const persisted = raw.persisted;
  const financingApproaches = persisted?.financingApproaches || {};
  const privateCoFunded = persisted?.privateCoFundedPrograms || {};

  const programs: PublicFinanceProgramInput[] = [];
  const seenIds = new Set<string>();

  // 1. V10.3 Megaprojects
  const mpPrograms: any[] = raw.megaprojects?.programs ? Object.values(raw.megaprojects.programs) : [];
  for (const mp of mpPrograms) {
    if (!mp || !MEGAPROJECT_DEF_BY_KIND[mp.kind as MegaprojectKind]) continue;
    const def = MEGAPROJECT_DEF_BY_KIND[mp.kind as MegaprojectKind];
    const stages = megaprojectStageView(mp);
    const completedStages = stages.filter(s => s.status === 'completed').length;
    const allDone = completedStages >= stages.length && stages.length > 0;
    const hasContributions = Object.values(mp.contributorTotals || {}).some(
      (v: any) => Number(typeof v === 'object' ? v?.capital : v) > 0
    );
    const anyActiveStage = stages.some(
      (s: any) => s.status === 'in_progress' || s.status === 'active' || s.status === 'completed' || Number(s.progressCapital || 0) > 0
    );
    const status: PublicFinanceProgramInput['status'] = mp.abandoned
      ? 'abandoned'
      : allDone
      ? 'completed'
      : mp.suspended || mp.status === 'suspended'
      ? 'suspended'
      : hasContributions || anyActiveStage || mp.committedTurn !== null
      ? 'active'
      : 'proposed';

    const cat: PublicExpenditureCategory =
      mp.kind === 'national_water_security'
        ? 'water'
        : mp.kind === 'eastern_energy_supergrid'
        ? 'energy'
        : mp.kind === 'australian_ai_compute_network'
        ? 'innovation'
        : 'infrastructure';

    const remainingStages = Math.max(0, stages.length - completedStages);
    const turnsToCompletion = (status as string) === 'active' || (status as string) === 'under_construction' ? Math.max(1, remainingStages * 2) : null;

    programs.push({
      id: mp.kind,
      kind: mp.kind,
      title: def.title || String(mp.kind),
      subjectType: 'megaproject',
      category: cat,
      status,
      regionIds: (def.regionIds || []).filter((r: string) => V1012_VALID_REGIONS.has(r)),
      stageIndex: stages.findIndex(s => s.status !== 'completed'),
      totalStages: stages.length,
      completedStages,
      turnsToCompletion,
      financingApproach: financingApproaches[mp.kind] || 'normal_funding',
      privateCoFunded: Boolean(privateCoFunded[mp.kind] || hasContributions)
    });
    seenIds.add(mp.kind);
  }

  // 2. Canonical Infrastructure Projects (actual built/active assets for maintenance & public corridor load)
  const rawProjects: any[] = Array.isArray(raw.gameState?.infrastructureProjects)
    ? raw.gameState.infrastructureProjects
    : raw.gameState?.infrastructureProjects && typeof raw.gameState.infrastructureProjects === 'object'
    ? Object.values(raw.gameState.infrastructureProjects)
    : [];

  let completedInfrastructureCount = 0;
  const completedInfrastructureByNetwork: Record<'freight' | 'energy' | 'water' | 'digital' | 'research' | 'regional_infra', number> = {
    freight: 0,
    energy: 0,
    water: 0,
    digital: 0,
    research: 0,
    regional_infra: 0
  };

  for (const p of rawProjects) {
    if (!p || typeof p.id !== 'string') continue;
    const stRaw = String(p.status || 'unlocked').toLowerCase();
    const invested = Number(p.totalInvestedMoney ?? p.investedCash ?? 0) || 0;
    const laborDone = Number(p.currentLaborTurnsCompleted ?? 0) || 0;
    const isCompleted = stRaw === 'active' || stRaw === 'completed' || stRaw === 'operational';
    const isUnderway = !isCompleted && (stRaw === 'in_progress' || stRaw === 'under_construction' || stRaw === 'building' || invested > 0 || laborDone > 0);
    if (!isCompleted && !isUnderway) continue;

    const pType = String(p.projectType || p.title || '').toLowerCase();
    if (isCompleted) {
      completedInfrastructureCount += 1;
      if (/rail|port|freight|corridor|logistics|highway/.test(pType)) completedInfrastructureByNetwork.freight += 1;
      else if (/energy|grid|solar|power|hydrogen|battery/.test(pType)) completedInfrastructureByNetwork.energy += 1;
      else if (/water|desal|pipeline|irrigation/.test(pType)) completedInfrastructureByNetwork.water += 1;
      else if (/digital|telecom|compute|cyber|fiber/.test(pType)) completedInfrastructureByNetwork.digital += 1;
      else if (/research|university|lab|science|biotech/.test(pType)) completedInfrastructureByNetwork.research += 1;
      else completedInfrastructureByNetwork.regional_infra += 1;
    }

    if (!seenIds.has(p.id)) {
      const regs = Array.isArray(p.regionIds)
        ? p.regionIds.filter((r: any) => V1012_VALID_REGIONS.has(String(r)))
        : p.regionId && V1012_VALID_REGIONS.has(String(p.regionId))
        ? [String(p.regionId)]
        : ['NSW'];
      const isMajor = regs.length >= 2 || Number(p.totalCost ?? p.cost ?? 0) >= 25000;
      if (isMajor) {
        programs.push({
          id: p.id,
          title: String(p.title || p.name || p.id),
          subjectType: /research|lab|university/.test(pType) ? 'research_program' : 'infrastructure_program',
          category: /water/.test(pType)
            ? 'water'
            : /energy|grid|power/.test(pType)
            ? 'energy'
            : /research|lab/.test(pType)
            ? 'research'
            : 'infrastructure',
          status: isCompleted ? 'completed' : 'under_construction',
          regionIds: regs,
          turnsToCompletion: isUnderway ? 2 : null,
          financingApproach: financingApproaches[p.id] || 'normal_funding',
          isOrdinaryLocalAction: false
        });
        seenIds.add(p.id);
      }
    }
  }

  // 3. Crises & V10.6 Recoveries
  const crises: PublicFinanceCrisisInput[] = [];
  const rawCrises: any[] = Array.isArray(raw.gameState?.crisisChainState?.activeCrisisChains)
    ? raw.gameState.crisisChainState.activeCrisisChains
    : [];
  for (const c of rawCrises) {
    if (!c || typeof c.id !== 'string') continue;
    const st = String(c.status || 'active').toLowerCase();
    if (st === 'resolved' || st === 'failed') continue;
    const v111 = isV111Match(raw.gameState); // V11.1: a dormant chain costs the nation nothing. An older match keeps counting it, because its rival weighs projects with the result.
    if (v111 && !v111CrisisIsLive(c, raw.gameSettings)) continue;
    const reg = v111 ? v111CrisisRegions(c, V1012_VALID_REGIONS) : c.targetRegion && V1012_VALID_REGIONS.has(String(c.targetRegion)) ? [String(c.targetRegion)] : ['QLD'];
    crises.push({
      id: String(c.id),
      title: String(c.title || c.name || c.id),
      kind: 'crisis',
      severity: c.severity === 'critical' || Number(c.currentStageIndex || 0) >= 2 ? 'critical' : 'major',
      status: 'active',
      regionIds: reg,
      remainingTurns: Math.max(1, Number(c.turnsRemaining ?? 2) || 2),
      category: 'emergency'
    });
  }
  if (raw.systemicRisk?.recovery) {
    for (const rec of raw.systemicRisk.recovery) {
      if (!rec) continue;
      const recAny: any = rec;
      const recRegs: string[] = Array.isArray(recAny.regionIds)
        ? recAny.regionIds.map(String)
        : recAny.regionId
        ? [String(recAny.regionId)]
        : ['QLD'];
      const isResolved = rec.status === 'recovered';
      crises.push({
        id: `recovery:${rec.id}`,
        title: rec.label || `${recRegs.join(', ')} Recovery Program`,
        kind: 'recovery',
        severity: (rec.status as string) === 'stalled' ? 'critical' : rec.status === 'recovering' ? 'major' : 'moderate',
        status: isResolved ? 'resolved' : rec.status === 'stabilizing' ? 'stabilizing' : 'recovering',
        regionIds: recRegs.filter(r => V1012_VALID_REGIONS.has(r)),
        remainingTurns: isResolved ? 0 : Math.max(1, Number(recAny.turnsRemaining ?? 2) || 2),
        category: 'recovery'
      });
    }
  }

  const ps = raw.gameState?.publicStabilityState as PublicStabilityState | undefined;
  const publicStabilityScore = ps ? Number(ps.nationalStability ?? 75) || 75 : null;

  return {
    turn,
    viewerId,
    livingRegions: raw.livingRegions ?? null,
    nationalSystems: raw.nationalSystems ?? null,
    industries: raw.industries ?? null,
    infraNetworks: raw.infraNetworks ?? null,
    megaprojects: raw.megaprojects ?? null,
    nationalDevelopment: raw.nationalDevelopment ?? null,
    innovation: raw.innovation ?? null,
    systemicRisk: raw.systemicRisk ?? null,
    nationalPriorities: raw.nationalPriorities ?? null,
    economicGeography: raw.economicGeography ?? null,
    strategicCapital: raw.strategicCapital ?? null,
    workforce: raw.workforce ?? null,
    stateCapacity: raw.stateCapacity ?? null,
    regionalFactions: raw.regionalFactions ?? null,
    programs,
    crises,
    completedInfrastructureCount,
    completedInfrastructureByNetwork,
    publicStabilityScore,
    debtEnabled: persisted?.debtEnabled ?? true,
    revenuePolicy: persisted?.revenuePolicy ?? null
  };
}

// ---- Deterministic Public Finance Engine (Parts 4–75, 114–136) --------------------------------------

export function computeNationalPublicFinance(
  inputs: PublicFinanceSystemInputs,
  persistedRaw?: PublicFinancePersisted | null
): {
  state: NationalPublicFinanceState;
  persisted: PublicFinancePersisted;
  events: FiscalHistoryEntry[];
} {
  const turn = Math.max(1, Math.floor(Number(inputs.turn) || 1));
  const persisted = sanitizePublicFinancePersisted(persistedRaw) || createInitialPublicFinancePersisted(turn);
  const hash = publicFinanceInputHash(inputs, persisted);
  const debtEnabled = typeof inputs.debtEnabled === 'boolean' ? inputs.debtEnabled : persisted.debtEnabled;
  const revenuePolicy = inputs.revenuePolicy !== undefined ? inputs.revenuePolicy : persisted.revenuePolicy;
  const financingApproaches = persisted.financingApproaches || {};
  const privateCoFundedMap = persisted.privateCoFundedPrograms || {};

  // 1. REVENUE CAPACITY ADAPTER (Parts 4–7, 45–47, 53, 59, 72–77, 117–119)
  // Represents how much sustained public spending the current national economy can plausibly support.
  // Never collects literal tax from player cash transactions or Team Treasury.
  let structuralCapacity = 62;
  let currentCapacity = 62;
  let volatility = 22;
  let resilience = 68;
  const revSources: FiscalEvidence[] = [];
  const pushRevEv = (sourceSystem: string, sourceId: string, factor: string, contribution: number, regionIds: string[] = []) => {
    if (Math.abs(contribution) < 0.05) return;
    revSources.push({
      id: `rev_${sourceSystem}_${sourceId}_${revSources.length}`,
      sourceSystem,
      sourceId,
      factor,
      contribution: Math.round(contribution * 10) / 10,
      regionIds: regionIds.filter(r => V1012_VALID_REGIONS.has(r)),
      turn,
      visibility: 'public'
    });
  };

  pushRevEv('national_economy', 'baseline_tax_base', 'Baseline national economic revenue capacity', 62, ['NSW', 'VIC', 'QLD', 'WA']);

  // V10.1 Industries & Supply Chains -> structural base & diversification vs concentration
  const indAny: any = inputs.industries;
  const rawSectorsMapOrArr = indAny?.sectors || indAny?.industries;
  if (rawSectorsMapOrArr) {
    const sectors: any[] = Array.isArray(rawSectorsMapOrArr) ? rawSectorsMapOrArr : Object.values(rawSectorsMapOrArr);
    const strongSectors = sectors.filter(
      s =>
        s &&
        (s.status === 'thriving' ||
          s.status === 'expanding' ||
          s.status === 'healthy' ||
          s.maturity === 'globally_competitive' ||
          s.maturity === 'established' ||
          s.strengthBand === 'dominant' ||
          s.strengthBand === 'strong' ||
          Number(s.output ?? s.outputScore ?? s.strength ?? 0) >= 65)
    );
    const disruptedSectors = sectors.filter(
      s =>
        s &&
        (s.status === 'disrupted' ||
          s.status === 'strained' ||
          s.status === 'contracting' ||
          s.maturity === 'fragile' ||
          s.maturity === 'disrupted' ||
          s.strengthBand === 'fragile')
    );
    if (strongSectors.length > 0) {
      const indGain = Math.min(16, strongSectors.length * 3.5);
      structuralCapacity += indGain;
      currentCapacity += indGain;
      pushRevEv('industries', 'sector_strength', `${strongSectors.length} strong industrial sector(s) supporting national economic base`, indGain);
    } else if (disruptedSectors.length > 0 && strongSectors.length === 0) {
      structuralCapacity -= 4;
    }
    if (strongSectors.length >= 4) {
      volatility -= 6;
      resilience += 8;
      pushRevEv('industries', 'diversification', 'Diversified multi-sector economy strengthens revenue resilience', 4);
    } else if (sectors.length > 0 && strongSectors.length === 1) {
      volatility += 12;
      resilience -= 9;
    }
    const disList = indAny.disruptions || indAny.bottlenecks || [];
    if (disruptedSectors.length > 0 || disList.length > 0) {
      const shockPenalty = Math.min(14, disruptedSectors.length * 3.5 + disList.length * 2.5);
      currentCapacity -= shockPenalty;
      volatility += 7;
      resilience -= 6;
      pushRevEv('industries', 'supply_disruption', 'Active industry/trade disruption weakening current revenue capacity', -shockPenalty);
    }
  }

  // V10.0 National Systems (finance & trade/freight health)
  const nsAny: any = inputs.nationalSystems;
  const nsNets: any = nsAny?.networks || nsAny?.national;
  if (nsNets) {
    const fin = nsNets.finance || nsNets.digital;
    const frt = nsNets.freight || nsNets.trade;
    if (fin && (fin.condition === 'strong' || fin.condition === 'healthy' || fin.condition === 'surplus' || Number(fin.capacity || 0) >= 65)) {
      structuralCapacity += 4;
      currentCapacity += 4;
      resilience += 5;
      pushRevEv('national_systems', 'finance_network', 'Mature financial network supports fiscal revenue stability', 4);
    } else if (fin && (fin.condition === 'strained' || fin.condition === 'critical' || fin.condition === 'bottlenecked')) {
      currentCapacity -= 6;
      volatility += 8;
      pushRevEv('national_systems', 'finance_shock', 'Credit/financial network strain reducing current revenue capacity', -6);
    }
    if (frt && (frt.condition === 'strong' || frt.condition === 'healthy' || frt.condition === 'surplus')) {
      structuralCapacity += 3;
      currentCapacity += 3;
      pushRevEv('national_systems', 'freight_trade', 'Healthy national freight backbone supporting trade activity', 3);
    }
  }

  // V10.8 Economic Geography (multi-hub regional prosperity broadens fiscal base; overconcentration increases volatility)
  const egAny: any = inputs.economicGeography || inputs.regionalGeography;
  if (egAny) {
    const activeClusters = (egAny.clusters || []).filter((c: any) => c && c.status !== 'none');
    const clusterRegions: string[] = Array.from(new Set<string>(activeClusters.map((c: any) => String(c.regionId))));
    const concBand = String(egAny.concentration?.band || '');
    if (clusterRegions.length >= 2) {
      const geoBonus = Math.min(8, clusterRegions.length * 2.2);
      structuralCapacity += geoBonus;
      currentCapacity += geoBonus;
      resilience += 5;
      volatility -= 4;
      pushRevEv('economic_geography', 'multi_hub_base', `Economic hubs across ${clusterRegions.join(', ')} broaden national fiscal base`, geoBonus, clusterRegions);
    } else if (egAny.regions && typeof egAny.regions === 'object') {
      const strongRegs = Object.entries(egAny.regions).filter(([, r]: [string, any]) => Number(r?.economicStrength || 0) >= 70);
      if (strongRegs.length >= 2) {
        const geoBonus = Math.min(8, strongRegs.length * 2.5);
        structuralCapacity += geoBonus;
        currentCapacity += geoBonus;
        resilience += 5;
        pushRevEv('economic_geography', 'multi_hub_base', `Strong regional economies broaden national fiscal base`, geoBonus, strongRegs.map(([k]) => k));
      } else if (Object.values(egAny.regions).some((r: any) => Number(r?.economicStrength || 50) <= 40)) {
        structuralCapacity -= 4;
        currentCapacity -= 4;
      }
    }
    if (concBand === 'extreme' || concBand === 'high' || concBand === 'overconcentrated') {
      volatility += 10;
      resilience -= 8;
      pushRevEv('economic_geography', 'concentration_volatility', 'High economic concentration increases revenue volatility', -3);
    }
  }

  // V10.4 National Development Strategy
  const ndAny: any = inputs.nationalDevelopment || inputs.developmentStrategy;
  if (ndAny) {
    if (ndAny.primaryDirection || (ndAny.postures && Object.keys(ndAny.postures).length > 0)) {
      structuralCapacity += 2;
      currentCapacity += 2;
      pushRevEv('national_development', 'strategic_posture', 'Coherent national development posture supports structural revenue base', 2);
    }
  }

  // V10.5 Innovation & Capabilities (productivity & revenue resilience)
  if (inputs.innovation?.capabilities) {
    const caps: any = inputs.innovation.capabilities;
    const isOp = (id: string) => {
      const m = caps[id]?.maturity;
      return m === 'operational' || m === 'scaled' || m === 'nationally_integrated';
    };
    if (isOp('advanced_logistics') || isOp('ai_compute') || isOp('clean_energy_systems')) {
      structuralCapacity += 3.5;
      currentCapacity += 3.5;
      resilience += 4;
      pushRevEv('innovation', 'productivity_capabilities', 'Operational advanced capabilities raise structural economic productivity', 3.5);
    }
  }

  // Completed V10.3 Megaprojects revenue support potential
  for (const prog of inputs.programs || []) {
    if (prog.subjectType === 'megaproject' && prog.status === 'completed') {
      const prof = MEGAPROJECT_FISCAL_PROFILES[prog.kind || prog.id];
      if (prof && prof.revenueSupportPotential > 0) {
        structuralCapacity += prof.revenueSupportPotential;
        currentCapacity += prof.revenueSupportPotential;
        resilience += prof.resilienceValue * 0.6;
        pushRevEv('megaprojects', prog.id, `Completed ${prog.title} expands long-term national productive capacity`, prof.revenueSupportPotential, prog.regionIds);
      }
    }
  }

  // V10.6 Systemic Risk & Active Crises (revenue shock during crisis, Part 117–119)
  const srAny: any = inputs.systemicRisk;
  const srRecs: PublicFinanceCrisisInput[] = Array.isArray(srAny?.recoveries)
    ? srAny.recoveries.map((r: any) => ({
        id: String(r.id || 'sr_rec'),
        title: String(r.title || r.label || 'Systemic Recovery'),
        kind: 'recovery' as const,
        severity: (r.severity || 'major') as any,
        status: 'recovering' as const,
        regionIds: r.regionId ? [String(r.regionId)] : Array.isArray(r.regionIds) ? r.regionIds : ['QLD'],
        remainingTurns: Number(r.remainingTurns ?? 2),
        category: 'recovery' as const
      }))
    : [];
  const activeCrises = [...(inputs.crises || []), ...srRecs].filter(c => c.status !== 'resolved');
  const activeEmergencies = activeCrises.filter(c => c.kind === 'crisis' || c.kind === 'emergency');
  if (activeEmergencies.length > 0) {
    const crisisRevShock = Math.min(16, activeEmergencies.reduce((s, c) => s + (c.severity === 'critical' ? 8 : 5), 0));
    currentCapacity -= crisisRevShock;
    volatility += 9;
    resilience -= 7;
    pushRevEv(
      'crisis_shock',
      activeEmergencies[0].id,
      `Active emergency (${activeEmergencies.map(c => c.title).join(', ')}) depressing current revenue capacity`,
      -crisisRevShock,
      activeEmergencies.flatMap(c => c.regionIds)
    );
  }
  const srFragBand = String(srAny?.posture?.fragilityBand || srAny?.overallFragilityBand || '');
  if (srFragBand === 'critical' || srFragBand === 'high' || srFragBand === 'fragile') {
    currentCapacity -= 4;
    volatility += 8;
    resilience -= 10;
    pushRevEv('systemic_risk', 'fragility_penalty', 'High systemic fragility weakens revenue resilience', -4);
  }

  // Optional Bounded National Revenue Policy (Parts 73–76; never uses Auto Mode taxReliefPct)
  if (revenuePolicy === 'growth_focused') {
    currentCapacity -= 4;
    structuralCapacity += 2;
    pushRevEv('revenue_policy', 'growth_focused', 'Growth-Focused revenue policy lowers near-term revenue capture to support private investment', -4);
  } else if (revenuePolicy === 'revenue_focused') {
    currentCapacity += 6;
    structuralCapacity += 4;
    pushRevEv('revenue_policy', 'revenue_focused', 'Revenue-Focused policy mobilizes additional public revenue capacity', 6);
  }

  structuralCapacity = Math.round(Math.max(35, Math.min(100, structuralCapacity)) * 10) / 10;
  currentCapacity = Math.round(Math.max(25, Math.min(100, currentCapacity)) * 10) / 10;
  volatility = Math.round(Math.max(5, Math.min(95, volatility)) * 10) / 10;
  resilience = Math.round(Math.max(15, Math.min(98, resilience)) * 10) / 10;

  const revenueTrend: NationalRevenueCapacity['trend'] =
    currentCapacity >= persisted.lastRevenueCapacity + 2.5
      ? 'rising'
      : currentCapacity <= persisted.lastRevenueCapacity - 2.5 || currentCapacity < structuralCapacity - 5
      ? 'weakening'
      : 'stable';

  const capacityBand: NationalRevenueCapacity['capacityBand'] =
    currentCapacity >= 75
      ? 'strong'
      : currentCapacity >= 62
      ? 'healthy'
      : currentCapacity >= 48
      ? 'moderate'
      : currentCapacity >= 36
      ? 'weak'
      : 'critical';

  const revenue: NationalRevenueCapacity = {
    structuralCapacity,
    currentCapacity,
    volatility,
    resilience,
    trend: revenueTrend,
    capacityBand,
    sources: revSources.slice(0, V1012_LIMITS.maxEvidencePerBucket)
  };

  // 2. PUBLIC COMMITMENTS & MAINTENANCE ADAPTER (Parts 8–15, 25–26, 43–54)
  const commitments: PublicCommitment[] = [];
  const toLoadBand = (load: number): PublicCommitment['loadBand'] =>
    load >= 15 ? 'very_high' : load >= 10 ? 'high' : load >= 5 ? 'moderate' : 'low';

  // 2A. Baseline National Administration Commitment (recurring, mandatory)
  commitments.push({
    id: 'comm_baseline_admin',
    title: 'Core National Administration & Public Institutions',
    sourceSystem: 'public_administration',
    sourceId: 'core_administration',
    category: 'administration',
    regionIds: ['ACT', 'NSW', 'VIC'],
    commitmentType: 'recurring',
    fiscalLoad: 10,
    loadBand: 'high',
    strategicImportance: 75,
    mandatory: true,
    temporary: false,
    expiryTurn: null,
    explanation: 'Baseline recurring cost of operating core national institutions and public services.',
    evidence: [
      {
        id: 'ev_comm_admin',
        sourceSystem: 'public_administration',
        sourceId: 'core_administration',
        factor: 'Baseline institutional operations',
        contribution: 10,
        regionIds: ['ACT'],
        turn,
        visibility: 'public'
      }
    ]
  });

  // 2B. Infrastructure Maintenance Derived Strictly From Actual Built Assets (Parts 12–15, 43–44, 48, 101)
  const maintenanceByNetwork: NationalExpenditureProfile['maintenanceByNetwork'] = {
    freight: 0,
    energy: 0,
    water: 0,
    digital: 0,
    research: 0,
    megaprojects: 0,
    regional_infra: 0
  };

  // Actual completed infrastructure projects
  const byNet = inputs.completedInfrastructureByNetwork || {
    freight: 0,
    energy: 0,
    water: 0,
    digital: 0,
    research: 0,
    regional_infra: 0
  };
  maintenanceByNetwork.freight += (byNet.freight || 0) * 1.8;
  maintenanceByNetwork.energy += (byNet.energy || 0) * 1.6;
  maintenanceByNetwork.water += (byNet.water || 0) * 1.5;
  maintenanceByNetwork.digital += (byNet.digital || 0) * 1.4;
  maintenanceByNetwork.research += (byNet.research || 0) * 1.3;
  maintenanceByNetwork.regional_infra += (byNet.regional_infra || 0) * 1.2;

  // V10.2 Strategic Infrastructure Networks maturity upkeep (only from connected/integrated corridors)
  if (inputs.infraNetworks?.networks) {
    for (const net of inputs.infraNetworks.networks as any[]) {
      if (!net) continue;
      const mat = String(net.maturity || '');
      const mult = mat === 'national_backbone' || mat === 'national' || mat === 'integrated' ? 2.4 : mat === 'connected' ? 1.4 : 0;
      if (mult > 0) {
        const k = String(net.kind || net.id || '').toLowerCase();
        if (k.includes('freight') || k.includes('rail') || k.includes('port')) maintenanceByNetwork.freight += mult;
        else if (k.includes('energy') || k.includes('grid')) maintenanceByNetwork.energy += mult;
        else if (k.includes('water')) maintenanceByNetwork.water += mult;
        else if (k.includes('digital') || k.includes('telecom')) maintenanceByNetwork.digital += mult;
        else maintenanceByNetwork.regional_infra += mult;
      }
    }
  }

  // Fallback if completedInfrastructureCount was passed directly in a fixture without per-network breakdown
  const explicitNetSum =
    byNet.freight + byNet.energy + byNet.water + byNet.digital + byNet.research + byNet.regional_infra;
  if (inputs.completedInfrastructureCount > explicitNetSum) {
    const extraCount = inputs.completedInfrastructureCount - explicitNetSum;
    maintenanceByNetwork.freight += extraCount * 0.7;
    maintenanceByNetwork.energy += extraCount * 0.5;
    maintenanceByNetwork.regional_infra += extraCount * 0.4;
  }

  // V10.5 Capabilities upkeep / efficiency adjustments (Part 53–54)
  if (inputs.innovation?.capabilities) {
    const caps: any = inputs.innovation.capabilities;
    const isOp = (id: string) => {
      const m = caps[id]?.maturity;
      return m === 'operational' || m === 'scaled' || m === 'nationally_integrated';
    };
    if (isOp('clean_energy_systems') || isOp('grid_storage_transmission')) {
      maintenanceByNetwork.energy = Math.max(0, maintenanceByNetwork.energy * 0.88);
    }
    if (isOp('water_recycling_desalination')) {
      maintenanceByNetwork.water = Math.max(0, maintenanceByNetwork.water * 0.9);
    }
    if (isOp('autonomous_extraction') || isOp('cyber_digital_resilience')) {
      // Automation requires digital infrastructure maintenance (Part 54)
      maintenanceByNetwork.digital += 1.8;
    }
  }

  // 2C. Programs: Megaprojects & Major Public Programs (Capital during construction -> Maintenance + Recurring after completion)
  for (const prog of inputs.programs || []) {
    if (!prog || prog.status === 'abandoned' || prog.status === 'proposed' || prog.isOrdinaryLocalAction) continue;
    const mpProf = MEGAPROJECT_FISCAL_PROFILES[prog.kind || prog.id];
    const finApproach = prog.financingApproach || financingApproaches[prog.id] || 'normal_funding';
    const isCoFunded = Boolean(prog.privateCoFunded || privateCoFundedMap[prog.id]);

    if (prog.status === 'active' || prog.status === 'under_construction') {
      const baseCapLoad = mpProf ? mpProf.constructionLoad : prog.subjectType === 'megaproject' ? 14 : 7;
      // Debt-funded acceleration reduces current capital fiscal load by shifting to debt service (Part 34)
      const debtMult = debtEnabled && finApproach === 'debt_funded_acceleration' ? 0.58 : finApproach === 'staged_paygo' ? 0.85 : 1.0;
      // Authored private co-funding reduces public fiscal load modestly (Part 67–68: authored profile, never $1 = 1pt)
      const coFundMult = isCoFunded ? 0.82 : 1.0;
      const capLoad = Math.round(baseCapLoad * debtMult * coFundMult * 10) / 10;
      const expTurn = prog.turnsToCompletion ? turn + prog.turnsToCompletion : turn + 3;

      commitments.push({
        id: `comm_cap_${prog.id}`,
        title: `${prog.title} (Construction)`,
        sourceSystem: prog.subjectType === 'megaproject' ? 'megaprojects' : 'infrastructure',
        sourceId: prog.id,
        category: prog.category || 'infrastructure',
        regionIds: prog.regionIds.length ? prog.regionIds : ['NSW', 'VIC'],
        commitmentType: 'capital',
        fiscalLoad: capLoad,
        loadBand: toLoadBand(capLoad),
        strategicImportance: prog.subjectType === 'megaproject' ? 92 : 74,
        mandatory: false,
        temporary: true,
        expiryTurn: expTurn,
        financingApproach: finApproach,
        privateCoFunded: isCoFunded,
        explanation:
          finApproach === 'debt_funded_acceleration' && debtEnabled
            ? `Active construction commitment for ${prog.title} (partially debt-financed, shifting burden to future debt service).`
            : `Active capital construction commitment for ${prog.title}. Shifts to recurring maintenance upon completion.`,
        evidence: [
          {
            id: `ev_cap_${prog.id}`,
            sourceSystem: prog.subjectType === 'megaproject' ? 'megaprojects' : 'infrastructure',
            sourceId: prog.id,
            factor: `${prog.title} capital construction load`,
            contribution: capLoad,
            regionIds: prog.regionIds,
            turn,
            visibility: 'public'
          }
        ]
      });
    } else if (prog.status === 'completed') {
      // Completed program: Capital Load falls to 0, Maintenance & Recurring Load rise (Parts 11–12, 50)
      const maintAdd = mpProf ? mpProf.maintenanceLoad : prog.subjectType === 'megaproject' ? 6.5 : 2.5;
      const recAdd = mpProf ? mpProf.recurringLoad : prog.subjectType === 'megaproject' ? 3.5 : 1.0;
      maintenanceByNetwork.megaprojects += maintAdd;

      commitments.push({
        id: `comm_maint_${prog.id}`,
        title: `${prog.title} (Network Maintenance)`,
        sourceSystem: prog.subjectType === 'megaproject' ? 'megaprojects' : 'infrastructure',
        sourceId: prog.id,
        category: 'maintenance',
        regionIds: prog.regionIds.length ? prog.regionIds : ['NSW', 'VIC'],
        commitmentType: 'maintenance',
        fiscalLoad: maintAdd,
        loadBand: toLoadBand(maintAdd),
        strategicImportance: 85,
        mandatory: true,
        temporary: false,
        expiryTurn: null,
        explanation: `Long-term public maintenance responsibility for completed ${prog.title}.`,
        evidence: [
          {
            id: `ev_maint_${prog.id}`,
            sourceSystem: prog.subjectType === 'megaproject' ? 'megaprojects' : 'infrastructure',
            sourceId: prog.id,
            factor: `Ongoing physical upkeep for ${prog.title}`,
            contribution: maintAdd,
            regionIds: prog.regionIds,
            turn,
            visibility: 'public'
          }
        ]
      });

      if (recAdd > 0) {
        commitments.push({
          id: `comm_rec_${prog.id}`,
          title: `${prog.title} (Operations)`,
          sourceSystem: prog.subjectType === 'megaproject' ? 'megaprojects' : 'infrastructure',
          sourceId: prog.id,
          category: prog.category || 'infrastructure',
          regionIds: prog.regionIds.length ? prog.regionIds : ['NSW', 'VIC'],
          commitmentType: 'recurring',
          fiscalLoad: recAdd,
          loadBand: toLoadBand(recAdd),
          strategicImportance: 80,
          mandatory: true,
          temporary: false,
          expiryTurn: null,
          explanation: `Recurring public operating commitment for ${prog.title}.`,
          evidence: [
            {
              id: `ev_rec_${prog.id}`,
              sourceSystem: prog.subjectType === 'megaproject' ? 'megaprojects' : 'infrastructure',
              sourceId: prog.id,
              factor: `Recurring operating commitment for ${prog.title}`,
              contribution: recAdd,
              regionIds: prog.regionIds,
              turn,
              visibility: 'public'
            }
          ]
        });
      }
    }
  }

  // Add aggregated existing network maintenance commitment if built assets exist
  const baseNetworkMaintLoad =
    Math.round(
      (maintenanceByNetwork.freight +
        maintenanceByNetwork.energy +
        maintenanceByNetwork.water +
        maintenanceByNetwork.digital +
        maintenanceByNetwork.research +
        maintenanceByNetwork.regional_infra) *
        10
    ) / 10;

  if (baseNetworkMaintLoad > 0) {
    commitments.push({
      id: 'comm_existing_infra_maintenance',
      title: 'Existing National Infrastructure Maintenance',
      sourceSystem: 'infrastructure_networks',
      sourceId: 'built_infrastructure_assets',
      category: 'maintenance',
      regionIds: ['NSW', 'VIC', 'QLD', 'WA', 'SA'],
      commitmentType: 'maintenance',
      fiscalLoad: baseNetworkMaintLoad,
      loadBand: toLoadBand(baseNetworkMaintLoad),
      strategicImportance: 86,
      mandatory: true,
      temporary: false,
      expiryTurn: null,
      explanation: `Ongoing upkeep derived from ${inputs.completedInfrastructureCount} built infrastructure asset(s) and integrated corridors.`,
      evidence: [
        {
          id: 'ev_existing_infra_maint',
          sourceSystem: 'infrastructure_networks',
          sourceId: 'built_infrastructure_assets',
          factor: 'Upkeep of operational freight, energy, water, digital, and regional assets',
          contribution: baseNetworkMaintLoad,
          regionIds: ['NSW', 'VIC', 'QLD', 'WA', 'SA'],
          turn,
          visibility: 'public'
        }
      ]
    });
  }

  // 2D. V10.5 Operational Innovation / Research Network Recurring Commitment
  if (inputs.innovation?.capabilities) {
    const opCaps = Object.values(inputs.innovation.capabilities).filter(
      (c: any) => c && (c.maturity === 'operational' || c.maturity === 'scaled' || c.maturity === 'nationally_integrated')
    );
    if (opCaps.length > 0) {
      const resLoad = Math.round(Math.min(9, opCaps.length * 2.2) * 10) / 10;
      commitments.push({
        id: 'comm_national_research_network',
        title: 'National Research & Innovation Capabilities',
        sourceSystem: 'innovation',
        sourceId: 'national_capabilities',
        category: 'research',
        regionIds: ['NSW', 'VIC', 'ACT'],
        commitmentType: 'recurring',
        fiscalLoad: resLoad,
        loadBand: toLoadBand(resLoad),
        strategicImportance: 76,
        mandatory: false,
        temporary: false,
        expiryTurn: null,
        explanation: `Recurring public funding sustaining ${opCaps.length} operational national capability program(s).`,
        evidence: [
          {
            id: 'ev_research_net',
            sourceSystem: 'innovation',
            sourceId: 'national_capabilities',
            factor: `${opCaps.length} operational national capability program(s)`,
            contribution: resLoad,
            regionIds: ['NSW', 'VIC', 'ACT'],
            turn,
            visibility: 'public'
          }
        ]
      });
    }
  }

  // 2E. Crises & V10.6 Recovery Commitments (Temporary emergency / recovery loads, Parts 19, 25–26, 118)
  for (const cr of activeCrises) {
    const isRec = cr.kind === 'recovery';
    const baseLoad =
      cr.severity === 'critical' ? 14 : cr.severity === 'major' ? 11 : cr.severity === 'moderate' ? 7 : 4;
    const expTurn = cr.remainingTurns !== null ? turn + Math.max(1, cr.remainingTurns) : turn + 2;
    commitments.push({
      id: `comm_${cr.id}`,
      title: cr.title,
      sourceSystem: isRec ? 'systemic_risk' : 'crisis_response',
      sourceId: cr.id,
      category: isRec ? 'recovery' : 'emergency',
      regionIds: cr.regionIds.length ? cr.regionIds : ['QLD'],
      commitmentType: isRec ? 'recovery' : 'emergency',
      fiscalLoad: baseLoad,
      loadBand: toLoadBand(baseLoad),
      strategicImportance: 95,
      mandatory: true,
      temporary: true,
      expiryTurn: expTurn,
      explanation: isRec
        ? `Temporary public reconstruction and stabilization commitment for ${cr.title}.`
        : `Emergency disaster relief and stabilization response for ${cr.title}.`,
      evidence: [
        {
          id: `ev_${cr.id}`,
          sourceSystem: isRec ? 'systemic_risk' : 'crisis_response',
          sourceId: cr.id,
          factor: `${cr.title} (${cr.severity})`,
          contribution: baseLoad,
          regionIds: cr.regionIds,
          turn,
          visibility: 'public'
        }
      ]
    });
  }

  // Deduplicate commitments by id (Invariant I: never count the same commitment twice)
  const dedupedCommitments: PublicCommitment[] = [];
  const seenCommitmentIds = new Set<string>();
  for (const c of commitments) {
    if (seenCommitmentIds.has(c.id)) continue;
    seenCommitmentIds.add(c.id);
    dedupedCommitments.push(c);
  }
  const boundedCommitments = dedupedCommitments.slice(0, V1012_LIMITS.maxCommitments);

  // 3. SOVEREIGN FISCAL DEBT & DEBT SERVICE (Parts 31–38; strictly separate from actor loans)
  let debtLevel = debtEnabled ? persisted.debtLevel : 0;
  // Also reflect any active program explicitly marked with debt_funded_acceleration in inputs
  if (debtEnabled) {
    const debtFundedProgs = (inputs.programs || []).filter(
      p =>
        (p.status === 'active' || p.status === 'under_construction' || p.status === 'completed') &&
        (p.financingApproach === 'debt_funded_acceleration' || financingApproaches[p.id] === 'debt_funded_acceleration')
    );
    if (debtFundedProgs.length > 0 && debtLevel === 0) {
      debtLevel = Math.min(100, debtFundedProgs.length * 18);
    }
  }
  const debtServiceLoad = debtEnabled ? Math.round(debtLevel * 0.28 * 10) / 10 : 0;
  const debtPressure: SovereignFiscalDebtState['pressure'] = !debtEnabled || debtServiceLoad <= 2
    ? 'minimal'
    : debtServiceLoad <= 6
    ? 'manageable'
    : debtServiceLoad <= 11
    ? 'elevated'
    : debtServiceLoad <= 16
    ? 'high'
    : 'critical';
  const borrowingCapacity = debtEnabled ? Math.max(0, Math.round((100 - debtLevel) * (resilience / 80))) : 0;

  const debt: SovereignFiscalDebtState = {
    enabled: debtEnabled,
    level: debtLevel,
    debtServiceLoad,
    pressure: debtPressure,
    borrowingCapacity: Math.min(100, borrowingCapacity),
    recentChanges: debtEnabled ? persisted.debtChanges : [],
    evidence: debtEnabled && debtLevel > 0
      ? [
          {
            id: 'ev_sovereign_debt_service',
            sourceSystem: 'public_finance',
            sourceId: 'sovereign_debt',
            factor: `Sovereign debt level ${debtLevel} generating ${debtServiceLoad} recurring debt-service load`,
            contribution: debtServiceLoad,
            regionIds: ['ACT'],
            turn,
            visibility: 'public'
          }
        ]
      : []
  };

  // 4. EXPENDITURE PROFILE & FISCAL POSITION (Parts 14, 16–24)
  const byCategory: Record<PublicExpenditureCategory, number> = {
    infrastructure: 0,
    maintenance: 0,
    recovery: 0,
    research: 0,
    innovation: 0,
    water: 0,
    energy: 0,
    regional_development: 0,
    resilience: 0,
    emergency: 0,
    administration: 0
  };
  const byType: Record<PublicCommitmentType, number> = {
    capital: 0,
    recurring: 0,
    maintenance: 0,
    emergency: 0,
    recovery: 0,
    contingent: 0
  };

  for (const c of boundedCommitments) {
    byCategory[c.category] = Math.round(((byCategory[c.category] || 0) + c.fiscalLoad) * 10) / 10;
    byType[c.commitmentType] = Math.round(((byType[c.commitmentType] || 0) + c.fiscalLoad) * 10) / 10;
  }

  const maintenanceLoad = Math.round(byType.maintenance * 10) / 10;
  const baselineCommitments = Math.round(byType.recurring * 10) / 10;
  const capitalLoad = Math.round(byType.capital * 10) / 10;
  const recoveryLoad = Math.round(byType.recovery * 10) / 10;
  const emergencyLoad = Math.round(byType.emergency * 10) / 10;
  const temporaryLoad = Math.round((capitalLoad + recoveryLoad + emergencyLoad) * 10) / 10;
  const totalCommitmentLoad = Math.round((baselineCommitments + maintenanceLoad + temporaryLoad + debtServiceLoad) * 10) / 10;
  const safeDenom = Math.max(1, totalCommitmentLoad);

  const maintenanceBand: MaintenanceBurdenBand =
    maintenanceLoad >= structuralCapacity * 0.42 || maintenanceLoad >= 28
      ? 'unsustainable'
      : maintenanceLoad >= structuralCapacity * 0.3 || maintenanceLoad >= 20
      ? 'very_high'
      : maintenanceLoad >= structuralCapacity * 0.2 || maintenanceLoad >= 13
      ? 'high'
      : maintenanceLoad >= 6
      ? 'moderate'
      : 'low';

  const expenditureProfile: NationalExpenditureProfile = {
    byCategory,
    byType,
    capitalShare: Math.round((capitalLoad / safeDenom) * 100),
    recurringShare: Math.round(((baselineCommitments + debtServiceLoad) / safeDenom) * 100),
    maintenanceShare: Math.round((maintenanceLoad / safeDenom) * 100),
    temporaryShare: Math.round((temporaryLoad / safeDenom) * 100),
    maintenanceBand,
    maintenanceByNetwork: {
      freight: Math.round(maintenanceByNetwork.freight * 10) / 10,
      energy: Math.round(maintenanceByNetwork.energy * 10) / 10,
      water: Math.round(maintenanceByNetwork.water * 10) / 10,
      digital: Math.round(maintenanceByNetwork.digital * 10) / 10,
      research: Math.round(maintenanceByNetwork.research * 10) / 10,
      megaprojects: Math.round(maintenanceByNetwork.megaprojects * 10) / 10,
      regional_infra: Math.round(maintenanceByNetwork.regional_infra * 10) / 10
    }
  };

  // 5. FISCAL RESERVE & HEADROOM (Parts 20–24)
  const reserveTarget =
    persisted.reservePolicy === 'prudent' ? 12 : persisted.reservePolicy === 'lean' ? 6 : 8;
  const rawSlackBeforeReserve = currentCapacity - totalCommitmentLoad;
  const emergencyDraw = Math.round((emergencyLoad * 0.6 + recoveryLoad * 0.4) * 10) / 10;
  const reserveAvailable = Math.round(
    Math.max(0, Math.min(reserveTarget + 6, rawSlackBeforeReserve > 0 ? Math.min(reserveTarget, rawSlackBeforeReserve * 0.65) : Math.max(0, reserveTarget - emergencyDraw))) * 10
  ) / 10;
  const reserveAdequacy: FiscalReserveState['adequacy'] =
    reserveAvailable <= 1.5
      ? 'none'
      : reserveAvailable < reserveTarget * 0.65
      ? 'weak'
      : reserveAvailable >= reserveTarget && rawSlackBeforeReserve >= reserveTarget + 6
      ? 'strong'
      : 'adequate';

  const reserves: FiscalReserveState = {
    target: reserveTarget,
    available: reserveAvailable,
    adequacy: reserveAdequacy,
    emergencyDraw,
    recoveryNeed: recoveryLoad,
    evidence: [
      {
        id: 'ev_reserve_status',
        sourceSystem: 'public_finance',
        sourceId: 'emergency_reserve',
        factor:
          emergencyDraw > 0
            ? `Active emergency/recovery drawing ${emergencyDraw} against reserve target ${reserveTarget}`
            : `Strategic fiscal buffer (${reserveAvailable}/${reserveTarget})`,
        contribution: reserveAvailable - reserveTarget,
        regionIds: ['ACT'],
        turn,
        visibility: 'public'
      }
    ]
  };

  const fiscalHeadroom = Math.round((currentCapacity - totalCommitmentLoad - reserveTarget) * 10) / 10;
  const headroomBand: NationalFiscalPosition['headroomBand'] =
    fiscalHeadroom >= 18
      ? 'high'
      : fiscalHeadroom >= 8
      ? 'moderate'
      : fiscalHeadroom >= 0
      ? 'low'
      : 'critical';

  // 6. FISCAL PRESSURE vs STRUCTURAL SUSTAINABILITY WITH HYSTERESIS (Parts 17–19, 55)
  // Pressure can be temporary (e.g., QLD recovery surge + active rail construction).
  // Sustainability is structural (structural revenue capacity vs permanent maintenance + recurring + debt service).
  let rawPressure: FiscalPressureBand =
    fiscalHeadroom >= 20
      ? 'comfortable'
      : fiscalHeadroom >= 9
      ? 'healthy'
      : fiscalHeadroom >= 1
      ? 'tight'
      : fiscalHeadroom >= -10
      ? 'strained'
      : 'critical';

  // Hysteresis check around thresholds so 1-point oscillations don't flicker bands
  if (persisted.lastInputHash && rawPressure !== persisted.lastPressureBand) {
    if (
      (persisted.lastPressureBand === 'strained' && rawPressure === 'tight' && fiscalHeadroom < 1 + V1012_LIMITS.hysteresisDeadband) ||
      (persisted.lastPressureBand === 'critical' && rawPressure === 'strained' && fiscalHeadroom < -10 + V1012_LIMITS.hysteresisDeadband)
    ) {
      rawPressure = persisted.lastPressureBand;
    }
  }

  const structuralPermanentLoad = baselineCommitments + maintenanceLoad + debtServiceLoad + reserveTarget * 0.75;
  const structuralMargin = structuralCapacity - structuralPermanentLoad;
  const sustainability: FiscalSustainabilityBand =
    structuralMargin >= 26 && volatility <= 30
      ? 'very_strong'
      : structuralMargin >= 16
      ? 'strong'
      : structuralMargin >= 6
      ? 'stable'
      : structuralMargin >= -4
      ? 'vulnerable'
      : 'unsustainable';

  const fiscalPosition: NationalFiscalPosition = {
    revenueCapacity: currentCapacity,
    baselineCommitments,
    maintenanceLoad,
    temporaryLoad,
    capitalLoad: expenditureProfile.byType.capital,
    recoveryLoad: expenditureProfile.byType.recovery,
    emergencyLoad,
    debtServiceLoad,
    reserveRequirement: reserveTarget,
    fiscalHeadroom,
    headroomBand,
    pressure: rawPressure,
    sustainability
  };

  // 7. FISCAL PRESSURES (Part 27)
  const pressures: FiscalPressure[] = [];
  if (maintenanceBand === 'high' || maintenanceBand === 'very_high' || maintenanceBand === 'unsustainable') {
    pressures.push({
      id: 'fp_maintenance_burden',
      category: 'maintenance',
      severity: maintenanceBand === 'unsustainable' ? 'critical' : maintenanceBand === 'very_high' ? 'major' : 'meaningful',
      sourceIds: boundedCommitments.filter(c => c.commitmentType === 'maintenance').map(c => c.sourceId),
      regionIds: ['NSW', 'VIC', 'QLD'],
      temporary: false,
      explanation: `Recurring infrastructure maintenance (${maintenanceLoad} capacity pts) consumes ${expenditureProfile.maintenanceShare}% of public commitments.`,
      evidence: boundedCommitments.filter(c => c.commitmentType === 'maintenance').flatMap(c => c.evidence).slice(0, 4)
    });
  }
  if (recoveryLoad + emergencyLoad > 0) {
    pressures.push({
      id: 'fp_emergency_recovery',
      category: 'recovery',
      severity: recoveryLoad + emergencyLoad >= 15 ? 'critical' : recoveryLoad + emergencyLoad >= 10 ? 'major' : 'meaningful',
      sourceIds: activeCrises.map(c => c.id),
      regionIds: Array.from(new Set(activeCrises.flatMap(c => c.regionIds))),
      temporary: true,
      explanation: `Active emergency and recovery commitments (${recoveryLoad + emergencyLoad} pts) create temporary fiscal strain.`,
      evidence: boundedCommitments.filter(c => c.commitmentType === 'recovery' || c.commitmentType === 'emergency').flatMap(c => c.evidence).slice(0, 4)
    });
  }
  if (capitalLoad >= 12) {
    const capProgs = boundedCommitments.filter(c => c.commitmentType === 'capital');
    pressures.push({
      id: 'fp_megaproject_capital',
      category: 'megaproject',
      severity: capitalLoad >= 26 ? 'critical' : capitalLoad >= 18 ? 'major' : 'meaningful',
      sourceIds: capProgs.map(c => c.sourceId),
      regionIds: Array.from(new Set(capProgs.flatMap(c => c.regionIds))),
      temporary: true,
      explanation: `Simultaneous capital construction (${capProgs.map(c => c.title).join(', ')}) consumes ${capitalLoad} pts of current capacity.`,
      evidence: capProgs.flatMap(c => c.evidence).slice(0, 4)
    });
  }
  if (debtEnabled && debtServiceLoad >= 5) {
    pressures.push({
      id: 'fp_sovereign_debt_service',
      category: 'debt',
      severity: debtPressure === 'critical' ? 'critical' : debtPressure === 'high' ? 'major' : 'meaningful',
      sourceIds: ['sovereign_debt'],
      regionIds: ['ACT'],
      temporary: false,
      explanation: `Sovereign debt service (${debtServiceLoad} pts) reduces structural fiscal flexibility.`,
      evidence: debt.evidence
    });
  }
  if (currentCapacity < structuralCapacity - 4) {
    pressures.push({
      id: 'fp_revenue_shock',
      category: 'revenue_shock',
      severity: structuralCapacity - currentCapacity >= 10 ? 'major' : 'meaningful',
      sourceIds: ['national_economy'],
      regionIds: ['NSW', 'VIC', 'QLD'],
      temporary: true,
      explanation: `Economic/crisis disruptions have reduced current revenue capacity (${currentCapacity}) below structural potential (${structuralCapacity}).`,
      evidence: revSources.filter(s => s.contribution < 0)
    });
  }
  if (reserveAdequacy === 'weak' || reserveAdequacy === 'none') {
    pressures.push({
      id: 'fp_reserve_depletion',
      category: 'reserve',
      severity: reserveAdequacy === 'none' ? 'critical' : 'major',
      sourceIds: ['emergency_reserve'],
      regionIds: ['ACT'],
      temporary: true,
      explanation: `Emergency fiscal reserve is ${reserveAdequacy.toUpperCase()} (${reserveAvailable}/${reserveTarget}), leaving thin protection against new shocks.`,
      evidence: reserves.evidence
    });
  }

  // 8. FUNDING CONFLICTS & PRIORITY FUNDING GAPS (Parts 28–30, 56–58)
  const fundingConflicts: FiscalFundingConflict[] = [];
  const candidateCommitments: Array<{ id: string; title: string; load: number; isActive: boolean }> = [];
  for (const c of boundedCommitments.filter(x => x.commitmentType === 'capital' || x.commitmentType === 'recovery' || x.commitmentType === 'emergency')) {
    candidateCommitments.push({ id: c.sourceId, title: c.title.replace(/ \(Construction\)$/, ''), load: c.fiscalLoad, isActive: true });
  }
  for (const prog of inputs.programs || []) {
    if (prog.status === 'proposed' && !candidateCommitments.some(x => x.id === prog.id)) {
      const mpProf = MEGAPROJECT_FISCAL_PROFILES[prog.kind || prog.id];
      candidateCommitments.push({
        id: prog.id,
        title: prog.title,
        load: mpProf ? mpProf.constructionLoad : 12,
        isActive: false
      });
    }
  }
  // Also include canonical megaproject definitions that could be started when headroom is tight/low
  if (fiscalHeadroom <= 16) {
    for (const [mpKind, mpProf] of Object.entries(MEGAPROJECT_FISCAL_PROFILES)) {
      if (!candidateCommitments.some(x => x.id === mpKind)) {
        const def = MEGAPROJECT_DEF_BY_KIND[mpKind as MegaprojectKind];
        candidateCommitments.push({
          id: mpKind,
          title: def?.title || mpKind,
          load: mpProf.constructionLoad,
          isActive: false
        });
      }
    }
  }

  for (let i = 0; i < candidateCommitments.length; i++) {
    for (let j = i + 1; j < candidateCommitments.length; j++) {
      if (fundingConflicts.length >= V1012_LIMITS.maxFundingConflicts) break;
      const a = candidateCommitments[i];
      const b = candidateCommitments[j];
      const extraLoadIfBoth = (a.isActive ? 0 : a.load) + (b.isActive ? 0 : b.load);
      const projectedHeadroom = fiscalHeadroom - extraLoadIfBoth;
      // Only flag a funding conflict when combined load pushes or keeps headroom in low/critical territory (< 6)
      if (projectedHeadroom < 6 && (a.load + b.load > fiscalHeadroom + (a.isActive ? a.load : 0) + (b.isActive ? b.load : 0) - 4)) {
        const reason: FiscalFundingConflict['reason'] =
          emergencyLoad + recoveryLoad >= 10
            ? 'emergency_priority'
            : maintenanceBand === 'very_high' || maintenanceBand === 'unsustainable'
            ? 'maintenance_pressure'
            : debtPressure === 'high' || debtPressure === 'critical'
            ? 'debt_pressure'
            : projectedHeadroom < 0
            ? 'limited_headroom'
            : 'reserve_protection';
        fundingConflicts.push({
          id: `fc_${a.id}_vs_${b.id}`,
          commitmentAId: a.id,
          commitmentATitle: a.title,
          commitmentBId: b.id,
          commitmentBTitle: b.title,
          severity: projectedHeadroom <= -6 ? 'major' : projectedHeadroom <= 0 ? 'meaningful' : 'minor',
          reason,
          explanation: `Funding both ${a.title} and ${b.title} simultaneously would reduce national fiscal headroom to ${projectedHeadroom <= -4 ? 'CRITICAL' : 'LOW'} (${Math.round(projectedHeadroom)} pts).`
        });
      }
    }
  }

  const priorityFundingGaps: PriorityFundingGap[] = [];
  if (inputs.nationalPriorities?.active) {
    for (const pr of inputs.nationalPriorities.active as any[]) {
      if (!pr) continue;
      const urg = String(pr.urgency || 'elevated').toLowerCase();
      if (urg !== 'critical' && urg !== 'high' && urg !== 'urgent') continue;
      const estimatedNeed = urg === 'critical' ? 14 : 10;
      if (fiscalHeadroom < estimatedNeed) {
        const gapSize = Math.round((estimatedNeed - Math.max(0, fiscalHeadroom)) * 10) / 10;
        const mainConflicts = boundedCommitments
          .filter(c => c.fiscalLoad >= 6 && c.sourceId !== 'core_administration')
          .slice(0, 3)
          .map(c => c.title);
        priorityFundingGaps.push({
          priorityId: String(pr.definitionId || pr.id || 'national_priority'),
          title: String(pr.title || pr.definitionId || 'National Priority'),
          urgency: urg.toUpperCase(),
          estimatedFiscalNeed: estimatedNeed,
          availableSafeHeadroom: Math.max(0, fiscalHeadroom),
          gapSize,
          severity: urg === 'critical' && fiscalHeadroom <= 4 ? 'critical' : 'high',
          mainConflicts,
          explanation: `${pr.title || pr.definitionId} is ${urg.toUpperCase()}, but current commitments (${mainConflicts.join(', ') || 'existing programs'}) leave only ${Math.round(fiscalHeadroom)} pts of fiscal headroom.`
        });
      }
    }
  }

  // 9. REGIONAL PUBLIC INVESTMENT EXPOSURE (Parts 60–62; descriptive, non-moralizing)
  const regionalExposure: Record<string, RegionalPublicInvestmentExposure> = {};
  for (const regId of Array.from(V1012_VALID_REGIONS)) {
    regionalExposure[regId] = {
      regionId: regId,
      totalFiscalLoad: 0,
      capitalLoad: 0,
      maintenanceLoad: 0,
      recoveryLoad: 0,
      band: 'low',
      activeCommitmentTitles: [],
      drivers: []
    };
  }
  for (const c of boundedCommitments) {
    const regs = (c.regionIds || []).filter(r => V1012_VALID_REGIONS.has(r));
    if (regs.length === 0) continue;
    const perRegLoad = Math.round((c.fiscalLoad / regs.length) * 10) / 10;
    for (const r of regs) {
      const entry = regionalExposure[r];
      if (!entry) continue;
      entry.totalFiscalLoad = Math.round((entry.totalFiscalLoad + perRegLoad) * 10) / 10;
      if (c.commitmentType === 'capital') entry.capitalLoad = Math.round((entry.capitalLoad + perRegLoad) * 10) / 10;
      if (c.commitmentType === 'maintenance') entry.maintenanceLoad = Math.round((entry.maintenanceLoad + perRegLoad) * 10) / 10;
      if (c.commitmentType === 'recovery' || c.commitmentType === 'emergency') {
        entry.recoveryLoad = Math.round((entry.recoveryLoad + perRegLoad) * 10) / 10;
      }
      if (!entry.activeCommitmentTitles.includes(c.title)) {
        entry.activeCommitmentTitles.push(c.title);
      }
      if (!entry.drivers.includes(c.category)) {
        entry.drivers.push(c.category);
      }
    }
  }
  for (const entry of Object.values(regionalExposure)) {
    entry.band =
      entry.totalFiscalLoad >= 16
        ? 'very_high'
        : entry.totalFiscalLoad >= 10
        ? 'high'
        : entry.totalFiscalLoad >= 4.5
        ? 'moderate'
        : 'low';
  }

  // 10. FISCAL OUTLOOK & FISCAL CLIFF DETECTION (Parts 39–42, 102)
  const cliffEvents: FiscalCliffEvent[] = [];
  const upcomingCommitments: string[] = [];
  const expiringTemporaryLoads: string[] = [];

  for (const prog of inputs.programs || []) {
    if (prog.status === 'active' || prog.status === 'under_construction') {
      const rem = prog.turnsToCompletion ?? 2;
      if (rem >= 1 && rem <= 5) {
        const mpProf = MEGAPROJECT_FISCAL_PROFILES[prog.kind || prog.id];
        const maintStep = mpProf ? mpProf.maintenanceLoad + mpProf.recurringLoad : 4;
        cliffEvents.push({
          turnOffset: rem,
          expectedTurn: turn + rem,
          label: `${prog.title} maintenance & operating commitment begins`,
          loadDelta: maintStep,
          category: 'maintenance_activation'
        });
        upcomingCommitments.push(`Turn ${turn + rem}: ${prog.title} recurring/maintenance commitment (+${maintStep} pts)`);
        expiringTemporaryLoads.push(`Turn ${turn + rem}: ${prog.title} construction capital load ends`);
      }
    }
  }

  for (const cr of activeCrises) {
    const rem = cr.remainingTurns ?? 2;
    if (rem >= 1 && rem <= 5) {
      const crComm = boundedCommitments.find(c => c.sourceId === cr.id);
      const loadRelieved = crComm ? crComm.fiscalLoad : 10;
      cliffEvents.push({
        turnOffset: rem,
        expectedTurn: turn + rem,
        label: `${cr.title} temporary spending ends`,
        loadDelta: -loadRelieved,
        category: 'recovery_expiry'
      });
      expiringTemporaryLoads.push(`Turn ${turn + rem}: ${cr.title} ends (-${loadRelieved} pts temporary load)`);
    }
  }

  if (debtEnabled && debtLevel >= 15) {
    cliffEvents.push({
      turnOffset: 2,
      expectedTurn: turn + 2,
      label: `Scheduled debt-service rollover on sovereign borrowing`,
      loadDelta: Math.round(debtLevel * 0.08 * 10) / 10,
      category: 'debt_service_step'
    });
    upcomingCommitments.push(`Turn ${turn + 2}: Debt service step-up (+${Math.round(debtLevel * 0.08 * 10) / 10} pts)`);
  }

  // Detect Fiscal Cliff: 2+ new obligations/activations clustering within a 2-turn window
  const activations = cliffEvents.filter(e => e.loadDelta > 0);
  let fiscalCliffDetected = false;
  let fiscalCliffSummary: string | null = null;
  for (let tOff = 1; tOff <= 4; tOff++) {
    const windowEvents = activations.filter(e => e.turnOffset >= tOff && e.turnOffset <= tOff + 1);
    const windowLoad = windowEvents.reduce((s, e) => s + e.loadDelta, 0);
    if (windowEvents.length >= 2 && windowLoad >= 8) {
      fiscalCliffDetected = true;
      fiscalCliffSummary = `Fiscal cliff in turns ${turn + tOff}–${turn + tOff + 1}: ${windowEvents.map(e => e.label).join('; ')} (+${Math.round(windowLoad)} pts recurring load).`;
      break;
    }
  }

  const netFutureLoadDelta = cliffEvents.reduce((s, e) => s + e.loadDelta, 0);
  const expectedPressure: FiscalOutlook['expectedPressure'] =
    fiscalCliffDetected && fiscalHeadroom - netFutureLoadDelta < 4
      ? 'deteriorating'
      : netFutureLoadDelta >= 5
      ? 'tightening'
      : netFutureLoadDelta <= -5
      ? 'improving'
      : 'stable';

  const projectedFutureHeadroom = fiscalHeadroom - netFutureLoadDelta;
  const projectedPressureBand: FiscalPressureBand =
    projectedFutureHeadroom >= 20
      ? 'comfortable'
      : projectedFutureHeadroom >= 9
      ? 'healthy'
      : projectedFutureHeadroom >= 1
      ? 'tight'
      : projectedFutureHeadroom >= -10
      ? 'strained'
      : 'critical';

  const majorRisks: string[] = [];
  if (fiscalCliffDetected && fiscalCliffSummary) majorRisks.push(fiscalCliffSummary);
  if (maintenanceBand === 'high' || maintenanceBand === 'very_high' || maintenanceBand === 'unsustainable') {
    majorRisks.push(`Structural maintenance burden (${MAINTENANCE_BURDEN_LABEL[maintenanceBand]}) narrows long-term budget flexibility.`);
  }
  if (fundingConflicts.length > 0) {
    majorRisks.push(`${fundingConflicts[0].commitmentATitle} vs ${fundingConflicts[0].commitmentBTitle} compete for scarce headroom.`);
  }
  if (reserveAdequacy === 'weak' || reserveAdequacy === 'none') {
    majorRisks.push('Emergency reserve buffer is thin if another regional crisis occurs.');
  }

  const majorReliefSources: string[] = [...expiringTemporaryLoads];
  if (debtEnabled && borrowingCapacity >= 35) {
    majorReliefSources.push('Sovereign debt capacity available to smooth near-term capital spikes.');
  }

  const outlook: FiscalOutlook = {
    horizonTurns: 5,
    expectedPressure,
    projectedPressureBand,
    projectedSustainabilityBand: sustainability,
    fiscalCliffDetected,
    fiscalCliffSummary,
    cliffEvents: cliffEvents.slice(0, V1012_LIMITS.maxOutlookEvents),
    upcomingCommitments: upcomingCommitments.slice(0, V1012_LIMITS.maxOutlookEvents),
    expiringTemporaryLoads: expiringTemporaryLoads.slice(0, V1012_LIMITS.maxOutlookEvents),
    majorRisks: majorRisks.slice(0, 6),
    majorReliefSources: majorReliefSources.slice(0, 6),
    confidence: activeEmergencies.length > 0 ? 'moderate' : 'high'
  };

  // 11. FULL 6-DIMENSION PROGRAM CONSTRAINT SYNTHESIS (Part 71, Acceptance Criteria #51, #100)
  // Compares Capital (V10.9), Fiscal (V10.12), Workforce (V10.10), Infrastructure (V10.0/V10.2), State Capacity (V10.11), and Stakeholders.
  const programSyntheses: Record<string, FullProgramConstraintSynthesis> = {};
  const allProgramKeys = new Set<string>([
    ...Object.keys(MEGAPROJECT_FISCAL_PROFILES),
    ...(inputs.programs || []).map(p => p.id)
  ]);

  for (const pid of Array.from(allProgramKeys)) {
    const existingProg = (inputs.programs || []).find(p => p.id === pid || p.kind === pid);
    const mpDef = MEGAPROJECT_DEF_BY_KIND[pid as MegaprojectKind];
    const mpProf = MEGAPROJECT_FISCAL_PROFILES[pid];
    const title = existingProg?.title || mpDef?.title || pid;
    const isAlreadyActive = existingProg?.status === 'active' || existingProg?.status === 'under_construction';
    const finApproach = existingProg?.financingApproach || financingApproaches[pid] || 'normal_funding';
    const addLoad = isAlreadyActive
      ? 0
      : (mpProf ? mpProf.constructionLoad : 12) * (debtEnabled && finApproach === 'debt_funded_acceleration' ? 0.58 : 1.0);
    const headroomAfter = Math.round((fiscalHeadroom - addLoad) * 10) / 10;
    const pressureAfter: FiscalPressureBand =
      headroomAfter >= 20
        ? 'comfortable'
        : headroomAfter >= 9
        ? 'healthy'
        : headroomAfter >= 1
        ? 'tight'
        : headroomAfter >= -10
        ? 'strained'
        : 'critical';

    // 11A. Fiscal Readiness (V10.12)
    const fiscalReadiness: FullProgramConstraintSynthesis['fiscalReadiness'] =
      headroomAfter <= -8 || (rawPressure === 'critical' && !isAlreadyActive)
        ? 'blocked'
        : headroomAfter < 0 || rawPressure === 'strained'
        ? 'weak'
        : headroomAfter < 8 || rawPressure === 'tight'
        ? 'strained'
        : 'ready';

    // 11B. Capital Readiness (V10.9 player/actor capital)
    let capitalReadiness: FullProgramConstraintSynthesis['capitalReadiness'] = 'ready';
    const sc11Ass = inputs.stateCapacity?.implementationAssessments?.[pid];
    if (sc11Ass) {
      capitalReadiness =
        sc11Ass.financialReadiness === 'blocking'
          ? 'blocked'
          : sc11Ass.financialReadiness === 'weak'
          ? 'weak'
          : sc11Ass.financialReadiness === 'strained'
          ? 'strained'
          : 'ready';
    } else if (inputs.strategicCapital) {
      const scAny: any = inputs.strategicCapital;
      const flex = String(scAny.position?.flexibilityBand || scAny.summary?.flexibilityBand || 'strong');
      const deployable = Number(scAny.position?.deployableCapital ?? scAny.summary?.deployableCapital ?? 100000);
      if (deployable < 5000 || flex === 'critical' || flex === 'locked') capitalReadiness = 'blocked';
      else if (deployable < 15000 || flex === 'tight' || flex === 'constrained') capitalReadiness = 'strained';
    }

    // 11C. Workforce Readiness (V10.10)
    let workforceReadiness: FullProgramConstraintSynthesis['workforceReadiness'] = 'ready';
    if (sc11Ass) {
      workforceReadiness =
        sc11Ass.workforceReadiness === 'blocking'
          ? 'blocked'
          : sc11Ass.workforceReadiness === 'weak'
          ? 'weak'
          : sc11Ass.workforceReadiness === 'strained'
          ? 'strained'
          : 'ready';
    } else if (inputs.workforce) {
      const wfBand = String((inputs.workforce as any).nationalSummary?.overallPressureBand || 'healthy');
      if (wfBand === 'critical' || wfBand === 'critical_bottleneck') workforceReadiness = 'blocked';
      else if (wfBand === 'shortage') workforceReadiness = 'weak';
      else if (wfBand === 'tight' || wfBand === 'strained') workforceReadiness = 'strained';
    }

    // 11D. Infrastructure Readiness (V10.0 / V10.2)
    let infrastructureReadiness: FullProgramConstraintSynthesis['infrastructureReadiness'] = 'ready';
    if (sc11Ass) {
      infrastructureReadiness =
        sc11Ass.infrastructureReadiness === 'weak'
          ? 'weak'
          : sc11Ass.infrastructureReadiness === 'strained'
          ? 'strained'
          : 'ready';
    }

    // 11E. State Capacity Readiness (V10.11)
    let stateCapacityReadiness: FullProgramConstraintSynthesis['stateCapacityReadiness'] = 'ready';
    if (sc11Ass) {
      stateCapacityReadiness =
        sc11Ass.coordinationReadiness === 'blocking'
          ? 'blocked'
          : sc11Ass.coordinationReadiness === 'weak'
          ? 'weak'
          : sc11Ass.coordinationReadiness === 'strained'
          ? 'strained'
          : 'ready';
    } else if (inputs.stateCapacity) {
      const scPress = inputs.stateCapacity.implementationLoad.pressure;
      if (scPress === 'overloaded') stateCapacityReadiness = 'blocked';
      else if (scPress === 'congested') stateCapacityReadiness = 'weak';
      else if (scPress === 'strained') stateCapacityReadiness = 'strained';
    }

    // 11F. Stakeholder Readiness
    const stakeholderReadiness: FullProgramConstraintSynthesis['stakeholderReadiness'] =
      sc11Ass?.stakeholderReadiness || 'supportive';

    // Determine primary binding constraint (distinguishing Capital vs Fiscal vs Workforce vs State Capacity)
    const rankScore = (r: 'ready' | 'strained' | 'weak' | 'blocked') =>
      r === 'blocked' ? 3 : r === 'weak' ? 2 : r === 'strained' ? 1 : 0;

    const candidates: Array<{ key: FullProgramConstraintSynthesis['bindingConstraint']; score: number }> = [
      { key: 'capital', score: rankScore(capitalReadiness) },
      { key: 'workforce', score: rankScore(workforceReadiness) },
      { key: 'state_capacity', score: rankScore(stateCapacityReadiness) },
      { key: 'fiscal', score: rankScore(fiscalReadiness) },
      { key: 'infrastructure', score: rankScore(infrastructureReadiness) },
      { key: 'stakeholder', score: stakeholderReadiness === 'highly_contested' ? 2 : stakeholderReadiness === 'contested' ? 1 : 0 }
    ];
    candidates.sort((a, b) => b.score - a.score);
    const bindingConstraint: FullProgramConstraintSynthesis['bindingConstraint'] =
      candidates[0].score > 0 ? candidates[0].key : 'none';

    const maxScore = candidates[0].score;
    const overallReadiness: FullProgramConstraintSynthesis['overallReadiness'] =
      maxScore >= 3 ? 'high_risk' : maxScore === 2 ? 'strained' : maxScore === 1 ? 'caution' : 'ready';

    const maintImpact = mpProf ? mpProf.maintenanceLoad : 4;
    const summary =
      bindingConstraint === 'fiscal'
        ? `Personal capital, workforce, and state capacity are ${capitalReadiness === 'ready' && workforceReadiness === 'ready' && stateCapacityReadiness === 'ready' ? 'ready' : 'available'}, but national fiscal headroom is ${headroomBand.toUpperCase()} (${Math.round(fiscalHeadroom)} pts).`
        : bindingConstraint === 'none'
        ? `${title} is ready across capital, fiscal capacity, workforce, infrastructure, and governance.`
        : `Primary constraint for ${title} is ${bindingConstraint.replace('_', ' ')} (${overallReadiness.toUpperCase()}).`;

    programSyntheses[pid] = {
      programId: pid,
      title,
      capitalReadiness,
      fiscalReadiness,
      workforceReadiness,
      infrastructureReadiness,
      stateCapacityReadiness,
      stakeholderReadiness,
      overallReadiness,
      bindingConstraint,
      fiscalHeadroomAfter: headroomAfter,
      projectedPressureAfter: pressureAfter,
      maintenanceImpact: maintImpact,
      financingApproach: finApproach,
      summary
    };
  }

  // 12. THRESHOLD-ONLY WORLD REACTION EVENTS & HISTORY (Parts 113–116, 126–128)
  const events: FiscalHistoryEntry[] = [];
  const nextCooldowns: Record<string, number> = { ...persisted.eventCooldowns };
  const canEmit = (kind: FiscalHistoryEntry['kind']) => {
    const lastT = nextCooldowns[kind];
    return lastT === undefined || turn - lastT >= V1012_LIMITS.eventCooldownTurns;
  };
  const emitEvent = (
    kind: FiscalHistoryEntry['kind'],
    text: string,
    significance: FiscalHistoryEntry['significance'],
    regionIds: string[] = ['ACT']
  ) => {
    if (!canEmit(kind)) return;
    nextCooldowns[kind] = turn;
    events.push({
      id: `pf_ev_${kind}_t${turn}_${events.length}`,
      turn,
      kind,
      pressure: rawPressure,
      sustainability,
      headroom: fiscalHeadroom,
      maintenanceLoad,
      debtLevel,
      text,
      significance,
      regionIds
    });
  };

  // Only emit events if we had a prior evaluation (Part 127: never fabricate events on initial load of an old save)
  if (persisted.lastInputHash !== '') {
    if (
      FISCAL_PRESSURE_RANK[rawPressure] >= FISCAL_PRESSURE_RANK.strained &&
      FISCAL_PRESSURE_RANK[persisted.lastPressureBand] < FISCAL_PRESSURE_RANK.strained
    ) {
      if (rawPressure === 'critical') {
        emitEvent(
          'fiscal_pressure_became_critical',
          `National fiscal pressure reached CRITICAL (headroom ${Math.round(fiscalHeadroom)} pts).`,
          'critical'
        );
      } else {
        emitEvent(
          'fiscal_pressure_became_strained',
          `National fiscal capacity became STRAINED under simultaneous public commitments.`,
          'major'
        );
      }
    } else if (
      rawPressure === 'critical' &&
      persisted.lastPressureBand === 'strained'
    ) {
      emitEvent(
        'fiscal_pressure_became_critical',
        `National fiscal pressure escalated from STRAINED to CRITICAL.`,
        'critical'
      );
    } else if (
      FISCAL_PRESSURE_RANK[rawPressure] <= FISCAL_PRESSURE_RANK.healthy &&
      FISCAL_PRESSURE_RANK[persisted.lastPressureBand] >= FISCAL_PRESSURE_RANK.strained
    ) {
      emitEvent(
        'fiscal_headroom_recovered',
        `National fiscal headroom recovered to ${FISCAL_PRESSURE_PLAY_LABEL[rawPressure]}.`,
        'meaningful'
      );
    }

    if (
      (reserveAdequacy === 'weak' || reserveAdequacy === 'none') &&
      (persisted.lastReserveAdequacy === 'adequate' || persisted.lastReserveAdequacy === 'strong')
    ) {
      emitEvent(
        'fiscal_reserve_became_weak',
        `National emergency fiscal reserve fell to ${reserveAdequacy.toUpperCase()}.`,
        'major'
      );
    } else if (
      (reserveAdequacy === 'adequate' || reserveAdequacy === 'strong') &&
      (persisted.lastReserveAdequacy === 'weak' || persisted.lastReserveAdequacy === 'none')
    ) {
      emitEvent(
        'fiscal_reserve_restored',
        `National emergency fiscal reserve restored to ${reserveAdequacy.toUpperCase()}.`,
        'meaningful'
      );
    }

    if (
      MAINTENANCE_BURDEN_RANK[maintenanceBand] >= MAINTENANCE_BURDEN_RANK.high &&
      MAINTENANCE_BURDEN_RANK[persisted.lastMaintenanceBand] < MAINTENANCE_BURDEN_RANK.high
    ) {
      emitEvent(
        'maintenance_burden_became_high',
        `National infrastructure maintenance burden rose to ${MAINTENANCE_BURDEN_LABEL[maintenanceBand]}.`,
        'major'
      );
    }

    if (debtEnabled && (debtPressure === 'high' || debtPressure === 'critical') && debtLevel > 25) {
      emitEvent(
        'debt_pressure_increased',
        `Sovereign debt service load reached ${debtPressure.toUpperCase()} (${debtServiceLoad} pts).`,
        'major'
      );
    }

    const currentConflictIds = fundingConflicts.map(c => c.id);
    const newConflicts = fundingConflicts.filter(c => !persisted.activeConflictIds.includes(c.id));
    if (newConflicts.length > 0) {
      emitEvent(
        'funding_conflict_emerged',
        `National funding conflict emerged: ${newConflicts[0].commitmentATitle} vs ${newConflicts[0].commitmentBTitle}.`,
        'major'
      );
    } else if (persisted.activeConflictIds.length > 0 && currentConflictIds.length === 0) {
      emitEvent(
        'funding_conflict_resolved',
        `National funding conflict resolved as fiscal headroom improved.`,
        'meaningful'
      );
    }
  }

  const nextHistory = [...persisted.history, ...events].slice(-V1012_LIMITS.maxFiscalHistory);
  const nextPersisted: PublicFinancePersisted = {
    ...persisted,
    schemaVersion: V1012_SCHEMA_VERSION,
    revision: publicFinanceUnchanged(persisted.lastInputHash, hash) ? persisted.revision : persisted.revision + 1,
    debtEnabled,
    debtLevel,
    revenuePolicy,
    lastPressureBand: rawPressure,
    lastSustainabilityBand: sustainability,
    lastReserveAdequacy: reserveAdequacy,
    lastMaintenanceBand: maintenanceBand,
    lastRevenueCapacity: currentCapacity,
    activeConflictIds: fundingConflicts.map(c => c.id),
    completedProgramIds: (inputs.programs || []).filter(p => p.status === 'completed').map(p => p.id),
    activeRecoveryIds: activeCrises.map(c => c.id),
    eventCooldowns: nextCooldowns,
    history: nextHistory,
    lastInputHash: hash,
    lastUpdatedTurn: turn
  };

  const state: NationalPublicFinanceState = {
    schemaVersion: V1012_SCHEMA_VERSION,
    revision: nextPersisted.revision,
    mode: 'normalized_fiscal_capacity',
    revenuePolicy,
    revenue,
    commitments: boundedCommitments,
    expenditureProfile,
    fiscalPosition,
    debt,
    reserves,
    pressures: pressures.slice(0, V1012_LIMITS.maxFiscalPressures),
    fundingConflicts,
    priorityFundingGaps,
    regionalExposure,
    programSyntheses,
    outlook,
    history: nextHistory,
    inputHash: hash,
    lastUpdatedTurn: turn
  };

  return { state, persisted: nextPersisted, events };
}

// ---- Part 136: State Validation & Boundary Invariant Enforcement ------------------------------------

export function validateNationalPublicFinanceState(
  state: NationalPublicFinanceState | null | undefined,
  persisted?: PublicFinancePersisted | null
): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  if (!state) return { valid: false, issues: ['NationalPublicFinanceState is null or undefined'] };

  const fp = state.fiscalPosition;
  const nums = [
    state.revenue.structuralCapacity,
    state.revenue.currentCapacity,
    state.revenue.volatility,
    state.revenue.resilience,
    fp.revenueCapacity,
    fp.baselineCommitments,
    fp.maintenanceLoad,
    fp.temporaryLoad,
    fp.emergencyLoad,
    fp.debtServiceLoad,
    fp.reserveRequirement,
    fp.fiscalHeadroom,
    state.debt.level,
    state.debt.debtServiceLoad,
    state.reserves.target,
    state.reserves.available
  ];
  if (nums.some(n => !Number.isFinite(n))) {
    issues.push('Non-finite numeric value detected in NationalPublicFinanceState');
  }
  if (fp.maintenanceLoad < 0) {
    issues.push('Impossible negative maintenance load detected');
  }
  if (state.commitments.length > V1012_LIMITS.maxCommitments) {
    issues.push(`Commitments exceed hard cap (${state.commitments.length} > ${V1012_LIMITS.maxCommitments})`);
  }
  if (state.history.length > V1012_LIMITS.maxFiscalHistory) {
    issues.push(`Fiscal history exceeds hard cap (${state.history.length} > ${V1012_LIMITS.maxFiscalHistory})`);
  }

  const seenIds = new Set<string>();
  const validCat = new Set<string>(PUBLIC_EXPENDITURE_CATEGORIES);
  for (const c of state.commitments) {
    if (seenIds.has(c.id)) {
      issues.push(`Duplicate commitment ID detected: ${c.id}`);
    }
    seenIds.add(c.id);
    if (!validCat.has(c.category)) {
      issues.push(`Invalid commitment category: ${c.category}`);
    }
    if (c.regionIds.some(r => !V1012_VALID_REGIONS.has(r))) {
      issues.push(`Invalid regionId in commitment ${c.id}`);
    }
    if (c.sourceSystem === 'team_treasury' || c.sourceSystem === 'actor_loan' || c.sourceSystem === 'auto_mode_tax') {
      issues.push(`Forbidden boundary collision in commitment sourceSystem: ${c.sourceSystem}`);
    }
  }

  const jsonBlob = JSON.stringify({ state, persisted });
  if (
    jsonBlob.includes('team_treasury_balance_included') ||
    jsonBlob.includes('actor_loan_as_sovereign_debt') ||
    jsonBlob.includes('auto_mode_tax_slider')
  ) {
    issues.push('Boundary isolation violation detected in serialized state');
  }

  return { valid: issues.length === 0, issues };
}

// ---- Part 75–96, 114–116: Cross-System Adapters, AI, GI3, Guardian & Contextual Actions ------------

export interface PublicFinanceWhatIfQuery {
  kind: 'start_program' | 'wait_for_recovery' | 'borrow_accelerate' | 'complete_program_maintenance';
  programId?: string;
  waitTurns?: number;
}

export interface PublicFinanceWhatIfResult {
  query: PublicFinanceWhatIfQuery;
  title: string;
  baselineHeadroom: number;
  projectedHeadroom: number;
  headroomDelta: number;
  baselinePressure: FiscalPressureBand;
  projectedPressure: FiscalPressureBand;
  baselineSustainability: FiscalSustainabilityBand;
  projectedSustainability: FiscalSustainabilityBand;
  baselineMaintenanceLoad: number;
  projectedMaintenanceLoad: number;
  baselineMaintenanceBand: MaintenanceBurdenBand;
  projectedMaintenanceBand: MaintenanceBurdenBand;
  baselineDebtService: number;
  projectedDebtService: number;
  baselineReserveAdequacy: FiscalReserveState['adequacy'];
  projectedReserveAdequacy: FiscalReserveState['adequacy'];
  newFundingConflicts: string[];
  fiscalCliffDetected: boolean;
  fiscalCliffSummary: string | null;
  summary: string;
}

export interface PublicFinanceWorldView {
  enabled: boolean;
  state: NationalPublicFinanceState;
  persisted: PublicFinancePersisted;
  whatIfResult?: PublicFinanceWhatIfResult | null;
  setRevenuePolicy?: (policy: NationalRevenuePolicy) => void;
  setReservePolicy?: (policy: FiscalReservePolicy) => void;
  setFinancingApproach?: (programId: string, approach: CommitmentFinancingApproach, privateCoFunded?: boolean) => void;
  runWhatIf?: (query: PublicFinanceWhatIfQuery) => void;
  clearWhatIf?: () => void;
}

export interface AIPublicFinanceScoreBreakdown {
  candidateId: string;
  headroomAdjustment: number;
  maintenanceAdjustment: number;
  recoveryAdjustment: number;
  conflictAdjustment: number;
  priorityGapAdjustment: number;
  debtAdjustment: number;
  totalAdjustment: number;
  recommendation: 'accelerate' | 'proceed' | 'stage_or_co_fund' | 'defer_for_headroom';
  rationale: string;
}

export function evaluateAIPublicFinanceCandidate(
  state: NationalPublicFinanceState | null | undefined,
  candidate: {
    id: string;
    category?: PublicExpenditureCategory;
    isMajorCommitment?: boolean;
    addressesUrgentPriority?: boolean;
    expandsRevenueBase?: boolean;
    privateCoFunded?: boolean;
  }
): AIPublicFinanceScoreBreakdown {
  if (!state) {
    return {
      candidateId: candidate.id,
      headroomAdjustment: 0,
      maintenanceAdjustment: 0,
      recoveryAdjustment: 0,
      conflictAdjustment: 0,
      priorityGapAdjustment: 0,
      debtAdjustment: 0,
      totalAdjustment: 0,
      recommendation: 'proceed',
      rationale: 'Public finance disabled or unavailable.'
    };
  }

  const fp = state.fiscalPosition;
  const isMajor = Boolean(candidate.isMajorCommitment);
  let headroomAdjustment = 0;
  let maintenanceAdjustment = 0;
  let recoveryAdjustment = 0;
  let conflictAdjustment = 0;
  let priorityGapAdjustment = 0;
  let debtAdjustment = 0;

  if (isMajor) {
    if (fp.pressure === 'critical') headroomAdjustment = -16;
    else if (fp.pressure === 'strained') headroomAdjustment = -9;
    else if (fp.pressure === 'tight') headroomAdjustment = -4;
    else if (fp.pressure === 'comfortable') headroomAdjustment = 5;
    else headroomAdjustment = 2;

    if (
      state.expenditureProfile.maintenanceBand === 'unsustainable' ||
      state.expenditureProfile.maintenanceBand === 'very_high'
    ) {
      maintenanceAdjustment = -6;
    } else if (state.expenditureProfile.maintenanceBand === 'high') {
      maintenanceAdjustment = -3;
    }

    if (fp.emergencyLoad + fp.recoveryLoad >= 10) {
      recoveryAdjustment = candidate.category === 'recovery' || candidate.category === 'emergency' ? 8 : -5;
    }

    const hasConflict = state.fundingConflicts.some(
      c => c.commitmentAId === candidate.id || c.commitmentBId === candidate.id
    );
    if (hasConflict) conflictAdjustment = -5;

    if (state.debt.enabled && (state.debt.pressure === 'high' || state.debt.pressure === 'critical')) {
      debtAdjustment = -4;
    }
    if (candidate.privateCoFunded && (fp.pressure === 'strained' || fp.pressure === 'tight')) {
      headroomAdjustment += 5;
    }
  } else {
    // Ordinary or revenue-expanding candidate
    if (candidate.expandsRevenueBase && (fp.pressure === 'strained' || fp.pressure === 'critical' || fp.pressure === 'tight')) {
      headroomAdjustment = 7;
    }
  }

  if (candidate.addressesUrgentPriority) {
    priorityGapAdjustment = fp.pressure === 'critical' ? 3 : 7;
  }

  const totalAdjustment = Math.max(
    -24,
    Math.min(
      18,
      headroomAdjustment +
        maintenanceAdjustment +
        recoveryAdjustment +
        conflictAdjustment +
        priorityGapAdjustment +
        debtAdjustment
    )
  );

  const recommendation: AIPublicFinanceScoreBreakdown['recommendation'] =
    totalAdjustment <= -10
      ? 'defer_for_headroom'
      : totalAdjustment <= -4
      ? 'stage_or_co_fund'
      : totalAdjustment >= 6
      ? 'accelerate'
      : 'proceed';

  const rationale =
    recommendation === 'defer_for_headroom'
      ? `Deferring major commitment while national fiscal capacity is ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} (headroom ${Math.round(fp.fiscalHeadroom)} pts).`
      : recommendation === 'stage_or_co_fund'
      ? `Staging or co-funding recommended under ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} fiscal pressure.`
      : recommendation === 'accelerate'
      ? `Favorable fiscal alignment (+${totalAdjustment} score adjustment).`
      : `Manageable fiscal impact (${totalAdjustment >= 0 ? '+' : ''}${totalAdjustment}).`;

  return {
    candidateId: candidate.id,
    headroomAdjustment,
    maintenanceAdjustment,
    recoveryAdjustment,
    conflictAdjustment,
    priorityGapAdjustment,
    debtAdjustment,
    totalAdjustment,
    recommendation,
    rationale
  };
}

export function publicFinanceGuardianWarning(
  state: NationalPublicFinanceState | null | undefined,
  actionContext?: {
    actionType?: string;
    isOrdinaryLocalAction?: boolean;
    programId?: string;
    isMajorPublicCommitment?: boolean;
  }
): {
  shouldWarn: boolean;
  severity: 'caution' | 'warning' | 'critical';
  title: string;
  explanation: string;
  mitigation: string;
} | null {
  if (!state) return null;
  // Part 91: Never warn on ordinary local actions
  if (actionContext?.isOrdinaryLocalAction) return null;
  const actType = String(actionContext?.actionType || '').toLowerCase();
  if (
    actType === 'buy' ||
    actType === 'sell' ||
    actType === 'harvest' ||
    actType === 'travel' ||
    actType === 'prospect' ||
    actType === 'upgrade_equipment'
  ) {
    return null;
  }

  const fp = state.fiscalPosition;
  const isMajor =
    actionContext?.isMajorPublicCommitment ??
    (actType.includes('megaproject') || actType.includes('national') || Boolean(actionContext?.programId));

  if (!isMajor && fp.pressure !== 'critical') return null;

  // 1. Starting a major commitment under CRITICAL or STRAINED fiscal pressure
  if (fp.pressure === 'critical' || (fp.pressure === 'strained' && fp.fiscalHeadroom <= -2)) {
    return {
      shouldWarn: true,
      severity: fp.pressure === 'critical' ? 'critical' : 'warning',
      title: `National Fiscal Capacity is ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]}`,
      explanation: `Current public commitments (${fp.baselineCommitments + fp.maintenanceLoad + fp.temporaryLoad} pts) and reserve target (${fp.reserveRequirement} pts) exceed current revenue capacity (${fp.revenueCapacity} pts), leaving ${Math.round(fp.fiscalHeadroom)} pts of headroom.`,
      mitigation: `Allow active construction or temporary recovery loads to finish, strengthen economic revenue capacity, or use staged/co-funded delivery.`
    };
  }

  // 2. Weak emergency reserve during active crisis
  if (
    (state.reserves.adequacy === 'weak' || state.reserves.adequacy === 'none') &&
    fp.emergencyLoad + fp.recoveryLoad > 0
  ) {
    return {
      shouldWarn: true,
      severity: state.reserves.adequacy === 'none' ? 'critical' : 'warning',
      title: `Emergency Fiscal Reserve is ${state.reserves.adequacy.toUpperCase()} During Active Crisis`,
      explanation: `Active recovery and emergency response are drawing ${state.reserves.emergencyDraw} pts from the national fiscal buffer (${state.reserves.available}/${state.reserves.target} pts available).`,
      mitigation: `Postpone new non-essential capital commitments until regional recovery expires and fiscal reserves rebuild.`
    };
  }

  // 3. Unsustainable maintenance burden
  if (
    state.expenditureProfile.maintenanceBand === 'unsustainable' ||
    state.expenditureProfile.maintenanceBand === 'very_high'
  ) {
    return {
      shouldWarn: true,
      severity: state.expenditureProfile.maintenanceBand === 'unsustainable' ? 'critical' : 'caution',
      title: `Infrastructure Maintenance Burden is ${MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand]}`,
      explanation: `Completed infrastructure networks require ${fp.maintenanceLoad} pts of permanent upkeep (${state.expenditureProfile.maintenanceShare}% of commitments). Adding more assets without expanding revenue capacity will lock in structural strain.`,
      mitigation: `Expand regional industry and trade revenue capacity or deploy efficiency-enhancing capabilities before adding new permanent network upkeep.`
    };
  }

  // 4. Major priority funding conflict
  if (state.fundingConflicts.some(c => c.severity === 'major')) {
    const maj = state.fundingConflicts.find(c => c.severity === 'major')!;
    return {
      shouldWarn: true,
      severity: 'warning',
      title: `National Funding Conflict: ${maj.commitmentATitle} vs ${maj.commitmentBTitle}`,
      explanation: maj.explanation,
      mitigation: `Sequence ${maj.commitmentATitle} and ${maj.commitmentBTitle} across separate construction windows rather than funding both peak capital loads simultaneously.`
    };
  }

  return null;
}

export function publicFinanceActionAlignment(
  state: NationalPublicFinanceState | null | undefined,
  action: {
    // V9.7 (SECTION 20AO): the candidate-scoring caller passes no id (the key then reads "undefined …", as in V9.6)
    // and passes category / programId, which this check does not use.
    id?: string;
    category?: string;
    programId?: string;
    kind?: string;
    title?: string;
    isMajorPublicCommitment?: boolean;
    completesExistingCommitment?: boolean;
    expandsRevenueBase?: boolean;
    protectsReserves?: boolean;
    usesPrivateCoInvestment?: boolean;
  }
): { scoreDelta: number; reason: string | null } {
  if (!state) return { scoreDelta: 0, reason: null };
  const fp = state.fiscalPosition;
  const k = `${action.id} ${action.kind || ''} ${action.title || ''}`.toLowerCase();

  // Completing an existing commitment relieves capital construction load
  if (action.completesExistingCommitment || k.includes('complete') || k.includes('finish')) {
    if (fp.pressure === 'strained' || fp.pressure === 'critical' || fp.pressure === 'tight' || fp.capitalLoad >= 18) {
      return {
        scoreDelta: 8,
        reason: 'Completing active construction relieves peak capital load on strained national fiscal headroom.'
      };
    }
  }

  // Revenue-strengthening economic development when fiscal capacity is tight/strained
  if (
    action.expandsRevenueBase ||
    k.includes('industry') ||
    k.includes('trade') ||
    k.includes('export') ||
    k.includes('hub')
  ) {
    if (fp.pressure === 'strained' || fp.pressure === 'critical' || fp.pressure === 'tight') {
      return {
        scoreDelta: 7,
        reason: 'Expands structural economic revenue capacity to support public commitments.'
      };
    }
  }

  // Private co-investment when public fiscal headroom is tight
  if (action.usesPrivateCoInvestment || k.includes('co-fund') || k.includes('private')) {
    if (fp.pressure === 'strained' || fp.pressure === 'tight') {
      return {
        scoreDelta: 6,
        reason: 'Private co-investment reduces public capital load while fiscal headroom is tight.'
      };
    }
  }

  // Delay/stage/penalty for starting a brand-new major commitment under strained/critical/tight pressure
  if (action.isMajorPublicCommitment || k.includes('megaproject') || k.includes('launch')) {
    if (fp.pressure === 'critical') {
      return {
        scoreDelta: -10,
        reason: 'National fiscal headroom is CRITICAL; delay or stage new major public commitments.'
      };
    }
    if (fp.pressure === 'strained') {
      return {
        scoreDelta: -6,
        reason: 'National fiscal capacity is STRAINED; consider completing active commitments first.'
      };
    }
    if (fp.pressure === 'tight' || fp.capitalLoad >= 25) {
      return {
        scoreDelta: -4,
        reason: 'Active capital commitments are already high; completing existing programs first preserves fiscal headroom.'
      };
    }
  }

  return { scoreDelta: 0, reason: null };
}

// ---- Part 101–102: What-If Simulator (Pure, Non-Mutating) -------------------------------------------

export function simulatePublicFinanceWhatIf(
  inputs: PublicFinanceSystemInputs,
  persisted: PublicFinancePersisted,
  query: PublicFinanceWhatIfQuery
): PublicFinanceWhatIfResult {
  const baseline = computeNationalPublicFinance(inputs, persisted).state;
  const clonedInputs: PublicFinanceSystemInputs = JSON.parse(JSON.stringify(inputs));
  const clonedPersisted: PublicFinancePersisted = JSON.parse(JSON.stringify(persisted));

  let title = 'Fiscal What-If Projection';
  const pid = query.programId || 'national_rail';
  const mpDef = MEGAPROJECT_DEF_BY_KIND[pid as MegaprojectKind];
  const mpProf = MEGAPROJECT_FISCAL_PROFILES[pid];
  const progTitle = mpDef?.title || (clonedInputs.programs || []).find(p => p.id === pid)?.title || pid;

  if (query.kind === 'start_program') {
    title = `What if we start ${progTitle} now?`;
    const existing = (clonedInputs.programs || []).find(p => p.id === pid || p.kind === pid);
    if (existing) {
      existing.status = 'active';
      existing.turnsToCompletion = mpProf?.defaultConstructionTurns || 4;
    } else {
      clonedInputs.programs = [
        ...(clonedInputs.programs || []),
        {
          id: pid,
          title: progTitle,
          kind: pid,
          subjectType: 'megaproject',
          status: 'active',
          regionIds: ['NSW', 'VIC', 'QLD'],
          category: mpProf?.category || 'infrastructure',
          turnsToCompletion: mpProf?.defaultConstructionTurns || 4
        }
      ];
    }
  } else if (query.kind === 'wait_for_recovery') {
    const waitT = query.waitTurns || 2;
    title = `What if we wait ${waitT} turns for recovery/emergencies to expire?`;
    clonedInputs.turn += waitT;
    clonedInputs.crises = (clonedInputs.crises || []).filter(c => {
      const rem = c.remainingTurns ?? 2;
      return rem > waitT;
    });
  } else if (query.kind === 'borrow_accelerate') {
    title = `What if we use Sovereign Debt to accelerate ${progTitle}?`;
    clonedPersisted.debtEnabled = true;
    const nextPersisted = setCommitmentFinancingApproach(
      clonedPersisted,
      pid,
      'debt_funded_acceleration',
      false,
      clonedInputs.turn
    );
    Object.assign(clonedPersisted, nextPersisted);
    const existing = (clonedInputs.programs || []).find(p => p.id === pid || p.kind === pid);
    if (existing) {
      existing.status = 'active';
      existing.financingApproach = 'debt_funded_acceleration';
    } else {
      clonedInputs.programs = [
        ...(clonedInputs.programs || []),
        {
          id: pid,
          title: progTitle,
          kind: pid,
          subjectType: 'megaproject',
          status: 'active',
          regionIds: ['NSW', 'VIC'],
          category: mpProf?.category || 'infrastructure',
          turnsToCompletion: 3,
          financingApproach: 'debt_funded_acceleration'
        }
      ];
    }
  } else if (query.kind === 'complete_program_maintenance') {
    title = `What happens to maintenance when ${progTitle} completes construction?`;
    const existing = (clonedInputs.programs || []).find(p => p.id === pid || p.kind === pid);
    if (existing) {
      existing.status = 'completed';
      existing.turnsToCompletion = 0;
    } else {
      clonedInputs.programs = [
        ...(clonedInputs.programs || []),
        {
          id: pid,
          title: progTitle,
          kind: pid,
          subjectType: 'megaproject',
          status: 'completed',
          regionIds: ['NSW', 'VIC'],
          category: mpProf?.category || 'infrastructure',
          turnsToCompletion: 0
        }
      ];
    }
  }

  const projected = computeNationalPublicFinance(clonedInputs, clonedPersisted).state;
  const headroomDelta =
    Math.round((projected.fiscalPosition.fiscalHeadroom - baseline.fiscalPosition.fiscalHeadroom) * 10) / 10;
  const baseConflictIds = new Set(baseline.fundingConflicts.map(c => c.id));
  const newFundingConflicts = projected.fundingConflicts
    .filter(c => !baseConflictIds.has(c.id))
    .map(c => `${c.commitmentATitle} vs ${c.commitmentBTitle}`);

  const summary =
    query.kind === 'complete_program_maintenance'
      ? `Completing ${progTitle} ends its capital construction load and shifts +${Math.round((projected.fiscalPosition.maintenanceLoad - baseline.fiscalPosition.maintenanceLoad) * 10) / 10} pts to permanent network maintenance (net headroom change ${headroomDelta >= 0 ? '+' : ''}${headroomDelta} pts; pressure ${FISCAL_PRESSURE_PLAY_LABEL[baseline.fiscalPosition.pressure]} -> ${FISCAL_PRESSURE_PLAY_LABEL[projected.fiscalPosition.pressure]}).`
      : `${title} shifts fiscal headroom by ${headroomDelta >= 0 ? '+' : ''}${headroomDelta} pts (${Math.round(baseline.fiscalPosition.fiscalHeadroom)} -> ${Math.round(projected.fiscalPosition.fiscalHeadroom)} pts), moving fiscal capacity from ${FISCAL_PRESSURE_PLAY_LABEL[baseline.fiscalPosition.pressure]} to ${FISCAL_PRESSURE_PLAY_LABEL[projected.fiscalPosition.pressure]}.`;

  return {
    query,
    title,
    baselineHeadroom: baseline.fiscalPosition.fiscalHeadroom,
    projectedHeadroom: projected.fiscalPosition.fiscalHeadroom,
    headroomDelta,
    baselinePressure: baseline.fiscalPosition.pressure,
    projectedPressure: projected.fiscalPosition.pressure,
    baselineSustainability: baseline.fiscalPosition.sustainability,
    projectedSustainability: projected.fiscalPosition.sustainability,
    baselineMaintenanceLoad: baseline.fiscalPosition.maintenanceLoad,
    projectedMaintenanceLoad: projected.fiscalPosition.maintenanceLoad,
    baselineMaintenanceBand: baseline.expenditureProfile.maintenanceBand,
    projectedMaintenanceBand: projected.expenditureProfile.maintenanceBand,
    baselineDebtService: baseline.debt.debtServiceLoad,
    projectedDebtService: projected.debt.debtServiceLoad,
    baselineReserveAdequacy: baseline.reserves.adequacy,
    projectedReserveAdequacy: projected.reserves.adequacy,
    newFundingConflicts,
    fiscalCliffDetected: projected.outlook.fiscalCliffDetected,
    fiscalCliffSummary: projected.outlook.fiscalCliffSummary,
    summary
  };
}

// ---- Part 103–108: GI2 Ask the Game Integration -----------------------------------------------------

export type PublicFinanceQuestionTopic =
  | 'overview'
  | 'why_strained'
  | 'top_commitments'
  | 'can_afford_megaproject'
  | 'why_maintenance_rising'
  | 'headroom'
  | 'temporary_vs_structural'
  | 'recovery_cost'
  | 'unfunded_priorities'
  | 'completion_transition'
  | 'should_delay_or_stage'
  | 'crisis_exposure'
  | 'revenue_drivers'
  | 'why_revenue_weakened'
  | 'debt_reliance'
  | 'regional_exposure'
  | 'private_capital_relief'
  | 'main_constraint'
  | 'expiring_commitments'
  | 'outlook'
  | 'cash_vs_fiscal_difference';

export interface PublicFinanceQuery {
  topic: PublicFinanceQuestionTopic;
  programId?: string;
  regionId?: string;
  rawQuestion: string;
}

export interface PublicFinanceQuestionAnswer {
  topic: PublicFinanceQuestionTopic;
  headline: string;
  answer: string;
  facts: string[];
  calculated: string[];
  inferences: string[];
  projections: string[];
  evidence: FiscalEvidence[];
  followUpSuggestions: string[];
}

export function detectPublicFinanceQuery(
  raw: string,
  gw?: { nsView?: NationalSystemsWorldView | null }
): PublicFinanceQuery | null {
  const q = String(raw || '').trim().toLowerCase();
  if (!q) return null;

  // Match program id if mentioned
  let programId: string | undefined;
  if (q.includes('rail')) programId = 'national_rail';
  else if (q.includes('supergrid') || q.includes('energy grid')) programId = 'energy_supergrid';
  else if (q.includes('water')) programId = 'water_security';
  else if (q.includes('ai compute') || q.includes('compute network') || q.includes('digital')) programId = 'ai_compute_network';
  else if (q.includes('critical minerals')) programId = 'critical_minerals_program';
  else if (q.includes('northern') || q.includes('corridor')) programId = 'northern_corridor';

  // 21. Difference between player cash and national fiscal capacity
  if (
    (q.includes('difference') && (q.includes('cash') || q.includes('money')) && (q.includes('fiscal') || q.includes('budget'))) ||
    q.includes('my cash and national fiscal')
  ) {
    return { topic: 'cash_vs_fiscal_difference', programId, rawQuestion: raw };
  }

  // 18. Main constraint on a program (capital, workforce, governance, or fiscal capacity)
  if (
    q.includes('main constraint') ||
    (q.includes('constraint') && (q.includes('fiscal') || q.includes('capital') || q.includes('workforce') || q.includes('governance')))
  ) {
    return { topic: 'main_constraint', programId: programId || 'national_rail', rawQuestion: raw };
  }

  // 10. What happens when [Program] finishes construction?
  if (
    (q.includes('what happens when') || q.includes('when') || q.includes('after')) &&
    (q.includes('finishes construction') || q.includes('completes construction') || (q.includes('finishes') && q.includes('rail')))
  ) {
    return { topic: 'completion_transition', programId: programId || 'national_rail', rawQuestion: raw };
  }

  // 7. Temporary vs structural pressure
  if (q.includes('temporary or structural') || (q.includes('temporary') && q.includes('structural'))) {
    return { topic: 'temporary_vs_structural', programId, rawQuestion: raw };
  }

  // 8. How much is QLD / crisis recovery costing?
  if (
    (q.includes('recovery') && (q.includes('cost') || q.includes('load') || q.includes('burden') || q.includes('how much'))) ||
    (q.includes('qld recovery') && q.includes('cost'))
  ) {
    return { topic: 'recovery_cost', programId, rawQuestion: raw };
  }

  // 5. Why is maintenance burden rising?
  if (q.includes('maintenance') && (q.includes('why') || q.includes('rising') || q.includes('burden') || q.includes('high'))) {
    return { topic: 'why_maintenance_rising', programId, rawQuestion: raw };
  }

  // 4. Can we afford another megaproject right now?
  if (
    (q.includes('can we afford') || q.includes('afford another')) &&
    (q.includes('megaproject') || q.includes('program') || q.includes('project'))
  ) {
    return { topic: 'can_afford_megaproject', programId, rawQuestion: raw };
  }

  // 9. Which national priorities lack funding headroom?
  if (
    (q.includes('priorit') && (q.includes('lack funding') || q.includes('unfunded') || q.includes('funding headroom') || q.includes('funding gap'))) ||
    q.includes('funding conflict')
  ) {
    return { topic: 'unfunded_priorities', programId, rawQuestion: raw };
  }

  // 11. Should we delay or stage the next major program?
  if ((q.includes('delay') || q.includes('stage') || q.includes('postpone')) && (q.includes('program') || q.includes('megaproject') || q.includes('should we'))) {
    return { topic: 'should_delay_or_stage', programId, rawQuestion: raw };
  }

  // 12. How exposed are we to another crisis? / emergency reserve
  if (
    (q.includes('exposed') && q.includes('crisis')) ||
    q.includes('emergency reserve') ||
    q.includes('fiscal reserve')
  ) {
    return { topic: 'crisis_exposure', programId, rawQuestion: raw };
  }

  // 14. Why did revenue capacity weaken?
  if (q.includes('revenue') && (q.includes('weaken') || q.includes('drop') || q.includes('fell') || q.includes('decline'))) {
    return { topic: 'why_revenue_weakened', programId, rawQuestion: raw };
  }

  // 13. What is driving revenue capacity?
  if (q.includes('revenue capacity') || (q.includes('driving') && q.includes('revenue'))) {
    return { topic: 'revenue_drivers', programId, rawQuestion: raw };
  }

  // 15. Are we relying too heavily on debt? / sovereign debt
  if (q.includes('sovereign debt') || (q.includes('relying') && q.includes('debt')) || q.includes('debt service')) {
    return { topic: 'debt_reliance', programId, rawQuestion: raw };
  }

  // 16. Which regions absorb the most public investment?
  if (q.includes('which regions') && (q.includes('public investment') || q.includes('absorb') || q.includes('fiscal'))) {
    return { topic: 'regional_exposure', programId, rawQuestion: raw };
  }

  // 17. Can private capital reduce public fiscal strain here?
  if (q.includes('private capital') && (q.includes('fiscal') || q.includes('public') || q.includes('strain'))) {
    return { topic: 'private_capital_relief', programId, rawQuestion: raw };
  }

  // 19. Which commitments will expire soon?
  if (q.includes('expire') || q.includes('expiring')) {
    return { topic: 'expiring_commitments', programId, rawQuestion: raw };
  }

  // 20. What is our 5-turn fiscal outlook? / fiscal cliff
  if (q.includes('fiscal outlook') || q.includes('5-turn fiscal') || q.includes('fiscal cliff')) {
    return { topic: 'outlook', programId, rawQuestion: raw };
  }

  // 6. How much fiscal headroom do we have?
  if (q.includes('fiscal headroom') || (q.includes('how much') && q.includes('headroom'))) {
    return { topic: 'headroom', programId, rawQuestion: raw };
  }

  // 3. Which commitments are creating the most budget pressure?
  if (
    (q.includes('which commitments') || q.includes('what commitments') || q.includes('major commitments')) &&
    (q.includes('pressure') || q.includes('budget') || q.includes('fiscal') || q.includes('cost'))
  ) {
    return { topic: 'top_commitments', programId, rawQuestion: raw };
  }

  // 2. Why is fiscal capacity strained?
  if (
    (q.includes('why') && (q.includes('fiscal') || q.includes('budget')) && (q.includes('strained') || q.includes('tight') || q.includes('critical') || q.includes('pressure'))) ||
    q.includes('why is fiscal capacity strained')
  ) {
    return { topic: 'why_strained', programId, rawQuestion: raw };
  }

  // 1. General fiscal position / national budget overview
  if (
    q.includes('fiscal position') ||
    q.includes('fiscal capacity') ||
    q.includes('public finance') ||
    q.includes('national budget')
  ) {
    return { topic: 'overview', programId, rawQuestion: raw };
  }

  return null;
}

export function answerPublicFinanceQuestion(
  state: NationalPublicFinanceState,
  query: PublicFinanceQuery
): PublicFinanceQuestionAnswer {
  const fp = state.fiscalPosition;
  const sortedComms = [...state.commitments].sort((a, b) => b.fiscalLoad - a.fiscalLoad);
  const topComms = sortedComms.slice(0, 3);
  const topCommSummary = topComms.map(c => `${c.title} (${c.loadBand}, ${c.fiscalLoad} pts)`).join(', ');
  const pid = query.programId || 'national_rail';
  const syn = state.programSyntheses[pid] || Object.values(state.programSyntheses)[0];

  const baseFacts = [
    `Current Revenue Capacity: ${fp.revenueCapacity} pts (Structural: ${state.revenue.structuralCapacity} pts, Trend: ${state.revenue.trend.toUpperCase()}).`,
    `Active Public Commitments: ${state.commitments.length} commitment(s) totaling ${Math.round((fp.baselineCommitments + fp.maintenanceLoad + fp.temporaryLoad + fp.debtServiceLoad) * 10) / 10} pts.`,
    `Emergency Reserve: ${state.reserves.adequacy.toUpperCase()} (${state.reserves.available}/${state.reserves.target} pts).`
  ];
  const baseCalculated = [
    `Fiscal Position Band: ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} (Headroom: ${fp.headroomBand.toUpperCase()}, ${fp.fiscalHeadroom} pts).`,
    `Structural Sustainability: ${FISCAL_SUSTAINABILITY_PLAY_LABEL[fp.sustainability]}.`,
    `Infrastructure Maintenance Burden: ${MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand]} (${fp.maintenanceLoad} pts, ${state.expenditureProfile.maintenanceShare}% of commitments).`
  ];

  switch (query.topic) {
    case 'why_strained': {
      const headline = `Fiscal Capacity is ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} (${fp.headroomBand.toUpperCase()} Headroom)`;
      const answer = `Fiscal capacity is ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} because active public commitments (${topCommSummary || 'baseline programs'}) plus the ${fp.reserveRequirement}-pt emergency reserve target leave ${Math.round(fp.fiscalHeadroom)} pts of fiscal headroom against ${fp.revenueCapacity} pts of current revenue capacity.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: baseFacts,
        calculated: baseCalculated,
        inferences: [
          fp.temporaryLoad > fp.maintenanceLoad
            ? `Current strain is primarily driven by temporary capital construction and recovery loads (${fp.temporaryLoad} pts).`
            : `Current strain is anchored by permanent maintenance (${fp.maintenanceLoad} pts) and baseline operating obligations (${fp.baselineCommitments} pts).`
        ],
        projections: [
          state.outlook.expiringTemporaryLoads[0] || `5-turn fiscal outlook is ${state.outlook.expectedPressure.toUpperCase()}.`
        ],
        evidence: topComms.flatMap(c => c.evidence).slice(0, 4),
        followUpSuggestions: [
          'Is current fiscal pressure temporary or structural?',
          'Which commitments will expire soon?',
          'Can we afford another megaproject right now?'
        ]
      };
    }

    case 'top_commitments': {
      const headline = `Top Public Commitments Driving Budget Load`;
      const answer = topComms.length
        ? `The largest public commitments are ${topCommSummary}. Capital construction accounts for ${state.expenditureProfile.capitalShare}%, maintenance ${state.expenditureProfile.maintenanceShare}%, and temporary/recovery loads ${state.expenditureProfile.temporaryShare}% of total commitment load.`
        : `Core public administration is currently the only active commitment.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: topComms.map(c => `${c.title}: ${c.fiscalLoad} pts (${c.commitmentType}, ${c.temporary ? 'temporary' : 'permanent'}).`),
        calculated: baseCalculated,
        inferences: [
          `Mandatory commitments represent ${state.commitments.filter(c => c.mandatory).length} of ${state.commitments.length} active commitments.`
        ],
        projections: [
          state.outlook.upcomingCommitments[0] || 'No major new commitment step-ups scheduled in the next 5 turns.'
        ],
        evidence: topComms.flatMap(c => c.evidence).slice(0, 4),
        followUpSuggestions: [
          'Why is maintenance burden rising?',
          'Which commitments will expire soon?'
        ]
      };
    }

    case 'can_afford_megaproject': {
      const canAffordComfortably = fp.fiscalHeadroom >= 14 && fp.pressure !== 'critical' && fp.pressure !== 'strained';
      const headline = canAffordComfortably
        ? `Yes — Fiscal Headroom (${fp.headroomBand.toUpperCase()}) Can Support Another Major Program`
        : `Caution — Starting Another Megaproject Now Would Strain Fiscal Headroom`;
      const answer = canAffordComfortably
        ? `Australia currently has ${fp.headroomBand.toUpperCase()} fiscal headroom (${Math.round(fp.fiscalHeadroom)} pts) and ${FISCAL_SUSTAINABILITY_PLAY_LABEL[fp.sustainability]} structural sustainability, allowing a new major program without depleting emergency reserves.`
        : `With fiscal capacity ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} (headroom ${Math.round(fp.fiscalHeadroom)} pts), launching another megaproject immediately would create funding conflicts or compress emergency reserves. Staging, private co-investment, or waiting for current construction/recovery to finish is safer.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: baseFacts,
        calculated: baseCalculated,
        inferences: [
          syn ? syn.summary : `Adding a 14-pt capital commitment would move headroom to ${Math.round(fp.fiscalHeadroom - 14)} pts.`
        ],
        projections: [
          state.outlook.expiringTemporaryLoads[0] || `Projected 5-turn pressure: ${FISCAL_PRESSURE_PLAY_LABEL[state.outlook.projectedPressureBand]}.`
        ],
        evidence: state.revenue.sources.slice(0, 3),
        followUpSuggestions: [
          'Should we delay or stage the next major program?',
          'What is the main constraint on National Rail right now: capital, workforce, governance, or fiscal capacity?'
        ]
      };
    }

    case 'why_maintenance_rising': {
      const net = state.expenditureProfile.maintenanceByNetwork;
      const headline = `Infrastructure Maintenance Burden: ${MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand]} (${fp.maintenanceLoad} pts)`;
      const answer = `Maintenance burden is ${MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand]} because every completed infrastructure asset and megaproject transitions from temporary construction capital into permanent physical upkeep (Freight: ${net.freight} pts, Energy: ${net.energy} pts, Water: ${net.water} pts, Digital: ${net.digital} pts, Megaprojects: ${net.megaprojects} pts).`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: [
          `Total Maintenance Load: ${fp.maintenanceLoad} pts (${state.expenditureProfile.maintenanceShare}% of public commitments).`,
          `Network Upkeep Breakdown — Freight: ${net.freight}, Energy: ${net.energy}, Water: ${net.water}, Digital: ${net.digital}, Megaprojects: ${net.megaprojects}.`
        ],
        calculated: baseCalculated,
        inferences: [
          `Unlike construction capital, maintenance commitments do not expire and permanently occupy structural revenue capacity.`
        ],
        projections: [
          state.outlook.cliffEvents.find(e => e.category === 'maintenance_activation')?.label ||
            'Completed programs will continue requiring recurring upkeep each turn.'
        ],
        evidence: state.commitments.filter(c => c.commitmentType === 'maintenance').flatMap(c => c.evidence).slice(0, 4),
        followUpSuggestions: [
          'What happens when National Rail finishes construction?',
          'What is driving revenue capacity?'
        ]
      };
    }

    case 'headroom': {
      const headline = `Fiscal Headroom: ${fp.headroomBand.toUpperCase()} (${Math.round(fp.fiscalHeadroom)} pts)`;
      const answer = `National fiscal headroom is ${fp.headroomBand.toUpperCase()} (${fp.fiscalHeadroom} pts), calculated as Current Revenue Capacity (${fp.revenueCapacity} pts) minus active commitments (${Math.round((fp.baselineCommitments + fp.maintenanceLoad + fp.temporaryLoad + fp.debtServiceLoad) * 10) / 10} pts) and the emergency reserve requirement (${fp.reserveRequirement} pts).`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: baseFacts,
        calculated: baseCalculated,
        inferences: [
          fp.fiscalHeadroom >= 10
            ? 'Australia retains meaningful buffer for new strategic commitments.'
            : 'New major commitments will require sequencing, co-funding, or waiting for temporary loads to expire.'
        ],
        projections: [
          `5-turn outlook projects ${state.outlook.expectedPressure.toUpperCase()} pressure (${FISCAL_PRESSURE_PLAY_LABEL[state.outlook.projectedPressureBand]}).`
        ],
        evidence: state.revenue.sources.slice(0, 3),
        followUpSuggestions: [
          'Can we afford another megaproject right now?',
          'Which commitments will expire soon?'
        ]
      };
    }

    case 'temporary_vs_structural': {
      const isMostlyTemp = fp.temporaryLoad > fp.maintenanceLoad + fp.debtServiceLoad;
      const headline = `Current Pressure is ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} | Structural Sustainability is ${FISCAL_SUSTAINABILITY_PLAY_LABEL[fp.sustainability]}`;
      const answer = isMostlyTemp
        ? `Current fiscal pressure (${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]}) is primarily TEMPORARY: ${fp.temporaryLoad} pts come from active construction and crisis recovery that will expire, while underlying structural sustainability remains ${FISCAL_SUSTAINABILITY_PLAY_LABEL[fp.sustainability]}.`
        : `Fiscal commitments are primarily STRUCTURAL: permanent maintenance (${fp.maintenanceLoad} pts), recurring operations (${fp.baselineCommitments} pts), and debt service (${fp.debtServiceLoad} pts) persist every turn, making structural sustainability ${FISCAL_SUSTAINABILITY_PLAY_LABEL[fp.sustainability]}.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: [
          `Temporary Load (Capital + Recovery + Emergency): ${fp.temporaryLoad} pts (${state.expenditureProfile.temporaryShare}%).`,
          `Permanent Structural Load (Recurring + Maintenance + Debt Service): ${Math.round((fp.baselineCommitments + fp.maintenanceLoad + fp.debtServiceLoad) * 10) / 10} pts.`
        ],
        calculated: baseCalculated,
        inferences: [
          isMostlyTemp
            ? 'Fiscal headroom will naturally improve as active construction and recovery commitments complete.'
            : 'Expanding structural revenue capacity is required to improve long-term fiscal flexibility.'
        ],
        projections: state.outlook.expiringTemporaryLoads.length
          ? state.outlook.expiringTemporaryLoads
          : ['No large temporary loads scheduled to expire immediately.'],
        evidence: state.commitments.flatMap(c => c.evidence).slice(0, 4),
        followUpSuggestions: [
          'Which commitments will expire soon?',
          'Why is maintenance burden rising?'
        ]
      };
    }

    case 'recovery_cost': {
      const recComms = state.commitments.filter(c => c.commitmentType === 'recovery' || c.commitmentType === 'emergency');
      const totalRec = Math.round((fp.recoveryLoad + fp.emergencyLoad) * 10) / 10;
      const headline = totalRec > 0
        ? `Emergency & Recovery Commitments: ${totalRec} Capacity Pts`
        : `No Active Crisis or Regional Recovery Commitments`;
      const answer = totalRec > 0
        ? `Active recovery and emergency stabilization programs (${recComms.map(c => `${c.title}: ${c.fiscalLoad} pts`).join(', ')}) currently absorb ${totalRec} pts of fiscal capacity and draw ${state.reserves.emergencyDraw} pts from the emergency reserve buffer.`
        : `There are currently no active regional recovery or emergency stabilization commitments drawing on public fiscal capacity.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: recComms.length
          ? recComms.map(c => `${c.title} (${c.regionIds.join(', ')}): ${c.fiscalLoad} pts, expires Turn ${c.expiryTurn ?? 'N/A'}.`)
          : ['Emergency & Recovery Load: 0 pts.'],
        calculated: baseCalculated,
        inferences: [
          totalRec > 0
            ? 'Recovery commitments are mandatory and temporary; once regional stabilization completes, this fiscal load releases back into national headroom.'
            : 'Full emergency reserve capacity remains available for future shocks.'
        ],
        projections: state.outlook.expiringTemporaryLoads.filter(x => x.toLowerCase().includes('recovery') || x.toLowerCase().includes('crisis')).concat(['5-turn reserve outlook: ' + state.reserves.adequacy.toUpperCase()]),
        evidence: recComms.flatMap(c => c.evidence),
        followUpSuggestions: [
          'How exposed are we to another crisis?',
          'Which commitments will expire soon?'
        ]
      };
    }

    case 'unfunded_priorities': {
      const gaps = state.priorityFundingGaps;
      const conflicts = state.fundingConflicts;
      const headline =
        gaps.length > 0 || conflicts.length > 0
          ? `${gaps.length} Priority Funding Gap(s) & ${conflicts.length} Funding Conflict(s)`
          : `All Active National Priorities Have Sufficient Fiscal Headroom`;
      const answer =
        gaps.length > 0
          ? `${gaps.map(g => g.explanation).join(' ')}`
          : conflicts.length > 0
          ? `${conflicts.map(c => c.explanation).join(' ')}`
          : `Current fiscal headroom (${Math.round(fp.fiscalHeadroom)} pts) is sufficient to support active national priorities without acute funding conflicts.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: [
          ...gaps.map(g => `${g.title} (${g.urgency}): needs ~${g.estimatedFiscalNeed} pts, available safe headroom ${g.availableSafeHeadroom} pts (gap ${g.gapSize} pts).`),
          ...conflicts.map(c => `Conflict: ${c.commitmentATitle} vs ${c.commitmentBTitle} (${c.reason}).`)
        ],
        calculated: baseCalculated,
        inferences: [
          gaps.length > 0 || conflicts.length > 0
            ? 'Every dollar/capacity point cannot be spent twice: competing ambitions must be sequenced or co-funded.'
            : 'National priorities and fiscal capacity are currently aligned.'
        ],
        projections: [
          state.outlook.expiringTemporaryLoads[0] || 'Sequencing major programs across turns avoids simultaneous capital peaks.'
        ],
        evidence: state.commitments.flatMap(c => c.evidence).slice(0, 3),
        followUpSuggestions: [
          'Should we delay or stage the next major program?',
          'Can private capital reduce public fiscal strain here?'
        ]
      };
    }

    case 'completion_transition': {
      const mpProf = MEGAPROJECT_FISCAL_PROFILES[pid] || MEGAPROJECT_FISCAL_PROFILES.national_rail;
      const mpTitle = MEGAPROJECT_DEF_BY_KIND[pid as MegaprojectKind]?.title || 'National Rail';
      const headline = `When ${mpTitle} Completes: Capital Load Falls, Permanent Maintenance Rises`;
      const answer = `When ${mpTitle} finishes construction, its ${mpProf.constructionLoad}-pt temporary capital construction commitment ends, and it transitions into a permanent ${mpProf.maintenanceLoad}-pt physical maintenance load plus ${mpProf.recurringLoad}-pt recurring operating commitment (net relief of ${mpProf.constructionLoad - (mpProf.maintenanceLoad + mpProf.recurringLoad)} pts vs peak construction, but +${mpProf.maintenanceLoad + mpProf.recurringLoad} pts permanent structural upkeep).`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: [
          `${mpTitle} Peak Construction Capital Load: ${mpProf.constructionLoad} pts (temporary).`,
          `${mpTitle} Post-Completion Maintenance Load: ${mpProf.maintenanceLoad} pts (permanent).`,
          `${mpTitle} Post-Completion Operating Load: ${mpProf.recurringLoad} pts (permanent).`
        ],
        calculated: baseCalculated,
        inferences: [
          'Completion relieves near-term construction strain while permanently raising the baseline maintenance floor.'
        ],
        projections: [
          `Post-completion net fiscal headroom change vs construction peak: +${mpProf.constructionLoad - (mpProf.maintenanceLoad + mpProf.recurringLoad)} pts.`
        ],
        evidence: state.commitments.filter(c => c.sourceId === pid).flatMap(c => c.evidence),
        followUpSuggestions: [
          'Why is maintenance burden rising?',
          'What is our 5-turn fiscal outlook?'
        ]
      };
    }

    case 'should_delay_or_stage': {
      const shouldStage = fp.pressure === 'strained' || fp.pressure === 'critical' || fp.pressure === 'tight' || state.fundingConflicts.length > 0;
      const headline = shouldStage
        ? `Recommendation: Stage or Sequence Next Major Program`
        : `Recommendation: Fiscal Capacity Allows Normal Delivery`;
      const answer = shouldStage
        ? `Yes — because fiscal capacity is ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} (headroom ${Math.round(fp.fiscalHeadroom)} pts) with ${state.fundingConflicts.length} active funding conflict(s), staging the next major program or waiting for current construction/recovery to finish avoids pushing emergency reserves into critical territory.`
        : `Staging is not required right now: fiscal capacity is ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} with ${Math.round(fp.fiscalHeadroom)} pts of headroom.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: baseFacts,
        calculated: baseCalculated,
        inferences: [
          shouldStage
            ? 'Staged pay-as-you-go delivery reduces peak per-turn capital load by ~15%, preserving reserve adequacy.'
            : 'Normal funding can proceed without crowding out existing priorities.'
        ],
        projections: state.outlook.expiringTemporaryLoads.length
          ? state.outlook.expiringTemporaryLoads
          : [`5-turn fiscal outlook: ${state.outlook.expectedPressure.toUpperCase()}.`],
        evidence: state.commitments.flatMap(c => c.evidence).slice(0, 3),
        followUpSuggestions: [
          'Can private capital reduce public fiscal strain here?',
          'Which commitments will expire soon?'
        ]
      };
    }

    case 'crisis_exposure': {
      const headline = `Crisis Fiscal Exposure: Reserve is ${state.reserves.adequacy.toUpperCase()} (${state.reserves.available}/${state.reserves.target} pts)`;
      const answer = `Australia's emergency fiscal reserve is ${state.reserves.adequacy.toUpperCase()} (${state.reserves.available} pts available against a ${state.reserves.target}-pt target), and revenue resilience is ${state.revenue.resilience}/100. ${
        state.reserves.adequacy === 'weak' || state.reserves.adequacy === 'none'
          ? 'Another major regional shock now would force painful trade-offs against active capital programs.'
          : 'Current reserve buffers provide meaningful protection against a moderate regional shock.'
      }`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: [
          `Emergency Reserve Adequacy: ${state.reserves.adequacy.toUpperCase()} (${state.reserves.available}/${state.reserves.target} pts).`,
          `Active Emergency Draw: ${state.reserves.emergencyDraw} pts; Active Recovery Need: ${state.reserves.recoveryNeed} pts.`,
          `Revenue Volatility: ${state.revenue.volatility}/100; Revenue Resilience: ${state.revenue.resilience}/100.`
        ],
        calculated: baseCalculated,
        inferences: [
          state.reserves.adequacy === 'weak' || state.reserves.adequacy === 'none'
            ? 'High commitment load has compressed the fiscal buffer available for unexpected disasters.'
            : 'Prudent reserve headroom cushions national programs against sudden shocks.'
        ],
        projections: [
          `If a major 11-pt regional crisis struck next turn, fiscal headroom would shift to ${Math.round(fp.fiscalHeadroom - 11)} pts.`
        ],
        evidence: state.reserves.evidence,
        followUpSuggestions: [
          'How much is QLD recovery costing?',
          'Why is fiscal capacity strained?'
        ]
      };
    }

    case 'revenue_drivers':
    case 'why_revenue_weakened': {
      const posDrivers = state.revenue.sources.filter(s => s.contribution > 0);
      const negDrivers = state.revenue.sources.filter(s => s.contribution < 0);
      const headline = `National Revenue Capacity: ${state.revenue.currentCapacity} pts (Structural: ${state.revenue.structuralCapacity} pts, ${state.revenue.trend.toUpperCase()})`;
      const answer =
        query.topic === 'why_revenue_weakened' && negDrivers.length > 0
          ? `Revenue capacity weakened from ${state.revenue.structuralCapacity} structural pts to ${state.revenue.currentCapacity} current pts due to ${negDrivers.map(d => `${d.factor} (${d.contribution} pts)`).join(', ')}.`
          : `National revenue capacity (${state.revenue.currentCapacity} pts) is supported by ${posDrivers.map(d => `${d.factor} (+${d.contribution} pts)`).join(', ')}${negDrivers.length ? `, offset by ${negDrivers.map(d => `${d.factor} (${d.contribution} pts)`).join(', ')}` : ''}.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: state.revenue.sources.map(s => `${s.factor}: ${s.contribution >= 0 ? '+' : ''}${s.contribution} pts (${s.sourceSystem}).`),
        calculated: [
          `Structural Revenue Capacity: ${state.revenue.structuralCapacity} pts.`,
          `Current Revenue Capacity: ${state.revenue.currentCapacity} pts.`,
          `Volatility: ${state.revenue.volatility}/100 | Resilience: ${state.revenue.resilience}/100.`
        ],
        inferences: [
          'Revenue capacity reflects macro industry breadth, regional economic output, trade connectivity, and systemic resilience — never direct taxation of player cash.'
        ],
        projections: [
          `Revenue trend is currently ${state.revenue.trend.toUpperCase()}.`
        ],
        evidence: state.revenue.sources,
        followUpSuggestions: [
          'What is the difference between my cash and national fiscal capacity?',
          'How much fiscal headroom do we have?'
        ]
      };
    }

    case 'debt_reliance': {
      const headline = `Sovereign Fiscal Debt: ${state.debt.pressure.toUpperCase()} (Level ${state.debt.level}/100, Service ${state.debt.debtServiceLoad} pts)`;
      const answer = !state.debt.enabled
        ? `Sovereign debt financing is not currently active.`
        : `Sovereign fiscal debt is at level ${state.debt.level}/100 (${state.debt.pressure.toUpperCase()} pressure), generating ${state.debt.debtServiceLoad} pts of recurring debt-service load per turn with ${state.debt.borrowingCapacity}/100 remaining borrowing capacity. Sovereign debt is strictly separate from personal actor loans.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: [
          `Sovereign Debt Level: ${state.debt.level}/100.`,
          `Recurring Debt Service Load: ${state.debt.debtServiceLoad} pts/turn.`,
          `Remaining Borrowing Capacity: ${state.debt.borrowingCapacity}/100.`
        ],
        calculated: baseCalculated,
        inferences: [
          state.debt.pressure === 'high' || state.debt.pressure === 'critical'
            ? 'Elevated debt service is crowding out recurring fiscal headroom for new commitments.'
            : 'Sovereign debt burden is currently manageable relative to structural revenue capacity.'
        ],
        projections: [
          state.debt.level >= 15
            ? `Scheduled debt-service rollover adds ~${Math.round(state.debt.level * 0.08 * 10) / 10} pts in 2 turns.`
            : 'No debt-service step-up warnings in the 5-turn window.'
        ],
        evidence: state.debt.evidence,
        followUpSuggestions: [
          'What is our 5-turn fiscal outlook?',
          'What is the difference between my cash and national fiscal capacity?'
        ]
      };
    }

    case 'regional_exposure': {
      const regs = Object.values(state.regionalExposure).sort((a, b) => b.totalFiscalLoad - a.totalFiscalLoad);
      const topRegs = regs.slice(0, 4);
      const headline = `Regional Public Investment Exposure (Descriptive Distribution)`;
      const answer = `Public fiscal commitments are currently concentrated in ${topRegs.map(r => `${r.regionId} (${r.band.toUpperCase()}, ${r.totalFiscalLoad} pts: capital ${r.capitalLoad}, maintenance ${r.maintenanceLoad}, recovery ${r.recoveryLoad})`).join('; ')}.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: topRegs.map(r => `${r.regionId}: Total ${r.totalFiscalLoad} pts (${r.activeCommitmentTitles.join(', ') || 'Baseline'}).`),
        calculated: baseCalculated,
        inferences: [
          'Regional public investment exposure is descriptive: corridors, megaprojects, and regional disaster recovery naturally concentrate public commitments in specific states.'
        ],
        projections: [
          'As regional construction and recovery complete, regional capital/recovery loads shift toward long-term network maintenance.'
        ],
        evidence: state.commitments.flatMap(c => c.evidence).slice(0, 4),
        followUpSuggestions: [
          'Which commitments are creating the most budget pressure?',
          'How much is QLD recovery costing?'
        ]
      };
    }

    case 'private_capital_relief': {
      const headline = `Private Co-Investment vs Public Fiscal Capacity`;
      const answer = `Private/player capital (V10.9) and national public fiscal capacity (V10.12) are distinct systems. While player cash cannot be deposited into the federal budget, choosing private co-investment on eligible infrastructure/innovation programs reduces public capital construction load by ~18%, easing near-term public fiscal strain while still leaving long-term public network maintenance and governance responsibilities.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: [
          `Public Fiscal Headroom: ${fp.fiscalHeadroom} pts (${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]}).`,
          `Co-Funded Public Capital Load Reduction: ~18% on eligible construction commitments.`
        ],
        calculated: baseCalculated,
        inferences: [
          'Private co-investment helps bridge tight public construction windows, but completed national corridors still require ongoing public maintenance and institutional oversight.'
        ],
        projections: [
          `Pairing private co-funding with staged delivery can save 2–4 pts of peak public construction load on a major program.`
        ],
        evidence: state.revenue.sources.slice(0, 2),
        followUpSuggestions: [
          'What is the difference between my cash and national fiscal capacity?',
          'What is the main constraint on National Rail right now: capital, workforce, governance, or fiscal capacity?'
        ]
      };
    }

    case 'main_constraint': {
      const targetSyn = syn || state.programSyntheses.national_rail;
      const headline = `${targetSyn.title} Binding Constraint: ${targetSyn.bindingConstraint.replace('_', ' ').toUpperCase()}`;
      const answer = `${targetSyn.summary} Breakdown — Personal Capital (V10.9): ${targetSyn.capitalReadiness.toUpperCase()}, Public Fiscal Capacity (V10.12): ${targetSyn.fiscalReadiness.toUpperCase()}, Workforce (V10.10): ${targetSyn.workforceReadiness.toUpperCase()}, Infrastructure (V10.2): ${targetSyn.infrastructureReadiness.toUpperCase()}, State Capacity (V10.11): ${targetSyn.stateCapacityReadiness.toUpperCase()}, Stakeholders: ${targetSyn.stakeholderReadiness.toUpperCase()}.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: [
          `Capital Readiness (V10.9): ${targetSyn.capitalReadiness.toUpperCase()}.`,
          `Public Fiscal Readiness (V10.12): ${targetSyn.fiscalReadiness.toUpperCase()} (Headroom after launch: ${targetSyn.fiscalHeadroomAfter} pts).`,
          `Workforce Readiness (V10.10): ${targetSyn.workforceReadiness.toUpperCase()}.`,
          `State Capacity Readiness (V10.11): ${targetSyn.stateCapacityReadiness.toUpperCase()}.`
        ],
        calculated: [
          `Primary Binding Constraint: ${targetSyn.bindingConstraint.toUpperCase()}.`,
          `Overall Program Readiness: ${targetSyn.overallReadiness.toUpperCase()}.`
        ],
        inferences: [
          targetSyn.bindingConstraint === 'fiscal'
            ? 'Even when personal capital, workforce, and institutions are ready, national fiscal headroom is too tight to absorb another full public capital commitment without strain.'
            : `Addressing ${targetSyn.bindingConstraint.replace('_', ' ')} is the highest-leverage step to unlock ${targetSyn.title}.`
        ],
        projections: [
          `Upon completion, ${targetSyn.title} adds +${targetSyn.maintenanceImpact} pts of permanent network maintenance.`
        ],
        evidence: state.commitments.flatMap(c => c.evidence).slice(0, 3),
        followUpSuggestions: [
          'What happens when National Rail finishes construction?',
          'Should we delay or stage the next major program?'
        ]
      };
    }

    case 'expiring_commitments': {
      const tempComms = state.commitments.filter(c => c.temporary);
      const headline = `${tempComms.length} Temporary Commitment(s) Scheduled to Expire`;
      const answer = tempComms.length
        ? `Temporary public commitments scheduled to expire or transition: ${tempComms.map(c => `${c.title} (${c.fiscalLoad} pts, Turn ${c.expiryTurn ?? 'soon'})`).join('; ')}.`
        : `There are currently no temporary construction or crisis recovery commitments scheduled to expire.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: tempComms.map(c => `${c.title}: ${c.fiscalLoad} pts (${c.commitmentType}), expires Turn ${c.expiryTurn ?? 'N/A'}.`),
        calculated: baseCalculated,
        inferences: [
          'Recovery and emergency commitments release 100% of their load on expiry, whereas completed construction commitments shift into smaller permanent maintenance loads.'
        ],
        projections: state.outlook.expiringTemporaryLoads.length
          ? state.outlook.expiringTemporaryLoads
          : ['No expiring temporary loads in the 5-turn horizon.'],
        evidence: tempComms.flatMap(c => c.evidence),
        followUpSuggestions: [
          'What is our 5-turn fiscal outlook?',
          'Is current fiscal pressure temporary or structural?'
        ]
      };
    }

    case 'outlook': {
      const out = state.outlook;
      const headline = `5-Turn Fiscal Outlook: ${out.expectedPressure.toUpperCase()} (${out.fiscalCliffDetected ? 'Fiscal Cliff Warning' : 'No Cliff Detected'})`;
      const answer = `${
        out.fiscalCliffDetected && out.fiscalCliffSummary
          ? `${out.fiscalCliffSummary} `
          : `Over the next ${out.horizonTurns} turns, national fiscal pressure is expected to be ${out.expectedPressure.toUpperCase()} (projected band: ${FISCAL_PRESSURE_PLAY_LABEL[out.projectedPressureBand]}). `
      }Upcoming commitments: ${out.upcomingCommitments.join('; ') || 'none'}. Expiring temporary loads: ${out.expiringTemporaryLoads.join('; ') || 'none'}.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: [
          `Horizon: ${out.horizonTurns} turns | Confidence: ${out.confidence.toUpperCase()}.`,
          `Fiscal Cliff Detected: ${out.fiscalCliffDetected ? 'YES' : 'NO'}.`
        ],
        calculated: [
          `Current Pressure: ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} -> Projected Pressure: ${FISCAL_PRESSURE_PLAY_LABEL[out.projectedPressureBand]}.`,
          `Projected Sustainability: ${FISCAL_SUSTAINABILITY_PLAY_LABEL[out.projectedSustainabilityBand]}.`
        ],
        inferences: out.majorRisks.length ? out.majorRisks : ['No acute fiscal cliff risks identified in the 5-turn window.'],
        projections: [
          ...out.upcomingCommitments,
          ...out.expiringTemporaryLoads
        ],
        evidence: state.commitments.flatMap(c => c.evidence).slice(0, 3),
        followUpSuggestions: [
          'Which commitments will expire soon?',
          'Should we delay or stage the next major program?'
        ]
      };
    }

    case 'cash_vs_fiscal_difference': {
      const headline = `Boundary Principle: Personal/Team Cash ≠ National Fiscal Capacity`;
      const answer = `Your Actor Money ($), Actor Loans, Team Treasury, and Auto Mode tax/subsidy modifiers belong to your personal/team operating economy. National Fiscal Capacity (V10.12) models Australia's macro public budget capacity (0–100 strategic capacity points) — how much simultaneous national infrastructure, maintenance, innovation, and crisis recovery the country can sustainably fund. Earning personal cash from selling resources does not automatically refill federal fiscal headroom, and sovereign fiscal debt is completely separate from personal bank loans.`;
      return {
        topic: query.topic,
        headline,
        answer,
        facts: [
          `National Fiscal Mode: Normalized Fiscal Capacity (${fp.revenueCapacity} revenue capacity pts).`,
          `Actor Money / Team Treasury / Actor Loans: Strictly isolated from National Public Finance.`
        ],
        calculated: baseCalculated,
        inferences: [
          'You can be personally cash-rich while the nation is fiscally strained by simultaneous megaprojects and disaster recovery — or personally cash-tight while national fiscal capacity is strong.'
        ],
        projections: [
          'Expanding macro regional development, industry breadth, and trade corridors strengthens national revenue capacity over time.'
        ],
        evidence: state.revenue.sources.slice(0, 2),
        followUpSuggestions: [
          'What is the main constraint on National Rail right now: capital, workforce, governance, or fiscal capacity?',
          'What is driving revenue capacity?'
        ]
      };
    }

    case 'overview':
    default: {
      const headline = `National Fiscal Position: ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} | Sustainability: ${FISCAL_SUSTAINABILITY_PLAY_LABEL[fp.sustainability]}`;
      const answer = `Australia's fiscal capacity is ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} with ${fp.headroomBand.toUpperCase()} new spending flexibility (${Math.round(fp.fiscalHeadroom)} pts headroom). Current revenue capacity is ${fp.revenueCapacity} pts (${state.revenue.trend}), supporting ${fp.baselineCommitments} pts of recurring commitments, ${fp.maintenanceLoad} pts of network maintenance (${MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand]}), ${fp.temporaryLoad} pts of temporary capital/recovery load, and a ${state.reserves.adequacy.toUpperCase()} emergency reserve (${state.reserves.available}/${state.reserves.target} pts).`;
      return {
        topic: 'overview',
        headline,
        answer,
        facts: baseFacts,
        calculated: baseCalculated,
        inferences: [
          state.fundingConflicts.length > 0
            ? `Active funding conflict: ${state.fundingConflicts[0].commitmentATitle} vs ${state.fundingConflicts[0].commitmentBTitle}.`
            : 'No acute funding conflicts between active commitments.'
        ],
        projections: [
          `5-turn outlook: ${state.outlook.expectedPressure.toUpperCase()} (${FISCAL_PRESSURE_PLAY_LABEL[state.outlook.projectedPressureBand]}).`
        ],
        evidence: state.revenue.sources.slice(0, 4),
        followUpSuggestions: [
          'Why is fiscal capacity strained?',
          'Which commitments are creating the most budget pressure?',
          'What is our 5-turn fiscal outlook?'
        ]
      };
    }
  }
}

export function composePublicFinanceGIAnswer(
  query: PublicFinanceQuery,
  gw: GIWorld
): GIComposePart & { shape: GIAnswerShape } {
  const pfView = ((gw as any)?.national?.publicFinance || (gw as any)?.nsView?.publicFinance) as PublicFinanceWorldView | undefined;
  const pf = pfView?.state;
  if (!pf) {
    return {
      title: 'Public Finance & Fiscal Capacity is not active in this match.',
      shape: 'explanation',
      sections: [],
      buttons: []
    };
  }
  const ans = answerPublicFinanceQuestion(pf, query);
  return {
    title: ans.headline,
    shape: 'explanation',
    sections: [
      {
        id: 'pf12_fact',
        heading: 'Fact & Calculated Fiscal Load',
        claims: [
          claim(ans.answer, 'fact', 'confirmed', ['v1012.public_finance']),
          ...ans.facts.slice(0, 3).map(f => claim(f, 'fact', 'confirmed', ['v1012.public_finance'])),
          ...ans.calculated.slice(0, 3).map(c => claim(c, 'fact', 'high', ['v1012.public_finance']))
        ]
      },
      {
        id: 'pf12_infer',
        heading: 'Strategic Inference & 5-Turn Outlook',
        claims: [
          ...ans.inferences.slice(0, 2).map(i => claim(i, 'inference', 'moderate', ['v1012.public_finance'])),
          ...ans.projections.slice(0, 2).map(p => claim(p, 'projection', 'moderate', ['v1012.public_finance']))
        ]
      }
    ],
    buttons: ans.followUpSuggestions.slice(0, 3).map((q, idx) => ({
      id: `pf12_ask_${idx}`,
      label: q,
      kind: 'ask' as const,
      query: q
    }))
  };
}

// ---- Part 109–113, 123–125: Guided Learning, Game Feel & Post-Match Debrief -------------------------

export interface PublicFinanceGuidedConcept {
  id: string;
  title: string;
  coreQuestion: string;
  explanation: string;
  activeExample: string;
}

export function buildPublicFinanceGuidedLearning(
  state: NationalPublicFinanceState
): PublicFinanceGuidedConcept[] {
  const fp = state.fiscalPosition;
  return [
    {
      id: 'gl_revenue_vs_cash',
      title: '1. National Fiscal Capacity ≠ Personal Cash',
      coreQuestion: 'Why doesn’t my personal cash refill the national budget?',
      explanation:
        'Actor Money ($), Actor Loans, and Team Treasury belong to your personal/team operating economy. National Revenue Capacity (0–100 pts) measures how much sustained public infrastructure, maintenance, and recovery the national macro-economy can support.',
      activeExample: `Current National Revenue Capacity is ${fp.revenueCapacity} pts (${state.revenue.trend}), independent of personal cash balances.`
    },
    {
      id: 'gl_capital_vs_maintenance',
      title: '2. Construction Ends — Maintenance Lasts',
      coreQuestion: 'What happens after a megaproject finishes construction?',
      explanation:
        'Building a national corridor requires a temporary capital construction load. Once completed, construction load drops to zero, but permanent physical maintenance and operating commitments remain every turn.',
      activeExample: `Current Capital Load is ${fp.capitalLoad ?? state.expenditureProfile.byType.capital} pts; permanent Maintenance Load is ${fp.maintenanceLoad} pts (${MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand]}).`
    },
    {
      id: 'gl_headroom_and_reserves',
      title: '3. Fiscal Headroom & Emergency Reserves',
      coreQuestion: 'Why keep fiscal headroom instead of committing 100% of capacity?',
      explanation:
        'Emergency reserves cushion the nation against sudden regional disasters and recovery surges without forcing active megaprojects to stall.',
      activeExample: `Fiscal Headroom is ${fp.headroomBand.toUpperCase()} (${Math.round(fp.fiscalHeadroom)} pts) with ${state.reserves.adequacy.toUpperCase()} reserves (${state.reserves.available}/${state.reserves.target} pts).`
    },
    {
      id: 'gl_six_constraints',
      title: '4. Six Distinct Strategic Constraints',
      coreQuestion: 'How do V10.9, V10.10, V10.11, and V10.12 fit together?',
      explanation:
        'A major national ambition requires Personal Capital (V10.9), Skilled Workforce (V10.10), Institutional State Capacity (V10.11), and National Fiscal Capacity (V10.12). Any one of these can be the binding constraint.',
      activeExample:
        Object.values(state.programSyntheses)[0]?.summary ||
        'Inspect the Program Constraint Synthesis matrix to see which constraint binds each national program.'
    }
  ];
}

export function buildPublicFinanceGameFeelMoments(
  state: NationalPublicFinanceState
): Array<{ id: string; badge: string; headline: string; takeaway: string; tone: 'emerald' | 'amber' | 'rose' | 'sky' }> {
  const moments: Array<{ id: string; badge: string; headline: string; takeaway: string; tone: 'emerald' | 'amber' | 'rose' | 'sky' }> = [];
  const fp = state.fiscalPosition;

  if (fp.pressure === 'strained' || fp.pressure === 'critical') {
    moments.push({
      id: 'gf_commitment_squeeze',
      badge: 'COMMITMENT SQUEEZE',
      headline: 'Every Priority Has a Cost • Every Dollar Cannot Be Spent Twice',
      takeaway: `Simultaneous public commitments leave ${fp.headroomBand.toUpperCase()} spending flexibility (${Math.round(fp.fiscalHeadroom)} pts). Sequencing or co-funding is required before launching another major program.`,
      tone: fp.pressure === 'critical' ? 'rose' : 'amber'
    });
  }
  if (
    state.expenditureProfile.maintenanceBand === 'high' ||
    state.expenditureProfile.maintenanceBand === 'very_high' ||
    state.expenditureProfile.maintenanceBand === 'unsustainable'
  ) {
    moments.push({
      id: 'gf_maintenance_ratchet',
      badge: 'MAINTENANCE RATCHET',
      headline: 'Every Commitment Lasts',
      takeaway: `Completed national networks now require ${fp.maintenanceLoad} pts of permanent upkeep (${state.expenditureProfile.maintenanceShare}% of public commitments).`,
      tone: 'amber'
    });
  }
  if (state.outlook.fiscalCliffDetected && state.outlook.fiscalCliffSummary) {
    moments.push({
      id: 'gf_fiscal_cliff',
      badge: '5-TURN FISCAL CLIFF',
      headline: 'Clustered Future Obligations Approaching',
      takeaway: state.outlook.fiscalCliffSummary,
      tone: 'rose'
    });
  }
  if (moments.length === 0) {
    moments.push({
      id: 'gf_sustainable_headroom',
      badge: 'DISCIPLINED CAPACITY',
      headline: 'Balanced Public Ambition & Fiscal Headroom',
      takeaway: `Fiscal capacity is ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} with ${state.reserves.adequacy.toUpperCase()} reserves and ${FISCAL_SUSTAINABILITY_PLAY_LABEL[fp.sustainability]} structural sustainability.`,
      tone: 'emerald'
    });
  }
  return moments;
}

export interface PublicFinanceDebriefSummary {
  finalPressureBand: string;
  finalSustainabilityBand: string;
  finalRevenueCapacity: number;
  finalHeadroom: number;
  peakMaintenanceLoad: number;
  finalMaintenanceBand: string;
  finalDebtPressure: string;
  finalReserveAdequacy: string;
  totalCommitmentsCount: number;
  majorFundingConflictsCount: number;
  keyLessons: string[];
  narrativeSummary: string;
}

export function buildPublicFinanceDebrief(
  state: NationalPublicFinanceState | null | undefined
): PublicFinanceDebriefSummary | null {
  if (!state) return null;
  const fp = state.fiscalPosition;
  const peakMaint = Math.max(
    fp.maintenanceLoad,
    ...state.history.map(h => h.maintenanceLoad || 0)
  );
  const keyLessons: string[] = [];

  if (fp.pressure === 'critical' || fp.pressure === 'strained') {
    keyLessons.push(
      `National fiscal capacity finished ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} (headroom ${Math.round(fp.fiscalHeadroom)} pts) under heavy simultaneous commitments.`
    );
  } else {
    keyLessons.push(
      `National fiscal capacity finished ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} with ${Math.round(fp.fiscalHeadroom)} pts of available headroom.`
    );
  }

  if (
    state.expenditureProfile.maintenanceBand === 'high' ||
    state.expenditureProfile.maintenanceBand === 'very_high' ||
    state.expenditureProfile.maintenanceBand === 'unsustainable'
  ) {
    keyLessons.push(
      `Permanent infrastructure maintenance rose to ${MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand]} (${fp.maintenanceLoad} pts), demonstrating that completed megaprojects create lasting upkeep obligations.`
    );
  } else {
    keyLessons.push(
      `Infrastructure maintenance remained ${MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand]} (${fp.maintenanceLoad} pts) relative to national revenue capacity.`
    );
  }

  if (state.debt.enabled && state.debt.level > 0) {
    keyLessons.push(
      `Sovereign debt finished at level ${state.debt.level}/100 (${state.debt.pressure.toUpperCase()} pressure, ${state.debt.debtServiceLoad} pts recurring debt service).`
    );
  }

  if (state.reserves.adequacy === 'weak' || state.reserves.adequacy === 'none') {
    keyLessons.push(
      `Emergency fiscal reserves ended ${state.reserves.adequacy.toUpperCase()} (${state.reserves.available}/${state.reserves.target} pts), leaving thin shock protection.`
    );
  } else {
    keyLessons.push(
      `Emergency fiscal reserves were maintained at ${state.reserves.adequacy.toUpperCase()} (${state.reserves.available}/${state.reserves.target} pts).`
    );
  }

  const narrativeSummary = `Australia concluded the match with ${FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]} fiscal capacity, ${FISCAL_SUSTAINABILITY_PLAY_LABEL[fp.sustainability]} structural sustainability, and ${MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand]} infrastructure maintenance across ${state.commitments.length} active public commitment(s).`;

  return {
    finalPressureBand: FISCAL_PRESSURE_PLAY_LABEL[fp.pressure],
    finalSustainabilityBand: FISCAL_SUSTAINABILITY_PLAY_LABEL[fp.sustainability],
    finalRevenueCapacity: fp.revenueCapacity,
    finalHeadroom: fp.fiscalHeadroom,
    peakMaintenanceLoad: peakMaint,
    finalMaintenanceBand: MAINTENANCE_BURDEN_LABEL[state.expenditureProfile.maintenanceBand],
    finalDebtPressure: state.debt.pressure.toUpperCase(),
    finalReserveAdequacy: state.reserves.adequacy.toUpperCase(),
    totalCommitmentsCount: state.commitments.length,
    majorFundingConflictsCount: state.fundingConflicts.length,
    keyLessons,
    narrativeSummary
  };
}

// ---- Part 97–100, 133: PLAY, Region & LAB UI Components ---------------------------------------------

export function PublicFinancePlayChip(props: {
  view?: PublicFinanceWorldView | null;
  onClick?: () => void;
}) {
  const { view, onClick } = props;
  if (!view || !view.enabled || !view.state) return null;
  const st = view.state;
  const p = st.fiscalPosition.pressure;
  const label = FISCAL_PRESSURE_PLAY_LABEL[p];
  const tone =
    p === 'critical'
      ? 'bg-rose-950/80 border-rose-500/60 text-rose-200'
      : p === 'strained'
      ? 'bg-amber-950/80 border-amber-500/60 text-amber-200'
      : p === 'tight'
      ? 'bg-yellow-950/70 border-yellow-500/50 text-yellow-200'
      : 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200';

  return (
    <button
      type="button"
      onClick={onClick}
      title={`National Fiscal Capacity: ${label} | Headroom: ${st.fiscalPosition.headroomBand.toUpperCase()} | Maintenance: ${MAINTENANCE_BURDEN_LABEL[st.expenditureProfile.maintenanceBand]} | Reserves: ${st.reserves.adequacy.toUpperCase()}`}
      className={`px-2 py-0.5 rounded border text-[11px] font-semibold tracking-wide flex items-center gap-1.5 transition hover:brightness-110 ${tone}`}
    >
      <span>🏛️ Fiscal: {label}</span>
      {st.fundingConflicts.length > 0 && (
        <span className="px-1 rounded bg-rose-500/30 text-[10px] text-rose-100">
          {st.fundingConflicts.length} Conflict{st.fundingConflicts.length > 1 ? 's' : ''}
        </span>
      )}
    </button>
  );
}

export function NationalPublicFinanceSection(props: {
  view?: PublicFinanceWorldView | null;
  onAskQuestion?: (q: string) => void;
}) {
  const { view, onAskQuestion } = props;
  const [selectedProgramId, setSelectedProgramId] = useState<string>('national_rail');
  const [showGuidedLearning, setShowGuidedLearning] = useState<boolean>(false);

  if (!view || !view.enabled || !view.state) return null;
  const st = view.state;
  const fp = st.fiscalPosition;
  const moments = buildPublicFinanceGameFeelMoments(st);
  const guided = buildPublicFinanceGuidedLearning(st);
  const synthesesList = Object.values(st.programSyntheses);
  const activeSyn = st.programSyntheses[selectedProgramId] || synthesesList[0];

  const pressureBadgeTone =
    fp.pressure === 'critical'
      ? 'bg-rose-500/20 text-rose-200 border-rose-500/40'
      : fp.pressure === 'strained'
      ? 'bg-amber-500/20 text-amber-200 border-amber-500/40'
      : fp.pressure === 'tight'
      ? 'bg-yellow-500/20 text-yellow-200 border-yellow-500/40'
      : 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40';

  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-3.5 space-y-3 text-xs text-slate-200">
      {/* Header & North Star Position */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-cyan-400 font-semibold">
            V10.12 • Public Finance, National Budget & Fiscal Capacity
          </div>
          <div className="text-sm font-bold text-white flex items-center gap-2 mt-0.5">
            <span>National Fiscal Position</span>
            <span className={`px-2 py-0.5 rounded border text-[11px] font-bold ${pressureBadgeTone}`}>
              {FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGuidedLearning(v => !v)}
            className="px-2 py-1 rounded border border-cyan-500/40 bg-cyan-950/50 text-cyan-200 hover:bg-cyan-900/60 text-[11px]"
          >
            {showGuidedLearning ? 'Hide Guide' : 'How Fiscal Capacity Works'}
          </button>
        </div>
      </div>

      {/* Game Feel Banner */}
      {moments.map(m => (
        <div
          key={m.id}
          className={`rounded-lg border p-2.5 ${
            m.tone === 'rose'
              ? 'border-rose-500/50 bg-rose-950/40 text-rose-100'
              : m.tone === 'amber'
              ? 'border-amber-500/50 bg-amber-950/40 text-amber-100'
              : 'border-emerald-500/40 bg-emerald-950/30 text-emerald-100'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-[11px]">
            <span className="px-1.5 py-0.5 rounded bg-black/30 text-[10px] tracking-wider">{m.badge}</span>
            <span>{m.headline}</span>
          </div>
          <div className="text-[11px] opacity-90 mt-1">{m.takeaway}</div>
        </div>
      ))}

      {/* View 1 & 2: North Star Qualitative Summary Cards (Part 2 & Part 98) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
          <div className="text-[10px] text-slate-400 uppercase">Fiscal Capacity</div>
          <div className="text-xs font-bold text-white mt-0.5">{FISCAL_PRESSURE_PLAY_LABEL[fp.pressure]}</div>
          <div className="text-[10px] text-slate-400">
            Sustainability: {FISCAL_SUSTAINABILITY_PLAY_LABEL[fp.sustainability]}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
          <div className="text-[10px] text-slate-400 uppercase">Revenue Capacity</div>
          <div className="text-xs font-bold text-white mt-0.5">
            {st.revenue.trend === 'rising' ? 'RISING' : st.revenue.trend === 'weakening' ? 'WEAKENING' : 'STABLE'}
          </div>
          <div className="text-[10px] text-slate-400">
            Resilience: {st.revenue.resilience >= 70 ? 'HIGH' : st.revenue.resilience >= 45 ? 'MODERATE' : 'LOW'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
          <div className="text-[10px] text-slate-400 uppercase">New Spending Flexibility</div>
          <div className="text-xs font-bold text-white mt-0.5">{fp.headroomBand.toUpperCase()}</div>
          <div className="text-[10px] text-slate-400">
            Commitments: {st.commitments.length} Active
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
          <div className="text-[10px] text-slate-400 uppercase">Infrastructure Maintenance</div>
          <div className="text-xs font-bold text-white mt-0.5">
            {MAINTENANCE_BURDEN_LABEL[st.expenditureProfile.maintenanceBand]}
          </div>
          <div className="text-[10px] text-slate-400">
            {st.expenditureProfile.maintenanceShare}% of commitments
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
          <div className="text-[10px] text-slate-400 uppercase">Emergency Reserve</div>
          <div className="text-xs font-bold text-white mt-0.5">{st.reserves.adequacy.toUpperCase()}</div>
          <div className="text-[10px] text-slate-400">
            Policy: { view.persisted.reservePolicy.toUpperCase() }
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
          <div className="text-[10px] text-slate-400 uppercase">Sovereign Debt Pressure</div>
          <div className="text-xs font-bold text-white mt-0.5">
            {st.debt.enabled ? st.debt.pressure.toUpperCase() : 'DISABLED'}
          </div>
          <div className="text-[10px] text-slate-400">
            Borrowing Room: {st.debt.borrowingCapacity >= 60 ? 'HIGH' : st.debt.borrowingCapacity >= 30 ? 'MODERATE' : 'LOW'}
          </div>
        </div>
      </div>

      {/* Guided Learning Drawer */}
      {showGuidedLearning && (
        <div className="rounded-lg border border-cyan-500/40 bg-cyan-950/30 p-2.5 space-y-2">
          <div className="font-bold text-cyan-200 text-xs">Guided Learning: Public Finance & Strategic Trade-Offs</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {guided.map(g => (
              <div key={g.id} className="rounded border border-cyan-500/20 bg-slate-950/70 p-2 space-y-1">
                <div className="font-semibold text-cyan-100 text-[11px]">{g.title}</div>
                <div className="text-[10px] text-cyan-300 italic">{g.coreQuestion}</div>
                <div className="text-[11px] text-slate-300">{g.explanation}</div>
                <div className="text-[10px] text-emerald-300">{g.activeExample}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View 3: Major Public Commitments */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-2.5 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-200">Major Public Commitments</span>
          <span className="text-[10px] text-slate-400">
            Capital {st.expenditureProfile.capitalShare}% • Maintenance {st.expenditureProfile.maintenanceShare}% • Temporary {st.expenditureProfile.temporaryShare}%
          </span>
        </div>
        <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
          {st.commitments.map(c => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-2 rounded border border-slate-800/80 bg-slate-900/70 px-2 py-1"
            >
              <div>
                <div className="font-medium text-slate-100 flex items-center gap-1.5">
                  <span>{c.title}</span>
                  <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] text-slate-300 uppercase">
                    {c.commitmentType}
                  </span>
                  {c.temporary && c.expiryTurn && (
                    <span className="text-[10px] text-sky-300">Ends T{c.expiryTurn}</span>
                  )}
                </div>
                <div className="text-[10px] text-slate-400">{c.explanation}</div>
              </div>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                  c.loadBand === 'very_high' || c.loadBand === 'high'
                    ? 'bg-amber-500/20 text-amber-200'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {c.loadBand.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* View 7: Priority Funding Conflicts & Gaps */}
      {(st.fundingConflicts.length > 0 || st.priorityFundingGaps.length > 0) && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/25 p-2.5 space-y-1.5">
          <div className="font-semibold text-rose-200">Priority Funding Conflicts & Unfunded Gaps</div>
          {st.fundingConflicts.map(fc => (
            <div key={fc.id} className="text-[11px] text-rose-100 bg-rose-950/40 rounded px-2 py-1 border border-rose-500/30">
              <span className="font-bold">{fc.commitmentATitle} vs {fc.commitmentBTitle}: </span>
              <span>{fc.explanation}</span>
            </div>
          ))}
          {st.priorityFundingGaps.map(pg => (
            <div key={pg.priorityId} className="text-[11px] text-amber-100 bg-amber-950/40 rounded px-2 py-1 border border-amber-500/30">
              <span className="font-bold">{pg.title} ({pg.urgency}): </span>
              <span>{pg.explanation}</span>
            </div>
          ))}
        </div>
      )}

      {/* View 8: Full 6-Dimension Program Constraint Synthesis (Part 71) */}
      {activeSyn && (
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-slate-200">
              6-Dimension Program Constraint Synthesis
            </span>
            <select
              value={activeSyn.programId}
              onChange={e => setSelectedProgramId(e.target.value)}
              className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-100"
            >
              {synthesesList.map(s => (
                <option key={s.programId} value={s.programId}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center">
            {[
              { label: 'Capital (V10.9)', val: activeSyn.capitalReadiness },
              { label: 'Fiscal (V10.12)', val: activeSyn.fiscalReadiness },
              { label: 'Workforce (V10.10)', val: activeSyn.workforceReadiness },
              { label: 'Infra (V10.2)', val: activeSyn.infrastructureReadiness },
              { label: 'State Cap (V10.11)', val: activeSyn.stateCapacityReadiness },
              { label: 'Stakeholders', val: activeSyn.stakeholderReadiness }
            ].map(item => (
              <div key={item.label} className="rounded border border-slate-800 bg-slate-900/80 p-1.5">
                <div className="text-[9px] text-slate-400">{item.label}</div>
                <div
                  className={`text-[10px] font-bold uppercase mt-0.5 ${
                    item.val === 'blocked' || item.val === 'highly_contested'
                      ? 'text-rose-300'
                      : item.val === 'weak' || item.val === 'strained' || item.val === 'contested'
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                  }`}
                >
                  {item.val.replace('_', ' ')}
                </div>
              </div>
            ))}
          </div>
          <div className="text-[11px] text-slate-300 flex items-center justify-between gap-2">
            <span>{activeSyn.summary}</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 text-[10px] font-semibold shrink-0">
              Binding: {activeSyn.bindingConstraint.toUpperCase()}
            </span>
          </div>
          {/* Financing Approach & What-If Controls */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800/80">
            {view.setFinancingApproach && (
              <>
                <span className="text-[10px] text-slate-400">Delivery Posture:</span>
                {(['normal_funding', 'staged_paygo', 'debt_funded_acceleration'] as CommitmentFinancingApproach[]).map(
                  app => (
                    <button
                      key={app}
                      type="button"
                      onClick={() => view.setFinancingApproach?.(activeSyn.programId, app)}
                      className={`px-2 py-0.5 rounded border text-[10px] ${
                        activeSyn.financingApproach === app
                          ? 'border-cyan-400 bg-cyan-950/70 text-cyan-100 font-bold'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {app === 'normal_funding'
                        ? 'Normal'
                        : app === 'staged_paygo'
                        ? 'Staged Pay-As-You-Go'
                        : 'Debt-Accelerated'}
                    </button>
                  )
                )}
              </>
            )}
            {view.runWhatIf && (
              <div className="flex flex-wrap items-center gap-1 ml-auto">
                <button
                  type="button"
                  onClick={() => view.runWhatIf?.({ kind: 'start_program', programId: activeSyn.programId })}
                  className="px-2 py-0.5 rounded border border-indigo-500/40 bg-indigo-950/50 text-indigo-200 hover:bg-indigo-900/60 text-[10px]"
                >
                  What-If: Start Now
                </button>
                <button
                  type="button"
                  onClick={() => view.runWhatIf?.({ kind: 'complete_program_maintenance', programId: activeSyn.programId })}
                  className="px-2 py-0.5 rounded border border-indigo-500/40 bg-indigo-950/50 text-indigo-200 hover:bg-indigo-900/60 text-[10px]"
                >
                  What-If: Completion Maintenance
                </button>
                <button
                  type="button"
                  onClick={() => view.runWhatIf?.({ kind: 'wait_for_recovery', waitTurns: 2 })}
                  className="px-2 py-0.5 rounded border border-indigo-500/40 bg-indigo-950/50 text-indigo-200 hover:bg-indigo-900/60 text-[10px]"
                >
                  What-If: Wait 2T for Recovery
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active What-If Preview Result */}
      {view.whatIfResult && (
        <div className="rounded-lg border border-indigo-500/50 bg-indigo-950/40 p-2.5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-bold text-indigo-200 text-xs">{view.whatIfResult.title}</span>
            {view.clearWhatIf && (
              <button
                type="button"
                onClick={view.clearWhatIf}
                className="text-[10px] text-indigo-300 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>
          <div className="text-[11px] text-indigo-100">{view.whatIfResult.summary}</div>
          <div className="text-[10px] text-indigo-300">
            Pressure: {FISCAL_PRESSURE_PLAY_LABEL[view.whatIfResult.baselinePressure]} →{' '}
            {FISCAL_PRESSURE_PLAY_LABEL[view.whatIfResult.projectedPressure]} | Maintenance:{' '}
            {MAINTENANCE_BURDEN_LABEL[view.whatIfResult.baselineMaintenanceBand]} →{' '}
            {MAINTENANCE_BURDEN_LABEL[view.whatIfResult.projectedMaintenanceBand]} | Reserve:{' '}
            {view.whatIfResult.baselineReserveAdequacy.toUpperCase()} →{' '}
            {view.whatIfResult.projectedReserveAdequacy.toUpperCase()}
          </div>
        </div>
      )}

      {/* View 9: 5-Turn Fiscal Outlook */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-2.5 space-y-1">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-200">5-Turn Fiscal Outlook</span>
          <span className="text-[10px] font-bold uppercase text-cyan-300">
            Expected: {st.outlook.expectedPressure} ({FISCAL_PRESSURE_PLAY_LABEL[st.outlook.projectedPressureBand]})
          </span>
        </div>
        {st.outlook.fiscalCliffDetected && st.outlook.fiscalCliffSummary && (
          <div className="text-[11px] text-rose-300 font-semibold">⚠️ {st.outlook.fiscalCliffSummary}</div>
        )}
        {st.outlook.expiringTemporaryLoads.length > 0 && (
          <div className="text-[10px] text-emerald-300">
            Relief: {st.outlook.expiringTemporaryLoads.slice(0, 2).join(' • ')}
          </div>
        )}
        {st.outlook.upcomingCommitments.length > 0 && (
          <div className="text-[10px] text-amber-300">
            Upcoming: {st.outlook.upcomingCommitments.slice(0, 2).join(' • ')}
          </div>
        )}
      </div>

      {/* Ask the Game Shortcuts */}
      {onAskQuestion && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {[
            'What is our current fiscal position?',
            'Why is fiscal capacity strained?',
            'Can we afford another megaproject right now?',
            'Why is maintenance burden rising?',
            'What is the difference between my cash and national fiscal capacity?'
          ].map(q => (
            <button
              key={q}
              type="button"
              onClick={() => onAskQuestion(q)}
              className="px-2 py-0.5 rounded border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-[10px] text-slate-200"
            >
              💬 {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function RegionPublicFinanceSection(props: {
  regionId: string;
  view?: PublicFinanceWorldView | null;
}) {
  const { regionId, view } = props;
  if (!view || !view.enabled || !view.state) return null;
  const exp = view.state.regionalExposure[regionId];
  if (!exp) return null;

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 space-y-1.5 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-slate-200">Public Investment & Fiscal Exposure ({regionId})</span>
        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 text-[10px] font-bold uppercase">
          {exp.band.replace('_', ' ')}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded bg-slate-950/60 p-1.5 border border-slate-800/80">
          <div className="text-[9px] text-slate-400">Capital Construction</div>
          <div className="text-[11px] font-bold text-slate-100">
            {exp.capitalLoad >= 6 ? 'HIGH' : exp.capitalLoad > 0 ? 'ACTIVE' : 'NONE'}
          </div>
        </div>
        <div className="rounded bg-slate-950/60 p-1.5 border border-slate-800/80">
          <div className="text-[9px] text-slate-400">Network Upkeep</div>
          <div className="text-[11px] font-bold text-slate-100">
            {exp.maintenanceLoad >= 5 ? 'HIGH' : exp.maintenanceLoad >= 2 ? 'MODERATE' : 'LOW'}
          </div>
        </div>
        <div className="rounded bg-slate-950/60 p-1.5 border border-slate-800/80">
          <div className="text-[9px] text-slate-400">Recovery / Emergency</div>
          <div className="text-[11px] font-bold text-slate-100">
            {exp.recoveryLoad > 0 ? 'ACTIVE' : 'NONE'}
          </div>
        </div>
      </div>
      {exp.activeCommitmentTitles.length > 0 && (
        <div className="text-[10px] text-slate-400">
          Active Regional Commitments: {exp.activeCommitmentTitles.join(', ')}
        </div>
      )}
    </div>
  );
}

export function PublicFinanceInspector(props: {
  view?: PublicFinanceWorldView | null;
}) {
  const { view } = props;
  const [selfTestReport, setSelfTestReport] = useState<{
    passed: number;
    total: number;
    failures: string[];
  } | null>(null);

  if (!view || !view.state) {
    return (
      <div className="p-3 text-xs text-slate-400">
        V10.12 Public Finance state is disabled or not initialized.
      </div>
    );
  }

  const st = view.state;
  const fp = st.fiscalPosition;
  const validation = validateNationalPublicFinanceState(st, view.persisted);

  return (
    <div className="space-y-3 p-3 text-xs text-slate-200 bg-slate-950/90 rounded-xl border border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <div>
          <div className="text-[10px] font-mono uppercase text-cyan-400">
            LAB DIAGNOSTICS • {st.schemaVersion} • rev {st.revision} • hash {st.inputHash}
          </div>
          <div className="text-sm font-bold text-white">
            V10.12 Public Finance, National Budget & Fiscal Capacity Inspector (19 LAB Views)
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            const res = /* V10.1 (SECTION 20BK): isolated from the live match */ runIsolatedSuite(() => gameSelfTests.runV1012PublicFinanceSelfTests());
            setSelfTestReport({
              passed: res.passed,
              total: res.total,
              failures: res.results.filter((r: V9SelfTestResult) => !r.passed).map((r: V9SelfTestResult) => `${r.id}: ${r.detail}`)
            });
          }}
          className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-[11px]"
        >
          Run 50 V10.12 Self-Tests
        </button>
      </div>

      {selfTestReport && (
        <div
          className={`p-2 rounded border ${
            selfTestReport.failures.length === 0
              ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-200'
              : 'border-rose-500/50 bg-rose-950/40 text-rose-200'
          }`}
        >
          <div className="font-bold">
            Self-Test Result: {selfTestReport.passed}/{selfTestReport.total} Passed
          </div>
          {selfTestReport.failures.map(f => (
            <div key={f} className="text-[10px] font-mono">
              FAIL: {f}
            </div>
          ))}
        </div>
      )}

      {/* Raw Numeric Diagnostics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
        <div className="p-2 rounded bg-slate-900 border border-slate-800">
          <div className="text-slate-400 text-[10px]">1. RAW REVENUE CAPACITY</div>
          <div>Structural: {st.revenue.structuralCapacity}</div>
          <div>Current: {st.revenue.currentCapacity}</div>
          <div>Volatility: {st.revenue.volatility} | Resil: {st.revenue.resilience}</div>
        </div>
        <div className="p-2 rounded bg-slate-900 border border-slate-800">
          <div className="text-slate-400 text-[10px]">2. FISCAL POSITION (RAW)</div>
          <div>Baseline Rec: {fp.baselineCommitments}</div>
          <div>Maintenance: {fp.maintenanceLoad}</div>
          <div>Temp/Cap/Rec: {fp.temporaryLoad} (Emerg: {fp.emergencyLoad})</div>
        </div>
        <div className="p-2 rounded bg-slate-900 border border-slate-800">
          <div className="text-slate-400 text-[10px]">3. HEADROOM & RESERVE</div>
          <div>Headroom: {fp.fiscalHeadroom} ({fp.headroomBand})</div>
          <div>Reserve: {st.reserves.available}/{st.reserves.target} ({st.reserves.adequacy})</div>
          <div>Pressure: {fp.pressure} | Sust: {fp.sustainability}</div>
        </div>
        <div className="p-2 rounded bg-slate-900 border border-slate-800">
          <div className="text-slate-400 text-[10px]">4. SOVEREIGN DEBT & VALIDATOR</div>
          <div>Debt Level: {st.debt.level} (Svc: {st.debt.debtServiceLoad})</div>
          <div>Borrow Cap: {st.debt.borrowingCapacity}</div>
          <div>Valid: {validation.valid ? 'TRUE' : `FALSE (${validation.issues.length})`}</div>
        </div>
      </div>

      {/* Expenditure Profile & Network Maintenance Breakdown */}
      <div className="p-2 rounded bg-slate-900 border border-slate-800 font-mono text-[11px] space-y-1">
        <div className="text-slate-400 text-[10px]">5. MAINTENANCE BY NETWORK & EXPENDITURE SHARES</div>
        <div>
          Shares — Capital: {st.expenditureProfile.capitalShare}% | Recurring: {st.expenditureProfile.recurringShare}% | Maintenance: {st.expenditureProfile.maintenanceShare}% | Temporary: {st.expenditureProfile.temporaryShare}%
        </div>
        <div>
          Network Upkeep — Freight: {st.expenditureProfile.maintenanceByNetwork.freight} | Energy: {st.expenditureProfile.maintenanceByNetwork.energy} | Water: {st.expenditureProfile.maintenanceByNetwork.water} | Digital: {st.expenditureProfile.maintenanceByNetwork.digital} | Research: {st.expenditureProfile.maintenanceByNetwork.research} | Megaprojects: {st.expenditureProfile.maintenanceByNetwork.megaprojects} | Regional: {st.expenditureProfile.maintenanceByNetwork.regional_infra}
        </div>
      </div>

      {/* Raw Commitment Table */}
      <div className="p-2 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] space-y-1">
        <div className="text-slate-400">6. PUBLIC COMMITMENTS ({st.commitments.length}/{V1012_LIMITS.maxCommitments})</div>
        {st.commitments.map(c => (
          <div key={c.id} className="flex justify-between border-b border-slate-800/60 py-0.5">
            <span>
              [{c.commitmentType.toUpperCase()}] {c.title} ({c.sourceSystem}:{c.sourceId}) [{c.regionIds.join(',')}]
            </span>
            <span>
              load={c.fiscalLoad} | imp={c.strategicImportance} | temp={String(c.temporary)} | exp={String(c.expiryTurn)}
            </span>
          </div>
        ))}
      </div>

      {/* Cooldowns & History Log */}
      <div className="p-2 rounded bg-slate-900 border border-slate-800 font-mono text-[10px] space-y-1">
        <div className="text-slate-400">
          7. EVENT COOLDOWNS & HISTORY ({st.history.length}/{V1012_LIMITS.maxFiscalHistory})
        </div>
        <div>Cooldowns: {JSON.stringify(view.persisted.eventCooldowns)}</div>
        {st.history.slice(-6).map(h => (
          <div key={h.id}>
            T{h.turn} [{h.kind}] ({h.significance}): {h.text} (headroom={h.headroom}, maint={h.maintenanceLoad})
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Part 139: Mandatory 50-Test Self-Test Suite (`runV1012PublicFinanceSelfTests`) -----------------


