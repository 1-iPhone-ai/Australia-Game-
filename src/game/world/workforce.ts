// <imports> written by `npm run imports`: do not edit this block
import { type NationalSystemicRiskState } from './resilience';
import { type EconomicGeographyState } from './economic-geography';
import { type StrategicCapitalState } from './strategic-capital';
// </imports>
// ============================================================================
// SECTION 20AC: V10.10 WORKFORCE, SKILLS & HUMAN CAPITAL
// ============================================================================
// MONEY CAN FUND IT • INFRASTRUCTURE CAN ENABLE IT • BUT PEOPLE MUST MAKE IT WORK
// Strategic abstraction of workforce capacity, demand, pressure, structural depth,
// regional talent access, training capacity, mobility, automation skill shifts,
// infrastructure delivery capacity, and project staffing readiness.
// Never creates literal population counts, recruitment currencies, or extra AI actions,
// and never mutates canonical cash, AP, project costs, or faction standing.

export type EconomicRegionId = 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'ACT' | 'NT';

export type WorkforceSkillDomain =
  | 'general'
  | 'construction'
  | 'engineering'
  | 'industrial'
  | 'resources'
  | 'energy'
  | 'digital'
  | 'research'
  | 'logistics'
  | 'agriculture'
  | 'services';

export const ECONOMIC_REGION_IDS: readonly EconomicRegionId[] = [
  'NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'
] as const;

export const WORKFORCE_SKILL_DOMAINS: readonly WorkforceSkillDomain[] = [
  'general',
  'construction',
  'engineering',
  'industrial',
  'resources',
  'energy',
  'digital',
  'research',
  'logistics',
  'agriculture',
  'services'
] as const;

export type WorkforcePressureBand =
  | 'surplus'
  | 'healthy'
  | 'tight'
  | 'strained'
  | 'critical';

export const WORKFORCE_PRESSURE_BANDS: readonly WorkforcePressureBand[] = [
  'surplus', 'healthy', 'tight', 'strained', 'critical'
] as const;

export type WorkforceDepthBand =
  | 'limited'
  | 'developing'
  | 'established'
  | 'deep'
  | 'world_class';

export const WORKFORCE_DEPTH_BANDS: readonly WorkforceDepthBand[] = [
  'limited', 'developing', 'established', 'deep', 'world_class'
] as const;

export type WorkforceConcentrationLevel =
  | 'balanced'
  | 'moderate'
  | 'high'
  | 'fragile';

export type WorkforceReadinessLevel =
  | 'strong'
  | 'adequate'
  | 'strained'
  | 'weak'
  | 'blocking';

export type CapabilityStaffingState =
  | 'ready'
  | 'constrained'
  | 'degraded'
  | 'understaffed';

export const WORKFORCE_DOMAIN_LABELS: Record<WorkforceSkillDomain, string> = {
  general: 'General Workforce',
  construction: 'Construction & Civil Delivery',
  engineering: 'Advanced Engineering',
  industrial: 'Industrial & Manufacturing',
  resources: 'Resources & Extraction',
  energy: 'Energy & Grid Operations',
  digital: 'Digital & Compute Talent',
  research: 'Research & Scientific Talent',
  logistics: 'Logistics & Supply Operations',
  agriculture: 'Agri-Water & Bio-Production',
  services: 'Commercial & Institutional Services'
};

export const WORKFORCE_PRESSURE_LABELS: Record<WorkforcePressureBand, string> = {
  surplus: 'Surplus',
  healthy: 'Healthy',
  tight: 'Tight',
  strained: 'Strained',
  critical: 'Critical'
};

export const WORKFORCE_DEPTH_LABELS: Record<WorkforceDepthBand, string> = {
  limited: 'Limited',
  developing: 'Developing',
  established: 'Established',
  deep: 'Deep',
  world_class: 'World-Class'
};

export const WORKFORCE_CONCENTRATION_LABELS: Record<WorkforceConcentrationLevel, string> = {
  balanced: 'Balanced Distribution',
  moderate: 'Moderate Metro Concentration',
  high: 'High Metro Concentration',
  fragile: 'Fragile Single-Corridor Concentration'
};

export const WORKFORCE_PRESSURE_RANK: Record<WorkforcePressureBand, number> = {
  surplus: 0,
  healthy: 1,
  tight: 2,
  strained: 3,
  critical: 4
};

export const WORKFORCE_DEPTH_RANK: Record<WorkforceDepthBand, number> = {
  limited: 0,
  developing: 1,
  established: 2,
  deep: 3,
  world_class: 4
};

export const V1010_LIMITS = {
  maxBottlenecks: 12,
  maxCompetitions: 10,
  maxTransitions: 24,
  maxHistory: 60,
  maxEvidencePerItem: 8,
  maxEventsPerTurn: 4,
  maxDepthGainPerTurn: 8.5,
  maxDepthLossPerTurn: 4.5,
  maxSingleProjectDepthBoost: 11,
  aiCandidateModCap: 0.12
} as const;

export const V1010_THRESHOLDS = {
  pressureSurplusRatio: 0.48,
  pressureHealthyRatio: 0.74,
  pressureTightRatio: 0.94,
  pressureStrainedRatio: 1.16,
  hysteresisMargin: 0.04,
  depthDeveloping: 34,
  depthEstablished: 52,
  depthDeep: 70,
  depthWorldClass: 85,
  depthHysteresisPoints: 2.5,
  concentrationHighShare: 0.44,
  concentrationFragileShare: 0.56,
  talentHubMinDepth: 68
} as const;

export interface WorkforceEvidenceItem {
  sourceSystem: string;
  sourceId: string;
  label: string;
  value: string;
  impact: 'positive' | 'neutral' | 'negative';
}

export interface WorkforceDemandContributor {
  sourceId: string;
  sourceName: string;
  sourceType: 'project' | 'megaproject' | 'infrastructure' | 'capability' | 'crisis_recovery' | 'industry';
  domain: WorkforceSkillDomain;
  regionId?: EconomicRegionId;
  demandAmount: number;
  isTemporary: boolean;
}

export interface WorkforceDomainProfile {
  domain: WorkforceSkillDomain;
  label: string;
  capacityScore: number;
  demandScore: number;
  pressureRatio: number;
  pressureBand: WorkforcePressureBand;
  specialistDepth: number;
  depthBand: WorkforceDepthBand;
  trainingSupport: number;
  mobilitySupport: number;
  automationShiftModifier: number;
  topDemandContributors: WorkforceDemandContributor[];
  summary: string;
  evidence: WorkforceEvidenceItem[];
}

export interface RegionalWorkforceProfile {
  regionId: EconomicRegionId;
  name: string;
  workforceCapacity: number;
  workforceDemand: number;
  pressureRatio: number;
  pressureBand: WorkforcePressureBand;
  specialistDepth: number;
  depthBand: WorkforceDepthBand;
  talentAccess: number;
  trainingCapacity: number;
  mobilitySupport: number;
  deliveryCapacity: number;
  strongestDomains: WorkforceSkillDomain[];
  constrainedDomains: WorkforceSkillDomain[];
  isTalentHub: boolean;
  concentrationShare: number;
  summary: string;
  evidence: WorkforceEvidenceItem[];
}

export interface WorkforceBottleneck {
  id: string;
  title: string;
  domain: WorkforceSkillDomain;
  regionId?: EconomicRegionId;
  severity: 'watch' | 'moderate' | 'high' | 'critical';
  pressureBand: WorkforcePressureBand;
  depthBand: WorkforceDepthBand;
  cause: string;
  effect: string;
  mitigationHint: string;
  affectedProjects: string[];
  affectedCapabilities: string[];
  evidence: WorkforceEvidenceItem[];
}

export interface WorkforceCompetitionSummary {
  id: string;
  domain: WorkforceSkillDomain;
  competingProjects: Array<{
    id: string;
    name: string;
    demandShare: number;
  }>;
  combinedDemand: number;
  availableCapacity: number;
  competitionIntensity: 'moderate' | 'high' | 'severe';
  sequencingRecommendation: string;
}

export interface WorkforceReadinessAssessment {
  targetId: string;
  targetName: string;
  targetType: 'project' | 'megaproject' | 'industry' | 'capability';
  regionId?: EconomicRegionId;
  readiness: WorkforceReadinessLevel;
  workforceFactor: number;
  primaryBottleneckDomain?: WorkforceSkillDomain;
  deliveryPaceModifier: number;
  executionRiskModifier: number;
  operatingEfficiencyModifier: number;
  summary: string;
  recommendations: string[];
  evidence: WorkforceEvidenceItem[];
}

export interface CapabilityStaffingAssessment {
  capabilityId: string;
  capabilityName: string;
  requiredDomains: WorkforceSkillDomain[];
  staffingState: CapabilityStaffingState;
  effectivenessModifier: number;
  bottleneckDomain?: WorkforceSkillDomain;
  summary: string;
  evidence: WorkforceEvidenceItem[];
}

export interface WorkforceBindingConstraint {
  hasConstraint: boolean;
  domain?: WorkforceSkillDomain;
  regionId?: EconomicRegionId;
  headline: string;
  cause: string;
  effect: string;
  recommendedResponse: string;
}

export interface WorkforceTransitionRecord {
  id: string;
  turn: number;
  kind:
    | 'pressure_shift'
    | 'depth_shift'
    | 'bottleneck_emerged'
    | 'bottleneck_resolved'
    | 'competition_intensified'
    | 'concentration_warning'
    | 'automation_shift';
  fromState: string;
  toState: string;
  domain?: WorkforceSkillDomain;
  regionId?: EconomicRegionId;
  reason: string;
}

export interface WorkforceEventNotification {
  id: string;
  turn: number;
  severity: 'info' | 'positive' | 'warning' | 'critical';
  title: string;
  message: string;
  domain?: WorkforceSkillDomain;
  regionId?: EconomicRegionId;
}

export interface WorkforceHistoryEntry {
  turn: number;
  nationalCapacity: number;
  nationalDemand: number;
  pressureRatio: number;
  pressureBand: WorkforcePressureBand;
  specialistDepth: number;
  depthBand: WorkforceDepthBand;
  deliveryCapacity: number;
  trainingCapacity: number;
  talentAccess: number;
  concentrationRiskScore: number;
  bottleneckCount: number;
  competitionCount: number;
  summary: string;
}

export interface WorkforcePersistedState {
  version: '10.10.0';
  lastComputedTurn: number;
  lastInputHash: string;
  lastPressureBand: WorkforcePressureBand;
  lastDepthBand: WorkforceDepthBand;
  domainDepthBands: Record<WorkforceSkillDomain, WorkforceDepthBand>;
  domainPressureBands: Record<WorkforceSkillDomain, WorkforcePressureBand>;
  regionPressureBands: Record<EconomicRegionId, WorkforcePressureBand>;
  regionDepthBands: Record<EconomicRegionId, WorkforceDepthBand>;
  domainDepthScores: Record<WorkforceSkillDomain, number>;
  history: WorkforceHistoryEntry[];
  transitions: WorkforceTransitionRecord[];
  activeBottleneckIds: string[];
}

export interface NationalWorkforceState {
  version: '10.10.0';
  turn: number;
  nationalWorkforceCapacity: number;
  nationalWorkforceDemand: number;
  nationalPressureRatio: number;
  nationalPressureBand: WorkforcePressureBand;
  nationalSpecialistDepth: number;
  nationalDepthBand: WorkforceDepthBand;
  nationalDeliveryCapacity: number;
  nationalTrainingCapacity: number;
  nationalMobilitySupport: number;
  nationalTalentAccess: number;
  concentrationRisk: WorkforceConcentrationLevel;
  concentrationRiskScore: number;
  concentrationSummary: string;
  automationShiftSummary: string;
  bindingConstraint: WorkforceBindingConstraint;
  domains: Record<WorkforceSkillDomain, WorkforceDomainProfile>;
  regions: Record<EconomicRegionId, RegionalWorkforceProfile>;
  bottlenecks: WorkforceBottleneck[];
  competitions: WorkforceCompetitionSummary[];
  projectReadiness: Record<string, WorkforceReadinessAssessment>;
  capabilityStaffing: Record<string, CapabilityStaffingAssessment>;
  history: WorkforceHistoryEntry[];
  transitions: WorkforceTransitionRecord[];
  nationalSummary: string;
  evidence: WorkforceEvidenceItem[];
}

export interface WorkforcePublicWorldView {
  turn: number;
  nationalPressureBand: WorkforcePressureBand;
  nationalDepthBand: WorkforceDepthBand;
  nationalWorkforceCapacity: number;
  nationalWorkforceDemand: number;
  nationalSpecialistDepth: number;
  nationalDeliveryCapacity: number;
  nationalTrainingCapacity: number;
  nationalTalentAccess: number;
  concentrationRisk: WorkforceConcentrationLevel;
  bottleneckDomains: WorkforceSkillDomain[];
  strainedRegions: EconomicRegionId[];
  talentHubRegions: EconomicRegionId[];
  domainPressureBands: Record<WorkforceSkillDomain, WorkforcePressureBand>;
  domainDepthBands: Record<WorkforceSkillDomain, WorkforceDepthBand>;
  regionPressureBands: Record<EconomicRegionId, WorkforcePressureBand>;
  headline: string;
}

export interface WorkforceComputationResult {
  state: NationalWorkforceState;
  persisted: WorkforcePersistedState;
  worldView: WorkforcePublicWorldView;
  events: WorkforceEventNotification[];
}

export interface WorkforceProjectInput {
  id: string;
  name: string;
  category: string;
  status: 'planned' | 'under_construction' | 'in_progress' | 'active' | 'operational' | 'completed' | 'damaged';
  regionId?: EconomicRegionId;
  scale: number;
  isMegaproject?: boolean;
  componentProjectIds?: string[];
  requiredDomains?: WorkforceSkillDomain[];
  tags?: string[];
}

export interface WorkforceInfrastructureInput {
  id: string;
  name: string;
  category: string;
  regionId?: EconomicRegionId;
  capacity: number;
  condition: number;
  maintenanceStrain?: number;
  damaged?: boolean;
}

export interface WorkforceRegionInput {
  regionId: EconomicRegionId;
  name?: string;
  infrastructureCapacity: number;
  corridorConnectivity: number;
  educationInfrastructure?: number;
  researchInfrastructure?: number;
  digitalConnectivity?: number;
  industrialOutput?: number;
  strain?: number;
}

export interface WorkforceCapabilityInput {
  id: string;
  name: string;
  domain: string;
  active: boolean;
  level: number;
  automationShift?: number;
  requiredDomains?: WorkforceSkillDomain[];
}

export interface WorkforcePriorityInput {
  id: string;
  domain: string;
  intensity: number;
  active: boolean;
}

export interface WorkforceCrisisInput {
  id: string;
  name: string;
  regionId?: EconomicRegionId;
  severity: 'none' | 'low' | 'moderate' | 'high' | 'critical';
  recoveryDemand?: number;
  affectedDomains?: WorkforceSkillDomain[];
}

export interface WorkforceSystemInputs {
  turn: number;
  projects?: WorkforceProjectInput[];
  infrastructure?: WorkforceInfrastructureInput[];
  regions?: WorkforceRegionInput[];
  capabilities?: WorkforceCapabilityInput[];
  priorities?: WorkforcePriorityInput[];
  crises?: WorkforceCrisisInput[];
  economicGeography?: EconomicGeographyState | null;
  strategicCapital?: StrategicCapitalState | null;
  systemicRisk?: NationalSystemicRiskState | null;
  policyPosture?: {
    educationFocus: number;
    innovationFocus: number;
    trainingFocus: number;
    mobilityFocus: number;
    industrialFocus: number;
  };
}

export const v1010R = (x: number, d = 1): number => {
  const f = Math.pow(10, d);
  return Math.round((Number.isFinite(x) ? x : 0) * f) / f;
};
export const v1010C = (x: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, Number.isFinite(x) ? x : lo));

