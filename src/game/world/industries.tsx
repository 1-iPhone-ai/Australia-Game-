// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import { REGIONAL_RESOURCES, REGIONS } from '../data/regions-challenges-goods';
import { type V9SelfTestResult } from '../screens/play-experience';
import { type GIAnswerSection, type GIAnswerShape, type GIClaim, type GIComposePart, type GIWorld } from '../advice/game-intelligence-2';
import { type StrategicWorldEvent, SWR_SC_KINDS, type SWRKind } from './world-reactions';
import { type LivingRegionsState, LR_PROJECT_PROFILE, type LRClaim, type LRSector } from './living-regions';
import {
  computeNationalSystems, NATIONAL_CONDITION_LABEL, NATIONAL_NETWORK_LABEL, NATIONAL_NETWORKS, NATIONAL_STATUS_FACTOR, type NationalNetworkCondition,
  nationalNetworkInText, type NationalNetworkKind, type NationalSystemsInputs, type NationalSystemsPersisted, type NationalSystemsState, NS_COND_RANK,
  nsClaim, nsFindPaths, nsProjectTypeInText, nsRegionInText, projectNationalImpact,
} from './national-systems';
import { runIsolatedSuite } from '../core/engine-integrity';
// </imports>
// ============================================================================
// SECTION 20T: V10.1 INDUSTRIES & SUPPLY CHAINS
// A strategic industrial DEPENDENCY layer (derived). It owns only: industrial supply/demand points, input
// dependencies, output capacity, shortages, surpluses and value-chain relationships. It never owns inventory,
// prices, contracts, infrastructure, regional condition (Living Regions) or routes (V10.0 National Systems).
// Values are game-abstraction points — never claims about real production volumes.
// ============================================================================

export type StrategicIndustryKind = 'mining' | 'agriculture' | 'energy' | 'manufacturing' | 'technology' | 'research' | 'tourism' | 'trade';
export type StrategicSupplyKind = 'minerals' | 'agricultural_goods' | 'energy' | 'manufactured_goods' | 'technology_capability' | 'research_capability' | 'tourism_capacity';
export type IndustryCondition = 'weak' | 'developing' | 'healthy' | 'strong' | 'booming' | 'constrained' | 'disrupted';
export type SupplyCondition = 'shortage' | 'tight' | 'balanced' | 'surplus' | 'abundant';
export type IndustryDiversityBand = 'highly_specialized' | 'specialized' | 'mixed' | 'diversified';
export type IndustrialResilience = 'exposed' | 'moderate' | 'robust';

export const STRATEGIC_INDUSTRIES: StrategicIndustryKind[] = ['energy', 'mining', 'agriculture', 'manufacturing', 'research', 'technology', 'tourism', 'trade'];
export const STRATEGIC_SUPPLIES: StrategicSupplyKind[] = ['energy', 'minerals', 'agricultural_goods', 'manufactured_goods', 'research_capability', 'technology_capability', 'tourism_capacity'];
export const INDUSTRY_LABEL: Record<StrategicIndustryKind, string> = { mining: 'Mining', agriculture: 'Agriculture', energy: 'Energy', manufacturing: 'Manufacturing', technology: 'Technology', research: 'Research', tourism: 'Tourism', trade: 'Trade' };
export const INDUSTRY_ICON: Record<StrategicIndustryKind, string> = { mining: '⛏', agriculture: '🌾', energy: '⚡', manufacturing: '🏭', technology: '💻', research: '🔬', tourism: '🏖', trade: '🚢' };
export const SUPPLY_LABEL: Record<StrategicSupplyKind, string> = { minerals: 'Minerals', agricultural_goods: 'Agricultural goods', energy: 'Energy', manufactured_goods: 'Manufactured goods', technology_capability: 'Technology capability', research_capability: 'Research capability', tourism_capacity: 'Tourism capacity' };
export const INDUSTRY_CONDITION_LABEL: Record<IndustryCondition, string> = { weak: 'Weak', developing: 'Developing', healthy: 'Healthy', strong: 'Strong', booming: 'Booming', constrained: 'Constrained', disrupted: 'Disrupted' };
export const INDUSTRY_CONDITION_ICON: Record<IndustryCondition, string> = { weak: '▫', developing: '▹', healthy: '✓', strong: '▲', booming: '⬆', constrained: '⚠', disrupted: '⛔' };
export const SUPPLY_CONDITION_LABEL: Record<SupplyCondition, string> = { shortage: 'Shortage', tight: 'Tight', balanced: 'Balanced', surplus: 'Surplus', abundant: 'Abundant' };
export const SUPPLY_CONDITION_ICON: Record<SupplyCondition, string> = { shortage: '⛔', tight: '⚠', balanced: '✓', surplus: '✚', abundant: '⬆' };
export const DIVERSITY_LABEL: Record<IndustryDiversityBand, string> = { highly_specialized: 'Highly specialized', specialized: 'Specialized', mixed: 'Mixed', diversified: 'Diversified' };

/** Hard bounds (termination + readability). */
export const V101_LIMITS = { history: 30, cooldowns: 80, maxPasses: 2, evidence: 6, eventCooldownTurns: 2, flows: 90, mapEdges: 12 } as const;
/** V10.0 corridor headroom (capacity points) → deliverable strategic supply points. */
export const V101_SUPPLY_PER_CAPACITY = 2;

export interface IndustryInputRequirement { supply: StrategicSupplyKind; importance: 'supporting' | 'important' | 'critical'; demandWeight: number }
export interface StrategicIndustryDefinition {
  id: StrategicIndustryKind; label: string; tier: 0 | 1 | 2 | 3;
  livingRegionSectors: LRSector[]; outputs: StrategicSupplyKind[]; inputRequirements: IndustryInputRequirement[];
  networkDependencies: Partial<Record<NationalNetworkKind, number>>; relevantInfrastructureTypes: string[]; relevantCanonicalResources: string[];
  regionalStrengthFactors: string[]; service?: boolean;
}

/**
 * Sidecar registry. Logistics / infrastructure / finance are ENABLERS (network access, capital relevance),
 * never consumed inputs. Chains stay short: source → transformation → advanced use.
 */
export const STRATEGIC_INDUSTRY_DEFINITIONS: Record<StrategicIndustryKind, StrategicIndustryDefinition> = {
  energy: { id: 'energy', label: 'Energy', tier: 0, livingRegionSectors: ['energy', 'renewables'], outputs: ['energy'], inputRequirements: [], networkDependencies: { energy: 1 },
    relevantInfrastructureTypes: ['renewable_grid', 'offshore_wind_farm', 'hydro_expansion', 'green_hydrogen_terminal'], relevantCanonicalResources: ['Natural Gas', 'Coal', 'Uranium', 'Hydropower'], regionalStrengthFactors: ['energy & renewables specialization', 'generation projects'] },
  mining: { id: 'mining', label: 'Mining', tier: 1, livingRegionSectors: ['mining'], outputs: ['minerals'], inputRequirements: [{ supply: 'energy', importance: 'supporting', demandWeight: 0.15 }], networkDependencies: { freight: 0.6, trade: 0.4 },
    relevantInfrastructureTypes: ['inland_rail_hub', 'freight_rail_upgrade', 'remote_logistics_base'], relevantCanonicalResources: ['Iron Ore', 'Gold', 'Coal', 'Opals', 'Uranium'], regionalStrengthFactors: ['mining specialization', 'mineral resource base', 'freight links'] },
  agriculture: { id: 'agriculture', label: 'Agriculture', tier: 1, livingRegionSectors: ['agriculture'], outputs: ['agricultural_goods'], inputRequirements: [], networkDependencies: { water: 0.55, freight: 0.45 },
    relevantInfrastructureTypes: ['water_pipeline', 'desalination_plant'], relevantCanonicalResources: ['Wheat', 'Dairy', 'Wool', 'Sugar Cane', 'Tropical Fruit', 'Wine', 'Seafood', 'Timber', 'Crocodile Leather'], regionalStrengthFactors: ['agriculture specialization', 'farm resource base', 'water security'] },
  manufacturing: { id: 'manufacturing', label: 'Manufacturing', tier: 2, livingRegionSectors: ['manufacturing'], outputs: ['manufactured_goods'],
    inputRequirements: [{ supply: 'minerals', importance: 'critical', demandWeight: 0.5 }, { supply: 'energy', importance: 'important', demandWeight: 0.3 }], networkDependencies: { freight: 0.4, energy: 0.35, trade: 0.25 },
    relevantInfrastructureTypes: ['advanced_manufacturing'], relevantCanonicalResources: [], regionalStrengthFactors: ['manufacturing specialization', 'industrial projects', 'development'] },
  research: { id: 'research', label: 'Research', tier: 2, livingRegionSectors: ['research'], outputs: ['research_capability'], inputRequirements: [{ supply: 'energy', importance: 'supporting', demandWeight: 0.15 }], networkDependencies: { digital: 0.7, energy: 0.3 },
    relevantInfrastructureTypes: ['research_campus', 'tech_innovation_park'], relevantCanonicalResources: ['Research Funds', 'Education'], regionalStrengthFactors: ['research specialization', 'research institutions', 'digital access'] },
  technology: { id: 'technology', label: 'Technology', tier: 3, livingRegionSectors: ['technology'], outputs: ['technology_capability'],
    inputRequirements: [{ supply: 'energy', importance: 'important', demandWeight: 0.3 }, { supply: 'research_capability', importance: 'important', demandWeight: 0.3 }], networkDependencies: { digital: 0.6, energy: 0.4 },
    relevantInfrastructureTypes: ['data_center', 'tech_innovation_park', 'subsea_cable_hub'], relevantCanonicalResources: [], regionalStrengthFactors: ['technology specialization', 'data & cable projects', 'research ecosystem'] },
  tourism: { id: 'tourism', label: 'Tourism', tier: 3, livingRegionSectors: ['tourism'], outputs: ['tourism_capacity'], inputRequirements: [], networkDependencies: { water: 0.35, energy: 0.25, freight: 0.4 },
    relevantInfrastructureTypes: ['tourism_precinct'], relevantCanonicalResources: ['Coral', 'Aboriginal Art', 'Wine'], regionalStrengthFactors: ['tourism identity', 'stability', 'travel accessibility'], service: true },
  trade: { id: 'trade', label: 'Trade', tier: 3, livingRegionSectors: ['trade', 'logistics'], outputs: [], inputRequirements: [], networkDependencies: { trade: 0.55, freight: 0.45 },
    relevantInfrastructureTypes: ['automated_port', 'port_expansion', 'freight_rail_upgrade'], relevantCanonicalResources: [], regionalStrengthFactors: ['trade & logistics specialization', 'ports', 'tradable output'], service: true }
};

/** Which V10.0 network carries each strategic supply between regions (services are not shipped). */
export const SUPPLY_TRANSPORT_NETWORK: Record<StrategicSupplyKind, NationalNetworkKind | null> = {
  minerals: 'freight', agricultural_goods: 'freight', energy: 'energy', manufactured_goods: 'freight', research_capability: 'digital', technology_capability: 'digital', tourism_capacity: null
};
/** Market bridge: which canonical market goods a national supply signal is about (pressure only, never a price). */
export const SUPPLY_MARKET_RESOURCES: Partial<Record<StrategicSupplyKind, string[]>> = {
  minerals: ['Iron Ore', 'Coal', 'Gold'], agricultural_goods: ['Wheat', 'Dairy', 'Wool'], energy: ['Natural Gas', 'Coal']
};

/** Infrastructure → industry capability (documented; NOT an income bonus — canonical project income is untouched). */
export const INDUSTRY_PROJECT_CAPABILITY: Record<string, Partial<Record<StrategicIndustryKind, number>>> = {
  advanced_manufacturing: { manufacturing: 16 }, research_campus: { research: 14 }, tech_innovation_park: { technology: 10, research: 6 }, data_center: { technology: 12 },
  subsea_cable_hub: { technology: 6 }, renewable_grid: { energy: 14 }, offshore_wind_farm: { energy: 12 }, hydro_expansion: { energy: 12 }, green_hydrogen_terminal: { energy: 8 },
  inland_rail_hub: { mining: 6 }, freight_rail_upgrade: { mining: 5, trade: 4 }, remote_logistics_base: { mining: 5 }, automated_port: { trade: 10 }, port_expansion: { trade: 8 },
  water_pipeline: { agriculture: 6 }, desalination_plant: { agriculture: 5 }, tourism_precinct: { tourism: 10 }
};

export interface IndustryEvidence { label: string; value: number; source: string }
export interface IndustryInputStatus { supply: StrategicSupplyKind; importance: IndustryInputRequirement['importance']; demand: number; supplied: number; availability: number }
export interface IndustryOutputStatus { supply: StrategicSupplyKind; amount: number }
export interface IndustryConstraint { kind: 'input_shortage' | 'freight_constraint' | 'energy_constraint' | 'water_constraint' | 'trade_constraint' | 'digital_constraint' | 'production_constraint'; input?: StrategicSupplyKind; network?: NationalNetworkKind; loss: number; text: string }
export interface IndustryState {
  industry: StrategicIndustryKind; strength: number; potentialOutput: number; inputAvailability: number; networkAccess: number; effectiveOutput: number; utilization: number;
  constraint: IndustryConstraint | null; condition: IndustryCondition; trend: 'declining' | 'weakening' | 'stable' | 'growing';
  inputs: IndustryInputStatus[]; outputs: IndustryOutputStatus[]; evidence: IndustryEvidence[]; potentialFactors: IndustryEvidence[];
}
export interface RegionalSupplyState { supply: StrategicSupplyKind; production: number; localDemand: number; localUse: number; availableSurplus: number; imported: number; exported: number; unmetDemand: number; condition: SupplyCondition }
export interface SupplyDependency {
  id: string; consumerRegionId: string; consumerIndustry: StrategicIndustryKind; providerRegionId: string; supply: StrategicSupplyKind; amount: number; share: number;
  importance: 'low' | 'moderate' | 'high' | 'critical'; shareBand: 'minor' | 'meaningful' | 'major' | 'dominant'; alternatives: string[]; fragile: boolean; path: string[]; network: NationalNetworkKind; reason: string;
}
export interface SupplyChainBottleneck {
  id: string; regionId: string; industry: StrategicIndustryKind; kind: IndustryConstraint['kind']; severity: 'minor' | 'meaningful' | 'major' | 'critical';
  input?: StrategicSupplyKind; reason: string; affectedOutputs: StrategicSupplyKind[]; affectedRegions: string[]; evidence: IndustryEvidence[];
}
export interface RegionalIndustryState {
  regionId: string; name: string; industries: Partial<Record<StrategicIndustryKind, IndustryState>>; suppliedBy: SupplyDependency[]; suppliesTo: SupplyDependency[];
  primaryIndustry: StrategicIndustryKind | null; primaryIndustrialConstraint: string | null; industrialDiversity: number; diversityBand: IndustryDiversityBand; resilience: IndustrialResilience; revision: number;
}
export interface SupplyFlow { supply: StrategicSupplyKind; fromRegionId: string; toRegionId: string; amount: number; path: string[]; network: NationalNetworkKind; strainedCorridor: boolean }
export interface NationalIndustrySummary {
  strongestIndustries: StrategicIndustryKind[]; constrainedIndustries: StrategicIndustryKind[]; shortages: StrategicSupplyKind[]; surpluses: StrategicSupplyKind[];
  criticalDependencies: string[]; diversityBand: IndustryDiversityBand; primaryIndustrialRisk: string | null; primaryIndustrialOpportunity: string | null;
  output: Partial<Record<StrategicIndustryKind, number>>; topProducer: Partial<Record<StrategicSupplyKind, string>>;
}
export type IndustryDerivedKind = 'industry_became_constrained' | 'industry_recovered' | 'supply_shortage_formed' | 'supply_shortage_resolved' | 'supply_surplus_formed'
  | 'critical_supply_dependency_formed' | 'critical_supply_dependency_reduced' | 'industrial_output_accelerated' | 'industrial_output_declined';
export interface IndustryDerivedEvent { id: string; turn: number; kind: IndustryDerivedKind; regionIds: string[]; industry: StrategicIndustryKind | null; supply: StrategicSupplyKind | null; subjectId: string; text: string; significance: 'meaningful' | 'major'; evidence: string[] }
export interface IndustryHistoryEntry {
  id: string; turn: number; kind: 'shortage_formed' | 'shortage_resolved' | 'dependency_became_critical' | 'dependency_reduced' | 'industry_became_constrained' | 'industry_recovered' | 'industry_became_dominant' | 'diversification_improved';
  regionId?: string; industry?: StrategicIndustryKind; supply?: StrategicSupplyKind; summary: string; sourceEventIds: string[];
}
export interface IndustriesPersisted {
  schemaVersion: '10.1'; revision: number; initializedTurn: number | null; lastUpdatedTurn: number;
  industryBands: Record<string, IndustryCondition>; supplyBands: Record<string, SupplyCondition>; criticalDeps: string[]; nationalOutput: Record<string, number>;
  cooldowns: Record<string, number>; history: IndustryHistoryEntry[]; inputHash: string;
}
export interface IndustriesSupplyChainsState {
  schemaVersion: '10.1'; revision: number; regions: Record<string, RegionalIndustryState>; supplies: Record<string, RegionalSupplyState[]>;
  flows: SupplyFlow[]; dependencies: SupplyDependency[]; bottlenecks: SupplyChainBottleneck[]; national: NationalIndustrySummary; history: IndustryHistoryEntry[];
  hashes: Record<string, string>; lastUpdatedTurn: number; computeMs: number;
}
export interface IndustriesInputs {
  turn: number;
  regions: Array<{ code: string; name: string; devScore: number; momentum: number; stability: number | null; sectors: Partial<Record<LRSector, number>> }>;
  projects: Array<{ id: string; title: string; regionId: string | null; projectType: string; status: string }>;
  /** V10.0 snapshot — the ONLY transport layer. Null ⇒ no interregional delivery (V10.1 never invents routes). */
  national: NationalSystemsState | null;
  modifiers?: Record<string, Partial<Record<StrategicIndustryKind, number>>>;
}

const scR = (x: number, d = 1) => { const f = Math.pow(10, d); return Math.round((Number.isFinite(x) ? x : 0) * f) / f; };
const scClamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, Number.isFinite(x) ? x : a));
const SC_IND_RANK: Record<IndustryCondition, number> = { disrupted: 0, constrained: 1, weak: 2, developing: 3, healthy: 4, strong: 5, booming: 6 };
const SC_SUP_RANK: Record<SupplyCondition, number> = { shortage: 0, tight: 1, balanced: 2, surplus: 3, abundant: 4 };
const SC_NET_ACCESS: Record<NationalNetworkCondition, number> = { surplus: 1, healthy: 1, strained: 0.92, bottlenecked: 0.78, critical: 0.6 };
const SC_EXPORT_FACTOR: Record<NationalNetworkCondition, number> = { surplus: 1, healthy: 1, strained: 0.85, bottlenecked: 0.6, critical: 0.35 };

export function createEmptyIndustriesPersisted(): IndustriesPersisted {
  return { schemaVersion: '10.1', revision: 0, initializedTurn: null, lastUpdatedTurn: 0, industryBands: {}, supplyBands: {}, criticalDeps: [], nationalOutput: {}, cooldowns: {}, history: [], inputHash: '' };
}

/** V10.0 transport API: routes over National Systems corridors with the headroom V10.0 leaves unused. */
export function nationalTransportRoutes(ns: NationalSystemsState, network: NationalNetworkKind, from: string, congestedFloor = 0.35): Array<{ to: string; hops: number; linkIds: string[]; path: string[] }> {
  const links = Object.values(ns.links).filter(l => l.network === network).sort((a, b) => a.id.localeCompare(b.id));
  const headroom: Record<string, number> = Object.fromEntries(links.map(l => [l.id, Math.max(0, l.effectiveCapacity - l.used, l.effectiveCapacity * congestedFloor)]));
  return nsFindPaths(from, links, headroom).map(p => ({ to: p.to, hops: p.hops, linkIds: p.linkIds, path: p.path }));
}

/** Compact, order-stable digest of everything V10.1 reads (own inputs + the V10.0 structure it rides on). */
export function industriesInputHash(i: IndustriesInputs): string {
  const ns = i.national;
  const nsDigest = ns ? [ns.inputHash, Object.values(ns.regions).map(r => NATIONAL_NETWORKS.map(n => r.networks[n].condition[0]).join('')).join(','), Object.values(ns.links).map(l => Math.round(Math.max(0, l.effectiveCapacity - l.used))).join(',')].join('|') : 'none';
  const raw = JSON.stringify([i.turn, i.regions.map(r => [r.code, Math.round(r.devScore), Math.round(r.momentum * 20), r.stability === null ? null : Math.round(r.stability / 5), Object.keys(r.sectors).sort().map(k => `${k}${Math.round((r.sectors as any)[k] / 2)}`)]),
    i.projects.map(p => `${p.id}:${p.regionId}:${p.projectType}:${p.status}`).sort(), i.modifiers || null, nsDigest]);
  let h = 2166136261;
  for (let k = 0; k < raw.length; k++) { h ^= raw.charCodeAt(k); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

export function scIndustryConditionFor(strength: number, ratio: number, prev?: IndustryCondition): IndustryCondition {
  const constrainedBy = (r: number) => (r < 0.55 ? 'disrupted' : r < 0.85 ? 'constrained' : null);
  const byStrength = (s: number): IndustryCondition => (s >= 80 ? 'booming' : s >= 60 ? 'strong' : s >= 40 ? 'healthy' : s >= 20 ? 'developing' : 'weak');
  let raw: IndustryCondition = constrainedBy(ratio) || byStrength(strength);
  if (!prev || prev === raw) return raw;
  // Hysteresis: entering/leaving a constrained band needs a clear margin (no 84% ↔ 86% flicker).
  const prevConstrained = prev === 'constrained' || prev === 'disrupted';
  if (prevConstrained && !constrainedBy(ratio)) return ratio >= 0.89 ? raw : prev;
  if (!prevConstrained && constrainedBy(ratio) && raw === 'constrained' && ratio >= 0.81) return prev;
  if (prev === 'disrupted' && raw === 'constrained' && ratio < 0.59) return prev;
  if (!prevConstrained && !constrainedBy(ratio)) { const alt = byStrength(strength + (SC_IND_RANK[prev] > SC_IND_RANK[raw] ? 3 : -3)); if (alt === prev) return prev; }
  return raw;
}
function scSupplyConditionFor(demand: number, supplied: number, leftover: number, production: number, prev?: SupplyCondition): SupplyCondition {
  const at = (m: number): SupplyCondition => {
    if (demand <= 0.5) return production >= 3 ? 'surplus' : 'balanced'; // no local consumer: an opportunity, not abundance
    const cov = supplied / demand;
    if (cov < 0.7 + m) return 'shortage';
    if (cov < 0.92 + m) return 'tight';
    if (leftover >= Math.max(8, demand * 0.5) * (1 + m)) return 'abundant';
    if (leftover >= Math.max(3, demand * 0.15) * (1 + m)) return 'surplus';
    return 'balanced';
  };
  const raw = at(0);
  if (!prev || prev === raw) return raw;
  // Move only if the band still holds with a margin in the direction of travel.
  const worse = SC_SUP_RANK[raw] < SC_SUP_RANK[prev];
  const confirm = at(worse ? -0.04 : 0.04);
  return Math.abs(SC_SUP_RANK[raw] - SC_SUP_RANK[prev]) >= 2 || confirm === raw ? raw : prev;
}

/**
 * Pure staged computation (terminates by construction): potentials & demands → energy → primary supply →
 * transformation → advanced/services. Each stage allocates local supply first, then deliverable imports over
 * V10.0 routes (headroom-limited, stable tie-breaks, ≤ V101_LIMITS.maxPasses passes).
 */
export function computeIndustriesSupplyChains(i: IndustriesInputs, prevIn?: IndustriesPersisted | null, opts: { emit?: boolean } = {}): { state: IndustriesSupplyChainsState; persisted: IndustriesPersisted; derived: IndustryDerivedEvent[] } {
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const prev = prevIn || null;
  const turn = Number(i.turn) || 0;
  const regionsIn = i.regions.filter(r => REGIONS[r.code]).sort((a, b) => a.code.localeCompare(b.code));
  const codes = regionsIn.map(r => r.code);
  const ns = i.national;
  // ---- 1) Industry strength & potential (derived from actual regional state; nothing hardcoded per region) ----
  type Work = { def: StrategicIndustryDefinition; strength: number; potential: number; factors: IndustryEvidence[]; access: number; accessWorst: { network: NationalNetworkKind; factor: number } | null; inputs: IndustryInputStatus[]; effective: number };
  const work: Record<string, Partial<Record<StrategicIndustryKind, Work>>> = {};
  regionsIn.forEach(r => {
    work[r.code] = {};
    const dev = scClamp(r.devScore, 0, 100), mom = scClamp(r.momentum, -1, 1);
    const resources = (REGIONAL_RESOURCES[r.code] || []);
    STRATEGIC_INDUSTRIES.forEach(k => {
      const def = STRATEGIC_INDUSTRY_DEFINITIONS[k];
      const sector = Math.max(0, ...def.livingRegionSectors.map(sc => scClamp(Number(r.sectors[sc]) || 0, 0, 100)));
      const factors: IndustryEvidence[] = [];
      const add = (label: string, value: number, source: string) => { if (Math.abs(value) >= 0.5) factors.push({ label, value: scR(value), source }); };
      add(`${def.label} specialization`, sector * 0.75, 'living_regions');
      const resBase = resources.filter(x => def.relevantCanonicalResources.includes(x)).length;
      add('Regional resource base', Math.min(12, resBase * 6), 'regional resources');
      if (sector > 0 || resBase > 0) add('Regional development', dev * 0.12, 'living_regions');
      if (sector > 0 && mom > 0) add('Growth momentum', mom * 8, 'living_regions');
      let infra = 0;
      i.projects.filter(p => p.regionId === r.code).sort((a, b) => a.id.localeCompare(b.id)).forEach(p => {
        const cap = INDUSTRY_PROJECT_CAPABILITY[p.projectType]?.[k]; const fac = NATIONAL_STATUS_FACTOR[p.status] ?? 0;
        if (cap && fac > 0 && infra < 28) { const v = Math.min(28 - infra, cap * fac); infra += v; add(`${p.title}${p.status === 'damaged' ? ' (damaged)' : ''}`, v, `project:${p.id}`); }
      });
      if (k === 'research') { const tech = scClamp(Number(r.sectors.technology) || 0, 0, 100); if (tech > 0 && sector > 0) add('Technology ecosystem (bounded)', Math.min(4, tech * 0.05), 'living_regions'); }
      if (def.service && r.stability !== null) add('Regional stability', (scClamp(r.stability, 0, 100) - 50) * 0.08, 'stability');
      if (k === 'energy') add('Base regional generation', 8 + dev * 0.1, 'baseline');
      const mod = Number(i.modifiers?.[r.code]?.[k]) || 0;
      if (mod) add('Scenario setting', mod, 'scenario');
      const strength = scR(scClamp(factors.reduce((a, x) => a + x.value, 0), 0, 100));
      if (strength < 5) return;
      const potential = scR(scClamp(strength * (0.85 + dev / 400), 0, 120));
      // Network access from the region's V10.0 conditions (weighted; bounded 0.6–1).
      let access = 1; let accessWorst: Work['accessWorst'] = null;
      const deps = Object.entries(def.networkDependencies) as Array<[NationalNetworkKind, number]>;
      if (ns?.regions[r.code] && deps.length) {
        const tot = deps.reduce((a, [, w]) => a + w, 0);
        access = scR(deps.reduce((a, [n, w]) => a + w * SC_NET_ACCESS[ns.regions[r.code].networks[n].condition], 0) / tot, 3);
        access = scR(1 - (1 - access) * 0.7, 3); // networks shape output; they rarely halt it
        deps.forEach(([n]) => { const f = SC_NET_ACCESS[ns.regions[r.code].networks[n].condition]; if (f < 1 && (!accessWorst || f < accessWorst.factor)) accessWorst = { network: n, factor: f }; });
      }
      work[r.code][k] = { def, strength, potential, factors: factors.slice(0, 10), access, accessWorst, inputs: def.inputRequirements.map(q => ({ supply: q.supply, importance: q.importance, demand: scR(potential * q.demandWeight * 0.6), supplied: 0, availability: 1 })), effective: 0 };
    });
  });

  // ---- 2) Supply ledger (abstract points; never inventory) ----
  type Ledger = { production: number; localDemand: number; localUse: number; imported: number; exported: number; exportable: number };
  const ledger: Record<string, Record<StrategicSupplyKind, Ledger>> = {};
  codes.forEach(c => { ledger[c] = {} as any; STRATEGIC_SUPPLIES.forEach(s => { ledger[c][s] = { production: 0, localDemand: 0, localUse: 0, imported: 0, exported: 0, exportable: 0 }; }); });
  codes.forEach(c => Object.values(work[c]).forEach(w => w!.inputs.forEach(inp => { ledger[c][inp.supply].localDemand = scR(ledger[c][inp.supply].localDemand + inp.demand); })));
  const headroom: Partial<Record<NationalNetworkKind, Record<string, number>>> = {};
  // Corridor capacity comes only from V10.0: its unused headroom, but never below a congested floor (35%) — V10.0's own
  // sharing describes network capacity lent to neighbours, not the goods moving on it.
  if (ns) NATIONAL_NETWORKS.forEach(n => { headroom[n] = Object.fromEntries(Object.values(ns.links).filter(l => l.network === n).map(l => [l.id, scR(Math.max(l.effectiveCapacity - l.used, l.effectiveCapacity * 0.35) * V101_SUPPLY_PER_CAPACITY)])); });
  const flows: SupplyFlow[] = [];
  const received: Record<string, Record<string, Record<string, number>>> = {}; // consumer → supply → provider → amount
  const flowPaths: Record<string, string[]> = {};

  const produce = (tierIndustries: StrategicIndustryKind[]) => codes.forEach(c => tierIndustries.forEach(k => {
    const w = work[c][k]; if (!w) return;
    // Input availability: weighted by importance weight (critical inputs bite hardest).
    const reqs = w.def.inputRequirements;
    let factor = 1;
    if (reqs.length) {
      const tot = reqs.reduce((a, q) => a + q.demandWeight * (q.importance === 'critical' ? 1.4 : q.importance === 'important' ? 1 : 0.6), 0);
      factor = 1 - reqs.reduce((a, q) => { const st = w.inputs.find(x => x.supply === q.supply)!; return a + q.demandWeight * (q.importance === 'critical' ? 1.4 : q.importance === 'important' ? 1 : 0.6) * (1 - st.availability); }, 0) / tot;
    }
    w.effective = scR(Math.min(w.potential, w.potential * scClamp(factor, 0, 1) * w.access));
    w.def.outputs.forEach(s => { ledger[c][s].production = scR(ledger[c][s].production + w.effective); });
  }));

  const allocate = (supply: StrategicSupplyKind) => {
    const L = (c: string) => ledger[c][supply];
    // Local satisfaction first.
    codes.forEach(c => { const l = L(c); l.localUse = scR(Math.min(l.production, l.localDemand)); });
    const net = SUPPLY_TRANSPORT_NETWORK[supply];
    codes.forEach(c => {
      const l = L(c);
      const cond = ns?.regions[c]?.networks[net || 'freight']?.condition;
      l.exportable = scR(Math.max(0, l.production - l.localDemand * 1.05) * (net && cond ? SC_EXPORT_FACTOR[cond] : 1));
    });
    if (net && ns && headroom[net]) {
      const hr = headroom[net]!;
      for (let pass = 0; pass < V101_LIMITS.maxPasses; pass++) {
        let moved = 0;
        const deficits = codes.map(c => ({ c, d: scR(L(c).localDemand - L(c).localUse - L(c).imported) })).filter(x => x.d > 0.1).sort((a, b) => b.d - a.d || a.c.localeCompare(b.c));
        deficits.forEach(({ c, d }) => {
          let need = d;
          const routes = nationalTransportRoutes(ns, net, c).filter(p => L(p.to).exportable > 0.1)
            .sort((a, b) => a.hops - b.hops || L(b.to).exportable - L(a.to).exportable || a.to.localeCompare(b.to));
          for (const p of routes) {
            if (need <= 0.1) break;
            const cap = Math.min(...p.linkIds.map(id => hr[id] || 0));
            const amt = scR(Math.min(need, L(p.to).exportable, cap));
            if (amt <= 0.1) continue;
            p.linkIds.forEach(id => { hr[id] = scR((hr[id] || 0) - amt); });
            L(p.to).exportable = scR(L(p.to).exportable - amt); L(p.to).exported = scR(L(p.to).exported + amt); L(c).imported = scR(L(c).imported + amt);
            received[c] = received[c] || {}; received[c][supply] = received[c][supply] || {}; received[c][supply][p.to] = scR((received[c][supply][p.to] || 0) + amt);
            flowPaths[`${supply}:${c}<-${p.to}`] = flowPaths[`${supply}:${c}<-${p.to}`] || [...p.path].reverse();
            if (flows.length < V101_LIMITS.flows) flows.push({ supply, fromRegionId: p.to, toRegionId: c, amount: amt, path: [...p.path].reverse(), network: net,
              strainedCorridor: p.linkIds.some(id => NS_COND_RANK[ns.links[id]?.condition || 'healthy'] >= 2) });
            need = scR(need - amt); moved += amt;
          }
        });
        if (moved <= 0.1) break;
      }
    }
    // Availability per consuming industry = supplied share of its demand (proportional within the region).
    codes.forEach(c => {
      const l = L(c); const supplied = l.localUse + l.imported; const ratio = l.localDemand > 0 ? scClamp(supplied / l.localDemand, 0, 1) : 1;
      Object.values(work[c]).forEach(w => w!.inputs.filter(x => x.supply === supply).forEach(x => { x.supplied = scR(x.demand * ratio); x.availability = scR(ratio, 3); }));
    });
  };

  // ---- 3) Staged calculation (no equilibrium iteration) ----
  produce(['energy']); allocate('energy');
  produce(['mining', 'agriculture']); allocate('minerals'); allocate('agricultural_goods');
  produce(['manufacturing', 'research']); allocate('research_capability'); allocate('manufactured_goods');
  // Trade turns available tradable output into export usefulness (throughput — it consumes nothing).
  codes.forEach(c => { const w = work[c].trade; if (!w) return; const tradable = (['minerals', 'agricultural_goods', 'manufactured_goods'] as StrategicSupplyKind[]).reduce((a, s) => a + ledger[c][s].production + ledger[c][s].imported, 0);
    const need = Math.max(1, w.potential * 0.6); w.inputs = [{ supply: 'manufactured_goods', importance: 'supporting', demand: scR(need), supplied: scR(Math.min(need, tradable)), availability: scR(scClamp(tradable / need, 0, 1), 3) }]; });
  produce(['technology', 'tourism', 'trade']); allocate('technology_capability'); allocate('tourism_capacity');

  // ---- 4) Regional supply states + conditions (band memory) ----
  const supplies: Record<string, RegionalSupplyState[]> = {};
  const supplyBands: Record<string, SupplyCondition> = {};
  codes.forEach(c => {
    supplies[c] = STRATEGIC_SUPPLIES.map(s => {
      const l = ledger[c][s];
      const supplied = l.localUse + l.imported;
      const leftover = Math.max(0, l.production - l.localUse - l.exported);
      const key = `${c}:${s}`;
      const condition = scSupplyConditionFor(l.localDemand, supplied, leftover, l.production, prev?.supplyBands[key]);
      supplyBands[key] = condition;
      return { supply: s, production: l.production, localDemand: l.localDemand, localUse: l.localUse, availableSurplus: scR(Math.max(0, l.production - l.localUse)), imported: l.imported, exported: l.exported, unmetDemand: scR(Math.max(0, l.localDemand - supplied)), condition };
    }).filter(x => x.production > 0.1 || x.localDemand > 0.1);
  });

  // ---- 5) Industry states, constraints ----
  const industryBands: Record<string, IndustryCondition> = {};
  const regions: Record<string, RegionalIndustryState> = {};
  codes.forEach(c => {
    const r = regionsIn.find(x => x.code === c)!;
    const inds: Partial<Record<StrategicIndustryKind, IndustryState>> = {};
    (Object.keys(work[c]) as StrategicIndustryKind[]).sort((a, b) => STRATEGIC_INDUSTRIES.indexOf(a) - STRATEGIC_INDUSTRIES.indexOf(b)).forEach(k => {
      const w = work[c][k]!;
      const ratio = w.potential > 0 ? w.effective / w.potential : 1;
      const key = `${c}:${k}`;
      const condition = scIndustryConditionFor(w.strength, ratio, prev?.industryBands[key]);
      industryBands[key] = condition;
      // Largest loss explains the constraint (input vs network), from the structured calculation.
      const worstInput = [...w.inputs].filter(x => x.availability < 0.97).sort((a, b) => a.availability - b.availability || a.supply.localeCompare(b.supply))[0];
      const netLoss = 1 - w.access; const inLoss = worstInput ? 1 - worstInput.availability : 0;
      let constraint: IndustryConstraint | null = null;
      if (inLoss > 0.03 && inLoss >= netLoss) {
        const prov = received[c]?.[worstInput.supply] ? Object.entries(received[c][worstInput.supply]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] : null;
        constraint = { kind: 'input_shortage', input: worstInput.supply, loss: scR(inLoss, 2), text: `${SUPPLY_LABEL[worstInput.supply]} inputs cover ${Math.round(worstInput.availability * 100)}% of need${prov ? ` (largest external supplier: ${REGIONS[prov]?.name || prov})` : ' (no deliverable external supplier)'}` };
      } else if (netLoss > 0.03 && w.accessWorst) {
        const wn = (w.accessWorst as { network: NationalNetworkKind; factor: number }).network;
        constraint = { kind: `${wn}_constraint` as IndustryConstraint['kind'], network: wn, loss: scR(netLoss, 2), text: `${NATIONAL_NETWORK_LABEL[wn]} network is ${NATIONAL_CONDITION_LABEL[ns!.regions[c].networks[wn].condition].toLowerCase()} here` };
      }
      const prevOut = prev?.nationalOutput[`${c}:${k}`];
      const trend: IndustryState['trend'] = prevOut === undefined ? 'stable' : w.effective > prevOut * 1.08 + 1 ? 'growing' : w.effective < prevOut * 0.8 - 1 ? 'declining' : w.effective < prevOut * 0.93 - 0.5 ? 'weakening' : 'stable';
      inds[k] = { industry: k, strength: w.strength, potentialOutput: w.potential, inputAvailability: scR(w.inputs.length ? Math.min(...w.inputs.map(x => x.availability)) : 1, 3), networkAccess: w.access,
        effectiveOutput: w.effective, utilization: scR(ratio, 3), constraint, condition, trend, inputs: w.inputs, outputs: w.def.outputs.map(s => ({ supply: s, amount: w.effective })),
        evidence: [...w.factors].sort((a, b) => Math.abs(b.value) - Math.abs(a.value)).slice(0, V101_LIMITS.evidence), potentialFactors: w.factors };
    });
    // Diversity (HHI over effective output; services included).
    const outs = Object.values(inds).map(x => x!.effectiveOutput); const tot = outs.reduce((a, b) => a + b, 0) || 1;
    const hhi = outs.reduce((a, b) => a + (b / tot) * (b / tot), 0);
    const diversityBand: IndustryDiversityBand = hhi > 0.55 ? 'highly_specialized' : hhi > 0.38 ? 'specialized' : hhi > 0.25 ? 'mixed' : 'diversified';
    const primary = (Object.values(inds) as IndustryState[]).sort((a, b) => b.effectiveOutput - a.effectiveOutput || a.industry.localeCompare(b.industry))[0];
    const constrained = (Object.values(inds) as IndustryState[]).filter(x => x.constraint && x.strength >= 20).sort((a, b) => (b.constraint!.loss * b.potentialOutput) - (a.constraint!.loss * a.potentialOutput) || a.industry.localeCompare(b.industry))[0];
    regions[c] = { regionId: c, name: r.name || REGIONS[c]?.name || c, industries: inds, suppliedBy: [], suppliesTo: [], primaryIndustry: primary && primary.effectiveOutput >= 5 ? primary.industry : null,
      primaryIndustrialConstraint: constrained ? `${INDUSTRY_LABEL[constrained.industry]}: ${constrained.constraint!.text}` : null, industrialDiversity: Math.round((1 - hhi) * 100), diversityBand, resilience: 'moderate', revision: 0 };
  });

  // ---- 6) Dependencies (every one has a real calculated V10.0 path) ----
  const dependencies: SupplyDependency[] = [];
  Object.keys(received).sort().forEach(c => (Object.keys(received[c]) as StrategicSupplyKind[]).sort().forEach(s => {
    const l = ledger[c][s]; const total = l.localUse + l.imported; if (total <= 0) return;
    const provs = Object.entries(received[c][s]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const consumer = (Object.values(work[c]) as Work[]).filter(w => w.inputs.some(x => x.supply === s && x.demand > 0)).sort((a, b) => b.inputs.find(x => x.supply === s)!.demand - a.inputs.find(x => x.supply === s)!.demand || a.def.id.localeCompare(b.def.id))[0];
    if (!consumer) return;
    const req = consumer.def.inputRequirements.find(q => q.supply === s);
    provs.forEach(([p, amt]) => {
      const share = amt / total; if (share < 0.06) return;
      const alternatives = provs.filter(([o, a]) => o !== p && a / total >= 0.05).map(([o]) => o);
      const localShare = l.localUse / total;
      const shareBand: SupplyDependency['shareBand'] = share >= 0.5 ? 'dominant' : share >= 0.3 ? 'major' : share >= 0.15 ? 'meaningful' : 'minor';
      const importance: SupplyDependency['importance'] = share >= 0.4 && alternatives.length === 0 && localShare < 0.4 && req?.importance !== 'supporting' ? 'critical' : share >= 0.3 ? 'high' : share >= 0.15 ? 'moderate' : 'low';
      const fragile = (importance === 'critical' || importance === 'high') && alternatives.length === 0;
      const path = flowPaths[`${s}:${c}<-${p}`] || [p, c];
      dependencies.push({ id: `sdep:${s}:${c}<-${p}`, consumerRegionId: c, consumerIndustry: consumer.def.id, providerRegionId: p, supply: s, amount: scR(amt), share: scR(share, 2), importance, shareBand, alternatives, fragile, path, network: SUPPLY_TRANSPORT_NETWORK[s]!,
        reason: `${REGIONS[p]?.name || p} provides about ${Math.round(share * 100)}% of the ${SUPPLY_LABEL[s].toLowerCase()} available to ${regions[c].name} ${INDUSTRY_LABEL[consumer.def.id].toLowerCase()} (via ${path.join('→')})${alternatives.length ? `; alternatives: ${alternatives.join(', ')}` : '; no alternative external supplier'}.` });
    });
  }));
  const impRank = { critical: 3, high: 2, moderate: 1, low: 0 } as const;
  dependencies.sort((a, b) => impRank[b.importance] - impRank[a.importance] || b.share - a.share || a.id.localeCompare(b.id));
  dependencies.forEach(d => { regions[d.consumerRegionId].suppliedBy.push(d); regions[d.providerRegionId].suppliesTo.push(d); });
  codes.forEach(c => {
    const rg = regions[c];
    rg.resilience = rg.suppliedBy.some(d => d.fragile) || rg.diversityBand === 'highly_specialized' ? 'exposed' : rg.diversityBand === 'diversified' || rg.diversityBand === 'mixed' ? 'robust' : 'moderate';
  });

  // ---- 7) Bottlenecks (industry-level, explainable; downstream regions only via real dependencies) ----
  const bottlenecks: SupplyChainBottleneck[] = [];
  codes.forEach(c => (Object.values(regions[c].industries) as IndustryState[]).forEach(st => {
    if (!st.constraint || st.strength < 20 || st.utilization >= 0.85) return;
    const sev: SupplyChainBottleneck['severity'] = st.utilization < 0.45 ? 'critical' : st.utilization < 0.6 ? 'major' : st.utilization < 0.75 ? 'meaningful' : 'minor';
    const outs = STRATEGIC_INDUSTRY_DEFINITIONS[st.industry].outputs;
    const downstream = Array.from(new Set(dependencies.filter(d => d.providerRegionId === c && outs.includes(d.supply)).map(d => d.consumerRegionId)));
    bottlenecks.push({ id: `sbn:${st.industry}:${c}`, regionId: c, industry: st.industry, kind: st.constraint.kind, severity: sev, input: st.constraint.input,
      reason: `${regions[c].name} ${INDUSTRY_LABEL[st.industry].toLowerCase()} runs at ${Math.round(st.utilization * 100)}% of potential (${Math.round(st.effectiveOutput)}/${Math.round(st.potentialOutput)}): ${st.constraint.text}.`,
      affectedOutputs: outs, affectedRegions: [c, ...downstream], evidence: st.evidence.slice(0, 3) });
  }));
  const sevRank = { minor: 0, meaningful: 1, major: 2, critical: 3 } as const;
  bottlenecks.sort((a, b) => sevRank[b.severity] - sevRank[a.severity] || a.id.localeCompare(b.id));

  // ---- 8) National summary (what is strong / weak / dependent — never one GDP score) ----
  const output: Partial<Record<StrategicIndustryKind, number>> = {};
  STRATEGIC_INDUSTRIES.forEach(k => { const v = codes.reduce((a, c) => a + (regions[c].industries[k]?.effectiveOutput || 0), 0); if (v > 0) output[k] = scR(v); });
  const topProducer: Partial<Record<StrategicSupplyKind, string>> = {};
  STRATEGIC_SUPPLIES.forEach(s => { const best = codes.map(c => ({ c, p: ledger[c][s].production })).filter(x => x.p > 0.5).sort((a, b) => b.p - a.p || a.c.localeCompare(b.c))[0]; if (best) topProducer[s] = best.c; });
  const natShort = STRATEGIC_SUPPLIES.filter(s => supplies && codes.some(c => supplyBands[`${c}:${s}`] === 'shortage' && ledger[c][s].localDemand >= 4));
  const natSurplus = STRATEGIC_SUPPLIES.filter(s => { const dem = codes.reduce((a, c) => a + ledger[c][s].localDemand, 0); const left = codes.reduce((a, c) => a + Math.max(0, ledger[c][s].production - ledger[c][s].localUse - ledger[c][s].exported), 0); return dem >= 4 && left >= Math.max(12, dem * 0.5); });
  const constrainedInds = STRATEGIC_INDUSTRIES.filter(k => codes.some(c => { const st = regions[c].industries[k]; return st && st.strength >= 20 && (st.condition === 'constrained' || st.condition === 'disrupted'); }));
  const natOut = Object.values(output).map(Number); const natTot = natOut.reduce((a, b) => a + b, 0) || 1; const natHhi = natOut.reduce((a, b) => a + (b / natTot) ** 2, 0);
  const critical = dependencies.filter(d => d.importance === 'critical');
  const national: NationalIndustrySummary = {
    strongestIndustries: (Object.keys(output) as StrategicIndustryKind[]).sort((a, b) => (output[b] || 0) - (output[a] || 0) || a.localeCompare(b)).slice(0, 3),
    constrainedIndustries: constrainedInds, shortages: natShort, surpluses: natSurplus, criticalDependencies: critical.map(d => d.id),
    diversityBand: natHhi > 0.55 ? 'highly_specialized' : natHhi > 0.38 ? 'specialized' : natHhi > 0.25 ? 'mixed' : 'diversified',
    primaryIndustrialRisk: critical[0] ? `${regions[critical[0].consumerRegionId].name} ${INDUSTRY_LABEL[critical[0].consumerIndustry].toLowerCase()} depends critically on ${regions[critical[0].providerRegionId].name} for ${SUPPLY_LABEL[critical[0].supply].toLowerCase()}.` : bottlenecks[0] ? bottlenecks[0].reason : null,
    primaryIndustrialOpportunity: natSurplus[0] ? `${SUPPLY_LABEL[natSurplus[0]]} is abundant${topProducer[natSurplus[0]] ? ` (led by ${REGIONS[topProducer[natSurplus[0]]!]?.name})` : ''} — export and contract opportunities, not free cash.` : null,
    output, topProducer
  };

  // ---- 9) Meaningful transitions → derived events (hysteresis + cooldown; tiny changes stay silent) ----
  const derived: IndustryDerivedEvent[] = [];
  const cooldowns: Record<string, number> = { ...(prev?.cooldowns || {}) };
  const history: IndustryHistoryEntry[] = [...(prev?.history || [])];
  const nationalOutput: Record<string, number> = {};
  codes.forEach(c => Object.values(regions[c].industries).forEach(st => { nationalOutput[`${c}:${st!.industry}`] = st!.effectiveOutput; }));
  STRATEGIC_INDUSTRIES.forEach(k => { if (output[k] !== undefined) nationalOutput[`AUS:${k}`] = output[k]!; });
  const emit = (kind: IndustryDerivedKind, subjectId: string, regionIds: string[], industry: StrategicIndustryKind | null, supply: StrategicSupplyKind | null, text: string, significance: 'meaningful' | 'major', evidence: string[], hist: IndustryHistoryEntry['kind'] | null) => {
    const ck = `${kind}:${subjectId}`;
    if (cooldowns[ck] !== undefined && turn - cooldowns[ck] < V101_LIMITS.eventCooldownTurns) return;
    cooldowns[ck] = turn;
    const id = `sc_${kind}_${subjectId}_${turn}`.replace(/[^a-zA-Z0-9_:-]/g, '_');
    derived.push({ id, turn, kind, regionIds, industry, supply, subjectId, text, significance, evidence: evidence.filter(Boolean).slice(0, 3) });
    if (hist) history.push({ id: `h_${id}`, turn, kind: hist, regionId: regionIds[0], industry: industry || undefined, supply: supply || undefined, summary: text, sourceEventIds: [id] });
  };
  if (prev && prev.initializedTurn !== null && opts.emit !== false) {
    codes.forEach(c => (Object.values(regions[c].industries) as IndustryState[]).forEach(st => {
      const key = `${c}:${st.industry}`; const before = prev.industryBands[key]; const after = st.condition;
      if (!before || before === after || st.strength < 20) return;
      const wasC = before === 'constrained' || before === 'disrupted', isC = after === 'constrained' || after === 'disrupted';
      const nm = `${regions[c].name} ${INDUSTRY_LABEL[st.industry].toLowerCase()}`;
      if (isC && !wasC) emit('industry_became_constrained', key, [c], st.industry, st.constraint?.input || null, `${nm} became ${INDUSTRY_CONDITION_LABEL[after].toLowerCase()}${st.constraint ? ` — ${st.constraint.text}` : ''}.`, after === 'disrupted' ? 'major' : 'meaningful', [`Potential ${Math.round(st.potentialOutput)} → effective ${Math.round(st.effectiveOutput)}`], 'industry_became_constrained');
      else if (wasC && !isC) emit('industry_recovered', key, [c], st.industry, null, `${nm} recovered (${INDUSTRY_CONDITION_LABEL[before]} → ${INDUSTRY_CONDITION_LABEL[after]}).`, 'meaningful', [`Running at ${Math.round(st.utilization * 100)}% of potential`], 'industry_recovered');
    }));
    codes.forEach(c => supplies[c].forEach(sp => {
      const key = `${c}:${sp.supply}`; const before = prev.supplyBands[key]; const after = sp.condition;
      if (!before || before === after) return;
      const nm = `${regions[c].name} ${SUPPLY_LABEL[sp.supply].toLowerCase()}`;
      if (after === 'shortage' && sp.localDemand >= 4) emit('supply_shortage_formed', key, [c], null, sp.supply, `${nm} fell into shortage (${Math.round(sp.localUse + sp.imported)} of ${Math.round(sp.localDemand)} needed).`, 'meaningful', [], 'shortage_formed');
      else if (before === 'shortage' && SC_SUP_RANK[after] >= 2) emit('supply_shortage_resolved', key, [c], null, sp.supply, `${nm} shortage resolved (${SUPPLY_CONDITION_LABEL[after].toLowerCase()} now).`, 'meaningful', [], 'shortage_resolved');
      else if (after === 'abundant' && SC_SUP_RANK[before] <= 2 && sp.production >= 12) emit('supply_surplus_formed', key, [c], null, sp.supply, `${nm} is now abundant — an export and contract opportunity.`, 'meaningful', [], null);
    }));
    const nowCrit = critical.map(d => d.id);
    nowCrit.filter(id => !prev.criticalDeps.includes(id)).forEach(id => { const d = critical.find(x => x.id === id)!;
      emit('critical_supply_dependency_formed', id, [d.consumerRegionId, d.providerRegionId], d.consumerIndustry, d.supply, `${regions[d.consumerRegionId].name} ${INDUSTRY_LABEL[d.consumerIndustry].toLowerCase()} now depends critically on ${regions[d.providerRegionId].name} for ${SUPPLY_LABEL[d.supply].toLowerCase()}.`, 'major', [d.reason], 'dependency_became_critical'); });
    prev.criticalDeps.filter(id => !nowCrit.includes(id)).forEach(id => {
      const m = id.match(/^sdep:([a-z_]+):([A-Z]+)<-([A-Z]+)$/); if (!m || !regions[m[2]]) return;
      emit('critical_supply_dependency_reduced', id, [m[2], m[3]], null, m[1] as StrategicSupplyKind, `${regions[m[2]].name}'s critical ${SUPPLY_LABEL[m[1] as StrategicSupplyKind]?.toLowerCase() || m[1]} dependency on ${REGIONS[m[3]]?.name || m[3]} eased.`, 'meaningful', [], 'dependency_reduced');
    });
    STRATEGIC_INDUSTRIES.forEach(k => {
      const before = prev.nationalOutput[`AUS:${k}`]; const now = output[k] || 0;
      if (before === undefined || before < 10) return;
      if (now >= before * 1.2 && now - before >= 10) emit('industrial_output_accelerated', `AUS:${k}`, [], k, null, `National ${INDUSTRY_LABEL[k].toLowerCase()} output accelerated (${Math.round(before)} → ${Math.round(now)}).`, 'meaningful', [], null);
      else if (now <= before * 0.8 && before - now >= 10) emit('industrial_output_declined', `AUS:${k}`, [], k, null, `National ${INDUSTRY_LABEL[k].toLowerCase()} output declined (${Math.round(before)} → ${Math.round(now)}).`, 'major', [], null);
    });
    // Structural milestones (history only): a newly dominant supplier; diversification improvement.
    STRATEGIC_SUPPLIES.forEach(s => {
      const top = topProducer[s]; if (!top) return;
      const tot = codes.reduce((a, c) => a + ledger[c][s].production, 0); const share = tot > 0 ? ledger[top][s].production / tot : 0;
      const hk = `dominant:${s}`;
      if (share >= 0.5 && tot >= 20 && prev.nationalOutput[hk] !== undefined && prev.nationalOutput[hk] < 0.5 && (cooldowns[hk] === undefined || turn - cooldowns[hk] >= 6)) { cooldowns[hk] = turn; history.push({ id: `h_dom_${s}_${top}_${turn}`, turn, kind: 'industry_became_dominant', regionId: top, supply: s, summary: `${REGIONS[top]?.name || top} became Australia's dominant ${SUPPLY_LABEL[s].toLowerCase()} supplier.`, sourceEventIds: [] }); }
    });
  }
  STRATEGIC_SUPPLIES.forEach(s => { const top = topProducer[s]; const tot = codes.reduce((a, c) => a + ledger[c][s].production, 0); nationalOutput[`dominant:${s}`] = top && tot > 0 ? scR(ledger[top][s].production / tot, 2) : 0; });
  const boundedHistory = history.slice(-V101_LIMITS.history);
  const boundedCooldowns = Object.fromEntries(Object.entries(cooldowns).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, V101_LIMITS.cooldowns));
  const inputHash = industriesInputHash(i);
  const persisted: IndustriesPersisted = {
    schemaVersion: '10.1', revision: (prev?.revision || 0) + (derived.length || !prev || prev.inputHash !== inputHash ? 1 : 0), initializedTurn: prev?.initializedTurn ?? turn, lastUpdatedTurn: turn,
    industryBands, supplyBands, criticalDeps: critical.map(d => d.id), nationalOutput, cooldowns: boundedCooldowns, history: boundedHistory, inputHash
  };
  codes.forEach(c => { regions[c].revision = persisted.revision; });
  const state: IndustriesSupplyChainsState = {
    schemaVersion: '10.1', revision: persisted.revision, regions, supplies, flows, dependencies, bottlenecks, national, history: boundedHistory,
    hashes: { inputs: inputHash, national: ns?.inputHash || 'none' }, lastUpdatedTurn: turn, computeMs: typeof performance !== 'undefined' ? scR(performance.now() - t0, 2) : 0
  };
  return { state, persisted, derived };
}

/** Inputs from canonical systems (read-only): Living Regions + infrastructure + the V10.0 snapshot. */
export function buildIndustriesInputs(src: { turn: number; lr: LivingRegionsState | null; projects: Record<string, any> | any[] | null | undefined; national: NationalSystemsState | null; modifiers?: IndustriesInputs['modifiers'] }): IndustriesInputs {
  const codes = Object.keys(REGIONS).filter(c => (REGIONAL_RESOURCES[c] || []).length && ['QLD', 'NSW', 'VIC', 'TAS', 'SA', 'WA', 'NT', 'ACT'].includes(c)).sort();
  const projectsRaw = Array.isArray(src.projects) ? src.projects : Object.values(src.projects || {});
  return {
    turn: Number(src.turn) || 0,
    regions: codes.map(code => { const reg = src.lr?.regions?.[code]; return { code, name: REGIONS[code]?.name || code, devScore: Number(reg?.development.score) || 0, momentum: Number(reg?.momentum.value) || 0, stability: reg && typeof reg.stability.value === 'number' ? reg.stability.value : null, sectors: { ...(reg?.sectors || {}) } }; }),
    projects: projectsRaw.filter((p: any) => p && typeof p.id === 'string').map((p: any) => ({ id: p.id, title: String(p.title || p.id), regionId: p.regionId || p.stateCode || null, projectType: String(p.projectType || ''), status: String(p.status || 'locked') })),
    national: src.national, modifiers: src.modifiers
  };
}

export function sanitizeIndustriesPersisted(raw: unknown): IndustriesPersisted | null {
  if (!raw || typeof raw !== 'object') return null;
  const r: any = raw; const out = createEmptyIndustriesPersisted();
  const num = (v: any, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const iconds = Object.keys(SC_IND_RANK); const sconds = Object.keys(SC_SUP_RANK);
  out.revision = Math.max(0, Math.floor(num(r.revision)));
  out.initializedTurn = r.initializedTurn === null || r.initializedTurn === undefined ? null : Math.max(0, Math.floor(num(r.initializedTurn)));
  out.lastUpdatedTurn = Math.max(0, Math.floor(num(r.lastUpdatedTurn)));
  Object.entries(r.industryBands && typeof r.industryBands === 'object' ? r.industryBands : {}).slice(0, 80).forEach(([k, v]) => { const [c, ind] = k.split(':'); if (REGIONS[c] && STRATEGIC_INDUSTRIES.includes(ind as StrategicIndustryKind) && iconds.includes(String(v))) out.industryBands[k] = v as IndustryCondition; });
  Object.entries(r.supplyBands && typeof r.supplyBands === 'object' ? r.supplyBands : {}).slice(0, 80).forEach(([k, v]) => { const [c, s] = k.split(':'); if (REGIONS[c] && STRATEGIC_SUPPLIES.includes(s as StrategicSupplyKind) && sconds.includes(String(v))) out.supplyBands[k] = v as SupplyCondition; });
  Object.entries(r.nationalOutput && typeof r.nationalOutput === 'object' ? r.nationalOutput : {}).slice(0, 120).forEach(([k, v]) => { if (/^[A-Za-z]+:[a-z_]+$/.test(k)) out.nationalOutput[k] = Math.max(0, num(v)); });
  Object.entries(r.cooldowns && typeof r.cooldowns === 'object' ? r.cooldowns : {}).slice(0, V101_LIMITS.cooldowns).forEach(([k, v]) => { out.cooldowns[String(k).slice(0, 90)] = Math.floor(num(v)); });
  out.criticalDeps = (Array.isArray(r.criticalDeps) ? r.criticalDeps : []).filter((x: any) => typeof x === 'string' && x.startsWith('sdep:')).slice(0, 40);
  const hk = ['shortage_formed', 'shortage_resolved', 'dependency_became_critical', 'dependency_reduced', 'industry_became_constrained', 'industry_recovered', 'industry_became_dominant', 'diversification_improved'];
  out.history = (Array.isArray(r.history) ? r.history : []).filter((h: any) => h && typeof h.id === 'string' && typeof h.summary === 'string' && hk.includes(h.kind)).slice(-V101_LIMITS.history).map((h: any) => ({
    id: h.id.slice(0, 100), turn: Math.floor(num(h.turn)), kind: h.kind, regionId: REGIONS[h.regionId] ? h.regionId : undefined, industry: STRATEGIC_INDUSTRIES.includes(h.industry) ? h.industry : undefined,
    supply: STRATEGIC_SUPPLIES.includes(h.supply) ? h.supply : undefined, summary: h.summary.slice(0, 200), sourceEventIds: (Array.isArray(h.sourceEventIds) ? h.sourceEventIds : []).filter((x: any) => typeof x === 'string').slice(0, 4)
  }));
  out.inputHash = typeof r.inputHash === 'string' ? r.inputHash.slice(0, 20) : '';
  return out;
}

/** Structural validation (LAB + self-tests) — includes the core invariants E–H. */
export function validateIndustriesSupplyChainsState(s: IndustriesSupplyChainsState): string[] {
  const errs: string[] = [];
  const fin = (v: number, what: string) => { if (!Number.isFinite(v)) errs.push(`${what} is not finite`); else if (v < 0) errs.push(`${what} is negative`); };
  Object.values(s.regions).forEach(r => {
    if (!REGIONS[r.regionId]) errs.push(`unknown region ${r.regionId}`);
    Object.entries(r.industries).forEach(([k, st]) => {
      if (!STRATEGIC_INDUSTRIES.includes(k as StrategicIndustryKind)) errs.push(`unknown industry ${k}`);
      fin(st!.potentialOutput, `${r.regionId}.${k}.potential`); fin(st!.effectiveOutput, `${r.regionId}.${k}.effective`); fin(st!.strength, `${r.regionId}.${k}.strength`);
      if (st!.effectiveOutput > st!.potentialOutput + 0.05) errs.push(`${r.regionId}.${k} effective exceeds potential`);
      st!.inputs.forEach(x => fin(x.demand, `${r.regionId}.${k}.${x.supply}.demand`));
    });
  });
  Object.entries(s.supplies).forEach(([c, list]) => list.forEach(sp => {
    if (!STRATEGIC_SUPPLIES.includes(sp.supply)) errs.push(`unknown supply ${sp.supply}`);
    fin(sp.production, `${c}.${sp.supply}.production`); fin(sp.localDemand, `${c}.${sp.supply}.demand`); fin(sp.imported, `${c}.${sp.supply}.imported`); fin(sp.exported, `${c}.${sp.supply}.exported`);
    if (sp.exported > Math.max(0, sp.production - sp.localUse) + 0.3) errs.push(`${c}.${sp.supply} exported more than it had available`);
  }));
  const ids = new Set<string>();
  s.dependencies.forEach(d => {
    if (ids.has(d.id)) errs.push(`duplicate dependency ${d.id}`); ids.add(d.id);
    if (d.consumerRegionId === d.providerRegionId) errs.push(`self dependency ${d.id}`);
    if (!REGIONS[d.consumerRegionId] || !REGIONS[d.providerRegionId]) errs.push(`dependency ${d.id} has an unknown region`);
    if (!s.flows.some(f => f.supply === d.supply && f.fromRegionId === d.providerRegionId && f.toRegionId === d.consumerRegionId)) errs.push(`dependency ${d.id} has no calculated supply path`);
  });
  const bIds = new Set<string>(); s.bottlenecks.forEach(b => { if (bIds.has(b.id)) errs.push(`duplicate bottleneck ${b.id}`); bIds.add(b.id); });
  if (s.history.length > V101_LIMITS.history) errs.push('history exceeds bound');
  if (s.flows.length > V101_LIMITS.flows) errs.push('flows exceed bound');
  return errs;
}

/** Industry event → World Reaction root event (public; root/depth/budget/dedupe apply; decays by dependency depth). */
export function scToWorldEvent(d: IndustryDerivedEvent, observers: string[], day = 0): StrategicWorldEvent {
  const region = d.regionIds[0] && REGIONS[d.regionIds[0]] ? d.regionIds[0] : null;
  return {
    id: d.id, turn: d.turn, day, sourceSystem: 'industries', sourceEventId: null, actorId: null, teamId: null, kind: d.kind as SWRKind,
    subjectType: region ? 'region' : 'nation', subjectId: region || 'AUS', magnitude: d.significance === 'major' ? 3 : 2, significance: d.significance, visibility: 'public', observers,
    evidence: d.evidence.filter(Boolean).slice(0, 3), before: {}, after: {}, delta: {}, strategicMeaning: d.text, affectedDomains: ['regions', 'economy', 'market'],
    tags: ['industries', ...(d.industry ? [`industry:${d.industry}`] : []), ...(d.supply ? [`supply:${d.supply}`] : []), ...d.regionIds.map(r => `region:${r}`)], layer: 'world', confidence: 'high',
    claimKind: d.kind.includes('dependency') ? 'inference' : 'calculated', causedByEventId: null, contributingCauses: [], rootEventId: d.id, reactionDepth: 0,
    expiresTurn: d.turn + 3, dedupeKey: `sc:${d.kind}:${d.subjectId}:${d.turn}`
  };
}

// ---- Consumers (read-only helpers) -------------------------------------------------------------------


/**
 * Bounded AI outlook for a region (−0.06 … +0.06): regions whose industries are input-constrained are less
 * attractive; regions that are critical suppliers of constrained national chains, or with abundant supply, a bit
 * more. Public information only; never grants/removes actions.
 */
export function industryRegionOutlook(s: IndustriesSupplyChainsState | null, regionId: string, focusIndustry?: StrategicIndustryKind | null): { factor: number; reason: string | null } {
  const reg = s?.regions[regionId];
  if (!reg || !s) return { factor: 0, reason: null };
  const constrainedHere = (Object.values(reg.industries) as IndustryState[]).filter(x => x.strength >= 30 && (x.condition === 'constrained' || x.condition === 'disrupted'));
  const suppliesConstrained = reg.suppliesTo.some(d => (d.importance === 'critical' || d.importance === 'high') && (focusIndustry ? d.consumerIndustry === focusIndustry : true));
  const abundant = (s.supplies[regionId] || []).some(x => x.condition === 'abundant' && x.production >= 12);
  if (focusIndustry && reg.industries[focusIndustry]?.constraint?.input) return { factor: -0.05, reason: `${INDUSTRY_LABEL[focusIndustry]} here is short of ${SUPPLY_LABEL[reg.industries[focusIndustry]!.constraint!.input!].toLowerCase()}` };
  if (suppliesConstrained) return { factor: 0.05, reason: `Key supplier for ${reg.suppliesTo.filter(d => d.importance === 'critical' || d.importance === 'high').map(d => REGIONS[d.consumerRegionId]?.name || d.consumerRegionId).slice(0, 2).join(', ')}` };
  if (constrainedHere.length) return { factor: -0.04, reason: `${INDUSTRY_LABEL[constrainedHere[0].industry]} is ${constrainedHere[0].condition} here` };
  if (abundant) return { factor: 0.03, reason: 'Abundant strategic supply (export opportunity)' };
  return { factor: 0, reason: null };
}

/** What-If: isolated projection of a project (through V10.0 first, then V10.1) — never touches live state. */
export function projectIndustryImpact(nsInputs: NationalSystemsInputs, nsPrev: NationalSystemsPersisted | null, indInputs: IndustriesInputs, indPrev: IndustriesPersisted | null,
  change: { projectType?: string; regionId: string; sectorScale?: { sector: LRSector; factor: number }; freightFactor?: number }): {
  before: IndustriesSupplyChainsState; after: IndustriesSupplyChainsState;
  industries: Array<{ regionId: string; industry: StrategicIndustryKind; from: IndustryCondition; to: IndustryCondition; potentialBefore: number; potentialAfter: number; effectiveBefore: number; effectiveAfter: number }>;
  supplies: Array<{ regionId: string; supply: StrategicSupplyKind; from: SupplyCondition; to: SupplyCondition; demandBefore: number; demandAfter: number }>;
  dependencies: Array<{ id: string; from: string; to: string }>; beneficiaries: string[];
} {
  const nsBefore = computeNationalSystems(nsInputs, nsPrev, { emit: false }).state;
  const before = computeIndustriesSupplyChains({ ...indInputs, national: nsBefore }, indPrev, { emit: false }).state;
  let nsIn: NationalSystemsInputs = nsInputs; let ind: IndustriesInputs = indInputs;
  if (change.projectType) {
    const p = { id: `whatif_${change.projectType}_${change.regionId}`, title: `${REGIONS[change.regionId]?.name || change.regionId} ${change.projectType.replace(/_/g, ' ')}`, regionId: change.regionId, projectType: change.projectType, status: 'active' };
    nsIn = { ...nsInputs, projects: [...nsInputs.projects, p] }; ind = { ...indInputs, projects: [...indInputs.projects, p] };
  }
  if (change.sectorScale) {
    const { sector, factor } = change.sectorScale;
    ind = { ...ind, regions: ind.regions.map(r => (r.code === change.regionId ? { ...r, sectors: { ...r.sectors, [sector]: scR((Number(r.sectors[sector]) || 0) * factor) } } : r)) };
  }
  if (change.freightFactor !== undefined) nsIn = { ...nsIn, modifiers: { ...(nsIn.modifiers || {}), [change.regionId]: { ...((nsIn.modifiers || {})[change.regionId] || {}), freight: -Math.round(60 * (1 - change.freightFactor)) } } };
  const nsAfter = nsIn === nsInputs ? nsBefore : computeNationalSystems(nsIn, nsPrev, { emit: false }).state;
  const after = computeIndustriesSupplyChains({ ...ind, national: nsAfter }, indPrev, { emit: false }).state;
  const industries: ReturnType<typeof projectIndustryImpact>['industries'] = [];
  Object.keys(after.regions).sort().forEach(c => STRATEGIC_INDUSTRIES.forEach(k => {
    const a = before.regions[c]?.industries[k], b = after.regions[c]?.industries[k]; if (!a && !b) return;
    const eb = a?.effectiveOutput || 0, ea = b?.effectiveOutput || 0, pb = a?.potentialOutput || 0, pa = b?.potentialOutput || 0;
    if ((a?.condition || 'weak') !== (b?.condition || 'weak') || Math.abs(ea - eb) >= 1.5 || Math.abs(pa - pb) >= 1.5)
      industries.push({ regionId: c, industry: k, from: a?.condition || 'weak', to: b?.condition || 'weak', potentialBefore: Math.round(pb), potentialAfter: Math.round(pa), effectiveBefore: Math.round(eb), effectiveAfter: Math.round(ea) });
  }));
  const supplies: ReturnType<typeof projectIndustryImpact>['supplies'] = [];
  Object.keys(after.supplies).sort().forEach(c => STRATEGIC_SUPPLIES.forEach(s => {
    const a = before.supplies[c]?.find(x => x.supply === s), b = after.supplies[c]?.find(x => x.supply === s); if (!a && !b) return;
    if ((a?.condition || 'balanced') !== (b?.condition || 'balanced') || Math.abs((b?.localDemand || 0) - (a?.localDemand || 0)) >= 2)
      supplies.push({ regionId: c, supply: s, from: a?.condition || 'balanced', to: b?.condition || 'balanced', demandBefore: Math.round(a?.localDemand || 0), demandAfter: Math.round(b?.localDemand || 0) });
  }));
  const depLabel = (d?: SupplyDependency) => (d ? `${d.shareBand} (${d.importance})` : 'none');
  const depIds = Array.from(new Set([...before.dependencies.map(d => d.id), ...after.dependencies.map(d => d.id)])).sort();
  const dependencies = depIds.map(id => ({ id, from: depLabel(before.dependencies.find(d => d.id === id)), to: depLabel(after.dependencies.find(d => d.id === id)) })).filter(x => x.from !== x.to).slice(0, 8);
  const beneficiaries = Array.from(new Set(industries.filter(x => x.effectiveAfter > x.effectiveBefore + 1).map(x => x.regionId)));
  return { before, after, industries: industries.slice(0, 12), supplies: supplies.slice(0, 12), dependencies, beneficiaries };
}

/** PLAY: at most 2 relevant industrial conditions (nothing when all is fine). */
export function industryPlayStrip(s: IndustriesSupplyChainsState | null, focusRegions: string[] = []): Array<{ regionId: string; text: string; tone: 'warning' | 'critical' | 'positive' }> {
  if (!s) return [];
  const focus = new Set(focusRegions);
  const out: ReturnType<typeof industryPlayStrip> = [];
  [...s.bottlenecks].sort((a, b) => (focus.has(b.regionId) ? 1 : 0) - (focus.has(a.regionId) ? 1 : 0)).slice(0, 2).forEach(b => {
    const st = s.regions[b.regionId].industries[b.industry]!;
    out.push({ regionId: b.regionId, tone: b.severity === 'critical' || b.severity === 'major' ? 'critical' : 'warning', text: `${INDUSTRY_ICON[b.industry]} ${b.regionId} ${INDUSTRY_LABEL[b.industry]} ${INDUSTRY_CONDITION_ICON[st.condition]} ${INDUSTRY_CONDITION_LABEL[st.condition]}${b.input ? ` · ${SUPPLY_LABEL[b.input]} tight` : ''}` });
  });
  return out.slice(0, 2);
}


// ---- V10.1 Industries & Supply Chains: Game Intelligence (Fact / Calculated / Inference / Projection) ----------

export interface IndustriesWorldView { state: IndustriesSupplyChainsState; inputs: IndustriesInputs; persisted: IndustriesPersisted | null }
export type IndustryQueryTopic = 'why_industry' | 'supply_source' | 'dependents' | 'what_if_decline' | 'top_producer' | 'network_matters' | 'overdependence' | 'diversify' | 'what_if_build';
export interface IndustryQuery { topic: IndustryQueryTopic; regionId: string | null; industry: StrategicIndustryKind | null; supply: StrategicSupplyKind | null; network: NationalNetworkKind | null; projectType: string | null }

const SC_INDUSTRY_WORDS: Array<[StrategicIndustryKind, RegExp]> = [
  ['manufacturing', /\b(manufactur\w*|factor(y|ies)|industrial output)\b/], ['mining', /\b(mining|mines?|miners?)\b/], ['agriculture', /\b(agricultur\w*|farm\w*)\b/],
  ['technology', /\b(technology|tech sector|tech industry)\b/], ['research', /\bresearch\b(?! capability)/], ['tourism', /\btouris\w*\b/], ['trade', /\b(trade|exports?)\b(?! network)/], ['energy', /\benergy (industry|sector|production|generation)\b/]
];
const SC_SUPPLY_WORDS: Array<[StrategicSupplyKind, RegExp]> = [
  ['minerals', /\b(minerals?|ore|mineral supply)\b/], ['agricultural_goods', /\b(agricultural (goods|supply|output)|food|grain|farm goods)\b/], ['energy', /\b(energy|power|electricity)\b/],
  ['manufactured_goods', /\bmanufactured goods\b/], ['research_capability', /\bresearch capabilit\w*\b/], ['technology_capability', /\btechnology capabilit\w*\b/]
];
export function industryInText(q: string): StrategicIndustryKind | null { return SC_INDUSTRY_WORDS.find(([, re]) => re.test(q))?.[0] || null; }
export function supplyInText(q: string): StrategicSupplyKind | null { return SC_SUPPLY_WORDS.find(([, re]) => re.test(q))?.[0] || null; }

/** Detects industry / supply-chain questions only when an Industries view exists (never hijacks other phrasings). */
export function detectIndustryQuery(raw: string, gw: GIWorld): IndustryQuery | null {
  const v = gw.national?.industries; if (!v) return null;
  const q = ` ${String(raw || '').toLowerCase().replace(/[’']/g, "'").replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const industry = industryInText(q); const supply = supplyInText(q); const regionId = nsRegionInText(q);
  const network = nationalNetworkInText(q);
  const chainWord = /\b(supply chains?|suppl(y|ies|ier|iers)|industr(y|ies)|inputs?|value chains?|diversif\w*)\b/.test(q);
  const mk = (topic: IndustryQueryTopic, extra: Partial<IndustryQuery> = {}): IndustryQuery => ({ topic, regionId, industry, supply, network, projectType: null, ...extra });
  // Economy-wide concentration and project What-Ifs are answered here whenever V10.1 is on (downstream effects).
  if (/\b(too dependent|overly dependent|over-?dependen\w*|reliant on one|depend\w* on (one|a single) region)\b/.test(q)) return mk('overdependence');
  if (/\b(what (happens|would happen)|what if)\b/.test(q) && /\b(build|fund|complete|add)\b/.test(q) && regionId) {
    const projectType = nsProjectTypeInText(q, network) || (industry === 'manufacturing' ? 'advanced_manufacturing' : industry === 'research' ? 'research_campus' : industry === 'technology' ? 'data_center' : null);
    if (projectType) return mk('what_if_build', { projectType });
  }
  if (!industry && !supply && !chainWord) return null;
  if (/\b(what (happens|would happen)|what if)\b/.test(q) && /\b(declin\w*|falls?|drops?|collaps\w*|disrupt\w*|shrinks?|fails?|slumps?)\b/.test(q) && regionId && (industry || supply)) return mk('what_if_decline');
  if (/\bdiversif\w*\b/.test(q) && regionId) return mk('diversify');
  if (/\bwhich regions? (produces?|supplies|makes|leads?)\b|\b(largest|biggest|most) .{0,25}\b(producer|supplier|supply|production)\b/.test(q) && (supply || industry)) return mk('top_producer');
  if (/\bwhy (does|do|is)\b.{0,40}\bmatter\b/.test(q) && network && (industry || chainWord)) return mk('network_matters');
  if (/\bwho (depends|relies)\b|\bwhat industries (depend|rely)\b|\bwho needs\b|\bdepend(s|ent)? on\b.{0,20}\b(mining|energy|minerals|supply)\b/.test(q) && regionId) return mk('dependents');
  if (/\bwhere does\b.{0,40}\b(get|source|buy)\b|\bwhere do\b.{0,40}\b(come from)\b|\bwho supplies\b|\bsupplier/.test(q) && regionId && (supply || industry)) return mk('supply_source');
  if (/\bwhy (is|are|has)\b.{0,40}\b(constrain\w*|struggl\w*|slow\w*|weak\w*|disrupt\w*|short|below|strong|booming|thriving|healthy)\b/.test(q) && regionId && industry) return mk('why_industry');
  if (regionId && industry && /\b(how is|how are|status|doing)\b/.test(q)) return mk('why_industry');
  return null;
}

const scName = (c: string) => REGIONS[c]?.name || c;
const scPct = (x: number) => `${Math.round(x * 100)}%`;

export function composeIndustryAnswer(query: IndustryQuery, gw: GIWorld): GIComposePart & { shape: GIAnswerShape } {
  const nv = gw.national!; const v = nv.industries!; const s = v.state;
  const sections: GIAnswerSection[] = [];
  const say = (id: string, heading: string | null, claims: Array<GIClaim | null | false | '' | undefined>) => { const cs = claims.filter(Boolean) as GIClaim[]; if (cs.length) sections.push({ id, heading, claims: cs }); };
  const C = (t: string, k: LRClaim) => nsClaim(t, k);
  let title = 'Industries & Supply Chains'; let shape: GIAnswerShape = 'explanation';
  const reg = query.regionId ? s.regions[query.regionId] : null;
  const industryOf = (k: StrategicIndustryKind | null) => (reg && k ? reg.industries[k] : undefined);
  switch (query.topic) {
    case 'why_industry': {
      const st = industryOf(query.industry); if (!reg || !st) { say('fact', 'Fact', [C(`${reg ? reg.name : 'That region'} has no meaningful ${query.industry ? INDUSTRY_LABEL[query.industry].toLowerCase() : ''} industry right now.`, 'fact')]); break; }
      title = `${reg.name} ${INDUSTRY_LABEL[st.industry].toLowerCase()}: ${INDUSTRY_CONDITION_LABEL[st.condition]}`; shape = 'diagnosis';
      say('fact', 'Fact', [C(`${reg.name} ${INDUSTRY_LABEL[st.industry].toLowerCase()} is ${INDUSTRY_CONDITION_LABEL[st.condition].toLowerCase()} ${INDUSTRY_CONDITION_ICON[st.condition]} (strength ${Math.round(st.strength)}).`, 'fact'),
        st.evidence[0] ? C(`Largest strength factor: ${st.evidence[0].label} (+${Math.round(st.evidence[0].value)}).`, 'fact') : null]);
      say('calc', 'Calculated', [C(`Potential ${Math.round(st.potentialOutput)} · effective ${Math.round(st.effectiveOutput)} (${scPct(st.utilization)} of potential) · network access ${scPct(st.networkAccess)}.`, 'calculated'),
        ...st.inputs.map(x => C(`${SUPPLY_LABEL[x.supply]} inputs: ${Math.round(x.supplied)} of ${Math.round(x.demand)} needed (${scPct(x.availability)}).`, 'calculated'))]);
      if (st.constraint) {
        const deps = reg.suppliedBy.filter(d => d.supply === st.constraint!.input).sort((a, b) => b.amount - a.amount || a.providerRegionId.localeCompare(b.providerRegionId));
        const stranded = st.constraint.input ? Object.entries(s.supplies).filter(([c]) => c !== reg.regionId).map(([c, l]) => ({ c, left: (() => { const x = l.find(y => y.supply === st.constraint!.input); return x ? x.production - x.localUse - x.exported : 0; })() })).filter(x => x.left >= 5).sort((a, b) => b.left - a.left || a.c.localeCompare(b.c)) : [];
        say('infer', 'Inference', [C(`Main constraint — ${st.constraint.text}.`, 'inference'),
          deps[0] ? C(`${scName(deps[0].providerRegionId)} is the largest external supplier; a disruption there would deepen this constraint.`, 'inference') : null,
          stranded[0] ? C(`${scName(stranded[0].c)} has about ${Math.round(stranded[0].left)} spare ${SUPPLY_LABEL[st.constraint.input!].toLowerCase()}, but the corridor capacity to reach ${reg.name} is already used — freight links, not supply, are the limit.`, 'calculated') : null,
          C('Options: improve the supplying corridor, develop an alternative supplier, add local capacity, or accept slower effective growth.', 'inference')]);
      } else say('infer', 'Inference', [C('No input or network constraint is limiting it — output is near potential.', 'inference')]);
      break;
    }
    case 'supply_source': {
      const sup = query.supply || (query.industry ? STRATEGIC_INDUSTRY_DEFINITIONS[query.industry].inputRequirements[0]?.supply : null) || null;
      if (!reg || !sup) break;
      title = `Where ${reg.name} gets ${SUPPLY_LABEL[sup].toLowerCase()}`;
      const sp = s.supplies[reg.regionId]?.find(x => x.supply === sup);
      const deps = reg.suppliedBy.filter(d => d.supply === sup).sort((a, b) => b.amount - a.amount || a.providerRegionId.localeCompare(b.providerRegionId));
      say('fact', 'Fact', [C(sp ? `${reg.name} ${SUPPLY_LABEL[sup].toLowerCase()}: ${SUPPLY_CONDITION_LABEL[sp.condition].toLowerCase()} ${SUPPLY_CONDITION_ICON[sp.condition]}.` : `${reg.name} has no ${SUPPLY_LABEL[sup].toLowerCase()} demand or production.`, 'fact')]);
      if (sp) say('calc', 'Calculated', [C(`Needs ${Math.round(sp.localDemand)} · local ${Math.round(sp.localUse)} · imported ${Math.round(sp.imported)} · unmet ${Math.round(sp.unmetDemand)}.`, 'calculated'),
        ...deps.slice(0, 3).map(d => C(`${scName(d.providerRegionId)}: ${scPct(d.share)} (${d.shareBand}) via ${d.path.join('→')} on the ${NATIONAL_NETWORK_LABEL[d.network].toLowerCase()} network.`, 'calculated'))]);
      if (deps.length) say('infer', 'Inference', [C(deps[0].fragile ? `${reg.name} is exposed: no alternative supplier matches ${scName(deps[0].providerRegionId)}.` : (deps.length > 1 ? `${reg.name} draws on several external suppliers, which limits exposure.` : `${reg.name} combines local production with one external supplier.`), 'inference')]);
      break;
    }
    case 'dependents': {
      if (!reg) break;
      const outs = query.industry ? STRATEGIC_INDUSTRY_DEFINITIONS[query.industry].outputs : query.supply ? [query.supply] : STRATEGIC_SUPPLIES;
      const deps = reg.suppliesTo.filter(d => outs.includes(d.supply));
      title = `Who depends on ${reg.name}${query.industry ? ` ${INDUSTRY_LABEL[query.industry].toLowerCase()}` : query.supply ? ` ${SUPPLY_LABEL[query.supply].toLowerCase()}` : ''}`;
      if (!deps.length) { say('fact', 'Fact', [C(`No region currently draws meaningful ${outs.map(o => SUPPLY_LABEL[o].toLowerCase()).join('/')} from ${reg.name}.`, 'fact')]); break; }
      say('calc', 'Calculated', deps.slice(0, 5).map(d => C(`${scName(d.consumerRegionId)} ${INDUSTRY_LABEL[d.consumerIndustry].toLowerCase()} takes ${Math.round(d.amount)} ${SUPPLY_LABEL[d.supply].toLowerCase()} (${scPct(d.share)} of its supply; ${d.importance}).`, 'calculated')));
      say('infer', 'Inference', [C(`${reg.name} is strategically central for ${Array.from(new Set(deps.map(d => scName(d.consumerRegionId)))).join(', ')} — disruption here would spread along those chains.`, 'inference')]);
      break;
    }
    case 'what_if_decline': case 'what_if_build': {
      if (!reg || !nv.inputs) break;
      const sector = query.industry ? STRATEGIC_INDUSTRY_DEFINITIONS[query.industry].livingRegionSectors[0] : query.supply === 'minerals' ? 'mining' : query.supply === 'energy' ? 'energy' : query.supply === 'agricultural_goods' ? 'agriculture' : null;
      const imp = query.topic === 'what_if_build'
        ? projectIndustryImpact(nv.inputs, nv.persisted, v.inputs, v.persisted, { projectType: query.projectType!, regionId: reg.regionId })
        : projectIndustryImpact(nv.inputs, nv.persisted, v.inputs, v.persisted, { regionId: reg.regionId, sectorScale: sector ? { sector: sector as LRSector, factor: 0.5 } : undefined, freightFactor: sector ? undefined : 0.3 });
      title = query.topic === 'what_if_build' ? `What if: ${LR_PROJECT_PROFILE[query.projectType!]?.label || query.projectType!.replace(/_/g, ' ')} in ${reg.name}` : `What if ${reg.name} ${query.industry ? INDUSTRY_LABEL[query.industry].toLowerCase() : 'supply'} declines`;
      shape = 'simulation';
      say('fact', 'Fact', [C('Isolated projection — nothing in the match changes.', 'fact')]);
      const proj = [
        ...imp.industries.slice(0, 5).map(x => C(`${scName(x.regionId)} ${INDUSTRY_LABEL[x.industry].toLowerCase()}: ${INDUSTRY_CONDITION_LABEL[x.from]} → ${INDUSTRY_CONDITION_LABEL[x.to]} (potential ${x.potentialBefore}→${x.potentialAfter}, effective ${x.effectiveBefore}→${x.effectiveAfter}).`, 'projection')),
        ...imp.supplies.slice(0, 3).map(x => C(`${scName(x.regionId)} ${SUPPLY_LABEL[x.supply].toLowerCase()}: ${SUPPLY_CONDITION_LABEL[x.from]} → ${SUPPLY_CONDITION_LABEL[x.to]}${x.demandAfter !== x.demandBefore ? ` (demand ${x.demandBefore}→${x.demandAfter})` : ''}.`, 'projection')),
        ...imp.dependencies.slice(0, 3).map(x => C(`Dependency ${x.id.replace(/^sdep:/, '')}: ${x.from} → ${x.to}.`, 'projection'))
      ];
      say('proj', 'Projection', proj.length ? proj : [C('No industry or supply condition would change measurably.', 'projection')]);
      if (query.topic === 'what_if_build') { const nimp = projectNationalImpact(nv.inputs, nv.persisted, { projectType: query.projectType!, regionId: reg.regionId });
        say('net', 'Projection · networks', nimp.changes.slice(0, 3).map(c => C(`${scName(c.regionId)} ${NATIONAL_NETWORK_LABEL[c.network].toLowerCase()}: ${NATIONAL_CONDITION_LABEL[c.from]} → ${NATIONAL_CONDITION_LABEL[c.to]}.`, 'projection'))); }
      const others = imp.beneficiaries.filter(r => r !== reg.regionId); const rivals = others.filter(r => nv.regionOwners[r] === 'rival');
      if (query.topic === 'what_if_build') say('infer', 'Inference', [
        others.length ? C(`National value: downstream industries in ${others.map(scName).join(', ')} would benefit too.`, 'inference') : C(`National value: the benefit stays mostly in ${reg.name}.`, 'inference'),
        rivals.length ? C(`Public good: rival-controlled ${rivals.map(scName).join(', ')} would gain through the supply chain.`, 'inference') : null,
        imp.supplies.some(x => x.demandAfter > x.demandBefore) ? C('Tradeoff: higher output also raises input demand — watch the suppliers it deepens dependence on.', 'inference') : null]);
      else say('infer', 'Inference', [C(imp.industries.filter(x => x.regionId !== reg.regionId).length ? 'The shock propagates only along real supply dependencies, weakening with distance.' : `The effect stays mostly inside ${reg.name}; other regions have alternatives or little exposure.`, 'inference')]);
      break;
    }
    case 'top_producer': {
      const sup = query.supply || (query.industry ? STRATEGIC_INDUSTRY_DEFINITIONS[query.industry].outputs[0] : null); if (!sup) break;
      title = `Largest ${SUPPLY_LABEL[sup].toLowerCase()} producers`;
      const ranked = Object.entries(s.supplies).map(([c, l]) => ({ c, p: l.find(x => x.supply === sup)?.production || 0 })).filter(x => x.p > 0.5).sort((a, b) => b.p - a.p || a.c.localeCompare(b.c));
      const tot = ranked.reduce((a, x) => a + x.p, 0) || 1;
      say('calc', 'Calculated', ranked.slice(0, 4).map(x => C(`${scName(x.c)}: ${Math.round(x.p)} (${scPct(x.p / tot)} of national ${SUPPLY_LABEL[sup].toLowerCase()}).`, 'calculated')));
      if (ranked[0] && ranked[0].p / tot >= 0.5) say('infer', 'Inference', [C(`${scName(ranked[0].c)} dominates — Australia is concentrated on one supplier here.`, 'inference')]);
      break;
    }
    case 'network_matters': {
      const n = query.network!; const ind = query.industry;
      title = `Why ${reg ? `${reg.name} ` : ''}${NATIONAL_NETWORK_LABEL[n].toLowerCase()} matters${ind ? ` to ${INDUSTRY_LABEL[ind].toLowerCase()}` : ''}`;
      const flows = s.flows.filter(f => f.network === n && (!reg || f.path.includes(reg.regionId)));
      say('fact', 'Fact', [C(`${INDUSTRY_LABEL[ind || 'manufacturing']} depends on the ${NATIONAL_NETWORK_LABEL[n].toLowerCase()} network (weight ${Math.round(((STRATEGIC_INDUSTRY_DEFINITIONS[ind || 'manufacturing'].networkDependencies[n]) || 0) * 100)}%).`, 'fact')]);
      say('calc', 'Calculated', flows.length ? flows.slice(0, 4).map(f => C(`${SUPPLY_LABEL[f.supply]} ${Math.round(f.amount)} moves ${f.path.join('→')}${f.strainedCorridor ? ' (strained corridor)' : ''}.`, 'calculated')) : [C(`No strategic supply currently moves through ${reg ? reg.name : 'this network'} on ${NATIONAL_NETWORK_LABEL[n].toLowerCase()}.`, 'calculated')]);
      say('infer', 'Inference', [C('Corridor capacity limits how much supply can reach downstream industries; a constrained corridor turns a supplier\'s surplus into a customer\'s shortage.', 'inference')]);
      break;
    }
    case 'overdependence': {
      title = 'Is Australia too dependent on one region?';
      const tops = STRATEGIC_SUPPLIES.map(sup => { const ranked = Object.entries(s.supplies).map(([c, l]) => ({ c, p: l.find(x => x.supply === sup)?.production || 0 })).sort((a, b) => b.p - a.p); const tot = ranked.reduce((a, x) => a + x.p, 0); return { sup, c: ranked[0]?.c, share: tot > 0 ? (ranked[0]?.p || 0) / tot : 0, tot }; }).filter(x => x.tot >= 10);
      const conc = tops.filter(x => x.share >= 0.45);
      say('calc', 'Calculated', [...conc.slice(0, 4).map(x => C(`${SUPPLY_LABEL[x.sup]}: ${scName(x.c!)} produces ${scPct(x.share)} nationally.`, 'calculated')),
        C(`${s.national.criticalDependencies.length} critical supply dependenc${s.national.criticalDependencies.length === 1 ? 'y' : 'ies'}; national industrial mix: ${DIVERSITY_LABEL[s.national.diversityBand].toLowerCase()}.`, 'calculated')]);
      say('infer', 'Inference', [C(conc.length || s.national.criticalDependencies.length ? `Yes, in places: ${conc.map(x => SUPPLY_LABEL[x.sup].toLowerCase()).join(', ') || 'critical supply chains'} rely heavily on one region. Developing an alternative supplier reduces national fragility.` : 'Not significantly — supply is spread across several regions right now.', 'inference')]);
      break;
    }
    case 'diversify': {
      if (!reg) break; title = `Diversifying ${reg.name}'s inputs`;
      const fragile = reg.suppliedBy.filter(d => d.importance === 'critical' || d.importance === 'high');
      say('calc', 'Calculated', [C(`${reg.name}: ${DIVERSITY_LABEL[reg.diversityBand].toLowerCase()} economy (diversity ${reg.industrialDiversity}/100), resilience ${reg.resilience}.`, 'calculated'),
        ...fragile.slice(0, 3).map(d => C(`${SUPPLY_LABEL[d.supply]}: ${scName(d.providerRegionId)} supplies ${scPct(d.share)}${d.alternatives.length ? ` (alternatives: ${d.alternatives.map(scName).join(', ')})` : ' (no alternative)'}.`, 'calculated'))]);
      const alt = fragile[0] ? Object.entries(s.supplies).filter(([c, l]) => c !== reg.regionId && c !== fragile[0].providerRegionId && (l.find(x => x.supply === fragile[0].supply)?.production || 0) >= 5).map(([c]) => c) : [];
      say('infer', 'Inference', [fragile[0] ? C(`Options: strengthen corridors to ${alt.length ? alt.map(scName).join(' or ') : 'another producer'}, develop local ${SUPPLY_LABEL[fragile[0].supply].toLowerCase()} capacity, or accept the concentration for its efficiency. Diversifying costs capital and some specialization advantage.`, 'inference') : C(`${reg.name} has no high-importance single-supplier dependency right now.`, 'inference')]);
      break;
    }
  }
  if (!sections.length) say('none', null, [C('No industry or supply-chain data matches that question yet.', 'fact')]);
  return { title, sections, buttons: [], shape };
}


// ---- V10.1 Industries & Supply Chains: UI (read-only renders of the derived snapshot) ---------------------

/** Map layer keys: 'ind' (industry per region) or 'sc:<supply>' (one selected supply chain — never everything at once). */
export type IndustryMapLayer = 'ind' | `sc:${StrategicSupplyKind}`;
export const INDUSTRY_MAP_SUPPLIES: StrategicSupplyKind[] = ['minerals', 'energy', 'agricultural_goods', 'manufactured_goods', 'research_capability'];

export function industryMapBadge(s: IndustriesSupplyChainsState | null, regionId: string, layer: IndustryMapLayer): { text: string; title: string; tone: 'bad' | 'warn' | 'ok' } | null {
  const reg = s?.regions[regionId]; if (!reg || !s) return null;
  if (layer === 'ind') {
    const k = reg.primaryIndustry; if (!k) return null;
    const st = reg.industries[k]!;
    const worst = (Object.values(reg.industries) as IndustryState[]).filter(x => x.strength >= 20 && (x.condition === 'constrained' || x.condition === 'disrupted'))[0];
    return { tone: worst ? (worst.condition === 'disrupted' ? 'bad' : 'warn') : 'ok', text: `${INDUSTRY_ICON[k]} ${INDUSTRY_LABEL[k]} ${INDUSTRY_CONDITION_ICON[st.condition]}${worst && worst.industry !== k ? ` · ${INDUSTRY_ICON[worst.industry]}${INDUSTRY_CONDITION_ICON[worst.condition]}` : ''}`,
      title: `${reg.name}: primary ${INDUSTRY_LABEL[k]} (${INDUSTRY_CONDITION_LABEL[st.condition]}, ${Math.round(st.effectiveOutput)}/${Math.round(st.potentialOutput)})${reg.primaryIndustrialConstraint ? ` — constraint: ${reg.primaryIndustrialConstraint}` : ''}` };
  }
  const sup = layer.slice(3) as StrategicSupplyKind;
  const sp = s.supplies[regionId]?.find(x => x.supply === sup); if (!sp) return null;
  return { tone: sp.condition === 'shortage' ? 'bad' : sp.condition === 'tight' ? 'warn' : 'ok', text: `${SUPPLY_CONDITION_ICON[sp.condition]} ${SUPPLY_CONDITION_LABEL[sp.condition]}${sp.exported >= 1 ? ` ⇢${Math.round(sp.exported)}` : sp.imported >= 1 ? ` ⇠${Math.round(sp.imported)}` : ''}`,
    title: `${reg.name} ${SUPPLY_LABEL[sup]}: produces ${Math.round(sp.production)}, needs ${Math.round(sp.localDemand)}, imports ${Math.round(sp.imported)}, exports ${Math.round(sp.exported)} (${SUPPLY_CONDITION_LABEL[sp.condition]})` };
}

/** Supply-chain overlay for ONE selected supply: provider → consumer lines (≤ V101_LIMITS.mapEdges), width = volume. */
export const IndustrySupplyMapLinks: React.FC<{ state: IndustriesSupplyChainsState; supply: StrategicSupplyKind }> = ({ state, supply }) => {
  const agg = new Map<string, { from: string; to: string; amount: number; strained: boolean }>();
  state.flows.filter(f => f.supply === supply).forEach(f => { const k = `${f.fromRegionId}>${f.toRegionId}`; const cur = agg.get(k) || { from: f.fromRegionId, to: f.toRegionId, amount: 0, strained: false }; cur.amount += f.amount; cur.strained = cur.strained || f.strainedCorridor; agg.set(k, cur); });
  const edges = Array.from(agg.values()).filter(e => REGIONS[e.from] && REGIONS[e.to]).sort((a, b) => b.amount - a.amount || `${a.from}${a.to}`.localeCompare(`${b.from}${b.to}`)).slice(0, V101_LIMITS.mapEdges);
  const major = new Set<string>(); edges.forEach(e => { if (!Array.from(major).some(k => k.endsWith(`>${e.to}`))) major.add(`${e.from}>${e.to}`); });
  return (
    <>
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-testid="sc-map-links">
        {edges.map(e => { const a = REGIONS[e.from].position, b = REGIONS[e.to].position; const isMajor = major.has(`${e.from}>${e.to}`);
          return <line key={`${e.from}>${e.to}`} data-testid={`sc-link-${e.from}-${e.to}`} data-role={isMajor ? 'major' : 'secondary'} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={e.strained ? '#fb923c' : '#a78bfa'} strokeOpacity={0.9} strokeWidth={Math.min(7, 1.5 + e.amount / 4)} strokeDasharray={e.strained ? '5 3' : isMajor ? undefined : '2 3'} strokeLinecap="round" vectorEffect="non-scaling-stroke" />; })}
      </svg>
      {edges.map(e => { const a = REGIONS[e.from].position, b = REGIONS[e.to].position; const isMajor = major.has(`${e.from}>${e.to}`);
        return <div key={`l_${e.from}>${e.to}`} className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 text-[9px] whitespace-nowrap bg-violet-950/90 text-violet-100 px-1 rounded z-[5]" style={{ left: `${a.x * 0.4 + b.x * 0.6}%`, top: `${a.y * 0.4 + b.y * 0.6}%` }} data-testid="sc-link-label">
          {e.from}→{e.to} {Math.round(e.amount)}{isMajor ? ' ★' : ''}{e.strained ? ' ⚠' : ''}</div>; })}
    </>
  );
};

type IndustryImpact = ReturnType<typeof projectIndustryImpact>;

/** Selected-region industry summary (concise) with isolated What-If projections. */
export const RegionIndustryPanel: React.FC<{ state: IndustriesSupplyChainsState; regionId: string; theme: any; owners: Record<string, 'you' | 'rival' | 'neutral'>; whatIf: (change: { projectType?: string; sectorScale?: { sector: LRSector; factor: number } }) => IndustryImpact | null; onAsk?: (q: string) => void }> = ({ state, regionId, theme, owners, whatIf, onAsk }) => {
  const [result, setResult] = useState<{ label: string; impact: IndustryImpact } | null>(null);
  useEffect(() => { setResult(null); }, [regionId]);
  const reg = state.regions[regionId]; if (!reg) return null;
  const inds = (Object.values(reg.industries) as IndustryState[]).filter(x => x.strength >= 10).sort((a, b) => b.effectiveOutput - a.effectiveOutput || a.industry.localeCompare(b.industry)).slice(0, 3);
  const main = inds[0];
  const mainInput = main?.inputs.slice().sort((a, b) => a.availability - b.availability || b.demand - a.demand)[0];
  const supplier = mainInput ? reg.suppliedBy.filter(d => d.supply === mainInput.supply).sort((a, b) => b.amount - a.amount || a.providerRegionId.localeCompare(b.providerRegionId))[0] : undefined;
  const proj = main ? STRATEGIC_INDUSTRY_DEFINITIONS[main.industry].relevantInfrastructureTypes[0] : null;
  const run = (label: string, change: Parameters<typeof whatIf>[0]) => { const impact = whatIf(change); if (impact) setResult({ label, impact }); };
  return (
    <section aria-label={`${reg.name} industry`} className={`${theme.card} ${theme.border} border rounded-lg p-3 mt-3 text-xs`} data-testid="sc-region-panel">
      <div className="flex justify-between items-center"><div className="font-bold text-sm">🏭 {reg.name} · industry</div><div className="opacity-80">{DIVERSITY_LABEL[reg.diversityBand]} · resilience {reg.resilience}</div></div>
      {inds.length ? inds.map(st => (
        <div key={st.industry} className="flex justify-between gap-2" data-testid={`sc-industry-${st.industry}`}>
          <span>{INDUSTRY_ICON[st.industry]} {INDUSTRY_LABEL[st.industry]}</span>
          <span className="font-semibold">{INDUSTRY_CONDITION_ICON[st.condition]} {INDUSTRY_CONDITION_LABEL[st.condition]}</span>
          <span className="font-mono opacity-80">{Math.round(st.effectiveOutput)}/{Math.round(st.potentialOutput)}</span>
        </div>
      )) : <div className="opacity-70">No significant industry yet.</div>}
      {mainInput && <div className="mt-1">Main input: <b>{SUPPLY_LABEL[mainInput.supply]}</b> ({Math.round(mainInput.availability * 100)}%){supplier ? <> · main supplier <b>{REGIONS[supplier.providerRegionId]?.name || supplier.providerRegionId}</b> ({supplier.shareBand})</> : null}</div>}
      {reg.primaryIndustrialConstraint && <div className="text-amber-300">Main constraint: {reg.primaryIndustrialConstraint}</div>}
      <div className="flex flex-wrap gap-2 mt-1">
        {proj && <button type="button" className="underline" data-testid="sc-whatif-build" onClick={() => run(`${LR_PROJECT_PROFILE[proj]?.label || proj.replace(/_/g, ' ')} in ${reg.name}`, { projectType: proj })}>What if we build {LR_PROJECT_PROFILE[proj]?.label || proj.replace(/_/g, ' ')}?</button>}
        {main && <button type="button" className="underline" data-testid="sc-whatif-decline" onClick={() => run(`${reg.name} ${INDUSTRY_LABEL[main.industry].toLowerCase()} declines`, { sectorScale: { sector: STRATEGIC_INDUSTRY_DEFINITIONS[main.industry].livingRegionSectors[0], factor: 0.5 } })}>What if {INDUSTRY_LABEL[main.industry].toLowerCase()} declines?</button>}
      </div>
      {result && (
        <div className="mt-2 p-2 rounded border border-violet-600/50" data-testid="sc-whatif-result">
          <div className="font-semibold">Projection · {result.label} (nothing changes in the match)</div>
          {result.impact.industries.length ? result.impact.industries.slice(0, 5).map(x => <div key={`${x.regionId}_${x.industry}`}>{REGIONS[x.regionId]?.name || x.regionId} {INDUSTRY_LABEL[x.industry].toLowerCase()}: {INDUSTRY_CONDITION_LABEL[x.from]} → {INDUSTRY_CONDITION_LABEL[x.to]} (effective {x.effectiveBefore} → {x.effectiveAfter})</div>) : <div>No measurable industry change.</div>}
          {result.impact.supplies.slice(0, 3).map(x => <div key={`${x.regionId}_${x.supply}`}>{REGIONS[x.regionId]?.name || x.regionId} {SUPPLY_LABEL[x.supply].toLowerCase()}: {SUPPLY_CONDITION_LABEL[x.from]} → {SUPPLY_CONDITION_LABEL[x.to]}{x.demandAfter !== x.demandBefore ? ` (demand ${x.demandBefore} → ${x.demandAfter})` : ''}</div>)}
          {(() => { const others = result.impact.beneficiaries.filter(r => r !== regionId); const rivals = others.filter(r => owners[r] === 'rival'); return (<>
            {others.length > 0 && <div className="mt-1">Downstream benefit: {others.map(r => REGIONS[r]?.name || r).join(', ')}.</div>}
            {rivals.length > 0 && <div className="text-amber-300">Public good: rival-controlled {rivals.map(r => REGIONS[r]?.name || r).join(', ')} would gain too.</div>}
          </>); })()}
          {onAsk && <button type="button" className="underline mt-1" onClick={() => onAsk(`Why is ${reg.name} ${main ? INDUSTRY_LABEL[main.industry].toLowerCase() : 'industry'} ${main?.condition || 'doing'}?`)}>Ask the Game</button>}
        </div>
      )}
    </section>
  );
};

/** PLAY: ≤2 industrial conditions, only when something is actually constrained. */
export const IndustryPlayStrip: React.FC<{ state: IndustriesSupplyChainsState | null; focusRegions: string[]; theme: any; onAsk: (q: string) => void; onMap: (layer: IndustryMapLayer) => void }> = ({ state, focusRegions, theme, onAsk, onMap }) => {
  const items = industryPlayStrip(state, focusRegions);
  if (!items.length || !state) return null;
  const first = state.bottlenecks.find(b => b.regionId === items[0].regionId);
  return (
    <section aria-label="Industry conditions" className={`${theme.card} ${theme.border} border rounded-lg px-3 py-2 text-xs flex flex-wrap items-center gap-2`} data-testid="sc-play-strip">
      <span className="font-bold uppercase tracking-wide opacity-70">Industry</span>
      {items.map(it => <button key={it.text} type="button" onClick={() => onMap(first?.input ? `sc:${first.input}` : 'ind')} className={`px-2 py-0.5 rounded border ${it.tone === 'critical' ? 'border-red-500' : 'border-amber-500'}`} data-testid="sc-play-item" title="Show on the map">{it.text}</button>)}
      {first && <button type="button" className="underline opacity-80" onClick={() => onAsk(`Why is ${REGIONS[first.regionId]?.name || first.regionId} ${INDUSTRY_LABEL[first.industry].toLowerCase()} constrained?`)}>Why?</button>}
    </section>
  );
};

/** INTELLIGENCE › Industries & Supply Chains. */
export const IndustriesIntelPanel: React.FC<{ state: IndustriesSupplyChainsState; theme: any; onAsk: (q: string) => void; onMap: (layer: IndustryMapLayer) => void }> = ({ state, theme, onAsk, onMap }) => {
  const [tab, setTab] = useState<'overview' | 'industries' | 'supplies' | 'dependencies' | 'bottlenecks' | 'specialization' | 'resilience'>('overview');
  const n = state.national; const regs = Object.values(state.regions);
  return (
    <section aria-labelledby="sc-intel-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} text-sm`} data-testid="sc-intel-panel">
      <div className="flex justify-between items-center"><h3 id="sc-intel-h" className="font-bold">🏭 Industries &amp; Supply Chains</h3><span className="text-xs opacity-80">Mix: {DIVERSITY_LABEL[n.diversityBand]}</span></div>
      <div className="flex flex-wrap gap-1 mt-2 text-xs">{(['overview', 'industries', 'supplies', 'dependencies', 'bottlenecks', 'specialization', 'resilience'] as const).map(t => <button key={t} type="button" onClick={() => setTab(t)} className={`px-1.5 py-0.5 rounded border ${tab === t ? 'border-violet-400 font-bold' : theme.border}`} data-testid={`sc-intel-tab-${t}`}>{t}</button>)}</div>
      <div className="mt-2 text-xs space-y-0.5" data-testid="sc-intel-body">
        {tab === 'overview' && <>
          <div>Strongest: {n.strongestIndustries.map(k => `${INDUSTRY_ICON[k]} ${INDUSTRY_LABEL[k]}`).join(', ') || '—'}</div>
          <div>Constrained: {n.constrainedIndustries.map(k => INDUSTRY_LABEL[k]).join(', ') || 'none'}</div>
          <div>Shortages: {n.shortages.map(s => SUPPLY_LABEL[s]).join(', ') || 'none'} · Surpluses: {n.surpluses.map(s => SUPPLY_LABEL[s]).join(', ') || 'none'}</div>
          {n.primaryIndustrialRisk && <div className="text-amber-300">Risk: {n.primaryIndustrialRisk}</div>}
          {n.primaryIndustrialOpportunity && <div className="text-emerald-300">Opportunity: {n.primaryIndustrialOpportunity}</div>}
          {state.history.length > 0 && <div className="mt-1"><b>Recent structural changes</b>{state.history.slice(-4).reverse().map(h => <div key={h.id}>Round {h.turn}: {h.summary}</div>)}</div>}
        </>}
        {tab === 'industries' && STRATEGIC_INDUSTRIES.filter(k => n.output[k]).map(k => { const inRegions = regs.filter(r => r.industries[k] && r.industries[k]!.effectiveOutput >= 5).sort((a, b) => b.industries[k]!.effectiveOutput - a.industries[k]!.effectiveOutput);
          return <div key={k}>{INDUSTRY_ICON[k]} {INDUSTRY_LABEL[k]} — national {Math.round(n.output[k]!)} · {inRegions.slice(0, 3).map(r => `${r.regionId} ${INDUSTRY_CONDITION_LABEL[r.industries[k]!.condition].toLowerCase()} ${Math.round(r.industries[k]!.effectiveOutput)}/${Math.round(r.industries[k]!.potentialOutput)}`).join(', ')}</div>; })}
        {tab === 'supplies' && STRATEGIC_SUPPLIES.map(s => { const rows = Object.entries(state.supplies).map(([c, l]) => ({ c, x: l.find(y => y.supply === s) })).filter(r => r.x);
          if (!rows.length) return null; const shortIn = rows.filter(r => r.x!.condition === 'shortage' || r.x!.condition === 'tight').map(r => r.c);
          return <div key={s} className="flex justify-between gap-2"><span>{SUPPLY_LABEL[s]} — top producer {n.topProducer[s] || '—'}{shortIn.length ? ` · tight in ${shortIn.join(', ')}` : ''}</span>{SUPPLY_TRANSPORT_NETWORK[s] && <button type="button" className="underline" onClick={() => onMap(`sc:${s}`)}>Map</button>}</div>; })}
        {tab === 'dependencies' && (state.dependencies.length ? state.dependencies.slice(0, 8).map(d => <div key={d.id}>{d.fragile ? '⚠' : '⛓'} {d.consumerRegionId} {INDUSTRY_LABEL[d.consumerIndustry].toLowerCase()} ← {d.providerRegionId} {SUPPLY_LABEL[d.supply].toLowerCase()} {Math.round(d.share * 100)}% ({d.importance}, {d.shareBand}){d.alternatives.length ? ` · alt ${d.alternatives.join(', ')}` : ' · no alternative'}</div>) : <div className="opacity-70">No meaningful supply dependencies.</div>)}
        {tab === 'bottlenecks' && (state.bottlenecks.length ? state.bottlenecks.slice(0, 6).map(b => <div key={b.id}>{b.severity === 'critical' ? '⛔' : '⚠'} {b.reason}{b.affectedRegions.length > 1 ? ` Downstream: ${b.affectedRegions.slice(1).join(', ')}.` : ''}</div>) : <div className="opacity-70">No supply-chain bottlenecks.</div>)}
        {tab === 'specialization' && regs.map(r => <div key={r.regionId}>{r.regionId}: {DIVERSITY_LABEL[r.diversityBand]} ({r.industrialDiversity}/100){r.primaryIndustry ? ` · led by ${INDUSTRY_LABEL[r.primaryIndustry]}` : ''}</div>)}
        {tab === 'resilience' && regs.map(r => <div key={r.regionId}>{r.regionId}: {r.resilience}{r.suppliedBy.filter(d => d.fragile).length ? ` — fragile: ${r.suppliedBy.filter(d => d.fragile).map(d => `${SUPPLY_LABEL[d.supply].toLowerCase()} from ${d.providerRegionId}`).join(', ')}` : ''}</div>)}
      </div>
      <div className="flex flex-wrap gap-2 mt-2 text-xs">{['Is Australia too dependent on one region?', 'Which region produces the most minerals?', 'Where are the supply chain bottlenecks?'].map(q => <button key={q} type="button" className="underline" onClick={() => onAsk(q)}>{q}</button>)}</div>
    </section>
  );
};

/** Debrief: structural supply-chain turning points from the bounded history (never invented). */
export function buildIndustryDebrief(p: IndustriesPersisted | null): string[] {
  if (!p || !p.history.length) return [];
  return p.history.filter(h => h.kind !== 'industry_recovered' || true).slice(-6).map(h => `R${h.turn}: ${h.summary}`);
}

/** LAB › V10.1 Industries & Supply Chains Inspector. Observes only. */
export const IndustriesInspector: React.FC<{ state: IndustriesSupplyChainsState | null; persisted: IndustriesPersisted | null; theme: any; diag: { recomputes: number; lastReason: string; lastMs: number; eventsEmitted: number }; enabled: boolean }> = ({ state, persisted, theme, diag, enabled }) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('overview');
  const [focus, setFocus] = useState('VIC');
  const [tests, setTests] = useState<V9SelfTestResult[] | null>(null);
  const [busy, setBusy] = useState(false);
  const tabs = ['overview', 'regional industries', 'supply production', 'local demand', 'interregional allocation', 'dependencies', 'bottlenecks', 'industry inputs', 'industry outputs', 'diversity', 'world reaction', 'history', 'recompute', 'performance', 'self-tests'];
  const issues = state ? validateIndustriesSupplyChainsState(state) : [];
  const runTests = () => { if (busy) return; setBusy(true); try { setTests(/* V10.1 (SECTION 20BK): isolated from the live match */ runIsolatedSuite(() => gameSelfTests.runV101IndustriesSupplyChainsSelfTests())); } catch (err) { console.error('[V10.1 self-tests]', err); } finally { setBusy(false); } };
  const reg = state?.regions[focus];
  return (
    <section aria-labelledby="sc-lab-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs`} data-testid="sc-inspector">
      <div className="flex items-center justify-between"><h3 id="sc-lab-h" className="font-bold text-sm">🏭 V10.1 Industries &amp; Supply Chains Inspector</h3><button type="button" className="underline" onClick={() => setOpen(o => !o)} data-testid="sc-inspector-toggle">{open ? 'Hide' : 'Inspect'}</button></div>
      <div className="opacity-80">{enabled ? (state ? `rev ${state.revision} · round ${state.lastUpdatedTurn} · ${state.dependencies.length} dependencies · ${state.bottlenecks.length} bottlenecks · ${state.flows.length} flows · validation ${issues.length ? `${issues.length} issue(s)` : 'OK'}` : 'waiting for National Systems') : 'Industries & Supply Chains is OFF (V10.0 continues without industry effects)'}</div>
      {open && (
        <div className="mt-2">
          <div className="flex flex-wrap gap-1">{tabs.map(t => <button key={t} type="button" onClick={() => setTab(t)} className={`px-1.5 py-0.5 rounded border ${tab === t ? 'border-violet-400 font-bold' : theme.border}`} data-testid={`sc-tab-${t.replace(/ /g, '-')}`}>{t}</button>)}</div>
          {state && ['regional industries', 'industry inputs', 'industry outputs'].includes(tab) && <label className="block mt-1">Region <select value={focus} onChange={e => setFocus(e.target.value)} className="bg-transparent border rounded px-1">{Object.keys(state.regions).map(c => <option key={c} value={c}>{c}</option>)}</select></label>}
          <div className="mt-2 max-h-72 overflow-auto font-mono" data-testid="sc-inspector-body">
            {!state && tab !== 'self-tests' && <div>No snapshot.</div>}
            {state && tab === 'overview' && <div>{JSON.stringify({ ...state.national, output: undefined })}<div>hash {state.hashes.inputs} · V10.0 {state.hashes.national}</div>{issues.map(x => <div key={x} className="text-rose-300">{x}</div>)}</div>}
            {reg && tab === 'regional industries' && (Object.values(reg.industries) as IndustryState[]).map(st => <div key={st.industry} className="mb-1">
              <div>{INDUSTRY_LABEL[st.industry]} potential {st.potentialOutput} (strength {st.strength}) · inputs {Math.round(st.inputAvailability * 100)}% · network {Math.round(st.networkAccess * 100)}% · effective {st.effectiveOutput} · {st.condition}{st.constraint ? ` · ${st.constraint.kind}` : ''}</div>
              <div className="opacity-80">factors: {st.potentialFactors.map(f => `${f.value >= 0 ? '+' : ''}${Math.round(f.value)} ${f.label}`).join(', ')}</div></div>)}
            {state && tab === 'supply production' && Object.entries(state.supplies).map(([c, l]) => <div key={c}>{c}: {l.map(x => `${x.supply} ${x.production}`).join(' · ')}</div>)}
            {state && tab === 'local demand' && Object.entries(state.supplies).map(([c, l]) => <div key={c}>{c}: {l.filter(x => x.localDemand > 0).map(x => `${x.supply} d${x.localDemand} local ${x.localUse} unmet ${x.unmetDemand} (${x.condition})`).join(' · ') || '—'}</div>)}
            {state && tab === 'interregional allocation' && (state.flows.length ? state.flows.map((f, k) => <div key={k}>{f.supply}: {f.fromRegionId}→{f.toRegionId} {f.amount} via {f.path.join('→')} on {f.network}{f.strainedCorridor ? ' (strained corridor)' : ''}</div>) : <div>No interregional supply.</div>)}
            {state && tab === 'dependencies' && (state.dependencies.length ? state.dependencies.map(d => <div key={d.id}>{d.id} {d.importance}/{d.shareBand} {Math.round(d.share * 100)}% alt[{d.alternatives.join(',')}] {d.fragile ? 'fragile' : ''} path {d.path.join('→')}</div>) : <div>None.</div>)}
            {state && tab === 'bottlenecks' && (state.bottlenecks.length ? state.bottlenecks.map(b => <div key={b.id}>{b.id} {b.kind} {b.severity}: {b.reason} → affects {b.affectedRegions.join(',')}</div>) : <div>None.</div>)}
            {reg && tab === 'industry inputs' && (Object.values(reg.industries) as IndustryState[]).map(st => <div key={st.industry}>{st.industry}: {st.inputs.map(x => `${x.supply} ${x.supplied}/${x.demand} (${x.importance})`).join(' · ') || 'no inputs'}</div>)}
            {reg && tab === 'industry outputs' && (Object.values(reg.industries) as IndustryState[]).map(st => <div key={st.industry}>{st.industry}: {st.outputs.map(x => `${x.supply} ${x.amount}`).join(' · ') || 'service / throughput'}</div>)}
            {state && tab === 'diversity' && Object.values(state.regions).map(r => <div key={r.regionId}>{r.regionId}: {r.diversityBand} {r.industrialDiversity}/100 · resilience {r.resilience} · primary {r.primaryIndustry || '—'}</div>)}
            {tab === 'world reaction' && <div>events emitted {diag.eventsEmitted} · kinds: {SWR_SC_KINDS.join(', ')}{persisted && Object.entries(persisted.cooldowns).slice(0, 10).map(([k, v]) => <div key={k}>cooldown {k} → R{v}</div>)}</div>}
            {tab === 'history' && ((persisted?.history || []).length ? persisted!.history.map(h => <div key={h.id}>R{h.turn} {h.kind}: {h.summary}</div>) : <div>No supply-chain history yet (none is invented for older saves).</div>)}
            {tab === 'recompute' && <div>last reason: {diag.lastReason} · recomputes {diag.recomputes} · persisted rev {persisted?.revision ?? '—'} · initialized {persisted?.initializedTurn ?? '—'}</div>}
            {tab === 'performance' && <div>last {diag.lastMs} ms · snapshot {state?.computeMs ?? '—'} ms · bounds: passes {V101_LIMITS.maxPasses}, flows {V101_LIMITS.flows}, history {V101_LIMITS.history}, map edges {V101_LIMITS.mapEdges}</div>}
            {tab === 'self-tests' && <div><button type="button" className={`px-2 py-1 rounded border ${theme.border}`} onClick={runTests} disabled={busy} data-testid="sc-run-tests">{busy ? 'Running…' : 'Run V10.1 self-tests'}</button>
              {tests && <div data-testid="sc-test-results">{tests.filter(t => t.passed).length}/{tests.length} passed{tests.filter(t => !t.passed).map(t => <div key={t.id} className="text-rose-300">{t.id}: {t.detail}</div>)}</div>}</div>}
          </div>
        </div>
      )}
    </section>
  );
};

// ---- V10.1 Industries & Supply Chains self-tests (pure, deterministic, bounded) ----------------------------


