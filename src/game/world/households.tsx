// <imports> written by `npm run imports`: do not edit this block
import { useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import {
  type DynamicRegionalState, type LivingRegionsState, LR_SECTOR_LABEL, type LRCapacity, type LRDevTier, type LREconomyBand, type LRInfraBand,
  type LRInvestmentBand, type LRMomentumBand, type LRSector, type LRSeverity,
} from './living-regions';
import { type NationalSystemsState } from './national-systems';
import { type IndustriesSupplyChainsState } from './industries';
import { type StrategicInfrastructureState } from './infrastructure';
import { type MegaprojectsPersisted } from './megaprojects';
import { type NationalDevelopmentProfile } from './development-strategy';
import { type InnovationCapabilitiesState } from './innovation';
import { type NationalSystemicRiskState } from './resilience';
import { type NationalPrioritiesState } from './national-priorities';
import { type EconomicGeographyState } from './economic-geography';
import { type NationalWorkforceState } from './workforce';
import { type NationalStateCapacityState } from './state-capacity';
import { type NationalPublicFinanceState } from './public-finance';
import { isSystemVisible } from '../advice/experience-modes';
import { runIsolatedSuite } from '../core/engine-integrity';
import { isV111Match, v111CrisisIsLive, v111RegionsForHouseholds } from '../data/foundations-v111';
// </imports>
// ============================================================================
// SECTION 20AF: V10.13 HOUSEHOLDS, LIVING STANDARDS & DOMESTIC DEMAND
// ============================================================================
// PREREQUISITE AUDIT & ARCHITECTURAL BOUNDARY DOCUMENTATION (Parts 1–39, Invariants A–O):
// 1. Audited V10.0 (National Systems), V10.1 (Industries & Supply Chains), V10.2 (Strategic Infrastructure),
//    V10.3 (National Megaprojects), V10.4 (National Development Strategy), V10.5 (Innovation & Capabilities),
//    V10.6 (Resilience & Systemic Risk), V10.7 (Dynamic National Priorities), V10.8 (Economic Geography),
//    V10.9 (Strategic Capital Allocation), V10.10 (Workforce & Human Capital), V10.11 (State Capacity),
//    and V10.12 (Public Finance & Fiscal Capacity).
// 2. Audited Living Regions (regional economy, development, momentum, housing need, investment pressure),
//    Public Stability, Resource Market, High Inflation scenario, Regional Factions, Crises, and World Reaction.
// 3. Ownership Boundaries (Invariants A–O):
//    - Living Regions remains authoritative for regional condition, economy band, development, momentum, needs, opportunities, risks.
//    - Resource Market remains authoritative for canonical commodity prices; commodity prices (Iron Ore, Gold, Uranium, Government Grants)
//      are NEVER averaged as a household CPI (Part 17, Invariant D & E).
//    - Public Stability remains authoritative for societal stability (Part 59–61, Invariant F).
//    - V10.1 remains authoritative for industry supply/demand/production; V10.13 provides bounded domestic-demand signals with provenance (Invariant H).
//    - V10.8 remains authoritative for economic geography & clusters; V10.13 interprets household consequences (Part 38–39).
//    - V10.10 remains authoritative for workforce capacity; V10.13 interprets employment opportunity without fake unemployment % (Part 6, 41–44).
//    - V10.12 remains authoritative for public finance; public investment improves households only via completed canonical systems (Part 56–58).
//    - Households are NEVER turn-taking actors, never own AP, never hold wallets, never buy resources, and never execute actions (Part 87, Invariants A–C, I–O).

export const V1013_SCHEMA_VERSION = '10.13.0';

export const V1013_CORE_REGIONS: readonly string[] = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT', 'ACT'] as const;

export const V1013_LIMITS = {
  maxVulnerabilities: 12,
  vulnerabilities: 12,
  maxPressures: 10,
  pressures: 10,
  maxDivergences: 6,
  divergences: 6,
  maxTransitions: 16,
  transitions: 16,
  maxHistory: 24,
  history: 24,
  maxSectorSignals: 8,
  maxEvidencePerList: 8,
  hysteresisDeadband: 2.5
} as const;

export const V1013_DOMESTIC_DEMAND_PROVENANCE = 'v1013_household_domestic_demand';

export type LivingStandardsBand =
  | 'stressed'
  | 'weak'
  | 'moderate'
  | 'strong'
  | 'prosperous';

export type AffordabilityBand =
  | 'severe_pressure'
  | 'strained'
  | 'tight'
  | 'healthy'
  | 'very_affordable';

export type HouseholdSecurityBand =
  | 'fragile'
  | 'vulnerable'
  | 'stable'
  | 'secure'
  | 'very_secure';

export type EmploymentOpportunityBand =
  | 'scarce'
  | 'weak'
  | 'balanced'
  | 'strong'
  | 'abundant';

export type EssentialAccessBand =
  | 'critical'
  | 'poor'
  | 'strained'
  | 'adequate'
  | 'strong'
  | 'excellent';

export type HousingPressureBand =
  | 'low'
  | 'manageable'
  | 'tight'
  | 'strained'
  | 'high'
  | 'severe';

export type HouseholdCostPressureBand =
  | 'low'
  | 'normal'
  | 'elevated'
  | 'high'
  | 'severe';

export type DomesticDemandBand =
  | 'contracting'
  | 'soft'
  | 'weak'
  | 'moderate'
  | 'strong'
  | 'very_strong'
  | 'surging';

export type HouseholdResilienceBand =
  | 'fragile'
  | 'vulnerable'
  | 'exposed'
  | 'stable'
  | 'resilient'
  | 'very_resilient';

export type HouseholdDistributionBand =
  | 'broad_based'
  | 'mixed'
  | 'uneven'
  | 'highly_uneven';

export type LivingStandardsTrajectory =
  | 'improving'
  | 'stable'
  | 'weakening'
  | 'deteriorating';

export type HouseholdDemandSector =
  | 'manufacturing'
  | 'tourism_services'
  | 'agriculture_food'
  | 'technology_digital'
  | 'infrastructure_housing';

export type HouseholdWorldEventKind =
  | 'living_standards_improved'
  | 'living_standards_deteriorated'
  | 'affordability_became_strained'
  | 'affordability_recovered'
  | 'housing_pressure_became_severe'
  | 'domestic_demand_strengthened'
  | 'domestic_demand_weakened'
  | 'regional_living_standards_diverged'
  | 'household_resilience_improved'
  | 'household_resilience_deteriorated';

export const LIVING_STANDARDS_LABEL: Record<LivingStandardsBand, string> = {
  stressed: 'STRESSED',
  weak: 'WEAK',
  moderate: 'MODERATE',
  strong: 'STRONG',
  prosperous: 'PROSPEROUS'
};
export const V1013_PROSPERITY_LABELS = LIVING_STANDARDS_LABEL;

export const AFFORDABILITY_LABEL: Record<AffordabilityBand, string> = {
  severe_pressure: 'SEVERE PRESSURE',
  strained: 'STRAINED',
  tight: 'TIGHT',
  healthy: 'HEALTHY',
  very_affordable: 'VERY AFFORDABLE'
};
export const V1013_AFFORDABILITY_LABELS = AFFORDABILITY_LABEL;

export const HOUSEHOLD_SECURITY_LABEL: Record<HouseholdSecurityBand, string> = {
  fragile: 'FRAGILE',
  vulnerable: 'VULNERABLE',
  stable: 'STABLE',
  secure: 'SECURE',
  very_secure: 'VERY SECURE'
};
export const V1013_SECURITY_LABELS = HOUSEHOLD_SECURITY_LABEL;

export const EMPLOYMENT_OPPORTUNITY_LABEL: Record<EmploymentOpportunityBand, string> = {
  scarce: 'SCARCE',
  weak: 'WEAK',
  balanced: 'BALANCED',
  strong: 'STRONG',
  abundant: 'ABUNDANT'
};
export const V1013_EMPLOYMENT_LABELS = EMPLOYMENT_OPPORTUNITY_LABEL;

export const ESSENTIAL_ACCESS_LABEL: Record<EssentialAccessBand, string> = {
  critical: 'CRITICAL',
  poor: 'POOR',
  strained: 'STRAINED',
  adequate: 'ADEQUATE',
  strong: 'STRONG',
  excellent: 'EXCELLENT'
};
export const V1013_ESSENTIAL_ACCESS_LABELS = ESSENTIAL_ACCESS_LABEL;

export const HOUSING_PRESSURE_LABEL: Record<HousingPressureBand, string> = {
  low: 'LOW',
  manageable: 'MANAGEABLE',
  tight: 'TIGHT',
  strained: 'STRAINED',
  high: 'HIGH',
  severe: 'SEVERE'
};
export const V1013_HOUSING_PRESSURE_LABELS = HOUSING_PRESSURE_LABEL;

export const DOMESTIC_DEMAND_LABEL: Record<DomesticDemandBand, string> = {
  contracting: 'CONTRACTING',
  soft: 'SOFT',
  weak: 'WEAK',
  moderate: 'MODERATE',
  strong: 'STRONG',
  very_strong: 'VERY STRONG',
  surging: 'SURGING'
};
export const V1013_DEMAND_LABELS = DOMESTIC_DEMAND_LABEL;

export const HOUSEHOLD_RESILIENCE_LABEL: Record<HouseholdResilienceBand, string> = {
  fragile: 'FRAGILE',
  vulnerable: 'VULNERABLE',
  exposed: 'EXPOSED',
  stable: 'STABLE',
  resilient: 'RESILIENT',
  very_resilient: 'VERY RESILIENT'
};
export const V1013_RESILIENCE_LABELS = HOUSEHOLD_RESILIENCE_LABEL;

export const GROWTH_DISTRIBUTION_LABEL: Record<HouseholdDistributionBand, string> = {
  broad_based: 'BROAD-BASED',
  mixed: 'MIXED',
  uneven: 'UNEVEN',
  highly_uneven: 'HIGHLY UNEVEN'
};
export const V1013_DISTRIBUTION_LABELS = GROWTH_DISTRIBUTION_LABEL;

export const LIVING_STANDARDS_RANK: Record<LivingStandardsBand, number> = {
  stressed: 0,
  weak: 1,
  moderate: 2,
  strong: 3,
  prosperous: 4
};
export const V1013_PROSPERITY_RANK = LIVING_STANDARDS_RANK;

export const AFFORDABILITY_RANK: Record<AffordabilityBand, number> = {
  severe_pressure: 0,
  strained: 1,
  tight: 2,
  healthy: 3,
  very_affordable: 4
};
export const V1013_AFFORDABILITY_RANK = AFFORDABILITY_RANK;

export const HOUSING_PRESSURE_RANK: Record<HousingPressureBand, number> = {
  low: 0,
  manageable: 1,
  tight: 2,
  strained: 3,
  high: 3,
  severe: 4
};
export const V1013_HOUSING_PRESSURE_RANK = HOUSING_PRESSURE_RANK;

export const DOMESTIC_DEMAND_RANK: Record<DomesticDemandBand, number> = {
  contracting: 0,
  soft: 1,
  weak: 1,
  moderate: 2,
  strong: 3,
  very_strong: 4,
  surging: 4
};
export const V1013_DEMAND_RANK = DOMESTIC_DEMAND_RANK;

export const HOUSEHOLD_RESILIENCE_RANK: Record<HouseholdResilienceBand, number> = {
  fragile: 0,
  vulnerable: 1,
  exposed: 1,
  stable: 2,
  resilient: 3,
  very_resilient: 4
};

// Commodities that are NEVER household CPI (Part 17, Invariant D & E)
export const V1013_NON_CPI_COMMODITIES: readonly string[] = [
  'iron_ore',
  'coal',
  'gold',
  'uranium',
  'lithium',
  'copper',
  'bauxite',
  'rare_earths',
  'opals',
  'government_grants',
  'research_funds',
  'Iron Ore',
  'Coal',
  'Gold',
  'Uranium',
  'Government Grants',
  'Research Funds',
  'Opals',
  'Rare Earths',
  'Bauxite',
  'Lithium',
  'Copper',
  'Crocodile Leather',
  'Aboriginal Art',
  'Coral'
] as const;

export interface HouseholdEvidence {
  id: string;
  sourceSystem: string;
  sourceId: string;
  factor: string;
  contribution: number;
  regionIds: string[];
  turn: number;
  visibility: 'public' | 'actor_visible';
}

export interface HouseholdFactor {
  id: string;
  label: string;
  category:
    | 'employment'
    | 'economy'
    | 'infrastructure'
    | 'housing'
    | 'cost'
    | 'cluster'
    | 'crisis'
    | 'automation'
    | 'access';
  direction: 'benefit' | 'pressure';
  magnitude: 'low' | 'moderate' | 'high' | 'severe';
  sourceSystem: string;
  explanation: string;
}

export interface HouseholdCostPressure {
  overall: HouseholdCostPressureBand;
  housing: number;
  energy: number;
  transport: number;
  foodEssentials: number;
  essentialServices: number;
  volatility: number;
  evidence: HouseholdEvidence[];
}

export interface HouseholdCostPressureItem {
  id: string;
  domain: 'housing' | 'energy' | 'water' | 'transport' | 'essentials' | 'inflation_scenario';
  severity: 'moderate' | 'high' | 'critical';
  regionIds: string[];
  explanation: string;
}

export interface NationalAffordabilityState {
  overall: AffordabilityBand;
  costPressure: HouseholdCostPressure;
  costPressures: HouseholdCostPressureItem[];
  regionalAffordability: Record<string, AffordabilityBand>;
  mostStrainedRegionIds: string[];
  mostAffordableRegionIds: string[];
  inflationScenarioActive: boolean;
  structuralVsCyclical: 'mostly_structural' | 'mostly_cyclical' | 'mixed' | 'healthy';
  trend: 'improving' | 'stable' | 'tightening' | 'deteriorating';
  summary: string;
  explanation: string;
  evidence: HouseholdEvidence[];
}

export interface DomesticDemandSignal {
  sector: LRSector;
  strength: number;
  band: 'weak' | 'moderate' | 'strong';
  reason: string;
  evidence: HouseholdEvidence[];
}

export interface HouseholdSectorSignalItem {
  sector: HouseholdDemandSector;
  effect: 'contracting' | 'soft' | 'neutral' | 'supportive' | 'strong';
  provenance: string;
  explanation: string;
}

export interface DomesticDemandState {
  overall: DomesticDemandBand;
  level: DomesticDemandBand;
  householdCapacity: number;
  confidence: number;
  confidenceProxy: 'fragile' | 'cautious' | 'steady' | 'confident' | 'strong';
  affordabilityDrag: number;
  regionalBreadth: number;
  resilience: HouseholdResilienceBand;
  resilienceScore: number;
  sectorDemand: Partial<Record<LRSector, DomesticDemandSignal>>;
  sectorSignals: HouseholdSectorSignalItem[];
  trend: 'strengthening' | 'stable' | 'softening' | 'contracting';
  exportVsDomesticModel?: 'export_led' | 'domestically_balanced' | 'household_led' | 'constrained';
  evidence: HouseholdEvidence[];
}

export interface NationalLivingStandardsState {
  prosperity: LivingStandardsBand;
  affordability: AffordabilityBand;
  economicSecurity: HouseholdSecurityBand;
  employmentOpportunity: EmploymentOpportunityBand;
  essentialAccess: EssentialAccessBand;
  housingPressure: HousingPressureBand;
  financialResilience: HouseholdResilienceBand;
  distribution: 'broad_based' | 'mixed' | 'uneven' | 'highly_uneven';
  trajectory: 'improving' | 'stable' | 'weakening' | 'deteriorating';
  domesticDemand: { level: DomesticDemandBand };
  evidence: HouseholdEvidence[];
  /** Internal LAB diagnostic scores (never exposed as raw numbers in normal PLAY). */
  labScores?: {
    prosperityScore: number;
    affordabilityScore: number;
    securityScore: number;
    employmentScore: number;
    essentialAccessScore: number;
    housingPressureScore: number;
    resilienceScore: number;
  };
}

export interface RegionalLivingStandardsState {
  regionId: string;
  prosperity: LivingStandardsBand;
  affordability: AffordabilityBand;
  employmentOpportunity: EmploymentOpportunityBand;
  essentialAccess: EssentialAccessBand;
  housingPressure: HousingPressureBand;
  resilience: HouseholdResilienceBand;
  domesticDemandStrength: DomesticDemandBand;
  demandContribution: DomesticDemandBand;
  growthDistribution: 'broad' | 'mixed' | 'narrow';
  mainBenefits: HouseholdFactor[];
  mainPressures: HouseholdFactor[];
  topDrivers: string[];
  trajectory: 'improving' | 'stable' | 'weakening' | 'deteriorating';
  evidence: HouseholdEvidence[];
  /** Employment composition note for automation / skill shifts without fake layoff counts (Part 43–44). */
  employmentCompositionNote?: string;
  /** Internal LAB diagnostic scores (Part 135; never exposed in normal PLAY). */
  labScores?: {
    prosperityScore: number;
    affordabilityScore: number;
    housingPressureScore: number;
    employmentScore: number;
    essentialAccessScore: number;
    resilienceScore: number;
    costPressureScore: number;
    transportPressureScore: number;
  };
}

export interface HouseholdVulnerability {
  id: string;
  scope: 'national' | 'regional';
  regionId?: string;
  kind:
    | 'housing'
    | 'energy'
    | 'transport'
    | 'food'
    | 'employment'
    | 'regional_concentration'
    | 'economic_shock'
    | 'essential_access';
  severity: 'minor' | 'meaningful' | 'major' | 'critical';
  affectedSystems: string[];
  explanation: string;
  evidence: HouseholdEvidence[];
}

export interface HouseholdPressure {
  id: string;
  regionIds: string[];
  regionId?: string;
  kind: string;
  type: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  temporary: boolean;
  structuralOrCyclical?: 'structural' | 'cyclical';
  causes: string[];
  reliefPaths: string[];
  explanation: string;
  evidence: HouseholdEvidence[];
}

export interface RegionalLivingStandardsDivergence {
  id: string;
  strongerRegionIds: string[];
  weakerRegionIds: string[];
  leadingRegionId: string;
  laggingRegionId: string;
  severity: 'low' | 'meaningful' | 'high' | 'critical';
  drivers: string[];
  explanation: string;
  evidence: HouseholdEvidence[];
}

export interface LivingStandardsTransition {
  id: string;
  scope: 'national' | 'regional';
  regionId?: string;
  kind:
    | 'prosperity_improved'
    | 'prosperity_declined'
    | 'affordability_shift'
    | 'housing_pressure_shift'
    | 'demand_shift'
    | 'resilience_shift'
    | 'distribution_shift';
  domain: string;
  from: string;
  to: string;
  fromBand: string;
  toBand: string;
  causes: string[];
  explanation: string;
  turn: number;
  evidence: HouseholdEvidence[];
}

export interface LivingStandardsHistoryEntry {
  id: string;
  turn: number;
  regionIds: string[];
  kind: string;
  summary: string;
  sourceIds: string[];
}

export interface NationalHouseholdEconomyState {
  schemaVersion: string;
  revision: number;
  national: NationalLivingStandardsState;
  regions: Record<string, RegionalLivingStandardsState>;
  affordability: NationalAffordabilityState;
  domesticDemand: DomesticDemandState;
  vulnerabilities: HouseholdVulnerability[];
  pressures: HouseholdPressure[];
  divergences: RegionalLivingStandardsDivergence[];
  transitions: LivingStandardsTransition[];
  history: LivingStandardsHistoryEntry[];
  inputHash: string;
  lastUpdatedTurn: number;
}

export interface HouseholdRegionalHysteresis {
  prosperity: LivingStandardsBand;
  affordability: AffordabilityBand;
  housingPressure: HousingPressureBand;
  resilience: HouseholdResilienceBand;
  trajectory: LivingStandardsTrajectory;
  prosperityScore: number;
  affordabilityScore: number;
}

export interface HouseholdEconomyPersisted {
  schemaVersion: string;
  revision: number;
  initializedTurn: number | null;
  lastUpdatedTurn: number;
  lastInputHash: string;
  nationalHysteresis: {
    prosperity: LivingStandardsBand;
    affordability: AffordabilityBand;
    housingPressure: HousingPressureBand;
    financialResilience: HouseholdResilienceBand;
    domesticDemand: DomesticDemandBand;
    distribution: HouseholdDistributionBand;
    trajectory: LivingStandardsTrajectory;
    prosperityScore: number;
    affordabilityScore: number;
    demandScore: number;
  };
  regionalHysteresis: Record<string, HouseholdRegionalHysteresis>;
  transitions: LivingStandardsTransition[];
  history: LivingStandardsHistoryEntry[];
  pinnedConcerns: string[];
  eventCooldowns: Record<string, number>;
}

export interface HouseholdRegionInput {
  regionId: string;
  name?: string;
  economyBand?: LREconomyBand | 'struggling' | string;
  economyScore?: number;
  developmentTier?: LRDevTier | string;
  developmentBand?: string;
  developmentScore?: number;
  momentumBand?: LRMomentumBand | 'growing' | string;
  momentumValue?: number;
  investmentBand?: LRInvestmentBand | string;
  investmentPressure?: string;
  housingNeedSeverity?: LRSeverity | 'none' | string;
  energyNeedSeverity?: LRSeverity | 'none' | string;
  waterNeedSeverity?: LRSeverity | 'none' | string;
  transportNeedSeverity?: LRSeverity | 'none' | string;
  workforceNeedSeverity?: LRSeverity | 'none' | string;
  infrastructureBand?: LRInfraBand | string;
  infrastructureQuality?: number;
  essentialInfraScore?: number;
  waterAccessScore?: number;
  energyAccessScore?: number;
  transportAccessScore?: number;
  digitalAccessScore?: number;
  clusterStrength?: number;
  clusterConcentration?: number;
  employmentSupportScore?: number;
  workforceStrain?: string;
  automationActive?: boolean;
  researchAndDigitalSupport?: number;
  exportOrientation?: number;
  crisisSeverity?: number;
  capacities?: Partial<LRCapacity>;
  sectors?: Partial<Record<LRSector, number>>;
  stabilityScore?: number | null;
}

export interface HouseholdEconomyInputs {
  turn: number;
  enabled?: boolean;
  regions?: Record<string, HouseholdRegionInput>;
  livingRegions?: LivingRegionsState | any;
  nationalSystems?: NationalSystemsState | any;
  industries?: IndustriesSupplyChainsState | any;
  infraNetworks?: StrategicInfrastructureState | any;
  megaprojects?: MegaprojectsPersisted | any;
  nationalDevelopment?: NationalDevelopmentProfile | any;
  innovation?: InnovationCapabilitiesState | any;
  systemicRisk?: NationalSystemicRiskState | any;
  nationalPriorities?: NationalPrioritiesState | any;
  economicGeography?: EconomicGeographyState | any;
  workforce?: NationalWorkforceState | any;
  stateCapacity?: NationalStateCapacityState | any;
  publicFinance?: NationalPublicFinanceState | any;
  publicStability?: { nationalScore?: number; regionalScores?: Record<string, number> } | number | any;
  highInflationScenario?: boolean;
  highInflationScenarioActive?: boolean;
  creditShockActive?: boolean;
  energySupplyHealth?: number;
  agricultureSupplyHealth?: number;
  transportNetworkHealth?: number;
  exportSectorBoom?: boolean;
  completedPublicInfraSupport?: number;
  systemicRiskPressure?: number;
  commodityPrices?: Record<string, number>;
  baseCommodityPrices?: Record<string, number>;
  completedProjects?: Array<{ id: string; title: string; regionId: string | null; projectType: string; status: string }>;
  crises?: Array<{ id: string; name?: string; title?: string; category?: string; kind?: string; severity?: string; status?: string; regionIds: string[] }>;
  existingIndustryDemandSources?: string[];
}
export type V1013HouseholdEconomyInputs = HouseholdEconomyInputs;

export interface HouseholdWorldReactionEvent {
  id: string;
  turn: number;
  kind: HouseholdWorldEventKind;
  regionIds: string[];
  significance: 'meaningful' | 'major' | 'critical';
  title: string;
  summary: string;
  dedupeKey: string;
}

export interface HouseholdEconomyWorldView {
  state: NationalHouseholdEconomyState;
  persisted: HouseholdEconomyPersisted;
  inputs: HouseholdEconomyInputs;
}

export function createInitialHouseholdEconomyPersisted(turn = 1): HouseholdEconomyPersisted {
  return {
    schemaVersion: V1013_SCHEMA_VERSION,
    revision: 1,
    initializedTurn: null,
    lastUpdatedTurn: Math.max(1, turn),
    lastInputHash: '',
    nationalHysteresis: {
      prosperity: 'moderate',
      affordability: 'healthy',
      housingPressure: 'manageable',
      financialResilience: 'stable',
      domesticDemand: 'moderate',
      distribution: 'mixed',
      trajectory: 'stable',
      prosperityScore: 58,
      affordabilityScore: 64,
      demandScore: 58
    },
    regionalHysteresis: {},
    transitions: [],
    history: [],
    pinnedConcerns: [],
    eventCooldowns: {}
  };
}

export function sanitizeHouseholdEconomyPersisted(raw: any, turn = 1): HouseholdEconomyPersisted {
  const base = createInitialHouseholdEconomyPersisted(turn);
  if (!raw || typeof raw !== 'object') return base;
  const nh = raw.nationalHysteresis && typeof raw.nationalHysteresis === 'object' ? raw.nationalHysteresis : {};
  const validProsperity: LivingStandardsBand[] = ['stressed', 'weak', 'moderate', 'strong', 'prosperous'];
  const validAfford: AffordabilityBand[] = ['severe_pressure', 'strained', 'tight', 'healthy', 'very_affordable'];
  const validHousing: HousingPressureBand[] = ['low', 'manageable', 'tight', 'strained', 'high', 'severe'];
  const validRes: HouseholdResilienceBand[] = ['fragile', 'vulnerable', 'exposed', 'stable', 'resilient', 'very_resilient'];
  const validDem: DomesticDemandBand[] = ['contracting', 'soft', 'weak', 'moderate', 'strong', 'very_strong', 'surging'];
  const validDist: HouseholdDistributionBand[] = ['broad_based', 'mixed', 'uneven', 'highly_uneven'];
  const validTraj: LivingStandardsTrajectory[] = ['improving', 'stable', 'weakening', 'deteriorating'];

  const regHyst: Record<string, HouseholdRegionalHysteresis> = {};
  if (raw.regionalHysteresis && typeof raw.regionalHysteresis === 'object') {
    for (const [rk, rv] of Object.entries(raw.regionalHysteresis as Record<string, any>)) {
      if (!V1013_CORE_REGIONS.includes(rk) || !rv || typeof rv !== 'object') continue;
      regHyst[rk] = {
        prosperity: validProsperity.includes(rv.prosperity) ? rv.prosperity : 'moderate',
        affordability: validAfford.includes(rv.affordability) ? rv.affordability : 'healthy',
        housingPressure: validHousing.includes(rv.housingPressure) ? rv.housingPressure : 'manageable',
        resilience: validRes.includes(rv.resilience) ? rv.resilience : 'stable',
        trajectory: validTraj.includes(rv.trajectory) ? rv.trajectory : 'stable',
        prosperityScore: Number.isFinite(Number(rv.prosperityScore)) ? Number(rv.prosperityScore) : 58,
        affordabilityScore: Number.isFinite(Number(rv.affordabilityScore)) ? Number(rv.affordabilityScore) : 64
      };
    }
  }

  const transitions: LivingStandardsTransition[] = Array.isArray(raw.transitions)
    ? raw.transitions
        .filter((t: any) => t && typeof t.id === 'string' && typeof t.kind === 'string')
        .slice(-V1013_LIMITS.maxTransitions)
    : [];

  const history: LivingStandardsHistoryEntry[] = Array.isArray(raw.history)
    ? raw.history
        .filter((h: any) => h && typeof h.id === 'string' && typeof h.summary === 'string')
        .slice(-V1013_LIMITS.maxHistory)
    : [];

  const cooldowns: Record<string, number> = {};
  if (raw.eventCooldowns && typeof raw.eventCooldowns === 'object') {
    for (const [k, v] of Object.entries(raw.eventCooldowns)) {
      if (Number.isFinite(Number(v))) cooldowns[k] = Number(v);
    }
  }

  return {
    schemaVersion: V1013_SCHEMA_VERSION,
    revision: Math.max(1, Math.floor(Number(raw.revision) || 1)),
    initializedTurn: raw.initializedTurn == null ? null : Math.max(1, Math.floor(Number(raw.initializedTurn) || 1)),
    lastUpdatedTurn: Math.max(1, Math.floor(Number(raw.lastUpdatedTurn) || turn)),
    lastInputHash: typeof raw.lastInputHash === 'string' ? raw.lastInputHash : '',
    nationalHysteresis: {
      prosperity: validProsperity.includes(nh.prosperity) ? nh.prosperity : base.nationalHysteresis.prosperity,
      affordability: validAfford.includes(nh.affordability) ? nh.affordability : base.nationalHysteresis.affordability,
      housingPressure: validHousing.includes(nh.housingPressure) ? nh.housingPressure : base.nationalHysteresis.housingPressure,
      financialResilience: validRes.includes(nh.financialResilience) ? nh.financialResilience : base.nationalHysteresis.financialResilience,
      domesticDemand: validDem.includes(nh.domesticDemand) ? nh.domesticDemand : base.nationalHysteresis.domesticDemand,
      distribution: validDist.includes(nh.distribution) ? nh.distribution : base.nationalHysteresis.distribution,
      trajectory: validTraj.includes(nh.trajectory) ? nh.trajectory : base.nationalHysteresis.trajectory,
      prosperityScore: Number.isFinite(Number(nh.prosperityScore)) ? Number(nh.prosperityScore) : 58,
      affordabilityScore: Number.isFinite(Number(nh.affordabilityScore)) ? Number(nh.affordabilityScore) : 64,
      demandScore: Number.isFinite(Number(nh.demandScore)) ? Number(nh.demandScore) : 58
    },
    regionalHysteresis: regHyst,
    transitions,
    history,
    pinnedConcerns: Array.isArray(raw.pinnedConcerns) ? raw.pinnedConcerns.filter((x: any) => typeof x === 'string').slice(0, 6) : [],
    eventCooldowns: cooldowns
  };
}

export function toggleHouseholdPinnedConcern(
  persisted: HouseholdEconomyPersisted | null | undefined,
  concernId: string,
  turn = 1
): HouseholdEconomyPersisted {
  const base = sanitizeHouseholdEconomyPersisted(persisted, turn);
  const exists = base.pinnedConcerns.includes(concernId);
  const nextPinned = exists
    ? base.pinnedConcerns.filter(x => x !== concernId)
    : [...base.pinnedConcerns, concernId].slice(-6);
  return {
    ...base,
    revision: base.revision + 1,
    pinnedConcerns: nextPinned,
    lastUpdatedTurn: Math.max(base.lastUpdatedTurn, turn)
  };
}

// ---- Part 131: Deterministic Input Hash --------------------------------------------------------------

export function householdEconomyInputHash(inputs: HouseholdEconomyInputs): string {
  const lrAny: any = inputs.livingRegions;
  const regKeys = V1013_CORE_REGIONS;
  const regDigest = regKeys
    .map(code => {
      const explicit = inputs.regions?.[code];
      const lrReg: DynamicRegionalState | undefined = lrAny?.regions?.[code];
      const econBand = explicit?.economyBand || lrReg?.economy?.band || 'moderate';
      const econScore = Math.round(Number(explicit?.economyScore ?? lrReg?.economy?.score ?? 55));
      const devBand = explicit?.developmentBand || explicit?.developmentTier || lrReg?.development?.tier || 'developing';
      const devScore = Math.round(Number(explicit?.developmentScore ?? lrReg?.development?.score ?? 50));
      const momBand = explicit?.momentumBand || lrReg?.momentum?.band || 'stable';
      const invBand = explicit?.investmentPressure || explicit?.investmentBand || lrReg?.investment?.band || 'normal';
      const housingNeed =
        explicit?.housingNeedSeverity ||
        lrReg?.needs?.find((n: any) => n.category === 'housing' && n.status !== 'resolved')?.severity ||
        'none';
      const waterNeed =
        explicit?.waterNeedSeverity ||
        lrReg?.needs?.find((n: any) => n.category === 'water' && n.status !== 'resolved')?.severity ||
        'none';
      const energyNeed =
        explicit?.energyNeedSeverity ||
        lrReg?.needs?.find((n: any) => n.category === 'energy' && n.status !== 'resolved')?.severity ||
        'none';
      const transportNeed =
        explicit?.transportNeedSeverity ||
        lrReg?.needs?.find((n: any) => n.category === 'transport' && n.status !== 'resolved')?.severity ||
        'none';
      const infraBand = explicit?.infrastructureBand || lrReg?.infrastructure?.band || 'moderate';
      const extraScores = [
        explicit?.essentialInfraScore ?? '',
        explicit?.waterAccessScore ?? '',
        explicit?.energyAccessScore ?? '',
        explicit?.transportAccessScore ?? '',
        explicit?.digitalAccessScore ?? '',
        explicit?.clusterStrength ?? '',
        explicit?.clusterConcentration ?? '',
        explicit?.employmentSupportScore ?? '',
        explicit?.workforceStrain ?? '',
        explicit?.automationActive ?? '',
        explicit?.researchAndDigitalSupport ?? '',
        explicit?.exportOrientation ?? '',
        explicit?.crisisSeverity ?? ''
      ].join(':');
      const secObj = explicit?.sectors || lrReg?.sectors || {};
      const secStr = Object.entries(secObj)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}:${Math.round(Number(v) || 0)}`)
        .join(',');
      return `${code}[${econBand}:${econScore}:${devBand}:${devScore}:${momBand}:${invBand}:${housingNeed}:${waterNeed}:${energyNeed}:${transportNeed}:${infraBand}:${extraScores}:${secStr}]`;
    })
    .join('|');

  const nsHash = String(inputs.nationalSystems?.inputHash || inputs.nationalSystems?.revision || '');
  const scHash = String(inputs.industries?.hashes?.all || inputs.industries?.revision || JSON.stringify(inputs.industries?.sectors || ''));
  const inHash = String(inputs.infraNetworks?.revision || '');
  const mpHash = String(inputs.megaprojects?.lastWorldHash || inputs.megaprojects?.revision || JSON.stringify(inputs.megaprojects?.completedIds || ''));
  const ndDir = String(inputs.nationalDevelopment?.primaryDirection || '');
  const icHash = String(
    inputs.innovation?.revision ||
      JSON.stringify(
        inputs.innovation?.capabilities
          ? Object.entries(inputs.innovation.capabilities).map(([k, v]: [string, any]) => `${k}:${v?.maturity || v}`)
          : ''
      )
  );
  const srHash = String(inputs.systemicRisk?.revision || '');
  const egHash = String(
    inputs.economicGeography?.inputHash ||
      inputs.economicGeography?.revision ||
      JSON.stringify(inputs.economicGeography?.clusters || inputs.economicGeography?.regions || '')
  );
  const wfHash = String(inputs.workforce?.inputHash || inputs.workforce?.revision || JSON.stringify(inputs.workforce?.regions || ''));
  const pfHash = String(inputs.publicFinance?.inputHash || inputs.publicFinance?.revision || '');
  const stabScore = Math.round(
    typeof inputs.publicStability === 'number'
      ? inputs.publicStability
      : Number(inputs.publicStability?.nationalScore ?? inputs.publicStability?.score ?? 70)
  );
  const infl = Boolean(inputs.highInflationScenario || inputs.highInflationScenarioActive);
  const cred = Boolean(inputs.creditShockActive);
  const supDigest = `${inputs.energySupplyHealth ?? ''}:${inputs.agricultureSupplyHealth ?? ''}:${inputs.transportNetworkHealth ?? ''}:${inputs.exportSectorBoom ?? ''}:${inputs.completedPublicInfraSupport ?? ''}:${inputs.systemicRiskPressure ?? ''}`;
  const projs = (inputs.completedProjects || [])
    .map(p => `${p.id}:${p.regionId}:${p.projectType}:${p.status}`)
    .sort()
    .join(',');
  const crises = (inputs.crises || [])
    .filter(c => c && c.status !== 'resolved')
    .map(c => `${c.id}:${c.category || c.kind}:${c.severity}:${(c.regionIds || []).join('+')}`)
    .sort()
    .join(',');

  // Explicitly exclude non-CPI commodity prices from the household input hash so Iron Ore / Gold / Uranium spikes
  // never trigger false household cost-of-living shifts (Part 17, TEST 4, TEST 6, Invariant D & E).
  const raw = [
    `t${inputs.turn}`,
    regDigest,
    nsHash,
    scHash,
    inHash,
    mpHash,
    ndDir,
    icHash,
    srHash,
    egHash,
    wfHash,
    pfHash,
    `stab:${stabScore}`,
    `infl:${infl}`,
    `cred:${cred}`,
    `sup:${supDigest}`,
    `projs:${projs}`,
    `crises:${crises}`
  ].join('||');

  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `hh1013_${(h >>> 0).toString(36)}`;
}

export function buildHouseholdEconomyInputs(params: any): HouseholdEconomyInputs {
  const gs = params?.gameState || params || {};
  const gset = params?.gameSettings || gs.gameSettings || {};
  const turn = Math.max(1, Math.floor(Number(params?.turn ?? gs.turn ?? gs.turnCounter ?? 1) || 1));
  const scenarioId = String(gset.selectedScenarioId || gs.selectedScenarioId || '').toLowerCase();
  const highInflationScenario =
    Boolean(params?.highInflationScenario || params?.highInflationScenarioActive) ||
    scenarioId.includes('inflation') ||
    Boolean(gs.scenarioModifiers?.highInflation) ||
    Number(gset.inflationMultiplier || 1) > 1.15;

  const rawCrises: any[] = gs.crisisChainState?.activeCrisisChains || gs.crises || [];
  const crises: HouseholdEconomyInputs['crises'] = rawCrises
    .filter((c: any) => c && (isV111Match(gs) ? v111CrisisIsLive(c, params?.gameSettings) : c.status !== 'resolved')) // V11.1: a dormant drought does not empty anyone's tap. An older match keeps the old count, because its rival weighs projects with the result.
    .map((c: any) => ({
      id: String(c.id || c.chainId || 'crisis'),
      name: String(c.name || c.title || c.id || 'Crisis'),
      category: String(c.category || c.domain || 'general').toLowerCase(),
      kind: String(c.kind || c.category || 'crisis').toLowerCase(),
      severity: String(c.severity || (c.stageIndex >= 2 ? 'critical' : c.stageIndex >= 1 ? 'major' : 'moderate')).toLowerCase(),
      status: String(c.status || 'active'),
      regionIds: Array.isArray(c.affectedRegions)
        ? c.affectedRegions.map(String)
        : Array.isArray(c.regionIds)
        ? c.regionIds.map(String)
        : c.regionId
        ? [String(c.regionId)]
        : ['NSW']
    }));

  const creditShockActive =
    Boolean(params?.creditShockActive) ||
    crises.some(c => c.id.toLowerCase().includes('credit') || (c.name || '').toLowerCase().includes('credit')) ||
    Boolean(gs.contentState?.flags?.credit_shock_active);

  const rawProjs = gs.infrastructureProjects && typeof gs.infrastructureProjects === 'object'
    ? Object.values(gs.infrastructureProjects)
    : [];
  const completedProjects = (rawProjs as any[])
    .filter(p => p && (p.status === 'completed' || p.status === 'operational' || p.status === 'active'))
    .map(p => ({
      id: String(p.id || ''),
      title: String(p.title || p.name || p.id || ''),
      regionId: p.regionId ? String(p.regionId) : null,
      projectType: String(p.projectType || p.category || '').toLowerCase(),
      status: String(p.status || 'completed')
    }));

  // Extract completed infrastructure support if infraState or megaprojectsState passed directly (e.g. TEST 30)
  let completedPublicInfraSupport: number | undefined = params?.completedPublicInfraSupport;
  if (completedPublicInfraSupport === undefined && gs.infraState?.networks) {
    const nets = Object.values(gs.infraState.networks) as any[];
    if (nets.length > 0) {
      const avgRel = nets.reduce((acc, n) => acc + Number(n?.reliability ?? 64), 0) / nets.length;
      completedPublicInfraSupport = Math.round(avgRel);
    }
  }
  if (gs.megaprojectsState?.completedIds?.length) {
    completedPublicInfraSupport = Math.min(100, (completedPublicInfraSupport ?? 68) + gs.megaprojectsState.completedIds.length * 8);
  }

  return {
    turn,
    enabled: isSystemVisible('households', gset),
    regions: params?.regions || gs.regions || undefined,
    livingRegions: isV111Match(gs) ? v111RegionsForHouseholds(params?.livingRegions || gs.livingRegions) : params?.livingRegions || gs.livingRegions || null,
    nationalSystems: params?.nationalSystems || gs.nationalSystems || null,
    industries: params?.industries || gs.industries || null,
    infraNetworks: params?.infraNetworks || gs.infraNetworks || gs.infraState || null,
    megaprojects: params?.megaprojects || gs.megaprojects || gs.megaprojectsState || null,
    nationalDevelopment: params?.nationalDevelopment || gs.nationalDevelopment || null,
    innovation: params?.innovation || gs.innovation || null,
    systemicRisk: params?.systemicRisk || gs.systemicRisk || null,
    nationalPriorities: params?.nationalPriorities || gs.nationalPriorities || null,
    economicGeography: params?.economicGeography || gs.economicGeography || null,
    workforce: params?.workforce || gs.workforce || null,
    stateCapacity: params?.stateCapacity || gs.stateCapacity || null,
    publicFinance: params?.publicFinance || gs.publicFinance || gs.publicFinanceState || null,
    publicStability:
      typeof params?.publicStability === 'number'
        ? { nationalScore: params.publicStability }
        : typeof gs.publicStability === 'number'
        ? { nationalScore: gs.publicStability }
        : gs.publicStabilityState || params?.publicStability || null,
    highInflationScenario,
    highInflationScenarioActive: highInflationScenario,
    creditShockActive,
    ...(completedPublicInfraSupport !== undefined ? { completedPublicInfraSupport } : {}),
    commodityPrices: gs.marketPrices || gs.marketState?.prices || {},
    baseCommodityPrices: gs.basePrices || {},
    completedProjects,
    crises
  };
}

// ---- Band Mapping Helpers with Hysteresis (Parts 3–8, 16, 22, 29, 78) --------------------------------

export const hhClamp = (v: number, lo = 0, hi = 100): number =>
  Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
export const v1013Clamp = hhClamp;

function scoreToProsperityBand(score: number, prev?: LivingStandardsBand, hasPrev?: boolean): LivingStandardsBand {
  const raw: LivingStandardsBand =
    score >= 78
      ? 'prosperous'
      : score >= 64
      ? 'strong'
      : score >= 46
      ? 'moderate'
      : score >= 32
      ? 'weak'
      : 'stressed';
  if (!hasPrev || !prev || prev === raw) return raw;
  const db = V1013_LIMITS.hysteresisDeadband;
  if (prev === 'strong' && raw === 'moderate' && score >= 64 - db) return 'strong';
  if (prev === 'moderate' && raw === 'strong' && score < 64 + db) return 'moderate';
  if (prev === 'moderate' && raw === 'weak' && score >= 46 - db) return 'moderate';
  return raw;
}

function scoreToAffordabilityBand(score: number, prev?: AffordabilityBand, hasPrev?: boolean): AffordabilityBand {
  const raw: AffordabilityBand =
    score >= 78
      ? 'very_affordable'
      : score >= 62
      ? 'healthy'
      : score >= 47
      ? 'tight'
      : score >= 32
      ? 'strained'
      : 'severe_pressure';
  if (!hasPrev || !prev || prev === raw) return raw;
  const db = V1013_LIMITS.hysteresisDeadband;
  if (prev === 'healthy' && raw === 'tight' && score >= 62 - db) return 'healthy';
  if (prev === 'tight' && raw === 'strained' && score >= 47 - db) return 'tight';
  if (prev === 'strained' && raw === 'tight' && score < 47 + db) return 'strained';
  return raw;
}

function scoreToSecurityBand(score: number): HouseholdSecurityBand {
  if (score >= 78) return 'very_secure';
  if (score >= 64) return 'secure';
  if (score >= 47) return 'stable';
  if (score >= 33) return 'vulnerable';
  return 'fragile';
}

function scoreToEmploymentBand(score: number): EmploymentOpportunityBand {
  if (score >= 79) return 'abundant';
  if (score >= 64) return 'strong';
  if (score >= 46) return 'balanced';
  if (score >= 32) return 'weak';
  return 'scarce';
}

function scoreToEssentialAccessBand(score: number): EssentialAccessBand {
  if (score >= 80) return 'excellent';
  if (score >= 65) return 'strong';
  if (score >= 48) return 'adequate';
  if (score >= 34) return 'strained';
  return 'critical';
}

function scoreToHousingPressureBand(score: number, prev?: HousingPressureBand, hasPrev?: boolean): HousingPressureBand {
  const raw: HousingPressureBand =
    score >= 76
      ? 'severe'
      : score >= 58
      ? 'high'
      : score >= 44
      ? 'tight'
      : score >= 26
      ? 'manageable'
      : 'low';
  if (!hasPrev || !prev || prev === raw) return raw;
  const db = V1013_LIMITS.hysteresisDeadband;
  if (prev === 'severe' && raw === 'high' && score >= 76 - db) return 'severe';
  if ((prev === 'high' || prev === 'strained') && raw === 'tight' && score >= 58 - db) return 'high';
  return raw;
}

function scoreToCostPressureBand(score: number): HouseholdCostPressureBand {
  if (score >= 76) return 'severe';
  if (score >= 61) return 'high';
  if (score >= 46) return 'elevated';
  if (score >= 28) return 'normal';
  return 'low';
}

function scoreToResilienceBand(score: number, prev?: HouseholdResilienceBand, hasPrev?: boolean): HouseholdResilienceBand {
  const raw: HouseholdResilienceBand =
    score >= 78
      ? 'very_resilient'
      : score >= 63
      ? 'resilient'
      : score >= 47
      ? 'stable'
      : score >= 33
      ? 'vulnerable'
      : 'fragile';
  if (!hasPrev || !prev || prev === raw) return raw;
  const db = V1013_LIMITS.hysteresisDeadband;
  if (prev === 'stable' && raw === 'vulnerable' && score >= 47 - db) return 'stable';
  if ((prev === 'vulnerable' || prev === 'exposed') && raw === 'stable' && score < 47 + db) return 'vulnerable';
  return raw;
}

function scoreToDomesticDemandBand(score: number, prev?: DomesticDemandBand, hasPrev?: boolean): DomesticDemandBand {
  const raw: DomesticDemandBand =
    score >= 78
      ? 'surging'
      : score >= 63
      ? 'strong'
      : score >= 46
      ? 'moderate'
      : score >= 32
      ? 'soft'
      : 'contracting';
  if (!hasPrev || !prev || prev === raw) return raw;
  const db = V1013_LIMITS.hysteresisDeadband;
  if (prev === 'strong' && raw === 'moderate' && score >= 63 - db) return 'strong';
  if (prev === 'moderate' && raw === 'soft' && score >= 46 - db) return 'moderate';
  return raw;
}

// ---- Core Engine: computeNationalHouseholdEconomy (Steps 40–78) ---------------------------------------

export function computeNationalHouseholdEconomy(
  inputs: HouseholdEconomyInputs,
  rawPersisted?: HouseholdEconomyPersisted | null,
  prevDerivedState?: NationalHouseholdEconomyState | null
): {
  state: NationalHouseholdEconomyState;
  persisted: HouseholdEconomyPersisted;
  events: HouseholdWorldReactionEvent[];
} {
  const turn = Math.max(1, Math.floor(Number(inputs.turn) || 1));
  const persisted = sanitizeHouseholdEconomyPersisted(rawPersisted, turn);
  const inputHash = householdEconomyInputHash(inputs);

  // Fast-path input-hash cache when inputs have not changed
  if (persisted.lastInputHash === inputHash && prevDerivedState && prevDerivedState.inputHash === inputHash) {
    return { state: prevDerivedState, persisted, events: [] };
  }

  const isFirstInit = persisted.initializedTurn === null && !prevDerivedState;

  const lrAny: any = inputs.livingRegions;
  const nsAny: any = inputs.nationalSystems;
  const scAny: any = inputs.industries;
  const mpAny: any = inputs.megaprojects;
  const icAny: any = inputs.innovation;
  const egAny: any = inputs.economicGeography;
  const wfAny: any = inputs.workforce;
  const stabAny: any = inputs.publicStability;
  const highInflation = Boolean(inputs.highInflationScenario || inputs.highInflationScenarioActive);

  const activeCrises = (inputs.crises || []).filter(c => c && c.status !== 'resolved');
  const completedProjects = inputs.completedProjects || [];

  // Completed megaprojects from V10.3
  const completedMegaprojectKinds = new Set<string>();
  if (mpAny?.programs && typeof mpAny.programs === 'object') {
    for (const [k, p] of Object.entries(mpAny.programs as Record<string, any>)) {
      if (p && p.status === 'completed') {
        completedMegaprojectKinds.add(String(p.kind || k));
      }
    }
  }
  if (Array.isArray(mpAny?.completedIds)) {
    for (const cid of mpAny.completedIds) completedMegaprojectKinds.add(String(cid));
  }

  // Operational V10.5 Capabilities (Part 43–44: Automation & Essential Tech)
  const isCapOperational = (capId: string): boolean => {
    const cap = icAny?.capabilities?.[capId];
    if (!cap) return false;
    const mat = typeof cap === 'string' ? cap : cap.maturity;
    return mat === 'operational' || mat === 'scaled' || mat === 'nationally_integrated';
  };
  const automatedMiningActive = isCapOperational('autonomous_extraction') || isCapOperational('automated_mining');
  const advancedRoboticsActive = isCapOperational('advanced_robotics');
  const waterTechActive = isCapOperational('water_recycling_desalination');
  const gridTechActive = isCapOperational('grid_storage_transmission') || isCapOperational('clean_energy_systems');
  const aiComputeActive = isCapOperational('ai_compute_systems') || completedMegaprojectKinds.has('australian_ai_compute_network');

  const natEnergySupplyHealth = Number(inputs.energySupplyHealth ?? 70);
  const natAgSupplyHealth = Number(inputs.agricultureSupplyHealth ?? 70);
  const natTransportHealth = Number(inputs.transportNetworkHealth ?? 70);
  const natCompletedInfraSupport = Number(inputs.completedPublicInfraSupport ?? 64);
  const natSystemicRiskPressure = Number(inputs.systemicRiskPressure ?? 18);

  // Determine active region keys: if inputs.regions explicitly specifies a subset (e.g. 7 states/territories in tests), respect it; otherwise use V1013_CORE_REGIONS
  const activeRegionKeys: readonly string[] =
    inputs.regions && Object.keys(inputs.regions).length >= 7
      ? Object.keys(inputs.regions)
      : V1013_CORE_REGIONS;

  // Regional weights for national aggregation
  const REG_WEIGHT: Record<string, number> = {
    NSW: 0.24,
    VIC: 0.22,
    QLD: 0.18,
    WA: 0.13,
    SA: 0.09,
    ACT: 0.06,
    TAS: 0.04,
    NT: 0.04
  };

  const regionalStates: Record<string, RegionalLivingStandardsState> = {};
  const nextRegHysteresis: Record<string, HouseholdRegionalHysteresis> = {};
  const regionalProsperityScores: Record<string, number> = {};
  const regionalAffordabilityScores: Record<string, number> = {};
  const regionalHousingScores: Record<string, number> = {};
  const regionalEmploymentScores: Record<string, number> = {};
  const regionalAccessScores: Record<string, number> = {};
  const regionalResilienceScores: Record<string, number> = {};
  const regionalDemandScores: Record<string, number> = {};
  const regionalEnergyPressures: Record<string, number> = {};
  const regionalTransportPressures: Record<string, number> = {};
  const regionalFoodPressures: Record<string, number> = {};
  const regionalServicePressures: Record<string, number> = {};

  for (const regionId of activeRegionKeys) {
    const expReg = inputs.regions?.[regionId];
    const lrReg: DynamicRegionalState | undefined = lrAny?.regions?.[regionId];
    const prevDerivedReg = prevDerivedState?.regions?.[regionId];
    const prevRegH: HouseholdRegionalHysteresis | undefined =
      persisted.regionalHysteresis[regionId] ||
      (prevDerivedReg
        ? {
            prosperity: prevDerivedReg.prosperity,
            affordability: prevDerivedReg.affordability,
            housingPressure: prevDerivedReg.housingPressure,
            resilience: prevDerivedReg.resilience,
            trajectory: prevDerivedReg.trajectory,
            prosperityScore: prevDerivedReg.labScores?.prosperityScore ?? 58,
            affordabilityScore: prevDerivedReg.labScores?.affordabilityScore ?? 64
          }
        : undefined);
    const hasPrevReg = Boolean(!isFirstInit && prevRegH);

    const regEvidence: HouseholdEvidence[] = [];
    const mainBenefits: HouseholdFactor[] = [];
    const mainPressures: HouseholdFactor[] = [];
    const pushEv = (sourceSystem: string, sourceId: string, factor: string, contribution: number) => {
      regEvidence.push({
        id: `hhev_${regionId}_${sourceSystem}_${sourceId}_t${turn}`,
        sourceSystem,
        sourceId,
        factor,
        contribution: Math.round(contribution * 10) / 10,
        regionIds: [regionId],
        turn,
        visibility: 'public'
      });
    };

    // 1. Regional Economy & Development Baseline (Living Regions authoritative)
    const rawEconBand = String(expReg?.economyBand || lrReg?.economy?.band || 'moderate');
    const econBandScoreMap: Record<string, number> = {
      depressed: 26,
      struggling: 28,
      weak: 40,
      moderate: 56,
      strong: 72,
      booming: 85
    };
    const econScore = Number(expReg?.economyScore ?? lrReg?.economy?.score ?? econBandScoreMap[rawEconBand] ?? 56);
    const rawDevBand = String(expReg?.developmentBand || expReg?.developmentTier || lrReg?.development?.tier || 'developing');
    const devBandScoreMap: Record<string, number> = {
      underdeveloped: 34,
      emerging: 44,
      developing: 54,
      developed: 66,
      advanced: 78,
      leading: 86
    };
    const devScore = Number(expReg?.developmentScore ?? lrReg?.development?.score ?? devBandScoreMap[rawDevBand] ?? 54);
    const momBand = String(expReg?.momentumBand || lrReg?.momentum?.band || 'stable');
    const invBand = String(expReg?.investmentPressure || expReg?.investmentBand || lrReg?.investment?.band || 'normal');

    // Sectors in this region
    const sectors: Partial<Record<LRSector, number>> = {
      ...(lrReg?.sectors || {}),
      ...(expReg?.sectors || {})
    };
    const mfgScore = Number(sectors.manufacturing || 0);
    const techScore = Number(sectors.technology || 0);
    const agScore = Number(sectors.agriculture || 0);
    const miningScore = Number(sectors.mining ?? (expReg?.exportOrientation && expReg.exportOrientation >= 75 ? expReg.exportOrientation : 0));
    const tourismScore = Number(sectors.tourism || 0);
    const finScore = Number(sectors.finance || 0);
    const researchScore = Number(sectors.research ?? expReg?.researchAndDigitalSupport ?? 0);

    // V10.1 Regional Industry State
    const scRegInds = scAny?.regions?.[regionId]?.industries || {};
    const indBoomingCount = Object.values(scRegInds).filter(
      (ind: any) => ind && (ind.condition === 'booming' || ind.condition === 'strong')
    ).length;

    // V10.8 Economic Geography Clusters in this region (Parts 38–39)
    const regClusters: any[] = Array.isArray(egAny?.clusters)
      ? egAny.clusters.filter((c: any) => c && c.regionId === regionId && c.status !== 'none')
      : [];
    const egRegState: any = egAny?.regions?.[regionId];
    const expClusterStrength = Number(expReg?.clusterStrength ?? 50);
    const expClusterConc = Number(expReg?.clusterConcentration ?? 38);
    const hasDominantCluster =
      expClusterStrength >= 75 ||
      regClusters.some((c: any) => c.status === 'dominant' || c.status === 'advanced' || c.maturity === 'dominant') ||
      egRegState?.clusterMaturity === 'dominant' ||
      egRegState?.specializationStrength >= 78;
    const hasActiveCluster =
      hasDominantCluster ||
      expClusterStrength >= 62 ||
      regClusters.length > 0 ||
      egRegState?.clusterMaturity === 'established' ||
      egRegState?.clusterMaturity === 'emerging';

    // V10.10 Workforce conditions in this region (Parts 41–44)
    const wfReg: any = wfAny?.regions?.[regionId];
    const wfTightOrHighDemand =
      expReg?.workforceStrain === 'tight' ||
      expReg?.workforceStrain === 'strained' ||
      (wfReg &&
        (wfReg.overallPressure === 'tight' ||
          wfReg.overallPressure === 'strained' ||
          Number(wfReg.demandScore || 0) >= 65));
    const wfSevereBottleneck =
      expReg?.workforceStrain === 'severe' ||
      wfReg?.overallPressure === 'critical_bottleneck' ||
      wfReg?.overallPressure === 'shortage';

    // Regional Crises (Parts 73–76)
    const regCrises = activeCrises.filter(c => (c.regionIds || []).includes(regionId));
    const expCrisisSev = Number(expReg?.crisisSeverity || 0);
    const hasEnergyCrisis = regCrises.some(c =>
      /energy|grid|power|blackout|coal|gas/.test(`${c.id} ${c.name || ''} ${c.category || ''} ${c.kind || ''}`.toLowerCase())
    );
    const hasWaterCrisis = regCrises.some(c =>
      /water|drought|desal|river/.test(`${c.id} ${c.name || ''} ${c.category || ''} ${c.kind || ''}`.toLowerCase())
    );
    const hasTransportCrisis = regCrises.some(c =>
      /port|rail|freight|transport|corridor|logistics/.test(`${c.id} ${c.name || ''} ${c.category || ''} ${c.kind || ''}`.toLowerCase())
    );
    const hasCommodityCrash = regCrises.some(c =>
      /commodity|mining|resource_crash|export_shock/.test(`${c.id} ${c.name || ''} ${c.category || ''} ${c.kind || ''}`.toLowerCase())
    );
    const hasGeneralCrisis = regCrises.length > 0 || expCrisisSev > 0;

    // Completed regional/national infrastructure benefiting this region (Parts 45–50, 56–58)
    const regCompletedProjs = completedProjects.filter(
      p => (!p.regionId || p.regionId === regionId) && (p.status === 'completed' || p.status === 'operational' || p.status === 'active')
    );
    const hasWaterInfra =
      regCompletedProjs.some(p => /water|desal|pipeline|irrigation|recycling/.test(`${p.id} ${p.title} ${p.projectType}`.toLowerCase())) ||
      (completedMegaprojectKinds.has('national_water_security') && ['SA', 'VIC', 'NSW', 'QLD', 'WA'].includes(regionId)) ||
      completedMegaprojectKinds.has('mp_water_grid') ||
      waterTechActive;
    const hasEnergyInfra =
      regCompletedProjs.some(p => /energy|grid|solar|wind|hydro|battery|interconnector/.test(`${p.id} ${p.title} ${p.projectType}`.toLowerCase())) ||
      (completedMegaprojectKinds.has('eastern_energy_supergrid') && ['NSW', 'VIC', 'QLD', 'SA', 'ACT', 'TAS'].includes(regionId)) ||
      completedMegaprojectKinds.has('mp_clean_grid') ||
      gridTechActive;
    const hasTransportInfra =
      regCompletedProjs.some(p => /rail|freight|port|corridor|highway|transport|transit/.test(`${p.id} ${p.title} ${p.projectType}`.toLowerCase())) ||
      (completedMegaprojectKinds.has('national_high_speed_rail') && ['NSW', 'VIC', 'QLD', 'ACT'].includes(regionId));
    const hasDigitalInfra =
      regCompletedProjs.some(p => /digital|compute|fibre|cyber|telecom/.test(`${p.id} ${p.title} ${p.projectType}`.toLowerCase())) ||
      aiComputeActive;
    const hasHousingInfra = regCompletedProjs.some(p =>
      /housing|urban|precinct|community/.test(`${p.id} ${p.title} ${p.projectType}`.toLowerCase())
    );

    // 2. Employment Opportunity Calculation (Step 41, 54; Parts 6, 41–44)
    let employmentScore =
      expReg?.employmentSupportScore !== undefined
        ? expReg.employmentSupportScore * 0.52 + econScore * 0.34 + devScore * 0.14
        : econScore * 0.62 + devScore * 0.25 + 10;
    if (rawEconBand === 'booming') {
      employmentScore += 12;
      pushEv('living_regions', 'economy_booming', `${regionId} booming regional economy expands job opportunities`, 12);
      mainBenefits.push({
        id: `ben_emp_boom_${regionId}`,
        label: 'Booming regional economy',
        category: 'economy',
        direction: 'benefit',
        magnitude: 'high',
        sourceSystem: 'living_regions',
        explanation: `${regionId}'s booming economy provides strong household employment demand.`
      });
    } else if (rawEconBand === 'strong') {
      employmentScore += 7;
      pushEv('living_regions', 'economy_strong', `${regionId} strong regional economy supports employment`, 7);
    } else if (rawEconBand === 'weak' || rawEconBand === 'depressed' || rawEconBand === 'struggling') {
      employmentScore -= 12;
      pushEv('living_regions', 'economy_weak', `Weak regional economy limits employment opportunity in ${regionId}`, -12);
    }

    if (momBand === 'rapid_growth' || momBand === 'booming' || momBand === 'growing') {
      employmentScore += momBand === 'growing' ? 4 : 6;
    } else if (momBand === 'declining') {
      employmentScore -= 8;
    }

    if (hasDominantCluster) {
      employmentScore += 8;
      pushEv('economic_geography', 'dominant_cluster', `Dominant regional cluster in ${regionId} creates deep job opportunity`, 8);
      mainBenefits.push({
        id: `ben_cluster_${regionId}`,
        label: 'Regional industry cluster',
        category: 'cluster',
        direction: 'benefit',
        magnitude: 'high',
        sourceSystem: 'economic_geography',
        explanation: `Concentrated industrial/tech specialization in ${regionId} elevates skilled employment opportunity.`
      });
    } else if (hasActiveCluster) {
      employmentScore += 4;
      pushEv('economic_geography', 'active_cluster', `Emerging/established cluster in ${regionId} supports employment`, 4);
    }

    if (wfTightOrHighDemand) {
      employmentScore += 5;
      pushEv('workforce', 'high_labor_demand', `High workforce demand in ${regionId} strengthens household job opportunity`, 5);
    }
    if (hasTransportInfra) {
      employmentScore += 4;
      pushEv('infrastructure', 'transport_access', `Transport connectivity in ${regionId} broadens employment reach`, 4);
    }
    if (hasDigitalInfra) {
      employmentScore += 3;
    }
    if (hasCommodityCrash) {
      employmentScore -= 16;
      pushEv('crises', 'commodity_crash', `Commodity crash in ${regionId} sharply reduces resource employment opportunity`, -16);
    } else if (expCrisisSev > 0) {
      employmentScore -= Math.round(expCrisisSev * 0.16);
    } else if (hasGeneralCrisis) {
      employmentScore -= 7;
    }

    // Part 43–44: Automation changes skill composition, never applies a fixed living-standard penalty
    let employmentCompositionNote: string | undefined;
    const regAutomationActive = Boolean(expReg?.automationActive) || (automatedMiningActive && (miningScore >= 40 || regionId === 'WA' || regionId === 'QLD'));
    if (regAutomationActive) {
      const hasTechAdaptation =
        Number(expReg?.researchAndDigitalSupport ?? researchScore) >= 55 ||
        techScore >= 45 ||
        hasDigitalInfra;
      if (hasTechAdaptation) {
        employmentScore += 5;
        employmentCompositionNote =
          'Automated mining shifted demand from general extraction roles to technical/digital roles, supported by regional research and digital capacity.';
        pushEv('innovation', 'automation_adapted', 'Automation paired with technical/research capacity upgraded regional opportunity', 5);
      } else {
        employmentCompositionNote =
          'Automated mining reduced general extraction labor demand while raising engineering/digital skill requirements; regional transition is mixed until technical training/research expands.';
        pushEv('innovation', 'automation_shift', 'Automation shifted employment composition toward higher-skill technical roles', 0);
      }
    } else if (advancedRoboticsActive && mfgScore >= 40) {
      employmentCompositionNote =
        'Advanced robotics shifted manufacturing opportunity toward precision engineering and digital operations.';
    }

    employmentScore = hhClamp(Math.round(employmentScore));
    const employmentOpportunity = scoreToEmploymentBand(employmentScore);

    // 3. Housing Pressure Calculation (Step 42, 56; Parts 8–9, 38–40)
    const lrHousingNeed = String(
      expReg?.housingNeedSeverity ||
        lrReg?.needs?.find((n: any) => n.category === 'housing' && n.status !== 'resolved')?.severity ||
        'none'
    );
    let housingPressureScore = 20;
    if (lrHousingNeed === 'critical') {
      housingPressureScore += 42;
      pushEv('living_regions', 'housing_need_critical', `Critical Living Regions housing need in ${regionId}`, -20);
      mainPressures.push({
        id: `pres_housing_need_${regionId}`,
        label: 'Critical housing need',
        category: 'housing',
        direction: 'pressure',
        magnitude: 'severe',
        sourceSystem: 'living_regions',
        explanation: `Living Regions identifies a critical housing capacity shortage in ${regionId}.`
      });
    } else if (lrHousingNeed === 'high') {
      housingPressureScore += 28;
      pushEv('living_regions', 'housing_need_high', `High Living Regions housing need in ${regionId}`, -14);
      mainPressures.push({
        id: `pres_housing_high_${regionId}`,
        label: 'High housing need',
        category: 'housing',
        direction: 'pressure',
        magnitude: 'high',
        sourceSystem: 'living_regions',
        explanation: `Housing supply in ${regionId} is lagging behind regional demand.`
      });
    } else if (lrHousingNeed === 'moderate') {
      housingPressureScore += 14;
    } else if (lrHousingNeed === 'low') {
      housingPressureScore += 4;
    }

    if (invBand === 'overheated') {
      housingPressureScore += 18;
      pushEv('living_regions', 'investment_overheated', `Overheated investment pressure in ${regionId} intensifies housing strain`, -10);
      mainPressures.push({
        id: `pres_overheated_${regionId}`,
        label: 'Overheated investment pressure',
        category: 'housing',
        direction: 'pressure',
        magnitude: 'high',
        sourceSystem: 'living_regions',
        explanation: `Rapid capital inflow in ${regionId} is outrunning local housing and urban capacity.`
      });
    } else if (invBand === 'high') {
      housingPressureScore += 10;
    }

    if (rawEconBand === 'booming') housingPressureScore += 6;
    if (expClusterConc >= 65) {
      const concAdd = Math.round((expClusterConc - 55) * 0.45);
      housingPressureScore += concAdd;
      pushEv('economic_geography', 'cluster_concentration', `High cluster concentration in ${regionId} intensifies urban housing pressure`, -concAdd);
    } else if (hasDominantCluster) {
      housingPressureScore += 8;
      pushEv('economic_geography', 'cluster_housing_pressure', `Dominant cluster concentration in ${regionId} adds urban housing demand`, -6);
    }
    if (wfSevereBottleneck) housingPressureScore += 6;
    if (hasHousingInfra) {
      housingPressureScore -= 14;
      pushEv('infrastructure', 'housing_infra', `Urban/housing infrastructure investment in ${regionId} eases housing pressure`, 10);
    }
    if (hasTransportInfra) {
      housingPressureScore -= 5;
    }

    housingPressureScore = hhClamp(Math.round(housingPressureScore));
    const housingPressure = scoreToHousingPressureBand(housingPressureScore, prevRegH?.housingPressure, hasPrevReg);

    // 4. Essential Access Calculation (Step 43, 55; Parts 7, 45–50)
    const infraBand = String(expReg?.infrastructureBand || lrReg?.infrastructure?.band || 'moderate');
    const infraBaseMap: Record<string, number> = {
      poor: 30,
      basic: 44,
      moderate: 58,
      strong: 72,
      excellent: 84
    };
    const explicitInfraAvg =
      expReg?.essentialInfraScore !== undefined ||
      expReg?.waterAccessScore !== undefined ||
      expReg?.energyAccessScore !== undefined ||
      expReg?.transportAccessScore !== undefined
        ? (Number(expReg?.essentialInfraScore ?? 68) * 0.35 +
            Number(expReg?.waterAccessScore ?? 68) * 0.25 +
            Number(expReg?.energyAccessScore ?? 68) * 0.22 +
            Number(expReg?.transportAccessScore ?? 68) * 0.18)
        : undefined;

    let essentialAccessScore = Number(
      explicitInfraAvg ??
        expReg?.infrastructureQuality ??
        lrReg?.infrastructure?.quality ??
        infraBaseMap[infraBand] ??
        64
    );

    // Incorporate national completed public infrastructure support
    essentialAccessScore += Math.round((natCompletedInfraSupport - 64) * 0.22);

    const lrWaterNeed = String(
      expReg?.waterNeedSeverity ||
        lrReg?.needs?.find((n: any) => n.category === 'water' && n.status !== 'resolved')?.severity ||
        'none'
    );
    const lrEnergyNeed = String(
      expReg?.energyNeedSeverity ||
        lrReg?.needs?.find((n: any) => n.category === 'energy' && n.status !== 'resolved')?.severity ||
        'none'
    );
    const lrTransportNeed = String(
      expReg?.transportNeedSeverity ||
        lrReg?.needs?.find((n: any) => n.category === 'transport' && n.status !== 'resolved')?.severity ||
        'none'
    );

    const nsRegNets = nsAny?.regions?.[regionId]?.networks || {};
    const waterCond = String(nsRegNets.water?.condition || 'healthy');
    const energyCond = String(nsRegNets.energy?.condition || 'healthy');
    const freightCond = String(nsRegNets.freight?.condition || 'healthy');
    const digitalCond = String(nsRegNets.digital?.condition || 'healthy');

    if (hasWaterInfra || waterCond === 'surplus') {
      essentialAccessScore += 10;
      pushEv('infrastructure', 'water_access', `Strong water infrastructure in ${regionId} improves household essential access`, 10);
      mainBenefits.push({
        id: `ben_water_${regionId}`,
        label: 'Reliable water security',
        category: 'access',
        direction: 'benefit',
        magnitude: 'high',
        sourceSystem: 'national_systems',
        explanation: `Completed water infrastructure provides secure household essential access in ${regionId}.`
      });
    }
    if (hasEnergyInfra || energyCond === 'surplus') {
      essentialAccessScore += 8;
      pushEv('infrastructure', 'energy_access', `Reliable energy network in ${regionId} supports household essential access`, 8);
    }
    if (hasTransportInfra || freightCond === 'surplus') {
      essentialAccessScore += 6;
      pushEv('infrastructure', 'transport_access_essential', `Strong transport network in ${regionId} improves essential access`, 6);
    }
    if (hasDigitalInfra || digitalCond === 'surplus') {
      essentialAccessScore += 4;
    }

    if (lrWaterNeed === 'critical' || waterCond === 'critical' || waterCond === 'bottlenecked' || hasWaterCrisis) {
      essentialAccessScore -= 16;
      pushEv('national_systems', 'water_strain', `Water scarcity/restriction in ${regionId} degrades household essential access`, -16);
      mainPressures.push({
        id: `pres_water_${regionId}`,
        label: 'Water access strain',
        category: 'access',
        direction: 'pressure',
        magnitude: 'severe',
        sourceSystem: 'national_systems',
        explanation: `Water network strain or drought in ${regionId} directly reduces household essential access.`
      });
    } else if (lrWaterNeed === 'high' || waterCond === 'strained') {
      essentialAccessScore -= 8;
    }

    if (lrEnergyNeed === 'critical' || energyCond === 'critical' || energyCond === 'bottlenecked' || hasEnergyCrisis) {
      essentialAccessScore -= 14;
      pushEv('national_systems', 'energy_strain', `Energy disruption/strain in ${regionId} weakens essential service reliability`, -14);
      mainPressures.push({
        id: `pres_energy_${regionId}`,
        label: 'Energy reliability strain',
        category: 'access',
        direction: 'pressure',
        magnitude: 'high',
        sourceSystem: 'national_systems',
        explanation: `Energy grid constraints in ${regionId} expose households to service and cost strain.`
      });
    } else if (lrEnergyNeed === 'high' || energyCond === 'strained') {
      essentialAccessScore -= 7;
    }

    if (lrTransportNeed === 'critical' || freightCond === 'critical' || freightCond === 'bottlenecked' || hasTransportCrisis) {
      essentialAccessScore -= 10;
    } else if (lrTransportNeed === 'high' || freightCond === 'strained') {
      essentialAccessScore -= 6;
    }

    if (expCrisisSev > 0) {
      essentialAccessScore -= Math.round(expCrisisSev * 0.14);
    }

    essentialAccessScore = hhClamp(Math.round(essentialAccessScore));
    const essentialAccess = scoreToEssentialAccessBand(essentialAccessScore);

    // 5. Regional Cost Pressure Components (Steps 44–50; Parts 15–20)
    // Explicitly block non-CPI commodity price averaging (Part 17, Step 50).
    let regEnergyCost = 28;
    if (natEnergySupplyHealth < 55) {
      regEnergyCost += Math.round((60 - natEnergySupplyHealth) * 0.65);
    }
    if (expReg?.energyAccessScore !== undefined && expReg.energyAccessScore < 55) {
      regEnergyCost += Math.round((60 - expReg.energyAccessScore) * 0.5);
    }
    if (hasEnergyCrisis || energyCond === 'critical' || energyCond === 'bottlenecked' || lrEnergyNeed === 'critical') {
      regEnergyCost += 30;
    } else if (energyCond === 'strained' || lrEnergyNeed === 'high') {
      regEnergyCost += 16;
    }
    if (hasEnergyInfra || (expReg?.energyAccessScore !== undefined && expReg.energyAccessScore >= 78)) {
      regEnergyCost -= 10;
    }

    let regTransportCost = 28;
    if (natTransportHealth < 55) {
      regTransportCost += Math.round((60 - natTransportHealth) * 0.6);
    }
    if (expReg?.transportAccessScore !== undefined && expReg.transportAccessScore < 55) {
      regTransportCost += Math.round((60 - expReg.transportAccessScore) * 0.45);
    }
    if (hasTransportCrisis || freightCond === 'critical' || freightCond === 'bottlenecked' || lrTransportNeed === 'critical') {
      regTransportCost += 26;
    } else if (freightCond === 'strained' || lrTransportNeed === 'high' || invBand === 'overheated') {
      regTransportCost += 14;
    }
    if (hasTransportInfra || (expReg?.transportAccessScore !== undefined && expReg.transportAccessScore >= 78)) {
      regTransportCost -= 8;
    }

    let regFoodCost = 26;
    if (natAgSupplyHealth < 55) {
      regFoodCost += Math.round((60 - natAgSupplyHealth) * 0.65);
    }
    if (expReg?.waterAccessScore !== undefined && expReg.waterAccessScore < 55) {
      regFoodCost += Math.round((60 - expReg.waterAccessScore) * 0.45);
    }
    const agIndCond = String(scRegInds.agriculture?.condition || scAny?.national?.industries?.agriculture?.condition || 'healthy');
    if (hasWaterCrisis || lrWaterNeed === 'critical' || agIndCond === 'disrupted' || agIndCond === 'constrained') {
      regFoodCost += 26;
    } else if (lrWaterNeed === 'high') {
      regFoodCost += 12;
    }
    if (hasWaterInfra || (expReg?.waterAccessScore !== undefined && expReg.waterAccessScore >= 78)) {
      regFoodCost -= 8;
    }

    let regServiceCost = 28;
    if (invBand === 'overheated') regServiceCost += 16;
    else if (invBand === 'high') regServiceCost += 8;
    if (highInflation) {
      regEnergyCost += 14;
      regTransportCost += 14;
      regFoodCost += 14;
      regServiceCost += 16;
      pushEv('scenario', 'high_inflation', 'High Inflation scenario elevates household essential and service costs', -14);
    }

    regEnergyCost = hhClamp(Math.round(regEnergyCost));
    regTransportCost = hhClamp(Math.round(regTransportCost));
    regFoodCost = hhClamp(Math.round(regFoodCost));
    regServiceCost = hhClamp(Math.round(regServiceCost));

    regionalEnergyPressures[regionId] = regEnergyCost;
    regionalTransportPressures[regionId] = regTransportCost;
    regionalFoodPressures[regionId] = regFoodCost;
    regionalServicePressures[regionId] = regServiceCost;

    const regCompositeCostPressure = hhClamp(
      Math.round(
        housingPressureScore * 0.36 +
          regEnergyCost * 0.2 +
          regTransportCost * 0.16 +
          regFoodCost * 0.16 +
          regServiceCost * 0.12
      )
    );

    // 6. Regional Household Prosperity (Step 40, 51; Parts 11–14)
    const sectorBreadth = [mfgScore, techScore, agScore, tourismScore, finScore, researchScore].filter(s => s >= 35).length;
    const isExportEnclaveOnly =
      (miningScore >= 70 && sectorBreadth <= 1 && devScore < 58) ||
      (Boolean(inputs.exportSectorBoom) && Number(expReg?.exportOrientation || 0) < 60 && rawEconBand !== 'strong' && rawEconBand !== 'booming');
    let prosperityScore =
      econScore * 0.38 +
      employmentScore * 0.28 +
      essentialAccessScore * 0.18 +
      devScore * 0.16 +
      (natCompletedInfraSupport - 64) * 0.18;

    if (Boolean(inputs.exportSectorBoom) && Number(expReg?.exportOrientation || 0) >= 75) {
      prosperityScore += 6;
      pushEv('industries', 'export_boom_region', `Export boom in ${regionId} elevates regional incomes and activity`, 6);
    } else if (miningScore >= 70 && sectorBreadth <= 1 && devScore < 58) {
      prosperityScore -= 8;
      pushEv('industries', 'export_concentration', `Export-concentrated growth in ${regionId} translates only partially into broad household prosperity`, -8);
    } else if (sectorBreadth >= 3) {
      prosperityScore += 5;
      pushEv('living_regions', 'diverse_sectors', `Diverse household-facing sectors in ${regionId} broaden household prosperity`, 5);
    }
    if (indBoomingCount >= 2 && !isExportEnclaveOnly) {
      prosperityScore += 5;
    }
    if (regCompositeCostPressure >= 70) {
      prosperityScore -= 5;
    }
    if (expCrisisSev > 0) {
      const cPen = Math.round(expCrisisSev * 0.24);
      prosperityScore -= cPen;
      pushEv('crises', 'regional_crisis_sev', `Active crisis in ${regionId} weighs on household prosperity`, -cPen);
    } else if (hasGeneralCrisis) {
      prosperityScore -= 8;
      pushEv('crises', 'regional_crisis', `Active crisis in ${regionId} weighs on household prosperity`, -8);
    }

    prosperityScore = hhClamp(Math.round(prosperityScore));
    const prosperity = scoreToProsperityBand(prosperityScore, prevRegH?.prosperity, hasPrevReg);

    // 7. Regional Affordability (Step 52; Parts 4, 11–13, 20)
    const economicCapacityForAffordability = econScore * 0.45 + employmentScore * 0.35 + essentialAccessScore * 0.2;
    let affordabilityScore =
      62 +
      (economicCapacityForAffordability - 58) * 0.48 -
      (housingPressureScore - 30) * 0.62 -
      (regCompositeCostPressure - 30) * 0.52;

    if (lrHousingNeed === 'critical') affordabilityScore -= 10;
    if (invBand === 'overheated' && housingPressureScore >= 58) affordabilityScore -= 8;
    if (essentialAccessScore >= 72 && housingPressureScore <= 35) affordabilityScore += 6;

    affordabilityScore = hhClamp(Math.round(affordabilityScore));
    const affordability = scoreToAffordabilityBand(affordabilityScore, prevRegH?.affordability, hasPrevReg);

    // 8. Regional Household Resilience (Step 53; Parts 29, 72–77)
    const regStability = Number(
      expReg?.stabilityScore ??
        lrReg?.stability?.value ??
        stabAny?.regionalScores?.[regionId] ??
        stabAny?.nationalScore ??
        (typeof stabAny === 'number' ? stabAny : 70)
    );
    let resilienceScore =
      affordabilityScore * 0.32 +
      essentialAccessScore * 0.28 +
      employmentScore * 0.22 +
      (sectorBreadth >= 3 ? 68 : sectorBreadth === 2 ? 58 : 48) * 0.08 +
      hhClamp(regStability) * 0.1;

    if (natSystemicRiskPressure >= 40) {
      const baseStrong = essentialAccessScore >= 75 && affordabilityScore >= 60;
      resilienceScore -= baseStrong
        ? Math.round((natSystemicRiskPressure - 35) * 0.22)
        : Math.round((natSystemicRiskPressure - 30) * 0.45);
    }
    if (inputs.creditShockActive) {
      const shockPenalty = affordabilityScore < 48 || housingPressureScore >= 65 ? 14 : 6;
      resilienceScore -= shockPenalty;
      pushEv('crises', 'credit_shock', `Credit shock pressures household financial resilience in ${regionId}`, -shockPenalty);
    }
    if (expCrisisSev > 0) {
      resilienceScore -= Math.round(expCrisisSev * 0.24);
    } else if (hasGeneralCrisis) {
      resilienceScore -= 8;
    }
    if (hasWaterInfra && hasEnergyInfra) {
      resilienceScore += 5;
    }

    resilienceScore = hhClamp(Math.round(resilienceScore));
    const resilience = scoreToResilienceBand(resilienceScore, prevRegH?.resilience, hasPrevReg);

    // 9. Regional Domestic Demand Strength & Growth Distribution
    let regDemandScore =
      prosperityScore * 0.36 +
      affordabilityScore * 0.26 +
      resilienceScore * 0.22 +
      employmentScore * 0.16;
    if (regCompositeCostPressure >= 68) regDemandScore -= 8;
    if (inputs.creditShockActive) {
      regDemandScore -= resilience === 'very_resilient' || resilience === 'resilient' ? 5 : 14;
    }
    regDemandScore = hhClamp(Math.round(regDemandScore));
    const domesticDemandStrength = scoreToDomesticDemandBand(regDemandScore);

    const growthDistribution: RegionalLivingStandardsState['growthDistribution'] =
      isExportEnclaveOnly || (prosperityScore >= 68 && affordabilityScore <= 44)
        ? 'narrow'
        : sectorBreadth >= 3 && affordabilityScore >= 55 && essentialAccessScore >= 60
        ? 'broad'
        : 'mixed';

    // Regional Trajectory with Hysteresis (Part 78)
    let trajectory: LivingStandardsTrajectory = 'stable';
    if (hasPrevReg && prevRegH) {
      const pDelta = prosperityScore - prevRegH.prosperityScore;
      const aDelta = affordabilityScore - prevRegH.affordabilityScore;
      const combinedDelta = pDelta * 0.55 + aDelta * 0.45;
      if (combinedDelta <= -8 || (affordability === 'severe_pressure' && prevRegH.affordability !== 'severe_pressure')) {
        trajectory = 'deteriorating';
      } else if (combinedDelta <= -3.5) {
        trajectory = 'weakening';
      } else if (combinedDelta >= 4) {
        trajectory = 'improving';
      }
    } else {
      if (momBand === 'rapid_growth' || momBand === 'booming' || momBand === 'growing') {
        trajectory = affordability === 'severe_pressure' ? 'weakening' : 'improving';
      } else if (momBand === 'declining' || hasGeneralCrisis) {
        trajectory = 'weakening';
      }
    }

    if (mainBenefits.length === 0 && employmentScore >= 55) {
      mainBenefits.push({
        id: `ben_emp_base_${regionId}`,
        label: 'Steady employment opportunity',
        category: 'employment',
        direction: 'benefit',
        magnitude: employmentScore >= 70 ? 'high' : 'moderate',
        sourceSystem: 'living_regions',
        explanation: `${regionId} maintains ${EMPLOYMENT_OPPORTUNITY_LABEL[employmentOpportunity].toLowerCase()} employment opportunity.`
      });
    }
    if (mainPressures.length === 0 && regCompositeCostPressure >= 48) {
      mainPressures.push({
        id: `pres_cost_base_${regionId}`,
        label: 'Elevated household cost pressure',
        category: 'cost',
        direction: 'pressure',
        magnitude: regCompositeCostPressure >= 65 ? 'high' : 'moderate',
        sourceSystem: 'households',
        explanation: `Housing and essential service costs create ${AFFORDABILITY_LABEL[affordability].toLowerCase()} affordability in ${regionId}.`
      });
    }

    const topDrivers: string[] = [
      ...mainBenefits.slice(0, 2).map(b => b.label),
      ...mainPressures.slice(0, 2).map(p => p.label)
    ];

    regionalProsperityScores[regionId] = prosperityScore;
    regionalAffordabilityScores[regionId] = affordabilityScore;
    regionalHousingScores[regionId] = housingPressureScore;
    regionalEmploymentScores[regionId] = employmentScore;
    regionalAccessScores[regionId] = essentialAccessScore;
    regionalResilienceScores[regionId] = resilienceScore;
    regionalDemandScores[regionId] = regDemandScore;

    regionalStates[regionId] = {
      regionId,
      prosperity,
      affordability,
      employmentOpportunity,
      essentialAccess,
      housingPressure,
      resilience,
      domesticDemandStrength,
      demandContribution: domesticDemandStrength,
      growthDistribution,
      mainBenefits: mainBenefits.slice(0, 4),
      mainPressures: mainPressures.slice(0, 4),
      topDrivers,
      trajectory,
      evidence: regEvidence.slice(0, V1013_LIMITS.maxEvidencePerList),
      ...(employmentCompositionNote ? { employmentCompositionNote } : {}),
      labScores: {
        prosperityScore,
        affordabilityScore,
        housingPressureScore,
        employmentScore,
        essentialAccessScore,
        resilienceScore,
        costPressureScore: regCompositeCostPressure,
        transportPressureScore: regTransportCost
      }
    };

    nextRegHysteresis[regionId] = {
      prosperity,
      affordability,
      housingPressure,
      resilience,
      trajectory,
      prosperityScore,
      affordabilityScore
    };
  }

  // ---- Step 57–59: National Aggregation, Growth Distribution & Regional Divergence ----------------------

  const weightedAvg = (map: Record<string, number>): number => {
    let sum = 0;
    let wSum = 0;
    for (const r of activeRegionKeys) {
      const w = REG_WEIGHT[r] || 0.1;
      sum += (map[r] ?? 55) * w;
      wSum += w;
    }
    return Math.round(sum / Math.max(0.01, wSum));
  };

  const natProsperityScore = weightedAvg(regionalProsperityScores);
  const natAffordabilityScore = weightedAvg(regionalAffordabilityScores);
  const natHousingScore = weightedAvg(regionalHousingScores);
  const natEmploymentScore = weightedAvg(regionalEmploymentScores);
  const natAccessScore = weightedAvg(regionalAccessScores);
  const natResilienceScore = weightedAvg(regionalResilienceScores);
  const natEnergyCost = weightedAvg(regionalEnergyPressures);
  const natTransportCost = weightedAvg(regionalTransportPressures);
  const natFoodCost = weightedAvg(regionalFoodPressures);
  const natServiceCost = weightedAvg(regionalServicePressures);

  const hasPrevNat = !isFirstInit;
  const prevNat =
    persisted.initializedTurn !== null
      ? persisted.nationalHysteresis
      : prevDerivedState
      ? {
          prosperity: prevDerivedState.national.prosperity,
          affordability: prevDerivedState.national.affordability,
          housingPressure: prevDerivedState.national.housingPressure,
          financialResilience: prevDerivedState.national.financialResilience,
          domesticDemand: prevDerivedState.domesticDemand.overall,
          distribution: prevDerivedState.national.distribution,
          trajectory: prevDerivedState.national.trajectory,
          prosperityScore: prevDerivedState.national.labScores?.prosperityScore ?? 58,
          affordabilityScore: prevDerivedState.national.labScores?.affordabilityScore ?? 64,
          demandScore: prevDerivedState.domesticDemand.householdCapacity ?? 58
        }
      : persisted.nationalHysteresis;

  const natProsperity = scoreToProsperityBand(natProsperityScore, prevNat.prosperity, hasPrevNat);
  const natAffordability = scoreToAffordabilityBand(natAffordabilityScore, prevNat.affordability, hasPrevNat);
  const natHousingPressure = scoreToHousingPressureBand(natHousingScore, prevNat.housingPressure, hasPrevNat);
  const natEmployment = scoreToEmploymentBand(natEmploymentScore);
  const natEssentialAccess = scoreToEssentialAccessBand(natAccessScore);
  const natResilience = scoreToResilienceBand(natResilienceScore, prevNat.financialResilience, hasPrevNat);
  const natSecurityScore = Math.round(natResilienceScore * 0.55 + natAffordabilityScore * 0.25 + natEmploymentScore * 0.2);
  const natSecurity = scoreToSecurityBand(natSecurityScore);

  // Regional Prosperity & Living-Standards Spread (Parts 32–37)
  const regCompositeLivingScores: Array<{ regionId: string; score: number }> = activeRegionKeys
    .map(r => ({
      regionId: r,
      score: Math.round(
        regionalProsperityScores[r] * 0.45 +
          regionalAffordabilityScores[r] * 0.25 +
          regionalAccessScores[r] * 0.15 +
          regionalEmploymentScores[r] * 0.15
      )
    }))
    .sort((a, b) => b.score - a.score);

  const topLiving = regCompositeLivingScores[0];
  const secondLiving = regCompositeLivingScores[1];
  const bottomLiving = regCompositeLivingScores[regCompositeLivingScores.length - 1];
  const secondBottomLiving = regCompositeLivingScores[regCompositeLivingScores.length - 2];
  const livingSpread = topLiving.score - bottomLiving.score;

  const strongProsperityRegions = activeRegionKeys.filter(
    r => regionalStates[r].prosperity === 'strong' || regionalStates[r].prosperity === 'prosperous'
  );
  const strainedAffordabilityRegions = activeRegionKeys.filter(
    r => regionalStates[r].affordability === 'strained' || regionalStates[r].affordability === 'severe_pressure'
  );
  const healthyAffordabilityRegions = activeRegionKeys.filter(
    r => regionalStates[r].affordability === 'healthy' || regionalStates[r].affordability === 'very_affordable'
  );

  let distribution: HouseholdDistributionBand = 'mixed';
  if (strongProsperityRegions.length >= 4 && livingSpread <= 18 && strainedAffordabilityRegions.length <= 1) {
    distribution = 'broad_based';
  } else if (livingSpread >= 24 || (strongProsperityRegions.length <= 2 && livingSpread >= 18)) {
    distribution = livingSpread >= 34 ? 'highly_uneven' : 'uneven';
  } else if (strainedAffordabilityRegions.length >= 3) {
    distribution = 'uneven';
  }

  // Regional Divergences (Parts 34–35)
  const divergences: RegionalLivingStandardsDivergence[] = [];
  if (livingSpread >= 14) {
    const strongerIds = [topLiving.regionId, ...(secondLiving.score >= topLiving.score - 6 ? [secondLiving.regionId] : [])];
    const weakerIds = [bottomLiving.regionId, ...(secondBottomLiving.score <= bottomLiving.score + 6 ? [secondBottomLiving.regionId] : [])];
    const drivers: string[] = [];
    if (regionalEmploymentScores[topLiving.regionId] - regionalEmploymentScores[bottomLiving.regionId] >= 12) {
      drivers.push('employment opportunity gap');
    }
    if (regionalAccessScores[topLiving.regionId] - regionalAccessScores[bottomLiving.regionId] >= 10) {
      drivers.push('essential infrastructure access');
    }
    if (egAny?.clusters?.length || egAny?.concentration?.band === 'high' || egAny?.concentration?.band === 'extreme') {
      drivers.push('advanced-industry cluster concentration');
    }
    if (drivers.length === 0) drivers.push('uneven regional economic development');

    divergences.push({
      id: `div_${strongerIds.join('_')}_vs_${weakerIds.join('_')}`,
      strongerRegionIds: strongerIds,
      weakerRegionIds: weakerIds,
      leadingRegionId: strongerIds[0],
      laggingRegionId: weakerIds[0],
      severity: livingSpread >= 26 ? 'high' : livingSpread >= 18 ? 'meaningful' : 'low',
      drivers,
      explanation: `${strongerIds.join(' & ')} (${LIVING_STANDARDS_LABEL[regionalStates[strongerIds[0]].prosperity]} prosperity) outpace ${weakerIds.join(' & ')} (${LIVING_STANDARDS_LABEL[regionalStates[weakerIds[0]].prosperity]} prosperity) due to ${drivers.join(', ')}.`,
      evidence: [
        ...(regionalStates[strongerIds[0]]?.evidence.slice(0, 2) || []),
        ...(regionalStates[weakerIds[0]]?.evidence.slice(0, 2) || [])
      ]
    });
  }

  const boomingButStrained = activeRegionKeys.filter(
    r =>
      (regionalStates[r].prosperity === 'strong' || regionalStates[r].prosperity === 'prosperous') &&
      (regionalStates[r].affordability === 'strained' || regionalStates[r].affordability === 'severe_pressure')
  );
  if (boomingButStrained.length > 0 && healthyAffordabilityRegions.length > 0) {
    divergences.push({
      id: `div_affordability_${boomingButStrained.join('_')}`,
      strongerRegionIds: healthyAffordabilityRegions.slice(0, 2),
      weakerRegionIds: boomingButStrained.slice(0, 2),
      leadingRegionId: healthyAffordabilityRegions[0],
      laggingRegionId: boomingButStrained[0],
      severity: boomingButStrained.some(r => regionalStates[r].affordability === 'severe_pressure') ? 'high' : 'meaningful',
      drivers: ['housing capacity pressure', 'rapid industrial/cluster concentration', 'infrastructure utilization'],
      explanation: `${boomingButStrained.join(', ')} generate strong employment and output, but housing and infrastructure strain have pushed household affordability below ${healthyAffordabilityRegions.slice(0, 2).join(', ')}.`,
      evidence: boomingButStrained.flatMap(r => regionalStates[r].evidence.slice(0, 2)).slice(0, 4)
    });
  }

  // National Cost Pressure & Affordability State (Parts 15–20)
  const natCostOverallScore = Math.round(
    natHousingScore * 0.36 +
      natEnergyCost * 0.2 +
      natTransportCost * 0.16 +
      natFoodCost * 0.16 +
      natServiceCost * 0.12
  );
  const natCostVolatility = hhClamp(
    Math.round(
      18 +
        (highInflation ? 18 : 0) +
        activeCrises.length * 10 +
        (natEnergyCost >= 55 ? 10 : 0) +
        (natFoodCost >= 55 ? 8 : 0)
    )
  );
  const costPressureEvidence: HouseholdEvidence[] = activeRegionKeys
    .flatMap(r => regionalStates[r].evidence.filter(e => e.contribution < 0))
    .slice(0, V1013_LIMITS.maxEvidencePerList);

  const costPressure: HouseholdCostPressure = {
    overall: scoreToCostPressureBand(natCostOverallScore),
    housing: natHousingScore,
    energy: natEnergyCost,
    transport: natTransportCost,
    foodEssentials: natFoodCost,
    essentialServices: natServiceCost,
    volatility: natCostVolatility,
    evidence: costPressureEvidence
  };

  const costPressures: HouseholdCostPressureItem[] = [];
  if (natHousingScore >= 52 || activeRegionKeys.some(r => regionalHousingScores[r] >= 58)) {
    const hRegs = activeRegionKeys.filter(r => regionalHousingScores[r] >= 55);
    costPressures.push({
      id: `cp_housing_t${turn}`,
      domain: 'housing',
      severity: natHousingScore >= 72 || hRegs.some(r => regionalHousingScores[r] >= 75) ? 'critical' : 'high',
      regionIds: hRegs.length ? hRegs : ['NSW', 'VIC'],
      explanation: `Housing capacity pressure in ${hRegs.join(', ') || 'major centers'} is straining household budgets.`
    });
  }
  if (natEnergyCost >= 45 || activeRegionKeys.some(r => regionalEnergyPressures[r] >= 52)) {
    const eRegs = activeRegionKeys.filter(r => regionalEnergyPressures[r] >= 48);
    costPressures.push({
      id: `cp_energy_t${turn}`,
      domain: 'energy',
      severity: natEnergyCost >= 65 || eRegs.some(r => regionalEnergyPressures[r] >= 68) ? 'critical' : 'high',
      regionIds: eRegs.length ? eRegs : [...activeRegionKeys],
      explanation: `Energy supply bottlenecks or grid strain are elevating household utility costs.`
    });
  }
  if (natFoodCost >= 45 || activeRegionKeys.some(r => regionalFoodPressures[r] >= 50)) {
    const wRegs = activeRegionKeys.filter(r => regionalFoodPressures[r] >= 48);
    costPressures.push({
      id: `cp_water_t${turn}`,
      domain: 'water',
      severity: natFoodCost >= 65 ? 'critical' : 'high',
      regionIds: wRegs.length ? wRegs : [...activeRegionKeys],
      explanation: `Water scarcity or agricultural supply strain is pressuring household essential food/water costs.`
    });
  }
  if (natTransportCost >= 46 || activeRegionKeys.some(r => regionalTransportPressures[r] >= 52)) {
    const tRegs = activeRegionKeys.filter(r => regionalTransportPressures[r] >= 48);
    costPressures.push({
      id: `cp_transport_t${turn}`,
      domain: 'transport',
      severity: natTransportCost >= 65 ? 'critical' : 'high',
      regionIds: tRegs.length ? tRegs : [...activeRegionKeys],
      explanation: `Freight and commuting corridor congestion is increasing household transport costs.`
    });
  }
  if (highInflation) {
    costPressures.push({
      id: `cp_inflation_t${turn}`,
      domain: 'inflation_scenario',
      severity: natAffordability === 'severe_pressure' ? 'critical' : 'high',
      regionIds: [...activeRegionKeys],
      explanation: `High Inflation scenario is adding broad economy-wide pressure to household essentials and services.`
    });
  }

  const hasStructuralHousingOrAccess = activeRegionKeys.some(
    r => regionalHousingScores[r] >= 58 || regionalAccessScores[r] <= 44
  );
  const hasCyclicalShock = Boolean(highInflation || activeCrises.length > 0 || inputs.creditShockActive);

  const affordabilitySummary =
    strainedAffordabilityRegions.length > 0
      ? `National affordability is ${AFFORDABILITY_LABEL[natAffordability]} (strained in ${strainedAffordabilityRegions.join(', ')} due to housing and essential cost pressure).`
      : `National affordability is ${AFFORDABILITY_LABEL[natAffordability]}, supported by balanced essential access and manageable housing pressure.`;

  const affordabilityTrend: NationalAffordabilityState['trend'] = !hasPrevNat
    ? natAffordability === 'severe_pressure' || natAffordability === 'strained'
      ? 'tightening'
      : 'stable'
    : natAffordabilityScore <= prevNat.affordabilityScore - 6
    ? 'deteriorating'
    : natAffordabilityScore <= prevNat.affordabilityScore - 2.5
    ? 'tightening'
    : natAffordabilityScore >= prevNat.affordabilityScore + 3
    ? 'improving'
    : 'stable';

  const affordabilityState: NationalAffordabilityState = {
    overall: natAffordability,
    costPressure,
    costPressures,
    regionalAffordability: Object.fromEntries(activeRegionKeys.map(r => [r, regionalStates[r].affordability])),
    mostStrainedRegionIds: strainedAffordabilityRegions,
    mostAffordableRegionIds: healthyAffordabilityRegions,
    inflationScenarioActive: highInflation,
    structuralVsCyclical:
      hasStructuralHousingOrAccess && hasCyclicalShock
        ? 'mixed'
        : hasStructuralHousingOrAccess
        ? 'mostly_structural'
        : hasCyclicalShock
        ? 'mostly_cyclical'
        : 'healthy',
    trend: affordabilityTrend,
    summary: affordabilitySummary,
    explanation: affordabilitySummary,
    evidence: costPressureEvidence
  };

  // ---- Step 60–62: Domestic Demand, Confidence Proxy & Sector Signals (Parts 21–28, 65–72) --------------

  const natStabilityScore = hhClamp(
    typeof stabAny === 'number'
      ? stabAny
      : Number(stabAny?.nationalScore ?? stabAny?.score ?? 70)
  );
  const affordabilityDrag = hhClamp(Math.round(Math.max(0, 68 - natAffordabilityScore) * 1.15));
  const regionalBreadth = hhClamp(
    Math.round(
      (activeRegionKeys.filter(r => regionalProsperityScores[r] >= 55 && regionalAffordabilityScores[r] >= 50).length /
        activeRegionKeys.length) *
        100
    )
  );

  // Deterministic Household Confidence Proxy (Parts 70–71: NEVER uses Math.random())
  const confidence = hhClamp(
    Math.round(
      natProsperityScore * 0.28 +
        natAffordabilityScore * 0.24 +
        natEmploymentScore * 0.22 +
        natStabilityScore * 0.14 +
        natAccessScore * 0.12 -
        activeCrises.length * 6 -
        (inputs.creditShockActive ? 8 : 0)
    )
  );

  const confidenceProxy: DomesticDemandState['confidenceProxy'] =
    confidence >= 76
      ? 'strong'
      : confidence >= 63
      ? 'confident'
      : confidence >= 47
      ? 'steady'
      : confidence >= 34
      ? 'cautious'
      : 'fragile';

  const householdCapacity = hhClamp(
    Math.round(natProsperityScore * 0.48 + natEmploymentScore * 0.32 + natAccessScore * 0.2)
  );

  // Domestic Demand Resilience cushions temporary shocks when households are resilient (Part 72, TEST 34 & 35)
  const systemicShockBase = natSystemicRiskPressure >= 40 ? (natSystemicRiskPressure - 35) * 0.42 : 0;
  const shockRawDrag =
    (activeCrises.length * 7 + (inputs.creditShockActive ? 10 : 0) + systemicShockBase) *
    (natResilienceScore >= 64 ? 0.45 : natResilienceScore <= 42 ? 1.4 : 0.9);

  const rawDemandScore = hhClamp(
    Math.round(
      householdCapacity * 0.36 +
        confidence * 0.24 +
        regionalBreadth * 0.18 +
        natResilienceScore * 0.22 -
        affordabilityDrag * 0.32 -
        shockRawDrag
    )
  );

  const overallDemandBand = scoreToDomesticDemandBand(rawDemandScore, prevNat.domesticDemand, hasPrevNat);
  const demandTrend: DomesticDemandState['trend'] = !hasPrevNat
    ? rawDemandScore >= 64
      ? 'strengthening'
      : rawDemandScore <= 34
      ? 'contracting'
      : 'stable'
    : rawDemandScore <= 32 || rawDemandScore <= prevNat.demandScore - 8
    ? 'contracting'
    : rawDemandScore <= prevNat.demandScore - 3 || affordabilityDrag >= 26
    ? 'softening'
    : rawDemandScore >= prevNat.demandScore + 3.5
    ? 'strengthening'
    : 'stable';

  // Sector-specific Domestic Demand Signals (Parts 23–28, 65–69)
  const householdFacingSectors: LRSector[] = ['manufacturing', 'tourism', 'agriculture', 'technology', 'finance', 'infrastructure'];
  const sectorDemand: Partial<Record<LRSector, DomesticDemandSignal>> = {};
  const existingProvenance = new Set(inputs.existingIndustryDemandSources || []);

  for (const sector of householdFacingSectors) {
    let secStrength = rawDemandScore;
    if (sector === 'tourism') {
      secStrength = hhClamp(Math.round(rawDemandScore * 0.75 + confidence * 0.25 - affordabilityDrag * 0.2));
    } else if (sector === 'agriculture') {
      secStrength = hhClamp(Math.round(52 + (rawDemandScore - 50) * 0.55));
    } else if (sector === 'manufacturing') {
      secStrength = hhClamp(Math.round(rawDemandScore * 0.8 + regionalBreadth * 0.2));
    } else if (sector === 'technology') {
      secStrength = hhClamp(Math.round(rawDemandScore * 0.7 + natAccessScore * 0.3));
    }

    if (existingProvenance.has(`v1013_domestic_${sector}`) || existingProvenance.has(sector) || existingProvenance.has(V1013_DOMESTIC_DEMAND_PROVENANCE)) {
      secStrength = 50;
    }

    const secBand: DomesticDemandSignal['band'] =
      secStrength >= 63 ? 'strong' : secStrength >= 45 ? 'moderate' : 'weak';

    const secLabel = (LR_SECTOR_LABEL[sector] || String(sector)).toLowerCase();
    sectorDemand[sector] = {
      sector,
      strength: secStrength,
      band: secBand,
      reason:
        secBand === 'strong'
          ? `Strong household capacity (${householdCapacity}) and regional breadth support domestic ${secLabel} demand.`
          : secBand === 'weak'
          ? `Affordability drag (${affordabilityDrag}) and household pressure soften domestic ${secLabel} demand.`
          : `Moderate domestic household consumption supports steady ${secLabel} activity.`,
      evidence: costPressureEvidence.slice(0, 2)
    };
  }

  const mapScoreToEffect = (s: number): HouseholdSectorSignalItem['effect'] =>
    s >= 70 ? 'strong' : s >= 57 ? 'supportive' : s >= 44 ? 'neutral' : s >= 32 ? 'soft' : 'contracting';

  const sectorSignals: HouseholdSectorSignalItem[] = [
    {
      sector: 'manufacturing',
      effect: mapScoreToEffect(sectorDemand.manufacturing?.strength ?? rawDemandScore),
      provenance: V1013_DOMESTIC_DEMAND_PROVENANCE,
      explanation: sectorDemand.manufacturing?.reason || 'Household demand for domestic manufactured goods.'
    },
    {
      sector: 'tourism_services',
      effect: mapScoreToEffect(sectorDemand.tourism?.strength ?? rawDemandScore),
      provenance: V1013_DOMESTIC_DEMAND_PROVENANCE,
      explanation: sectorDemand.tourism?.reason || 'Discretionary household tourism and service demand.'
    },
    {
      sector: 'agriculture_food',
      effect: mapScoreToEffect(sectorDemand.agriculture?.strength ?? rawDemandScore),
      provenance: V1013_DOMESTIC_DEMAND_PROVENANCE,
      explanation: sectorDemand.agriculture?.reason || 'Essential household food and agricultural demand.'
    },
    {
      sector: 'technology_digital',
      effect: mapScoreToEffect(sectorDemand.technology?.strength ?? rawDemandScore),
      provenance: V1013_DOMESTIC_DEMAND_PROVENANCE,
      explanation: sectorDemand.technology?.reason || 'Household digital connectivity and technology adoption.'
    },
    {
      sector: 'infrastructure_housing',
      effect: mapScoreToEffect(sectorDemand.infrastructure?.strength ?? rawDemandScore),
      provenance: V1013_DOMESTIC_DEMAND_PROVENANCE,
      explanation: 'Household urban, housing, and utility service demand.'
    }
  ];

  // Export vs Domestic Economic Model classification (Parts 27–28, 67–69)
  const miningExportStrong =
    Boolean(inputs.exportSectorBoom) ||
    activeRegionKeys.some(r => Number(inputs.regions?.[r]?.sectors?.mining ?? lrAny?.regions?.[r]?.sectors?.mining ?? 0) >= 70) ||
    String(inputs.nationalDevelopment?.primaryDirection || '').includes('resource_export');
  const exportVsDomesticModel: DomesticDemandState['exportVsDomesticModel'] =
    miningExportStrong && (overallDemandBand === 'moderate' || overallDemandBand === 'soft' || overallDemandBand === 'weak' || distribution === 'uneven' || distribution === 'highly_uneven')
      ? 'export_led'
      : (overallDemandBand === 'strong' || overallDemandBand === 'very_strong' || overallDemandBand === 'surging') && miningExportStrong
      ? 'domestically_balanced'
      : overallDemandBand === 'strong' || overallDemandBand === 'very_strong' || overallDemandBand === 'surging'
      ? 'household_led'
      : 'constrained';

  const domesticDemand: DomesticDemandState = {
    overall: overallDemandBand,
    level: overallDemandBand,
    householdCapacity,
    confidence,
    confidenceProxy,
    affordabilityDrag,
    regionalBreadth,
    resilience: natResilience,
    resilienceScore: natResilienceScore,
    sectorDemand,
    sectorSignals,
    trend: demandTrend,
    exportVsDomesticModel,
    evidence: [
      {
        id: `hhev_nat_demand_t${turn}`,
        sourceSystem: 'households',
        sourceId: 'domestic_demand',
        factor: `Domestic demand ${DOMESTIC_DEMAND_LABEL[overallDemandBand]} (capacity ${householdCapacity}, confidence ${confidence}, affordability drag ${affordabilityDrag})`,
        contribution: rawDemandScore - 50,
        regionIds: [...activeRegionKeys],
        turn,
        visibility: 'public'
      }
    ]
  };

  // National Trajectory
  let natTrajectory: LivingStandardsTrajectory = 'stable';
  if (hasPrevNat) {
    const pDelta = natProsperityScore - prevNat.prosperityScore;
    const aDelta = natAffordabilityScore - prevNat.affordabilityScore;
    const comb = pDelta * 0.55 + aDelta * 0.45;
    if (comb <= -7 || (natAffordability === 'severe_pressure' && prevNat.affordability !== 'severe_pressure')) {
      natTrajectory = 'deteriorating';
    } else if (comb <= -3 || strainedAffordabilityRegions.length >= 3) {
      natTrajectory = 'weakening';
    } else if (comb >= 3.5) {
      natTrajectory = 'improving';
    }
  } else if (strainedAffordabilityRegions.length >= 3) {
    natTrajectory = 'weakening';
  } else if (strongProsperityRegions.length >= 4 && strainedAffordabilityRegions.length === 0) {
    natTrajectory = 'improving';
  }

  const nationalEvidence: HouseholdEvidence[] = activeRegionKeys
    .flatMap(r => regionalStates[r].evidence)
    .slice(0, V1013_LIMITS.maxEvidencePerList);

  const national: NationalLivingStandardsState = {
    prosperity: natProsperity,
    affordability: natAffordability,
    economicSecurity: natSecurity,
    employmentOpportunity: natEmployment,
    essentialAccess: natEssentialAccess,
    housingPressure: natHousingPressure,
    financialResilience: natResilience,
    distribution,
    trajectory: natTrajectory,
    domesticDemand: { level: overallDemandBand },
    evidence: nationalEvidence,
    labScores: {
      prosperityScore: natProsperityScore,
      affordabilityScore: natAffordabilityScore,
      securityScore: natSecurityScore,
      employmentScore: natEmploymentScore,
      essentialAccessScore: natAccessScore,
      housingPressureScore: natHousingScore,
      resilienceScore: natResilienceScore
    }
  };

  // ---- Parts 30–31: Household Vulnerabilities & Pressures ----------------------------------------------

  const vulnerabilities: HouseholdVulnerability[] = [];
  const pressures: HouseholdPressure[] = [];

  for (const r of activeRegionKeys) {
    const rs = regionalStates[r];
    if (rs.housingPressure === 'severe' || rs.housingPressure === 'high' || rs.housingPressure === 'strained') {
      const expText = `${r} faces ${HOUSING_PRESSURE_LABEL[rs.housingPressure].toLowerCase()} housing pressure, eroding household affordability and talent retention.`;
      vulnerabilities.push({
        id: `vuln_housing_${r}`,
        scope: 'regional',
        regionId: r,
        kind: 'housing',
        severity: rs.housingPressure === 'severe' ? 'critical' : 'major',
        affectedSystems: ['living_regions', 'households', 'workforce'],
        explanation: expText,
        evidence: rs.evidence.slice(0, 3)
      });
      pressures.push({
        id: `pres_housing_${r}`,
        regionIds: [r],
        regionId: r,
        kind: 'housing_pressure',
        type: 'housing_pressure',
        severity: rs.housingPressure === 'severe' ? 'critical' : 'high',
        temporary: false,
        structuralOrCyclical: 'structural',
        causes: ['Living Regions housing need', 'rapid regional investment concentration'],
        reliefPaths: [
          `Develop supporting urban/transport infrastructure in ${r}`,
          `Diversify major industrial investment into alternative regions (e.g. SA, QLD, TAS)`
        ],
        explanation: expText,
        evidence: rs.evidence.slice(0, 3)
      });
    }

    if (rs.essentialAccess === 'critical' || rs.essentialAccess === 'poor' || rs.essentialAccess === 'strained') {
      const isWater = regionalFoodPressures[r] >= 48;
      const isEnergy = regionalEnergyPressures[r] >= 48;
      const expText = `${r} has ${ESSENTIAL_ACCESS_LABEL[rs.essentialAccess].toLowerCase()} essential access (${isWater ? 'water/food' : isEnergy ? 'energy' : 'core infrastructure'}), leaving households exposed to disruptions.`;
      const pKind = isWater ? 'water_essential_strain' : isEnergy ? 'energy_cost_pressure' : 'essential_access_strain';
      vulnerabilities.push({
        id: `vuln_access_${r}`,
        scope: 'regional',
        regionId: r,
        kind: isEnergy ? 'energy' : isWater ? 'food' : 'essential_access',
        severity: rs.essentialAccess === 'critical' || rs.essentialAccess === 'poor' ? 'critical' : 'major',
        affectedSystems: ['national_systems', 'households', 'systemic_risk'],
        explanation: expText,
        evidence: rs.evidence.slice(0, 3)
      });
      pressures.push({
        id: `pres_access_${r}`,
        regionIds: [r],
        regionId: r,
        kind: pKind,
        type: pKind,
        severity: rs.essentialAccess === 'critical' || rs.essentialAccess === 'poor' ? 'critical' : 'high',
        temporary: activeCrises.some(c => c.regionIds.includes(r)),
        structuralOrCyclical: activeCrises.some(c => c.regionIds.includes(r)) ? 'cyclical' : 'structural',
        causes: ['essential network bottleneck or crisis disruption'],
        reliefPaths: [
          `Complete water, energy, or transport infrastructure serving ${r}`,
          `Advance National Water Security or Energy Supergrid stages`
        ],
        explanation: expText,
        evidence: rs.evidence.slice(0, 3)
      });
    }

    if (rs.employmentOpportunity === 'scarce' || rs.employmentOpportunity === 'weak') {
      vulnerabilities.push({
        id: `vuln_emp_${r}`,
        scope: 'regional',
        regionId: r,
        kind: 'employment',
        severity: rs.employmentOpportunity === 'scarce' ? 'major' : 'meaningful',
        affectedSystems: ['living_regions', 'workforce', 'households'],
        explanation: `Weak employment opportunity in ${r} limits household income security and regional domestic demand.`,
        evidence: rs.evidence.slice(0, 2)
      });
    }
  }

  if (highInflation) {
    pressures.push({
      id: 'pres_national_inflation',
      regionIds: [...activeRegionKeys],
      kind: 'inflation_cost_pressure',
      type: 'inflation_cost_pressure',
      severity: natAffordability === 'strained' || natAffordability === 'severe_pressure' ? 'high' : 'moderate',
      temporary: true,
      structuralOrCyclical: 'cyclical',
      causes: ['High Inflation scenario raising essential and transport costs'],
      reliefPaths: ['Strengthen essential energy/water/transport networks to offset cost pressure', 'Maintain strong regional employment'],
      explanation: 'High Inflation scenario is elevating household essential and transport costs across Australia.',
      evidence: costPressureEvidence.slice(0, 3)
    });
  }

  if (distribution === 'uneven' || distribution === 'highly_uneven') {
    vulnerabilities.push({
      id: 'vuln_national_concentration',
      scope: 'national',
      kind: 'regional_concentration',
      severity: distribution === 'highly_uneven' ? 'major' : 'meaningful',
      affectedSystems: ['economic_geography', 'households'],
      explanation: `National growth is ${GROWTH_DISTRIBUTION_LABEL[distribution].toLowerCase()}, concentrating employment in leading hubs while lagging regions experience slower living-standard gains.`,
      evidence: nationalEvidence.slice(0, 3)
    });
  }

  const boundedVulnerabilities = vulnerabilities.slice(0, V1013_LIMITS.maxVulnerabilities);
  const boundedPressures = pressures.slice(0, V1013_LIMITS.maxPressures);
  const boundedDivergences = divergences.slice(0, V1013_LIMITS.maxDivergences);

  // ---- Parts 118–122: Threshold Transitions, History & World Reaction Events (No Event Spam) -----------

  const newTransitions: LivingStandardsTransition[] = [];
  const newHistory: LivingStandardsHistoryEntry[] = [];
  const events: HouseholdWorldReactionEvent[] = [];
  const nextCooldowns = { ...persisted.eventCooldowns };

  const canEmitEvent = (dedupeKey: string): boolean => {
    const cd = nextCooldowns[dedupeKey];
    if (typeof cd === 'number' && turn < cd) return false;
    nextCooldowns[dedupeKey] = turn + 2;
    return true;
  };

  // Record a single baseline snapshot for the current turn if history is empty (never invents past turns: TEST 47)
  if (persisted.history.length === 0) {
    newHistory.push({
      id: `hh_hist_init_t${turn}`,
      turn,
      regionIds: [...activeRegionKeys],
      kind: 'turn_snapshot',
      summary: `Turn ${turn}: National Living Standards ${LIVING_STANDARDS_LABEL[natProsperity]}, Affordability ${AFFORDABILITY_LABEL[natAffordability]}, Domestic Demand ${DOMESTIC_DEMAND_LABEL[overallDemandBand]}.`,
      sourceIds: ['national_living_standards']
    });
  }

  if (!isFirstInit && persisted.lastInputHash !== inputHash) {
    if (natProsperity !== prevNat.prosperity) {
      const improved = LIVING_STANDARDS_RANK[natProsperity] > LIVING_STANDARDS_RANK[prevNat.prosperity];
      const trKind = improved ? 'prosperity_improved' : 'prosperity_declined';
      const expText = `National household prosperity shifted from ${LIVING_STANDARDS_LABEL[prevNat.prosperity]} to ${LIVING_STANDARDS_LABEL[natProsperity]}.`;
      newTransitions.push({
        id: `tr_nat_prosp_t${turn}`,
        scope: 'national',
        kind: trKind,
        domain: 'prosperity',
        from: prevNat.prosperity,
        to: natProsperity,
        fromBand: prevNat.prosperity,
        toBand: natProsperity,
        causes: ['national economic and employment shift'],
        explanation: expText,
        turn,
        evidence: nationalEvidence.slice(0, 2)
      });
      newHistory.push({
        id: `hh_hist_prosp_t${turn}`,
        turn,
        regionIds: [...activeRegionKeys],
        kind: trKind,
        summary: expText,
        sourceIds: ['national_living_standards']
      });
      const evKind: HouseholdWorldEventKind = improved ? 'living_standards_improved' : 'living_standards_deteriorated';
      if (canEmitEvent(`${evKind}_${natProsperity}`)) {
        events.push({
          id: `hhev_wr_${evKind}_t${turn}`,
          turn,
          kind: evKind,
          regionIds: [...activeRegionKeys],
          significance: 'meaningful',
          title: improved ? 'National Living Standards Improved' : 'National Living Standards Deteriorated',
          summary: expText,
          dedupeKey: `${evKind}_${natProsperity}`
        });
      }
    }

    if (natAffordability !== prevNat.affordability) {
      const worsened = AFFORDABILITY_RANK[natAffordability] < AFFORDABILITY_RANK[prevNat.affordability];
      const expText = `National household affordability shifted from ${AFFORDABILITY_LABEL[prevNat.affordability]} to ${AFFORDABILITY_LABEL[natAffordability]}.`;
      newTransitions.push({
        id: `tr_nat_afford_t${turn}`,
        scope: 'national',
        kind: 'affordability_shift',
        domain: 'affordability',
        from: prevNat.affordability,
        to: natAffordability,
        fromBand: prevNat.affordability,
        toBand: natAffordability,
        causes: ['housing and essential cost pressure shift'],
        explanation: expText,
        turn,
        evidence: costPressureEvidence.slice(0, 2)
      });
      newHistory.push({
        id: `hh_hist_afford_t${turn}`,
        turn,
        regionIds: strainedAffordabilityRegions.length ? strainedAffordabilityRegions : [...activeRegionKeys],
        kind: 'affordability_shift',
        summary: expText,
        sourceIds: ['national_affordability']
      });
      if (worsened && (natAffordability === 'strained' || natAffordability === 'severe_pressure')) {
        if (canEmitEvent(`affordability_became_strained_${natAffordability}`)) {
          events.push({
            id: `hhev_wr_afford_strained_t${turn}`,
            turn,
            kind: 'affordability_became_strained',
            regionIds: strainedAffordabilityRegions.length ? strainedAffordabilityRegions : ['NSW', 'VIC'],
            significance: natAffordability === 'severe_pressure' ? 'major' : 'meaningful',
            title: 'Household Affordability Strained',
            summary: `National affordability tightened to ${AFFORDABILITY_LABEL[natAffordability]} under housing and essential cost pressure.`,
            dedupeKey: `affordability_became_strained_${natAffordability}`
          });
        }
      } else if (!worsened && (natAffordability === 'healthy' || natAffordability === 'very_affordable')) {
        if (canEmitEvent(`affordability_recovered_${natAffordability}`)) {
          events.push({
            id: `hhev_wr_afford_rec_t${turn}`,
            turn,
            kind: 'affordability_recovered',
            regionIds: [...activeRegionKeys],
            significance: 'meaningful',
            title: 'Household Affordability Recovered',
            summary: `National household affordability improved to ${AFFORDABILITY_LABEL[natAffordability]}.`,
            dedupeKey: `affordability_recovered_${natAffordability}`
          });
        }
      }
    }

    if (overallDemandBand !== prevNat.domesticDemand) {
      const strengthened = DOMESTIC_DEMAND_RANK[overallDemandBand] > DOMESTIC_DEMAND_RANK[prevNat.domesticDemand];
      const expText = `Australian domestic household demand shifted from ${DOMESTIC_DEMAND_LABEL[prevNat.domesticDemand]} to ${DOMESTIC_DEMAND_LABEL[overallDemandBand]}.`;
      newTransitions.push({
        id: `tr_nat_demand_t${turn}`,
        scope: 'national',
        kind: 'demand_shift',
        domain: 'domestic_demand',
        from: prevNat.domesticDemand,
        to: overallDemandBand,
        fromBand: prevNat.domesticDemand,
        toBand: overallDemandBand,
        causes: ['household capacity and affordability shift'],
        explanation: expText,
        turn,
        evidence: domesticDemand.evidence
      });
      const evKind: HouseholdWorldEventKind = strengthened ? 'domestic_demand_strengthened' : 'domestic_demand_weakened';
      if (canEmitEvent(`${evKind}_${overallDemandBand}`)) {
        events.push({
          id: `hhev_wr_${evKind}_t${turn}`,
          turn,
          kind: evKind,
          regionIds: [...activeRegionKeys],
          significance: 'meaningful',
          title: strengthened ? 'Domestic Demand Strengthened' : 'Domestic Demand Weakened',
          summary: expText,
          dedupeKey: `${evKind}_${overallDemandBand}`
        });
      }
    }

    if (natResilience !== prevNat.financialResilience) {
      const improved = HOUSEHOLD_RESILIENCE_RANK[natResilience] > HOUSEHOLD_RESILIENCE_RANK[prevNat.financialResilience];
      const expText = `National household financial resilience moved to ${HOUSEHOLD_RESILIENCE_LABEL[natResilience]}.`;
      newTransitions.push({
        id: `tr_nat_res_t${turn}`,
        scope: 'national',
        kind: 'resilience_shift',
        domain: 'resilience',
        from: prevNat.financialResilience,
        to: natResilience,
        fromBand: prevNat.financialResilience,
        toBand: natResilience,
        causes: ['essential access and household buffer shift'],
        explanation: expText,
        turn,
        evidence: nationalEvidence.slice(0, 2)
      });
      const evKind: HouseholdWorldEventKind = improved ? 'household_resilience_improved' : 'household_resilience_deteriorated';
      if (canEmitEvent(`${evKind}_${natResilience}`)) {
        events.push({
          id: `hhev_wr_${evKind}_t${turn}`,
          turn,
          kind: evKind,
          regionIds: [...activeRegionKeys],
          significance: 'meaningful',
          title: improved ? 'Household Resilience Improved' : 'Household Resilience Deteriorated',
          summary: expText,
          dedupeKey: `${evKind}_${natResilience}`
        });
      }
    }

    if (distribution !== prevNat.distribution) {
      const expText = `Growth distribution became ${GROWTH_DISTRIBUTION_LABEL[distribution]} across Australian regions.`;
      newTransitions.push({
        id: `tr_nat_dist_t${turn}`,
        scope: 'national',
        kind: 'distribution_shift',
        domain: 'distribution',
        from: prevNat.distribution,
        to: distribution,
        fromBand: prevNat.distribution,
        toBand: distribution,
        causes: ['regional economic geography shift'],
        explanation: expText,
        turn,
        evidence: nationalEvidence.slice(0, 2)
      });
      if ((distribution === 'uneven' || distribution === 'highly_uneven') && canEmitEvent(`regional_diverged_${distribution}`)) {
        events.push({
          id: `hhev_wr_diverged_t${turn}`,
          turn,
          kind: 'regional_living_standards_diverged',
          regionIds: boundedDivergences[0]?.weakerRegionIds || ['NT', 'TAS'],
          significance: 'meaningful',
          title: 'Regional Living Standards Diverged',
          summary: expText,
          dedupeKey: `regional_diverged_${distribution}`
        });
      }
    }

    // Regional threshold transitions
    for (const r of activeRegionKeys) {
      const prevR =
        persisted.regionalHysteresis[r] ||
        (prevDerivedState?.regions?.[r]
          ? {
              prosperity: prevDerivedState.regions[r].prosperity,
              affordability: prevDerivedState.regions[r].affordability,
              housingPressure: prevDerivedState.regions[r].housingPressure,
              resilience: prevDerivedState.regions[r].resilience,
              trajectory: prevDerivedState.regions[r].trajectory,
              prosperityScore: 58,
              affordabilityScore: 64
            }
          : undefined);
      const curR = regionalStates[r];
      if (!prevR) continue;
      if (curR.housingPressure === 'severe' && prevR.housingPressure !== 'severe') {
        const expText = `${r} housing pressure escalated to SEVERE.`;
        newTransitions.push({
          id: `tr_reg_housing_${r}_t${turn}`,
          scope: 'regional',
          regionId: r,
          kind: 'housing_pressure_shift',
          domain: 'housing_pressure',
          from: prevR.housingPressure,
          to: curR.housingPressure,
          fromBand: prevR.housingPressure,
          toBand: curR.housingPressure,
          causes: ['critical housing need and investment concentration'],
          explanation: expText,
          turn,
          evidence: curR.evidence.slice(0, 2)
        });
        newHistory.push({
          id: `hh_hist_housing_${r}_t${turn}`,
          turn,
          regionIds: [r],
          kind: 'housing_pressure_became_severe',
          summary: expText,
          sourceIds: [`housing_${r}`]
        });
        if (canEmitEvent(`housing_severe_${r}`)) {
          events.push({
            id: `hhev_wr_housing_${r}_t${turn}`,
            turn,
            kind: 'housing_pressure_became_severe',
            regionIds: [r],
            significance: 'major',
            title: `${r} Housing Pressure Severe`,
            summary: `Rapid growth and housing constraints pushed ${r} housing pressure to SEVERE.`,
            dedupeKey: `housing_severe_${r}`
          });
        }
      }
      if (
        (curR.affordability === 'strained' || curR.affordability === 'severe_pressure') &&
        prevR.affordability !== 'strained' &&
        prevR.affordability !== 'severe_pressure'
      ) {
        const expText = `${r} household affordability tightened to ${AFFORDABILITY_LABEL[curR.affordability]}.`;
        newTransitions.push({
          id: `tr_reg_afford_${r}_t${turn}`,
          scope: 'regional',
          regionId: r,
          kind: 'affordability_shift',
          domain: 'affordability',
          from: prevR.affordability,
          to: curR.affordability,
          fromBand: prevR.affordability,
          toBand: curR.affordability,
          causes: ['housing and cost pressure outrunning regional capacity'],
          explanation: expText,
          turn,
          evidence: curR.evidence.slice(0, 2)
        });
        newHistory.push({
          id: `hh_hist_reg_afford_${r}_t${turn}`,
          turn,
          regionIds: [r],
          kind: 'affordability_became_strained',
          summary: expText,
          sourceIds: [`afford_${r}`]
        });
        if (canEmitEvent(`reg_afford_strained_${r}`)) {
          events.push({
            id: `hhev_wr_reg_afford_${r}_t${turn}`,
            turn,
            kind: 'affordability_became_strained',
            regionIds: [r],
            significance: 'meaningful',
            title: `${r} Affordability Strained`,
            summary: expText,
            dedupeKey: `reg_afford_strained_${r}`
          });
        }
      }
    }
  }

  const allTransitions = [...persisted.transitions, ...newTransitions].slice(-V1013_LIMITS.maxTransitions);
  const allHistory = [...persisted.history, ...newHistory].slice(-V1013_LIMITS.maxHistory);
  const nextRevision =
    persisted.initializedTurn === null
      ? 1
      : persisted.lastInputHash === inputHash
      ? persisted.revision
      : persisted.revision + 1;

  const nextPersisted: HouseholdEconomyPersisted = {
    schemaVersion: V1013_SCHEMA_VERSION,
    revision: nextRevision,
    initializedTurn: persisted.initializedTurn ?? turn,
    lastUpdatedTurn: turn,
    lastInputHash: inputHash,
    nationalHysteresis: {
      prosperity: natProsperity,
      affordability: natAffordability,
      housingPressure: natHousingPressure,
      financialResilience: natResilience,
      domesticDemand: overallDemandBand,
      distribution,
      trajectory: natTrajectory,
      prosperityScore: natProsperityScore,
      affordabilityScore: natAffordabilityScore,
      demandScore: rawDemandScore
    },
    regionalHysteresis: nextRegHysteresis,
    transitions: allTransitions,
    history: allHistory,
    pinnedConcerns: persisted.pinnedConcerns,
    eventCooldowns: nextCooldowns
  };

  const state: NationalHouseholdEconomyState = {
    schemaVersion: V1013_SCHEMA_VERSION,
    revision: nextRevision,
    national,
    regions: regionalStates,
    affordability: affordabilityState,
    domesticDemand,
    vulnerabilities: boundedVulnerabilities,
    pressures: boundedPressures,
    divergences: boundedDivergences,
    transitions: allTransitions,
    history: allHistory,
    inputHash,
    lastUpdatedTurn: turn
  };

  return { state, persisted: nextPersisted, events };
}

// ============================================================================
// V10.13 DOWNSTREAM INTEGRATIONS (V10.1, V10.6, V10.7, V10.8, V10.9, V10.10, FACTIONS)
// ============================================================================


// ============================================================================
// AI, GI3, BACKGROUND AI, GUARDIAN & CONTEXTUAL ACTIONS
// ============================================================================

export interface V1013AICandidateEvaluation {
  scoreDelta: number; // bounded [-8, +8]
  allowGrowthDespitePressure: boolean;
  createsAdditionalAITurnOrAction: false;
  rationale: string;
}

export function evaluateAIHouseholdCandidate(
  state: NationalHouseholdEconomyState | null | undefined,
  candidate: { id?: string; title?: string; regionId?: string; category?: string },
  personality: string = 'balanced'
): V1013AICandidateEvaluation {
  if (!state) {
    return {
      scoreDelta: 0,
      allowGrowthDespitePressure: true,
      createsAdditionalAITurnOrAction: false,
      rationale: 'No household economy state active.'
    };
  }
  const p = personality.toLowerCase();
  const isAggressiveGrowth =
    p.includes('aggress') ||
    p.includes('opportun') ||
    p.includes('industrial') ||
    p.includes('expansion') ||
    p.includes('tycoon');

  const reg = candidate.regionId ? state.regions[candidate.regionId] : undefined;
  const text = `${candidate.id ?? ''} ${candidate.title ?? ''} ${candidate.category ?? ''}`.toLowerCase();
  const isInfraOrRelief =
    text.includes('water') ||
    text.includes('energy') ||
    text.includes('grid') ||
    text.includes('transport') ||
    text.includes('corridor') ||
    text.includes('housing') ||
    text.includes('community') ||
    text.includes('resilience');
  const isHeavyIndustrialExpansion =
    text.includes('manufactur') ||
    text.includes('cluster') ||
    text.includes('mining') ||
    text.includes('refinery') ||
    text.includes('industrial') ||
    text.includes('compute');

  let scoreDelta = 0;
  let rationale = 'Neutral household candidate alignment.';

  if (isAggressiveGrowth) {
    if (isHeavyIndustrialExpansion) {
      scoreDelta = 3;
      rationale = 'Aggressive/growth AI prioritizes production and cluster strength even when regional housing or affordability is strained.';
    } else if (isInfraOrRelief && (state.national.domesticDemand.level === 'contracting' || state.national.essentialAccess === 'critical')) {
      scoreDelta = 2;
      rationale = 'Growth AI supports essential infrastructure to prevent severe domestic demand contraction.';
    }
    return {
      scoreDelta: v1013Clamp(scoreDelta, -8, 8),
      allowGrowthDespitePressure: true,
      createsAdditionalAITurnOrAction: false,
      rationale
    };
  }

  // Balanced / resilience / cooperative AI
  if (isInfraOrRelief) {
    if (reg && (reg.housingPressure === 'severe' || reg.affordability === 'severe_pressure' || reg.essentialAccess === 'critical')) {
      scoreDelta += 6;
      rationale = `Relieves severe household/access bottleneck in ${reg.regionId}.`;
    } else if (state.national.affordability === 'strained' || state.national.affordability === 'severe_pressure' || state.national.essentialAccess === 'strained') {
      scoreDelta += 4;
      rationale = 'Supports national household affordability and essential service access.';
    } else {
      scoreDelta += 1.5;
      rationale = 'Reinforces household resilience and domestic demand.';
    }
  } else if (isHeavyIndustrialExpansion && reg) {
    if (reg.housingPressure === 'severe' && reg.affordability === 'severe_pressure') {
      scoreDelta -= 3.5;
      rationale = `${reg.regionId} is already overheated with severe housing and affordability pressure; alternative regions offer more balanced growth.`;
    } else if (V1013_PROSPERITY_RANK[reg.prosperity] <= 2 && V1013_HOUSING_PRESSURE_RANK[reg.housingPressure] <= 1) {
      scoreDelta += 3.5;
      rationale = `Expands employment opportunity in ${reg.regionId} where housing pressure is manageable.`;
    }
  }

  return {
    scoreDelta: v1013Clamp(Number(scoreDelta.toFixed(2)), -8, 8),
    allowGrowthDespitePressure: true,
    createsAdditionalAITurnOrAction: false,
    rationale
  };
}

export interface V1013GI3TradeoffSummary {
  headline: string;
  growthVsAffordabilityTension: boolean;
  exportVsDomesticDivergence: boolean;
  regionalConcentrationRisk: boolean;
  explanation: string;
  recommendedFocus: string;
}

export function computeGI3HouseholdTradeoff(
  state: NationalHouseholdEconomyState | null | undefined
): V1013GI3TradeoffSummary {
  if (!state) {
    return {
      headline: 'Household economy analysis standby.',
      growthVsAffordabilityTension: false,
      exportVsDomesticDivergence: false,
      regionalConcentrationRisk: false,
      explanation: 'Household state not yet initialized.',
      recommendedFocus: 'Maintain balanced regional infrastructure.'
    };
  }
  const growthVsAffordabilityTension =
    V1013_PROSPERITY_RANK[state.national.prosperity] >= 3 &&
    (V1013_AFFORDABILITY_RANK[state.national.affordability] <= 2 || V1013_HOUSING_PRESSURE_RANK[state.national.housingPressure] >= 3);
  const exportVsDomesticDivergence =
    V1013_PROSPERITY_RANK[state.national.prosperity] >= 3 &&
    V1013_DEMAND_RANK[state.domesticDemand.level] <= 2;
  const regionalConcentrationRisk =
    state.national.distribution === 'uneven' || state.national.distribution === 'highly_uneven';

  let headline = `National Living Standards: ${V1013_PROSPERITY_LABELS[state.national.prosperity]} • Affordability: ${V1013_AFFORDABILITY_LABELS[state.national.affordability]}`;
  let explanation = `Households experience ${V1013_PROSPERITY_LABELS[state.national.prosperity].toLowerCase()} prosperity and ${V1013_AFFORDABILITY_LABELS[state.national.affordability].toLowerCase()} affordability, with ${V1013_DEMAND_LABELS[state.domesticDemand.level].toLowerCase()} domestic demand.`;
  let recommendedFocus = 'Continue aligning infrastructure capacity with regional economic growth.';

  if (growthVsAffordabilityTension) {
    headline = 'Growth is outrunning household affordability and housing capacity';
    explanation = `National prosperity is ${V1013_PROSPERITY_LABELS[state.national.prosperity].toLowerCase()} and employment opportunity is ${V1013_EMPLOYMENT_LABELS[state.national.employmentOpportunity].toLowerCase()}, but housing pressure (${V1013_HOUSING_PRESSURE_LABELS[state.national.housingPressure].toLowerCase()}) and cost pressures are tightening household affordability (${V1013_AFFORDABILITY_LABELS[state.national.affordability].toLowerCase()}).`;
    recommendedFocus = 'Expand enabling infrastructure (housing, transport, water, energy) or diversify new industrial projects into secondary regions.';
  } else if (regionalConcentrationRisk) {
    headline = 'Regional living standards are diverging across Australia';
    explanation = `Growth distribution is ${V1013_DISTRIBUTION_LABELS[state.national.distribution].toLowerCase()}, creating a widening gap between booming centers and lagging regions.`;
    recommendedFocus = 'Develop emerging regional centers and interregional corridors to broaden employment opportunity and essential access.';
  }

  return {
    headline,
    growthVsAffordabilityTension,
    exportVsDomesticDivergence,
    regionalConcentrationRisk,
    explanation,
    recommendedFocus
  };
}

export interface V1013GuardianWarning {
  hasWarning: boolean;
  severity: 'none' | 'caution' | 'warning' | 'critical';
  headline: string;
  explanation: string;
  regionId?: string;
}

export function householdGuardianWarning(
  state: NationalHouseholdEconomyState | null | undefined,
  candidateAction?: { title?: string; regionId?: string; category?: string }
): V1013GuardianWarning {
  if (!state) {
    return {
      hasWarning: false,
      severity: 'none',
      headline: 'Household conditions nominal',
      explanation: 'No household guardian warning.'
    };
  }

  if (candidateAction?.regionId) {
    const reg = state.regions[candidateAction.regionId];
    const cat = `${candidateAction.title ?? ''} ${candidateAction.category ?? ''}`.toLowerCase();
    const isExpansion =
      cat.includes('manufactur') ||
      cat.includes('industrial') ||
      cat.includes('cluster') ||
      cat.includes('hub') ||
      cat.includes('mining') ||
      cat.includes('expansion');
    if (reg && isExpansion && (reg.housingPressure === 'severe' || reg.affordability === 'severe_pressure' || (reg.housingPressure === 'high' && reg.affordability === 'strained'))) {
      return {
        hasWarning: true,
        severity: reg.housingPressure === 'severe' ? 'critical' : 'warning',
        headline: `Concentration pressure in ${reg.regionId}`,
        explanation: `Concentrating another major expansion in ${reg.regionId} will intensify ${V1013_HOUSING_PRESSURE_LABELS[reg.housingPressure].toLowerCase()} housing pressure and ${V1013_AFFORDABILITY_LABELS[reg.affordability].toLowerCase()} affordability.`,
        regionId: reg.regionId
      };
    }
  }

  if (state.national.affordability === 'severe_pressure' || state.national.financialResilience === 'fragile') {
    return {
      hasWarning: true,
      severity: 'critical',
      headline: 'Severe national household pressure',
      explanation: `National affordability is ${V1013_AFFORDABILITY_LABELS[state.national.affordability]} and household financial resilience is ${V1013_RESILIENCE_LABELS[state.national.financialResilience]}.`
    };
  }

  if (state.national.housingPressure === 'severe' || state.domesticDemand.level === 'contracting') {
    return {
      hasWarning: true,
      severity: 'warning',
      headline: 'Household housing & demand strain',
      explanation: `Housing pressure is ${V1013_HOUSING_PRESSURE_LABELS[state.national.housingPressure]} and domestic demand is ${V1013_DEMAND_LABELS[state.domesticDemand.level]}.`
    };
  }

  return {
    hasWarning: false,
    severity: 'none',
    headline: 'Household conditions stable',
    explanation: 'No severe household concentration or resilience warnings.'
  };
}

export function householdActionAlignment(
  state: NationalHouseholdEconomyState | null | undefined,
  action: { id?: string; title?: string; category?: string; regionId?: string; description?: string }
): {
  relevanceDelta: number;
  tags: string[];
  reason: string | null;
} {
  if (!state) return { relevanceDelta: 0, tags: [], reason: null };
  const text = `${action.id ?? ''} ${action.title ?? ''} ${action.category ?? ''} ${action.description ?? ''}`.toLowerCase();
  const reg = action.regionId ? state.regions[action.regionId] : undefined;
  const tags: string[] = [];
  let delta = 0;
  let reason: string | null = null;

  const isHousingOrUrban = text.includes('housing') || text.includes('urban') || text.includes('civic') || text.includes('community');
  const isWater = text.includes('water') || text.includes('desal') || text.includes('drought');
  const isEnergy = text.includes('energy') || text.includes('grid') || text.includes('solar') || text.includes('battery') || text.includes('power');
  const isTransport = text.includes('transport') || text.includes('rail') || text.includes('freight') || text.includes('corridor') || text.includes('port');

  if (isHousingOrUrban && (state.national.housingPressure === 'severe' || state.national.housingPressure === 'high' || (reg && (reg.housingPressure === 'severe' || reg.housingPressure === 'high')))) {
    delta += 5;
    tags.push('Housing Pressure Relief', 'Affordability Support');
    reason = `Relieves ${reg ? reg.regionId : 'national'} housing and affordability pressure.`;
  }
  if (isWater && (state.national.essentialAccess === 'critical' || state.national.essentialAccess === 'strained' || state.affordability.costPressures.some((c) => c.domain === 'water'))) {
    delta += 5;
    tags.push('Essential Water Access', 'Household Resilience');
    reason = 'Improves household essential water access and reduces water/food cost pressure.';
  }
  if (isEnergy && (state.affordability.costPressures.some((c) => c.domain === 'energy') || (reg && reg.essentialAccess !== 'excellent'))) {
    delta += 4;
    tags.push('Household Energy Access');
    reason = reason ?? 'Reduces household energy cost pressure and strengthens reliability.';
  }
  if (isTransport && (state.affordability.costPressures.some((c) => c.domain === 'transport') || state.national.distribution === 'uneven' || state.national.distribution === 'highly_uneven')) {
    delta += 3.5;
    tags.push('Regional Access & Opportunity');
    reason = reason ?? 'Connects regional households to employment and reduces transport pressure.';
  }

  return {
    relevanceDelta: v1013Clamp(Number(delta.toFixed(1)), -6, 8),
    tags,
    reason
  };
}

// ============================================================================
// PART 30 — WHAT-IF PROJECTION SIMULATOR (NON-MUTATING)
// ============================================================================

export interface V1013WhatIfScenarioInput {
  scenarioType:
    | 'concentrate_industrial_expansion'
    | 'diversify_second_center'
    | 'essential_water_infrastructure'
    | 'essential_transport_energy'
    | 'automation_transition';
  targetRegionId: string;
  comparisonRegionId?: string;
  hasEnablingSkillsAndResearch?: boolean;
}

export interface V1013WhatIfProjectionResult {
  epistemicLayer: 'PROJECTION';
  scenarioType: V1013WhatIfScenarioInput['scenarioType'];
  targetRegionId: string;
  beforeNational: {
    prosperity: LivingStandardsBand;
    affordability: AffordabilityBand;
    housingPressure: HousingPressureBand;
    essentialAccess: EssentialAccessBand;
    financialResilience: HouseholdResilienceBand;
    distribution: NationalLivingStandardsState['distribution'];
    domesticDemand: DomesticDemandBand;
  };
  projectedNational: {
    prosperity: LivingStandardsBand;
    affordability: AffordabilityBand;
    housingPressure: HousingPressureBand;
    essentialAccess: EssentialAccessBand;
    financialResilience: HouseholdResilienceBand;
    distribution: NationalLivingStandardsState['distribution'];
    domesticDemand: DomesticDemandBand;
  };
  beforeRegion: RegionalLivingStandardsState;
  projectedRegion: RegionalLivingStandardsState;
  employmentCompositionNote: string;
  mutatedLiveState: false;
  summary: string;
}

export function simulateHouseholdEconomyWhatIf(
  baseInputs: V1013HouseholdEconomyInputs,
  basePersisted: HouseholdEconomyPersisted,
  scenario: V1013WhatIfScenarioInput
): V1013WhatIfProjectionResult {
  // Deep clone inputs so live state is never mutated
  const clonedInputs: V1013HouseholdEconomyInputs = JSON.parse(JSON.stringify(baseInputs));
  const baselinePersisted: HouseholdEconomyPersisted = JSON.parse(JSON.stringify(basePersisted));

  const baselineRun = computeNationalHouseholdEconomy(
    JSON.parse(JSON.stringify(baseInputs)),
    JSON.parse(JSON.stringify(basePersisted)),
    null
  );

  // Advance turn on cloned inputs and zero out hysteresis so projected structural direction is visible
  clonedInputs.turn = (clonedInputs.turn || 1) + 1;
  // V9.9 (SECTION 20AU): the live inputs carry no `regions` map (and the JSON clone drops an undefined key), so the
  // Households panel threw "reading 'VIC'" on every render in Nation / Full mode. The what-if starts from an empty map.
  if (!clonedInputs.regions || typeof clonedInputs.regions !== 'object' || Array.isArray(clonedInputs.regions)) clonedInputs.regions = {};
  const targetReg = (clonedInputs.regions![scenario.targetRegionId] ?? {
    regionId: scenario.targetRegionId,
    economyBand: 'moderate',
    developmentBand: 'developing',
    momentumBand: 'stable',
    investmentPressure: 'balanced',
    housingNeedSeverity: 'none',
    waterNeedSeverity: 'none',
    energyNeedSeverity: 'none',
    transportNeedSeverity: 'none',
    essentialInfraScore: 62,
    waterAccessScore: 65,
    energyAccessScore: 65,
    transportAccessScore: 65,
    digitalAccessScore: 62,
    clusterStrength: 45,
    clusterConcentration: 40,
    employmentSupportScore: 58,
    workforceStrain: 'balanced',
    automationActive: false,
    researchAndDigitalSupport: 55,
    exportOrientation: 45,
    crisisSeverity: 0
  }) as Required<HouseholdRegionInput>;
  clonedInputs.regions![scenario.targetRegionId] = targetReg;

  let employmentCompositionNote = 'Standard regional employment composition.';

  if (scenario.scenarioType === 'concentrate_industrial_expansion') {
    targetReg.economyBand = 'booming';
    targetReg.momentumBand = 'rapid_growth';
    targetReg.investmentPressure = 'overheated';
    targetReg.clusterStrength = v1013Clamp(targetReg.clusterStrength + 22, 0, 100);
    targetReg.clusterConcentration = v1013Clamp(targetReg.clusterConcentration + 28, 0, 100);
    targetReg.employmentSupportScore = v1013Clamp(targetReg.employmentSupportScore + 18, 0, 100);
    targetReg.housingNeedSeverity = targetReg.housingNeedSeverity === 'critical' ? 'critical' : 'high';
    targetReg.transportNeedSeverity = targetReg.transportNeedSeverity === 'none' ? 'moderate' : 'high';
    targetReg.transportAccessScore = v1013Clamp(targetReg.transportAccessScore - 10, 0, 100);
    employmentCompositionNote = `Industrial concentration in ${scenario.targetRegionId} boosts manufacturing & engineering opportunity while intensifying housing and transport pressure.`;
  } else if (scenario.scenarioType === 'diversify_second_center') {
    targetReg.economyBand = targetReg.economyBand === 'weak' || targetReg.economyBand === 'struggling' ? 'moderate' : 'strong';
    targetReg.momentumBand = 'growing';
    targetReg.investmentPressure = 'active';
    targetReg.clusterStrength = v1013Clamp(targetReg.clusterStrength + 20, 0, 100);
    targetReg.clusterConcentration = v1013Clamp(targetReg.clusterConcentration, 0, 58);
    targetReg.employmentSupportScore = v1013Clamp(targetReg.employmentSupportScore + 20, 0, 100);
    // Also bring lagging regions closer so national distribution improves
    for (const r of Object.values(clonedInputs.regions!)) {
      if (r.regionId !== scenario.targetRegionId && (r.economyBand === 'struggling' || r.economyBand === 'weak')) {
        r.economyBand = 'moderate';
        r.employmentSupportScore = v1013Clamp(r.employmentSupportScore! + 12, 0, 100);
      }
    }
    employmentCompositionNote = `Building a second industrial center in ${scenario.targetRegionId} raises regional employment and prosperity while keeping housing pressure manageable and broadening national growth distribution.`;
  } else if (scenario.scenarioType === 'essential_water_infrastructure') {
    targetReg.waterNeedSeverity = 'none';
    targetReg.waterAccessScore = v1013Clamp(targetReg.waterAccessScore + 28, 0, 100);
    targetReg.essentialInfraScore = v1013Clamp(targetReg.essentialInfraScore + 20, 0, 100);
    clonedInputs.agricultureSupplyHealth = v1013Clamp(clonedInputs.agricultureSupplyHealth! + 22, 0, 100);
    clonedInputs.completedPublicInfraSupport = v1013Clamp(clonedInputs.completedPublicInfraSupport! + 18, 0, 100);
    employmentCompositionNote = `Water security investment in ${scenario.targetRegionId} restores essential household water access, relieves food/water cost pressure, and strengthens household resilience.`;
  } else if (scenario.scenarioType === 'essential_transport_energy') {
    targetReg.housingNeedSeverity = targetReg.housingNeedSeverity === 'critical' ? 'moderate' : 'low';
    targetReg.transportNeedSeverity = 'none';
    targetReg.energyNeedSeverity = 'none';
    targetReg.transportAccessScore = v1013Clamp(targetReg.transportAccessScore + 24, 0, 100);
    targetReg.energyAccessScore = v1013Clamp(targetReg.energyAccessScore + 24, 0, 100);
    targetReg.essentialInfraScore = v1013Clamp(targetReg.essentialInfraScore + 22, 0, 100);
    clonedInputs.energySupplyHealth = v1013Clamp(clonedInputs.energySupplyHealth! + 20, 0, 100);
    clonedInputs.transportNetworkHealth = v1013Clamp(clonedInputs.transportNetworkHealth! + 20, 0, 100);
    clonedInputs.completedPublicInfraSupport = v1013Clamp(clonedInputs.completedPublicInfraSupport! + 20, 0, 100);
    employmentCompositionNote = `Transport, energy, and urban enabling investment in ${scenario.targetRegionId} improves essential access and eases housing/commuting pressure.`;
  } else if (scenario.scenarioType === 'automation_transition') {
    targetReg.automationActive = true;
    if (scenario.hasEnablingSkillsAndResearch) {
      targetReg.researchAndDigitalSupport = v1013Clamp(Math.max(72, targetReg.researchAndDigitalSupport + 25), 0, 100);
      targetReg.digitalAccessScore = v1013Clamp(Math.max(72, targetReg.digitalAccessScore + 18), 0, 100);
      targetReg.employmentSupportScore = v1013Clamp(targetReg.employmentSupportScore + 12, 0, 100);
      employmentCompositionNote = `Automation in ${scenario.targetRegionId} shifts demand from general resource roles toward technical/engineering/digital roles; strong research & digital support enables higher technical employment opportunity and prosperity.`;
    } else {
      targetReg.researchAndDigitalSupport = Math.min(44, targetReg.researchAndDigitalSupport);
      employmentCompositionNote = `Automation in ${scenario.targetRegionId} reduces general resource role intensity while raising technical/digital skill requirements; with modest local research/digital readiness, household transition is mixed (no fixed living-standard penalty).`;
    }
  }

  // Fresh hysteresis for clean structural projection comparison
  const freshPersisted = createInitialHouseholdEconomyPersisted();
  const projectedRun = computeNationalHouseholdEconomy(clonedInputs, freshPersisted, null);

  const beforeReg = baselineRun.state.regions[scenario.targetRegionId] ?? Object.values(baselineRun.state.regions)[0];
  const projectedReg = projectedRun.state.regions[scenario.targetRegionId] ?? Object.values(projectedRun.state.regions)[0];

  return {
    epistemicLayer: 'PROJECTION',
    scenarioType: scenario.scenarioType,
    targetRegionId: scenario.targetRegionId,
    beforeNational: {
      prosperity: baselineRun.state.national.prosperity,
      affordability: baselineRun.state.national.affordability,
      housingPressure: baselineRun.state.national.housingPressure,
      essentialAccess: baselineRun.state.national.essentialAccess,
      financialResilience: baselineRun.state.national.financialResilience,
      distribution: baselineRun.state.national.distribution,
      domesticDemand: baselineRun.state.domesticDemand.level
    },
    projectedNational: {
      prosperity: projectedRun.state.national.prosperity,
      affordability: projectedRun.state.national.affordability,
      housingPressure: projectedRun.state.national.housingPressure,
      essentialAccess: projectedRun.state.national.essentialAccess,
      financialResilience: projectedRun.state.national.financialResilience,
      distribution: projectedRun.state.national.distribution,
      domesticDemand: projectedRun.state.domesticDemand.level
    },
    beforeRegion: beforeReg,
    projectedRegion: projectedReg,
    employmentCompositionNote,
    mutatedLiveState: false,
    summary: `[PROJECTION] In ${scenario.targetRegionId}, prosperity shifts ${V1013_PROSPERITY_LABELS[beforeReg.prosperity]} → ${V1013_PROSPERITY_LABELS[projectedReg.prosperity]}, affordability ${V1013_AFFORDABILITY_LABELS[beforeReg.affordability]} → ${V1013_AFFORDABILITY_LABELS[projectedReg.affordability]}, housing pressure ${V1013_HOUSING_PRESSURE_LABELS[beforeReg.housingPressure]} → ${V1013_HOUSING_PRESSURE_LABELS[projectedReg.housingPressure]}. ${employmentCompositionNote}`
  };
}

// ============================================================================
// PART 29 — ASK THE GAME (FACT / CALCULATED / INFERENCE / PROJECTION)
// ============================================================================

export type V1013HouseholdQueryTopic =
  | 'how_are_households_doing'
  | 'why_is_affordability_weak'
  | 'why_housing_pressure'
  | 'which_regions_falling_behind'
  | 'why_domestic_demand_weakening'
  | 'did_growth_help_households'
  | 'what_improves_living_standards'
  | 'is_australia_successful';

export interface V1013AskGameAnswer {
  topic: V1013HouseholdQueryTopic;
  question: string;
  fact: string;
  calculated: string;
  inference: string;
  projection: string;
  formattedText: string;
}

export function detectHouseholdEconomyQuery(question: string): V1013HouseholdQueryTopic | null {
  const q = (question || '').toLowerCase().trim();
  if (!q) return null;
  if (q.includes('is australia successful') || (q.includes('successful') && (q.includes('australia') || q.includes('people') || q.includes('household')))) {
    return 'is_australia_successful';
  }
  if (q.includes('housing pressure') || (q.includes('housing') && (q.includes('why') || q.includes('victoria') || q.includes('vic') || q.includes('nsw') || q.includes('pressure')))) {
    return 'why_housing_pressure';
  }
  if (q.includes('affordability') || q.includes('cost of living') || q.includes('cost pressure')) {
    return 'why_is_affordability_weak';
  }
  if (q.includes('falling behind') || q.includes('prosperity gap') || q.includes('uneven') || q.includes('divergence')) {
    return 'which_regions_falling_behind';
  }
  if (q.includes('domestic demand') || q.includes('consumer demand') || q.includes('consumption')) {
    return 'why_domestic_demand_weakening';
  }
  if (q.includes('did economic growth help') || q.includes('did growth help') || q.includes('growth help household')) {
    return 'did_growth_help_households';
  }
  if (q.includes('improves living standards') || q.includes('improve living standards') || q.includes('help households fastest')) {
    return 'what_improves_living_standards';
  }
  if (
    q.includes('household') ||
    q.includes('living standard') ||
    q.includes('essential access') ||
    q.includes('prosperity')
  ) {
    return 'how_are_households_doing';
  }
  return null;
}

export function answerHouseholdEconomyQuestion(
  state: NationalHouseholdEconomyState | null | undefined,
  question: string
): V1013AskGameAnswer {
  const topic = detectHouseholdEconomyQuery(question) ?? 'how_are_households_doing';
  if (!state) {
    const fallback = 'Household economy system is currently initializing.';
    return {
      topic,
      question,
      fact: fallback,
      calculated: fallback,
      inference: fallback,
      projection: fallback,
      formattedText: `FACT: ${fallback}\nCALCULATED: ${fallback}\nINFERENCE: ${fallback}\nPROJECTION: ${fallback}`
    };
  }

  const nat = state.national;
  const regs = Object.values(state.regions);
  const housingRegs = regs.filter((r) => r.housingPressure === 'severe' || r.housingPressure === 'high').map((r) => r.regionId);
  const laggingRegs = regs.filter((r) => r.prosperity === 'stressed' || r.prosperity === 'weak' || r.essentialAccess === 'critical' || r.essentialAccess === 'strained').map((r) => r.regionId);
  const leadingRegs = regs.filter((r) => r.prosperity === 'prosperous' || r.prosperity === 'strong').map((r) => r.regionId);

  let fact = '';
  let calculated = '';
  let inference = '';
  let projection = '';

  if (topic === 'is_australia_successful') {
    fact = `Leading regions (${leadingRegs.join(', ') || 'major centers'}) show active industry, infrastructure, and trade output.`;
    calculated = `National household prosperity is ${V1013_PROSPERITY_LABELS[nat.prosperity]}, affordability is ${V1013_AFFORDABILITY_LABELS[nat.affordability]}, housing pressure is ${V1013_HOUSING_PRESSURE_LABELS[nat.housingPressure]}, and growth distribution is ${V1013_DISTRIBUTION_LABELS[nat.distribution]}.`;
    inference =
      V1013_PROSPERITY_RANK[nat.prosperity] >= 3 && (V1013_AFFORDABILITY_RANK[nat.affordability] <= 2 || nat.distribution === 'uneven' || nat.distribution === 'highly_uneven')
        ? 'Australia is economically successful in production and capability, but its household outcomes are less balanced than its headline industrial strength suggests.'
        : 'Australia’s economic development is translating into broadly supported household living standards.';
    projection = 'Addressing housing bottlenecks and essential infrastructure in lagging or overheated regions will align household affordability with national economic strength.';
  } else if (topic === 'why_housing_pressure') {
    const targetReg = state.regions['VIC'] && (state.regions['VIC'].housingPressure === 'severe' || state.regions['VIC'].housingPressure === 'high')
      ? state.regions['VIC']
      : regs.find((r) => r.housingPressure === 'severe' || r.housingPressure === 'high') ?? regs[0];
    fact = `${targetReg.regionId} has ${V1013_HOUSING_PRESSURE_LABELS[targetReg.housingPressure]} housing pressure and ${V1013_EMPLOYMENT_LABELS[targetReg.employmentOpportunity]} employment opportunity.`;
    calculated = `${targetReg.regionId} prosperity is ${V1013_PROSPERITY_LABELS[targetReg.prosperity]} while affordability is ${V1013_AFFORDABILITY_LABELS[targetReg.affordability]} (${targetReg.topDrivers.join('; ') || 'driven by regional housing need and cluster concentration'}).`;
    inference = `Rapid economic and industrial concentration in ${targetReg.regionId} has outpaced housing and supporting urban infrastructure capacity.`;
    projection = `Expanding enabling infrastructure in ${targetReg.regionId} or directing new industrial projects to secondary centers (such as SA or QLD) will moderate concentration pressure.`;
  } else if (topic === 'why_is_affordability_weak') {
    const activeCostDomains = state.affordability.costPressures.map((c) => `${c.domain} (${c.severity})`).join(', ') || 'baseline essential costs';
    fact = `Active cost pressures include ${activeCostDomains}; housing pressure is ${V1013_HOUSING_PRESSURE_LABELS[nat.housingPressure]} across ${housingRegs.join(', ') || 'national centers'}.`;
    calculated = `National affordability is ${V1013_AFFORDABILITY_LABELS[nat.affordability]} (${state.affordability.trend}) alongside ${V1013_PROSPERITY_LABELS[nat.prosperity]} household prosperity.`;
    inference = state.affordability.explanation;
    projection = 'Strengthening essential water, energy, and transport networks and easing regional housing bottlenecks will improve household affordability.';
  } else if (topic === 'which_regions_falling_behind') {
    const topDiv = state.divergences[0];
    fact = `Leading regions: ${leadingRegs.join(', ') || 'None'}; lagging or strained regions: ${laggingRegs.join(', ') || 'None'}.`;
    calculated = `National growth distribution is ${V1013_DISTRIBUTION_LABELS[nat.distribution]} with ${state.divergences.length} active regional living-standard divergence(s).`;
    inference = topDiv
      ? topDiv.explanation
      : 'Regional living standards are relatively aligned across states and territories.';
    projection = 'Investing in essential access and regional employment corridors in lagging regions will narrow the prosperity gap.';
  } else if (topic === 'why_domestic_demand_weakening') {
    fact = `Domestic demand is ${V1013_DEMAND_LABELS[state.domesticDemand.level]} (${state.domesticDemand.trend}) with ${state.domesticDemand.confidenceProxy} household confidence.`;
    calculated = `Affordability is ${V1013_AFFORDABILITY_LABELS[nat.affordability]}, financial resilience is ${V1013_RESILIENCE_LABELS[nat.financialResilience]}, and housing pressure is ${V1013_HOUSING_PRESSURE_LABELS[nat.housingPressure]}.`;
    inference =
      V1013_DEMAND_RANK[state.domesticDemand.level] <= 1
        ? 'High housing and essential cost pressures are squeezing household purchasing power and dampening domestic consumption.'
        : 'Domestic demand is supported by current employment opportunity and household resilience.';
    projection = 'Relieving cost-of-living and housing bottlenecks will restore household confidence and domestic sector demand.';
  } else if (topic === 'did_growth_help_households') {
    fact = `National household prosperity is ${V1013_PROSPERITY_LABELS[nat.prosperity]} and employment opportunity is ${V1013_EMPLOYMENT_LABELS[nat.employmentOpportunity]}.`;
    calculated = `Affordability is ${V1013_AFFORDABILITY_LABELS[nat.affordability]} and regional distribution is ${V1013_DISTRIBUTION_LABELS[nat.distribution]}.`;
    inference =
      V1013_PROSPERITY_RANK[nat.prosperity] >= 3 && V1013_AFFORDABILITY_RANK[nat.affordability] <= 2
        ? 'Economic growth raised employment and income capacity, but housing and infrastructure pressures eroded affordability gains.'
        : 'Economic growth has translated into tangible improvements in household opportunity and living standards.';
    projection = 'Pairing industrial growth with essential infrastructure ensures prosperity reaches households sustainably.';
  } else if (topic === 'what_improves_living_standards') {
    fact = `Current bottlenecks: Housing ${V1013_HOUSING_PRESSURE_LABELS[nat.housingPressure]}, Essential Access ${V1013_ESSENTIAL_ACCESS_LABELS[nat.essentialAccess]}, Affordability ${V1013_AFFORDABILITY_LABELS[nat.affordability]}.`;
    calculated = `Most pressured regions: ${housingRegs.concat(laggingRegs).slice(0, 4).join(', ') || 'None'}.`;
    inference = 'Living standards improve fastest when completed projects address the binding constraint—housing and transport in overheated centers, or water/energy access in strained regions.';
    projection = 'Completing targeted water, energy, transport, and regional diversification projects will lift both affordability and household resilience.';
  } else {
    fact = `National Living Standards are ${V1013_PROSPERITY_LABELS[nat.prosperity]} (${nat.trajectory}); Domestic Demand is ${V1013_DEMAND_LABELS[state.domesticDemand.level]}.`;
    calculated = `Affordability: ${V1013_AFFORDABILITY_LABELS[nat.affordability]} • Employment Opportunity: ${V1013_EMPLOYMENT_LABELS[nat.employmentOpportunity]} • Essential Access: ${V1013_ESSENTIAL_ACCESS_LABELS[nat.essentialAccess]} • Housing Pressure: ${V1013_HOUSING_PRESSURE_LABELS[nat.housingPressure]} • Resilience: ${V1013_RESILIENCE_LABELS[nat.financialResilience]}.`;
    inference = state.affordability.explanation;
    projection = `If current trends hold, household conditions will remain ${nat.trajectory} unless housing or essential cost pressures shift.`;
  }

  const formattedText = [
    `FACT: ${fact}`,
    `CALCULATED: ${calculated}`,
    `INFERENCE: ${inference}`,
    `PROJECTION: ${projection}`
  ].join('\n');

  return {
    topic,
    question,
    fact,
    calculated,
    inference,
    projection,
    formattedText
  };
}

// ============================================================================
// PART 31–34 — GUIDED LEARNING, GAME FEEL, POST-MATCH DEBRIEF & VALIDATOR
// ============================================================================


export interface V1013HouseholdDebriefReport {
  nationalProsperityTrajectory: string;
  affordabilityStrengthsAndFailures: string;
  bestPerformingHouseholdRegions: string[];
  regionsLeftBehind: string[];
  biggestCostAndHousingPressures: string[];
  domesticDemandContribution: string;
  growthTranslationSummary: string;
}

export function buildHouseholdEconomyDebrief(
  state: NationalHouseholdEconomyState | null | undefined
): V1013HouseholdDebriefReport {
  if (!state) {
    return {
      nationalProsperityTrajectory: 'Moderate living standards maintained.',
      affordabilityStrengthsAndFailures: 'Affordability remained balanced.',
      bestPerformingHouseholdRegions: [],
      regionsLeftBehind: [],
      biggestCostAndHousingPressures: [],
      domesticDemandContribution: 'Neutral domestic demand contribution.',
      growthTranslationSummary: 'Economic development maintained baseline household conditions.'
    };
  }
  const regs = Object.values(state.regions);
  const bestPerformingHouseholdRegions = regs
    .filter((r) => V1013_PROSPERITY_RANK[r.prosperity] >= 3 && V1013_AFFORDABILITY_RANK[r.affordability] >= 2)
    .map((r) => `${r.regionId} (${V1013_PROSPERITY_LABELS[r.prosperity]}, ${V1013_AFFORDABILITY_LABELS[r.affordability]} affordability)`);
  const regionsLeftBehind = regs
    .filter((r) => V1013_PROSPERITY_RANK[r.prosperity] <= 1 || r.essentialAccess === 'critical' || r.affordability === 'severe_pressure')
    .map((r) => `${r.regionId} (${V1013_PROSPERITY_LABELS[r.prosperity]}, ${V1013_AFFORDABILITY_LABELS[r.affordability]} affordability)`);
  const biggestCostAndHousingPressures = [
    ...state.affordability.costPressures.map((c) => `${c.domain.toUpperCase()} (${c.severity}): ${c.explanation}`),
    ...state.pressures.map((p) => `${p.regionId ?? 'National'} ${p.type}: ${p.explanation}`)
  ].slice(0, 5);

  const highGrowthTightAff =
    V1013_PROSPERITY_RANK[state.national.prosperity] >= 3 &&
    V1013_AFFORDABILITY_RANK[state.national.affordability] <= 2;

  return {
    nationalProsperityTrajectory: `National Living Standards finished at ${V1013_PROSPERITY_LABELS[state.national.prosperity]} (${state.national.trajectory} trajectory) across ${state.history.length} recorded turn snapshots.`,
    affordabilityStrengthsAndFailures: `National Affordability finished ${V1013_AFFORDABILITY_LABELS[state.national.affordability]} (${state.affordability.trend}) with Housing Pressure ${V1013_HOUSING_PRESSURE_LABELS[state.national.housingPressure]} and Essential Access ${V1013_ESSENTIAL_ACCESS_LABELS[state.national.essentialAccess]}.`,
    bestPerformingHouseholdRegions,
    regionsLeftBehind,
    biggestCostAndHousingPressures,
    domesticDemandContribution: `Domestic Demand finished ${V1013_DEMAND_LABELS[state.domesticDemand.level]} (${state.domesticDemand.trend}) with ${state.domesticDemand.confidenceProxy} household confidence.`,
    growthTranslationSummary: highGrowthTightAff
      ? 'Australia achieved strong production and employment prosperity, but housing and cost pressures prevented growth from translating into equally strong household affordability.'
      : state.national.distribution === 'broad_based'
      ? 'Economic development translated into broad-based improvements in household living standards and resilient domestic demand.'
      : `Household outcomes finished with ${V1013_PROSPERITY_LABELS[state.national.prosperity].toLowerCase()} prosperity and ${V1013_DISTRIBUTION_LABELS[state.national.distribution].toLowerCase()} regional distribution.`
  };
}

// ============================================================================
// PART 26–28 & 34 — UI COMPONENTS (PLAY BANNER, REGIONAL CARD, INTEL, LAB)
// ============================================================================

export function HouseholdsPlaySignalBanner({
  state,
  onOpenIntel
}: {
  state: NationalHouseholdEconomyState | null | undefined;
  onOpenIntel?: () => void;
}) {
  if (!state) return null;
  const nat = state.national;
  const hasAffordabilityStrain = nat.affordability === 'severe_pressure' || nat.affordability === 'strained';
  const hasDemandSoftness = state.domesticDemand.level === 'contracting' || state.domesticDemand.level === 'soft';
  const hasDivergence = nat.distribution === 'highly_uneven' || nat.distribution === 'uneven';
  const hasHousingStrain = nat.housingPressure === 'severe' || nat.housingPressure === 'high';

  if (!hasAffordabilityStrain && !hasDemandSoftness && !hasDivergence && !hasHousingStrain) {
    return null;
  }

  return (
    <div
      onClick={onOpenIntel}
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 10px',
        borderRadius: '8px',
        background: 'rgba(15, 23, 42, 0.85)',
        border: hasAffordabilityStrain ? '1px solid rgba(245, 158, 11, 0.45)' : '1px solid rgba(56, 189, 248, 0.3)',
        cursor: onOpenIntel ? 'pointer' : 'default',
        fontSize: '11px',
        color: '#e2e8f0'
      }}
      title="Click to inspect Households, Living Standards & Domestic Demand in Intelligence"
    >
      <span style={{ fontWeight: 700, color: '#38bdf8' }}>HOUSEHOLDS:</span>
      <span>
        Prosperity <strong>{V1013_PROSPERITY_LABELS[nat.prosperity]}</strong>
      </span>
      {hasAffordabilityStrain && (
        <span style={{ color: '#fbbf24', fontWeight: 600 }}>
          • Affordability {V1013_AFFORDABILITY_LABELS[nat.affordability]}
        </span>
      )}
      {hasHousingStrain && (
        <span style={{ color: '#f87171', fontWeight: 600 }}>
          • Housing Pressure {V1013_HOUSING_PRESSURE_LABELS[nat.housingPressure]}
        </span>
      )}
      {hasDemandSoftness && (
        <span style={{ color: '#fb923c', fontWeight: 600 }}>
          • Domestic Demand {V1013_DEMAND_LABELS[state.domesticDemand.level]}
        </span>
      )}
      {hasDivergence && (
        <span style={{ color: '#c084fc', fontWeight: 600 }}>
          • Regional Gap ({V1013_DISTRIBUTION_LABELS[nat.distribution]})
        </span>
      )}
    </div>
  );
}

export function RegionHouseholdsSection({
  state,
  regionId
}: {
  state: NationalHouseholdEconomyState | null | undefined;
  regionId: string;
}) {
  const reg = state?.regions?.[regionId];
  if (!reg) return null;

  const badgeColor = (band: string) => {
    if (
      band === 'prosperous' ||
      band === 'strong' ||
      band === 'very_affordable' ||
      band === 'healthy' ||
      band === 'abundant' ||
      band === 'excellent' ||
      band === 'very_resilient' ||
      band === 'resilient' ||
      band === 'low'
    ) {
      return '#34d399';
    }
    if (
      band === 'stressed' ||
      band === 'severe_pressure' ||
      band === 'severe' ||
      band === 'critical' ||
      band === 'fragile' ||
      band === 'contracting' ||
      band === 'scarce'
    ) {
      return '#f87171';
    }
    if (
      band === 'weak' ||
      band === 'strained' ||
      band === 'high' ||
      band === 'vulnerable' ||
      band === 'soft'
    ) {
      return '#fbbf24';
    }
    return '#93c5fd';
  };

  return (
    <div
      style={{
        marginTop: '8px',
        padding: '8px 10px',
        borderRadius: '8px',
        background: 'rgba(15, 23, 42, 0.65)',
        border: '1px solid rgba(148, 163, 184, 0.2)',
        fontSize: '11px',
        color: '#e2e8f0'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontWeight: 700, letterSpacing: '0.04em', color: '#38bdf8' }}>
          LIVING STANDARDS ({regionId})
        </span>
        <span style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>
          Trajectory: {reg.trajectory}
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '4px 10px' }}>
        <div>
          Prosperity:{' '}
          <strong style={{ color: badgeColor(reg.prosperity) }}>
            {V1013_PROSPERITY_LABELS[reg.prosperity]}
          </strong>
        </div>
        <div>
          Affordability:{' '}
          <strong style={{ color: badgeColor(reg.affordability) }}>
            {V1013_AFFORDABILITY_LABELS[reg.affordability]}
          </strong>
        </div>
        <div>
          Employment:{' '}
          <strong style={{ color: badgeColor(reg.employmentOpportunity) }}>
            {V1013_EMPLOYMENT_LABELS[reg.employmentOpportunity]}
          </strong>
        </div>
        <div>
          Housing Pressure:{' '}
          <strong style={{ color: badgeColor(reg.housingPressure) }}>
            {V1013_HOUSING_PRESSURE_LABELS[reg.housingPressure]}
          </strong>
        </div>
        <div>
          Essential Access:{' '}
          <strong style={{ color: badgeColor(reg.essentialAccess) }}>
            {V1013_ESSENTIAL_ACCESS_LABELS[reg.essentialAccess]}
          </strong>
        </div>
        <div>
          Domestic Demand:{' '}
          <strong style={{ color: badgeColor(reg.demandContribution) }}>
            {V1013_DEMAND_LABELS[reg.demandContribution]}
          </strong>
        </div>
      </div>
      {reg.topDrivers.length > 0 && (
        <div style={{ marginTop: '6px', fontSize: '10px', color: '#cbd5e1' }}>
          Drivers: {reg.topDrivers.slice(0, 2).join(' • ')}
        </div>
      )}
    </div>
  );
}

export function HouseholdsIntelPanel({
  state,
  inputs,
  persisted,
  onTogglePin
}: {
  state: NationalHouseholdEconomyState | null | undefined;
  inputs?: V1013HouseholdEconomyInputs | null;
  persisted?: HouseholdEconomyPersisted | null;
  onTogglePin?: (concernId: string) => void;
}) {
  const [selectedQuestion, setSelectedQuestion] = useState<string>('Is Australia successful?');
  const [whatIfScenario, setWhatIfScenario] = useState<V1013WhatIfScenarioInput['scenarioType']>('concentrate_industrial_expansion');
  const [whatIfRegion, setWhatIfRegion] = useState<string>('VIC');

  if (!state) {
    return (
      <div style={{ padding: '12px', color: '#94a3b8', fontSize: '12px' }}>
        Households, Living Standards & Domestic Demand module is currently disabled or initializing.
      </div>
    );
  }

  const nat = state.national;
  const gi3 = computeGI3HouseholdTradeoff(state);
  const askAnswer = answerHouseholdEconomyQuestion(state, selectedQuestion);
  const whatIfResult =
    inputs && persisted
      ? simulateHouseholdEconomyWhatIf(inputs, persisted, {
          scenarioType: whatIfScenario,
          targetRegionId: whatIfRegion,
          hasEnablingSkillsAndResearch: true
        })
      : null;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        padding: '12px',
        borderRadius: '10px',
        background: 'rgba(15, 23, 42, 0.9)',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        color: '#e2e8f0',
        fontSize: '12px'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(148, 163, 184, 0.2)', paddingBottom: '8px' }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: '14px', color: '#38bdf8' }}>
            V10.13 — HOUSEHOLDS, LIVING STANDARDS & DOMESTIC DEMAND
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
            {gi3.headline}
          </div>
        </div>
        <div style={{ fontSize: '11px', color: '#cbd5e1', textAlign: 'right' }}>
          <div>Trajectory: <strong>{nat.trajectory.toUpperCase()}</strong></div>
          <div>Distribution: <strong>{V1013_DISTRIBUTION_LABELS[nat.distribution]}</strong></div>
        </div>
      </div>

      {/* Section 1: National Living Standards */}
      <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.7)' }}>
        <div style={{ fontWeight: 700, color: '#93c5fd', marginBottom: '6px' }}>
          1. NATIONAL LIVING STANDARDS
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px' }}>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Prosperity</div>
            <div style={{ fontWeight: 700 }}>{V1013_PROSPERITY_LABELS[nat.prosperity]}</div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Affordability</div>
            <div style={{ fontWeight: 700 }}>{V1013_AFFORDABILITY_LABELS[nat.affordability]}</div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Employment Opportunity</div>
            <div style={{ fontWeight: 700 }}>{V1013_EMPLOYMENT_LABELS[nat.employmentOpportunity]}</div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Essential Access</div>
            <div style={{ fontWeight: 700 }}>{V1013_ESSENTIAL_ACCESS_LABELS[nat.essentialAccess]}</div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Housing Pressure</div>
            <div style={{ fontWeight: 700 }}>{V1013_HOUSING_PRESSURE_LABELS[nat.housingPressure]}</div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Financial Resilience</div>
            <div style={{ fontWeight: 700 }}>{V1013_RESILIENCE_LABELS[nat.financialResilience]}</div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Household Security</div>
            <div style={{ fontWeight: 700 }}>{V1013_SECURITY_LABELS[nat.economicSecurity]}</div>
          </div>
          <div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Growth Distribution</div>
            <div style={{ fontWeight: 700 }}>{V1013_DISTRIBUTION_LABELS[nat.distribution]}</div>
          </div>
        </div>
      </div>

      {/* Section 2: Domestic Demand */}
      <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.7)' }}>
        <div style={{ fontWeight: 700, color: '#93c5fd', marginBottom: '6px' }}>
          2. DOMESTIC DEMAND & SECTOR SIGNALS
        </div>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '8px' }}>
          <span>Level: <strong>{V1013_DEMAND_LABELS[state.domesticDemand.level]}</strong></span>
          <span>Trend: <strong>{state.domesticDemand.trend.toUpperCase()}</strong></span>
          <span>Confidence Proxy: <strong>{state.domesticDemand.confidenceProxy.toUpperCase()}</strong></span>
          <span>Demand Resilience: <strong>{V1013_RESILIENCE_LABELS[state.domesticDemand.resilience]}</strong></span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '6px' }}>
          {state.domesticDemand.sectorSignals.map((sig) => (
            <div key={sig.sector} style={{ padding: '6px', borderRadius: '6px', background: 'rgba(15, 23, 42, 0.6)', fontSize: '11px' }}>
              <div style={{ fontWeight: 600 }}>{sig.sector.replace(/_/g, ' ').toUpperCase()}</div>
              <div style={{ color: '#38bdf8' }}>Effect: {sig.effect.toUpperCase()}</div>
              <div style={{ fontSize: '10px', color: '#94a3b8' }}>{sig.explanation}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Cost & Access Pressures */}
      <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.7)' }}>
        <div style={{ fontWeight: 700, color: '#93c5fd', marginBottom: '6px' }}>
          3. COST & ACCESS PRESSURES
        </div>
        <div style={{ fontSize: '11px', marginBottom: '6px', color: '#cbd5e1' }}>
          {state.affordability.explanation}
        </div>
        {state.affordability.costPressures.length === 0 ? (
          <div style={{ fontSize: '11px', color: '#34d399' }}>No elevated cost pressures active.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {state.affordability.costPressures.map((cp) => (
              <div key={cp.id} style={{ padding: '6px', borderRadius: '6px', background: 'rgba(15, 23, 42, 0.6)', fontSize: '11px' }}>
                <strong>{cp.domain.toUpperCase()} ({cp.severity.toUpperCase()})</strong> — {cp.explanation}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 4: Regional Living Standards */}
      <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.7)' }}>
        <div style={{ fontWeight: 700, color: '#93c5fd', marginBottom: '6px' }}>
          4. REGIONAL LIVING STANDARDS
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '8px' }}>
          {Object.values(state.regions).map((r) => (
            <div key={r.regionId} style={{ padding: '8px', borderRadius: '6px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(148, 163, 184, 0.15)', fontSize: '11px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: '4px' }}>
                <span style={{ color: '#38bdf8' }}>{r.regionId}</span>
                <span>{V1013_PROSPERITY_LABELS[r.prosperity]} ({r.trajectory})</span>
              </div>
              <div>Affordability: <strong>{V1013_AFFORDABILITY_LABELS[r.affordability]}</strong></div>
              <div>Employment: <strong>{V1013_EMPLOYMENT_LABELS[r.employmentOpportunity]}</strong></div>
              <div>Housing Pressure: <strong>{V1013_HOUSING_PRESSURE_LABELS[r.housingPressure]}</strong></div>
              <div>Essential Access: <strong>{V1013_ESSENTIAL_ACCESS_LABELS[r.essentialAccess]}</strong></div>
              <div>Resilience: <strong>{V1013_RESILIENCE_LABELS[r.resilience]}</strong></div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 5: Vulnerabilities & Divergences */}
      <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.7)' }}>
        <div style={{ fontWeight: 700, color: '#93c5fd', marginBottom: '6px' }}>
          5. VULNERABILITIES & REGIONAL DIVERGENCES
        </div>
        {state.divergences.length === 0 && state.vulnerabilities.length === 0 ? (
          <div style={{ fontSize: '11px', color: '#34d399' }}>No severe household vulnerabilities or regional divergences active.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px' }}>
            {state.divergences.map((div) => (
              <div key={div.id} style={{ padding: '6px', borderRadius: '6px', background: 'rgba(15, 23, 42, 0.6)' }}>
                <strong>DIVERGENCE ({div.severity.toUpperCase()}): {div.leadingRegionId} vs {div.laggingRegionId}</strong> — {div.explanation}
              </div>
            ))}
            {state.vulnerabilities.map((v) => (
              <div
                key={v.id}
                onClick={() => onTogglePin && onTogglePin(v.id)}
                style={{ padding: '6px', borderRadius: '6px', background: 'rgba(15, 23, 42, 0.6)', cursor: onTogglePin ? 'pointer' : 'default' }}
              >
                <strong>VULNERABILITY ({v.severity.toUpperCase()}):</strong> {v.explanation}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* What-If & Ask the Game */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
        <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.7)' }}>
          <div style={{ fontWeight: 700, color: '#93c5fd', marginBottom: '6px' }}>
            ASK THE GAME (HOUSEHOLD EPISTEMIC ENGINE)
          </div>
          <select
            value={selectedQuestion}
            onChange={(e) => setSelectedQuestion(e.target.value)}
            style={{ width: '100%', padding: '5px', borderRadius: '6px', background: '#0f172a', color: '#e2e8f0', border: '1px solid #334155', marginBottom: '8px', fontSize: '11px' }}
          >
            <option value="Is Australia successful?">Is Australia successful?</option>
            <option value="How are households doing?">How are households doing?</option>
            <option value="Why is affordability weak?">Why is affordability weak?</option>
            <option value="Why is Victoria under housing pressure?">Why is Victoria under housing pressure?</option>
            <option value="Which regions are falling behind?">Which regions are falling behind?</option>
            <option value="Why is domestic demand weakening?">Why is domestic demand weakening?</option>
            <option value="Did economic growth help households?">Did economic growth help households?</option>
            <option value="What improves living standards fastest?">What improves living standards fastest?</option>
          </select>
          <div style={{ fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div><strong style={{ color: '#38bdf8' }}>FACT:</strong> {askAnswer.fact}</div>
            <div><strong style={{ color: '#34d399' }}>CALCULATED:</strong> {askAnswer.calculated}</div>
            <div><strong style={{ color: '#fbbf24' }}>INFERENCE:</strong> {askAnswer.inference}</div>
            <div><strong style={{ color: '#c084fc' }}>PROJECTION:</strong> {askAnswer.projection}</div>
          </div>
        </div>

        {whatIfResult && (
          <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.7)' }}>
            <div style={{ fontWeight: 700, color: '#93c5fd', marginBottom: '6px' }}>
              WHAT-IF HOUSEHOLD PROJECTION (NON-MUTATING)
            </div>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
              <select
                value={whatIfScenario}
                onChange={(e) => setWhatIfScenario(e.target.value as V1013WhatIfScenarioInput['scenarioType'])}
                style={{ flex: 1, padding: '5px', borderRadius: '6px', background: '#0f172a', color: '#e2e8f0', border: '1px solid #334155', fontSize: '11px' }}
              >
                <option value="concentrate_industrial_expansion">Concentrate Industrial Expansion</option>
                <option value="diversify_second_center">Build Second Regional Center</option>
                <option value="essential_water_infrastructure">National Water Security Program</option>
                <option value="essential_transport_energy">Transport & Energy Access Program</option>
                <option value="automation_transition">Automated Mining + Skills Transition</option>
              </select>
              <select
                value={whatIfRegion}
                onChange={(e) => setWhatIfRegion(e.target.value)}
                style={{ width: '75px', padding: '5px', borderRadius: '6px', background: '#0f172a', color: '#e2e8f0', border: '1px solid #334155', fontSize: '11px' }}
              >
                {Object.keys(state.regions).map((rid) => (
                  <option key={rid} value={rid}>{rid}</option>
                ))}
              </select>
            </div>
            <div style={{ fontSize: '11px', color: '#cbd5e1' }}>
              {whatIfResult.summary}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function HouseholdsInspector({
  state,
  persisted,
  inputs
}: {
  state: NationalHouseholdEconomyState | null | undefined;
  persisted?: HouseholdEconomyPersisted | null;
  inputs?: V1013HouseholdEconomyInputs | null;
}) {
  const [testResult, setTestResult] = useState<{ passed: number; failed: number; total: number; results: Array<{ name: string; passed: boolean; detail: string }> } | null>(null);

  if (!state) {
    return <div style={{ padding: '10px', color: '#94a3b8' }}>V10.13 Inspector: No state active.</div>;
  }

  return (
    <div style={{ padding: '12px', background: '#0f172a', color: '#e2e8f0', borderRadius: '8px', fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ color: '#38bdf8', fontSize: '13px' }}>LAB INSPECTOR — V10.13 HOUSEHOLDS & DOMESTIC DEMAND</strong>
        <button
          onClick={() => setTestResult(/* V10.1 (SECTION 20BK): isolated from the live match */ runIsolatedSuite(() => gameSelfTests.runV1013HouseholdsLivingStandardsSelfTests()))}
          style={{ padding: '4px 10px', borderRadius: '6px', background: '#0284c7', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}
        >
          Run V10.13 Self-Tests (50)
        </button>
      </div>

      {testResult && (
        <div style={{ padding: '8px', borderRadius: '6px', background: testResult.failed === 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(148, 163, 184, 0.3)' }}>
          <div style={{ fontWeight: 700 }}>
            Self-Tests: {testResult.passed}/{testResult.total} Passed ({testResult.failed} Failed)
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
        <div>Schema: <code>{state.schemaVersion}</code></div>
        <div>Revision: <code>{state.revision}</code></div>
        <div>Input Hash: <code>{state.inputHash}</code></div>
        <div>Prosperity Score (LAB): <code>{persisted?.nationalHysteresis?.prosperityScore?.toFixed(1) ?? 'N/A'}</code></div>
        <div>Affordability Score (LAB): <code>{persisted?.nationalHysteresis?.affordabilityScore?.toFixed(1) ?? 'N/A'}</code></div>
        <div>Demand Score (LAB): <code>{persisted?.nationalHysteresis?.demandScore?.toFixed(1) ?? 'N/A'}</code></div>
      </div>

      <div>
        <strong>Non-CPI Commodity Boundary Guard:</strong>{' '}
        <code>{V1013_NON_CPI_COMMODITIES.join(', ')}</code> (Never averaged into household CPI; Inflation Scenario Active: <code>{String(inputs?.highInflationScenarioActive ?? false)}</code>)
      </div>

      <div>
        <strong>Recent Threshold Transitions ({state.transitions.length}):</strong>
        <div style={{ maxHeight: '120px', overflowY: 'auto', marginTop: '4px' }}>
          {state.transitions.map((t) => (
            <div key={t.id}>
              Turn {t.turn} [{t.domain}] {t.regionId ?? 'NAT'}: {t.fromBand} → {t.toBand} ({t.explanation})
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PART 35 — V10.13 SELF-TEST SUITE (50 DETERMINISTIC TESTS)
// ============================================================================


