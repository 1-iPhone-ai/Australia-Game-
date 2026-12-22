// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import { ADJACENT_REGIONS, REGIONS } from '../data/regions-challenges-goods';
import { type V9SelfTestResult } from '../screens/play-experience';
import { claim, type GIAnswerSection, type GIAnswerShape, type GICertainty, type GIClaim, type GIComposePart, giNumbersIn, type GIWorld } from '../advice/game-intelligence-2';
import { type StrategicWorldEvent, SWR_NS_KINDS, type SWRKind } from './world-reactions';
import { type LivingRegionsState, LR_PROJECT_PROFILE, LR_SEV_RANK, type LRCapacity, type LRClaim, type LRSector, type LRSeverity } from './living-regions';
import { type IndustriesWorldView } from './industries';
import { type InfraNetworksWorldView } from './infrastructure';
import { type MegaprojectWorldView } from './megaprojects';
import { type NationalDevelopmentWorldView } from './development-strategy';
import { type InnovationWorldView } from './innovation';
import { type SystemicRiskWorldView } from './resilience';
import { type NationalPrioritiesWorldView } from './national-priorities';
import { type EconomicGeographyWorldView } from './economic-geography';
import { type StateCapacityWorldView } from './state-capacity';
import { type PublicFinanceWorldView } from './public-finance';
import { type HouseholdEconomyWorldView } from './households';
import { runIsolatedSuite } from '../core/engine-integrity';
// </imports>
// ============================================================================
// SECTION 20S: V10.0 NATIONAL SYSTEMS & INTERREGIONAL NETWORKS
// ============================================================================
// Owns ONLY the relationships between regions: interregional network capacity, sharing, bottlenecks,
// dependencies and national resilience. It reads Living Regions (regional condition), canonical
// infrastructure (projects + status), crises and optional scenario modifiers; it never writes them.
// Consumers (Living Regions, Contracts/Content, Factions, Rival AI, GI3, Background AI, Team OS, Diplomacy)
// receive meaningful band transitions as World Reaction events and decide their own response.
// All values are strategic game-capacity points — abstractions, not real-world units. Deterministic, bounded.

export type NationalNetworkKind = 'freight' | 'energy' | 'water' | 'trade' | 'digital';
export type NationalNetworkCondition = 'surplus' | 'healthy' | 'strained' | 'bottlenecked' | 'critical';
export type NationalResilienceBand = 'fragile' | 'exposed' | 'stable' | 'resilient' | 'highly_resilient';
export type NationalBottleneckSeverity = 'minor' | 'meaningful' | 'major' | 'critical';

export const NATIONAL_NETWORKS: NationalNetworkKind[] = ['freight', 'energy', 'water', 'trade', 'digital'];
export const NATIONAL_NETWORK_LABEL: Record<NationalNetworkKind, string> = { freight: 'Freight', energy: 'Energy', water: 'Water', trade: 'Trade', digital: 'Digital' };
export const NATIONAL_NETWORK_ICON: Record<NationalNetworkKind, string> = { freight: '🚆', energy: '⚡', water: '💧', trade: '🚢', digital: '🛰' };
export const NATIONAL_CONDITION_LABEL: Record<NationalNetworkCondition, string> = { surplus: 'Surplus', healthy: 'Healthy', strained: 'Strained', bottlenecked: 'Bottlenecked', critical: 'Critical' };
/** Non-colour channel for every condition (icon + label + line style on the map). */
export const NATIONAL_CONDITION_ICON: Record<NationalNetworkCondition, string> = { surplus: '✚', healthy: '✓', strained: '●', bottlenecked: '⚠', critical: '⛔' };
export const NATIONAL_RESILIENCE_LABEL: Record<NationalResilienceBand, string> = { fragile: 'Fragile', exposed: 'Exposed', stable: 'Stable', resilient: 'Resilient', highly_resilient: 'Highly resilient' };
export const NS_COND_RANK: Record<NationalNetworkCondition, number> = { surplus: 0, healthy: 1, strained: 2, bottlenecked: 3, critical: 4 };
const NS_RES_RANK: Record<NationalResilienceBand, number> = { fragile: 0, exposed: 1, stable: 2, resilient: 3, highly_resilient: 4 };

/** Living Regions capacity key that each national network reads (single source of project capacity numbers). */
export const NATIONAL_NETWORK_LR_CAPACITY: Record<NationalNetworkKind, keyof LRCapacity> = { freight: 'transport', energy: 'energy', water: 'water', trade: 'trade', digital: 'technology' };

export const NATIONAL_LIMITS = { history: 30, cooldowns: 60, maxPasses: 3, maxHops: 2, evidence: 6, eventCooldownTurns: 2, flows: 80 } as const;
/** Providers keep a reserve before exporting; a region can import at most this share of its demand. */
export const NATIONAL_SHARING = { providerReserve: 1.12, maxImportShare: 0.4 } as const;

// ---- Corridor graph (strategic connectivity — NOT travel routes; travel is untouched) -----------------------
export interface NationalCorridorDef { a: string; b: string; base: Partial<Record<NationalNetworkKind, number>>; label: string }
const NS_LAND_BASE: Partial<Record<NationalNetworkKind, number>> = { freight: 8, energy: 8, water: 3, trade: 6, digital: 10 };
/** Land corridors reuse the canonical ADJACENT_REGIONS graph; Bass Strait adds the sea / subsea link to Tasmania. */
export function buildNationalCorridors(): NationalCorridorDef[] {
  const out: NationalCorridorDef[] = [];
  const seen = new Set<string>();
  Object.entries(ADJACENT_REGIONS as Record<string, string[]>).forEach(([a, list]) => (list || []).forEach(b => {
    const [x, y] = [a, b].sort();
    const k = `${x}-${y}`;
    if (x === y || seen.has(k) || !REGIONS[x] || !REGIONS[y]) return;
    seen.add(k);
    out.push({ a: x, b: y, base: { ...NS_LAND_BASE }, label: `${x}–${y} corridor` });
  }));
  if (!seen.has('TAS-VIC')) out.push({ a: 'TAS', b: 'VIC', base: { freight: 4, energy: 6, water: 0, trade: 4, digital: 6 }, label: 'Bass Strait link' });
  return out.sort((p, q) => `${p.a}-${p.b}`.localeCompare(`${q.a}-${q.b}`));
}

// ---- Infrastructure → network sidecar (derived from LR_PROJECT_PROFILE; InfrastructureProject untouched) ------
export interface NationalProjectNetworkEffect { network: NationalNetworkKind; capacity: number; corridorShare: number }
/** How much of a project's capacity also strengthens its region's national corridors (national reach). */
const NS_CORRIDOR_SHARE: Record<NationalNetworkKind, number> = { freight: 0.35, energy: 0.35, water: 0.15, trade: 0.25, digital: 0.3 };
export function nationalProjectNetworkEffects(projectType: string): NationalProjectNetworkEffect[] {
  const prof = LR_PROJECT_PROFILE[projectType];
  if (!prof) return [];
  return NATIONAL_NETWORKS.map(n => ({ network: n, capacity: Number(prof.capacity[NATIONAL_NETWORK_LR_CAPACITY[n]] || 0), corridorShare: NS_CORRIDOR_SHARE[n] })).filter(e => e.capacity > 0);
}
/** Canonical status → share of the project's capacity that is actually available. */
export const NATIONAL_STATUS_FACTOR: Record<string, number> = { locked: 0, unlocked: 0, under_construction: 0, active: 1, upgraded: 1.25, damaged: 0.25 };

// ---- Inputs / state types ------------------------------------------------------------------------------
export interface NationalSystemEvidence { label: string; value: number; source: string }
export interface NationalSystemsInputs {
  turn: number;
  regions: Array<{ code: string; name: string; devScore: number; econScore: number; momentum: number; sectors: Partial<Record<LRSector, number>>; needs: Array<{ category: string; severity: LRSeverity }> }>;
  projects: Array<{ id: string; title: string; regionId: string | null; projectType: string; status: string; contributions?: Record<string, number> }>;
  crises: Array<{ id: string; name: string; category: string; status: string; affectedRegions: string[] }>;
  /** Optional scenario capacity modifiers (region → network → ± capacity points). */
  modifiers?: Record<string, Partial<Record<NationalNetworkKind, number>>>;
  /** Test-only topology override (e.g. isolate a region). Live play always uses the canonical corridors. */
  corridors?: NationalCorridorDef[];
}

export interface NationalNetworkRegionState {
  demand: number; localCapacity: number; importedCapacity: number; exportedCapacity: number; effectiveCapacity: number;
  utilization: number; unmetDemand: number; surplus: number; condition: NationalNetworkCondition; trend: 'improving' | 'stable' | 'worsening';
  sources: NationalSystemEvidence[]; demandFactors: NationalSystemEvidence[];
  providers: Array<{ regionId: string; amount: number }>;
}
export interface NationalRegionSystemsState {
  regionId: string; name: string;
  networks: Record<NationalNetworkKind, NationalNetworkRegionState>;
  criticalDependencies: string[]; primaryConstraint: NationalNetworkKind | null; primaryStrength: NationalNetworkKind | null;
  resilience: number; resilienceBand: NationalResilienceBand;
}
export interface NationalNetworkLink {
  id: string; network: NationalNetworkKind; fromRegionId: string; toRegionId: string;
  baseCapacity: number; infrastructureCapacity: number; effectiveCapacity: number; used: number; utilization: number;
  condition: NationalNetworkCondition; supportingProjectIds: string[]; activeConstraints: string[]; visibility: 'public';
}
export interface NationalBottleneck {
  id: string; network: NationalNetworkKind; regionId?: string; linkId?: string; severity: NationalBottleneckSeverity;
  demand: number; capacity: number; reason: string; affectedRegionIds: string[]; supportingEvidence: NationalSystemEvidence[]; openedTurn: number;
}
export interface NationalDependency {
  id: string; consumerRegionId: string; providerRegionId: string; network: NationalNetworkKind;
  importance: 'low' | 'moderate' | 'high' | 'critical'; shareBand: 'minor' | 'meaningful' | 'major' | 'dominant'; share: number;
  alternativeProviders: string[]; fragile: boolean; reason: string;
}
export interface NationalNetworkNationalSummary {
  demand: number; capacity: number; utilization: number; condition: NationalNetworkCondition; bottlenecks: number;
  strongestRegion: string | null; weakestRegion: string | null; sharedCapacity: number;
}
export interface NationalSystemsSummary extends Record<NationalNetworkKind, NationalNetworkNationalSummary> {
  resilienceScore: number; resilienceBand: NationalResilienceBand;
  criticalBottlenecks: string[]; criticalDependencies: string[];
  strongestSystem: NationalNetworkKind | null; weakestSystem: NationalNetworkKind | null;
}
export interface NationalFlow { network: NationalNetworkKind; fromRegionId: string; toRegionId: string; amount: number; path: string[] }
export type NationalDerivedKind = 'national_bottleneck_formed' | 'national_bottleneck_resolved' | 'national_dependency_became_critical' | 'national_dependency_reduced'
  | 'national_resilience_improved' | 'national_resilience_deteriorated' | 'national_capacity_expanded';
export interface NationalDerivedEvent { id: string; turn: number; kind: NationalDerivedKind; network: NationalNetworkKind | null; subjectId: string; regionIds: string[]; text: string; significance: 'meaningful' | 'major'; evidence: string[] }
export interface NationalSystemHistoryEntry { id: string; turn: number; network: NationalNetworkKind | null; kind: 'bottleneck_formed' | 'bottleneck_resolved' | 'dependency_changed' | 'capacity_expanded' | 'resilience_changed'; subjectId: string; summary: string; sourceEventIds: string[] }

/** The ONLY persisted part: band memory (hysteresis continuity), bottleneck open turns, meaningful history. */
export interface NationalSystemsPersisted {
  schemaVersion: '10.0';
  revision: number;
  initializedTurn: number | null;
  lastUpdatedTurn: number;
  bands: Record<string, NationalNetworkCondition>;
  criticalDeps: string[];
  nationalBand: NationalResilienceBand | null;
  capacity: Record<string, number>;
  bottleneckOpened: Record<string, number>;
  cooldowns: Record<string, number>;
  history: NationalSystemHistoryEntry[];
  inputHash: string;
}
export interface NationalSystemsState {
  schemaVersion: '10.0';
  revision: number;
  regions: Record<string, NationalRegionSystemsState>;
  links: Record<string, NationalNetworkLink>;
  flows: NationalFlow[];
  bottlenecks: NationalBottleneck[];
  dependencies: NationalDependency[];
  national: NationalSystemsSummary;
  history: NationalSystemHistoryEntry[];
  lastUpdatedTurn: number;
  inputHash: string;
  computeMs: number;
}

export function createEmptyNationalSystemsPersisted(): NationalSystemsPersisted {
  return { schemaVersion: '10.0', revision: 0, initializedTurn: null, lastUpdatedTurn: 0, bands: {}, criticalDeps: [], nationalBand: null, capacity: {}, bottleneckOpened: {}, cooldowns: {}, history: [], inputHash: '' };
}

const nsR = (v: number, d = 1) => { const p = Math.pow(10, d); return Math.round((Number.isFinite(v) ? v : 0) * p) / p; };
const nsClamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
const nsSec = (s: Partial<Record<LRSector, number>>, k: LRSector) => nsClamp(Number(s[k]) || 0, 0, 100);

/** Compact deterministic input signature: identical inputs → identical snapshot (reused, never recomputed). */
export function nationalSystemsInputHash(i: NationalSystemsInputs): string {
  const raw = JSON.stringify([
    i.regions.map(r => [r.code, Math.round(r.devScore), Math.round(r.econScore), Math.round(r.momentum * 20), Object.entries(r.sectors).filter(([, v]) => (v || 0) >= 1).map(([k, v]) => `${k}${Math.round(Number(v) / 4)}`).sort().join(','), r.needs.filter(n => n.category === 'water').map(n => n.severity).join('')]),
    i.projects.filter(p => (NATIONAL_STATUS_FACTOR[p.status] || 0) > 0 && p.regionId).map(p => `${p.id}:${p.status}`).sort(),
    i.crises.filter(c => c.status === 'active' || c.status === 'triggered').map(c => `${c.id}:${c.category}:${c.affectedRegions.join('')}`).sort(),
    i.modifiers || null, i.corridors ? i.corridors.length : 0
  ]);
  let h = 2166136261;
  for (let k = 0; k < raw.length; k++) { h ^= raw.charCodeAt(k); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

// ---- Demand (derived from Living Regions condition — never invented population figures) --------------------
function nsDemand(r: NationalSystemsInputs['regions'][number], crisisWater: number): Record<NationalNetworkKind, { value: number; factors: NationalSystemEvidence[] }> {
  const s = r.sectors;
  const dev = nsClamp(r.devScore, 0, 100), econ = nsClamp(r.econScore, 0, 100), mom = nsClamp(r.momentum, -1, 1);
  const f = (label: string, value: number, source: string): NationalSystemEvidence => ({ label, value: nsR(value), source });
  const base = (w: number) => [f('Regional development', dev * 0.28 * w, 'living_regions'), f('Economic activity', econ * 0.18 * w, 'living_regions'), f('Growth momentum', Math.max(0, mom) * 12 * w, 'living_regions')];
  const sector = (label: string, v: number, cap: number) => f(label, Math.min(cap, v), 'living_regions');
  const out: Record<NationalNetworkKind, NationalSystemEvidence[]> = {
    freight: [f('Baseline logistics', 12, 'baseline'), ...base(1), sector('Mining, farming & manufacturing output', 0.3 * nsSec(s, 'mining') + 0.22 * nsSec(s, 'agriculture') + 0.22 * nsSec(s, 'manufacturing'), 30), sector('Trade & logistics activity', 0.2 * nsSec(s, 'trade') + 0.15 * nsSec(s, 'logistics'), 16)],
    energy: [f('Baseline energy use', 12, 'baseline'), ...base(0.9), sector('Industry & technology load', 0.3 * nsSec(s, 'manufacturing') + 0.28 * nsSec(s, 'technology') + 0.15 * nsSec(s, 'mining') + 0.12 * nsSec(s, 'research') + 0.1 * nsSec(s, 'finance'), 34)],
    water: [f('Baseline water security', 10, 'baseline'), f('Regional development', dev * 0.22, 'living_regions'), sector('Agriculture & industry water use', 0.35 * nsSec(s, 'agriculture') + 0.15 * nsSec(s, 'manufacturing') + 0.12 * nsSec(s, 'mining'), 30), f('Drought / water pressure', crisisWater, 'crises + regional needs')],
    trade: [f('Baseline export access', 10, 'baseline'), ...base(0.8), sector('Export-oriented sectors', 0.3 * nsSec(s, 'trade') + 0.22 * nsSec(s, 'mining') + 0.15 * nsSec(s, 'agriculture') + 0.15 * nsSec(s, 'manufacturing') + 0.1 * nsSec(s, 'tourism'), 32)],
    digital: [f('Baseline connectivity', 10, 'baseline'), f('Regional development', dev * 0.3, 'living_regions'), f('Economic activity', econ * 0.12, 'living_regions'), sector('Technology, research & finance', 0.35 * nsSec(s, 'technology') + 0.25 * nsSec(s, 'research') + 0.2 * nsSec(s, 'finance') + 0.1 * nsSec(s, 'manufacturing'), 40)]
  };
  return Object.fromEntries(NATIONAL_NETWORKS.map(n => {
    const factors = out[n].filter(x => Math.abs(x.value) >= 0.5);
    return [n, { value: nsR(nsClamp(factors.reduce((a, x) => a + x.value, 0), 0, 999)), factors }];
  })) as Record<NationalNetworkKind, { value: number; factors: NationalSystemEvidence[] }>;
}

/** Crisis → network constraint (existing crisis state only; the crisis engine stays canonical). */
export function nsCrisisFactor(c: NationalSystemsInputs['crises'][number], n: NationalNetworkKind): number {
  const t = `${c.name} ${c.category}`.toLowerCase();
  if (/cyclone|flood|storm/.test(t)) return n === 'freight' || n === 'trade' ? 0.22 : n === 'energy' ? 0.1 : 0;
  if (/drought|heat/.test(t)) return n === 'water' ? 0.25 : n === 'energy' ? 0.08 : 0;
  if (/grid|blackout|energy|power|fuel/.test(t)) return n === 'energy' ? 0.25 : 0;
  if (/cyber|outage|data|tech/.test(t) || c.category === 'technological') return n === 'digital' ? 0.25 : 0;
  if (/port|strike|supply|freight|rail/.test(t) || c.category === 'infrastructure') return n === 'freight' ? 0.18 : n === 'trade' ? 0.12 : 0;
  if (c.category === 'environmental') return n === 'water' ? 0.12 : 0;
  return 0;
}

function nsConditionFor(util: number, prev?: NationalNetworkCondition): NationalNetworkCondition {
  const bounds: Array<[NationalNetworkCondition, number]> = [['surplus', 0], ['healthy', 0.72], ['strained', 0.92], ['bottlenecked', 1.06], ['critical', 1.25]];
  let raw: NationalNetworkCondition = 'surplus';
  bounds.forEach(([c, lo]) => { if (util >= lo) raw = c; });
  if (!prev || prev === raw) return raw;
  const idx = (c: NationalNetworkCondition) => bounds.findIndex(x => x[0] === c);
  const jump = Math.abs(idx(raw) - idx(prev));
  if (jump >= 2) return raw; // large genuine moves are never delayed
  // Hysteresis: leaving a band needs a clear margin in either direction (no 99% ↔ 101% flicker).
  if (idx(raw) > idx(prev)) return util >= bounds[idx(raw)][1] + 0.03 ? raw : prev;
  return util < bounds[idx(prev)][1] - 0.04 ? raw : prev;
}

/** Deterministic path search over corridors with remaining capacity (≤ maxHops; shortest, then widest, then id). */
export function nsFindPaths(from: string, links: NationalNetworkLink[], remaining: Record<string, number>): Array<{ to: string; hops: number; cap: number; linkIds: string[]; path: string[] }> {
  const out: Array<{ to: string; hops: number; cap: number; linkIds: string[]; path: string[] }> = [];
  const walk = (at: string, hops: number, cap: number, ids: string[], path: string[]) => {
    if (hops >= NATIONAL_LIMITS.maxHops) return;
    links.filter(l => l.fromRegionId === at || l.toRegionId === at).sort((a, b) => a.id.localeCompare(b.id)).forEach(l => {
      const next = l.fromRegionId === at ? l.toRegionId : l.fromRegionId;
      const rem = remaining[l.id] || 0;
      if (rem <= 0.01 || path.includes(next)) return;
      const c = Math.min(cap, rem);
      out.push({ to: next, hops: hops + 1, cap: c, linkIds: [...ids, l.id], path: [...path, next] });
      walk(next, hops + 1, c, [...ids, l.id], [...path, next]);
    });
  };
  walk(from, 0, Infinity, [], [from]);
  return out;
}

export interface NationalComputeResult { state: NationalSystemsState; persisted: NationalSystemsPersisted; derived: NationalDerivedEvent[] }

/**
 * Pure national recompute. `prev` supplies band memory (hysteresis) and history; nothing else is read from it.
 * Terminates by construction: ≤ NATIONAL_LIMITS.maxPasses sharing passes over ≤ 8 regions × bounded paths.
 */
export function computeNationalSystems(i: NationalSystemsInputs, prevIn?: NationalSystemsPersisted | null, opts: { emit?: boolean } = {}): NationalComputeResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const prev = prevIn || null;
  const turn = Number(i.turn) || 0;
  const regionCodes = i.regions.map(r => r.code).filter(c => REGIONS[c]).sort();
  const corridors = (i.corridors || buildNationalCorridors()).filter(c => regionCodes.includes(c.a) && regionCodes.includes(c.b) && c.a !== c.b);
  const activeCrises = (i.crises || []).filter(c => c.status === 'active' || c.status === 'triggered');
  const regions: Record<string, NationalRegionSystemsState> = {};
  const links: Record<string, NationalNetworkLink> = {};
  const flows: NationalFlow[] = [];

  // 1) Local demand + local capacity per region/network (every contribution documented as evidence).
  const local: Record<string, Record<NationalNetworkKind, { demand: number; cap: number; sources: NationalSystemEvidence[]; factors: NationalSystemEvidence[]; constraints: string[] }>> = {};
  i.regions.filter(r => REGIONS[r.code]).forEach(r => {
    const waterNeed = r.needs.find(n => n.category === 'water');
    const droughtCrisis = activeCrises.some(c => c.affectedRegions.includes(r.code) && /drought|heat/.test(`${c.name} ${c.category}`.toLowerCase()));
    const crisisWater = (droughtCrisis ? 14 : 0) + (waterNeed ? LR_SEV_RANK[waterNeed.severity] * 3 : 0);
    const dem = nsDemand(r, crisisWater);
    local[r.code] = {} as any;
    NATIONAL_NETWORKS.forEach(n => {
      const dev = nsClamp(r.devScore, 0, 100);
      const sources: NationalSystemEvidence[] = [{ label: 'Base regional capacity', value: nsR(30 + dev * 0.45), source: 'regional development' }];
      const spec = n === 'energy' ? 0.22 * (nsSec(r.sectors, 'energy') + nsSec(r.sectors, 'renewables')) : n === 'freight' ? 0.18 * nsSec(r.sectors, 'logistics') : n === 'trade' ? 0.12 * nsSec(r.sectors, 'trade') : n === 'digital' ? 0.12 * nsSec(r.sectors, 'technology') : 0;
      if (spec >= 0.5) sources.push({ label: 'Established specialization', value: nsR(Math.min(18, spec)), source: 'living_regions' });
      i.projects.filter(p => p.regionId === r.code).sort((a, b) => a.id.localeCompare(b.id)).forEach(p => {
        const eff = nationalProjectNetworkEffects(p.projectType).find(e => e.network === n);
        const fac = NATIONAL_STATUS_FACTOR[p.status] ?? 0;
        if (eff && fac > 0) sources.push({ label: `${p.title}${p.status === 'damaged' ? ' (damaged)' : p.status === 'upgraded' ? ' (upgraded)' : ''}`, value: nsR(eff.capacity * fac), source: `project:${p.id}` });
      });
      const mod = Number(i.modifiers?.[r.code]?.[n]) || 0;
      if (mod) sources.push({ label: 'Scenario setting', value: nsR(mod), source: 'scenario' });
      let cap = sources.reduce((a, x) => a + x.value, 0);
      const constraints: string[] = [];
      activeCrises.filter(c => c.affectedRegions.includes(r.code)).sort((a, b) => a.id.localeCompare(b.id)).forEach(c => {
        const k = nsCrisisFactor(c, n);
        if (k > 0) { const cut = nsR(cap * k); cap -= cut; sources.push({ label: `${c.name} (crisis)`, value: -cut, source: `crisis:${c.id}` }); constraints.push(c.name); }
      });
      local[r.code][n] = { demand: dem[n].value, cap: nsR(Math.max(0, cap)), sources: sources.slice(0, 10), factors: dem[n].factors, constraints };
    });
  });

  // 2) Links (per network) with infrastructure-strengthened capacity.
  NATIONAL_NETWORKS.forEach(n => corridors.forEach(c => {
    const base = Number(c.base[n]) || 0;
    if (base <= 0) return;
    const supporting: string[] = [];
    let infra = 0;
    i.projects.filter(p => p.regionId === c.a || p.regionId === c.b).sort((a, b) => a.id.localeCompare(b.id)).forEach(p => {
      const eff = nationalProjectNetworkEffects(p.projectType).find(e => e.network === n);
      const fac = NATIONAL_STATUS_FACTOR[p.status] ?? 0;
      if (eff && fac > 0) { infra += eff.capacity * eff.corridorShare * fac; supporting.push(p.id); }
    });
    const constraints = activeCrises.filter(x => (x.affectedRegions.includes(c.a) || x.affectedRegions.includes(c.b)) && nsCrisisFactor(x, n) > 0).map(x => x.name);
    const eff = nsR(Math.max(0, (base + infra) * (constraints.length ? 0.8 : 1)));
    const id = `${n}:${c.a}-${c.b}`;
    links[id] = { id, network: n, fromRegionId: c.a, toRegionId: c.b, baseCapacity: base, infrastructureCapacity: nsR(infra), effectiveCapacity: eff, used: 0, utilization: 0, condition: 'healthy', supportingProjectIds: supporting, activeConstraints: constraints, visibility: 'public' };
  }));

  // 3) Bounded deterministic sharing per network: surplus → deficits, shortest/widest/stable paths, link caps.
  const imported: Record<string, Record<NationalNetworkKind, number>> = {};
  const exported: Record<string, Record<NationalNetworkKind, number>> = {};
  const providers: Record<string, Record<NationalNetworkKind, Record<string, number>>> = {};
  regionCodes.forEach(c => { imported[c] = {} as any; exported[c] = {} as any; providers[c] = {} as any; NATIONAL_NETWORKS.forEach(n => { imported[c][n] = 0; exported[c][n] = 0; providers[c][n] = {}; }); });
  NATIONAL_NETWORKS.forEach(n => {
    const netLinks = Object.values(links).filter(l => l.network === n);
    const remaining: Record<string, number> = Object.fromEntries(netLinks.map(l => [l.id, l.effectiveCapacity]));
    const exportable: Record<string, number> = Object.fromEntries(regionCodes.map(c => [c, Math.max(0, (local[c]?.[n]?.cap || 0) - (local[c]?.[n]?.demand || 0) * NATIONAL_SHARING.providerReserve)]));
    for (let pass = 0; pass < NATIONAL_LIMITS.maxPasses; pass++) {
      let moved = 0;
      const deficits = regionCodes
        .map(c => ({ c, d: Math.max(0, Math.min((local[c]?.[n]?.demand || 0) - (local[c]?.[n]?.cap || 0), (local[c]?.[n]?.demand || 0) * NATIONAL_SHARING.maxImportShare) - imported[c][n]) }))
        .filter(x => x.d > 0.05).sort((a, b) => b.d - a.d || a.c.localeCompare(b.c));
      deficits.forEach(({ c, d }) => {
        let need = d;
        const paths = nsFindPaths(c, netLinks, remaining).filter(p => exportable[p.to] > 0.05)
          .sort((a, b) => a.hops - b.hops || Math.min(b.cap, exportable[b.to]) - Math.min(a.cap, exportable[a.to]) || a.to.localeCompare(b.to));
        for (const p of paths) {
          if (need <= 0.05) break;
          const liveCap = Math.min(...p.linkIds.map(id => remaining[id] || 0));
          const amt = nsR(Math.min(need, exportable[p.to], liveCap));
          if (amt <= 0.05) continue;
          p.linkIds.forEach(id => { remaining[id] = nsR(remaining[id] - amt); links[id].used = nsR(links[id].used + amt); });
          exportable[p.to] = nsR(exportable[p.to] - amt);
          imported[c][n] = nsR(imported[c][n] + amt); exported[p.to][n] = nsR(exported[p.to][n] + amt);
          providers[c][n][p.to] = nsR((providers[c][n][p.to] || 0) + amt);
          if (flows.length < NATIONAL_LIMITS.flows) flows.push({ network: n, fromRegionId: p.to, toRegionId: c, amount: amt, path: [...p.path].reverse() });
          need = nsR(need - amt); moved += amt;
        }
      });
      if (moved <= 0.05) break;
    }
    netLinks.forEach(l => { l.utilization = l.effectiveCapacity > 0 ? nsR(l.used / l.effectiveCapacity, 2) : 0; l.condition = l.utilization >= 0.98 ? 'bottlenecked' : l.utilization >= 0.8 ? 'strained' : l.utilization > 0.05 ? 'healthy' : 'surplus'; });
  });

  // 4) Region network states + conditions (with band memory).
  const bands: Record<string, NationalNetworkCondition> = {};
  const capacityMemory: Record<string, number> = {};
  regionCodes.forEach(c => {
    const r = i.regions.find(x => x.code === c)!;
    const nets = {} as Record<NationalNetworkKind, NationalNetworkRegionState>;
    NATIONAL_NETWORKS.forEach(n => {
      const L = local[c][n];
      const eff = nsR(Math.max(0, L.cap + imported[c][n] - exported[c][n]));
      const util = eff > 0 ? nsR(L.demand / eff, 2) : (L.demand > 0 ? 9.99 : 0);
      const key = `${c}:${n}`;
      const condition = nsConditionFor(util, prev?.bands[key]);
      bands[key] = condition;
      capacityMemory[key] = nsR(L.cap + imported[c][n]);
      const prevCap = prev?.capacity[key];
      const trend: NationalNetworkRegionState['trend'] = prevCap === undefined ? 'stable' : L.cap + imported[c][n] > prevCap + 2 ? 'improving' : L.cap + imported[c][n] < prevCap - 2 ? 'worsening' : 'stable';
      nets[n] = {
        demand: L.demand, localCapacity: L.cap, importedCapacity: imported[c][n], exportedCapacity: exported[c][n], effectiveCapacity: eff,
        utilization: util, unmetDemand: nsR(Math.max(0, L.demand - eff)), surplus: nsR(Math.max(0, eff - L.demand)), condition, trend,
        sources: L.sources, demandFactors: L.factors.slice(0, NATIONAL_LIMITS.evidence),
        providers: Object.entries(providers[c][n]).map(([regionId, amount]) => ({ regionId, amount })).sort((a, b) => b.amount - a.amount || a.regionId.localeCompare(b.regionId))
      };
    });
    const ranked = [...NATIONAL_NETWORKS].sort((a, b) => nets[b].utilization - nets[a].utilization || a.localeCompare(b));
    const primaryConstraint = NS_COND_RANK[nets[ranked[0]].condition] >= 2 ? ranked[0] : null;
    const strongest = [...NATIONAL_NETWORKS].sort((a, b) => nets[a].utilization - nets[b].utilization || a.localeCompare(b))[0];
    regions[c] = { regionId: c, name: r.name || REGIONS[c]?.name || c, networks: nets, criticalDependencies: [], primaryConstraint, primaryStrength: nets[strongest].condition === 'surplus' ? strongest : null, resilience: 0, resilienceBand: 'stable' };
  });

  // 5) Dependencies (share of effective capacity supplied by another region) + redundancy.
  const dependencies: NationalDependency[] = [];
  regionCodes.forEach(c => NATIONAL_NETWORKS.forEach(n => {
    const st = regions[c].networks[n];
    st.providers.forEach(pv => {
      const share = st.effectiveCapacity > 0 ? pv.amount / st.effectiveCapacity : 0;
      if (share < 0.06) return;
      const alternatives = st.providers.filter(o => o.regionId !== pv.regionId && o.amount / Math.max(1, st.effectiveCapacity) >= 0.05).map(o => o.regionId);
      const shareBand: NationalDependency['shareBand'] = share >= 0.4 ? 'dominant' : share >= 0.25 ? 'major' : share >= 0.15 ? 'meaningful' : 'minor';
      const demandHigh = st.utilization >= 0.85;
      const importance: NationalDependency['importance'] = share >= 0.28 && alternatives.length === 0 && demandHigh ? 'critical' : share >= 0.22 ? 'high' : share >= 0.12 ? 'moderate' : 'low';
      const fragile = (importance === 'critical' || importance === 'high') && alternatives.length === 0;
      const id = `dep:${n}:${c}<-${pv.regionId}`;
      dependencies.push({ id, consumerRegionId: c, providerRegionId: pv.regionId, network: n, importance, shareBand, share: nsR(share, 2), alternativeProviders: alternatives, fragile,
        reason: `${REGIONS[pv.regionId]?.name || pv.regionId} supplies about ${Math.round(share * 100)}% of ${regions[c].name}'s effective ${NATIONAL_NETWORK_LABEL[n].toLowerCase()} capacity${alternatives.length ? `; alternatives: ${alternatives.join(', ')}` : '; no meaningful alternative provider'}.` });
      if (importance === 'critical') regions[c].criticalDependencies.push(id);
    });
  }));
  dependencies.sort((a, b) => ({ critical: 3, high: 2, moderate: 1, low: 0 }[b.importance] - { critical: 3, high: 2, moderate: 1, low: 0 }[a.importance]) || b.share - a.share || a.id.localeCompare(b.id));

  // 6) Resilience (spare capacity, alternatives, concentration, damage, crises) — observable, never a hidden handicap.
  regionCodes.forEach(c => {
    const rg = regions[c];
    let score = 0;
    NATIONAL_NETWORKS.forEach(n => {
      const st = rg.networks[n];
      const spare = st.demand > 0 ? nsClamp((st.effectiveCapacity - st.demand) / st.demand, -1, 1) : 1;
      const maxShare = st.providers.length ? Math.max(...st.providers.map(p => p.amount / Math.max(1, st.effectiveCapacity))) : 0;
      const damaged = st.sources.filter(s => s.label.endsWith('(damaged)')).length;
      const crisis = st.sources.filter(s => s.source.startsWith('crisis:')).length;
      score += 55 + spare * 35 + Math.min(2, st.providers.length) * 4 - maxShare * 25 - damaged * 8 - crisis * 8;
    });
    rg.resilience = Math.round(nsClamp(score / NATIONAL_NETWORKS.length, 0, 100));
    rg.resilienceBand = rg.resilience >= 78 ? 'highly_resilient' : rg.resilience >= 64 ? 'resilient' : rg.resilience >= 48 ? 'stable' : rg.resilience >= 32 ? 'exposed' : 'fragile';
  });

  // 7) Bottlenecks (regional + link), with open turns carried across recomputes.
  const bottlenecks: NationalBottleneck[] = [];
  const opened: Record<string, number> = {};
  regionCodes.forEach(c => NATIONAL_NETWORKS.forEach(n => {
    const st = regions[c].networks[n];
    if (NS_COND_RANK[st.condition] < 3) return;
    const id = `bn:${n}:${c}`;
    opened[id] = prev?.bottleneckOpened[id] ?? turn;
    const topDemand = [...st.demandFactors].sort((a, b) => b.value - a.value)[0];
    const reason = st.sources.some(s => s.source.startsWith('crisis:')) ? `${st.sources.find(s => s.source.startsWith('crisis:'))!.label} cut available capacity.`
      : st.sources.some(s => s.label.endsWith('(damaged)')) ? 'Damaged infrastructure reduced available capacity.'
      : `${topDemand ? topDemand.label : 'Demand'} pushed demand past the capacity available (local ${Math.round(st.localCapacity)} + imported ${Math.round(st.importedCapacity)}).`;
    bottlenecks.push({ id, network: n, regionId: c, severity: st.condition === 'critical' ? 'critical' : st.utilization >= 1.15 ? 'major' : 'meaningful', demand: st.demand, capacity: st.effectiveCapacity, reason,
      affectedRegionIds: [c, ...dependencies.filter(d => d.providerRegionId === c && d.network === n).map(d => d.consumerRegionId)], supportingEvidence: [...st.demandFactors.slice(0, 3), ...st.sources.slice(0, 3)], openedTurn: opened[id] });
  }));
  Object.values(links).filter(l => l.condition === 'bottlenecked').forEach(l => {
    const dest = [l.fromRegionId, l.toRegionId].find(c => regions[c].networks[l.network].unmetDemand > 0.5);
    if (!dest) return;
    const id = `bn:${l.id}`;
    opened[id] = prev?.bottleneckOpened[id] ?? turn;
    bottlenecks.push({ id, network: l.network, linkId: l.id, severity: 'meaningful', demand: nsR(l.used + regions[dest].networks[l.network].unmetDemand), capacity: l.effectiveCapacity,
      reason: `The ${l.fromRegionId}–${l.toRegionId} ${NATIONAL_NETWORK_LABEL[l.network].toLowerCase()} corridor is full; more support cannot reach ${REGIONS[dest]?.name || dest}.`, affectedRegionIds: [dest], supportingEvidence: [], openedTurn: opened[id] });
  });
  const sevRank = { minor: 0, meaningful: 1, major: 2, critical: 3 };
  bottlenecks.sort((a, b) => sevRank[b.severity] - sevRank[a.severity] || a.id.localeCompare(b.id));

  // 8) National summary (system-specific; no single "country power" number).
  const national = {} as NationalSystemsSummary;
  NATIONAL_NETWORKS.forEach(n => {
    const demand = nsR(regionCodes.reduce((a, c) => a + regions[c].networks[n].demand, 0));
    const capacity = nsR(regionCodes.reduce((a, c) => a + regions[c].networks[n].localCapacity, 0));
    const util = capacity > 0 ? nsR(demand / capacity, 2) : 0;
    const byUtil = [...regionCodes].sort((a, b) => regions[a].networks[n].utilization - regions[b].networks[n].utilization || a.localeCompare(b));
    (national as any)[n] = { demand, capacity, utilization: util, condition: nsConditionFor(Math.max(util, ...regionCodes.map(c => regions[c].networks[n].utilization * 0.85))), bottlenecks: bottlenecks.filter(b => b.network === n).length,
      strongestRegion: byUtil[0] || null, weakestRegion: byUtil[byUtil.length - 1] || null, sharedCapacity: nsR(regionCodes.reduce((a, c) => a + regions[c].networks[n].importedCapacity, 0)) } as NationalNetworkNationalSummary;
  });
  const totalDemand = regionCodes.reduce((a, c) => a + NATIONAL_NETWORKS.reduce((x, n) => x + regions[c].networks[n].demand, 0), 0) || 1;
  const resScore = Math.round(regionCodes.reduce((a, c) => a + regions[c].resilience * NATIONAL_NETWORKS.reduce((x, n) => x + regions[c].networks[n].demand, 0), 0) / totalDemand);
  const resRaw: NationalResilienceBand = resScore >= 78 ? 'highly_resilient' : resScore >= 64 ? 'resilient' : resScore >= 48 ? 'stable' : resScore >= 32 ? 'exposed' : 'fragile';
  const resBand = prev?.nationalBand && Math.abs(NS_RES_RANK[resRaw] - NS_RES_RANK[prev.nationalBand]) === 1 && Math.abs(resScore - ({ fragile: 32, exposed: 48, stable: 64, resilient: 78, highly_resilient: 78 }[NS_RES_RANK[resRaw] > NS_RES_RANK[prev.nationalBand] ? prev.nationalBand : resRaw])) < 2 ? prev.nationalBand : resRaw;
  national.resilienceScore = resScore;
  national.resilienceBand = resBand;
  national.criticalBottlenecks = bottlenecks.filter(b => b.severity === 'critical' || b.severity === 'major').map(b => b.id);
  national.criticalDependencies = dependencies.filter(d => d.importance === 'critical').map(d => d.id);
  const sysRank = [...NATIONAL_NETWORKS].sort((a, b) => (national[a].bottlenecks - national[b].bottlenecks) || (national[a].utilization - national[b].utilization) || a.localeCompare(b));
  national.strongestSystem = sysRank[0];
  national.weakestSystem = national[sysRank[sysRank.length - 1]].bottlenecks > 0 || national[sysRank[sysRank.length - 1]].utilization >= 0.92 ? sysRank[sysRank.length - 1] : null;

  // 9) Meaningful band transitions → derived events (cooldown + hysteresis; tiny changes stay silent).
  const derived: NationalDerivedEvent[] = [];
  const cooldowns: Record<string, number> = { ...(prev?.cooldowns || {}) };
  const history: NationalSystemHistoryEntry[] = [...(prev?.history || [])];
  const emit = (kind: NationalDerivedKind, network: NationalNetworkKind | null, subjectId: string, regionIds: string[], text: string, significance: 'meaningful' | 'major', evidence: string[], histKind: NationalSystemHistoryEntry['kind']) => {
    const ck = `${kind}:${subjectId}`;
    if (cooldowns[ck] !== undefined && turn - cooldowns[ck] < NATIONAL_LIMITS.eventCooldownTurns) return;
    cooldowns[ck] = turn;
    const id = `ns_${kind}_${subjectId}_${turn}`.replace(/[^a-zA-Z0-9_:-]/g, '_');
    derived.push({ id, turn, kind, network, subjectId, regionIds, text, significance, evidence: evidence.slice(0, 3) });
    history.push({ id: `h_${id}`, turn, network, kind: histKind, subjectId, summary: text, sourceEventIds: [id] });
  };
  if (prev && prev.initializedTurn !== null && opts.emit !== false) {
    regionCodes.forEach(c => NATIONAL_NETWORKS.forEach(n => {
      const key = `${c}:${n}`;
      const before = prev.bands[key], after = bands[key];
      if (!before || before === after) return;
      const st = regions[c].networks[n];
      const name = regions[c].name, net = NATIONAL_NETWORK_LABEL[n];
      if (NS_COND_RANK[after] >= 3 && NS_COND_RANK[before] <= 2) emit('national_bottleneck_formed', n, c, [c], `${name} ${net.toLowerCase()} became ${NATIONAL_CONDITION_LABEL[after].toLowerCase()}.`, after === 'critical' ? 'major' : 'meaningful', [bottlenecks.find(b => b.id === `bn:${n}:${c}`)?.reason || '', `Demand ${Math.round(st.demand)} vs capacity ${Math.round(st.effectiveCapacity)}`], 'bottleneck_formed');
      else if (NS_COND_RANK[before] >= 3 && NS_COND_RANK[after] <= 2) emit('national_bottleneck_resolved', n, c, [c], `${name} ${net.toLowerCase()} recovered (${NATIONAL_CONDITION_LABEL[before]} → ${NATIONAL_CONDITION_LABEL[after]}).`, 'meaningful', [`Capacity ${Math.round(st.effectiveCapacity)} now covers demand ${Math.round(st.demand)}`], 'bottleneck_resolved');
      else if (NS_COND_RANK[after] < NS_COND_RANK[before] && (capacityMemory[key] - (prev.capacity[key] ?? capacityMemory[key])) >= 12) emit('national_capacity_expanded', n, c, [c], `${name} ${net.toLowerCase()} capacity expanded (${NATIONAL_CONDITION_LABEL[before]} → ${NATIONAL_CONDITION_LABEL[after]}).`, 'meaningful', [], 'capacity_expanded');
    }));
    const nowCritical = dependencies.filter(d => d.importance === 'critical').map(d => d.id);
    nowCritical.filter(id => !prev.criticalDeps.includes(id)).forEach(id => {
      const d = dependencies.find(x => x.id === id)!;
      emit('national_dependency_became_critical', d.network, id, [d.consumerRegionId, d.providerRegionId], `${regions[d.consumerRegionId].name} now depends critically on ${regions[d.providerRegionId].name} for ${NATIONAL_NETWORK_LABEL[d.network].toLowerCase()}.`, 'major', [d.reason], 'dependency_changed');
    });
    prev.criticalDeps.filter(id => !nowCritical.includes(id)).forEach(id => {
      const [, net, pair] = id.split(':');
      const [consumer, provider] = (pair || '').split('<-');
      if (!regions[consumer]) return;
      emit('national_dependency_reduced', (net as NationalNetworkKind) || null, id, [consumer, provider].filter(Boolean), `${regions[consumer].name}'s critical ${net} dependency on ${REGIONS[provider]?.name || provider} eased.`, 'meaningful', [], 'dependency_changed');
    });
    if (prev.nationalBand && prev.nationalBand !== resBand) {
      const up = NS_RES_RANK[resBand] > NS_RES_RANK[prev.nationalBand];
      emit(up ? 'national_resilience_improved' : 'national_resilience_deteriorated', null, 'AUS', [], `National network resilience ${up ? 'improved' : 'deteriorated'} (${NATIONAL_RESILIENCE_LABEL[prev.nationalBand]} → ${NATIONAL_RESILIENCE_LABEL[resBand]}).`, up ? 'meaningful' : 'major', [], 'resilience_changed');
    }
  }
  const boundedHistory = history.slice(-NATIONAL_LIMITS.history);
  const boundedCooldowns = Object.fromEntries(Object.entries(cooldowns).sort((a, b) => b[1] - a[1]).slice(0, NATIONAL_LIMITS.cooldowns));
  const inputHash = nationalSystemsInputHash(i);
  const persisted: NationalSystemsPersisted = {
    schemaVersion: '10.0', revision: (prev?.revision || 0) + (derived.length || !prev || prev.inputHash !== inputHash ? 1 : 0),
    initializedTurn: prev?.initializedTurn ?? turn, lastUpdatedTurn: turn, bands, criticalDeps: dependencies.filter(d => d.importance === 'critical').map(d => d.id), nationalBand: resBand,
    capacity: capacityMemory, bottleneckOpened: opened, cooldowns: boundedCooldowns, history: boundedHistory, inputHash
  };
  const state: NationalSystemsState = {
    schemaVersion: '10.0', revision: persisted.revision, regions, links, flows, bottlenecks, dependencies, national, history: boundedHistory, lastUpdatedTurn: turn, inputHash,
    computeMs: typeof performance !== 'undefined' ? nsR(performance.now() - t0, 2) : 0
  };
  return { state, persisted, derived };
}

// ---- Inputs builder (from canonical systems; read-only) --------------------------------------------------
export function buildNationalSystemsInputs(src: { turn: number; lr: LivingRegionsState | null; projects: Record<string, any> | any[] | null | undefined; crises: any[] | null | undefined; modifiers?: NationalSystemsInputs['modifiers'] }): NationalSystemsInputs {
  const codes = Object.keys(REGIONS).sort();
  const projectsRaw = Array.isArray(src.projects) ? src.projects : Object.values(src.projects || {});
  return {
    turn: Number(src.turn) || 0,
    regions: codes.map(code => {
      const reg = src.lr?.regions?.[code];
      return { code, name: REGIONS[code]?.name || code, devScore: Number(reg?.development.score) || 0, econScore: Number(reg?.economy.score) || 40, momentum: Number(reg?.momentum.value) || 0,
        sectors: { ...(reg?.sectors || {}) }, needs: (reg?.needs || []).filter(n => (n as any).status === undefined || (n as any).status === 'open').map(n => ({ category: n.category, severity: n.severity })) };
    }),
    projects: projectsRaw.filter((p: any) => p && typeof p.id === 'string').map((p: any) => ({ id: p.id, title: String(p.title || p.id), regionId: p.regionId || p.stateCode || null, projectType: String(p.projectType || ''), status: String(p.status || 'locked'), contributions: p.contributions })),
    crises: (src.crises || []).filter((c: any) => c && c.id).map((c: any) => ({ id: String(c.id), name: String(c.title || c.name || c.id), category: String(c.category || ''), status: String(c.status || ''), affectedRegions: Array.isArray(c.affectedRegions) ? c.affectedRegions.map(String) : [] })),
    modifiers: src.modifiers
  };
}

// ---- Persistence (only non-derivable memory is saved; the snapshot is always recomputed) -------------------
export function sanitizeNationalSystemsPersisted(raw: unknown): NationalSystemsPersisted | null {
  if (!raw || typeof raw !== 'object') return null;
  const r: any = raw;
  const out = createEmptyNationalSystemsPersisted();
  const num = (v: any, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const conds: NationalNetworkCondition[] = ['surplus', 'healthy', 'strained', 'bottlenecked', 'critical'];
  const resBands: NationalResilienceBand[] = ['fragile', 'exposed', 'stable', 'resilient', 'highly_resilient'];
  out.revision = Math.max(0, Math.floor(num(r.revision)));
  out.initializedTurn = r.initializedTurn === null || r.initializedTurn === undefined ? null : Math.max(0, Math.floor(num(r.initializedTurn)));
  out.lastUpdatedTurn = Math.max(0, Math.floor(num(r.lastUpdatedTurn)));
  Object.entries(r.bands && typeof r.bands === 'object' ? r.bands : {}).slice(0, 80).forEach(([k, v]) => { const [c, n] = k.split(':'); if (REGIONS[c] && NATIONAL_NETWORKS.includes(n as NationalNetworkKind) && conds.includes(v as NationalNetworkCondition)) out.bands[k] = v as NationalNetworkCondition; });
  Object.entries(r.capacity && typeof r.capacity === 'object' ? r.capacity : {}).slice(0, 80).forEach(([k, v]) => { if (out.bands[k] !== undefined || /^[A-Z]{2,3}:[a-z]+$/.test(k)) out.capacity[k] = Math.max(0, num(v)); });
  Object.entries(r.bottleneckOpened && typeof r.bottleneckOpened === 'object' ? r.bottleneckOpened : {}).slice(0, 60).forEach(([k, v]) => { if (typeof k === 'string' && k.startsWith('bn:')) out.bottleneckOpened[k.slice(0, 60)] = Math.max(0, Math.floor(num(v))); });
  Object.entries(r.cooldowns && typeof r.cooldowns === 'object' ? r.cooldowns : {}).slice(0, NATIONAL_LIMITS.cooldowns).forEach(([k, v]) => { out.cooldowns[String(k).slice(0, 80)] = Math.floor(num(v)); });
  out.criticalDeps = (Array.isArray(r.criticalDeps) ? r.criticalDeps : []).filter((x: any) => typeof x === 'string' && x.startsWith('dep:')).slice(0, 40);
  out.nationalBand = resBands.includes(r.nationalBand) ? r.nationalBand : null;
  out.history = (Array.isArray(r.history) ? r.history : []).filter((h: any) => h && typeof h.id === 'string' && typeof h.summary === 'string').slice(-NATIONAL_LIMITS.history).map((h: any) => ({
    id: h.id.slice(0, 100), turn: Math.floor(num(h.turn)), network: NATIONAL_NETWORKS.includes(h.network) ? h.network : null,
    kind: ['bottleneck_formed', 'bottleneck_resolved', 'dependency_changed', 'capacity_expanded', 'resilience_changed'].includes(h.kind) ? h.kind : 'resilience_changed',
    subjectId: String(h.subjectId || '').slice(0, 60), summary: h.summary.slice(0, 200), sourceEventIds: (Array.isArray(h.sourceEventIds) ? h.sourceEventIds : []).filter((x: any) => typeof x === 'string').slice(0, 4)
  }));
  out.inputHash = typeof r.inputHash === 'string' ? r.inputHash.slice(0, 20) : '';
  return out;
}

/** Structural validation of a computed snapshot (LAB + self-tests). */
export function validateNationalSystemsState(s: NationalSystemsState): string[] {
  const errs: string[] = [];
  const fin = (v: number, what: string) => { if (!Number.isFinite(v)) errs.push(`${what} is not finite`); else if (v < 0) errs.push(`${what} is negative`); };
  Object.values(s.regions).forEach(r => {
    if (!REGIONS[r.regionId]) errs.push(`unknown region ${r.regionId}`);
    NATIONAL_NETWORKS.forEach(n => {
      const st = r.networks[n];
      if (!st) { errs.push(`${r.regionId} missing ${n}`); return; }
      fin(st.demand, `${r.regionId}.${n}.demand`); fin(st.localCapacity, `${r.regionId}.${n}.localCapacity`); fin(st.effectiveCapacity, `${r.regionId}.${n}.effectiveCapacity`); fin(st.utilization, `${r.regionId}.${n}.utilization`);
      if (st.exportedCapacity > Math.max(0, st.localCapacity - st.demand) + 0.2) errs.push(`${r.regionId}.${n} exported beyond its surplus`);
      st.sources.forEach(src => { if (!src.source) errs.push(`${r.regionId}.${n} capacity source undocumented`); if (src.source.startsWith('project:') && !src.label) errs.push('project source without label'); });
    });
  });
  const ids = new Set<string>();
  Object.values(s.links).forEach(l => {
    if (ids.has(l.id)) errs.push(`duplicate link ${l.id}`); ids.add(l.id);
    if (l.fromRegionId === l.toRegionId) errs.push(`self link ${l.id}`);
    if (!REGIONS[l.fromRegionId] || !REGIONS[l.toRegionId]) errs.push(`link ${l.id} has an unknown region`);
    if (!NATIONAL_NETWORKS.includes(l.network)) errs.push(`link ${l.id} has an unknown network`);
    fin(l.effectiveCapacity, `${l.id}.capacity`);
    if (l.used > l.effectiveCapacity + 0.2) errs.push(`link ${l.id} carries ${l.used} > capacity ${l.effectiveCapacity}`);
  });
  const depIds = new Set<string>();
  s.dependencies.forEach(d => { if (depIds.has(d.id)) errs.push(`duplicate dependency ${d.id}`); depIds.add(d.id); if (d.consumerRegionId === d.providerRegionId) errs.push(`self dependency ${d.id}`); });
  if (s.history.length > NATIONAL_LIMITS.history) errs.push('history exceeds its bound');
  return errs;
}

// ---- Consumers' read-only adapters -------------------------------------------------------------------

/**
 * Small, bounded strategic outlook for AI candidate scoring in a region (−0.1 … +0.06). Constrained regions are
 * less attractive to expand into, well-supplied ones slightly more. Never grants or removes legal actions.
 */
export function nationalRegionOutlook(s: NationalSystemsState | null, regionId: string): { factor: number; reason: string | null } {
  const reg = s?.regions[regionId];
  if (!reg) return { factor: 0, reason: null };
  const worst = NATIONAL_NETWORKS.map(n => reg.networks[n]).reduce((a, b) => (b.utilization > a.utilization ? b : a));
  const worstKind = NATIONAL_NETWORKS.find(n => reg.networks[n] === worst)!;
  if (worst.condition === 'critical') return { factor: -0.1, reason: `${NATIONAL_NETWORK_LABEL[worstKind]} capacity is critical here` };
  if (worst.condition === 'bottlenecked') return { factor: -0.06, reason: `${NATIONAL_NETWORK_LABEL[worstKind]} bottleneck limits upside` };
  if (reg.criticalDependencies.length) return { factor: -0.03, reason: 'Critically dependent on another region' };
  if (NATIONAL_NETWORKS.filter(n => reg.networks[n].condition === 'surplus').length >= 3) return { factor: 0.06, reason: 'Well-supplied national networks' };
  return { factor: 0, reason: null };
}

/** Which regions a project would help, and how (cross-regional benefit / public good) — projection only. */
export function projectNationalImpact(inputs: NationalSystemsInputs, prev: NationalSystemsPersisted | null, change: { projectId?: string; projectType: string; regionId: string; status?: 'active' | 'damaged' | 'upgraded' }): {
  before: NationalSystemsState; after: NationalSystemsState; changes: Array<{ regionId: string; network: NationalNetworkKind; from: NationalNetworkCondition; to: NationalNetworkCondition; unmetBefore: number; unmetAfter: number }>;
  beneficiaries: string[]; nationalResilience: { from: NationalResilienceBand; to: NationalResilienceBand };
} {
  const before = computeNationalSystems(inputs, prev, { emit: false }).state;
  const status = change.status || 'active';
  const exists = change.projectId && inputs.projects.some(p => p.id === change.projectId);
  const projects = exists
    ? inputs.projects.map(p => (p.id === change.projectId ? { ...p, status } : p))
    : [...inputs.projects, { id: change.projectId || `whatif_${change.projectType}_${change.regionId}`, title: `${REGIONS[change.regionId]?.name || change.regionId} ${change.projectType.replace(/_/g, ' ')}`, regionId: change.regionId, projectType: change.projectType, status }];
  const after = computeNationalSystems({ ...inputs, projects }, prev, { emit: false }).state;
  const changes: ReturnType<typeof projectNationalImpact>['changes'] = [];
  Object.keys(after.regions).sort().forEach(c => NATIONAL_NETWORKS.forEach(n => {
    const a = before.regions[c].networks[n], b = after.regions[c].networks[n];
    if (a.condition !== b.condition || Math.abs(a.unmetDemand - b.unmetDemand) >= 1) changes.push({ regionId: c, network: n, from: a.condition, to: b.condition, unmetBefore: Math.round(a.unmetDemand), unmetAfter: Math.round(b.unmetDemand) });
  }));
  return { before, after, changes, beneficiaries: Array.from(new Set(changes.filter(x => x.unmetAfter < x.unmetBefore || NS_COND_RANK[x.to] < NS_COND_RANK[x.from]).map(x => x.regionId))),
    nationalResilience: { from: before.national.resilienceBand, to: after.national.resilienceBand } };
}

/** Short PLAY lines: at most 3 relevant national conditions (bottlenecks / critical dependencies / surplus). */
export function nationalPlayStrip(s: NationalSystemsState | null, focusRegions: string[] = []): Array<{ network: NationalNetworkKind; text: string; tone: 'warning' | 'critical' | 'positive' | 'neutral' }> {
  if (!s) return [];
  const out: ReturnType<typeof nationalPlayStrip> = [];
  const focus = new Set(focusRegions);
  const bns = [...s.bottlenecks].filter(b => b.regionId).sort((a, b) => (focus.has(b.regionId!) ? 1 : 0) - (focus.has(a.regionId!) ? 1 : 0));
  bns.slice(0, 2).forEach(b => out.push({ network: b.network, text: `${NATIONAL_NETWORK_LABEL[b.network]} ${NATIONAL_CONDITION_ICON[b.severity === 'critical' ? 'critical' : 'bottlenecked']} ${b.regionId} ${b.severity === 'critical' ? 'Critical' : 'Bottleneck'}`, tone: b.severity === 'critical' ? 'critical' : 'warning' }));
  const dep = s.dependencies.find(d => d.importance === 'critical');
  if (dep && out.length < 3) out.push({ network: dep.network, text: `${NATIONAL_NETWORK_LABEL[dep.network]} ⛓ ${dep.consumerRegionId} relies on ${dep.providerRegionId}`, tone: 'warning' });
  if (out.length && out.length < 3) {
    const strong = s.national.strongestSystem;
    if (strong && s.national[strong].bottlenecks === 0) out.push({ network: strong, text: `${NATIONAL_NETWORK_LABEL[strong]} ✓ ${NATIONAL_CONDITION_LABEL[s.national[strong].condition]}`, tone: 'positive' });
  }
  return out.slice(0, 3);
}


/** National band transition → World Reaction root event (public structural information; root/depth/dedupe apply). */
export function nsToWorldEvent(d: NationalDerivedEvent, observers: string[], day = 0): StrategicWorldEvent {
  const region = d.regionIds[0] && REGIONS[d.regionIds[0]] ? d.regionIds[0] : null;
  return {
    id: d.id, turn: d.turn, day, sourceSystem: 'national_systems', sourceEventId: null, actorId: null, teamId: null, kind: d.kind as SWRKind,
    subjectType: region ? 'region' : 'nation', subjectId: region || 'AUS', magnitude: d.significance === 'major' ? 3 : 2, significance: d.significance, visibility: 'public', observers,
    evidence: d.evidence.filter(Boolean).slice(0, 3), before: {}, after: {}, delta: {}, strategicMeaning: d.text, affectedDomains: ['regions', 'economy', 'projects'],
    tags: ['national_systems', ...(d.network ? [`network:${d.network}`] : []), ...d.regionIds.map(r => `region:${r}`)], layer: 'world', confidence: 'high',
    claimKind: d.kind.startsWith('national_dependency') ? 'inference' : 'calculated', causedByEventId: null, contributingCauses: [], rootEventId: d.id, reactionDepth: 0,
    expiresTurn: d.turn + 3, dedupeKey: `ns:${d.kind}:${d.subjectId}:${d.turn}`
  };
}


// ---- National Systems: Game Intelligence (Fact / Calculated / Inference / Projection) ----------------

export interface NationalSystemsWorldView {
  state: NationalSystemsState;
  inputs: NationalSystemsInputs;
  persisted: NationalSystemsPersisted | null;
  /** Region → 'you' | 'rival' | 'neutral' (public control only; never hidden deposits). */
  regionOwners: Record<string, 'you' | 'rival' | 'neutral'>;
  /** V10.1 Industries & Supply Chains (null when off). */
  industries?: IndustriesWorldView | null;
  /** V10.2 Strategic Infrastructure Networks (null when off). */
  infra?: InfraNetworksWorldView | null;
  /** V10.3 National Megaprojects (null when off). */
  megaprojects?: MegaprojectWorldView | null;
  /** V10.4 National Development (null when off). */
  development?: NationalDevelopmentWorldView | null;
  /** V10.5 Innovation & Capabilities (null when off). */
  innovation?: InnovationWorldView | null;
  /** V10.6 Resilience & Systemic Risk (null when off). */
  systemic?: SystemicRiskWorldView | null;
  /** V10.7 Dynamic National Priorities (null when off). */
  priorities?: NationalPrioritiesWorldView | null;
  /** V10.8 Regional Competition & Economic Geography (null when off). */
  geography?: EconomicGeographyWorldView | null;
  /** V10.11 Adaptive Governance, Institutions & State Capacity (null when off). */
  stateCapacity?: StateCapacityWorldView | null;
  /** V10.12 Public Finance, National Budget & Fiscal Capacity (null when off). */
  publicFinance?: PublicFinanceWorldView | null;
  /** V10.13 Households, Living Standards & Domestic Demand (null when off). */
  households?: HouseholdEconomyWorldView | null;
}
export type NationalQueryTopic = 'overview' | 'bottlenecks' | 'region_network' | 'dependency' | 'resilience' | 'what_if';
export interface NationalQuery { topic: NationalQueryTopic; regionId: string | null; network: NationalNetworkKind | null; projectType: string | null }

const NS_NETWORK_WORDS: Array<[NationalNetworkKind, RegExp]> = [
  ['freight', /\b(freight|rail|logistics|transport)\b/], ['energy', /\b(energy|power|grid|electricity)\b/], ['water', /\b(water|desal\w*|pipeline)\b/],
  ['trade', /\b(trade|port|export network)\b/], ['digital', /\b(digital|data|broadband|cable|internet)\b/]
];
export function nationalNetworkInText(q: string): NationalNetworkKind | null {
  return NS_NETWORK_WORDS.find(([, re]) => re.test(q))?.[0] || null;
}
export function nsRegionInText(q: string): string | null {
  const codes = Object.keys(REGIONS);
  const byName = codes.find(c => new RegExp(`\\b${String(REGIONS[c].name).toLowerCase()}\\b`).test(q));
  return byName || codes.find(c => new RegExp(`\\b${c.toLowerCase()}\\b`).test(q)) || null;
}
export function nsProjectTypeInText(q: string, network: NationalNetworkKind | null): string | null {
  const direct = Object.keys(LR_PROJECT_PROFILE).find(k => q.includes(k.replace(/_/g, ' ')) || q.includes(LR_PROJECT_PROFILE[k].label));
  if (direct) return direct;
  const fallback: Record<NationalNetworkKind, string> = { freight: 'freight_rail_upgrade', energy: 'renewable_grid', water: 'water_pipeline', trade: 'port_expansion', digital: 'data_center' };
  return network ? fallback[network] : null;
}

/** Detects national-network questions only when a National Systems view exists (never hijacks other phrasings). */
export function detectNationalSystemsQuery(raw: string, gw: GIWorld): NationalQuery | null {
  if (!gw.national) return null;
  const q = ` ${String(raw || '').toLowerCase().replace(/[’']/g, "'").replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const network = nationalNetworkInText(q);
  const regionId = nsRegionInText(q);
  const nationalWord = /\b(national (systems?|networks?|grid)|interregional|inter-regional|bottlenecks?|dependen(cy|cies|t|ce)|relies? on|resilien(ce|t)|networks?)\b/.test(q);
  if (!nationalWord && !network) return null;
  const mk = (topic: NationalQueryTopic, extra: Partial<NationalQuery> = {}): NationalQuery => ({ topic, regionId, network, projectType: null, ...extra });
  if (/\b(what (happens|would happen)|what if|if i (build|fund|complete))\b/.test(q) && /\b(build|fund|complete|add)\b/.test(q) && (network || nationalWord) && regionId) {
    const projectType = nsProjectTypeInText(q, network);
    if (projectType) return mk('what_if', { projectType });
  }
  if (/\bresilien(ce|t)\b/.test(q)) return mk('resilience');
  if (/\b(depend|dependen\w*|relies? on|rely on|reliant)\b/.test(q)) return mk('dependency');
  if (/\bbottlenecks?\b/.test(q) && !/\binfrastructure (problems?|issues?|gaps?)\b/.test(q)) return mk('bottlenecks');
  if (network && regionId) return mk('region_network');
  if (/\b(national (systems?|networks?)|interregional|inter-regional)\b/.test(q) || (network && /\b(how is|how are|state of|status|overview|nationally|across australia)\b/.test(q))) return mk('overview');
  return null;
}

export const nsClaim = (text: string, kind: LRClaim, certainty?: GICertainty) => claim(text, kind === 'fact' || kind === 'calculated' ? 'fact' : kind === 'projection' ? 'projection' : 'inference', certainty || (kind === 'fact' ? 'confirmed' : kind === 'calculated' ? 'high' : kind === 'inference' ? 'moderate' : 'low'), ['national.systems'], { derived: giNumbersIn(text).map(n => n.value) });
const nsName = (c: string) => REGIONS[c]?.name || c;
const nsPct = (x: number) => `${Math.round(x * 100)}%`;

export function composeNationalSystemsAnswer(query: NationalQuery, gw: GIWorld): GIComposePart & { shape: GIAnswerShape } {
  const v = gw.national!;
  const s = v.state;
  const sections: GIAnswerSection[] = [];
  const say = (id: string, heading: string | null, claims: Array<GIClaim | null | false | '' | undefined>) => { const cs = claims.filter(Boolean) as GIClaim[]; if (cs.length) sections.push({ id, heading, claims: cs }); };
  let title = 'National Systems'; let shape: GIAnswerShape = 'status';
  const netLine = (n: NationalNetworkKind) => { const x = s.national[n]; return `${NATIONAL_NETWORK_ICON[n]} ${NATIONAL_NETWORK_LABEL[n]}: ${NATIONAL_CONDITION_LABEL[x.condition]} (${nsPct(x.utilization)} used nationally, ${x.bottlenecks} bottleneck${x.bottlenecks === 1 ? '' : 's'}).`; };
  switch (query.topic) {
    case 'overview': {
      title = query.network ? `${NATIONAL_NETWORK_LABEL[query.network]} network` : 'National Systems overview';
      const nets = query.network ? [query.network] : NATIONAL_NETWORKS;
      say('fact', 'Fact', [nsClaim(`${s.bottlenecks.length} active bottleneck${s.bottlenecks.length === 1 ? '' : 's'} and ${s.national.criticalDependencies.length} critical dependenc${s.national.criticalDependencies.length === 1 ? 'y' : 'ies'} across Australia.`, 'fact')]);
      say('calc', 'Calculated', nets.map(n => nsClaim(netLine(n), 'calculated')));
      say('infer', 'Inference', [nsClaim(`National resilience is ${NATIONAL_RESILIENCE_LABEL[s.national.resilienceBand].toLowerCase()}${s.national.weakestSystem ? `; the weakest system is ${NATIONAL_NETWORK_LABEL[s.national.weakestSystem].toLowerCase()}` : ''}${s.national.strongestSystem ? ` and the strongest is ${NATIONAL_NETWORK_LABEL[s.national.strongestSystem].toLowerCase()}` : ''}.`, 'inference')]);
      break;
    }
    case 'bottlenecks': {
      title = query.network ? `${NATIONAL_NETWORK_LABEL[query.network]} bottlenecks` : 'National bottlenecks'; shape = 'diagnosis';
      const list = s.bottlenecks.filter(b => (!query.network || b.network === query.network) && (!query.regionId || b.regionId === query.regionId || b.affectedRegionIds.includes(query.regionId)));
      if (!list.length) { say('fact', 'Fact', [nsClaim(`No ${query.network ? NATIONAL_NETWORK_LABEL[query.network].toLowerCase() + ' ' : ''}bottlenecks are active${query.regionId ? ` in ${nsName(query.regionId)}` : ''}.`, 'fact')]); break; }
      say('fact', 'Fact', list.slice(0, 4).map(b => nsClaim(`${NATIONAL_NETWORK_ICON[b.network]} ${b.regionId ? nsName(b.regionId) : b.linkId} — ${NATIONAL_NETWORK_LABEL[b.network]} ${b.severity} bottleneck since round ${b.openedTurn}.`, 'fact')));
      say('calc', 'Calculated', list.slice(0, 4).map(b => nsClaim(`${b.regionId ? nsName(b.regionId) : b.linkId}: demand ${Math.round(b.demand)} vs capacity ${Math.round(b.capacity)} — ${b.reason}.`, 'calculated')));
      say('infer', 'Inference', [nsClaim('Bottlenecks slow regional growth and raise the value of matching infrastructure; fixing them is optional and may also help rivals.', 'inference')]);
      break;
    }
    case 'region_network': {
      const code = query.regionId!, n = query.network!; const reg = s.regions[code]; if (!reg) break;
      const x = reg.networks[n];
      title = `${nsName(code)} ${NATIONAL_NETWORK_LABEL[n].toLowerCase()}`;
      say('fact', 'Fact', [nsClaim(`${NATIONAL_NETWORK_ICON[n]} ${nsName(code)} ${NATIONAL_NETWORK_LABEL[n].toLowerCase()} is ${NATIONAL_CONDITION_LABEL[x.condition].toLowerCase()} ${NATIONAL_CONDITION_ICON[x.condition]}.`, 'fact')]);
      say('calc', 'Calculated', [
        nsClaim(`Demand ${Math.round(x.demand)} · local capacity ${Math.round(x.localCapacity)} · imported ${Math.round(x.importedCapacity)} · exported ${Math.round(x.exportedCapacity)} · utilisation ${nsPct(x.utilization)}.`, 'calculated'),
        x.sources.length ? nsClaim(`Capacity sources: ${x.sources.slice(0, 3).map(e => `${e.label} ${Math.round(e.value)}`).join(', ')}.`, 'calculated') : null,
        x.providers.length ? nsClaim(`Supplied by: ${x.providers.map(p => `${nsName(p.regionId)} ${Math.round(p.amount)}`).join(', ')}.`, 'calculated') : null
      ]);
      if (x.trend !== 'stable') say('infer', 'Inference', [nsClaim(`Trend is ${x.trend}.`, 'inference')]);
      break;
    }
    case 'dependency': {
      title = query.regionId ? `${nsName(query.regionId)} dependencies` : 'National dependencies'; shape = 'explanation';
      const deps = s.dependencies.filter(d => (!query.regionId || d.consumerRegionId === query.regionId || d.providerRegionId === query.regionId) && (!query.network || d.network === query.network));
      if (!deps.length) { say('fact', 'Fact', [nsClaim(`No meaningful interregional dependencies${query.regionId ? ` involve ${nsName(query.regionId)}` : ''} right now.`, 'fact')]); break; }
      say('calc', 'Calculated', deps.slice(0, 4).map(d => nsClaim(`${nsName(d.consumerRegionId)} relies on ${nsName(d.providerRegionId)} for ${nsPct(d.share)} of its ${NATIONAL_NETWORK_LABEL[d.network].toLowerCase()} (${d.importance}, ${d.shareBand}).`, 'calculated')));
      say('infer', 'Inference', deps.slice(0, 2).map(d => nsClaim(d.alternativeProviders.length ? `${nsName(d.consumerRegionId)} has alternatives (${d.alternativeProviders.map(nsName).join(', ')}), so a disruption in ${nsName(d.providerRegionId)} would be absorbed partly.` : `${nsName(d.consumerRegionId)} has no alternative ${NATIONAL_NETWORK_LABEL[d.network].toLowerCase()} provider — a disruption in ${nsName(d.providerRegionId)} would spread.`, 'inference')));
      break;
    }
    case 'resilience': {
      title = query.regionId ? `${nsName(query.regionId)} resilience` : 'National resilience'; shape = 'explanation';
      if (query.regionId && s.regions[query.regionId]) {
        const r = s.regions[query.regionId];
        say('calc', 'Calculated', [nsClaim(`${nsName(r.regionId)} resilience is ${NATIONAL_RESILIENCE_LABEL[r.resilienceBand].toLowerCase()} (${Math.round(r.resilience)}/100).`, 'calculated'), r.primaryConstraint ? nsClaim(`Primary constraint: ${NATIONAL_NETWORK_LABEL[r.primaryConstraint].toLowerCase()}.`, 'calculated') : null]);
        if (r.criticalDependencies.length) say('infer', 'Inference', [nsClaim(`Critical dependencies (${r.criticalDependencies.length}) are the main fragility.`, 'inference')]);
      } else {
        say('calc', 'Calculated', [nsClaim(`National resilience: ${NATIONAL_RESILIENCE_LABEL[s.national.resilienceBand].toLowerCase()} (${Math.round(s.national.resilienceScore)}/100).`, 'calculated')]);
        const weak = Object.values(s.regions).sort((a, b) => a.resilience - b.resilience || a.regionId.localeCompare(b.regionId))[0];
        if (weak) say('infer', 'Inference', [nsClaim(`Most exposed region: ${weak.name} (${NATIONAL_RESILIENCE_LABEL[weak.resilienceBand].toLowerCase()}).`, 'inference')]);
      }
      break;
    }
    case 'what_if': {
      const code = query.regionId!, type = query.projectType!;
      title = `What if: ${LR_PROJECT_PROFILE[type]?.label || type.replace(/_/g, ' ')} in ${nsName(code)}`; shape = 'simulation';
      const imp = projectNationalImpact(v.inputs, v.persisted, { projectType: type, regionId: code });
      say('fact', 'Fact', [nsClaim('This is an isolated projection — nothing in the match changes.', 'fact')]);
      say('proj', 'Projection', imp.changes.length
        ? imp.changes.slice(0, 5).map(c => nsClaim(`${nsName(c.regionId)} ${NATIONAL_NETWORK_LABEL[c.network].toLowerCase()}: ${NATIONAL_CONDITION_LABEL[c.from]} → ${NATIONAL_CONDITION_LABEL[c.to]} (unmet ${c.unmetBefore} → ${c.unmetAfter}).`, 'projection'))
        : [nsClaim('No network condition would change measurably.', 'projection')]);
      if (imp.nationalResilience.from !== imp.nationalResilience.to) say('proj2', null, [nsClaim(`National resilience: ${NATIONAL_RESILIENCE_LABEL[imp.nationalResilience.from]} → ${NATIONAL_RESILIENCE_LABEL[imp.nationalResilience.to]}.`, 'projection')]);
      const others = imp.beneficiaries.filter(r => r !== code);
      const rivals = others.filter(r => v.regionOwners[r] === 'rival');
      say('infer', 'Inference', [
        nsClaim(others.length ? `National value: also helps ${others.map(nsName).join(', ')}.` : `National value: benefit stays mostly in ${nsName(code)}.`, 'inference'),
        nsClaim(`Value to your strategy: ${v.regionOwners[code] === 'you' ? 'high — you control the host region' : v.regionOwners[code] === 'rival' ? 'mixed — the host region is rival-controlled' : 'moderate — the host region is uncontrolled'}.`, 'inference'),
        rivals.length ? nsClaim(`Public good: rival-controlled ${rivals.map(nsName).join(', ')} would benefit too.`, 'inference') : null
      ]);
      break;
    }
  }
  if (!sections.length) say('none', null, [nsClaim('No national-network data matches that question yet.', 'fact')]);
  return { title, sections, buttons: [], shape };
}


// ---- National Systems: UI helpers (read-only; every surface renders the derived snapshot) --------------

export type NationalMapNetwork = NationalNetworkKind | null;
/** Capacity band → stroke width in px (width carries capacity; condition is carried by dash, icon and label). */
export function nationalLinkWidth(capacity: number): number { return capacity >= 30 ? 6 : capacity >= 16 ? 4.5 : capacity >= 8 ? 3 : 1.5; }
export const NATIONAL_CONDITION_DASH: Record<NationalNetworkCondition, string | undefined> = { surplus: undefined, healthy: undefined, strained: '6 3', bottlenecked: '3 3', critical: '1.5 2.5' };
export const NATIONAL_CONDITION_STROKE: Record<NationalNetworkCondition, string> = { surplus: '#34d399', healthy: '#5eead4', strained: '#fbbf24', bottlenecked: '#fb923c', critical: '#f87171' };
export function nationalMapBadge(s: NationalSystemsState | null, regionId: string, network: NationalNetworkKind): { text: string; title: string; condition: NationalNetworkCondition } | null {
  const x = s?.regions[regionId]?.networks[network];
  if (!x) return null;
  const flow = x.importedCapacity >= 1 ? ` ⇠${Math.round(x.importedCapacity)}` : x.exportedCapacity >= 1 ? ` ⇢${Math.round(x.exportedCapacity)}` : '';
  return { condition: x.condition, text: `${NATIONAL_CONDITION_ICON[x.condition]} ${NATIONAL_CONDITION_LABEL[x.condition]}${flow}`,
    title: `${NATIONAL_NETWORK_LABEL[network]} in ${s!.regions[regionId].name}: ${NATIONAL_CONDITION_LABEL[x.condition]} — demand ${Math.round(x.demand)}, capacity ${Math.round(x.effectiveCapacity)} (local ${Math.round(x.localCapacity)}, imported ${Math.round(x.importedCapacity)}, exported ${Math.round(x.exportedCapacity)})` };
}

/** SVG corridor overlay for one network (drawn under the region markers; pointer-events off). */
export const NationalNetworkMapLinks: React.FC<{ state: NationalSystemsState; network: NationalNetworkKind }> = ({ state, network }) => {
  const links = Object.values(state.links).filter(l => l.network === network && l.effectiveCapacity > 0 && REGIONS[l.fromRegionId] && REGIONS[l.toRegionId]).sort((a, b) => a.id.localeCompare(b.id));
  return (
    <>
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-testid="ns-map-links">
        {links.map(l => {
          const a = REGIONS[l.fromRegionId].position, b = REGIONS[l.toRegionId].position;
          return <line key={l.id} data-testid={`ns-link-${l.fromRegionId}-${l.toRegionId}`} data-condition={l.condition} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={NATIONAL_CONDITION_STROKE[l.condition]} strokeOpacity={0.85} strokeWidth={nationalLinkWidth(l.effectiveCapacity)} strokeDasharray={NATIONAL_CONDITION_DASH[l.condition]} strokeLinecap="round" vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      {links.filter(l => l.used >= 1 || l.condition !== 'healthy').map(l => {
        const a = REGIONS[l.fromRegionId].position, b = REGIONS[l.toRegionId].position;
        return (
          <div key={`lbl_${l.id}`} className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 text-[9px] whitespace-nowrap bg-gray-900/85 text-gray-100 px-1 rounded z-[5]" style={{ left: `${(a.x + b.x) / 2}%`, top: `${(a.y + b.y) / 2}%` }}
            title={`${l.fromRegionId}–${l.toRegionId} ${NATIONAL_NETWORK_LABEL[l.network]}: ${NATIONAL_CONDITION_LABEL[l.condition]}`} data-testid="ns-link-label">
            {NATIONAL_CONDITION_ICON[l.condition]} {Math.round(l.used)}/{Math.round(l.effectiveCapacity)}
          </div>
        );
      })}
    </>
  );
};

type NationalImpact = ReturnType<typeof projectNationalImpact>;
export const NATIONAL_WHATIF_PROJECT: Record<NationalNetworkKind, string> = { freight: 'freight_rail_upgrade', energy: 'renewable_grid', water: 'water_pipeline', trade: 'port_expansion', digital: 'data_center' };

/** Selected-region network panel: condition, flows, dependencies and an isolated What-If per network. */
export const NationalRegionNetworkPanel: React.FC<{ state: NationalSystemsState; regionId: string; theme: any; whatIf: (network: NationalNetworkKind) => NationalImpact | null; owners: Record<string, 'you' | 'rival' | 'neutral'>; onAsk?: (q: string) => void }> = ({ state, regionId, theme, whatIf, owners, onAsk }) => {
  const [result, setResult] = useState<{ network: NationalNetworkKind; impact: NationalImpact } | null>(null);
  useEffect(() => { setResult(null); }, [regionId]);
  const reg = state.regions[regionId];
  if (!reg) return null;
  const deps = state.dependencies.filter(d => d.consumerRegionId === regionId || d.providerRegionId === regionId).slice(0, 4);
  return (
    <section aria-label={`${reg.name} national networks`} className={`${theme.card} ${theme.border} border rounded-lg p-3 mt-3 text-xs`} data-testid="ns-region-panel">
      <div className="flex justify-between items-center"><div className="font-bold text-sm">🔗 {reg.name} · national networks</div><div className="opacity-80">Resilience: {NATIONAL_RESILIENCE_LABEL[reg.resilienceBand]}</div></div>
      <table className="w-full mt-1"><tbody>
        {NATIONAL_NETWORKS.map(n => {
          const x = reg.networks[n];
          return (
            <tr key={n} data-testid={`ns-region-row-${n}`}>
              <td className="pr-1">{NATIONAL_NETWORK_ICON[n]} {NATIONAL_NETWORK_LABEL[n]}</td>
              <td className="pr-1 font-semibold">{NATIONAL_CONDITION_ICON[x.condition]} {NATIONAL_CONDITION_LABEL[x.condition]}</td>
              <td className="pr-1 font-mono">{Math.round(x.demand)}/{Math.round(x.effectiveCapacity)}</td>
              <td className="pr-1 opacity-80">{x.importedCapacity >= 1 ? `imports ${Math.round(x.importedCapacity)}` : x.exportedCapacity >= 1 ? `exports ${Math.round(x.exportedCapacity)}` : ''}</td>
              <td className="text-right"><button type="button" className="underline" data-testid={`ns-whatif-${n}`} onClick={() => { const impact = whatIf(n); if (impact) setResult({ network: n, impact }); }}>What if?</button></td>
            </tr>
          );
        })}
      </tbody></table>
      {deps.length > 0 && <div className="mt-1">{deps.map(d => <div key={d.id}>⛓ {REGIONS[d.consumerRegionId]?.name || d.consumerRegionId} relies on {REGIONS[d.providerRegionId]?.name || d.providerRegionId} for {Math.round(d.share * 100)}% of {NATIONAL_NETWORK_LABEL[d.network].toLowerCase()} ({d.importance}{d.alternativeProviders.length ? '' : ', no alternative'})</div>)}</div>}
      {result && (
        <div className="mt-2 p-2 rounded border border-sky-600/50" data-testid="ns-whatif-result">
          <div className="font-semibold">Projection · {LR_PROJECT_PROFILE[NATIONAL_WHATIF_PROJECT[result.network]]?.label || result.network} in {reg.name} (nothing changes in the match)</div>
          {result.impact.changes.length ? result.impact.changes.slice(0, 5).map(c => <div key={`${c.regionId}_${c.network}`}>{REGIONS[c.regionId]?.name || c.regionId} {NATIONAL_NETWORK_LABEL[c.network].toLowerCase()}: {NATIONAL_CONDITION_LABEL[c.from]} → {NATIONAL_CONDITION_LABEL[c.to]} (unmet {c.unmetBefore} → {c.unmetAfter})</div>) : <div>No measurable network change.</div>}
          {(() => { const others = result.impact.beneficiaries.filter(r => r !== regionId); const rivals = others.filter(r => owners[r] === 'rival'); return (<>
            <div className="mt-1">National value: {others.length ? `also helps ${others.map(r => REGIONS[r]?.name || r).join(', ')}` : `mostly local to ${reg.name}`}.</div>
            <div>Value to your strategy: {owners[regionId] === 'you' ? 'high — you control this region' : owners[regionId] === 'rival' ? 'mixed — rival-controlled region' : 'moderate — uncontrolled region'}.</div>
            {rivals.length > 0 && <div className="text-amber-300">Public good: rival-controlled {rivals.map(r => REGIONS[r]?.name || r).join(', ')} would benefit too.</div>}
          </>); })()}
          {onAsk && <button type="button" className="underline mt-1" onClick={() => onAsk(`What if I build ${NATIONAL_NETWORK_LABEL[result.network].toLowerCase()} infrastructure in ${reg.name}?`)}>Ask the Game</button>}
        </div>
      )}
    </section>
  );
};

/** PLAY: 1–3 relevant national conditions (nothing when all is healthy). */
export const NationalConditionsStrip: React.FC<{ state: NationalSystemsState | null; focusRegions: string[]; theme: any; onAsk: (q: string) => void; onMap: (n: NationalNetworkKind) => void }> = ({ state, focusRegions, theme, onAsk, onMap }) => {
  const items = nationalPlayStrip(state, focusRegions);
  if (!items.length) return null;
  return (
    <section aria-label="National conditions" className={`${theme.card} ${theme.border} border rounded-lg px-3 py-2 text-xs flex flex-wrap items-center gap-2`} data-testid="ns-play-strip">
      <span className="font-bold uppercase tracking-wide opacity-70">National</span>
      {items.map(it => (
        <button key={it.text} type="button" onClick={() => onMap(it.network)} className={`px-2 py-0.5 rounded border ${it.tone === 'critical' ? 'border-red-500' : it.tone === 'warning' ? 'border-amber-500' : 'border-emerald-500'}`} data-testid="ns-play-item" title="Show on the map">{NATIONAL_NETWORK_ICON[it.network]} {it.text}</button>
      ))}
      <button type="button" className="underline opacity-80" onClick={() => onAsk('Where are the national bottlenecks?')}>Why?</button>
    </section>
  );
};

/** INTELLIGENCE: national summary, bottlenecks, dependencies, resilience and recent turning points. */
export const NationalSystemsIntelPanel: React.FC<{ state: NationalSystemsState; theme: any; onAsk: (q: string) => void; onMap: (n: NationalNetworkKind) => void }> = ({ state, theme, onAsk, onMap }) => (
  <section aria-labelledby="ns-intel-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} text-sm`} data-testid="ns-intel-panel">
    <div className="flex justify-between items-center"><h3 id="ns-intel-h" className="font-bold">🔗 National Systems</h3><span className="text-xs opacity-80">Resilience: {NATIONAL_RESILIENCE_LABEL[state.national.resilienceBand]} ({state.national.resilienceScore}/100)</span></div>
    <table className="w-full text-xs mt-2"><thead><tr className="opacity-70 text-left"><th>Network</th><th>Condition</th><th>Used</th><th>Bottlenecks</th><th>Shared</th><th /></tr></thead><tbody>
      {NATIONAL_NETWORKS.map(n => { const x = state.national[n]; return (
        <tr key={n}><td>{NATIONAL_NETWORK_ICON[n]} {NATIONAL_NETWORK_LABEL[n]}</td><td>{NATIONAL_CONDITION_ICON[x.condition]} {NATIONAL_CONDITION_LABEL[x.condition]}</td><td>{Math.round(x.utilization * 100)}%</td><td>{x.bottlenecks}</td><td>{Math.round(x.sharedCapacity)}</td><td><button type="button" className="underline" onClick={() => onMap(n)}>Map</button></td></tr>
      ); })}
    </tbody></table>
    <div className="grid md:grid-cols-2 gap-3 mt-2 text-xs">
      <div><div className="font-semibold">Bottlenecks</div>{state.bottlenecks.length ? state.bottlenecks.slice(0, 5).map(b => <div key={b.id}>{NATIONAL_CONDITION_ICON[b.severity === 'critical' ? 'critical' : 'bottlenecked']} {b.regionId ? REGIONS[b.regionId]?.name || b.regionId : b.linkId} · {NATIONAL_NETWORK_LABEL[b.network]} ({b.severity}) — {b.reason}</div>) : <div className="opacity-70">None active.</div>}</div>
      <div><div className="font-semibold">Dependencies</div>{state.dependencies.length ? state.dependencies.slice(0, 5).map(d => <div key={d.id}>⛓ {d.consumerRegionId} ← {d.providerRegionId} {NATIONAL_NETWORK_LABEL[d.network].toLowerCase()} {Math.round(d.share * 100)}% ({d.importance})</div>) : <div className="opacity-70">No meaningful dependencies.</div>}</div>
    </div>
    {state.history.length > 0 && <div className="mt-2 text-xs"><div className="font-semibold">Recent national changes</div>{state.history.slice(-4).reverse().map(h => <div key={h.id}>Round {h.turn}: {h.summary}</div>)}</div>}
    <div className="flex flex-wrap gap-2 mt-2 text-xs">{['Where are the national bottlenecks?', 'How resilient is the national network?', 'Which regions depend on others for energy?'].map(q => <button key={q} type="button" className="underline" onClick={() => onAsk(q)}>{q}</button>)}</div>
  </section>
);

/** Debrief: national turning points from the bounded history (no invented events). */
export function buildNationalDebrief(p: NationalSystemsPersisted | null): string[] {
  if (!p || !p.history.length) return [];
  const pick = p.history.filter(h => h.kind === 'bottleneck_formed' || h.kind === 'capacity_expanded' || h.kind === 'resilience_changed' || h.kind === 'dependency_changed');
  return pick.slice(-5).map(h => `R${h.turn}: ${h.summary}`);
}

/** LAB › V10 National Systems Inspector. Observes only. */
export const NationalSystemsInspector: React.FC<{ state: NationalSystemsState | null; persisted: NationalSystemsPersisted | null; inputs: NationalSystemsInputs; theme: any; diag: { recomputes: number; lastReason: string; lastMs: number; eventsEmitted: number }; enabled: boolean }> = ({ state, persisted, inputs, theme, diag, enabled }) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<string>('overview');
  const [tests, setTests] = useState<V9SelfTestResult[] | null>(null);
  const [busy, setBusy] = useState(false);
  const tabs = ['overview', 'nodes', 'links', 'capacity', 'demand', 'sharing', 'bottlenecks', 'dependencies', 'resilience', 'contributions', 'swr', 'history', 'performance', 'self-tests'];
  const runTests = () => { if (busy) return; setBusy(true); try { setTests(/* V10.1 (SECTION 20BK): isolated from the live match */ runIsolatedSuite(() => gameSelfTests.runV100NationalSystemsSelfTests())); } catch (err) { console.error('[V10 self-tests]', err); } finally { setBusy(false); } };
  const issues = state ? validateNationalSystemsState(state) : [];
  return (
    <section aria-labelledby="ns-lab-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs`} data-testid="ns-inspector">
      <div className="flex items-center justify-between"><h3 id="ns-lab-h" className="font-bold text-sm">🔗 V10 National Systems Inspector</h3><button type="button" className="underline" onClick={() => setOpen(o => !o)} data-testid="ns-inspector-toggle">{open ? 'Hide' : 'Inspect'}</button></div>
      <div className="opacity-80">{enabled ? (state ? `rev ${state.revision} · round ${state.lastUpdatedTurn} · ${state.bottlenecks.length} bottlenecks · ${state.dependencies.length} dependencies · ${NATIONAL_RESILIENCE_LABEL[state.national.resilienceBand]} · validation ${issues.length ? `${issues.length} issue(s)` : 'OK'}` : 'waiting for Living Regions') : 'National Systems is OFF (exact V9 behaviour)'}</div>
      {open && (
        <div className="mt-2">
          <div className="flex flex-wrap gap-1">{tabs.map(t => <button key={t} type="button" onClick={() => setTab(t)} className={`px-1.5 py-0.5 rounded border ${tab === t ? 'border-sky-400 font-bold' : theme.border}`} data-testid={`ns-tab-${t}`}>{t}</button>)}</div>
          <div className="mt-2 max-h-72 overflow-auto font-mono" data-testid="ns-inspector-body">
            {!state && tab !== 'self-tests' && <div>No snapshot.</div>}
            {state && tab === 'overview' && <div>{NATIONAL_NETWORKS.map(n => <div key={n}>{n}: {state.national[n].condition} util {Math.round(state.national[n].utilization * 100)}% demand {state.national[n].demand} cap {state.national[n].capacity} shared {state.national[n].sharedCapacity} strongest {state.national[n].strongestRegion} weakest {state.national[n].weakestRegion}</div>)}<div>hash {state.inputHash} · persisted rev {persisted?.revision ?? '—'} · initialized {persisted?.initializedTurn ?? '—'}</div>{issues.map(x => <div key={x} className="text-rose-300">{x}</div>)}</div>}
            {state && tab === 'nodes' && Object.values(state.regions).map(r => <div key={r.regionId}>{r.regionId}: {NATIONAL_NETWORKS.map(n => `${n[0]}=${r.networks[n].condition}`).join(' ')} res {r.resilience} ({r.resilienceBand}) constraint {r.primaryConstraint || '—'} strength {r.primaryStrength || '—'}</div>)}
            {state && tab === 'links' && Object.values(state.links).map(l => <div key={l.id}>{l.id}: base {l.baseCapacity} infra {l.infrastructureCapacity} eff {l.effectiveCapacity} used {l.used} {l.condition}{l.activeConstraints.length ? ` [${l.activeConstraints.join(', ')}]` : ''}</div>)}
            {state && tab === 'capacity' && Object.values(state.regions).map(r => <div key={r.regionId}>{r.regionId}: {NATIONAL_NETWORKS.map(n => `${n}:${r.networks[n].localCapacity}+${r.networks[n].importedCapacity}-${r.networks[n].exportedCapacity}`).join(' ')}</div>)}
            {state && tab === 'demand' && Object.values(state.regions).map(r => <div key={r.regionId}>{r.regionId}: {NATIONAL_NETWORKS.map(n => `${n}:${r.networks[n].demand}${r.networks[n].unmetDemand ? `(unmet ${r.networks[n].unmetDemand})` : ''}`).join(' ')}</div>)}
            {state && tab === 'sharing' && (state.flows.length ? state.flows.map((f, k) => <div key={k}>{f.network}: {f.fromRegionId}→{f.toRegionId} {f.amount} via {f.path.join('→')}</div>) : <div>No flows.</div>)}
            {state && tab === 'bottlenecks' && (state.bottlenecks.length ? state.bottlenecks.map(b => <div key={b.id}>{b.id} {b.severity} d{b.demand}/c{b.capacity} since R{b.openedTurn}: {b.reason}</div>) : <div>None.</div>)}
            {state && tab === 'dependencies' && (state.dependencies.length ? state.dependencies.map(d => <div key={d.id}>{d.id} {d.importance} {d.shareBand} {Math.round(d.share * 100)}% alt [{d.alternativeProviders.join(',')}] {d.fragile ? 'fragile' : ''}</div>) : <div>None.</div>)}
            {state && tab === 'resilience' && <div>national {state.national.resilienceScore} ({state.national.resilienceBand}){Object.values(state.regions).map(r => <div key={r.regionId}>{r.regionId} {r.resilience} {r.resilienceBand} critical deps [{r.criticalDependencies.join(', ')}]</div>)}</div>}
            {tab === 'contributions' && inputs.projects.filter(p => p.regionId).map(p => <div key={p.id}>{p.id} {p.projectType} @{p.regionId} {p.status} ×{NATIONAL_STATUS_FACTOR[p.status] ?? 0}: {nationalProjectNetworkEffects(p.projectType).map(e => `${e.network}+${e.capacity}`).join(' ') || 'no network effect'}</div>)}
            {tab === 'swr' && <div>events emitted {diag.eventsEmitted} · kinds: {SWR_NS_KINDS.join(', ')}{persisted && Object.entries(persisted.cooldowns).slice(-10).map(([k, v]) => <div key={k}>cooldown {k} → R{v}</div>)}</div>}
            {tab === 'history' && ((persisted?.history || []).length ? persisted!.history.map(h => <div key={h.id}>R{h.turn} {h.kind} {h.subjectId}: {h.summary}</div>) : <div>No national history yet (none is invented for older saves).</div>)}
            {tab === 'performance' && <div>recomputes {diag.recomputes} · last {diag.lastMs} ms · snapshot {state?.computeMs ?? '—'} ms · last reason: {diag.lastReason}</div>}
            {tab === 'self-tests' && (
              <div>
                <button type="button" className={`px-2 py-1 rounded border ${theme.border}`} onClick={runTests} disabled={busy} data-testid="ns-run-tests">{busy ? 'Running…' : 'Run V10 self-tests'}</button>
                {tests && <div data-testid="ns-test-results">{tests.filter(t => t.passed).length}/{tests.length} passed{tests.filter(t => !t.passed).map(t => <div key={t.id} className="text-rose-300">{t.id}: {t.detail}</div>)}</div>}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

// ---- V10.0 National Systems self-tests (pure, deterministic, bounded) --------------------------------------


