// <imports> written by `npm run imports`: do not edit this block
import React, { useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import { REGIONS } from '../data/regions-challenges-goods';
import { type InfrastructureProjectType } from '../data/types';
import { type V9SelfTestResult } from '../screens/play-experience';
import { type GIAnswerSection, type GIAnswerShape, type GIClaim, type GIComposePart, type GIWorld } from '../advice/game-intelligence-2';
import { type StrategicWorldEvent, SWR_IN_KINDS, type SWRKind } from './world-reactions';
import { type LRClaim } from './living-regions';
import {
  computeNationalSystems, NATIONAL_NETWORK_LABEL, NATIONAL_NETWORKS, NATIONAL_RESILIENCE_LABEL, NATIONAL_STATUS_FACTOR, type NationalNetworkKind,
  nationalProjectNetworkEffects, type NationalResilienceBand, type NationalSystemsInputs, type NationalSystemsPersisted, type NationalSystemsState,
  NS_COND_RANK, nsClaim, nsRegionInText,
} from './national-systems';
import {
  computeIndustriesSupplyChains, type IndustriesInputs, type IndustriesPersisted, type IndustriesSupplyChainsState, INDUSTRY_CONDITION_LABEL,
  INDUSTRY_LABEL, type IndustryCondition, type IndustryState, STRATEGIC_INDUSTRIES, STRATEGIC_INDUSTRY_DEFINITIONS, type StrategicIndustryKind,
  type StrategicSupplyKind, SUPPLY_LABEL, type SupplyCondition, type SupplyDependency,
} from './industries';
import { runIsolatedSuite } from '../core/engine-integrity';
// </imports>
// ============================================================================
// SECTION 20U: V10.2 STRATEGIC INFRASTRUCTURE NETWORKS
// Derived only. Owns how canonical infrastructure projects COMBINE into strategic systems: membership,
// corridors, coverage, continuity, redundancy, critical points, gateways, hubs, maturity, resilience and
// network identity. It never funds, builds, repairs, upgrades, maintains or bonuses a project (Infrastructure
// Engine), never owns capacity (V10.0) and never owns industrial supply (V10.1).
// ============================================================================

export type StrategicInfrastructureNetworkKind = 'freight' | 'energy' | 'water' | 'trade' | 'digital' | 'mobility';
export type InfrastructureNetworkRole = 'node' | 'corridor' | 'hub' | 'generator' | 'storage' | 'gateway' | 'backbone' | 'local_support';
export type InfrastructureNetworkMaturity = 'fragmented' | 'emerging' | 'connected' | 'integrated' | 'national_backbone';
export type InfrastructureNetworkCondition = 'underdeveloped' | 'healthy' | 'strained' | 'bottlenecked' | 'fragile' | 'disrupted';
export type InfrastructureRedundancyBand = 'none' | 'low' | 'moderate' | 'high';

export const INFRA_NETWORK_KINDS: StrategicInfrastructureNetworkKind[] = ['freight', 'energy', 'water', 'trade', 'digital', 'mobility'];
export const INFRA_NETWORK_LABEL: Record<StrategicInfrastructureNetworkKind, string> = { freight: 'Freight', energy: 'Energy', water: 'Water', trade: 'Trade', digital: 'Digital', mobility: 'Mobility' };
export const INFRA_NETWORK_ICON: Record<StrategicInfrastructureNetworkKind, string> = { freight: '🚆', energy: '⚡', water: '💧', trade: '🚢', digital: '🛰', mobility: '🚄' };
export const INFRA_MATURITY_LABEL: Record<InfrastructureNetworkMaturity, string> = { fragmented: 'Fragmented', emerging: 'Emerging', connected: 'Connected', integrated: 'Integrated', national_backbone: 'National backbone' };
export const INFRA_CONDITION_LABEL: Record<InfrastructureNetworkCondition, string> = { underdeveloped: 'Underdeveloped', healthy: 'Healthy', strained: 'Strained', bottlenecked: 'Bottlenecked', fragile: 'Fragile', disrupted: 'Disrupted' };
export const INFRA_CONDITION_ICON: Record<InfrastructureNetworkCondition, string> = { underdeveloped: '▫', healthy: '✓', strained: '●', bottlenecked: '⚠', fragile: '◇', disrupted: '⛔' };
export const INFRA_ROLE_LABEL: Record<InfrastructureNetworkRole, string> = { node: 'Node', corridor: 'Corridor', hub: 'Hub', generator: 'Generator', storage: 'Storage', gateway: 'Gateway', backbone: 'Backbone', local_support: 'Local support' };
/** Which V10.0 network supplies topology + capacity for each kind (mobility rides the land/Bass corridors). */
export const INFRA_KIND_NETWORK: Record<StrategicInfrastructureNetworkKind, NationalNetworkKind> = { freight: 'freight', energy: 'energy', water: 'water', trade: 'trade', digital: 'digital', mobility: 'freight' };
/** Roles that carry a network across a V10.0 corridor into a neighbouring member / endpoint region. */
const V102_REACH_ROLES: InfrastructureNetworkRole[] = ['corridor', 'backbone', 'hub', 'gateway', 'generator'];
export const V102_MATURITY_RANK: Record<InfrastructureNetworkMaturity, number> = { fragmented: 0, emerging: 1, connected: 2, integrated: 3, national_backbone: 4 };
const V102_RED_RANK: Record<InfrastructureRedundancyBand, number> = { none: 0, low: 1, moderate: 2, high: 3 };
export const V102_LIMITS = { history: 30, memory: 40, cooldowns: 80, criticalPoints: 24, missingLinks: 12, evidence: 6, eventCooldownTurns: 2, opportunities: 6 } as const;

export interface InfrastructureNetworkProfile {
  projectType: InfrastructureProjectType;
  contributesTo: Array<{ network: StrategicInfrastructureNetworkKind; role: InfrastructureNetworkRole; capacityWeight: number; connectivityWeight: number; resilienceWeight: number }>;
  compatibleNetworkTags: string[]; bridgeCapable: boolean; endpointCapable: boolean;
}
const ip = (projectType: InfrastructureProjectType, contributesTo: InfrastructureNetworkProfile['contributesTo'], tags: string[], bridgeCapable: boolean, endpointCapable = true): InfrastructureNetworkProfile => ({ projectType, contributesTo, compatibleNetworkTags: tags, bridgeCapable, endpointCapable });
/** Sidecar profiles for every ACTUAL project type (canonical project objects are never mutated). */
export const INFRA_NETWORK_PROFILES: Record<InfrastructureProjectType, InfrastructureNetworkProfile> = {
  high_speed_rail: ip('high_speed_rail', [{ network: 'mobility', role: 'backbone', capacityWeight: 0.9, connectivityWeight: 1, resilienceWeight: 0.5 }, { network: 'trade', role: 'local_support', capacityWeight: 0.2, connectivityWeight: 0.2, resilienceWeight: 0.1 }], ['passenger_rail'], true),
  inland_rail_hub: ip('inland_rail_hub', [{ network: 'freight', role: 'hub', capacityWeight: 1, connectivityWeight: 1, resilienceWeight: 0.6 }, { network: 'trade', role: 'local_support', capacityWeight: 0.3, connectivityWeight: 0.3, resilienceWeight: 0.2 }], ['freight_rail'], true),
  freight_rail_upgrade: ip('freight_rail_upgrade', [{ network: 'freight', role: 'corridor', capacityWeight: 1, connectivityWeight: 1, resilienceWeight: 0.5 }, { network: 'trade', role: 'local_support', capacityWeight: 0.3, connectivityWeight: 0.2, resilienceWeight: 0.1 }], ['freight_rail'], true),
  remote_logistics_base: ip('remote_logistics_base', [{ network: 'freight', role: 'node', capacityWeight: 0.5, connectivityWeight: 0.6, resilienceWeight: 0.4 }, { network: 'mobility', role: 'node', capacityWeight: 0.4, connectivityWeight: 0.5, resilienceWeight: 0.3 }], ['frontier_logistics'], false),
  automated_port: ip('automated_port', [{ network: 'trade', role: 'gateway', capacityWeight: 1, connectivityWeight: 0.8, resilienceWeight: 0.6 }, { network: 'freight', role: 'node', capacityWeight: 0.4, connectivityWeight: 0.4, resilienceWeight: 0.3 }], ['port'], false),
  port_expansion: ip('port_expansion', [{ network: 'trade', role: 'gateway', capacityWeight: 0.8, connectivityWeight: 0.8, resilienceWeight: 0.6 }, { network: 'freight', role: 'node', capacityWeight: 0.4, connectivityWeight: 0.4, resilienceWeight: 0.3 }], ['port'], false),
  renewable_grid: ip('renewable_grid', [{ network: 'energy', role: 'backbone', capacityWeight: 1, connectivityWeight: 1, resilienceWeight: 0.6 }], ['grid'], true),
  offshore_wind_farm: ip('offshore_wind_farm', [{ network: 'energy', role: 'generator', capacityWeight: 0.8, connectivityWeight: 0.4, resilienceWeight: 0.5 }], ['generation'], false),
  hydro_expansion: ip('hydro_expansion', [{ network: 'energy', role: 'generator', capacityWeight: 0.8, connectivityWeight: 0.4, resilienceWeight: 0.6 }, { network: 'water', role: 'storage', capacityWeight: 0.4, connectivityWeight: 0.3, resilienceWeight: 0.5 }], ['generation', 'water_storage'], false),
  green_hydrogen_terminal: ip('green_hydrogen_terminal', [{ network: 'energy', role: 'gateway', capacityWeight: 0.5, connectivityWeight: 0.4, resilienceWeight: 0.4 }, { network: 'trade', role: 'gateway', capacityWeight: 0.4, connectivityWeight: 0.4, resilienceWeight: 0.3 }], ['export_terminal'], false),
  water_pipeline: ip('water_pipeline', [{ network: 'water', role: 'corridor', capacityWeight: 1, connectivityWeight: 1, resilienceWeight: 0.5 }], ['pipeline'], true),
  desalination_plant: ip('desalination_plant', [{ network: 'water', role: 'generator', capacityWeight: 0.9, connectivityWeight: 0.4, resilienceWeight: 0.6 }], ['water_supply'], false),
  subsea_cable_hub: ip('subsea_cable_hub', [{ network: 'digital', role: 'gateway', capacityWeight: 1, connectivityWeight: 0.9, resilienceWeight: 0.7 }], ['cable'], true),
  data_center: ip('data_center', [{ network: 'digital', role: 'node', capacityWeight: 0.6, connectivityWeight: 0.4, resilienceWeight: 0.3 }], ['compute'], false),
  research_campus: ip('research_campus', [{ network: 'digital', role: 'node', capacityWeight: 0.4, connectivityWeight: 0.4, resilienceWeight: 0.3 }], ['research'], false),
  tech_innovation_park: ip('tech_innovation_park', [{ network: 'digital', role: 'node', capacityWeight: 0.5, connectivityWeight: 0.4, resilienceWeight: 0.3 }], ['technology'], false),
  advanced_manufacturing: ip('advanced_manufacturing', [{ network: 'freight', role: 'local_support', capacityWeight: 0.2, connectivityWeight: 0.1, resilienceWeight: 0 }], ['industrial_demand'], false),
  tourism_precinct: ip('tourism_precinct', [{ network: 'mobility', role: 'local_support', capacityWeight: 0.2, connectivityWeight: 0.2, resilienceWeight: 0.1 }], ['visitor_demand'], false)
};

export interface InfrastructureNetworkArchetype { id: string; label: string; networkKind: StrategicInfrastructureNetworkKind; requiredRegions?: string[]; minimumRegions: number; requiredRoles: InfrastructureNetworkRole[]; strategicDescription: string }
/** Curated identities. Recognition ALWAYS comes from derived topology — never from a checkbox. */
export const INFRA_NETWORK_ARCHETYPES: InfrastructureNetworkArchetype[] = [
  { id: 'eastern_freight_spine', label: 'Eastern Freight Spine', networkKind: 'freight', requiredRegions: ['QLD', 'NSW', 'VIC'], minimumRegions: 3, requiredRoles: [], strategicDescription: 'Moves mineral inputs toward Victorian manufacturing and carries east-coast trade.' },
  { id: 'transcontinental_freight', label: 'Trans-Continental Freight Corridor', networkKind: 'freight', requiredRegions: ['WA', 'SA'], minimumRegions: 3, requiredRoles: [], strategicDescription: 'Links Western Australian supply to the eastern economy through South Australia.' },
  { id: 'northern_export_corridor', label: 'Northern Export Corridor', networkKind: 'trade', requiredRegions: ['NT', 'QLD'], minimumRegions: 2, requiredRoles: ['gateway'], strategicDescription: 'Northern export access through Darwin and Queensland ports.' },
  { id: 'southern_energy_network', label: 'Southern Energy Network', networkKind: 'energy', requiredRegions: ['SA', 'VIC'], minimumRegions: 3, requiredRoles: [], strategicDescription: 'Southern generation supporting Victorian industry and technology.' },
  { id: 'eastern_energy_grid', label: 'Eastern Energy Grid', networkKind: 'energy', requiredRegions: ['QLD', 'NSW'], minimumRegions: 3, requiredRoles: [], strategicDescription: 'East-coast generation and transmission.' },
  { id: 'national_digital_backbone', label: 'National Digital Backbone', networkKind: 'digital', minimumRegions: 5, requiredRoles: ['gateway'], strategicDescription: 'International cable access reaching most of the country.' },
  { id: 'south_east_mobility', label: 'South-East Mobility Corridor', networkKind: 'mobility', requiredRegions: ['NSW', 'VIC'], minimumRegions: 2, requiredRoles: [], strategicDescription: 'Fast passenger connectivity between Sydney and Melbourne.' },
  { id: 'sa_water_security', label: 'South Australian Water Security System', networkKind: 'water', requiredRegions: ['SA'], minimumRegions: 2, requiredRoles: [], strategicDescription: 'Water supply and transfer protecting South Australian growth.' },
  { id: 'export_gateway_system', label: 'Export Gateway System', networkKind: 'trade', minimumRegions: 4, requiredRoles: ['gateway', 'gateway'], strategicDescription: 'Several national trade gateways sharing export load.' }
];

export interface InfrastructureNetworkEvidence { label: string; value: number | string; source: string }
export interface InfrastructureCriticalPoint { id: string; type: 'project' | 'region' | 'link'; subjectId: string; networkId: string; severity: 'meaningful' | 'major' | 'critical'; affectedRegions: string[]; affectedIndustries: string[]; reason: string }
export interface InfrastructureMissingLink { networkKind: StrategicInfrastructureNetworkKind; networkId: string | null; fromRegionId: string; toRegionId: string; strategicImportance: string; candidateProjectIds: string[]; reason: string }
export interface StrategicInfrastructureNetworkEffect { networkId: string; networkKind: StrategicInfrastructureNetworkKind; kind: 'capacity_support' | 'bottleneck_relief' | 'resilience_support' | 'dependency_reduction' | 'industry_enablement' | 'trade_access' | 'mobility_access'; regionIds: string[]; magnitude: number; evidence: InfrastructureNetworkEvidence[] }
export interface StrategicInfrastructureNetwork {
  id: string; networkKind: StrategicInfrastructureNetworkKind; name: string; archetypeId: string | null; archetypeComplete: boolean;
  memberProjectIds: string[]; impairedProjectIds: string[]; regionIds: string[]; memberRegionIds: string[]; linkIds: string[]; brokenLinkIds: string[]; endpointRegionIds: string[];
  criticalProjectIds: string[]; criticalRegionIds: string[]; criticalLinkIds: string[]; hubRegionIds: string[]; bridgeRegionIds: string[]; gatewayProjectIds: string[];
  coverage: number; continuity: number; effectiveCapacity: number; demand: number; utilization: number; redundancy: number; redundancyBand: InfrastructureRedundancyBand;
  resilience: number; resilienceBand: NationalResilienceBand; maturity: InfrastructureNetworkMaturity; condition: InfrastructureNetworkCondition;
  primaryConstraint: string | null; primaryOpportunity: string | null; contributors: Record<string, number>; downstream: string[]; economicRelevance: 'low' | 'moderate' | 'high';
  evidence: InfrastructureNetworkEvidence[];
}
export interface InfrastructureProjectNetworkRole { projectId: string; title: string; regionId: string; networkId: string; networkKind: StrategicInfrastructureNetworkKind; role: InfrastructureNetworkRole; functional: boolean; capacityContribution: number; criticality: 'none' | 'meaningful' | 'major' | 'critical'; downstream: string[]; reasons: string[] }
export interface InfrastructureRegionNetworkRole { regionId: string; networkId: string; networkKind: StrategicInfrastructureNetworkKind; role: 'hub' | 'bridge' | 'gateway' | 'member' | 'endpoint'; importance: 'low' | 'moderate' | 'high'; failureImpact: string | null }
export interface InfrastructureNetworkHistoryEntry { id: string; turn: number; networkId: string; kind: 'formed' | 'extended' | 'integrated' | 'fragmented' | 'restored' | 'critical_point_formed' | 'critical_point_resolved' | 'redundancy_improved' | 'resilience_declined'; summary: string; sourceProjectIds: string[]; sourceEventIds: string[] }
export type InfraNetworkDerivedKind = 'infrastructure_network_formed' | 'infrastructure_network_integrated' | 'infrastructure_network_fragmented' | 'infrastructure_network_restored'
  | 'critical_infrastructure_point_emerged' | 'critical_infrastructure_point_resolved' | 'network_redundancy_improved' | 'network_resilience_deteriorated' | 'national_gateway_became_critical';
export interface InfraNetworkDerivedEvent { id: string; turn: number; kind: InfraNetworkDerivedKind; networkId: string; networkKind: StrategicInfrastructureNetworkKind; regionIds: string[]; subjectRegionId: string | null; text: string; significance: 'meaningful' | 'major'; evidence: string[]; sourceProjectIds: string[] }
export interface InfraNetworkMemory { maturity: InfrastructureNetworkMaturity; condition: InfrastructureNetworkCondition; redundancyBand: InfrastructureRedundancyBand; resilienceBand: NationalResilienceBand; critical: string[]; gatewayCritical: boolean; regions: string[]; members: string[] }
export interface InfraNetworksPersisted { schemaVersion: '10.2'; revision: number; initializedTurn: number | null; lastUpdatedTurn: number; networks: Record<string, InfraNetworkMemory>; cooldowns: Record<string, number>; history: InfrastructureNetworkHistoryEntry[]; inputHash: string }
export interface InfraNationalSummary {
  mostDevelopedKind: StrategicInfrastructureNetworkKind | null; mostFragileNetworkId: string | null; primarySinglePoint: InfrastructureCriticalPoint | null;
  resilienceOpportunity: { projectId: string; title: string; networkId: string; reason: string } | null; networksByKind: Partial<Record<StrategicInfrastructureNetworkKind, string[]>>;
}
export interface StrategicInfrastructureState {
  schemaVersion: '10.2'; revision: number; networks: StrategicInfrastructureNetwork[]; criticalPoints: InfrastructureCriticalPoint[]; missingLinks: InfrastructureMissingLink[];
  effects: StrategicInfrastructureNetworkEffect[]; projectRoles: Record<string, InfrastructureProjectNetworkRole[]>; regionRoles: Record<string, InfrastructureRegionNetworkRole[]>;
  national: InfraNationalSummary; history: InfrastructureNetworkHistoryEntry[]; lastUpdatedTurn: number; inputHash: string; computeMs: number;
}
export interface InfraNetworkInputs {
  turn: number;
  projects: Array<{ id: string; title: string; regionId: string | null; projectType: string; status: string; contributions?: Record<string, number> }>;
  /** V10.0 snapshot: the ONLY topology + capacity source. Null ⇒ no networks (never invents a graph). */
  national: NationalSystemsState | null;
  /** V10.1 snapshot (optional): downstream industries / economic endpoints. */
  industries: IndustriesSupplyChainsState | null;
  /** Optional scenario modifiers: V10.0 link ids treated as impaired corridors. */
  modifiers?: { impairedLinks?: string[] };
}

const v102R = (x: number, d = 2) => { const f = Math.pow(10, d); return Math.round((Number.isFinite(x) ? x : 0) * f) / f; };
const v102Functional = (status: string) => status === 'active' || status === 'upgraded';
const v102Member = (status: string) => v102Functional(status) || status === 'damaged';

export function createEmptyInfraNetworksPersisted(): InfraNetworksPersisted { return { schemaVersion: '10.2', revision: 0, initializedTurn: null, lastUpdatedTurn: 0, networks: {}, cooldowns: {}, history: [], inputHash: '' }; }

export function infraNetworkInputHash(i: InfraNetworkInputs): string {
  const ns = i.national, ind = i.industries;
  const raw = JSON.stringify([i.turn, i.projects.map(p => `${p.id}:${p.regionId}:${p.projectType}:${p.status}:${Object.entries(p.contributions || {}).sort().map(([k, v]) => `${k}=${Math.round(v)}`).join(',')}`).sort(),
    ns ? [ns.inputHash, Object.values(ns.regions).map(r => NATIONAL_NETWORKS.map(n => r.networks[n].condition[0]).join('')).join(',')] : 'none',
    ind ? [ind.hashes.inputs, ind.dependencies.map(d => `${d.id}:${d.importance}`).join(',')] : 'none', i.modifiers || null]);
  let h = 2166136261;
  for (let k = 0; k < raw.length; k++) { h ^= raw.charCodeAt(k); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

/** Region economic endpoints for a kind (non-member regions that actually USE the network). */
function v102Endpoints(kind: StrategicInfrastructureNetworkKind, i: InfraNetworkInputs): Set<string> {
  const out = new Set<string>();
  const net = INFRA_KIND_NETWORK[kind];
  const ind = i.industries;
  if (ind) Object.values(ind.regions).forEach(r => (Object.values(r.industries) as IndustryState[]).forEach(st => {
    const w = kind === 'mobility' ? (st.industry === 'tourism' ? 1 : 0) : (STRATEGIC_INDUSTRY_DEFINITIONS[st.industry].networkDependencies[net] || 0);
    if (w >= 0.35 && st.effectiveOutput >= 20) out.add(r.regionId);
  }));
  if (ind && kind !== 'mobility') ind.flows.filter(f => f.network === net).forEach(f => { out.add(f.toRegionId); });
  return out;
}

type V102Graph = { nodes: string[]; edges: Array<{ id: string; a: string; b: string }> };
function v102Components(g: V102Graph): string[][] {
  const adj = new Map<string, string[]>(); g.nodes.forEach(n => adj.set(n, []));
  g.edges.forEach(e => { adj.get(e.a)?.push(e.b); adj.get(e.b)?.push(e.a); });
  const seen = new Set<string>(); const comps: string[][] = [];
  [...g.nodes].sort().forEach(start => {
    if (seen.has(start)) return;
    const comp: string[] = []; const queue = [start]; seen.add(start);
    for (let qi = 0; qi < queue.length && qi < 64; qi++) { const n = queue[qi]; comp.push(n); (adj.get(n) || []).slice().sort().forEach(m => { if (!seen.has(m)) { seen.add(m); queue.push(m); } }); }
    comps.push(comp.sort());
  });
  return comps;
}

/**
 * Build segments for one kind: a V10.0 link joins two regions when one side has a REACH-role project and the
 * other side has a member project or a real economic endpoint. Two unrelated nodes never connect.
 */
function v102Segments(kind: StrategicInfrastructureNetworkKind, i: InfraNetworkInputs, projs: InfraNetworkInputs['projects'], endpoints: Set<string>, functionalOnly: boolean): { nodes: Set<string>; edges: Array<{ id: string; a: string; b: string }> } {
  const ns = i.national!;
  const net = INFRA_KIND_NETWORK[kind];
  const ok = (p: InfraNetworkInputs['projects'][number]) => (functionalOnly ? v102Functional(p.status) : v102Member(p.status));
  const members = new Set<string>(); const reach = new Set<string>();
  projs.forEach(p => { if (!p.regionId || !ok(p)) return; const c = INFRA_NETWORK_PROFILES[p.projectType as InfrastructureProjectType]?.contributesTo.find(x => x.network === kind); if (!c) return; members.add(p.regionId); if (V102_REACH_ROLES.includes(c.role)) reach.add(p.regionId); });
  const impaired = new Set(functionalOnly ? (i.modifiers?.impairedLinks || []) : []);
  const edges: Array<{ id: string; a: string; b: string }> = [];
  const nodes = new Set<string>(members);
  Object.values(ns.links).filter(l => l.network === net && (functionalOnly ? l.effectiveCapacity > 0 : l.baseCapacity > 0) && !impaired.has(l.id)).sort((a, b) => a.id.localeCompare(b.id)).forEach(l => {
    const a = l.fromRegionId, b = l.toRegionId;
    const served = (x: string) => members.has(x) || endpoints.has(x);
    if ((reach.has(a) && served(b)) || (reach.has(b) && served(a))) { edges.push({ id: l.id, a, b }); nodes.add(a); nodes.add(b); }
  });
  return { nodes, edges };
}

function v102Bridges(g: V102Graph): string[] {
  const base = v102Components(g).length;
  return g.edges.filter(e => v102Components({ nodes: g.nodes, edges: g.edges.filter(x => x.id !== e.id) }).length > base).map(e => e.id);
}
function v102Articulations(g: V102Graph): string[] {
  const base = v102Components(g).length;
  return g.nodes.filter(n => { const rest = g.nodes.filter(x => x !== n); return rest.length > 1 && v102Components({ nodes: rest, edges: g.edges.filter(e => e.a !== n && e.b !== n) }).length > base; });
}
/** Bounded centrality: how many region pairs' BFS shortest path passes through each region. */
function v102Centrality(g: V102Graph): Record<string, number> {
  const adj = new Map<string, string[]>(); g.nodes.forEach(n => adj.set(n, []));
  g.edges.forEach(e => { adj.get(e.a)?.push(e.b); adj.get(e.b)?.push(e.a); });
  const out: Record<string, number> = Object.fromEntries(g.nodes.map(n => [n, 0]));
  const sorted = [...g.nodes].sort();
  sorted.forEach(src => {
    const parent: Record<string, string | null> = { [src]: null }; const q = [src];
    for (let qi = 0; qi < q.length; qi++) (adj.get(q[qi]) || []).slice().sort().forEach(m => { if (!(m in parent)) { parent[m] = q[qi]; q.push(m); } });
    sorted.forEach(dst => { if (dst <= src || !(dst in parent)) return; let cur = parent[dst]; let guard = 0; while (cur && cur !== src && guard++ < 16) { out[cur] += 1; cur = parent[cur]; } });
  });
  return out;
}

function v102Direction(regions: string[]): string {
  const pts = regions.map(r => REGIONS[r]?.position).filter(Boolean) as Array<{ x: number; y: number }>;
  if (!pts.length) return 'National';
  const x = pts.reduce((a, p) => a + p.x, 0) / pts.length, y = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  const ns = y < 40 ? 'Northern' : y > 62 ? 'Southern' : ''; const ew = x < 40 ? 'Western' : x > 65 ? 'Eastern' : '';
  if (ns && ew) return `${ns === 'Northern' ? 'North' : 'South'}-${ew === 'Western' ? 'West' : 'East'}`;
  return ns || ew || 'Central';
}

export interface InfraNetworkComputeResult { state: StrategicInfrastructureState; persisted: InfraNetworksPersisted; derived: InfraNetworkDerivedEvent[] }

/**
 * Pure derivation (terminates by construction: ≤ 6 kinds × ≤ 8 regions × bounded link/project removal tests).
 * `prev` supplies only band memory + history.
 */
export function computeStrategicInfrastructureNetworks(i: InfraNetworkInputs, prevIn?: InfraNetworksPersisted | null, opts: { emit?: boolean; skipOpportunity?: boolean } = {}): InfraNetworkComputeResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const prev = prevIn || null; const turn = Number(i.turn) || 0;
  const ns = i.national; const ind = i.industries;
  const projects = i.projects.filter(p => p && p.regionId && REGIONS[p.regionId] && INFRA_NETWORK_PROFILES[p.projectType as InfrastructureProjectType]).sort((a, b) => a.id.localeCompare(b.id));
  const networks: StrategicInfrastructureNetwork[] = []; const criticalPoints: InfrastructureCriticalPoint[] = []; const missingLinks: InfrastructureMissingLink[] = []; const effects: StrategicInfrastructureNetworkEffect[] = [];
  const projectRoles: Record<string, InfrastructureProjectNetworkRole[]> = {}; const regionRoles: Record<string, InfrastructureRegionNetworkRole[]> = {};
  const usedArchetypes = new Set<string>();
  if (ns) INFRA_NETWORK_KINDS.forEach(kind => {
    const net = INFRA_KIND_NETWORK[kind];
    const kindProjects = projects.filter(p => INFRA_NETWORK_PROFILES[p.projectType as InfrastructureProjectType].contributesTo.some(c => c.network === kind));
    const endpoints = v102Endpoints(kind, i);
    const design = v102Segments(kind, i, kindProjects, endpoints, false);
    const designComps = v102Components({ nodes: Array.from(design.nodes), edges: design.edges }).filter(c => kindProjects.some(p => v102Member(p.status) && c.includes(p.regionId!)));
    const funcAll = v102Segments(kind, i, kindProjects, endpoints, true);
    const allMemberRegions = new Set(kindProjects.filter(p => v102Functional(p.status)).map(p => p.regionId!));
    // Largest first so curated archetypes attach to the most significant component.
    designComps.sort((a, b) => b.length - a.length || a.join().localeCompare(b.join())).forEach(comp => {
      const compSet = new Set(comp);
      const memberProjects = kindProjects.filter(p => v102Member(p.status) && compSet.has(p.regionId!));
      const functionalProjects = memberProjects.filter(p => v102Functional(p.status));
      const impaired = memberProjects.filter(p => !v102Functional(p.status));
      const fEdges = funcAll.edges.filter(e => compSet.has(e.a) && compSet.has(e.b));
      const fNodes = Array.from(funcAll.nodes).filter(n => compSet.has(n));
      const fComps = v102Components({ nodes: fNodes, edges: fEdges }).filter(c => functionalProjects.some(p => c.includes(p.regionId!)));
      const main = fComps.sort((a, b) => b.length - a.length || a.join().localeCompare(b.join()))[0] || [];
      const mainSet = new Set(main);
      const g: V102Graph = { nodes: main, edges: fEdges.filter(e => mainSet.has(e.a) && mainSet.has(e.b)) };
      const memberRegions = Array.from(new Set(functionalProjects.map(p => p.regionId!))).sort();
      const designMemberRegions = Array.from(new Set(memberProjects.map(p => p.regionId!))).sort();
      const fragmented = designMemberRegions.length >= 2 && (fComps.length > 1 || main.length < comp.length);
      // ---- archetype / name / id (deterministic) ----
      const archCandidates = INFRA_NETWORK_ARCHETYPES.filter(a => a.networkKind === kind && !usedArchetypes.has(a.id)).map(a => {
        const req = a.requiredRegions || []; const present = req.filter(r => compSet.has(r)).length;
        const gateways = memberProjects.filter(p => INFRA_NETWORK_PROFILES[p.projectType as InfrastructureProjectType].contributesTo.some(c => c.network === kind && c.role === 'gateway')).length;
        const rolesOk = gateways >= a.requiredRoles.filter(r => r === 'gateway').length;
        const complete = present === req.length && comp.length >= a.minimumRegions && rolesOk;
        const partial = !complete && req.length >= 3 && present >= 2 && rolesOk;
        return { a, complete, partial, score: (complete ? 100 : 0) + req.length * 10 + a.minimumRegions };
      }).filter(x => x.complete || x.partial).sort((x, y) => y.score - x.score || x.a.id.localeCompare(y.a.id));
      const arch = archCandidates[0] || null;
      if (arch) usedArchetypes.add(arch.a.id);
      const name = arch ? arch.a.label : comp.length === 1 ? `${REGIONS[comp[0]]?.name || comp[0]} ${INFRA_NETWORK_LABEL[kind]} ${memberProjects.some(p => INFRA_NETWORK_PROFILES[p.projectType as InfrastructureProjectType].contributesTo.some(c => c.network === kind && c.role === 'gateway')) ? 'Gateway' : 'Hub'}`
        : comp.length === 2 ? `${comp[0]}–${comp[1]} ${INFRA_NETWORK_LABEL[kind]} Link` : `${v102Direction(comp)} ${INFRA_NETWORK_LABEL[kind]} Network`;
      const id = arch ? `inet:${kind}:${arch.a.id}` : `inet:${kind}:${designMemberRegions.join('-')}`;
      // ---- capacity / utilization (V10.0 is authoritative) ----
      const capRegions = main.length ? main : comp;
      const cap = v102R(capRegions.reduce((a, r) => a + (ns.regions[r]?.networks[net].effectiveCapacity || 0), 0), 1);
      const dem = v102R(capRegions.reduce((a, r) => a + (ns.regions[r]?.networks[net].demand || 0), 0), 1);
      const util = cap > 0 ? v102R(dem / cap) : 0;
      const nsBottleneck = capRegions.some(r => NS_COND_RANK[ns.regions[r]?.networks[net].condition || 'healthy'] >= 3);
      // ---- coverage (contextual relevance) / continuity ----
      const avgDem = Object.values(ns.regions).reduce((a, r) => a + r.networks[net].demand, 0) / Math.max(1, Object.keys(ns.regions).length);
      const relevant = Object.values(ns.regions).filter(r => r.networks[net].demand >= avgDem * 0.8).map(r => r.regionId);
      const coverage = v102R(relevant.length ? relevant.filter(r => mainSet.has(r)).length / relevant.length : 0);
      const continuity = v102R(comp.length ? main.length / comp.length : 0);
      // ---- redundancy / critical points / hubs / gateways ----
      const bridges = v102Bridges(g); const arts = v102Articulations(g); const cent = v102Centrality(g);
      const gateways = functionalProjects.filter(p => INFRA_NETWORK_PROFILES[p.projectType as InfrastructureProjectType].contributesTo.some(c => c.network === kind && c.role === 'gateway')).map(p => p.id);
      let redundancy = g.edges.length ? (g.edges.length - bridges.length) / g.edges.length : 0;
      if ((kind === 'trade' || kind === 'digital' || kind === 'energy') && gateways.length >= 2) redundancy += 0.2;
      redundancy = v102R(Math.min(1, redundancy));
      const redundancyBand: InfrastructureRedundancyBand = g.edges.length === 0 && gateways.length < 2 ? 'none' : redundancy >= 0.67 ? 'high' : redundancy >= 0.34 ? 'moderate' : redundancy > 0 ? 'low' : 'none';
      const deps = ind ? ind.dependencies.filter(d => d.network === net) : [];
      const pathUses = (pred: (a: string, b: string) => boolean) => deps.filter(d => d.path.some((x, k) => k > 0 && pred(d.path[k - 1], x)));
      // Parts after a removal: the part keeping the most member regions stays "the network"; the rest are cut off.
      const memberCount = (part: string[]) => part.filter(r => memberRegions.includes(r)).length;
      const partsOf = (rmEdges: V102Graph['edges'], rmNode?: string) => v102Components({ nodes: g.nodes.filter(n => n !== rmNode), edges: rmEdges }).sort((a, b) => memberCount(b) - memberCount(a) || b.length - a.length || a.join().localeCompare(b.join()));
      const sideOf = (rmEdges: V102Graph['edges'], rmNode?: string) => partsOf(rmEdges, rmNode).slice(1).flat();
      // Severity scales with how much of the network is cut off and with the supply chains that cross it.
      const sev = (affected: string[], industries: SupplyDependency[], removedNode = false): InfrastructureCriticalPoint['severity'] => {
        const frac = affected.length / Math.max(1, g.nodes.length - (removedNode ? 1 : 0));
        return affected.length >= 2 || frac >= 0.5 || industries.some(d => d.importance === 'critical' || d.importance === 'high') ? 'critical' : affected.length >= 1 && (industries.length || frac >= 0.34) ? 'major' : 'meaningful';
      };
      const cps: InfrastructureCriticalPoint[] = [];
      if (g.nodes.length >= 2) {
        bridges.forEach(eid => { const e = g.edges.find(x => x.id === eid)!; const aff = sideOf(g.edges.filter(x => x.id !== eid)); const inds = pathUses((a, b) => (a === e.a && b === e.b) || (a === e.b && b === e.a));
          cps.push({ id: `icp:${id}:link:${eid}`, type: 'link', subjectId: eid, networkId: id, severity: g.nodes.length >= 3 ? sev(aff, inds) : 'meaningful', affectedRegions: aff, affectedIndustries: inds.map(d => `${d.consumerRegionId} ${d.consumerIndustry}`),
            reason: `${e.a}–${e.b} is the only ${INFRA_NETWORK_LABEL[kind].toLowerCase()} link holding ${aff.join(', ') || 'part of the network'} to the rest of ${arch ? arch.a.label : 'the network'}.` }); });
        arts.forEach(r => { const aff = sideOf(g.edges.filter(e => e.a !== r && e.b !== r), r); const inds = pathUses((a, b) => a === r || b === r);
          cps.push({ id: `icp:${id}:region:${r}`, type: 'region', subjectId: r, networkId: id, severity: sev(aff, inds, true), affectedRegions: aff, affectedIndustries: inds.map(d => `${d.consumerRegionId} ${d.consumerIndustry}`),
            reason: `${REGIONS[r]?.name || r} is the bridge: removing it splits ${arch ? arch.a.label : 'the network'} into ${partsOf(g.edges.filter(e => e.a !== r && e.b !== r), r).map(x => x.join('+')).join(' | ')}. No alternative route currently exists.` }); });
        functionalProjects.forEach(p => {
          const without = v102Segments(kind, i, kindProjects.map(x => (x.id === p.id ? { ...x, status: 'damaged' } : x)), endpoints, true);
          const e2 = without.edges.filter(e => mainSet.has(e.a) && mainSet.has(e.b)); const n2 = Array.from(without.nodes).filter(n => mainSet.has(n));
          const cs = v102Components({ nodes: n2, edges: e2 }); const biggest = cs.sort((a, b) => b.length - a.length)[0] || [];
          const lost = main.filter(r => !biggest.includes(r));
          if (lost.length >= (main.includes(p.regionId!) && lost.includes(p.regionId!) ? 2 : 1)) {
            const inds = deps.filter(d => d.path.some(x => lost.includes(x)) || lost.includes(d.consumerRegionId));
            cps.push({ id: `icp:${id}:project:${p.id}`, type: 'project', subjectId: p.id, networkId: id, severity: g.nodes.length >= 3 ? sev(lost.filter(r => r !== p.regionId), inds) : 'meaningful', affectedRegions: lost, affectedIndustries: inds.map(d => `${d.consumerRegionId} ${d.consumerIndustry}`),
              reason: `${p.title} holds ${lost.join(', ')} in ${arch ? arch.a.label : 'the network'}; if it failed, ${lost.length} region${lost.length === 1 ? '' : 's'} would lose this ${INFRA_NETWORK_LABEL[kind].toLowerCase()} connection.` });
          }
        });
      }
      const gatewayCritical = (kind === 'trade' || kind === 'digital') && gateways.length === 1 && main.length >= 3;
      if (gatewayCritical) cps.push({ id: `icp:${id}:gateway:${gateways[0]}`, type: 'project', subjectId: gateways[0], networkId: id, severity: 'major', affectedRegions: main.filter(r => r !== projects.find(p => p.id === gateways[0])?.regionId), affectedIndustries: [],
        reason: `${projects.find(p => p.id === gateways[0])?.title || gateways[0]} is the only active ${INFRA_NETWORK_LABEL[kind].toLowerCase()} gateway for ${main.length} regions.` });
      const sevRank = { meaningful: 0, major: 1, critical: 2 } as const;
      cps.sort((a, b) => sevRank[b.severity] - sevRank[a.severity] || a.id.localeCompare(b.id));
      criticalPoints.push(...cps);
      const hubs = g.nodes.filter(n => g.edges.filter(e => e.a === n || e.b === n).length >= 3 || (cent[n] || 0) >= 3).sort();
      // ---- resilience (capacity and resilience stay distinct) ----
      const spare = cap > 0 ? Math.max(-0.5, Math.min(0.5, (cap - dem) / cap)) : -0.5;
      const critN = cps.filter(c => c.severity === 'critical').length, majN = cps.filter(c => c.severity === 'major').length;
      // A broken network is fragile however few critical points remain in its surviving fragment.
      const resScore = Math.round(Math.max(0, Math.min(fragmented ? 25 : 100, 40 + redundancy * 35 + spare * 20 - critN * 8 - majN * 4 - impaired.length * 10 + (gateways.length >= 2 ? 6 : 0) + Math.min(8, main.length * 1.5))));
      const resRaw: NationalResilienceBand = resScore >= 78 ? 'highly_resilient' : resScore >= 64 ? 'resilient' : resScore >= 48 ? 'stable' : resScore >= 32 ? 'exposed' : 'fragile';
      const prevMem = prev?.networks[id];
      const resBands: NationalResilienceBand[] = ['fragile', 'exposed', 'stable', 'resilient', 'highly_resilient']; const bounds = [0, 32, 48, 64, 78];
      let resilienceBand = resRaw;
      if (prevMem && prevMem.resilienceBand !== resRaw) { const pi = resBands.indexOf(prevMem.resilienceBand), ri = resBands.indexOf(resRaw); if (Math.abs(pi - ri) === 1) { const edge = bounds[Math.max(pi, ri)]; if (Math.abs(resScore - edge) < 3) resilienceBand = prevMem.resilienceBand; } }
      // ---- maturity (structure, not project count) ----
      const m = memberRegions.length, s = main.length;
      let maturity: InfrastructureNetworkMaturity = m <= 1 ? 'emerging' : m === 2 ? (s >= 3 ? 'connected' : 'emerging') : 'connected';
      if (m >= 3 && (s >= 5 || (s >= 4 && redundancy >= 0.25)) && coverage >= 0.5) maturity = 'integrated';
      if (m >= 4 && s >= 6 && coverage >= 0.75 && redundancy >= 0.3) maturity = 'national_backbone';
      if (fragmented) maturity = 'fragmented';
      // ---- condition (with utilisation hysteresis) ----
      const pc = prevMem?.condition; const uEdge = (lo: number, c: InfrastructureNetworkCondition) => util >= lo + (pc === c ? -0.03 : 0.03 * (pc && pc !== c ? 1 : 0));
      let condition: InfrastructureNetworkCondition = fragmented ? 'disrupted' : s <= 1 ? 'underdeveloped' : (uEdge(1.06, 'bottlenecked') || nsBottleneck) ? 'bottlenecked' : uEdge(0.92, 'strained') ? 'strained'
        : (critN > 0 && V102_RED_RANK[redundancyBand] <= 1 && s >= 3) ? 'fragile' : 'healthy';
      if (!fragmented && impaired.length && condition === 'healthy') condition = 'strained';
      // ---- contributors (canonical provenance only; never ownership) ----
      const contributors: Record<string, number> = {};
      memberProjects.forEach(p => Object.entries(p.contributions || {}).forEach(([actor, amt]) => { contributors[actor] = Math.round((contributors[actor] || 0) + (Number(amt) || 0)); }));
      // ---- downstream industries (V10.1) ----
      const downstreamDeps = deps.filter(d => d.path.every(x => mainSet.has(x)) && d.path.length >= 2);
      const served = ind ? Object.values(ind.regions).filter(r => mainSet.has(r.regionId)).flatMap(r => (Object.values(r.industries) as IndustryState[]).filter(st => (kind === 'mobility' ? st.industry === 'tourism' : (STRATEGIC_INDUSTRY_DEFINITIONS[st.industry].networkDependencies[net] || 0) >= 0.35) && st.effectiveOutput >= 20).map(st => `${r.regionId} ${INDUSTRY_LABEL[st.industry]}`)) : [];
      const downstream = Array.from(new Set([...downstreamDeps.map(d => `${d.consumerRegionId} ${INDUSTRY_LABEL[d.consumerIndustry]} ← ${d.providerRegionId} ${SUPPLY_LABEL[d.supply].toLowerCase()}`), ...served])).slice(0, 8);
      const economicRelevance: StrategicInfrastructureNetwork['economicRelevance'] = downstreamDeps.length >= 2 || downstreamDeps.reduce((a, d) => a + d.amount, 0) >= 15 ? 'high' : downstream.length ? 'moderate' : 'low';
      const primaryConstraint = fragmented ? `${impaired.map(p => p.title).join(', ') || 'A damaged member'} has broken the network.` : condition === 'bottlenecked' ? 'Demand exceeds V10.0 capacity across the network.' : cps[0] ? cps[0].reason : null;
      const primaryOpportunity = redundancyBand === 'none' || redundancyBand === 'low' ? (s >= 3 ? 'A second route would reduce single-point dependence.' : 'Connecting another region would extend the network.') : null;
      const network: StrategicInfrastructureNetwork = {
        id, networkKind: kind, name, archetypeId: arch ? arch.a.id : null, archetypeComplete: Boolean(arch?.complete),
        memberProjectIds: memberProjects.map(p => p.id), impairedProjectIds: impaired.map(p => p.id), regionIds: comp, memberRegionIds: designMemberRegions, linkIds: design.edges.filter(e => compSet.has(e.a) && compSet.has(e.b)).map(e => e.id),
        brokenLinkIds: design.edges.filter(e => compSet.has(e.a) && compSet.has(e.b) && !fEdges.some(f => f.id === e.id)).map(e => e.id), endpointRegionIds: comp.filter(r => !designMemberRegions.includes(r)),
        criticalProjectIds: cps.filter(c => c.type === 'project').map(c => c.subjectId), criticalRegionIds: cps.filter(c => c.type === 'region').map(c => c.subjectId), criticalLinkIds: cps.filter(c => c.type === 'link').map(c => c.subjectId),
        hubRegionIds: hubs, bridgeRegionIds: arts.sort(), gatewayProjectIds: gateways, coverage, continuity, effectiveCapacity: cap, demand: dem, utilization: util, redundancy, redundancyBand,
        resilience: resScore, resilienceBand, maturity, condition, primaryConstraint, primaryOpportunity, contributors, downstream, economicRelevance,
        evidence: [{ label: 'Functional member regions', value: memberRegions.join(', ') || '—', source: 'infrastructure' }, { label: 'V10.0 capacity / demand', value: `${cap}/${dem}`, source: 'national_systems' },
          { label: 'Links / bridges', value: `${g.edges.length}/${bridges.length}`, source: 'topology' }, ...(arch ? [{ label: 'Archetype', value: `${arch.a.label}${arch.complete ? '' : ' (partial)'}`, source: 'archetype' }] : [])].slice(0, V102_LIMITS.evidence)
      };
      networks.push(network);
      // ---- structural effects (descriptive; receiving systems decide consequences — no canonical bonus is re-granted) ----
      const capSupport = functionalProjects.reduce((a, p) => a + (nationalProjectNetworkEffects(p.projectType).find(e => e.network === net)?.capacity || 0) * (NATIONAL_STATUS_FACTOR[p.status] ?? 0), 0);
      if (capSupport > 0) effects.push({ networkId: id, networkKind: kind, kind: 'capacity_support', regionIds: memberRegions, magnitude: v102R(capSupport, 1), evidence: [{ label: 'V10.0 project capacity', value: v102R(capSupport, 1), source: 'national_systems' }] });
      if (redundancy > 0) effects.push({ networkId: id, networkKind: kind, kind: 'resilience_support', regionIds: main, magnitude: redundancy, evidence: [{ label: 'Redundant links', value: g.edges.length - bridges.length, source: 'topology' }] });
      if (downstreamDeps.length) effects.push({ networkId: id, networkKind: kind, kind: 'industry_enablement', regionIds: Array.from(new Set(downstreamDeps.map(d => d.consumerRegionId))), magnitude: v102R(downstreamDeps.reduce((a, d) => a + d.amount, 0), 1), evidence: downstreamDeps.slice(0, 3).map(d => ({ label: d.id, value: d.amount, source: 'industries' })) });
      if (downstreamDeps.some(d => d.alternatives.length)) effects.push({ networkId: id, networkKind: kind, kind: 'dependency_reduction', regionIds: downstreamDeps.filter(d => d.alternatives.length).map(d => d.consumerRegionId), magnitude: downstreamDeps.filter(d => d.alternatives.length).length, evidence: [] });
      if (gateways.length && kind === 'trade') effects.push({ networkId: id, networkKind: kind, kind: 'trade_access', regionIds: main, magnitude: gateways.length, evidence: gateways.map(g2 => ({ label: 'Gateway', value: g2, source: 'infrastructure' })) });
      if (kind === 'mobility' && main.length >= 2) effects.push({ networkId: id, networkKind: kind, kind: 'mobility_access', regionIds: main, magnitude: main.length, evidence: [] });
      // ---- roles ----
      memberProjects.forEach(p => {
        const c = INFRA_NETWORK_PROFILES[p.projectType as InfrastructureProjectType].contributesTo.find(x => x.network === kind)!;
        const crit = cps.filter(cp => (cp.type === 'project' && cp.subjectId === p.id) || (cp.type === 'region' && cp.subjectId === p.regionId))[0];
        (projectRoles[p.id] = projectRoles[p.id] || []).push({ projectId: p.id, title: p.title, regionId: p.regionId!, networkId: id, networkKind: kind, role: c.role, functional: v102Functional(p.status),
          capacityContribution: v102R((nationalProjectNetworkEffects(p.projectType).find(e => e.network === net)?.capacity || 0) * (NATIONAL_STATUS_FACTOR[p.status] ?? 0), 1), criticality: crit ? crit.severity : 'none',
          downstream: downstreamDeps.filter(d => d.path.includes(p.regionId!)).map(d => `${d.consumerRegionId} ${INDUSTRY_LABEL[d.consumerIndustry]}`).slice(0, 4),
          reasons: [`Member of ${name}`, ...(crit ? [crit.reason] : []), ...(c.role === 'gateway' && gateways.length === 1 ? ['Only active gateway'] : [])].slice(0, 4) });
      });
      comp.forEach(r => {
        const role: InfrastructureRegionNetworkRole['role'] = arts.includes(r) ? 'bridge' : hubs.includes(r) ? 'hub' : memberProjects.some(p => p.regionId === r && gateways.includes(p.id)) ? 'gateway' : designMemberRegions.includes(r) ? 'member' : 'endpoint';
        const cp = cps.find(c => c.type === 'region' && c.subjectId === r);
        (regionRoles[r] = regionRoles[r] || []).push({ regionId: r, networkId: id, networkKind: kind, role, importance: cp?.severity === 'critical' || role === 'hub' ? 'high' : role === 'bridge' || role === 'gateway' ? 'moderate' : 'low',
          failureImpact: cp ? `${cp.affectedRegions.join(', ')} would lose ${INFRA_NETWORK_LABEL[kind].toLowerCase()} connectivity` : null });
      });
    });
    // ---- missing links (only real candidate projects; never invented) ----
    const candidatesIn = (region: string) => i.projects.filter(p => p.regionId === region && !v102Member(p.status) && p.status !== 'locked' && INFRA_NETWORK_PROFILES[p.projectType as InfrastructureProjectType]?.contributesTo.some(c => c.network === kind && V102_REACH_ROLES.includes(c.role))).map(p => p.id);
    networks.filter(n => n.networkKind === kind).forEach(n => {
      const a = n.archetypeId ? INFRA_NETWORK_ARCHETYPES.find(x => x.id === n.archetypeId) : null;
      (a?.requiredRegions || []).filter(r => !n.regionIds.includes(r)).forEach(r => {
        const link = Object.values(ns.links).find(l => l.network === net && ((l.fromRegionId === r && n.regionIds.includes(l.toRegionId)) || (l.toRegionId === r && n.regionIds.includes(l.fromRegionId))));
        if (!link) return; const from = link.fromRegionId === r ? link.toRegionId : link.fromRegionId;
        const cands = Array.from(new Set([...candidatesIn(r), ...candidatesIn(from)])).sort();
        missingLinks.push({ networkKind: kind, networkId: n.id, fromRegionId: from, toRegionId: r, strategicImportance: a!.label, candidateProjectIds: cands, reason: cands.length ? `Completing ${cands.map(c => i.projects.find(p => p.id === c)?.title || c).join(' or ')} would connect ${REGIONS[r]?.name || r} to the ${a!.label}.` : `No current project can close the ${from}–${r} gap in the ${a!.label}.` });
      });
      if (n.maturity === 'fragmented') n.impairedProjectIds.forEach(pid => { const p = i.projects.find(x => x.id === pid); if (p?.regionId) missingLinks.push({ networkKind: kind, networkId: n.id, fromRegionId: p.regionId, toRegionId: p.regionId, strategicImportance: n.name, candidateProjectIds: [pid], reason: `Repairing ${p.title} (through the infrastructure engine) would restore ${n.name}.` }); });
    });
    const comps = networks.filter(n => n.networkKind === kind);
    comps.forEach((x, xi) => comps.slice(xi + 1).forEach(y => {
      const link = Object.values(ns.links).find(l => l.network === net && ((x.regionIds.includes(l.fromRegionId) && y.regionIds.includes(l.toRegionId)) || (y.regionIds.includes(l.fromRegionId) && x.regionIds.includes(l.toRegionId))));
      if (!link) return; const cands = Array.from(new Set([...candidatesIn(link.fromRegionId), ...candidatesIn(link.toRegionId)])).sort();
      missingLinks.push({ networkKind: kind, networkId: null, fromRegionId: link.fromRegionId, toRegionId: link.toRegionId, strategicImportance: `${x.name} + ${y.name}`, candidateProjectIds: cands, reason: cands.length ? `A ${INFRA_NETWORK_LABEL[kind].toLowerCase()} project on ${link.fromRegionId}–${link.toRegionId} would join ${x.name} and ${y.name}.` : `No current project can join ${x.name} and ${y.name}.` });
    }));
    void allMemberRegions;
  });
  const boundedMissing = missingLinks.slice(0, V102_LIMITS.missingLinks);
  const boundedCritical = criticalPoints.slice(0, V102_LIMITS.criticalPoints);
  // ---- national summary ----
  const developed = [...networks].sort((a, b) => V102_MATURITY_RANK[b.maturity] - V102_MATURITY_RANK[a.maturity] || b.regionIds.length - a.regionIds.length || a.id.localeCompare(b.id))[0];
  // "Most fragile" only names a network that is genuinely stable-or-worse (never a highly resilient one).
  const fragile = networks.filter(n => n.regionIds.length >= 2 && ['fragile', 'exposed', 'stable'].includes(n.resilienceBand)).sort((a, b) => a.resilience - b.resilience || a.id.localeCompare(b.id))[0];
  const sevRank2 = { meaningful: 0, major: 1, critical: 2 } as const;
  const single = [...boundedCritical].sort((a, b) => sevRank2[b.severity] - sevRank2[a.severity] || b.affectedRegions.length - a.affectedRegions.length || a.id.localeCompare(b.id))[0] || null;
  const national: InfraNationalSummary = { mostDevelopedKind: developed ? developed.networkKind : null, mostFragileNetworkId: fragile ? fragile.id : null, primarySinglePoint: single, resilienceOpportunity: null,
    networksByKind: Object.fromEntries(INFRA_NETWORK_KINDS.map(k => [k, networks.filter(n => n.networkKind === k).map(n => n.id)])) };
  // Highest-impact resilience opportunity: bounded re-derivation for ≤ 6 real candidate projects (never per render).
  if (!opts.skipOpportunity && ns) {
    const critScore = (st: StrategicInfrastructureState) => st.criticalPoints.reduce((a, c) => a + (c.severity === 'critical' ? 3 : c.severity === 'major' ? 2 : 1), 0) - st.networks.reduce((a, n) => a + n.redundancy, 0);
    const base = critScore({ criticalPoints: boundedCritical, networks } as any);
    const cands = Array.from(new Set(boundedMissing.flatMap(m => m.candidateProjectIds).concat(i.projects.filter(p => (p.status === 'unlocked' || p.status === 'under_construction') && INFRA_NETWORK_PROFILES[p.projectType as InfrastructureProjectType]?.contributesTo.some(c => V102_REACH_ROLES.includes(c.role))).map(p => p.id)))).sort().slice(0, V102_LIMITS.opportunities);
    let best: { projectId: string; delta: number; networkId: string } | null = null;
    cands.forEach(pid => {
      const p = i.projects.find(x => x.id === pid); if (!p || p.status === 'damaged') return;
      const st = computeStrategicInfrastructureNetworks({ ...i, projects: i.projects.map(x => (x.id === pid ? { ...x, status: 'active' } : x)) }, null, { emit: false, skipOpportunity: true }).state;
      const delta = base - critScore(st);
      const nid = (st.projectRoles[pid] || [])[0]?.networkId || '';
      if (delta > 0.5 && (!best || delta > best.delta)) best = { projectId: pid, delta, networkId: nid };
    });
    if (best) { const b = best as { projectId: string; delta: number; networkId: string }; const p = i.projects.find(x => x.id === b.projectId)!; national.resilienceOpportunity = { projectId: p.id, title: p.title, networkId: b.networkId, reason: `Calculated: completing ${p.title} removes or weakens critical points (resilience gain ${v102R(b.delta, 1)}).` }; }
  }
  // ---- structural transitions → derived events (hysteresis + cooldown) ----
  const derived: InfraNetworkDerivedEvent[] = [];
  const cooldowns: Record<string, number> = { ...(prev?.cooldowns || {}) };
  const history: InfrastructureNetworkHistoryEntry[] = [...(prev?.history || [])];
  const memNow: Record<string, InfraNetworkMemory> = {};
  networks.forEach(n => { memNow[n.id] = { maturity: n.maturity, condition: n.condition, redundancyBand: n.redundancyBand, resilienceBand: n.resilienceBand, critical: boundedCritical.filter(c => c.networkId === n.id && c.severity !== 'meaningful').map(c => c.id), gatewayCritical: boundedCritical.some(c => c.networkId === n.id && c.id.includes(':gateway:')), regions: n.regionIds, members: n.memberProjectIds }; });
  const emit = (kind: InfraNetworkDerivedKind, n: StrategicInfrastructureNetwork, key: string, text: string, significance: 'meaningful' | 'major', subjectRegionId: string | null, hist: InfrastructureNetworkHistoryEntry['kind'] | null, sourceProjectIds: string[] = []) => {
    const ck = `${kind}:${key}`;
    if (cooldowns[ck] !== undefined && turn - cooldowns[ck] < V102_LIMITS.eventCooldownTurns) return;
    cooldowns[ck] = turn;
    const id = `in_${kind}_${key}_${turn}`.replace(/[^a-zA-Z0-9_:-]/g, '_');
    derived.push({ id, turn, kind, networkId: n.id, networkKind: n.networkKind, regionIds: n.regionIds.slice(0, 6), subjectRegionId: subjectRegionId || n.memberRegionIds[0] || n.regionIds[0] || null, text, significance, evidence: [n.primaryConstraint || '', `${INFRA_MATURITY_LABEL[n.maturity]} · ${INFRA_CONDITION_LABEL[n.condition]}`].filter(Boolean), sourceProjectIds });
    if (hist) history.push({ id: `h_${id}`, turn, networkId: n.id, kind: hist, summary: text, sourceProjectIds, sourceEventIds: [id] });
  };
  if (prev && prev.initializedTurn !== null && opts.emit !== false) {
    networks.forEach(n => {
      const pm = prev.networks[n.id]; const regs = n.regionIds.map(r => r).join(' • ');
      const mNow = V102_MATURITY_RANK[n.maturity], mPrev = pm ? V102_MATURITY_RANK[pm.maturity] : -1;
      const newMembers = pm ? n.memberProjectIds.filter(x => !pm.members.includes(x)) : n.memberProjectIds;
      if (n.maturity === 'fragmented' && pm && pm.maturity !== 'fragmented') emit('infrastructure_network_fragmented', n, n.id, `${n.name} fragmented — ${n.primaryConstraint || 'a member is no longer functional'}`, 'major', n.criticalRegionIds[0] || null, 'fragmented', n.impairedProjectIds);
      else if (pm && pm.maturity === 'fragmented' && n.maturity !== 'fragmented') emit('infrastructure_network_restored', n, n.id, `${n.name} restored (${INFRA_MATURITY_LABEL[n.maturity]}).`, 'meaningful', null, 'restored');
      else if (mNow >= 3 && mPrev < 3 && n.maturity !== 'fragmented') emit('infrastructure_network_integrated', n, n.id, `${n.name} became ${INFRA_MATURITY_LABEL[n.maturity].toLowerCase()} (${regs}).`, 'major', null, 'integrated', newMembers);
      else if (mNow >= 2 && mPrev < 2 && n.maturity !== 'fragmented') emit('infrastructure_network_formed', n, n.id, `${n.name} formed — ${regs} are now connected by active ${INFRA_NETWORK_LABEL[n.networkKind].toLowerCase()} infrastructure.`, 'meaningful', null, 'formed', newMembers);
      else if (pm && n.regionIds.length > pm.regions.length && n.maturity !== 'fragmented' && mNow >= 2) history.push({ id: `h_ext_${n.id}_${turn}`.replace(/[^a-zA-Z0-9_:-]/g, '_'), turn, networkId: n.id, kind: 'extended', summary: `${n.name} extended to ${n.regionIds.filter(r => !pm.regions.includes(r)).join(', ')}.`, sourceProjectIds: newMembers, sourceEventIds: [] });
      const crit = memNow[n.id].critical; const pcrit = pm?.critical || [];
      if (pm) {
        crit.filter(c => !pcrit.includes(c)).slice(0, 2).forEach(c => { const cp = boundedCritical.find(x => x.id === c)!; emit('critical_infrastructure_point_emerged', n, c, `${cp.type === 'region' ? `${REGIONS[cp.subjectId]?.name || cp.subjectId} is now a critical single point` : cp.type === 'link' ? `The ${cp.subjectId.replace(/^[a-z]+:/, '')} link is now a critical single point` : `${i.projects.find(p => p.id === cp.subjectId)?.title || cp.subjectId} is now critical`} in ${n.name}.`, cp.severity === 'critical' ? 'major' : 'meaningful', cp.type === 'region' ? cp.subjectId : null, 'critical_point_formed', cp.type === 'project' ? [cp.subjectId] : []); });
        pcrit.filter(c => !crit.includes(c)).slice(0, 2).forEach(c => emit('critical_infrastructure_point_resolved', n, c, `A critical single point in ${n.name} was resolved.`, 'meaningful', null, 'critical_point_resolved'));
        if (V102_RED_RANK[n.redundancyBand] > V102_RED_RANK[pm.redundancyBand] && n.maturity !== 'fragmented') emit('network_redundancy_improved', n, n.id, `${n.name} redundancy improved (${pm.redundancyBand} → ${n.redundancyBand}).`, 'meaningful', null, 'redundancy_improved', newMembers);
        const rb: NationalResilienceBand[] = ['fragile', 'exposed', 'stable', 'resilient', 'highly_resilient'];
        if (rb.indexOf(n.resilienceBand) < rb.indexOf(pm.resilienceBand) && n.maturity !== 'fragmented') emit('network_resilience_deteriorated', n, n.id, `${n.name} resilience deteriorated (${NATIONAL_RESILIENCE_LABEL[pm.resilienceBand]} → ${NATIONAL_RESILIENCE_LABEL[n.resilienceBand]}).`, 'meaningful', null, 'resilience_declined');
        if (memNow[n.id].gatewayCritical && !pm.gatewayCritical) emit('national_gateway_became_critical', n, n.id, `${n.name} now depends on a single gateway.`, 'meaningful', null, null);
      }
    });
    // A remembered network that vanished entirely because members failed is also a fragmentation.
    Object.entries(prev.networks).forEach(([nid, pm]) => { if (memNow[nid] || V102_MATURITY_RANK[pm.maturity] < 2) return; const kind = nid.split(':')[1] as StrategicInfrastructureNetworkKind;
      const ghost = { id: nid, networkKind: kind, name: nid.split(':').slice(2).join(':'), regionIds: pm.regions, memberRegionIds: pm.regions, primaryConstraint: null, maturity: 'fragmented', condition: 'disrupted', impairedProjectIds: [], criticalRegionIds: [] } as unknown as StrategicInfrastructureNetwork;
      const arch = INFRA_NETWORK_ARCHETYPES.find(a => nid.endsWith(`:${a.id}`)); if (arch) ghost.name = arch.label;
      emit('infrastructure_network_fragmented', ghost, nid, `${ghost.name} no longer functions as a connected network.`, 'major', null, 'fragmented'); });
  }
  const keptMem = Object.fromEntries(Object.entries(memNow).sort((a, b) => a[0].localeCompare(b[0])).slice(0, V102_LIMITS.memory));
  const inputHash = infraNetworkInputHash(i);
  const persisted: InfraNetworksPersisted = { schemaVersion: '10.2', revision: (prev?.revision || 0) + (derived.length || !prev || prev.inputHash !== inputHash ? 1 : 0), initializedTurn: prev?.initializedTurn ?? turn, lastUpdatedTurn: turn,
    networks: keptMem, cooldowns: Object.fromEntries(Object.entries(cooldowns).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, V102_LIMITS.cooldowns)), history: history.slice(-V102_LIMITS.history), inputHash };
  const state: StrategicInfrastructureState = { schemaVersion: '10.2', revision: persisted.revision, networks, criticalPoints: boundedCritical, missingLinks: boundedMissing, effects, projectRoles, regionRoles, national, history: persisted.history, lastUpdatedTurn: turn, inputHash,
    computeMs: typeof performance !== 'undefined' ? v102R(performance.now() - t0, 2) : 0 };
  return { state, persisted, derived };
}

export function buildInfraNetworkInputs(src: { turn: number; projects: Record<string, any> | any[] | null | undefined; national: NationalSystemsState | null; industries: IndustriesSupplyChainsState | null; modifiers?: InfraNetworkInputs['modifiers'] }): InfraNetworkInputs {
  const raw = Array.isArray(src.projects) ? src.projects : Object.values(src.projects || {});
  return { turn: Number(src.turn) || 0, national: src.national, industries: src.industries, modifiers: src.modifiers,
    projects: raw.filter((p: any) => p && typeof p.id === 'string').map((p: any) => ({ id: p.id, title: String(p.title || p.id), regionId: p.regionId || p.stateCode || null, projectType: String(p.projectType || ''), status: String(p.status || 'locked'), contributions: p.contributions && typeof p.contributions === 'object' ? { ...p.contributions } : undefined })) };
}

export function sanitizeInfraNetworksPersisted(raw: unknown): InfraNetworksPersisted | null {
  if (!raw || typeof raw !== 'object') return null;
  const r: any = raw; const out = createEmptyInfraNetworksPersisted();
  const num = (v: any, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const mats = Object.keys(V102_MATURITY_RANK), conds = Object.keys(INFRA_CONDITION_LABEL), reds = Object.keys(V102_RED_RANK), res = ['fragile', 'exposed', 'stable', 'resilient', 'highly_resilient'];
  out.revision = Math.max(0, Math.floor(num(r.revision)));
  out.initializedTurn = r.initializedTurn === null || r.initializedTurn === undefined ? null : Math.max(0, Math.floor(num(r.initializedTurn)));
  out.lastUpdatedTurn = Math.max(0, Math.floor(num(r.lastUpdatedTurn)));
  Object.entries(r.networks && typeof r.networks === 'object' ? r.networks : {}).slice(0, V102_LIMITS.memory).forEach(([k, v]: [string, any]) => {
    if (!/^inet:[a-z]+:/.test(k) || !v || typeof v !== 'object') return;
    out.networks[k.slice(0, 80)] = { maturity: mats.includes(v.maturity) ? v.maturity : 'emerging', condition: conds.includes(v.condition) ? v.condition : 'healthy', redundancyBand: reds.includes(v.redundancyBand) ? v.redundancyBand : 'none',
      resilienceBand: res.includes(v.resilienceBand) ? v.resilienceBand : 'stable', critical: (Array.isArray(v.critical) ? v.critical : []).filter((x: any) => typeof x === 'string').slice(0, 12), gatewayCritical: Boolean(v.gatewayCritical),
      regions: (Array.isArray(v.regions) ? v.regions : []).filter((x: any) => REGIONS[x]).slice(0, 8), members: (Array.isArray(v.members) ? v.members : []).filter((x: any) => typeof x === 'string').slice(0, 30) };
  });
  Object.entries(r.cooldowns && typeof r.cooldowns === 'object' ? r.cooldowns : {}).slice(0, V102_LIMITS.cooldowns).forEach(([k, v]) => { out.cooldowns[String(k).slice(0, 120)] = Math.floor(num(v)); });
  const hk = ['formed', 'extended', 'integrated', 'fragmented', 'restored', 'critical_point_formed', 'critical_point_resolved', 'redundancy_improved', 'resilience_declined'];
  out.history = (Array.isArray(r.history) ? r.history : []).filter((h: any) => h && typeof h.id === 'string' && typeof h.summary === 'string' && hk.includes(h.kind)).slice(-V102_LIMITS.history).map((h: any) => ({
    id: h.id.slice(0, 120), turn: Math.floor(num(h.turn)), networkId: String(h.networkId || '').slice(0, 80), kind: h.kind, summary: h.summary.slice(0, 200),
    sourceProjectIds: (Array.isArray(h.sourceProjectIds) ? h.sourceProjectIds : []).filter((x: any) => typeof x === 'string').slice(0, 6), sourceEventIds: (Array.isArray(h.sourceEventIds) ? h.sourceEventIds : []).filter((x: any) => typeof x === 'string').slice(0, 4) }));
  out.inputHash = typeof r.inputHash === 'string' ? r.inputHash.slice(0, 20) : '';
  return out;
}

/** Structural validation (LAB + self-tests) — includes invariants A, E, F. */
export function validateStrategicInfrastructureNetworks(s: StrategicInfrastructureState, i: InfraNetworkInputs): string[] {
  const errs: string[] = []; const ids = new Set<string>(); const projIds = new Set(i.projects.map(p => p.id));
  const fin = (v: number, w: string) => { if (!Number.isFinite(v)) errs.push(`${w} not finite`); };
  s.networks.forEach(n => {
    if (ids.has(n.id)) errs.push(`duplicate network ${n.id}`); ids.add(n.id);
    if (!INFRA_NETWORK_KINDS.includes(n.networkKind)) errs.push(`bad kind ${n.networkKind}`);
    n.regionIds.forEach(r => { if (!REGIONS[r]) errs.push(`unknown region ${r}`); });
    const seen = new Set<string>(); n.memberProjectIds.forEach(p => { if (!projIds.has(p)) errs.push(`unknown project ${p}`); if (seen.has(p)) errs.push(`duplicate member ${p}`); seen.add(p);
      const pr = i.projects.find(x => x.id === p); if (pr && !INFRA_NETWORK_PROFILES[pr.projectType as InfrastructureProjectType]?.contributesTo.some(c => c.network === n.networkKind)) errs.push(`${p} incompatible with ${n.networkKind}`); });
    n.linkIds.forEach(l => { if (i.national && !i.national.links[l]) errs.push(`unknown V10.0 link ${l}`); });
    n.impairedProjectIds.forEach(p => { if (v102Functional(i.projects.find(x => x.id === p)?.status || '')) errs.push(`functional project listed as impaired ${p}`); });
    [n.coverage, n.continuity, n.effectiveCapacity, n.utilization, n.redundancy, n.resilience].forEach((v, k) => fin(v, `${n.id}.metric${k}`));
  });
  s.criticalPoints.forEach(c => { if (!ids.has(c.networkId)) errs.push(`critical point ${c.id} references missing network`); if (c.type === 'project' && !projIds.has(c.subjectId)) errs.push(`critical project ${c.subjectId} missing`); if (c.type === 'region' && !REGIONS[c.subjectId]) errs.push(`critical region ${c.subjectId} missing`); });
  s.missingLinks.forEach(m => m.candidateProjectIds.forEach(p => { if (!projIds.has(p)) errs.push(`missing-link candidate ${p} is not a real project`); }));
  if (s.history.length > V102_LIMITS.history) errs.push('history exceeds bound');
  return errs;
}

/** Network event → World Reaction root event (public; root/depth/budget/dedupe apply). */
export function infraToWorldEvent(d: InfraNetworkDerivedEvent, observers: string[], day = 0): StrategicWorldEvent {
  const region = d.subjectRegionId && REGIONS[d.subjectRegionId] ? d.subjectRegionId : null;
  return {
    id: d.id, turn: d.turn, day, sourceSystem: 'infrastructure_networks', sourceEventId: null, actorId: null, teamId: null, kind: d.kind as SWRKind,
    subjectType: region ? 'region' : 'nation', subjectId: region || 'AUS', magnitude: d.significance === 'major' ? 3 : 2, significance: d.significance, visibility: 'public', observers,
    evidence: d.evidence.slice(0, 3), before: {}, after: {}, delta: {}, strategicMeaning: d.text, affectedDomains: ['regions', 'projects', 'economy'],
    tags: ['infrastructure_networks', `infra_network:${d.networkKind}`, `network_id:${d.networkId}`, ...d.regionIds.map(r => `region:${r}`), ...d.sourceProjectIds.map(p => `project:${p}`)], layer: 'world', confidence: 'high',
    claimKind: d.kind.includes('critical') ? 'inference' : 'calculated', causedByEventId: null, contributingCauses: [], rootEventId: d.id, reactionDepth: 0, expiresTurn: d.turn + 3, dedupeKey: `in:${d.kind}:${d.networkId}:${d.turn}`
  };
}

// ---- Consumers (read-only helpers) --------------------------------------------------------------------

/** V9.3 content: region → network-state tags. */
export function infraNetworkRegionStates(s: StrategicInfrastructureState | null, regionId: string): string[] {
  if (!s) return [];
  const out = new Set<string>();
  s.networks.filter(n => n.regionIds.includes(regionId)).forEach(n => {
    if (n.maturity === 'fragmented') out.add('network_fragmented');
    if ((n.redundancyBand === 'none' || n.redundancyBand === 'low') && n.regionIds.length >= 3) out.add('redundancy_low');
    if (s.criticalPoints.some(c => c.networkId === n.id && c.severity !== 'meaningful' && (c.subjectId === regionId || c.affectedRegions.includes(regionId)))) out.add('critical_point');
    if (n.gatewayProjectIds.length === 1 && s.criticalPoints.some(c => c.networkId === n.id && c.id.includes(':gateway:'))) out.add('critical_gateway');
  });
  s.missingLinks.forEach(m => { if (m.candidateProjectIds.length && (m.fromRegionId === regionId || m.toRegionId === regionId)) { out.add('corridor_missing_link'); out.add('network_extension_opportunity'); } });
  return Array.from(out).sort();
}

/**
 * Bounded AI context for a fund_infrastructure candidate (0 … +0.1): projects that close a real missing link,
 * relieve a critical point or add redundancy score a little higher. Public information only; never an action.
 */
export function infraProjectNetworkOutlook(s: StrategicInfrastructureState | null, projectId: string): { factor: number; reason: string | null } {
  if (!s) return { factor: 0, reason: null };
  const ml = s.missingLinks.find(m => m.candidateProjectIds.includes(projectId) && m.networkId);
  if (ml) return { factor: 0.1, reason: `Would close a missing link in ${ml.strategicImportance}` };
  if (s.national.resilienceOpportunity?.projectId === projectId) return { factor: 0.08, reason: 'Highest-impact resilience opportunity' };
  if (s.missingLinks.some(m => m.candidateProjectIds.includes(projectId))) return { factor: 0.05, reason: 'Would join two networks' };
  return { factor: 0, reason: null };
}

/** Isolated What-If through the whole chain (V10.0 → V10.1 → V10.2): build, damage or restore a project. */
export function projectInfraNetworkImpact(nsInputs: NationalSystemsInputs, nsPrev: NationalSystemsPersisted | null, indInputs: IndustriesInputs | null, indPrev: IndustriesPersisted | null, netInputs: InfraNetworkInputs, netPrev: InfraNetworksPersisted | null,
  change: { projectId?: string; projectType?: string; regionId?: string; status: 'active' | 'damaged' }): {
  before: StrategicInfrastructureState; after: StrategicInfrastructureState;
  networks: Array<{ name: string; kind: StrategicInfrastructureNetworkKind; from: string; to: string; redundancy: string; resilience: string; regionsFrom: string[]; regionsTo: string[] }>;
  critical: { added: string[]; removed: string[] }; industries: Array<{ regionId: string; industry: StrategicIndustryKind; from: IndustryCondition; to: IndustryCondition }>; projectTitle: string;
  supplies: Array<{ regionId: string; supply: StrategicSupplyKind; importedBefore: number; importedAfter: number; from: SupplyCondition; to: SupplyCondition }>;
} {
  const apply = <T extends { id: string; status: string }>(list: T[]): T[] => {
    if (change.projectId && list.some(p => p.id === change.projectId)) return list.map(p => (p.id === change.projectId ? { ...p, status: change.status } : p));
    if (change.projectType && change.regionId) return [...list, { id: `whatif_${change.projectType}_${change.regionId}`, title: `${REGIONS[change.regionId]?.name || change.regionId} ${change.projectType.replace(/_/g, ' ')}`, regionId: change.regionId, projectType: change.projectType, status: change.status } as unknown as T];
    return list;
  };
  const nsB = computeNationalSystems(nsInputs, nsPrev, { emit: false }).state;
  const nsA = computeNationalSystems({ ...nsInputs, projects: apply(nsInputs.projects) }, nsPrev, { emit: false }).state;
  const indB = indInputs ? computeIndustriesSupplyChains({ ...indInputs, national: nsB }, indPrev, { emit: false }).state : null;
  const indA = indInputs ? computeIndustriesSupplyChains({ ...indInputs, national: nsA, projects: apply(indInputs.projects) }, indPrev, { emit: false }).state : null;
  const before = computeStrategicInfrastructureNetworks({ ...netInputs, national: nsB, industries: indB }, netPrev, { emit: false, skipOpportunity: true }).state;
  const after = computeStrategicInfrastructureNetworks({ ...netInputs, national: nsA, industries: indA, projects: apply(netInputs.projects) }, netPrev, { emit: false, skipOpportunity: true }).state;
  const key = (n: StrategicInfrastructureNetwork) => n.archetypeId || `${n.networkKind}:${n.memberRegionIds[0]}`;
  const names = Array.from(new Set([...before.networks, ...after.networks].map(key))).sort();
  const networks = names.map(k => { const b = before.networks.find(n => key(n) === k), a = after.networks.find(n => key(n) === k); const n = (a || b)!;
    return { name: n.name, kind: n.networkKind, from: b ? `${INFRA_MATURITY_LABEL[b.maturity]} · ${INFRA_CONDITION_LABEL[b.condition]}` : 'none', to: a ? `${INFRA_MATURITY_LABEL[a.maturity]} · ${INFRA_CONDITION_LABEL[a.condition]}` : 'none',
      redundancy: `${b?.redundancyBand || 'none'} → ${a?.redundancyBand || 'none'}`, resilience: `${b ? NATIONAL_RESILIENCE_LABEL[b.resilienceBand] : '—'} → ${a ? NATIONAL_RESILIENCE_LABEL[a.resilienceBand] : '—'}`, regionsFrom: b?.regionIds || [], regionsTo: a?.regionIds || [] }; })
    .filter(x => x.from !== x.to || x.redundancy.split(' → ')[0] !== x.redundancy.split(' → ')[1] || x.resilience.split(' → ')[0] !== x.resilience.split(' → ')[1] || x.regionsFrom.join() !== x.regionsTo.join()).slice(0, 6);
  const cpLabel = (c: InfrastructureCriticalPoint) => `${c.type === 'region' ? REGIONS[c.subjectId]?.name || c.subjectId : c.type === 'link' ? c.subjectId : netInputs.projects.find(p => p.id === c.subjectId)?.title || c.subjectId} (${c.severity})`;
  const bIds = before.criticalPoints.filter(c => c.severity !== 'meaningful'), aIds = after.criticalPoints.filter(c => c.severity !== 'meaningful');
  const sameCp = (x: InfrastructureCriticalPoint, y: InfrastructureCriticalPoint) => x.type === y.type && x.subjectId === y.subjectId && x.severity === y.severity;
  const industries: ReturnType<typeof projectInfraNetworkImpact>['industries'] = [];
  if (indA && indB) Object.keys(indA.regions).sort().forEach(c => STRATEGIC_INDUSTRIES.forEach(k => { const x = indB.regions[c]?.industries[k], y = indA.regions[c]?.industries[k]; if (x && y && x.condition !== y.condition) industries.push({ regionId: c, industry: k, from: x.condition, to: y.condition }); }));
  const title = change.projectId ? netInputs.projects.find(p => p.id === change.projectId)?.title || change.projectId : `${change.regionId} ${change.projectType}`;
  const supplies: ReturnType<typeof projectInfraNetworkImpact>['supplies'] = [];
  if (indA && indB) Object.keys(indA.supplies).sort().forEach(c => indA.supplies[c].forEach(y => { const x = indB.supplies[c]?.find(z => z.supply === y.supply); if (x && (Math.abs(x.imported - y.imported) >= 1 || x.condition !== y.condition)) supplies.push({ regionId: c, supply: y.supply, importedBefore: Math.round(x.imported), importedAfter: Math.round(y.imported), from: x.condition, to: y.condition }); }));
  return { supplies: supplies.slice(0, 8), before, after, networks, critical: { added: aIds.filter(a => !bIds.some(b => sameCp(a, b))).map(cpLabel).slice(0, 4), removed: bIds.filter(b => !aIds.some(a => sameCp(a, b))).map(cpLabel).slice(0, 4) }, industries: industries.slice(0, 8), projectTitle: title };
}

/** Concise BUILD PREVIEW for a project (not the full What-If): local / network / downstream / resilience lines. */
export function infraBuildPreview(impact: ReturnType<typeof projectInfraNetworkImpact>, project: { projectType: string; regionId: string | null }): string[] {
  const lines: string[] = [];
  const local = nationalProjectNetworkEffects(project.projectType).map(e => `${NATIONAL_NETWORK_LABEL[e.network].toLowerCase()} +${e.capacity}`);
  lines.push(`Local: ${project.regionId || '—'} ${local.join(', ') || 'no network capacity'}.`);
  const n = impact.networks[0];
  lines.push(n ? `Network: ${n.name} ${n.from === 'none' ? 'forms' : n.from !== n.to ? `${n.from} → ${n.to}` : n.regionsTo.length > n.regionsFrom.length ? 'extends' : 'reinforced'}.` : 'Network: adds local capacity only — no network change.');
  lines.push(impact.industries.length ? `Downstream: ${impact.industries.slice(0, 2).map(x => `${x.regionId} ${INDUSTRY_LABEL[x.industry].toLowerCase()} ${INDUSTRY_CONDITION_LABEL[x.from]} → ${INDUSTRY_CONDITION_LABEL[x.to]}`).join('; ')}.`
    : impact.supplies.length ? `Downstream: ${impact.supplies.slice(0, 2).map(x => `${x.regionId} ${SUPPLY_LABEL[x.supply].toLowerCase()} imports ${x.importedBefore} → ${x.importedAfter}`).join('; ')}.` : 'Downstream: no industry condition changes.');
  lines.push(impact.critical.removed.length ? `Resilience: removes ${impact.critical.removed.join(', ')}.` : impact.critical.added.length ? `Resilience: creates ${impact.critical.added.join(', ')}.` : 'Resilience: no change in critical points.');
  return lines;
}

/** PLAY: ≤1 structural line, only when relevant (critical single point or fragmentation touching focus regions). */
export function infraPlayLine(s: StrategicInfrastructureState | null, focus: string[]): { text: string; networkKind: StrategicInfrastructureNetworkKind; tone: 'critical' | 'warning' } | null {
  if (!s) return null;
  const frag = s.networks.find(n => n.maturity === 'fragmented' && n.regionIds.some(r => focus.includes(r))) || s.networks.find(n => n.maturity === 'fragmented');
  if (frag) return { text: `${INFRA_NETWORK_ICON[frag.networkKind]} ${frag.name} is fragmented`, networkKind: frag.networkKind, tone: 'critical' };
  const cp = s.criticalPoints.find(c => c.severity === 'critical' && (focus.includes(c.subjectId) || c.affectedRegions.some(r => focus.includes(r))));
  if (cp) { const n = s.networks.find(x => x.id === cp.networkId)!; return { text: `⚠ ${cp.type === 'region' ? REGIONS[cp.subjectId]?.name || cp.subjectId : cp.type === 'link' ? cp.subjectId.replace(/^[a-z]+:/, '') : 'One project'} is a critical single point in ${n.name}`, networkKind: n.networkKind, tone: 'warning' }; }
  return null;
}


// ---- V10.2 Strategic Infrastructure Networks: Game Intelligence (Fact / Calculated / Inference / Projection) ----

export interface InfraNetworksWorldView { state: StrategicInfrastructureState; inputs: InfraNetworkInputs; persisted: InfraNetworksPersisted | null }
export type InfraQueryTopic = 'members' | 'why_critical' | 'what_if_damage' | 'industries' | 'lose_access' | 'resilience_how' | 'what_if_build' | 'beneficiaries' | 'redundant' | 'single_gateway' | 'overview';
export interface InfraQuery { topic: InfraQueryTopic; regionId: string | null; networkId: string | null; kind: StrategicInfrastructureNetworkKind | null; projectId: string | null }

const V102_KIND_WORDS: Array<[StrategicInfrastructureNetworkKind, RegExp]> = [
  ['mobility', /\b(high[- ]speed rail|passenger|mobility)\b/], ['freight', /\b(freight|rail|logistics|spine)\b/], ['energy', /\b(energy|grid|power|hydro|wind)\b/], ['water', /\b(water|pipeline|desal\w*)\b/],
  ['trade', /\b(trade|port|export gateway|gateways?)\b/], ['digital', /\b(digital|cable|data|backbone)\b/]
];
function v102KindInText(q: string): StrategicInfrastructureNetworkKind | null { return V102_KIND_WORDS.find(([, re]) => re.test(q))?.[0] || null; }

function v102NetworkInText(q: string, s: StrategicInfrastructureState, kind: StrategicInfrastructureNetworkKind | null): StrategicInfrastructureNetwork | null {
  const byName = s.networks.find(n => q.includes(n.name.toLowerCase().replace(/[–-]/g, ' ').replace(/\s+/g, ' ')) || q.includes(n.name.toLowerCase()));
  if (byName) return byName;
  const arch = INFRA_NETWORK_ARCHETYPES.find(a => q.includes(a.label.toLowerCase()));
  if (arch) return s.networks.find(n => n.archetypeId === arch.id) || null;
  return kind ? [...s.networks].filter(n => n.networkKind === kind).sort((a, b) => b.regionIds.length - a.regionIds.length || a.id.localeCompare(b.id))[0] || null : null;
}
function v102ProjectInText(q: string, v: InfraNetworksWorldView, regionId: string | null, kind: StrategicInfrastructureNetworkKind | null, prefer: 'member' | 'candidate'): InfraNetworkInputs['projects'][number] | null {
  const words = q.split(/\s+/).filter(w => w.length > 3 && !['what', 'happens', 'would', 'this', 'that', 'project', 'build', 'damaged', 'extend', 'network', 'benefits', 'local', 'capacity'].includes(w));
  const ranked = v.inputs.projects.map(p => {
    const prof = INFRA_NETWORK_PROFILES[p.projectType as InfrastructureProjectType]; if (!prof) return null;
    const title = p.title.toLowerCase();
    const hit = words.filter(w => title.includes(w)).length * 2 + (regionId && p.regionId === regionId ? 3 : 0) + (kind && prof.contributesTo.some(c => c.network === kind) ? 2 : 0)
      + ((prefer === 'member' ? v102Member(p.status) : !v102Member(p.status) && p.status !== 'locked') ? 2 : 0);
    return { p, hit };
  }).filter((x): x is { p: InfraNetworkInputs['projects'][number]; hit: number } => Boolean(x && x.hit >= 3)).sort((a, b) => b.hit - a.hit || a.p.id.localeCompare(b.p.id));
  return ranked[0]?.p || null;
}

/** Detects infrastructure-network questions only when a V10.2 view exists (never hijacks other phrasings). */
export function detectInfraNetworkQuery(raw: string, gw: GIWorld): InfraQuery | null {
  const v = gw.national?.infra; if (!v) return null;
  const q = ` ${String(raw || '').toLowerCase().replace(/[’']/g, "'").replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const infraWord = /\b(infrastructure|network|corridor|spine|backbone|gateways?|redundan\w*|single point|critical|bridge region|hub|rail project|project)\b/.test(q) || INFRA_NETWORK_ARCHETYPES.some(a => q.includes(a.label.toLowerCase()));
  if (!infraWord) return null;
  const regionId = nsRegionInText(q); const kind = v102KindInText(q);
  const net = v102NetworkInText(q, v.state, kind);
  const mk = (topic: InfraQueryTopic, extra: Partial<InfraQuery> = {}): InfraQuery => ({ topic, regionId, networkId: net?.id || null, kind: kind || net?.networkKind || null, projectId: null, ...extra });
  if (/\b(single|one) (gateway|port)\b|\brelying on a single\b/.test(q)) return mk('single_gateway');
  if (/\bwhich infrastructure is redundant\b|\bredundan(t|cy)\b.{0,20}\b(where|which)\b|\bwhich .{0,20}\bredundan/.test(q)) return mk('redundant');
  if (/\b(damaged|fails?|failure|destroyed|disrupted|knocked out)\b/.test(q) && /\b(what happens|what if|what would)\b/.test(q)) { const p = v102ProjectInText(q, v, regionId, kind, 'member'); return mk('what_if_damage', { projectId: p?.id || null }); }
  if (/\bwho benefits\b|\bwho gains\b/.test(q)) { const p = v102ProjectInText(q, v, regionId, kind, 'candidate'); return mk('beneficiaries', { projectId: p?.id || null }); }
  if (/\b(extend|add local capacity|just add)\b/.test(q) || (/\b(what (happens|would happen)|what if)\b/.test(q) && /\b(build|fund|complete)\b/.test(q))) { const p = v102ProjectInText(q, v, regionId, kind, 'candidate'); if (p) return mk('what_if_build', { projectId: p.id }); }
  if (/\bwhy is\b.{0,30}\b(critical|a bridge|a hub|important|single point)\b/.test(q) && regionId) return mk('why_critical');
  if (/\bwhich regions would lose\b|\blose access\b/.test(q)) return mk('lose_access');
  if (/\bwhich industries\b|\bindustries use\b|\bwho uses\b/.test(q)) return mk('industries');
  if (/\bhow (can|do|could) i make\b.{0,40}\bresilien\w*\b|\bmore resilient\b/.test(q)) return mk('resilience_how');
  if (/\bwhich projects\b|\bpart of\b|\bmembers?\b/.test(q) && net) return mk('members');
  if (net || /\binfrastructure networks?\b/.test(q)) return mk('overview');
  return null;
}

export function composeInfraNetworkAnswer(query: InfraQuery, gw: GIWorld): GIComposePart & { shape: GIAnswerShape } {
  const nv = gw.national!; const v = nv.infra!; const s = v.state;
  const sections: GIAnswerSection[] = [];
  const say = (id: string, heading: string | null, claims: Array<GIClaim | null | false | '' | undefined>) => { const cs = claims.filter(Boolean) as GIClaim[]; if (cs.length) sections.push({ id, heading, claims: cs }); };
  const C = (t: string, k: LRClaim) => nsClaim(t, k);
  const net = query.networkId ? s.networks.find(n => n.id === query.networkId) || null : null;
  const title0 = (p: string) => v.inputs.projects.find(x => x.id === p)?.title || p;
  const nm = (r: string) => REGIONS[r]?.name || r;
  let title = 'Infrastructure networks'; let shape: GIAnswerShape = 'explanation';
  const impact = (projectId: string, status: 'active' | 'damaged') => (nv.inputs ? projectInfraNetworkImpact(nv.inputs, nv.persisted, nv.industries?.inputs || null, nv.industries?.persisted || null, v.inputs, v.persisted, { projectId, status }) : null);
  switch (query.topic) {
    case 'members': {
      if (!net) break; title = `${net.name}: members`;
      say('fact', 'Fact', net.memberProjectIds.slice(0, 8).map(p => C(`${title0(p)} (${v.inputs.projects.find(x => x.id === p)?.regionId}) — ${v.inputs.projects.find(x => x.id === p)?.status}.`, 'fact')));
      say('calc', 'Calculated', [C(`Regions ${net.regionIds.join(' • ')} · ${INFRA_MATURITY_LABEL[net.maturity]} · ${INFRA_CONDITION_LABEL[net.condition]} · redundancy ${net.redundancyBand} · resilience ${NATIONAL_RESILIENCE_LABEL[net.resilienceBand].toLowerCase()}.`, 'calculated'),
        net.endpointRegionIds.length ? C(`Served without a local member project: ${net.endpointRegionIds.join(', ')} (economic endpoints).`, 'calculated') : null]);
      break;
    }
    case 'why_critical': {
      const r = query.regionId!; title = `Why ${nm(r)} is critical`; shape = 'diagnosis';
      const cps = s.criticalPoints.filter(c => c.type === 'region' && c.subjectId === r);
      const roles = s.regionRoles[r] || [];
      if (!cps.length) { say('calc', 'Calculated', [C(`${nm(r)} is not a single point of failure in any current network${roles.length ? ` (roles: ${roles.map(x => `${x.role} in ${s.networks.find(n => n.id === x.networkId)?.name}`).join(', ')})` : ''}.`, 'calculated')]); break; }
      cps.slice(0, 2).forEach((cp, k) => { const n = s.networks.find(x => x.id === cp.networkId)!;
        say(`f${k}`, 'Fact', n.memberProjectIds.filter(p => v102Functional(v.inputs.projects.find(x => x.id === p)?.status || '')).slice(0, 3).map(p => C(`${title0(p)} is active.`, 'fact')));
        say(`c${k}`, 'Calculated', [C(`Removing ${nm(r)} splits ${n.name}: ${cp.affectedRegions.join(', ')} lose the connection to the rest.`, 'calculated'), cp.affectedIndustries.length ? C(`Supply that currently moves through it: ${cp.affectedIndustries.slice(0, 3).join(', ')}.`, 'calculated') : null]);
        say(`i${k}`, 'Inference', [C(`${nm(r)} is therefore a ${cp.severity} bridge region; a major disruption there would cut ${cp.affectedRegions.join(', ')} off from ${n.name}.`, 'inference')]); });
      // Targeted projection: which real candidate project of this network's kind would remove this bridge (≤ 4 isolated simulations).
      const n0 = s.networks.find(x => x.id === cps[0].networkId)!;
      const cands = v.inputs.projects.filter(p => (p.status === 'unlocked' || p.status === 'under_construction') && INFRA_NETWORK_PROFILES[p.projectType as InfrastructureProjectType]?.contributesTo.some(c => c.network === n0.networkKind && V102_REACH_ROLES.includes(c.role))).slice(0, 4);
      const scored = cands.map(p => { const imp = impact(p.id, 'active'); const after = imp?.after.criticalPoints.find(c => c.type === 'region' && c.subjectId === r && c.networkId === cps[0].networkId); return { p, after, gain: after ? cps[0].affectedRegions.length - after.affectedRegions.length : cps[0].affectedRegions.length + 1 }; }).filter(x => x.gain > 0).sort((a, b) => b.gain - a.gain || a.p.id.localeCompare(b.p.id));
      const fix = scored[0];
      say('proj', 'Projection', [fix ? C(fix.after ? `Completing ${fix.p.title} (${fix.p.regionId}) would likely reduce ${nm(r)}'s exposure: only ${fix.after.affectedRegions.join(', ')} would still depend on it.` : `Completing ${fix.p.title} (${fix.p.regionId}) would likely remove ${nm(r)} as a single point by adding an alternative route.`, 'projection')
        : C(`No current ${INFRA_NETWORK_LABEL[n0.networkKind].toLowerCase()} project would remove this single point.`, 'projection')]);
      break;
    }
    case 'what_if_damage': case 'lose_access': {
      const pid = query.projectId || (net ? (s.criticalPoints.find(c => c.networkId === net.id && c.type === 'project')?.subjectId || net.memberProjectIds[0]) : null);
      if (!pid) break; const imp = impact(pid, 'damaged'); if (!imp) break;
      title = `What if ${title0(pid)} is damaged`; shape = 'simulation';
      say('fact', 'Fact', [C('Isolated projection — no project status changes; damage is decided only by the canonical engines.', 'fact')]);
      say('proj', 'Projection', [...imp.networks.slice(0, 3).map(x => C(`${x.name}: ${x.from} → ${x.to}${x.regionsTo.length < x.regionsFrom.length ? ` (loses ${x.regionsFrom.filter(r => !x.regionsTo.includes(r)).join(', ')})` : ''}.`, 'projection')),
        ...imp.industries.slice(0, 3).map(x => C(`${x.regionId} ${INDUSTRY_LABEL[x.industry].toLowerCase()}: ${INDUSTRY_CONDITION_LABEL[x.from]} → ${INDUSTRY_CONDITION_LABEL[x.to]}.`, 'projection')),
        ...imp.supplies.slice(0, 2).map(x => C(`${x.regionId} ${SUPPLY_LABEL[x.supply].toLowerCase()} imports ${x.importedBefore} → ${x.importedAfter}.`, 'projection'))]);
      if (!imp.networks.length && !imp.industries.length) say('proj2', null, [C('No network structure would change — this project is not load-bearing for connectivity.', 'projection')]);
      break;
    }
    case 'industries': {
      if (!net) break; title = `Industries using ${net.name}`;
      say('calc', 'Calculated', net.downstream.length ? net.downstream.slice(0, 6).map(d => C(d, 'calculated')) : [C(`No meaningful current industry use — ${net.name} exists structurally, but its economic relevance is ${net.economicRelevance}.`, 'calculated')]);
      break;
    }
    case 'resilience_how': {
      const kind = query.kind || net?.networkKind || 'energy'; const n = net || s.networks.filter(x => x.networkKind === kind).sort((a, b) => b.regionIds.length - a.regionIds.length)[0];
      title = `Making the ${INFRA_NETWORK_LABEL[kind].toLowerCase()} network more resilient`;
      if (!n) { say('fact', 'Fact', [C(`No ${INFRA_NETWORK_LABEL[kind].toLowerCase()} network exists yet.`, 'fact')]); break; }
      say('calc', 'Calculated', [C(`${n.name}: redundancy ${n.redundancyBand}, resilience ${NATIONAL_RESILIENCE_LABEL[n.resilienceBand].toLowerCase()} (${n.resilience}/100), ${s.criticalPoints.filter(c => c.networkId === n.id && c.severity !== 'meaningful').length} serious single points.`, 'calculated'),
        n.effectiveCapacity >= n.demand * 1.3 ? C('Capacity already exceeds demand comfortably — more capacity alone adds little; a second route adds resilience.', 'calculated') : null]);
      const opts = s.missingLinks.filter(m => m.networkKind === kind && m.candidateProjectIds.length).slice(0, 2);
      const projClaims = [...opts.map(m => C(m.reason, 'projection')), ...(s.national.resilienceOpportunity && s.national.resilienceOpportunity.networkId === n.id ? [C(s.national.resilienceOpportunity.reason, 'projection')] : [])];
      say('proj', 'Projection', projClaims.length ? projClaims : [C('No current project would add an alternative route to this network.', 'projection')]);
      break;
    }
    case 'what_if_build': case 'beneficiaries': {
      const pid = query.projectId; if (!pid) break; const imp = impact(pid, 'active'); if (!imp) break;
      const p = v.inputs.projects.find(x => x.id === pid)!;
      title = query.topic === 'beneficiaries' ? `Who benefits from ${p.title}` : `Build preview: ${p.title}`; shape = 'simulation';
      say('calc', 'Calculated', infraBuildPreview(imp, p).map(l => C(l, l.startsWith('Local') ? 'calculated' : 'projection')));
      const regs = Array.from(new Set(imp.after.networks.filter(n => n.memberProjectIds.includes(`whatif_${p.projectType}_${p.regionId}`) || n.memberProjectIds.includes(pid)).flatMap(n => n.regionIds)));
      const rivals = regs.filter(r => nv.regionOwners[r] === 'rival');
      say('infer', 'Inference', [C(regs.length > 1 ? `Network value reaches ${regs.join(', ')} — not only ${p.regionId}.` : `Mostly local value in ${p.regionId}.`, 'inference'),
        rivals.length ? C(`Public good: rival-controlled ${rivals.join(', ')} would benefit too. Funding is provenance, not ownership.`, 'inference') : null]);
      break;
    }
    case 'redundant': {
      title = 'Redundant infrastructure';
      const red = s.networks.filter(n => n.redundancyBand === 'moderate' || n.redundancyBand === 'high');
      say('calc', 'Calculated', red.length ? red.map(n => C(`${n.name}: ${n.linkIds.length - n.criticalLinkIds.length} of ${n.linkIds.length} links have an alternative route (redundancy ${n.redundancyBand}).`, 'calculated')) : [C('No network currently has an alternative route — every connection is a single path.', 'calculated')]);
      break;
    }
    case 'single_gateway': {
      title = 'Single-gateway dependence';
      const gw2 = s.criticalPoints.filter(c => c.id.includes(':gateway:'));
      say('calc', 'Calculated', gw2.length ? gw2.map(c => C(c.reason, 'calculated')) : [C('No network currently depends on a single gateway.', 'calculated')]);
      if (gw2.length) say('infer', 'Inference', [C('A second port or cable gateway in another region would spread that dependence.', 'inference')]);
      break;
    }
    case 'overview': {
      title = net ? net.name : 'National infrastructure'; shape = 'status';
      if (net) { say('calc', 'Calculated', [C(`${net.regionIds.join(' • ')} · ${INFRA_MATURITY_LABEL[net.maturity]} · ${INFRA_CONDITION_LABEL[net.condition]} · capacity ${Math.round(net.effectiveCapacity)} vs demand ${Math.round(net.demand)} (${Math.round(net.utilization * 100)}%) · redundancy ${net.redundancyBand}.`, 'calculated'), net.primaryConstraint ? C(net.primaryConstraint, 'inference') : null]); break; }
      say('calc', 'Calculated', [C(`${s.networks.length} derived networks. Most developed: ${s.national.mostDevelopedKind ? INFRA_NETWORK_LABEL[s.national.mostDevelopedKind] : '—'}.`, 'calculated'),
        s.national.primarySinglePoint ? C(`Primary single point: ${s.national.primarySinglePoint.reason}`, 'calculated') : null,
        s.national.resilienceOpportunity ? C(`Highest-impact resilience opportunity: ${s.national.resilienceOpportunity.reason}`, 'projection') : null]);
      break;
    }
  }
  if (!sections.length) say('none', null, [C('No infrastructure-network data matches that question yet.', 'fact')]);
  return { title, sections, buttons: [], shape };
}


// ---- V10.2 Strategic Infrastructure Networks: UI (read-only renders of the derived snapshot) -----------------

const V102_ROLE_ICON: Record<InfrastructureRegionNetworkRole['role'], string> = { hub: '⬢', bridge: '⧉', gateway: '⚓', member: '●', endpoint: '○' };

export function infraMapBadge(s: StrategicInfrastructureState | null, regionId: string, kind: StrategicInfrastructureNetworkKind): { text: string; title: string; tone: 'bad' | 'warn' | 'ok' } | null {
  const roles = (s?.regionRoles[regionId] || []).filter(r => r.networkKind === kind);
  if (!roles.length || !s) return null;
  const r = roles.sort((a, b) => ({ bridge: 4, hub: 3, gateway: 2, member: 1, endpoint: 0 }[b.role] - { bridge: 4, hub: 3, gateway: 2, member: 1, endpoint: 0 }[a.role]))[0];
  const n = s.networks.find(x => x.id === r.networkId)!;
  const crit = s.criticalPoints.some(c => c.networkId === n.id && c.subjectId === regionId && c.severity === 'critical');
  return { tone: n.maturity === 'fragmented' ? 'bad' : crit ? 'warn' : 'ok', text: `${V102_ROLE_ICON[r.role]} ${r.role === 'endpoint' ? 'Served' : r.role[0].toUpperCase() + r.role.slice(1)}${crit ? ' ⚠' : ''}`,
    title: `${n.name}: ${REGIONS[regionId]?.name || regionId} is a ${r.role}${r.failureImpact ? ` — failure: ${r.failureImpact}` : ''} (${INFRA_MATURITY_LABEL[n.maturity]}, ${INFRA_CONDITION_LABEL[n.condition]})` };
}

/** Overlay for ONE network kind: active corridors, broken (damaged) segments, critical links, missing links. Bounded. */
export const InfraNetworkMapOverlay: React.FC<{ state: StrategicInfrastructureState; national: NationalSystemsState; kind: StrategicInfrastructureNetworkKind }> = ({ state, national, kind }) => {
  const nets = state.networks.filter(n => n.networkKind === kind).slice(0, 4);
  const pos = (r: string) => REGIONS[r]?.position;
  const segs: Array<{ key: string; a: string; b: string; kind: 'active' | 'broken' | 'critical' | 'missing' }> = [];
  nets.forEach(n => n.linkIds.slice(0, 12).forEach(id => { const l = national.links[id]; if (!l) return;
    segs.push({ key: id, a: l.fromRegionId, b: l.toRegionId, kind: n.brokenLinkIds.includes(id) ? 'broken' : n.criticalLinkIds.includes(id) && state.criticalPoints.some(c => c.subjectId === id && c.severity !== 'meaningful') ? 'critical' : 'active' }); }));
  state.missingLinks.filter(m => m.networkKind === kind && m.fromRegionId !== m.toRegionId).slice(0, 3).forEach(m => segs.push({ key: `miss_${m.fromRegionId}_${m.toRegionId}`, a: m.fromRegionId, b: m.toRegionId, kind: 'missing' }));
  const style = { active: { stroke: '#38bdf8', dash: undefined, w: 4 }, critical: { stroke: '#f59e0b', dash: undefined, w: 6 }, broken: { stroke: '#ef4444', dash: '4 4', w: 4 }, missing: { stroke: '#94a3b8', dash: '2 4', w: 2 } } as const;
  return (
    <>
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-testid="in-map-links">
        {segs.map(sg => { const a = pos(sg.a), b = pos(sg.b); if (!a || !b) return null; const st = style[sg.kind];
          return <line key={sg.key} data-testid={`in-seg-${sg.kind}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={st.stroke} strokeOpacity={0.9} strokeWidth={st.w} strokeDasharray={st.dash} strokeLinecap="round" vectorEffect="non-scaling-stroke" />; })}
      </svg>
      {segs.filter(sg => sg.kind !== 'active').map(sg => { const a = pos(sg.a), b = pos(sg.b); if (!a || !b) return null;
        return <div key={`lb_${sg.key}`} className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 text-[9px] whitespace-nowrap bg-slate-950/90 text-slate-100 px-1 rounded z-[5]" style={{ left: `${(a.x + b.x) / 2}%`, top: `${(a.y + b.y) / 2}%` }} data-testid="in-seg-label">
          {sg.kind === 'broken' ? '✕ damaged' : sg.kind === 'critical' ? '⚠ single link' : '┄ missing'}</div>; })}
      {nets[0] && <div className="absolute left-1 bottom-1 text-[10px] bg-slate-950/85 text-slate-100 px-1.5 py-0.5 rounded z-[6]" data-testid="in-map-legend">{INFRA_NETWORK_ICON[kind]} {nets.map(n => `${n.name}: ${INFRA_MATURITY_LABEL[n.maturity]} · ${INFRA_CONDITION_LABEL[n.condition]}`).join(' | ')}</div>}
    </>
  );
};

/** Region detail: concise infrastructure-network role(s). */
export const RegionInfraRolePanel: React.FC<{ state: StrategicInfrastructureState; regionId: string; theme: any; onAsk?: (q: string) => void }> = ({ state, regionId, theme, onAsk }) => {
  const roles = (state.regionRoles[regionId] || []).filter(r => r.role !== 'endpoint' || r.importance !== 'low').slice(0, 3);
  if (!roles.length) return null;
  return (
    <section aria-label="Infrastructure role" className={`${theme.card} ${theme.border} border rounded-lg p-3 mt-3 text-xs`} data-testid="in-region-panel">
      <div className="font-bold text-sm">🕸 Infrastructure role</div>
      {roles.map(r => { const n = state.networks.find(x => x.id === r.networkId)!; return (
        <div key={r.networkId} className="mt-1">
          <div><b>{n.name}</b> — {V102_ROLE_ICON[r.role]} {r.role.toUpperCase()} REGION · importance {r.importance.toUpperCase()}</div>
          {r.failureImpact && <div className="text-amber-300">Failure impact: {r.failureImpact}</div>}
        </div>); })}
      {onAsk && roles.some(r => r.role === 'bridge') && <button type="button" className="underline mt-1" onClick={() => onAsk(`Why is ${REGIONS[regionId]?.name || regionId} critical?`)}>Why is it critical?</button>}
    </section>
  );
};

/** Project detail: network role + concise BUILD PREVIEW (computed on demand, isolated). */
export const ProjectNetworkRoleCard: React.FC<{ state: StrategicInfrastructureState | null; project: { id: string; projectType: string; regionId: string | null; status: string }; preview: () => string[] | null }> = ({ state, project, preview }) => {
  const [lines, setLines] = useState<string[] | null>(null);
  if (!state || !INFRA_NETWORK_PROFILES[project.projectType as InfrastructureProjectType]) return null;
  const roles = state.projectRoles[project.id] || [];
  const prof = INFRA_NETWORK_PROFILES[project.projectType as InfrastructureProjectType];
  const opp = state.missingLinks.find(m => m.candidateProjectIds.includes(project.id));
  return (
    <div className="text-[11px] rounded border border-sky-700/40 bg-sky-950/30 p-2" data-testid="in-project-card">
      <div className="font-semibold text-sky-200">NETWORK ROLE · {prof.contributesTo.map(c => `${INFRA_NETWORK_LABEL[c.network]} ${INFRA_ROLE_LABEL[c.role]}`).join(' + ')}</div>
      {roles.map(r => { const n = state.networks.find(x => x.id === r.networkId); return (
        <div key={r.networkId}>Part of <b>{n?.name}</b>{r.capacityContribution ? ` · capacity +${Math.round(r.capacityContribution)}` : ''} · criticality {r.criticality.toUpperCase()}{r.downstream.length ? ` · downstream: ${r.downstream.join(', ')}` : ''}{!r.functional ? ' · ✕ damaged — not providing full network function' : ''}</div>); })}
      {opp && <div className="text-emerald-300">NETWORK OPPORTUNITY: {opp.reason}</div>}
      {!roles.length && project.status !== 'locked' && (lines
        ? <div data-testid="in-build-preview">{lines.map(l => <div key={l}>{l}</div>)}</div>
        : <button type="button" className="underline" data-testid="in-build-preview-btn" onClick={() => setLines(preview())}>Network preview</button>)}
    </div>
  );
};

/** PLAY: a single structural line when relevant (fragmentation / critical single point). */
export const InfraPlayLine: React.FC<{ state: StrategicInfrastructureState | null; focus: string[]; theme: any; onAsk: (q: string) => void; onMap: (k: StrategicInfrastructureNetworkKind) => void }> = ({ state, focus, theme, onAsk, onMap }) => {
  const line = infraPlayLine(state, focus);
  if (!line) return null;
  return (
    <section aria-label="Infrastructure network" className={`${theme.card} ${theme.border} border rounded-lg px-3 py-2 text-xs flex flex-wrap items-center gap-2`} data-testid="in-play-line">
      <span className="font-bold uppercase tracking-wide opacity-70">Infrastructure</span>
      <button type="button" className={`px-2 py-0.5 rounded border ${line.tone === 'critical' ? 'border-red-500' : 'border-amber-500'}`} onClick={() => onMap(line.networkKind)}>{line.text}</button>
      <button type="button" className="underline opacity-80" onClick={() => onAsk(`How can I make the ${INFRA_NETWORK_LABEL[line.networkKind].toLowerCase()} network more resilient?`)}>What can I do?</button>
    </section>
  );
};

/** INTELLIGENCE › Infrastructure Networks. */
export const InfraNetworksIntelPanel: React.FC<{ state: StrategicInfrastructureState; theme: any; onAsk: (q: string) => void; onMap: (k: StrategicInfrastructureNetworkKind) => void; names: Record<string, string> }> = ({ state, theme, onAsk, onMap, names }) => {
  const [tab, setTab] = useState<'overview' | StrategicInfrastructureNetworkKind | 'critical' | 'resilience' | 'contributors'>('overview');
  const n0 = state.national; const fragile = n0.mostFragileNetworkId ? state.networks.find(n => n.id === n0.mostFragileNetworkId) : null;
  const row = (n: StrategicInfrastructureNetwork) => (
    <div key={n.id} className="mb-1">
      <div className="flex justify-between gap-2"><b>{INFRA_NETWORK_ICON[n.networkKind]} {n.name}</b><button type="button" className="underline" onClick={() => onMap(n.networkKind)}>Map</button></div>
      <div>{n.regionIds.join(' • ')} · {INFRA_MATURITY_LABEL[n.maturity]} · {INFRA_CONDITION_ICON[n.condition]} {INFRA_CONDITION_LABEL[n.condition]} · capacity {Math.round(n.effectiveCapacity)} / demand {Math.round(n.demand)} ({Math.round(n.utilization * 100)}%) · redundancy {n.redundancyBand} · resilience {NATIONAL_RESILIENCE_LABEL[n.resilienceBand].toLowerCase()} · economic relevance {n.economicRelevance}</div>
      {n.primaryConstraint && <div className="text-amber-300">{n.primaryConstraint}</div>}
    </div>);
  return (
    <section aria-labelledby="in-intel-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} text-sm`} data-testid="in-intel-panel">
      <h3 id="in-intel-h" className="font-bold">🕸 Infrastructure Networks</h3>
      <div className="flex flex-wrap gap-1 mt-2 text-xs">{(['overview', ...INFRA_NETWORK_KINDS, 'critical', 'resilience', 'contributors'] as const).map(t => <button key={t} type="button" onClick={() => setTab(t)} className={`px-1.5 py-0.5 rounded border ${tab === t ? 'border-sky-400 font-bold' : theme.border}`} data-testid={`in-intel-tab-${t}`}>{t}</button>)}</div>
      <div className="mt-2 text-xs space-y-0.5" data-testid="in-intel-body">
        {tab === 'overview' && <>
          <div>Most developed network: {n0.mostDevelopedKind ? INFRA_NETWORK_LABEL[n0.mostDevelopedKind] : '—'}</div>
          <div>Most fragile network: {fragile ? `${fragile.name} (${NATIONAL_RESILIENCE_LABEL[fragile.resilienceBand].toLowerCase()})` : '—'}</div>
          <div>Primary single point: {n0.primarySinglePoint ? n0.primarySinglePoint.reason : 'none'}</div>
          <div>Highest-impact resilience opportunity: {n0.resilienceOpportunity ? n0.resilienceOpportunity.reason : 'none calculated'}</div>
          {state.history.length > 0 && <div className="mt-1"><b>Network milestones</b>{state.history.slice(-4).reverse().map(h => <div key={h.id}>Round {h.turn}: {h.summary}</div>)}</div>}
        </>}
        {INFRA_NETWORK_KINDS.includes(tab as StrategicInfrastructureNetworkKind) && (state.networks.filter(n => n.networkKind === tab).map(row).concat(state.missingLinks.filter(m => m.networkKind === tab).map(m => <div key={`${m.fromRegionId}-${m.toRegionId}-${m.networkId}`} className="opacity-80">┄ {m.reason}</div>)))}
        {INFRA_NETWORK_KINDS.includes(tab as StrategicInfrastructureNetworkKind) && !state.networks.some(n => n.networkKind === tab) && <div className="opacity-70">No {tab} network has formed yet.</div>}
        {tab === 'critical' && (state.criticalPoints.length ? state.criticalPoints.filter(c => c.severity !== 'meaningful').slice(0, 8).map(c => <div key={c.id}>{c.severity === 'critical' ? '⛔' : '⚠'} {c.reason}{c.affectedIndustries.length ? ` Industries: ${c.affectedIndustries.slice(0, 3).join(', ')}.` : ''}</div>) : <div className="opacity-70">No single points of failure.</div>)}
        {tab === 'resilience' && state.networks.map(n => <div key={n.id}>{n.name}: {NATIONAL_RESILIENCE_LABEL[n.resilienceBand]} ({n.resilience}/100) · capacity use {Math.round(n.utilization * 100)}% · redundancy {n.redundancyBand}{n.gatewayProjectIds.length ? ` · gateways ${n.gatewayProjectIds.length}` : ''}</div>)}
        {tab === 'contributors' && state.networks.filter(n => Object.keys(n.contributors).length).map(n => <div key={n.id}>{n.name}: {Object.entries(n.contributors).sort((a, b) => b[1] - a[1]).map(([a, v]) => `${names[a] || a} $${Math.round(v).toLocaleString('en-AU')}`).join(' · ')} <span className="opacity-60">(funding provenance — not ownership)</span></div>)}
      </div>
      <div className="flex flex-wrap gap-2 mt-2 text-xs">{['Where is Australia relying on a single gateway?', 'Which infrastructure is redundant?', 'How can I make the energy network more resilient?'].map(q => <button key={q} type="button" className="underline" onClick={() => onAsk(q)}>{q}</button>)}</div>
    </section>
  );
};

/** Debrief: structural network milestones (bounded; never invented). */
export function buildInfraNetworkDebrief(p: InfraNetworksPersisted | null): string[] {
  return p && p.history.length ? p.history.slice(-6).map(h => `R${h.turn}: ${h.summary}`) : [];
}

/** LAB › V10.2 Strategic Infrastructure Inspector. Observes only. */
export const InfraNetworksInspector: React.FC<{ state: StrategicInfrastructureState | null; persisted: InfraNetworksPersisted | null; inputs: InfraNetworkInputs; theme: any; diag: { recomputes: number; lastReason: string; lastMs: number; eventsEmitted: number }; enabled: boolean }> = ({ state, persisted, inputs, theme, diag, enabled }) => {
  const [open, setOpen] = useState(false); const [tab, setTab] = useState('networks'); const [busy, setBusy] = useState(false); const [tests, setTests] = useState<V9SelfTestResult[] | null>(null);
  const tabs = ['networks', 'membership', 'topology', 'capacity', 'coverage', 'continuity', 'utilization', 'redundancy', 'critical points', 'gateways', 'hubs', 'missing links', 'contributors', 'downstream industries', 'world reaction', 'history', 'recompute reason', 'performance', 'self-tests'];
  const issues = state ? validateStrategicInfrastructureNetworks(state, inputs) : [];
  const runTests = () => { if (busy) return; setBusy(true); try { setTests(/* V10.1 (SECTION 20BK): isolated from the live match */ runIsolatedSuite(() => gameSelfTests.runV102StrategicInfrastructureNetworksSelfTests())); } catch (err) { console.error('[V10.2 self-tests]', err); } finally { setBusy(false); } };
  const N = state?.networks || [];
  return (
    <section aria-labelledby="in-lab-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs`} data-testid="in-inspector">
      <div className="flex items-center justify-between"><h3 id="in-lab-h" className="font-bold text-sm">🕸 V10.2 Strategic Infrastructure Inspector</h3><button type="button" className="underline" onClick={() => setOpen(o => !o)} data-testid="in-inspector-toggle">{open ? 'Hide' : 'Inspect'}</button></div>
      <div className="opacity-80">{enabled ? (state ? `rev ${state.revision} · ${N.length} networks · ${state.criticalPoints.length} critical points · ${state.missingLinks.length} missing links · validation ${issues.length ? `${issues.length} issue(s)` : 'OK'}` : 'waiting for National Systems') : 'Strategic Infrastructure Networks is OFF (V10.0 / V10.1 continue)'}</div>
      {open && (
        <div className="mt-2">
          <div className="flex flex-wrap gap-1">{tabs.map(t => <button key={t} type="button" onClick={() => setTab(t)} className={`px-1.5 py-0.5 rounded border ${tab === t ? 'border-sky-400 font-bold' : theme.border}`} data-testid={`in-tab-${t.replace(/ /g, '-')}`}>{t}</button>)}</div>
          <div className="mt-2 max-h-72 overflow-auto font-mono" data-testid="in-inspector-body">
            {!state && tab !== 'self-tests' && <div>No snapshot.</div>}
            {state && tab === 'networks' && <>{N.map(n => <div key={n.id}>{n.id} “{n.name}” {n.maturity}/{n.condition}{n.archetypeId ? ` archetype ${n.archetypeId}${n.archetypeComplete ? '' : ' (partial)'}` : ''}</div>)}{issues.map(x => <div key={x} className="text-rose-300">{x}</div>)}</>}
            {state && tab === 'membership' && N.map(n => <div key={n.id}>{n.name}: members [{n.memberProjectIds.join(', ')}] impaired [{n.impairedProjectIds.join(', ')}] endpoints [{n.endpointRegionIds.join(', ')}]</div>)}
            {state && tab === 'topology' && N.map(n => <div key={n.id}>{n.name}: links [{n.linkIds.join(', ')}] broken [{n.brokenLinkIds.join(', ')}]</div>)}
            {state && tab === 'capacity' && N.map(n => <div key={n.id}>{n.name}: V10.0 capacity {n.effectiveCapacity} demand {n.demand}</div>)}
            {state && tab === 'coverage' && N.map(n => <div key={n.id}>{n.name}: coverage {n.coverage}</div>)}
            {state && tab === 'continuity' && N.map(n => <div key={n.id}>{n.name}: continuity {n.continuity} ({n.regionIds.length} regions)</div>)}
            {state && tab === 'utilization' && N.map(n => <div key={n.id}>{n.name}: utilization {n.utilization}</div>)}
            {state && tab === 'redundancy' && N.map(n => <div key={n.id}>{n.name}: redundancy {n.redundancy} ({n.redundancyBand}) · resilience {n.resilience} ({n.resilienceBand})</div>)}
            {state && tab === 'critical points' && (state.criticalPoints.length ? state.criticalPoints.map(c => <div key={c.id} className="mb-1"><div>{c.type} {c.subjectId} — {c.severity.toUpperCase()}</div><div className="opacity-80">• {c.reason}{c.affectedIndustries.length ? ` • supports ${c.affectedIndustries.join(', ')}` : ''} • failure simulation: {c.affectedRegions.join(', ') || '—'} lose continuity</div></div>) : <div>None.</div>)}
            {state && tab === 'gateways' && N.filter(n => n.gatewayProjectIds.length).map(n => <div key={n.id}>{n.name}: {n.gatewayProjectIds.join(', ')}</div>)}
            {state && tab === 'hubs' && N.map(n => <div key={n.id}>{n.name}: hubs [{n.hubRegionIds.join(', ')}] bridges [{n.bridgeRegionIds.join(', ')}]</div>)}
            {state && tab === 'missing links' && (state.missingLinks.length ? state.missingLinks.map((m, k) => <div key={k}>{m.networkKind} {m.fromRegionId}–{m.toRegionId}: [{m.candidateProjectIds.join(', ') || 'no candidate project'}] {m.reason}</div>) : <div>None.</div>)}
            {state && tab === 'contributors' && N.map(n => <div key={n.id}>{n.name}: {JSON.stringify(n.contributors)}</div>)}
            {state && tab === 'downstream industries' && N.map(n => <div key={n.id}>{n.name} ({n.economicRelevance}): {n.downstream.join(' | ') || '—'}</div>)}
            {tab === 'world reaction' && <div>events emitted {diag.eventsEmitted} · kinds: {SWR_IN_KINDS.join(', ')}</div>}
            {tab === 'history' && ((persisted?.history || []).length ? persisted!.history.map(h => <div key={h.id}>R{h.turn} {h.kind}: {h.summary}</div>) : <div>No network history yet (none is invented for older saves).</div>)}
            {tab === 'recompute reason' && <div>{diag.lastReason} · recomputes {diag.recomputes} · persisted rev {persisted?.revision ?? '—'}</div>}
            {tab === 'performance' && <div>last {diag.lastMs} ms · snapshot {state?.computeMs ?? '—'} ms · bounds: history {V102_LIMITS.history}, critical points {V102_LIMITS.criticalPoints}, missing links {V102_LIMITS.missingLinks}, opportunity sims {V102_LIMITS.opportunities}</div>}
            {tab === 'self-tests' && <div><button type="button" className={`px-2 py-1 rounded border ${theme.border}`} onClick={runTests} disabled={busy} data-testid="in-run-tests">{busy ? 'Running…' : 'Run V10.2 self-tests'}</button>
              {tests && <div data-testid="in-test-results">{tests.filter(t => t.passed).length}/{tests.length} passed{tests.filter(t => !t.passed).map(t => <div key={t.id} className="text-rose-300">{t.id}: {t.detail}</div>)}</div>}</div>}
          </div>
        </div>
      )}
    </section>
  );
};

// ---- V10.2 Strategic Infrastructure Networks self-tests (pure, deterministic, bounded) ---------------------

