// <imports> written by `npm run imports`: do not edit this block
import React, { useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import { REGIONS } from '../data/regions-challenges-goods';
import { type V9SelfTestResult } from '../screens/play-experience';
import { type GIAnswerSection, type GIAnswerShape, type GIClaim, type GIComposePart, type GIWorld } from '../advice/game-intelligence-2';
import { type StrategicWorldEvent, type SWRKind } from './world-reactions';
import { type LivingRegionsState, LR_CONTRACT_SECTORS, type LRClaim, type LRNeedCategory, type LRSector } from './living-regions';
import { CONTRACT_TEMPLATE_REGISTRY, DILEMMA_TEMPLATE_REGISTRY } from '../rules/scenarios-and-dilemmas';
import {
  computeNationalSystems, NATIONAL_NETWORKS, type NationalNetworkCondition, type NationalNetworkKind, type NationalSystemsInputs,
  type NationalSystemsState, nsClaim, nsRegionInText,
} from './national-systems';
import {
  computeIndustriesSupplyChains, type IndustriesInputs, type IndustriesSupplyChainsState, STRATEGIC_INDUSTRIES, type StrategicIndustryKind,
  type StrategicSupplyKind, type SupplyCondition,
} from './industries';
import {
  buildInfraNetworkInputs, computeStrategicInfrastructureNetworks, type InfrastructureNetworkMaturity, type StrategicInfrastructureNetworkKind,
  type StrategicInfrastructureState,
} from './infrastructure';
import { MEGAPROJECT_DEF_BY_KIND, type MegaprojectKind, type MegaprojectsPersisted } from './megaprojects';
import { NATIONAL_DIRECTION_LABEL, NATIONAL_DIRECTION_SHORT, type NationalDevelopmentDirectionId, V104_STRATEGY_WORDS } from './development-strategy';
import { runIsolatedSuite } from '../core/engine-integrity';
// </imports>
// ============================================================================
// SECTION 20X: V10.5 INNOVATION & EMERGING CAPABILITIES
// What Australia has become CAPABLE of because of the economy, infrastructure, research and national systems the
// player built. NO tech tree, NO science points, NO research bar. Readiness is derived continuously from Living Regions,
// V10.0 networks, V10.1 industries & supplies, V10.2 infrastructure networks, V10.3 megaprojects, canonical projects
// and contracts. V10.5 owns only applied-capability readiness, emergence, maturity and adoption. Effects are small,
// bounded modifiers routed through the EXISTING V10.0 / V10.1 modifier hooks (from the previous stable snapshot), plus
// content eligibility. It never touches inventory, crafting, cash, career, AI difficulty or the V9.6 AI loop.
// ============================================================================

export type EmergingCapabilityId = 'advanced_logistics' | 'automated_mining' | 'advanced_manufacturing' | 'grid_scale_storage' | 'advanced_water_systems' | 'ai_compute_infrastructure' | 'precision_agriculture' | 'research_commercialization';
export type CapabilityMaturity = 'unavailable' | 'emerging' | 'demonstrated' | 'operational' | 'scaled' | 'nationally_integrated';
export type CapabilityKnowledgeState = 'unknown' | 'recognized' | 'demonstrated' | 'established';
export type CapabilityAdoptionLevel = 'none' | 'emerging' | 'demonstrated' | 'operational';
export type CapabilityDimension = 'knowledge' | 'infrastructure' | 'industry' | 'network' | 'supply' | 'demand' | 'resilience';
export type CapabilityMomentum = 'emerging' | 'advancing' | 'stable' | 'weakening' | 'regressing';
export type CapabilityEffectKind = 'network_efficiency' | 'industry_efficiency' | 'supply_efficiency' | 'resilience_support' | 'content_unlock' | 'contract_relevance' | 'project_efficiency' | 'crisis_mitigation_support' | 'what_if_accuracy';

export const CAPABILITY_IDS: EmergingCapabilityId[] = ['advanced_logistics', 'automated_mining', 'advanced_manufacturing', 'grid_scale_storage', 'advanced_water_systems', 'ai_compute_infrastructure', 'precision_agriculture', 'research_commercialization'];
export const CAPABILITY_MATURITIES: CapabilityMaturity[] = ['unavailable', 'emerging', 'demonstrated', 'operational', 'scaled', 'nationally_integrated'];
export const CAPABILITY_MATURITY_RANK: Record<CapabilityMaturity, number> = { unavailable: 0, emerging: 1, demonstrated: 2, operational: 3, scaled: 4, nationally_integrated: 5 };
export const CAPABILITY_MATURITY_LABEL: Record<CapabilityMaturity, string> = { unavailable: 'Unavailable', emerging: 'Emerging', demonstrated: 'Demonstrated', operational: 'Operational', scaled: 'Scaled', nationally_integrated: 'Nationally Integrated' };
export const CAPABILITY_ADOPTION_RANK: Record<CapabilityAdoptionLevel, number> = { none: 0, emerging: 1, demonstrated: 2, operational: 3 };
export const CAPABILITY_DIMENSIONS: CapabilityDimension[] = ['knowledge', 'infrastructure', 'industry', 'network', 'supply', 'demand', 'resilience'];
export const CAPABILITY_DIM_LABEL: Record<CapabilityDimension, string> = { knowledge: 'Knowledge', infrastructure: 'Infrastructure', industry: 'Industry', network: 'Networks', supply: 'Supply', demand: 'Demand', resilience: 'Resilience' };
export const CAPABILITY_KNOWLEDGE_LABEL: Record<CapabilityKnowledgeState, string> = { unknown: 'Unknown', recognized: 'Recognized', demonstrated: 'Demonstrated', established: 'Established' };

export interface CapabilityReadiness { knowledge: number; infrastructure: number; industry: number; network: number; supply: number; demand: number; resilience: number; composite: number }
export type CapabilityReadinessWeights = Partial<Record<Exclude<CapabilityDimension, 'demand'>, number>>;
/** One evidence rule: a named source read from an existing system (value 0..1). */
export type CapabilitySource =
  | { s: 'ind'; k: StrategicIndustryKind } | { s: 'sec'; k: LRSector } | { s: 'proj'; types: string[]; per?: number; national?: boolean }
  | { s: 'cond'; n: NationalNetworkKind } | { s: 'net'; k: StrategicInfrastructureNetworkKind } | { s: 'sup'; k: StrategicSupplyKind }
  | { s: 'con'; sectors: LRSector[]; per?: number } | { s: 'prog'; kinds: MegaprojectKind[]; tags?: string[] } | { s: 'need'; c: LRNeedCategory } | { s: 'cap'; id: EmergingCapabilityId };
export interface CapabilityEvidenceRule { dim: CapabilityDimension; label: string; src: CapabilitySource; w: number; scope?: 'local' | 'national' }
export interface CapabilityRequirement { id: string; label: string; dim?: CapabilityDimension; src?: CapabilitySource; at?: 'anchor' | 'best'; emerge: number; operate: number }
export interface CapabilityMaturityThresholds { emerging: number; demonstrated: number; operational: number; scaled: number; integrated: number }
export interface CapabilityEffectDefinition { kind: CapabilityEffectKind; label: string; target?: { network?: NationalNetworkKind; industry?: StrategicIndustryKind }; max: number; perSector?: LRSector; dependency?: boolean }
export interface EmergingCapabilityDefinition {
  id: EmergingCapabilityId; label: string; short: string; icon: string; description: string;
  category: 'industrial' | 'infrastructure' | 'energy' | 'digital' | 'agriculture' | 'research';
  readinessWeights: CapabilityReadinessWeights; hardRequirements: CapabilityRequirement[]; supportingEvidence: CapabilityEvidenceRule[];
  maturityThresholds: CapabilityMaturityThresholds; effects: CapabilityEffectDefinition[]; contentTags: string[]; relevantSectors: LRSector[]; relevantNetworks: NationalNetworkKind[];
  useEvidence: { projectTypes: string[]; contractSectors: LRSector[]; programs: MegaprojectKind[] };
  tradeoffs: string[]; directions: NationalDevelopmentDirectionId[]; automation?: boolean; emergenceText: string; operationalText: string;
}
export interface CapabilityBottleneck { dimension: Exclude<CapabilityDimension, 'demand'>; severity: 'minor' | 'meaningful' | 'major' | 'blocking'; reason: string; sourceIds: string[] }
export interface CapabilityEvidence { id: string; dim: CapabilityDimension; label: string; regionId: string | null; value: number; contribution: number; source: string }
export interface ActiveCapabilityEffect { kind: CapabilityEffectKind; label: string; regionIds: string[]; magnitude: number; target: string | null; dependency: boolean }
export interface CapabilityHistoryEntry { id: string; turn: number; capabilityId: EmergingCapabilityId; kind: 'emerged' | 'demonstrated' | 'operational' | 'scaled' | 'nationally_integrated' | 'adoption_expanded' | 'capacity_weakened' | 'bottleneck_resolved'; regionIds: string[]; summary: string; sourceEventIds: string[] }
export interface CapabilityRegionalAdoption { regionId: string; level: CapabilityAdoptionLevel; readiness: number; absorptive: number; blocker: string | null }
export interface EmergingCapabilityState {
  id: EmergingCapabilityId; maturity: CapabilityMaturity; readiness: CapabilityReadiness; previousMaturity: CapabilityMaturity | null; momentum: CapabilityMomentum;
  knowledge: CapabilityKnowledgeState; operationalCapacity: 'full' | 'reduced' | 'none'; relevance: 'LOW' | 'MODERATE' | 'HIGH'; relevanceWhy: string[];
  originRegionIds: string[]; activeRegionIds: string[]; adoption: CapabilityRegionalAdoption[]; enablingProjectIds: string[]; enablingMegaprojectIds: string[];
  bottlenecks: CapabilityBottleneck[]; requirements: Array<{ id: string; label: string; value: number; emerge: number; operate: number; met: 'blocking' | 'emerging_only' | 'met'; regionId: string | null }>;
  effects: ActiveCapabilityEffect[]; evidence: CapabilityEvidence[]; emergedTurn: number | null; operationalTurn: number | null; history: CapabilityHistoryEntry[];
  qualifiesFor: CapabilityMaturity; nextStep: { maturity: CapabilityMaturity; missing: string[] } | null; mainBlocker: string | null;
}
export interface InnovationCapabilitiesState { version: 1; revision: number; turn: number; capabilities: Record<EmergingCapabilityId, EmergingCapabilityState>; leadingResearchRegion: string | null; leadingAdoptionRegion: string | null; inputHash: string; computeMs: number; passes: number }

interface IcCapMemory {
  maturity: CapabilityMaturity; knowledge: CapabilityKnowledgeState; held: number; qualify: number; fail: number; weakening: boolean;
  emergedTurn: number | null; operationalTurn: number | null; prev: CapabilityMaturity | null;
  adoption: Record<string, { level: CapabilityAdoptionLevel; held: number; fail: number }>;
  blockers: string[]; history: number[];
}
export interface InnovationMemory { caps: Record<EmergingCapabilityId, IcCapMemory>; lastTurn: number }
export interface InnovationPersisted { schemaVersion: '10.5'; revision: number; initializedTurn: number | null; base: InnovationMemory; current: InnovationMemory; history: CapabilityHistoryEntry[]; seq: number; inputHash: string }
export type CapabilityModifiers = { national: Record<string, Partial<Record<NationalNetworkKind, number>>>; industries: Record<string, Partial<Record<StrategicIndustryKind, number>>> };
export interface InnovationInputs {
  turn: number;
  regions: Array<{ code: string; sectors: Partial<Record<LRSector, number>>; needs: Array<{ category: string; severity: string }> }>;
  national: NationalSystemsState | null; industries: IndustriesSupplyChainsState | null; networks: StrategicInfrastructureState | null; megaprojects: MegaprojectsPersisted | null;
  projects: Array<{ id: string; title: string; regionId: string | null; projectType: string; status: string }>;
  completedContracts: Array<{ contractType: string; regionId: string | null }>;
  direction: { primary: NationalDevelopmentDirectionId | null; secondary: NationalDevelopmentDirectionId | null } | null;
  /** The capability modifiers currently applied to V10.0/V10.1 (subtracted so a capability never feeds its own readiness). */
  applied: CapabilityModifiers | null;
}
export type InnovationDerivedKind = 'capability_emerged' | 'capability_demonstrated' | 'capability_became_operational' | 'capability_scaled' | 'capability_nationally_integrated' | 'capability_adoption_expanded' | 'capability_operational_capacity_declined';
export interface InnovationDerivedEvent { id: string; turn: number; kind: InnovationDerivedKind; capabilityId: EmergingCapabilityId; regionIds: string[]; text: string; significance: 'meaningful' | 'major'; automation: boolean; sectors: LRSector[] }

/** Game-abstraction thresholds (documented; LAB-visible). Maturity advances at most one step per turn. */
export const V105_THRESHOLDS = { emergeTurns: 2, demonstrateHeld: 2, operateHeld: 2, scaleHeld: 3, integrateHeld: 3, weakenFailTurns: 1, regressFailTurns: 4, adoptionRegressTurns: 3, absorptiveMin: 35, adoptEmerging: 45, adoptDemonstrated: 55, adoptOperational: 62, diffusionCap: 0.85, initialCap: 'emerging' as CapabilityMaturity, maxPasses: 2 } as const;
export const V105_LIMITS = { history: 60, perCapabilityHistory: 12, evidence: 24, effectCap: 6, regions: 8 } as const;

const ic = (o: EmergingCapabilityDefinition) => o;
const T = (emerging: number, demonstrated: number, operational: number, scaled: number, integrated: number): CapabilityMaturityThresholds => ({ emerging, demonstrated, operational, scaled, integrated });
const R = (dim: CapabilityDimension, label: string, src: CapabilitySource, w: number, scope?: 'local' | 'national'): CapabilityEvidenceRule => ({ dim, label, src, w, ...(scope ? { scope } : {}) });
export const CAPABILITY_DEFINITIONS: EmergingCapabilityDefinition[] = [
  ic({ id: 'advanced_logistics', label: 'Advanced Logistics', short: 'Adv. Logistics', icon: '🚚', category: 'infrastructure', description: 'Freight, digital and logistics systems strong enough to run national logistics at a higher level — better use of existing freight capacity and better routing resilience.',
    readinessWeights: { knowledge: 0.12, infrastructure: 0.24, industry: 0.22, network: 0.28, supply: 0.06, resilience: 0.08 },
    hardRequirements: [{ id: 'freight_network', label: 'Connected freight network', dim: 'network', emerge: 35, operate: 55 }, { id: 'logistics_base', label: 'Logistics / trade industry base', dim: 'industry', emerge: 35, operate: 50 }],
    supportingEvidence: [R('knowledge', 'Technology capability', { s: 'ind', k: 'technology' }, 1), R('knowledge', 'Research capability', { s: 'ind', k: 'research' }, 0.5),
      R('infrastructure', 'Freight hubs & rail', { s: 'proj', types: ['freight_rail_upgrade', 'inland_rail_hub', 'remote_logistics_base'], per: 2 }, 1.2), R('infrastructure', 'Port & trade infrastructure', { s: 'proj', types: ['port_expansion', 'automated_port'] }, 0.8), R('infrastructure', 'Digital infrastructure', { s: 'proj', types: ['data_center', 'subsea_cable_hub'] }, 0.4),
      R('industry', 'Trade industry strength', { s: 'ind', k: 'trade' }, 1), R('industry', 'Logistics specialization', { s: 'sec', k: 'logistics' }, 0.8),
      R('network', 'Freight infrastructure network maturity', { s: 'net', k: 'freight' }, 1), R('network', 'Freight network condition', { s: 'cond', n: 'freight' }, 0.6), R('network', 'Digital connectivity', { s: 'cond', n: 'digital' }, 0.4), R('network', 'Trade network maturity', { s: 'net', k: 'trade' }, 0.4),
      R('supply', 'Goods moving through the system', { s: 'sup', k: 'manufactured_goods' }, 0.5), R('supply', 'Mineral exports', { s: 'sup', k: 'minerals' }, 0.5),
      R('demand', 'Transport need', { s: 'need', c: 'transport' }, 1), R('demand', 'Trade need', { s: 'need', c: 'trade' }, 0.6),
      R('resilience', 'Freight program progress', { s: 'prog', kinds: ['national_freight_modernization', 'northern_export_corridor'] }, 1), R('resilience', 'Freight condition', { s: 'cond', n: 'freight' }, 0.6)],
    maturityThresholds: T(45, 55, 64, 72, 78),
    effects: [{ kind: 'network_efficiency', label: 'Better use of existing freight capacity', target: { network: 'freight' }, max: 5 }, { kind: 'content_unlock', label: 'Advanced logistics contracts & dilemmas', max: 0 }],
    contentTags: ['logistics', 'trade'], relevantSectors: ['logistics', 'trade'], relevantNetworks: ['freight', 'digital', 'trade'],
    useEvidence: { projectTypes: ['freight_rail_upgrade', 'inland_rail_hub', 'automated_port', 'port_expansion'], contractSectors: ['logistics', 'trade'], programs: ['national_freight_modernization', 'northern_export_corridor'] },
    tradeoffs: ['Higher digital dependence of the freight system'], directions: ['trade_logistics_hub', 'resource_export_powerhouse', 'advanced_manufacturing_economy'],
    emergenceText: "Australia's freight, digital and logistics systems are now strong enough to support advanced national logistics operations.", operationalText: 'Australia can now reliably run advanced logistics across its integrated freight network.' }),
  ic({ id: 'automated_mining', label: 'Automated Mining', short: 'Auto Mining', icon: '🤖', category: 'industrial', automation: true, description: 'Remote and automated mining operations, possible where a strong mining base meets technology, research, reliable energy and digital links.',
    readinessWeights: { knowledge: 0.22, infrastructure: 0.14, industry: 0.28, network: 0.2, supply: 0.06, resilience: 0.1 },
    hardRequirements: [{ id: 'mining_base', label: 'Strong mining base', dim: 'industry', emerge: 40, operate: 55 }, { id: 'tech_knowledge', label: 'Technology & research knowledge', dim: 'knowledge', emerge: 30, operate: 45 }, { id: 'digital_link', label: 'Digital connectivity in the mining region', src: { s: 'cond', n: 'digital' }, at: 'anchor', emerge: 0.25, operate: 0.45 }],
    supportingEvidence: [R('knowledge', 'Technology capability', { s: 'ind', k: 'technology' }, 1), R('knowledge', 'Research capability', { s: 'ind', k: 'research' }, 1),
      R('infrastructure', 'Remote logistics & rail', { s: 'proj', types: ['remote_logistics_base', 'freight_rail_upgrade'] }, 1), R('infrastructure', 'Mining technology & digital assets', { s: 'proj', types: ['data_center', 'tech_innovation_park', 'subsea_cable_hub'], national: true }, 0.6),
      R('industry', 'Mining strength', { s: 'ind', k: 'mining' }, 1.4), R('industry', 'Manufacturing support', { s: 'ind', k: 'manufacturing' }, 0.3),
      R('network', 'Energy reliability', { s: 'cond', n: 'energy' }, 0.8), R('network', 'Digital connectivity', { s: 'cond', n: 'digital' }, 0.8), R('network', 'Freight network maturity', { s: 'net', k: 'freight' }, 0.4),
      R('supply', 'Mineral supply', { s: 'sup', k: 'minerals' }, 1), R('supply', 'Energy supply', { s: 'sup', k: 'energy' }, 0.5),
      R('demand', 'Workforce need', { s: 'need', c: 'workforce' }, 0.8), R('demand', 'Resources need', { s: 'need', c: 'resources' }, 0.6),
      R('resilience', 'Export corridor program', { s: 'prog', kinds: ['northern_export_corridor'], tags: ['mining', 'export_scale'] }, 0.8), R('resilience', 'Advanced Logistics support (previous turn)', { s: 'cap', id: 'advanced_logistics' }, 0.6), R('resilience', 'Energy condition', { s: 'cond', n: 'energy' }, 0.6)],
    maturityThresholds: T(45, 55, 64, 72, 78),
    effects: [{ kind: 'industry_efficiency', label: 'Higher effective mineral productivity (diminishing)', target: { industry: 'mining' }, max: 5 }, { kind: 'industry_efficiency', label: 'New energy demand from automated operations', target: { network: 'energy' }, max: -2, dependency: true }, { kind: 'industry_efficiency', label: 'Higher digital dependence', target: { network: 'digital' }, max: -1, dependency: true }, { kind: 'content_unlock', label: 'Automation contracts & workforce dilemma', max: 0 }],
    contentTags: ['mining', 'technology'], relevantSectors: ['mining', 'technology'], relevantNetworks: ['energy', 'digital', 'freight'],
    useEvidence: { projectTypes: ['remote_logistics_base', 'freight_rail_upgrade'], contractSectors: ['mining', 'technology'], programs: ['northern_export_corridor'] },
    tradeoffs: ['Higher technology, energy and digital dependence', 'Labour stakeholders may be concerned'], directions: ['resource_export_powerhouse'],
    emergenceText: "Strong mining regions, technology knowledge and digital links have combined to make automated mining possible.", operationalText: 'Automated mining is now reliably operating, lifting effective mineral output modestly.' }),
  ic({ id: 'advanced_manufacturing', label: 'Advanced Manufacturing', short: 'Adv. Manufacturing', icon: '🏭', category: 'industrial', automation: true, description: 'High-value industrial production: a manufacturing base with stable mineral and energy inputs, research capability and integrated freight.',
    readinessWeights: { knowledge: 0.2, infrastructure: 0.16, industry: 0.3, network: 0.14, supply: 0.14, resilience: 0.06 },
    hardRequirements: [{ id: 'mfg_base', label: 'Manufacturing base', dim: 'industry', emerge: 40, operate: 55 }, { id: 'inputs', label: 'Mineral & energy inputs', dim: 'supply', emerge: 30, operate: 45 }, { id: 'knowledge', label: 'Research / technology knowledge', dim: 'knowledge', emerge: 25, operate: 40 }],
    supportingEvidence: [R('knowledge', 'Research capability', { s: 'ind', k: 'research' }, 1), R('knowledge', 'Technology capability', { s: 'ind', k: 'technology' }, 0.8),
      R('infrastructure', 'Advanced manufacturing precincts', { s: 'proj', types: ['advanced_manufacturing'] }, 1.2), R('infrastructure', 'Industrial freight hubs', { s: 'proj', types: ['inland_rail_hub', 'freight_rail_upgrade'] }, 0.6),
      R('industry', 'Manufacturing strength', { s: 'ind', k: 'manufacturing' }, 1.5), R('industry', 'Manufacturing specialization', { s: 'sec', k: 'manufacturing' }, 0.4),
      R('network', 'Energy reliability', { s: 'cond', n: 'energy' }, 1), R('network', 'Freight network maturity', { s: 'net', k: 'freight' }, 0.6),
      R('supply', 'Mineral supply', { s: 'sup', k: 'minerals' }, 1), R('supply', 'Energy supply', { s: 'sup', k: 'energy' }, 0.8),
      R('demand', 'Development need', { s: 'need', c: 'development' }, 0.5), R('demand', 'Workforce need', { s: 'need', c: 'workforce' }, 0.5),
      R('resilience', 'Energy supergrid program', { s: 'prog', kinds: ['eastern_energy_supergrid'] }, 0.6), R('resilience', 'Energy condition', { s: 'cond', n: 'energy' }, 0.8)],
    maturityThresholds: T(45, 55, 64, 72, 78),
    effects: [{ kind: 'industry_efficiency', label: 'Greater value-chain depth (manufacturing effectiveness)', target: { industry: 'manufacturing' }, max: 5 }, { kind: 'industry_efficiency', label: 'Higher mineral input demand', target: { network: 'freight' }, max: -1, dependency: true }, { kind: 'content_unlock', label: 'Advanced production contracts', max: 0 }],
    contentTags: ['manufacturing', 'technology'], relevantSectors: ['manufacturing', 'research'], relevantNetworks: ['energy', 'freight'],
    useEvidence: { projectTypes: ['advanced_manufacturing', 'inland_rail_hub'], contractSectors: ['manufacturing'], programs: ['eastern_energy_supergrid'] },
    tradeoffs: ['Deeper dependence on mineral and energy inputs', 'Automation can concern labour stakeholders'], directions: ['advanced_manufacturing_economy'],
    emergenceText: 'A manufacturing base, research capability, energy and mineral inputs have combined to make advanced industrial production possible.', operationalText: 'Advanced manufacturing is now operational — deeper domestic value chains and new advanced production opportunities.' }),
  ic({ id: 'grid_scale_storage', label: 'Grid-Scale Storage', short: 'Grid Storage', icon: '🔋', category: 'energy', description: 'Large-scale storage that lets the existing energy system use its renewable generation reliably. It shifts energy — it never creates it.',
    readinessWeights: { knowledge: 0.16, infrastructure: 0.24, industry: 0.22, network: 0.22, supply: 0.06, resilience: 0.1 },
    hardRequirements: [{ id: 'renewables', label: 'Renewable generation base', dim: 'industry', emerge: 40, operate: 55 }, { id: 'grid', label: 'Integrated energy grid', dim: 'network', emerge: 30, operate: 50 }],
    supportingEvidence: [R('knowledge', 'Research capability', { s: 'ind', k: 'research' }, 1), R('knowledge', 'Technology capability', { s: 'ind', k: 'technology' }, 0.5),
      R('infrastructure', 'Hydro / storage infrastructure', { s: 'proj', types: ['hydro_expansion'] }, 1.2), R('infrastructure', 'Renewable grids', { s: 'proj', types: ['renewable_grid', 'offshore_wind_farm', 'green_hydrogen_terminal'], per: 2 }, 1),
      R('industry', 'Energy industry strength', { s: 'ind', k: 'energy' }, 1.2), R('industry', 'Renewables specialization', { s: 'sec', k: 'renewables' }, 1), R('industry', 'Manufacturing support', { s: 'ind', k: 'manufacturing' }, 0.3),
      R('network', 'Energy infrastructure network maturity', { s: 'net', k: 'energy' }, 1), R('network', 'Energy condition', { s: 'cond', n: 'energy' }, 0.6),
      R('supply', 'Energy surplus available', { s: 'sup', k: 'energy' }, 1),
      R('demand', 'Energy need', { s: 'need', c: 'energy' }, 1),
      R('resilience', 'Pumped-hydro / supergrid program', { s: 'prog', kinds: ['eastern_energy_supergrid', 'green_hydrogen_export_network'], tags: ['storage', 'grid'] }, 1)],
    maturityThresholds: T(45, 55, 64, 72, 78),
    effects: [{ kind: 'resilience_support', label: 'Renewable reliability (shifts existing generation; bounded by the renewables base)', target: { network: 'energy' }, max: 5, perSector: 'renewables' }, { kind: 'content_unlock', label: 'Storage & grid-stabilisation content', max: 0 }],
    contentTags: ['energy', 'renewables'], relevantSectors: ['renewables', 'energy'], relevantNetworks: ['energy'],
    useEvidence: { projectTypes: ['hydro_expansion', 'renewable_grid'], contractSectors: ['renewables', 'energy'], programs: ['eastern_energy_supergrid'] },
    tradeoffs: ['Reliable power invites energy-hungry industry — demand rises again'], directions: ['renewable_energy_powerhouse', 'advanced_manufacturing_economy'],
    emergenceText: "Renewable generation, grid integration and research have made grid-scale storage possible.", operationalText: 'Australia can now reliably deploy large-scale storage across its integrated energy network.' }),
  ic({ id: 'advanced_water_systems', label: 'Advanced Water Systems', short: 'Adv. Water', icon: '💧', category: 'infrastructure', description: 'Efficient desalination, transfer and reuse systems. Improves drought resilience — droughts still happen.',
    readinessWeights: { knowledge: 0.16, infrastructure: 0.34, industry: 0.12, network: 0.24, supply: 0.04, resilience: 0.1 },
    hardRequirements: [{ id: 'water_infra', label: 'Desalination / pipeline infrastructure', dim: 'infrastructure', emerge: 30, operate: 50 }],
    supportingEvidence: [R('knowledge', 'Research capability', { s: 'ind', k: 'research' }, 1),
      R('infrastructure', 'Desalination plants', { s: 'proj', types: ['desalination_plant'] }, 1), R('infrastructure', 'Water pipelines', { s: 'proj', types: ['water_pipeline'] }, 1),
      R('industry', 'Agriculture served', { s: 'ind', k: 'agriculture' }, 0.6), R('industry', 'Manufacturing support', { s: 'ind', k: 'manufacturing' }, 0.4),
      R('network', 'Water infrastructure network maturity', { s: 'net', k: 'water' }, 1), R('network', 'Water condition', { s: 'cond', n: 'water' }, 0.6),
      R('supply', 'Agricultural goods', { s: 'sup', k: 'agricultural_goods' }, 0.4),
      R('demand', 'Water need', { s: 'need', c: 'water' }, 1),
      R('resilience', 'Water security program', { s: 'prog', kinds: ['national_water_security'] }, 1)],
    maturityThresholds: T(45, 55, 64, 72, 78),
    effects: [{ kind: 'crisis_mitigation_support', label: 'Effective water capacity during drought (crisis still applies)', target: { network: 'water' }, max: 5 }, { kind: 'content_unlock', label: 'Water-efficiency content', max: 0 }],
    contentTags: ['water', 'agriculture'], relevantSectors: ['agriculture'], relevantNetworks: ['water'],
    useEvidence: { projectTypes: ['desalination_plant', 'water_pipeline'], contractSectors: ['agriculture'], programs: ['national_water_security'] },
    tradeoffs: ['Desalination adds energy demand'], directions: ['agricultural_export_economy'],
    emergenceText: 'Desalination, pipelines and research have combined to make advanced water systems possible.', operationalText: 'Advanced water systems are operational — water-system impact during drought is reduced.' }),
  ic({ id: 'ai_compute_infrastructure', label: 'AI Compute Infrastructure', short: 'AI Compute', icon: '🧠', category: 'digital', description: "Large-scale national compute: research and technology strength, a digital backbone, data infrastructure and RELIABLE energy. It represents Australia's economy — it never makes the game's opponent AI smarter.",
    readinessWeights: { knowledge: 0.3, infrastructure: 0.2, industry: 0.14, network: 0.22, supply: 0.06, resilience: 0.08 },
    hardRequirements: [{ id: 'knowledge', label: 'Research & technology knowledge', dim: 'knowledge', emerge: 45, operate: 60 }, { id: 'digital', label: 'Digital connectivity', dim: 'network', emerge: 35, operate: 55 },
      { id: 'energy', label: 'Reliable energy where compute operates', src: { s: 'cond', n: 'energy' }, at: 'anchor', emerge: 0.35, operate: 0.7 }],
    supportingEvidence: [R('knowledge', 'Research capability', { s: 'ind', k: 'research' }, 1.2), R('knowledge', 'Technology capability', { s: 'ind', k: 'technology' }, 1), R('knowledge', 'Research & AI contracts', { s: 'con', sectors: ['research', 'technology'], per: 2 }, 0.5),
      R('infrastructure', 'Data centres', { s: 'proj', types: ['data_center'] }, 1.2), R('infrastructure', 'Research campuses & tech parks', { s: 'proj', types: ['research_campus', 'tech_innovation_park'] }, 1), R('infrastructure', 'Subsea cable hubs', { s: 'proj', types: ['subsea_cable_hub'], national: true }, 0.6),
      R('industry', 'Technology industry', { s: 'ind', k: 'technology' }, 1), R('industry', 'Manufacturing support', { s: 'ind', k: 'manufacturing' }, 0.3),
      R('network', 'Digital infrastructure network maturity', { s: 'net', k: 'digital' }, 1), R('network', 'Digital condition', { s: 'cond', n: 'digital' }, 0.8),
      R('supply', 'Technology capability supply', { s: 'sup', k: 'technology_capability' }, 0.6), R('supply', 'Research capability supply', { s: 'sup', k: 'research_capability' }, 0.6),
      R('demand', 'Technology need', { s: 'need', c: 'technology' }, 1),
      R('resilience', 'AI Compute / Digital Backbone programs', { s: 'prog', kinds: ['australian_ai_compute_network', 'continental_digital_backbone'] }, 1), R('resilience', 'Energy condition', { s: 'cond', n: 'energy' }, 0.6)],
    maturityThresholds: T(48, 58, 66, 74, 80),
    effects: [{ kind: 'industry_efficiency', label: 'Stronger technology economy', target: { industry: 'technology' }, max: 4 }, { kind: 'industry_efficiency', label: 'Research capability uplift', target: { industry: 'research' }, max: 2 }, { kind: 'industry_efficiency', label: 'New energy demand from compute', target: { network: 'energy' }, max: -2, dependency: true }, { kind: 'content_unlock', label: 'AI infrastructure contracts', max: 0 }],
    contentTags: ['technology', 'research'], relevantSectors: ['technology', 'research'], relevantNetworks: ['digital', 'energy'],
    useEvidence: { projectTypes: ['data_center', 'research_campus'], contractSectors: ['research', 'technology'], programs: ['australian_ai_compute_network', 'continental_digital_backbone'] },
    tradeoffs: ['Raises national energy demand', 'Digital infrastructure becomes more critical'], directions: ['technology_research_economy'],
    emergenceText: 'Research, technology, digital infrastructure and energy have aligned enough for advanced national compute.', operationalText: 'AI compute infrastructure is operational — a national digital capability (not a smarter opponent).' }),
  ic({ id: 'precision_agriculture', label: 'Precision Agriculture', short: 'Precision Ag', icon: '🌾', category: 'agriculture', description: 'Data-driven farming: agriculture combined with research, digital connectivity, water capability and energy.',
    readinessWeights: { knowledge: 0.18, infrastructure: 0.16, industry: 0.3, network: 0.22, supply: 0.06, resilience: 0.08 },
    hardRequirements: [{ id: 'agri_base', label: 'Agricultural base', dim: 'industry', emerge: 40, operate: 55 }, { id: 'digital', label: 'Digital connectivity in farm regions', src: { s: 'cond', n: 'digital' }, at: 'anchor', emerge: 0.25, operate: 0.45 }],
    supportingEvidence: [R('knowledge', 'Research capability', { s: 'ind', k: 'research' }, 1), R('knowledge', 'Technology capability', { s: 'ind', k: 'technology' }, 0.6),
      R('infrastructure', 'Water infrastructure', { s: 'proj', types: ['water_pipeline', 'desalination_plant'] }, 1), R('infrastructure', 'Digital infrastructure', { s: 'proj', types: ['data_center', 'subsea_cable_hub', 'tech_innovation_park'], national: true }, 0.4),
      R('industry', 'Agriculture strength', { s: 'ind', k: 'agriculture' }, 1.5), R('industry', 'Manufacturing / equipment support', { s: 'ind', k: 'manufacturing' }, 0.3),
      R('network', 'Digital condition', { s: 'cond', n: 'digital' }, 0.8), R('network', 'Water condition', { s: 'cond', n: 'water' }, 0.8), R('network', 'Energy condition', { s: 'cond', n: 'energy' }, 0.4),
      R('supply', 'Agricultural goods', { s: 'sup', k: 'agricultural_goods' }, 1),
      R('demand', 'Water need', { s: 'need', c: 'water' }, 0.6), R('demand', 'Workforce need', { s: 'need', c: 'workforce' }, 0.5),
      R('resilience', 'Water security program', { s: 'prog', kinds: ['national_water_security'] }, 0.6), R('resilience', 'Advanced Water support (previous turn)', { s: 'cap', id: 'advanced_water_systems' }, 0.6)],
    maturityThresholds: T(45, 55, 64, 72, 78),
    effects: [{ kind: 'industry_efficiency', label: 'Greater agricultural efficiency', target: { industry: 'agriculture' }, max: 5 }, { kind: 'supply_efficiency', label: 'Better water utilisation', target: { network: 'water' }, max: 1 }, { kind: 'content_unlock', label: 'Farm-technology content', max: 0 }],
    contentTags: ['agriculture', 'technology'], relevantSectors: ['agriculture'], relevantNetworks: ['water', 'digital'],
    useEvidence: { projectTypes: ['water_pipeline', 'desalination_plant'], contractSectors: ['agriculture'], programs: ['national_water_security'] },
    tradeoffs: ['Farms become more dependent on digital and water infrastructure'], directions: ['agricultural_export_economy'],
    emergenceText: 'Farm regions, research and digital/water infrastructure have combined to make precision agriculture possible.', operationalText: 'Precision agriculture is operational — greater agricultural efficiency and water use.' }),
  ic({ id: 'research_commercialization', label: 'Research Commercialization', short: 'Research → Industry', icon: '🔬', category: 'research', description: 'Turning research strength into economic activity: research and technology linked to manufacturing, trade and finance.',
    readinessWeights: { knowledge: 0.3, infrastructure: 0.2, industry: 0.26, network: 0.14, supply: 0.04, resilience: 0.06 },
    hardRequirements: [{ id: 'research', label: 'Research base', dim: 'knowledge', emerge: 45, operate: 60 }, { id: 'industry', label: 'Industry able to use research', dim: 'industry', emerge: 35, operate: 50 }],
    supportingEvidence: [R('knowledge', 'Research capability', { s: 'ind', k: 'research' }, 1.4), R('knowledge', 'Technology capability', { s: 'ind', k: 'technology' }, 0.8), R('knowledge', 'Research contracts delivered', { s: 'con', sectors: ['research'], per: 2 }, 0.4),
      R('infrastructure', 'Research campuses & technology parks', { s: 'proj', types: ['research_campus', 'tech_innovation_park'] }, 1.4), R('infrastructure', 'Advanced manufacturing precincts', { s: 'proj', types: ['advanced_manufacturing'], national: true }, 0.5),
      R('industry', 'Manufacturing able to absorb research', { s: 'ind', k: 'manufacturing' }, 1), R('industry', 'Technology industry', { s: 'ind', k: 'technology' }, 0.8), R('industry', 'Finance & trade', { s: 'sec', k: 'finance' }, 0.4),
      R('network', 'Digital connectivity', { s: 'cond', n: 'digital' }, 0.8), R('network', 'Digital network maturity', { s: 'net', k: 'digital' }, 0.6),
      R('supply', 'Research capability supply', { s: 'sup', k: 'research_capability' }, 1),
      R('demand', 'Technology need', { s: 'need', c: 'technology' }, 0.6), R('demand', 'Development need', { s: 'need', c: 'development' }, 0.6),
      R('resilience', 'Public research program choices', { s: 'prog', kinds: ['australian_ai_compute_network', 'national_high_speed_rail'], tags: ['research', 'public_good'] }, 0.6)],
    maturityThresholds: T(45, 55, 64, 72, 78),
    effects: [{ kind: 'industry_efficiency', label: 'Research-to-industry linkage (technology)', target: { industry: 'technology' }, max: 2 }, { kind: 'industry_efficiency', label: 'Research-to-industry linkage (manufacturing)', target: { industry: 'manufacturing' }, max: 2 }, { kind: 'content_unlock', label: 'Commercialisation opportunities', max: 0 }],
    contentTags: ['research', 'technology'], relevantSectors: ['research', 'technology', 'manufacturing'], relevantNetworks: ['digital'],
    useEvidence: { projectTypes: ['research_campus', 'tech_innovation_park'], contractSectors: ['research', 'technology'], programs: ['australian_ai_compute_network'] },
    tradeoffs: ['Research regions become strategically valuable to rivals'], directions: ['technology_research_economy', 'advanced_manufacturing_economy'],
    emergenceText: "Research strength and industries able to use it have combined — Australia is starting to commercialise its research.", operationalText: 'Research commercialization is operational — research now reliably becomes economic activity.' })
];
export const CAPABILITY_DEF_BY_ID: Record<EmergingCapabilityId, EmergingCapabilityDefinition> = Object.fromEntries(CAPABILITY_DEFINITIONS.map(d => [d.id, d])) as any;

const v105R = (x: number, d = 1) => { const f = Math.pow(10, d); return Math.round((Number.isFinite(x) ? x : 0) * f) / f; };
const v105C = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, Number.isFinite(x) ? x : 0));
const V105_COND: Record<NationalNetworkCondition, number> = { surplus: 1, healthy: 0.8, strained: 0.5, bottlenecked: 0.25, critical: 0 };
const V105_SUP: Record<SupplyCondition, number> = { shortage: 0, tight: 0.3, balanced: 0.6, surplus: 0.85, abundant: 1 };
const V105_MAT: Record<InfrastructureNetworkMaturity, number> = { fragmented: 0.1, emerging: 0.35, connected: 0.6, integrated: 0.85, national_backbone: 1 };
const V105_SEV: Record<string, number> = { low: 0.25, moderate: 0.5, high: 0.8, critical: 1 };
const v105Fn = (status: string) => status === 'active' || status === 'upgraded';

function v105EmptyCap(): IcCapMemory { return { maturity: 'unavailable', knowledge: 'unknown', held: 0, qualify: 0, fail: 0, weakening: false, emergedTurn: null, operationalTurn: null, prev: null, adoption: {}, blockers: [], history: [] }; }
export function createEmptyInnovationMemory(): InnovationMemory { return { caps: Object.fromEntries(CAPABILITY_IDS.map(id => [id, v105EmptyCap()])) as any, lastTurn: 0 }; }
export function createEmptyInnovationPersisted(): InnovationPersisted { return { schemaVersion: '10.5', revision: 0, initializedTurn: null, base: createEmptyInnovationMemory(), current: createEmptyInnovationMemory(), history: [], seq: 0, inputHash: '' }; }

export function innovationInputHash(i: InnovationInputs): string {
  let h = 2166136261 >>> 0;
  const mix = (s: string) => { for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619) >>> 0; } };
  mix(`t${i.turn}`);
  i.regions.forEach(r => { mix(r.code); Object.keys(r.sectors).sort().forEach(k => mix(`${k}${Math.round(Number((r.sectors as any)[k]) / 3)}`)); r.needs.forEach(n => mix(`${n.category}${n.severity}`)); });
  i.projects.forEach(p => mix(`${p.id}:${p.status}`));
  if (i.national) Object.values(i.national.regions).forEach((g: any) => NATIONAL_NETWORKS.forEach(n => mix(g.networks[n]?.condition || '')));
  if (i.industries) Object.keys(i.industries.regions).sort().forEach(r => STRATEGIC_INDUSTRIES.forEach(k => mix(String(Math.round((i.industries!.regions[r]?.industries?.[k]?.strength ?? 0) / 3)))));
  if (i.industries) Object.keys(i.industries.supplies).sort().forEach(r => i.industries!.supplies[r].forEach(s => mix(`${s.supply}${s.condition}`)));
  (i.networks?.networks || []).forEach(n => mix(`${n.id}${n.maturity}`));
  Object.values(i.megaprojects?.programs || {}).forEach(p => mix(`${p.id}${p.stages.filter(s => s.status === 'completed').length}${JSON.stringify(p.choices)}`));
  mix(`c${i.completedContracts.length}|${i.direction?.primary || ''}|${i.direction?.secondary || ''}`);
  return h.toString(36);
}

/** Inputs from existing snapshots (pure). */
export function buildInnovationInputs(src: { turn: number; lr: LivingRegionsState | null; national: NationalSystemsState | null; industries: IndustriesSupplyChainsState | null; networks: StrategicInfrastructureState | null; megaprojects: MegaprojectsPersisted | null;
  projects: Record<string, any> | any[] | null | undefined; contracts?: Array<{ contractType: string; regionId: string | null; status: string }> | null; direction?: InnovationInputs['direction']; applied?: CapabilityModifiers | null }): InnovationInputs {
  const list: any[] = Array.isArray(src.projects) ? src.projects : Object.values(src.projects || {});
  return {
    turn: Number(src.turn) || 1,
    regions: Object.keys(REGIONS).sort().map(code => { const r: any = src.lr?.regions?.[code]; return { code, sectors: { ...(r?.sectors || {}) }, needs: (r?.needs || []).filter((n: any) => n && n.status !== 'resolved').map((n: any) => ({ category: String(n.category), severity: String(n.severity) })) }; }),
    national: src.national, industries: src.industries, networks: src.networks, megaprojects: src.megaprojects,
    projects: list.filter(p => p && typeof p.id === 'string').map(p => ({ id: p.id, title: String(p.title || p.id), regionId: p.regionId || null, projectType: String(p.projectType || ''), status: String(p.status || '') })).sort((a, b) => a.id.localeCompare(b.id)),
    completedContracts: (src.contracts || []).filter(c => c && /complet|fulfil/.test(String(c.status))).map(c => ({ contractType: c.contractType, regionId: c.regionId })),
    direction: src.direction || null, applied: src.applied || null
  };
}

// ---- Evidence evaluation ------------------------------------------------------------------------------------------
interface V105Ctx { i: InnovationInputs; codes: string[]; prevCaps: Record<EmergingCapabilityId, IcCapMemory> | null }
function v105SourceValue(ctx: V105Ctx, src: CapabilitySource, r: string): { v: number; ids: string[] } {
  const i = ctx.i;
  switch (src.s) {
    case 'ind': {
      const x = i.industries?.regions?.[r]?.industries?.[src.k];
      const applied = Number(i.applied?.industries?.[r]?.[src.k] || 0); // never let a capability feed its own readiness
      return { v: v105C(((x?.strength || 0) - applied) / 100), ids: x ? [`industry:${r}:${src.k}`] : [] };
    }
    case 'sec': return { v: v105C(Number((i.regions.find(x => x.code === r)?.sectors as any)?.[src.k] || 0) / 100), ids: [`sector:${r}:${src.k}`] };
    case 'proj': {
      const ps = i.projects.filter(p => v105Fn(p.status) && src.types.includes(p.projectType) && (src.national || p.regionId === r));
      return { v: v105C(ps.length / (src.per || 1)), ids: ps.map(p => p.id) };
    }
    case 'cond': { const c = (i.national?.regions as any)?.[r]?.networks?.[src.n]?.condition as NationalNetworkCondition | undefined; return { v: c ? V105_COND[c] : 0.4, ids: c ? [`network:${r}:${src.n}`] : [] }; }
    case 'net': { const ns = (i.networks?.networks || []).filter(n => n.networkKind === src.k && n.regionIds.includes(r)); const best = ns.reduce((m, n) => Math.max(m, V105_MAT[n.maturity]), 0); return { v: best, ids: ns.map(n => n.id) }; }
    case 'sup': { const s = (i.industries?.supplies?.[r] || []).find(x => x.supply === src.k); return { v: s ? V105_SUP[s.condition] * (s.production > 0 || s.imported > 0 ? 1 : 0.5) : 0, ids: s ? [`supply:${r}:${src.k}`] : [] }; }
    case 'con': { const n = i.completedContracts.filter(c => (LR_CONTRACT_SECTORS[c.contractType] || []).some(s => src.sectors.includes(s))).length; return { v: v105C(n / (src.per || 3)), ids: n ? [`contracts:${src.sectors.join('+')}`] : [] }; }
    case 'prog': {
      const ps = Object.values(i.megaprojects?.programs || {}).filter(p => src.kinds.includes(p.kind));
      let v = 0; const ids: string[] = [];
      ps.forEach(p => {
        const frac = p.stages.filter(s => s.status === 'completed').length / Math.max(1, p.stages.length); if (frac <= 0) return;
        const tags = Object.values(p.choices).flatMap(c => MEGAPROJECT_DEF_BY_KIND[p.kind]?.choices.flatMap(ch => ch.options).find(o => o.id === c.optionId)?.effectTags || []);
        const tagMul = src.tags && src.tags.length ? (tags.some(t => src.tags!.includes(t)) ? 1.15 : 0.85) : 1;
        v = Math.max(v, frac * tagMul); ids.push(p.id);
      });
      return { v: v105C(v), ids };
    }
    case 'need': { const n = i.regions.find(x => x.code === r)?.needs.find(x => x.category === src.c); return { v: n ? V105_SEV[n.severity] ?? 0.3 : 0, ids: n ? [`need:${r}:${src.c}`] : [] }; }
    case 'cap': { const m = ctx.prevCaps?.[src.id]?.maturity || 'unavailable'; return { v: CAPABILITY_MATURITY_RANK[m] >= 3 ? 1 : CAPABILITY_MATURITY_RANK[m] >= 2 ? 0.5 : 0, ids: CAPABILITY_MATURITY_RANK[m] >= 2 ? [`capability:${src.id}`] : [] }; }
  }
}
/** Knowledge diffusion: a region can draw on national knowledge through digital + research connectivity (bounded). */
function v105Diffusion(ctx: V105Ctx, r: string, def: EmergingCapabilityDefinition): number {
  const dig = v105SourceValue(ctx, { s: 'cond', n: 'digital' }, r).v, net = v105SourceValue(ctx, { s: 'net', k: 'digital' }, r).v;
  const prog = def.id === 'ai_compute_infrastructure' ? Object.values(ctx.i.megaprojects?.programs || {}).filter(p => p.kind === 'australian_ai_compute_network').reduce((m, p) => {
    const tags = Object.values(p.choices).flatMap(c => MEGAPROJECT_DEF_BY_KIND[p.kind]?.choices.flatMap(ch => ch.options).find(o => o.id === c.optionId)?.effectTags || []);
    return Math.max(m, tags.includes('distributed') ? 0.15 : tags.includes('centralized') ? -0.1 : 0); }, 0) : 0;
  return v105C(0.5 * dig + 0.4 * net + prog, 0, V105_THRESHOLDS.diffusionCap);
}
interface V105RegionEval { r: string; dims: Record<CapabilityDimension, number>; local: Record<CapabilityDimension, number>; composite: number; absorptive: number; parts: CapabilityEvidence[] }
function v105EvalRegion(ctx: V105Ctx, def: EmergingCapabilityDefinition, r: string, nationalKnowledge: number | null): V105RegionEval {
  const sums: Record<string, { w: number; v: number }> = {}; const parts: CapabilityEvidence[] = [];
  def.supportingEvidence.forEach((rule, k) => {
    const sv = v105SourceValue(ctx, rule.src, r); const s = (sums[rule.dim] = sums[rule.dim] || { w: 0, v: 0 });
    s.w += rule.w; s.v += rule.w * sv.v;
    parts.push({ id: `${def.id}:${r}:${k}`, dim: rule.dim, label: rule.label, regionId: r, value: v105R(sv.v, 3), contribution: 0, source: sv.ids.join(',') || rule.src.s });
  });
  const local = {} as Record<CapabilityDimension, number>;
  CAPABILITY_DIMENSIONS.forEach(d => { const s = sums[d]; local[d] = v105R(s && s.w ? (s.v / s.w) * 100 : 0, 1); });
  parts.forEach(p => { const s = sums[p.dim]; const rule = def.supportingEvidence[Number(p.id.split(':').pop())]; p.contribution = v105R(s && s.w ? (rule.w * p.value) / s.w * 100 : 0, 1); });
  const dims = { ...local };
  if (nationalKnowledge !== null) dims.knowledge = v105R(Math.max(local.knowledge, nationalKnowledge * v105Diffusion(ctx, r, def)), 1);
  const composite = v105Composite(def, dims);
  return { r, dims, local, composite, absorptive: v105R(Math.min(dims.industry, Math.max(dims.infrastructure, dims.network)), 1), parts };
}
function v105Composite(def: EmergingCapabilityDefinition, d: Record<CapabilityDimension, number>): number {
  const ws = Object.entries(def.readinessWeights) as Array<[CapabilityDimension, number]>; const tw = ws.reduce((a, [, w]) => a + w, 0);
  return v105R(v105C(ws.reduce((a, [k, w]) => a + w * (d[k] || 0), 0) / Math.max(1e-9, tw), 0, 100), 1);
}

// ---- Per-capability evaluation (pure; memory advances once per turn) ----------------------------------------------------
interface V105Eval { readiness: CapabilityReadiness; regions: V105RegionEval[]; anchor: string | null; origin: string[]; reqs: EmergingCapabilityState['requirements']; reqLevel: 0 | 1 | 2; evidence: CapabilityEvidence[]; useEvidence: string[]; enablingProjects: string[]; enablingPrograms: string[] }
function v105Evaluate(ctx: V105Ctx, def: EmergingCapabilityDefinition): V105Eval {
  const pre = ctx.codes.map(r => v105EvalRegion(ctx, def, r, null));
  // National readiness: any region can contribute any dimension (multi-path, multi-region co-development).
  const nat = {} as Record<CapabilityDimension, number>;
  CAPABILITY_DIMENSIONS.forEach(d => { nat[d] = pre.reduce((m, x) => Math.max(m, x.local[d]), 0); });
  const regions = ctx.codes.map(r => v105EvalRegion(ctx, def, r, nat.knowledge));
  const composite = v105Composite(def, nat);
  const readiness: CapabilityReadiness = { knowledge: nat.knowledge, infrastructure: nat.infrastructure, industry: nat.industry, network: nat.network, supply: nat.supply, demand: nat.demand, resilience: nat.resilience, composite };
  const anchor = [...pre].sort((a, b) => b.local.industry - a.local.industry || b.composite - a.composite || a.r.localeCompare(b.r))[0]?.r || null;
  // Origin: the regions that contribute the most heavily-weighted dimensions (WA mining + ACT research → both).
  const topDims = (Object.entries(def.readinessWeights) as Array<[CapabilityDimension, number]>).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([d]) => d);
  const origin = Array.from(new Set(topDims.map(d => { const b = [...pre].sort((x, y) => y.local[d] - x.local[d] || x.r.localeCompare(y.r))[0]; return b && b.local[d] > 0 ? b.r : null; }).filter((x): x is string => Boolean(x)))).sort();
  const reqs = def.hardRequirements.map(q => {
    let value: number; let regionId: string | null = null;
    if (q.dim) value = nat[q.dim];
    else { regionId = q.at === 'best' ? [...ctx.codes].sort((a, b) => v105SourceValue(ctx, q.src!, b).v - v105SourceValue(ctx, q.src!, a).v || a.localeCompare(b))[0] : anchor; value = regionId ? v105SourceValue(ctx, q.src!, regionId).v : 0; }
    const met: 'blocking' | 'emerging_only' | 'met' = value >= q.operate ? 'met' : value >= q.emerge ? 'emerging_only' : 'blocking';
    return { id: q.id, label: q.label, value: v105R(value, 2), emerge: q.emerge, operate: q.operate, met, regionId };
  });
  const reqLevel: 0 | 1 | 2 = reqs.some(r => r.met === 'blocking') ? 0 : reqs.some(r => r.met === 'emerging_only') ? 1 : 2;
  const best = regions.reduce((m: V105RegionEval | null, x) => (!m || x.composite > m.composite ? x : m), null);
  const evidence = (best ? best.parts : []).filter(p => p.value > 0).sort((a, b) => b.contribution - a.contribution).slice(0, V105_LIMITS.evidence);
  const enablingProjects = ctx.i.projects.filter(p => v105Fn(p.status) && def.useEvidence.projectTypes.includes(p.projectType)).map(p => p.id).slice(0, 8);
  const enablingPrograms = Object.values(ctx.i.megaprojects?.programs || {}).filter(p => def.useEvidence.programs.includes(p.kind) && p.stages.some(s => s.status === 'completed')).map(p => p.id);
  const contracts = ctx.i.completedContracts.filter(c => (LR_CONTRACT_SECTORS[c.contractType] || []).some(s => def.useEvidence.contractSectors.includes(s))).map(c => `contract:${c.contractType}`);
  return { readiness, regions, anchor, origin, reqs, reqLevel, evidence, useEvidence: [...enablingProjects, ...enablingPrograms, ...contracts], enablingProjects, enablingPrograms };
}

/** The highest maturity the CURRENT evidence supports (before hysteresis/persistence). */
function v105Qualifies(def: EmergingCapabilityDefinition, e: V105Eval, adoptedOperational: number): CapabilityMaturity {
  const c = e.readiness.composite, t = def.maturityThresholds;
  if (e.reqLevel === 0 || c < t.emerging) return 'unavailable';
  if (c < t.demonstrated || !e.useEvidence.length) return 'emerging';
  if (e.reqLevel < 2 || c < t.operational) return 'demonstrated';
  if (adoptedOperational < 1) return 'demonstrated';
  if (c < t.scaled || adoptedOperational < 2) return 'operational';
  if (c < t.integrated || adoptedOperational < 3 || e.readiness.network < 70) return 'scaled';
  return 'nationally_integrated';
}
const V105_HELD_FOR: Record<CapabilityMaturity, number> = { unavailable: V105_THRESHOLDS.emergeTurns, emerging: V105_THRESHOLDS.demonstrateHeld, demonstrated: V105_THRESHOLDS.operateHeld, operational: V105_THRESHOLDS.scaleHeld, scaled: V105_THRESHOLDS.integrateHeld, nationally_integrated: 99 };
const v105KnowledgeFor = (m: CapabilityMaturity): CapabilityKnowledgeState => (CAPABILITY_MATURITY_RANK[m] >= 3 ? 'established' : CAPABILITY_MATURITY_RANK[m] >= 2 ? 'demonstrated' : CAPABILITY_MATURITY_RANK[m] >= 1 ? 'recognized' : 'unknown');
const V105_KNOW_RANK: Record<CapabilityKnowledgeState, number> = { unknown: 0, recognized: 1, demonstrated: 2, established: 3 };

export function computeInnovationCapabilities(i: InnovationInputs, prevIn: InnovationPersisted | null, opts: { emit?: boolean } = {}): { state: InnovationCapabilitiesState; persisted: InnovationPersisted; events: InnovationDerivedEvent[] } {
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const prev = prevIn || createEmptyInnovationPersisted();
  const turn = i.turn; const newTurn = turn > prev.current.lastTurn;
  const base = newTurn ? prev.current : prev.base; // within a turn always recompute from the previous turn (idempotent)
  const firstEver = prev.initializedTurn === null;
  // Cascade guard: capability-to-capability support reads ONLY the previous turn's stable snapshot (never this pass).
  const ctx: V105Ctx = { i, codes: Object.keys(REGIONS).sort(), prevCaps: base.caps };
  const mem: InnovationMemory = JSON.parse(JSON.stringify(base)); mem.lastTurn = turn;
  const events: InnovationDerivedEvent[] = []; const history = [...prev.history]; let seq = prev.seq;
  const emitOk = opts.emit !== false && !firstEver;
  const caps = {} as Record<EmergingCapabilityId, EmergingCapabilityState>;
  CAPABILITY_DEFINITIONS.forEach(def => {
    const e = v105Evaluate(ctx, def);
    const m: IcCapMemory = mem.caps[def.id] || v105EmptyCap(); mem.caps[def.id] = m;
    const wasMaturity = m.maturity; const wasKnowledge = m.knowledge;
    // ---- Regional adoption (absorptive capacity + local readiness; one step per turn; gradual regression) ----
    const natRank = CAPABILITY_MATURITY_RANK[m.maturity];
    const adoption: CapabilityRegionalAdoption[] = e.regions.map(x => {
      const a = m.adoption[x.r] || { level: 'none' as CapabilityAdoptionLevel, held: 0, fail: 0 };
      const absorb = x.absorptive >= V105_THRESHOLDS.absorptiveMin;
      const localReq = def.hardRequirements.filter(q => q.src && q.at === 'anchor').every(q => v105SourceValue(ctx, q.src!, x.r).v >= q.emerge);
      const target: CapabilityAdoptionLevel = !absorb || !localReq || natRank < 1 ? 'none' : x.composite >= V105_THRESHOLDS.adoptOperational && natRank >= 2 ? 'operational' : x.composite >= V105_THRESHOLDS.adoptDemonstrated && natRank >= 2 ? 'demonstrated' : x.composite >= V105_THRESHOLDS.adoptEmerging ? 'emerging' : 'none';
      if (newTurn) {
        if (CAPABILITY_ADOPTION_RANK[target] > CAPABILITY_ADOPTION_RANK[a.level]) { a.level = (['none', 'emerging', 'demonstrated', 'operational'] as CapabilityAdoptionLevel[])[CAPABILITY_ADOPTION_RANK[a.level] + 1]; a.held = 0; a.fail = 0; }
        else if (CAPABILITY_ADOPTION_RANK[target] < CAPABILITY_ADOPTION_RANK[a.level]) { a.fail += 1; if (a.fail >= V105_THRESHOLDS.adoptionRegressTurns) { a.level = (['none', 'emerging', 'demonstrated', 'operational'] as CapabilityAdoptionLevel[])[CAPABILITY_ADOPTION_RANK[a.level] - 1]; a.fail = 0; a.held = 0; } }
        else { a.held += 1; a.fail = 0; }
      }
      if (a.level !== 'none' || target !== 'none') m.adoption[x.r] = a;
      const blocker = !absorb ? `Local ${x.dims.industry < x.dims.infrastructure ? 'industry base' : 'infrastructure'} too weak to absorb it` : !localReq ? def.hardRequirements.filter(q => q.src && q.at === 'anchor').map(q => q.label.toLowerCase())[0] || null : null;
      return { regionId: x.r, level: a.level, readiness: x.composite, absorptive: x.absorptive, blocker };
    });
    const adoptedOp = adoption.filter(a => a.level === 'operational').length;
    // ---- National maturity (hard gates + composite + persistence; ≤ one step per turn; knowledge persists) ----
    const q = v105Qualifies(def, e, adoptedOp);
    if (newTurn || firstEver) {
      const cur = CAPABILITY_MATURITY_RANK[m.maturity], tgt = CAPABILITY_MATURITY_RANK[q];
      if (tgt > cur) {
        m.qualify += 1; m.fail = 0; m.weakening = false;
        const need = firstEver ? 0 : V105_HELD_FOR[m.maturity];
        if (m.qualify >= need && (m.held >= need || m.maturity === 'unavailable')) {
          const next = firstEver ? (CAPABILITY_MATURITY_RANK[q] > CAPABILITY_MATURITY_RANK[V105_THRESHOLDS.initialCap] ? V105_THRESHOLDS.initialCap : q) : CAPABILITY_MATURITIES[cur + 1];
          if (next !== m.maturity) { m.prev = m.maturity; m.maturity = next; m.held = 0; m.qualify = 0; }
        } else m.held += 1;
      } else if (tgt < cur) {
        m.fail += 1; m.qualify = 0; m.weakening = m.fail >= V105_THRESHOLDS.weakenFailTurns;
        // Gradual regression: only after sustained failure; knowledge floors deployment loss (never forgotten).
        const floor = V105_KNOW_RANK[m.knowledge] >= 2 ? 2 : 0;
        if (m.fail >= V105_THRESHOLDS.regressFailTurns && cur > floor) { m.prev = m.maturity; m.maturity = CAPABILITY_MATURITIES[Math.max(floor, cur - 1)]; m.fail = 0; m.held = 0; }
      } else { m.held += 1; m.fail = 0; m.qualify = 0; m.weakening = false; }
    }
    if (m.maturity !== 'unavailable' && m.emergedTurn === null && !firstEver) m.emergedTurn = turn;
    if (CAPABILITY_MATURITY_RANK[m.maturity] >= 3 && m.operationalTurn === null && !firstEver) m.operationalTurn = turn;
    const kn = v105KnowledgeFor(m.maturity); if (V105_KNOW_RANK[kn] > V105_KNOW_RANK[m.knowledge]) m.knowledge = kn;
    // ---- Bottlenecks (explainable) ----
    const bottlenecks: CapabilityBottleneck[] = [];
    e.reqs.filter(r => r.met !== 'met').forEach(r => { const q2 = def.hardRequirements.find(x => x.id === r.id)!; bottlenecks.push({ dimension: (q2.dim || (q2.src?.s === 'cond' ? 'network' : 'infrastructure')) as CapabilityBottleneck['dimension'], severity: r.met === 'blocking' ? 'blocking' : 'major', reason: `${r.label}${r.regionId ? ` (${r.regionId})` : ''} is ${r.met === 'blocking' ? 'below the minimum' : 'below the operational requirement'}`, sourceIds: [r.id] }); });
    (Object.entries(def.readinessWeights) as Array<[Exclude<CapabilityDimension, 'demand'>, number]>).sort((a, b) => b[1] - a[1]).forEach(([d, w]) => {
      const v = (e.readiness as any)[d] as number; if (bottlenecks.some(b => b.dimension === d)) return;
      if (w >= 0.14 && v < 35) bottlenecks.push({ dimension: d, severity: v < 20 ? 'major' : 'meaningful', reason: `${CAPABILITY_DIM_LABEL[d]} readiness is weak`, sourceIds: [] });
      else if (w >= 0.14 && v < 50) bottlenecks.push({ dimension: d, severity: 'minor', reason: `${CAPABILITY_DIM_LABEL[d]} readiness is moderate`, sourceIds: [] });
    });
    const sevRank = { blocking: 3, major: 2, meaningful: 1, minor: 0 } as const;
    bottlenecks.sort((a, b) => sevRank[b.severity] - sevRank[a.severity]);
    const mainBlocker = bottlenecks[0] ? bottlenecks[0].reason : null;
    // ---- Relevance (separate from readiness: V10.4 direction + demand; never unlocks) ----
    const why: string[] = []; let rel = e.readiness.demand / 100 * 0.5;
    if (i.direction?.primary && def.directions.includes(i.direction.primary)) { rel += 0.4; why.push(`supports the ${NATIONAL_DIRECTION_LABEL[i.direction.primary]} direction`); }
    else if (i.direction?.secondary && def.directions.includes(i.direction.secondary)) { rel += 0.25; why.push(`supports the secondary ${NATIONAL_DIRECTION_SHORT[i.direction.secondary].toLowerCase()} direction`); }
    if (e.readiness.demand >= 50) why.push('the economy has a real need for it');
    const relevance: 'LOW' | 'MODERATE' | 'HIGH' = rel >= 0.6 ? 'HIGH' : rel >= 0.3 ? 'MODERATE' : 'LOW';
    // ---- Effects (only from operational+ maturity, in operationally adopted regions; bounded) ----
    const effects = v105ActiveEffects(def, m, adoption, ctx);
    // ---- Next step (what is missing for the next maturity) ----
    const nextM = m.maturity === 'nationally_integrated' ? null : CAPABILITY_MATURITIES[CAPABILITY_MATURITY_RANK[m.maturity] + 1];
    const missing: string[] = [];
    if (nextM) {
      const t = def.maturityThresholds; const need = { emerging: t.emerging, demonstrated: t.demonstrated, operational: t.operational, scaled: t.scaled, nationally_integrated: t.integrated, unavailable: 0 }[nextM];
      if (e.readiness.composite < need) missing.push(`overall readiness ${Math.round(e.readiness.composite)} / ${need}`);
      e.reqs.filter(r => r.met === 'blocking' || (CAPABILITY_MATURITY_RANK[nextM] >= 3 && r.met !== 'met')).forEach(r => missing.push(r.label));
      if (nextM === 'demonstrated' && !e.useEvidence.length) missing.push('a first real use (a relevant project, contract or program stage)');
      if (nextM === 'operational' && adoptedOp < 1) missing.push('one region able to operate it (local readiness + absorptive capacity)');
      if (nextM === 'scaled' && adoptedOp < 2) missing.push('adoption in a second region');
      if (nextM === 'nationally_integrated' && (adoptedOp < 3 || e.readiness.network < 70)) missing.push('adoption in three regions on an integrated network');
    }
    // ---- Momentum ----
    const momentum: CapabilityMomentum = CAPABILITY_MATURITY_RANK[m.maturity] < CAPABILITY_MATURITY_RANK[wasMaturity] ? 'regressing' : m.weakening ? 'weakening' : CAPABILITY_MATURITY_RANK[q] > CAPABILITY_MATURITY_RANK[m.maturity] ? (m.maturity === 'unavailable' ? 'emerging' : 'advancing') : m.maturity === 'unavailable' ? 'emerging' : 'stable';
    // ---- History + events (meaningful transitions only; never readiness ticks) ----
    const regionsFor = (lvl: CapabilityAdoptionLevel) => adoption.filter(a => CAPABILITY_ADOPTION_RANK[a.level] >= CAPABILITY_ADOPTION_RANK[lvl]).map(a => a.regionId);
    const push = (kind: CapabilityHistoryEntry['kind'], summary: string, regionIds: string[], evt: InnovationDerivedKind | null, sig: 'meaningful' | 'major') => {
      seq += 1; const h: CapabilityHistoryEntry = { id: `ich:${seq}`, turn, capabilityId: def.id, kind, regionIds: regionIds.filter(r => REGIONS[r]).slice(0, 4), summary: summary.slice(0, 220), sourceEventIds: [] };
      history.push(h); m.history = [...m.history, seq].slice(-V105_LIMITS.perCapabilityHistory);
      if (evt && emitOk) events.push({ id: `ice:${evt}:${def.id}:${turn}`, turn, kind: evt, capabilityId: def.id, regionIds: h.regionIds, text: h.summary, significance: sig, automation: Boolean(def.automation), sectors: def.relevantSectors });
    };
    if (!firstEver && newTurn) {
      if (CAPABILITY_MATURITY_RANK[m.maturity] > CAPABILITY_MATURITY_RANK[wasMaturity]) {
        const enablers = e.origin.join(' + ') || 'the national system';
        if (m.maturity === 'emerging') push('emerged', `${def.label} is emerging (origin ${enablers}): ${def.emergenceText}`, e.origin, 'capability_emerged', 'meaningful');
        if (m.maturity === 'demonstrated') push('demonstrated', `${def.label} was demonstrated in limited form — the knowledge now exists.`, e.origin, 'capability_demonstrated', 'meaningful');
        if (m.maturity === 'operational') push('operational', `${def.label} became operational in ${regionsFor('operational').join(', ') || enablers}. ${def.operationalText}`, regionsFor('operational'), 'capability_became_operational', 'major');
        if (m.maturity === 'scaled') push('scaled', `${def.label} is scaled — operating in ${regionsFor('operational').join(', ')}.`, regionsFor('operational'), 'capability_scaled', 'major');
        if (m.maturity === 'nationally_integrated') push('nationally_integrated', `${def.label} is nationally integrated across ${regionsFor('operational').join(', ')}.`, regionsFor('operational'), 'capability_nationally_integrated', 'major');
      }
      const prevAdopt = base.caps[def.id]?.adoption || {};
      const newly = adoption.filter(a => a.level === 'operational' && prevAdopt[a.regionId]?.level !== 'operational').map(a => a.regionId);
      if (newly.length && CAPABILITY_MATURITY_RANK[m.maturity] >= 3 && !(m.maturity === 'operational' && wasMaturity !== 'operational')) push('adoption_expanded', `${def.label} spread to ${newly.join(', ')}.`, newly, 'capability_adoption_expanded', 'meaningful');
      if (m.weakening && !base.caps[def.id]?.weakening && CAPABILITY_MATURITY_RANK[m.maturity] >= 3) push('capacity_weakened', `${def.label} knowledge is retained, but operational capacity is weakening: ${mainBlocker || 'enabling conditions deteriorated'}.`, e.anchor ? [e.anchor] : [], 'capability_operational_capacity_declined', 'meaningful');
      const prevBlockers = base.caps[def.id]?.blockers || [];
      const nowBlocking = e.reqs.filter(r => r.met === 'blocking').map(r => r.id);
      prevBlockers.filter(b => !nowBlocking.includes(b)).slice(0, 1).forEach(b => { if (CAPABILITY_MATURITY_RANK[m.maturity] >= 1) push('bottleneck_resolved', `${def.label}: ${def.hardRequirements.find(x => x.id === b)?.label || b} is no longer blocking.`, e.anchor ? [e.anchor] : [], null, 'meaningful'); });
    }
    m.blockers = e.reqs.filter(r => r.met === 'blocking').map(r => r.id);
    caps[def.id] = {
      id: def.id, maturity: m.maturity, readiness: e.readiness, previousMaturity: m.prev, momentum, knowledge: m.knowledge,
      operationalCapacity: CAPABILITY_MATURITY_RANK[m.maturity] < 3 ? 'none' : m.weakening ? 'reduced' : 'full', relevance, relevanceWhy: why,
      originRegionIds: e.origin, activeRegionIds: adoption.filter(a => a.level !== 'none').map(a => a.regionId), adoption, enablingProjectIds: e.enablingProjects, enablingMegaprojectIds: e.enablingPrograms,
      bottlenecks: bottlenecks.slice(0, 6), requirements: e.reqs, effects, evidence: e.evidence, emergedTurn: m.emergedTurn, operationalTurn: m.operationalTurn,
      history: history.filter(h => h.capabilityId === def.id).slice(-V105_LIMITS.perCapabilityHistory), qualifiesFor: q, nextStep: nextM ? { maturity: nextM, missing: missing.slice(0, 5) } : null, mainBlocker
    };
    void wasKnowledge;
  });
  const inputHash = innovationInputHash(i);
  const persisted: InnovationPersisted = { schemaVersion: '10.5', revision: prev.revision + (inputHash !== prev.inputHash || newTurn ? 1 : 0), initializedTurn: prev.initializedTurn ?? turn, base, current: mem, history: history.slice(-V105_LIMITS.history), seq, inputHash };
  const research = Object.keys(i.industries?.regions || {}).sort((a, b) => (i.industries!.regions[b].industries.research?.strength || 0) - (i.industries!.regions[a].industries.research?.strength || 0) || a.localeCompare(b))[0] || null;
  const adoptCount: Record<string, number> = {}; Object.values(caps).forEach(c => c.adoption.forEach(a => { if (a.level === 'operational') adoptCount[a.regionId] = (adoptCount[a.regionId] || 0) + 1; }));
  const leadAdopt = Object.entries(adoptCount).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] || null;
  const state: InnovationCapabilitiesState = { version: 1, revision: persisted.revision, turn, capabilities: caps, leadingResearchRegion: research && (i.industries!.regions[research].industries.research?.strength || 0) > 0 ? research : null, leadingAdoptionRegion: leadAdopt, inputHash, computeMs: v105R((typeof performance !== 'undefined' ? performance.now() : 0) - t0, 2), passes: 1 };
  return { state, persisted, events };
}

/** Bounded effects of one capability (diminishing by maturity; halved when operational capacity is weakening). */
function v105ActiveEffects(def: EmergingCapabilityDefinition, m: IcCapMemory, adoption: CapabilityRegionalAdoption[], ctx: V105Ctx | null): ActiveCapabilityEffect[] {
  const rank = CAPABILITY_MATURITY_RANK[m.maturity]; if (rank < 3) return def.effects.filter(x => x.kind === 'content_unlock' && rank >= 1).map(x => ({ kind: x.kind, label: x.label, regionIds: [], magnitude: 0, target: null, dependency: false }));
  const scale = (rank >= 5 ? 1 : rank >= 4 ? 0.85 : 0.6) * (m.weakening ? 0.5 : 1);
  const regs = adoption.filter(a => a.level === 'operational').map(a => a.regionId);
  return def.effects.map(x => {
    if (x.kind === 'content_unlock') return { kind: x.kind, label: x.label, regionIds: regs, magnitude: 0, target: null, dependency: false };
    let mag = v105R(x.max * scale, 2);
    if (x.perSector && ctx) { const sec = Math.max(0, ...regs.map(r => Number((ctx.i.regions.find(y => y.code === r)?.sectors as any)?.[x.perSector!] || 0))); mag = v105R(Math.sign(x.max) * Math.min(Math.abs(mag), sec * 0.06), 2); }
    return { kind: x.kind, label: x.label, regionIds: regs, magnitude: mag, target: x.target?.network ? `network:${x.target.network}` : x.target?.industry ? `industry:${x.target.industry}` : null, dependency: Boolean(x.dependency) };
  });
}
/** The modifiers V10.5 hands to V10.0 / V10.1 (from PERSISTED memory = previous stable snapshot; capped per region/key).
 *  `sectorsByRegion` (Living Regions sectors) bounds sector-limited effects per region; without it they are zero. */
export function innovationCapabilityModifiers(p: InnovationPersisted | null, sectorsByRegion?: Record<string, Partial<Record<LRSector, number>>>): CapabilityModifiers {
  const out: CapabilityModifiers = { national: {}, industries: {} };
  if (!p) return out;
  CAPABILITY_DEFINITIONS.forEach(def => {
    const m = p.current.caps[def.id]; if (!m || CAPABILITY_MATURITY_RANK[m.maturity] < 3) return;
    const adoption = Object.entries(m.adoption).map(([regionId, a]) => ({ regionId, level: a.level, readiness: 0, absorptive: 0, blocker: null }));
    v105ActiveEffects(def, m, adoption, null).forEach((e, k) => {
      if (!e.target || !e.magnitude) return;
      const [kind, key] = e.target.split(':'); const per = def.effects[k]?.perSector;
      e.regionIds.forEach(r => {
        // Sector-bounded effects (grid storage) are bounded PER REGION by that region's own base: no capacity from nothing.
        const mag = per ? Math.sign(e.magnitude) * Math.min(Math.abs(e.magnitude), Math.max(0, Number(sectorsByRegion?.[r]?.[per] || 0)) * 0.06) : e.magnitude;
        if (!mag) return;
        const bucket: any = kind === 'network' ? (out.national[r] = out.national[r] || {}) : (out.industries[r] = out.industries[r] || {});
        bucket[key] = v105R(Math.max(-V105_LIMITS.effectCap, Math.min(V105_LIMITS.effectCap, (bucket[key] || 0) + mag)), 2);
      });
    });
  });
  return out;
}
/** Merge capability modifiers into existing (scenario) modifiers without replacing them. */
export function mergeCapabilityModifiers<K extends string>(scenario: Record<string, Partial<Record<K, number>>> | undefined, cap: Record<string, Partial<Record<K, number>>>): Record<string, Partial<Record<K, number>>> | undefined {
  if (!Object.keys(cap).length) return scenario;
  const out: Record<string, Partial<Record<K, number>>> = JSON.parse(JSON.stringify(scenario || {}));
  Object.entries(cap).forEach(([r, m]) => Object.entries(m).forEach(([k, v]) => { const b: any = (out[r] = out[r] || {}); b[k] = (Number(b[k]) || 0) + Number(v); }));
  return out;
}

// ---- Persistence ----------------------------------------------------------------------------------------------------
function v105SanCap(raw: any): IcCapMemory {
  const o = v105EmptyCap(); if (!raw || typeof raw !== 'object') return o;
  const n = (v: any) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  if (CAPABILITY_MATURITIES.includes(raw.maturity)) o.maturity = raw.maturity;
  if (['unknown', 'recognized', 'demonstrated', 'established'].includes(raw.knowledge)) o.knowledge = raw.knowledge;
  if (V105_KNOW_RANK[o.knowledge] < V105_KNOW_RANK[v105KnowledgeFor(o.maturity)]) o.knowledge = v105KnowledgeFor(o.maturity);
  o.held = n(raw.held); o.qualify = n(raw.qualify); o.fail = n(raw.fail); o.weakening = raw.weakening === true;
  o.emergedTurn = raw.emergedTurn == null ? null : n(raw.emergedTurn); o.operationalTurn = raw.operationalTurn == null ? null : n(raw.operationalTurn);
  o.prev = CAPABILITY_MATURITIES.includes(raw.prev) ? raw.prev : null;
  Object.entries(raw.adoption && typeof raw.adoption === 'object' ? raw.adoption : {}).forEach(([r, a]: [string, any]) => { if (REGIONS[r] && a && ['none', 'emerging', 'demonstrated', 'operational'].includes(a.level)) o.adoption[r] = { level: a.level, held: n(a.held), fail: n(a.fail) }; });
  o.blockers = (Array.isArray(raw.blockers) ? raw.blockers : []).filter((x: any) => typeof x === 'string').slice(0, 6);
  o.history = (Array.isArray(raw.history) ? raw.history : []).filter((x: any) => typeof x === 'number').slice(-V105_LIMITS.perCapabilityHistory);
  return o;
}
function v105SanMem(raw: any): InnovationMemory {
  const o = createEmptyInnovationMemory(); if (!raw || typeof raw !== 'object') return o;
  CAPABILITY_IDS.forEach(id => { o.caps[id] = v105SanCap(raw.caps?.[id]); });
  o.lastTurn = typeof raw.lastTurn === 'number' && Number.isFinite(raw.lastTurn) ? Math.max(0, Math.floor(raw.lastTurn)) : 0;
  return o;
}
export function sanitizeInnovationPersisted(raw: unknown): InnovationPersisted | null {
  if (!raw || typeof raw !== 'object') return null;
  const r: any = raw; const o = createEmptyInnovationPersisted();
  const n = (v: any) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  o.revision = n(r.revision); o.seq = n(r.seq); o.initializedTurn = r.initializedTurn == null ? null : n(r.initializedTurn);
  o.base = v105SanMem(r.base); o.current = v105SanMem(r.current); o.inputHash = typeof r.inputHash === 'string' ? r.inputHash.slice(0, 20) : '';
  const kinds = ['emerged', 'demonstrated', 'operational', 'scaled', 'nationally_integrated', 'adoption_expanded', 'capacity_weakened', 'bottleneck_resolved']; const seen = new Set<string>();
  o.history = (Array.isArray(r.history) ? r.history : []).filter((h: any) => h && typeof h.id === 'string' && CAPABILITY_IDS.includes(h.capabilityId) && kinds.includes(h.kind) && typeof h.summary === 'string' && !seen.has(h.id) && seen.add(h.id)).slice(-V105_LIMITS.history)
    .map((h: any) => ({ id: h.id.slice(0, 40), turn: n(h.turn), capabilityId: h.capabilityId, kind: h.kind, regionIds: (Array.isArray(h.regionIds) ? h.regionIds : []).filter((x: any) => REGIONS[x]).slice(0, 4), summary: h.summary.slice(0, 220), sourceEventIds: (Array.isArray(h.sourceEventIds) ? h.sourceEventIds : []).filter((x: any) => typeof x === 'string').slice(0, 4) }));
  return o;
}

// ---- Validation + invariants --------------------------------------------------------------------------------------
export function validateEmergingCapabilitiesState(s: InnovationCapabilitiesState, p?: InnovationPersisted | null, projectIds?: string[]): string[] {
  const issues: string[] = [];
  Object.entries(s.capabilities).forEach(([id, c]) => {
    if (!CAPABILITY_IDS.includes(id as EmergingCapabilityId)) issues.push(`unknown capability ${id}`);
    if (!CAPABILITY_MATURITIES.includes(c.maturity)) issues.push(`${id}: invalid maturity ${c.maturity}`);
    Object.entries(c.readiness).forEach(([k, v]) => { if (!Number.isFinite(v) || v < 0 || v > 100) issues.push(`${id}: readiness ${k} out of range (${v})`); });
    [...c.originRegionIds, ...c.activeRegionIds, ...c.adoption.map(a => a.regionId)].forEach(r => { if (!REGIONS[r]) issues.push(`${id}: unknown region ${r}`); });
    if (projectIds) c.enablingProjectIds.forEach(x => { if (!projectIds.includes(x)) issues.push(`${id}: unknown project ${x}`); });
    c.enablingMegaprojectIds.forEach(x => { if (!/^mp_/.test(x)) issues.push(`${id}: bad megaproject id ${x}`); });
    // Invariant G: maturity ≥ operational needs every hard requirement fully met at the time it was reached (only checked for un-weakened).
    if (CAPABILITY_MATURITY_RANK[c.maturity] >= 3 && c.operationalCapacity === 'full' && c.requirements.some(r => r.met === 'blocking')) issues.push(`${id}: operational at full capacity while a hard requirement is blocking`);
    if (V105_KNOW_RANK[c.knowledge] < V105_KNOW_RANK[v105KnowledgeFor(c.maturity)]) issues.push(`${id}: knowledge below maturity`);
    c.effects.forEach(e => { if (!Number.isFinite(e.magnitude) || Math.abs(e.magnitude) > V105_LIMITS.effectCap) issues.push(`${id}: unbounded effect ${e.label}`); if (e.target && !/^(network|industry):/.test(e.target)) issues.push(`${id}: effect target outside V10.0/V10.1`); });
    c.evidence.forEach(e => { if (!Number.isFinite(e.value) || !Number.isFinite(e.contribution)) issues.push(`${id}: invalid evidence`); });
  });
  if (p && p.history.length > V105_LIMITS.history) issues.push('unbounded history');
  if (p && new Set(p.history.map(h => h.id)).size !== p.history.length) issues.push('duplicate history ids');
  return issues;
}

// ---- World Reaction adapter --------------------------------------------------------------------------------------
export function innovationToWorldEvent(d: InnovationDerivedEvent, observers: string[], day = 0): StrategicWorldEvent {
  return {
    id: d.id, turn: d.turn, day, sourceSystem: 'innovation', sourceEventId: null, actorId: null, teamId: null, kind: d.kind as SWRKind,
    subjectType: d.regionIds.length === 1 ? 'region' : 'nation', subjectId: d.regionIds.length === 1 ? d.regionIds[0] : 'AUS', magnitude: d.significance === 'major' ? 3 : 2, significance: d.significance, visibility: 'public', observers,
    evidence: [d.text.slice(0, 120)], before: {}, after: {}, delta: {}, strategicMeaning: d.text, affectedDomains: ['economy', 'regions'],
    tags: ['innovation', `capability:${d.capabilityId}`, ...(d.automation ? ['automation'] : []), ...d.sectors.map(s => `sector:${s}`), ...d.regionIds.map(r => `region:${r}`)], layer: 'world', confidence: 'high',
    claimKind: 'fact', causedByEventId: null, contributingCauses: [], rootEventId: d.id, reactionDepth: 0, expiresTurn: d.turn + 4, dedupeKey: `ic:${d.kind}:${d.capabilityId}:${d.turn}`
  };
}

// ---- Consumers (read-only) -------------------------------------------------------------------------------------------
/** Content eligibility snapshot: national maturity + per-region adoption (V9.3 `capability` requirement). */
export function innovationContentSnapshot(s: InnovationCapabilitiesState | null): { national: Partial<Record<EmergingCapabilityId, CapabilityMaturity>>; regional: Record<string, Partial<Record<EmergingCapabilityId, CapabilityAdoptionLevel>>> } | null {
  if (!s) return null;
  const regional: Record<string, Partial<Record<EmergingCapabilityId, CapabilityAdoptionLevel>>> = {};
  Object.values(s.capabilities).forEach(c => c.adoption.forEach(a => { if (a.level !== 'none') (regional[a.regionId] = regional[a.regionId] || {})[c.id] = a.level; }));
  return { national: Object.fromEntries(Object.values(s.capabilities).map(c => [c.id, c.maturity])), regional };
}
/** Bounded rival-AI context (0 … +0.06): investing where a capability is near emergence/adoption, using PUBLIC structure only. */
export function innovationAiOutlook(s: InnovationCapabilitiesState | null, regionId: string): { factor: number; reason: string | null } {
  if (!s) return { factor: 0, reason: null };
  let best = 0; let why: string | null = null;
  Object.values(s.capabilities).forEach(c => {
    const a = c.adoption.find(x => x.regionId === regionId); if (!a) return;
    const near = c.maturity !== 'unavailable' && a.level !== 'operational' && a.readiness >= V105_THRESHOLDS.adoptEmerging - 5;
    const origin = c.originRegionIds.includes(regionId) && CAPABILITY_MATURITY_RANK[c.maturity] >= 1;
    const f = (near ? 0.04 : 0) + (origin ? 0.02 : 0);
    if (f > best) { best = f; why = `${CAPABILITY_DEF_BY_ID[c.id].label} is ${near ? 'close to adoption' : 'anchored'} in ${regionId}`; }
  });
  return { factor: Math.min(0.06, best), reason: why };
}
/** Same evidence read from the PERSISTED memory (previous stable snapshot) — what V10.4 consumes live, so V10.4 never waits on
 *  this turn's V10.5 pass and V10.5 readiness never depends on V10.4 (relevance only): no cycle, no runaway. */
export function innovationDirectionEvidenceFromPersisted(p: InnovationPersisted | null): Partial<Record<NationalDevelopmentDirectionId, number>> {
  const out: Partial<Record<NationalDevelopmentDirectionId, number>> = {};
  if (!p) return out;
  CAPABILITY_IDS.forEach(id => { const r = CAPABILITY_MATURITY_RANK[p.current.caps[id]?.maturity || 'unavailable']; if (r < 3) return; CAPABILITY_DEF_BY_ID[id].directions.forEach(d => { out[d] = Math.min(1, (out[d] || 0) + (r >= 4 ? 0.6 : 0.4)); }); });
  return out;
}
/** What-If: isolated readiness projection (caller recomputes V10.0–V10.2 for the changed world). */
export function projectInnovationCapabilities(before: InnovationCapabilitiesState, alt: InnovationInputs, persisted: InnovationPersisted | null): { after: InnovationCapabilitiesState; lines: string[] } {
  const p = persisted ? JSON.parse(JSON.stringify(persisted)) as InnovationPersisted : null;
  const after = computeInnovationCapabilities({ ...alt, turn: before.turn }, p, { emit: false }).state;
  const lines: string[] = [];
  CAPABILITY_IDS.forEach(id => {
    const a = before.capabilities[id], b = after.capabilities[id]; const def = CAPABILITY_DEF_BY_ID[id];
    const changed = (Object.keys(b.readiness) as Array<keyof CapabilityReadiness>).filter(k => k !== 'composite' && Math.abs(b.readiness[k] - a.readiness[k]) >= 5).map(k => `${CAPABILITY_DIM_LABEL[k as CapabilityDimension] || k} ${v105Band(a.readiness[k])} → ${v105Band(b.readiness[k])}`);
    const unblocked = a.requirements.filter(r => r.met !== 'met').filter(r => b.requirements.find(x => x.id === r.id)?.met === 'met').map(r => r.label);
    const qa = CAPABILITY_MATURITY_RANK[a.qualifiesFor], qb = CAPABILITY_MATURITY_RANK[b.qualifiesFor];
    if (!changed.length && !unblocked.length && qa === qb) return;
    lines.push(`${def.icon} ${def.label}: ${changed.join(', ') || 'readiness unchanged'}${unblocked.length ? ` · removes blocker: ${unblocked.join(', ')}` : ''}${qb > qa ? ` · would reach ${CAPABILITY_MATURITY_LABEL[b.qualifiesFor].toLowerCase()} readiness (maturity still advances one step per turn)` : qb < qa ? ' · readiness would fall' : ''}`);
  });
  if (!lines.length) lines.push('No meaningful change to capability readiness.');
  return { after, lines };
}
export const v105Band = (x: number) => (x >= 75 ? 'Strong' : x >= 55 ? 'Healthy' : x >= 35 ? 'Moderate' : x >= 20 ? 'Strained' : 'Weak');
/** "What would it take?" — strong / needs improvement / blocking, against the capability's own definition. */
export function capabilityPathPlan(s: InnovationCapabilitiesState, id: EmergingCapabilityId, projects: InnovationInputs['projects']): { strong: string[]; improve: string[]; blocking: string[]; options: string[] } {
  const c = s.capabilities[id]; const def = CAPABILITY_DEF_BY_ID[id];
  const dims = (Object.keys(def.readinessWeights) as CapabilityDimension[]);
  const strong = dims.filter(d => (c.readiness as any)[d] >= 55).map(d => CAPABILITY_DIM_LABEL[d]);
  const improve = dims.filter(d => (c.readiness as any)[d] < 55 && (c.readiness as any)[d] >= 25).map(d => CAPABILITY_DIM_LABEL[d]);
  const blocking = [...c.requirements.filter(r => r.met === 'blocking').map(r => `${r.label}${r.regionId ? ` (${r.regionId})` : ''}`), ...dims.filter(d => (c.readiness as any)[d] < 25).map(d => `${CAPABILITY_DIM_LABEL[d]} readiness`)];
  const types = Array.from(new Set(def.supportingEvidence.filter(r => r.src.s === 'proj').flatMap(r => (r.src as any).types as string[])));
  const options = projects.filter(p => types.includes(p.projectType) && (p.status === 'unlocked' || p.status === 'under_construction')).map(p => p.title).slice(0, 4);
  return { strong, improve, blocking: Array.from(new Set(blocking)), options };
}
export function innovationPlayLine(s: InnovationCapabilitiesState | null): { capabilityId: EmergingCapabilityId; title: string; status: string; readiness: string; blocker: string | null } | null {
  if (!s) return null;
  const caps = Object.values(s.capabilities);
  const pick = caps.filter(c => c.maturity !== 'unavailable' && c.maturity !== 'nationally_integrated').sort((a, b) => (a.nextStep?.missing.length || 9) - (b.nextStep?.missing.length || 9) || b.readiness.composite - a.readiness.composite || a.id.localeCompare(b.id))[0]
    || caps.filter(c => c.requirements.every(r => r.met !== 'blocking') && c.readiness.composite >= 35).sort((a, b) => b.readiness.composite - a.readiness.composite)[0];
  if (!pick) return null;
  return { capabilityId: pick.id, title: CAPABILITY_DEF_BY_ID[pick.id].label, status: CAPABILITY_MATURITY_LABEL[pick.maturity], readiness: v105Band(pick.readiness.composite), blocker: pick.mainBlocker };
}
export function buildInnovationDebrief(s: InnovationCapabilitiesState | null, p: InnovationPersisted | null): string[] {
  if (!s) return [];
  const by = (ms: CapabilityMaturity[]) => Object.values(s.capabilities).filter(c => ms.includes(c.maturity)).map(c => CAPABILITY_DEF_BY_ID[c.id].label);
  const lines: string[] = [];
  const op = by(['operational']), sc = by(['scaled', 'nationally_integrated']), em = by(['emerging', 'demonstrated']);
  if (sc.length) lines.push(`Scaled: ${sc.join(', ')}`);
  if (op.length) lines.push(`Operational: ${op.join(', ')}`);
  if (em.length) lines.push(`Emerging: ${em.join(', ')}`);
  if (!lines.length) return [];
  const origins = Array.from(new Set(Object.values(s.capabilities).filter(c => CAPABILITY_MATURITY_RANK[c.maturity] >= 2).flatMap(c => c.originRegionIds)));
  if (origins.length) lines.push(`Innovation origin: ${origins.join(' • ')}`);
  const top = Object.values(s.capabilities).sort((a, b) => CAPABILITY_MATURITY_RANK[b.maturity] - CAPABILITY_MATURITY_RANK[a.maturity] || b.readiness.composite - a.readiness.composite)[0];
  if (top && CAPABILITY_MATURITY_RANK[top.maturity] >= 3) lines.push(`Defining capability: ${CAPABILITY_DEF_BY_ID[top.id].label}`);
  const firstOp = (p?.history || []).find(h => h.kind === 'operational');
  if (firstOp) lines.push(`First operational capability: ${CAPABILITY_DEF_BY_ID[firstOp.capabilityId].label} (round ${firstOp.turn})`);
  return lines;
}

// ---- V10.5 self-test fixture -------------------------------------------------------------------------------------

// ---- V10.5 What-If helpers (isolated; never touch live state) --------------------------------------------------------
/** Recompute V10.0 → V10.1 → V10.2 with project statuses overridden, then project capability readiness. */
export function innovationWhatIfProjects(base: InnovationInputs, ctx: { nsInputs: NationalSystemsInputs | null; scInputs: IndustriesInputs | null }, overrides: Record<string, string>, persisted: InnovationPersisted | null, before: InnovationCapabilitiesState): { after: InnovationCapabilitiesState; lines: string[] } {
  const flip = <X extends { id?: string; status?: string }>(xs: X[]) => xs.map(p => (p && overrides[String(p.id)] ? { ...p, status: overrides[String(p.id)] } : p));
  const projects = flip(base.projects);
  let national = base.national, industries = base.industries, networks = base.networks;
  if (ctx.nsInputs) {
    national = computeNationalSystems({ ...ctx.nsInputs, projects: flip(ctx.nsInputs.projects as any[]) as any }, null, { emit: false }).state;
    if (ctx.scInputs) industries = computeIndustriesSupplyChains({ ...ctx.scInputs, projects: flip(ctx.scInputs.projects as any[]) as any, national }, null, { emit: false }).state;
    networks = computeStrategicInfrastructureNetworks(buildInfraNetworkInputs({ turn: base.turn, projects, national, industries }), null).state;
  }
  return projectInnovationCapabilities(before, { ...base, projects, national, industries, networks }, persisted);
}

// ---- V10.5 Game Intelligence ------------------------------------------------------------------------------------------
export interface InnovationWorldView { state: InnovationCapabilitiesState; persisted: InnovationPersisted | null; inputs: InnovationInputs; ctx: { nsInputs: NationalSystemsInputs | null; scInputs: IndustriesInputs | null }; strategy: { label: string; goals: Array<{ label: string }> } | null }
export type CapabilityQueryTopic = 'why_not_yet' | 'what_needed' | 'closest' | 'why_operational' | 'driving_regions' | 'spread_to' | 'damage_what_if' | 'best_for_strategy' | 'why_weakening' | 'what_enabled' | 'overview';
export interface CapabilityQuery { topic: CapabilityQueryTopic; capability: EmergingCapabilityId | null; regionId: string | null; projectType: string | null }
const V105_NAME_WORDS: Array<[EmergingCapabilityId, RegExp]> = [
  ['ai_compute_infrastructure', /\b(ai compute|compute infrastructure|ai infrastructure|national compute)\b/], ['automated_mining', /\b(automated mining|mining automation|autonomous mining)\b/],
  ['advanced_manufacturing', /\badvanced manufactur\w*/], ['grid_scale_storage', /\b(grid[- ]scale storage|grid storage|energy storage|storage capability)\b/],
  ['advanced_water_systems', /\b(advanced water|water systems?|water technology)\b/], ['precision_agriculture', /\b(precision ag\w*)\b/],
  ['research_commercialization', /\b(research commerciali[sz]ation|commerciali[sz]\w*)\b/], ['advanced_logistics', /\badvanced logistics\b/]
];
const V105_PROJECT_WORDS: Array<[string, RegExp]> = [['data_center', /\bdata ?cent(er|re)s?\b/], ['research_campus', /\bresearch campus\b/], ['tech_innovation_park', /\btech(nology)? park\b/], ['renewable_grid', /\brenewable grid\b/], ['hydro_expansion', /\bhydro\b/], ['desalination_plant', /\bdesal\w*/], ['water_pipeline', /\bpipeline\b/], ['freight_rail_upgrade', /\b(freight rail|rail line)\b/], ['subsea_cable_hub', /\b(subsea|cable)\b/], ['advanced_manufacturing', /\bmanufacturing precinct\b/]];

export function detectCapabilityQuery(raw: string, gw: GIWorld): CapabilityQuery | null {
  const v = gw.national?.innovation; if (!v) return null;
  const q = ` ${String(raw || '').toLowerCase().replace(/[’']/g, "'").replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const cap = V105_NAME_WORDS.find(([, re]) => re.test(q))?.[0] || null;
  const damageQ = /\bwhat happens if\b.{0,50}\b(damaged|destroyed|lost|cancel\w*|closes?)\b/.test(q) && V105_PROJECT_WORDS.some(([, re]) => re.test(q));
  const explicit = Boolean(cap) || /\bcapabilit(y|ies)\b/.test(q) || damageQ;
  if (!explicit) return null;
  const regionId = nsRegionInText(q);
  const focus = cap || (Object.values(v.state.capabilities).filter(c => c.maturity !== 'unavailable').sort((a, b) => CAPABILITY_MATURITY_RANK[b.maturity] - CAPABILITY_MATURITY_RANK[a.maturity] || b.readiness.composite - a.readiness.composite)[0]?.id ?? null);
  const mk = (topic: CapabilityQueryTopic, extra: Partial<CapabilityQuery> = {}): CapabilityQuery => ({ topic, capability: focus, regionId, projectType: null, ...extra });
  if (/\bwhich capabilit(y|ies) (is|are) (closest|nearest)\b|\bclosest to emerg\w*/.test(q)) return mk('closest');
  if (/\bwhich capabilit(y|ies) best (supports?|fits?)\b|\bbest supports? my strategy\b/.test(q)) return mk('best_for_strategy');
  if (/\bwhy (don'?t|do not|can'?t) (i|we) have\b|\bwhy (is|isn'?t) .{0,30}(not yet|unavailable|blocked)\b/.test(q) && cap) return mk('why_not_yet');
  if (/\bwhat do (i|we) need (for|to get)\b|\bwhat would it take\b|\bhow do (i|we) get\b/.test(q)) return mk('what_needed');
  if (/\bwhy did .{1,40}\b(become|go|turn) operational\b|\bwhy is .{1,40} operational\b/.test(q)) return mk('why_operational');
  if (/\bwhich regions? (are )?(driving|drive|lead\w*|power\w*)\b/.test(q)) return mk('driving_regions');
  if (/\bhow (can|do) (i|we) spread\b|\bspread (this|it|the) capability\b|\bspread .{0,30} to\b/.test(q)) return mk('spread_to');
  if (/\bwhat happens if\b.{0,50}\b(damaged|destroyed|lost|cancel\w*|closes?)\b/.test(q)) return mk('damage_what_if', { projectType: V105_PROJECT_WORDS.find(([, re]) => re.test(q))?.[0] || null });
  if (/\bwhy is .{0,40}\b(weakening|declining|struggling)\b/.test(q)) return mk('why_weakening');
  if (/\bwhat did (i|we) build that (enabled|made)\b|\bwhat enabled\b/.test(q)) return mk('what_enabled');
  return mk('overview');
}

export function composeCapabilityAnswer(query: CapabilityQuery, gw: GIWorld): GIComposePart & { shape: GIAnswerShape } {
  const v = gw.national!.innovation!; const s = v.state; const sections: GIAnswerSection[] = [];
  const say = (id: string, heading: string | null, claims: Array<GIClaim | null | false | '' | undefined>) => { const cs = claims.filter(Boolean) as GIClaim[]; if (cs.length) sections.push({ id, heading, claims: cs }); };
  const C = (t: string, k: LRClaim) => nsClaim(t, k);
  const id = query.capability; const c = id ? s.capabilities[id] : null; const def = id ? CAPABILITY_DEF_BY_ID[id] : null;
  const dimLine = (x: EmergingCapabilityState) => (Object.keys(CAPABILITY_DEF_BY_ID[x.id].readinessWeights) as CapabilityDimension[]).map(d => `${CAPABILITY_DIM_LABEL[d]} ${v105Band((x.readiness as any)[d]).toLowerCase()}`).join(', ');
  let title = 'Innovation & capabilities'; let shape: GIAnswerShape = 'explanation';
  switch (query.topic) {
    case 'why_not_yet': case 'what_needed': {
      if (!c || !def) break; title = query.topic === 'why_not_yet' ? `Why don't you have ${def.label} yet?` : `What would it take to get ${def.label}?`; shape = 'diagnosis';
      const plan = capabilityPathPlan(s, c.id, v.inputs.projects);
      say('f', 'Fact', [C(`${def.label} is ${CAPABILITY_MATURITY_LABEL[c.maturity].toLowerCase()} (knowledge: ${CAPABILITY_KNOWLEDGE_LABEL[c.knowledge].toLowerCase()}).`, 'fact'), ...c.evidence.slice(0, 2).map(e => C(`${e.label}${e.regionId ? ` (${e.regionId})` : ''} contributes.`, 'fact'))]);
      say('c', 'Calculated', [plan.strong.length ? C(`Already strong: ${plan.strong.join(', ')}.`, 'calculated') : null, plan.improve.length ? C(`Needs improvement: ${plan.improve.join(', ')}.`, 'calculated') : null, plan.blocking.length ? C(`Blocking: ${plan.blocking.join('; ')}.`, 'calculated') : null]);
      say('i', 'Inference', [C(CAPABILITY_MATURITY_RANK[c.maturity] >= 3 && query.topic === 'why_not_yet' ? `You already have it — ${def.label} is ${CAPABILITY_MATURITY_LABEL[c.maturity].toLowerCase()}.${c.nextStep ? ` Next (${CAPABILITY_MATURITY_LABEL[c.nextStep.maturity].toLowerCase()}): ${c.nextStep.missing.join('; ') || 'sustain current conditions'}.` : ''}` : c.mainBlocker ? `${c.mainBlocker} — that is the main barrier.` : c.nextStep ? `Next step (${CAPABILITY_MATURITY_LABEL[c.nextStep.maturity].toLowerCase()}) needs: ${c.nextStep.missing.join('; ') || 'more time at the current level'}.` : 'Nothing is blocking it.', 'inference')]);
      if (plan.options.length) say('p', 'Projection', [C(`Existing projects that would likely help: ${plan.options.join(', ')} (normal funding actions; readiness is derived from the whole economy, not a checklist).`, 'projection')]);
      break;
    }
    case 'closest': {
      title = 'Which capability is closest to emerging?'; shape = 'status';
      const cands = Object.values(s.capabilities).filter(x => x.maturity === 'unavailable').sort((a, b) => a.requirements.filter(r => r.met === 'blocking').length - b.requirements.filter(r => r.met === 'blocking').length || b.readiness.composite - a.readiness.composite);
      const top = cands[0];
      if (!top) { say('f', 'Fact', [C('Every capability has already emerged.', 'fact')]); break; }
      say('c', 'Calculated', cands.slice(0, 3).map(x => C(`${CAPABILITY_DEF_BY_ID[x.id].label}: readiness ${v105Band(x.readiness.composite).toLowerCase()}, ${x.requirements.filter(r => r.met === 'blocking').length} blocking requirement(s).`, 'calculated')));
      say('i', 'Inference', [C(`${CAPABILITY_DEF_BY_ID[top.id].label} is closest${top.mainBlocker ? ` — ${top.mainBlocker.toLowerCase()}` : ''}.`, 'inference')]);
      break;
    }
    case 'why_operational': case 'what_enabled': {
      if (!c || !def) break; title = query.topic === 'why_operational' ? `Why did ${def.label} become operational?` : `What enabled ${def.label}?`; shape = 'explanation';
      say('f', 'Fact', [C(`Origin: ${c.originRegionIds.join(' + ') || '—'} · status ${CAPABILITY_MATURITY_LABEL[c.maturity].toLowerCase()}${c.operationalTurn !== null ? ` (operational since round ${c.operationalTurn})` : ''}.`, 'fact'),
        c.enablingProjectIds.length ? C(`Enabling projects: ${c.enablingProjectIds.map(pid => v.inputs.projects.find(p => p.id === pid)?.title || pid).slice(0, 4).join(', ')}.`, 'fact') : null,
        c.enablingMegaprojectIds.length ? C(`National programs: ${c.enablingMegaprojectIds.map(pid => MEGAPROJECT_DEF_BY_KIND[pid.replace(/^mp_/, '') as MegaprojectKind]?.title || pid).join(', ')}.`, 'fact') : null]);
      say('c', 'Calculated', [C(`Readiness: ${dimLine(c)}.`, 'calculated'), C(`Strongest evidence: ${c.evidence.slice(0, 4).map(e => `${e.label}${e.regionId ? ` (${e.regionId})` : ''}`).join(' + ')}.`, 'calculated')]);
      say('i', 'Inference', [C(`${def.label} exists because of the country you built — ${def.description}`, 'inference')]);
      break;
    }
    case 'driving_regions': {
      if (!c || !def) break; title = `Which regions drive ${def.label}?`; shape = 'explanation';
      say('f', 'Fact', [C(`Origin: ${c.originRegionIds.join(' + ') || '—'}.`, 'fact'), ...c.adoption.filter(a => a.level !== 'none').map(a => C(`${a.regionId}: ${a.level} (local readiness ${v105Band(a.readiness).toLowerCase()}).`, 'fact'))]);
      say('i', 'Inference', [C(c.adoption.some(a => a.level === 'operational') ? `${c.adoption.filter(a => a.level === 'operational').map(a => a.regionId).join(', ')} operate it today.` : 'No region operates it yet.', 'inference')]);
      break;
    }
    case 'spread_to': {
      if (!c || !def) break; const r = query.regionId || 'QLD'; const a = c.adoption.find(x => x.regionId === r);
      title = `How can ${def.label} spread to ${REGIONS[r]?.name || r}?`; shape = 'plan';
      say('f', 'Fact', [C(`${r} adoption: ${a?.level || 'none'} · local readiness ${v105Band(a?.readiness || 0).toLowerCase()} · absorptive capacity ${v105Band(a?.absorptive || 0).toLowerCase()}.`, 'fact')]);
      say('c', 'Calculated', [C(`Adoption needs national maturity ≥ demonstrated, local absorptive capacity ≥ ${V105_THRESHOLDS.absorptiveMin} and local readiness ≥ ${V105_THRESHOLDS.adoptOperational} to operate.`, 'calculated')]);
      say('i', 'Inference', [C(a?.blocker ? `Main local barrier: ${a.blocker}. Diffusion does not happen automatically — ${r} needs the industry and connectivity to absorb it.` : `${r} can absorb it; adoption advances one step per turn while conditions hold.`, 'inference')]);
      say('p', 'Projection', [C('Digital and research connectivity speeds diffusion: national knowledge reaches a region in proportion to its digital links.', 'projection')]);
      break;
    }
    case 'damage_what_if': {
      const type = query.projectType || 'data_center'; const hit = v.inputs.projects.filter(p => p.projectType === type && (p.status === 'active' || p.status === 'upgraded'));
      title = `What if the ${type.replace(/_/g, ' ')} ${hit.length > 1 ? 'assets are' : 'is'} damaged?`; shape = 'simulation';
      if (!hit.length) { say('f', 'Fact', [C(`No active ${type.replace(/_/g, ' ')} exists right now.`, 'fact')]); break; }
      const proj = innovationWhatIfProjects(v.inputs, v.ctx, Object.fromEntries(hit.map(p => [p.id, 'damaged'])), v.persisted, s);
      say('f', 'Fact', [C(`Affected: ${hit.map(p => p.title).join(', ')}.`, 'fact')]);
      say('p', 'Projection', proj.lines.map(l => C(l, 'projection')).concat([C('Knowledge would be retained; only operational capacity would weaken, and maturity falls only after sustained damage.', 'projection')]));
      break;
    }
    case 'best_for_strategy': {
      title = 'Which capability best supports your strategy?'; shape = 'recommendation';
      const text = [v.strategy?.label || '', ...(v.strategy?.goals || []).map(g => g.label)].join(' ');
      const implied = V104_STRATEGY_WORDS.filter(([, re]) => re.test(text)).map(([d]) => d);
      const ranked = Object.values(s.capabilities).map(x => ({ x, fit: CAPABILITY_DEF_BY_ID[x.id].directions.filter(d => implied.includes(d)).length, rel: { LOW: 0, MODERATE: 1, HIGH: 2 }[x.relevance] })).sort((a, b) => b.fit - a.fit || b.rel - a.rel || b.x.readiness.composite - a.x.readiness.composite);
      say('f', 'Fact', [C(v.strategy ? `Your strategy: ${v.strategy.label}.` : 'You have no active strategy; ranking by national relevance.', 'fact')]);
      say('c', 'Calculated', ranked.slice(0, 3).map(r => C(`${CAPABILITY_DEF_BY_ID[r.x.id].label}: ${CAPABILITY_MATURITY_LABEL[r.x.maturity].toLowerCase()}, relevance ${r.x.relevance.toLowerCase()}${r.x.relevanceWhy.length ? ` (${r.x.relevanceWhy[0]})` : ''}.`, 'calculated')));
      say('i', 'Inference', [C(`${CAPABILITY_DEF_BY_ID[ranked[0].x.id].label} fits best — relevance is advice, never a requirement; it does not force you to pursue it.`, 'inference')]);
      break;
    }
    case 'why_weakening': {
      if (!c || !def) break; title = `Why is ${def.label} weakening?`; shape = 'diagnosis';
      say('f', 'Fact', [C(`Maturity ${CAPABILITY_MATURITY_LABEL[c.maturity].toLowerCase()} · operational capacity ${c.operationalCapacity} · knowledge ${CAPABILITY_KNOWLEDGE_LABEL[c.knowledge].toLowerCase()}.`, 'fact')]);
      say('c', 'Calculated', c.bottlenecks.slice(0, 3).map(b => C(`${b.reason} (${b.severity}).`, 'calculated')));
      say('i', 'Inference', [C(c.momentum === 'weakening' || c.operationalCapacity === 'reduced' ? 'The country still knows how to do it; enabling conditions have deteriorated, so it cannot operate at full scale.' : `${def.label} is not weakening (${c.momentum}).`, 'inference')]);
      break;
    }
    case 'overview': default: {
      title = c && def ? def.label : 'Innovation & capabilities'; shape = 'status';
      if (c && def) {
        say('f', 'Fact', [C(`${CAPABILITY_MATURITY_LABEL[c.maturity]} · momentum ${c.momentum} · origin ${c.originRegionIds.join(' + ') || '—'}.`, 'fact')]);
        say('c', 'Calculated', [C(`Readiness: ${dimLine(c)}; demand ${v105Band(c.readiness.demand).toLowerCase()}.`, 'calculated')]);
        if (c.mainBlocker) say('i', 'Inference', [C(`Main blocker: ${c.mainBlocker}.`, 'inference')]);
      } else say('f', 'Fact', Object.values(s.capabilities).map(x => C(`${CAPABILITY_DEF_BY_ID[x.id].label}: ${CAPABILITY_MATURITY_LABEL[x.maturity].toLowerCase()}.`, 'fact')));
    }
  }
  if (!sections.length) say('none', null, [C('No capability matches that question yet.', 'fact')]);
  return { title, sections, buttons: [], shape };
}

// ---- V10.5 UI -----------------------------------------------------------------------------------------------------------
/** PLAY: one compact line, only when a capability is relevant (no tech tree, no raw numbers). */
export const EmergingCapabilityPlayLine: React.FC<{ state: InnovationCapabilitiesState | null; theme: any; onOpen: () => void; onAsk: (q: string) => void }> = ({ state, theme, onOpen, onAsk }) => {
  const line = innovationPlayLine(state); if (!line) return null;
  return (
    <section aria-label="Emerging capability" className={`${theme.card} ${theme.border} border rounded-lg px-3 py-2 text-xs flex flex-wrap items-center gap-2`} data-testid="ic-play-line">
      <span className="font-bold uppercase tracking-wide opacity-70">{line.status === 'Unavailable' ? 'Capability within reach' : 'Emerging capability'}</span>
      <button type="button" className="px-2 py-0.5 rounded border border-teal-500" onClick={onOpen}>{CAPABILITY_DEF_BY_ID[line.capabilityId].icon} {line.title}</button>
      <span>Readiness <b>{line.readiness}</b> · Status <b>{line.status}</b></span>
      {line.blocker && <span>Main blocker: <b>{line.blocker}</b></span>}
      <button type="button" className="underline opacity-80" onClick={() => onAsk(`What do I need for ${line.title}?`)}>What's needed?</button>
    </section>
  );
};

const V105_MAT_CLASS: Record<CapabilityMaturity, string> = { unavailable: 'opacity-60', emerging: 'text-sky-300', demonstrated: 'text-cyan-300', operational: 'text-emerald-300', scaled: 'text-teal-200', nationally_integrated: 'text-teal-100 font-bold' };
/** INTELLIGENCE › Innovation & Capabilities (9 views + detail + What-If). Bands, not raw scores. */
export const InnovationCenter: React.FC<{ view: InnovationWorldView; theme: any; onAsk: (q: string) => void }> = ({ view, theme, onAsk }) => {
  const tabs = ['overview', 'emerging', 'operational', 'nationally integrated', 'readiness', 'regional adoption', 'bottlenecks', 'capability dependencies', 'history'] as const;
  const [tab, setTab] = useState<typeof tabs[number]>('overview');
  const s = view.state; const caps = CAPABILITY_IDS.map(id => s.capabilities[id]);
  const [sel, setSel] = useState<EmergingCapabilityId>(caps.slice().sort((a, b) => CAPABILITY_MATURITY_RANK[b.maturity] - CAPABILITY_MATURITY_RANK[a.maturity] || b.readiness.composite - a.readiness.composite)[0]?.id || 'ai_compute_infrastructure');
  const [whatIf, setWhatIf] = useState<string[] | null>(null); const [proj, setProj] = useState('');
  const c = s.capabilities[sel]; const def = CAPABILITY_DEF_BY_ID[sel];
  const name = (x: EmergingCapabilityState) => `${CAPABILITY_DEF_BY_ID[x.id].icon} ${CAPABILITY_DEF_BY_ID[x.id].label}`;
  const row = (x: EmergingCapabilityState) => <div key={x.id}><button type="button" className="underline" onClick={() => setSel(x.id)}>{name(x)}</button> <b className={V105_MAT_CLASS[x.maturity]}>{CAPABILITY_MATURITY_LABEL[x.maturity]}</b> <span className="opacity-70">· {x.momentum}{x.operationalCapacity === 'reduced' ? ' · capacity reduced' : ''}</span></div>;
  const strongest = caps.slice().sort((a, b) => CAPABILITY_MATURITY_RANK[b.maturity] - CAPABILITY_MATURITY_RANK[a.maturity] || b.readiness.composite - a.readiness.composite)[0];
  const blockers = caps.flatMap(x => x.bottlenecks.filter(b => b.severity === 'blocking' || b.severity === 'major').map(b => b.reason)); const topBlock = blockers.sort((a, b) => blockers.filter(x => x === b).length - blockers.filter(x => x === a).length)[0];
  const candidates = view.inputs.projects.filter(p => p.status === 'unlocked' || p.status === 'under_construction' || p.status === 'damaged').slice(0, 40);
  return (
    <section aria-labelledby="ic-center-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} text-sm`} data-testid="ic-center">
      <h3 id="ic-center-h" className="font-bold">🔬 Innovation & Capabilities</h3>
      <div className="opacity-80 text-xs">Advanced capabilities appear when Australia develops the right combination of research, infrastructure, industry and national networks. There is no separate research tree.</div>
      <div className="flex flex-wrap gap-1 mt-2 text-xs" role="tablist">{tabs.map(t => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`px-1.5 py-0.5 rounded border ${tab === t ? 'border-teal-400 font-bold' : theme.border}`} data-testid={`ic-tab-${t.replace(/ /g, '-')}`}>{t}</button>)}</div>
      <div className="mt-2 text-xs space-y-1" data-testid="ic-center-body">
        {tab === 'overview' && <div data-testid="ic-overview">
          <div><span className="opacity-70">Operational+</span> {caps.filter(x => CAPABILITY_MATURITY_RANK[x.maturity] >= 3).map(x => CAPABILITY_DEF_BY_ID[x.id].label).join(', ') || '—'}</div>
          <div><span className="opacity-70">Emerging / demonstrated</span> {caps.filter(x => x.maturity === 'emerging' || x.maturity === 'demonstrated').map(x => CAPABILITY_DEF_BY_ID[x.id].label).join(', ') || '—'}</div>
          {strongest && strongest.maturity !== 'unavailable' && <div><span className="opacity-70">Strongest capability</span> <b>{CAPABILITY_DEF_BY_ID[strongest.id].label}</b></div>}
          {topBlock && <div><span className="opacity-70">Biggest innovation blocker</span> <b>{topBlock}</b></div>}
          <div><span className="opacity-70">Leading research region</span> <b>{s.leadingResearchRegion || '—'}</b> · <span className="opacity-70">Leading adoption region</span> <b>{s.leadingAdoptionRegion || '—'}</b></div>
        </div>}
        {tab === 'emerging' && (caps.some(x => x.maturity === 'emerging' || x.maturity === 'demonstrated' || (x.maturity === 'unavailable' && x.requirements.every(r => r.met !== 'blocking'))) ? (caps.filter(x => x.maturity === 'emerging' || x.maturity === 'demonstrated').map(row).concat(caps.filter(x => x.maturity === 'unavailable' && x.requirements.every(r => r.met !== 'blocking')).map(x => <div key={`n_${x.id}`} className="opacity-70">{name(x)} — foundations aligning</div>)) as any) : <div className="opacity-70">No capability is emerging yet — see Bottlenecks for what is missing.</div>)}
        {tab === 'operational' && (caps.some(x => x.maturity === 'operational' || x.maturity === 'scaled') ? (caps.filter(x => x.maturity === 'operational' || x.maturity === 'scaled').map(row) as any) : <div className="opacity-70">No operational capability yet.</div>)}
        {tab === 'nationally integrated' && (caps.filter(x => x.maturity === 'nationally_integrated').map(row).concat(caps.some(x => x.maturity === 'nationally_integrated') ? [] : [<div key="none" className="opacity-70">None yet — integration needs adoption in three regions on an integrated network.</div>]) as any)}
        {tab === 'readiness' && caps.map(x => <div key={x.id}>{name(x)}: {(Object.keys(CAPABILITY_DEF_BY_ID[x.id].readinessWeights) as CapabilityDimension[]).map(d => `${CAPABILITY_DIM_LABEL[d]} ${v105Band((x.readiness as any)[d])}`).join(' · ')} · Demand {v105Band(x.readiness.demand)} · Relevance {x.relevance}</div>)}
        {tab === 'regional adoption' && <div data-testid="ic-adoption">{caps.filter(x => x.adoption.some(a => a.level !== 'none') || x.maturity !== 'unavailable').map(x => <div key={x.id}>{name(x)}: {x.adoption.filter(a => a.level !== 'none').map(a => `${a.regionId} ${a.level}`).join(' · ') || 'no region yet'}{x.originRegionIds.length ? ` (origin ${x.originRegionIds.join(' + ')})` : ''}</div>)}{caps.every(x => x.maturity === 'unavailable') && <div className="opacity-70">No capability has emerged yet.</div>}</div>}
        {tab === 'bottlenecks' && caps.map(x => <div key={x.id}>{name(x)}: {x.bottlenecks.slice(0, 2).map(b => `${b.reason} (${b.severity})`).join(' · ') || 'no bottleneck'}</div>)}
        {tab === 'capability dependencies' && caps.map(x => <div key={x.id}>{name(x)}: depends on {CAPABILITY_DEF_BY_ID[x.id].relevantNetworks.join(', ')} networks + {CAPABILITY_DEF_BY_ID[x.id].relevantSectors.join(', ')}{CAPABILITY_DEF_BY_ID[x.id].supportingEvidence.filter(r => r.src.s === 'cap').map(r => ` · supported by ${CAPABILITY_DEF_BY_ID[(r.src as any).id as EmergingCapabilityId].label} (bounded)`).join('')} · creates: {CAPABILITY_DEF_BY_ID[x.id].tradeoffs.join('; ')}</div>)}
        {tab === 'history' && <div data-testid="ic-history">{(view.persisted?.history || []).length ? [...view.persisted!.history].reverse().slice(0, 15).map(h => <div key={h.id}>R{h.turn}: {h.summary}</div>) : <div className="opacity-70">No capability milestones yet. History begins when it happens — never reconstructed.</div>}</div>}
      </div>
      <div className="mt-2 p-2 rounded border border-teal-700/40 text-xs" data-testid="ic-detail">
        <div className="flex flex-wrap items-center gap-2"><b>{def.icon} {def.label.toUpperCase()}</b>
          <select aria-label="Capability" className="bg-transparent border rounded px-1" value={sel} onChange={e => { setSel(e.target.value as EmergingCapabilityId); setWhatIf(null); }} data-testid="ic-select">{CAPABILITY_IDS.map(x => <option key={x} value={x}>{CAPABILITY_DEF_BY_ID[x].label}</option>)}</select></div>
        <div>Maturity <b className={V105_MAT_CLASS[c.maturity]}>{CAPABILITY_MATURITY_LABEL[c.maturity]}</b> · Momentum <b>{c.momentum}</b> · Knowledge <b>{CAPABILITY_KNOWLEDGE_LABEL[c.knowledge]}</b>{CAPABILITY_MATURITY_RANK[c.maturity] >= 3 ? <> · Operational capacity <b>{c.operationalCapacity}</b></> : null}</div>
        <div>{(Object.keys(def.readinessWeights) as CapabilityDimension[]).map(d => <span key={d} className="mr-2">{CAPABILITY_DIM_LABEL[d]} <b>{v105Band((c.readiness as any)[d]).toUpperCase()}</b></span>)}<span>Demand <b>{v105Band(c.readiness.demand).toUpperCase()}</b></span></div>
        <div>Origin <b>{c.originRegionIds.join(' • ') || '—'}</b>{c.mainBlocker ? <> · Main blocker <b>{c.mainBlocker}</b></> : null}</div>
        {c.nextStep && <div className="opacity-80">Next: {CAPABILITY_MATURITY_LABEL[c.nextStep.maturity]} — {c.nextStep.missing.join('; ') || 'sustain current conditions'}</div>}
        {c.effects.length > 0 && <div className="opacity-80">Can affect: {c.effects.map(e => `${e.label}${e.dependency ? ' (new dependency)' : ''}`).join(' · ')}</div>}
        <div className="opacity-70">{def.description}</div>
        <div className="flex flex-wrap items-center gap-1 mt-1">
          <select aria-label="Project" className="bg-transparent border rounded px-1 max-w-[14rem]" value={proj} onChange={e => setProj(e.target.value)} data-testid="ic-whatif-project"><option value="">What if this project were active…</option>{candidates.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
          <button type="button" className={`px-2 py-0.5 rounded border ${theme.border}`} disabled={!proj} data-testid="ic-whatif-run" onClick={() => { const r = innovationWhatIfProjects(view.inputs, view.ctx, { [proj]: 'active' }, view.persisted, s); setWhatIf(['WHAT IF (isolated projection — nothing changes):', ...r.lines]); }}>Project</button>
          <button type="button" className={`px-2 py-0.5 rounded border ${theme.border}`} data-testid="ic-path-run" onClick={() => { const pl = capabilityPathPlan(s, sel, view.inputs.projects); setWhatIf([`WHAT WOULD IT TAKE — ${def.label}`, `Already strong: ${pl.strong.map(x => `✓ ${x}`).join(' ') || '—'}`, `Needs improvement: ${pl.improve.map(x => `△ ${x}`).join(' ') || '—'}`, `Blocking: ${pl.blocking.map(x => `✕ ${x}`).join(' ') || '—'}`, pl.options.length ? `Existing options: ${pl.options.join(', ')}` : 'Readiness is derived from the whole economy — not a checklist.']); }}>What would it take?</button>
        </div>
        {whatIf && <div className="mt-1 p-2 rounded bg-slate-900/50" data-testid="ic-whatif">{whatIf.map((l, k) => <div key={k}>{l}</div>)}</div>}
      </div>
      <div className="flex flex-wrap gap-2 mt-2 text-xs">{[`Why don't I have ${def.label} yet?`, 'Which capability is closest to emerging?', 'Which capability best supports my strategy?', `What did I build that enabled ${def.label}?`].map(q => <button key={q} type="button" className="underline" onClick={() => onAsk(q)}>{q}</button>)}</div>
    </section>
  );
};

/** LAB › V10.5 Innovation & Capabilities Inspector (15 views). Observes only; raw readiness numbers live here. */
export const InnovationInspector: React.FC<{ state: InnovationCapabilitiesState | null; persisted: InnovationPersisted | null; theme: any; enabled: boolean; modifiers: CapabilityModifiers; diag: { recomputes: number; lastReason: string; lastMs: number; eventsEmitted: number } }> = ({ state, persisted, theme, enabled, modifiers, diag }) => {
  const [open, setOpen] = useState(false); const [tab, setTab] = useState('catalog'); const [busy, setBusy] = useState(false); const [tests, setTests] = useState<V9SelfTestResult[] | null>(null);
  const tabs = ['catalog', 'readiness', 'hard requirements', 'evidence', 'regional adoption', 'maturity', 'effects', 'bottlenecks', 'national direction integration', 'content unlocks', 'world reaction', 'history', 'recompute reason', 'performance', 'self tests'];
  const s = state; const issues = s ? validateEmergingCapabilitiesState(s, persisted) : [];
  const runTests = () => { if (busy) return; setBusy(true); try { setTests(/* V10.1 (SECTION 20BK): isolated from the live match */ runIsolatedSuite(() => gameSelfTests.runV105InnovationCapabilitiesSelfTests())); } catch (err) { console.error('[V10.5 self-tests]', err); } finally { setBusy(false); } };
  const caps = s ? CAPABILITY_IDS.map(id => s.capabilities[id]) : [];
  return (
    <section aria-labelledby="ic-lab-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs`} data-testid="ic-inspector">
      <div className="flex items-center justify-between"><h3 id="ic-lab-h" className="font-bold text-sm">🔬 V10.5 Innovation & Capabilities Inspector</h3><button type="button" className="underline" onClick={() => setOpen(o => !o)} data-testid="ic-inspector-toggle">{open ? 'Hide' : 'Inspect'}</button></div>
      <div className="opacity-80">{enabled ? (s ? `rev ${s.revision} · ${caps.filter(c => c.maturity !== 'unavailable').length}/${CAPABILITY_IDS.length} emerged · validation ${issues.length ? `${issues.length} issue(s)` : 'OK'}` : 'not computed yet') : 'Innovation & Capabilities is OFF (V10.0–V10.4 continue unchanged)'}</div>
      {open && (
        <div className="mt-2">
          <div className="flex flex-wrap gap-1">{tabs.map(t => <button key={t} type="button" onClick={() => setTab(t)} className={`px-1.5 py-0.5 rounded border ${tab === t ? 'border-teal-400 font-bold' : theme.border}`} data-testid={`ic-lab-tab-${t.replace(/ /g, '-')}`}>{t}</button>)}</div>
          <div className="mt-2 max-h-72 overflow-auto font-mono" data-testid="ic-inspector-body">
            {tab === 'catalog' && CAPABILITY_DEFINITIONS.map(d => <div key={d.id}>{d.id} [{d.category}] weights {JSON.stringify(d.readinessWeights)} · thresholds {JSON.stringify(d.maturityThresholds)} · {d.supportingEvidence.length} evidence rules · content {d.contentTags.join('/')}</div>)}
            {tab === 'readiness' && caps.map(c => <div key={c.id}><b>{c.id}</b> composite {c.readiness.composite} = K{c.readiness.knowledge} I{c.readiness.infrastructure} D{c.readiness.industry} N{c.readiness.network} S{c.readiness.supply} R{c.readiness.resilience} (demand {c.readiness.demand}, relevance {c.relevance})</div>)}
            {tab === 'hard requirements' && caps.map(c => <div key={c.id}><b>{c.id}</b>: {c.requirements.map(r => `${r.label} ${r.value} (emerge ${r.emerge} / operate ${r.operate}${r.regionId ? ` @${r.regionId}` : ''}) → ${r.met.toUpperCase()}`).join(' | ')}</div>)}
            {tab === 'evidence' && caps.map(c => <div key={c.id}><b>{c.id}</b>: {c.evidence.slice(0, 8).map(e => `+ ${e.label}${e.regionId ? ` ${e.regionId}` : ''} [${e.dim}] ${e.contribution}`).join(' ')}</div>)}
            {tab === 'regional adoption' && caps.map(c => <div key={c.id}><b>{c.id}</b>: {c.adoption.map(a => `${a.regionId}:${a.level}(r${a.readiness}/abs${a.absorptive}${a.blocker ? `/${a.blocker}` : ''})`).join(' ')}</div>)}
            {tab === 'maturity' && caps.map(c => { const m = persisted?.current.caps[c.id]; return <div key={c.id}><b>{c.id}</b> {c.maturity} (qualifies {c.qualifiesFor}) · knowledge {c.knowledge} · held {m?.held ?? 0} qualify {m?.qualify ?? 0} fail {m?.fail ?? 0} weakening {String(m?.weakening)} · prev {c.previousMaturity || '—'} · emerged R{c.emergedTurn ?? '—'} operational R{c.operationalTurn ?? '—'}</div>; })}
            {tab === 'effects' && <>{caps.map(c => <div key={c.id}><b>{c.id}</b>: {c.effects.map(e => `${e.kind}:${e.target || '—'} ${e.magnitude} @${e.regionIds.join(',') || '—'}${e.dependency ? ' (dependency)' : ''}`).join(' | ') || 'none'}</div>)}<div>applied V10.0 modifiers {JSON.stringify(modifiers.national)} · V10.1 {JSON.stringify(modifiers.industries)}</div></>}
            {tab === 'bottlenecks' && caps.map(c => <div key={c.id}><b>{c.id}</b>: {c.bottlenecks.map(b => `[${b.severity}] ${b.dimension}: ${b.reason}`).join(' | ') || 'none'}</div>)}
            {tab === 'national direction integration' && <div>evidence handed to V10.4 (from the persisted snapshot): {JSON.stringify(innovationDirectionEvidenceFromPersisted(persisted))} · V10.4 → V10.5 is relevance only (no readiness feedback)</div>}
            {tab === 'content unlocks' && <>{[...CONTRACT_TEMPLATE_REGISTRY, ...DILEMMA_TEMPLATE_REGISTRY].filter(t => JSON.stringify(t.requires).includes('"k":"capability"')).map(t => <div key={t.id}>{t.id} ({t.kind}) needs {t.requires.filter(q => q.k === 'capability').map(q => `${(q as any).capability} ≥ ${(q as any).min}${(q as any).regional ? ' (regional)' : ''}`).join(', ')}</div>)}<div>snapshot {JSON.stringify(innovationContentSnapshot(s))}</div></>}
            {tab === 'world reaction' && <div>events emitted {diag.eventsEmitted} · kinds: capability_emerged, demonstrated, became_operational, scaled, nationally_integrated, adoption_expanded, operational_capacity_declined (maturity/adoption transitions only)</div>}
            {tab === 'history' && ((persisted?.history || []).length ? persisted!.history.map(h => <div key={h.id}>{h.id} R{h.turn} {h.capabilityId} {h.kind} [{h.regionIds.join(',')}]: {h.summary}</div>) : <div>No history (none invented for older saves).</div>)}
            {tab === 'recompute reason' && <div>recomputes {diag.recomputes} · last reason: {diag.lastReason} · input hash {persisted?.inputHash || '—'} · domain-hash keyed; maturity advances once per turn from the previous snapshot</div>}
            {tab === 'performance' && <div>last {diag.lastMs} ms · state compute {s?.computeMs ?? '—'} ms · passes {s?.passes ?? 0} (max {V105_THRESHOLDS.maxPasses}) · bounds {JSON.stringify(V105_LIMITS)}</div>}
            {tab === 'self tests' && <div><button type="button" className={`px-2 py-1 rounded border ${theme.border}`} onClick={runTests} disabled={busy} data-testid="ic-run-tests">{busy ? 'Running…' : 'Run V10.5 self-tests'}</button>
              {tests && <div data-testid="ic-test-results">{tests.filter(t => t.passed).length}/{tests.length} passed{tests.filter(t => !t.passed).map(t => <div key={t.id} className="text-rose-300">{t.id}: {t.detail}</div>)}</div>}</div>}
            {issues.map(x => <div key={x} className="text-rose-300">{x}</div>)}
          </div>
        </div>
      )}
    </section>
  );
};

