// <imports> written by `npm run imports`: do not edit this block
import { type PublicStabilityState } from '../data/types';
import { claim, type GIAnswerShape, type GIComposePart, type GIWorld } from '../advice/game-intelligence-2';
import { type StrategicWorldEvent, type SWRKind } from './world-reactions';
import { type RegionalFactionsState, RF_DEF_BY_ID } from './factions';
import { NATIONAL_NETWORKS, type NationalSystemsState } from './national-systems';
import { type IndustriesSupplyChainsState } from './industries';
import { type StrategicInfrastructureState } from './infrastructure';
import { MEGAPROJECT_DEF_BY_KIND, type MegaprojectKind, type MegaprojectsPersisted, megaprojectStageView } from './megaprojects';
import { type NationalDevelopmentProfile } from './development-strategy';
import { type InnovationCapabilitiesState } from './innovation';
import { type NationalSystemicRiskState } from './resilience';
import { type NationalPrioritiesState } from './national-priorities';
import { type EconomicGeographyState } from './economic-geography';
import { type StrategicCapitalState } from './strategic-capital';
import { type NationalWorkforceState, WORKFORCE_PRESSURE_RANK } from './workforce';
import { isV111Match, v111CrisisIsLive, v111CrisisRegions } from '../data/foundations-v111';
// </imports>
// ============================================================================
// SECTION 20AD: V10.11 ADAPTIVE GOVERNANCE & STATE CAPACITY
// "A Country Can Have Money, People, Infrastructure and a Plan — and Still Struggle to Execute"
// ----------------------------------------------------------------------------
// ARCHITECTURAL OWNERSHIP & HARD BOUNDARIES:
// 1. TEAM GOVERNANCE (`teamGovernanceMode`) IS NOT NATIONAL STATE CAPACITY:
//    Team Governance owns team voting, proposals, leader authority, and human/AI
//    teammate directives. V10.11 never reuses, collides with, or mutates
//    `teamGovernanceMode` or Team OS authority.
// 2. PUBLIC STABILITY (`PublicStabilityState`) IS NOT STATE CAPACITY:
//    Public Stability answers "How stable is the country / region?". V10.11
//    answers "How capable are institutions of coordinating and delivering?".
//    Low stability may increase coordination/emergency/recovery load context,
//    but V10.11 NEVER directly writes or mutates Public Stability.
// 3. REGIONAL FACTIONS (`RegionalFactionsState`) REMAIN AUTHORITATIVE:
//    V10.11 reads stakeholder support, opposition, coalitions, and requests
//    (including `federal_infrastructure_office` institutional evidence) without
//    altering faction stances or giving public institutions a turn or budget.
// 4. NO POLITICAL / BUREAUCRACY SIMULATOR & NO GOVERNMENT MANA:
//    No Parliament, Election, Political Party, Constitution, Minister, or
//    Bureaucracy Employee simulator; no Government Power Points or Mana; no
//    arbitrary forced waiting timers; no hard cap on active project count.
// 5. V10.9 OWNS CAPITAL & V10.10 OWNS WORKFORCE:
//    V10.11 reads financial readiness from V10.9 and workforce readiness from
//    V10.10 without duplicating their calculations or mutating player cash/AP.
// ============================================================================

export const V1011_SCHEMA_VERSION = '10.11.0';

export type StateCapacityDomain =
  | 'national_coordination'
  | 'interregional_coordination'
  | 'infrastructure_delivery'
  | 'economic_administration'
  | 'emergency_response'
  | 'innovation_coordination'
  | 'oversight'
  | 'institutional_adaptation';

export const STATE_CAPACITY_DOMAINS: readonly StateCapacityDomain[] = [
  'national_coordination',
  'interregional_coordination',
  'infrastructure_delivery',
  'economic_administration',
  'emergency_response',
  'innovation_coordination',
  'oversight',
  'institutional_adaptation'
] as const;

export const STATE_CAPACITY_DOMAIN_LABEL: Record<StateCapacityDomain, string> = {
  national_coordination: 'National Coordination',
  interregional_coordination: 'Interregional Coordination',
  infrastructure_delivery: 'Infrastructure Delivery',
  economic_administration: 'Economic Administration',
  emergency_response: 'Emergency Response',
  innovation_coordination: 'Innovation Coordination',
  oversight: 'Stakeholder & Program Oversight',
  institutional_adaptation: 'Institutional Adaptation'
};

export type StateCapacityPressureBand =
  | 'underused'
  | 'healthy'
  | 'busy'
  | 'strained'
  | 'overloaded'
  | 'critical';

export const STATE_CAPACITY_PRESSURE_BANDS: readonly StateCapacityPressureBand[] = [
  'underused',
  'healthy',
  'busy',
  'strained',
  'overloaded',
  'critical'
] as const;

export const STATE_CAPACITY_PRESSURE_RANK: Record<StateCapacityPressureBand, number> = {
  underused: 0,
  healthy: 1,
  busy: 2,
  strained: 3,
  overloaded: 4,
  critical: 5
};

export const STATE_CAPACITY_PRESSURE_LABEL: Record<StateCapacityPressureBand, string> = {
  underused: 'UNDERUSED',
  healthy: 'HEALTHY',
  busy: 'BUSY',
  strained: 'STRAINED',
  overloaded: 'OVERLOADED',
  critical: 'CRITICAL'
};

export type InstitutionalMaturityBand =
  | 'limited'
  | 'developing'
  | 'capable'
  | 'advanced'
  | 'highly_capable';

export const INSTITUTIONAL_MATURITY_BANDS: readonly InstitutionalMaturityBand[] = [
  'limited',
  'developing',
  'capable',
  'advanced',
  'highly_capable'
] as const;

export const INSTITUTIONAL_MATURITY_RANK: Record<InstitutionalMaturityBand, number> = {
  limited: 0,
  developing: 1,
  capable: 2,
  advanced: 3,
  highly_capable: 4
};

export const INSTITUTIONAL_MATURITY_LABEL: Record<InstitutionalMaturityBand, string> = {
  limited: 'LIMITED',
  developing: 'DEVELOPING',
  capable: 'CAPABLE',
  advanced: 'ADVANCED',
  highly_capable: 'HIGHLY CAPABLE'
};

export type InstitutionalCapabilityId =
  | 'national_project_coordination'
  | 'interregional_delivery'
  | 'emergency_coordination'
  | 'infrastructure_planning'
  | 'digital_administration'
  | 'innovation_coordination'
  | 'adaptive_recovery';

export const INSTITUTIONAL_CAPABILITY_IDS: readonly InstitutionalCapabilityId[] = [
  'national_project_coordination',
  'interregional_delivery',
  'emergency_coordination',
  'infrastructure_planning',
  'digital_administration',
  'innovation_coordination',
  'adaptive_recovery'
] as const;

export const INSTITUTIONAL_CAPABILITY_LABEL: Record<InstitutionalCapabilityId, string> = {
  national_project_coordination: 'National Project Coordination',
  interregional_delivery: 'Interregional Delivery',
  emergency_coordination: 'Emergency Coordination',
  infrastructure_planning: 'Infrastructure Planning',
  digital_administration: 'Digital Administration',
  innovation_coordination: 'Innovation Coordination',
  adaptive_recovery: 'Adaptive Recovery'
};

export type NationalDeliveryApproach =
  | 'central_coordination'
  | 'regional_delegation'
  | 'network_partnership';

export const NATIONAL_DELIVERY_APPROACHES: readonly NationalDeliveryApproach[] = [
  'central_coordination',
  'regional_delegation',
  'network_partnership'
] as const;

export const NATIONAL_DELIVERY_APPROACH_LABEL: Record<NationalDeliveryApproach, string> = {
  central_coordination: 'Central Coordination',
  regional_delegation: 'Regional Delegation',
  network_partnership: 'Network Partnership'
};

export interface StateCapacityEvidence {
  id: string;
  sourceSystem: string;
  sourceId: string;
  domain: StateCapacityDomain;
  factor: string;
  contribution: number;
  regionIds: string[];
  turn: number;
  visibility: 'public' | 'actor_visible';
}

export interface StateCapacityDomainState {
  domain: StateCapacityDomain;
  capacity: number;
  load: number;
  slack: number;
  pressure: StateCapacityPressureBand;
  maturity: InstitutionalMaturityBand;
  resilience: number;
  trend: 'improving' | 'stable' | 'tightening' | 'deteriorating';
  evidence: StateCapacityEvidence[];
}

export interface StateCapacityLoadSource {
  id: string;
  sourceSystem: string;
  sourceId: string;
  label?: string;
  domain: StateCapacityDomain;
  load: number;
  complexity: 'low' | 'moderate' | 'high' | 'national';
  regionIds: string[];
  explanation: string;
}

export interface NationalImplementationLoad {
  totalLoad: number;
  complexityLoad: number;
  emergencyLoad: number;
  interregionalLoad: number;
  megaprojectLoad: number;
  recoveryLoad: number;
  nationalPriorityLoad: number;
  activeProgramCount: number;
  highComplexityProgramCount: number;
  pressure: StateCapacityPressureBand;
  topLoadSources: StateCapacityLoadSource[];
}

export interface CoordinationPressure {
  id: string;
  scope: 'national' | 'interregional' | 'regional';
  domain: StateCapacityDomain;
  regionIds: string[];
  sourceIds: string[];
  severity: 'minor' | 'meaningful' | 'major' | 'critical';
  stakeholders: string[];
  explanation: string;
  evidence: StateCapacityEvidence[];
}

export interface ImplementationReadiness {
  subjectId: string;
  label?: string;
  subjectType:
    | 'megaproject'
    | 'infrastructure_program'
    | 'national_priority_response'
    | 'recovery'
    | 'capability_scale'
    | 'regional_transformation';
  financialReadiness: 'strong' | 'adequate' | 'weak' | 'blocking';
  workforceReadiness: 'strong' | 'adequate' | 'strained' | 'weak' | 'blocking';
  infrastructureReadiness: 'strong' | 'adequate' | 'strained' | 'weak' | 'blocking';
  coordinationReadiness: 'strong' | 'adequate' | 'strained' | 'weak' | 'blocking';
  stakeholderReadiness: 'supportive' | 'mixed' | 'contested' | 'highly_contested';
  overall: 'strong' | 'ready' | 'strained' | 'high_risk' | 'blocked';
  bindingConstraint?: 'capital' | 'workforce' | 'infrastructure' | 'state_capacity' | 'stakeholder_coordination' | 'none';
  regionIds?: string[];
  complexity?: 'low' | 'moderate' | 'high' | 'very_high';
  deliveryApproach?: NationalDeliveryApproach;
  bottlenecks: string[];
  why?: string[];
  evidence: StateCapacityEvidence[];
}

export type StateCapacityReliefStrategy =
  | 'sequence_programs'
  | 'finish_existing_megaproject'
  | 'resolve_crisis'
  | 'reduce_overlapping_regional_programs'
  | 'strengthen_institutional_capability'
  | 'use_regional_delegation'
  | 'improve_digital_infrastructure_systems'
  | 'resolve_stakeholder_conflict';

export interface StateCapacityReliefPath {
  id: string;
  strategy: StateCapacityReliefStrategy;
  label: string;
  domain: StateCapacityDomain;
  estimatedLoadRelief: number;
  targetId: string | null;
  explanation: string;
}

export interface StateCapacityBottleneck {
  id: string;
  domain: StateCapacityDomain;
  severity: 'minor' | 'meaningful' | 'major' | 'blocking';
  sourceIds: string[];
  affectedPrograms: string[];
  affectedRegions: string[];
  explanation: string;
  reliefPaths: StateCapacityReliefPath[];
  evidence: StateCapacityEvidence[];
}

export interface InstitutionalCapability {
  id: InstitutionalCapabilityId;
  label?: string;
  maturity: InstitutionalMaturityBand;
  strength: number;
  currentPressure?: StateCapacityPressureBand;
  supportingSystems: string[];
  supportingRegions: string[];
  weaknesses: string[];
  currentLoadItems?: string[];
  evidence: StateCapacityEvidence[];
}

export interface InstitutionalLearningSignal {
  id: string;
  capabilityId: InstitutionalCapabilityId;
  domain: StateCapacityDomain;
  sourceId: string;
  sourceKind: 'megaproject_completed' | 'crisis_recovered' | 'network_integrated' | 'overload_resolved' | 'priority_resolved';
  rawCount: number;
  effectiveGain: number;
  turn: number;
  summary: string;
}

export interface InstitutionalOverloadRecord {
  id: string;
  domain: StateCapacityDomain;
  peakPressure: StateCapacityPressureBand;
  peakLoad: number;
  startedTurn: number;
  resolvedTurn: number | null;
  causeIds: string[];
  summary: string;
}

export interface InstitutionalSuccessRecord {
  id: string;
  subjectId: string;
  subjectType: 'megaproject' | 'recovery' | 'infrastructure_network' | 'priority_response';
  domainsStrengthened: StateCapacityDomain[];
  capabilitiesStrengthened: InstitutionalCapabilityId[];
  turn: number;
  regionIds: string[];
  summary: string;
}

export interface InstitutionalAdaptationState {
  learnedCapabilities: InstitutionalLearningSignal[];
  recentOverloads: InstitutionalOverloadRecord[];
  successfulResponses: InstitutionalSuccessRecord[];
  adaptationMomentum: 'weakening' | 'stable' | 'improving';
  lastUpdatedTurn: number;
}

export interface MegaprojectImplementationProfile {
  megaprojectId: string;
  coordinationWeight: number;
  deliveryWeight: number;
  interregionalWeight: number;
  stakeholderWeight: number;
  innovationWeight: number;
  emergencyCriticality: number;
}

export type StateCapacityEventKind =
  | 'state_capacity_became_overloaded'
  | 'state_capacity_recovered'
  | 'implementation_bottleneck_formed'
  | 'implementation_bottleneck_resolved'
  | 'institutional_capability_improved'
  | 'emergency_coordination_strained'
  | 'program_coordination_completed';

export interface StateCapacityHistoryEntry {
  id: string;
  turn: number;
  kind: StateCapacityEventKind | 'delivery_approach_selected';
  domain: StateCapacityDomain;
  subjectId: string;
  significance: 'minor' | 'meaningful' | 'major' | 'critical';
  text: string;
  regionIds: string[];
}

export interface NationalStateCapacityState {
  schemaVersion: string;
  revision: number;
  domains: Record<StateCapacityDomain, StateCapacityDomainState>;
  implementationLoad: NationalImplementationLoad;
  activeBottlenecks: StateCapacityBottleneck[];
  coordinationPressures: CoordinationPressure[];
  implementationAssessments: Record<string, ImplementationReadiness>;
  institutionalCapabilities: InstitutionalCapability[];
  adaptation: InstitutionalAdaptationState;
  history: StateCapacityHistoryEntry[];
  inputHash: string;
  lastUpdatedTurn: number;
  strongestCapabilityId?: InstitutionalCapabilityId;
  largestConstraintDomain?: StateCapacityDomain;
  primaryBindingConstraint?: 'capital' | 'workforce' | 'infrastructure' | 'state_capacity' | 'stakeholder_coordination' | 'none';
  deliveryApproaches?: Record<string, NationalDeliveryApproach>;
}

export interface StateCapacityPersisted {
  schemaVersion: string;
  revision: number;
  lastUpdatedTurn: number;
  lastInputHash: string;
  domainMaturityHysteresis: Partial<Record<StateCapacityDomain, InstitutionalMaturityBand>>;
  domainPressureHysteresis: Partial<Record<StateCapacityDomain, StateCapacityPressureBand>>;
  domainPreviousLoad: Partial<Record<StateCapacityDomain, number>>;
  capabilityMaturityHysteresis: Partial<Record<InstitutionalCapabilityId, InstitutionalMaturityBand>>;
  deliveryApproaches: Record<string, NationalDeliveryApproach>;
  adaptation: InstitutionalAdaptationState;
  history: StateCapacityHistoryEntry[];
  recordedCompletedProgramIds: string[];
  recordedResolvedRecoveryIds: string[];
}

export const V1011_LIMITS = {
  maxLoadSources: 24,
  maxActiveBottlenecks: 8,
  maxCoordinationPressures: 10,
  maxStakeholderConflicts: 8,
  maxAdaptationRecords: 16,
  maxLearningSignals: 20,
  maxHistoryEntries: 32,
  maxImplementationAssessments: 16,
  maxEvidencePerDomain: 10,
  maxLearningGainPerDomain: 18,
  pressureHysteresisDeadband: 0.035,
  maturityHysteresisDeadband: 2.5
} as const;

export const MEGAPROJECT_IMPLEMENTATION_PROFILES: Record<string, MegaprojectImplementationProfile> = {
  national_high_speed_rail: {
    megaprojectId: 'national_high_speed_rail',
    coordinationWeight: 24,
    deliveryWeight: 25,
    interregionalWeight: 26,
    stakeholderWeight: 18,
    innovationWeight: 10,
    emergencyCriticality: 8
  },
  eastern_energy_supergrid: {
    megaprojectId: 'eastern_energy_supergrid',
    coordinationWeight: 19,
    deliveryWeight: 21,
    interregionalWeight: 22,
    stakeholderWeight: 16,
    innovationWeight: 12,
    emergencyCriticality: 14
  },
  national_water_security: {
    megaprojectId: 'national_water_security',
    coordinationWeight: 18,
    deliveryWeight: 19,
    interregionalWeight: 20,
    stakeholderWeight: 24,
    innovationWeight: 9,
    emergencyCriticality: 16
  },
  australian_ai_compute_network: {
    megaprojectId: 'australian_ai_compute_network',
    coordinationWeight: 16,
    deliveryWeight: 15,
    interregionalWeight: 14,
    stakeholderWeight: 12,
    innovationWeight: 24,
    emergencyCriticality: 6
  },
  northern_export_gateway: {
    megaprojectId: 'northern_export_gateway',
    coordinationWeight: 17,
    deliveryWeight: 20,
    interregionalWeight: 19,
    stakeholderWeight: 15,
    innovationWeight: 8,
    emergencyCriticality: 10
  }
};

export const V1011_DOMAIN_BASE_CAPACITY: Record<StateCapacityDomain, number> = {
  national_coordination: 56,
  interregional_coordination: 52,
  infrastructure_delivery: 58,
  economic_administration: 56,
  emergency_response: 55,
  innovation_coordination: 50,
  oversight: 54,
  institutional_adaptation: 53
};

const V1011_VALID_REGIONS = new Set(['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT']);

const v1011Clamp = (v: number, lo = 0, hi = 100): number =>
  Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo;

export const v1011Round = (v: number, digits = 1): number => {
  if (!Number.isFinite(v)) return 0;
  const f = Math.pow(10, digits);
  return Math.round(v * f) / f;
};

export function createInitialStateCapacityPersisted(turn = 1): StateCapacityPersisted {
  return {
    schemaVersion: V1011_SCHEMA_VERSION,
    revision: 0,
    lastUpdatedTurn: Math.max(0, Math.floor(turn || 0)),
    lastInputHash: '',
    domainMaturityHysteresis: {},
    domainPressureHysteresis: {},
    domainPreviousLoad: {},
    capabilityMaturityHysteresis: {},
    deliveryApproaches: {},
    adaptation: {
      learnedCapabilities: [],
      recentOverloads: [],
      successfulResponses: [],
      adaptationMomentum: 'stable',
      lastUpdatedTurn: Math.max(0, Math.floor(turn || 0))
    },
    history: [],
    recordedCompletedProgramIds: [],
    recordedResolvedRecoveryIds: []
  };
}

export function sanitizeStateCapacityPersisted(raw: any): StateCapacityPersisted | null {
  if (!raw || typeof raw !== 'object') return null;
  const init = createInitialStateCapacityPersisted(Number(raw.lastUpdatedTurn || 0));
  const domainMaturityHysteresis: Partial<Record<StateCapacityDomain, InstitutionalMaturityBand>> = {};
  const domainPressureHysteresis: Partial<Record<StateCapacityDomain, StateCapacityPressureBand>> = {};
  const domainPreviousLoad: Partial<Record<StateCapacityDomain, number>> = {};
  if (raw.domainMaturityHysteresis && typeof raw.domainMaturityHysteresis === 'object') {
    for (const d of STATE_CAPACITY_DOMAINS) {
      const m = raw.domainMaturityHysteresis[d];
      if (INSTITUTIONAL_MATURITY_BANDS.includes(m)) domainMaturityHysteresis[d] = m;
    }
  }
  if (raw.domainPressureHysteresis && typeof raw.domainPressureHysteresis === 'object') {
    for (const d of STATE_CAPACITY_DOMAINS) {
      const p = raw.domainPressureHysteresis[d];
      if (STATE_CAPACITY_PRESSURE_BANDS.includes(p)) domainPressureHysteresis[d] = p;
    }
  }
  if (raw.domainPreviousLoad && typeof raw.domainPreviousLoad === 'object') {
    for (const d of STATE_CAPACITY_DOMAINS) {
      const val = Number(raw.domainPreviousLoad[d]);
      if (Number.isFinite(val) && val >= 0) domainPreviousLoad[d] = v1011Clamp(val, 0, 200);
    }
  }
  const capabilityMaturityHysteresis: Partial<Record<InstitutionalCapabilityId, InstitutionalMaturityBand>> = {};
  if (raw.capabilityMaturityHysteresis && typeof raw.capabilityMaturityHysteresis === 'object') {
    for (const cid of INSTITUTIONAL_CAPABILITY_IDS) {
      const m = raw.capabilityMaturityHysteresis[cid];
      if (INSTITUTIONAL_MATURITY_BANDS.includes(m)) capabilityMaturityHysteresis[cid] = m;
    }
  }
  const deliveryApproaches: Record<string, NationalDeliveryApproach> = {};
  if (raw.deliveryApproaches && typeof raw.deliveryApproaches === 'object') {
    for (const [k, v] of Object.entries(raw.deliveryApproaches)) {
      if (typeof k === 'string' && NATIONAL_DELIVERY_APPROACHES.includes(v as NationalDeliveryApproach)) {
        deliveryApproaches[k] = v as NationalDeliveryApproach;
      }
    }
  }
  const rawAdapt = raw.adaptation && typeof raw.adaptation === 'object' ? raw.adaptation : {};
  const learnedCapabilities: InstitutionalLearningSignal[] = Array.isArray(rawAdapt.learnedCapabilities)
    ? rawAdapt.learnedCapabilities
        .filter((x: any) => x && typeof x.id === 'string' && INSTITUTIONAL_CAPABILITY_IDS.includes(x.capabilityId) && STATE_CAPACITY_DOMAINS.includes(x.domain))
        .slice(-V1011_LIMITS.maxLearningSignals)
        .map((x: any) => ({
          id: String(x.id),
          capabilityId: x.capabilityId as InstitutionalCapabilityId,
          domain: x.domain as StateCapacityDomain,
          sourceId: String(x.sourceId || ''),
          sourceKind: (['megaproject_completed', 'crisis_recovered', 'network_integrated', 'overload_resolved', 'priority_resolved'].includes(x.sourceKind) ? x.sourceKind : 'megaproject_completed') as InstitutionalLearningSignal['sourceKind'],
          rawCount: Math.max(1, Math.floor(Number(x.rawCount) || 1)),
          effectiveGain: v1011Clamp(Number(x.effectiveGain) || 0, 0, V1011_LIMITS.maxLearningGainPerDomain),
          turn: Math.max(0, Math.floor(Number(x.turn) || 0)),
          summary: String(x.summary || '')
        }))
    : [];
  const recentOverloads: InstitutionalOverloadRecord[] = Array.isArray(rawAdapt.recentOverloads)
    ? rawAdapt.recentOverloads
        .filter((x: any) => x && typeof x.id === 'string' && STATE_CAPACITY_DOMAINS.includes(x.domain))
        .slice(-V1011_LIMITS.maxAdaptationRecords)
        .map((x: any) => ({
          id: String(x.id),
          domain: x.domain as StateCapacityDomain,
          peakPressure: (STATE_CAPACITY_PRESSURE_BANDS.includes(x.peakPressure) ? x.peakPressure : 'overloaded') as StateCapacityPressureBand,
          peakLoad: v1011Clamp(Number(x.peakLoad) || 0, 0, 200),
          startedTurn: Math.max(0, Math.floor(Number(x.startedTurn) || 0)),
          resolvedTurn: typeof x.resolvedTurn === 'number' && Number.isFinite(x.resolvedTurn) ? Math.max(0, Math.floor(x.resolvedTurn)) : null,
          causeIds: Array.isArray(x.causeIds) ? x.causeIds.map(String).slice(0, 8) : [],
          summary: String(x.summary || '')
        }))
    : [];
  const successfulResponses: InstitutionalSuccessRecord[] = Array.isArray(rawAdapt.successfulResponses)
    ? rawAdapt.successfulResponses
        .filter((x: any) => x && typeof x.id === 'string' && typeof x.subjectId === 'string')
        .slice(-V1011_LIMITS.maxAdaptationRecords)
        .map((x: any) => ({
          id: String(x.id),
          subjectId: String(x.subjectId),
          subjectType: (['megaproject', 'recovery', 'infrastructure_network', 'priority_response'].includes(x.subjectType) ? x.subjectType : 'megaproject') as InstitutionalSuccessRecord['subjectType'],
          domainsStrengthened: Array.isArray(x.domainsStrengthened) ? x.domainsStrengthened.filter((d: any) => STATE_CAPACITY_DOMAINS.includes(d)) : [],
          capabilitiesStrengthened: Array.isArray(x.capabilitiesStrengthened) ? x.capabilitiesStrengthened.filter((c: any) => INSTITUTIONAL_CAPABILITY_IDS.includes(c)) : [],
          turn: Math.max(0, Math.floor(Number(x.turn) || 0)),
          regionIds: Array.isArray(x.regionIds) ? x.regionIds.filter((r: any) => V1011_VALID_REGIONS.has(String(r))) : [],
          summary: String(x.summary || '')
        }))
    : [];
  const history: StateCapacityHistoryEntry[] = Array.isArray(raw.history)
    ? raw.history
        .filter((h: any) => h && typeof h.id === 'string' && STATE_CAPACITY_DOMAINS.includes(h.domain))
        .slice(-V1011_LIMITS.maxHistoryEntries)
        .map((h: any) => ({
          id: String(h.id),
          turn: Math.max(0, Math.floor(Number(h.turn) || 0)),
          kind: h.kind,
          domain: h.domain as StateCapacityDomain,
          subjectId: String(h.subjectId || ''),
          significance: (['minor', 'meaningful', 'major', 'critical'].includes(h.significance) ? h.significance : 'meaningful') as StateCapacityHistoryEntry['significance'],
          text: String(h.text || ''),
          regionIds: Array.isArray(h.regionIds) ? h.regionIds.filter((r: any) => V1011_VALID_REGIONS.has(String(r))) : []
        }))
    : [];

  return {
    schemaVersion: V1011_SCHEMA_VERSION,
    revision: Math.max(0, Math.floor(Number(raw.revision ?? init.revision) || 0)),
    lastUpdatedTurn: Math.max(0, Math.floor(Number(raw.lastUpdatedTurn ?? init.lastUpdatedTurn) || 0)),
    lastInputHash: typeof raw.lastInputHash === 'string' ? raw.lastInputHash : '',
    domainMaturityHysteresis,
    domainPressureHysteresis,
    domainPreviousLoad,
    capabilityMaturityHysteresis,
    deliveryApproaches,
    adaptation: {
      learnedCapabilities,
      recentOverloads,
      successfulResponses,
      adaptationMomentum: ['weakening', 'stable', 'improving'].includes(rawAdapt.adaptationMomentum) ? rawAdapt.adaptationMomentum : 'stable',
      lastUpdatedTurn: Math.max(0, Math.floor(Number(rawAdapt.lastUpdatedTurn ?? raw.lastUpdatedTurn ?? 0) || 0))
    },
    history,
    recordedCompletedProgramIds: Array.isArray(raw.recordedCompletedProgramIds) ? raw.recordedCompletedProgramIds.map(String).slice(-32) : [],
    recordedResolvedRecoveryIds: Array.isArray(raw.recordedResolvedRecoveryIds) ? raw.recordedResolvedRecoveryIds.map(String).slice(-32) : []
  };
}

export interface StateCapacityProgramInput {
  id: string;
  kind?: MegaprojectKind | string;
  title: string;
  subjectType: 'megaproject' | 'infrastructure_program' | 'national_priority_response' | 'recovery' | 'capability_scale' | 'regional_transformation';
  status: 'proposed' | 'committed' | 'active' | 'under_construction' | 'suspended' | 'stalled' | 'completed' | 'abandoned';
  regionIds: string[];
  systemsInvolved: string[];
  stageIndex?: number;
  totalStages?: number;
  completedStages?: number;
  capitalCost?: number;
  remainingCost?: number;
  deliveryApproach?: NationalDeliveryApproach;
  isOrdinaryLocalAction?: boolean;
}

export interface StateCapacityCrisisInput {
  id: string;
  title: string;
  severity: 'minor' | 'moderate' | 'major' | 'critical';
  status: 'active' | 'recovering' | 'resolved' | 'failed';
  regionIds: string[];
  domainsAffected: string[];
}

export interface StateCapacityStakeholderInput {
  factionId: string;
  name: string;
  regionIds: string[];
  isPublicInstitution: boolean;
  influence: number;
  standingWithViewer: number;
  supportTopics: string[];
  opposeTopics: string[];
  activeRequests: number;
  relevantActiveProjectCount: number;
}

export interface StateCapacitySystemInputs {
  turn: number;
  viewerId?: string;
  programs: StateCapacityProgramInput[];
  crises: StateCapacityCrisisInput[];
  stakeholders: StateCapacityStakeholderInput[];
  publicStability?: {
    nationalScore: number;
    regionalScores: Record<string, number>;
  } | null;
  /** Team Governance mode is accepted ONLY to verify Invariant A / Test 10 (never influences National State Capacity). */
  teamGovernanceMode?: string | null;
  teamProposalsPassedCount?: number;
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
  deliveryApproachOverrides?: Record<string, NationalDeliveryApproach>;
}

export function stateCapacityInputHash(inputs: StateCapacitySystemInputs, persisted?: StateCapacityPersisted | null): string {
  const progSig = (inputs.programs || [])
    .filter(p => !p.isOrdinaryLocalAction)
    .map(p => `${p.id}:${p.status}:${p.completedStages || 0}/${p.totalStages || 1}:${(p.regionIds || []).join(',')}:${p.deliveryApproach || persisted?.deliveryApproaches?.[p.id] || 'central_coordination'}`)
    .sort()
    .join('|');
  const mpSig = inputs.megaprojects?.programs
    ? (Object.values(inputs.megaprojects.programs) as any[])
        .map((p: any) => {
          const stStr = Array.isArray(p.stages)
            ? p.stages.map((s: any) => `${s.id}:${s.status}`).join(',')
            : Object.values(p.stageProgress || {}).map((s: any) => `${s.stageId}:${s.status}`).join(',');
          return `${p.id}:${p.abandoned ? 'ab' : p.suspended || p.status === 'suspended' ? 'su' : 'ac'}:${stStr}:${persisted?.deliveryApproaches?.[p.id] || persisted?.deliveryApproaches?.[p.kind] || 'central'}`;
        })
        .sort()
        .join('|')
    : '';
  const crisisSig = (inputs.crises || [])
    .map(c => `${c.id}:${c.status}:${c.severity}:${(c.regionIds || []).join(',')}`)
    .sort()
    .join('|');
  const stabSig = inputs.publicStability ? `${Math.round(inputs.publicStability.nationalScore)}` : 'na';
  const nsSig = inputs.nationalSystems ? `${inputs.nationalSystems.revision}:${inputs.nationalSystems.bottlenecks.length}:${inputs.nationalSystems.dependencies.length}` : 'na';
  const scSig = inputs.industries ? `${inputs.industries.revision}:${inputs.industries.bottlenecks.length}:${inputs.industries.dependencies.length}` : 'na';
  const inSig = inputs.infraNetworks ? `${inputs.infraNetworks.revision}:${inputs.infraNetworks.networks.map(n => `${n.id}:${n.maturity}:${n.condition}`).join(',')}` : 'na';
  const ndSig = inputs.nationalDevelopment ? `${inputs.nationalDevelopment.primaryDirection || 'none'}:${inputs.nationalDevelopment.confidenceBand}` : 'na';
  const icSig = inputs.innovation ? (Object.values(inputs.innovation.capabilities || {}) as any[]).map((c: any) => `${c.id}:${c.maturity}`).sort().join(',') : 'na';
  const srSig = inputs.systemicRisk ? `${inputs.systemicRisk.revision}:${inputs.systemicRisk.activeStressChains.length}:${inputs.systemicRisk.recovery.map(r => `${r.id}:${r.status}`).join(',')}` : 'na';
  const npSig = inputs.nationalPriorities ? `${inputs.nationalPriorities.revision}:${inputs.nationalPriorities.active.map(a => `${a.definitionId}:${a.urgency}`).join(',')}` : 'na';
  const egSig = inputs.economicGeography ? `${inputs.economicGeography.revision}:${inputs.economicGeography.concentration.band}:${inputs.economicGeography.clusters.length}` : 'na';
  const capAny = inputs.strategicCapital as any;
  const capPos = capAny?.position || (capAny?.capitalPositions && capAny?.primaryActorId ? capAny.capitalPositions[capAny.primaryActorId] : null);
  const capSig = capPos ? `${capPos.flexibilityBand || capPos.flexibility || 'balanced'}:${Math.round(Number(capPos.deployableCapital ?? capPos.discretionaryCapital ?? 0) / 1000)}` : 'na';
  const wfAny = inputs.workforce as any;
  const wfBand = wfAny?.nationalPressureBand || wfAny?.nationalSummary?.overallPressureBand || 'balanced';
  const wfSig = wfAny ? `${wfBand}:${wfAny.domains?.engineering?.pressureBand || 'ok'}:${wfAny.domains?.construction?.pressureBand || 'ok'}` : 'na';
  const stSig = (inputs.stakeholders || []).map(s => `${s.factionId}:${Math.round(s.standingWithViewer)}:${s.opposeTopics.length}:${s.relevantActiveProjectCount}`).sort().join('|');
  const adaptSig = persisted ? `${persisted.adaptation.learnedCapabilities.length}:${persisted.adaptation.successfulResponses.length}:${Object.entries(persisted.deliveryApproaches || {}).map(([k, v]) => `${k}=${v}`).sort().join(',')}` : 'init';
  // NOTE: `teamGovernanceMode` and `teamProposalsPassedCount` are intentionally EXCLUDED from the hash so Team Governance changes never trigger National State Capacity drift.
  return `v1011:${inputs.turn}:p[${progSig}]:mp[${mpSig}]:cr[${crisisSig}]:st[${stabSig}]:ns[${nsSig}]:sc[${scSig}]:in[${inSig}]:nd[${ndSig}]:ic[${icSig}]:sr[${srSig}]:np[${npSig}]:eg[${egSig}]:cap[${capSig}]:wf[${wfSig}]:fk[${stSig}]:ad[${adaptSig}]`;
}

export function buildStateCapacityInputs(raw: {
  turn: number;
  viewerId?: string;
  gameState?: any;
  gameSettings?: any;
  player?: any;
  publicStability?: PublicStabilityState | null;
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
  persisted?: StateCapacityPersisted | null;
}): StateCapacitySystemInputs {
  const turn = Math.max(1, Math.floor(Number(raw.turn ?? raw.gameState?.day ?? 1) || 1));
  const viewerId = String(raw.viewerId || raw.player?.id || 'player');
  const programs: StateCapacityProgramInput[] = [];
  const seenProgramIds = new Set<string>();

  // 1. V10.3 Megaprojects (strongest regular source of state-capacity load)
  const mpPrograms: any[] = raw.megaprojects?.programs ? Object.values(raw.megaprojects.programs) : [];
  for (const mp of mpPrograms) {
    if (!mp || !MEGAPROJECT_DEF_BY_KIND[mp.kind as MegaprojectKind]) continue;
    const def = MEGAPROJECT_DEF_BY_KIND[mp.kind as MegaprojectKind];
    const stages = megaprojectStageView(mp);
    const completedStages = stages.filter(s => s.status === 'completed').length;
    const allDone = completedStages >= stages.length && stages.length > 0;
    const hasContributions = Object.values(mp.contributorTotals || {}).some((v: any) => Number(typeof v === 'object' ? v?.capital : v) > 0);
    const anyActiveStage = stages.some((s: any) => s.status === 'in_progress' || s.status === 'active' || s.status === 'completed' || Number(s.progressCapital || 0) > 0);
    const status: StateCapacityProgramInput['status'] = mp.abandoned
      ? 'abandoned'
      : allDone
      ? 'completed'
      : mp.suspended || mp.status === 'suspended'
      ? 'suspended'
      : hasContributions || anyActiveStage || mp.committedTurn !== null
      ? 'active'
      : 'proposed';
    const totalCost = stages.reduce((s, st) => s + (st.requiredCapital || 0), 0);
    const funded = stages.reduce((s, st: any) => s + (st.progressCapital ?? st.committedCapital ?? 0), 0);
    const approach =
      raw.persisted?.deliveryApproaches?.[mp.id] ||
      raw.persisted?.deliveryApproaches?.[mp.kind] ||
      'central_coordination';
    seenProgramIds.add(mp.id);
    programs.push({
      id: mp.id,
      kind: mp.kind,
      title: def.title,
      subjectType: 'megaproject',
      status,
      regionIds: (def.regionIds || []).filter(r => V1011_VALID_REGIONS.has(r)),
      systemsInvolved: (def as any).primaryNetworks ? (def as any).primaryNetworks.map(String) : (def as any).primaryNetwork ? [String((def as any).primaryNetwork)] : ['freight', 'energy', 'infrastructure'],
      stageIndex: stages.findIndex(s => s.status !== 'completed'),
      totalStages: stages.length,
      completedStages,
      capitalCost: totalCost,
      remainingCost: Math.max(0, totalCost - funded),
      deliveryApproach: approach
    });
  }

  // 2. Canonical Infrastructure Projects (only multi-region or major strategic infrastructure; single-region ordinary actions stay light/zero)
  const rawProjects: any[] = Array.isArray(raw.gameState?.infrastructureProjects)
    ? raw.gameState.infrastructureProjects
    : raw.gameState?.infrastructureProjects && typeof raw.gameState.infrastructureProjects === 'object'
    ? Object.values(raw.gameState.infrastructureProjects)
    : [];

  for (const p of rawProjects) {
    if (!p || typeof p.id !== 'string' || seenProgramIds.has(p.id)) continue;
    const stRaw = String(p.status || 'unlocked').toLowerCase();
    const invested = Number(p.totalInvestedMoney ?? p.investedCash ?? 0) || 0;
    const totalCost = Number(p.totalCost ?? p.cost ?? 0) || 0;
    const laborDone = Number(p.currentLaborTurnsCompleted ?? 0) || 0;
    const isCompleted = stRaw === 'active' || stRaw === 'completed' || stRaw === 'operational';
    const isUnderway = !isCompleted && (stRaw === 'in_progress' || stRaw === 'under_construction' || stRaw === 'building' || invested > 0 || laborDone > 0);
    if (!isUnderway && !isCompleted) continue;

    const regs = Array.isArray(p.regionIds)
      ? p.regionIds.filter((r: any) => V1011_VALID_REGIONS.has(String(r)))
      : p.regionId && V1011_VALID_REGIONS.has(String(p.regionId))
      ? [String(p.regionId)]
      : p.stateCode && V1011_VALID_REGIONS.has(String(p.stateCode))
      ? [String(p.stateCode)]
      : ['NSW'];

    const pType = String(p.projectType || '').toLowerCase();
    const systems: string[] = [];
    if (/rail|freight|port|corridor|logistics/.test(pType)) systems.push('freight', 'trade');
    if (/energy|grid|solar|hydro|hydrogen|power/.test(pType)) systems.push('energy');
    if (/water|desal|irrigation/.test(pType)) systems.push('water');
    if (/ai|digital|compute|cyber|telecom/.test(pType)) systems.push('digital', 'research');
    if (/manufactur|industrial|refin|process/.test(pType)) systems.push('manufacturing');
    if (!systems.length) systems.push('infrastructure');

    const isMajorMultiSystem = regs.length >= 2 || systems.length >= 2 || Number(p.requiredDevTier || 1) >= 3;
    seenProgramIds.add(p.id);
    programs.push({
      id: p.id,
      title: String(p.title || p.name || p.id),
      subjectType: 'infrastructure_program',
      status: isCompleted ? 'completed' : 'active',
      regionIds: regs,
      systemsInvolved: systems,
      capitalCost: totalCost,
      remainingCost: Math.max(0, totalCost - invested),
      isOrdinaryLocalAction: !isMajorMultiSystem && regs.length <= 1
    });
  }

  // 3. Crisis chains & V10.6 recoveries
  const crises: StateCapacityCrisisInput[] = [];
  const rawCrises: any[] = Array.isArray(raw.gameState?.crisisChainState?.activeCrisisChains)
    ? raw.gameState.crisisChainState.activeCrisisChains
    : [];
  for (const c of rawCrises) {
    if (!c || typeof c.id !== 'string') continue;
    const st = String(c.status || 'active').toLowerCase();
    // V11.1: the four dormant preset chains counted as four major emergencies, all in QLD. An older match keeps that count: this system sends events into its world, and its rival weighs projects with the result.
    const v111 = isV111Match(raw.gameState);
    if (v111 && st !== 'resolved' && st !== 'failed' && !v111CrisisIsLive(c, raw.gameSettings)) continue;
    const reg = v111 ? v111CrisisRegions(c, V1011_VALID_REGIONS) : c.targetRegion && V1011_VALID_REGIONS.has(String(c.targetRegion)) ? [String(c.targetRegion)] : ['QLD'];
    crises.push({
      id: String(c.id),
      title: String(c.title || c.name || c.id),
      severity: c.severity === 'critical' || Number(c.currentStageIndex || 0) >= 2 ? 'critical' : 'major',
      status: st === 'resolved' ? 'resolved' : st === 'failed' ? 'failed' : 'active',
      regionIds: reg,
      domainsAffected: ['emergency_response', 'infrastructure_delivery']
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
        : [];
      const isResolved = rec.status === 'recovered';
      crises.push({
        id: `recovery:${rec.id}`,
        title: rec.label || `Recovery (${recRegs.join(', ')})`,
        severity: String(rec.status) === 'stalled' ? 'critical' : rec.status === 'recovering' || rec.status === 'stabilizing' ? 'major' : 'moderate',
        status: isResolved ? 'resolved' : 'recovering',
        regionIds: recRegs.filter(r => V1011_VALID_REGIONS.has(r)),
        domainsAffected: [String(rec.domain || 'infrastructure')]
      });
    }
  }

  // 4. Regional Factions & Public Institutions (`federal_infrastructure_office`, `csiro_ai_directorate`, `qld_port_authority`, etc.)
  const stakeholders: StateCapacityStakeholderInput[] = [];
  if (raw.regionalFactions?.factions) {
    for (const [fid, fState] of Object.entries(raw.regionalFactions.factions)) {
      const def: any = (RF_DEF_BY_ID as any)[fid];
      const fAny: any = fState;
      if (!def || !fAny) continue;
      const rel = fAny.relations?.[viewerId] || fAny.standingByActor?.[viewerId] || { score: fAny.standing ?? 0, stance: 'neutral' };
      const isPublic = def.category === 'public_institution' || fid === 'federal_infrastructure_office' || fid === 'csiro_ai_directorate' || fid === 'qld_port_authority';
      const homeRegs: string[] = Array.isArray(def.homeRegions) ? def.homeRegions : [];
      const relActiveCount = programs.filter(
        p => (p.status === 'active' || p.status === 'under_construction') && p.regionIds.some(r => homeRegs.includes(r))
      ).length;
      stakeholders.push({
        factionId: fid,
        name: String(def.name || fid),
        regionIds: homeRegs.filter(r => V1011_VALID_REGIONS.has(r)),
        isPublicInstitution: isPublic,
        influence: Number(fAny.influence ?? def.baseInfluence ?? 50) || 50,
        standingWithViewer: Number(typeof rel === 'number' ? rel : rel?.score ?? 0) || 0,
        supportTopics: [...(def.interests?.sectors || def.preferredProjectTypes || []), ...(def.interests?.needs || [])],
        opposeTopics: [...(def.interests?.dislikes || def.dislikedProjectTypes || [])],
        activeRequests: (raw.regionalFactions.requests || []).filter((rq: any) => rq.factionId === fid && rq.status === 'open').length,
        relevantActiveProjectCount: relActiveCount
      });
    }
  }

  // 5. Public Stability (read-only context)
  const ps = raw.publicStability || (raw.gameState?.publicStabilityState as PublicStabilityState | undefined) || null;
  const publicStability = ps
    ? {
        nationalScore: Number(ps.nationalStability ?? 75) || 75,
        regionalScores: Object.fromEntries(
          Object.entries(ps.regionalStability || {}).map(([k, v]: [string, any]) => [k, typeof v === 'number' ? v : Number(v?.score ?? 75) || 75])
        )
      }
    : null;

  return {
    turn,
    viewerId,
    programs,
    crises,
    stakeholders,
    publicStability,
    teamGovernanceMode: raw.gameState?.teamOperatingSystem?.governanceMode ?? null,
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
    deliveryApproachOverrides: raw.persisted?.deliveryApproaches
  };
}

function v1011ClassifyMaturityBand(
  capacity: number,
  prev?: InstitutionalMaturityBand
): InstitutionalMaturityBand {
  const thresholds: Array<{ band: InstitutionalMaturityBand; min: number }> = [
    { band: 'highly_capable', min: 84 },
    { band: 'advanced', min: 70 },
    { band: 'capable', min: 55 },
    { band: 'developing', min: 40 },
    { band: 'limited', min: 0 }
  ];
  let rawBand: InstitutionalMaturityBand = 'limited';
  for (const t of thresholds) {
    if (capacity >= t.min) {
      rawBand = t.band;
      break;
    }
  }
  if (!prev || prev === rawBand) return rawBand;
  const db = V1011_LIMITS.maturityHysteresisDeadband;
  const prevRank = INSTITUTIONAL_MATURITY_RANK[prev];
  const rawRank = INSTITUTIONAL_MATURITY_RANK[rawBand];
  if (prevRank - rawRank === 1) {
    const boundary =
      prevRank === 4 ? 84 :
      prevRank === 3 ? 70 :
      prevRank === 2 ? 55 : 40;
    if (boundary - capacity <= db) return prev;
  }
  return rawBand;
}

export function v1011ClassifyPressureBand(
  load: number,
  capacity: number,
  resilience: number,
  prev?: StateCapacityPressureBand
): StateCapacityPressureBand {
  const effectiveLoad = Math.max(0, load - resilience * 0.15);
  const effCap = Math.max(25, capacity);
  const ratio = effectiveLoad / effCap;
  const bounds: Array<{ band: StateCapacityPressureBand; min: number }> = [
    { band: 'critical', min: 1.32 },
    { band: 'overloaded', min: 1.08 },
    { band: 'strained', min: 0.86 },
    { band: 'busy', min: 0.64 },
    { band: 'healthy', min: 0.32 },
    { band: 'underused', min: 0 }
  ];
  let rawBand: StateCapacityPressureBand = 'underused';
  for (const b of bounds) {
    if (ratio >= b.min) {
      rawBand = b.band;
      break;
    }
  }
  if (!prev || prev === rawBand) return rawBand;
  const db = V1011_LIMITS.pressureHysteresisDeadband;
  const prevRank = STATE_CAPACITY_PRESSURE_RANK[prev];
  const rawRank = STATE_CAPACITY_PRESSURE_RANK[rawBand];
  if (prevRank - rawRank === 1) {
    const threshold =
      prevRank === 5 ? 1.32 :
      prevRank === 4 ? 1.08 :
      prevRank === 3 ? 0.86 :
      prevRank === 2 ? 0.64 : 0.32;
    if (threshold - ratio <= db) return prev;
  }
  return rawBand;
}

export function setProgramDeliveryApproach(
  persisted: StateCapacityPersisted | null | undefined,
  programId: string,
  approach: NationalDeliveryApproach,
  turn = 1
): StateCapacityPersisted {
  const base = sanitizeStateCapacityPersisted(persisted) || createInitialStateCapacityPersisted(turn);
  if (!programId || !NATIONAL_DELIVERY_APPROACHES.includes(approach)) return base;
  const nextApproaches = { ...base.deliveryApproaches, [programId]: approach };
  const entry: StateCapacityHistoryEntry = {
    id: `ag_da_${turn}_${programId}_${approach}`,
    turn,
    kind: 'delivery_approach_selected',
    domain: approach === 'regional_delegation' ? 'interregional_coordination' : approach === 'network_partnership' ? 'oversight' : 'national_coordination',
    subjectId: programId,
    significance: 'minor',
    text: `Delivery approach for ${programId} set to ${NATIONAL_DELIVERY_APPROACH_LABEL[approach]}.`,
    regionIds: []
  };
  return {
    ...base,
    revision: base.revision + 1,
    lastUpdatedTurn: turn,
    deliveryApproaches: nextApproaches,
    history: [...base.history, entry].slice(-V1011_LIMITS.maxHistoryEntries)
  };
}

export function computeNationalStateCapacity(
  inputs: StateCapacitySystemInputs,
  persistedRaw?: StateCapacityPersisted | null
): {
  state: NationalStateCapacityState;
  persisted: StateCapacityPersisted;
  events: StateCapacityHistoryEntry[];
} {
  const turn = Math.max(1, Math.floor(Number(inputs.turn) || 1));
  const isInitialHydration = !persistedRaw;
  const prevPersisted = sanitizeStateCapacityPersisted(persistedRaw) || createInitialStateCapacityPersisted(turn);
  const hash = stateCapacityInputHash(inputs, prevPersisted);

  const deliveryApproaches: Record<string, NationalDeliveryApproach> = {
    ...prevPersisted.deliveryApproaches,
    ...(inputs.deliveryApproachOverrides || {})
  };

  // ---- 1. Institutional Learning & Adaptation from actual structural completions ----
  const nextLearned: InstitutionalLearningSignal[] = [...prevPersisted.adaptation.learnedCapabilities];
  const nextSuccesses: InstitutionalSuccessRecord[] = [...prevPersisted.adaptation.successfulResponses];
  const recordedPrograms = new Set<string>(prevPersisted.recordedCompletedProgramIds || []);
  const recordedRecoveries = new Set<string>(prevPersisted.recordedResolvedRecoveryIds || []);
  const events: StateCapacityHistoryEntry[] = [];

  const recordLearning = (
    capabilityId: InstitutionalCapabilityId,
    domain: StateCapacityDomain,
    sourceId: string,
    sourceKind: InstitutionalLearningSignal['sourceKind'],
    baseGain: number,
    summary: string
  ) => {
    const existingForDomain = nextLearned.filter(l => l.domain === domain);
    const currentDomainGain = existingForDomain.reduce((s, l) => s + l.effectiveGain, 0);
    if (currentDomainGain >= V1011_LIMITS.maxLearningGainPerDomain) return;
    const priorCount = nextLearned.filter(l => l.capabilityId === capabilityId).length;
    // Diminishing returns: repeated completions yield smaller marginal gains and never scale infinitely.
    const diminished = v1011Round(baseGain / (1 + 0.55 * priorCount), 2);
    const effectiveGain = v1011Round(
      Math.min(diminished, V1011_LIMITS.maxLearningGainPerDomain - currentDomainGain),
      2
    );
    if (effectiveGain <= 0.1) return;
    nextLearned.push({
      id: `learn_${turn}_${capabilityId}_${sourceId}`,
      capabilityId,
      domain,
      sourceId,
      sourceKind,
      rawCount: priorCount + 1,
      effectiveGain,
      turn,
      summary
    });
  };

  for (const prog of inputs.programs || []) {
    if (prog.status !== 'completed' || prog.isOrdinaryLocalAction) continue;
    if (recordedPrograms.has(prog.id)) continue;
    // Only genuinely complex or multi-region/megaproject completions drive national institutional learning
    const isComplex = prog.subjectType === 'megaproject' || (prog.regionIds || []).length >= 2 || (prog.systemsInvolved || []).length >= 2;
    if (!isComplex) continue;
    recordedPrograms.add(prog.id);

    const domainsStrengthened: StateCapacityDomain[] = ['infrastructure_delivery'];
    const capsStrengthened: InstitutionalCapabilityId[] = ['infrastructure_planning'];

    recordLearning(
      'infrastructure_planning',
      'infrastructure_delivery',
      prog.id,
      'megaproject_completed',
      4.5,
      `Delivered ${prog.title}`
    );

    if ((prog.regionIds || []).length >= 2 || prog.subjectType === 'megaproject') {
      domainsStrengthened.push('interregional_coordination', 'national_coordination');
      capsStrengthened.push('interregional_delivery', 'national_project_coordination');
      recordLearning(
        'interregional_delivery',
        'interregional_coordination',
        prog.id,
        'megaproject_completed',
        4.2,
        `Coordinated multi-region delivery of ${prog.title}`
      );
      recordLearning(
        'national_project_coordination',
        'national_coordination',
        prog.id,
        'megaproject_completed',
        3.8,
        `Completed national program ${prog.title}`
      );
    }

    if ((prog.systemsInvolved || []).some(s => /digital|ai|compute|research/.test(s)) || prog.kind === 'australian_ai_compute_network') {
      domainsStrengthened.push('innovation_coordination');
      capsStrengthened.push('innovation_coordination', 'digital_administration');
      recordLearning(
        'innovation_coordination',
        'innovation_coordination',
        prog.id,
        'megaproject_completed',
        3.6,
        `Scaled innovation program ${prog.title}`
      );
    }

    nextSuccesses.push({
      id: `succ_${turn}_${prog.id}`,
      subjectId: prog.id,
      subjectType: prog.subjectType === 'megaproject' ? 'megaproject' : 'infrastructure_network',
      domainsStrengthened,
      capabilitiesStrengthened: capsStrengthened,
      turn,
      regionIds: prog.regionIds || [],
      summary: `${prog.title} completed across ${(prog.regionIds || []).join(', ') || 'Australia'}.`
    });

    if (!isInitialHydration) {
      events.push({
        id: `ag_ev_${turn}_prog_${prog.id}`,
        turn,
        kind: 'program_coordination_completed',
        domain: 'infrastructure_delivery',
        subjectId: prog.id,
        significance: prog.subjectType === 'megaproject' ? 'major' : 'meaningful',
        text: `${prog.title} completed, freeing national coordination capacity and strengthening delivery experience.`,
        regionIds: prog.regionIds || []
      });
    }
  }

  // Crisis / Recovery completions (Parts 122–123: crisis alone gives NO buff; only actual resolved recovery does)
  for (const cr of inputs.crises || []) {
    if (cr.status !== 'resolved') continue;
    if (recordedRecoveries.has(cr.id)) continue;
    recordedRecoveries.add(cr.id);
    recordLearning(
      'emergency_coordination',
      'emergency_response',
      cr.id,
      'crisis_recovered',
      4.0,
      `Successfully coordinated recovery for ${cr.title}`
    );
    recordLearning(
      'adaptive_recovery',
      'institutional_adaptation',
      cr.id,
      'crisis_recovered',
      3.8,
      `Institutional adaptation after resolving ${cr.title}`
    );
    nextSuccesses.push({
      id: `succ_rec_${turn}_${cr.id}`,
      subjectId: cr.id,
      subjectType: 'recovery',
      domainsStrengthened: ['emergency_response', 'institutional_adaptation'],
      capabilitiesStrengthened: ['emergency_coordination', 'adaptive_recovery'],
      turn,
      regionIds: cr.regionIds || [],
      summary: `Resolved ${cr.title} and restored affected regional systems.`
    });
  }

  // ---- 2. Compute Domain Capacities & Evidence ----
  const domainCapacity: Record<StateCapacityDomain, number> = { ...V1011_DOMAIN_BASE_CAPACITY };
  const domainResilience: Record<StateCapacityDomain, number> = {
    national_coordination: 50,
    interregional_coordination: 48,
    infrastructure_delivery: 52,
    economic_administration: 50,
    emergency_response: 50,
    innovation_coordination: 46,
    oversight: 48,
    institutional_adaptation: 50
  };
  const domainEvidence: Record<StateCapacityDomain, StateCapacityEvidence[]> = {
    national_coordination: [],
    interregional_coordination: [],
    infrastructure_delivery: [],
    economic_administration: [],
    emergency_response: [],
    innovation_coordination: [],
    oversight: [],
    institutional_adaptation: []
  };

  const pushEv = (
    domain: StateCapacityDomain,
    sourceSystem: string,
    sourceId: string,
    factor: string,
    contribution: number,
    regionIds: string[] = []
  ) => {
    if (Math.abs(contribution) < 0.2) return;
    domainEvidence[domain].push({
      id: `ev_${turn}_${domain}_${sourceSystem}_${sourceId}_${domainEvidence[domain].length}`,
      sourceSystem,
      sourceId,
      domain,
      factor,
      contribution: v1011Round(contribution, 1),
      regionIds: regionIds.filter(r => V1011_VALID_REGIONS.has(r)),
      turn,
      visibility: 'public'
    });
  };

  // Baseline evidence
  for (const d of STATE_CAPACITY_DOMAINS) {
    pushEv(d, 'state_capacity', `base_${d}`, `Baseline ${STATE_CAPACITY_DOMAIN_LABEL[d].toLowerCase()} institutional framework`, V1011_DOMAIN_BASE_CAPACITY[d]);
  }

  // Learning contributions per domain
  for (const d of STATE_CAPACITY_DOMAINS) {
    const gain = Math.min(
      V1011_LIMITS.maxLearningGainPerDomain,
      nextLearned.filter(l => l.domain === d).reduce((s, l) => s + l.effectiveGain, 0)
    );
    if (gain > 0) {
      domainCapacity[d] += gain;
      domainResilience[d] += gain * 0.6;
      pushEv(d, 'institutional_learning', `learned_${d}`, `Accumulated institutional delivery experience`, gain);
    }
  }

  // V10.0 National Systems maturity
  if (inputs.nationalSystems?.national) {
    // V9.6 fix: NationalSystemsSummary also carries resilience fields and strongest/weakestSystem (null on a calm day),
    // so iterate the network keys instead of Object.values — the old form threw on day 1 and white-screened the match.
    const natSummary = inputs.nationalSystems.national;
    const nets = NATIONAL_NETWORKS.map(k => natSummary[k]).filter(n => Boolean(n) && typeof n === 'object');
    const healthyCount = nets.filter(n => n.condition === 'healthy' || n.condition === 'surplus').length;
    if (healthyCount >= 3) {
      const bonus = Math.min(6, healthyCount * 1.2);
      domainCapacity.national_coordination += bonus;
      domainCapacity.interregional_coordination += bonus * 0.9;
      domainResilience.national_coordination += 4;
      pushEv('national_coordination', 'national_systems', 'v100_networks', `${healthyCount} healthy national networks`, bonus);
      pushEv('interregional_coordination', 'national_systems', 'v100_networks', `Mature national network backbone`, bonus * 0.9);
    }
  }

  // V10.2 Strategic Infrastructure Networks
  if (inputs.infraNetworks?.networks) {
    const integratedNets = inputs.infraNetworks.networks.filter(
      (n: any) => (n.maturity === 'integrated' || n.maturity === 'national' || n.maturity === 'national_backbone' || n.maturity === 'connected') && n.condition !== 'fragmented' && n.condition !== 'disrupted'
    );
    if (integratedNets.length > 0) {
      const delivBonus = Math.min(8, integratedNets.length * 2.5);
      const interBonus = Math.min(7, integratedNets.length * 2.2);
      const regs = Array.from(new Set(integratedNets.flatMap((n: any) => n.memberRegionIds || []))) as string[];
      domainCapacity.infrastructure_delivery += delivBonus;
      domainCapacity.interregional_coordination += interBonus;
      domainResilience.infrastructure_delivery += 5;
      pushEv('infrastructure_delivery', 'infrastructure_networks', 'v102_integrated', `${integratedNets.length} integrated infrastructure corridor(s)`, delivBonus, regs);
      pushEv('interregional_coordination', 'infrastructure_networks', 'v102_integrated', `Cross-regional corridor integration`, interBonus, regs);
    }
  }

  // V10.5 Innovation & Capabilities (Parts 61–62: bounded support; AI Compute never creates magical +50% government)
  if (inputs.innovation?.capabilities) {
    const caps: any = inputs.innovation.capabilities;
    const isOp = (id: string) => {
      const m = caps[id]?.maturity;
      return m === 'operational' || m === 'scaled' || m === 'nationally_integrated';
    };
    if (isOp('advanced_logistics')) {
      domainCapacity.infrastructure_delivery += 4.5;
      domainCapacity.interregional_coordination += 4.0;
      const logRegs: string[] = caps.advanced_logistics?.operationalRegionIds || caps.advanced_logistics?.regionIds || [];
      pushEv('infrastructure_delivery', 'innovation', 'advanced_logistics', 'Advanced Logistics capability operational', 4.5, logRegs);
      pushEv('interregional_coordination', 'innovation', 'advanced_logistics', 'Advanced Logistics routing coordination', 4.0, logRegs);
    }
    if (isOp('ai_compute_infrastructure')) {
      // Strictly bounded digital administration support (+4 max, never magical AI government)
      domainCapacity.economic_administration += 4.0;
      domainCapacity.national_coordination += 2.5;
      const aiRegs: string[] = caps.ai_compute_infrastructure?.operationalRegionIds || caps.ai_compute_infrastructure?.regionIds || [];
      pushEv('economic_administration', 'innovation', 'ai_compute_infrastructure', 'Digital administrative systems support (bounded)', 4.0, aiRegs);
      pushEv('national_coordination', 'innovation', 'ai_compute_infrastructure', 'Digital telemetry & planning support', 2.5, aiRegs);
    }
    if (isOp('research_commercialization')) {
      domainCapacity.innovation_coordination += 6.0;
      domainCapacity.institutional_adaptation += 3.5;
      const resRegs: string[] = caps.research_commercialization?.operationalRegionIds || caps.research_commercialization?.regionIds || [];
      pushEv('innovation_coordination', 'innovation', 'research_commercialization', 'Research commercialization institutions active', 6.0, resRegs);
    }
    if (isOp('grid_scale_storage') || isOp('advanced_water_systems')) {
      domainCapacity.emergency_response += 3.5;
      domainResilience.emergency_response += 5.0;
      pushEv('emergency_response', 'innovation', 'utility_buffers', 'Grid/water buffer capabilities support emergency response', 3.5);
    }
  }

  // V10.10 Workforce depth (reads structural depth without duplicating workforce math)
  if (inputs.workforce?.domains) {
    const wf: any = inputs.workforce.domains;
    const engDepth = wf.engineering?.specialistDepth ?? wf.engineering?.structuralDepth ?? 55;
    const conDepth = wf.construction?.specialistDepth ?? wf.construction?.structuralDepth ?? 55;
    const digDepth = wf.digital?.specialistDepth ?? wf.digital?.structuralDepth ?? 50;
    const resDepth = wf.research?.specialistDepth ?? wf.research?.structuralDepth ?? 50;
    const logDepth = wf.logistics?.specialistDepth ?? wf.logistics?.structuralDepth ?? 55;
    if (engDepth >= 62) {
      const b = Math.min(6, (engDepth - 55) * 0.22);
      domainCapacity.infrastructure_delivery += b;
      pushEv('infrastructure_delivery', 'workforce', 'wf_engineering', 'Experienced engineering human-capital base', b);
    }
    if (conDepth >= 62) {
      const b = Math.min(4.5, (conDepth - 55) * 0.18);
      domainCapacity.infrastructure_delivery += b;
      pushEv('infrastructure_delivery', 'workforce', 'wf_construction', 'Strong construction delivery workforce', b);
    }
    if (digDepth >= 60) {
      const b = Math.min(4.5, (digDepth - 52) * 0.2);
      domainCapacity.economic_administration += b;
      pushEv('economic_administration', 'workforce', 'wf_digital', 'Skilled digital workforce', b);
    }
    if (resDepth >= 60) {
      const b = Math.min(5, (resDepth - 52) * 0.22);
      domainCapacity.innovation_coordination += b;
      pushEv('innovation_coordination', 'workforce', 'wf_research', 'Deep research talent pool', b);
    }
    if (logDepth >= 60) {
      const b = Math.min(4.5, (logDepth - 52) * 0.2);
      domainCapacity.interregional_coordination += b;
      domainCapacity.emergency_response += b * 0.7;
      pushEv('interregional_coordination', 'workforce', 'wf_logistics', 'Logistics coordination workforce', b);
    }
  }

  // Public Institutions (`federal_infrastructure_office`, `csiro_ai_directorate`, `qld_port_authority`)
  // Parts 31–32 & Tests 12–13: Merely existing with 0 active projects and 0 standing gives NO free capacity bonus.
  for (const st of inputs.stakeholders || []) {
    if (!st.isPublicInstitution) continue;
    const hasActiveRelevance = st.relevantActiveProjectCount > 0 || st.standingWithViewer >= 12 || st.activeRequests > 0;
    if (!hasActiveRelevance) continue;
    const relevanceScale = Math.min(1, (st.relevantActiveProjectCount * 0.35) + Math.max(0, st.standingWithViewer) / 60 + (st.influence / 120));
    const boundedBonus = v1011Round(Math.min(6.5, 2.0 + relevanceScale * 4.5), 1);
    if (st.factionId === 'federal_infrastructure_office') {
      domainCapacity.infrastructure_delivery += boundedBonus;
      domainCapacity.national_coordination += v1011Round(boundedBonus * 0.8, 1);
      domainCapacity.emergency_response += v1011Round(boundedBonus * 0.5, 1);
      pushEv('infrastructure_delivery', 'regional_factions', st.factionId, `${st.name} active project coordination`, boundedBonus, st.regionIds);
      pushEv('national_coordination', 'regional_factions', st.factionId, `${st.name} national corridor alignment`, boundedBonus * 0.8, st.regionIds);
    } else if (st.factionId === 'csiro_ai_directorate') {
      domainCapacity.innovation_coordination += boundedBonus;
      domainCapacity.institutional_adaptation += v1011Round(boundedBonus * 0.6, 1);
      pushEv('innovation_coordination', 'regional_factions', st.factionId, `${st.name} research & capability coordination`, boundedBonus, st.regionIds);
    } else {
      domainCapacity.interregional_coordination += v1011Round(boundedBonus * 0.75, 1);
      pushEv('interregional_coordination', 'regional_factions', st.factionId, `${st.name} regional port/corridor coordination`, boundedBonus * 0.75, st.regionIds);
    }
  }

  // V10.8 Geographic Distribution effect on Resilience (Parts 69–70, Test 26)
  if (inputs.economicGeography) {
    const conc = String(inputs.economicGeography.concentration.band || '');
    if (conc === 'balanced' || conc === 'diversified' || conc === 'dispersed') {
      for (const d of STATE_CAPACITY_DOMAINS) {
        domainResilience[d] += 6;
      }
      domainCapacity.institutional_adaptation += 3.5;
      pushEv('institutional_adaptation', 'economic_geography', 'v108_distributed_resilience', 'Geographically distributed regional centers improve institutional redundancy', 3.5);
    }
  }

  for (const d of STATE_CAPACITY_DOMAINS) {
    domainCapacity[d] = v1011Clamp(v1011Round(domainCapacity[d], 1), 25, 100);
    domainResilience[d] = v1011Clamp(v1011Round(domainResilience[d], 1), 20, 95);
  }

  // ---- 3. Compute Domain Loads, Load Sources & Coordination Pressures ----
  const domainLoad: Record<StateCapacityDomain, number> = {
    national_coordination: 12,
    interregional_coordination: 10,
    infrastructure_delivery: 12,
    economic_administration: 12,
    emergency_response: 10,
    innovation_coordination: 10,
    oversight: 10,
    institutional_adaptation: 10
  };

  const loadSources: StateCapacityLoadSource[] = [];
  const coordinationPressures: CoordinationPressure[] = [];
  const seenProgramLoadIds = new Set<string>();

  let megaprojectLoad = 0;
  let interregionalLoad = 0;
  let emergencyLoad = 0;
  let recoveryLoad = 0;
  let nationalPriorityLoad = 0;
  let complexityLoad = 0;
  let activeProgramCount = 0;
  let highComplexityProgramCount = 0;

  const addLoadSource = (
    id: string,
    sourceSystem: string,
    sourceId: string,
    label: string,
    domain: StateCapacityDomain,
    load: number,
    complexity: StateCapacityLoadSource['complexity'],
    regionIds: string[],
    explanation: string
  ) => {
    const cleanLoad = v1011Round(Math.max(0, load), 1);
    if (cleanLoad < 0.5) return;
    domainLoad[domain] += cleanLoad;
    loadSources.push({
      id,
      sourceSystem,
      sourceId,
      label,
      domain,
      load: cleanLoad,
      complexity,
      regionIds: regionIds.filter(r => V1011_VALID_REGIONS.has(r)),
      explanation
    });
    pushEv(domain, sourceSystem, sourceId, `${label} (${explanation})`, -cleanLoad, regionIds);
  };

  // 3A. Active Programs (Megaprojects & Multi-Region Infrastructure Programs)
  const activePrograms = (inputs.programs || []).filter(
    p => (p.status === 'active' || p.status === 'under_construction' || p.status === 'committed') && !p.isOrdinaryLocalAction
  );

  for (const prog of activePrograms) {
    if (seenProgramLoadIds.has(prog.id)) continue;
    seenProgramLoadIds.add(prog.id);
    activeProgramCount += 1;

    const regs = (prog.regionIds || []).filter(r => V1011_VALID_REGIONS.has(r));
    const sysCount = Math.max(1, (prog.systemsInvolved || []).length);
    const mpKind = (prog.kind && MEGAPROJECT_IMPLEMENTATION_PROFILES[prog.kind as MegaprojectKind])
      ? (prog.kind as MegaprojectKind)
      : MEGAPROJECT_IMPLEMENTATION_PROFILES[prog.id as MegaprojectKind]
      ? (prog.id as MegaprojectKind)
      : null;
    const profile = mpKind ? MEGAPROJECT_IMPLEMENTATION_PROFILES[mpKind] : null;

    // Complexity is derived from regional breadth, system breadth, and megaproject profile — NEVER from cost alone (Part 14, Test 3)
    const regFactor = regs.length >= 5 ? 1.35 : regs.length >= 3 ? 1.18 : regs.length >= 2 ? 1.0 : 0.55;
    const sysFactor = sysCount >= 3 ? 1.25 : sysCount === 2 ? 1.1 : 0.85;
    const baseCoord = profile ? profile.coordinationWeight : Math.round((8 + regs.length * 2.8 + sysCount * 2.5) * regFactor);
    const baseDeliv = profile ? profile.deliveryWeight : Math.round((9 + regs.length * 2.2 + sysCount * 2.2) * sysFactor);
    const baseInter = profile ? profile.interregionalWeight : regs.length >= 2 ? Math.round(6 + regs.length * 3.5 + sysCount * 1.8) : 2;
    const baseStake = profile ? profile.stakeholderWeight : Math.round(5 + regs.length * 1.8 + sysCount * 1.5);
    const baseInnov = profile ? profile.innovationWeight : (prog.systemsInvolved || []).some(s => /digital|ai|compute|research/.test(s)) ? 14 : 3;

    const approach: NationalDeliveryApproach =
      prog.deliveryApproach ||
      deliveryApproaches[prog.id] ||
      (mpKind ? deliveryApproaches[mpKind] : undefined) ||
      'central_coordination';

    // Delivery Approach load distribution (Parts 42–45, Test 24)
    const coordMult = approach === 'central_coordination' ? 1.12 : approach === 'regional_delegation' ? 0.74 : 0.88;
    const interMult = approach === 'central_coordination' ? 0.92 : approach === 'regional_delegation' ? 1.22 : 1.06;
    const delivMult = approach === 'central_coordination' ? 1.0 : approach === 'regional_delegation' ? 1.08 : 0.96;
    const stakeMult = approach === 'network_partnership' ? 1.24 : approach === 'regional_delegation' ? 1.05 : 0.95;

    const coordLoad = v1011Round(baseCoord * coordMult, 1);
    const delivLoad = v1011Round(baseDeliv * delivMult, 1);
    const interLoad = v1011Round(baseInter * interMult, 1);
    const stakeLoad = v1011Round(baseStake * stakeMult * 0.65, 1);

    const complexityTier: StateCapacityLoadSource['complexity'] =
      prog.subjectType === 'megaproject' || regs.length >= 4
        ? 'national'
        : regs.length >= 2 || sysCount >= 2
        ? 'high'
        : 'moderate';

    if (complexityTier === 'national' || complexityTier === 'high') {
      highComplexityProgramCount += 1;
    }

    if (prog.subjectType === 'megaproject') {
      megaprojectLoad += coordLoad + delivLoad * 0.5;
    }
    interregionalLoad += interLoad;
    complexityLoad += coordLoad * 0.6 + interLoad * 0.4;

    addLoadSource(
      `ls_coord_${prog.id}`,
      prog.subjectType === 'megaproject' ? 'megaprojects' : 'infrastructure',
      prog.id,
      prog.title,
      'national_coordination',
      coordLoad,
      complexityTier,
      regs,
      `${prog.title} (${NATIONAL_DELIVERY_APPROACH_LABEL[approach]}, ${regs.length} region(s), ${sysCount} system(s))`
    );
    addLoadSource(
      `ls_deliv_${prog.id}`,
      prog.subjectType === 'megaproject' ? 'megaprojects' : 'infrastructure',
      prog.id,
      prog.title,
      'infrastructure_delivery',
      delivLoad,
      complexityTier,
      regs,
      `Stage & corridor execution for ${prog.title}`
    );
    if (interLoad >= 3) {
      addLoadSource(
        `ls_inter_${prog.id}`,
        prog.subjectType === 'megaproject' ? 'megaprojects' : 'infrastructure',
        prog.id,
        prog.title,
        'interregional_coordination',
        interLoad,
        complexityTier,
        regs,
        `Cross-border alignment across ${regs.join(', ')}`
      );
    }
    if (stakeLoad >= 3) {
      addLoadSource(
        `ls_stake_${prog.id}`,
        prog.subjectType === 'megaproject' ? 'megaprojects' : 'infrastructure',
        prog.id,
        prog.title,
        'oversight',
        stakeLoad,
        complexityTier,
        regs,
        `Multi-stakeholder alignment for ${prog.title}`
      );
    }
    if (baseInnov >= 8) {
      addLoadSource(
        `ls_innov_${prog.id}`,
        prog.subjectType === 'megaproject' ? 'megaprojects' : 'innovation',
        prog.id,
        prog.title,
        'innovation_coordination',
        baseInnov,
        complexityTier,
        regs,
        `Technical & research integration for ${prog.title}`
      );
    }
  }

  // Concurrent program congestion surcharge: running 3+ high-complexity programs simultaneously creates non-linear coordination friction
  if (highComplexityProgramCount >= 2) {
    const overlapPenalty = v1011Round((highComplexityProgramCount - 1) * 6.5, 1);
    const activeIds = activePrograms.map(p => p.id);
    const activeRegs = Array.from(new Set(activePrograms.flatMap(p => p.regionIds || [])));
    complexityLoad += overlapPenalty;
    addLoadSource(
      `ls_concurrent_overlap`,
      'state_capacity',
      'concurrent_programs',
      'Simultaneous Program Congestion',
      'national_coordination',
      overlapPenalty,
      'national',
      activeRegs,
      `${highComplexityProgramCount} high-complexity programs competing for national coordination simultaneously`
    );
    if (highComplexityProgramCount >= 3) {
      addLoadSource(
        `ls_concurrent_interregional`,
        'state_capacity',
        'concurrent_programs',
        'Multi-Corridor Delivery Congestion',
        'interregional_coordination',
        v1011Round((highComplexityProgramCount - 2) * 6.0, 1),
        'national',
        activeRegs,
        `Overlapping multi-region schedules across ${activeRegs.join(', ')}`
      );
    }
    coordinationPressures.push({
      id: `cp_concurrent_${turn}`,
      scope: 'national',
      domain: 'national_coordination',
      regionIds: activeRegs,
      sourceIds: activeIds,
      severity: highComplexityProgramCount >= 4 ? 'critical' : highComplexityProgramCount === 3 ? 'major' : 'meaningful',
      stakeholders: ['federal_infrastructure_office'],
      explanation: `${highComplexityProgramCount} complex programs (${activePrograms.map(p => p.title).slice(0, 4).join(', ')}) are simultaneously drawing on national coordination capacity.`,
      evidence: domainEvidence.national_coordination.slice(-3)
    });
  }

  // 3B. Crisis & Recovery Load (Parts 63–66, 119–121, Tests 6–8)
  for (const cr of inputs.crises || []) {
    if (cr.status === 'resolved') continue;
    const regs = (cr.regionIds || []).filter(r => V1011_VALID_REGIONS.has(r));
    const sevWeight = cr.severity === 'critical' ? 26 : cr.severity === 'major' ? 19 : cr.severity === 'moderate' ? 12 : 7;
    if (cr.status === 'active') {
      emergencyLoad += sevWeight;
      addLoadSource(
        `ls_crisis_${cr.id}`,
        'crisis_engine',
        cr.id,
        cr.title,
        'emergency_response',
        sevWeight,
        cr.severity === 'critical' ? 'national' : 'high',
        regs,
        `Active emergency response for ${cr.title}`
      );
      addLoadSource(
        `ls_crisis_coord_${cr.id}`,
        'crisis_engine',
        cr.id,
        cr.title,
        'national_coordination',
        v1011Round(sevWeight * 0.65, 1),
        'high',
        regs,
        `Emergency coordination competing with normal development during ${cr.title}`
      );
      if (regs.length >= 1) {
        addLoadSource(
          `ls_crisis_inter_${cr.id}`,
          'crisis_engine',
          cr.id,
          cr.title,
          'interregional_coordination',
          v1011Round(sevWeight * 0.55, 1),
          'high',
          regs,
          `Supply & corridor rerouting around ${regs.join(', ')}`
        );
      }
      coordinationPressures.push({
        id: `cp_crisis_${cr.id}`,
        scope: regs.length >= 2 ? 'interregional' : 'regional',
        domain: 'emergency_response',
        regionIds: regs,
        sourceIds: [cr.id],
        severity: cr.severity === 'critical' ? 'critical' : 'major',
        stakeholders: ['federal_infrastructure_office'],
        explanation: `${cr.title} requires immediate emergency response and corridor stabilization in ${regs.join(', ') || 'affected regions'}.`,
        evidence: domainEvidence.emergency_response.slice(-2)
      });
    } else if (cr.status === 'recovering' || cr.status === 'failed') {
      const recLoad = v1011Round(sevWeight * 0.75, 1);
      recoveryLoad += recLoad;
      emergencyLoad += v1011Round(recLoad * 0.6, 1);
      addLoadSource(
        `ls_rec_${cr.id}`,
        'systemic_risk',
        cr.id,
        cr.title,
        'emergency_response',
        recLoad,
        'high',
        regs,
        `Post-crisis recovery coordination for ${cr.title}`
      );
      addLoadSource(
        `ls_rec_deliv_${cr.id}`,
        'systemic_risk',
        cr.id,
        cr.title,
        'infrastructure_delivery',
        v1011Round(recLoad * 0.65, 1),
        'high',
        regs,
        `Infrastructure restoration for ${cr.title}`
      );
      addLoadSource(
        `ls_rec_coord_${cr.id}`,
        'systemic_risk',
        cr.id,
        cr.title,
        'national_coordination',
        v1011Round(recLoad * 0.55, 1),
        'moderate',
        regs,
        `National recovery sequencing for ${cr.title}`
      );
    }
  }

  // 3C. V10.6 Systemic Risk cascades & critical dependencies (Test 29)
  if (inputs.systemicRisk) {
    const critDeps = (inputs.systemicRisk.dependencies || []).filter((d: any) => d.importance === 'critical');
    const activeChains = inputs.systemicRisk.activeStressChains || [];
    if (activeChains.length > 0) {
      const chainLoad = Math.min(22, activeChains.length * 9);
      const chainRegs = Array.from(new Set(activeChains.flatMap((c: any) => c.affectedRegionIds || c.regionIds || []))) as string[];
      emergencyLoad += chainLoad * 0.6;
      recoveryLoad += chainLoad * 0.5;
      addLoadSource(
        `ls_sr_chains`,
        'systemic_risk',
        'active_stress_chains',
        'Systemic Cascade Response',
        'emergency_response',
        chainLoad,
        'national',
        chainRegs,
        `${activeChains.length} active systemic stress chain(s) requiring containment`
      );
      addLoadSource(
        `ls_sr_inter`,
        'systemic_risk',
        'active_stress_chains',
        'Cross-System Cascade Containment',
        'interregional_coordination',
        v1011Round(chainLoad * 0.7, 1),
        'high',
        chainRegs,
        `Containing cross-border cascade propagation`
      );
    }
    if (critDeps.length > 0) {
      const depLoad = Math.min(14, critDeps.length * 3.5);
      const depRegs = Array.from(new Set(critDeps.flatMap((d: any) => [d.providerRegionId || d.fromRegionId, d.consumerRegionId || d.toRegionId]))).filter(Boolean) as string[];
      interregionalLoad += depLoad;
      addLoadSource(
        `ls_sr_deps`,
        'systemic_risk',
        'critical_dependencies',
        'Single-Point Dependency Management',
        'interregional_coordination',
        depLoad,
        'moderate',
        depRegs,
        `${critDeps.length} critical cross-regional dependency exposure(s)`
      );
    }
  }

  // 3D. V10.7 National Priorities (Parts 67–68, Tests 19–20)
  // Priority urgency alone NEVER invents massive load; substantial load only occurs when an active response program is underway!
  if (inputs.nationalPriorities?.active?.length) {
    for (const pr of inputs.nationalPriorities.active) {
      const matchingPrograms = activePrograms.filter(
        p => p.regionIds.some(r => (pr.relevantRegionIds || []).includes(r)) || p.subjectType === 'national_priority_response'
      );
      if (matchingPrograms.length > 0) {
        const prLoad = pr.urgency === 'critical' ? 11 : pr.urgency === 'urgent' ? 8 : 5;
        nationalPriorityLoad += prLoad;
        addLoadSource(
          `ls_np_${pr.definitionId}`,
          'national_priorities',
          pr.definitionId,
          `${pr.label} Delivery`,
          'national_coordination',
          prLoad,
          pr.urgency === 'critical' ? 'high' : 'moderate',
          pr.relevantRegionIds || [],
          `Coordinating active response (${matchingPrograms.map(m => m.title).join(', ')}) for ${pr.label} (${pr.urgency})`
        );
      } else {
        // Priority without active implementation program: tiny monitoring attention only (Test 20)
        const watchLoad = pr.urgency === 'critical' ? 2.5 : 1.5;
        nationalPriorityLoad += watchLoad;
        domainLoad.oversight += watchLoad;
      }
    }
  }

  // 3E. V10.0 National Systems & V10.1 Supply Chains & V10.2 Fragmentation
  if (inputs.nationalSystems) {
    const depCount = (inputs.nationalSystems.dependencies || []).filter(d => d.importance === 'critical' || d.importance === 'high').length;
    const botCount = (inputs.nationalSystems.bottlenecks || []).length;
    if (depCount >= 2 || botCount >= 1) {
      const nsLoad = Math.min(15, depCount * 2.2 + botCount * 3.5);
      const nsRegs = Array.from(new Set((inputs.nationalSystems.bottlenecks || []).map(b => b.regionId).filter(Boolean) as string[]));
      interregionalLoad += nsLoad;
      addLoadSource(
        `ls_ns_corridors`,
        'national_systems',
        'v100_interregional',
        'Interregional Network Balancing',
        'interregional_coordination',
        nsLoad,
        botCount >= 2 ? 'high' : 'moderate',
        nsRegs,
        `${depCount} major interregional dependencies and ${botCount} network bottleneck(s)`
      );
    }
  }

  if (inputs.industries) {
    const majorBots = (inputs.industries.bottlenecks || []).filter(b => b.severity === 'major' || b.severity === 'critical');
    if (majorBots.length > 0) {
      const indLoad = Math.min(14, majorBots.length * 4.0);
      const indRegs = Array.from(new Set(majorBots.map(b => b.regionId)));
      addLoadSource(
        `ls_sc_bottlenecks`,
        'industries',
        'v101_supply_chains',
        'Cross-Regional Supply Chain Friction',
        'economic_administration',
        indLoad,
        majorBots.length >= 2 ? 'high' : 'moderate',
        indRegs,
        `${majorBots.length} constrained regional industry supply chain(s)`
      );
    }
  }

  if (inputs.infraNetworks?.networks) {
    const fragmented = inputs.infraNetworks.networks.filter((n: any) => n.condition === 'fragmented' || n.condition === 'strained' || n.condition === 'disrupted');
    if (fragmented.length > 0) {
      const fragLoad = Math.min(12, fragmented.length * 4.0);
      const fragRegs = Array.from(new Set(fragmented.flatMap((n: any) => n.memberRegionIds || []))) as string[];
      addLoadSource(
        `ls_in_fragmented`,
        'infrastructure_networks',
        'v102_fragmentation',
        'Network Fragmentation Friction',
        'infrastructure_delivery',
        fragLoad,
        'moderate',
        fragRegs,
        `${fragmented.length} strained/fragmented infrastructure network(s)`
      );
    }
  }

  // 3F. V10.8 Economic Geography: distributed economy increases interregional coordination complexity (Parts 69–70, Test 26)
  if (inputs.economicGeography) {
    const activeClusters = (inputs.economicGeography.clusters || []).filter((c: any) => c.status !== 'none');
    const clusterRegions = Array.from(new Set(activeClusters.map((c: any) => String(c.regionId))));
    const concBand = String(inputs.economicGeography.concentration.band || '');
    if (clusterRegions.length >= 3 || concBand === 'diversified' || concBand === 'balanced' || concBand === 'dispersed') {
      const distCoordLoad = Math.min(14, Math.max(5, clusterRegions.length * 2.6));
      interregionalLoad += distCoordLoad;
      addLoadSource(
        `ls_eg_distributed`,
        'economic_geography',
        'v108_multi_hub',
        'Multi-Hub Economic Geography Coordination',
        'interregional_coordination',
        distCoordLoad,
        clusterRegions.length >= 4 ? 'high' : 'moderate',
        clusterRegions,
        `Coordinating distributed economic clusters across ${clusterRegions.join(', ')}`
      );
    }
  }

  // 3G. Regional Factions Stakeholder Coordination Burden (Parts 48–50, Test 17)
  const opposingStakeholders = (inputs.stakeholders || []).filter(
    s => (s.opposeTopics.length > 0 && s.standingWithViewer < 0) || s.standingWithViewer <= -15 || s.activeRequests >= 2
  );
  if (opposingStakeholders.length > 0) {
    const stakeBurden = Math.min(20, opposingStakeholders.reduce((acc, s) => acc + 4.5 + (s.influence / 25) + Math.max(0, -s.standingWithViewer * 0.15), 0));
    const stRegs = Array.from(new Set(opposingStakeholders.flatMap(s => s.regionIds)));
    addLoadSource(
      `ls_rf_conflict`,
      'regional_factions',
      'stakeholder_conflict',
      'Stakeholder Alignment & Consultation Burden',
      'oversight',
      stakeBurden,
      opposingStakeholders.length >= 2 ? 'high' : 'moderate',
      stRegs,
      `Competing stakeholder interests from ${opposingStakeholders.map(s => s.name).slice(0, 3).join(', ')}`
    );
    addLoadSource(
      `ls_rf_coord`,
      'regional_factions',
      'stakeholder_conflict',
      'Stakeholder Mediation Load',
      'national_coordination',
      v1011Round(stakeBurden * 0.45, 1),
      'moderate',
      stRegs,
      `Addressing regional faction opposition across ${stRegs.join(', ')}`
    );
    coordinationPressures.push({
      id: `cp_stakeholders_${turn}`,
      scope: stRegs.length >= 2 ? 'interregional' : 'regional',
      domain: 'oversight',
      regionIds: stRegs,
      sourceIds: opposingStakeholders.map(s => s.factionId),
      severity: stakeBurden >= 14 ? 'major' : 'meaningful',
      stakeholders: opposingStakeholders.map(s => s.factionId),
      explanation: `Stakeholder contention (${opposingStakeholders.map(s => s.name).join(', ')}) increases coordination and oversight burden.`,
      evidence: domainEvidence.oversight.slice(-2)
    });
  }

  // 3H. Public Stability Context (Parts 51–53, Test 9: low stability increases coordination/emergency load; never writes stability)
  if (inputs.publicStability && inputs.publicStability.nationalScore < 58) {
    const deficit = 58 - inputs.publicStability.nationalScore;
    const stabLoad = v1011Round(Math.min(12, deficit * 0.32), 1);
    const lowStabRegs = Object.entries(inputs.publicStability.regionalScores || {})
      .filter(([, sc]) => sc < 55)
      .map(([r]) => r);
    emergencyLoad += stabLoad * 0.6;
    addLoadSource(
      `ls_ps_friction`,
      'public_stability',
      'low_stability_context',
      'Social & Regional Unrest Friction',
      'emergency_response',
      v1011Round(stabLoad * 0.6, 1),
      'moderate',
      lowStabRegs,
      `Low public stability (${Math.round(inputs.publicStability.nationalScore)}) increases emergency response demand`
    );
    addLoadSource(
      `ls_ps_coord`,
      'public_stability',
      'low_stability_context',
      'Public Stability Coordination Friction',
      'national_coordination',
      v1011Round(stabLoad * 0.5, 1),
      'moderate',
      lowStabRegs,
      `Low public stability complicates multi-region implementation`
    );
  }

  // ---- 4. Finalize Domain States, Slack, Pressure, Maturity, and Trends ----
  const domains: Record<StateCapacityDomain, StateCapacityDomainState> = {} as any;
  const nextDomainMaturityHysteresis: Partial<Record<StateCapacityDomain, InstitutionalMaturityBand>> = {};
  const nextDomainPressureHysteresis: Partial<Record<StateCapacityDomain, StateCapacityPressureBand>> = {};
  const nextDomainPreviousLoad: Partial<Record<StateCapacityDomain, number>> = {};
  const nextOverloads: InstitutionalOverloadRecord[] = [...prevPersisted.adaptation.recentOverloads];

  for (const d of STATE_CAPACITY_DOMAINS) {
    const cap = v1011Clamp(v1011Round(domainCapacity[d], 1), 25, 100);
    const ld = v1011Clamp(v1011Round(domainLoad[d], 1), 0, 180);
    const res = v1011Clamp(v1011Round(domainResilience[d], 1), 20, 95);
    const slack = v1011Round(cap - ld, 1);

    const prevMat = prevPersisted.domainMaturityHysteresis?.[d];
    const prevPress = prevPersisted.domainPressureHysteresis?.[d];
    const prevLd = prevPersisted.domainPreviousLoad?.[d] ?? ld;

    const maturity = v1011ClassifyMaturityBand(cap, prevMat);
    const pressure = v1011ClassifyPressureBand(ld, cap, res, prevPress);

    nextDomainMaturityHysteresis[d] = maturity;
    nextDomainPressureHysteresis[d] = pressure;
    nextDomainPreviousLoad[d] = ld;

    const ldDelta = ld - prevLd;
    const trend: StateCapacityDomainState['trend'] =
      ldDelta >= 7 ? 'deteriorating' :
      ldDelta >= 2.5 ? 'tightening' :
      ldDelta <= -3.5 ? 'improving' : 'stable';

    domains[d] = {
      domain: d,
      capacity: cap,
      load: ld,
      slack,
      pressure,
      maturity,
      resilience: res,
      trend,
      evidence: domainEvidence[d].slice(-V1011_LIMITS.maxEvidencePerDomain)
    };

    // Track overload transitions & recovery (Part 38 & Part 114)
    const wasOverloaded = prevPress === 'overloaded' || prevPress === 'critical';
    const isNowOverloaded = pressure === 'overloaded' || pressure === 'critical';

    if (isNowOverloaded && !wasOverloaded) {
      const topCauses = loadSources.filter(s => s.domain === d).sort((a, b) => b.load - a.load).slice(0, 3);
      nextOverloads.push({
        id: `ovl_${turn}_${d}`,
        domain: d,
        peakPressure: pressure,
        peakLoad: ld,
        startedTurn: turn,
        resolvedTurn: null,
        causeIds: topCauses.map(c => c.sourceId),
        summary: `${STATE_CAPACITY_DOMAIN_LABEL[d]} entered ${STATE_CAPACITY_PRESSURE_LABEL[pressure]} (load ${ld} vs capacity ${cap}).`
      });
      if (!isInitialHydration) {
        events.push({
          id: `ag_ev_${turn}_ovl_${d}`,
          turn,
          kind: d === 'emergency_response' ? 'emergency_coordination_strained' : 'state_capacity_became_overloaded',
          domain: d,
          subjectId: d,
          significance: pressure === 'critical' ? 'critical' : 'major',
          text: `${STATE_CAPACITY_DOMAIN_LABEL[d]} is now ${STATE_CAPACITY_PRESSURE_LABEL[pressure]} (${topCauses.map(c => c.label || c.sourceId).join(', ') || 'multiple concurrent programs'}).`,
          regionIds: Array.from(new Set(topCauses.flatMap(c => c.regionIds)))
        });
      }
    } else if (!isNowOverloaded && wasOverloaded) {
      const openOvl = [...nextOverloads].reverse().find(o => o.domain === d && o.resolvedTurn === null);
      if (openOvl) {
        openOvl.resolvedTurn = turn;
        // Part 38: resolving a major overload yields bounded institutional adaptation learning (less than a direct completion)
        recordLearning(
          'adaptive_recovery',
          'institutional_adaptation',
          `ovl_resolved_${d}_${turn}`,
          'overload_resolved',
          1.8,
          `Adapted coordination processes after resolving ${STATE_CAPACITY_DOMAIN_LABEL[d]} overload`
        );
      }
      if (!isInitialHydration) {
        events.push({
          id: `ag_ev_${turn}_rec_${d}`,
          turn,
          kind: 'state_capacity_recovered',
          domain: d,
          subjectId: d,
          significance: 'meaningful',
          text: `${STATE_CAPACITY_DOMAIN_LABEL[d]} pressure eased to ${STATE_CAPACITY_PRESSURE_LABEL[pressure]}.`,
          regionIds: []
        });
      }
    }

    if (prevMat && INSTITUTIONAL_MATURITY_RANK[maturity] > INSTITUTIONAL_MATURITY_RANK[prevMat] && !isInitialHydration) {
      events.push({
        id: `ag_ev_${turn}_mat_${d}`,
        turn,
        kind: 'institutional_capability_improved',
        domain: d,
        subjectId: d,
        significance: 'major',
        text: `${STATE_CAPACITY_DOMAIN_LABEL[d]} maturity improved from ${INSTITUTIONAL_MATURITY_LABEL[prevMat]} to ${INSTITUTIONAL_MATURITY_LABEL[maturity]}.`,
        regionIds: []
      });
    }
  }

  // ---- 5. Aggregate NationalImplementationLoad ----
  const sortedLoadSources = [...loadSources]
    .sort((a, b) => b.load - a.load || a.id.localeCompare(b.id))
    .slice(0, V1011_LIMITS.maxLoadSources);

  const keyDomains: StateCapacityDomain[] = [
    'national_coordination',
    'interregional_coordination',
    'infrastructure_delivery',
    'emergency_response'
  ];
  const worstKeyPressure = keyDomains
    .map(d => domains[d].pressure)
    .sort((a, b) => STATE_CAPACITY_PRESSURE_RANK[b] - STATE_CAPACITY_PRESSURE_RANK[a])[0] || 'healthy';

  const totalLoad = v1011Round(
    (domains.national_coordination.load * 0.32) +
    (domains.interregional_coordination.load * 0.26) +
    (domains.infrastructure_delivery.load * 0.24) +
    (domains.emergency_response.load * 0.18),
    1
  );

  const implementationLoad: NationalImplementationLoad = {
    totalLoad,
    complexityLoad: v1011Round(complexityLoad, 1),
    emergencyLoad: v1011Round(emergencyLoad, 1),
    interregionalLoad: v1011Round(interregionalLoad, 1),
    megaprojectLoad: v1011Round(megaprojectLoad, 1),
    recoveryLoad: v1011Round(recoveryLoad, 1),
    nationalPriorityLoad: v1011Round(nationalPriorityLoad, 1),
    activeProgramCount,
    highComplexityProgramCount,
    pressure: worstKeyPressure,
    topLoadSources: sortedLoadSources
  };

  // ---- 6. State Capacity Bottlenecks & Adaptive Relief Paths (Parts 21–22, 77) ----
  const activeBottlenecks: StateCapacityBottleneck[] = [];
  for (const d of STATE_CAPACITY_DOMAINS) {
    const dom = domains[d];
    if (STATE_CAPACITY_PRESSURE_RANK[dom.pressure] < STATE_CAPACITY_PRESSURE_RANK.strained) continue;
    const domSources = sortedLoadSources.filter(s => s.domain === d);
    const affectedProgs = Array.from(new Set(domSources.map(s => s.label || s.sourceId))).slice(0, 6);
    const affectedRegs = Array.from(new Set(domSources.flatMap(s => s.regionIds))).slice(0, 8);
    const severity: StateCapacityBottleneck['severity'] =
      dom.pressure === 'critical' ? 'blocking' :
      dom.pressure === 'overloaded' ? 'major' : 'meaningful';

    const reliefPaths: StateCapacityReliefPath[] = [];
    if (activePrograms.length >= 2) {
      const topProg = activePrograms[0];
      reliefPaths.push({
        id: `rel_seq_${d}`,
        strategy: 'sequence_programs',
        label: `Complete or pause ${topProg.title} before starting new stages`,
        domain: d,
        estimatedLoadRelief: 16,
        targetId: topProg.id,
        explanation: `Finishing or sequencing ${topProg.title} frees national and interregional coordination slack.`
      });
    }
    if (activePrograms.some(p => p.subjectType === 'megaproject')) {
      const mp = activePrograms.find(p => p.subjectType === 'megaproject')!;
      reliefPaths.push({
        id: `rel_mp_${d}`,
        strategy: 'finish_existing_megaproject',
        label: `Finish current stage of ${mp.title}`,
        domain: d,
        estimatedLoadRelief: 18,
        targetId: mp.id,
        explanation: `Completing ${mp.title} removes its active stage load and builds permanent institutional maturity.`
      });
      if ((mp.deliveryApproach || deliveryApproaches[mp.id] || 'central_coordination') === 'central_coordination' && d === 'national_coordination') {
        reliefPaths.push({
          id: `rel_del_${d}`,
          strategy: 'use_regional_delegation',
          label: `Use Regional Delegation for ${mp.title}`,
          domain: d,
          estimatedLoadRelief: 9,
          targetId: mp.id,
          explanation: `Shifts part of central coordination load onto regional delivery systems.`
        });
      }
    }
    if (emergencyLoad > 8 || recoveryLoad > 8) {
      const cr = (inputs.crises || []).find(c => c.status !== 'resolved');
      reliefPaths.push({
        id: `rel_crisis_${d}`,
        strategy: 'resolve_crisis',
        label: cr ? `Complete ${cr.title} recovery` : 'Resolve active emergency recovery',
        domain: d,
        estimatedLoadRelief: Math.round(Math.max(10, emergencyLoad * 0.6)),
        targetId: cr?.id || null,
        explanation: `Resolving active crisis/recovery frees emergency and national coordination capacity.`
      });
    }
    if (opposingStakeholders.length > 0 && (d === 'oversight' || d === 'national_coordination')) {
      reliefPaths.push({
        id: `rel_stake_${d}`,
        strategy: 'resolve_stakeholder_conflict',
        label: `Address ${opposingStakeholders[0].name} concerns`,
        domain: d,
        estimatedLoadRelief: 8,
        targetId: opposingStakeholders[0].factionId,
        explanation: `Reducing stakeholder opposition lowers program oversight and mediation friction.`
      });
    }

    const bottleneck: StateCapacityBottleneck = {
      id: `bn_${d}`,
      domain: d,
      severity,
      sourceIds: domSources.map(s => s.sourceId).slice(0, 6),
      affectedPrograms: affectedProgs,
      affectedRegions: affectedRegs,
      explanation: `${STATE_CAPACITY_DOMAIN_LABEL[d]} is ${STATE_CAPACITY_PRESSURE_LABEL[dom.pressure]} (load ${dom.load} vs capacity ${dom.capacity}): driven by ${affectedProgs.slice(0, 3).join(', ') || 'concurrent national demands'}.`,
      reliefPaths: reliefPaths.slice(0, 4),
      evidence: dom.evidence.slice(-4)
    };
    activeBottlenecks.push(bottleneck);

    const prevWasBottleneck =
      STATE_CAPACITY_PRESSURE_RANK[prevPersisted.domainPressureHysteresis?.[d] || 'healthy'] >= STATE_CAPACITY_PRESSURE_RANK.strained;
    if (!prevWasBottleneck && !isInitialHydration) {
      events.push({
        id: `ag_ev_${turn}_bn_form_${d}`,
        turn,
        kind: 'implementation_bottleneck_formed',
        domain: d,
        subjectId: bottleneck.id,
        significance: severity === 'blocking' ? 'critical' : 'major',
        text: `Implementation bottleneck formed in ${STATE_CAPACITY_DOMAIN_LABEL[d]}: ${bottleneck.explanation}`,
        regionIds: affectedRegs
      });
    }
  }

  for (const d of STATE_CAPACITY_DOMAINS) {
    const prevWasBottleneck =
      STATE_CAPACITY_PRESSURE_RANK[prevPersisted.domainPressureHysteresis?.[d] || 'healthy'] >= STATE_CAPACITY_PRESSURE_RANK.strained;
    const nowIsBottleneck = activeBottlenecks.some(b => b.domain === d);
    if (prevWasBottleneck && !nowIsBottleneck && !isInitialHydration) {
      events.push({
        id: `ag_ev_${turn}_bn_res_${d}`,
        turn,
        kind: 'implementation_bottleneck_resolved',
        domain: d,
        subjectId: `bn_${d}`,
        significance: 'meaningful',
        text: `Implementation bottleneck in ${STATE_CAPACITY_DOMAIN_LABEL[d]} resolved.`,
        regionIds: []
      });
    }
  }

  // ---- 7. Institutional Capabilities Catalog (Parts 27–30) ----
  const capDefs: Array<{
    id: InstitutionalCapabilityId;
    primaryDomain: StateCapacityDomain;
    secondaryDomain: StateCapacityDomain;
    systems: string[];
  }> = [
    { id: 'national_project_coordination', primaryDomain: 'national_coordination', secondaryDomain: 'infrastructure_delivery', systems: ['megaprojects', 'national_systems'] },
    { id: 'interregional_delivery', primaryDomain: 'interregional_coordination', secondaryDomain: 'infrastructure_delivery', systems: ['national_systems', 'infrastructure_networks'] },
    { id: 'emergency_coordination', primaryDomain: 'emergency_response', secondaryDomain: 'national_coordination', systems: ['crisis_engine', 'systemic_risk'] },
    { id: 'infrastructure_planning', primaryDomain: 'infrastructure_delivery', secondaryDomain: 'economic_administration', systems: ['infrastructure_networks', 'workforce'] },
    { id: 'digital_administration', primaryDomain: 'economic_administration', secondaryDomain: 'national_coordination', systems: ['innovation', 'national_systems'] },
    { id: 'innovation_coordination', primaryDomain: 'innovation_coordination', secondaryDomain: 'institutional_adaptation', systems: ['innovation', 'workforce'] },
    { id: 'adaptive_recovery', primaryDomain: 'institutional_adaptation', secondaryDomain: 'emergency_response', systems: ['systemic_risk', 'national_priorities'] }
  ];

  const nextCapMaturityHysteresis: Partial<Record<InstitutionalCapabilityId, InstitutionalMaturityBand>> = {};
  const institutionalCapabilities: InstitutionalCapability[] = capDefs.map(cd => {
    const pDom = domains[cd.primaryDomain];
    const sDom = domains[cd.secondaryDomain];
    const learnedBonus = nextLearned
      .filter(l => l.capabilityId === cd.id)
      .reduce((s, l) => s + l.effectiveGain, 0);
    const strength = v1011Clamp(
      v1011Round(pDom.capacity * 0.65 + sDom.capacity * 0.35 + Math.min(8, learnedBonus * 0.5), 1),
      25,
      100
    );
    const prevMat = prevPersisted.capabilityMaturityHysteresis?.[cd.id];
    const maturity = v1011ClassifyMaturityBand(strength, prevMat);
    nextCapMaturityHysteresis[cd.id] = maturity;

    const domLoadItems = sortedLoadSources
      .filter(s => s.domain === cd.primaryDomain || s.domain === cd.secondaryDomain)
      .map(s => s.label || s.sourceId)
      .slice(0, 4);
    const suppRegs = Array.from(
      new Set(pDom.evidence.filter(e => e.contribution > 0).flatMap(e => e.regionIds))
    ).slice(0, 6);
    const weaknesses: string[] = [];
    if (STATE_CAPACITY_PRESSURE_RANK[pDom.pressure] >= STATE_CAPACITY_PRESSURE_RANK.strained) {
      weaknesses.push(`${STATE_CAPACITY_DOMAIN_LABEL[cd.primaryDomain]} is currently ${STATE_CAPACITY_PRESSURE_LABEL[pDom.pressure]}`);
    }
    if (INSTITUTIONAL_MATURITY_RANK[maturity] <= INSTITUTIONAL_MATURITY_RANK.developing) {
      weaknesses.push(`Institutional maturity is still ${INSTITUTIONAL_MATURITY_LABEL[maturity]}`);
    }

    return {
      id: cd.id,
      label: INSTITUTIONAL_CAPABILITY_LABEL[cd.id],
      maturity,
      strength,
      currentPressure: pDom.pressure,
      supportingSystems: cd.systems,
      supportingRegions: suppRegs.length ? suppRegs : ['NSW', 'VIC', 'ACT'],
      weaknesses,
      currentLoadItems: domLoadItems,
      evidence: pDom.evidence.filter(e => e.contribution > 0).slice(-4)
    };
  });

  // ---- 8. Implementation Readiness Assessments (Parts 18–20, 75–76) ----
  // Reads V10.9 for financialReadiness and V10.10 for workforceReadiness — zero duplicate calculation!
  const implementationAssessments: Record<string, ImplementationReadiness> = {};

  // Build candidate subjects: all programs in inputs + any unstarted canonical megaprojects for previewing
  const assessmentSubjects: StateCapacityProgramInput[] = [...(inputs.programs || []).filter(p => !p.isOrdinaryLocalAction)];
  for (const mpKind of Object.keys(MEGAPROJECT_IMPLEMENTATION_PROFILES) as MegaprojectKind[]) {
    const def = MEGAPROJECT_DEF_BY_KIND[mpKind];
    if (!def) continue;
    const alreadyIn = assessmentSubjects.some(p => p.id === mpKind || p.kind === mpKind || p.id === `megaproject:${mpKind}`);
    if (!alreadyIn && assessmentSubjects.length < V1011_LIMITS.maxImplementationAssessments) {
      assessmentSubjects.push({
        id: mpKind,
        kind: mpKind,
        title: def.title,
        subjectType: 'megaproject',
        status: 'proposed',
        regionIds: (def.regionIds || []).filter(r => V1011_VALID_REGIONS.has(r)),
        systemsInvolved: (def as any).primaryNetworks ? (def as any).primaryNetworks.map(String) : (def as any).primaryNetwork ? [String((def as any).primaryNetwork)] : ['freight', 'energy'],
        capitalCost: (def.stages || []).reduce((s, st) => s + (st.requiredCapital || 0), 0),
        remainingCost: (def.stages || []).reduce((s, st) => s + (st.requiredCapital || 0), 0),
        deliveryApproach: deliveryApproaches[mpKind] || 'central_coordination'
      });
    }
  }

  for (const subj of assessmentSubjects.slice(0, V1011_LIMITS.maxImplementationAssessments)) {
    const regs = (subj.regionIds || []).filter(r => V1011_VALID_REGIONS.has(r));
    const remCost = Number(subj.remainingCost ?? subj.capitalCost ?? 25000) || 0;

    // 8A. Financial Readiness from V10.9 Strategic Capital
    let financialReadiness: ImplementationReadiness['financialReadiness'] = 'strong';
    if (inputs.strategicCapital) {
      const cap: any = inputs.strategicCapital;
      const opp: any = (cap.opportunities || []).find((o: any) => o.id === subj.id || o.id === subj.kind || (o.name || o.label) === subj.title);
      if (opp && opp.readinessBand) {
        financialReadiness =
          opp.readinessBand === 'ready_now' ? 'strong' :
          opp.readinessBand === 'achievable_with_sequencing' || opp.readinessBand === 'requires_partner_or_team' ? 'adequate' :
          opp.readinessBand === 'high_strain' ? 'weak' : 'blocking';
      } else {
        const capPos = cap.position || (cap.capitalPositions && cap.primaryActorId ? cap.capitalPositions[cap.primaryActorId] : null) || {};
        const deployable = Number(capPos.deployableCapital ?? capPos.discretionaryCapital ?? 100000);
        const flex = String(capPos.flexibilityBand || capPos.flexibility || 'balanced');
        if (flex === 'critical' || (remCost > 0 && deployable < remCost * 0.25)) financialReadiness = 'blocking';
        else if (flex === 'tight' || (remCost > 0 && deployable < remCost * 0.6)) financialReadiness = 'weak';
        else if (flex === 'constrained' || flex === 'moderate' || (remCost > 0 && deployable < remCost * 1.1)) financialReadiness = 'adequate';
        else financialReadiness = 'strong';
      }
    }

    // 8B. Workforce Readiness from V10.10 Workforce
    let workforceReadiness: ImplementationReadiness['workforceReadiness'] = 'strong';
    if (inputs.workforce) {
      const wf: any = inputs.workforce;
      const projMap = wf.projectReadiness || wf.projectAssessments || {};
      const projAss = projMap[subj.id] || (subj.kind ? projMap[String(subj.kind)] : undefined);
      if (projAss) {
        const r = String(projAss.readiness || 'ready');
        workforceReadiness =
          r === 'ready' || r === 'strong' ? 'strong' :
          r === 'manageable' || r === 'adequate' ? 'adequate' :
          r === 'strained' ? 'strained' :
          r === 'high_risk' || r === 'weak' ? 'weak' : 'blocking';
      } else {
        const engP = wf.domains?.engineering?.pressureBand || 'healthy';
        const conP = wf.domains?.construction?.pressureBand || 'healthy';
        const digP = wf.domains?.digital?.pressureBand || 'healthy';
        const isDigitalSubj = (subj.systemsInvolved || []).some(s => /digital|ai|compute/.test(s)) || subj.kind === 'australian_ai_compute_network';
        const rankOf = (b: string) => (WORKFORCE_PRESSURE_RANK as any)[b] ?? (b === 'critical' ? 5 : b === 'healthy' ? 1 : 1);
        const relevantWorst = isDigitalSubj
          ? (rankOf(digP) > rankOf(engP) ? digP : engP)
          : (rankOf(engP) > rankOf(conP) ? engP : conP);
        workforceReadiness =
          relevantWorst === 'critical' || relevantWorst === 'critical_bottleneck' ? 'blocking' :
          relevantWorst === 'shortage' ? 'weak' :
          relevantWorst === 'tight' || relevantWorst === 'strained' ? 'strained' :
          relevantWorst === 'healthy' || relevantWorst === 'balanced' ? 'adequate' : 'strong';
      }
    }

    // 8C. Infrastructure Readiness from V10.0 / V10.2
    let infrastructureReadiness: ImplementationReadiness['infrastructureReadiness'] = 'strong';
    if (inputs.nationalSystems) {
      const regBots = (inputs.nationalSystems.bottlenecks || []).filter(b => b.regionId && regs.includes(b.regionId));
      if (regBots.some((b: any) => b.condition === 'critical' || b.severity === 'critical')) infrastructureReadiness = 'weak';
      else if (regBots.length >= 2) infrastructureReadiness = 'strained';
      else if (regBots.length === 1) infrastructureReadiness = 'adequate';
    }

    // 8D. Coordination Readiness from V10.11 Domains
    const isAlreadyActive = subj.status === 'active' || subj.status === 'under_construction' || subj.status === 'committed';
    const projectedExtraLoad = isAlreadyActive ? 0 : (subj.subjectType === 'megaproject' || regs.length >= 3 ? 18 : 10);
    const natSlack = domains.national_coordination.slack - projectedExtraLoad;
    const interSlack = domains.interregional_coordination.slack - (regs.length >= 2 ? projectedExtraLoad * 0.9 : 0);
    const worstCoordSlack = Math.min(natSlack, interSlack);

    const coordinationReadiness: ImplementationReadiness['coordinationReadiness'] =
      worstCoordSlack <= -28 || domains.national_coordination.pressure === 'critical' ? 'blocking' :
      worstCoordSlack <= -10 || domains.national_coordination.pressure === 'overloaded' || domains.interregional_coordination.pressure === 'overloaded' ? 'weak' :
      worstCoordSlack <= 6 || domains.national_coordination.pressure === 'strained' || domains.interregional_coordination.pressure === 'strained' ? 'strained' :
      worstCoordSlack <= 20 ? 'adequate' : 'strong';

    // 8E. Stakeholder Readiness from Regional Factions
    const relStakeholders = (inputs.stakeholders || []).filter(s => s.regionIds.some(r => regs.includes(r)));
    const oppCount = relStakeholders.filter(s => s.standingWithViewer < -10 || (s.opposeTopics.length > 0 && s.standingWithViewer < 5)).length;
    const suppCount = relStakeholders.filter(s => s.standingWithViewer >= 10).length;
    const stakeholderReadiness: ImplementationReadiness['stakeholderReadiness'] =
      oppCount >= 2 && suppCount === 0 ? 'highly_contested' :
      oppCount >= 2 || (oppCount === 1 && suppCount === 0) ? 'contested' :
      oppCount === 1 ? 'mixed' : 'supportive';

    // 8F. Bottlenecks & Binding Constraint (Part 75)
    const bottlenecks: string[] = [];
    if (financialReadiness === 'blocking' || financialReadiness === 'weak') bottlenecks.push('Capital availability (V10.9)');
    if (workforceReadiness === 'blocking' || workforceReadiness === 'weak' || workforceReadiness === 'strained') bottlenecks.push('Specialist workforce capacity (V10.10)');
    if (infrastructureReadiness === 'weak' || infrastructureReadiness === 'strained') bottlenecks.push('Regional network bottlenecks (V10.0/V10.2)');
    if (coordinationReadiness === 'blocking' || coordinationReadiness === 'weak' || coordinationReadiness === 'strained') {
      bottlenecks.push(
        regs.length >= 3 && domains.interregional_coordination.slack < domains.national_coordination.slack
          ? 'Interregional Coordination'
          : 'National Coordination'
      );
    }
    if (stakeholderReadiness === 'contested' || stakeholderReadiness === 'highly_contested') {
      bottlenecks.push('Stakeholder Coordination');
    }

    let bindingConstraint: ImplementationReadiness['bindingConstraint'] = 'none';
    if (financialReadiness === 'blocking' || (financialReadiness === 'weak' && coordinationReadiness !== 'blocking')) {
      bindingConstraint = 'capital';
    } else if (workforceReadiness === 'blocking' || (workforceReadiness === 'weak' && coordinationReadiness !== 'blocking' && coordinationReadiness !== 'weak')) {
      bindingConstraint = 'workforce';
    } else if (coordinationReadiness === 'blocking' || coordinationReadiness === 'weak' || coordinationReadiness === 'strained') {
      bindingConstraint = 'state_capacity';
    } else if (stakeholderReadiness === 'highly_contested' || stakeholderReadiness === 'contested') {
      bindingConstraint = 'stakeholder_coordination';
    } else if (infrastructureReadiness === 'weak' || infrastructureReadiness === 'strained') {
      bindingConstraint = 'infrastructure';
    } else if (workforceReadiness === 'strained') {
      bindingConstraint = 'workforce';
    }

    const overall: ImplementationReadiness['overall'] =
      financialReadiness === 'blocking' || workforceReadiness === 'blocking' || coordinationReadiness === 'blocking'
        ? 'blocked'
        : financialReadiness === 'weak' || workforceReadiness === 'weak' || coordinationReadiness === 'weak' || stakeholderReadiness === 'highly_contested'
        ? 'high_risk'
        : coordinationReadiness === 'strained' || workforceReadiness === 'strained' || infrastructureReadiness === 'strained' || stakeholderReadiness === 'contested'
        ? 'strained'
        : financialReadiness === 'strong' && workforceReadiness === 'strong' && coordinationReadiness === 'strong' && stakeholderReadiness === 'supportive'
        ? 'strong'
        : 'ready';

    const why: string[] = [];
    if (regs.length >= 2) why.push(`${subj.title} spans ${regs.length} regions (${regs.join(' • ')}).`);
    if (highComplexityProgramCount >= 2) why.push(`The national system is simultaneously carrying ${highComplexityProgramCount} high-complexity programs.`);
    if (emergencyLoad > 10 || recoveryLoad > 10) why.push(`Active emergency/recovery operations are competing for coordination capacity.`);
    if (stakeholderReadiness === 'contested' || stakeholderReadiness === 'highly_contested') why.push(`Regional stakeholders have conflicting stances in ${regs.join(', ')}.`);
    if (!why.length) why.push(`Institutional, financial, and workforce conditions are aligned for ${subj.title}.`);

    const assessment: ImplementationReadiness = {
      subjectId: subj.id,
      label: subj.title,
      subjectType: subj.subjectType,
      financialReadiness,
      workforceReadiness,
      infrastructureReadiness,
      coordinationReadiness,
      stakeholderReadiness,
      overall,
      bindingConstraint,
      regionIds: regs,
      complexity: regs.length >= 4 || subj.subjectType === 'megaproject' ? 'very_high' : regs.length >= 2 ? 'high' : 'moderate',
      deliveryApproach: subj.deliveryApproach || deliveryApproaches[subj.id] || 'central_coordination',
      bottlenecks,
      why,
      evidence: [
        ...domains.national_coordination.evidence.slice(-2),
        ...domains.interregional_coordination.evidence.slice(-2)
      ]
    };
    implementationAssessments[subj.id] = assessment;
    if (subj.kind && subj.kind !== subj.id) {
      implementationAssessments[String(subj.kind)] = assessment;
    }
  }

  // ---- 9. Adaptation Momentum & Summary Fields ----
  const recentLearns = nextLearned.filter(l => turn - l.turn <= 8).length;
  const unresolvedOverloads = nextOverloads.filter(o => o.resolvedTurn === null).length;
  const adaptationMomentum: InstitutionalAdaptationState['adaptationMomentum'] =
    recentLearns > 0 && unresolvedOverloads <= 1 ? 'improving' :
    unresolvedOverloads >= 3 ? 'weakening' : 'stable';

  const adaptation: InstitutionalAdaptationState = {
    learnedCapabilities: nextLearned.slice(-V1011_LIMITS.maxLearningSignals),
    recentOverloads: nextOverloads.slice(-V1011_LIMITS.maxAdaptationRecords),
    successfulResponses: nextSuccesses.slice(-V1011_LIMITS.maxAdaptationRecords),
    adaptationMomentum,
    lastUpdatedTurn: turn
  };

  const mergedHistory = [...prevPersisted.history, ...events].slice(-V1011_LIMITS.maxHistoryEntries);
  const strongestCapability = [...institutionalCapabilities].sort((a, b) => b.strength - a.strength)[0];
  const largestConstraintDomain = [...STATE_CAPACITY_DOMAINS].sort(
    (a, b) =>
      STATE_CAPACITY_PRESSURE_RANK[domains[b].pressure] - STATE_CAPACITY_PRESSURE_RANK[domains[a].pressure] ||
      domains[a].slack - domains[b].slack
  )[0];

  const capPosForBind = (inputs.strategicCapital as any)?.position || ((inputs.strategicCapital as any)?.capitalPositions?.[(inputs.strategicCapital as any)?.primaryActorId]);
  const capFlexForBind = capPosForBind?.flexibilityBand || capPosForBind?.flexibility;
  const wfBandForBind = (inputs.workforce as any)?.nationalPressureBand || (inputs.workforce as any)?.nationalSummary?.overallPressureBand;
  const wfRankForBind = wfBandForBind ? ((WORKFORCE_PRESSURE_RANK as any)[wfBandForBind] ?? (wfBandForBind === 'critical' ? 5 : 1)) : 0;

  const primaryBindingConstraint: NationalStateCapacityState['primaryBindingConstraint'] =
    STATE_CAPACITY_PRESSURE_RANK[domains[largestConstraintDomain].pressure] >= STATE_CAPACITY_PRESSURE_RANK.strained
      ? 'state_capacity'
      : capFlexForBind === 'critical' || capFlexForBind === 'tight'
      ? 'capital'
      : wfRankForBind >= ((WORKFORCE_PRESSURE_RANK as any).shortage ?? 3)
      ? 'workforce'
      : opposingStakeholders.length >= 2
      ? 'stakeholder_coordination'
      : 'none';

  const nextPersisted: StateCapacityPersisted = {
    schemaVersion: V1011_SCHEMA_VERSION,
    revision: prevPersisted.lastInputHash === hash ? prevPersisted.revision : prevPersisted.revision + 1,
    lastUpdatedTurn: turn,
    lastInputHash: hash,
    domainMaturityHysteresis: nextDomainMaturityHysteresis,
    domainPressureHysteresis: nextDomainPressureHysteresis,
    domainPreviousLoad: nextDomainPreviousLoad,
    capabilityMaturityHysteresis: nextCapMaturityHysteresis,
    deliveryApproaches,
    adaptation,
    history: mergedHistory,
    recordedCompletedProgramIds: Array.from(recordedPrograms).slice(-32),
    recordedResolvedRecoveryIds: Array.from(recordedRecoveries).slice(-32)
  };

  const state: NationalStateCapacityState = {
    schemaVersion: V1011_SCHEMA_VERSION,
    revision: nextPersisted.revision,
    domains,
    implementationLoad,
    activeBottlenecks: activeBottlenecks.slice(0, V1011_LIMITS.maxActiveBottlenecks),
    coordinationPressures: coordinationPressures.slice(0, V1011_LIMITS.maxCoordinationPressures),
    implementationAssessments,
    institutionalCapabilities,
    adaptation,
    history: mergedHistory,
    inputHash: hash,
    lastUpdatedTurn: turn,
    strongestCapabilityId: strongestCapability?.id || 'national_project_coordination',
    largestConstraintDomain,
    primaryBindingConstraint,
    deliveryApproaches
  };

  return { state, persisted: nextPersisted, events };
}

// ---- Part 139: Validation ---------------------------------------------------------------------------

export function validateNationalStateCapacityState(
  state: NationalStateCapacityState | null | undefined,
  persisted?: StateCapacityPersisted | null
): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  if (!state || typeof state !== 'object') {
    return { valid: false, issues: ['State is null or not an object'] };
  }
  for (const d of STATE_CAPACITY_DOMAINS) {
    const dom = state.domains?.[d];
    if (!dom) {
      issues.push(`Missing domain: ${d}`);
      continue;
    }
    if (!Number.isFinite(dom.capacity) || dom.capacity < 0 || dom.capacity > 100) {
      issues.push(`Invalid capacity in ${d}: ${dom.capacity}`);
    }
    if (!Number.isFinite(dom.load) || dom.load < 0) {
      issues.push(`Invalid or negative load in ${d}: ${dom.load}`);
    }
    if (!STATE_CAPACITY_PRESSURE_BANDS.includes(dom.pressure)) {
      issues.push(`Invalid pressure band in ${d}: ${dom.pressure}`);
    }
    if (!INSTITUTIONAL_MATURITY_BANDS.includes(dom.maturity)) {
      issues.push(`Invalid maturity band in ${d}: ${dom.maturity}`);
    }
    for (const ev of dom.evidence || []) {
      if (!ev.id || !STATE_CAPACITY_DOMAINS.includes(ev.domain)) {
        issues.push(`Invalid evidence entry in ${d}`);
      }
      for (const r of ev.regionIds || []) {
        if (!V1011_VALID_REGIONS.has(r)) issues.push(`Invalid region ID in evidence: ${r}`);
      }
    }
  }
  if (!state.implementationLoad || state.implementationLoad.totalLoad < 0 || !Number.isFinite(state.implementationLoad.totalLoad)) {
    issues.push('Invalid implementationLoad.totalLoad');
  }
  // Check for duplicated program load IDs in topLoadSources
  const seenSourceKeys = new Set<string>();
  for (const ls of state.implementationLoad?.topLoadSources || []) {
    const key = `${ls.domain}:${ls.sourceId}`;
    if (seenSourceKeys.has(key)) issues.push(`Duplicated program load source: ${key}`);
    seenSourceKeys.add(key);
    if (ls.load < 0 || !Number.isFinite(ls.load)) issues.push(`Negative/non-finite load source: ${ls.id}`);
  }
  for (const cap of state.institutionalCapabilities || []) {
    if (!INSTITUTIONAL_CAPABILITY_IDS.includes(cap.id)) {
      issues.push(`Invalid institutional capability ID: ${cap.id}`);
    }
  }
  if ((state.history || []).length > V1011_LIMITS.maxHistoryEntries) {
    issues.push(`History exceeds maxHistoryEntries (${state.history.length})`);
  }
  if ((state.activeBottlenecks || []).length > V1011_LIMITS.maxActiveBottlenecks) {
    issues.push(`Bottlenecks exceed maxActiveBottlenecks (${state.activeBottlenecks.length})`);
  }
  // Invariant A check: ensure no Team Governance mode collision
  if ((state as any).teamGovernanceMode !== undefined || (persisted as any)?.teamGovernanceMode !== undefined) {
    issues.push('Team Governance state collision detected inside NationalStateCapacityState');
  }
  return { valid: issues.length === 0, issues };
}

// ---- Cross-System Enrichments & Adapters (V10.4, V10.6, V10.7, V10.9, SWR, GI3, AI, Team OS, Co-Pilot, Guardian) ----


/** Part 114–116: Convert V10.11 threshold transitions into cycle-safe StrategicWorldEvents. */
export function stateCapacityToWorldEvent(
  e: StateCapacityHistoryEntry,
  observers: string[],
  day: number
): StrategicWorldEvent {
  const kindMap: Record<string, SWRKind> = {
    state_capacity_became_overloaded: 'state_capacity_became_overloaded' as SWRKind,
    state_capacity_recovered: 'state_capacity_recovered' as SWRKind,
    implementation_bottleneck_formed: 'implementation_bottleneck_formed' as SWRKind,
    implementation_bottleneck_resolved: 'implementation_bottleneck_resolved' as SWRKind,
    institutional_capability_improved: 'institutional_capability_improved' as SWRKind,
    emergency_coordination_strained: 'emergency_coordination_strained' as SWRKind,
    program_coordination_completed: 'program_coordination_completed' as SWRKind
  };
  const swrKind: SWRKind = kindMap[e.kind] || ('state_capacity_became_overloaded' as SWRKind);
  return {
    id: `swr_${e.id}`,
    turn: e.turn,
    day,
    sourceSystem: 'state_capacity',
    sourceEventId: e.id,
    actorId: null,
    teamId: null,
    kind: swrKind,
    subjectType: e.regionIds.length === 1 ? 'region' : 'nation',
    subjectId: e.regionIds.length === 1 ? e.regionIds[0] : e.subjectId || 'australia',
    magnitude: e.significance === 'critical' ? 90 : e.significance === 'major' ? 75 : 55,
    significance: e.significance,
    visibility: 'public',
    observers,
    evidence: [e.text],
    before: {},
    after: { domain: e.domain },
    delta: {},
    strategicMeaning: e.text,
    affectedDomains: ['projects', 'strategy', 'regions'],
    tags: ['v1011_state_capacity', `domain:${e.domain}`, ...e.regionIds.map(r => `region:${r}`)],
    layer: 'world',
    confidence: 'high',
    claimKind: 'fact',
    causedByEventId: null,
    contributingCauses: [],
    rootEventId: `swr_${e.id}`,
    reactionDepth: 0,
    expiresTurn: e.turn + 4,
    dedupeKey: `v1011:${e.kind}:${e.domain}:${e.turn}`
  };
}

/** Part 81–85: Rival AI candidate evaluation (uses public state only; zero hidden AI bonus; supports deliberate overload near victory). */
export function evaluateAIStateCapacityCandidate(params: {
  actionType: string;
  targetId?: string | null;
  regionId?: string | null;
  isComplexNationalProgram?: boolean;
  resolvesBottleneckOrRecovery?: boolean;
  stateCapacity: NationalStateCapacityState | null | undefined;
  victoryPressure?: number;
  aggressionBias?: number;
}): {
  scoreDelta: number;
  reason: string;
  acceptedDeliberateOverload: boolean;
} {
  const {
    actionType,
    targetId,
    isComplexNationalProgram,
    resolvesBottleneckOrRecovery,
    stateCapacity,
    victoryPressure = 0,
    aggressionBias = 0.5
  } = params;
  if (!stateCapacity) {
    return { scoreDelta: 0, reason: 'State capacity inactive', acceptedDeliberateOverload: false };
  }
  // Ordinary local actions (market trade, travel, basic contract) get 0 adjustment
  const isComplex =
    Boolean(isComplexNationalProgram) ||
    /megaproject|commit_program|propose_program/i.test(actionType) ||
    Boolean(targetId && stateCapacity.implementationAssessments[targetId]?.subjectType === 'megaproject');

  const natPress = stateCapacity.domains.national_coordination.pressure;
  const interPress = stateCapacity.domains.interregional_coordination.pressure;
  const isOverloaded =
    STATE_CAPACITY_PRESSURE_RANK[natPress] >= STATE_CAPACITY_PRESSURE_RANK.overloaded ||
    STATE_CAPACITY_PRESSURE_RANK[interPress] >= STATE_CAPACITY_PRESSURE_RANK.overloaded;
  const isStrained =
    STATE_CAPACITY_PRESSURE_RANK[natPress] >= STATE_CAPACITY_PRESSURE_RANK.strained ||
    STATE_CAPACITY_PRESSURE_RANK[interPress] >= STATE_CAPACITY_PRESSURE_RANK.strained;

  if (resolvesBottleneckOrRecovery && (isStrained || isOverloaded)) {
    return {
      scoreDelta: 0.1,
      reason: 'Relieves active implementation bottleneck / recovery load',
      acceptedDeliberateOverload: false
    };
  }

  if (!isComplex) {
    return { scoreDelta: 0, reason: 'Routine action has no national coordination penalty', acceptedDeliberateOverload: false };
  }

  // Near victory or high aggression: AI may knowingly accept overload to push a winning program (Part 83, Test 31)
  if ((isOverloaded || isStrained) && (victoryPressure >= 0.72 || aggressionBias >= 0.8)) {
    return {
      scoreDelta: 0.03,
      reason: 'Aggressive end-game push: knowingly accepting implementation overload near victory',
      acceptedDeliberateOverload: true
    };
  }

  if (isOverloaded) {
    return {
      scoreDelta: -0.12,
      reason: 'National coordination is overloaded; sequencing existing programs first is preferred',
      acceptedDeliberateOverload: false
    };
  }
  if (isStrained) {
    return {
      scoreDelta: -0.06,
      reason: 'National coordination is strained; starting another complex program increases congestion',
      acceptedDeliberateOverload: false
    };
  }
  return {
    scoreDelta: 0.04,
    reason: 'Institutional capacity has healthy slack to coordinate this program',
    acceptedDeliberateOverload: false
  };
}

/** Part 94 & Test 37: Guardian warns when starting a complex program under strained/overloaded state capacity (warn-only by default). */
export function stateCapacityGuardianWarning(
  stateCapacity: NationalStateCapacityState | null | undefined,
  actionType: string,
  payload?: any
): {
  warn: boolean;
  severity: 'informational' | 'caution';
  title: string;
  text: string;
  capitalStatus: string;
  workforceStatus: string;
  coordinationStatus: string;
  reliefSuggestion: string | null;
} {
  if (!stateCapacity) {
    return { warn: false, severity: 'informational', title: '', text: '', capitalStatus: 'Available', workforceStatus: 'Available', coordinationStatus: 'Healthy', reliefSuggestion: null };
  }
  const act = String(actionType || '').toLowerCase();
  const targetId = String(payload?.programId || payload?.kind || payload?.projectId || payload?.targetId || '');
  const isStartingMajor =
    /megaproject|propose_program|commit_program|contribute_program/i.test(act) ||
    (Boolean(targetId) && Boolean(stateCapacity.implementationAssessments[targetId]));
  if (!isStartingMajor) {
    return { warn: false, severity: 'informational', title: '', text: '', capitalStatus: 'Available', workforceStatus: 'Available', coordinationStatus: 'Healthy', reliefSuggestion: null };
  }
  const natPress = stateCapacity.domains.national_coordination.pressure;
  const interPress = stateCapacity.domains.interregional_coordination.pressure;
  const maxRank = Math.max(STATE_CAPACITY_PRESSURE_RANK[natPress], STATE_CAPACITY_PRESSURE_RANK[interPress]);
  if (maxRank < STATE_CAPACITY_PRESSURE_RANK.strained) {
    return { warn: false, severity: 'informational', title: '', text: '', capitalStatus: 'Available', workforceStatus: 'Available', coordinationStatus: STATE_CAPACITY_PRESSURE_LABEL[natPress], reliefSuggestion: null };
  }
  const ass = targetId ? stateCapacity.implementationAssessments[targetId] : Object.values(stateCapacity.implementationAssessments)[0];
  const capStat = ass?.financialReadiness === 'strong' || ass?.financialReadiness === 'adequate' ? 'Available' : 'Constrained';
  const wfStat = ass?.workforceReadiness === 'strong' || ass?.workforceReadiness === 'adequate' ? 'Available' : 'Strained';
  const coordStat = `Already ${STATE_CAPACITY_PRESSURE_LABEL[maxRank >= 4 ? 'overloaded' : 'strained']}`;
  const nextCount = stateCapacity.implementationLoad.highComplexityProgramCount + 1;
  const relief = stateCapacity.activeBottlenecks[0]?.reliefPaths[0]?.label || 'Sequence after completing an active program or recovery.';

  return {
    warn: true,
    severity: maxRank >= STATE_CAPACITY_PRESSURE_RANK.overloaded ? 'caution' : 'informational',
    title: '⚠ IMPLEMENTATION OVERLOAD',
    text: `This action would advance a #${nextCount} high-complexity national program while National Coordination is ${STATE_CAPACITY_PRESSURE_LABEL[natPress]}. Capital: ${capStat} • Workforce: ${wfStat} • National Coordination: ${coordStat}.`,
    capitalStatus: capStat,
    workforceStatus: wfStat,
    coordinationStatus: coordStat,
    reliefSuggestion: relief
  };
}

/** Part 95: Contextual Action alignment (bounded metadata & small tie-breaker; NEVER alters legality). */
export function stateCapacityActionAlignment(
  stateCapacity: NationalStateCapacityState | null | undefined,
  candidate: any
): {
  score: number;
  implementationReadiness: ImplementationReadiness['overall'] | null;
  coordinationImpact: 'relieves_load' | 'neutral' | 'increases_load' | 'overloads';
  institutionalLoadImpact: number;
  reason: string;
} {
  if (!stateCapacity || !candidate) {
    return { score: 0, implementationReadiness: null, coordinationImpact: 'neutral', institutionalLoadImpact: 0, reason: '' };
  }
  const act = String(candidate.actionType || '').toLowerCase();
  const targetId = String(candidate.targetId || candidate.programId || candidate.projectId || '');
  const blob = `${candidate.title || ''} ${candidate.description || ''} ${act} ${targetId}`.toLowerCase();

  // Ordinary market trade, travel, basic contract action -> zero load impact (Part 10 & Part 99)
  if (/buy|sell|trade|travel|loan|repay|equip|shop/i.test(act) && !/megaproject|corridor|recovery/i.test(blob)) {
    return { score: 0, implementationReadiness: null, coordinationImpact: 'neutral', institutionalLoadImpact: 0, reason: '' };
  }

  const ass = targetId ? stateCapacity.implementationAssessments[targetId] : null;
  const press = stateCapacity.implementationLoad.pressure;
  const isOverloaded = STATE_CAPACITY_PRESSURE_RANK[press] >= STATE_CAPACITY_PRESSURE_RANK.overloaded;
  const isStrained = STATE_CAPACITY_PRESSURE_RANK[press] >= STATE_CAPACITY_PRESSURE_RANK.strained;

  if (/crisis|recovery|repair|restore/i.test(blob) && (stateCapacity.implementationLoad.emergencyLoad > 0 || stateCapacity.implementationLoad.recoveryLoad > 0)) {
    return {
      score: 4,
      implementationReadiness: 'ready',
      coordinationImpact: 'relieves_load',
      institutionalLoadImpact: -12,
      reason: 'relieves active emergency/recovery coordination load'
    };
  }

  if (ass || /megaproject|national_high_speed_rail|eastern_energy_supergrid|national_water_security|australian_ai_compute_network|northern_export_gateway/i.test(blob)) {
    const overall = ass?.overall || (isOverloaded ? 'high_risk' : isStrained ? 'strained' : 'ready');
    if (isOverloaded) {
      return {
        score: -4,
        implementationReadiness: overall,
        coordinationImpact: 'overloads',
        institutionalLoadImpact: 16,
        reason: 'national coordination is already overloaded'
      };
    }
    if (isStrained) {
      return {
        score: -2,
        implementationReadiness: overall,
        coordinationImpact: 'increases_load',
        institutionalLoadImpact: 12,
        reason: 'adds load to strained national coordination'
      };
    }
    return {
      score: 2,
      implementationReadiness: overall,
      coordinationImpact: 'increases_load',
      institutionalLoadImpact: 10,
      reason: 'institutions have slack to coordinate this program'
    };
  }

  return { score: 0, implementationReadiness: null, coordinationImpact: 'neutral', institutionalLoadImpact: 0, reason: '' };
}

// ---- Part 107–109: What-If Simulation (Launch Program, Complete Program/Recovery, Compare Sequences, Compare Delivery Approaches) ----

export interface StateCapacityWhatIfResult {
  scenarioLabel: string;
  liveUnchanged: boolean;
  beforePressure: Record<StateCapacityDomain, StateCapacityPressureBand>;
  afterPressure: Record<StateCapacityDomain, StateCapacityPressureBand>;
  beforeSlack: Record<StateCapacityDomain, number>;
  afterSlack: Record<StateCapacityDomain, number>;
  readiness: ImplementationReadiness | null;
  overallRisk: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  summaryLines: string[];
  comparison?: {
    optionALabel: string;
    optionASummary: string[];
    optionBLabel: string;
    optionBSummary: string[];
  } | null;
}

export function simulateStateCapacityWhatIf(
  inputs: StateCapacitySystemInputs,
  persisted: StateCapacityPersisted | null | undefined,
  scenario:
    | { kind: 'start_program'; programId: string; title?: string; regionIds?: string[]; systemsInvolved?: string[]; deliveryApproach?: NationalDeliveryApproach }
    | { kind: 'complete_program'; programId: string }
    | { kind: 'compare_sequence'; programAId: string; programBId: string }
    | { kind: 'compare_delivery_approach'; programId: string; approachA?: NationalDeliveryApproach; approachB?: NationalDeliveryApproach }
): StateCapacityWhatIfResult {
  const snapshotBefore = JSON.stringify({ inputs, persisted });
  const baseline = computeNationalStateCapacity(inputs, persisted).state;

  const beforePressure = Object.fromEntries(
    STATE_CAPACITY_DOMAINS.map(d => [d, baseline.domains[d].pressure])
  ) as Record<StateCapacityDomain, StateCapacityPressureBand>;
  const beforeSlack = Object.fromEntries(
    STATE_CAPACITY_DOMAINS.map(d => [d, baseline.domains[d].slack])
  ) as Record<StateCapacityDomain, number>;

  let simInputs: StateCapacitySystemInputs = {
    ...inputs,
    programs: (inputs.programs || []).map(p => ({ ...p })),
    crises: (inputs.crises || []).map(c => ({ ...c }))
  };
  let scenarioLabel = '';
  let targetProgramId = '';
  let comparison: StateCapacityWhatIfResult['comparison'] = null;

  if (scenario.kind === 'start_program') {
    targetProgramId = scenario.programId;
    const def = MEGAPROJECT_DEF_BY_KIND[scenario.programId as MegaprojectKind];
    const title = scenario.title || def?.title || scenario.programId;
    scenarioLabel = `Start ${title} now`;
    const existing = simInputs.programs.find(p => p.id === scenario.programId || p.kind === scenario.programId);
    if (existing) {
      existing.status = 'active';
      if (scenario.deliveryApproach) existing.deliveryApproach = scenario.deliveryApproach;
    } else {
      simInputs.programs.push({
        id: scenario.programId,
        kind: def ? scenario.programId : undefined,
        title,
        subjectType: def ? 'megaproject' : 'infrastructure_program',
        status: 'active',
        regionIds: scenario.regionIds || def?.regionIds || ['NSW', 'VIC', 'QLD'],
        systemsInvolved: scenario.systemsInvolved || ((def as any)?.primaryNetworks ? (def as any).primaryNetworks.map(String) : (def as any)?.primaryNetwork ? [String((def as any).primaryNetwork)] : ['digital', 'energy', 'research']),
        deliveryApproach: scenario.deliveryApproach || 'central_coordination'
      });
    }
  } else if (scenario.kind === 'complete_program') {
    targetProgramId = scenario.programId;
    scenarioLabel = `Complete ${scenario.programId} first`;
    simInputs.programs = simInputs.programs.map(p =>
      p.id === scenario.programId || p.kind === scenario.programId ? { ...p, status: 'completed' } : p
    );
    simInputs.crises = simInputs.crises.map(c =>
      c.id === scenario.programId || `recovery:${c.id}` === scenario.programId ? { ...c, status: 'resolved' } : c
    );
  } else if (scenario.kind === 'compare_sequence') {
    targetProgramId = scenario.programAId;
    scenarioLabel = `Sequence comparison: ${scenario.programAId} now vs after ${scenario.programBId}`;
    const startNowSim = simulateStateCapacityWhatIf(inputs, persisted, { kind: 'start_program', programId: scenario.programAId });
    const finishFirstInputs: StateCapacitySystemInputs = {
      ...inputs,
      programs: (inputs.programs || []).map(p =>
        p.id === scenario.programBId || p.kind === scenario.programBId ? { ...p, status: 'completed' } : { ...p }
      )
    };
    const afterFinishSim = simulateStateCapacityWhatIf(finishFirstInputs, persisted, { kind: 'start_program', programId: scenario.programAId });
    comparison = {
      optionALabel: `${scenario.programAId} NOW`,
      optionASummary: [
        `Advances ${scenario.programAId} immediately`,
        `National Coordination: ${STATE_CAPACITY_PRESSURE_LABEL[startNowSim.afterPressure.national_coordination]}`,
        `Overall Risk: ${startNowSim.overallRisk}`
      ],
      optionBLabel: `${scenario.programBId} FIRST`,
      optionBSummary: [
        `Completes ${scenario.programBId} before starting ${scenario.programAId}`,
        `National Coordination: ${STATE_CAPACITY_PRESSURE_LABEL[afterFinishSim.afterPressure.national_coordination]}`,
        `Future Coordination Slack: +${v1011Round(afterFinishSim.afterSlack.national_coordination - startNowSim.afterSlack.national_coordination, 1)}`
      ]
    };
    simInputs = {
      ...inputs,
      programs: [...(inputs.programs || []).map(p => ({ ...p })), {
        id: scenario.programAId,
        kind: scenario.programAId,
        title: MEGAPROJECT_DEF_BY_KIND[scenario.programAId as MegaprojectKind]?.title || scenario.programAId,
        subjectType: 'megaproject',
        status: 'active',
        regionIds: MEGAPROJECT_DEF_BY_KIND[scenario.programAId as MegaprojectKind]?.regionIds || ['NSW', 'VIC', 'ACT'],
        systemsInvolved: ['digital', 'energy', 'research']
      }]
    };
  } else if (scenario.kind === 'compare_delivery_approach') {
    targetProgramId = scenario.programId;
    const appA = scenario.approachA || 'central_coordination';
    const appB = scenario.approachB || 'regional_delegation';
    scenarioLabel = `Delivery approach comparison: ${NATIONAL_DELIVERY_APPROACH_LABEL[appA]} vs ${NATIONAL_DELIVERY_APPROACH_LABEL[appB]}`;
    const simA = simulateStateCapacityWhatIf(inputs, persisted, { kind: 'start_program', programId: scenario.programId, deliveryApproach: appA });
    const simB = simulateStateCapacityWhatIf(inputs, persisted, { kind: 'start_program', programId: scenario.programId, deliveryApproach: appB });
    comparison = {
      optionALabel: NATIONAL_DELIVERY_APPROACH_LABEL[appA].toUpperCase(),
      optionASummary: [
        `National Coordination Slack: ${simA.afterSlack.national_coordination}`,
        `Interregional Coordination Slack: ${simA.afterSlack.interregional_coordination}`,
        appA === 'central_coordination' ? 'High national consistency, higher central load' : 'Balanced network partnership'
      ],
      optionBLabel: NATIONAL_DELIVERY_APPROACH_LABEL[appB].toUpperCase(),
      optionBSummary: [
        `National Coordination Slack: ${simB.afterSlack.national_coordination}`,
        `Interregional Coordination Slack: ${simB.afterSlack.interregional_coordination}`,
        appB === 'regional_delegation' ? 'Lower central load, higher reliance on regional capability' : 'Shared stakeholder oversight'
      ]
    };
    simInputs = {
      ...inputs,
      deliveryApproachOverrides: { ...(inputs.deliveryApproachOverrides || {}), [scenario.programId]: appB }
    };
  }

  const projected = computeNationalStateCapacity(simInputs, persisted).state;
  const afterPressure = Object.fromEntries(
    STATE_CAPACITY_DOMAINS.map(d => [d, projected.domains[d].pressure])
  ) as Record<StateCapacityDomain, StateCapacityPressureBand>;
  const afterSlack = Object.fromEntries(
    STATE_CAPACITY_DOMAINS.map(d => [d, projected.domains[d].slack])
  ) as Record<StateCapacityDomain, number>;

  const readiness =
    (targetProgramId && projected.implementationAssessments[targetProgramId]) ||
    Object.values(projected.implementationAssessments)[0] ||
    null;

  const maxRank = Math.max(
    STATE_CAPACITY_PRESSURE_RANK[afterPressure.national_coordination],
    STATE_CAPACITY_PRESSURE_RANK[afterPressure.interregional_coordination],
    STATE_CAPACITY_PRESSURE_RANK[afterPressure.infrastructure_delivery]
  );
  const overallRisk: StateCapacityWhatIfResult['overallRisk'] =
    maxRank >= 5 ? 'CRITICAL' : maxRank === 4 ? 'HIGH' : maxRank === 3 ? 'MODERATE' : 'LOW';

  const summaryLines: string[] = [
    `National Coordination: ${STATE_CAPACITY_PRESSURE_LABEL[beforePressure.national_coordination]} → ${STATE_CAPACITY_PRESSURE_LABEL[afterPressure.national_coordination]} (slack ${beforeSlack.national_coordination} → ${afterSlack.national_coordination})`,
    `Interregional Coordination: ${STATE_CAPACITY_PRESSURE_LABEL[beforePressure.interregional_coordination]} → ${STATE_CAPACITY_PRESSURE_LABEL[afterPressure.interregional_coordination]} (slack ${beforeSlack.interregional_coordination} → ${afterSlack.interregional_coordination})`,
    `Overall Implementation Risk: ${overallRisk}`
  ];

  const snapshotAfter = JSON.stringify({ inputs, persisted });
  return {
    scenarioLabel,
    liveUnchanged: snapshotBefore === snapshotAfter,
    beforePressure,
    afterPressure,
    beforeSlack,
    afterSlack,
    readiness,
    overallRisk,
    summaryLines,
    comparison
  };
}

// ---- Part 105–106: Ask-the-Game Query Detection & Grounded Answer Composition (FACT / CALCULATED / INFERENCE / PROJECTION) ----

export type StateCapacityQueryTopic =
  | 'overload_why'
  | 'handle_another_megaproject'
  | 'project_hard_why'
  | 'consuming_capacity'
  | 'sequence_programs'
  | 'free_capacity'
  | 'emergency_strained_why'
  | 'hardest_regions'
  | 'stakeholder_conflict'
  | 'regional_delegation'
  | 'strongest_capability'
  | 'institutional_learning'
  | 'capital_vs_risk'
  | 'binding_constraint';

export interface StateCapacityQuery {
  topic: StateCapacityQueryTopic;
  programId: string | null;
  regionId: string | null;
  rawQuestion: string;
}

export function detectStateCapacityQuery(raw: string, gw?: GIWorld | null): StateCapacityQuery | null {
  const q = ` ${String(raw || '').toLowerCase().replace(/[’']/g, "'").replace(/[?!.,]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  if (!q.trim()) return null;

  const progMatch =
    /rail|high speed rail/.test(q) ? 'national_high_speed_rail' :
    /supergrid|energy grid|eastern energy/.test(q) ? 'eastern_energy_supergrid' :
    /water security|water program/.test(q) ? 'national_water_security' :
    /ai compute|compute network/.test(q) ? 'australian_ai_compute_network' :
    /northern export|export gateway/.test(q) ? 'northern_export_gateway' : null;

  const regMatch = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'].find(
    r => new RegExp(`\\b${r.toLowerCase()}\\b`).test(q)
  ) || null;

  if (/why is national coordination (overloaded|strained|busy|critical)|why can'?t australia handle this if i have enough money/.test(q)) {
    return { topic: 'overload_why', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  if (/can australia handle another megaproject|do i have enough state capacity|handle another (national )?program/.test(q)) {
    return { topic: 'handle_another_megaproject', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  if (/should i finish .* before starting|now or after|sequence .* before/.test(q) && (progMatch || /rail|compute|water|grid/.test(q))) {
    return { topic: 'sequence_programs', programId: progMatch || 'australian_ai_compute_network', regionId: regMatch, rawQuestion: raw };
  }
  if (/why is (this project|water security|rail|supergrid|ai compute) hard to (implement|coordinate)|why is .* hard to coordinate/.test(q)) {
    return { topic: 'project_hard_why', programId: progMatch || 'national_water_security', regionId: regMatch, rawQuestion: raw };
  }
  if (/what is consuming implementation capacity|which national program is creating the most complexity|consuming state capacity/.test(q)) {
    return { topic: 'consuming_capacity', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  if (/what would free implementation capacity|how (can|do) i (relieve|reduce|ease) (coordination|implementation|state capacity)/.test(q)) {
    return { topic: 'free_capacity', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  if (/why is emergency response (strained|overloaded|tight|critical)/.test(q)) {
    return { topic: 'emergency_strained_why', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  if (/which regions are hardest to coordinate|hardest regions? to coordinate/.test(q)) {
    return { topic: 'hardest_regions', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  if (/what stakeholder conflict is slowing|stakeholder coordination/.test(q)) {
    return { topic: 'stakeholder_conflict', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  if (/would regional delegation help|central coordination or regional delegation|delivery approach/.test(q)) {
    return { topic: 'regional_delegation', programId: progMatch || 'national_water_security', regionId: regMatch, rawQuestion: raw };
  }
  if (/what is my strongest institutional capability|strongest institutional capability/.test(q)) {
    return { topic: 'strongest_capability', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  if (/has australia become better at delivering megaprojects|institutional (learning|maturity|adaptation)/.test(q)) {
    return { topic: 'institutional_learning', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  if (/why is capital available but the project still considered high risk|money is available .* high risk/.test(q)) {
    return { topic: 'capital_vs_risk', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  if (/what is the binding constraint on my strategy|binding constraint|what is limiting this plan/.test(q) && (gw ? Boolean((gw.national as any)?.stateCapacity) : true)) {
    return { topic: 'binding_constraint', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  if (/\b(state capacity|implementation overload|implementation readiness|institutional capacity|national coordination)\b/.test(q)) {
    return { topic: 'overload_why', programId: progMatch, regionId: regMatch, rawQuestion: raw };
  }
  return null;
}

export interface StateCapacityWorldView {
  state: NationalStateCapacityState;
  persisted: StateCapacityPersisted | null;
  inputs: StateCapacitySystemInputs;
}

export function composeStateCapacityAnswer(
  query: StateCapacityQuery,
  stateCapacity: NationalStateCapacityState,
  inputs?: StateCapacitySystemInputs | null,
  persisted?: StateCapacityPersisted | null
): {
  headline: string;
  claims: Array<{ kind: 'FACT' | 'CALCULATED' | 'INFERENCE' | 'PROJECTION'; text: string }>;
  summary: string;
  followUps: string[];
} {
  const nat = stateCapacity.domains.national_coordination;
  const inter = stateCapacity.domains.interregional_coordination;
  const deliv = stateCapacity.domains.infrastructure_delivery;
  const emerg = stateCapacity.domains.emergency_response;
  const topSources = stateCapacity.implementationLoad.topLoadSources.slice(0, 4);
  const topNames = topSources.map(s => `${s.label || s.sourceId} (+${s.load})`).join(', ') || 'routine baseline activity';
  const bn = stateCapacity.activeBottlenecks[0] || null;
  const relief = bn?.reliefPaths[0] || null;

  const claims: Array<{ kind: 'FACT' | 'CALCULATED' | 'INFERENCE' | 'PROJECTION'; text: string }> = [];
  let headline = `National Coordination: ${STATE_CAPACITY_PRESSURE_LABEL[nat.pressure]} (Load ${nat.load} / Capacity ${nat.capacity})`;

  if (query.topic === 'overload_why' || query.topic === 'capital_vs_risk') {
    claims.push({
      kind: 'FACT',
      text: `${stateCapacity.implementationLoad.activeProgramCount} major national/multi-region program(s) are currently active (${topSources.slice(0, 3).map(s => s.label || s.sourceId).join(', ') || 'none'}).`
    });
    if (stateCapacity.implementationLoad.emergencyLoad > 0 || stateCapacity.implementationLoad.recoveryLoad > 0) {
      claims.push({
        kind: 'FACT',
        text: `Active emergency/recovery operations add +${v1011Round(stateCapacity.implementationLoad.emergencyLoad + stateCapacity.implementationLoad.recoveryLoad, 1)} coordination load.`
      });
    }
    claims.push({
      kind: 'CALCULATED',
      text: `National Coordination load is ${nat.load} against capacity ${nat.capacity} (slack ${nat.slack}), and Interregional Coordination load is ${inter.load} against capacity ${inter.capacity}.`
    });
    claims.push({
      kind: 'INFERENCE',
      text: STATE_CAPACITY_PRESSURE_RANK[nat.pressure] >= STATE_CAPACITY_PRESSURE_RANK.strained
        ? `Institutional coordination — not financial capital — is currently the primary implementation constraint.`
        : `National institutions currently have healthy coordination slack (${nat.slack}).`
    });
    claims.push({
      kind: 'PROJECTION',
      text: relief
        ? `${relief.label} would relieve approximately ${relief.estimatedLoadRelief} load and ease coordination pressure.`
        : `Starting additional multi-region megaprojects simultaneously will tighten national coordination slack.`
    });
  } else if (query.topic === 'handle_another_megaproject' || query.topic === 'sequence_programs') {
    const targetProg = query.programId || 'australian_ai_compute_network';
    const sim = inputs
      ? simulateStateCapacityWhatIf(inputs, persisted, { kind: 'start_program', programId: targetProg })
      : null;
    headline = `Can Australia handle ${targetProg.replace(/_/g, ' ')} right now?`;
    claims.push({
      kind: 'FACT',
      text: `Current National Coordination is ${STATE_CAPACITY_PRESSURE_LABEL[nat.pressure]} with ${stateCapacity.implementationLoad.highComplexityProgramCount} high-complexity program(s) active.`
    });
    claims.push({
      kind: 'CALCULATED',
      text: `Available National Coordination slack is ${nat.slack} and Infrastructure Delivery slack is ${deliv.slack}.`
    });
    claims.push({
      kind: 'INFERENCE',
      text: STATE_CAPACITY_PRESSURE_RANK[nat.pressure] >= STATE_CAPACITY_PRESSURE_RANK.overloaded
        ? `Launching another megaproject now will deliberately overload national implementation capacity.`
        : `Australia can take on another program, though interregional coordination will tighten.`
    });
    claims.push({
      kind: 'PROJECTION',
      text: sim
        ? `Starting ${targetProg.replace(/_/g, ' ')} now shifts National Coordination from ${STATE_CAPACITY_PRESSURE_LABEL[sim.beforePressure.national_coordination]} to ${STATE_CAPACITY_PRESSURE_LABEL[sim.afterPressure.national_coordination]} (Overall Risk: ${sim.overallRisk}).`
        : `Completing an active stage first would free ~16–18 coordination slack before launch.`
    });
  } else if (query.topic === 'project_hard_why') {
    const pid = query.programId || Object.keys(stateCapacity.implementationAssessments)[0] || 'national_water_security';
    const ass = stateCapacity.implementationAssessments[pid] || Object.values(stateCapacity.implementationAssessments)[0];
    headline = `${ass?.label || pid}: Overall Implementation Readiness is ${(ass?.overall || 'strained').toUpperCase()}`;
    claims.push({
      kind: 'FACT',
      text: `${ass?.label || pid} spans ${(ass?.regionIds || ['NSW', 'VIC', 'SA']).join(', ')} (${ass?.complexity || 'high'} complexity).`
    });
    claims.push({
      kind: 'CALCULATED',
      text: `Readiness breakdown — Capital: ${ass?.financialReadiness || 'strong'}, Workforce: ${ass?.workforceReadiness || 'adequate'}, Infrastructure: ${ass?.infrastructureReadiness || 'adequate'}, Coordination: ${ass?.coordinationReadiness || 'strained'}, Stakeholders: ${ass?.stakeholderReadiness || 'mixed'}.`
    });
    claims.push({
      kind: 'INFERENCE',
      text: `Primary bottleneck for ${ass?.label || pid} is ${ass?.bottlenecks[0] || 'Interregional Coordination'}.`
    });
    claims.push({
      kind: 'PROJECTION',
      text: `Using Regional Delegation or finishing an overlapping regional program would improve coordination readiness.`
    });
  } else if (query.topic === 'regional_delegation') {
    const pid = query.programId || 'national_water_security';
    headline = `Delivery Approach Tradeoff for ${pid.replace(/_/g, ' ')}`;
    claims.push({
      kind: 'FACT',
      text: `Current delivery approach for ${pid.replace(/_/g, ' ')} is ${NATIONAL_DELIVERY_APPROACH_LABEL[stateCapacity.deliveryApproaches?.[pid] || 'central_coordination']}.`
    });
    claims.push({
      kind: 'CALCULATED',
      text: `National Coordination slack is ${nat.slack} while Interregional Coordination slack is ${inter.slack}.`
    });
    claims.push({
      kind: 'INFERENCE',
      text: `Central Coordination maximizes national consistency at higher central load; Regional Delegation lowers central load by ~26% while relying more on regional capability.`
    });
    claims.push({
      kind: 'PROJECTION',
      text: `Switching ${pid.replace(/_/g, ' ')} to Regional Delegation would reduce National Coordination load by ~6–9 points while shifting delivery weight to participating states.`
    });
  } else if (query.topic === 'strongest_capability' || query.topic === 'institutional_learning') {
    const strongest = stateCapacity.institutionalCapabilities.find(c => c.id === stateCapacity.strongestCapabilityId) || stateCapacity.institutionalCapabilities[0];
    headline = `Strongest Institutional Capability: ${strongest?.label || 'National Project Coordination'} (${INSTITUTIONAL_MATURITY_LABEL[strongest?.maturity || 'capable']})`;
    claims.push({
      kind: 'FACT',
      text: `Australia has recorded ${stateCapacity.adaptation.successfulResponses.length} major institutional delivery/recovery milestone(s) and ${stateCapacity.adaptation.learnedCapabilities.length} domain learning signal(s).`
    });
    claims.push({
      kind: 'CALCULATED',
      text: `${strongest?.label || 'National Project Coordination'} strength is ${strongest?.strength || 65} (${INSTITUTIONAL_MATURITY_LABEL[strongest?.maturity || 'capable']}), while current domain pressure is ${STATE_CAPACITY_PRESSURE_LABEL[strongest?.currentPressure || 'healthy']}.`
    });
    claims.push({
      kind: 'INFERENCE',
      text: `Institutional maturity changes gradually through real program completions and network integration, subject to diminishing returns.`
    });
    claims.push({
      kind: 'PROJECTION',
      text: `Completing active multi-region megaprojects will further strengthen Infrastructure Planning and Interregional Delivery.`
    });
  } else {
    headline = `Binding Strategic Constraint: ${(stateCapacity.primaryBindingConstraint || 'state_capacity').replace(/_/g, ' ').toUpperCase()}`;
    claims.push({
      kind: 'FACT',
      text: `Top implementation load sources: ${topNames}.`
    });
    claims.push({
      kind: 'CALCULATED',
      text: `Domain pressures — National Coordination: ${STATE_CAPACITY_PRESSURE_LABEL[nat.pressure]} (${nat.load}/${nat.capacity}), Interregional: ${STATE_CAPACITY_PRESSURE_LABEL[inter.pressure]} (${inter.load}/${inter.capacity}), Delivery: ${STATE_CAPACITY_PRESSURE_LABEL[deliv.pressure]} (${deliv.load}/${deliv.capacity}), Emergency: ${STATE_CAPACITY_PRESSURE_LABEL[emerg.pressure]} (${emerg.load}/${emerg.capacity}).`
    });
    claims.push({
      kind: 'INFERENCE',
      text: bn
        ? bn.explanation
        : `State capacity is currently balanced across all institutional domains.`
    });
    claims.push({
      kind: 'PROJECTION',
      text: relief
        ? `Recommended relief path: ${relief.label} (−${relief.estimatedLoadRelief} load).`
        : `You have institutional headroom to advance your next strategic phase.`
    });
  }

  return {
    headline,
    claims,
    summary: claims.map(c => `[${c.kind}] ${c.text}`).join(' '),
    followUps: [
      'Why is national coordination overloaded?',
      'Can Australia handle another megaproject?',
      'What would free implementation capacity?',
      'Would regional delegation help?'
    ]
  };
}

export function composeStateCapacityGIAnswer(
  query: StateCapacityQuery,
  gw: GIWorld
): GIComposePart & { shape: GIAnswerShape } {
  const scView = (gw.national as any)?.stateCapacity as StateCapacityWorldView | undefined;
  const st = scView?.state;
  if (!st) {
    return {
      title: 'State Capacity is not active in this match.',
      shape: 'explanation',
      sections: [],
      buttons: []
    };
  }
  const ans = composeStateCapacityAnswer(query, st, scView?.inputs, scView?.persisted);
  const mkClaim = (c: { kind: 'FACT' | 'CALCULATED' | 'INFERENCE' | 'PROJECTION'; text: string }) =>
    claim(
      c.text,
      c.kind === 'FACT' || c.kind === 'CALCULATED' ? 'fact' : c.kind === 'PROJECTION' ? 'projection' : 'inference',
      c.kind === 'FACT' ? 'confirmed' : c.kind === 'CALCULATED' ? 'high' : 'moderate',
      ['v1011.state_capacity']
    );
  return {
    title: ans.headline,
    shape: 'explanation',
    sections: [
      { id: 'sc11_fact', heading: 'Fact & Calculated Load', claims: ans.claims.filter(c => c.kind === 'FACT' || c.kind === 'CALCULATED').map(mkClaim) },
      { id: 'sc11_infer', heading: 'Strategic Inference & Projection', claims: ans.claims.filter(c => c.kind === 'INFERENCE' || c.kind === 'PROJECTION').map(mkClaim) }
    ],
    buttons: ans.followUps.slice(0, 3).map((q, idx) => ({ id: `sc11_ask_${idx}`, label: q, kind: 'ask' as const, query: q }))
  };
}

// ---- Part 124–127: Post-Match Debrief (Governance & State Capacity + National / Capital / Workforce Story) ----

export function buildStateCapacityDebrief(
  state: NationalStateCapacityState | null | undefined,
  persisted: StateCapacityPersisted | null | undefined
): {
  strongestCapability: string;
  largestOverload: string;
  mostComplexProgram: string;
  largestCoordinationChallenge: string;
  mostImportantImprovement: string;
  mostSuccessfulRecovery: string;
  timeline: string[];
  story: string[];
  capitalVsGovernanceNote: string;
  workforceVsGovernanceNote: string;
} {
  if (!state) {
    return {
      strongestCapability: 'National Project Coordination',
      largestOverload: 'None recorded',
      mostComplexProgram: 'None recorded',
      largestCoordinationChallenge: 'None recorded',
      mostImportantImprovement: 'Baseline institutional stability maintained',
      mostSuccessfulRecovery: 'None recorded',
      timeline: [],
      story: [],
      capitalVsGovernanceNote: '',
      workforceVsGovernanceNote: ''
    };
  }
  const strongest =
    state.institutionalCapabilities.find(c => c.id === state.strongestCapabilityId) ||
    [...state.institutionalCapabilities].sort((a, b) => b.strength - a.strength)[0];
  const strongestCapability = strongest
    ? `${strongest.label || strongest.id} (${INSTITUTIONAL_MATURITY_LABEL[strongest.maturity]})`
    : 'National Project Coordination';

  const overloads = persisted?.adaptation?.recentOverloads || state.adaptation.recentOverloads || [];
  const worstOvl = [...overloads].sort((a, b) => b.peakLoad - a.peakLoad)[0];
  const largestOverload = worstOvl
    ? `Turn ${worstOvl.startedTurn}${worstOvl.resolvedTurn ? `–${worstOvl.resolvedTurn}` : '+'} (${STATE_CAPACITY_DOMAIN_LABEL[worstOvl.domain]}: ${worstOvl.causeIds.join(' + ') || 'concurrent programs'})`
    : 'No critical coordination overload occurred';

  const topProgSource = state.implementationLoad.topLoadSources.find(s => s.sourceSystem === 'megaprojects' || s.sourceSystem === 'infrastructure');
  const mostComplexProgram = topProgSource?.label || state.adaptation.successfulResponses[0]?.summary || 'Regional Infrastructure Program';

  const topChallenge = state.coordinationPressures[0]?.explanation || state.activeBottlenecks[0]?.explanation || 'Routine interregional balancing';
  const topLearn = state.adaptation.learnedCapabilities[0];
  const mostImportantImprovement = topLearn
    ? `${INSTITUTIONAL_CAPABILITY_LABEL[topLearn.capabilityId]} (+${topLearn.effectiveGain} from ${topLearn.summary})`
    : 'Steady institutional coordination across regions';

  const recSucc = state.adaptation.successfulResponses.find(s => s.subjectType === 'recovery');
  const mostSuccessfulRecovery = recSucc ? recSucc.summary : 'No major emergency recovery required';

  const timeline = [
    `Strongest Institutional Capability: ${strongestCapability}`,
    `Largest Implementation Overload: ${largestOverload}`,
    `Most Complex Program: ${mostComplexProgram}`,
    `Most Important Institutional Improvement: ${mostImportantImprovement}`
  ];

  const story: string[] = [];
  if (overloads.length > 0 && state.adaptation.successfulResponses.length > 0) {
    story.push(
      `Australia's economic transformation temporarily stretched its coordination capacity (${largestOverload}), before completed programs and institutional learning expanded ${strongestCapability}.`
    );
  } else if (overloads.length > 0) {
    story.push(
      `Simultaneous national ambitions pushed ${STATE_CAPACITY_DOMAIN_LABEL[worstOvl.domain]} into ${STATE_CAPACITY_PRESSURE_LABEL[worstOvl.peakPressure]}, making state capacity a defining strategic constraint.`
    );
  } else {
    story.push(
      `Australia sequenced its major infrastructure and regional development within institutional capacity limits, led by ${strongestCapability}.`
    );
  }

  return {
    strongestCapability,
    largestOverload,
    mostComplexProgram,
    largestCoordinationChallenge: topChallenge,
    mostImportantImprovement,
    mostSuccessfulRecovery,
    timeline,
    story,
    capitalVsGovernanceNote: 'Capital availability (V10.9) and institutional implementation capacity (V10.11) operated as distinct strategic constraints.',
    workforceVsGovernanceNote: 'Specialist workforce depth (V10.10) and national coordination capacity (V10.11) evolved along independent structural paths.'
  };
}

