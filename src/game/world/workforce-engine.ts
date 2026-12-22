// <imports> written by `npm run imports`: do not edit this block
import { type NationalSystemicRiskState } from './resilience';
import { type NationalPrioritiesState } from './national-priorities';
import { type EconomicGeographyState } from './economic-geography';
import { type StrategicCapitalState } from './strategic-capital';
import {
  type CapabilityStaffingAssessment, type CapabilityStaffingState, ECONOMIC_REGION_IDS, type EconomicRegionId, type NationalWorkforceState,
  type RegionalWorkforceProfile, V1010_LIMITS, V1010_THRESHOLDS, v1010C, v1010R, WORKFORCE_CONCENTRATION_LABELS, WORKFORCE_DEPTH_BANDS,
  WORKFORCE_DEPTH_LABELS, WORKFORCE_DEPTH_RANK, WORKFORCE_DOMAIN_LABELS, WORKFORCE_PRESSURE_BANDS, WORKFORCE_PRESSURE_LABELS, WORKFORCE_PRESSURE_RANK,
  WORKFORCE_SKILL_DOMAINS, type WorkforceBindingConstraint, type WorkforceBottleneck, type WorkforceCapabilityInput, type WorkforceCompetitionSummary,
  type WorkforceComputationResult, type WorkforceConcentrationLevel, type WorkforceCrisisInput, type WorkforceDemandContributor, type WorkforceDepthBand,
  type WorkforceDomainProfile, type WorkforceEventNotification, type WorkforceEvidenceItem, type WorkforceHistoryEntry, type WorkforceInfrastructureInput,
  type WorkforcePersistedState, type WorkforcePressureBand, type WorkforcePriorityInput, type WorkforceProjectInput, type WorkforcePublicWorldView,
  type WorkforceReadinessAssessment, type WorkforceReadinessLevel, type WorkforceRegionInput, type WorkforceSkillDomain, type WorkforceSystemInputs,
  type WorkforceTransitionRecord,
} from './workforce';
// </imports>
// ============================================================================
// SECTION 20AC — PART 2: CORE WORKFORCE ENGINE & PERSISTENCE
// ============================================================================

export interface RegionWorkforceBaseline {
  regionId: EconomicRegionId;
  name: string;
  baseWorkforceCapacity: number;
  baseSpecialistDepth: number;
  baseTrainingCapacity: number;
  baseTalentAccess: number;
  baseMobilitySupport: number;
  baseDeliveryCapacity: number;
  domainCapacityWeights: Record<WorkforceSkillDomain, number>;
  domainDepthWeights: Record<WorkforceSkillDomain, number>;
  isMetroKnowledgeHub: boolean;
  isResourceCorridorRegion: boolean;
  isFrontierRegion: boolean;
}

export const REGION_WORKFORCE_BASELINES: Record<EconomicRegionId, RegionWorkforceBaseline> = {
  NSW: {
    regionId: 'NSW',
    name: 'New South Wales',
    baseWorkforceCapacity: 78,
    baseSpecialistDepth: 74,
    baseTrainingCapacity: 76,
    baseTalentAccess: 80,
    baseMobilitySupport: 76,
    baseDeliveryCapacity: 75,
    domainCapacityWeights: {
      general: 1.18, construction: 1.12, engineering: 1.16, industrial: 1.10,
      resources: 0.92, energy: 1.05, digital: 1.28, research: 1.24,
      logistics: 1.15, agriculture: 0.95, services: 1.28
    },
    domainDepthWeights: {
      general: 1.10, construction: 1.10, engineering: 1.18, industrial: 1.08,
      resources: 0.94, energy: 1.06, digital: 1.30, research: 1.26,
      logistics: 1.12, agriculture: 0.96, services: 1.25
    },
    isMetroKnowledgeHub: true,
    isResourceCorridorRegion: false,
    isFrontierRegion: false
  },
  VIC: {
    regionId: 'VIC',
    name: 'Victoria',
    baseWorkforceCapacity: 75,
    baseSpecialistDepth: 73,
    baseTrainingCapacity: 77,
    baseTalentAccess: 78,
    baseMobilitySupport: 75,
    baseDeliveryCapacity: 73,
    domainCapacityWeights: {
      general: 1.15, construction: 1.10, engineering: 1.18, industrial: 1.18,
      resources: 0.80, energy: 1.02, digital: 1.24, research: 1.26,
      logistics: 1.14, agriculture: 0.98, services: 1.22
    },
    domainDepthWeights: {
      general: 1.08, construction: 1.08, engineering: 1.20, industrial: 1.18,
      resources: 0.82, energy: 1.04, digital: 1.25, research: 1.28,
      logistics: 1.12, agriculture: 0.98, services: 1.22
    },
    isMetroKnowledgeHub: true,
    isResourceCorridorRegion: false,
    isFrontierRegion: false
  },
  QLD: {
    regionId: 'QLD',
    name: 'Queensland',
    baseWorkforceCapacity: 68,
    baseSpecialistDepth: 60,
    baseTrainingCapacity: 63,
    baseTalentAccess: 65,
    baseMobilitySupport: 66,
    baseDeliveryCapacity: 69,
    domainCapacityWeights: {
      general: 1.06, construction: 1.14, engineering: 1.06, industrial: 1.02,
      resources: 1.26, energy: 1.14, digital: 0.94, research: 0.96,
      logistics: 1.12, agriculture: 1.18, services: 1.02
    },
    domainDepthWeights: {
      general: 1.02, construction: 1.10, engineering: 1.05, industrial: 1.00,
      resources: 1.22, energy: 1.12, digital: 0.92, research: 0.95,
      logistics: 1.08, agriculture: 1.15, services: 1.00
    },
    isMetroKnowledgeHub: false,
    isResourceCorridorRegion: true,
    isFrontierRegion: false
  },
  WA: {
    regionId: 'WA',
    name: 'Western Australia',
    baseWorkforceCapacity: 64,
    baseSpecialistDepth: 62,
    baseTrainingCapacity: 60,
    baseTalentAccess: 61,
    baseMobilitySupport: 63,
    baseDeliveryCapacity: 68,
    domainCapacityWeights: {
      general: 0.98, construction: 1.12, engineering: 1.15, industrial: 1.04,
      resources: 1.38, energy: 1.18, digital: 0.90, research: 0.94,
      logistics: 1.14, agriculture: 1.04, services: 0.94
    },
    domainDepthWeights: {
      general: 0.96, construction: 1.08, engineering: 1.16, industrial: 1.04,
      resources: 1.36, energy: 1.16, digital: 0.90, research: 0.94,
      logistics: 1.12, agriculture: 1.02, services: 0.92
    },
    isMetroKnowledgeHub: false,
    isResourceCorridorRegion: true,
    isFrontierRegion: false
  },
  SA: {
    regionId: 'SA',
    name: 'South Australia',
    baseWorkforceCapacity: 58,
    baseSpecialistDepth: 59,
    baseTrainingCapacity: 61,
    baseTalentAccess: 59,
    baseMobilitySupport: 60,
    baseDeliveryCapacity: 60,
    domainCapacityWeights: {
      general: 0.94, construction: 0.94, engineering: 1.08, industrial: 1.08,
      resources: 1.04, energy: 1.18, digital: 0.96, research: 1.06,
      logistics: 0.96, agriculture: 1.10, services: 0.96
    },
    domainDepthWeights: {
      general: 0.95, construction: 0.94, engineering: 1.10, industrial: 1.08,
      resources: 1.02, energy: 1.20, digital: 0.98, research: 1.08,
      logistics: 0.96, agriculture: 1.08, services: 0.96
    },
    isMetroKnowledgeHub: false,
    isResourceCorridorRegion: false,
    isFrontierRegion: false
  },
  TAS: {
    regionId: 'TAS',
    name: 'Tasmania',
    baseWorkforceCapacity: 48,
    baseSpecialistDepth: 50,
    baseTrainingCapacity: 52,
    baseTalentAccess: 50,
    baseMobilitySupport: 49,
    baseDeliveryCapacity: 50,
    domainCapacityWeights: {
      general: 0.86, construction: 0.82, engineering: 0.86, industrial: 0.84,
      resources: 0.88, energy: 1.12, digital: 0.84, research: 0.94,
      logistics: 0.84, agriculture: 1.16, services: 0.90
    },
    domainDepthWeights: {
      general: 0.88, construction: 0.82, engineering: 0.88, industrial: 0.84,
      resources: 0.86, energy: 1.14, digital: 0.84, research: 0.96,
      logistics: 0.84, agriculture: 1.14, services: 0.90
    },
    isMetroKnowledgeHub: false,
    isResourceCorridorRegion: false,
    isFrontierRegion: false
  },
  ACT: {
    regionId: 'ACT',
    name: 'Australian Capital Territory',
    baseWorkforceCapacity: 56,
    baseSpecialistDepth: 74,
    baseTrainingCapacity: 78,
    baseTalentAccess: 77,
    baseMobilitySupport: 72,
    baseDeliveryCapacity: 58,
    domainCapacityWeights: {
      general: 0.88, construction: 0.78, engineering: 1.04, industrial: 0.72,
      resources: 0.58, energy: 0.88, digital: 1.30, research: 1.36,
      logistics: 0.82, agriculture: 0.64, services: 1.34
    },
    domainDepthWeights: {
      general: 0.94, construction: 0.82, engineering: 1.10, industrial: 0.76,
      resources: 0.60, energy: 0.94, digital: 1.32, research: 1.38,
      logistics: 0.86, agriculture: 0.68, services: 1.36
    },
    isMetroKnowledgeHub: true,
    isResourceCorridorRegion: false,
    isFrontierRegion: false
  },
  NT: {
    regionId: 'NT',
    name: 'Northern Territory',
    baseWorkforceCapacity: 40,
    baseSpecialistDepth: 41,
    baseTrainingCapacity: 42,
    baseTalentAccess: 42,
    baseMobilitySupport: 44,
    baseDeliveryCapacity: 45,
    domainCapacityWeights: {
      general: 0.76, construction: 0.80, engineering: 0.78, industrial: 0.72,
      resources: 1.08, energy: 0.92, digital: 0.70, research: 0.74,
      logistics: 0.86, agriculture: 0.92, services: 0.78
    },
    domainDepthWeights: {
      general: 0.76, construction: 0.78, engineering: 0.78, industrial: 0.72,
      resources: 1.04, energy: 0.90, digital: 0.70, research: 0.74,
      logistics: 0.84, agriculture: 0.90, services: 0.78
    },
    isMetroKnowledgeHub: false,
    isResourceCorridorRegion: true,
    isFrontierRegion: true
  }
};

export const DOMAIN_BASE_CAPACITY: Record<WorkforceSkillDomain, number> = {
  general: 72,
  construction: 64,
  engineering: 61,
  industrial: 58,
  resources: 66,
  energy: 60,
  digital: 59,
  research: 61,
  logistics: 65,
  agriculture: 67,
  services: 70
};

export const DOMAIN_BASE_DEPTH: Record<WorkforceSkillDomain, number> = {
  general: 62,
  construction: 58,
  engineering: 60,
  industrial: 54,
  resources: 65,
  energy: 57,
  digital: 56,
  research: 61,
  logistics: 59,
  agriculture: 63,
  services: 66
};

export const DOMAIN_BASE_DEMAND: Record<WorkforceSkillDomain, number> = {
  general: 42,
  construction: 39,
  engineering: 37,
  industrial: 35,
  resources: 40,
  energy: 36,
  digital: 36,
  research: 34,
  logistics: 38,
  agriculture: 37,
  services: 41
};

export function createInitialWorkforcePersisted(): WorkforcePersistedState {
  const domainDepthBands = {} as Record<WorkforceSkillDomain, WorkforceDepthBand>;
  const domainPressureBands = {} as Record<WorkforceSkillDomain, WorkforcePressureBand>;
  const domainDepthScores = {} as Record<WorkforceSkillDomain, number>;
  for (const d of WORKFORCE_SKILL_DOMAINS) {
    const baseDepth = DOMAIN_BASE_DEPTH[d];
    domainDepthScores[d] = baseDepth;
    domainDepthBands[d] = resolveDepthBandWithHysteresis(baseDepth);
    domainPressureBands[d] = 'healthy';
  }
  const regionPressureBands = {} as Record<EconomicRegionId, WorkforcePressureBand>;
  const regionDepthBands = {} as Record<EconomicRegionId, WorkforceDepthBand>;
  for (const r of ECONOMIC_REGION_IDS) {
    const rb = REGION_WORKFORCE_BASELINES[r];
    regionPressureBands[r] = 'healthy';
    regionDepthBands[r] = resolveDepthBandWithHysteresis(rb.baseSpecialistDepth);
  }
  return {
    version: '10.10.0',
    lastComputedTurn: 0,
    lastInputHash: '',
    lastPressureBand: 'healthy',
    lastDepthBand: 'established',
    domainDepthBands,
    domainPressureBands,
    regionPressureBands,
    regionDepthBands,
    domainDepthScores,
    history: [],
    transitions: [],
    activeBottleneckIds: []
  };
}

export function sanitizeWorkforcePersisted(raw: any): WorkforcePersistedState {
  const fallback = createInitialWorkforcePersisted();
  if (!raw || typeof raw !== 'object' || raw.version !== '10.10.0') {
    return fallback;
  }
  const validPressure = (v: any): v is WorkforcePressureBand =>
    typeof v === 'string' && (WORKFORCE_PRESSURE_BANDS as readonly string[]).includes(v);
  const validDepth = (v: any): v is WorkforceDepthBand =>
    typeof v === 'string' && (WORKFORCE_DEPTH_BANDS as readonly string[]).includes(v);

  const domainDepthBands = { ...fallback.domainDepthBands };
  const domainPressureBands = { ...fallback.domainPressureBands };
  const domainDepthScores = { ...fallback.domainDepthScores };
  for (const d of WORKFORCE_SKILL_DOMAINS) {
    if (raw.domainDepthBands && validDepth(raw.domainDepthBands[d])) {
      domainDepthBands[d] = raw.domainDepthBands[d];
    }
    if (raw.domainPressureBands && validPressure(raw.domainPressureBands[d])) {
      domainPressureBands[d] = raw.domainPressureBands[d];
    }
    if (raw.domainDepthScores && Number.isFinite(raw.domainDepthScores[d])) {
      domainDepthScores[d] = v1010C(Number(raw.domainDepthScores[d]), 0, 100);
    }
  }

  const regionPressureBands = { ...fallback.regionPressureBands };
  const regionDepthBands = { ...fallback.regionDepthBands };
  for (const r of ECONOMIC_REGION_IDS) {
    if (raw.regionPressureBands && validPressure(raw.regionPressureBands[r])) {
      regionPressureBands[r] = raw.regionPressureBands[r];
    }
    if (raw.regionDepthBands && validDepth(raw.regionDepthBands[r])) {
      regionDepthBands[r] = raw.regionDepthBands[r];
    }
  }

  const history: WorkforceHistoryEntry[] = Array.isArray(raw.history)
    ? raw.history
        .filter((h: any) => h && typeof h === 'object' && Number.isFinite(h.turn))
        .slice(-V1010_LIMITS.maxHistory)
        .map((h: any) => ({
          turn: Math.max(0, Math.floor(Number(h.turn))),
          nationalCapacity: v1010C(Number(h.nationalCapacity ?? 65), 0, 100),
          nationalDemand: v1010C(Number(h.nationalDemand ?? 45), 0, 100),
          pressureRatio: v1010R(Math.max(0, Number(h.pressureRatio ?? 0.65)), 2),
          pressureBand: validPressure(h.pressureBand) ? h.pressureBand : 'healthy',
          specialistDepth: v1010C(Number(h.specialistDepth ?? 60), 0, 100),
          depthBand: validDepth(h.depthBand) ? h.depthBand : 'established',
          deliveryCapacity: v1010C(Number(h.deliveryCapacity ?? 65), 0, 100),
          trainingCapacity: v1010C(Number(h.trainingCapacity ?? 64), 0, 100),
          talentAccess: v1010C(Number(h.talentAccess ?? 65), 0, 100),
          concentrationRiskScore: v1010C(Number(h.concentrationRiskScore ?? 28), 0, 100),
          bottleneckCount: Math.max(0, Math.floor(Number(h.bottleneckCount ?? 0))),
          competitionCount: Math.max(0, Math.floor(Number(h.competitionCount ?? 0))),
          summary: typeof h.summary === 'string' ? h.summary : 'Workforce snapshot'
        }))
    : [];

  const transitions: WorkforceTransitionRecord[] = Array.isArray(raw.transitions)
    ? raw.transitions
        .filter((t: any) => t && typeof t === 'object' && typeof t.id === 'string')
        .slice(-V1010_LIMITS.maxTransitions)
        .map((t: any) => ({
          id: String(t.id),
          turn: Math.max(0, Math.floor(Number(t.turn ?? 0))),
          kind: (['pressure_shift', 'depth_shift', 'bottleneck_emerged', 'bottleneck_resolved', 'competition_intensified', 'concentration_warning', 'automation_shift'].includes(t.kind)
            ? t.kind
            : 'pressure_shift') as WorkforceTransitionRecord['kind'],
          fromState: String(t.fromState ?? ''),
          toState: String(t.toState ?? ''),
          domain: WORKFORCE_SKILL_DOMAINS.includes(t.domain) ? t.domain : undefined,
          regionId: (ECONOMIC_REGION_IDS as readonly string[]).includes(t.regionId) ? t.regionId : undefined,
          reason: String(t.reason ?? 'Workforce transition')
        }))
    : [];

  const activeBottleneckIds: string[] = Array.isArray(raw.activeBottleneckIds)
    ? raw.activeBottleneckIds.filter((id: any) => typeof id === 'string').slice(0, V1010_LIMITS.maxBottlenecks)
    : [];

  return {
    version: '10.10.0',
    lastComputedTurn: Number.isFinite(raw.lastComputedTurn) ? Math.max(0, Math.floor(Number(raw.lastComputedTurn))) : 0,
    lastInputHash: typeof raw.lastInputHash === 'string' ? raw.lastInputHash : '',
    lastPressureBand: validPressure(raw.lastPressureBand) ? raw.lastPressureBand : 'healthy',
    lastDepthBand: validDepth(raw.lastDepthBand) ? raw.lastDepthBand : 'established',
    domainDepthBands,
    domainPressureBands,
    regionPressureBands,
    regionDepthBands,
    domainDepthScores,
    history,
    transitions,
    activeBottleneckIds
  };
}

export function resolvePressureBandWithHysteresis(
  ratio: number,
  prevBand?: WorkforcePressureBand
): WorkforcePressureBand {
  const r = Number.isFinite(ratio) ? Math.max(0, ratio) : 0.65;
  const {
    pressureSurplusRatio,
    pressureHealthyRatio,
    pressureTightRatio,
    pressureStrainedRatio,
    hysteresisMargin
  } = V1010_THRESHOLDS;

  const rawBand = (val: number): WorkforcePressureBand => {
    if (val < pressureSurplusRatio) return 'surplus';
    if (val < pressureHealthyRatio) return 'healthy';
    if (val < pressureTightRatio) return 'tight';
    if (val < pressureStrainedRatio) return 'strained';
    return 'critical';
  };

  const candidate = rawBand(r);
  if (!prevBand || candidate === prevBand) return candidate;

  // Apply hysteresis margin when moving by 1 rank
  const prevRank = WORKFORCE_PRESSURE_RANK[prevBand];
  const candRank = WORKFORCE_PRESSURE_RANK[candidate];
  if (Math.abs(candRank - prevRank) > 1) return candidate;

  if (candRank > prevRank) {
    // Moving up in pressure requires exceeding boundary + hysteresisMargin
    const boundary =
      prevBand === 'surplus' ? pressureSurplusRatio :
      prevBand === 'healthy' ? pressureHealthyRatio :
      prevBand === 'tight' ? pressureTightRatio :
      pressureStrainedRatio;
    return r >= boundary + hysteresisMargin ? candidate : prevBand;
  } else {
    // Moving down in pressure requires dropping below boundary - hysteresisMargin
    const boundary =
      prevBand === 'critical' ? pressureStrainedRatio :
      prevBand === 'strained' ? pressureTightRatio :
      prevBand === 'tight' ? pressureHealthyRatio :
      pressureSurplusRatio;
    return r <= boundary - hysteresisMargin ? candidate : prevBand;
  }
}

export function resolveDepthBandWithHysteresis(
  depthScore: number,
  prevBand?: WorkforceDepthBand
): WorkforceDepthBand {
  const s = v1010C(depthScore, 0, 100);
  const {
    depthDeveloping,
    depthEstablished,
    depthDeep,
    depthWorldClass,
    depthHysteresisPoints
  } = V1010_THRESHOLDS;

  const rawBand = (val: number): WorkforceDepthBand => {
    if (val < depthDeveloping) return 'limited';
    if (val < depthEstablished) return 'developing';
    if (val < depthDeep) return 'established';
    if (val < depthWorldClass) return 'deep';
    return 'world_class';
  };

  const candidate = rawBand(s);
  if (!prevBand || candidate === prevBand) return candidate;

  const prevRank = WORKFORCE_DEPTH_RANK[prevBand];
  const candRank = WORKFORCE_DEPTH_RANK[candidate];
  if (Math.abs(candRank - prevRank) > 1) return candidate;

  if (candRank > prevRank) {
    const boundary =
      prevBand === 'limited' ? depthDeveloping :
      prevBand === 'developing' ? depthEstablished :
      prevBand === 'established' ? depthDeep :
      depthWorldClass;
    return s >= boundary + depthHysteresisPoints ? candidate : prevBand;
  } else {
    const boundary =
      prevBand === 'world_class' ? depthWorldClass :
      prevBand === 'deep' ? depthDeep :
      prevBand === 'established' ? depthEstablished :
      depthDeveloping;
    return s <= boundary - depthHysteresisPoints ? candidate : prevBand;
  }
}

export function workforceInputHash(inputs: WorkforceSystemInputs): string {
  const parts: string[] = [
    `t:${inputs.turn}`,
    `p:${(inputs.projects || []).map(p => `${p.id}:${p.status}:${p.scale}:${p.regionId || 'NAT'}:${p.isMegaproject ? 1 : 0}:${(p.componentProjectIds || []).join('+')}`).join(',')}`,
    `i:${(inputs.infrastructure || []).map(i => `${i.id}:${i.category}:${i.regionId || 'NAT'}:${Math.round(i.capacity)}:${Math.round(i.condition)}:${i.damaged ? 1 : 0}`).join(',')}`,
    `r:${(inputs.regions || []).map(r => `${r.regionId}:${Math.round(r.infrastructureCapacity)}:${Math.round(r.corridorConnectivity)}:${Math.round(r.educationInfrastructure || 0)}:${Math.round(r.researchInfrastructure || 0)}:${Math.round(r.digitalConnectivity || 0)}:${Math.round(r.strain || 0)}`).join(',')}`,
    `c:${(inputs.capabilities || []).map(c => `${c.id}:${c.active ? 1 : 0}:${Math.round(c.level)}:${c.automationShift || 0}`).join(',')}`,
    `pr:${(inputs.priorities || []).map(pr => `${pr.id}:${pr.active ? 1 : 0}:${Math.round(pr.intensity)}`).join(',')}`,
    `cr:${(inputs.crises || []).map(cr => `${cr.id}:${cr.severity}:${Math.round(cr.recoveryDemand || 0)}`).join(',')}`,
    `eg:${inputs.economicGeography ? `${(inputs.economicGeography as any).bottlenecks?.length ?? (inputs.economicGeography as any).activeBottlenecks?.length ?? 0}:${(inputs.economicGeography as any).clusters?.length ?? 0}` : 'none'}`,
    `sc:${inputs.strategicCapital ? `${(inputs.strategicCapital as any).posture ?? 'balanced'}:${(inputs.strategicCapital as any).readiness ?? (inputs.strategicCapital as any).nationalCapitalDepthScore ?? 0}` : 'none'}`,
    `sr:${inputs.systemicRisk ? `${(inputs.systemicRisk as any).overallLevel ?? (inputs.systemicRisk as any).overallRiskBand ?? 'low'}:${Math.round((inputs.systemicRisk as any).overallScore ?? (inputs.systemicRisk as any).overallRiskScore ?? 0)}` : 'none'}`,
    `pol:${inputs.policyPosture ? `${Math.round(inputs.policyPosture.educationFocus)}:${Math.round(inputs.policyPosture.innovationFocus)}:${Math.round(inputs.policyPosture.trainingFocus)}:${Math.round(inputs.policyPosture.mobilityFocus)}` : 'none'}`
  ];
  const raw = parts.join('|');
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `wf1010_${(h >>> 0).toString(16)}_${raw.length}`;
}

export function inferProjectSkillDomains(
  category: string,
  tags: string[] = [],
  explicitDomains?: WorkforceSkillDomain[]
): WorkforceSkillDomain[] {
  if (explicitDomains && explicitDomains.length > 0) {
    return Array.from(new Set(explicitDomains));
  }
  const combined = `${category} ${tags.join(' ')}`.toLowerCase();
  const matched = new Set<WorkforceSkillDomain>();

  if (/rail|road|port|airport|bridge|tunnel|housing|urban|corridor|civil|water|dam|build|construct|infra|megaproject/.test(combined)) {
    matched.add('construction');
    matched.add('engineering');
  }
  if (/mine|mining|mineral|lithium|iron|coal|bauxite|rare_earth|critical_mineral|extraction|resources|lng|gas/.test(combined)) {
    matched.add('resources');
    matched.add('engineering');
    matched.add('logistics');
  }
  if (/energy|grid|solar|wind|hydro|hydrogen|battery|nuclear|power|transmission|renewable/.test(combined)) {
    matched.add('energy');
    matched.add('engineering');
    matched.add('construction');
  }
  if (/manufactur|smelt|refin|steel|defense|shipbuild|industrial|factory|chemical|processing/.test(combined)) {
    matched.add('industrial');
    matched.add('engineering');
  }
  if (/digital|cyber|ai|compute|cloud|telecom|broadband|data|software|tech|semiconductor|quantum/.test(combined)) {
    matched.add('digital');
    matched.add('engineering');
  }
  if (/research|university|science|biotech|medtech|innovation|lab|r&d|space|academy|education|training|tafe/.test(combined)) {
    matched.add('research');
    matched.add('services');
  }
  if (/freight|logistics|supply_chain|intermodal|shipping|warehouse|corridor|aviation|maritime/.test(combined)) {
    matched.add('logistics');
  }
  if (/agri|farm|food|irrigation|forestry|biosecurity|rural|pastoral|aquaculture/.test(combined)) {
    matched.add('agriculture');
    matched.add('logistics');
  }
  if (/health|hospital|school|education|public|civic|governance|finance|service|tourism|institution/.test(combined)) {
    matched.add('services');
    matched.add('general');
  }

  if (matched.size === 0) {
    matched.add('general');
    matched.add('construction');
    matched.add('engineering');
  }
  return Array.from(matched);
}

export function inferRegionFromText(text: string): EconomicRegionId | undefined {
  const t = (text || '').toLowerCase();
  if (/\bnsw\b|sydney|newcastle|wollongong|hunter|new south wales/.test(t)) return 'NSW';
  if (/\bvic\b|melbourne|geelong|latrobe|victoria/.test(t)) return 'VIC';
  if (/\bqld\b|brisbane|gladstone|townsville|bowen|mount isa|queensland/.test(t)) return 'QLD';
  if (/\bwa\b|perth|pilbara|kalgoorlie|kwinana|kimberley|western australia/.test(t)) return 'WA';
  if (/\bsa\b|adelaide|whyalla|olympic dam|south australia/.test(t)) return 'SA';
  if (/\btas\b|hobart|launceston|bell bay|tasmania/.test(t)) return 'TAS';
  if (/\bact\b|canberra|capital territory/.test(t)) return 'ACT';
  if (/\bnt\b|darwin|alice springs|beetaloo|northern territory/.test(t)) return 'NT';
  return undefined;
}

export function computeDomainMobilitySupport(
  domain: WorkforceSkillDomain,
  physicalCorridorAccess: number,
  digitalConnectivity: number,
  knowledgeHubAccess: number
): number {
  const phys = v1010C(physicalCorridorAccess, 0, 100);
  const dig = v1010C(digitalConnectivity, 0, 100);
  const hub = v1010C(knowledgeHubAccess, 0, 100);

  if (domain === 'digital') {
    return v1010C(dig * 0.58 + hub * 0.24 + phys * 0.18, 0, 100);
  }
  if (domain === 'research') {
    return v1010C(dig * 0.44 + hub * 0.36 + phys * 0.20, 0, 100);
  }
  if (domain === 'services') {
    return v1010C(phys * 0.45 + dig * 0.35 + hub * 0.20, 0, 100);
  }
  if (domain === 'engineering') {
    return v1010C(phys * 0.56 + dig * 0.24 + hub * 0.20, 0, 100);
  }
  // Physical/site-bound domains: construction, resources, agriculture, industrial, logistics, energy, general
  return v1010C(phys * 0.80 + dig * 0.12 + hub * 0.08, 0, 100);
}

export function computeNationalWorkforce(
  inputs: WorkforceSystemInputs,
  prevPersisted?: WorkforcePersistedState | null
): WorkforceComputationResult {
  const persisted = sanitizeWorkforcePersisted(prevPersisted);
  const turn = Math.max(0, Math.floor(Number(inputs.turn ?? 0)));
  const inputHash = workforceInputHash(inputs);

  // 1. Policy & Priority Modifiers
  const policy = inputs.policyPosture || {
    educationFocus: 50,
    innovationFocus: 50,
    trainingFocus: 50,
    mobilityFocus: 50,
    industrialFocus: 50
  };

  let priorityTrainingBoost = 0;
  let priorityDepthBoost = 0;
  let priorityMobilityBoost = 0;
  let priorityDeliveryBoost = 0;
  const domainPriorityDemand: Record<WorkforceSkillDomain, number> = {
    general: 0, construction: 0, engineering: 0, industrial: 0,
    resources: 0, energy: 0, digital: 0, research: 0,
    logistics: 0, agriculture: 0, services: 0
  };
  const domainPriorityDepth: Record<WorkforceSkillDomain, number> = {
    general: 0, construction: 0, engineering: 0, industrial: 0,
    resources: 0, energy: 0, digital: 0, research: 0,
    logistics: 0, agriculture: 0, services: 0
  };

  for (const pr of inputs.priorities || []) {
    if (!pr.active) continue;
    const intensity = v1010C(pr.intensity, 0, 100) / 100;
    const domStr = `${pr.id} ${pr.domain}`.toLowerCase();
    if (/educat|skill|train|human_capital|workforce|university|tafe/.test(domStr)) {
      priorityTrainingBoost += 9 * intensity;
      priorityDepthBoost += 6 * intensity;
      domainPriorityDepth.research += 5 * intensity;
      domainPriorityDepth.engineering += 4 * intensity;
      domainPriorityDepth.digital += 4 * intensity;
      domainPriorityDepth.services += 3 * intensity;
    }
    if (/innovat|science|tech|digital|cyber|ai|r&d/.test(domStr)) {
      priorityDepthBoost += 5.5 * intensity;
      domainPriorityDepth.digital += 6 * intensity;
      domainPriorityDepth.research += 6 * intensity;
      domainPriorityDepth.engineering += 4 * intensity;
      domainPriorityDemand.digital += 5 * intensity;
      domainPriorityDemand.research += 5 * intensity;
    }
    if (/industr|manufactur|sovereign|defense/.test(domStr)) {
      priorityDeliveryBoost += 4 * intensity;
      domainPriorityDepth.industrial += 5 * intensity;
      domainPriorityDepth.engineering += 4.5 * intensity;
      domainPriorityDemand.industrial += 5.5 * intensity;
      domainPriorityDemand.engineering += 4.5 * intensity;
    }
    if (/infra|build|corridor|transport|housing|regional/.test(domStr)) {
      priorityMobilityBoost += 5 * intensity;
      priorityDeliveryBoost += 5 * intensity;
      domainPriorityDemand.construction += 6 * intensity;
      domainPriorityDemand.engineering += 4 * intensity;
      domainPriorityDemand.logistics += 4 * intensity;
    }
    if (/energy|grid|transition|decarbon|renewable|hydrogen/.test(domStr)) {
      domainPriorityDepth.energy += 4.5 * intensity;
      domainPriorityDemand.energy += 6 * intensity;
      domainPriorityDemand.engineering += 4 * intensity;
      domainPriorityDemand.construction += 3.5 * intensity;
    }
    if (/resource|mineral|mining|export/.test(domStr)) {
      domainPriorityDepth.resources += 4 * intensity;
      domainPriorityDemand.resources += 6 * intensity;
      domainPriorityDemand.logistics += 3.5 * intensity;
    }
  }

  // V10.9 Strategic Capital posture alignment
  if (inputs.strategicCapital) {
    const capAny = inputs.strategicCapital as any;
    const allocs: any[] = Array.isArray(capAny.allocations)
      ? capAny.allocations
      : capAny.buckets
      ? Object.values(capAny.buckets)
      : [];
    for (const a of allocs) {
      const bucketId = a.bucket ?? a.id ?? '';
      const shareVal = Number(a.share ?? a.allocationShare ?? 0);
      if (bucketId === 'innovation_skills') {
        const shareBoost = Math.max(0, (shareVal - 12) * 0.45);
        priorityTrainingBoost += shareBoost;
        priorityDepthBoost += shareBoost * 0.9;
        domainPriorityDepth.research += shareBoost;
        domainPriorityDepth.digital += shareBoost * 0.85;
        domainPriorityDepth.engineering += shareBoost * 0.75;
      } else if (bucketId === 'core_infrastructure') {
        const shareBoost = Math.max(0, (shareVal - 20) * 0.25);
        priorityMobilityBoost += shareBoost * 0.7;
        priorityDeliveryBoost += shareBoost * 0.8;
      }
    }
  }

  // 2. Infrastructure Contributions (Education, Research, Training, Transport, Digital)
  const regionEduBoost: Record<EconomicRegionId, number> = { NSW: 0, VIC: 0, QLD: 0, WA: 0, SA: 0, TAS: 0, ACT: 0, NT: 0 };
  const regionResearchBoost: Record<EconomicRegionId, number> = { NSW: 0, VIC: 0, QLD: 0, WA: 0, SA: 0, TAS: 0, ACT: 0, NT: 0 };
  const regionMobilityBoost: Record<EconomicRegionId, number> = { NSW: 0, VIC: 0, QLD: 0, WA: 0, SA: 0, TAS: 0, ACT: 0, NT: 0 };
  const regionDigitalBoost: Record<EconomicRegionId, number> = { NSW: 0, VIC: 0, QLD: 0, WA: 0, SA: 0, TAS: 0, ACT: 0, NT: 0 };
  const regionDeliveryBoost: Record<EconomicRegionId, number> = { NSW: 0, VIC: 0, QLD: 0, WA: 0, SA: 0, TAS: 0, ACT: 0, NT: 0 };

  let nationalEduInfraScore = 0;
  let nationalResearchInfraScore = 0;
  let nationalDigitalInfraScore = 0;
  let nationalCorridorInfraScore = 0;

  const demandContributorsByDomain: Record<WorkforceSkillDomain, WorkforceDemandContributor[]> = {
    general: [], construction: [], engineering: [], industrial: [],
    resources: [], energy: [], digital: [], research: [],
    logistics: [], agriculture: [], services: []
  };

  for (const inf of inputs.infrastructure || []) {
    const cat = `${inf.name} ${inf.category}`.toLowerCase();
    const healthFactor = inf.damaged ? 0.45 : v1010C(inf.condition, 20, 100) / 100;
    const capNorm = v1010C(inf.capacity, 0, 100) * healthFactor;
    const reg = inf.regionId && (ECONOMIC_REGION_IDS as readonly string[]).includes(inf.regionId) ? inf.regionId : undefined;

    const addRegionalOrNational = (map: Record<EconomicRegionId, number>, amount: number) => {
      if (reg) {
        map[reg] += amount;
      } else {
        for (const r of ECONOMIC_REGION_IDS) map[r] += amount * 0.45;
      }
    };

    if (/educat|school|tafe|training|vocational|skill|university|campus/.test(cat)) {
      addRegionalOrNational(regionEduBoost, capNorm * 0.22);
      nationalEduInfraScore += capNorm * 0.18;
    }
    if (/research|science|innovation|lab|biotech|synchrotron|observatory|university|r&d/.test(cat)) {
      addRegionalOrNational(regionResearchBoost, capNorm * 0.24);
      nationalResearchInfraScore += capNorm * 0.20;
    }
    if (/digital|telecom|broadband|nbn|fiber|compute|data_center|cyber|cloud/.test(cat)) {
      addRegionalOrNational(regionDigitalBoost, capNorm * 0.22);
      nationalDigitalInfraScore += capNorm * 0.18;
    }
    if (/rail|road|port|airport|corridor|freight|transit|transport|intermodal|logistics/.test(cat)) {
      addRegionalOrNational(regionMobilityBoost, capNorm * 0.20);
      addRegionalOrNational(regionDeliveryBoost, capNorm * 0.16);
      nationalCorridorInfraScore += capNorm * 0.16;
    }

    // Ongoing infrastructure operations & maintenance demand
    const maintStrain = v1010C(inf.maintenanceStrain ?? (100 - inf.condition), 0, 100);
    if (inf.damaged || maintStrain >= 58 || inf.condition < 58) {
      const repairDemand = v1010R((inf.damaged ? 9.5 : 4.5) + (maintStrain / 100) * 6.5, 1);
      const repairDomains: WorkforceSkillDomain[] = ['construction', 'engineering'];
      if (/energy|grid|power/.test(cat)) repairDomains.push('energy');
      if (/rail|port|freight|corridor/.test(cat)) repairDomains.push('logistics');
      for (const d of repairDomains) {
        demandContributorsByDomain[d].push({
          sourceId: `infra_repair_${inf.id}`,
          sourceName: `${inf.name} Repair & Maintenance`,
          sourceType: inf.damaged ? 'crisis_recovery' : 'infrastructure',
          domain: d,
          regionId: reg,
          demandAmount: v1010R(repairDemand / repairDomains.length, 1),
          isTemporary: Boolean(inf.damaged)
        });
      }
    }
  }

  // Incorporate regional input overrides
  for (const rInput of inputs.regions || []) {
    const r = rInput.regionId;
    if (!(ECONOMIC_REGION_IDS as readonly string[]).includes(r)) continue;
    if (Number.isFinite(rInput.educationInfrastructure)) {
      regionEduBoost[r] += (v1010C(rInput.educationInfrastructure!, 0, 100) - 50) * 0.32;
    }
    if (Number.isFinite(rInput.researchInfrastructure)) {
      regionResearchBoost[r] += (v1010C(rInput.researchInfrastructure!, 0, 100) - 50) * 0.34;
    }
    if (Number.isFinite(rInput.digitalConnectivity)) {
      regionDigitalBoost[r] += (v1010C(rInput.digitalConnectivity!, 0, 100) - 50) * 0.32;
    }
    if (Number.isFinite(rInput.corridorConnectivity)) {
      regionMobilityBoost[r] += (v1010C(rInput.corridorConnectivity, 0, 100) - 50) * 0.30;
    }
    if (Number.isFinite(rInput.infrastructureCapacity)) {
      regionDeliveryBoost[r] += (v1010C(rInput.infrastructureCapacity, 0, 100) - 50) * 0.28;
    }
  }

  // 3. Automation Skill Shifts & Capability Effects
  // Automation reduces routine labor demand in general/resources/industrial/agriculture/logistics
  // while increasing specialist demand & depth requirements in digital/engineering/research.
  const domainAutomationDemandMod: Record<WorkforceSkillDomain, number> = {
    general: 1, construction: 1, engineering: 1, industrial: 1,
    resources: 1, energy: 1, digital: 1, research: 1,
    logistics: 1, agriculture: 1, services: 1
  };
  const domainCapCapacityBoost: Record<WorkforceSkillDomain, number> = {
    general: 0, construction: 0, engineering: 0, industrial: 0,
    resources: 0, energy: 0, digital: 0, research: 0,
    logistics: 0, agriculture: 0, services: 0
  };
  const domainCapDepthBoost: Record<WorkforceSkillDomain, number> = {
    general: 0, construction: 0, engineering: 0, industrial: 0,
    resources: 0, energy: 0, digital: 0, research: 0,
    logistics: 0, agriculture: 0, services: 0
  };
  let totalAutomationIntensity = 0;

  for (const cap of inputs.capabilities || []) {
    if (!cap.active) continue;
    const lvl = v1010C(cap.level, 0, 100) / 100;
    const text = `${cap.id} ${cap.name} ${cap.domain}`.toLowerCase();
    const autoShift = Number.isFinite(cap.automationShift)
      ? v1010C(cap.automationShift!, 0, 100) / 100
      : /automat|autonomous|robotics|ai_compute|smart_grid|precision_agri|advanced_manufactur|digital_twin/.test(text)
      ? 0.65 * lvl
      : 0;

    if (autoShift > 0) {
      totalAutomationIntensity += autoShift;
      // Routine reduction
      if (/mine|mining|resource|autonomous_haul/.test(text)) {
        domainAutomationDemandMod.resources = Math.max(0.74, domainAutomationDemandMod.resources - 0.18 * autoShift);
        domainAutomationDemandMod.general = Math.max(0.76, domainAutomationDemandMod.general - 0.12 * autoShift);
      } else if (/manufactur|industrial|robotics|factory/.test(text)) {
        domainAutomationDemandMod.industrial = Math.max(0.76, domainAutomationDemandMod.industrial - 0.16 * autoShift);
        domainAutomationDemandMod.general = Math.max(0.76, domainAutomationDemandMod.general - 0.12 * autoShift);
      } else if (/agri|farm|precision/.test(text)) {
        domainAutomationDemandMod.agriculture = Math.max(0.76, domainAutomationDemandMod.agriculture - 0.18 * autoShift);
        domainAutomationDemandMod.general = Math.max(0.78, domainAutomationDemandMod.general - 0.10 * autoShift);
      } else {
        domainAutomationDemandMod.general = Math.max(0.75, domainAutomationDemandMod.general - 0.14 * autoShift);
        domainAutomationDemandMod.logistics = Math.max(0.80, domainAutomationDemandMod.logistics - 0.10 * autoShift);
        domainAutomationDemandMod.industrial = Math.max(0.82, domainAutomationDemandMod.industrial - 0.08 * autoShift);
      }
      // Specialist shift upward (digital, engineering, research)
      domainAutomationDemandMod.digital = Math.min(1.38, domainAutomationDemandMod.digital + 0.16 * autoShift);
      domainAutomationDemandMod.engineering = Math.min(1.32, domainAutomationDemandMod.engineering + 0.12 * autoShift);
      domainAutomationDemandMod.research = Math.min(1.28, domainAutomationDemandMod.research + 0.10 * autoShift);

      demandContributorsByDomain.digital.push({
        sourceId: `cap_auto_${cap.id}`,
        sourceName: `${cap.name} (Automation Specialist Shift)`,
        sourceType: 'capability',
        domain: 'digital',
        demandAmount: v1010R(6.5 * autoShift, 1),
        isTemporary: false
      });
      demandContributorsByDomain.engineering.push({
        sourceId: `cap_auto_eng_${cap.id}`,
        sourceName: `${cap.name} (Systems Engineering Shift)`,
        sourceType: 'capability',
        domain: 'engineering',
        demandAmount: v1010R(5.0 * autoShift, 1),
        isTemporary: false
      });
    }

    // Education / training / innovation capabilities build structural depth & capacity
    if (/educat|stem|tafe|vocational|training|skill|apprentice|workforce/.test(text)) {
      priorityTrainingBoost += 10 * lvl;
      for (const d of WORKFORCE_SKILL_DOMAINS) {
        domainCapCapacityBoost[d] += 6.5 * lvl;
        domainCapDepthBoost[d] += 7.5 * lvl;
      }
    }
    if (/research|university|innovation|science|ai_compute|quantum|biotech|cyber/.test(text)) {
      domainCapDepthBoost.research += 11 * lvl;
      domainCapDepthBoost.digital += 10 * lvl;
      domainCapDepthBoost.engineering += 8 * lvl;
      domainCapCapacityBoost.research += 7 * lvl;
      domainCapCapacityBoost.digital += 7 * lvl;
    }
    if (/manufactur|industrial|engineering|defense|sovereign|clean_energy|hydrogen/.test(text)) {
      domainCapDepthBoost.industrial += 9 * lvl;
      domainCapDepthBoost.engineering += 9 * lvl;
      domainCapDepthBoost.energy += 7 * lvl;
      domainCapCapacityBoost.industrial += 6 * lvl;
      domainCapCapacityBoost.engineering += 6 * lvl;
    }

    // Operating a capability requires specialist staffing
    const reqDomains = cap.requiredDomains && cap.requiredDomains.length > 0
      ? cap.requiredDomains
      : inferProjectSkillDomains(cap.domain, [cap.name]);
    for (const d of reqDomains) {
      demandContributorsByDomain[d].push({
        sourceId: `cap_op_${cap.id}`,
        sourceName: `${cap.name} Operations`,
        sourceType: 'capability',
        domain: d,
        demandAmount: v1010R((4.2 * lvl) / Math.max(1, reqDomains.length * 0.65), 1),
        isTemporary: false
      });
    }
  }

  // 4. Deduplicate Megaproject Component Projects & Aggregate Project Demand / Depth Contributions
  const allProjects = inputs.projects || [];
  const coveredComponentIds = new Set<string>();
  for (const p of allProjects) {
    if ((p.isMegaproject || (p.componentProjectIds && p.componentProjectIds.length > 0)) && p.status !== 'completed') {
      for (const compId of p.componentProjectIds || []) {
        coveredComponentIds.add(compId);
      }
    }
  }

  const regionProjectDemand: Record<EconomicRegionId, number> = {
    NSW: 0, VIC: 0, QLD: 0, WA: 0, SA: 0, TAS: 0, ACT: 0, NT: 0
  };
  const domainProjectDepthBoost: Record<WorkforceSkillDomain, number> = {
    general: 0, construction: 0, engineering: 0, industrial: 0,
    resources: 0, energy: 0, digital: 0, research: 0,
    logistics: 0, agriculture: 0, services: 0
  };

  for (const proj of allProjects) {
    // Skip component projects covered by an active parent megaproject so demand is never double-counted
    if (coveredComponentIds.has(proj.id)) continue;

    const domains = inferProjectSkillDomains(proj.category, proj.tags, proj.requiredDomains);
    const scaleNorm = v1010C(proj.scale, 10, 100) / 100;
    const isMega = Boolean(proj.isMegaproject || (proj.componentProjectIds && proj.componentProjectIds.length > 0) || proj.scale >= 82);
    const reg = proj.regionId && (ECONOMIC_REGION_IDS as readonly string[]).includes(proj.regionId)
      ? proj.regionId
      : inferRegionFromText(`${proj.id} ${proj.name} ${(proj.tags || []).join(' ')}`);

    if (proj.status === 'completed' || proj.status === 'operational') {
      // Completed/operational education, research, innovation, training, or industrial hub projects add bounded structural depth
      const combinedText = `${proj.name} ${proj.category} ${(proj.tags || []).join(' ')}`.toLowerCase();
      const isKnowledgeOrTrainingProject = /educat|university|tafe|training|skill|research|innovation|lab|tech_hub|academy|science|digital_hub/.test(combinedText);
      const rawBoost = isKnowledgeOrTrainingProject
        ? Math.min(V1010_LIMITS.maxSingleProjectDepthBoost, 9.5 * scaleNorm)
        : Math.min(V1010_LIMITS.maxSingleProjectDepthBoost * 0.55, 4.5 * scaleNorm);

      for (const d of domains) {
        domainProjectDepthBoost[d] += rawBoost / Math.max(1, Math.sqrt(domains.length));
      }
      if (isKnowledgeOrTrainingProject && reg) {
        regionEduBoost[reg] += 8 * scaleNorm;
        regionResearchBoost[reg] += 8 * scaleNorm;
      }

      // Operational staffing demand is much smaller than active construction/delivery demand
      if (proj.status === 'operational') {
        const opDemand = (isMega ? 9.5 : 5.5) * scaleNorm;
        for (const d of domains) {
          if (d === 'construction') continue; // construction is finished once operational
          const amt = v1010R(opDemand / Math.max(1, domains.length * 0.75), 1);
          demandContributorsByDomain[d].push({
            sourceId: proj.id,
            sourceName: `${proj.name} (Operations)`,
            sourceType: isMega ? 'megaproject' : 'project',
            domain: d,
            regionId: reg,
            demandAmount: amt,
            isTemporary: false
          });
          if (reg) regionProjectDemand[reg] += amt * 0.65;
        }
      }
      continue;
    }

    // Active / in_progress / under_construction / damaged / planned projects
    const statusMultiplier =
      proj.status === 'under_construction' || proj.status === 'in_progress' || proj.status === 'active'
        ? 1.0
        : proj.status === 'damaged'
        ? 1.15
        : proj.status === 'planned'
        ? 0.45
        : 0.75;

    const baseProjectDemand = (isMega ? 26.5 : 15.5) * scaleNorm * statusMultiplier;

    for (const d of domains) {
      const domainWeight =
        (d === 'construction' || d === 'engineering') && (proj.status === 'under_construction' || proj.status === 'in_progress' || proj.status === 'active')
          ? 1.22
          : 1.0;
      const amt = v1010R((baseProjectDemand * domainWeight) / Math.max(1, Math.pow(domains.length, 0.65)), 1);
      demandContributorsByDomain[d].push({
        sourceId: proj.id,
        sourceName: proj.name,
        sourceType: proj.status === 'damaged' ? 'crisis_recovery' : isMega ? 'megaproject' : 'project',
        domain: d,
        regionId: reg,
        demandAmount: amt,
        isTemporary: proj.status === 'damaged' || proj.status === 'under_construction'
      });
      if (reg) {
        regionProjectDemand[reg] += amt * 0.72;
      } else {
        for (const r of ECONOMIC_REGION_IDS) {
          regionProjectDemand[r] += (amt * 0.25) / ECONOMIC_REGION_IDS.length;
        }
      }
    }
  }

  // 5. Crisis Recovery Surge Demand
  for (const cr of inputs.crises || []) {
    if (!cr || cr.severity === 'none') continue;
    const sevWeight =
      cr.severity === 'critical' ? 1.0 :
      cr.severity === 'high' ? 0.75 :
      cr.severity === 'moderate' ? 0.50 : 0.28;
    const recBase = (Number.isFinite(cr.recoveryDemand) ? v1010C(cr.recoveryDemand!, 10, 100) * 0.24 : 18) * sevWeight;
    const crDomains: WorkforceSkillDomain[] = cr.affectedDomains && cr.affectedDomains.length > 0
      ? cr.affectedDomains
      : ['construction', 'engineering', 'logistics', 'energy'];
    const reg = cr.regionId && (ECONOMIC_REGION_IDS as readonly string[]).includes(cr.regionId) ? cr.regionId : undefined;

    for (const d of crDomains) {
      const amt = v1010R(recBase / Math.max(1, Math.pow(crDomains.length, 0.55)), 1);
      demandContributorsByDomain[d].push({
        sourceId: `crisis_${cr.id}`,
        sourceName: `${cr.name} Recovery Surge`,
        sourceType: 'crisis_recovery',
        domain: d,
        regionId: reg,
        demandAmount: amt,
        isTemporary: true
      });
      if (reg) {
        regionProjectDemand[reg] += amt * 0.85;
      } else {
        for (const r of ECONOMIC_REGION_IDS) regionProjectDemand[r] += amt * 0.22;
      }
    }
  }

  // 6. Compute National Training, Mobility & Knowledge Hub Baselines
  const rawTrainingCapacity = v1010C(
    56 +
      (policy.educationFocus - 50) * 0.28 +
      (policy.trainingFocus - 50) * 0.34 +
      priorityTrainingBoost +
      nationalEduInfraScore * 0.45 +
      nationalResearchInfraScore * 0.20,
    15,
    98
  );

  const rawKnowledgeHubAccess = v1010C(
    58 +
      (policy.innovationFocus - 50) * 0.26 +
      nationalResearchInfraScore * 0.48 +
      nationalDigitalInfraScore * 0.32 +
      priorityDepthBoost * 0.65,
    18,
    98
  );

  const rawPhysicalCorridorAccess = v1010C(
    57 +
      (policy.mobilityFocus - 50) * 0.30 +
      priorityMobilityBoost +
      nationalCorridorInfraScore * 0.48,
    18,
    98
  );

  const rawDigitalConnectivity = v1010C(
    60 +
      (policy.innovationFocus - 50) * 0.22 +
      nationalDigitalInfraScore * 0.52,
    20,
    98
  );

  // 7. Compute Domain Profiles (Capacity, Demand, Pressure, Structural Depth)
  const domains = {} as Record<WorkforceSkillDomain, WorkforceDomainProfile>;
  const nextDomainDepthBands = { ...persisted.domainDepthBands };
  const nextDomainPressureBands = { ...persisted.domainPressureBands };
  const nextDomainDepthScores = { ...persisted.domainDepthScores };

  for (const d of WORKFORCE_SKILL_DOMAINS) {
    const baseCap = DOMAIN_BASE_CAPACITY[d];
    const baseDepth = DOMAIN_BASE_DEPTH[d];
    const baseDem = DOMAIN_BASE_DEMAND[d];

    const domainMob = computeDomainMobilitySupport(
      d,
      rawPhysicalCorridorAccess,
      rawDigitalConnectivity,
      rawKnowledgeHubAccess
    );

    const domainTrain = v1010C(
      rawTrainingCapacity * (d === 'research' || d === 'digital' || d === 'engineering' ? 0.96 : 1.02) +
        domainCapCapacityBoost[d] * 0.45,
      15,
      98
    );

    // Structural Specialist Depth (rate-limited, distinct from temporary project demand!)
    const targetDepth = v1010C(
      baseDepth +
        (domainTrain - 56) * 0.36 +
        (rawKnowledgeHubAccess - 58) * (d === 'research' || d === 'digital' || d === 'engineering' ? 0.42 : 0.22) +
        domainPriorityDepth[d] +
        domainCapDepthBoost[d] +
        Math.min(18, domainProjectDepthBoost[d]),
      12,
      98
    );

    const prevDepthScore = Number.isFinite(persisted.domainDepthScores[d])
      ? persisted.domainDepthScores[d]
      : baseDepth;
    const turnDelta = persisted.lastComputedTurn > 0 && turn > persisted.lastComputedTurn
      ? Math.max(1, turn - persisted.lastComputedTurn)
      : 1;

    // Rate-limit depth changes when advancing turns so a single spike cannot jump limited -> world_class
    const maxGain = V1010_LIMITS.maxDepthGainPerTurn * turnDelta;
    const maxLoss = V1010_LIMITS.maxDepthLossPerTurn * turnDelta;
    const depthScore = persisted.lastComputedTurn > 0
      ? v1010R(
          v1010C(
            targetDepth > prevDepthScore
              ? Math.min(targetDepth, prevDepthScore + maxGain)
              : Math.max(targetDepth, prevDepthScore - maxLoss),
            10,
            98
          ),
          1
        )
      : v1010R(
          v1010C(
            targetDepth > baseDepth
              ? Math.min(targetDepth, baseDepth + V1010_LIMITS.maxSingleProjectDepthBoost)
              : targetDepth,
            10,
            98
          ),
          1
        );

    nextDomainDepthScores[d] = depthScore;
    const depthBand = resolveDepthBandWithHysteresis(depthScore, persisted.domainDepthBands[d]);
    nextDomainDepthBands[d] = depthBand;

    // Capacity combines base capacity, training pipeline, depth foundation, mobility support, and capability boosts
    const capacityScore = v1010R(
      v1010C(
        baseCap +
          (domainTrain - 56) * 0.34 +
          (depthScore - baseDepth) * 0.38 +
          (domainMob - 58) * 0.24 +
          domainCapCapacityBoost[d],
        18,
        98
      ),
      1
    );

    // Aggregate demand contributors & apply automation modifier
    const rawContribs = demandContributorsByDomain[d] || [];
    const autoMod = domainAutomationDemandMod[d];
    const scaledContribs: WorkforceDemandContributor[] = rawContribs
      .map(c => ({
        ...c,
        demandAmount: v1010R(c.demandAmount * (c.sourceType === 'capability' ? 1 : autoMod), 1)
      }))
      .sort((a, b) => b.demandAmount - a.demandAmount || a.sourceId.localeCompare(b.sourceId));

    const contribSum = scaledContribs.reduce((acc, c) => acc + c.demandAmount, 0);
    const demandScore = v1010R(
      v1010C((baseDem + domainPriorityDemand[d]) * autoMod + contribSum, 12, 100),
      1
    );

    const pressureRatio = v1010R(demandScore / Math.max(20, capacityScore), 2);
    const pressureBand = resolvePressureBandWithHysteresis(pressureRatio, persisted.domainPressureBands[d]);
    nextDomainPressureBands[d] = pressureBand;

    const evidence: WorkforceEvidenceItem[] = [
      {
        sourceSystem: 'workforce_engine',
        sourceId: `domain_${d}_balance`,
        label: `${WORKFORCE_DOMAIN_LABELS[d]} Capacity vs Demand`,
        value: `${capacityScore.toFixed(0)} cap / ${demandScore.toFixed(0)} dem (${pressureRatio.toFixed(2)}x)`,
        impact: pressureBand === 'critical' || pressureBand === 'strained' ? 'negative' : pressureBand === 'tight' ? 'neutral' : 'positive'
      },
      {
        sourceSystem: 'human_capital_depth',
        sourceId: `domain_${d}_depth`,
        label: `${WORKFORCE_DOMAIN_LABELS[d]} Specialist Depth`,
        value: `${depthScore.toFixed(0)} (${WORKFORCE_DEPTH_LABELS[depthBand]})`,
        impact: depthScore >= 68 ? 'positive' : depthScore < 42 ? 'negative' : 'neutral'
      }
    ];
    if (scaledContribs.length > 0) {
      const top = scaledContribs[0];
      evidence.push({
        sourceSystem: top.sourceType,
        sourceId: top.sourceId,
        label: `Primary Demand Driver: ${top.sourceName}`,
        value: `+${top.demandAmount.toFixed(1)} demand`,
        impact: top.demandAmount >= 12 ? 'negative' : 'neutral'
      });
    }

    const summary =
      pressureBand === 'critical' || pressureBand === 'strained'
        ? `${WORKFORCE_DOMAIN_LABELS[d]} faces ${WORKFORCE_PRESSURE_LABELS[pressureBand].toLowerCase()} demand (${pressureRatio.toFixed(2)}x capacity) with ${WORKFORCE_DEPTH_LABELS[depthBand].toLowerCase()} specialist depth.`
        : `${WORKFORCE_DOMAIN_LABELS[d]} is in a ${WORKFORCE_PRESSURE_LABELS[pressureBand].toLowerCase()} balance (${pressureRatio.toFixed(2)}x) backed by ${WORKFORCE_DEPTH_LABELS[depthBand].toLowerCase()} depth.`;

    domains[d] = {
      domain: d,
      label: WORKFORCE_DOMAIN_LABELS[d],
      capacityScore,
      demandScore,
      pressureRatio,
      pressureBand,
      specialistDepth: depthScore,
      depthBand,
      trainingSupport: v1010R(domainTrain, 1),
      mobilitySupport: v1010R(domainMob, 1),
      automationShiftModifier: v1010R(autoMod - 1, 2),
      topDemandContributors: scaledContribs.slice(0, 6),
      summary,
      evidence: evidence.slice(0, V1010_LIMITS.maxEvidencePerItem)
    };
  }

  // 8. Compute Regional Workforce Profiles & Concentration Risk
  const regions = {} as Record<EconomicRegionId, RegionalWorkforceProfile>;
  const nextRegionPressureBands = { ...persisted.regionPressureBands };
  const nextRegionDepthBands = { ...persisted.regionDepthBands };
  let totalSpecialistPool = 0;
  let topTwoMetroSpecialistPool = 0;

  for (const r of ECONOMIC_REGION_IDS) {
    const base = REGION_WORKFORCE_BASELINES[r];
    const rInput = (inputs.regions || []).find(ri => ri.regionId === r);
    const extraStrain = rInput && Number.isFinite(rInput.strain) ? Math.max(0, (rInput.strain! - 50) * 0.25) : 0;

    const trainingCapacity = v1010R(
      v1010C(
        base.baseTrainingCapacity +
          regionEduBoost[r] +
          (rawTrainingCapacity - 56) * 0.45,
        18,
        98
      ),
      1
    );

    const physicalCorridor = v1010C(
      base.baseMobilitySupport +
        regionMobilityBoost[r] +
        (rawPhysicalCorridorAccess - 57) * 0.45,
      18,
      98
    );

    const digitalConn = v1010C(
      (base.isMetroKnowledgeHub ? 74 : base.isFrontierRegion ? 44 : 60) +
        regionDigitalBoost[r] +
        (rawDigitalConnectivity - 60) * 0.45,
      18,
      98
    );

    const mobilitySupport = v1010R(
      v1010C(physicalCorridor * 0.65 + digitalConn * 0.35, 18, 98),
      1
    );

    const specialistDepth = v1010R(
      v1010C(
        base.baseSpecialistDepth +
          regionResearchBoost[r] * 0.55 +
          regionEduBoost[r] * 0.35 +
          (rawKnowledgeHubAccess - 58) * (base.isMetroKnowledgeHub ? 0.48 : 0.28),
        16,
        98
      ),
      1
    );

    const depthBand = resolveDepthBandWithHysteresis(specialistDepth, persisted.regionDepthBands[r]);
    nextRegionDepthBands[r] = depthBand;

    const talentAccess = v1010R(
      v1010C(
        base.baseTalentAccess * 0.42 +
          specialistDepth * 0.28 +
          mobilitySupport * 0.18 +
          trainingCapacity * 0.12,
        18,
        98
      ),
      1
    );

    const workforceCapacity = v1010R(
      v1010C(
        base.baseWorkforceCapacity +
          (trainingCapacity - base.baseTrainingCapacity) * 0.35 +
          (mobilitySupport - base.baseMobilitySupport) * 0.32 +
          (specialistDepth - base.baseSpecialistDepth) * 0.25,
        18,
        98
      ),
      1
    );

    // Regional demand combines baseline regional activity + regional project/crisis demand + extra strain
    const baseRegDemand = base.baseWorkforceCapacity * 0.58;
    const workforceDemand = v1010R(
      v1010C(baseRegDemand + regionProjectDemand[r] + extraStrain, 14, 100),
      1
    );

    const pressureRatio = v1010R(workforceDemand / Math.max(20, workforceCapacity), 2);
    const pressureBand = resolvePressureBandWithHysteresis(pressureRatio, persisted.regionPressureBands[r]);
    nextRegionPressureBands[r] = pressureBand;

    // Delivery capacity reflects physical corridor + construction/engineering/logistics readiness + regional capacity minus strain
    const pressurePenalty =
      pressureBand === 'critical' ? 16 :
      pressureBand === 'strained' ? 9 :
      pressureBand === 'tight' ? 3 : 0;

    const deliveryCapacity = v1010R(
      v1010C(
        base.baseDeliveryCapacity +
          regionDeliveryBoost[r] +
          (physicalCorridor - base.baseMobilitySupport) * 0.38 +
          (workforceCapacity - base.baseWorkforceCapacity) * 0.32 -
          pressurePenalty,
        15,
        98
      ),
      1
    );

    // Identify strongest & constrained domains for this region
    const domainScores = WORKFORCE_SKILL_DOMAINS.map(d => {
      const capWeight = base.domainCapacityWeights[d];
      const depthWeight = base.domainDepthWeights[d];
      const mob = computeDomainMobilitySupport(d, physicalCorridor, digitalConn, specialistDepth);
      const regDomCap = domains[d].capacityScore * capWeight * 0.75 + mob * 0.25;
      const regDomDem = domains[d].demandScore * (regionProjectDemand[r] > 12 ? 1.12 : 0.92);
      const regDomRatio = regDomDem / Math.max(18, regDomCap);
      return {
        domain: d,
        strength: regDomCap * depthWeight,
        strainRatio: regDomRatio
      };
    });

    const strongestDomains = [...domainScores]
      .sort((a, b) => b.strength - a.strength)
      .slice(0, 3)
      .map(x => x.domain);

    const constrainedDomains = [...domainScores]
      .filter(x => x.strainRatio >= V1010_THRESHOLDS.pressureHealthyRatio || base.domainCapacityWeights[x.domain] < 0.85)
      .sort((a, b) => b.strainRatio - a.strainRatio)
      .slice(0, 3)
      .map(x => x.domain);

    const isTalentHub =
      specialistDepth >= V1010_THRESHOLDS.talentHubMinDepth &&
      trainingCapacity >= 65 &&
      talentAccess >= 66;

    const specShareWeight = specialistDepth * (base.isMetroKnowledgeHub ? 1.35 : 0.85);
    totalSpecialistPool += specShareWeight;
    if (r === 'NSW' || r === 'VIC') {
      topTwoMetroSpecialistPool += specShareWeight;
    }

    const summary =
      pressureBand === 'critical' || pressureBand === 'strained'
        ? `${base.name} faces ${WORKFORCE_PRESSURE_LABELS[pressureBand].toLowerCase()} workforce pressure (${pressureRatio.toFixed(2)}x) with ${deliveryCapacity.toFixed(0)} delivery capacity.`
        : isTalentHub
        ? `${base.name} operates as a major specialist talent hub (${WORKFORCE_DEPTH_LABELS[depthBand].toLowerCase()} depth, ${talentAccess.toFixed(0)} talent access).`
        : `${base.name} has ${WORKFORCE_PRESSURE_LABELS[pressureBand].toLowerCase()} workforce balance (${pressureRatio.toFixed(2)}x) and ${deliveryCapacity.toFixed(0)} delivery capacity.`;

    regions[r] = {
      regionId: r,
      name: base.name,
      workforceCapacity,
      workforceDemand,
      pressureRatio,
      pressureBand,
      specialistDepth,
      depthBand,
      talentAccess,
      trainingCapacity,
      mobilitySupport,
      deliveryCapacity,
      strongestDomains,
      constrainedDomains,
      isTalentHub,
      concentrationShare: 0, // populated below once totalSpecialistPool is known
      summary,
      evidence: [
        {
          sourceSystem: 'regional_workforce',
          sourceId: `reg_${r}_balance`,
          label: `${r} Capacity vs Demand`,
          value: `${workforceCapacity.toFixed(0)} cap / ${workforceDemand.toFixed(0)} dem (${pressureRatio.toFixed(2)}x)`,
          impact: pressureBand === 'critical' || pressureBand === 'strained' ? 'negative' : 'positive'
        },
        {
          sourceSystem: 'regional_workforce',
          sourceId: `reg_${r}_access`,
          label: `${r} Talent Access & Mobility`,
          value: `Talent ${talentAccess.toFixed(0)} / Mobility ${mobilitySupport.toFixed(0)} / Training ${trainingCapacity.toFixed(0)}`,
          impact: talentAccess >= 65 ? 'positive' : talentAccess < 48 ? 'negative' : 'neutral'
        }
      ]
    };
  }

  for (const r of ECONOMIC_REGION_IDS) {
    const base = REGION_WORKFORCE_BASELINES[r];
    const w = regions[r].specialistDepth * (base.isMetroKnowledgeHub ? 1.35 : 0.85);
    regions[r].concentrationShare = v1010R(w / Math.max(1, totalSpecialistPool), 3);
  }

  // Compute National Concentration Risk
  const nonMetroAvgDepth =
    (['QLD', 'WA', 'SA', 'TAS', 'NT'] as EconomicRegionId[]).reduce((acc, r) => acc + regions[r].specialistDepth, 0) / 5;
  const metroAvgDepth = (regions.NSW.specialistDepth + regions.VIC.specialistDepth + regions.ACT.specialistDepth) / 3;
  const depthGap = Math.max(0, metroAvgDepth - nonMetroAvgDepth);
  const topTwoShare = topTwoMetroSpecialistPool / Math.max(1, totalSpecialistPool);

  // Also check if active high-skill projects are overwhelmingly concentrated in 1-2 regions
  const activeProjRegions = allProjects
    .filter(p => p.status !== 'completed' && !coveredComponentIds.has(p.id) && p.regionId)
    .map(p => p.regionId!);
  const regionProjCounts: Record<string, number> = {};
  for (const rId of activeProjRegions) {
    regionProjCounts[rId] = (regionProjCounts[rId] || 0) + 1;
  }
  const maxSingleRegionProjShare = activeProjRegions.length >= 3
    ? Math.max(...Object.values(regionProjCounts)) / activeProjRegions.length
    : 0;

  const concentrationRiskScore = v1010R(
    v1010C(
      (topTwoShare - 0.30) * 145 +
        depthGap * 1.15 +
        maxSingleRegionProjShare * 28 -
        (rawPhysicalCorridorAccess - 57) * 0.25 -
        (rawDigitalConnectivity - 60) * 0.25,
      8,
      96
    ),
    1
  );

  const concentrationRisk: WorkforceConcentrationLevel =
    concentrationRiskScore >= 72 || topTwoShare >= V1010_THRESHOLDS.concentrationFragileShare
      ? 'fragile'
      : concentrationRiskScore >= 54 || topTwoShare >= V1010_THRESHOLDS.concentrationHighShare
      ? 'high'
      : concentrationRiskScore >= 34
      ? 'moderate'
      : 'balanced';

  const concentrationSummary =
    concentrationRisk === 'fragile' || concentrationRisk === 'high'
      ? `Specialist human capital is heavily concentrated in major metro hubs (${Math.round(topTwoShare * 100)}% NSW/VIC share, ${depthGap.toFixed(0)}pt regional depth gap), creating fragile bottlenecks for regional and frontier delivery.`
      : concentrationRisk === 'moderate'
      ? `Specialist talent shows moderate metro concentration (${Math.round(topTwoShare * 100)}% NSW/VIC share); expanding regional training and corridor connectivity will improve resilience.`
      : `National workforce and specialist capacity are well-distributed across metro hubs and regional corridors.`;

  // 9. Identify Bottlenecks (Deterministic, Capped at maxBottlenecks)
  const rawBottlenecks: WorkforceBottleneck[] = [];

  for (const d of WORKFORCE_SKILL_DOMAINS) {
    const prof = domains[d];
    if (prof.pressureBand === 'tight' || prof.pressureBand === 'strained' || prof.pressureBand === 'critical' || prof.depthBand === 'limited') {
      const severity: WorkforceBottleneck['severity'] =
        prof.pressureBand === 'critical' ? 'critical' :
        prof.pressureBand === 'strained' ? 'high' :
        prof.pressureBand === 'tight' ? 'moderate' : 'watch';

      const affectedProjects = prof.topDemandContributors
        .filter(c => c.sourceType === 'project' || c.sourceType === 'megaproject')
        .map(c => c.sourceId);
      const affectedCapabilities = prof.topDemandContributors
        .filter(c => c.sourceType === 'capability')
        .map(c => c.sourceId);

      rawBottlenecks.push({
        id: `bn_domain_${d}`,
        title: `${prof.label} Skill Bottleneck`,
        domain: d,
        severity,
        pressureBand: prof.pressureBand,
        depthBand: prof.depthBand,
        cause:
          prof.pressureBand === 'critical' || prof.pressureBand === 'strained'
            ? `Concurrent demand (${prof.demandScore.toFixed(0)}) exceeds available ${prof.label.toLowerCase()} capacity (${prof.capacityScore.toFixed(0)}).`
            : `Limited structural specialist depth (${prof.specialistDepth.toFixed(0)}) constrains complex ${prof.label.toLowerCase()} execution.`,
        effect:
          severity === 'critical' || severity === 'high'
            ? `Slows project delivery pace, elevates execution risk, and degrades dependent capability effectiveness.`
            : `Creates competition between concurrent initiatives and narrows spare delivery margin.`,
        mitigationHint: `Expand education/training capacity, sequence overlapping ${prof.label.toLowerCase()} projects, or strengthen regional mobility corridors.`,
        affectedProjects,
        affectedCapabilities,
        evidence: prof.evidence
      });
    }
  }

  for (const r of ECONOMIC_REGION_IDS) {
    const reg = regions[r];
    if (reg.pressureBand === 'strained' || reg.pressureBand === 'critical' || (reg.workforceDemand >= 52 && reg.talentAccess < 48)) {
      const primaryDom = reg.constrainedDomains[0] || 'construction';
      const severity: WorkforceBottleneck['severity'] =
        reg.pressureBand === 'critical' ? 'critical' :
        reg.pressureBand === 'strained' ? 'high' : 'moderate';
      const regProjects = allProjects
        .filter(p => p.regionId === r && p.status !== 'completed' && !coveredComponentIds.has(p.id))
        .map(p => p.id);

      rawBottlenecks.push({
        id: `bn_region_${r}`,
        title: `${reg.name} Regional Workforce Strain`,
        domain: primaryDom,
        regionId: r,
        severity,
        pressureBand: reg.pressureBand,
        depthBand: reg.depthBand,
        cause: `${reg.name} demand (${reg.workforceDemand.toFixed(0)}) strains regional capacity (${reg.workforceCapacity.toFixed(0)}) and talent access (${reg.talentAccess.toFixed(0)}).`,
        effect: `Constrains regional infrastructure delivery capacity (${reg.deliveryCapacity.toFixed(0)}) and increases remote mobilisation friction.`,
        mitigationHint: `Upgrade corridor transport connectivity, regional training pipelines, or phase concurrent ${r} builds.`,
        affectedProjects: regProjects,
        affectedCapabilities: [],
        evidence: reg.evidence
      });
    }
  }

  const sevRank: Record<WorkforceBottleneck['severity'], number> = {
    critical: 4,
    high: 3,
    moderate: 2,
    watch: 1
  };
  const bottlenecks = rawBottlenecks
    .sort((a, b) =>
      sevRank[b.severity] - sevRank[a.severity] ||
      WORKFORCE_PRESSURE_RANK[b.pressureBand] - WORKFORCE_PRESSURE_RANK[a.pressureBand] ||
      a.id.localeCompare(b.id)
    )
    .slice(0, V1010_LIMITS.maxBottlenecks);

  // 10. Identify Skill Competitions Between Concurrent Initiatives
  const rawCompetitions: WorkforceCompetitionSummary[] = [];
  for (const d of WORKFORCE_SKILL_DOMAINS) {
    const prof = domains[d];
    const projContribs = prof.topDemandContributors.filter(
      c => (c.sourceType === 'project' || c.sourceType === 'megaproject' || c.sourceType === 'crisis_recovery') && c.demandAmount >= 4.0
    );
    if (projContribs.length >= 2 && (prof.pressureRatio >= 0.72 || prof.pressureBand !== 'surplus')) {
      const combinedDemand = v1010R(projContribs.reduce((s, c) => s + c.demandAmount, 0), 1);
      const competitionIntensity: WorkforceCompetitionSummary['competitionIntensity'] =
        prof.pressureBand === 'critical' || combinedDemand >= prof.capacityScore * 0.75
          ? 'severe'
          : prof.pressureBand === 'strained' || prof.pressureBand === 'tight' || combinedDemand >= prof.capacityScore * 0.48
          ? 'high'
          : 'moderate';

      rawCompetitions.push({
        id: `comp_domain_${d}`,
        domain: d,
        competingProjects: projContribs.map(c => ({
          id: c.sourceId,
          name: c.sourceName,
          demandShare: v1010R(c.demandAmount / Math.max(1, combinedDemand), 2)
        })),
        combinedDemand,
        availableCapacity: prof.capacityScore,
        competitionIntensity,
        sequencingRecommendation:
          competitionIntensity === 'severe'
            ? `Stagger ${projContribs[0].sourceName} and ${projContribs[1].sourceName} or expand ${prof.label.toLowerCase()} training before launching additional builds.`
            : `Coordinate delivery schedules across ${projContribs.length} concurrent ${prof.label.toLowerCase()} initiatives to avoid delivery slippage.`
      });
    }
  }

  const compRank: Record<WorkforceCompetitionSummary['competitionIntensity'], number> = {
    severe: 3,
    high: 2,
    moderate: 1
  };
  const competitions = rawCompetitions
    .sort((a, b) => compRank[b.competitionIntensity] - compRank[a.competitionIntensity] || b.combinedDemand - a.combinedDemand)
    .slice(0, V1010_LIMITS.maxCompetitions);

  // 11. Compute Project Workforce Readiness Assessments (Feeds V10.8 & V10.9)
  const projectReadiness: Record<string, WorkforceReadinessAssessment> = {};
  for (const proj of allProjects) {
    const reqDomains = inferProjectSkillDomains(proj.category, proj.tags, proj.requiredDomains);
    const reg = proj.regionId && (ECONOMIC_REGION_IDS as readonly string[]).includes(proj.regionId)
      ? proj.regionId
      : inferRegionFromText(`${proj.id} ${proj.name} ${(proj.tags || []).join(' ')}`);
    const regProf = reg ? regions[reg] : undefined;

    // Evaluate worst domain pressure and average depth across required domains
    let worstDomain: WorkforceSkillDomain = reqDomains[0] || 'general';
    let worstPressureRatio = 0;
    let avgDepth = 0;
    let avgDomainCap = 0;

    for (const d of reqDomains) {
      const dp = domains[d];
      if (dp.pressureRatio > worstPressureRatio) {
        worstPressureRatio = dp.pressureRatio;
        worstDomain = d;
      }
      avgDepth += dp.specialistDepth;
      avgDomainCap += dp.capacityScore;
    }
    avgDepth /= Math.max(1, reqDomains.length);
    avgDomainCap /= Math.max(1, reqDomains.length);

    const regTalent = regProf ? regProf.talentAccess : rawKnowledgeHubAccess;
    const regDelivery = regProf ? regProf.deliveryCapacity : 66;
    const regPressureRatio = regProf ? regProf.pressureRatio : worstPressureRatio;

    // Effective strain combines domain pressure, regional pressure, specialist depth adequacy, and regional delivery capacity
    const effectivePressure = Math.max(worstPressureRatio, regPressureRatio * 0.92);
    const depthAdequacy = (avgDepth - 48) * 0.0045;
    const regionalSupportMod = ((regTalent + regDelivery) / 2 - 58) * 0.004;

    const rawFactor =
      1.05 -
      Math.max(0, effectivePressure - 0.68) * 0.48 +
      depthAdequacy +
      regionalSupportMod;
    const workforceFactor = v1010R(v1010C(rawFactor, 0.55, 1.15), 2);

    const readiness: WorkforceReadinessLevel =
      workforceFactor >= 0.98 && effectivePressure < V1010_THRESHOLDS.pressureHealthyRatio
        ? 'strong'
        : workforceFactor >= 0.86 && effectivePressure < V1010_THRESHOLDS.pressureTightRatio
        ? 'adequate'
        : workforceFactor >= 0.74 && effectivePressure < V1010_THRESHOLDS.pressureStrainedRatio
        ? 'strained'
        : workforceFactor >= 0.62
        ? 'weak'
        : 'blocking';

    const deliveryPaceModifier = v1010R(v1010C(workforceFactor, 0.60, 1.12), 2);
    const executionRiskModifier = v1010R(v1010C(2.0 - workforceFactor, 0.88, 1.48), 2);
    const operatingEfficiencyModifier = v1010R(
      v1010C(0.82 + (avgDepth / 100) * 0.28 - Math.max(0, effectivePressure - 0.85) * 0.22, 0.65, 1.12),
      2
    );

    const recommendations: string[] = [];
    if (readiness === 'strained' || readiness === 'weak' || readiness === 'blocking') {
      recommendations.push(`Mitigate ${WORKFORCE_DOMAIN_LABELS[worstDomain].toLowerCase()} bottleneck (${worstPressureRatio.toFixed(2)}x pressure) via sequencing or training expansion.`);
      if (regProf && regProf.mobilitySupport < 58) {
        recommendations.push(`Improve corridor transport and talent mobility into ${regProf.name}.`);
      }
      if (avgDepth < 52) {
        recommendations.push(`Build specialist human capital depth (${avgDepth.toFixed(0)}) through university, research, and TAFE investment.`);
      }
    } else {
      recommendations.push(`Workforce capacity in ${WORKFORCE_DOMAIN_LABELS[worstDomain].toLowerCase()} supports on-schedule execution.`);
    }

    const summary =
      readiness === 'strong' || readiness === 'adequate'
        ? `${proj.name} has ${readiness} workforce readiness (${workforceFactor.toFixed(2)}x factor) backed by ${WORKFORCE_DOMAIN_LABELS[worstDomain].toLowerCase()} capacity.`
        : `${proj.name} faces ${readiness} workforce readiness (${workforceFactor.toFixed(2)}x factor) due to ${WORKFORCE_DOMAIN_LABELS[worstDomain].toLowerCase()} pressure${reg ? ` in ${reg}` : ''}.`;

    projectReadiness[proj.id] = {
      targetId: proj.id,
      targetName: proj.name,
      targetType: proj.isMegaproject ? 'megaproject' : 'project',
      regionId: reg,
      readiness,
      workforceFactor,
      primaryBottleneckDomain: effectivePressure >= V1010_THRESHOLDS.pressureHealthyRatio ? worstDomain : undefined,
      deliveryPaceModifier,
      executionRiskModifier,
      operatingEfficiencyModifier,
      summary,
      recommendations,
      evidence: [
        {
          sourceSystem: 'project_readiness',
          sourceId: `proj_wf_${proj.id}`,
          label: `${proj.name} Workforce Readiness`,
          value: `${readiness.toUpperCase()} (${workforceFactor.toFixed(2)}x)`,
          impact: readiness === 'strong' || readiness === 'adequate' ? 'positive' : readiness === 'strained' ? 'neutral' : 'negative'
        }
      ]
    };
  }

  // 12. Compute Capability Staffing Assessments (Feeds V9.3 Capabilities & Tech)
  const capabilityStaffing: Record<string, CapabilityStaffingAssessment> = {};
  for (const cap of inputs.capabilities || []) {
    const reqDomains = cap.requiredDomains && cap.requiredDomains.length > 0
      ? cap.requiredDomains
      : inferProjectSkillDomains(cap.domain, [cap.name]);

    let worstDom: WorkforceSkillDomain = reqDomains[0] || 'engineering';
    let worstRatio = 0;
    let minDepth = 100;

    for (const d of reqDomains) {
      const dp = domains[d];
      if (dp.pressureRatio > worstRatio) {
        worstRatio = dp.pressureRatio;
        worstDom = d;
      }
      if (dp.specialistDepth < minDepth) {
        minDepth = dp.specialistDepth;
      }
    }

    const staffingState: CapabilityStaffingState =
      worstRatio < V1010_THRESHOLDS.pressureTightRatio && minDepth >= 52
        ? 'ready'
        : worstRatio < V1010_THRESHOLDS.pressureStrainedRatio && minDepth >= 40
        ? 'constrained'
        : worstRatio < 1.32 && minDepth >= 28
        ? 'degraded'
        : 'understaffed';

    const effectivenessModifier = v1010R(
      staffingState === 'ready' ? 1.04 :
      staffingState === 'constrained' ? 0.92 :
      staffingState === 'degraded' ? 0.78 : 0.64,
      2
    );

    const summary =
      staffingState === 'ready'
        ? `${cap.name} is fully staffed with specialist ${WORKFORCE_DOMAIN_LABELS[worstDom].toLowerCase()} depth (${minDepth.toFixed(0)}).`
        : `${cap.name} is ${staffingState} (${Math.round(effectivenessModifier * 100)}% effectiveness) due to ${WORKFORCE_DOMAIN_LABELS[worstDom].toLowerCase()} constraints.`;

    capabilityStaffing[cap.id] = {
      capabilityId: cap.id,
      capabilityName: cap.name,
      requiredDomains: reqDomains,
      staffingState,
      effectivenessModifier,
      bottleneckDomain: staffingState === 'ready' ? undefined : worstDom,
      summary,
      evidence: [
        {
          sourceSystem: 'capability_staffing',
          sourceId: `cap_staff_${cap.id}`,
          label: `${cap.name} Specialist Staffing`,
          value: `${staffingState.toUpperCase()} (${Math.round(effectivenessModifier * 100)}%)`,
          impact: staffingState === 'ready' ? 'positive' : staffingState === 'constrained' ? 'neutral' : 'negative'
        }
      ]
    };
  }

  // 13. Compute National Aggregates & Binding Constraint
  const domainList = WORKFORCE_SKILL_DOMAINS.map(d => domains[d]);
  const nationalWorkforceCapacity = v1010R(
    domainList.reduce((acc, d) => acc + d.capacityScore, 0) / domainList.length,
    1
  );
  const nationalWorkforceDemand = v1010R(
    domainList.reduce((acc, d) => acc + d.demandScore, 0) / domainList.length,
    1
  );

  // Weight top strained domains slightly higher in national pressure so severe sector bottlenecks aren't washed out
  const sortedRatios = domainList.map(d => d.pressureRatio).sort((a, b) => b - a);
  const topThreeAvgRatio = (sortedRatios[0] + sortedRatios[1] + sortedRatios[2]) / 3;
  const meanRatio = nationalWorkforceDemand / Math.max(20, nationalWorkforceCapacity);
  const nationalPressureRatio = v1010R(meanRatio * 0.62 + topThreeAvgRatio * 0.38, 2);

  const nationalPressureBand = resolvePressureBandWithHysteresis(
    nationalPressureRatio,
    persisted.lastPressureBand
  );

  const nationalSpecialistDepth = v1010R(
    domainList.reduce((acc, d) => acc + d.specialistDepth, 0) / domainList.length,
    1
  );
  const nationalDepthBand = resolveDepthBandWithHysteresis(
    nationalSpecialistDepth,
    persisted.lastDepthBand
  );

  const regionList = ECONOMIC_REGION_IDS.map(r => regions[r]);
  const nationalDeliveryCapacity = v1010R(
    regionList.reduce((acc, r) => acc + r.deliveryCapacity, 0) / regionList.length,
    1
  );
  const nationalTrainingCapacity = v1010R(rawTrainingCapacity, 1);
  const nationalMobilitySupport = v1010R(
    regionList.reduce((acc, r) => acc + r.mobilitySupport, 0) / regionList.length,
    1
  );
  const nationalTalentAccess = v1010R(
    regionList.reduce((acc, r) => acc + r.talentAccess, 0) / regionList.length,
    1
  );

  const automationShiftSummary =
    totalAutomationIntensity > 0.05
      ? `Active automation capabilities reduce routine manual demand while shifting +${Math.round((domainAutomationDemandMod.digital - 1) * 100)}% demand toward Digital, Systems Engineering, and Research specialists.`
      : `Workforce demand follows standard sector skill composition with minimal automation displacement.`;

  const bindingConstraint: WorkforceBindingConstraint =
    bottlenecks.length > 0
      ? {
          hasConstraint: true,
          domain: bottlenecks[0].domain,
          regionId: bottlenecks[0].regionId,
          headline: `${bottlenecks[0].title} (${WORKFORCE_PRESSURE_LABELS[bottlenecks[0].pressureBand]})`,
          cause: bottlenecks[0].cause,
          effect: bottlenecks[0].effect,
          recommendedResponse: bottlenecks[0].mitigationHint
        }
      : {
          hasConstraint: false,
          headline: 'No Acute Workforce Bottleneck',
          cause: 'National skill capacity and regional talent access currently match active project and capability demand.',
          effect: 'Projects and capabilities can execute at full baseline workforce efficiency.',
          recommendedResponse: 'Continue investing in university, research, and vocational pipelines to build long-horizon specialist depth.'
        };

  // 14. Transitions, Events & History
  const newTransitions: WorkforceTransitionRecord[] = [...persisted.transitions];
  const events: WorkforceEventNotification[] = [];

  if (persisted.lastComputedTurn > 0 && persisted.lastPressureBand !== nationalPressureBand) {
    const tr: WorkforceTransitionRecord = {
      id: `tr_press_${turn}_${nationalPressureBand}`,
      turn,
      kind: 'pressure_shift',
      fromState: persisted.lastPressureBand,
      toState: nationalPressureBand,
      reason: `National workforce pressure shifted from ${WORKFORCE_PRESSURE_LABELS[persisted.lastPressureBand]} to ${WORKFORCE_PRESSURE_LABELS[nationalPressureBand]} (${nationalPressureRatio.toFixed(2)}x).`
    };
    newTransitions.push(tr);
    events.push({
      id: `ev_press_${turn}`,
      turn,
      severity: nationalPressureBand === 'critical' ? 'critical' : nationalPressureBand === 'strained' || nationalPressureBand === 'tight' ? 'warning' : 'info',
      title: `Workforce Pressure: ${WORKFORCE_PRESSURE_LABELS[nationalPressureBand]}`,
      message: tr.reason
    });
  }

  if (persisted.lastComputedTurn > 0 && persisted.lastDepthBand !== nationalDepthBand) {
    const tr: WorkforceTransitionRecord = {
      id: `tr_depth_${turn}_${nationalDepthBand}`,
      turn,
      kind: 'depth_shift',
      fromState: persisted.lastDepthBand,
      toState: nationalDepthBand,
      reason: `National specialist depth transitioned from ${WORKFORCE_DEPTH_LABELS[persisted.lastDepthBand]} to ${WORKFORCE_DEPTH_LABELS[nationalDepthBand]} (${nationalSpecialistDepth.toFixed(0)}).`
    };
    newTransitions.push(tr);
    events.push({
      id: `ev_depth_${turn}`,
      turn,
      severity: WORKFORCE_DEPTH_RANK[nationalDepthBand] > WORKFORCE_DEPTH_RANK[persisted.lastDepthBand] ? 'positive' : 'warning',
      title: `Human Capital Depth: ${WORKFORCE_DEPTH_LABELS[nationalDepthBand]}`,
      message: tr.reason
    });
  }

  const prevBnSet = new Set(persisted.activeBottleneckIds);
  for (const bn of bottlenecks) {
    if (!prevBnSet.has(bn.id) && (bn.severity === 'critical' || bn.severity === 'high')) {
      newTransitions.push({
        id: `tr_bn_${turn}_${bn.id}`,
        turn,
        kind: 'bottleneck_emerged',
        fromState: 'healthy',
        toState: bn.pressureBand,
        domain: bn.domain,
        regionId: bn.regionId,
        reason: `${bn.title}: ${bn.cause}`
      });
      if (events.length < V1010_LIMITS.maxEventsPerTurn) {
        events.push({
          id: `ev_bn_${turn}_${bn.id}`,
          turn,
          severity: bn.severity === 'critical' ? 'critical' : 'warning',
          title: bn.title,
          message: `${bn.cause} ${bn.mitigationHint}`,
          domain: bn.domain,
          regionId: bn.regionId
        });
      }
    }
  }

  const clampedTransitions = newTransitions.slice(-V1010_LIMITS.maxTransitions);
  const nationalSummary =
    nationalPressureBand === 'critical' || nationalPressureBand === 'strained'
      ? `National workforce is ${WORKFORCE_PRESSURE_LABELS[nationalPressureBand].toLowerCase()} (${nationalPressureRatio.toFixed(2)}x demand/capacity) with ${WORKFORCE_DEPTH_LABELS[nationalDepthBand].toLowerCase()} specialist depth (${nationalSpecialistDepth.toFixed(0)}) and ${bottlenecks.length} active bottleneck${bottlenecks.length === 1 ? '' : 's'}.`
      : `National workforce is in a ${WORKFORCE_PRESSURE_LABELS[nationalPressureBand].toLowerCase()} balance (${nationalPressureRatio.toFixed(2)}x) with ${WORKFORCE_DEPTH_LABELS[nationalDepthBand].toLowerCase()} specialist depth (${nationalSpecialistDepth.toFixed(0)}) and ${nationalDeliveryCapacity.toFixed(0)} delivery capacity.`;

  const historyEntry: WorkforceHistoryEntry = {
    turn,
    nationalCapacity: nationalWorkforceCapacity,
    nationalDemand: nationalWorkforceDemand,
    pressureRatio: nationalPressureRatio,
    pressureBand: nationalPressureBand,
    specialistDepth: nationalSpecialistDepth,
    depthBand: nationalDepthBand,
    deliveryCapacity: nationalDeliveryCapacity,
    trainingCapacity: nationalTrainingCapacity,
    talentAccess: nationalTalentAccess,
    concentrationRiskScore,
    bottleneckCount: bottlenecks.length,
    competitionCount: competitions.length,
    summary: nationalSummary
  };

  const existingHistory = persisted.history.filter(h => h.turn !== turn);
  const nextHistory = [...existingHistory, historyEntry].slice(-V1010_LIMITS.maxHistory);

  const nextPersisted: WorkforcePersistedState = {
    version: '10.10.0',
    lastComputedTurn: turn,
    lastInputHash: inputHash,
    lastPressureBand: nationalPressureBand,
    lastDepthBand: nationalDepthBand,
    domainDepthBands: nextDomainDepthBands,
    domainPressureBands: nextDomainPressureBands,
    regionPressureBands: nextRegionPressureBands,
    regionDepthBands: nextRegionDepthBands,
    domainDepthScores: nextDomainDepthScores,
    history: nextHistory,
    transitions: clampedTransitions,
    activeBottleneckIds: bottlenecks.map(b => b.id)
  };

  const nationalEvidence: WorkforceEvidenceItem[] = [
    {
      sourceSystem: 'workforce_engine',
      sourceId: 'nat_wf_balance',
      label: 'National Workforce Capacity vs Demand',
      value: `${nationalWorkforceCapacity.toFixed(0)} cap / ${nationalWorkforceDemand.toFixed(0)} dem (${nationalPressureRatio.toFixed(2)}x ${WORKFORCE_PRESSURE_LABELS[nationalPressureBand]})`,
      impact: nationalPressureBand === 'critical' || nationalPressureBand === 'strained' ? 'negative' : 'positive'
    },
    {
      sourceSystem: 'human_capital_depth',
      sourceId: 'nat_wf_depth',
      label: 'National Specialist Human Capital Depth',
      value: `${nationalSpecialistDepth.toFixed(0)} (${WORKFORCE_DEPTH_LABELS[nationalDepthBand]})`,
      impact: nationalSpecialistDepth >= 65 ? 'positive' : nationalSpecialistDepth < 42 ? 'negative' : 'neutral'
    },
    {
      sourceSystem: 'workforce_delivery',
      sourceId: 'nat_wf_delivery',
      label: 'Infrastructure Delivery & Training Capacity',
      value: `Delivery ${nationalDeliveryCapacity.toFixed(0)} / Training ${nationalTrainingCapacity.toFixed(0)} / Mobility ${nationalMobilitySupport.toFixed(0)}`,
      impact: nationalDeliveryCapacity >= 62 ? 'positive' : 'neutral'
    },
    {
      sourceSystem: 'workforce_concentration',
      sourceId: 'nat_wf_concentration',
      label: 'Human Capital Geographic Concentration',
      value: `${WORKFORCE_CONCENTRATION_LABELS[concentrationRisk]} (${concentrationRiskScore.toFixed(0)})`,
      impact: concentrationRisk === 'fragile' || concentrationRisk === 'high' ? 'negative' : 'positive'
    }
  ];

  const state: NationalWorkforceState = {
    version: '10.10.0',
    turn,
    nationalWorkforceCapacity,
    nationalWorkforceDemand,
    nationalPressureRatio,
    nationalPressureBand,
    nationalSpecialistDepth,
    nationalDepthBand,
    nationalDeliveryCapacity,
    nationalTrainingCapacity,
    nationalMobilitySupport,
    nationalTalentAccess,
    concentrationRisk,
    concentrationRiskScore,
    concentrationSummary,
    automationShiftSummary,
    bindingConstraint,
    domains,
    regions,
    bottlenecks,
    competitions,
    projectReadiness,
    capabilityStaffing,
    history: nextHistory,
    transitions: clampedTransitions,
    nationalSummary,
    evidence: nationalEvidence
  };

  const worldView: WorkforcePublicWorldView = {
    turn,
    nationalPressureBand,
    nationalDepthBand,
    nationalWorkforceCapacity,
    nationalWorkforceDemand,
    nationalSpecialistDepth,
    nationalDeliveryCapacity,
    nationalTrainingCapacity,
    nationalTalentAccess,
    concentrationRisk,
    bottleneckDomains: bottlenecks.map(b => b.domain),
    strainedRegions: ECONOMIC_REGION_IDS.filter(r => regions[r].pressureBand === 'strained' || regions[r].pressureBand === 'critical'),
    talentHubRegions: ECONOMIC_REGION_IDS.filter(r => regions[r].isTalentHub),
    domainPressureBands: nextDomainPressureBands,
    domainDepthBands: nextDomainDepthBands,
    regionPressureBands: nextRegionPressureBands,
    headline: bindingConstraint.headline
  };

  return {
    state,
    persisted: nextPersisted,
    worldView,
    events: events.slice(0, V1010_LIMITS.maxEventsPerTurn)
  };
}

export function buildWorkforceInputsFromGameState(params: {
  turn: number;
  player?: any;
  gameState?: any;
  economicGeography?: EconomicGeographyState | null;
  strategicCapital?: StrategicCapitalState | null;
  systemicRisk?: NationalSystemicRiskState | null;
  nationalPriorities?: NationalPrioritiesState | null;
}): WorkforceSystemInputs {
  const {
    turn,
    player,
    gameState,
    economicGeography,
    strategicCapital,
    systemicRisk,
    nationalPriorities
  } = params;

  const projects: WorkforceProjectInput[] = [];
  const seenProj = new Set<string>();

  // Extract projects from player/gameState/economicGeography
  const rawProjects = [
    ...(Array.isArray(player?.projects) ? player.projects : []),
    ...(Array.isArray(gameState?.projects) ? gameState.projects : []),
    ...(Array.isArray(gameState?.activeProjects) ? gameState.activeProjects : []),
    ...(Array.isArray(gameState?.megaprojects) ? gameState.megaprojects : [])
  ];

  for (const p of rawProjects) {
    if (!p || typeof p !== 'object') continue;
    const id = String(p.id || p.projectId || p.name || `proj_${projects.length}`);
    if (seenProj.has(id)) continue;
    seenProj.add(id);
    const statusRaw = String(p.status || p.state || 'active').toLowerCase();
    const status: WorkforceProjectInput['status'] =
      statusRaw.includes('complete') ? 'completed' :
      statusRaw.includes('operat') ? 'operational' :
      statusRaw.includes('damag') ? 'damaged' :
      statusRaw.includes('plan') || statusRaw.includes('propos') ? 'planned' :
      statusRaw.includes('construct') ? 'under_construction' : 'active';

    projects.push({
      id,
      name: String(p.name || p.title || id),
      category: String(p.category || p.sector || p.type || 'infrastructure'),
      status,
      regionId: (ECONOMIC_REGION_IDS as readonly string[]).includes(p.regionId)
        ? p.regionId
        : inferRegionFromText(`${id} ${p.name || ''} ${p.region || ''}`),
      scale: Number.isFinite(p.scale) ? Number(p.scale) : Number.isFinite(p.cost) ? v1010C(Number(p.cost) / 2, 25, 95) : 60,
      isMegaproject: Boolean(p.isMegaproject || p.megaproject || (Array.isArray(p.componentProjectIds) && p.componentProjectIds.length > 0)),
      componentProjectIds: Array.isArray(p.componentProjectIds) ? p.componentProjectIds.map(String) : undefined,
      tags: Array.isArray(p.tags) ? p.tags.map(String) : []
    });
  }

  // Also include site assessments from V10.8 if not already in projects
  const geoAny = economicGeography as any;
  if (geoAny?.siteAssessments) {
    for (const sa of Object.values(geoAny.siteAssessments) as any[]) {
      if (!sa || seenProj.has(sa.projectId)) continue;
      seenProj.add(sa.projectId);
      projects.push({
        id: sa.projectId,
        name: sa.projectName,
        category: sa.primarySector || 'infrastructure',
        status: 'active',
        regionId: sa.primaryRegion,
        scale: sa.suitabilityScore >= 75 ? 68 : 58,
        isMegaproject: String(sa.projectId || '').toLowerCase().includes('mega'),
        tags: [sa.primarySector]
      });
    }
  }

  // Extract infrastructure from V10.8 Economic Geography or gameState
  const infrastructure: WorkforceInfrastructureInput[] = [];
  if (geoAny?.regions) {
    for (const r of ECONOMIC_REGION_IDS) {
      const regGeo: any = geoAny.regions[r];
      if (!regGeo) continue;
      const domSectors = Array.isArray(regGeo.dominantSectors)
        ? regGeo.dominantSectors
        : regGeo.primaryRole
        ? [regGeo.primaryRole]
        : ['infrastructure'];
      const infraCap = Number(regGeo.infrastructureCapacity ?? regGeo.overallAttractiveness ?? 65);
      const infraStrain = Number(regGeo.infrastructureStrain ?? (regGeo.overextensionWarning ? 72 : 30));
      infrastructure.push({
        id: `geo_infra_${r}`,
        name: `${regGeo.name || r} Core Infrastructure`,
        category: `${domSectors.join(' ')} transport corridor`,
        regionId: r,
        capacity: infraCap,
        condition: Math.max(25, 100 - infraStrain * 0.7),
        maintenanceStrain: infraStrain,
        damaged: infraStrain >= 82
      });
    }
  }

  const regions: WorkforceRegionInput[] = ECONOMIC_REGION_IDS.map(r => {
    const regGeo: any = geoAny?.regions?.[r];
    const base = REGION_WORKFORCE_BASELINES[r];
    return {
      regionId: r,
      name: base.name,
      infrastructureCapacity: regGeo ? Number(regGeo.infrastructureCapacity ?? regGeo.overallAttractiveness ?? base.baseDeliveryCapacity) : base.baseDeliveryCapacity,
      corridorConnectivity: regGeo ? Number(regGeo.corridorConnectivity ?? base.baseMobilitySupport) : base.baseMobilitySupport,
      educationInfrastructure: base.baseTrainingCapacity,
      researchInfrastructure: base.baseSpecialistDepth,
      digitalConnectivity: base.isMetroKnowledgeHub ? 76 : base.isFrontierRegion ? 46 : 62,
      industrialOutput: regGeo ? Number(regGeo.productivityIndex ?? regGeo.overallAttractiveness ?? 60) : 60,
      strain: regGeo ? Number(regGeo.infrastructureStrain ?? (regGeo.overextensionWarning ? 68 : 30)) : 30
    };
  });

  // Extract capabilities from player/gameState
  const capabilities: WorkforceCapabilityInput[] = [];
  const rawCaps = [
    ...(Array.isArray(player?.capabilities) ? player.capabilities : []),
    ...(Array.isArray(player?.unlockedTechs) ? player.unlockedTechs : []),
    ...(Array.isArray(gameState?.capabilities) ? gameState.capabilities : [])
  ];
  for (const c of rawCaps) {
    if (!c) continue;
    if (typeof c === 'string') {
      capabilities.push({
        id: c,
        name: c.replace(/_/g, ' '),
        domain: c,
        active: true,
        level: 68
      });
    } else if (typeof c === 'object') {
      capabilities.push({
        id: String(c.id || c.name || `cap_${capabilities.length}`),
        name: String(c.name || c.title || c.id || 'Capability'),
        domain: String(c.domain || c.category || c.id || 'engineering'),
        active: c.active !== undefined ? Boolean(c.active) : true,
        level: Number.isFinite(c.level) ? Number(c.level) : 68,
        automationShift: Number.isFinite(c.automationShift) ? Number(c.automationShift) : undefined
      });
    }
  }

  // Extract priorities from V10.7 National Priorities
  const priorities: WorkforcePriorityInput[] = [];
  const prioAny = nationalPriorities as any;
  const activePrioList: any[] = Array.isArray(prioAny?.activePriorities)
    ? prioAny.activePriorities
    : Array.isArray(prioAny?.active)
    ? prioAny.active.map((a: any) => a?.definitionId || a?.id || a)
    : [];
  for (const pId of activePrioList) {
    if (!pId) continue;
    priorities.push({
      id: String(pId),
      domain: String(pId),
      intensity: 75,
      active: true
    });
  }

  // Extract crises from V10.6 Systemic Risk or gameState
  const crises: WorkforceCrisisInput[] = [];
  const srAny = systemicRisk as any;
  const srLevel = srAny?.overallLevel ?? srAny?.overallResilienceBand ?? srAny?.condition;
  if (srAny && (srLevel === 'high' || srLevel === 'high_risk' || srLevel === 'fragile' || srLevel === 'critical')) {
    crises.push({
      id: 'sys_risk_strain',
      name: 'National Systemic Risk Strain',
      severity: srLevel === 'critical' ? 'critical' : 'high',
      recoveryDemand: Number(srAny.overallScore ?? 75)
    });
  }

  return {
    turn,
    projects,
    infrastructure,
    regions,
    capabilities,
    priorities,
    crises,
    economicGeography,
    strategicCapital,
    systemicRisk,
    policyPosture: {
      educationFocus: Number.isFinite(player?.educationFocus) ? Number(player.educationFocus) : 56,
      innovationFocus: Number.isFinite(player?.innovationFocus) ? Number(player.innovationFocus) : 56,
      trainingFocus: Number.isFinite(player?.trainingFocus) ? Number(player.trainingFocus) : 56,
      mobilityFocus: Number.isFinite(player?.mobilityFocus) ? Number(player.mobilityFocus) : 55,
      industrialFocus: Number.isFinite(player?.industrialFocus) ? Number(player.industrialFocus) : 55
    }
  };
}

