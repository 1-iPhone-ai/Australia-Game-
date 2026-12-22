// <imports> written by `npm run imports`: do not edit this block
import React, { useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import { REGIONAL_RESOURCES, REGIONS } from '../data/regions-challenges-goods';
import { type V9SelfTestResult } from '../screens/play-experience';
import { type GIAnswerSection, type GIAnswerShape, type GIClaim, type GIComposePart, type GIWorld } from '../advice/game-intelligence-2';
import { type StrategicWorldEvent, type SWRKind } from './world-reactions';
import { type LivingRegionsState, LR_CONTRACT_SECTORS, LR_PROJECT_PROFILE, LR_SECTOR_LABEL, type LRClaim, type LRSector } from './living-regions';
import { type RegionalFactionsState, RF_DEF_BY_ID, rfProjectStance } from './factions';
import { type NationalNetworkCondition, type NationalNetworkKind, type NationalSystemsInputs, type NationalSystemsState, nsClaim } from './national-systems';
import { type IndustriesInputs, type IndustriesSupplyChainsState, type StrategicIndustryKind } from './industries';
import { type StrategicInfrastructureState } from './infrastructure';
import { MEGAPROJECT_DEF_BY_KIND, type MegaprojectsPersisted } from './megaprojects';
import { type NationalDevelopmentProfile } from './development-strategy';
import { CAPABILITY_MATURITY_RANK, type CapabilityMaturity, type EmergingCapabilityId, type InnovationCapabilitiesState } from './innovation';
import { type NationalSystemicRiskState } from './resilience';
import { NATIONAL_PRIORITY_BY_ID, type NationalPrioritiesState, type NationalPriorityId } from './national-priorities';
import { runIsolatedSuite } from '../core/engine-integrity';
// </imports>
// ============================================================================
// SECTION 20AA: V10.8 REGIONAL COMPETITION & ECONOMIC GEOGRAPHY
// "Why should this happen HERE rather than THERE?" — Owns spatial economic structure ONLY:
// sector-specific location suitability, economic cluster formation & hysteresis, regional strategic roles,
// interregional complementarity & bounded spillovers, network-weighted economic distance, latent potential,
// candidate-region investment competition, and multi-perspective spatial tradeoff explanations.
// Never duplicates Living Regions (condition), V10.0–V10.3 (networks/industries/megaprojects), V10.4–V10.7,
// Factions, GI3 or Current Objective. Deterministic and bounded (8 regions × 11 sectors).
// ============================================================================

export type RegionalStrategicRoleId =
  | 'resource_supplier' | 'industrial_core' | 'energy_supplier' | 'research_center' | 'trade_gateway'
  | 'logistics_bridge' | 'technology_hub' | 'agricultural_base' | 'tourism_center' | 'resilience_alternative';

export type RegionalAttractivenessDimension =
  | 'resourceAccess' | 'supplierAccess' | 'marketAccess' | 'freightAccess' | 'tradeAccess'
  | 'energyReadiness' | 'waterReadiness' | 'digitalReadiness' | 'researchAccess' | 'industrialDepth'
  | 'infrastructureReadiness' | 'resilience' | 'developmentCapacity' | 'competitionPressure' | 'concentrationRisk';

export type RegionalAttractivenessBand = 'critical' | 'strained' | 'weak' | 'moderate' | 'strong' | 'very_strong';
export type RegionalPressureBand = 'low' | 'moderate' | 'high' | 'very_high';
export type InvestmentPullBand = 'LOW' | 'MODERATE' | 'HIGH' | 'VERY HIGH';
export type RegionalClusterStatus = 'emerging' | 'established' | 'strong' | 'dominant';
export type RegionalSuitabilityBand = 'unsuitable' | 'weak' | 'viable' | 'strong' | 'leading';

export type RegionalLocationOpportunityType =
  | 'infrastructure_project' | 'megaproject_stage' | 'industry_expansion' | 'research_investment'
  | 'energy_investment' | 'logistics_investment' | 'water_investment' | 'technology_investment'
  | 'trade_gateway_investment' | 'regional_specialization_push';

export type EconomicGeographyEvidenceCategory =
  | 'resource' | 'supplier' | 'network' | 'infrastructure' | 'industry' | 'capability' | 'cluster'
  | 'complementarity' | 'resilience' | 'concentration' | 'faction' | 'priority' | 'strategy';

export interface RegionalGeographyEvidence {
  id: string;
  sourceSystem: 'living_regions' | 'national_systems' | 'industries' | 'infrastructure_networks' | 'megaprojects' | 'national_development' | 'innovation' | 'systemic_risk' | 'national_priorities' | 'factions' | 'canonical';
  sourceId: string;
  category: EconomicGeographyEvidenceCategory;
  label: string;
  weight: number;
  regionIds: string[];
}

export interface RegionalStrategicRole {
  id: RegionalStrategicRoleId;
  label: string;
  rank: 'primary' | 'supporting' | 'emerging';
  strength: 'moderate' | 'strong' | 'dominant';
  score: number;
  sinceTurn: number;
  evidence: string[];
  summary: string;
}

export interface RegionalAttractivenessProfile {
  regionId: string;
  dimensions: Record<RegionalAttractivenessDimension, number>;
  bands: Record<RegionalAttractivenessDimension, RegionalAttractivenessBand | RegionalPressureBand>;
  coastal: boolean;
  mineralBase: boolean;
  agriculturalBase: boolean;
  researchBase: boolean;
  mainAdvantages: string[];
  mainConstraints: string[];
}

export interface SectorLocationProfile {
  sector: LRSector;
  label: string;
  criticalFactors: Array<{ dimension: RegionalAttractivenessDimension; weight: number; minScore?: number; label: string }>;
  importantFactors: Array<{ dimension: RegionalAttractivenessDimension; weight: number; label: string }>;
  minorFactors: Array<{ dimension: RegionalAttractivenessDimension; weight: number; label: string }>;
  hardRequirements: Array<'coastal' | 'mineral_base' | 'water_access' | 'energy_headroom'>;
  agglomerationSensitivity: number;
  concentrationSensitivity: number;
  footloose: boolean;
  typicalOpportunity: RegionalLocationOpportunityType;
}

export interface RegionalEconomicCluster {
  id: string;
  regionId: string;
  sector: LRSector;
  label: string;
  status: RegionalClusterStatus;
  strength: number;
  agglomerationBonus: number;
  supportingProjects: string[];
  supportingIndustries: StrategicIndustryKind[];
  supportingNetworks: NationalNetworkKind[];
  supportingCapabilities: EmergingCapabilityId[];
  agglomerationBenefits: string[];
  overconcentrationRisks: string[];
  congested: boolean;
  startedTurn: number;
  lastUpdatedTurn: number;
  evidence: RegionalGeographyEvidence[];
  summary: string;
}

export interface RegionalComplementarity {
  id: string;
  regionA: string;
  regionB: string;
  roleA: string;
  roleB: string;
  chainLabel: string;
  networkKind: NationalNetworkKind;
  strength: 'moderate' | 'strong' | 'vital';
  corridorHealthy: boolean;
  explanation: string;
}

export interface RegionalSpillover {
  id: string;
  fromRegionId: string;
  toRegionId: string;
  sector: LRSector | 'network';
  kind: 'supplier_demand' | 'corridor_utilization' | 'gateway_throughput' | 'capability_diffusion' | 'resilience_redundancy';
  magnitude: 'minor' | 'meaningful' | 'strong';
  effectWeight: number;
  hops: number;
  networkPath: string[];
  explanation: string;
}

export interface EconomicDistance {
  fromRegionId: string;
  toRegionId: string;
  hops: number;
  effectiveDistance: number;
  band: 'immediate' | 'connected' | 'distant' | 'isolated';
  bestNetwork: NationalNetworkKind;
  bottlenecked: boolean;
  explanation: string;
}

export interface RegionalLatentPotential {
  regionId: string;
  sector: LRSector;
  band: 'none' | 'emerging_potential' | 'high_potential';
  foundations: string[];
  missingPieces: string[];
  unlockSummary: string;
}

export interface RegionalInvestmentPull {
  regionId: string;
  overall: InvestmentPullBand;
  bySector: Partial<Record<LRSector, InvestmentPullBand>>;
  drivers: string[];
  headwinds: string[];
}

export interface RegionalLocationCandidate {
  regionId: string;
  opportunityType: RegionalLocationOpportunityType;
  sector: LRSector;
  projectId?: string | null;
  eligible: boolean;
  ineligibleReason: string | null;
  suitabilityBand: RegionalSuitabilityBand;
  suitabilityScore: number;
  immediateReturnBand: 'low' | 'moderate' | 'high' | 'very_high';
  longTermGrowthBand: 'low' | 'moderate' | 'high' | 'very_high';
  resilienceEffectBand: 'reduces_resilience' | 'neutral' | 'improves_resilience' | 'major_diversification';
  concentrationEffectBand: 'increases_concentration' | 'neutral' | 'reduces_concentration';
  networkFitBand: 'poor' | 'adequate' | 'strong' | 'excellent';
  priorityAlignmentBand: 'conflict' | 'neutral' | 'supporting' | 'strong';
  strategyAlignmentBand: 'conflict' | 'neutral' | 'supporting' | 'strong';
  factionSupportBand: 'opposed' | 'mixed' | 'supportive' | 'strong_support';
  rivalPressureBand: 'low' | 'moderate' | 'high';
  mainAdvantages: string[];
  mainConstraints: string[];
  missingEnablers: string[];
  spilloverBeneficiaries: string[];
  regionalCase: { headline: string; rationale: string; bestFor: string };
  evidence: RegionalGeographyEvidence[];
}

export interface RegionalInvestmentCompetition {
  id: string;
  opportunityType: RegionalLocationOpportunityType;
  sector: LRSector;
  label: string;
  projectType?: string | null;
  megaprojectId?: string | null;
  scarceSite: boolean;
  candidates: RegionalLocationCandidate[];
  allEvaluated: RegionalLocationCandidate[];
  leadingRegionId: string | null;
  challengerRegionId: string | null;
  resilienceAlternativeRegionId: string | null;
  perspectives: {
    economicFit: { regionId: string; reason: string };
    nationalFit: { regionId: string; reason: string };
    strategyFit: { regionId: string; reason: string };
    resilienceFit: { regionId: string; reason: string };
    competitiveFit: { regionId: string; reason: string };
  };
  keyTradeoff: string;
  selectionConsequences: Record<string, { winnerEffect: string; missedEffect: string; nationalEffect: string }>;
}

export interface PriorityGeographicAnalysis {
  priorityId: NationalPriorityId;
  label: string;
  mostAffectedRegions: string[];
  highestLeverageRegions: Array<{ regionId: string; reason: string; score: number }>;
  fastestImpactRegion: { regionId: string; reason: string } | null;
  bestLongTermResilienceRegion: { regionId: string; reason: string } | null;
  whoBenefitsByRegion: Record<string, { controller: string | null; benefitBand: 'LOW' | 'MODERATE' | 'HIGH'; note: string }>;
}

export interface EconomicGeographyHistoryEntry {
  id: string;
  turn: number;
  kind: 'cluster_emerged' | 'cluster_strengthened' | 'cluster_weakened' | 'role_changed' | 'competition_emerged' | 'lead_changed' | 'location_selected' | 'concentration_increased' | 'diversification_improved';
  regionId: string;
  secondaryRegionId?: string | null;
  sector?: LRSector | null;
  summary: string;
}

export interface EconomicGeographyClusterMemory {
  id: string;
  regionId: string;
  sector: LRSector;
  status: RegionalClusterStatus;
  startedTurn: number;
  heldTurns: number;
  lowTurns: number;
  peakScore: number;
  lastScore: number;
}

export interface EconomicGeographyRoleMemory {
  regionId: string;
  primaryRole: RegionalStrategicRoleId | null;
  sinceTurn: number;
  candidateRole: RegionalStrategicRoleId | null;
  candidateTurns: number;
}

export interface EconomicGeographyMemory {
  lastTurn: number;
  clusters: Record<string, EconomicGeographyClusterMemory>;
  roles: Record<string, EconomicGeographyRoleMemory>;
  competitionLeads: Record<string, string>;
  activeProjectIds: string[];
  selectedLocations: Array<{ turn: number; projectId: string; regionId: string; sector: LRSector; alternativeRegions: string[] }>;
  concentrationBand: 'dispersed' | 'balanced' | 'concentrated' | 'overconcentrated';
}

export interface EconomicGeographyPersisted {
  schemaVersion: '10.8';
  revision: number;
  initializedTurn: number | null;
  base: EconomicGeographyMemory;
  current: EconomicGeographyMemory;
  history: EconomicGeographyHistoryEntry[];
  seq: number;
  inputHash: string;
}

export type EconomicGeographyDerivedKind =
  | 'economic_cluster_emerged' | 'economic_cluster_strengthened' | 'regional_role_changed'
  | 'regional_competition_emerged' | 'regional_investment_lead_changed' | 'major_investment_location_selected'
  | 'regional_concentration_increased' | 'regional_diversification_improved';

export interface EconomicGeographyDerivedEvent {
  id: string;
  turn: number;
  kind: EconomicGeographyDerivedKind;
  regionIds: string[];
  sector: LRSector | null;
  text: string;
  significance: 'meaningful' | 'major';
}

export interface EconomicGeographyRegionSummary {
  regionId: string;
  name: string;
  roles: RegionalStrategicRole[];
  primaryRole: RegionalStrategicRole | null;
  attractiveness: RegionalAttractivenessProfile;
  clusters: RegionalEconomicCluster[];
  pull: RegionalInvestmentPull;
  latentPotentials: RegionalLatentPotential[];
  competingWith: string[];
  complementarities: string[];
}

export interface EconomicGeographyState {
  schemaVersion: '10.8';
  revision: number;
  turn: number;
  regions: Record<string, EconomicGeographyRegionSummary>;
  clusters: RegionalEconomicCluster[];
  complementarities: RegionalComplementarity[];
  spillovers: RegionalSpillover[];
  distances: EconomicDistance[];
  competitions: RegionalInvestmentCompetition[];
  priorityGeography: Record<string, PriorityGeographicAnalysis>;
  concentration: {
    band: 'dispersed' | 'balanced' | 'concentrated' | 'overconcentrated';
    topRegionId: string | null;
    topRegionShare: number;
    secondRegionId: string | null;
    secondRegionShare: number;
    multiCenter: boolean;
    congestedRegions: string[];
    summary: string;
  };
  history: EconomicGeographyHistoryEntry[];
  inputHash: string;
  computeMs: number;
}

export interface EconomicGeographyInputs {
  turn: number;
  lr: LivingRegionsState | null;
  national: NationalSystemsState | null;
  industries: IndustriesSupplyChainsState | null;
  networks: StrategicInfrastructureState | null;
  megaprojects: MegaprojectsPersisted | null;
  development: NationalDevelopmentProfile | null;
  innovation: InnovationCapabilitiesState | null;
  systemic: NationalSystemicRiskState | null;
  priorities: NationalPrioritiesState | null;
  factions: RegionalFactionsState | null;
  projects: Array<{ id: string; title: string; regionId: string | null; projectType: string; status: string; totalCost?: number; remainingCost?: number; competesWith?: string }>;
  contracts: Array<{ id: string; title: string; regionId: string | null; contractType: string; status: string }>;
  controllers: Record<string, string | null>;
  deposits: Record<string, Record<string, number>>;
  standing: Record<string, Record<string, number>>;
  viewerId: string;
  fogOfWar: boolean;
  strategy: { label: string; text: string; regionIds: string[]; sectors: LRSector[] } | null;
  workforce?: any;
}

export const V108_LIMITS = {
  shortlistMin: 2, shortlistMax: 4, clustersPerRegion: 3, rolesPerRegion: 3, history: 60, spillovers: 36,
  complementarities: 16, competitions: 10, maxAgglomerationBonus: 0.18, directSpilloverRatioCap: 0.45,
  totalClusters: 16, activeCompetitions: 10, candidatesPerCompetition: 4, clusterBonusCap: 0.18, aiModifierCap: 0.08
} as const;

export const V108_THRESHOLDS = {
  clusterEmerging: 38, clusterEstablished: 56, clusterStrong: 72, clusterDominant: 80,
  clusterDowngradeMargin: 6, clusterLowTurnsToDrop: 2,
  roleMinScore: 44, roleSwitchLead: 8, roleSwitchTurns: 2,
  concentratedShare: 0.36, overconcentratedShare: 0.48, secondCenterShare: 0.14
} as const;

export const REGIONAL_ROLE_LABEL: Record<RegionalStrategicRoleId, string> = {
  resource_supplier: 'Resource Supplier',
  industrial_core: 'Industrial Core',
  energy_supplier: 'Energy Supplier',
  research_center: 'Research & Innovation Center',
  trade_gateway: 'Trade Gateway',
  logistics_bridge: 'Logistics Bridge',
  technology_hub: 'Technology Hub',
  agricultural_base: 'Agricultural Base',
  tourism_center: 'Tourism & Experience Center',
  resilience_alternative: 'Resilience & Backup Hub'
};

export const V108_COASTAL_REGIONS = new Set<string>(['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT']);
const v108R = (x: number, d = 1) => { const f = Math.pow(10, d); return Math.round((Number.isFinite(x) ? x : 0) * f) / f; };
const v108C = (x: number, a = 0, b = 100) => Math.max(a, Math.min(b, Number.isFinite(x) ? x : 0));

export const SECTOR_LOCATION_PROFILES: Record<LRSector, SectorLocationProfile> = {
  mining: {
    sector: 'mining', label: 'Mining & Resources',
    criticalFactors: [
      { dimension: 'resourceAccess', weight: 0.38, minScore: 30, label: 'Mineral resource base' },
      { dimension: 'freightAccess', weight: 0.24, minScore: 25, label: 'Heavy freight corridor access' }
    ],
    importantFactors: [
      { dimension: 'tradeAccess', weight: 0.16, label: 'Export gateway reach' },
      { dimension: 'energyReadiness', weight: 0.12, label: 'Reliable industrial power' }
    ],
    minorFactors: [
      { dimension: 'infrastructureReadiness', weight: 0.06, label: 'Local site infrastructure' },
      { dimension: 'resilience', weight: 0.04, label: 'Operating resilience' }
    ],
    hardRequirements: ['mineral_base'],
    agglomerationSensitivity: 0.65, concentrationSensitivity: 0.45, footloose: false,
    typicalOpportunity: 'industry_expansion'
  },
  manufacturing: {
    sector: 'manufacturing', label: 'Advanced Manufacturing',
    criticalFactors: [
      { dimension: 'industrialDepth', weight: 0.26, minScore: 25, label: 'Existing industrial & supplier base' },
      { dimension: 'freightAccess', weight: 0.22, minScore: 30, label: 'Freight & supply-chain connectivity' },
      { dimension: 'energyReadiness', weight: 0.22, minScore: 30, label: 'Reliable energy headroom' }
    ],
    importantFactors: [
      { dimension: 'supplierAccess', weight: 0.14, label: 'Mineral & component input access' },
      { dimension: 'tradeAccess', weight: 0.08, label: 'Port & market reach' }
    ],
    minorFactors: [
      { dimension: 'researchAccess', weight: 0.05, label: 'Process innovation & skills' },
      { dimension: 'resilience', weight: 0.03, label: 'Supply buffer resilience' }
    ],
    hardRequirements: ['energy_headroom'],
    agglomerationSensitivity: 0.9, concentrationSensitivity: 0.75, footloose: true,
    typicalOpportunity: 'industry_expansion'
  },
  technology: {
    sector: 'technology', label: 'Technology & AI Compute',
    criticalFactors: [
      { dimension: 'digitalReadiness', weight: 0.28, minScore: 30, label: 'Digital backbone & low-latency links' },
      { dimension: 'energyReadiness', weight: 0.26, minScore: 32, label: 'Clean/reliable power for compute' },
      { dimension: 'researchAccess', weight: 0.20, minScore: 25, label: 'Research & talent ecosystem' }
    ],
    importantFactors: [
      { dimension: 'infrastructureReadiness', weight: 0.14, label: 'Advanced urban/tech infrastructure' },
      { dimension: 'resilience', weight: 0.07, label: 'Grid & network redundancy' }
    ],
    minorFactors: [
      { dimension: 'marketAccess', weight: 0.05, label: 'Enterprise demand access' }
    ],
    hardRequirements: ['energy_headroom'],
    agglomerationSensitivity: 0.95, concentrationSensitivity: 0.7, footloose: true,
    typicalOpportunity: 'technology_investment'
  },
  research: {
    sector: 'research', label: 'Research & Commercialization',
    criticalFactors: [
      { dimension: 'researchAccess', weight: 0.36, minScore: 28, label: 'Universities, grants & research base' },
      { dimension: 'digitalReadiness', weight: 0.24, minScore: 28, label: 'Digital & data connectivity' }
    ],
    importantFactors: [
      { dimension: 'industrialDepth', weight: 0.16, label: 'Commercialization partners' },
      { dimension: 'developmentCapacity', weight: 0.14, label: 'Institutional & civic readiness' }
    ],
    minorFactors: [
      { dimension: 'energyReadiness', weight: 0.06, label: 'Lab & compute power' },
      { dimension: 'resilience', weight: 0.04, label: 'Institutional stability' }
    ],
    hardRequirements: [],
    agglomerationSensitivity: 0.9, concentrationSensitivity: 0.5, footloose: true,
    typicalOpportunity: 'research_investment'
  },
  logistics: {
    sector: 'logistics', label: 'Freight & Intermodal Logistics',
    criticalFactors: [
      { dimension: 'freightAccess', weight: 0.34, minScore: 25, label: 'Interregional rail & highway links' },
      { dimension: 'marketAccess', weight: 0.24, minScore: 25, label: 'Multi-region corridor centrality' }
    ],
    importantFactors: [
      { dimension: 'tradeAccess', weight: 0.18, label: 'Port & export interface' },
      { dimension: 'supplierAccess', weight: 0.14, label: 'Producer-to-consumer flow volume' }
    ],
    minorFactors: [
      { dimension: 'infrastructureReadiness', weight: 0.06, label: 'Terminal capacity' },
      { dimension: 'resilience', weight: 0.04, label: 'Alternate route redundancy' }
    ],
    hardRequirements: [],
    agglomerationSensitivity: 0.75, concentrationSensitivity: 0.65, footloose: false,
    typicalOpportunity: 'logistics_investment'
  },
  energy: {
    sector: 'energy', label: 'Energy Generation & Grid',
    criticalFactors: [
      { dimension: 'energyReadiness', weight: 0.32, minScore: 20, label: 'Generation base & grid headroom' },
      { dimension: 'resourceAccess', weight: 0.24, minScore: 20, label: 'Energy resource or renewable potential' }
    ],
    importantFactors: [
      { dimension: 'industrialDepth', weight: 0.18, label: 'Industrial & regional load demand' },
      { dimension: 'infrastructureReadiness', weight: 0.16, label: 'Transmission & interconnector links' }
    ],
    minorFactors: [
      { dimension: 'resilience', weight: 0.06, label: 'Grid buffer & storage' },
      { dimension: 'tradeAccess', weight: 0.04, label: 'Hydrogen/energy export potential' }
    ],
    hardRequirements: [],
    agglomerationSensitivity: 0.7, concentrationSensitivity: 0.6, footloose: false,
    typicalOpportunity: 'energy_investment'
  },
  renewables: {
    sector: 'renewables', label: 'Renewable Energy & Hydrogen',
    criticalFactors: [
      { dimension: 'energyReadiness', weight: 0.32, minScore: 22, label: 'Grid interconnection & clean generation' },
      { dimension: 'developmentCapacity', weight: 0.22, minScore: 20, label: 'Project expansion capacity' }
    ],
    importantFactors: [
      { dimension: 'tradeAccess', weight: 0.18, label: 'Green hydrogen & export gateway' },
      { dimension: 'industrialDepth', weight: 0.16, label: 'Clean-tech industrial off-takers' }
    ],
    minorFactors: [
      { dimension: 'researchAccess', weight: 0.07, label: 'Clean-energy R&D' },
      { dimension: 'resilience', weight: 0.05, label: 'System diversification value' }
    ],
    hardRequirements: [],
    agglomerationSensitivity: 0.75, concentrationSensitivity: 0.55, footloose: true,
    typicalOpportunity: 'energy_investment'
  },
  agriculture: {
    sector: 'agriculture', label: 'Agriculture & Food Systems',
    criticalFactors: [
      { dimension: 'waterReadiness', weight: 0.36, minScore: 25, label: 'Water security & irrigation reliability' },
      { dimension: 'resourceAccess', weight: 0.26, minScore: 22, label: 'Agricultural land & produce base' }
    ],
    importantFactors: [
      { dimension: 'freightAccess', weight: 0.18, label: 'Cold-chain & rural freight corridors' },
      { dimension: 'tradeAccess', weight: 0.12, label: 'Export port access' }
    ],
    minorFactors: [
      { dimension: 'resilience', weight: 0.05, label: 'Drought buffer capacity' },
      { dimension: 'researchAccess', weight: 0.03, label: 'Agri-tech adoption' }
    ],
    hardRequirements: ['water_access'],
    agglomerationSensitivity: 0.6, concentrationSensitivity: 0.5, footloose: false,
    typicalOpportunity: 'water_investment'
  },
  tourism: {
    sector: 'tourism', label: 'Tourism & Visitor Economy',
    criticalFactors: [
      { dimension: 'resilience', weight: 0.30, minScore: 25, label: 'Regional stability & environmental quality' },
      { dimension: 'developmentCapacity', weight: 0.26, minScore: 22, label: 'Civic amenity & visitor infrastructure' }
    ],
    importantFactors: [
      { dimension: 'tradeAccess', weight: 0.20, label: 'Passenger & gateway connectivity' },
      { dimension: 'waterReadiness', weight: 0.14, label: 'Water & environmental health' }
    ],
    minorFactors: [
      { dimension: 'digitalReadiness', weight: 0.06, label: 'Digital service quality' },
      { dimension: 'marketAccess', weight: 0.04, label: 'Domestic connection' }
    ],
    hardRequirements: [],
    agglomerationSensitivity: 0.55, concentrationSensitivity: 0.35, footloose: false,
    typicalOpportunity: 'regional_specialization_push'
  },
  trade: {
    sector: 'trade', label: 'Trade Gateways & Maritime Export',
    criticalFactors: [
      { dimension: 'tradeAccess', weight: 0.38, minScore: 28, label: 'Port & maritime gateway capacity' },
      { dimension: 'freightAccess', weight: 0.28, minScore: 28, label: 'Inland freight feeder corridors' }
    ],
    importantFactors: [
      { dimension: 'supplierAccess', weight: 0.16, label: 'Exportable regional surplus' },
      { dimension: 'infrastructureReadiness', weight: 0.10, label: 'Automated terminal readiness' }
    ],
    minorFactors: [
      { dimension: 'digitalReadiness', weight: 0.05, label: 'Customs & trade digital systems' },
      { dimension: 'resilience', weight: 0.03, label: 'Corridor redundancy' }
    ],
    hardRequirements: ['coastal'],
    agglomerationSensitivity: 0.8, concentrationSensitivity: 0.7, footloose: false,
    typicalOpportunity: 'trade_gateway_investment'
  },
  finance: {
    sector: 'finance', label: 'Finance & Capital Services',
    criticalFactors: [
      { dimension: 'developmentCapacity', weight: 0.32, minScore: 25, label: 'Institutional & economic scale' },
      { dimension: 'digitalReadiness', weight: 0.26, minScore: 25, label: 'High-speed digital networks' }
    ],
    importantFactors: [
      { dimension: 'marketAccess', weight: 0.20, label: 'National business connectivity' },
      { dimension: 'resilience', weight: 0.14, label: 'Public & market stability' }
    ],
    minorFactors: [
      { dimension: 'researchAccess', weight: 0.08, label: 'Analytical & professional talent' }
    ],
    hardRequirements: [],
    agglomerationSensitivity: 0.85, concentrationSensitivity: 0.6, footloose: true,
    typicalOpportunity: 'regional_specialization_push'
  },
  defense: {
    sector: 'defense', label: 'Defence & Strategic Readiness',
    criticalFactors: [
      { dimension: 'infrastructureReadiness', weight: 0.32, minScore: 22, label: 'Strategic base & logistics infrastructure' },
      { dimension: 'freightAccess', weight: 0.26, minScore: 22, label: 'Northern/continental supply corridors' }
    ],
    importantFactors: [
      { dimension: 'industrialDepth', weight: 0.20, label: 'Industrial sustainment base' },
      { dimension: 'resilience', weight: 0.14, label: 'Redundant network resilience' }
    ],
    minorFactors: [
      { dimension: 'digitalReadiness', weight: 0.08, label: 'Secure communications' }
    ],
    hardRequirements: [],
    agglomerationSensitivity: 0.65, concentrationSensitivity: 0.45, footloose: false,
    typicalOpportunity: 'logistics_investment'
  },
  infrastructure: {
    sector: 'infrastructure', label: 'Civic & Network Infrastructure',
    criticalFactors: [
      { dimension: 'infrastructureReadiness', weight: 0.32, minScore: 20, label: 'Existing network foundation' },
      { dimension: 'developmentCapacity', weight: 0.28, minScore: 20, label: 'Regional absorption & growth need' }
    ],
    importantFactors: [
      { dimension: 'freightAccess', weight: 0.18, label: 'Corridor integration' },
      { dimension: 'energyReadiness', weight: 0.14, label: 'Power & utility headroom' }
    ],
    minorFactors: [
      { dimension: 'resilience', weight: 0.08, label: 'Resilience uplift' }
    ],
    hardRequirements: [],
    agglomerationSensitivity: 0.6, concentrationSensitivity: 0.5, footloose: true,
    typicalOpportunity: 'infrastructure_project'
  }
};

export const V108_REGIONS = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'] as const;
const v108Fn = (s: string) => s === 'active' || s === 'upgraded' || s === 'completed';
const v108Name = (r: string) => REGIONS[r]?.name || r;

export function createEmptyEconomicGeographyMemory(): EconomicGeographyMemory {
  return { lastTurn: 0, clusters: {}, roles: {}, competitionLeads: {}, activeProjectIds: [], selectedLocations: [], concentrationBand: 'balanced' };
}
export function createEmptyEconomicGeographyPersisted(): EconomicGeographyPersisted {
  return { schemaVersion: '10.8', revision: 0, initializedTurn: null, base: createEmptyEconomicGeographyMemory(), current: createEmptyEconomicGeographyMemory(), history: [], seq: 0, inputHash: '' };
}

export function buildEconomicGeographyInputs(src: {
  turn: number; lr?: LivingRegionsState | null; national?: NationalSystemsState | null; industries?: IndustriesSupplyChainsState | null;
  networks?: StrategicInfrastructureState | null; megaprojects?: MegaprojectsPersisted | null; development?: NationalDevelopmentProfile | null;
  innovation?: InnovationCapabilitiesState | null; systemic?: NationalSystemicRiskState | null; priorities?: NationalPrioritiesState | null;
  factions?: RegionalFactionsState | null; projects?: Record<string, any> | any[] | null; contracts?: Record<string, any> | any[] | null;
  controllers?: Record<string, string | null> | null; deposits?: Record<string, Record<string, number>> | null;
  standing?: Record<string, Record<string, number>> | null; viewerId?: string; fogOfWar?: boolean;
  strategy?: { label: string; text: string; regionIds: string[]; sectors: LRSector[] } | null;
  workforce?: any;
}): EconomicGeographyInputs {
  const pList: any[] = Array.isArray(src.projects) ? src.projects : Object.values(src.projects || {});
  const cList: any[] = Array.isArray(src.contracts) ? src.contracts : Object.values(src.contracts || {});
  return {
    turn: Number(src.turn) || 1,
    lr: src.lr || null, national: src.national || null, industries: src.industries || null, networks: src.networks || null,
    megaprojects: src.megaprojects || null, development: src.development || null, innovation: src.innovation || null,
    systemic: src.systemic || null, priorities: src.priorities || null, factions: src.factions || null,
    projects: pList.filter(p => p && typeof p.id === 'string').map(p => ({
      id: String(p.id), title: String(p.title || p.id), regionId: p.regionId ? String(p.regionId) : null,
      projectType: String(p.projectType || ''), status: String(p.status || 'locked'),
      ...(Number.isFinite(p.totalCost) ? { totalCost: Number(p.totalCost) } : {}),
      ...(Number.isFinite(p.remainingCost) ? { remainingCost: Number(p.remainingCost) } : {}),
      ...(p.competesWith ? { competesWith: String(p.competesWith) } : {})
    })).sort((a, b) => a.id.localeCompare(b.id)),
    contracts: cList.filter(c => c && typeof c.id === 'string').map(c => ({
      id: String(c.id), title: String(c.title || c.id), regionId: c.regionId ? String(c.regionId) : null,
      contractType: String(c.contractType || ''), status: String(c.status || 'available')
    })).sort((a, b) => a.id.localeCompare(b.id)),
    controllers: Object.fromEntries(V108_REGIONS.map(r => [r, src.controllers?.[r] || null])),
    deposits: src.deposits ? JSON.parse(JSON.stringify(src.deposits)) : {},
    standing: src.standing ? JSON.parse(JSON.stringify(src.standing)) : {},
    viewerId: String(src.viewerId || 'player'),
    fogOfWar: Boolean(src.fogOfWar),
    strategy: src.strategy ? { label: String(src.strategy.label || ''), text: String(src.strategy.text || ''), regionIds: [...(src.strategy.regionIds || [])], sectors: [...(src.strategy.sectors || [])] } : null,
    ...(src.workforce ? { workforce: src.workforce } : {})
  };
}

export function economicGeographyInputHash(i: EconomicGeographyInputs): string {
  let h = 2166136261 >>> 0;
  const mix = (s: string) => { for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619) >>> 0; } };
  mix(`t${i.turn}|lr${i.lr?.revision ?? 0}|ns${i.national?.inputHash || ''}|ind${(i.industries as any)?.inputHash || i.industries?.revision || ''}|net${i.networks?.inputHash || ''}|mp${i.megaprojects?.revision ?? 0}|dev${i.development?.inputHash || ''}|inn${i.innovation?.inputHash || ''}|sys${i.systemic?.inputHash || ''}|np${i.priorities?.inputHash || ''}|rf${i.factions?.revision ?? 0}|v${i.viewerId}|f${i.fogOfWar ? 1 : 0}|st${i.strategy ? i.strategy.label + i.strategy.text + i.strategy.regionIds.join(',') + i.strategy.sectors.join(',') : ''}${i.workforce?.inputHash ? '|wf' + i.workforce.inputHash : ''}`);
  i.projects.forEach(p => mix(`${p.id}:${p.regionId || ''}:${p.projectType}:${p.status}`));
  i.contracts.forEach(c => mix(`${c.id}:${c.regionId || ''}:${c.status}`));
  V108_REGIONS.forEach(r => {
    const reg: any = i.lr?.regions?.[r];
    if (reg) mix(`${r}:${JSON.stringify(reg.sectors || {})}:${reg.development?.score ?? ''}:${reg.infrastructure?.score ?? ''}:${reg.economy?.score ?? ''}:${reg.investment?.band || ''}`);
    mix(`ctrl:${r}:${i.controllers[r] || ''}`);
  });
  return h.toString(36);
}

function v108AttrBand(score: number): RegionalAttractivenessBand {
  if (score >= 78) return 'very_strong';
  if (score >= 62) return 'strong';
  if (score >= 44) return 'moderate';
  if (score >= 28) return 'weak';
  if (score >= 16) return 'strained';
  return 'critical';
}
function v108PressBand(score: number): RegionalPressureBand {
  if (score >= 74) return 'very_high';
  if (score >= 54) return 'high';
  if (score >= 32) return 'moderate';
  return 'low';
}
function v108SuitBand(score: number, eligible: boolean): RegionalSuitabilityBand {
  if (!eligible) return 'unsuitable';
  if (score >= 76) return 'leading';
  if (score >= 60) return 'strong';
  if (score >= 42) return 'viable';
  if (score >= 24) return 'weak';
  return 'unsuitable';
}
function v108PullBand(score: number): InvestmentPullBand {
  if (score >= 76) return 'VERY HIGH';
  if (score >= 58) return 'HIGH';
  if (score >= 38) return 'MODERATE';
  return 'LOW';
}

const v108Ev = (sourceSystem: RegionalGeographyEvidence['sourceSystem'], sourceId: string, category: EconomicGeographyEvidenceCategory, label: string, weight: number, regionIds: string[]): RegionalGeographyEvidence =>
  ({ id: `ege:${sourceSystem}:${sourceId}:${category}`, sourceSystem, sourceId, category, label, weight: v108R(v108C(weight, 0, 1), 2), regionIds });

const V108_NET_COND_SCORE: Record<NationalNetworkCondition, number> = { surplus: 88, healthy: 68, strained: 38, bottlenecked: 22, critical: 10 };
const V108_IND_COND_SCORE: Record<string, number> = { booming: 90, strong: 76, healthy: 60, constrained: 36, weak: 22, critical: 12 };
const v108CapHasReg = (c: any, r: string): boolean => Boolean(c && ((c.originRegionIds || c.originRegions || []).includes(r) || (c.activeRegionIds || c.activeRegions || []).includes(r)));
const v108CapReady = (c: any, minRank = 2): boolean => Boolean(c && ((CAPABILITY_MATURITY_RANK as any)[c.maturity] >= minRank || c.maturity === 'operational' || c.maturity === 'scaling' || c.maturity === 'national_strength'));
const v108LinksList = (nat: NationalSystemsState | null | undefined): any[] => {
  const raw: any = nat?.links;
  if (!raw) return [];
  return Array.isArray(raw) ? raw : Object.values(raw);
};

export function computeRegionalAttractiveness(i: EconomicGeographyInputs): { profiles: Record<string, RegionalAttractivenessProfile>; evidenceByRegion: Record<string, RegionalGeographyEvidence[]> } {
  const profiles: Record<string, RegionalAttractivenessProfile> = {};
  const evidenceByRegion: Record<string, RegionalGeographyEvidence[]> = {};
  const indOutByRegion: Record<string, number> = {};
  V108_REGIONS.forEach(r => {
    const inds: any[] = Object.values(i.industries?.regions?.[r]?.industries || {});
    const lrSectors = (Object.values(i.lr?.regions?.[r]?.sectors || {}) as any[]).reduce((a: number, b: any) => a + Math.max(0, Number(b || 0)), 0);
    indOutByRegion[r] = inds.reduce((s, x) => s + Math.max(0, Number(x?.effectiveOutput || 0)), 0) + lrSectors * 0.5;
  });
  const totalOut = Math.max(1, Object.values(indOutByRegion).reduce((a, b) => a + b, 0));

  for (const r of V108_REGIONS) {
    const ev: RegionalGeographyEvidence[] = [];
    const lrReg: any = i.lr?.regions?.[r];
    const sectors: Partial<Record<LRSector, number>> = lrReg?.sectors || {};
    const nsReg = i.national?.regions?.[r];
    const indReg = i.industries?.regions?.[r];
    const supplies = i.industries?.supplies?.[r] || [];
    const regProjects = i.projects.filter(p => p.regionId === r);
    const activeProjs = regProjects.filter(p => v108Fn(p.status));
    const damagedProjs = regProjects.filter(p => p.status === 'damaged');
    const canonicalRes: string[] = REGIONS[r]?.resources || [];

    const hasMineralResource = canonicalRes.some(x => /iron|coal|gold|bauxite|copper|lithium|uranium|nickel|gas|mineral|oil/i.test(x));
    const miningSector = Number(sectors.mining ?? (hasMineralResource ? 35 : 0));
    const minSupply = supplies.find(s => s.supply === 'minerals')?.production ?? 0;
    const mineralExplicitlyDisabled = lrReg && typeof lrReg.sectors === 'object' && 'mining' in lrReg.sectors && Number(lrReg.sectors.mining) <= 0 && minSupply <= 0;
    const mineralBase = !mineralExplicitlyDisabled && (miningSector >= 18 || minSupply >= 15 || (hasMineralResource && r !== 'ACT'));

    const agSector = Number(sectors.agriculture ?? (canonicalRes.some(x => /wheat|beef|wool|wine|sugar|timber|dairy|fish|produce/i.test(x)) ? 32 : 12));
    const agriculturalBase = agSector >= 18 || (supplies.find(s => (s.supply as string) === 'food' || (s.supply as string) === 'agricultural_produce')?.production ?? 0) >= 12;
    const resSector = Number(sectors.research ?? (r === 'ACT' || r === 'VIC' || r === 'NSW' ? 36 : 18));
    const researchBase = resSector >= 22 || activeProjs.some(p => /research|university|science|ai|tech/i.test(p.projectType));
    const coastal = V108_COASTAL_REGIONS.has(r);

    // 1. resourceAccess
    const resourceAccess = v108C(v108R((mineralBase ? 28 : 6) + miningSector * 0.52 + agSector * 0.22 + minSupply * 0.35), 5, 98);
    if (resourceAccess >= 60) ev.push(v108Ev('living_regions', `${r}:resources`, 'resource', `${v108Name(r)} has strong mineral and resource endowments`, resourceAccess / 100, [r]));

    // 2. supplierAccess
    const localSupplies = supplies.filter(s => s.production >= 15).length;
    const inboundFlows = (i.industries?.flows || []).filter(f => (f.toRegionId === r || f.fromRegionId === r) && !f.strainedCorridor).length;
    const strainedDeps = (i.industries?.dependencies || []).filter(d => d.consumerRegionId === r && (d.importance === 'critical' || d.importance === 'high') && d.alternatives.length === 0).length;
    const altSuppliers = (i.industries?.dependencies || []).filter(d => d.consumerRegionId === r && d.alternatives.length > 0).length;
    const mfgBase = Number(sectors.manufacturing || 0);
    const supplierAccess = v108C(v108R(26 + localSupplies * 11 + inboundFlows * 7 + altSuppliers * 8 + mfgBase * 0.25 - strainedDeps * 12), 10, 96);
    if (supplierAccess >= 60) ev.push(v108Ev('industries', `${r}:suppliers`, 'supplier', `${v108Name(r)} has reliable local and interregional supplier access`, supplierAccess / 100, [r]));

    // 3. freightAccess
    const fNet = nsReg?.networks?.freight;
    const fCondScore = fNet ? V108_NET_COND_SCORE[fNet.condition] : 56;
    const fProjBonus = activeProjs.filter(p => /freight|rail|hsr|corridor|intermodal|logistics|port/i.test(`${p.id} ${p.projectType}`)).length * 10;
    const fDamPenalty = damagedProjs.filter(p => /freight|rail|hsr|corridor|port|bridge/i.test(`${p.id} ${p.projectType}`)).length * 22;
    const fNetLinks = v108LinksList(i.national).filter(l => l.network === 'freight' && (l.fromRegionId === r || l.toRegionId === r) && l.condition !== 'critical').length;
    const capsAny: any = i.innovation?.capabilities || {};
    const advLogCap = capsAny.advanced_logistics;
    const advLogBonus = v108CapReady(advLogCap, 2) && v108CapHasReg(advLogCap, r) ? 10 : 0;
    const freightAccess = v108C(v108R(fCondScore * 0.58 + fProjBonus + fNetLinks * 5 + Number(sectors.logistics || 0) * 0.25 + advLogBonus - fDamPenalty), 8, 98);
    if (freightAccess >= 62) ev.push(v108Ev('national_systems', `${r}:freight`, 'network', `${v108Name(r)} has strong freight corridor connectivity`, freightAccess / 100, [r]));

    // 4. tradeAccess
    const tNet = nsReg?.networks?.trade;
    const tCondScore = tNet ? V108_NET_COND_SCORE[tNet.condition] : (coastal ? 58 : 24);
    const portProjs = activeProjs.filter(p => /port|export|cable|maritime|gateway|hydrogen/i.test(`${p.id} ${p.projectType}`)).length * 12;
    const tradeAccess = coastal
      ? v108C(v108R(tCondScore * 0.62 + portProjs + Number(sectors.trade || 0) * 0.30 + freightAccess * 0.15), 18, 98)
      : v108C(v108R(14 + freightAccess * 0.28 + Number(sectors.trade || 0) * 0.18), 8, 42);

    // 5. marketAccess
    const econScore = Number(lrReg?.economy?.score ?? (r === 'NSW' || r === 'VIC' ? 62 : 46));
    const marketAccess = v108C(v108R(econScore * 0.45 + freightAccess * 0.30 + tradeAccess * 0.25), 15, 96);

    // 6. energyReadiness
    const eNet = nsReg?.networks?.energy;
    const eCondScore = eNet ? V108_NET_COND_SCORE[eNet.condition] : 58;
    const eSector = Math.max(Number(sectors.energy || 0), Number(sectors.renewables || 0));
    const eProjs = activeProjs.filter(p => /energy|solar|wind|hydro|grid|battery|snowy|hydrogen|power/i.test(`${p.id} ${p.projectType}`)).length * 11;
    const eDamPenalty = damagedProjs.filter(p => /energy|solar|wind|hydro|grid|snowy|power/i.test(`${p.id} ${p.projectType}`)).length * 20;
    const gridCap = capsAny.grid_storage || capsAny.clean_energy_tech;
    const gridBonus = v108CapReady(gridCap, 2) && v108CapHasReg(gridCap, r) ? 9 : 0;
    const energyReadiness = v108C(v108R(eCondScore * 0.58 + eSector * 0.26 + eProjs + gridBonus - eDamPenalty), 8, 98);
    if (energyReadiness >= 64) ev.push(v108Ev('national_systems', `${r}:energy`, 'network', `${v108Name(r)} has strong energy and grid readiness`, energyReadiness / 100, [r]));

    // 7. waterReadiness
    const wNet = nsReg?.networks?.water;
    const wCondScore = wNet ? V108_NET_COND_SCORE[wNet.condition] : (r === 'TAS' ? 80 : 56);
    const wProjs = activeProjs.filter(p => /water|desal|irrigation|murray|hydro/i.test(`${p.id} ${p.projectType}`)).length * 12;
    const waterReadiness = v108C(v108R(wCondScore * 0.68 + wProjs + (r === 'TAS' ? 14 : 6)), 8, 98);

    // 8. digitalReadiness
    const dNet = nsReg?.networks?.digital;
    const dCondScore = dNet ? V108_NET_COND_SCORE[dNet.condition] : 56;
    const dProjs = activeProjs.filter(p => /digital|cable|data|ai|compute|tech|cyber/i.test(`${p.id} ${p.projectType}`)).length * 11;
    const aiCap = capsAny.ai_compute_infrastructure || capsAny.ai_compute_complex;
    const aiBonus = v108CapReady(aiCap, 2) && v108CapHasReg(aiCap, r) ? 12 : 0;
    const digitalReadiness = v108C(v108R(dCondScore * 0.56 + Number(sectors.technology || 0) * 0.28 + dProjs + aiBonus + 8), 10, 98);

    // 9. researchAccess
    const rInd = indReg?.industries?.research;
    const rIndScore = rInd ? (V108_IND_COND_SCORE[rInd.condition] ?? 45) : 45;
    const rProjs = activeProjs.filter(p => /research|university|campus|ai|compute|innovation|science/i.test(`${p.id} ${p.projectType}`)).length * 13;
    const rcCap = capsAny.research_commercialization || capsAny.biotech_medical;
    const rcBonus = (v108CapReady(rcCap, 2) && v108CapHasReg(rcCap, r) ? 10 : 0) + (aiBonus > 0 ? 10 : 0);
    const researchAccess = v108C(v108R(resSector * 0.45 + rIndScore * 0.32 + rProjs + rcBonus), 10, 98);
    if (researchAccess >= 62) ev.push(v108Ev('industries', `${r}:research`, 'capability', `${v108Name(r)} has strong research and talent depth`, researchAccess / 100, [r]));

    // 10. industrialDepth
    const mInd = indReg?.industries?.manufacturing;
    const mIndScore = mInd ? (V108_IND_COND_SCORE[mInd.condition] ?? 40) : 40;
    const mProjs = activeProjs.filter(p => /manufactur|industrial|factory|precinct|steel|processing|refinery/i.test(`${p.id} ${p.projectType}`)).length * 13;
    const amCap = capsAny.advanced_manufacturing;
    const amBonus = v108CapReady(amCap, 2) && v108CapHasReg(amCap, r) ? 11 : 0;
    const industrialDepth = v108C(v108R(mfgBase * 0.46 + mIndScore * 0.34 + mProjs + amBonus), 8, 98);
    if (industrialDepth >= 62) ev.push(v108Ev('industries', `${r}:manufacturing`, 'industry', `${v108Name(r)} has established industrial and manufacturing depth`, industrialDepth / 100, [r]));

    // 11. infrastructureReadiness
    const lrInfra = Number(lrReg?.infrastructure?.score ?? 48);
    const activeCrisis = (lrReg?.conditions || []).some((c: any) => c.kind === 'crisis_active');
    const infrastructureReadiness = v108C(v108R(lrInfra * 0.45 + activeProjs.length * 9 + (freightAccess + energyReadiness) * 0.22 - damagedProjs.length * 18 - (activeCrisis ? 16 : 0)), 8, 98);

    // 12. resilience
    const sysCritPoints = (i.systemic?.criticalPoints || []).filter(cp => cp.subjectId.includes(r) || cp.label.includes(r)).length;
    const sysBuffers = (i.systemic?.buffers || []).filter((b: any) => ((b.regionIds || (b.regionId ? [b.regionId] : [])) as string[]).includes(r) && b.strength !== 'exhausted' && Number(b.strength ?? 1) > 0).length;
    const nsResBand = nsReg?.resilienceBand || 'stable';
    const nsResBase = { fragile: 26, exposed: 42, stable: 60, resilient: 76, highly_resilient: 88 }[nsResBand] ?? 58;
    const resilience = v108C(v108R(nsResBase * 0.65 + sysBuffers * 8 + (energyReadiness >= 62 ? 8 : 0) - sysCritPoints * 10 - damagedProjs.length * 12 - (activeCrisis ? 14 : 0)), 10, 96);

    // 13. developmentCapacity
    const devScore = Number(lrReg?.development?.score ?? 42);
    const stabScore = Number(lrReg?.stability?.value ?? 62);
    const developmentCapacity = v108C(v108R(devScore * 0.42 + stabScore * 0.30 + infrastructureReadiness * 0.28), 15, 96);

    // 14. competitionPressure (land / network utilization / overheated investment pressure)
    const fUtil = fNet?.utilization ?? 0.45;
    const eUtil = eNet?.utilization ?? 0.45;
    const tUtil = tNet?.utilization ?? 0.4;
    const overheated = lrReg?.investment?.band === 'overheated' ? 22 : lrReg?.investment?.band === 'high' ? 10 : 0;
    const strainedCount = [fNet?.condition, eNet?.condition, tNet?.condition].filter(c => c === 'strained' || c === 'bottlenecked' || c === 'critical').length;
    const competitionPressure = v108C(v108R(Math.max(fUtil, eUtil, tUtil) * 45 + strainedCount * 14 + overheated + Math.max(0, activeProjs.length - 3) * 5), 8, 95);

    // 15. concentrationRisk
    const regShare = indOutByRegion[r] / totalOut;
    const sysConc = (i.systemic?.concentrations || []).some((c: any) => (c.holderId === r || c.HolderId === r || c.regionId === r) && (c.band === 'highly_concentrated' || c.band === 'concentrated'));
    const concentrationRisk = v108C(v108R(regShare * 115 + (sysConc ? 22 : 0) + (industrialDepth >= 74 ? 14 : 0)), 6, 96);

    const dimensions: Record<RegionalAttractivenessDimension, number> = {
      resourceAccess, supplierAccess, marketAccess, freightAccess, tradeAccess,
      energyReadiness, waterReadiness, digitalReadiness, researchAccess, industrialDepth,
      infrastructureReadiness, resilience, developmentCapacity, competitionPressure, concentrationRisk
    };
    const bands = {} as Record<RegionalAttractivenessDimension, RegionalAttractivenessBand | RegionalPressureBand>;
    (Object.keys(dimensions) as RegionalAttractivenessDimension[]).forEach(d => {
      bands[d] = (d === 'competitionPressure' || d === 'concentrationRisk') ? v108PressBand(dimensions[d]) : v108AttrBand(dimensions[d]);
    });

    const posLabels: Array<[RegionalAttractivenessDimension, string]> = [
      ['industrialDepth', 'Industrial & manufacturing depth'], ['resourceAccess', 'Mineral & resource base'],
      ['energyReadiness', 'Energy & grid readiness'], ['freightAccess', 'Freight corridor connectivity'],
      ['tradeAccess', 'Trade & port gateway access'], ['researchAccess', 'Research & innovation ecosystem'],
      ['digitalReadiness', 'Digital backbone connectivity'], ['supplierAccess', 'Supplier & input access'],
      ['waterReadiness', 'Water security'], ['resilience', 'Systemic resilience & headroom'],
      ['infrastructureReadiness', 'Infrastructure readiness'], ['developmentCapacity', 'Development absorption capacity']
    ];
    // V11.1: words only. REGIONS has no resource list, so until its regional state is stored every region, WA included, was told its mineral base is "CRITICAL"; and a region that has not built an industry yet is low on it, not in an emergency.
    const told = lrReg ? dimensions : { ...dimensions, resourceAccess: v108C(v108R(((REGIONAL_RESOURCES[r] || []).some(x => /iron|coal|gold|uranium|gas|mineral/i.test(x)) ? 28 + 35 * 0.52 : 6) + agSector * 0.22 + minSupply * 0.35), 5, 98) };
    const word = (d: RegionalAttractivenessDimension) => { const b = v108AttrBand(told[d]); return b === 'critical' ? 'VERY LOW' : b === 'strained' ? 'LOW' : b === 'weak' ? 'MODEST' : b.replace('_', ' ').toUpperCase(); };
    const sortedPos = [...posLabels].sort((a, b) => told[b[0]] - told[a[0]]);
    const mainAdvantages = sortedPos.filter(([d]) => told[d] >= 52).slice(0, 3).map(([d, l]) => `${l} (${word(d)})`);
    if (!mainAdvantages.length) mainAdvantages.push(`${sortedPos[0][1]} (${word(sortedPos[0][0])})`);

    const mainConstraints: string[] = [];
    if (competitionPressure >= 56) mainConstraints.push(`High infrastructure & corridor utilization pressure (${bands.competitionPressure.toUpperCase()})`);
    if (concentrationRisk >= 58) mainConstraints.push(`High regional concentration exposure (${bands.concentrationRisk.toUpperCase()})`);
    sortedPos.slice().reverse().filter(([d]) => told[d] < 44).slice(0, 3).forEach(([d, l]) => {
      if (mainConstraints.length < 3) mainConstraints.push(`${l} (${word(d)})`);
    });
    if (!mainConstraints.length) mainConstraints.push('No severe structural bottlenecks currently active');

    profiles[r] = {
      regionId: r, dimensions, bands, coastal, mineralBase, agriculturalBase, researchBase, mainAdvantages, mainConstraints
    };
    evidenceByRegion[r] = ev;
  }
  return { profiles, evidenceByRegion };
}

export function computeEconomicDistances(i: EconomicGeographyInputs, attrIn?: Record<string, RegionalAttractivenessProfile>): EconomicDistance[] {
  const attr = attrIn || computeRegionalAttractiveness(i).profiles;
  const out: EconomicDistance[] = [];
  const adj: Record<string, string[]> = {
    WA: ['NT', 'SA'], NT: ['WA', 'SA', 'QLD'], SA: ['WA', 'NT', 'QLD', 'NSW', 'VIC'],
    QLD: ['NT', 'SA', 'NSW'], NSW: ['QLD', 'SA', 'VIC', 'ACT'], ACT: ['NSW'],
    VIC: ['SA', 'NSW', 'TAS'], TAS: ['VIC']
  };
  const links = v108LinksList(i.national);
  const activeFreightProjs = i.projects.filter(p => v108Fn(p.status) && /freight|rail|hsr|corridor|port/i.test(`${p.id} ${p.projectType}`));

  for (let aIdx = 0; aIdx < V108_REGIONS.length; aIdx++) {
    for (let bIdx = aIdx + 1; bIdx < V108_REGIONS.length; bIdx++) {
      const a = V108_REGIONS[aIdx], b = V108_REGIONS[bIdx];
      const directNeighbor = (adj[a] || []).includes(b);
      const sharedSub = !directNeighbor ? V108_REGIONS.find(m => (adj[a] || []).includes(m) && (adj[b] || []).includes(m)) : null;
      const hops = directNeighbor ? 1 : sharedSub ? 2 : 3;

      const pairLinks = links.filter(l => (l.fromRegionId === a && l.toRegionId === b) || (l.fromRegionId === b && l.toRegionId === a));
      const fCondA = i.national?.regions?.[a]?.networks?.freight?.condition;
      const fCondB = i.national?.regions?.[b]?.networks?.freight?.condition;
      const damagedCorridorProj = i.projects.some(p => (p.regionId === a || p.regionId === b) && p.status === 'damaged' && /freight|rail|hsr|corridor|port/i.test(`${p.id} ${p.projectType}`));
      const freightStrainedA = fCondA === 'bottlenecked' || fCondA === 'critical';
      const freightStrainedB = fCondB === 'bottlenecked' || fCondB === 'critical';
      const bottlenecked = pairLinks.some(l => l.condition === 'bottlenecked' || l.condition === 'critical')
        || (i.national?.bottlenecks || []).some(bn => bn.affectedRegionIds.includes(a) && bn.affectedRegionIds.includes(b))
        || (freightStrainedA && freightStrainedB)
        || (damagedCorridorProj && (freightStrainedA || freightStrainedB));

      const fA = attr[a]?.dimensions.freightAccess ?? 50;
      const fB = attr[b]?.dimensions.freightAccess ?? 50;
      const tA = attr[a]?.dimensions.tradeAccess ?? 50;
      const tB = attr[b]?.dimensions.tradeAccess ?? 50;
      const dA = attr[a]?.dimensions.digitalReadiness ?? 50;
      const dB = attr[b]?.dimensions.digitalReadiness ?? 50;

      const corridorBonus = activeFreightProjs.filter(p => p.regionId === a || p.regionId === b || (sharedSub && p.regionId === sharedSub)).length * 6;
      const freightScore = (fA + fB) * 0.5 + corridorBonus - (hops - 1) * 12 - (bottlenecked ? 22 : 0);
      const tradeScore = V108_COASTAL_REGIONS.has(a) && V108_COASTAL_REGIONS.has(b) ? (tA + tB) * 0.46 - 8 : 20;
      const digitalScore = (dA + dB) * 0.45 - 6;

      const bestNetwork: NationalNetworkKind = freightScore >= tradeScore && freightScore >= digitalScore ? 'freight' : tradeScore >= digitalScore ? 'trade' : 'digital';
      const bestConn = Math.max(freightScore, tradeScore, digitalScore);
      const effectiveDistance = v108C(v108R(100 - bestConn + (hops - 1) * 8 + (bottlenecked ? 24 : 0)), 8, 95);
      const band: EconomicDistance['band'] = effectiveDistance <= 28 ? 'immediate' : effectiveDistance <= 48 ? 'connected' : effectiveDistance <= 68 ? 'distant' : 'isolated';

      out.push({
        fromRegionId: a, toRegionId: b, hops, effectiveDistance, band, bestNetwork, bottlenecked,
        explanation: `${a}↔${b} (${hops} hop${hops > 1 ? 's' : ''} via ${bestNetwork}): ${band}${bottlenecked ? ' — corridor bottlenecked' : ''}`
      });
    }
  }
  return out;
}

export function deriveRegionalClusters(
  i: EconomicGeographyInputs,
  attrByRegion: Record<string, RegionalAttractivenessProfile>,
  prevMem: EconomicGeographyMemory,
  fresh: boolean
): {
  clusters: RegionalEconomicCluster[];
  memClusters: Record<string, EconomicGeographyClusterMemory>;
  events: EconomicGeographyDerivedEvent[];
  historyEntries: EconomicGeographyHistoryEntry[];
} {
  const clusters: RegionalEconomicCluster[] = [];
  const memClusters: Record<string, EconomicGeographyClusterMemory> = {};
  const events: EconomicGeographyDerivedEvent[] = [];
  const historyEntries: EconomicGeographyHistoryEntry[] = [];
  const newTurn = i.turn > prevMem.lastTurn;
  const candidateSectors: LRSector[] = ['manufacturing', 'mining', 'technology', 'research', 'logistics', 'energy', 'renewables', 'agriculture', 'trade', 'tourism'];

  const statusRank: Record<RegionalClusterStatus, number> = { emerging: 1, established: 2, strong: 3, dominant: 4 };

  for (const r of V108_REGIONS) {
    const attr = attrByRegion[r];
    const lrReg: any = i.lr?.regions?.[r];
    const regProjs = i.projects.filter(p => p.regionId === r && v108Fn(p.status));
    const regContracts = i.contracts.filter(c => c.regionId === r && c.status === 'completed');
    const regClusters: RegionalEconomicCluster[] = [];

    for (const sector of candidateSectors) {
      const prof = SECTOR_LOCATION_PROFILES[sector];
      if (!prof) continue;
      if (prof.hardRequirements.includes('coastal') && !attr.coastal) continue;
      if (prof.hardRequirements.includes('mineral_base') && !attr.mineralBase) continue;

      const sectorVal = Number(lrReg?.sectors?.[sector] || 0);
      const matchingProjs = regProjs.filter(p => (LR_PROJECT_PROFILE[p.projectType]?.sectors || []).includes(sector)
        || (sector === 'manufacturing' && /manufactur|industrial|factory|precinct|steel/i.test(p.projectType))
        || (sector === 'mining' && /mining|mineral|rail|resource|port/i.test(p.projectType))
        || (sector === 'technology' && /tech|ai|compute|digital|data|cyber/i.test(p.projectType))
        || (sector === 'research' && /research|campus|university|science|ai/i.test(p.projectType))
        || (sector === 'energy' && /energy|grid|solar|wind|hydro|snowy|storage/i.test(p.projectType))
        || (sector === 'renewables' && /solar|wind|hydro|renewable|hydrogen|storage/i.test(p.projectType))
        || (sector === 'logistics' && /freight|rail|hsr|intermodal|logistics|port/i.test(p.projectType))
        || (sector === 'trade' && /port|export|trade|gateway|maritime/i.test(p.projectType))
        || (sector === 'agriculture' && /agri|water|irrigation|murray|food/i.test(p.projectType))
      );
      const matchingContracts = regContracts.filter(c => (LR_CONTRACT_SECTORS[c.contractType] || []).includes(sector));
      const matchingCaps = (Object.values(i.innovation?.capabilities || {}) as any[]).filter(c =>
        v108CapReady(c, 1) && v108CapHasReg(c, r) &&
        ((sector === 'manufacturing' && c.id === 'advanced_manufacturing') ||
         (sector === 'technology' && (c.id === 'ai_compute_infrastructure' || c.id === 'ai_compute_complex' || c.id === 'cyber_resilience')) ||
         (sector === 'research' && (c.id === 'research_commercialization' || c.id === 'biotech_medical')) ||
         (sector === 'logistics' && c.id === 'advanced_logistics') ||
         ((sector === 'energy' || sector === 'renewables') && (c.id === 'grid_storage' || c.id === 'clean_energy_tech')) ||
         (sector === 'agriculture' && c.id === 'precision_agriculture'))
      ).map(c => c.id as EmergingCapabilityId);

      // Compute structural factor score from current canonical dimensions (NEVER from previous cluster strength — Part 80)
      let fSum = 0, wSum = 0;
      [...prof.criticalFactors, ...prof.importantFactors].forEach(f => {
        fSum += (attr.dimensions[f.dimension] ?? 40) * f.weight;
        wSum += f.weight;
      });
      const factorScore = wSum > 0 ? fSum / wSum : 40;

      // Diminishing returns on stacked projects in the same region/sector (Part 22 / TEST 9)
      const projDiminishing = matchingProjs.length > 0 ? 16 * (1 - Math.exp(-0.55 * matchingProjs.length)) : 0;
      const contractBonus = Math.min(10, matchingContracts.length * 4);
      const capBonus = Math.min(12, matchingCaps.reduce((s, cid) => {
        const capObj = (i.innovation?.capabilities as any)?.[cid];
        return s + (capObj && CAPABILITY_MATURITY_RANK[capObj.maturity as CapabilityMaturity] >= 3 ? 11 : 6);
      }, 0));

      // Count distinct complementary structural pillars (industry specialization, projects, network/research, capabilities/contracts)
      const pillars = [
        sectorVal >= 32,
        matchingProjs.length >= 1,
        factorScore >= 58,
        matchingCaps.length >= 1 || matchingContracts.length >= 1 || matchingProjs.length >= 2,
        attr.dimensions.researchAccess >= 58 || attr.dimensions.freightAccess >= 62 || attr.dimensions.energyReadiness >= 62
      ].filter(Boolean).length;

      let rawStrength = v108R(factorScore * 0.44 + Math.min(100, sectorVal) * 0.32 + projDiminishing + contractBonus + capBonus, 1);

      // Part 20 / TEST 7: A single project alone without multi-pillar structural depth CANNOT create a dominant (or strong) cluster
      if (matchingProjs.length <= 1 && sectorVal < 45 && matchingCaps.length === 0) {
        rawStrength = Math.min(rawStrength, V108_THRESHOLDS.clusterEstablished - 2);
      }
      if (pillars < 2) {
        rawStrength = Math.min(rawStrength, V108_THRESHOLDS.clusterEmerging - 3);
      } else if (pillars === 2 && matchingProjs.length <= 1 && sectorVal < 55) {
        rawStrength = Math.min(rawStrength, V108_THRESHOLDS.clusterStrong - 2);
      }

      const key = `${r}:${sector}`;
      const prev = prevMem.clusters[key];

      let rawStatus: RegionalClusterStatus | null =
        rawStrength >= V108_THRESHOLDS.clusterDominant && pillars >= 4 ? 'dominant' :
        rawStrength >= V108_THRESHOLDS.clusterStrong && pillars >= 3 ? 'strong' :
        rawStrength >= V108_THRESHOLDS.clusterEstablished && pillars >= 2 ? 'established' :
        rawStrength >= V108_THRESHOLDS.clusterEmerging && pillars >= 2 ? 'emerging' : null;

      let finalStatus = rawStatus;
      let lowTurns = prev?.lowTurns || 0;
      let heldTurns = prev ? prev.heldTurns + (newTurn ? 1 : 0) : 0;

      // Hysteresis on downgrade
      if (prev && (!rawStatus || statusRank[rawStatus] < statusRank[prev.status])) {
        const prevFloor =
          prev.status === 'dominant' ? V108_THRESHOLDS.clusterDominant :
          prev.status === 'strong' ? V108_THRESHOLDS.clusterStrong :
          prev.status === 'established' ? V108_THRESHOLDS.clusterEstablished :
          V108_THRESHOLDS.clusterEmerging;
        if (rawStrength >= prevFloor - V108_THRESHOLDS.clusterDowngradeMargin || lowTurns + 1 < V108_THRESHOLDS.clusterLowTurnsToDrop) {
          finalStatus = prev.status;
          if (newTurn) lowTurns += 1;
        } else {
          lowTurns = 0;
        }
      } else {
        lowTurns = 0;
      }

      if (!finalStatus) continue;

      const startedTurn = prev?.startedTurn ?? i.turn;
      memClusters[key] = {
        id: `cluster:${r}:${sector}`, regionId: r, sector, status: finalStatus,
        startedTurn, heldTurns, lowTurns,
        peakScore: Math.max(prev?.peakScore || 0, rawStrength),
        lastScore: rawStrength
      };

      // Bounded agglomeration with diminishing returns (Part 21-22, capped at V108_LIMITS.maxAgglomerationBonus = 0.18)
      const statusBaseBonus = { emerging: 0.05, established: 0.10, strong: 0.14, dominant: 0.175 }[finalStatus];
      const dimScale = 1 - Math.exp(-0.035 * Math.max(0, rawStrength - 30));
      const agglomerationBonus = v108R(Math.min(V108_LIMITS.maxAgglomerationBonus, statusBaseBonus * prof.agglomerationSensitivity * (0.75 + 0.25 * dimScale)), 3);

      const congested = attr.dimensions.competitionPressure >= 60 || attr.dimensions.concentrationRisk >= 64;
      const evList: RegionalGeographyEvidence[] = [
        v108Ev('living_regions', `${r}:${sector}`, 'cluster', `${v108Name(r)} ${prof.label} specialization (${Math.round(sectorVal)})`, Math.min(1, sectorVal / 100), [r])
      ];
      if (matchingProjs.length) evList.push(v108Ev('canonical', matchingProjs[0].id, 'infrastructure', `${matchingProjs.length} supporting project(s) active in ${r}`, 0.7, [r]));
      if (matchingCaps.length) evList.push(v108Ev('innovation', matchingCaps[0], 'capability', `Supported by ${matchingCaps.join(', ')}`, 0.75, [r]));

      const clusterObj: RegionalEconomicCluster = {
        id: `cluster:${r}:${sector}`,
        regionId: r,
        sector,
        label: `${v108Name(r)} ${prof.label} Cluster`,
        status: finalStatus,
        strength: v108C(rawStrength, 0, 100),
        agglomerationBonus,
        supportingProjects: matchingProjs.map(p => p.id),
        supportingIndustries: [sector as StrategicIndustryKind],
        supportingNetworks: sector === 'technology' || sector === 'research' ? ['digital', 'energy'] : sector === 'trade' ? ['trade', 'freight'] : ['freight', 'energy'],
        supportingCapabilities: matchingCaps,
        agglomerationBenefits: [
          `+${Math.round(agglomerationBonus * 100)}% bounded location synergy for ${prof.label.toLowerCase()}`,
          attr.mainAdvantages[0] || 'Shared supplier & infrastructure base'
        ],
        overconcentrationRisks: congested ? [
          `High utilization pressure in ${r} (${attr.bands.competitionPressure.toUpperCase()})`,
          `Further stacking increases national concentration risk`
        ] : [],
        congested,
        startedTurn,
        lastUpdatedTurn: i.turn,
        evidence: evList,
        summary: `${v108Name(r)} ${prof.label} cluster (${finalStatus.toUpperCase()}) reinforced by ${matchingProjs.length} project(s) and ${attr.mainAdvantages[0]?.toLowerCase() || 'regional networks'}.`
      };
      regClusters.push(clusterObj);

      if (!fresh) {
        if (!prev) {
          const summary = `New ${prof.label.toLowerCase()} cluster emerged in ${v108Name(r)} (${finalStatus.toUpperCase()}).`;
          historyEntries.push({ id: `egh:${i.turn}:ce:${r}:${sector}`, turn: i.turn, kind: 'cluster_emerged', regionId: r, sector, summary });
          events.push({ id: `egde:${i.turn}:ce:${r}:${sector}`, turn: i.turn, kind: 'economic_cluster_emerged', regionIds: [r], sector, text: summary, significance: finalStatus === 'established' || finalStatus === 'strong' ? 'major' : 'meaningful' });
        } else if (statusRank[finalStatus] > statusRank[prev.status]) {
          const summary = `${v108Name(r)}'s ${prof.label.toLowerCase()} cluster strengthened from ${prev.status.toUpperCase()} to ${finalStatus.toUpperCase()}.`;
          historyEntries.push({ id: `egh:${i.turn}:cs:${r}:${sector}`, turn: i.turn, kind: 'cluster_strengthened', regionId: r, sector, summary });
          events.push({ id: `egde:${i.turn}:cs:${r}:${sector}`, turn: i.turn, kind: 'economic_cluster_strengthened', regionIds: [r], sector, text: summary, significance: finalStatus === 'dominant' || finalStatus === 'strong' ? 'major' : 'meaningful' });
        }
      }
    }

    regClusters.sort((a, b) => b.strength - a.strength || a.sector.localeCompare(b.sector));
    clusters.push(...regClusters.slice(0, V108_LIMITS.clustersPerRegion));
  }

  const boundedClusters = clusters.sort((a, b) => b.strength - a.strength || a.id.localeCompare(b.id)).slice(0, V108_LIMITS.totalClusters);
  return { clusters: boundedClusters, memClusters, events, historyEntries };
}

export function deriveRegionalStrategicRoles(
  i: EconomicGeographyInputs,
  attrByRegion: Record<string, RegionalAttractivenessProfile>,
  clusters: RegionalEconomicCluster[],
  prevMem: EconomicGeographyMemory,
  fresh: boolean
): {
  rolesByRegion: Record<string, RegionalStrategicRole[]>;
  memRoles: Record<string, EconomicGeographyRoleMemory>;
  events: EconomicGeographyDerivedEvent[];
  historyEntries: EconomicGeographyHistoryEntry[];
} {
  const rolesByRegion: Record<string, RegionalStrategicRole[]> = {};
  const memRoles: Record<string, EconomicGeographyRoleMemory> = {};
  const events: EconomicGeographyDerivedEvent[] = [];
  const historyEntries: EconomicGeographyHistoryEntry[] = [];
  const newTurn = i.turn > prevMem.lastTurn;

  for (const r of V108_REGIONS) {
    const attr = attrByRegion[r].dimensions;
    const regClusters = clusters.filter(c => c.regionId === r);
    const clScore = (s: LRSector) => regClusters.find(c => c.sector === s)?.strength || 0;
    const lrSectors: any = i.lr?.regions?.[r]?.sectors || {};

    const candidates: Array<{ id: RegionalStrategicRoleId; score: number; ev: string[]; summary: string }> = [
      { id: 'industrial_core', score: v108R(attr.industrialDepth * 0.55 + clScore('manufacturing') * 0.30 + attr.supplierAccess * 0.15), ev: ['Industrial depth', 'Manufacturing cluster'], summary: `${v108Name(r)} anchors manufacturing and industrial value chains.` },
      { id: 'resource_supplier', score: attrByRegion[r].mineralBase ? v108R(attr.resourceAccess * 0.60 + clScore('mining') * 0.25 + attr.freightAccess * 0.15) : 12, ev: ['Mineral base', 'Export corridors'], summary: `${v108Name(r)} supplies primary mineral and resource inputs.` },
      { id: 'energy_supplier', score: v108R(attr.energyReadiness * 0.62 + Math.max(clScore('energy'), clScore('renewables')) * 0.23 + attr.resilience * 0.15), ev: ['Energy readiness', 'Grid generation'], summary: `${v108Name(r)} provides clean and firm power generation capacity.` },
      { id: 'research_center', score: v108R(attr.researchAccess * 0.62 + clScore('research') * 0.25 + attr.digitalReadiness * 0.13), ev: ['Research institutions', 'Commercialization base'], summary: `${v108Name(r)} leads R&D, university and capability commercialization.` },
      { id: 'trade_gateway', score: attrByRegion[r].coastal ? v108R(attr.tradeAccess * 0.62 + attr.freightAccess * 0.23 + clScore('trade') * 0.15) : 10, ev: ['Deepwater ports', 'Maritime trade access'], summary: `${v108Name(r)} connects Australian production to global trade lanes.` },
      { id: 'logistics_bridge', score: v108R(attr.freightAccess * 0.58 + attr.marketAccess * 0.24 + clScore('logistics') * 0.18), ev: ['Interregional freight', 'Network centrality'], summary: `${v108Name(r)} bridges interregional freight and supply corridors.` },
      { id: 'technology_hub', score: v108R(attr.digitalReadiness * 0.45 + attr.researchAccess * 0.25 + clScore('technology') * 0.20 + Number(lrSectors.technology || 0) * 0.20), ev: ['Digital backbone', 'Tech & compute readiness'], summary: `${v108Name(r)} hosts high-value digital, AI compute and technology systems.` },
      { id: 'agricultural_base', score: attrByRegion[r].agriculturalBase ? v108R(attr.waterReadiness * 0.45 + Number(lrSectors.agriculture || 20) * 0.40 + attr.freightAccess * 0.15) : 14, ev: ['Water security', 'Food production'], summary: `${v108Name(r)} sustains agricultural and food supply chains.` },
      { id: 'tourism_center', score: v108R(Number(lrSectors.tourism || 18) * 0.55 + attr.resilience * 0.25 + attr.developmentCapacity * 0.20), ev: ['Visitor economy', 'Regional amenity'], summary: `${v108Name(r)} supports tourism and service-sector activity.` },
      { id: 'resilience_alternative', score: v108R(attr.resilience * 0.48 + (100 - attr.concentrationRisk) * 0.30 + attr.energyReadiness * 0.22), ev: ['Low concentration risk', 'Systemic redundancy'], summary: `${v108Name(r)} provides geographic diversification and backup capacity.` }
    ];

    candidates.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
    const top = candidates[0];
    const prevRoleMem = prevMem.roles[r];
    let primaryId: RegionalStrategicRoleId = top.id;
    let sinceTurn = prevRoleMem?.sinceTurn ?? i.turn;
    let candidateRole: RegionalStrategicRoleId | null = null;
    let candidateTurns = 0;

    if (prevRoleMem?.primaryRole && prevRoleMem.primaryRole !== top.id) {
      const prevScore = candidates.find(c => c.id === prevRoleMem.primaryRole)?.score ?? 0;
      if (top.score >= prevScore + V108_THRESHOLDS.roleSwitchLead) {
        candidateRole = top.id;
        candidateTurns = (prevRoleMem.candidateRole === top.id ? prevRoleMem.candidateTurns : 0) + (newTurn ? 1 : 0);
        if (candidateTurns >= V108_THRESHOLDS.roleSwitchTurns || top.score >= prevScore + 16) {
          primaryId = top.id;
          sinceTurn = i.turn;
          candidateRole = null;
          candidateTurns = 0;
          if (!fresh) {
            const summary = `${v108Name(r)}'s primary economic role shifted from ${REGIONAL_ROLE_LABEL[prevRoleMem.primaryRole]} to ${REGIONAL_ROLE_LABEL[primaryId]}.`;
            historyEntries.push({ id: `egh:${i.turn}:rc:${r}:${primaryId}`, turn: i.turn, kind: 'role_changed', regionId: r, summary });
            events.push({ id: `egde:${i.turn}:rc:${r}:${primaryId}`, turn: i.turn, kind: 'regional_role_changed', regionIds: [r], sector: null, text: summary, significance: 'major' });
          }
        } else {
          primaryId = prevRoleMem.primaryRole;
        }
      } else {
        primaryId = prevRoleMem.primaryRole;
      }
    }

    memRoles[r] = { regionId: r, primaryRole: primaryId, sinceTurn, candidateRole, candidateTurns };

    const ordered = [
      candidates.find(c => c.id === primaryId)!,
      ...candidates.filter(c => c.id !== primaryId && c.score >= V108_THRESHOLDS.roleMinScore)
    ].slice(0, V108_LIMITS.rolesPerRegion);

    rolesByRegion[r] = ordered.map((c, idx) => ({
      id: c.id,
      label: REGIONAL_ROLE_LABEL[c.id],
      rank: idx === 0 ? 'primary' : idx === 1 ? 'supporting' : 'emerging',
      strength: c.score >= 76 ? 'dominant' : c.score >= 58 ? 'strong' : 'moderate',
      score: c.score,
      sinceTurn: idx === 0 ? sinceTurn : i.turn,
      evidence: c.ev,
      summary: c.summary
    }));
  }

  return { rolesByRegion, memRoles, events, historyEntries };
}

export function computeRegionalComplementarities(
  i: EconomicGeographyInputs,
  attrByRegion: Record<string, RegionalAttractivenessProfile>,
  rolesByRegion: Record<string, RegionalStrategicRole[]>,
  distances: EconomicDistance[]
): RegionalComplementarity[] {
  const out: RegionalComplementarity[] = [];
  const distOf = (a: string, b: string) => distances.find(d => (d.fromRegionId === a && d.toRegionId === b) || (d.fromRegionId === b && d.toRegionId === a));

  const pairs: Array<{ a: string; b: string; roleA: string; roleB: string; chain: string; net: NationalNetworkKind; check: () => { ok: boolean; score: number; why: string } }> = [
    {
      a: 'SA', b: 'VIC', roleA: 'Energy Supplier', roleB: 'Industrial Core', chain: 'SA Clean Energy → VIC Advanced Manufacturing', net: 'energy',
      check: () => {
        const saE = attrByRegion.SA?.dimensions.energyReadiness ?? 0;
        const vicM = attrByRegion.VIC?.dimensions.industrialDepth ?? 0;
        const d = distOf('SA', 'VIC');
        const connected = Boolean(d && d.band !== 'isolated' && !d.bottlenecked && saE >= 52 && vicM >= 52);
        return { ok: connected, score: (saE + vicM) * 0.5 - (d?.effectiveDistance || 40) * 0.25, why: `SA energy readiness supports VIC manufacturing output across connected grid/freight corridors.` };
      }
    },
    {
      a: 'WA', b: 'SA', roleA: 'Resource Supplier', roleB: 'Energy & Processing Hub', chain: 'WA Minerals → SA Energy-Backed Processing', net: 'freight',
      check: () => {
        const waR = attrByRegion.WA?.dimensions.resourceAccess ?? 0;
        const saE = attrByRegion.SA?.dimensions.energyReadiness ?? 0;
        const d = distOf('WA', 'SA');
        const connected = Boolean(d && d.effectiveDistance <= 62 && !d.bottlenecked && waR >= 55 && saE >= 50);
        return { ok: connected, score: (waR + saE) * 0.5 - (d?.effectiveDistance || 50) * 0.25, why: `WA mineral feedstocks pair with SA energy and processing capacity.` };
      }
    },
    {
      a: 'WA', b: 'VIC', roleA: 'Resource Supplier', roleB: 'Industrial Core', chain: 'WA Mineral Inputs → VIC Industrial Production', net: 'freight',
      check: () => {
        const waR = attrByRegion.WA?.dimensions.resourceAccess ?? 0;
        const vicM = attrByRegion.VIC?.dimensions.industrialDepth ?? 0;
        const d = distOf('WA', 'VIC');
        const connected = Boolean(d && d.effectiveDistance <= 58 && !d.bottlenecked && waR >= 55 && vicM >= 55);
        return { ok: connected, score: (waR + vicM) * 0.5 - (d?.effectiveDistance || 55) * 0.25, why: `WA resource supply feeds VIC manufacturing through transcontinental freight.` };
      }
    },
    {
      a: 'ACT', b: 'NSW', roleA: 'Research Center', roleB: 'Technology & Trade Hub', chain: 'ACT R&D → NSW Commercialization & Export', net: 'digital',
      check: () => {
        const actR = attrByRegion.ACT?.dimensions.researchAccess ?? 0;
        const nswT = Math.max(attrByRegion.NSW?.dimensions.digitalReadiness ?? 0, attrByRegion.NSW?.dimensions.tradeAccess ?? 0);
        const d = distOf('ACT', 'NSW');
        const connected = Boolean(d && d.effectiveDistance <= 55 && actR >= 52 && nswT >= 52);
        return { ok: connected, score: (actR + nswT) * 0.5 - (d?.effectiveDistance || 30) * 0.2, why: `ACT research institutions commercialize and scale through NSW digital and trade gateways.` };
      }
    },
    {
      a: 'VIC', b: 'NSW', roleA: 'Industrial Core', roleB: 'Trade Gateway', chain: 'VIC Manufacturing → NSW Freight & Maritime Export', net: 'freight',
      check: () => {
        const vicM = attrByRegion.VIC?.dimensions.industrialDepth ?? 0;
        const nswTr = attrByRegion.NSW?.dimensions.tradeAccess ?? 0;
        const d = distOf('VIC', 'NSW');
        const connected = Boolean(d && d.effectiveDistance <= 55 && !d.bottlenecked && vicM >= 52 && nswTr >= 52);
        return { ok: connected, score: (vicM + nswTr) * 0.5 - (d?.effectiveDistance || 35) * 0.2, why: `VIC manufactured goods reach eastern markets and global ports through NSW corridors.` };
      }
    },
    {
      a: 'TAS', b: 'VIC', roleA: 'Energy & Water Base', roleB: 'Industrial Core', chain: 'TAS Hydro & Water → VIC Grid & Industry', net: 'energy',
      check: () => {
        const tasE = Math.max(attrByRegion.TAS?.dimensions.energyReadiness ?? 0, attrByRegion.TAS?.dimensions.waterReadiness ?? 0);
        const vicM = attrByRegion.VIC?.dimensions.industrialDepth ?? 0;
        const d = distOf('TAS', 'VIC');
        const connected = Boolean(d && d.effectiveDistance <= 58 && !d.bottlenecked && tasE >= 55 && vicM >= 52);
        return { ok: connected, score: (tasE + vicM) * 0.5 - (d?.effectiveDistance || 40) * 0.2, why: `TAS clean hydro and water security complement VIC industrial demand.` };
      }
    },
    {
      a: 'QLD', b: 'NSW', roleA: 'Resource & Ag Supplier', roleB: 'Logistics & Market Hub', chain: 'QLD Resources → NSW East-Coast Freight & Markets', net: 'freight',
      check: () => {
        const qldR = attrByRegion.QLD?.dimensions.resourceAccess ?? 0;
        const nswF = attrByRegion.NSW?.dimensions.freightAccess ?? 0;
        const d = distOf('QLD', 'NSW');
        const connected = Boolean(d && d.effectiveDistance <= 56 && !d.bottlenecked && qldR >= 52 && nswF >= 52);
        return { ok: connected, score: (qldR + nswF) * 0.5 - (d?.effectiveDistance || 38) * 0.2, why: `QLD northern resource and agricultural output flows south via east-coast rail and freight.` };
      }
    }
  ];

  for (const p of pairs) {
    const res = p.check();
    if (!res.ok) continue;
    const d = distOf(p.a, p.b);
    const strength: RegionalComplementarity['strength'] = res.score >= 62 ? 'vital' : res.score >= 48 ? 'strong' : 'moderate';
    out.push({
      id: `comp:${p.a}:${p.b}`,
      regionA: p.a,
      regionB: p.b,
      roleA: rolesByRegion[p.a]?.[0]?.label || p.roleA,
      roleB: rolesByRegion[p.b]?.[0]?.label || p.roleB,
      chainLabel: p.chain,
      networkKind: p.net,
      strength,
      corridorHealthy: !d?.bottlenecked,
      explanation: res.why
    });
  }
  return out.slice(0, V108_LIMITS.complementarities);
}

export function computeRegionalSpillovers(
  clusters: RegionalEconomicCluster[],
  distances: EconomicDistance[],
  attrByRegion: Record<string, RegionalAttractivenessProfile>
): RegionalSpillover[] {
  const out: RegionalSpillover[] = [];
  for (const c of clusters) {
    if (c.status === 'emerging' && c.strength < 48) continue;
    const neighbors = distances
      .filter(d => (d.fromRegionId === c.regionId || d.toRegionId === c.regionId) && d.effectiveDistance <= 58 && !d.bottlenecked)
      .sort((a, b) => a.effectiveDistance - b.effectiveDistance)
      .slice(0, 2);

    for (const d of neighbors) {
      const target = d.fromRegionId === c.regionId ? d.toRegionId : d.fromRegionId;
      if (target === c.regionId) continue; // Invariant: never self-spillover
      const hopDecay = d.hops === 1 ? 0.36 : d.hops === 2 ? 0.20 : 0.10;
      const distFactor = Math.max(0.2, (100 - d.effectiveDistance) / 100);
      const effectWeight = v108R(Math.min(V108_LIMITS.directSpilloverRatioCap, (c.strength / 100) * hopDecay * distFactor), 3);
      if (effectWeight < 0.05) continue;

      const kind: RegionalSpillover['kind'] =
        c.sector === 'research' || c.sector === 'technology' ? 'capability_diffusion' :
        c.sector === 'trade' ? 'gateway_throughput' :
        c.sector === 'logistics' ? 'corridor_utilization' :
        c.sector === 'energy' || c.sector === 'renewables' ? 'resilience_redundancy' : 'supplier_demand';
      const magnitude: RegionalSpillover['magnitude'] = effectWeight >= 0.22 ? 'strong' : effectWeight >= 0.12 ? 'meaningful' : 'minor';

      out.push({
        id: `spill:${c.regionId}:${target}:${c.sector}`,
        fromRegionId: c.regionId,
        toRegionId: target,
        sector: c.sector,
        kind,
        magnitude,
        effectWeight,
        hops: d.hops,
        networkPath: d.hops === 1 ? [c.regionId, target] : [c.regionId, d.bestNetwork, target],
        explanation: `${v108Name(c.regionId)}'s ${c.status} ${c.sector} cluster generates bounded ${kind.replace(/_/g, ' ')} spillover into ${v108Name(target)} (${d.hops} hop${d.hops > 1 ? 's' : ''}).`
      });
      if (out.length >= V108_LIMITS.spillovers) break;
    }
    if (out.length >= V108_LIMITS.spillovers) break;
  }
  void attrByRegion;
  return out;
}

export function computeRegionalLatentPotential(
  attrByRegion: Record<string, RegionalAttractivenessProfile>,
  clusters: RegionalEconomicCluster[]
): Record<string, RegionalLatentPotential[]> {
  const out: Record<string, RegionalLatentPotential[]> = {};
  const checkSectors: LRSector[] = ['manufacturing', 'technology', 'research', 'logistics', 'energy', 'trade', 'agriculture'];

  for (const r of V108_REGIONS) {
    const attr = attrByRegion[r];
    const list: RegionalLatentPotential[] = [];

    for (const sector of checkSectors) {
      const prof = SECTOR_LOCATION_PROFILES[sector];
      if (!prof) continue;
      if (prof.hardRequirements.includes('coastal') && !attr.coastal) continue;
      if (prof.hardRequirements.includes('mineral_base') && !attr.mineralBase) continue;

      const existing = clusters.find(c => c.regionId === r && c.sector === sector);
      if (existing && (existing.status === 'strong' || existing.status === 'dominant')) continue;

      const allFactors = [...prof.criticalFactors, ...prof.importantFactors];
      const foundations = allFactors.filter(f => (attr.dimensions[f.dimension] ?? 0) >= 54).map(f => `${f.label} (${attr.bands[f.dimension].toUpperCase()})`);
      const missing = allFactors.filter(f => (attr.dimensions[f.dimension] ?? 0) < 50).map(f => f.label);

      // Part 99 / TEST 28 & 29: High potential requires credible complementary foundations (>= 2 strong/moderate foundations and 1-2 fixable missing pieces)
      let band: RegionalLatentPotential['band'] = 'none';
      if (foundations.length >= 2 && missing.length >= 1 && missing.length <= 2) {
        band = 'high_potential';
      } else if (foundations.length >= 2 && missing.length === 0 && (!existing || existing.status === 'emerging')) {
        band = 'high_potential';
      } else if (foundations.length >= 1 && missing.length <= 2 && attr.dimensions.developmentCapacity >= 45) {
        band = 'emerging_potential';
      }

      if (band !== 'none') {
        const missingList = missing.length ? missing : [`Deeper ${prof.label.toLowerCase()} project scale`];
        list.push({
          regionId: r,
          sector,
          band,
          foundations: foundations.slice(0, 3),
          missingPieces: missingList.slice(0, 2),
          unlockSummary: `${v108Name(r)} has ${foundations.slice(0, 2).join(' + ')}; addressing ${missingList[0].toLowerCase()} would make it strongly competitive for ${prof.label.toLowerCase()}.`
        });
      }
    }

    list.sort((a, b) => (a.band === 'high_potential' ? -1 : 1) - (b.band === 'high_potential' ? -1 : 1) || a.sector.localeCompare(b.sector));
    out[r] = list.slice(0, 3);
  }
  return out;
}

export function computeRegionalInvestmentPull(
  attr: RegionalAttractivenessProfile,
  regClusters: RegionalEconomicCluster[]
): RegionalInvestmentPull {
  const bySector: Partial<Record<LRSector, InvestmentPullBand>> = {};
  const sectors: LRSector[] = ['manufacturing', 'mining', 'technology', 'research', 'logistics', 'energy', 'renewables', 'agriculture', 'trade', 'tourism'];
  let bestScore = 0;

  for (const s of sectors) {
    const prof = SECTOR_LOCATION_PROFILES[s];
    if (!prof) continue;
    if ((prof.hardRequirements.includes('coastal') && !attr.coastal) || (prof.hardRequirements.includes('mineral_base') && !attr.mineralBase)) {
      bySector[s] = 'LOW';
      continue;
    }
    let sum = 0, w = 0;
    [...prof.criticalFactors, ...prof.importantFactors].forEach(f => { sum += (attr.dimensions[f.dimension] ?? 40) * f.weight; w += f.weight; });
    const base = w > 0 ? sum / w : 40;
    const cl = regClusters.find(c => c.sector === s);
    const score = v108C(base + (cl ? cl.agglomerationBonus * 60 : 0) - Math.max(0, attr.dimensions.competitionPressure - 58) * 0.25, 0, 100);
    if (score > bestScore) bestScore = score;
    bySector[s] = v108PullBand(score);
  }

  return {
    regionId: attr.regionId,
    overall: v108PullBand(bestScore),
    bySector,
    drivers: attr.mainAdvantages.slice(0, 3),
    headwinds: attr.mainConstraints.slice(0, 2)
  };
}

export function evaluateLocationCandidate(
  i: EconomicGeographyInputs,
  r: string,
  sector: LRSector,
  opportunityType: RegionalLocationOpportunityType,
  attrByRegion: Record<string, RegionalAttractivenessProfile>,
  clusters: RegionalEconomicCluster[],
  spillovers: RegionalSpillover[],
  opts: { projectId?: string | null; projectType?: string | null; fixedRegionId?: string | null } = {}
): RegionalLocationCandidate {
  const attr = attrByRegion[r];
  const prof = SECTOR_LOCATION_PROFILES[sector] || SECTOR_LOCATION_PROFILES.manufacturing;
  const ev: RegionalGeographyEvidence[] = [];

  // Hard physical / canonical requirements (Part 7 / TEST 4 / TEST 25)
  let eligible = true;
  let ineligibleReason: string | null = null;
  if (opts.fixedRegionId && opts.fixedRegionId !== r) {
    eligible = false;
    ineligibleReason = `Canonically bound to ${v108Name(opts.fixedRegionId)}.`;
  } else if (prof.hardRequirements.includes('coastal') && !attr.coastal) {
    eligible = false;
    ineligibleReason = `${v108Name(r)} is landlocked and lacks coastal port/maritime gateway access.`;
  } else if (opts.projectType && /port|desal|maritime|subsea_cable|hydrogen_terminal/i.test(opts.projectType) && !attr.coastal) {
    eligible = false;
    ineligibleReason = `${v108Name(r)} is inland and cannot host coastal maritime/desalination infrastructure.`;
  } else if (prof.hardRequirements.includes('mineral_base') && !attr.mineralBase) {
    eligible = false;
    ineligibleReason = `${v108Name(r)} lacks a viable mineral resource base for mining expansion.`;
  } else if (prof.hardRequirements.includes('water_access') && attr.dimensions.waterReadiness < 22) {
    eligible = false;
    ineligibleReason = `${v108Name(r)} lacks minimum water security required for this activity.`;
  }

  let weighted = 0, wTotal = 0, critDeficit = 0;
  const missingEnablers: string[] = [];
  for (const f of prof.criticalFactors) {
    const val = attr.dimensions[f.dimension] ?? 40;
    weighted += val * f.weight;
    wTotal += f.weight;
    if (val >= 58) ev.push(v108Ev('national_systems', `${r}:${f.dimension}`, 'infrastructure', `${f.label}: ${attr.bands[f.dimension].toUpperCase()}`, val / 100, [r]));
    if (f.minScore && val < f.minScore) {
      critDeficit += (f.minScore - val) * 0.55;
      missingEnablers.push(f.label);
    } else if (val < 46) {
      missingEnablers.push(f.label);
    }
  }
  for (const f of [...prof.importantFactors, ...prof.minorFactors]) {
    const val = attr.dimensions[f.dimension] ?? 40;
    weighted += val * f.weight;
    wTotal += f.weight;
  }

  const baseScore = wTotal > 0 ? weighted / wTotal : 40;
  const cl = clusters.find(c => c.regionId === r && c.sector === sector);
  const agglomPoints = cl ? cl.agglomerationBonus * 65 : 0;
  const inboundSpill = spillovers.filter(s => s.toRegionId === r && s.sector === sector).reduce((a, s) => a + s.effectWeight * 22, 0);
  const congestionDrag = Math.max(0, attr.dimensions.competitionPressure - 52) * 0.28 * prof.concentrationSensitivity;
  const concDrag = Math.max(0, attr.dimensions.concentrationRisk - 56) * 0.22 * prof.concentrationSensitivity;

  // V10.10: Regional workforce depth & pressure as bounded suitability factor when workforce state is provided (Part 22-23, TEST 23)
  let workforceMod = 0;
  if (i.workforce?.regions?.[r]?.domains) {
    const wfDomainMap: Record<string, string> = {
      manufacturing: 'industrial', mining: 'resources', energy: 'energy', renewables: 'energy',
      technology: 'digital', research: 'research', logistics: 'logistics', trade: 'logistics',
      agriculture: 'agriculture', finance: 'digital', tourism: 'logistics'
    };
    const wfDomKey = wfDomainMap[sector] || 'engineering';
    const regDom = i.workforce.regions[r].domains[wfDomKey];
    const natDom = i.workforce.domains?.[wfDomKey];
    if (regDom) {
      const depthVal = typeof regDom.depthScore === 'number' ? regDom.depthScore : ({ limited: 24, developing: 44, established: 64, deep: 80, world_class: 92 }[regDom.depth as string] ?? 52);
      const pressPenalty = regDom.pressure === 'critical' ? -5 : regDom.pressure === 'strained' ? -2.5 : regDom.pressure === 'surplus' ? 1.5 : 0;
      const natPenalty = natDom?.pressure === 'critical' ? -2 : 0;
      workforceMod = v108C(v108R((depthVal - 52) * 0.16 + pressPenalty + natPenalty, 1), -9, 9);
      if (regDom.depth === 'deep' || regDom.depth === 'world_class') {
        ev.push(v108Ev('industries', `${r}:wf_${wfDomKey}`, 'industry', `Regional ${wfDomKey} workforce: ${String(regDom.depth).toUpperCase()}`, depthVal / 100, [r]));
      } else if (regDom.depth === 'limited' || regDom.depth === 'developing') {
        missingEnablers.push(`${wfDomKey.charAt(0).toUpperCase() + wfDomKey.slice(1)} workforce depth (${regDom.depth})`);
      }
    }
  }

  const rawSuitability = eligible ? v108C(v108R(baseScore + agglomPoints + Math.min(8, inboundSpill) + workforceMod - critDeficit - congestionDrag - concDrag, 1), 5, 98) : 8;
  const suitabilityBand = v108SuitBand(rawSuitability, eligible);

  const immScore = baseScore + agglomPoints * 1.15 - critDeficit;
  const immediateReturnBand: RegionalLocationCandidate['immediateReturnBand'] =
    !eligible ? 'low' : immScore >= 76 ? 'very_high' : immScore >= 60 ? 'high' : immScore >= 42 ? 'moderate' : 'low';

  const growthScore = (attr.dimensions.developmentCapacity * 0.4 + attr.dimensions.energyReadiness * 0.3 + attr.dimensions.researchAccess * 0.3) + (100 - attr.dimensions.competitionPressure) * 0.2;
  const longTermGrowthBand: RegionalLocationCandidate['longTermGrowthBand'] =
    !eligible ? 'low' : growthScore >= 76 ? 'very_high' : growthScore >= 58 ? 'high' : growthScore >= 40 ? 'moderate' : 'low';

  const isHeavyConcentrated = attr.dimensions.concentrationRisk >= 58 || (cl && (cl.status === 'dominant' || cl.status === 'strong') && attr.dimensions.competitionPressure >= 55);
  const isDiversifying = !isHeavyConcentrated && attr.dimensions.concentrationRisk <= 44 && attr.dimensions.resilience >= 55 && rawSuitability >= 42;
  const resilienceEffectBand: RegionalLocationCandidate['resilienceEffectBand'] =
    isHeavyConcentrated ? 'reduces_resilience' : isDiversifying && rawSuitability >= 56 ? 'major_diversification' : isDiversifying ? 'improves_resilience' : 'neutral';
  const concentrationEffectBand: RegionalLocationCandidate['concentrationEffectBand'] =
    isHeavyConcentrated ? 'increases_concentration' : isDiversifying ? 'reduces_concentration' : 'neutral';

  const netAvg = (attr.dimensions.freightAccess + attr.dimensions.energyReadiness + attr.dimensions.tradeAccess) / 3;
  const networkFitBand: RegionalLocationCandidate['networkFitBand'] =
    netAvg >= 74 ? 'excellent' : netAvg >= 58 ? 'strong' : netAvg >= 40 ? 'adequate' : 'poor';

  // V10.7 National Priority alignment
  let priorityAlignmentBand: RegionalLocationCandidate['priorityAlignmentBand'] = 'neutral';
  const activePriorities = i.priorities?.active || [];
  for (const p of activePriorities) {
    const def = NATIONAL_PRIORITY_BY_ID[p.definitionId];
    const touchesRegion = p.relevantRegionIds.includes(r) || (p.definitionId === 'regional_rebalancing' && isDiversifying) || (p.definitionId === 'economic_diversification' && isDiversifying) || (p.definitionId === 'supply_chain_security' && isDiversifying);
    const touchesSector = (def?.industries || []).includes(sector as StrategicIndustryKind) || (p.definitionId === 'energy_resilience' && (sector === 'energy' || sector === 'renewables')) || (p.definitionId === 'freight_modernization' && (sector === 'logistics' || sector === 'trade')) || (p.definitionId === 'water_security' && sector === 'agriculture') || (p.definitionId === 'technology_competitiveness' && (sector === 'technology' || sector === 'research')) || (p.definitionId === 'industrial_capacity' && sector === 'manufacturing') || p.definitionId === 'regional_rebalancing' || p.definitionId === 'economic_diversification';
    if (touchesRegion && touchesSector) {
      priorityAlignmentBand = p.urgency === 'critical' || p.urgency === 'urgent' ? 'strong' : 'supporting';
      ev.push(v108Ev('national_priorities', p.definitionId, 'priority', `Supports active national priority: ${p.label}`, 0.75, [r]));
      break;
    }
  }

  // GI3 Strategy alignment (never mutates GI3)
  let strategyAlignmentBand: RegionalLocationCandidate['strategyAlignmentBand'] = 'neutral';
  if (i.strategy) {
    const stText = `${i.strategy.label} ${i.strategy.text}`.toLowerCase();
    const wantsDiversify = /second|diversif|outside|alternative|rebalanc|resilien/i.test(stText);
    const inTargetRegions = i.strategy.regionIds.includes(r);
    const inTargetSectors = i.strategy.sectors.includes(sector) || stText.includes(sector);
    if (wantsDiversify && isHeavyConcentrated) {
      strategyAlignmentBand = 'conflict';
    } else if ((wantsDiversify && isDiversifying && (inTargetRegions || i.strategy.regionIds.length === 0 || !i.strategy.regionIds.every(x => x === r))) || (inTargetRegions && inTargetSectors)) {
      strategyAlignmentBand = 'strong';
    } else if (inTargetRegions || inTargetSectors || (wantsDiversify && isDiversifying)) {
      strategyAlignmentBand = 'supporting';
    }
  }

  // Regional Factions support (Part 31, Part 91-92 / TEST 26 & 27: stakeholder support is separate from physical suitability)
  let factionSupportBand: RegionalLocationCandidate['factionSupportBand'] = 'supportive';
  const regFacMock = (i.factions as any)?.byRegion?.[r];
  if (regFacMock && typeof regFacMock.support === 'number') {
    const sup = regFacMock.support;
    const fric = regFacMock.friction ?? 20;
    factionSupportBand = fric >= 55 && sup < 45 ? 'opposed' : fric >= 45 && sup >= 45 ? 'mixed' : sup >= 75 && fric <= 25 ? 'strong_support' : 'supportive';
  } else if (i.factions?.factions) {
    const activeFactions = Object.values(i.factions.factions).filter((f: any) => f.status === 'active' && (f.activeRegions || []).includes(r));
    let proWeight = 0, conWeight = 0;
    for (const f of activeFactions) {
      const def = RF_DEF_BY_ID[f.id];
      if (!def) continue;
      const inf = (f.influenceByRegion?.[r] || 25) / 50;
      const pType = opts.projectType || (sector === 'manufacturing' ? 'advanced_manufacturing' : sector === 'mining' ? 'mining_expansion' : sector === 'technology' ? 'data_center' : 'infrastructure');
      const stance = i.lr ? rfProjectStance(def, pType, r, i.lr) : (def.opposedSectors.includes(sector) ? 'opposes' : def.supportedSectors.includes(sector) ? 'strongly_supports' : 'neutral');
      if (stance === 'opposes' || def.opposedSectors.includes(sector) || def.opposedInfrastructure.includes(pType)) conWeight += inf * 1.4;
      else if (stance === 'strongly_supports' || stance === 'supports' || def.supportedSectors.includes(sector)) proWeight += inf;
    }
    if (conWeight > proWeight + 0.4) factionSupportBand = 'opposed';
    else if (conWeight > 0.3 && proWeight > 0.3) factionSupportBand = 'mixed';
    else if (proWeight >= 1.2 && conWeight === 0) factionSupportBand = 'strong_support';
    else factionSupportBand = 'supportive';
  }

  // Rival pressure (Fog of War safe: uses only public controller and public projects in region)
  const ctrl = i.controllers[r];
  const rivalControlled = Boolean(ctrl && ctrl !== i.viewerId);
  const rivalPressureBand: RegionalLocationCandidate['rivalPressureBand'] = rivalControlled ? 'high' : 'low';

  const spilloverBeneficiaries = spillovers.filter(s => s.fromRegionId === r).map(s => s.toRegionId).slice(0, 3);
  const headline = !eligible
    ? `${v108Name(r)}: Ineligible (${ineligibleReason})`
    : isHeavyConcentrated
      ? `${v108Name(r)}: Highest immediate ${prof.label.toLowerCase()} synergy, but increases concentration`
      : isDiversifying
        ? `${v108Name(r)}: Strong diversification candidate — builds a resilient second center`
        : `${v108Name(r)}: ${suitabilityBand.toUpperCase()} fit for ${prof.label.toLowerCase()}`;

  const rationale = !eligible
    ? ineligibleReason!
    : `Backed by ${attr.mainAdvantages.slice(0, 2).join(' and ').toLowerCase()}${cl ? ` plus an ${cl.status} ${sector} cluster` : ''}. Main constraint: ${attr.mainConstraints[0]?.toLowerCase() || 'none'}.`;

  const bestFor = isHeavyConcentrated
    ? 'Immediate output & existing cluster leverage'
    : isDiversifying
      ? 'Geographic diversification & national resilience'
      : attr.dimensions.tradeAccess >= 68
        ? 'Export & gateway reach'
        : 'Balanced regional growth';

  return {
    regionId: r,
    opportunityType,
    sector,
    projectId: opts.projectId || null,
    eligible,
    ineligibleReason,
    suitabilityBand,
    suitabilityScore: rawSuitability,
    immediateReturnBand,
    longTermGrowthBand,
    resilienceEffectBand,
    concentrationEffectBand,
    networkFitBand,
    priorityAlignmentBand,
    strategyAlignmentBand,
    factionSupportBand,
    rivalPressureBand,
    mainAdvantages: attr.mainAdvantages.slice(0, 3),
    mainConstraints: attr.mainConstraints.slice(0, 2),
    missingEnablers: missingEnablers.slice(0, 2),
    spilloverBeneficiaries,
    regionalCase: { headline, rationale, bestFor },
    evidence: ev
  };
}

export function evaluateOpportunityCompetition(
  i: EconomicGeographyInputs,
  spec: {
    id: string;
    opportunityType: RegionalLocationOpportunityType;
    sector: LRSector;
    label: string;
    projectType?: string | null;
    megaprojectId?: string | null;
    scarceSite: boolean;
    fixedRegionId?: string | null;
  },
  attrByRegion: Record<string, RegionalAttractivenessProfile>,
  clusters: RegionalEconomicCluster[],
  spillovers: RegionalSpillover[]
): RegionalInvestmentCompetition | null {
  const allEvaluated = V108_REGIONS.map(r =>
    evaluateLocationCandidate(i, r, spec.sector, spec.opportunityType, attrByRegion, clusters, spillovers, {
      projectType: spec.projectType || null,
      fixedRegionId: spec.fixedRegionId || null
    })
  ).sort((a, b) => (Number(b.eligible) - Number(a.eligible)) || (b.suitabilityScore - a.suitabilityScore) || a.regionId.localeCompare(b.regionId));

  // Shortlist: only credible eligible candidates (suitabilityScore >= 40), bounded to V108_LIMITS.shortlistMax (4)
  const credible = allEvaluated.filter(c => c.eligible && c.suitabilityScore >= 40).slice(0, V108_LIMITS.shortlistMax);

  // Part 27 / TEST 13, 14, 25: Only create a competition when at least 2 credible candidate regions exist!
  if (credible.length < V108_LIMITS.shortlistMin) return null;

  const leader = credible[0];
  const challenger = credible[1];
  const resAlt = [...credible].sort((a, b) => {
    const rRank = { major_diversification: 3, improves_resilience: 2, neutral: 1, reduces_resilience: 0 };
    return (rRank[b.resilienceEffectBand] - rRank[a.resilienceEffectBand]) || (b.suitabilityScore - a.suitabilityScore);
  })[0] || challenger;

  // Multi-perspective picks (Part 68-70 / TEST 30 & 31)
  const econPick = [...credible].sort((a, b) => {
    const immRank = { very_high: 4, high: 3, moderate: 2, low: 1 };
    return (immRank[b.immediateReturnBand] - immRank[a.immediateReturnBand]) || (b.suitabilityScore - a.suitabilityScore);
  })[0];

  const natPick = [...credible].sort((a, b) => {
    const pRank = { strong: 3, supporting: 2, neutral: 1, conflict: 0 };
    const rRank = { major_diversification: 3, improves_resilience: 2, neutral: 1, reduces_resilience: 0 };
    return (pRank[b.priorityAlignmentBand] * 12 + rRank[b.resilienceEffectBand] * 10 + b.suitabilityScore)
         - (pRank[a.priorityAlignmentBand] * 12 + rRank[a.resilienceEffectBand] * 10 + a.suitabilityScore);
  })[0];

  const stratPick = [...credible].sort((a, b) => {
    const sRank = { strong: 3, supporting: 2, neutral: 1, conflict: -2 };
    const ownBonusA = i.controllers[a.regionId] === i.viewerId ? 16 : a.rivalPressureBand === 'high' ? -18 : 0;
    const ownBonusB = i.controllers[b.regionId] === i.viewerId ? 16 : b.rivalPressureBand === 'high' ? -18 : 0;
    return (sRank[b.strategyAlignmentBand] * 14 + ownBonusB + b.suitabilityScore)
         - (sRank[a.strategyAlignmentBand] * 14 + ownBonusA + a.suitabilityScore);
  })[0];

  const compPick = [...credible].sort((a, b) => {
    const ownA = i.controllers[a.regionId] === i.viewerId ? 20 : a.rivalPressureBand === 'high' ? -22 : 4;
    const ownB = i.controllers[b.regionId] === i.viewerId ? 20 : b.rivalPressureBand === 'high' ? -22 : 4;
    return (ownB + b.suitabilityScore) - (ownA + a.suitabilityScore);
  })[0];

  const selectionConsequences: RegionalInvestmentCompetition['selectionConsequences'] = {};
  for (const c of credible) {
    const missedOthers = credible.filter(x => x.regionId !== c.regionId).map(x => x.regionId).join(', ');
    selectionConsequences[c.regionId] = {
      winnerEffect: `${v108Name(c.regionId)} strengthens its ${SECTOR_LOCATION_PROFILES[spec.sector].label.toLowerCase()} position (${c.immediateReturnBand.replace('_', ' ')} immediate return).`,
      missedEffect: `${missedOthers} miss this opportunity but suffer no penalty or economic loss to existing industries.`,
      nationalEffect: c.concentrationEffectBand === 'increases_concentration'
        ? `Increases geographic concentration in ${v108Name(c.regionId)}.`
        : c.concentrationEffectBand === 'reduces_concentration'
          ? `Improves national geographic diversification and resilience via ${v108Name(c.regionId)}.`
          : `Maintains balanced regional capacity across the network.`
    };
  }

  return {
    id: spec.id,
    opportunityType: spec.opportunityType,
    sector: spec.sector,
    label: spec.label,
    projectType: spec.projectType || null,
    megaprojectId: spec.megaprojectId || null,
    scarceSite: spec.scarceSite,
    candidates: credible,
    allEvaluated,
    leadingRegionId: leader.regionId,
    challengerRegionId: challenger.regionId,
    resilienceAlternativeRegionId: resAlt.regionId,
    perspectives: {
      economicFit: { regionId: econPick.regionId, reason: `${v108Name(econPick.regionId)} offers the strongest immediate output (${econPick.mainAdvantages[0] || 'established base'}).` },
      nationalFit: { regionId: natPick.regionId, reason: `${v108Name(natPick.regionId)} best combines national priority alignment and system balance.` },
      strategyFit: { regionId: stratPick.regionId, reason: i.controllers[leader.regionId] && i.controllers[leader.regionId] !== i.viewerId && stratPick.regionId !== leader.regionId
        ? `${v108Name(stratPick.regionId)} advances your position without reinforcing rival-controlled ${v108Name(leader.regionId)}.`
        : `${v108Name(stratPick.regionId)} best matches your strategic geography and control.` },
      resilienceFit: { regionId: resAlt.regionId, reason: `${v108Name(resAlt.regionId)} reduces single-region dependence (${resAlt.resilienceEffectBand.replace(/_/g, ' ')}).` },
      competitiveFit: { regionId: compPick.regionId, reason: i.controllers[compPick.regionId] === i.viewerId
        ? `You control ${v108Name(compPick.regionId)}, capturing the direct regional benefit.`
        : `Avoids handing direct regional control advantages to a rival.` }
    },
    keyTradeoff: leader.regionId !== resAlt.regionId
      ? `${v108Name(leader.regionId)} maximizes immediate cluster output, whereas ${v108Name(resAlt.regionId)} builds geographic diversification and resilience.`
      : `${v108Name(leader.regionId)} leads on output against rising challenger ${v108Name(challenger.regionId)}.`,
    selectionConsequences
  };
}

export function deriveActiveCompetitions(
  i: EconomicGeographyInputs,
  attrByRegion: Record<string, RegionalAttractivenessProfile>,
  clusters: RegionalEconomicCluster[],
  spillovers: RegionalSpillover[]
): RegionalInvestmentCompetition[] {
  const specs: Array<Parameters<typeof evaluateOpportunityCompetition>[1]> = [
    { id: 'comp:manufacturing_hub', opportunityType: 'industry_expansion', sector: 'manufacturing', label: 'Advanced Manufacturing Expansion', projectType: 'advanced_manufacturing', scarceSite: false },
    { id: 'comp:resource_export_gateway', opportunityType: 'trade_gateway_investment', sector: 'trade', label: 'Resource & Maritime Export Gateway', projectType: 'automated_port', scarceSite: false },
    { id: 'comp:technology_compute_hub', opportunityType: 'technology_investment', sector: 'technology', label: 'Technology & AI Compute Hub', projectType: 'data_center', scarceSite: true },
    { id: 'comp:research_commercialization', opportunityType: 'research_investment', sector: 'research', label: 'Research & Innovation Precinct', projectType: 'research_campus', scarceSite: false },
    { id: 'comp:clean_energy_anchor', opportunityType: 'energy_investment', sector: 'energy', label: 'Clean Energy & Grid Storage Hub', projectType: 'renewable_grid', scarceSite: false },
    { id: 'comp:intermodal_logistics_hub', opportunityType: 'logistics_investment', sector: 'logistics', label: 'National Intermodal Freight Hub', projectType: 'freight_rail_upgrade', scarceSite: false },
    { id: 'comp:mining_expansion', opportunityType: 'industry_expansion', sector: 'mining', label: 'Strategic Mineral & Resource Base', projectType: 'mining_expansion', scarceSite: false }
  ];

  // Add V10.3 megaproject stage site competitions ONLY when a stage genuinely spans multiple candidate regions (Part 60 / TEST 24 & 25)
  const mpPrograms = Object.values(i.megaprojects?.programs || {});
  for (const prog of mpPrograms) {
    const def = MEGAPROJECT_DEF_BY_KIND[prog.kind];
    if (!def) continue;
    const stage = def.stages.find((s: any) => prog.stages.find((ps: any) => (ps.stageId || ps.id) === s.id)?.status !== 'completed') || def.stages[0];
    if (!stage) continue;
    const reqRegs = stage.requiredRegionIds || [];
    const fixedRegionId = reqRegs.length === 1 ? reqRegs[0] : null;
    const kindStr = String(prog.kind);
    const sector: LRSector = /ai|compute|digital|tech/.test(kindStr) ? 'technology' : /energy|solar|grid|clean/.test(kindStr) ? 'energy' : /water|agri/.test(kindStr) ? 'agriculture' : /export|port|northern/.test(kindStr) ? 'trade' : 'logistics';
    specs.push({
      id: `comp:mp:${prog.kind}:${stage.id}`,
      opportunityType: 'megaproject_stage',
      sector,
      label: `${def.title} — ${stage.title}`,
      megaprojectId: prog.id,
      scarceSite: true,
      fixedRegionId
    });
  }

  const out: RegionalInvestmentCompetition[] = [];
  for (const sp of specs) {
    const c = evaluateOpportunityCompetition(i, sp, attrByRegion, clusters, spillovers);
    if (c) out.push(c);
    if (out.length >= V108_LIMITS.competitions) break;
  }
  return out;
}

export function derivePriorityGeography(
  i: EconomicGeographyInputs,
  attrByRegion: Record<string, RegionalAttractivenessProfile>
): Record<string, PriorityGeographicAnalysis> {
  const out: Record<string, PriorityGeographicAnalysis> = {};
  const list = [...(i.priorities?.active || []), ...(i.priorities?.emerging ? [i.priorities.emerging] : [])];

  for (const p of list) {
    const pid = p.definitionId;
    const scored = V108_REGIONS.map(r => {
      const d = attrByRegion[r].dimensions;
      let leverage = 45;
      let reason = 'Supports national capacity';
      if (pid === 'energy_resilience') {
        leverage = v108R((100 - d.energyReadiness) * 0.45 + d.infrastructureReadiness * 0.30 + d.resilience * 0.25);
        reason = d.energyReadiness < 50 ? `Relieves grid strain in ${v108Name(r)}` : `Expands firm clean energy backup in ${v108Name(r)}`;
      } else if (pid === 'water_security') {
        leverage = v108R((100 - d.waterReadiness) * 0.50 + d.developmentCapacity * 0.25 + d.resilience * 0.25);
        reason = `Improves water security and drought resilience in ${v108Name(r)}`;
      } else if (pid === 'freight_modernization' || pid === 'supply_chain_security') {
        leverage = v108R(d.freightAccess * 0.35 + d.supplierAccess * 0.35 + (100 - d.concentrationRisk) * 0.30);
        reason = `Strengthens alternative freight/supplier corridors through ${v108Name(r)}`;
      } else if (pid === 'economic_diversification' || pid === 'regional_rebalancing') {
        leverage = v108R((100 - d.concentrationRisk) * 0.45 + d.developmentCapacity * 0.30 + d.energyReadiness * 0.25);
        reason = `Builds a credible secondary growth center in ${v108Name(r)}`;
      } else if (pid === 'technology_competitiveness') {
        leverage = v108R(d.digitalReadiness * 0.40 + d.researchAccess * 0.35 + d.energyReadiness * 0.25);
        reason = `Combines research, digital and power readiness in ${v108Name(r)}`;
      } else if (pid === 'industrial_capacity') {
        leverage = v108R(d.industrialDepth * 0.40 + d.energyReadiness * 0.30 + d.freightAccess * 0.30);
        reason = `Expands industrial production capacity in ${v108Name(r)}`;
      } else {
        leverage = v108R(d.tradeAccess * 0.45 + d.freightAccess * 0.35 + d.resourceAccess * 0.20);
        reason = `Expands export and gateway throughput in ${v108Name(r)}`;
      }
      if (p.relevantRegionIds.includes(r)) leverage += 10;
      return { regionId: r, reason, score: v108C(leverage, 10, 98), resScore: v108R(d.resilience * 0.55 + (100 - d.concentrationRisk) * 0.45) };
    }).sort((a, b) => b.score - a.score || a.regionId.localeCompare(b.regionId));

    const fastest = scored[0] || null;
    const bestRes = [...scored].sort((a, b) => b.resScore - a.resScore || b.score - a.score)[0] || null;
    const whoBenefitsByRegion: PriorityGeographicAnalysis['whoBenefitsByRegion'] = {};
    V108_REGIONS.forEach(r => {
      const sc = scored.find(x => x.regionId === r)?.score || 40;
      const ctrl = i.controllers[r] || null;
      whoBenefitsByRegion[r] = {
        controller: ctrl,
        benefitBand: sc >= 66 ? 'HIGH' : sc >= 48 ? 'MODERATE' : 'LOW',
        note: ctrl ? `Controlled by ${ctrl}` : 'Uncontrolled region'
      };
    });

    out[pid] = {
      priorityId: pid,
      label: p.label,
      mostAffectedRegions: p.relevantRegionIds.length ? p.relevantRegionIds : scored.slice(0, 3).map(x => x.regionId),
      highestLeverageRegions: scored.slice(0, 3).map(({ regionId, reason, score }) => ({ regionId, reason, score })),
      fastestImpactRegion: fastest ? { regionId: fastest.regionId, reason: fastest.reason } : null,
      bestLongTermResilienceRegion: bestRes ? { regionId: bestRes.regionId, reason: `Maximizes long-term resilience and diversification in ${v108Name(bestRes.regionId)}` } : null,
      whoBenefitsByRegion
    };
  }
  return out;
}

export function computeEconomicGeography(
  i: EconomicGeographyInputs,
  prevPersisted?: EconomicGeographyPersisted | null
): {
  state: EconomicGeographyState;
  persisted: EconomicGeographyPersisted;
  events: EconomicGeographyDerivedEvent[];
} {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const prev = prevPersisted ? sanitizeEconomicGeographyPersisted(prevPersisted) || createEmptyEconomicGeographyPersisted() : createEmptyEconomicGeographyPersisted();
  const fresh = prev.initializedTurn === null;
  const baseMem = fresh ? createEmptyEconomicGeographyMemory() : i.turn > prev.current.lastTurn ? prev.current : prev.base;

  const { profiles: attrByRegion } = computeRegionalAttractiveness(i);
  const distances = computeEconomicDistances(i, attrByRegion);
  const clusterRes = deriveRegionalClusters(i, attrByRegion, baseMem, fresh);
  const roleRes = deriveRegionalStrategicRoles(i, attrByRegion, clusterRes.clusters, baseMem, fresh);
  const complementarities = computeRegionalComplementarities(i, attrByRegion, roleRes.rolesByRegion, distances);
  const spillovers = computeRegionalSpillovers(clusterRes.clusters, distances, attrByRegion);
  const latentByRegion = computeRegionalLatentPotential(attrByRegion, clusterRes.clusters);
  const competitions = deriveActiveCompetitions(i, attrByRegion, clusterRes.clusters, spillovers);
  const priorityGeography = derivePriorityGeography(i, attrByRegion);

  const events: EconomicGeographyDerivedEvent[] = [...clusterRes.events, ...roleRes.events];
  const newHistory: EconomicGeographyHistoryEntry[] = [...clusterRes.historyEntries, ...roleRes.historyEntries];

  // Track competition lead changes & newly emerged competitions
  const competitionLeads: Record<string, string> = {};
  for (const comp of competitions) {
    if (!comp.leadingRegionId) continue;
    competitionLeads[comp.id] = comp.leadingRegionId;
    const prevLead = baseMem.competitionLeads[comp.id];
    if (!fresh) {
      if (!prevLead) {
        const summary = `Regional competition opened for ${comp.label}: ${v108Name(comp.leadingRegionId)} leads ahead of ${v108Name(comp.challengerRegionId || '')}.`;
        newHistory.push({ id: `egh:${i.turn}:ce:${comp.id}`, turn: i.turn, kind: 'competition_emerged', regionId: comp.leadingRegionId, secondaryRegionId: comp.challengerRegionId, sector: comp.sector, summary });
        events.push({ id: `egde:${i.turn}:ce:${comp.id}`, turn: i.turn, kind: 'regional_competition_emerged', regionIds: [comp.leadingRegionId, ...(comp.challengerRegionId ? [comp.challengerRegionId] : [])], sector: comp.sector, text: summary, significance: 'meaningful' });
      } else if (prevLead !== comp.leadingRegionId) {
        const summary = `${v108Name(comp.leadingRegionId)} overtook ${v108Name(prevLead)} as the leading candidate for ${comp.label}.`;
        newHistory.push({ id: `egh:${i.turn}:lc:${comp.id}`, turn: i.turn, kind: 'lead_changed', regionId: comp.leadingRegionId, secondaryRegionId: prevLead, sector: comp.sector, summary });
        events.push({ id: `egde:${i.turn}:lc:${comp.id}`, turn: i.turn, kind: 'regional_investment_lead_changed', regionIds: [comp.leadingRegionId, prevLead], sector: comp.sector, text: summary, significance: 'major' });
      }
    }
  }

  // Track newly completed/active projects as major location selections
  const nowActiveIds = i.projects.filter(p => v108Fn(p.status)).map(p => p.id).sort();
  const selectedLocations = [...baseMem.selectedLocations];
  if (!fresh) {
    const newlyBuilt = i.projects.filter(p => v108Fn(p.status) && !baseMem.activeProjectIds.includes(p.id) && p.regionId);
    for (const p of newlyBuilt) {
      const r = p.regionId!;
      const sector: LRSector = (LR_PROJECT_PROFILE[p.projectType]?.sectors?.[0]) || 'infrastructure';
      const altRegs = V108_REGIONS.filter(x => x !== r).slice(0, 2);
      selectedLocations.push({ turn: i.turn, projectId: p.id, regionId: r, sector, alternativeRegions: altRegs });
      const summary = `${p.title} located in ${v108Name(r)} (${LR_SECTOR_LABEL[sector] || sector}).`;
      newHistory.push({ id: `egh:${i.turn}:ls:${p.id}`, turn: i.turn, kind: 'location_selected', regionId: r, sector, summary });
      events.push({ id: `egde:${i.turn}:ls:${p.id}`, turn: i.turn, kind: 'major_investment_location_selected', regionIds: [r], sector, text: summary, significance: 'meaningful' });
    }
  }

  // National concentration & multi-center analysis (Part 24-25 / TEST 10 & 11)
  const regionWeights = V108_REGIONS.map(r => {
    const d = attrByRegion[r].dimensions;
    const clBonus = clusterRes.clusters.filter(c => c.regionId === r).reduce((s, c) => s + c.strength * 0.35, 0);
    const activeCount = i.projects.filter(p => p.regionId === r && v108Fn(p.status)).length;
    const lrSectors = (Object.values(i.lr?.regions?.[r]?.sectors || {}) as any[]).reduce((a: number, b: any) => a + Math.max(0, Number(b || 0)), 0);
    return { r, w: Math.max(1, d.industrialDepth * 0.9 + lrSectors * 0.45 + clBonus + activeCount * 14) };
  }).sort((a, b) => b.w - a.w || a.r.localeCompare(b.r));

  const totalW = Math.max(1, regionWeights.reduce((s, x) => s + x.w, 0));
  const topRegionId = regionWeights[0]?.r || null;
  const topRegionShare = v108R((regionWeights[0]?.w || 0) / totalW, 3);
  const secondRegionId = regionWeights[1]?.r || null;
  const secondRegionShare = v108R((regionWeights[1]?.w || 0) / totalW, 3);
  const multiCenter = secondRegionShare >= V108_THRESHOLDS.secondCenterShare && topRegionShare < V108_THRESHOLDS.overconcentratedShare;
  const concBand: EconomicGeographyState['concentration']['band'] =
    topRegionShare >= V108_THRESHOLDS.overconcentratedShare ? 'overconcentrated' :
    topRegionShare >= V108_THRESHOLDS.concentratedShare && !multiCenter ? 'concentrated' :
    multiCenter ? 'balanced' : 'dispersed';

  const congestedRegions = V108_REGIONS.filter(r => attrByRegion[r].dimensions.competitionPressure >= 60 || attrByRegion[r].dimensions.concentrationRisk >= 64);

  if (!fresh && concBand !== baseMem.concentrationBand) {
    const rank = { dispersed: 0, balanced: 1, concentrated: 2, overconcentrated: 3 };
    if (rank[concBand] > rank[baseMem.concentrationBand] && topRegionId) {
      const summary = `National economic concentration rose to ${concBand.toUpperCase()} around ${v108Name(topRegionId)} (${Math.round(topRegionShare * 100)}% share).`;
      newHistory.push({ id: `egh:${i.turn}:ci:${topRegionId}`, turn: i.turn, kind: 'concentration_increased', regionId: topRegionId, summary });
      events.push({ id: `egde:${i.turn}:ci:${topRegionId}`, turn: i.turn, kind: 'regional_concentration_increased', regionIds: [topRegionId], sector: null, text: summary, significance: 'major' });
    } else if (rank[concBand] < rank[baseMem.concentrationBand] && secondRegionId) {
      const summary = `Geographic diversification improved (${concBand.toUpperCase()}) as ${v108Name(secondRegionId)} emerged as a second center alongside ${v108Name(topRegionId || '')}.`;
      newHistory.push({ id: `egh:${i.turn}:di:${secondRegionId}`, turn: i.turn, kind: 'diversification_improved', regionId: secondRegionId, secondaryRegionId: topRegionId, summary });
      events.push({ id: `egde:${i.turn}:di:${secondRegionId}`, turn: i.turn, kind: 'regional_diversification_improved', regionIds: [secondRegionId, ...(topRegionId ? [topRegionId] : [])], sector: null, text: summary, significance: 'major' });
    }
  }

  const regionsSummary: Record<string, EconomicGeographyRegionSummary> = {};
  for (const r of V108_REGIONS) {
    const regRoles = roleRes.rolesByRegion[r] || [];
    const regClusters = clusterRes.clusters.filter(c => c.regionId === r);
    const pull = computeRegionalInvestmentPull(attrByRegion[r], regClusters);
    const competingWith = Array.from(new Set(
      competitions.filter(c => c.candidates.some(x => x.regionId === r))
        .flatMap(c => c.candidates.map(x => x.regionId))
        .filter(x => x !== r)
    )).slice(0, 3);
    const compPeers = complementarities.filter(c => c.regionA === r || c.regionB === r).map(c => c.regionA === r ? c.regionB : c.regionA);
    regionsSummary[r] = {
      regionId: r,
      name: v108Name(r),
      roles: regRoles,
      primaryRole: regRoles[0] || null,
      attractiveness: attrByRegion[r],
      clusters: regClusters,
      pull,
      latentPotentials: latentByRegion[r] || [],
      competingWith,
      complementarities: Array.from(new Set(compPeers))
    };
  }

  const nextMem: EconomicGeographyMemory = {
    lastTurn: i.turn,
    clusters: clusterRes.memClusters,
    roles: roleRes.memRoles,
    competitionLeads,
    activeProjectIds: nowActiveIds.slice(-80),
    selectedLocations: selectedLocations.slice(-24),
    concentrationBand: concBand
  };

  const inputHash = economicGeographyInputHash(i);
  const unchangedSameTurn = !fresh && i.turn === prev.current.lastTurn && prev.inputHash === inputHash;
  const existingHistIds = new Set(prev.history.map(h => h.id));
  const dedupHistory = unchangedSameTurn ? [] : newHistory.filter(h => !existingHistIds.has(h.id));
  const outEvents = unchangedSameTurn ? [] : events.filter(ev => !existingHistIds.has(ev.id.replace(/^egde:/, 'egh:')));
  const mergedHistory = [...prev.history, ...dedupHistory].slice(-V108_LIMITS.history);
  const persisted: EconomicGeographyPersisted = {
    schemaVersion: '10.8',
    revision: unchangedSameTurn ? prev.revision : prev.revision + 1,
    initializedTurn: prev.initializedTurn ?? i.turn,
    base: baseMem,
    current: nextMem,
    history: mergedHistory,
    seq: prev.seq + outEvents.length,
    inputHash
  };

  const concSummary = multiCenter
    ? `Multi-center structure led by ${v108Name(topRegionId || 'VIC')} (${Math.round(topRegionShare * 100)}%) and ${v108Name(secondRegionId || 'SA')} (${Math.round(secondRegionShare * 100)}%).`
    : `Activity is ${concBand} around ${v108Name(topRegionId || 'VIC')} (${Math.round(topRegionShare * 100)}% share).`;

  const state: EconomicGeographyState = {
    schemaVersion: '10.8',
    revision: persisted.revision,
    turn: i.turn,
    regions: regionsSummary,
    clusters: clusterRes.clusters,
    complementarities,
    spillovers,
    distances,
    competitions,
    priorityGeography,
    concentration: {
      band: concBand,
      topRegionId,
      topRegionShare,
      secondRegionId,
      secondRegionShare,
      multiCenter,
      congestedRegions,
      summary: concSummary
    },
    history: mergedHistory,
    inputHash,
    computeMs: v108R((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0, 2)
  };

  return { state, persisted, events: outEvents };
}

// ---- Section 20AA Part 2B: Persistence, Validation, World Reaction, AI, Ranking, Guardian, What-If, Debrief, Fixture ----

export function v108SectorForProject(projectType: string): LRSector {
  const pt = (projectType || '').toLowerCase();
  if (/mine|mineral|lithium|rare_earth|resource|extraction/.test(pt)) return 'mining';
  if (/smelt|refin|manufactur|steel|factory|industrial|assembly|processing/.test(pt)) return 'manufacturing';
  if (/data_center|ai_compute|cyber|tech|digital|fiber|telecom|semiconductor|cloud/.test(pt)) return 'technology';
  if (/research|university|lab|biotech|science|innovation/.test(pt)) return 'research';
  if (/port|maritime|export_terminal|trade_gateway|shipping/.test(pt)) return 'trade';
  if (/rail|freight|intermodal|highway|corridor|logistics|bridge/.test(pt)) return 'logistics';
  if (/solar|wind|hydrogen|renewable|battery|pumped_hydro|clean_energy/.test(pt)) return 'renewables';
  if (/power|grid|energy|interconnector|transmission|gas|baseload/.test(pt)) return 'energy';
  if (/water|desal|irrigation|agri|food|murray|drought/.test(pt)) return 'agriculture';
  if (/tourism|visitor|cultural|reef|eco/.test(pt)) return 'tourism';
  if (/defen|naval|airbase|radar|northern_base/.test(pt)) return 'defense';
  if (/finance|bank|capital|exchange/.test(pt)) return 'finance';
  return 'infrastructure';
}

function v108AttrOverall(attr: RegionalAttractivenessProfile): number {
  const d = attr.dimensions;
  const pos = (
    d.resourceAccess + d.supplierAccess + d.marketAccess + d.freightAccess +
    d.tradeAccess + d.energyReadiness + d.waterReadiness + d.digitalReadiness +
    d.researchAccess + d.industrialDepth + d.infrastructureReadiness + d.resilience + d.developmentCapacity
  ) / 13;
  const pen = (d.competitionPressure * 0.08) + (d.concentrationRisk * 0.08);
  return v108R(v108C(pos - pen, 0, 100), 1);
}

function v108SanMem(raw: any): EconomicGeographyMemory {
  const m = createEmptyEconomicGeographyMemory();
  if (!raw || typeof raw !== 'object') return m;
  m.lastTurn = Number.isFinite(raw.lastTurn) ? Number(raw.lastTurn) : 0;
  m.concentrationBand = (['dispersed', 'balanced', 'concentrated', 'overconcentrated'] as const).includes(raw.concentrationBand)
    ? raw.concentrationBand
    : 'balanced';
  m.activeProjectIds = Array.isArray(raw.activeProjectIds)
    ? raw.activeProjectIds.filter((x: any) => typeof x === 'string').slice(-80)
    : [];
  m.selectedLocations = Array.isArray(raw.selectedLocations)
    ? raw.selectedLocations
        .filter((x: any) => x && typeof x.projectId === 'string' && V108_REGIONS.includes(x.regionId))
        .map((x: any) => ({
          turn: Number(x.turn) || 0,
          projectId: String(x.projectId),
          regionId: String(x.regionId),
          sector: (x.sector in SECTOR_LOCATION_PROFILES ? x.sector : 'infrastructure') as LRSector,
          alternativeRegions: Array.isArray(x.alternativeRegions)
            ? x.alternativeRegions.filter((r: any) => V108_REGIONS.includes(r)).slice(0, 4)
            : []
        }))
        .slice(-24)
    : [];
  Object.entries(raw.competitionLeads || {}).forEach(([k, v]) => {
    if (typeof v === 'string' && V108_REGIONS.includes(v as any)) m.competitionLeads[k] = v;
  });
  Object.entries(raw.clusters || {}).forEach(([k, c]: [string, any]) => {
    if (!c || typeof c !== 'object' || !V108_REGIONS.includes(c.regionId)) return;
    if (!(['emerging', 'established', 'strong', 'dominant'] as const).includes(c.status)) return;
    m.clusters[k] = {
      id: String(c.id || k),
      regionId: c.regionId,
      sector: (c.sector in SECTOR_LOCATION_PROFILES ? c.sector : 'manufacturing') as LRSector,
      status: c.status,
      startedTurn: Number(c.startedTurn) || 0,
      heldTurns: Number(c.heldTurns) || 0,
      lowTurns: Number(c.lowTurns) || 0,
      peakScore: Number(c.peakScore) || 0,
      lastScore: Number(c.lastScore) || 0
    };
  });
  Object.entries(raw.roles || {}).forEach(([r, rm]: [string, any]) => {
    if (!V108_REGIONS.includes(r as any) || !rm || typeof rm !== 'object') return;
    m.roles[r] = {
      regionId: r,
      primaryRole: rm.primaryRole && rm.primaryRole in REGIONAL_ROLE_LABEL ? (rm.primaryRole as RegionalStrategicRoleId) : null,
      sinceTurn: Number(rm.sinceTurn) || 0,
      candidateRole: rm.candidateRole && rm.candidateRole in REGIONAL_ROLE_LABEL ? (rm.candidateRole as RegionalStrategicRoleId) : null,
      candidateTurns: Number(rm.candidateTurns) || 0
    };
  });
  return m;
}

export function sanitizeEconomicGeographyPersisted(raw: unknown): EconomicGeographyPersisted | null {
  if (!raw || typeof raw !== 'object') return null;
  const r: any = raw;
  if (r.schemaVersion !== '10.8') return null;
  const validKinds: EconomicGeographyHistoryEntry['kind'][] = [
    'cluster_emerged', 'cluster_strengthened', 'cluster_weakened', 'role_changed',
    'competition_emerged', 'lead_changed', 'location_selected', 'concentration_increased', 'diversification_improved'
  ];
  return {
    schemaVersion: '10.8',
    revision: Number(r.revision) || 0,
    initializedTurn: Number.isFinite(r.initializedTurn) ? Number(r.initializedTurn) : null,
    base: v108SanMem(r.base),
    current: v108SanMem(r.current),
    history: (Array.isArray(r.history) ? r.history : [])
      .filter((h: any) => h && validKinds.includes(h.kind) && Number.isFinite(h.turn))
      .map((h: any) => ({
        id: String(h.id),
        turn: Number(h.turn),
        kind: h.kind,
        regionId: V108_REGIONS.includes(h.regionId) ? h.regionId : 'VIC',
        ...(h.secondaryRegionId && V108_REGIONS.includes(h.secondaryRegionId) ? { secondaryRegionId: h.secondaryRegionId } : {}),
        ...(h.sector ? { sector: h.sector } : {}),
        summary: String(h.summary || '').slice(0, 220)
      }))
      .slice(-V108_LIMITS.history),
    seq: Number(r.seq) || 0,
    inputHash: String(r.inputHash || '')
  };
}

export function validateEconomicGeographyState(s: EconomicGeographyState, p?: EconomicGeographyPersisted | null): string[] {
  const errs: string[] = [];
  if (s.schemaVersion !== '10.8') errs.push(`bad schemaVersion ${s.schemaVersion}`);
  const regKeys = Object.keys(s.regions);
  if (regKeys.length !== 8) errs.push(`expected 8 regions, got ${regKeys.length}`);
  for (const r of regKeys) {
    const rs = s.regions[r];
    if (rs.roles.length > V108_LIMITS.rolesPerRegion) errs.push(`roles exceeded for ${r}: ${rs.roles.length}`);
    if (rs.clusters.length > V108_LIMITS.clustersPerRegion) errs.push(`clusters exceeded for ${r}: ${rs.clusters.length}`);
  }
  if (s.clusters.length > V108_LIMITS.totalClusters) errs.push(`total clusters exceeded: ${s.clusters.length}`);
  for (const c of s.clusters) {
    if (c.agglomerationBonus < 0 || c.agglomerationBonus > V108_LIMITS.clusterBonusCap) {
      errs.push(`cluster bonus out of bounds for ${c.id}: ${c.agglomerationBonus}`);
    }
  }
  for (const sp of s.spillovers) {
    if (sp.fromRegionId === sp.toRegionId) errs.push(`self spillover on ${sp.fromRegionId}`);
    if (sp.effectWeight > V108_LIMITS.directSpilloverRatioCap) errs.push(`spillover exceeds cap: ${sp.effectWeight}`);
  }
  if (s.competitions.length > V108_LIMITS.activeCompetitions) errs.push(`active competitions exceeded: ${s.competitions.length}`);
  for (const comp of s.competitions) {
    if (comp.candidates.length > V108_LIMITS.candidatesPerCompetition) {
      errs.push(`candidates exceeded for ${comp.id}: ${comp.candidates.length}`);
    }
  }
  if (p && p.history.length > V108_LIMITS.history) errs.push(`history unbounded: ${p.history.length}`);
  return errs;
}

export function economicGeographyToWorldEvent(d: EconomicGeographyDerivedEvent, observers: string[], day = 0): StrategicWorldEvent {
  const primaryReg = d.regionIds[0] || 'AUS';
  return {
    id: d.id,
    turn: d.turn,
    day,
    sourceSystem: 'economic_geography',
    sourceEventId: d.id,
    actorId: null,
    teamId: null,
    kind: d.kind as SWRKind,
    subjectType: d.regionIds.length === 1 ? 'region' : 'nation',
    subjectId: primaryReg,
    magnitude: d.significance === 'major' ? 3 : 2,
    significance: d.significance,
    visibility: 'public',
    observers,
    evidence: [d.text.slice(0, 140)],
    before: {},
    after: {},
    delta: {},
    strategicMeaning: d.text,
    affectedDomains: ['economy', 'regions'],
    tags: [
      'economic_geography',
      ...d.regionIds.map(r => `region:${r}`),
      ...(d.sector ? [`sector:${d.sector}`] : [])
    ],
    layer: 'world',
    confidence: 'high',
    claimKind: 'inference',
    causedByEventId: null,
    contributingCauses: [],
    rootEventId: d.id,
    reactionDepth: 0,
    expiresTurn: d.turn + 4,
    dedupeKey: `eg:${d.kind}:${primaryReg}:${d.sector || 'all'}:${d.turn}`
  };
}

/** Contextual Actions: bounded location-fit ranking for already-legal candidates (never creates 8×N spam). */
export function economicGeographyActionAlignment(
  s: EconomicGeographyState | null,
  c: any,
  viewerId: string
): {
  score: number;
  regionalDevelopmentAlignment: number;
  clusterAlignment: number;
  diversificationAlignment: number;
  locationOpportunityAlignment: number;
  reason: string;
} | null {
  void viewerId;
  if (!s || !c) return null;
  const regionId = String(c.data?.region || c.regionId || c.requiredLocation || '');
  const projectType = String(c.projectType || c.data?.projectType || '');
  const sector = (c.sector || c.data?.sector || (projectType ? v108SectorForProject(projectType) : null)) as LRSector | null;
  if (!regionId || !s.regions[regionId]) return null;

  const reg = s.regions[regionId];
  let regionalDevelopmentAlignment = 0;
  let clusterAlignment = 0;
  let diversificationAlignment = 0;
  let locationOpportunityAlignment = 0;
  const reasons: string[] = [];

  // 1. Cluster alignment
  const cl = sector ? reg.clusters.find(x => x.sector === sector) : reg.clusters[0];
  if (cl) {
    clusterAlignment = cl.status === 'dominant' || cl.status === 'strong' ? 4 : cl.status === 'established' ? 3 : 2;
    reasons.push(`Reinforces ${regionId} ${cl.label}`);
  }

  // 2. Latent potential / development alignment
  const lat = sector ? reg.latentPotentials.find(x => x.sector === sector && x.band !== 'none') : reg.latentPotentials.find(x => x.band !== 'none');
  if (lat) {
    regionalDevelopmentAlignment = lat.band === 'high_potential' ? 4 : 2;
    reasons.push(`Unlocks ${regionId} latent ${lat.sector} potential`);
  }

  // 3. Diversification alignment
  if (s.concentration.band === 'concentrated' || s.concentration.band === 'overconcentrated') {
    if (regionId !== s.concentration.topRegionId) {
      diversificationAlignment = 3;
      reasons.push(`Diversifies national activity beyond ${s.concentration.topRegionId}`);
    } else if (s.concentration.congestedRegions.includes(regionId)) {
      diversificationAlignment = -2;
      reasons.push(`Adds congestion pressure in ${regionId}`);
    }
  }

  // 4. Active competition fit
  const comp = s.competitions.find(x =>
    (projectType && (x.projectType === projectType || x.id.includes(projectType))) ||
    (sector && x.sector === sector)
  );
  if (comp) {
    const cand = comp.candidates.find(x => x.regionId === regionId);
    if (cand) {
      if (comp.perspectives.economicFit.regionId === regionId || comp.perspectives.strategyFit.regionId === regionId) {
        locationOpportunityAlignment = 4;
        reasons.push(`Leading site for ${comp.label}`);
      } else if (cand.suitabilityBand === 'leading' || cand.suitabilityBand === 'strong') {
        locationOpportunityAlignment = 2;
        reasons.push(`Strong contender for ${comp.label}`);
      }
    }
  }

  const total = v108C(regionalDevelopmentAlignment + clusterAlignment + diversificationAlignment + locationOpportunityAlignment, -4, 9);
  if (total === 0 && !reasons.length) return null;
  return {
    score: v108R(total, 1),
    regionalDevelopmentAlignment,
    clusterAlignment,
    diversificationAlignment,
    locationOpportunityAlignment,
    reason: reasons.slice(0, 2).join(' · ') || `${regionId} location fit`
  };
}

/**
 * Rival AI location & regional competition modifier:
 * Bounded to <= +0.08 (+8% of total action utility) so cash, ROI, victory, risk, and strategy remain primary.
 * Uses only public regional state under Fog of War — never reads hidden player intentions.
 */
export function economicGeographyAiLocationScore(
  s: EconomicGeographyState | null,
  actorId: string,
  p: { projectType: string; regionId: string | null; scarceSite?: boolean },
  opts: {
    personality?: 'growth' | 'resilience' | 'aggressive' | 'balanced';
    fogOfWar?: boolean;
    controllers?: Record<string, string | null>;
    cash?: number;
  } = {}
): { factor: number; reason: string | null; strategicDenial: boolean } {
  if (!s || !p.regionId || !s.regions[p.regionId]) return { factor: 0, reason: null, strategicDenial: false };
  if (typeof opts.cash === 'number' && opts.cash < 15000) return { factor: 0, reason: null, strategicDenial: false };

  const reg = s.regions[p.regionId];
  const sector = v108SectorForProject(p.projectType);
  const personality = opts.personality || 'balanced';
  const controllers = opts.controllers || {};

  // Public structural fit (0..1)
  const attrNorm = v108C((v108AttrOverall(reg.attractiveness) - 40) / 50, 0, 1);
  const hasCluster = reg.clusters.some(c => c.sector === sector && (c.status === 'established' || c.status === 'strong' || c.status === 'dominant'));
  const hasLatent = reg.latentPotentials.some(l => l.sector === sector && l.band === 'high_potential');
  const isCongested = s.concentration.congestedRegions.includes(p.regionId);
  const isTopConc = s.concentration.topRegionId === p.regionId && (s.concentration.band === 'concentrated' || s.concentration.band === 'overconcentrated');

  // Public competition check (never uses hidden player queue/strategy)
  const comp = s.competitions.find(c => c.sector === sector || c.id.includes(p.projectType));
  const cand = comp?.candidates.find(c => c.regionId === p.regionId);
  const publicContested = Boolean(
    (p.scarceSite || (comp && comp.candidates.length >= 2 && comp.perspectives.economicFit.regionId === p.regionId)) &&
    controllers[p.regionId] !== actorId
  );

  let raw = attrNorm * 0.04;
  let reason = `${p.regionId} structural location fit`;
  let strategicDenial = false;

  if (personality === 'growth') {
    if (hasCluster) { raw += 0.03; reason = `${p.regionId} established ${sector} cluster (growth focus)`; }
    if (comp?.perspectives.economicFit.regionId === p.regionId) raw += 0.015;
  } else if (personality === 'resilience') {
    if (!isTopConc && !isCongested) { raw += 0.025; reason = `${p.regionId} diversifies corridor and avoids congestion`; }
    else { raw -= 0.02; }
    if (comp?.perspectives.resilienceFit.regionId === p.regionId) raw += 0.02;
  } else if (personality === 'aggressive') {
    if (publicContested && (cand?.suitabilityBand === 'leading' || cand?.suitabilityBand === 'strong' || p.scarceSite)) {
      raw += 0.03;
      strategicDenial = true;
      reason = `Contests high-value ${p.regionId} ${sector} position`;
    }
    if (hasCluster) raw += 0.015;
  } else {
    if (hasCluster) raw += 0.02;
    if (hasLatent) raw += 0.015;
    if (isCongested) raw -= 0.015;
  }

  const factor = v108R(v108C(raw, -0.04, V108_LIMITS.aiModifierCap), 3);
  return { factor, reason: factor !== 0 ? reason : null, strategicDenial };
}

/** Guardian warn-only advisor: warns when building in a constrained/over-concentrated region where a stronger alternative exists. */
export function economicGeographyGuardianWarning(
  s: EconomicGeographyState | null,
  regionId: string | null,
  sector?: LRSector
): { warn: boolean; text: string; alternativeRegionId: string | null } {
  if (!s || !regionId || !s.regions[regionId]) return { warn: false, text: '', alternativeRegionId: null };
  const reg = s.regions[regionId];
  const congested = s.concentration.congestedRegions.includes(regionId);
  const overConc = s.concentration.topRegionId === regionId && s.concentration.band === 'overconcentrated';
  const weakHeadroom = reg.attractiveness.dimensions.energyReadiness < 38 || reg.attractiveness.dimensions.freightAccess < 38;

  if (!congested && !overConc && !weakHeadroom) return { warn: false, text: '', alternativeRegionId: null };

  const comp = sector ? s.competitions.find(c => c.sector === sector) : s.competitions[0];
  const alt = comp?.candidates.find(c => c.regionId !== regionId && (c.suitabilityBand === 'leading' || c.suitabilityBand === 'strong'))?.regionId
    || Object.values(s.regions)
      .filter(r => r.regionId !== regionId && !s.concentration.congestedRegions.includes(r.regionId))
      .sort((a, b) => v108AttrOverall(b.attractiveness) - v108AttrOverall(a.attractiveness))[0]?.regionId
    || null;

  const issue = overConc
    ? `${regionId} already holds ${Math.round(s.concentration.topRegionShare * 100)}% of national activity and faces concentration exposure`
    : congested
      ? `${regionId} has high infrastructure congestion (${reg.attractiveness.mainConstraints[0] || 'tight headroom'})`
      : `${regionId} has constrained local headroom (${reg.attractiveness.mainConstraints[0] || 'capacity'})`;

  return {
    warn: true,
    alternativeRegionId: alt,
    text: `⚠ LOCATION CHECK (${regionId}): ${issue}.${alt ? ` ${alt} offers stronger headroom or diversification.` : ''} (Advisory only — you may still build in ${regionId}.)`
  };
}

/** Isolated What-If comparison: Region A vs Region B for a project/sector without mutating live state. */
export function economicGeographyWhatIfSiteComparison(
  i: EconomicGeographyInputs,
  RegionA: string,
  RegionB: string,
  opts: { projectType?: string; sector?: LRSector; label?: string } = {}
): {
  candA: RegionalLocationCandidate;
  candB: RegionalLocationCandidate;
  preferredEconomic: string;
  preferredResilience: string;
  preferredStrategy: string;
  lines: string[];
} {
  const snap = computeEconomicGeography(i, null).state;
  const sector: LRSector = opts.sector || (opts.projectType ? v108SectorForProject(opts.projectType) : 'manufacturing');
  const attrByRegion = Object.fromEntries(Object.values(snap.regions).map(r => [r.regionId, r.attractiveness]));

  const candA = evaluateLocationCandidate(i, RegionA, sector, 'industry_expansion', attrByRegion, snap.clusters, snap.spillovers, {
    projectType: opts.projectType || null
  });
  const candB = evaluateLocationCandidate(i, RegionB, sector, 'industry_expansion', attrByRegion, snap.clusters, snap.spillovers, {
    projectType: opts.projectType || null
  });

  const preferredEconomic = candA.suitabilityScore >= candB.suitabilityScore ? RegionA : RegionB;
  const resRank: Record<string, number> = { major_diversification: 3, improves_resilience: 2, neutral: 1, reduces_resilience: 0 };
  const preferredResilience =
    (resRank[candA.resilienceEffectBand] ?? 1) > (resRank[candB.resilienceEffectBand] ?? 1) ? RegionA :
    (resRank[candB.resilienceEffectBand] ?? 1) > (resRank[candA.resilienceEffectBand] ?? 1) ? RegionB :
    (snap.regions[RegionA]?.attractiveness.dimensions.resilience ?? 50) >= (snap.regions[RegionB]?.attractiveness.dimensions.resilience ?? 50) ? RegionA : RegionB;
  const preferredStrategy =
    candA.strategyAlignmentBand === 'strong' && candB.strategyAlignmentBand !== 'strong' ? RegionA :
    candB.strategyAlignmentBand === 'strong' && candA.strategyAlignmentBand !== 'strong' ? RegionB :
    preferredEconomic;

  const lines: string[] = [
    `${RegionA} (${candA.suitabilityBand.toUpperCase()}) — advantages: ${candA.mainAdvantages.slice(0, 2).join(', ') || 'baseline'} · constraints: ${candA.mainConstraints.slice(0, 2).join(', ') || 'none major'}`,
    `${RegionB} (${candB.suitabilityBand.toUpperCase()}) — advantages: ${candB.mainAdvantages.slice(0, 2).join(', ') || 'baseline'} · constraints: ${candB.mainConstraints.slice(0, 2).join(', ') || 'none major'}`,
    `Best economic fit: ${preferredEconomic} · Best resilience fit: ${preferredResilience} · Best strategy fit: ${preferredStrategy}`,
    `Selecting ${preferredEconomic} strengthens its ${sector} cluster; the non-selected region suffers no artificial penalty (only missed opportunity).`
  ];

  return { candA, candB, preferredEconomic, preferredResilience, preferredStrategy, lines };
}

/** What-If: what would make a region competitive for a given sector? */
export function economicGeographyWhatIfCompetitiveness(
  s: EconomicGeographyState,
  regionId: string,
  sector: LRSector
): { alreadyStrong: string[]; needsImprovement: string[]; mainBlocker: string; summary: string } {
  const reg = s.regions[regionId];
  const prof = SECTOR_LOCATION_PROFILES[sector] || SECTOR_LOCATION_PROFILES.manufacturing;
  if (!reg) {
    return { alreadyStrong: [], needsImprovement: ['Valid region required'], mainBlocker: 'Unknown region', summary: 'Unknown region.' };
  }
  const alreadyStrong: string[] = [];
  const needsImprovement: string[] = [];

  const allFactors = [...prof.criticalFactors, ...prof.importantFactors, ...prof.minorFactors];
  for (const f of allFactors) {
    if (f.weight < 0.08) continue;
    const val = reg.attractiveness.dimensions[f.dimension] ?? 50;
    if (val >= 58) alreadyStrong.push(f.label);
    else if (val < 52) needsImprovement.push(`${f.label} (currently ${reg.attractiveness.bands[f.dimension]})`);
  }

  if (prof.hardRequirements.includes('coastal') && !reg.attractiveness.coastal) {
    needsImprovement.unshift('coastal port access (inland geography constraint)');
  }
  if (prof.hardRequirements.includes('mineral_base') && !reg.attractiveness.mineralBase) {
    needsImprovement.unshift('natural mineral endowment');
  }

  const mainBlocker = needsImprovement[0] || reg.attractiveness.mainConstraints[0] || 'corridor capacity';
  const summary = needsImprovement.length
    ? `To make ${regionId} competitive for ${sector}, improve ${needsImprovement.slice(0, 2).join(' and ')}.`
    : `${regionId} already has strong foundations for ${sector} (${alreadyStrong.slice(0, 3).join(', ')}).`;

  return { alreadyStrong, needsImprovement, mainBlocker, summary };
}

/** Post-match Debrief summary for V10.8 Economic Geography. */
export function buildEconomicGeographyDebrief(
  s: EconomicGeographyState | null,
  p: EconomicGeographyPersisted | null
): { timeline: string[]; story: string[] } {
  if (!s) return { timeline: [], story: [] };
  const timeline = (p?.history || s.history)
    .slice(-10)
    .map(h => `Turn ${h.turn} — ${h.summary}`);

  const story: string[] = [];
  const domClusters = s.clusters.filter(c => c.status === 'dominant' || c.status === 'strong' || c.status === 'established');
  if (domClusters.length) {
    story.push(`Major economic clusters: ${domClusters.slice(0, 3).map(c => `${c.regionId} ${c.label} (${c.status})`).join(' • ')}`);
  } else {
    story.push(`Emerging clusters: ${s.clusters.slice(0, 2).map(c => `${c.regionId} ${c.label}`).join(' • ') || 'Balanced regional baseline'}`);
  }

  const rolesList = Object.values(s.regions)
    .filter(r => r.primaryRole)
    .slice(0, 4)
    .map(r => `${r.regionId}: ${r.primaryRole!.label}`);
  if (rolesList.length) story.push(`Regional specializations: ${rolesList.join(' · ')}`);

  if (s.complementarities.length) {
    const topComp = s.complementarities[0];
    story.push(`Strongest inter-regional corridor: ${topComp.regionA} ↔ ${topComp.regionB} (${topComp.chainLabel})`);
  }

  story.push(`National footprint: ${s.concentration.summary}`);
  const untapped = Object.values(s.regions)
    .flatMap(r => r.latentPotentials.filter(l => l.band === 'high_potential'))
    .slice(0, 2);
  if (untapped.length) {
    story.push(`Untapped regional potential: ${untapped.map(u => `${u.regionId} ${u.sector} (missing ${u.missingPieces[0] || 'enabler'})`).join(' · ')}`);
  }
  return { timeline, story };
}


// ---- Section 20AA Part 3: Game Intelligence, UI Components (PLAY / INTELLIGENCE / LAB), and 50 Self-Tests ----

export interface EconomicGeographyWorldView {
  state: EconomicGeographyState;
  persisted: EconomicGeographyPersisted | null;
  inputs: EconomicGeographyInputs;
  ctx: { nsInputs: NationalSystemsInputs | null; scInputs: IndustriesInputs | null };
  viewerId: string;
  names: Record<string, string>;
}

export type EconomicGeographyQueryTopic =
  | 'where_build'
  | 'why_better'
  | 'compare_regions'
  | 'region_strengths'
  | 'why_not_region'
  | 'competing_regions'
  | 'clusters_emerged'
  | 'why_cluster'
  | 'what_makes_competitive'
  | 'over_concentrated'
  | 'where_diversify'
  | 'region_complement'
  | 'corridor_links'
  | 'rival_contest'
  | 'priority_where'
  | 'whatif_site_compare'
  | 'whatif_corridor'
  | 'whatif_concentrate';

export interface EconomicGeographyQuery {
  topic: EconomicGeographyQueryTopic;
  regionA: string | null;
  regionB: string | null;
  sector: LRSector | null;
  projectType: string | null;
}

const V108_SECTOR_MATCH: Array<[RegExp, LRSector, string]> = [
  [/\bmanufactur\w*|\bfactory|\bindustrial\b/, 'manufacturing', 'advanced_manufacturing'],
  [/\bresearch\b|\bcampus\b|\buniversity\b|\blab\b/, 'research', 'research_campus'],
  [/\btech\w*|\bdata cent(er|re)\b|\bdigital\b|\bai\b|\bsemiconductor\b/, 'technology', 'data_center'],
  [/\bexport\b|\bport\b|\bterminal\b|\bshipping\b|\btrade\b/, 'trade', 'port_expansion'],
  [/\bmining\b|\bmineral\w*|\blithium\b|\biron\b|\bore\b|\brare earth\w*/, 'mining', 'critical_minerals_hub'],
  [/\brenewab\w*|\bsolar\b|\bwind\b|\bhydrogen\b|\bclean energy\b/, 'renewables', 'renewable_grid'],
  [/\benergy\b|\bgrid\b|\bpower\b/, 'energy', 'energy_grid_upgrade'],
  [/\bwater\b|\bdesal\w*|\bagricult\w*|\bfood\b|\birrigat\w*/, 'agriculture', 'water_pipeline'],
  [/\bfreight\b|\brail\b|\blogistics\b|\bcorridor\b/, 'logistics', 'freight_rail_upgrade'],
  [/\btouris\w*|\bvisitor\w*/, 'tourism', 'tourism_precinct'],
  [/\bdefen[cs]e\b|\bshipyard\b|\baerospace\b/, 'defense', 'defense_precinct']
];

export function v108ExtractRegions(q: string): string[] {
  const hits: Array<{ r: string; idx: number }> = [];
  const patterns: Array<[string, RegExp]> = [
    ['NSW', /\b(nsw|new south wales|sydney)\b/],
    ['VIC', /\b(vic|victoria|melbourne)\b/],
    ['QLD', /\b(qld|queensland|brisbane)\b/],
    ['WA', /\b(wa|western australia|perth|pilbara)\b/],
    ['SA', /\b(sa|south australia|adelaide)\b/],
    ['TAS', /\b(tas|tasmania|hobart)\b/],
    ['NT', /\b(nt|northern territory|darwin)\b/],
    ['ACT', /\b(act|canberra)\b/]
  ];
  for (const [r, re] of patterns) {
    const m = re.exec(q);
    if (m) hits.push({ r, idx: m.index });
  }
  return hits.sort((a, b) => a.idx - b.idx).map(h => h.r);
}

export function detectEconomicGeographyQuery(raw: string, gw: GIWorld): EconomicGeographyQuery | null {
  const v = (gw.national as any)?.geography as EconomicGeographyWorldView | undefined;
  if (!v) return null;
  const q = ` ${String(raw || '').toLowerCase().replace(/[’']/g, "'").replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const regs = v108ExtractRegions(q);
  const secHit = V108_SECTOR_MATCH.find(([re]) => re.test(q));
  const sector: LRSector | null = secHit ? secHit[1] : null;
  const projectType: string | null = secHit ? secHit[2] : null;

  const mk = (topic: EconomicGeographyQueryTopic, o: Partial<EconomicGeographyQuery> = {}): EconomicGeographyQuery => ({
    topic,
    regionA: regs[0] || null,
    regionB: regs[1] || null,
    sector,
    projectType,
    ...o
  });

  // Explicit What-If questions
  if (/\bwhat if i build\b.+\bin\s+\w+\s+instead of\s+\w+/.test(q) && regs.length >= 2) {
    return mk('whatif_site_compare', { regionA: regs[0], regionB: regs[1] });
  }
  if (/\bwhat if\b.+\b(corridor|rail|freight)\b.+\b(completes?|upgrades?|opens?)\b/.test(q)) {
    return mk('whatif_corridor');
  }
  if (/\bwhat if i concentrate\b|\bconcentrate my next\b/.test(q)) {
    return mk('whatif_concentrate', { regionA: regs[0] || 'VIC' });
  }

  // Core location & geography questions
  if (/\bwhere should i build\b|\bbest (region|location|place|site) (to build|for)\b/.test(q)) {
    return mk('where_build');
  }
  if (/\bwhy is\s+\w+\s+better than\s+\w+/.test(q) && regs.length >= 2) {
    return mk('why_better', { regionA: regs[0], regionB: regs[1] });
  }
  if (/\bcompare\b.+\band\b/.test(q) && regs.length >= 2) {
    return mk('compare_regions', { regionA: regs[0], regionB: regs[1] });
  }
  if (/\bwhat is\s+(nsw|vic|qld|wa|sa|tas|nt|act)\s+(best|good|strong) at\b|\bwhat are\s+(nsw|vic|qld|wa|sa|tas|nt|act)'?s?\s+strengths\b/.test(q) && regs.length >= 1) {
    return mk('region_strengths', { regionA: regs[0] });
  }
  if (/\bwhy (isn't|is not)\s+(nsw|vic|qld|wa|sa|tas|nt|act)\s+competitive\b/.test(q) && regs.length >= 1) {
    return mk('why_not_region', { regionA: regs[0] });
  }
  if (/\bwhich regions are competing\b|\bregional competition\b|\bcompeting for this\b/.test(q)) {
    return mk('competing_regions');
  }
  if (/\bwhat (economic )?clusters have emerged\b|\bwhich clusters\b|\bactive clusters\b/.test(q)) {
    return mk('clusters_emerged');
  }
  if (/\bwhy did\s+(nsw|vic|qld|wa|sa|tas|nt|act)\s+become\b.+\b(hub|cluster|center|centre|heartland)\b/.test(q) && regs.length >= 1) {
    return mk('why_cluster', { regionA: regs[0] });
  }
  if (/\bwhat would make\s+(nsw|vic|qld|wa|sa|tas|nt|act)\s+competitive\b/.test(q) && regs.length >= 1) {
    return mk('what_makes_competitive', { regionA: regs[0] });
  }
  if (/\bam i over[- ]?concentrat(ed|ing)\b|\btoo concentrated\b/.test(q)) {
    return mk('over_concentrated');
  }
  if (/\bwhere should i diversify\b|\bnext region to diversify\b/.test(q)) {
    return mk('where_diversify');
  }
  if (/\bhow do\s+\w+\s+and\s+\w+\s+complement\b|\bregional complementarity\b/.test(q)) {
    return mk('region_complement', { regionA: regs[0] || 'WA', regionB: regs[1] || 'VIC' });
  }
  if (/\bwhich corridor links\b|\beconomic distance between\b/.test(q)) {
    return mk('corridor_links', { regionA: regs[0] || 'WA', regionB: regs[1] || 'VIC' });
  }
  if (/\bwhich region is\s+\w+\s+likely to contest\b|\bwhere will\s+\w+\s+contest\b/.test(q)) {
    return mk('rival_contest');
  }
  if (/\bwhere does the national priority matter most\b|\bwhich region matters most for the (national )?priority\b/.test(q)) {
    return mk('priority_where');
  }
  return null;
}

export function composeEconomicGeographyAnswer(
  query: EconomicGeographyQuery,
  gw: GIWorld
): GIComposePart & { shape: GIAnswerShape } {
  const v = (gw.national as any)!.geography as EconomicGeographyWorldView;
  const s = v.state;
  const sections: GIAnswerSection[] = [];
  const say = (id: string, heading: string | null, claims: Array<GIClaim | null | false | '' | undefined>) => {
    const cs = claims.filter(Boolean) as GIClaim[];
    if (cs.length) sections.push({ id, heading, claims: cs });
  };
  const C = (t: string, k: LRClaim) => nsClaim(t, k);
  let title = 'Economic Geography & Regional Competition';
  let shape: GIAnswerShape = 'explanation';

  const sec: LRSector = query.sector || 'manufacturing';
  const comp = s.competitions.find(c => (query.sector && c.sector === query.sector) || (query.projectType && (c.projectType === query.projectType || c.id.includes(query.projectType)))) || s.competitions[0] || null;
  const firstPg = Object.values(s.priorityGeography)[0] || null;

  switch (query.topic) {
    case 'where_build':
    case 'competing_regions': {
      title = comp ? `Where to build: ${comp.label}` : `Regional competition for ${sec}`;
      shape = 'recommendation';
      if (comp) {
        const top = comp.candidates[0];
        const second = comp.candidates[1];
        say('f', 'Fact', [
          C(`Active location competition: ${comp.label} (${comp.candidates.map(c => `${c.regionId} [${c.suitabilityBand.toUpperCase()}]`).join(' • ')}).`, 'fact'),
          top ? C(`${top.regionId} advantages: ${top.mainAdvantages.slice(0, 3).join(', ')}.`, 'fact') : null
        ]);
        say('c', 'Calculated', [
          C(`Best economic fit: ${comp.perspectives.economicFit.regionId || '—'} · Best national priority fit: ${comp.perspectives.nationalFit.regionId || '—'} · Best strategy fit: ${comp.perspectives.strategyFit.regionId || '—'} · Best resilience fit: ${comp.perspectives.resilienceFit.regionId || '—'}.`, 'calculated'),
          second ? C(`Runner-up ${second.regionId}: advantages (${second.mainAdvantages.slice(0, 2).join(', ')}) vs constraints (${second.mainConstraints.slice(0, 2).join(', ')}).`, 'calculated') : null
        ]);
        say('i', 'Inference', [
          C(comp.keyTradeoff, 'inference'),
          C('Non-selected regions suffer no artificial penalty — only missed opportunity.', 'inference')
        ]);
        if (top) {
          const conseq = comp.selectionConsequences[top.regionId];
          say('p', 'Projection', [C(conseq ? `${conseq.winnerEffect} ${conseq.missedEffect}` : `Selecting ${top.regionId} will reinforce its ${comp.sector} cluster.`, 'projection')]);
        }
      } else {
        const ranked = Object.values(s.regions).sort((a, b) => v108AttrOverall(b.attractiveness) - v108AttrOverall(a.attractiveness)).slice(0, 3);
        say('f', 'Fact', ranked.map(r => C(`${r.regionId} (${r.pull.overall}): ${r.attractiveness.mainAdvantages.join(', ')}.`, 'fact')));
        say('c', 'Calculated', [C(`Top overall investment pull: ${ranked.map(r => `${r.regionId} (${r.pull.overall})`).join(', ')}.`, 'calculated')]);
        say('i', 'Inference', [C(`Choose ${ranked[0]?.regionId || 'VIC'} for immediate cluster synergy, or a secondary region to diversify corridor exposure.`, 'inference')]);
        say('p', 'Projection', [C(`Building in ${ranked[0]?.regionId || 'VIC'} strengthens its primary role (${ranked[0]?.primaryRole?.label || 'Hub'}).`, 'projection')]);
      }
      break;
    }

    case 'why_better':
    case 'compare_regions':
    case 'whatif_site_compare': {
      const rA = query.regionA || comp?.candidates[0]?.regionId || 'VIC';
      const rB = query.regionB || comp?.candidates[1]?.regionId || (rA === 'VIC' ? 'NSW' : 'VIC');
      const w = economicGeographyWhatIfSiteComparison(v.inputs, rA, rB, { sector: sec, projectType: query.projectType || undefined });
      title = `Location comparison: ${rA} vs ${rB} (${sec})`;
      shape = query.topic === 'whatif_site_compare' ? 'simulation' : 'comparison';
      say('f', 'Fact', [
        C(`${rA} suitability: ${w.candA.suitabilityBand.toUpperCase()} — advantages: ${w.candA.mainAdvantages.slice(0, 2).join(', ') || 'baseline'}.`, 'fact'),
        C(`${rB} suitability: ${w.candB.suitabilityBand.toUpperCase()} — advantages: ${w.candB.mainAdvantages.slice(0, 2).join(', ') || 'baseline'}.`, 'fact')
      ]);
      say('c', 'Calculated', [
        C(`Economic fit: ${w.preferredEconomic} · Resilience fit: ${w.preferredResilience} · Strategy fit: ${w.preferredStrategy}.`, 'calculated'),
        C(`Support & concentration: ${rA} faction support ${w.candA.factionSupportBand}, concentration ${w.candA.concentrationEffectBand} · ${rB} faction support ${w.candB.factionSupportBand}, concentration ${w.candB.concentrationEffectBand}.`, 'calculated')
      ]);
      say('i', 'Inference', [
        C(`${w.preferredEconomic} leads on structural suitability because of stronger ${w.candA.suitabilityScore >= w.candB.suitabilityScore ? w.candA.mainAdvantages[0] || 'foundations' : w.candB.mainAdvantages[0] || 'foundations'}.`, 'inference')
      ]);
      say('p', 'Projection', w.lines.slice(2).map(l => C(l, 'projection')));
      break;
    }

    case 'region_strengths': {
      const r = query.regionA || 'WA';
      const reg = s.regions[r] || s.regions.WA;
      title = `${reg.name} (${r}) — Economic Geography Profile`;
      shape = 'explanation';
      say('f', 'Fact', [
        C(`Strategic roles: ${reg.roles.map(x => `${x.label} (${x.rank})`).join(', ') || 'Developing region'}.`, 'fact'),
        C(`Active clusters: ${reg.clusters.map(c => `${c.label} (${c.status})`).join(', ') || 'none yet'}.`, 'fact')
      ]);
      say('c', 'Calculated', [
        C(`Overall investment pull: ${reg.pull.overall} · Main advantages: ${reg.attractiveness.mainAdvantages.join(', ')} · Main constraints: ${reg.attractiveness.mainConstraints.join(', ')}.`, 'calculated')
      ]);
      say('i', 'Inference', [
        C(`${r} is strongest where its natural or institutional foundations (${reg.attractiveness.mainAdvantages[0] || 'local capacity'}) align with corridor access.`, 'inference')
      ]);
      say('p', 'Projection', [
        reg.latentPotentials[0]
          ? C(`Unlocking ${reg.latentPotentials[0].missingPieces.join(' + ')} would elevate ${r}'s ${reg.latentPotentials[0].sector} potential.`, 'projection')
          : C(`Further corridor investment will deepen ${r}'s role as ${reg.primaryRole?.label || 'a regional hub'}.`, 'projection')
      ]);
      break;
    }

    case 'why_not_region':
    case 'what_makes_competitive': {
      const r = query.regionA || 'NT';
      const w = economicGeographyWhatIfCompetitiveness(s, r, sec);
      title = `What makes ${r} competitive for ${sec}`;
      shape = 'diagnosis';
      say('f', 'Fact', [
        C(`${r} already strong in: ${w.alreadyStrong.join(', ') || 'foundational baseline'}.`, 'fact'),
        C(`Needs improvement in: ${w.needsImprovement.join(', ') || 'none major'}.`, 'fact')
      ]);
      say('c', 'Calculated', [C(`Main blocker for ${sec} in ${r}: ${w.mainBlocker}.`, 'calculated')]);
      say('i', 'Inference', [C(w.summary, 'inference')]);
      say('p', 'Projection', [C(`Completing enabling infrastructure in ${r} would upgrade its ${sec} suitability band on subsequent turns.`, 'projection')]);
      break;
    }

    case 'clusters_emerged':
    case 'why_cluster': {
      title = query.regionA ? `Why ${query.regionA} developed its clusters` : 'Active Regional Economic Clusters';
      shape = 'explanation';
      const list = query.regionA ? s.clusters.filter(c => c.regionId === query.regionA) : s.clusters;
      say('f', 'Fact', list.length
        ? list.slice(0, 5).map(c => C(`${c.regionId} ${c.label} (${c.status.toUpperCase()}) — ${c.supportingProjects.length} projects, networks: ${c.supportingNetworks.join(', ') || 'local'}.`, 'fact'))
        : [C('No specialized regional cluster has crossed the multi-pillar threshold yet.', 'fact')]
      );
      say('c', 'Calculated', list.slice(0, 3).map(c => C(`${c.regionId} ${c.sector}: bounded agglomeration bonus +${Math.round(c.agglomerationBonus * 100)}% (cap 18%), congested=${c.congested ? 'YES' : 'NO'}.`, 'calculated')));
      say('i', 'Inference', [C('Clusters emerge only when sector output, active projects, infrastructure corridors, and capabilities reinforce one another in the same region.', 'inference')]);
      say('p', 'Projection', [C('Sustained corridor and capability support can advance emerging clusters to established or dominant status.', 'projection')]);
      break;
    }

    case 'over_concentrated':
    case 'where_diversify':
    case 'whatif_concentrate': {
      title = 'National Concentration & Diversification Geography';
      shape = 'diagnosis';
      const c = s.concentration;
      const alt = Object.values(s.regions)
        .filter(r => r.regionId !== c.topRegionId && !c.congestedRegions.includes(r.regionId))
        .sort((a, b) => v108AttrOverall(b.attractiveness) - v108AttrOverall(a.attractiveness))[0];
      say('f', 'Fact', [
        C(`Concentration status: ${c.band.toUpperCase()} — ${c.summary}`, 'fact'),
        C(`Congested regions: ${c.congestedRegions.join(', ') || 'none'}.`, 'fact')
      ]);
      say('c', 'Calculated', [
        C(`Top region share: ${c.topRegionId || '—'} (${Math.round(c.topRegionShare * 100)}%) · Second region: ${c.secondRegionId || '—'} (${Math.round(c.secondRegionShare * 100)}%) · Multi-center: ${c.multiCenter ? 'YES' : 'NO'}.`, 'calculated')
      ]);
      say('i', 'Inference', [
        C(c.band === 'overconcentrated' || c.band === 'concentrated'
          ? `Further stacking in ${c.topRegionId} faces diminishing returns and higher systemic cascade exposure.`
          : 'National activity is balanced across multiple regional centers.', 'inference')
      ]);
      say('p', 'Projection', [
        C(alt
          ? `Diversifying next into ${alt.regionId} (${alt.primaryRole?.label || alt.pull.overall}) would reduce single-region exposure and tap its ${alt.attractiveness.mainAdvantages[0] || 'headroom'}.`
          : 'Building across complementary second regions preserves corridor headroom.', 'projection')
      ]);
      break;
    }

    case 'region_complement':
    case 'corridor_links':
    case 'whatif_corridor': {
      const rA = query.regionA || 'WA';
      const rB = query.regionB || 'VIC';
      const pairComp = s.complementarities.find(c => (c.regionA === rA && c.regionB === rB) || (c.regionA === rB && c.regionB === rA)) || s.complementarities[0];
      const dist = s.distances.find(d => (d.fromRegionId === rA && d.toRegionId === rB) || (d.fromRegionId === rB && d.toRegionId === rA)) || s.distances[0];
      title = `Inter-regional link: ${rA} ↔ ${rB}`;
      shape = query.topic === 'whatif_corridor' ? 'simulation' : 'explanation';
      say('f', 'Fact', [
        dist ? C(`Economic distance ${dist.fromRegionId} ↔ ${dist.toRegionId}: ${dist.band.toUpperCase()} (${dist.hops} hops, best network ${dist.bestNetwork || 'freight'}${dist.bottlenecked ? ', bottlenecked' : ''}).`, 'fact') : null,
        pairComp ? C(`Complementarity: ${pairComp.regionA} (${pairComp.roleA}) ↔ ${pairComp.regionB} (${pairComp.roleB}) — ${pairComp.chainLabel} [${pairComp.strength.toUpperCase()}].`, 'fact') : C(`No strong specialized complementarity active between ${rA} and ${rB} yet.`, 'fact')
      ]);
      say('c', 'Calculated', [
        dist ? C(`Effective economic distance: ${dist.effectiveDistance} (primary network: ${dist.bestNetwork || 'freight'}).`, 'calculated') : null
      ]);
      say('i', 'Inference', [
        C(pairComp ? pairComp.explanation : 'Economic distance depends on freight, rail, port, energy, and digital corridor health — not map adjacency alone.', 'inference')
      ]);
      say('p', 'Projection', [
        C('Upgrading freight and interconnector corridors between complementary regions lowers effective economic distance and unlocks positive inter-regional spillovers.', 'projection')
      ]);
      break;
    }

    case 'rival_contest': {
      title = 'Rival Regional Competition Outlook (Public Signals)';
      shape = 'explanation';
      const hot = s.competitions.slice(0, 2);
      say('f', 'Fact', hot.length
        ? hot.map(c => C(`${c.label}: top public sites are ${c.candidates.slice(0, 2).map(x => `${x.regionId} (${x.suitabilityBand}, rival pressure ${x.rivalPressureBand})`).join(' and ')}.`, 'fact'))
        : [C('No scarce multi-region competition is currently contested.', 'fact')]
      );
      say('c', 'Calculated', [
        C(`Regions with highest observable investment pull: ${Object.values(s.regions).filter(r => r.pull.overall === 'HIGH' || r.pull.overall === 'VERY HIGH').map(r => r.regionId).join(', ') || 'VIC, NSW, WA'}.`, 'calculated')
      ]);
      say('i', 'Inference', [
        C('Under Fog of War, rival interest is inferred strictly from public regional control, visible projects, and structural attractiveness — never hidden rival plans.', 'inference')
      ]);
      say('p', 'Projection', [
        C('Growth-oriented rivals favor established clusters; resilience-oriented rivals favor diversified secondary hubs.', 'projection')
      ]);
      break;
    }

    case 'priority_where': {
      title = 'National Priority Geography — Where Action Matters Most';
      shape = 'explanation';
      const pg = firstPg;
      if (!pg) {
        say('f', 'Fact', [C('No active national priority currently requires regional siting.', 'fact')]);
      } else {
        say('f', 'Fact', [
          C(`${pg.label}: most affected regions are ${pg.mostAffectedRegions.join(', ') || '—'}.`, 'fact'),
          C(`Highest leverage regions: ${pg.highestLeverageRegions.map(h => h.regionId).join(', ') || '—'}.`, 'fact')
        ]);
        say('c', 'Calculated', [
          C(`Fastest impact: ${pg.fastestImpactRegion?.regionId || '—'} · Best long-term resilience: ${pg.bestLongTermResilienceRegion?.regionId || '—'}.`, 'calculated')
        ]);
        say('i', 'Inference', [C(pg.highestLeverageRegions[0]?.reason || `${pg.label} has differentiated regional leverage across Australia.`, 'inference')]);
        say('p', 'Projection', [C(`Investing in ${pg.highestLeverageRegions[0]?.regionId || pg.mostAffectedRegions[0] || 'the primary stress region'} delivers the highest direct improvement to ${pg.label}.`, 'projection')]);
      }
      break;
    }
  }

  return { title, sections, buttons: [], shape };
}

/** PLAY surface compact card: "WHERE SHOULD THIS GO?" when a meaningful multi-region choice exists. */
export const EconomicGeographyPlayCard: React.FC<{
  state: EconomicGeographyState | null;
  theme: any;
  onOpen: () => void;
  onAsk: (q: string) => void;
}> = ({ state, theme, onOpen, onAsk }) => {
  const comp = state?.competitions[0] || null;
  if (!comp || comp.candidates.length < 2) return null;
  const top3 = comp.candidates.slice(0, 3);
  const p = comp.perspectives;
  return (
    <section
      aria-label="Where should this go"
      className={`${theme.card} border border-emerald-700/70 rounded-lg px-3 py-2 text-xs flex flex-col gap-1`}
      data-testid="eg-play-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-bold uppercase tracking-wide text-emerald-300">Where should this go?</span>{' '}
          <button type="button" className="font-semibold underline" onClick={onOpen}>
            {comp.label}
          </button>
        </div>
        <div className="flex gap-2">
          <button type="button" className="underline opacity-85" onClick={onOpen} data-testid="eg-play-compare">
            Compare
          </button>
          <button
            type="button"
            className="underline opacity-85"
            onClick={() => onAsk(`Where should I build the next ${comp.sector} project?`)}
            data-testid="eg-play-why"
          >
            Why?
          </button>
          {top3.length >= 2 && (
            <button
              type="button"
              className="underline opacity-85"
              onClick={() => onAsk(`What if I build the ${comp.sector} project in ${top3[1].regionId} instead of ${top3[0].regionId}?`)}
              data-testid="eg-play-whatif"
            >
              What-If
            </button>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        {top3.map(c => (
          <span key={c.regionId}>
            <b>{c.regionId}</b> <span className="text-emerald-300">{c.suitabilityBand.toUpperCase()}</span>{' '}
            <span className="opacity-75">({c.mainAdvantages[0] || 'balanced'})</span>
          </span>
        ))}
      </div>
      <div className="opacity-75">
        Best for economy: <b>{p.economicFit.regionId || '—'}</b> · Best for national priority: <b>{p.nationalFit.regionId || '—'}</b> · Best for your strategy: <b>{p.strategyFit.regionId || '—'}</b> · Best for resilience: <b>{p.resilienceFit.regionId || '—'}</b>
      </div>
    </section>
  );
};

/** Region detail: concise economic geography role, investment pull, active clusters, and spillover corridors. */
export const RegionEconomicGeographyPanel: React.FC<{
  state: EconomicGeographyState | null;
  regionId: string;
  theme: any;
  onAsk?: (q: string) => void;
}> = ({ state, regionId, theme, onAsk }) => {
  const reg = state?.regions[regionId];
  if (!state || !reg) return null;
  const spill = state.spillovers.filter(s => s.fromRegionId === regionId || s.toRegionId === regionId).slice(0, 2);
  return (
    <section aria-label="Economic geography" className={`${theme.card} ${theme.border} border rounded-lg p-3 mt-3 text-xs`} data-testid="eg-region-panel">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-bold text-sm">🗺️ Economic Geography · {reg.primaryRole ? `${reg.primaryRole.label} (${reg.primaryRole.rank.toUpperCase()})` : 'Balanced Regional Economy'}</div>
        <span className="px-1.5 py-0.5 rounded border border-emerald-600/60 text-emerald-300 font-semibold">Pull: {reg.pull.overall}</span>
      </div>
      <div className="mt-1 opacity-85">
        <b>Advantages:</b> {reg.attractiveness.mainAdvantages.join(', ') || 'Balanced baseline'} · <b>Constraints:</b> {reg.attractiveness.mainConstraints.join(', ') || 'None major'}
      </div>
      {reg.clusters.length > 0 && (
        <div className="mt-1">
          <b>Clusters:</b> {reg.clusters.map(c => `${c.label} [${c.status.toUpperCase()}]`).join(' • ')}
        </div>
      )}
      {spill.length > 0 && (
        <div className="mt-1 opacity-80">
          <b>Spillovers:</b> {spill.map(sp => `${sp.fromRegionId}→${sp.toRegionId} (${sp.kind.replace(/_/g, ' ')})`).join(' · ')}
        </div>
      )}
      {onAsk && (
        <button type="button" className="underline mt-1" onClick={() => onAsk(`What is ${regionId} best at?`)}>
          Why is {reg.name} suited for this role?
        </button>
      )}
    </section>
  );
};

/** INTELLIGENCE › Economic Geography (11 views + interactive Region A vs Region B What-If). */
export const EconomicGeographyCenter: React.FC<{
  view: EconomicGeographyWorldView;
  theme: any;
  onAsk: (q: string) => void;
}> = ({ view, theme, onAsk }) => {
  const tabs = [
    'overview',
    'regional roles',
    'investment attractiveness',
    'active competitions',
    'economic clusters',
    'supply geography',
    'network geography',
    'regional complementarity',
    'concentration',
    'latent potential',
    'location history'
  ] as const;
  const [tab, setTab] = useState<typeof tabs[number]>('overview');
  const [regA, setRegA] = useState<string>('VIC');
  const [regB, setRegB] = useState<string>('NSW');
  const [wiSector, setWiSector] = useState<LRSector>('manufacturing');
  const [wiLines, setWiLines] = useState<string[] | null>(null);

  const s = view.state;
  const regions: EconomicGeographyRegionSummary[] = Object.values(s.regions);
  const pgList: PriorityGeographicAnalysis[] = Object.values(s.priorityGeography);

  return (
    <section
      aria-label="Economic Geography"
      className={`${theme.card} ${theme.border} border rounded-xl p-3 text-xs`}
      data-testid="eg-center"
    >
      <div className="font-bold text-sm">🗺️ Regional Competition & Economic Geography</div>
      <div className="opacity-70">
        Where you build matters — regions specialize, compete for scarce investment, form clusters, and complement each other across corridors.
      </div>
      <div className="flex flex-wrap gap-1 mt-2" role="tablist">
        {tabs.map(t => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`px-1.5 py-0.5 rounded border ${tab === t ? 'border-emerald-400 font-bold' : theme.border}`}
            data-testid={`eg-tab-${t.replace(/ /g, '-')}`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="mt-2" data-testid="eg-center-body">
        {tab === 'overview' && (
          <div data-testid="eg-overview" className="space-y-1">
            <div>
              <b>National Footprint:</b> {s.concentration.band.toUpperCase()} — {s.concentration.summary}
            </div>
            <div>
              <b>Active Clusters ({s.clusters.length}):</b>{' '}
              {s.clusters.slice(0, 5).map(c => `${c.regionId} ${c.label} (${c.status.toUpperCase()})`).join(' • ') || 'None yet'}
            </div>
            <div>
              <b>Active Site Competitions ({s.competitions.length}):</b>{' '}
              {s.competitions.map(c => `${c.label} [${c.candidates.map(x => x.regionId).join(' vs ')}]`).join(' • ') || 'None'}
            </div>
            {pgList[0] && (
              <div>
                <b>Priority Geography ({pgList[0].label}):</b> Stress in {pgList[0].mostAffectedRegions.join(', ') || '—'} · Highest leverage in{' '}
                <b>{pgList[0].highestLeverageRegions.map(h => h.regionId).join(', ') || '—'}</b>
              </div>
            )}
          </div>
        )}

        {tab === 'regional roles' && (
          <div data-testid="eg-roles" className="space-y-1">
            {regions.map(r => (
              <div key={r.regionId}>
                <b>{r.regionId} ({r.name}):</b>{' '}
                {r.roles.length
                  ? r.roles.map(ro => `${ro.label} [${ro.rank.toUpperCase()}]`).join(' • ')
                  : 'Balanced Regional Economy'}{' '}
                <span className="opacity-70">— Pull: {r.pull.overall}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'investment attractiveness' && (
          <div data-testid="eg-attractiveness" className="space-y-1">
            {regions.map(r => {
              const bestSectors = (Object.entries(r.pull.bySector) as Array<[LRSector, InvestmentPullBand]>)
                .filter(([, b]) => b === 'VERY HIGH' || b === 'HIGH')
                .map(([sec]) => sec)
                .slice(0, 3);
              return (
                <div key={r.regionId}>
                  <b>{r.regionId}</b> <span className="text-emerald-300">{r.pull.overall}</span> · Best sectors:{' '}
                  <b>{bestSectors.join(', ') || 'infrastructure'}</b> · Advantages: {r.attractiveness.mainAdvantages.join(', ')} · Constraints:{' '}
                  <span className="opacity-80">{r.attractiveness.mainConstraints.join(', ')}</span>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'active competitions' && (
          <div data-testid="eg-competitions" className="space-y-2">
            {s.competitions.length ? (
              s.competitions.map(comp => (
                <div key={comp.id} className="border-b border-slate-700/50 pb-1.5">
                  <div className="font-semibold">
                    {comp.label.toUpperCase()} <span className="opacity-70">({comp.opportunityType} · {comp.sector})</span>
                  </div>
                  <div className="opacity-80">{comp.keyTradeoff}</div>
                  {comp.candidates.map(c => (
                    <div key={c.regionId} className="mt-0.5">
                      <b>{c.regionId}</b> [{c.suitabilityBand.toUpperCase()}] — Advantages: {c.mainAdvantages.slice(0, 2).join(', ') || 'baseline'} · Constraints:{' '}
                      {c.mainConstraints.slice(0, 2).join(', ') || 'none'} · Support: {c.factionSupportBand} · Strategy: {c.strategyAlignmentBand}
                    </div>
                  ))}
                  <div className="opacity-75 mt-0.5">
                    Perspectives — Economic: <b>{comp.perspectives.economicFit.regionId}</b> · Priority: <b>{comp.perspectives.nationalFit.regionId || '—'}</b> · Strategy:{' '}
                    <b>{comp.perspectives.strategyFit.regionId}</b> · Resilience: <b>{comp.perspectives.resilienceFit.regionId}</b>
                  </div>
                </div>
              ))
            ) : (
              <div className="opacity-70">No multi-region investment competitions active right now.</div>
            )}
          </div>
        )}

        {tab === 'economic clusters' && (
          <div data-testid="eg-clusters" className="space-y-1">
            {s.clusters.length ? (
              s.clusters.map(c => (
                <div key={c.id}>
                  <b>{c.regionId} — {c.label}</b> [{c.status.toUpperCase()}] · {c.supportingProjects.length} projects · Networks: {c.supportingNetworks.join(', ') || 'local'} · Congested:{' '}
                  {c.congested ? 'YES' : 'NO'}
                  <div className="opacity-75">{c.summary}</div>
                </div>
              ))
            ) : (
              <div className="opacity-70">No specialized clusters have emerged yet.</div>
            )}
          </div>
        )}

        {tab === 'supply geography' && (
          <div data-testid="eg-supply" className="space-y-1">
            {regions.map(r => (
              <div key={r.regionId}>
                <b>{r.regionId}:</b> Supplier access <b>{r.attractiveness.bands.supplierAccess.toUpperCase()}</b> · Market access{' '}
                <b>{r.attractiveness.bands.marketAccess.toUpperCase()}</b> · Trade access{' '}
                <b>{r.attractiveness.bands.tradeAccess.toUpperCase()}</b>
              </div>
            ))}
          </div>
        )}

        {tab === 'network geography' && (
          <div data-testid="eg-network" className="space-y-1">
            {s.distances.slice(0, 10).map(d => (
              <div key={`${d.fromRegionId}-${d.toRegionId}`}>
                <b>{d.fromRegionId} ↔ {d.toRegionId}:</b> {d.band.toUpperCase()} ({d.hops} hop{d.hops > 1 ? 's' : ''}) · Best network:{' '}
                {d.bestNetwork || 'freight'} {d.bottlenecked ? <span className="text-amber-300">· BOTTLENECKED</span> : null}
              </div>
            ))}
          </div>
        )}

        {tab === 'regional complementarity' && (
          <div data-testid="eg-complementarity" className="space-y-1">
            {s.complementarities.map(c => (
              <div key={c.id}>
                <b>{c.regionA} ({c.roleA}) ↔ {c.regionB} ({c.roleB}):</b> {c.chainLabel} [{c.strength.toUpperCase()}]{' '}
                <span className="opacity-75">— {c.explanation}</span>
              </div>
            ))}
            {s.spillovers.slice(0, 4).map(sp => (
              <div key={sp.id} className="opacity-80">
                Spillover {sp.fromRegionId} → {sp.toRegionId} ({sp.kind.replace(/_/g, ' ')}): {sp.explanation}
              </div>
            ))}
          </div>
        )}

        {tab === 'concentration' && (
          <div data-testid="eg-concentration" className="space-y-1">
            <div>
              Status: <b>{s.concentration.band.toUpperCase()}</b> — {s.concentration.summary}
            </div>
            <div>
              Top region: <b>{s.concentration.topRegionId || '—'}</b> ({Math.round(s.concentration.topRegionShare * 100)}%) · Second region:{' '}
              <b>{s.concentration.secondRegionId || '—'}</b> ({Math.round(s.concentration.secondRegionShare * 100)}%) · Multi-center:{' '}
              <b>{s.concentration.multiCenter ? 'YES' : 'NO'}</b>
            </div>
            <div>Congested corridors/regions: <b>{s.concentration.congestedRegions.join(', ') || 'None'}</b></div>
          </div>
        )}

        {tab === 'latent potential' && (
          <div data-testid="eg-latent" className="space-y-1">
            {regions.flatMap(r => r.latentPotentials.filter(l => l.band !== 'none')).length ? (
              regions.flatMap(r => r.latentPotentials.filter(l => l.band !== 'none')).map(l => (
                <div key={`${l.regionId}-${l.sector}`}>
                  <b>{l.regionId} ({l.sector.toUpperCase()} — {l.band.toUpperCase()}):</b> Foundations: {l.foundations.join(', ')} · Missing:{' '}
                  <span className="text-amber-300">{l.missingPieces.join(', ')}</span>
                </div>
              ))
            ) : (
              <div className="opacity-70">No latent multi-foundation potential waiting on a single enabler.</div>
            )}
          </div>
        )}

        {tab === 'location history' && (
          <div data-testid="eg-history" className="space-y-1">
            {s.history.length ? (
              [...s.history].reverse().slice(0, 14).map(h => (
                <div key={h.id}>
                  Turn {h.turn} [{h.regionId}] — {h.summary}
                </div>
              ))
            ) : (
              <div className="opacity-70">No geographic transitions recorded yet.</div>
            )}
          </div>
        )}
      </div>

      <div className="mt-2 border-t pt-2" data-testid="eg-whatif">
        <div className="font-semibold">What-If Site Comparison (isolated — live game unchanged)</div>
        <div className="flex flex-wrap gap-1.5 items-center mt-1">
          <select aria-label="Region A" className="bg-transparent border rounded px-1" value={regA} onChange={e => setRegA(e.target.value)} data-testid="eg-whatif-rega">
            {V108_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <span>vs</span>
          <select aria-label="Region B" className="bg-transparent border rounded px-1" value={regB} onChange={e => setRegB(e.target.value)} data-testid="eg-whatif-regb">
            {V108_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <select aria-label="Sector" className="bg-transparent border rounded px-1" value={wiSector} onChange={e => setWiSector(e.target.value as LRSector)} data-testid="eg-whatif-sector">
            {(Object.keys(SECTOR_LOCATION_PROFILES) as LRSector[]).map(sec => <option key={sec} value={sec}>{sec}</option>)}
          </select>
          <button
            type="button"
            className={`px-2 py-0.5 rounded border ${theme.border}`}
            onClick={() => setWiLines(economicGeographyWhatIfSiteComparison(view.inputs, regA, regB, { sector: wiSector }).lines)}
            data-testid="eg-whatif-run"
          >
            Compare Sites
          </button>
        </div>
        {wiLines && (
          <div className="mt-1 space-y-0.5" data-testid="eg-whatif-result">
            {wiLines.map(l => <div key={l}>{l}</div>)}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mt-2">
        {[
          'Where should I build the next manufacturing plant?',
          'What economic clusters have emerged?',
          'Am I over-concentrating in one region?',
          'How do WA and VIC complement each other?'
        ].map(q => (
          <button key={q} type="button" className="underline opacity-80" onClick={() => onAsk(q)}>
            {q}
          </button>
        ))}
      </div>
    </section>
  );
};

/** LAB › V10.8 Economic Geography Inspector (17 diagnostic tabs; raw scores & thresholds are LAB-only). */
export const EconomicGeographyInspector: React.FC<{
  state: EconomicGeographyState | null;
  persisted: EconomicGeographyPersisted | null;
  theme: any;
  enabled: boolean;
  diag: { recomputes: number; lastReason: string; lastMs: number; eventsEmitted: number; lastEvents: string[] };
}> = ({ state, persisted, theme, enabled, diag }) => {
  const [open, setOpen] = useState(false);
  const tabs = [
    'attractiveness',
    'sector profiles',
    'location candidates',
    'active competitions',
    'clusters',
    'strategic roles',
    'complementarity',
    'economic distance',
    'spillovers',
    'latent potential',
    'concentration',
    'priority geography',
    'ai weights',
    'world reaction',
    'history',
    'performance',
    'self tests'
  ];
  const [tab, setTab] = useState(tabs[0]);
  const [tests, setTests] = useState<V9SelfTestResult[] | null>(null);
  const s = state;
  const v = s ? validateEconomicGeographyState(s, persisted) : [];

  return (
    <section className={`${theme.card} ${theme.border} border rounded-xl p-3 text-xs mt-3`} data-testid="eg-inspector">
      <div className="flex items-center gap-2">
        <span className="font-bold">🗺️ V10.8 Economic Geography Inspector</span>
        <button type="button" className="underline" onClick={() => setOpen(o => !o)} data-testid="eg-inspector-toggle">
          {open ? 'Hide' : 'Show'}
        </button>
        <span className="opacity-70">
          {enabled
            ? `rev ${s?.revision ?? 0} · ${s?.clusters.length ?? 0} clusters · ${s?.competitions.length ?? 0} competitions · validation ${v.length ? v.join('; ') : 'OK'}`
            : 'disabled'}
        </span>
      </div>
      {open && (
        <>
          <div className="flex flex-wrap gap-1 mt-2">
            {tabs.map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-1.5 py-0.5 rounded border ${tab === t ? 'border-emerald-400 font-bold' : theme.border}`}
                data-testid={`eg-lab-tab-${t.replace(/ /g, '-')}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="mt-2 font-mono whitespace-pre-wrap break-words" data-testid="eg-inspector-body">
            {!s ? (
              'Not computed (Economic Geography disabled).'
            ) : (
              <>
                {tab === 'attractiveness' &&
                  (Object.values(s.regions) as EconomicGeographyRegionSummary[]).map(r => (
                    <div key={r.regionId}>
                      {r.regionId}: score {v108AttrOverall(r.attractiveness)} ({r.pull.overall}) · coastal {String(r.attractiveness.coastal)} · mineral {String(r.attractiveness.mineralBase)} · research {String(r.attractiveness.researchBase)} · adv [{r.attractiveness.mainAdvantages.join(', ')}] · con [{r.attractiveness.mainConstraints.join(', ')}]
                    </div>
                  ))}
                {tab === 'sector profiles' &&
                  Object.values(SECTOR_LOCATION_PROFILES).map(p => (
                    <div key={p.sector}>
                      {p.sector}: reqs=[{p.hardRequirements.join(',')}] crit={JSON.stringify(p.criticalFactors.map(f => `${f.dimension}:${f.weight}`))}
                    </div>
                  ))}
                {tab === 'location candidates' &&
                  s.competitions.flatMap(c =>
                    c.candidates.map(cand => (
                      <div key={`${c.id}:${cand.regionId}`}>
                        {c.id} [{cand.regionId}]: score {cand.suitabilityScore} ({cand.suitabilityBand}) · res {cand.resilienceEffectBand} · support {cand.factionSupportBand} · rival {cand.rivalPressureBand}
                      </div>
                    ))
                  )}
                {tab === 'active competitions' &&
                  s.competitions.map(c => (
                    <div key={c.id}>
                      {c.id} ({c.sector}): {c.candidates.map(x => `${x.regionId}:${x.suitabilityScore}`).join(', ')} · perspectives {JSON.stringify(c.perspectives)}
                    </div>
                  ))}
                {tab === 'clusters' &&
                  s.clusters.map(c => (
                    <div key={c.id}>
                      {c.id}: {c.status} · strength {c.strength} · bonus +{c.agglomerationBonus} · projects {c.supportingProjects.length} · congested={String(c.congested)}
                    </div>
                  ))}
                {tab === 'strategic roles' &&
                  (Object.values(s.regions) as EconomicGeographyRegionSummary[]).map(r => (
                    <div key={r.regionId}>
                      {r.regionId}: {r.roles.map(ro => `${ro.id}(${ro.rank}:${ro.score})`).join(', ') || 'none'}
                    </div>
                  ))}
                {tab === 'complementarity' &&
                  s.complementarities.map(c => (
                    <div key={c.id}>
                      {c.id}: {c.regionA} ↔ {c.regionB} · {c.chainLabel} · {c.strength} · corridorHealthy={String(c.corridorHealthy)}
                    </div>
                  ))}
                {tab === 'economic distance' &&
                  s.distances.map(d => (
                    <div key={`${d.fromRegionId}-${d.toRegionId}`}>
                      {d.fromRegionId}↔{d.toRegionId}: dist {d.effectiveDistance} ({d.band}) · hops {d.hops} · net {d.bestNetwork || 'none'} · bottlenecked={String(d.bottlenecked)}
                    </div>
                  ))}
                {tab === 'spillovers' &&
                  s.spillovers.map(sp => (
                    <div key={sp.id}>
                      {sp.id}: {sp.fromRegionId}→{sp.toRegionId} · {sp.kind} · weight {sp.effectWeight} (cap {V108_LIMITS.directSpilloverRatioCap})
                    </div>
                  ))}
                {tab === 'latent potential' &&
                  (Object.values(s.regions) as EconomicGeographyRegionSummary[]).flatMap(r =>
                    r.latentPotentials.map(l => (
                      <div key={`${l.regionId}-${l.sector}`}>
                        {l.regionId} {l.sector}: {l.band} · foundations [{l.foundations.join(', ')}] · missing [{l.missingPieces.join(', ')}]
                      </div>
                    ))
                  )}
                {tab === 'concentration' &&
                  `band ${s.concentration.band} · top ${s.concentration.topRegionId} (${s.concentration.topRegionShare}) · second ${s.concentration.secondRegionId} (${s.concentration.secondRegionShare}) · multiCenter=${String(s.concentration.multiCenter)} · congested=[${s.concentration.congestedRegions.join(',')}]`}
                {tab === 'priority geography' &&
                  (Object.values(s.priorityGeography) as PriorityGeographicAnalysis[]).map(pg => (
                    <div key={pg.priorityId}>
                      {pg.priorityId}: affected=[{pg.mostAffectedRegions.join(',')}] leverage=[{pg.highestLeverageRegions.map(h => h.regionId).join(',')}]
                    </div>
                  ))}
                {tab === 'ai weights' &&
                  `AI modifier cap: ±${V108_LIMITS.aiModifierCap} (8% max)\nCluster agglomeration bonus cap: +${V108_LIMITS.clusterBonusCap} (18% max)\nDirect spillover cap: ${V108_LIMITS.directSpilloverRatioCap} (45% max)`}
                {tab === 'world reaction' &&
                  `events emitted ${diag.eventsEmitted}\n${diag.lastEvents.join('\n') || 'none yet'}`}
                {tab === 'history' &&
                  (s.history.length ? s.history.map(h => <div key={h.id}>t{h.turn} {h.kind} [{h.regionId}]: {h.summary}</div>) : 'empty')}
                {tab === 'performance' &&
                  `last ${diag.lastMs}ms (${s.computeMs}ms core) · recomputes ${diag.recomputes} · reason: ${diag.lastReason}\ninputHash ${s.inputHash} · bounded 8 regions × 13 sectors`}
                {tab === 'self tests' && (
                  <div>
                    <button
                      type="button"
                      className={`px-2 py-0.5 rounded border ${theme.border}`}
                      onClick={() => setTests(/* V10.1 (SECTION 20BK): isolated from the live match */ runIsolatedSuite(() => gameSelfTests.runV108RegionalCompetitionSelfTests()))}
                      data-testid="eg-run-tests"
                    >
                      Run V10.8 self-tests (50)
                    </button>
                    {tests && (
                      <div data-testid="eg-test-results">
                        {tests.filter(t => t.passed).length}/{tests.length} passed
                        {tests.filter(t => !t.passed).map(t => `\n✗ ${t.id} ${t.name}: ${t.detail}`).join('')}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
};


// ---- V10.8 Self-Tests (50 Deterministic Verification Tests) --------------------------------------------------------------


