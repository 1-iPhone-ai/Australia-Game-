// <imports> written by `npm run imports`: do not edit this block
import React, { useState } from 'react';
import { type ContextualActionCandidate, type ContextualActionSet, type GameIntelligenceButton } from '../screens/play-experience';
import { claim, type GIAnswerSection, type GIAnswerShape, type GICertainty, type GIClaim, type GIComposePart, giNumbersIn, type GIWorld } from '../advice/game-intelligence-2';
import { GI3_LIMITS, type GI3StrategyState } from '../advice/game-intelligence-3';
import { type BackgroundAttentionItem, type BackgroundOpportunity } from '../advice/background-ai';
import { type DNCompliance } from './diplomacy';
import { type StrategicWorldEvent, type SWRKind } from './world-reactions';
import {
  type LivingRegionsState, LR_CONTRACT_SECTORS, LR_MOM_RANK, LR_MOMENTUM_LABEL, LR_NEED_CAPACITY, LR_NEED_CONTRACTS, LR_NEED_LABEL, LR_PROJECT_PROFILE,
  LR_SEV_RANK, type LRCapacity, type LRClaim, lrEventRegions, type LRInputs, lrPreviewProject, type LRSector, type LRSeverity,
} from './living-regions';
import { NATIONAL_PRIORITY_BY_ID, type NationalPriorityId } from './national-priorities';
import {
  V101_RELATIONSHIP_RELEVANCE_BOUND, V101_REWARD_AVOID, V101_REWARD_RELATIONSHIP, V101FundNowChooser, type V101FundPlan, v101FundRequestReachable,
  v101RewardText, v101TimeWordCap,
} from './world-layer-honesty';
// </imports>
// ============================================================================
// SECTION 20K: REGIONAL FACTIONS & STAKEHOLDERS 2.0
// ============================================================================
// Persistent institutions / industries / communities with region-specific INFLUENCE, actor-specific
// RELATIONSHIPS, dynamic priorities, concerns, goals, requests, commitments and coalitions.
// Factions never move, take turns or execute actions. They read Living Regions (canonical regional
// condition) and World Reaction events, and influence other systems only through requests, stances,
// relevance and bounded inputs. Standing, contracts, infrastructure, control and stability stay canonical.

export type RFFactionType = 'industry' | 'trade' | 'agriculture' | 'energy' | 'technology' | 'research' | 'infrastructure_authority' | 'labor' | 'environmental' | 'tourism' | 'community' | 'public_institution';
export type RFStance = 'strongly_supports' | 'supports' | 'conditional' | 'neutral' | 'concerned' | 'opposes';
export type RFInfluenceBand = 'minimal' | 'low' | 'moderate' | 'high' | 'dominant';
export type RFRelationshipBand = 'hostile' | 'unfriendly' | 'wary' | 'neutral' | 'positive' | 'strong' | 'trusted';
export type RFGoalType = 'build_infrastructure' | 'increase_specialization' | 'reduce_regional_risk' | 'support_contract' | 'oppose_project' | 'increase_stability' | 'expand_trade' | 'protect_resources' | 'increase_development' | 'limit_overdevelopment';
export type RFRequestType = 'fund_project' | 'complete_contract' | 'avoid_project' | 'assist_crisis';
export type RFConflictLevel = 'low' | 'moderate' | 'high' | 'critical';
export type RFDerivedKind = 'faction_influence_shift' | 'faction_relationship_changed_major' | 'faction_coalition_formed' | 'faction_request_issued' | 'faction_conflict_escalated';

export interface RFFactionDef {
  id: string; name: string; type: RFFactionType; homeRegions: string[]; description: string;
  supportedSectors: LRSector[]; opposedSectors: LRSector[];
  preferredInfrastructure: string[]; opposedInfrastructure: string[]; conditionalInfrastructure: string[];
  preferredContractTypes: string[]; resourceInterests: string[];
  /** Policy tags: automation_skeptic, automation_friendly, relief, growth, conservation, stability. */
  policyInterests: string[];
  /** Predefined but dormant until the world makes it relevant (never generated freely). */
  emergent?: { regionId: string; sectors: LRSector[]; threshold: number };
  aliases: string[];
  /** Existing contract `issuingFaction` strings this faction canonically represents. */
  legacyNames: string[];
}

/** Automation-heavy existing project types (a labour-relevant attribute of canonical infrastructure). */
export const RF_AUTOMATION_HEAVY = ['inland_rail_hub', 'subsea_cable_hub', 'tech_innovation_park', 'green_hydrogen_terminal', 'automated_port', 'data_center'];

export const RF_FACTION_DEFS: RFFactionDef[] = [
  { id: 'nsw_farmers_coop', name: 'NSW Farmers Co-Op', type: 'agriculture', homeRegions: ['NSW'], description: 'Producer co-operative representing grain, dairy and wine growers.', supportedSectors: ['agriculture', 'logistics'], opposedSectors: [], preferredInfrastructure: ['high_speed_rail', 'desalination_plant', 'hydro_expansion', 'water_pipeline'], opposedInfrastructure: [], conditionalInfrastructure: [], preferredContractTypes: ['agricultural_logistics', 'water_security'], resourceInterests: ['Wheat', 'Dairy', 'Wine', 'Wool'], policyInterests: ['relief'], aliases: ['farmers co-op', 'farmers coop', 'farmers', 'co-op'], legacyNames: ['NSW Farmers Co-Op'] },
  { id: 'sa_clean_energy_council', name: 'SA Clean Energy Council', type: 'energy', homeRegions: ['SA'], description: 'Renewable developers and grid operators pushing the energy transition.', supportedSectors: ['renewables', 'energy'], opposedSectors: [], preferredInfrastructure: ['green_hydrogen_terminal', 'offshore_wind_farm', 'hydro_expansion', 'renewable_grid'], opposedInfrastructure: [], conditionalInfrastructure: [], preferredContractTypes: ['renewable_energy_grid'], resourceInterests: [], policyInterests: ['growth'], aliases: ['clean energy council', 'energy council', 'renewable council'], legacyNames: ['SA Clean Energy Council'] },
  { id: 'pilbara_mining_consortium', name: 'Pilbara Mining Consortium', type: 'industry', homeRegions: ['WA'], description: 'Major miners and exporters of iron ore, gold and gas.', supportedSectors: ['mining', 'trade', 'logistics'], opposedSectors: [], preferredInfrastructure: ['inland_rail_hub', 'green_hydrogen_terminal', 'freight_rail_upgrade', 'remote_logistics_base'], opposedInfrastructure: [], conditionalInfrastructure: [], preferredContractTypes: ['mining_tech_initiative', 'maritime_export_hub'], resourceInterests: ['Iron Ore', 'Gold', 'Natural Gas', 'Uranium', 'Coal'], policyInterests: ['growth', 'automation_friendly'], aliases: ['mining consortium', 'pilbara', 'miners'], legacyNames: ['Pilbara Mining Consortium'] },
  { id: 'qld_port_authority', name: 'Queensland Port Authority', type: 'infrastructure_authority', homeRegions: ['QLD'], description: 'Operates the ports and freight gateways that carry exports.', supportedSectors: ['trade', 'logistics'], opposedSectors: [], preferredInfrastructure: ['inland_rail_hub', 'high_speed_rail', 'subsea_cable_hub', 'automated_port', 'port_expansion'], opposedInfrastructure: [], conditionalInfrastructure: [], preferredContractTypes: ['maritime_export_hub', 'agricultural_logistics', 'freight_capacity', 'crisis_recovery'], resourceInterests: [], policyInterests: ['growth', 'automation_friendly'], aliases: ['port authority', 'ports'], legacyNames: ['Queensland Port Authority'] },
  { id: 'tas_wilderness_trust', name: 'Tasmanian Wilderness Trust', type: 'environmental', homeRegions: ['TAS'], description: 'Conservation trust protecting wilderness and controlling industrial footprint.', supportedSectors: ['tourism', 'renewables'], opposedSectors: ['mining', 'manufacturing'], preferredInfrastructure: ['offshore_wind_farm', 'tourism_precinct'], opposedInfrastructure: ['hydro_expansion', 'inland_rail_hub', 'data_center'], conditionalInfrastructure: ['green_hydrogen_terminal', 'desalination_plant'], preferredContractTypes: ['eco_tourism_network'], resourceInterests: ['Timber', 'Seafood'], policyInterests: ['conservation'], aliases: ['wilderness trust', 'environmental trust', 'environmentalists', 'greens'], legacyNames: ['Tasmanian Wilderness Trust'] },
  { id: 'csiro_ai_directorate', name: 'CSIRO AI Directorate', type: 'research', homeRegions: ['ACT'], description: 'National research directorate for AI and advanced technology.', supportedSectors: ['technology', 'research'], opposedSectors: [], preferredInfrastructure: ['tech_innovation_park', 'subsea_cable_hub', 'research_campus', 'data_center'], opposedInfrastructure: [], conditionalInfrastructure: [], preferredContractTypes: ['ai_research_center'], resourceInterests: ['Research Funds'], policyInterests: ['growth'], aliases: ['csiro', 'ai directorate', 'research directorate'], legacyNames: ['CSIRO AI Directorate'] },
  { id: 'vic_technology_council', name: 'Victoria Technology Council', type: 'technology', homeRegions: ['VIC'], description: 'Technology firms and advanced manufacturers based in Melbourne.', supportedSectors: ['technology', 'manufacturing', 'research'], opposedSectors: [], preferredInfrastructure: ['tech_innovation_park', 'subsea_cable_hub', 'high_speed_rail', 'data_center', 'advanced_manufacturing'], opposedInfrastructure: [], conditionalInfrastructure: [], preferredContractTypes: ['ai_research_center', 'mining_tech_initiative', 'manufacturing_modernization'], resourceInterests: [], policyInterests: ['growth', 'automation_friendly'], aliases: ['technology council', 'tech council', 'victoria technology council'], legacyNames: [] },
  { id: 'regional_labor_coalition', name: 'Regional Labor Coalition', type: 'labor', homeRegions: ['QLD', 'WA'], description: 'Unions and worker groups focused on regional employment.', supportedSectors: ['manufacturing', 'logistics', 'agriculture'], opposedSectors: [], preferredInfrastructure: ['high_speed_rail', 'desalination_plant', 'port_expansion', 'advanced_manufacturing'], opposedInfrastructure: ['automated_port'], conditionalInfrastructure: [], preferredContractTypes: ['agricultural_logistics', 'defense_logistics_hub', 'freight_capacity'], resourceInterests: [], policyInterests: ['automation_skeptic', 'stability'], aliases: ['labor coalition', 'labour coalition', 'union', 'unions', 'labor', 'labour', 'workers'], legacyNames: [] },
  { id: 'national_tourism_council', name: 'National Tourism Council', type: 'tourism', homeRegions: ['QLD', 'TAS'], description: 'Tourism operators protecting reefs, parks and visitor economies.', supportedSectors: ['tourism'], opposedSectors: ['mining', 'manufacturing'], preferredInfrastructure: ['high_speed_rail', 'offshore_wind_farm', 'tourism_precinct'], opposedInfrastructure: [], conditionalInfrastructure: ['inland_rail_hub'], preferredContractTypes: ['eco_tourism_network', 'tourism_development'], resourceInterests: ['Coral', 'Aboriginal Art'], policyInterests: ['conservation'], aliases: ['tourism council', 'tourism operators', 'tourism'], legacyNames: [] },
  { id: 'nt_community_council', name: 'Top End Community Council', type: 'community', homeRegions: ['NT'], description: 'Remote communities and land councils of the Northern Territory.', supportedSectors: ['tourism', 'agriculture'], opposedSectors: [], preferredInfrastructure: ['desalination_plant', 'subsea_cable_hub', 'remote_logistics_base', 'water_pipeline'], opposedInfrastructure: [], conditionalInfrastructure: ['inland_rail_hub'], preferredContractTypes: ['disaster_relief_supply', 'eco_tourism_network'], resourceInterests: ['Aboriginal Art', 'Crocodile Leather'], policyInterests: ['relief', 'stability'], aliases: ['community council', 'top end council', 'land council', 'communities'], legacyNames: [] },
  { id: 'federal_infrastructure_office', name: 'Federal Infrastructure Office', type: 'public_institution', homeRegions: ['ACT'], description: 'Federal agency coordinating national infrastructure and emergency response.', supportedSectors: ['infrastructure', 'logistics', 'defense'], opposedSectors: [], preferredInfrastructure: ['high_speed_rail', 'desalination_plant', 'inland_rail_hub', 'renewable_grid', 'research_campus', 'port_expansion'], opposedInfrastructure: [], conditionalInfrastructure: [], preferredContractTypes: ['defense_logistics_hub', 'disaster_relief_supply', 'water_security', 'crisis_recovery'], resourceInterests: ['Government Grants'], policyInterests: ['relief', 'stability'], aliases: ['infrastructure office', 'federal office', 'federal infrastructure'], legacyNames: [] },
  { id: 'tas_innovation_network', name: 'Tasmanian Innovation Network', type: 'research', homeRegions: ['TAS'], description: 'Start-ups and university labs — active once Tasmania develops a technology base.', supportedSectors: ['technology', 'research'], opposedSectors: [], preferredInfrastructure: ['subsea_cable_hub', 'tech_innovation_park'], opposedInfrastructure: [], conditionalInfrastructure: [], preferredContractTypes: ['ai_research_center'], resourceInterests: [], policyInterests: ['growth'], emergent: { regionId: 'TAS', sectors: ['technology', 'research'], threshold: 22 }, aliases: ['innovation network', 'tasmanian innovation'], legacyNames: [] }
];
export const RF_DEF_BY_ID: Record<string, RFFactionDef> = Object.fromEntries(RF_FACTION_DEFS.map(d => [d.id, d]));

/** Canonical resolver: an existing contract's issuer string → faction id (no parallel string system). */
export function resolveFactionIdFromIssuer(issuer: string | null | undefined): string | null {
  if (!issuer) return null;
  const s = String(issuer).trim().toLowerCase();
  const d = RF_FACTION_DEFS.find(f => f.legacyNames.some(n => n.toLowerCase() === s) || f.name.toLowerCase() === s || f.id === s);
  return d ? d.id : null;
}

export interface RFRelationship { value: number; reliability: number; history: RFHistoryEntry[] }
export interface RFHistoryEntry { turn: number; actorId: string; delta: number; text: string; sourceEventId: string | null; public: boolean }
export interface RFPriority { id: string; label: string; goalType: RFGoalType; regionId: string; targetId: string | null; score: number; cause: string }
export interface RFConcern { id: string; label: string; severity: LRSeverity; regionId: string; cause: string }
export interface FactionGoal { id: string; type: RFGoalType; regionId: string; targetId: string | null; label: string; sinceTurn: number; status: 'active' | 'achieved' | 'abandoned' }
export interface FactionRequest {
  id: string; factionId: string; type: RFRequestType; regionId: string; targetId: string; title: string; why: string; reward: string;
  issuedTurn: number; deadlineTurn: number; urgency: 'normal' | 'urgent'; status: 'open' | 'fulfilled' | 'expired' | 'withdrawn';
  fulfilledBy: string | null; resolvedTurn: number | null; coalitionId: string | null; contributionsAtIssue: Record<string, number>;
}
/** Uses Diplomacy 2.0's compliance vocabulary; execution is always a canonical game action. */
export interface FactionCommitment { id: string; requestId: string; factionId: string; actorId: string; promise: string; factionPromise: string; createdTurn: number; dueTurn: number; compliance: DNCompliance }
export interface FactionCoalition { id: string; memberIds: string[]; regionId: string; kind: 'support' | 'opposition'; targetId: string; goal: string; formedTurn: number; status: 'active' | 'dissolved'; dissolvedTurn: number | null; reason: string | null; misalignedRounds: number }
export interface RegionalFaction {
  id: string; status: 'active' | 'dormant';
  activeRegions: string[];
  influenceByRegion: Record<string, number>;
  relationshipsByActor: Record<string, RFRelationship>;
  priorities: RFPriority[];
  concerns: RFConcern[];
  currentGoals: FactionGoal[];
  coalitionIds: string[];
  contractsCompletedByRegion: Record<string, number>;
  lastRequestTurn: number | null;
  recentHistory: Array<{ turn: number; text: string; sourceEventId: string | null }>;
  revision: number;
}
export interface RFDerivedEvent { id: string; turn: number; kind: RFDerivedKind; regionId: string; factionId: string; actorId: string | null; text: string; significance: 'meaningful' | 'major'; causedByEventId: string | null; rootEventId: string | null; reactionDepth: number; public: boolean; evidence: string[] }
export interface RFDiagnostics { eventsApplied: number; eventsIgnored: number; rounds: number; requestsIssued: number; requestsFulfilled: number; requestsExpired: number; coalitionsFormed: number; coalitionsDissolved: number; derivedEmitted: number; lastMs: number }
export interface RegionalFactionsState {
  version: 1; revision: number; initializedTurn: number | null; lastRound: number | null;
  factions: Record<string, RegionalFaction>;
  requests: FactionRequest[];
  commitments: FactionCommitment[];
  coalitions: FactionCoalition[];
  conflictByRegion: Record<string, RFConflictLevel>;
  /** Player preferences from natural-language commands (focus / avoid). Never auto-executed. */
  preferences: { focus: string[]; avoid: string[] };
  /** Consequential stakeholder decisions (dilemma choices) — for debrief/history only. */
  decisions: Array<{ turn: number; actorId: string; regionId: string; label: string; winners: string[]; losers: string[] }>;
  derived: RFDerivedEvent[];
  diagnostics: RFDiagnostics;
}

/** Compact inputs: Living Regions (canonical regional condition) + provenance the factions need. */
export interface RFInputs {
  turn: number;
  fogOfWar: boolean;
  lr: LRInputs;
  regions: LivingRegionsState;
  actors: Array<{ id: string; name: string; teamId: string | null; isHuman: boolean }>;
  /** Who funded each project (canonical provenance recorded by the investment action). */
  contributions: Record<string, Record<string, number>>;
  /** contract id → canonical faction id (from the contract's issuer). */
  contractIssuers: Record<string, string | null>;
  /** V10.1 (SECTION 20BI): true in a V10.1 match (its requests must be ones the human could meet; reward text and contract relevance follow). */
  v101Rules?: boolean;
  /** V10.1 (SECTION 20BI): the most cash any human actor holds, which decides whether a "finish this project" request is within reach. */
  humanCash?: number;
  /** V10.1 (SECTION 20BI): "day" in a V10.0+ one-on-one match (the HUD counts days), else "round". */
  timeWord?: 'day' | 'round';
}

export const RF_LIMITS = { factionHistory: 8, relationshipHistory: 6, requestsPerRegion: 2, openRequests: 6, requestsKept: 16, commitments: 8, coalitions: 4, coalitionsKept: 8, decisions: 10, derived: 24, priorities: 3, concerns: 2, goals: 2, factionsPerRegionView: 5 };
const RF_INF_LABEL: Record<RFInfluenceBand, string> = { minimal: 'Minimal', low: 'Low', moderate: 'Moderate', high: 'High', dominant: 'Dominant' };
export const RF_REL_LABEL: Record<RFRelationshipBand, string> = { hostile: 'Hostile', unfriendly: 'Unfriendly', wary: 'Wary', neutral: 'Neutral', positive: 'Positive', strong: 'Strong', trusted: 'Trusted' };
export const RF_STANCE_LABEL: Record<RFStance, string> = { strongly_supports: 'Strongly supports', supports: 'Supports', conditional: 'Supports conditionally', neutral: 'Neutral', concerned: 'Concerned', opposes: 'Opposes' };
const rfClamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const rfR = (v: number) => Math.round(v * 10) / 10;
function rfHash(v: unknown): string { const raw = JSON.stringify(v); let h = 2166136261; for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }

export function rfInfluenceBand(v: number, prev?: RFInfluenceBand): RFInfluenceBand {
  const cuts: Array<[RFInfluenceBand, number]> = [['minimal', 0], ['low', 15], ['moderate', 30], ['high', 50], ['dominant', 70]];
  let raw: RFInfluenceBand = 'minimal'; cuts.forEach(([b, lo]) => { if (v >= lo) raw = b; });
  if (!prev || prev === raw) return raw;
  const idx = (b: RFInfluenceBand) => cuts.findIndex(x => x[0] === b);
  return idx(raw) > idx(prev) ? (v >= cuts[idx(raw)][1] + 2 ? raw : prev) : (v < cuts[idx(prev)][1] - 3 ? raw : prev);
}
export function rfRelationshipBand(v: number): RFRelationshipBand { return v <= -60 ? 'hostile' : v <= -30 ? 'unfriendly' : v < -10 ? 'wary' : v < 15 ? 'neutral' : v < 40 ? 'positive' : v < 70 ? 'strong' : 'trusted'; }
export const rfInfluenceLabel = (v: number) => RF_INF_LABEL[rfInfluenceBand(v)];
export const rfRelationshipLabel = (v: number) => RF_REL_LABEL[rfRelationshipBand(v)];

// ---- Stances on canonical infrastructure ------------------------------------------------------------

/** A faction's stance on an EXISTING project type in a region (from its definition + regional condition). */
export function rfProjectStance(def: RFFactionDef, projectType: string, regionId: string, regions?: LivingRegionsState | null): RFStance {
  if (def.opposedInfrastructure.includes(projectType)) return 'opposes';
  if (def.policyInterests.includes('automation_skeptic') && RF_AUTOMATION_HEAVY.includes(projectType)) return 'opposes';
  if (def.preferredInfrastructure.includes(projectType)) {
    const need = regions?.regions[regionId]?.needs.find(n => n.status === 'open' && (LR_PROJECT_PROFILE[projectType]?.capacity[LR_NEED_CAPACITY[n.category] as keyof LRCapacity] || 0) > 0);
    return need && LR_SEV_RANK[need.severity] >= 3 ? 'strongly_supports' : 'supports';
  }
  if (def.conditionalInfrastructure.includes(projectType)) return 'conditional';
  const prof = LR_PROJECT_PROFILE[projectType];
  if (prof && def.opposedSectors.some(s => prof.sectors.includes(s))) return 'concerned';
  if (prof && def.supportedSectors.some(s => prof.sectors.includes(s))) return 'supports';
  return 'neutral';
}
export const RF_STANCE_WEIGHT: Record<RFStance, number> = { strongly_supports: 14, supports: 9, conditional: 3, neutral: 0, concerned: -4, opposes: -10 };

// ---- Construction / migration -----------------------------------------------------------------------

function rfBlank(def: RFFactionDef): RegionalFaction {
  return { id: def.id, status: def.emergent ? 'dormant' : 'active', activeRegions: def.emergent ? [] : [...def.homeRegions], influenceByRegion: {}, relationshipsByActor: {}, priorities: [], concerns: [], currentGoals: [], coalitionIds: [], contractsCompletedByRegion: {}, lastRequestTurn: null, recentHistory: [], revision: 0 };
}
export function createEmptyRegionalFactionsState(): RegionalFactionsState {
  return { version: 1, revision: 0, initializedTurn: null, lastRound: null, factions: {}, requests: [], commitments: [], coalitions: [], conflictByRegion: {}, preferences: { focus: [], avoid: [] }, decisions: [], derived: [], diagnostics: { eventsApplied: 0, eventsIgnored: 0, rounds: 0, requestsIssued: 0, requestsFulfilled: 0, requestsExpired: 0, coalitionsFormed: 0, coalitionsDissolved: 0, derivedEmitted: 0, lastMs: 0 } };
}

/**
 * Old saves / new matches: initialise from Living Regions, existing contracts, standing and infrastructure.
 * Relationships seed ONLY from canonical standing in home regions (no invented interaction history).
 */
export function initializeRegionalFactions(s: RFInputs): RegionalFactionsState {
  const st = createEmptyRegionalFactionsState();
  st.initializedTurn = s.turn; st.lastRound = s.turn;
  RF_FACTION_DEFS.forEach(def => {
    const f = rfBlank(def);
    s.lr.contracts.filter(c => /complet/.test(c.status) && s.contractIssuers[c.id] === def.id && c.regionId).forEach(c => { f.contractsCompletedByRegion[c.regionId!] = (f.contractsCompletedByRegion[c.regionId!] || 0) + 1; });
    st.factions[def.id] = f;
  });
  Object.keys(st.factions).forEach(id => {
    const def = RF_DEF_BY_ID[id];
    let f = rfUpdateActivation(st.factions[id], def, s);
    f.activeRegions.forEach(code => { f.influenceByRegion[code] = Math.round(rfInfluenceTarget(def, f, code, s, st)); });
    s.actors.forEach(a => {
      const standing = Math.max(0, ...def.homeRegions.map(h => s.lr.standing[a.id]?.[h] || 0));
      if (standing) f.relationshipsByActor[a.id] = { value: Math.round(rfClamp(standing * 0.3, -30, 30)), reliability: 50, history: [] };
    });
    f = rfUpdateAgenda(f, def, s, st);
    st.factions[id] = f;
  });
  st.conflictByRegion = rfConflictLevels(st, s);
  return st;
}

/** Contextual activation: home regions always; other regions once a supported sector is established there. */
function rfUpdateActivation(fIn: RegionalFaction, def: RFFactionDef, s: RFInputs): RegionalFaction {
  const f = { ...fIn };
  if (def.emergent) {
    const reg = s.regions.regions[def.emergent.regionId];
    const on = Boolean(reg && def.emergent.sectors.some(sc => (reg.sectors[sc] || 0) >= def.emergent!.threshold));
    if (on && f.status === 'dormant') { f.status = 'active'; f.activeRegions = [def.emergent.regionId]; f.recentHistory = [...f.recentHistory, { turn: s.turn, text: `${def.name} became active as ${reg!.name}'s ${def.emergent.sectors[0]} base grew.`, sourceEventId: null }].slice(-RF_LIMITS.factionHistory); }
    if (f.status === 'dormant') return f;
  }
  const extra = Object.values(s.regions.regions).filter(r => !def.homeRegions.includes(r.regionId) && (def.supportedSectors.some(sc => (r.sectors[sc] || 0) >= 35) || (def.policyInterests.includes('relief') && r.conditions.some(c => c.kind === 'crisis_active'))))
    .sort((a, b) => Math.max(...def.supportedSectors.map(sc => b.sectors[sc] || 0)) - Math.max(...def.supportedSectors.map(sc => a.sectors[sc] || 0)) || a.regionId.localeCompare(b.regionId)).slice(0, 3).map(r => r.regionId);
  const home = def.emergent ? f.activeRegions.filter(r => r === def.emergent!.regionId) : def.homeRegions;
  f.activeRegions = Array.from(new Set([...home, ...extra, ...Object.keys(f.influenceByRegion).filter(r => (f.influenceByRegion[r] || 0) >= 10)]));
  return f;
}

/** Influence target from REAL conditions (sector strength, contracts, infrastructure, crises, momentum, coalitions). */
export function rfInfluenceTarget(def: RFFactionDef, f: RegionalFaction, code: string, s: RFInputs, st: RegionalFactionsState): number {
  const reg = s.regions.regions[code];
  if (!reg) return 0;
  // Home institutions start with a real (moderate) presence; elsewhere they must earn relevance.
  const home = (def.emergent ? def.emergent.regionId === code : def.homeRegions.includes(code)) ? 31 : 6;
  const align = Math.max(0, ...def.supportedSectors.map(sc => reg.sectors[sc] || 0)) * 0.45;
  const drag = Math.max(0, ...def.opposedSectors.map(sc => reg.sectors[sc] || 0)) * 0.1;
  const infra = Math.min(15, s.lr.projects.filter(p => p.regionId === code && /^(active|upgraded|complet)/.test(p.status) && def.preferredInfrastructure.includes(p.projectType)).length * 6);
  const contracts = Math.min(12, (f.contractsCompletedByRegion[code] || 0) * 4);
  const crisis = def.policyInterests.includes('relief') && reg.conditions.some(c => c.kind === 'crisis_active' || c.kind === 'post_crisis_recovery') ? 12 : 0;
  const stab = def.policyInterests.includes('stability') && reg.stability.value !== null && reg.stability.value < 45 ? 6 : 0;
  const primaryAligned = reg.specializations.primary && def.supportedSectors.includes(reg.specializations.primary);
  const momentum = primaryAligned ? (LR_MOM_RANK[reg.momentum.band] >= 3 ? 5 : LR_MOM_RANK[reg.momentum.band] <= 1 ? -5 : 0) : 0;
  // Resource interests amplify/dampen with the market (no faction-side prices).
  const res = def.resourceInterests.filter(x => s.lr.basePrices[x] && s.lr.regions.find(r => r.code === code)?.resources.includes(x));
  const market = res.length ? rfClamp(res.reduce((a, x) => a + ((s.lr.prices[x] ?? s.lr.basePrices[x]) / s.lr.basePrices[x] - 1), 0) / res.length * 20, -5, 5) : 0;
  // Coalition membership: bounded, not summed across members.
  const coalition = st.coalitions.some(c => c.status === 'active' && c.regionId === code && c.memberIds.includes(def.id)) ? 5 : 0;
  // Actor support (completed contracts / projects) raises relevance a little.
  const support = Math.min(5, Object.values(f.relationshipsByActor).filter(r => r.value >= 40).length * 2.5);
  return rfClamp(home + align - drag + infra + contracts + crisis + stab + momentum + market + coalition + support, 0, 100);
}

// ---- Priorities, concerns, goals (identity + Living Regions + World Reaction) -------------------------

function rfUpdateAgenda(fIn: RegionalFaction, def: RFFactionDef, s: RFInputs, st: RegionalFactionsState): RegionalFaction {
  const f = { ...fIn };
  if (f.status === 'dormant') { f.priorities = []; f.concerns = []; f.currentGoals = f.currentGoals.map(g => ({ ...g, status: g.status === 'active' ? 'abandoned' as const : g.status })); return f; }
  const pri: RFPriority[] = []; const conc: RFConcern[] = [];
  f.activeRegions.forEach(code => {
    const reg = s.regions.regions[code];
    if (!reg) return;
    const inf = (f.influenceByRegion[code] || 0) / 100;
    const openNeeds = reg.needs.filter(n => n.status === 'open');
    // Infrastructure the faction prefers that answers an actual regional need.
    s.lr.projects.filter(p => p.regionId === code && (p.status === 'unlocked' || p.status === 'under_construction') && def.preferredInfrastructure.includes(p.projectType)).forEach(p => {
      const need = openNeeds.find(n => (LR_PROJECT_PROFILE[p.projectType]?.capacity[LR_NEED_CAPACITY[n.category] as keyof LRCapacity] || 0) > 0);
      if (need) pri.push({ id: `pri_${def.id}_${p.id}`, label: `${need.category === 'transport' ? 'Increase freight capacity' : need.category === 'energy' ? 'Expand energy capacity' : need.category === 'water' ? 'Secure water supply' : need.category === 'technology' ? 'Build digital capacity' : 'Close the infrastructure gap'} in ${reg.name} (${p.title})`, goalType: 'build_infrastructure', regionId: code, targetId: p.id, score: 40 + LR_SEV_RANK[need.severity] * 12 + inf * 10, cause: need.reason });
    });
    // Preferred contract types that are open in the region.
    s.lr.contracts.filter(c => c.regionId === code && c.status === 'available' && def.preferredContractTypes.includes(c.contractType)).forEach(c => pri.push({ id: `pri_${def.id}_${c.id}`, label: `See "${c.title}" delivered`, goalType: 'support_contract', regionId: code, targetId: c.id, score: 30 + (s.contractIssuers[c.id] === def.id ? 12 : 0) + inf * 8, cause: `${reg.name} has an open ${c.contractType.replace(/_/g, ' ')} contract` }));
    // Crisis → relief first (World Reaction / crisis chains).
    if (def.policyInterests.includes('relief') && reg.conditions.some(c => c.kind === 'crisis_active')) pri.push({ id: `pri_${def.id}_relief_${code}`, label: `Crisis relief in ${reg.name}`, goalType: 'increase_stability', regionId: code, targetId: s.lr.contracts.find(c => c.regionId === code && c.contractType === 'disaster_relief_supply' && c.status === 'available')?.id || null, score: 90, cause: reg.conditions.find(c => c.kind === 'crisis_active')!.label });
    // Environmental / tourism: limit industrial footprint when opposed sectors grow.
    const opp = def.opposedSectors.find(sc => (reg.sectors[sc] || 0) >= 35);
    if (opp) { pri.push({ id: `pri_${def.id}_limit_${code}`, label: `Limit ${opp} expansion in ${reg.name}`, goalType: 'limit_overdevelopment', regionId: code, targetId: null, score: 35 + (LR_MOM_RANK[reg.momentum.band] >= 3 ? 15 : 0), cause: `${opp[0].toUpperCase()}${opp.slice(1)} activity is strong (${Math.round(reg.sectors[opp] || 0)})` }); conc.push({ id: `con_${def.id}_ind_${code}`, label: 'Industrial expansion', severity: LR_MOM_RANK[reg.momentum.band] >= 3 ? 'high' : 'moderate', regionId: code, cause: `${opp} is expanding in ${reg.name}` }); }
    // Labour: automation-heavy projects underway/planned in its regions.
    if (def.policyInterests.includes('automation_skeptic')) {
      const auto = s.lr.projects.find(p => p.regionId === code && RF_AUTOMATION_HEAVY.includes(p.projectType) && (p.status === 'under_construction' || /^(active|upgraded|complet)/.test(p.status)));
      if (auto) { pri.push({ id: `pri_${def.id}_jobs_${code}`, label: `Protect regional employment in ${reg.name}`, goalType: 'oppose_project', regionId: code, targetId: auto.id, score: 55, cause: `${auto.title} is automation-heavy` }); conc.push({ id: `con_${def.id}_auto_${code}`, label: 'Automation displacing workers', severity: auto.status === 'under_construction' ? 'high' : 'moderate', regionId: code, cause: `${auto.title} would reduce local jobs` }); }
    }
    // Market: resource interests under price pressure → profitability concern + diversification.
    const down = def.resourceInterests.find(x => s.lr.basePrices[x] && (s.lr.prices[x] ?? s.lr.basePrices[x]) / s.lr.basePrices[x] <= 0.88 && s.lr.regions.find(r => r.code === code)?.resources.includes(x));
    if (down) { conc.push({ id: `con_${def.id}_price_${code}`, label: 'Profitability', severity: 'high', regionId: code, cause: `${down} prices are well below normal` }); pri.push({ id: `pri_${def.id}_div_${code}`, label: `Cut costs and diversify in ${reg.name}`, goalType: 'reduce_regional_risk', regionId: code, targetId: null, score: 60, cause: `${down} price collapse` }); }
    // Logistics authorities: congestion when trade grows faster than transport.
    if ((def.supportedSectors.includes('trade') || def.supportedSectors.includes('logistics')) && openNeeds.some(n => n.category === 'transport' && LR_SEV_RANK[n.severity] >= 3)) conc.push({ id: `con_${def.id}_cong_${code}`, label: def.type === 'infrastructure_authority' ? 'Port congestion' : 'Freight bottleneck', severity: 'high', regionId: code, cause: 'Export growth exceeded logistics capacity' });
    if (def.supportedSectors.includes('agriculture') && openNeeds.some(n => n.category === 'water')) conc.push({ id: `con_${def.id}_water_${code}`, label: 'Water security', severity: 'moderate', regionId: code, cause: openNeeds.find(n => n.category === 'water')!.reason });
    if (def.policyInterests.includes('stability') && reg.stability.value !== null && reg.stability.value < 45) conc.push({ id: `con_${def.id}_stab_${code}`, label: 'Regional instability', severity: reg.stability.value < 35 ? 'high' : 'moderate', regionId: code, cause: `Stability is ${reg.stability.band}` });
    if (LR_MOM_RANK[reg.momentum.band] >= 3 && reg.specializations.primary && def.supportedSectors.includes(reg.specializations.primary)) pri.push({ id: `pri_${def.id}_grow_${code}`, label: `Protect ${reg.specializations.primary} growth in ${reg.name}`, goalType: 'expand_trade', regionId: code, targetId: null, score: 32 + inf * 10, cause: `${reg.name} is ${LR_MOMENTUM_LABEL[reg.momentum.band].toLowerCase()}` });
    if (def.supportedSectors.some(sc => (reg.sectors[sc] || 0) >= 15 && (reg.sectors[sc] || 0) < 42)) { const sc = def.supportedSectors.find(x => (reg.sectors[x] || 0) >= 15 && (reg.sectors[x] || 0) < 42)!; pri.push({ id: `pri_${def.id}_spec_${code}`, label: `Grow ${sc} in ${reg.name}`, goalType: 'increase_specialization', regionId: code, targetId: sc, score: 20 + inf * 10, cause: `${sc} is emerging but not yet established` }); }
  });
  f.priorities = pri.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).filter((p, i, arr) => arr.findIndex(x => x.id === p.id) === i).slice(0, RF_LIMITS.priorities).map(p => ({ ...p, score: Math.round(p.score) }));
  f.concerns = conc.sort((a, b) => LR_SEV_RANK[b.severity] - LR_SEV_RANK[a.severity] || a.id.localeCompare(b.id)).slice(0, RF_LIMITS.concerns);
  // Goals: the top two priorities with a concrete target; achieved when the target is delivered.
  const prevGoals = new Map(f.currentGoals.map(g => [g.id, g]));
  const goals: FactionGoal[] = f.priorities.slice(0, RF_LIMITS.goals).map(p => { const id = `goal_${p.id.slice(4)}`; return { id, type: p.goalType, regionId: p.regionId, targetId: p.targetId, label: p.label, sinceTurn: prevGoals.get(id)?.sinceTurn ?? s.turn, status: 'active' as const }; });
  const finished = f.currentGoals.filter(g => g.status === 'active' && !goals.some(x => x.id === g.id)).map(g => {
    const achieved = g.targetId ? Boolean(s.lr.projects.find(p => p.id === g.targetId && /^(active|upgraded|complet)/.test(p.status)) || s.lr.contracts.find(c => c.id === g.targetId && /complet/.test(c.status))) : false;
    return { ...g, status: achieved ? 'achieved' as const : 'abandoned' as const };
  });
  f.currentGoals = [...goals, ...finished].slice(0, RF_LIMITS.goals + 2);
  return f;
}

// ---- Relationships (actor-specific, evidence-based, bounded) -----------------------------------------

function rfAdjust(f: RegionalFaction, actorId: string, delta: number, text: string, turn: number, sourceEventId: string | null, isPublic: boolean): { f: RegionalFaction; before: number; after: number } {
  const cur = f.relationshipsByActor[actorId] || { value: 0, reliability: 50, history: [] };
  const d = rfClamp(Math.round(delta), -20, 20);
  const after = rfClamp(cur.value + d, -100, 100);
  const rel: RFRelationship = { value: after, reliability: cur.reliability, history: [...cur.history, { turn, actorId, delta: d, text: text.slice(0, 160), sourceEventId, public: isPublic }].slice(-RF_LIMITS.relationshipHistory) };
  return { f: { ...f, relationshipsByActor: { ...f.relationshipsByActor, [actorId]: rel } }, before: cur.value, after };
}

/** Share-based attribution from canonical project provenance (≥20% of the funding). */
function rfFunders(s: RFInputs, projectId: string, since?: Record<string, number>): string[] {
  const c = s.contributions[projectId] || {};
  const delta: Record<string, number> = {};
  Object.entries(c).forEach(([a, v]) => { delta[a] = Math.max(0, v - (since?.[a] || 0)); });
  const total = Object.values(delta).reduce((a, b) => a + b, 0);
  return total > 0 ? Object.entries(delta).filter(([, v]) => v / total >= 0.2).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([a]) => a) : [];
}

// ---- Coalitions & conflict ----------------------------------------------------------------------------

function rfConflictLevels(st: RegionalFactionsState, s: RFInputs): Record<string, RFConflictLevel> {
  const out: Record<string, RFConflictLevel> = {};
  Object.keys(s.regions.regions).sort().forEach(code => {
    const active = Object.values(st.factions).filter(f => f.status === 'active' && f.activeRegions.includes(code) && (f.influenceByRegion[code] || 0) >= 15);
    let score = 0;
    s.lr.projects.filter(p => p.regionId === code && (p.status === 'under_construction' || (/^(active|upgraded|complet)/.test(p.status) && p.completionTurn !== null && s.turn - (p.completionTurn || 0) <= 3))).forEach(p => {
      const stances = active.map(f => ({ w: (f.influenceByRegion[code] || 0) / 50, st: rfProjectStance(RF_DEF_BY_ID[f.id], p.projectType, code, s.regions) }));
      const pro = stances.filter(x => RF_STANCE_WEIGHT[x.st] > 0).reduce((a, x) => a + x.w, 0);
      const con = stances.filter(x => x.st === 'opposes').reduce((a, x) => a + x.w, 0);
      if (pro > 0 && con > 0) score += Math.min(pro, con) * 2 + (p.status === 'under_construction' ? 0.5 : 1);
    });
    const opp = st.coalitions.filter(c => c.status === 'active' && c.regionId === code && c.kind === 'opposition').length;
    score += opp;
    out[code] = score >= 3 ? 'critical' : score >= 2 ? 'high' : score >= 1 ? 'moderate' : 'low';
  });
  return out;
}

function rfUpdateCoalitions(st: RegionalFactionsState, s: RFInputs): { coalitions: FactionCoalition[]; formed: FactionCoalition[]; dissolved: FactionCoalition[] } {
  const turn = s.turn;
  const formed: FactionCoalition[] = []; const dissolved: FactionCoalition[] = [];
  // Dissolution: goal done, interests diverged (2 evaluations), member lost relevance, or crisis over.
  let coalitions = st.coalitions.map(c => {
    if (c.status !== 'active') return c;
    const done = Boolean(s.lr.projects.find(p => p.id === c.targetId && /^(active|upgraded|complet)/.test(p.status)) && c.kind === 'support') || Boolean(s.lr.contracts.find(x => x.id === c.targetId && /complet/.test(x.status)));
    const weak = c.memberIds.some(m => (st.factions[m]?.influenceByRegion[c.regionId] || 0) < 15 || st.factions[m]?.status === 'dormant');
    const aligned = c.memberIds.every(m => (st.factions[m]?.priorities || []).some(p => p.targetId === c.targetId || (c.kind === 'opposition' && p.goalType === 'oppose_project' && p.targetId === c.targetId) || (c.targetId.startsWith('relief_') && p.goalType === 'increase_stability' && p.regionId === c.regionId)));
    const mis = aligned ? 0 : c.misalignedRounds + 1;
    const reason = done ? 'goal completed' : weak ? 'a member lost relevance' : mis >= 2 ? 'interests diverged' : null;
    if (reason) { const d = { ...c, status: 'dissolved' as const, dissolvedTurn: turn, reason }; dissolved.push(d); return d; }
    return { ...c, misalignedRounds: mis };
  });
  // Formation: two active factions with the same concrete target in a region and ≥ moderate influence.
  const active = Object.values(st.factions).filter(f => f.status === 'active');
  const byTarget = new Map<string, Array<{ f: RegionalFaction; p: RFPriority }>>();
  active.forEach(f => f.priorities.forEach(p => {
    if (!p.targetId || (f.influenceByRegion[p.regionId] || 0) < 30) return;
    const key = `${p.regionId}|${p.goalType === 'oppose_project' ? 'opp' : p.goalType === 'increase_stability' ? 'relief' : 'sup'}|${p.goalType === 'increase_stability' ? `relief_${p.regionId}` : p.targetId}`;
    byTarget.set(key, [...(byTarget.get(key) || []), { f, p }]);
  }));
  Array.from(byTarget.entries()).sort((a, b) => a[0].localeCompare(b[0])).forEach(([key, list]) => {
    if (list.length < 2) return;
    const [regionId, kindKey, targetId] = key.split('|');
    const members = list.map(x => x.f.id).sort().slice(0, 3);
    if (coalitions.some(c => c.status === 'active' && c.regionId === regionId && c.targetId === targetId)) return;
    if (coalitions.filter(c => c.status === 'active').length >= RF_LIMITS.coalitions) return;
    const title = s.lr.projects.find(p => p.id === targetId)?.title || s.lr.contracts.find(c => c.id === targetId)?.title || 'crisis relief';
    const c: FactionCoalition = { id: `coal_${rfHash([key, members])}`, memberIds: members, regionId, kind: kindKey === 'opp' ? 'opposition' : 'support', targetId, goal: kindKey === 'opp' ? `Resist ${title}` : kindKey === 'relief' ? `Coordinate crisis relief in ${s.regions.regions[regionId]?.name || regionId}` : `Deliver ${title}`, formedTurn: turn, status: 'active', dissolvedTurn: null, reason: null, misalignedRounds: 0 };
    coalitions = [...coalitions, c]; formed.push(c);
  });
  // Opposition coalitions also form from shared opposition to an active/planned project in a region.
  s.lr.projects.filter(p => p.status === 'under_construction' && p.regionId).forEach(p => {
    const opp = active.filter(f => f.activeRegions.includes(p.regionId!) && (f.influenceByRegion[p.regionId!] || 0) >= 30 && rfProjectStance(RF_DEF_BY_ID[f.id], p.projectType, p.regionId!, s.regions) === 'opposes').map(f => f.id).sort();
    if (opp.length < 2 || coalitions.some(c => c.status === 'active' && c.targetId === p.id && c.kind === 'opposition')) return;
    if (coalitions.filter(c => c.status === 'active').length >= RF_LIMITS.coalitions) return;
    const c: FactionCoalition = { id: `coal_${rfHash(['opp', p.id, opp])}`, memberIds: opp.slice(0, 3), regionId: p.regionId!, kind: 'opposition', targetId: p.id, goal: `Resist ${p.title}`, formedTurn: turn, status: 'active', dissolvedTurn: null, reason: null, misalignedRounds: 0 };
    coalitions = [...coalitions, c]; formed.push(c);
  });
  const keep = [...coalitions.filter(c => c.status === 'active'), ...coalitions.filter(c => c.status === 'dissolved').slice(-(RF_LIMITS.coalitionsKept - RF_LIMITS.coalitions))];
  return { coalitions: keep, formed, dissolved };
}

// ---- Requests: generation, lifecycle, commitments ------------------------------------------------------

export function rfRequestFor(def: RFFactionDef, f: RegionalFaction, g: FactionGoal, s: RFInputs, st: RegionalFactionsState): FactionRequest | null {
  const reg = s.regions.regions[g.regionId];
  if (!reg || !g.targetId) return null;
  const inf = f.influenceByRegion[g.regionId] || 0;
  const coalition = st.coalitions.find(c => c.status === 'active' && c.targetId === g.targetId && c.memberIds.includes(def.id)) || null;
  // Leverage: influential factions ask more and offer less; smaller ones are more generous.
  // V10.1 (SECTION 20BI): the reward says what a fulfilled request really does (relationship +12 with that group, nothing else); "standing opportunities" and "future contract relevance" were promises no rule kept.
  const reward = V101_REWARD_RELATIONSHIP;
  const base = { factionId: def.id, regionId: g.regionId, issuedTurn: s.turn, status: 'open' as const, fulfilledBy: null, resolvedTurn: null, coalitionId: coalition?.id || null };
  if (g.type === 'build_infrastructure') {
    const p = s.lr.projects.find(x => x.id === g.targetId && (x.status === 'unlocked' || x.status === 'under_construction'));
    const need = reg.needs.find(n => n.status === 'open' && (LR_PROJECT_PROFILE[p?.projectType || '']?.capacity[LR_NEED_CAPACITY[n.category] as keyof LRCapacity] || 0) > 0);
    if (!p || !need || LR_SEV_RANK[need.severity] < 3) return null;
    // V10.1 (SECTION 20BI): a V10.1 match's factions only ask for a project the human could pay for (what is left is within twice the cash in hand); the old request was unwinnable ($60k-$220k against $1k-$1.5k opening cash, a 3-4 day deadline).
    if (s.v101Rules && !v101FundRequestReachable(p.remainingCost, s.humanCash ?? 0)) return null;
    const urgent = need.severity === 'critical';
    return { ...base, id: `req_${def.id}_${p.id}_${s.turn}`, type: 'fund_project', targetId: p.id, title: `Complete ${p.title}`, why: `${need.reason}.`, reward, deadlineTurn: s.turn + (urgent ? 3 : 4), urgency: urgent ? 'urgent' : 'normal', contributionsAtIssue: { ...(s.contributions[p.id] || {}) } };
  }
  if (g.type === 'support_contract') {
    const c = s.lr.contracts.find(x => x.id === g.targetId && x.status === 'available');
    // Urgency, not routine: the region must actually need this kind of work (or be growing on it).
    const needed = reg.needs.some(n => n.status === 'open' && LR_SEV_RANK[n.severity] >= 2 && (LR_NEED_CONTRACTS[n.category] || []).includes(c?.contractType || '')) || (LR_MOM_RANK[reg.momentum.band] >= 3 && (LR_CONTRACT_SECTORS[c?.contractType || ''] || []).some(sc => reg.specializations.primary === sc || reg.specializations.secondary === sc));
    if (!c || inf < 40 || !needed) return null;
    return { ...base, id: `req_${def.id}_${c.id}_${s.turn}`, type: 'complete_contract', targetId: c.id, title: `Complete "${c.title}"`, why: `${def.name} wants this ${c.contractType.replace(/_/g, ' ')} work delivered in ${reg.name}.`, reward, deadlineTurn: s.turn + 5, urgency: 'normal', contributionsAtIssue: {} };
  }
  if (g.type === 'increase_stability' && g.targetId) {
    const c = s.lr.contracts.find(x => x.id === g.targetId && x.status === 'available');
    if (!c) return null;
    return { ...base, id: `req_${def.id}_${c.id}_${s.turn}`, type: 'assist_crisis', targetId: c.id, title: `Deliver crisis relief: "${c.title}"`, why: `${reg.conditions.find(x => x.kind === 'crisis_active')?.label || 'A crisis'} is hitting ${reg.name}.`, reward: V101_REWARD_RELATIONSHIP, /* V10.1 (SECTION 20BI): honest reward text */ deadlineTurn: s.turn + 3, urgency: 'urgent', contributionsAtIssue: {} };
  }
  if (g.type === 'oppose_project' && g.targetId) {
    const p = s.lr.projects.find(x => x.id === g.targetId && x.status === 'under_construction');
    if (!p || inf < 30) return null;
    return { ...base, id: `req_${def.id}_avoid_${p.id}_${s.turn}`, type: 'avoid_project', targetId: p.id, title: `Don't fund ${p.title}`, why: `${def.name} opposes it: ${def.policyInterests.includes('automation_skeptic') ? 'it is automation-heavy and threatens local jobs' : 'it conflicts with its priorities'}.`, reward: V101_REWARD_AVOID, /* V10.1 (SECTION 20BI): honest reward text */ deadlineTurn: s.turn + 4, urgency: 'normal', contributionsAtIssue: { ...(s.contributions[p.id] || {}) } };
  }
  return null;
}

// ---- World Reaction input → faction change ---------------------------------------------------------------

const RF_SKIP_KINDS = new Set<string>(['faction_influence_shift', 'faction_relationship_changed_major', 'faction_coalition_formed', 'faction_request_issued', 'faction_conflict_escalated']);

/** Only factions active in the event's region(s) with an interest in its domain evaluate it (attention budget). */
function rfAttentive(def: RFFactionDef, f: RegionalFaction, e: StrategicWorldEvent, codes: string[], s: RFInputs): boolean {
  if (f.status !== 'active' || !codes.some(c => f.activeRegions.includes(c))) return false;
  if (e.kind === 'contract_completed' || e.kind === 'contract_failed') { const c = s.lr.contracts.find(x => x.id === e.subjectId); return Boolean(c && (s.contractIssuers[c.id] === def.id || def.preferredContractTypes.includes(c.contractType) || def.opposedSectors.some(sc => (LR_CONTRACT_SECTORS[c.contractType] || []).includes(sc)))); }
  if (e.kind.startsWith('project_')) { const p = s.lr.projects.find(x => x.id === e.subjectId); return Boolean(p && rfProjectStance(def, p.projectType, p.regionId || '', s.regions) !== 'neutral'); }
  if (e.kind === 'market_shift_major') return def.resourceInterests.includes(e.subjectId);
  if (e.kind.startsWith('crisis_')) return def.policyInterests.includes('relief') || def.policyInterests.includes('stability') || def.supportedSectors.length > 0;
  return true; // regional shifts in its own regions
}

function rfDerive(d: Omit<RFDerivedEvent, 'id' | 'turn' | 'causedByEventId' | 'rootEventId' | 'reactionDepth'>, turn: number, cause: StrategicWorldEvent | null): RFDerivedEvent {
  return { ...d, id: `rfe_${turn}_${rfHash([d.kind, d.factionId, d.regionId, d.actorId, cause?.id || 'round'])}`, turn, causedByEventId: cause?.id || null, rootEventId: cause?.rootEventId || null, reactionDepth: cause ? cause.reactionDepth + 1 : 0 };
}

/** V10.7: a faction's OWN stance on a national priority, from its own preferences (owned by the faction system). */
export type RFPriorityStance = 'strong_support' | 'support' | 'conditional' | 'neutral';
export const RF_PRIORITY_STANCE_LABEL: Record<RFPriorityStance, string> = { strong_support: 'Strong support', support: 'Supports', conditional: 'Support with conditions', neutral: 'Neutral' };
export function rfNationalPriorityStance(def: RFFactionDef, pid: NationalPriorityId): RFPriorityStance {
  const p = NATIONAL_PRIORITY_BY_ID[pid]; if (!p) return 'neutral';
  const pref = p.projectTypes.filter(t => def.preferredInfrastructure.includes(t)).length; const opp = p.projectTypes.filter(t => def.opposedInfrastructure.includes(t)).length;
  const sect = p.industries.some(k => (def.supportedSectors as string[]).includes(k)) || p.themes.some(t => (def.supportedSectors as string[]).includes(t));
  if (pref && opp) return 'conditional';
  if (pref >= 1 && sect) return 'strong_support';
  if (pref || sect) return opp ? 'conditional' : 'support';
  return opp ? 'conditional' : 'neutral';
}
export function rfApplyWorldEvent(stateIn: RegionalFactionsState, e: StrategicWorldEvent, s: RFInputs): { state: RegionalFactionsState; derived: RFDerivedEvent[] } {
  if (RF_SKIP_KINDS.has(e.kind)) return { state: stateIn, derived: [] };
  const codes = lrEventRegions(e, s.lr);
  const st: RegionalFactionsState = { ...stateIn, factions: { ...stateIn.factions }, requests: stateIn.requests.map(r => ({ ...r })), commitments: stateIn.commitments.map(c => ({ ...c })), diagnostics: { ...stateIn.diagnostics } };
  const derived: RFDerivedEvent[] = [];
  const turn = s.turn;
  const attentive = RF_FACTION_DEFS.filter(def => st.factions[def.id] && rfAttentive(def, st.factions[def.id], e, codes, s));
  if (!attentive.length && !['project_completed', 'contract_completed', 'contract_failed'].includes(e.kind)) { st.diagnostics.eventsIgnored += 1; return { state: st, derived }; }
  const name = (a: string) => s.actors.find(x => x.id === a)?.name || a;
  const relChange = (fid: string, actorId: string, delta: number, text: string, isPublic: boolean) => {
    const r = rfAdjust(st.factions[fid], actorId, delta, text, turn, e.id, isPublic);
    st.factions[fid] = { ...r.f, revision: r.f.revision + 1 };
    const human = s.actors.find(a => a.id === actorId)?.isHuman;
    const crossed = rfRelationshipBand(r.before) !== rfRelationshipBand(r.after);
    if (Math.abs(r.after - r.before) >= 12 || (crossed && human)) derived.push(rfDerive({ kind: 'faction_relationship_changed_major', regionId: codes[0] || RF_DEF_BY_ID[fid].homeRegions[0], factionId: fid, actorId, text: `${RF_DEF_BY_ID[fid].name}'s view of ${name(actorId)} is now ${rfRelationshipLabel(r.after).toLowerCase()} (${text.replace(/\.$/, '')}).`, significance: Math.abs(r.after - r.before) >= 15 ? 'major' : 'meaningful', public: isPublic, evidence: [text] }, turn, e));
  };
  if (e.kind === 'contract_completed' || e.kind === 'contract_failed') {
    const c = s.lr.contracts.find(x => x.id === e.subjectId);
    const actor = e.actorId || c?.assignedActorId || null;
    if (c && actor) {
      const issuer = s.contractIssuers[c.id];
      const big = c.rewardMoney >= 80000 ? 1.25 : c.rewardMoney >= 40000 ? 1 : 0.75; // proportional to significance
      const ok = e.kind === 'contract_completed';
      if (issuer && st.factions[issuer]) {
        relChange(issuer, actor, ok ? 16 * big : -10 * big, ok ? `Completed "${c.title}"` : `Failed "${c.title}"`, true);
        if (ok && c.regionId) st.factions[issuer] = { ...st.factions[issuer], contractsCompletedByRegion: { ...st.factions[issuer].contractsCompletedByRegion, [c.regionId]: (st.factions[issuer].contractsCompletedByRegion[c.regionId] || 0) + 1 } };
      }
      if (ok) attentive.filter(d => d.id !== issuer).forEach(def => {
        const opposes = def.opposedSectors.some(sc => (LR_CONTRACT_SECTORS[c.contractType] || []).includes(sc));
        if (def.preferredContractTypes.includes(c.contractType)) relChange(def.id, actor, 5, `Delivered ${c.contractType.replace(/_/g, ' ')} work it values`, true);
        else if (opposes) relChange(def.id, actor, -4, `Backed ${c.contractType.replace(/_/g, ' ')} work it resists`, true);
        if (c.contractType === 'disaster_relief_supply' && def.policyInterests.includes('relief')) relChange(def.id, actor, 8, 'Helped during a crisis', true);
      });
    }
  }
  if (e.kind === 'project_completed') {
    const p = s.lr.projects.find(x => x.id === e.subjectId);
    if (p && p.regionId) {
      const funders = rfFunders(s, p.id);
      const pub = !s.fogOfWar; // who funded what is public only without fog
      RF_FACTION_DEFS.filter(def => st.factions[def.id]?.status === 'active' && st.factions[def.id].activeRegions.includes(p.regionId!)).forEach(def => {
        const stance = rfProjectStance(def, p.projectType, p.regionId!, s.regions);
        funders.forEach(a => {
          let w = RF_STANCE_WEIGHT[stance];
          // Hybrid compromise: an opposer is largely placated if the same actor delivered work it values here recently.
          if (w < 0 && (st.factions[def.id].relationshipsByActor[a]?.history || []).some(h => h.delta > 0 && turn - h.turn <= 4)) w = Math.round(w * 0.3);
          if (w) relChange(def.id, a, w, `${w > 0 ? 'Funded' : 'Pushed through'} ${p.title} (${RF_STANCE_LABEL[stance].toLowerCase()})`, pub);
        });
      });
    }
  }
  if (e.kind === 'megaproject_stage_completed' || e.kind === 'megaproject_completed') {
    // V10.3: modest, explicit program-level consequence — contributors gain/lose standing with factions that prefer/oppose the program's project types.
    const types = e.tags.filter(t => t.startsWith('ptype:')).map(t => t.slice(6)); const contributors = e.tags.filter(t => t.startsWith('contributor:')).map(t => t.slice(12));
    const w = e.kind === 'megaproject_completed' ? 6 : 3;
    attentive.forEach(def => {
      const pref = types.some(t => def.preferredInfrastructure.includes(t)), opp = types.some(t => def.opposedInfrastructure.includes(t));
      if (pref === opp) return;
      contributors.forEach(a => relChange(def.id, a, pref ? w : -Math.round(w * 0.7), `${pref ? 'Backed' : 'Pushed'} a national program (${e.strategicMeaning.slice(0, 60)})`, true));
    });
  }
  // Priorities / concerns respond to the regional change (Living Regions is read, never written).
  attentive.forEach(def => { st.factions[def.id] = rfUpdateAgenda(st.factions[def.id], def, s, st); });
  // Request lifecycle on canonical completions.
  st.requests = st.requests.map(r => {
    if (r.status !== 'open') return r;
    let by: string | null = null;
    if ((r.type === 'fund_project') && e.kind === 'project_completed' && e.subjectId === r.targetId) by = rfFunders(s, r.targetId, r.contributionsAtIssue)[0] || rfFunders(s, r.targetId)[0] || null;
    else if ((r.type === 'complete_contract' || r.type === 'assist_crisis') && e.kind === 'contract_completed' && e.subjectId === r.targetId) by = e.actorId || s.lr.contracts.find(c => c.id === r.targetId)?.assignedActorId || null;
    else if (r.type === 'avoid_project' && e.kind === 'project_completed' && e.subjectId === r.targetId) {
      // The project went ahead: committed actors who funded it broke their word.
      const funders = rfFunders(s, r.targetId, r.contributionsAtIssue);
      st.commitments.filter(c => c.requestId === r.id && c.compliance === 'pending' && funders.includes(c.actorId)).forEach(c => { c.compliance = 'violated'; relChange(r.factionId, c.actorId, -15, `Broke a promise: funded ${s.lr.projects.find(p => p.id === r.targetId)?.title || 'the project'}`, true); rfReliability(st, r.factionId, c.actorId, -20); });
      return { ...r, status: 'withdrawn' as const, resolvedTurn: turn };
    }
    if (!by && !(e.kind === 'project_completed' && e.subjectId === r.targetId) && !(e.kind === 'contract_completed' && e.subjectId === r.targetId)) return r;
    st.diagnostics.requestsFulfilled += 1;
    if (by) {
      relChange(r.factionId, by, 12, `Answered its request: ${r.title}`, !s.fogOfWar || r.type !== 'fund_project');
      st.commitments.filter(c => c.requestId === r.id && c.compliance === 'pending').forEach(c => { c.compliance = c.actorId === by ? 'completed' : 'expired'; if (c.actorId === by) rfReliability(st, r.factionId, by, 10); });
      if (r.coalitionId) st.coalitions.find(c => c.id === r.coalitionId)?.memberIds.filter(m => m !== r.factionId).forEach(m => relChange(m, by!, 5, `Delivered its coalition's goal: ${r.title}`, true));
      st.factions[r.factionId] = { ...st.factions[r.factionId], recentHistory: [...st.factions[r.factionId].recentHistory, { turn, text: `${name(by)} fulfilled: ${r.title}`, sourceEventId: e.id }].slice(-RF_LIMITS.factionHistory) };
    }
    return { ...r, status: 'fulfilled' as const, fulfilledBy: by, resolvedTurn: turn };
  });
  // V10.7: factions note national priorities through their own agenda (stance via rfNationalPriorityStance; no blanket +/-).
  if (e.kind === 'national_priority_activated' || e.kind === 'national_priority_became_urgent' || e.kind === 'national_priority_resolved') {
    const pid = e.tags.find(t => t.startsWith('priority:'))?.slice(9) as NationalPriorityId | undefined;
    if (pid && NATIONAL_PRIORITY_BY_ID[pid]) attentive.forEach(def => { const stance = rfNationalPriorityStance(def, pid); if (stance === 'neutral') return;
      st.factions[def.id] = { ...st.factions[def.id], recentHistory: [...st.factions[def.id].recentHistory, { turn, text: `${RF_PRIORITY_STANCE_LABEL[stance]}: ${NATIONAL_PRIORITY_BY_ID[pid].label} (${e.kind === 'national_priority_resolved' ? 'resolved' : 'national priority'})`, sourceEventId: e.id }].slice(-RF_LIMITS.factionHistory) }; });
  }
  if (e.kind === 'crisis_escalated' || e.kind === 'crisis_resolved' || e.kind === 'market_shift_major') attentive.forEach(def => { st.factions[def.id] = { ...st.factions[def.id], recentHistory: [...st.factions[def.id].recentHistory, { turn, text: e.kind === 'market_shift_major' ? `Reacted to ${e.subjectId} prices` : e.kind === 'crisis_escalated' ? 'Shifted priorities to crisis relief' : 'Crisis over; priorities returning to normal', sourceEventId: e.id }].slice(-RF_LIMITS.factionHistory) }; });
  st.conflictByRegion = rfConflictLevels(st, s);
  st.derived = [...st.derived, ...derived].slice(-RF_LIMITS.derived);
  st.diagnostics.eventsApplied += 1; st.diagnostics.derivedEmitted += derived.length;
  st.revision += 1;
  return { state: st, derived };
}

function rfReliability(st: RegionalFactionsState, fid: string, actorId: string, delta: number): void {
  const f = st.factions[fid];
  const cur = f.relationshipsByActor[actorId] || { value: 0, reliability: 50, history: [] };
  st.factions[fid] = { ...f, relationshipsByActor: { ...f.relationshipsByActor, [actorId]: { ...cur, reliability: rfClamp(cur.reliability + delta, 0, 100) } } };
}

/** Round boundary: influence drifts toward its target (bounded), deadlines expire, requests/coalitions update. */
export function rfAdvanceRound(stateIn: RegionalFactionsState, s: RFInputs): { state: RegionalFactionsState; derived: RFDerivedEvent[] } {
  if (stateIn.lastRound !== null && s.turn <= stateIn.lastRound) return { state: stateIn, derived: [] };
  let st: RegionalFactionsState = { ...stateIn, factions: { ...stateIn.factions }, requests: stateIn.requests.map(r => ({ ...r })), commitments: stateIn.commitments.map(c => ({ ...c })), diagnostics: { ...stateIn.diagnostics } };
  const derived: RFDerivedEvent[] = [];
  const turn = s.turn;
  const name = (a: string) => s.actors.find(x => x.id === a)?.name || a;
  // 1) Activation + influence drift (no instant collapse: ≤ 6 per round).
  RF_FACTION_DEFS.forEach(def => {
    let f = st.factions[def.id] || rfBlank(def);
    const wasDormant = f.status === 'dormant';
    f = rfUpdateActivation(f, def, s);
    const infl = { ...f.influenceByRegion };
    f.activeRegions.forEach(code => {
      const cur = infl[code] ?? 0;
      const target = rfInfluenceTarget(def, f, code, s, st);
      const next = rfR(cur + rfClamp((target - cur) * 0.35, -6, 6));
      const bBefore = rfInfluenceBand(cur); const bAfter = rfInfluenceBand(next, bBefore);
      if (bBefore !== bAfter && (bAfter === 'high' || bAfter === 'dominant' || bBefore === 'high' || bBefore === 'dominant')) derived.push(rfDerive({ kind: 'faction_influence_shift', regionId: code, factionId: def.id, actorId: null, text: `${def.name}'s influence in ${s.regions.regions[code]?.name || code} ${next > cur ? 'rose' : 'fell'} to ${RF_INF_LABEL[bAfter].toLowerCase()}.`, significance: 'meaningful', public: true, evidence: [rfInfluenceWhy(def, f, code, s)] }, turn, null));
      infl[code] = next;
    });
    // Regions it is no longer active in fade slowly; dormancy when relevance is gone (history is kept).
    Object.keys(infl).filter(code => !f.activeRegions.includes(code)).forEach(code => { infl[code] = rfR(Math.max(0, infl[code] - 4)); if (infl[code] <= 0) delete infl[code]; });
    f = { ...f, influenceByRegion: infl };
    if (!wasDormant && !def.emergent && f.activeRegions.every(code => (infl[code] || 0) < 8)) f = { ...f, status: 'dormant', recentHistory: [...f.recentHistory, { turn, text: `${def.name} went dormant (little remaining relevance).`, sourceEventId: null }].slice(-RF_LIMITS.factionHistory) };
    if (f.status === 'dormant' && !def.emergent && f.activeRegions.some(code => (infl[code] || 0) >= 12)) f = { ...f, status: 'active' };
    st.factions[def.id] = rfUpdateAgenda(f, def, s, st);
  });
  // 2) Coalitions (form / dissolve) — bounded.
  const co = rfUpdateCoalitions(st, s);
  st.coalitions = co.coalitions;
  co.formed.forEach(c => { st.diagnostics.coalitionsFormed += 1; c.memberIds.forEach(m => { st.factions[m] = { ...st.factions[m], coalitionIds: Array.from(new Set([...st.factions[m].coalitionIds, c.id])) }; }); derived.push(rfDerive({ kind: 'faction_coalition_formed', regionId: c.regionId, factionId: c.memberIds[0], actorId: null, text: `${c.memberIds.map(m => RF_DEF_BY_ID[m].name).join(' and ')} formed a${c.kind === 'opposition' ? 'n opposition' : ''} coalition: ${c.goal}.`, significance: 'major', public: true, evidence: [c.goal] }, turn, null)); });
  co.dissolved.forEach(c => { st.diagnostics.coalitionsDissolved += 1; c.memberIds.forEach(m => { if (st.factions[m]) st.factions[m] = { ...st.factions[m], coalitionIds: st.factions[m].coalitionIds.filter(x => x !== c.id), recentHistory: [...st.factions[m].recentHistory, { turn, text: `Coalition ended (${c.reason}): ${c.goal}`, sourceEventId: null }].slice(-RF_LIMITS.factionHistory) }; }); });
  // 3) Deadlines: expired requests; broken commitments have bounded consequences.
  st.requests = st.requests.map(r => {
    if (r.status !== 'open' || turn <= r.deadlineTurn) return r;
    st.diagnostics.requestsExpired += 1;
    if (r.type === 'avoid_project') {
      st.commitments.filter(c => c.requestId === r.id && c.compliance === 'pending').forEach(c => { c.compliance = 'completed'; const x = rfAdjust(st.factions[r.factionId], c.actorId, 8, `Kept its promise: ${r.title}`, turn, null, true); st.factions[r.factionId] = x.f; rfReliability(st, r.factionId, c.actorId, 10); });
      return { ...r, status: 'fulfilled' as const, resolvedTurn: turn };
    }
    st.commitments.filter(c => c.requestId === r.id && c.compliance === 'pending').forEach(c => {
      c.compliance = 'violated';
      const x = rfAdjust(st.factions[r.factionId], c.actorId, -15, `Broke a commitment: ${r.title}`, turn, null, true);
      st.factions[r.factionId] = x.f; rfReliability(st, r.factionId, c.actorId, -20);
      derived.push(rfDerive({ kind: 'faction_relationship_changed_major', regionId: r.regionId, factionId: r.factionId, actorId: c.actorId, text: `${RF_DEF_BY_ID[r.factionId].name} is disappointed: ${name(c.actorId)} did not ${r.title.charAt(0).toLowerCase()}${r.title.slice(1)} as promised.`, significance: 'major', public: true, evidence: [r.title] }, turn, null));
    });
    // An ignored URGENT request costs a little with the region's controller only (expected to respond).
    const ctrl = s.lr.regions.find(x => x.code === r.regionId)?.controller;
    if (r.urgency === 'urgent' && ctrl && s.actors.some(a => a.id === ctrl) && !st.commitments.some(c => c.requestId === r.id && c.actorId === ctrl)) { const x = rfAdjust(st.factions[r.factionId], ctrl, -3, `Ignored an urgent request: ${r.title}`, turn, null, true); st.factions[r.factionId] = x.f; }
    return { ...r, status: 'expired' as const, resolvedTurn: turn };
  });
  // 4) New requests (urgency + influence + cooldown + per-region/global caps — never spam).
  const open = () => st.requests.filter(r => r.status === 'open');
  let issuedThisRound = 0;
  RF_FACTION_DEFS.slice().sort((a, b) => Math.max(0, ...Object.values(st.factions[b.id]?.influenceByRegion || {})) - Math.max(0, ...Object.values(st.factions[a.id]?.influenceByRegion || {})) || a.id.localeCompare(b.id)).forEach(def => {
    const f = st.factions[def.id];
    if (!f || f.status !== 'active' || issuedThisRound >= 2 || (f.lastRequestTurn !== null && turn - f.lastRequestTurn < 3) || open().length >= RF_LIMITS.openRequests) return;
    for (const g of f.currentGoals.filter(x => x.status === 'active')) {
      if (open().filter(r => r.regionId === g.regionId).length >= RF_LIMITS.requestsPerRegion) continue;
      if (st.requests.some(r => r.targetId === g.targetId && (r.status === 'open' || (r.factionId === def.id && turn - r.issuedTurn < 6)))) continue;
      const req = rfRequestFor(def, f, g, s, st);
      if (!req) continue;
      st.requests = [...st.requests, req];
      st.factions[def.id] = { ...st.factions[def.id], lastRequestTurn: turn };
      st.diagnostics.requestsIssued += 1; issuedThisRound += 1;
      derived.push(rfDerive({ kind: 'faction_request_issued', regionId: req.regionId, factionId: def.id, actorId: null, text: `${def.name} asks: ${req.title} (by ${s.timeWord === 'day' ? 'day' : 'round'} ${req.deadlineTurn}).`, significance: req.urgency === 'urgent' ? 'major' : 'meaningful', public: true, evidence: [req.why] }, turn, null));
      break;
    }
  });
  st.requests = [...st.requests.filter(r => r.status === 'open'), ...st.requests.filter(r => r.status !== 'open').slice(-(RF_LIMITS.requestsKept - RF_LIMITS.openRequests))];
  st.commitments = [...st.commitments.filter(c => c.compliance === 'pending'), ...st.commitments.filter(c => c.compliance !== 'pending').slice(-4)].slice(-RF_LIMITS.commitments);
  // 5) Conflict level; escalation is a World Reaction event (Public Stability decides any effect).
  const before = st.conflictByRegion;
  st.conflictByRegion = rfConflictLevels(st, s);
  const rank: Record<RFConflictLevel, number> = { low: 0, moderate: 1, high: 2, critical: 3 };
  Object.entries(st.conflictByRegion).forEach(([code, lvl]) => { if (rank[lvl] >= 2 && rank[lvl] > rank[before[code] || 'low']) derived.push(rfDerive({ kind: 'faction_conflict_escalated', regionId: code, factionId: Object.values(st.factions).find(f => f.activeRegions.includes(code) && f.concerns.length)?.id || '', actorId: null, text: `Stakeholder conflict in ${s.regions.regions[code]?.name || code} is now ${lvl}.`, significance: 'major', public: true, evidence: Object.values(st.factions).filter(f => f.activeRegions.includes(code)).flatMap(f => f.concerns.filter(c => c.regionId === code).map(c => `${RF_DEF_BY_ID[f.id].name}: ${c.label}`)).slice(0, 3) }, turn, null)); });
  st.lastRound = turn;
  st.derived = [...st.derived, ...derived].slice(-RF_LIMITS.derived);
  st.diagnostics.rounds += 1; st.diagnostics.derivedEmitted += derived.length;
  st.revision += 1;
  return { state: st, derived };
}

/** Plain explanation of a faction's influence in a region (why it is what it is). */
export function rfInfluenceWhy(def: RFFactionDef, f: RegionalFaction, code: string, s: RFInputs): string {
  const reg = s.regions.regions[code];
  if (!reg) return '';
  const parts: string[] = [];
  const sc = def.supportedSectors.slice().sort((a, b) => (reg.sectors[b] || 0) - (reg.sectors[a] || 0))[0];
  if (sc && (reg.sectors[sc] || 0) >= 15) parts.push(`${reg.name}'s ${sc} sector is ${(reg.sectors[sc] || 0) >= 42 ? 'established' : 'emerging'}`);
  const opp = def.opposedSectors.find(x => (reg.sectors[x] || 0) >= 35); if (opp) parts.push(`${opp} growth works against it`);
  const infra = s.lr.projects.filter(p => p.regionId === code && /^(active|upgraded|complet)/.test(p.status) && def.preferredInfrastructure.includes(p.projectType)); if (infra.length) parts.push(`it backs ${infra.map(p => p.title).join(', ')}`);
  if (f.contractsCompletedByRegion[code]) parts.push(`${f.contractsCompletedByRegion[code]} of its contracts were completed here`);
  if (def.policyInterests.includes('relief') && reg.conditions.some(c => c.kind === 'crisis_active')) parts.push('crisis relief gives it a central role');
  if (reg.specializations.primary && def.supportedSectors.includes(reg.specializations.primary)) parts.push(`${reg.name} is ${LR_MOMENTUM_LABEL[reg.momentum.band].toLowerCase()}`);
  if (!(def.emergent ? def.emergent.regionId === code : def.homeRegions.includes(code))) parts.push('it is active outside its home region');
  return parts.length ? parts.join('; ') : 'a home-region presence';
}

/** A faction derived event as a World Reaction event. Relationship shifts involving hidden data stay with the actor. */
export function rfToWorldEvent(d: RFDerivedEvent, s: RFInputs, day = 0): StrategicWorldEvent {
  const observers = d.public ? s.actors.map(a => a.id) : d.actorId ? [d.actorId] : s.actors.map(a => a.id);
  return {
    id: d.id, turn: d.turn, day, sourceSystem: 'factions', sourceEventId: d.causedByEventId, actorId: d.actorId, teamId: d.actorId ? (s.actors.find(a => a.id === d.actorId)?.teamId ?? null) : null, kind: d.kind as SWRKind, subjectType: 'region', subjectId: d.regionId, magnitude: 0,
    significance: d.significance, visibility: d.public ? 'public' : 'actor_only', observers, evidence: d.evidence.slice(0, 3), before: {}, after: {}, delta: {}, strategicMeaning: d.text, affectedDomains: ['regions', 'diplomacy'], tags: ['factions', `faction:${d.factionId}`, `region:${d.regionId}`], layer: 'world',
    confidence: 'high', claimKind: 'calculated', causedByEventId: d.causedByEventId, contributingCauses: [], rootEventId: d.rootEventId || d.id, reactionDepth: d.reactionDepth, expiresTurn: d.turn + 3, dedupeKey: `rf:${d.kind}:${d.factionId}:${d.regionId}:${d.actorId || ''}:${d.turn}`
  };
}

// ---- Player commitments / decisions (the only faction-side mutations an actor makes) --------------------

export function rfCommitToRequest(stateIn: RegionalFactionsState, requestId: string, actorId: string, turn: number): RegionalFactionsState {
  const r = stateIn.requests.find(x => x.id === requestId && x.status === 'open');
  if (!r || stateIn.commitments.some(c => c.requestId === requestId && c.actorId === actorId && c.compliance === 'pending')) return stateIn;
  const def = RF_DEF_BY_ID[r.factionId];
  const c: FactionCommitment = { id: `fc_${rfHash([requestId, actorId])}`, requestId, factionId: r.factionId, actorId, promise: r.title, factionPromise: r.reward, createdTurn: turn, dueTurn: r.deadlineTurn, compliance: 'pending' };
  return { ...stateIn, commitments: [...stateIn.commitments, c].slice(-RF_LIMITS.commitments), factions: { ...stateIn.factions, [def.id]: { ...stateIn.factions[def.id], recentHistory: [...stateIn.factions[def.id].recentHistory, { turn, text: `Commitment received: ${r.title} by round ${r.deadlineTurn}`, sourceEventId: null }].slice(-RF_LIMITS.factionHistory) } }, revision: stateIn.revision + 1 };
}

export function rfSetPreference(stateIn: RegionalFactionsState, factionId: string, kind: 'focus' | 'avoid' | 'clear'): RegionalFactionsState {
  const focus = stateIn.preferences.focus.filter(x => x !== factionId); const avoid = stateIn.preferences.avoid.filter(x => x !== factionId);
  if (kind === 'focus') focus.push(factionId); if (kind === 'avoid') avoid.push(factionId);
  // A preference is the player's own ranking input — not a faction change (no revision bump, answers stay fresh).
  return { ...stateIn, preferences: { focus: focus.slice(-4), avoid: avoid.slice(-4) } };
}

// ---- Persistence ---------------------------------------------------------------------------------------

export function sanitizeRegionalFactionsState(raw: unknown): RegionalFactionsState | null {
  if (!raw || typeof raw !== 'object') return null;
  const r: any = raw;
  const out = createEmptyRegionalFactionsState();
  const num = (v: any, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const str = (v: any, d = '') => (typeof v === 'string' ? v.slice(0, 200) : d);
  out.revision = Math.max(0, num(r.revision)); out.initializedTurn = r.initializedTurn === null || r.initializedTurn === undefined ? null : num(r.initializedTurn); out.lastRound = r.lastRound === null || r.lastRound === undefined ? null : num(r.lastRound);
  RF_FACTION_DEFS.forEach(def => {
    const g: any = r.factions?.[def.id];
    const f = rfBlank(def);
    if (g && typeof g === 'object') {
      f.status = g.status === 'dormant' ? 'dormant' : 'active';
      f.activeRegions = (Array.isArray(g.activeRegions) ? g.activeRegions : []).map(String).slice(0, 8);
      Object.entries(g.influenceByRegion || {}).slice(0, 8).forEach(([k, v]) => { if (typeof v === 'number') f.influenceByRegion[k.slice(0, 8)] = rfClamp(v, 0, 100); });
      Object.entries(g.relationshipsByActor || {}).slice(0, 12).forEach(([k, v]: [string, any]) => { if (v && typeof v === 'object') f.relationshipsByActor[k.slice(0, 40)] = { value: rfClamp(num(v.value), -100, 100), reliability: rfClamp(num(v.reliability, 50), 0, 100), history: (Array.isArray(v.history) ? v.history : []).slice(-RF_LIMITS.relationshipHistory).map((h: any) => ({ turn: num(h.turn), actorId: str(h.actorId), delta: rfClamp(num(h.delta), -20, 20), text: str(h.text), sourceEventId: h.sourceEventId ? str(h.sourceEventId) : null, public: h.public !== false })) }; });
      f.priorities = (Array.isArray(g.priorities) ? g.priorities : []).slice(0, RF_LIMITS.priorities).map((p: any) => ({ id: str(p.id), label: str(p.label), goalType: p.goalType, regionId: str(p.regionId), targetId: p.targetId ? str(p.targetId) : null, score: num(p.score), cause: str(p.cause) }));
      f.concerns = (Array.isArray(g.concerns) ? g.concerns : []).slice(0, RF_LIMITS.concerns).map((c: any) => ({ id: str(c.id), label: str(c.label), severity: ['low', 'moderate', 'high', 'critical'].includes(c.severity) ? c.severity : 'moderate', regionId: str(c.regionId), cause: str(c.cause) }));
      f.currentGoals = (Array.isArray(g.currentGoals) ? g.currentGoals : []).slice(0, RF_LIMITS.goals + 2).map((x: any) => ({ id: str(x.id), type: x.type, regionId: str(x.regionId), targetId: x.targetId ? str(x.targetId) : null, label: str(x.label), sinceTurn: num(x.sinceTurn), status: ['active', 'achieved', 'abandoned'].includes(x.status) ? x.status : 'active' }));
      f.coalitionIds = (Array.isArray(g.coalitionIds) ? g.coalitionIds : []).map(String).slice(0, 4);
      Object.entries(g.contractsCompletedByRegion || {}).slice(0, 8).forEach(([k, v]) => { if (typeof v === 'number') f.contractsCompletedByRegion[k.slice(0, 8)] = Math.max(0, v); });
      f.lastRequestTurn = g.lastRequestTurn === null || g.lastRequestTurn === undefined ? null : num(g.lastRequestTurn);
      f.recentHistory = (Array.isArray(g.recentHistory) ? g.recentHistory : []).slice(-RF_LIMITS.factionHistory).map((h: any) => ({ turn: num(h.turn), text: str(h.text), sourceEventId: h.sourceEventId ? str(h.sourceEventId) : null }));
      f.revision = num(g.revision);
    }
    out.factions[def.id] = f;
  });
  out.requests = (Array.isArray(r.requests) ? r.requests : []).filter((x: any) => x && RF_DEF_BY_ID[x.factionId]).slice(-RF_LIMITS.requestsKept).map((x: any) => ({ id: str(x.id), factionId: str(x.factionId), type: x.type, regionId: str(x.regionId), targetId: str(x.targetId), title: str(x.title), why: str(x.why), reward: str(x.reward), issuedTurn: num(x.issuedTurn), deadlineTurn: num(x.deadlineTurn), urgency: x.urgency === 'urgent' ? 'urgent' : 'normal', status: ['open', 'fulfilled', 'expired', 'withdrawn'].includes(x.status) ? x.status : 'open', fulfilledBy: x.fulfilledBy ? str(x.fulfilledBy) : null, resolvedTurn: x.resolvedTurn === null || x.resolvedTurn === undefined ? null : num(x.resolvedTurn), coalitionId: x.coalitionId ? str(x.coalitionId) : null, contributionsAtIssue: Object.fromEntries(Object.entries(x.contributionsAtIssue || {}).filter(([, v]) => typeof v === 'number').slice(0, 8)) as Record<string, number> }));
  out.commitments = (Array.isArray(r.commitments) ? r.commitments : []).filter((c: any) => c && RF_DEF_BY_ID[c.factionId]).slice(-RF_LIMITS.commitments).map((c: any) => ({ id: str(c.id), requestId: str(c.requestId), factionId: str(c.factionId), actorId: str(c.actorId), promise: str(c.promise), factionPromise: str(c.factionPromise), createdTurn: num(c.createdTurn), dueTurn: num(c.dueTurn), compliance: ['compliant', 'at_risk', 'violated', 'completed', 'expired', 'pending'].includes(c.compliance) ? c.compliance : 'pending' }));
  out.coalitions = (Array.isArray(r.coalitions) ? r.coalitions : []).filter((c: any) => c && Array.isArray(c.memberIds)).slice(-RF_LIMITS.coalitionsKept).map((c: any) => ({ id: str(c.id), memberIds: c.memberIds.map(String).filter((m: string) => RF_DEF_BY_ID[m]).slice(0, 3), regionId: str(c.regionId), kind: c.kind === 'opposition' ? 'opposition' : 'support', targetId: str(c.targetId), goal: str(c.goal), formedTurn: num(c.formedTurn), status: c.status === 'dissolved' ? 'dissolved' : 'active', dissolvedTurn: c.dissolvedTurn === null || c.dissolvedTurn === undefined ? null : num(c.dissolvedTurn), reason: c.reason ? str(c.reason) : null, misalignedRounds: num(c.misalignedRounds) }));
  Object.entries(r.conflictByRegion || {}).slice(0, 12).forEach(([k, v]) => { if (['low', 'moderate', 'high', 'critical'].includes(v as string)) out.conflictByRegion[k.slice(0, 8)] = v as RFConflictLevel; });
  out.preferences = { focus: (r.preferences?.focus || []).map(String).filter((x: string) => RF_DEF_BY_ID[x]).slice(-4), avoid: (r.preferences?.avoid || []).map(String).filter((x: string) => RF_DEF_BY_ID[x]).slice(-4) };
  out.decisions = (Array.isArray(r.decisions) ? r.decisions : []).slice(-RF_LIMITS.decisions).map((d: any) => ({ turn: num(d.turn), actorId: str(d.actorId), regionId: str(d.regionId), label: str(d.label), winners: (d.winners || []).map(String).slice(0, 4), losers: (d.losers || []).map(String).slice(0, 4) }));
  out.derived = (Array.isArray(r.derived) ? r.derived : []).slice(-RF_LIMITS.derived).map((d: any) => ({ id: str(d.id), turn: num(d.turn), kind: d.kind, regionId: str(d.regionId), factionId: str(d.factionId), actorId: d.actorId ? str(d.actorId) : null, text: str(d.text), significance: d.significance === 'major' ? 'major' : 'meaningful', causedByEventId: d.causedByEventId ? str(d.causedByEventId) : null, rootEventId: d.rootEventId ? str(d.rootEventId) : null, reactionDepth: num(d.reactionDepth), public: d.public !== false, evidence: (d.evidence || []).map(String).slice(0, 3) }));
  const dg: any = r.diagnostics || {};
  out.diagnostics = { eventsApplied: num(dg.eventsApplied), eventsIgnored: num(dg.eventsIgnored), rounds: num(dg.rounds), requestsIssued: num(dg.requestsIssued), requestsFulfilled: num(dg.requestsFulfilled), requestsExpired: num(dg.requestsExpired), coalitionsFormed: num(dg.coalitionsFormed), coalitionsDissolved: num(dg.coalitionsDissolved), derivedEmitted: num(dg.derivedEmitted), lastMs: num(dg.lastMs) };
  return out;
}

// ---- Factions → consumers (each system keeps its own decision) ---------------------------------------

export interface RegionalFactionsWorldView { state: RegionalFactionsState; inputs: RFInputs | null; viewerId: string; viewerKeys: string[]; names: Record<string, string>; /** V10.1 (SECTION 20BI): "day" in a V10.0+ one-on-one match, else "round". */ timeWord?: 'day' | 'round' }

/** Active factions in a region, most influential first (bounded for views). */
export function rfFactionsInRegion(st: RegionalFactionsState, code: string, limit = RF_LIMITS.factionsPerRegionView): Array<{ def: RFFactionDef; f: RegionalFaction; influence: number }> {
  return Object.values(st.factions).filter(f => f.status === 'active' && f.activeRegions.includes(code)).map(f => ({ def: RF_DEF_BY_ID[f.id], f, influence: f.influenceByRegion[code] || 0 }))
    .filter(x => x.def).sort((a, b) => b.influence - a.influence || a.def.id.localeCompare(b.def.id)).slice(0, limit);
}
export function rfInfluentialCount(st: RegionalFactionsState | null | undefined, code: string): number { return st ? rfFactionsInRegion(st, code, 12).filter(x => x.influence >= 30).length : 0; }

/**
 * What a VIEWER may know of a faction's relationship with an actor. Own relationships are exact bands;
 * a rival's is shown only without fog, otherwise only as observed public evidence (never the hidden value).
 */
export function rfVisibleRelationship(st: RegionalFactionsState, factionId: string, actorId: string, viewerKeys: string[], fog: boolean): { band: RFRelationshipBand | null; observed: string | null } {
  const rel = st.factions[factionId]?.relationshipsByActor[actorId];
  if (viewerKeys.includes(actorId) || !fog) return { band: rfRelationshipBand(rel?.value || 0), observed: null };
  const pub = (rel?.history || []).filter(h => h.public);
  if (!pub.length) return { band: null, observed: null };
  const sum = pub.reduce((a, h) => a + h.delta, 0);
  return { band: null, observed: `${sum >= 10 ? 'leaning positive' : sum <= -10 ? 'leaning negative' : 'mixed'} (observed: ${pub[pub.length - 1].text.toLowerCase()})` };
}

/** Influence-weighted local stakeholder backing for an owner (0..1) — an INPUT for valuation (not control). */
export function rfActorBacking(st: RegionalFactionsState | null | undefined, code: string, actorIds: string[]): number {
  if (!st || !actorIds.length) return 0;
  const list = rfFactionsInRegion(st, code, 12);
  const total = list.reduce((a, x) => a + x.influence, 0);
  if (!total) return 0;
  const sum = list.reduce((a, x) => a + x.influence * Math.max(0, ...actorIds.map(id => x.f.relationshipsByActor[id]?.value || 0)) / 100, 0);
  return Math.round(Math.min(1, sum / total) * 100) / 100;
}

/** Diplomacy: stakeholder backing per region per owner key (Diplomacy decides the response). */
export function rfDiplomacyBacking(st: RegionalFactionsState | null | undefined, ownerActors: Record<string, string[]>): Record<string, Record<string, number>> {
  const out: Record<string, Record<string, number>> = {};
  if (!st) return out;
  const codes = Array.from(new Set(Object.values(st.factions).flatMap(f => f.activeRegions)));
  codes.forEach(code => { Object.entries(ownerActors).forEach(([owner, ids]) => { const b = rfActorBacking(st, code, ids); if (b > 0) (out[code] = out[code] || {})[owner] = b; }); });
  return out;
}

/** Rival AI: open, public requests are legitimate opportunities (bounded bonus; no hidden info, no cheat). */
export function rfAdjustAiDecisions<T extends { type?: string; score?: number; data?: any }>(decisions: T[], st: RegionalFactionsState | null | undefined, actorId: string): T[] {
  if (!st || !decisions.length) return decisions;
  const open = st.requests.filter(r => r.status === 'open' && r.type !== 'avoid_project');
  if (!open.length) return decisions;
  return decisions.map(d => {
    const data = d.data || {};
    const target = String(data.projectId || data.contractId || data.targetId || data.item || data.parameters?.projectId || data.parameters?.contractId || '');
    const r = target ? open.find(x => x.targetId === target) : null;
    if (!r) return d;
    const inf = Math.max(0, ...Object.values(st.factions[r.factionId]?.influenceByRegion || {}));
    const rel = st.factions[r.factionId]?.relationshipsByActor[actorId]?.value || 0;
    const bonus = Math.round(Math.min(10, 3 + inf / 15 + (rel < 20 ? 2 : 0)) * 10) / 10;
    return { ...d, score: (d.score || 0) + bonus, factionInfluence: bonus, factionReasons: [`${RF_DEF_BY_ID[r.factionId].name} asked for this`] } as T;
  });
}

/** Team OS: open faction requests in a region are an extra opportunity weight (Team OS assigns tasks). */
export function rfTeamOsHint(st: RegionalFactionsState | null | undefined, code: string): { requests: number; label: string | null } {
  const reqs = (st?.requests || []).filter(r => r.status === 'open' && r.regionId === code && r.type !== 'avoid_project');
  return { requests: reqs.length, label: reqs[0] ? `${RF_DEF_BY_ID[reqs[0].factionId].name} request: ${reqs[0].title}` : null };
}

/** GI3 (owner decides): faction blockers/opportunities in goal regions become notices; goals never change. */
export function gi3ConsiderFactionLandscape(state: GI3StrategyState, st: RegionalFactionsState, viewerId: string, turn: number): GI3StrategyState {
  const active = state.active;
  if (!active || active.status !== 'active') return state;
  let next = state;
  active.goals.filter(g => g.regionId && g.status !== 'completed' && g.status !== 'removed').forEach(g => {
    rfFactionsInRegion(st, g.regionId!, 4).filter(x => x.influence >= 50).forEach(x => {
      const rel = x.f.relationshipsByActor[viewerId]?.value || 0;
      const req = st.requests.find(r => r.status === 'open' && r.factionId === x.def.id && r.regionId === g.regionId);
      let text: string | null = null; let id = '';
      if (rel <= -10) { id = `rf_block_${x.def.id}_${g.regionId}`; text = `${x.def.name} is ${rfInfluenceLabel(x.influence).toLowerCase()}-influence in ${g.regionId} and ${rfRelationshipLabel(rel).toLowerCase()} toward you — a blocker for “${g.label}”.${req ? ` Its request (${req.title}) is a route to repair it.` : ''}`; }
      else if (rel < 15 && req) { id = `rf_opp_${x.def.id}_${g.regionId}`; text = `${x.def.name} is highly influential in ${g.regionId} and currently neutral toward you. Its request (${req.title}) is a possible route to stronger regional standing for “${g.label}”.`; }
      if (!text || next.notices.some(n => n.id === id)) return;
      next = { ...next, notices: [...next.notices, { id, kind: 'recommend_change' as const, text: text.slice(0, 240), revision: active.revision, turn, dismissed: false }].slice(-GI3_LIMITS.notices) };
    });
  });
  return next;
}

/** Background AI (owner ranks): observable faction competition, requests, deterioration, coalitions. */
export function backgroundFactionInputs(world: GIWorld): { attention: BackgroundAttentionItem[]; opportunities: BackgroundOpportunity[] } {
  const v = world.factions;
  if (!v || !v.inputs) return { attention: [], opportunities: [] };
  const st = v.state; const turn = world.turn; const me = v.viewerKeys;
  const attention: BackgroundAttentionItem[] = []; const opportunities: BackgroundOpportunity[] = [];
  // Rival gaining influence with influential stakeholders (PUBLIC evidence only).
  v.inputs.actors.filter(a => !me.includes(a.id)).forEach(a => {
    Object.values(st.factions).forEach(f => {
      const pub = (f.relationshipsByActor[a.id]?.history || []).filter(h => h.public && turn - h.turn <= 2 && h.delta > 0);
      const code = f.activeRegions.slice().sort((x, y) => (f.influenceByRegion[y] || 0) - (f.influenceByRegion[x] || 0))[0];
      if (!pub.length || !code || (f.influenceByRegion[code] || 0) < 45) return;
      const def = RF_DEF_BY_ID[f.id];
      const reg = v.inputs!.regions.regions[code];
      attention.push({ id: `rf_rival_${a.id}_${f.id}`, domain: 'world', subject: code, importance: 'high', urgency: 'soon', confidence: 'moderate', reversibility: 'reversible', deadline: null, trend: 'rising', reason: `${a.name} is building influence with ${reg?.name || code}'s ${def.type.replace(/_/g, ' ')} stakeholders (${def.name}: ${pub[pub.length - 1].text.toLowerCase()}). If that continues, ${reg?.name || code} may become more expensive to contest through contracts and regional standing.`, evidence: pub.slice(-2).map(h => h.text), lastUpdated: turn, status: 'active' });
    });
  });
  // The viewer's own relationship deteriorating sharply.
  Object.values(st.factions).forEach(f => { const h = (f.relationshipsByActor[v.viewerId]?.history || []).filter(x => turn - x.turn <= 1 && x.delta <= -10).slice(-1)[0]; if (h) attention.push({ id: `rf_drop_${f.id}`, domain: 'world', subject: f.activeRegions[0] || '', importance: 'high', urgency: 'soon', confidence: 'high', reversibility: 'reversible', deadline: null, trend: 'falling', reason: `${RF_DEF_BY_ID[f.id].name} turned against you: ${h.text}.`, evidence: [h.text], lastUpdated: turn, status: 'active' }); });
  // New requests and coalitions (public).
  st.requests.filter(r => r.status === 'open' && turn - r.issuedTurn <= 1).slice(0, 2).forEach(r => {
    const committed = st.commitments.some(c => c.requestId === r.id && c.actorId === v.viewerId && c.compliance === 'pending');
    opportunities.push({ id: `rf_${r.id}`.slice(0, 80), type: r.type === 'fund_project' ? 'infrastructure_affordable' : 'profitable_contract', subject: r.regionId, value: null, urgency: r.urgency === 'urgent' ? 'now' : 'soon', confidence: 'moderate', expiresTurn: r.deadlineTurn, strategicAlignment: 'neutral', resourceRequirement: 0, reason: `${RF_DEF_BY_ID[r.factionId].name} asks: ${r.title} by round ${r.deadlineTurn}. ${r.why}${committed ? ' (You committed.)' : ''}`, actionIds: [] });
  });
  st.coalitions.filter(c => c.status === 'active' && turn - c.formedTurn <= 1).slice(0, 1).forEach(c => attention.push({ id: `rf_coal_${c.id}`.slice(0, 80), domain: 'world', subject: c.regionId, importance: 'medium', urgency: 'soon', confidence: 'high', reversibility: 'reversible', deadline: null, trend: 'new', reason: `${c.memberIds.map(m => RF_DEF_BY_ID[m].name).join(' + ')} formed a coalition: ${c.goal}.`, evidence: [c.goal], lastUpdated: turn, status: 'active' }));
  // Commitments due soon.
  st.commitments.filter(c => c.actorId === v.viewerId && c.compliance === 'pending' && c.dueTurn - turn <= 1).forEach(c => attention.push({ id: `rf_due_${c.id}`, domain: 'strategy', subject: c.factionId, importance: 'high', urgency: 'now', confidence: 'high', reversibility: 'hard_to_reverse', deadline: c.dueTurn, trend: 'rising', reason: `Your commitment to ${RF_DEF_BY_ID[c.factionId].name} is due by round ${c.dueTurn}: ${c.promise}.`, evidence: [c.promise], lastUpdated: turn, status: 'active' }));
  return { attention: attention.slice(0, 4), opportunities: opportunities.slice(0, 2) };
}

/** Contextual Actions: legal actions answering an open request (or a focus faction) rank higher; avoid lowers. */
export function annotateContextualActionsWithFactions(set: ContextualActionSet, st: RegionalFactionsState | null | undefined, inputs: RFInputs | null): ContextualActionSet {
  if (!st || !inputs) return set;
  const open = st.requests.filter(r => r.status === 'open' && r.type !== 'avoid_project');
  const titleOf = (id: string) => inputs.lr.projects.find(p => p.id === id)?.title || inputs.lr.contracts.find(c => c.id === id)?.title || id;
  const touch = (c: ContextualActionCandidate): ContextualActionCandidate => {
    if (!c.legal) return c;
    const text = `${c.label} ${c.description}`.toLowerCase();
    const r = open.find(x => text.includes(titleOf(x.targetId).toLowerCase()));
    let rel = c.relevance; const reasons = [...c.reasons];
    if (r) { rel += 5; reasons.push(`Faction: ${RF_DEF_BY_ID[r.factionId].name} requested this (due ${inputs.timeWord === 'day' ? 'day' : 'round'} ${r.deadlineTurn})`); } // V10.1 (SECTION 20BI): the HUD says Day
    st.preferences.focus.forEach(fid => { const def = RF_DEF_BY_ID[fid]; if (def && def.preferredContractTypes.some(t => text.includes(t.replace(/_/g, ' '))) ) { rel += 3; reasons.push(`Focus: builds support with ${def.name}`); } });
    st.preferences.avoid.forEach(fid => { const def = RF_DEF_BY_ID[fid]; if (def && r && r.factionId === fid) { rel -= 4; reasons.push(`You chose not to support ${def.name}`); } });
    return rel === c.relevance ? c : { ...c, relevance: rel, reasons: Array.from(new Set(reasons)).slice(0, 6) };
  };
  return { ...set, recommended: set.recommended ? touch(set.recommended) : null, useful: set.useful.map(touch), available: set.available.map(touch), ranked: set.ranked.map(touch) };
}

/** Contract relevance from the issuing faction's influence, priorities and your relationship (canonical contracts). */
// V10.1 (SECTION 20BI): `opts.relationshipTerm` (a V10.1 match) adds a small, bounded lift for contracts from a group that likes the viewer (and a small drop for one that does not): the viewer's relationship divided by ten, within +-5, shown in the reasons. Off: V10.0's score exactly.
export function rfContractRelevance(st: RegionalFactionsState | null | undefined, contract: { id?: string; issuingFactionId?: string | null; issuingFaction?: string | null; issuingRegionId?: string | null; regionId?: string | null }, viewerId: string, opts?: { relationshipTerm?: boolean }): { score: number; factionId: string | null; reasons: string[] } {
  const fid = contract.issuingFactionId || resolveFactionIdFromIssuer(contract.issuingFaction) || null;
  const f = fid ? st?.factions[fid] : null;
  if (!f || !fid) return { score: 0, factionId: fid, reasons: [] };
  const code = contract.issuingRegionId || contract.regionId || '';
  const inf = f.influenceByRegion[code] || 0; const rel = f.relationshipsByActor[viewerId]?.value || 0;
  const reasons: string[] = [`${RF_DEF_BY_ID[fid].name} (${rfInfluenceLabel(inf).toLowerCase()} influence; ${rfRelationshipLabel(rel).toLowerCase()} toward you)`];
  let score = Math.round(inf / 5);
  if (st!.requests.some(r => r.status === 'open' && r.targetId === contract.id)) { score += 15; reasons.push('an open faction request'); }
  if (f.priorities.some(p => p.targetId === contract.id)) { score += 6; reasons.push('a current faction priority'); }
  if (opts?.relationshipTerm) { const term = rfClamp(Math.round(rel / 10), -V101_RELATIONSHIP_RELEVANCE_BOUND, V101_RELATIONSHIP_RELEVANCE_BOUND); if (term !== 0) { score += term; reasons.push(`${term > 0 ? 'their good opinion of you' : 'their poor opinion of you'} (${term > 0 ? '+' : ''}${term})`); } }
  return { score: Math.min(40, score), factionId: fid, reasons };
}

// ---- Emergent dilemmas (built only from canonical options) ------------------------------------------------

export interface RFDilemmaOption { id: string; kind: 'fund' | 'partnership' | 'alternative' | 'delay'; label: string; projectId: string | null; contractId: string | null; cost: number | null; stances: Array<{ factionId: string; stance: RFStance }>; effect: string[]; risk: string[] }
export interface RFDilemma { id: string; regionId: string; title: string; need: string; options: RFDilemmaOption[] }

export function rfBuildDilemmas(st: RegionalFactionsState, s: RFInputs, regionId?: string): RFDilemma[] {
  const out: RFDilemma[] = [];
  const codes = regionId ? [regionId] : Object.keys(s.regions.regions).sort();
  codes.forEach(code => {
    const reg = s.regions.regions[code];
    const need = reg?.needs.find(n => n.status === 'open' && LR_SEV_RANK[n.severity] >= 3 && LR_NEED_CAPACITY[n.category]);
    if (!reg || !need) return;
    const facs = rfFactionsInRegion(st, code, 6).filter(x => x.influence >= 15);
    const projects = s.lr.projects.filter(p => p.regionId === code && (p.status === 'unlocked' || p.status === 'under_construction') && (LR_PROJECT_PROFILE[p.projectType]?.capacity[LR_NEED_CAPACITY[need.category] as keyof LRCapacity] || 0) > 0);
    if (!projects.length || facs.length < 2) return;
    const stancesFor = (pt: string) => facs.map(x => ({ factionId: x.def.id, stance: rfProjectStance(x.def, pt, code, s.regions) }));
    const main = projects[0];
    const st0 = stancesFor(main.projectType);
    if (!st0.some(x => RF_STANCE_WEIGHT[x.stance] > 0) || !st0.some(x => x.stance === 'opposes' || x.stance === 'concerned')) return; // no real conflict → no dilemma
    const prev = lrPreviewProject(s.regions, s.lr, main.id);
    const effect = prev ? [...prev.regional.slice(0, 2), ...prev.likely.slice(0, 1)] : [`${LR_NEED_LABEL[need.category]} need eases`];
    const options: RFDilemmaOption[] = [{ id: 'fund', kind: 'fund', label: `Build ${main.title}`, projectId: main.id, contractId: null, cost: main.remainingCost, stances: st0, effect, risk: st0.filter(x => x.stance === 'opposes').map(x => `${RF_DEF_BY_ID[x.factionId].name} relationship ↓`) }];
    // Partnership: pair the project with work an opposer values (the hybrid rule in rfApplyWorldEvent placates it).
    const opposers = st0.filter(x => x.stance === 'opposes').map(x => RF_DEF_BY_ID[x.factionId]);
    const partner = s.lr.contracts.find(c => c.regionId === code && c.status === 'available' && opposers.some(d => d.preferredContractTypes.includes(c.contractType))) || s.lr.contracts.find(c => c.status === 'available' && opposers.some(d => d.preferredContractTypes.includes(c.contractType)));
    if (partner) options.push({ id: 'partnership', kind: 'partnership', label: `${main.title} + "${partner.title}" partnership`, projectId: main.id, contractId: partner.id, cost: main.remainingCost, stances: st0.map(x => ({ ...x, stance: x.stance === 'opposes' ? 'conditional' as RFStance : x.stance })), effect: [...effect.slice(0, 2), 'Regional stability support ↑'], risk: ['Higher total cost (the contract must also be delivered)', 'Slower to complete'] });
    const alt = projects.find(p => p.id !== main.id);
    if (alt) { const sa = stancesFor(alt.projectType); options.push({ id: 'alternative', kind: 'alternative', label: `Build ${alt.title} instead`, projectId: alt.id, contractId: null, cost: alt.remainingCost, stances: sa, effect: [`${LR_NEED_LABEL[need.category]} need eases (different stakeholders)`], risk: sa.filter(x => x.stance === 'opposes').map(x => `${RF_DEF_BY_ID[x.factionId].name} relationship ↓`) }); }
    options.push({ id: 'delay', kind: 'delay', label: 'Delay', projectId: null, contractId: null, cost: null, stances: facs.map(x => ({ factionId: x.def.id, stance: 'neutral' as RFStance })), effect: ['No cost now'], risk: [`${reg.name} growth may slow (${LR_NEED_LABEL[need.category].toLowerCase()} bottleneck)`, 'Faction requests may expire'] });
    out.push({ id: `dlm_${code}_${need.category}_${main.id}`, regionId: code, title: `${reg.name} ${LR_NEED_LABEL[need.category]} Strategy`, need: need.reason, options });
  });
  return out.slice(0, 3);
}

/** Record a dilemma choice: commits the actor to matching open requests (visible) — execution stays canonical. */
export function rfChooseDilemmaOption(stateIn: RegionalFactionsState, d: RFDilemma, optionId: string, actorId: string, turn: number): RegionalFactionsState {
  const o = d.options.find(x => x.id === optionId);
  if (!o) return stateIn;
  let st = stateIn;
  stateIn.requests.filter(r => r.status === 'open' && ((o.projectId && r.targetId === o.projectId && r.type === 'fund_project') || (o.contractId && r.targetId === o.contractId))).forEach(r => { st = rfCommitToRequest(st, r.id, actorId, turn); });
  if (o.kind !== 'delay' && o.projectId) stateIn.requests.filter(r => r.status === 'open' && r.type === 'avoid_project' && r.targetId !== o.projectId && d.options.some(x => x.projectId === r.targetId)).forEach(r => { st = rfCommitToRequest(st, r.id, actorId, turn); });
  const winners = o.stances.filter(x => RF_STANCE_WEIGHT[x.stance] > 0).map(x => x.factionId);
  const losers = o.stances.filter(x => x.stance === 'opposes').map(x => x.factionId);
  return { ...st, decisions: [...st.decisions, { turn, actorId, regionId: d.regionId, label: `${d.title}: ${o.label}`, winners, losers }].slice(-RF_LIMITS.decisions), revision: st.revision + 1 };
}

// ---- Descriptive strategy history (not a moral score) & debrief ------------------------------------------

export function rfPlayerStyle(st: RegionalFactionsState, actorId: string): string | null {
  const byType: Record<string, number> = {};
  Object.values(st.factions).forEach(f => (f.relationshipsByActor[actorId]?.history || []).filter(h => h.delta > 0).forEach(h => { const t = RF_DEF_BY_ID[f.id].type; byType[t] = (byType[t] || 0) + h.delta; }));
  const top = Object.entries(byType).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  if (!top || top[1] < 15) return null;
  const map: Record<string, string> = { industry: 'industry aligned', trade: 'industry aligned', energy: 'energy-transition focused', agriculture: 'agriculture aligned', technology: 'technology aligned', research: 'research aligned', infrastructure_authority: 'infrastructure focused', public_institution: 'infrastructure focused', labor: 'community oriented', community: 'community oriented', environmental: 'environmentally balanced', tourism: 'environmentally balanced' };
  return map[top[0]] || null;
}

export function buildFactionDebrief(st: RegionalFactionsState | null | undefined, viewerId: string): string[] {
  if (!st) return [];
  const lines: string[] = [];
  const rels = Object.values(st.factions).map(f => ({ f, v: f.relationshipsByActor[viewerId]?.value || 0 })).filter(x => x.f.relationshipsByActor[viewerId]);
  const best = rels.slice().sort((a, b) => b.v - a.v)[0]; const worst = rels.slice().sort((a, b) => a.v - b.v)[0];
  if (best && best.v >= 15) lines.push(`Strongest relationship: ${RF_DEF_BY_ID[best.f.id].name} (${rfRelationshipLabel(best.v)})`);
  if (worst && worst.v <= -10) lines.push(`Largest rivalry: ${RF_DEF_BY_ID[worst.f.id].name} (${rfRelationshipLabel(worst.v)})`);
  const top = Object.values(st.factions).flatMap(f => Object.entries(f.influenceByRegion).map(([code, v]) => ({ f, code, v }))).sort((a, b) => b.v - a.v)[0];
  if (top) lines.push(`Most influential stakeholder: ${RF_DEF_BY_ID[top.f.id].name} in ${top.code} (${rfInfluenceLabel(top.v)})`);
  const dec = st.decisions.filter(d => d.actorId === viewerId).sort((a, b) => (b.winners.length + b.losers.length) - (a.winners.length + a.losers.length))[0];
  if (dec) lines.push(`Most consequential decision: ${dec.label}`);
  const formed = st.diagnostics.coalitionsFormed; if (formed) lines.push(`Coalitions formed: ${formed}`);
  const mine = st.requests.filter(r => r.fulfilledBy === viewerId).length; const failed = st.commitments.filter(c => c.actorId === viewerId && c.compliance === 'violated').length;
  if (mine || failed) lines.push(`Requests completed: ${mine} · commitments broken: ${failed}`);
  const style = rfPlayerStyle(st, viewerId); if (style) lines.push(`Your style: ${style}`);
  return lines;
}

// ---- Factions: Game Intelligence ------------------------------------------------------------------------

export type RFQueryTopic = 'who_matters' | 'supporters' | 'why_feel' | 'wants' | 'rival_allies' | 'project_stance' | 'what_if_support' | 'influence_why' | 'improve' | 'command';
export interface RFQuery { topic: RFQueryTopic; regionId: string | null; factionId: string | null; actorId: string | null; projectId: string | null; command: 'focus' | 'avoid' | null }

export function rfFactionInText(q: string): string | null {
  const hits = RF_FACTION_DEFS.map(d => ({ d, len: Math.max(0, ...[d.name.toLowerCase(), ...d.aliases].filter(a => new RegExp(`\\b${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(q)).map(a => a.length)) })).filter(x => x.len > 0).sort((a, b) => b.len - a.len || a.d.id.localeCompare(b.d.id));
  return hits[0]?.d.id || null;
}

export function detectFactionQuery(raw: string, gw: GIWorld): RFQuery | null {
  const v = gw.factions;
  if (!v || !v.inputs) return null;
  const q = ` ${String(raw || '').toLowerCase().replace(/[’']/g, "'").replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const regionId = Object.keys(v.inputs.regions.regions).find(c => new RegExp(`\\b(${c.toLowerCase()}|${(v.inputs!.regions.regions[c].name || '').toLowerCase()})\\b`).test(q)) || null;
  const factionId = rfFactionInText(q);
  const actor = gw.actors.find(a => a.relation !== 'self' && new RegExp(`\\b${a.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(q)) || null;
  const mk = (topic: RFQueryTopic, x: Partial<RFQuery> = {}): RFQuery => ({ topic, regionId, factionId, actorId: actor ? actor.id : null, projectId: null, command: null, ...x });
  const stakeholderWords = /\b(faction|factions|stakeholders?|groups?|interest groups?|institutions?|lobby|lobbies)\b/;
  if (factionId && /\b(focus on|prioriti[sz]e) (winning over|building (relations|support) with|supporting)\b/.test(q)) return mk('command', { command: 'focus' });
  if (factionId && /\b(don'?t|do not|stop|never) (support|back|help|work with)\b/.test(q)) return mk('command', { command: 'avoid' });
  if (factionId && /\b(ways? to|how (can|do) i|how to) (improve|repair|build|win)\b.{0,30}\b(relations?|relationship|support|over)\b|\bimprove (my )?relations?\b/.test(q)) return mk('improve');
  if (factionId && /\bwhat (happens|would happen) if i (support|back|side with|help)\b/.test(q)) return mk('what_if_support');
  if (factionId && /\bwhy (does|do|is|are)\b.{0,40}\b(dislike|hate|like|oppose|support|trust|distrust|angry|upset|against|hostile|friendly)\b/.test(q)) return mk('why_feel');
  if (factionId && /\bwhy did\b.{0,40}\b(lose|lost|gain|gained|drop|dropped|rise|rose)\b.{0,15}\binfluence\b|\bwhy (is|has)\b.{0,40}\binfluence\b/.test(q)) return mk('influence_why');
  if (factionId && /\bwhat (does|do)\b.{0,40}\b(want|need|care about|ask for)\b|\bwhat are .{0,30}(priorities|goals|demands)\b/.test(q)) return mk('wants');
  if (actor && /\bwho (is|are)\b.{0,20}\b(working with|allied with|close to|backing|backed by|aligned with)\b|\bwhich (factions?|groups?|stakeholders?) (support|back|like)\b/.test(q) && !/\bme\b/.test(q)) return mk('rival_allies');
  if (/\bwho (supports?|likes?|backs?|trusts?) me\b|\bwhich (factions?|groups?|stakeholders?) (support|like|back|trust) me\b|\bmy (allies|supporters)\b/.test(q)) return mk('supporters');
  if (/\bwhich (groups?|factions?|stakeholders?) (oppose|support|back|resist|object to)\b|\bwho (opposes|supports|objects to)\b.{0,40}\b(project|rail|hub|terminal|plant|park|farm|cable|expansion)\b/.test(q)) {
    const words = q.split(/\s+/).filter(w => w.length > 3);
    const proj = v.inputs.lr.projects.map(p => ({ p, hit: words.filter(w => p.title.toLowerCase().includes(w) || p.projectType.replace(/_/g, ' ').includes(w)).length + (regionId && p.regionId === regionId ? 1 : 0) })).filter(x => x.hit > 0).sort((a, b) => b.hit - a.hit || a.p.id.localeCompare(b.p.id))[0];
    return mk('project_stance', { projectId: proj ? proj.p.id : null });
  }
  if (/\bwho (matters|has (the most )?(influence|power|clout))\b|\bmost influential\b|\bwho (runs|controls the politics of)\b/.test(q) || (regionId && stakeholderWords.test(q) && /\b(who|which|what|list|show)\b/.test(q))) return mk('who_matters');
  return null;
}

const rfClaim = (text: string, kind: LRClaim, certainty?: GICertainty) => claim(text, kind === 'fact' || kind === 'calculated' ? 'fact' : kind === 'projection' ? 'projection' : 'inference', certainty || (kind === 'fact' ? 'confirmed' : kind === 'calculated' ? 'high' : kind === 'inference' ? 'moderate' : 'low'), ['rf.state'], { derived: giNumbersIn(text).map(n => n.value) });

export function composeFactionAnswer(query: RFQuery, gw: GIWorld): GIComposePart & { shape: GIAnswerShape } {
  const v = gw.factions!;
  const s = v.inputs!;
  const st = v.state;
  const tw = v.timeWord === 'day' ? 'day' : 'round'; // V10.1 (SECTION 20BI): the word the HUD uses for these numbers
  const sections: GIAnswerSection[] = [];
  const buttons: GameIntelligenceButton[] = [];
  const say = (id: string, heading: string | null, claims: Array<GIClaim | null | false | '' | undefined>) => { const cs = claims.filter(Boolean) as GIClaim[]; if (cs.length) sections.push({ id, heading, claims: cs }); };
  const me = v.viewerId;
  const def = query.factionId ? RF_DEF_BY_ID[query.factionId] : null;
  const f = query.factionId ? st.factions[query.factionId] : null;
  const regName = (c: string) => s.regions.regions[c]?.name || c;
  const relText = (fid: string, actorId: string) => { const r = rfVisibleRelationship(st, fid, actorId, v.viewerKeys, s.fogOfWar); return r.band ? RF_REL_LABEL[r.band] : r.observed ? `unknown (${r.observed})` : 'unknown (hidden by fog of war)'; };
  let title = 'Stakeholders'; let shape: GIAnswerShape = 'status';
  switch (query.topic) {
    case 'who_matters': {
      const code = query.regionId || s.lr.regions.find(r => r.controller && v.viewerKeys.includes(r.controller))?.code || Object.keys(s.regions.regions)[0];
      title = `Who matters in ${regName(code)}`; shape = 'comparison';
      const list = rfFactionsInRegion(st, code);
      say('list', null, list.length ? list.map((x, i) => rfClaim(`${i + 1}. ${x.def.name} — influence ${rfInfluenceLabel(x.influence)}; your relationship ${relText(x.def.id, me)}${x.f.priorities.find(p => p.regionId === code) ? `; wants: ${x.f.priorities.find(p => p.regionId === code)!.label}` : ''}.`, 'calculated')) : [rfClaim(`No organised stakeholder groups are active in ${regName(code)} yet.`, 'calculated')]);
      const conflict = st.conflictByRegion[code];
      if (conflict && conflict !== 'low') say('conflict', 'Stakeholder conflict', [rfClaim(`${conflict[0].toUpperCase()}${conflict.slice(1)}.`, 'calculated')]);
      break;
    }
    case 'supporters': {
      title = 'Who supports you'; shape = 'comparison';
      const rows = Object.values(st.factions).map(x => ({ x, val: x.relationshipsByActor[me]?.value || 0 })).filter(r => (query.regionId ? r.x.activeRegions.includes(query.regionId) : true)).sort((a, b) => b.val - a.val);
      const pos = rows.filter(r => r.val >= 15); const neg = rows.filter(r => r.val <= -10);
      say('pos', 'Supporters', pos.length ? pos.slice(0, 4).map(r => rfClaim(`${RF_DEF_BY_ID[r.x.id].name} — ${rfRelationshipLabel(r.val)}${r.x.relationshipsByActor[me]?.history.slice(-1)[0] ? ` (last: ${r.x.relationshipsByActor[me].history.slice(-1)[0].text.toLowerCase()})` : ''}.`, 'calculated')) : [rfClaim(`No stakeholder group${query.regionId ? ` in ${regName(query.regionId)}` : ''} is clearly on your side yet.`, 'calculated')]);
      if (neg.length) say('neg', 'Against you', neg.slice(0, 3).map(r => rfClaim(`${RF_DEF_BY_ID[r.x.id].name} — ${rfRelationshipLabel(r.val)}.`, 'calculated')));
      const style = rfPlayerStyle(st, me); if (style) say('style', null, [rfClaim(`So far you read as ${style} (a description of your choices, not a score).`, 'inference', 'high')]);
      break;
    }
    case 'why_feel': {
      if (!def || !f) break;
      const rel = f.relationshipsByActor[me];
      title = `How ${def.name} sees you`; shape = 'explanation';
      say('now', null, [rfClaim(`${def.name} is ${rfRelationshipLabel(rel?.value || 0).toLowerCase()} toward you.`, 'calculated')]);
      if (rel?.history.length) say('evidence', 'Why (their record of you)', rel.history.slice().reverse().slice(0, 4).map(h => rfClaim(`${v101TimeWordCap(tw)} ${h.turn}: ${h.delta > 0 ? '+' : '−'} ${h.text}.`, 'fact')));
      else say('evidence', null, [rfClaim('You have no meaningful history with them yet — their view comes only from your standing in their home region.', 'inference', 'high')]);
      const opp = f.priorities.filter(p => p.goalType === 'oppose_project' || p.goalType === 'limit_overdevelopment');
      if (opp.length) say('tension', 'Current tension', opp.slice(0, 2).map(p => rfClaim(`${p.label} (${p.cause}).`, 'inference')));
      break;
    }
    case 'wants': {
      if (!def || !f) break;
      title = `What ${def.name} wants`; shape = 'status';
      say('pri', 'Priorities', f.priorities.length ? f.priorities.map((p, i) => rfClaim(`${i + 1}. ${p.label} — ${p.cause}.`, 'calculated')) : [rfClaim(`${def.name} has no pressing priority right now (${f.status}).`, 'calculated')]);
      if (f.concerns.length) say('con', 'Concerns', f.concerns.map(c => rfClaim(`${c.label} (${c.severity}): ${c.cause}.`, 'calculated')));
      const reqs = st.requests.filter(r => r.status === 'open' && r.factionId === def.id);
      if (reqs.length) say('req', 'Open request', reqs.map(r => rfClaim(`${r.title} by ${tw} ${r.deadlineTurn}. Reward: ${v101RewardText(r.reward)}.`, 'fact')));
      say('cares', 'What they care about', [rfClaim(`Supports ${def.supportedSectors.join(', ')}${def.opposedSectors.length ? `; resists ${def.opposedSectors.join(', ')}` : ''}. Backs ${def.preferredInfrastructure.map(t => t.replace(/_/g, ' ')).join(', ') || 'no specific infrastructure'}${def.opposedInfrastructure.length || def.policyInterests.includes('automation_skeptic') ? `; opposes ${[...def.opposedInfrastructure.map(t => t.replace(/_/g, ' ')), ...(def.policyInterests.includes('automation_skeptic') ? ['automation-heavy projects'] : [])].join(', ')}` : ''}.`, 'fact')]);
      break;
    }
    case 'rival_allies': {
      if (!query.actorId) break;
      const nm = v.names[query.actorId] || query.actorId;
      title = `Who ${nm} is working with`; shape = 'comparison';
      const rows = Object.values(st.factions).map(x => ({ x, vis: rfVisibleRelationship(st, x.id, query.actorId!, v.viewerKeys, s.fogOfWar), val: x.relationshipsByActor[query.actorId!]?.value || 0 }))
        .filter(r => (r.vis.band && RF_REL_LABEL[r.vis.band] && r.val >= 15) || (r.vis.observed && /positive/.test(r.vis.observed))).sort((a, b) => b.val - a.val);
      say('rows', null, rows.length ? rows.slice(0, 4).map(r => rfClaim(`${RF_DEF_BY_ID[r.x.id].name} — ${r.vis.band ? RF_REL_LABEL[r.vis.band] : r.vis.observed}.`, r.vis.band ? 'calculated' : 'inference')) : [rfClaim(`You can't see ${nm} building any stakeholder relationships.`, 'fact')]);
      if (s.fogOfWar) say('fog', null, [rfClaim(`Fog of war: only ${nm}'s observable actions (completed contracts, public requests) are used — hidden dealings are not shown.`, 'inference', 'high')]);
      break;
    }
    case 'project_stance': {
      const p = query.projectId ? s.lr.projects.find(x => x.id === query.projectId) : null;
      if (!p || !p.regionId) { say('none', null, [rfClaim('Name the project (e.g. “Which groups oppose the Inland Rail Hub?”).', 'inference', 'low')]); break; }
      title = `Stakeholders on ${p.title}`; shape = 'comparison';
      const rows = rfFactionsInRegion(st, p.regionId, 8).map(x => ({ x, stance: rfProjectStance(x.def, p.projectType, p.regionId!, s.regions) })).filter(r => r.stance !== 'neutral');
      say('rows', null, rows.length ? rows.map(r => rfClaim(`${r.x.def.name} (${rfInfluenceLabel(r.x.influence).toLowerCase()} influence): ${RF_STANCE_LABEL[r.stance]}${r.stance === 'opposes' && r.x.def.policyInterests.includes('automation_skeptic') ? ' — automation-heavy' : ''}.`, 'calculated')) : [rfClaim(`No active stakeholder has a strong view on ${p.title}.`, 'calculated')]);
      break;
    }
    case 'what_if_support': {
      if (!def || !f) break;
      title = `If you back ${def.name}`; shape = 'simulation';
      const req = st.requests.find(r => r.status === 'open' && r.factionId === def.id);
      say('them', 'With them', [rfClaim(`Relationship would likely improve (${req ? `delivering “${req.title}” is the clearest route` : 'by delivering their preferred contracts or infrastructure'}).`, 'projection', 'moderate')]);
      const target = req ? s.lr.projects.find(p => p.id === req.targetId) : null;
      const others = target && target.regionId ? rfFactionsInRegion(st, target.regionId, 8).filter(x => x.def.id !== def.id).map(x => ({ x, stance: rfProjectStance(x.def, target.projectType, target.regionId!, s.regions) })).filter(r => r.stance !== 'neutral') : [];
      const rivals = st.coalitions.filter(c => c.status === 'active' && !c.memberIds.includes(def.id) && f.priorities.some(p => p.targetId === c.targetId));
      if (others.length) say('others', 'Others', others.map(r => rfClaim(`${r.x.def.name}: ${RF_STANCE_WEIGHT[r.stance] > 0 ? 'would also approve' : 'would likely object'} (${RF_STANCE_LABEL[r.stance].toLowerCase()}).`, 'projection', 'low')));
      if (rivals.length) say('coal', 'Coalitions', rivals.map(c => rfClaim(`${c.memberIds.map(m => RF_DEF_BY_ID[m].name).join(' + ')} (${c.goal}) may push back.`, 'projection', 'low')));
      say('note', null, [rfClaim('Projection only — support happens through normal game actions (contracts, projects, requests).', 'projection', 'moderate')]);
      break;
    }
    case 'influence_why': {
      if (!def || !f) break;
      title = `${def.name}'s influence`; shape = 'explanation';
      const regs = f.activeRegions.slice().sort((a, b) => (f.influenceByRegion[b] || 0) - (f.influenceByRegion[a] || 0));
      say('now', null, regs.slice(0, 3).map(code => rfClaim(`${regName(code)}: ${rfInfluenceLabel(f.influenceByRegion[code] || 0)} — ${rfInfluenceWhy(def, f, code, s)}.`, 'calculated')));
      const shifts = st.derived.filter(d => d.factionId === def.id && d.kind === 'faction_influence_shift').slice(-2);
      if (shifts.length) say('shifts', 'Recent shifts', shifts.map(d => rfClaim(`${v101TimeWordCap(tw)} ${d.turn}: ${d.text} (${d.evidence[0] || ''})`, 'fact')));
      break;
    }
    case 'improve': {
      if (!def || !f) break;
      title = `Improving relations with ${def.name}`; shape = 'recommendation';
      const ideas: GIClaim[] = [];
      st.requests.filter(r => r.status === 'open' && r.factionId === def.id).forEach(r => ideas.push(rfClaim(`Answer their request: ${r.title} (by ${tw} ${r.deadlineTurn}).`, 'fact')));
      s.lr.contracts.filter(c => c.status === 'available' && (s.contractIssuers[c.id] === def.id || def.preferredContractTypes.includes(c.contractType))).slice(0, 2).forEach(c => ideas.push(rfClaim(`Complete “${c.title}”${s.contractIssuers[c.id] === def.id ? ' (their own contract)' : ''}.`, 'fact')));
      s.lr.projects.filter(p => (p.status === 'unlocked' || p.status === 'under_construction') && p.regionId && f.activeRegions.includes(p.regionId) && RF_STANCE_WEIGHT[rfProjectStance(def, p.projectType, p.regionId, s.regions)] > 0).slice(0, 2).forEach(p => ideas.push(rfClaim(`Fund ${p.title} (they ${rfProjectStance(def, p.projectType, p.regionId!, s.regions) === 'strongly_supports' ? 'strongly ' : ''}support it).`, 'fact')));
      say('ideas', null, ideas.length ? ideas.slice(0, 4) : [rfClaim(`Nothing they want is open right now; their priorities are: ${f.priorities.map(p => p.label).join('; ') || 'none'}.`, 'calculated')]);
      say('note', null, [rfClaim('These are ordinary game actions — no payment buys goodwill directly.', 'inference', 'high')]);
      break;
    }
    case 'command': {
      if (!def) break;
      title = query.command === 'focus' ? `Focus: ${def.name}` : `Not supporting ${def.name}`; shape = 'plan';
      say('ok', null, [rfClaim(query.command === 'focus' ? `Noted — actions that build support with ${def.name} will be highlighted. Nothing is executed automatically.` : `Noted — actions that answer ${def.name}'s requests will be ranked lower. Nothing is executed automatically.`, 'fact')]);
      break;
    }
  }
  if (!sections.length) say('none', null, [rfClaim('I could not find stakeholder information for that.', 'inference', 'low')]);
  return { title, sections, buttons, shape };
}

// ---- Factions UI ---------------------------------------------------------------------------------------

export const RegionStakeholdersPanel: React.FC<{
  view: RegionalFactionsWorldView | null; regionId: string; turn: number;
  onCommit: (requestId: string) => void; onChoose: (d: RFDilemma, optionId: string) => void; onFund?: (projectId: string) => void; onAsk?: (q: string) => void;
  /** V10.1 (SECTION 20BI): with these two, "Fund now" opens an amount chooser and a confirm step instead of spending all the cash at once (onFund is then not used). */
  fundPlanFor?: (projectId: string) => V101FundPlan | null; onFundAmount?: (projectId: string, amount: number) => void;
}> = ({ view, regionId, turn, onCommit, onChoose, onFund, onAsk, fundPlanFor, onFundAmount }) => {
  const [open, setOpen] = useState<string | null>(null);
  if (!view || !view.inputs) return null;
  const st = view.state; const s = view.inputs;
  const list = rfFactionsInRegion(st, regionId);
  if (!list.length) return null;
  const me = view.viewerId;
  const rivals = s.actors.filter(a => !view.viewerKeys.includes(a.id));
  const dilemma = rfBuildDilemmas(st, s, regionId)[0] || null;
  const decided = dilemma ? st.decisions.some(d => d.actorId === me && d.regionId === regionId && d.label.startsWith(dilemma.title) && turn - d.turn <= 4) : false;
  const conflict = st.conflictByRegion[regionId] || 'low';
  return (
    <section aria-labelledby={`rf-sh-${regionId}`} data-testid="rf-stakeholders" className="rounded-xl border border-indigo-500/40 p-3 text-xs space-y-2">
      <div className="flex items-baseline justify-between"><h4 id={`rf-sh-${regionId}`} className="font-bold text-sm">🏛 Stakeholders</h4>{conflict !== 'low' && <span className="text-amber-300">Conflict: {conflict}</span>}</div>
      <ul className="space-y-1">
        {list.map(x => {
          const rel = rfVisibleRelationship(st, x.def.id, me, view.viewerKeys, s.fogOfWar);
          const req = st.requests.find(r => r.status === 'open' && r.factionId === x.def.id && r.regionId === regionId);
          const committed = req ? st.commitments.some(c => c.requestId === req.id && c.actorId === me && c.compliance === 'pending') : false;
          const expanded = open === x.def.id;
          return (
            <li key={x.def.id} className="border-b border-slate-700/40 pb-1">
              <button type="button" className="w-full text-left" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : x.def.id)}>
                <span className="font-semibold">{x.def.name}</span> · Influence {rfInfluenceLabel(x.influence)} · You: {rel.band ? RF_REL_LABEL[rel.band] : '—'}
                {(() => { const p = x.f.priorities.find(y => y.regionId === regionId); const c = x.f.concerns.find(y => y.regionId === regionId); return <>{p && <div className="opacity-80">Priority: {p.label}</div>}{c && <div className="opacity-80">Concern: {c.label} ({c.severity})</div>}</>; })()}
              </button>
              {req && (
                <div className="mt-1 rounded border border-indigo-400/40 p-1" data-testid="rf-request">
                  <div><span className="font-semibold">Request:</span> {req.title} — by {view.timeWord === 'day' ? 'day' : 'round'} {req.deadlineTurn}{req.urgency === 'urgent' ? ' (urgent)' : ''}</div>
                  <div className="opacity-80">Why: {req.why} Possible reward: {v101RewardText(req.reward)}</div>
                  {(() => { const plan = req.type === 'fund_project' && fundPlanFor ? fundPlanFor(req.targetId) : null; return plan ? <div className="opacity-80" data-testid="v101-fund-need">Still needed: ${plan.remaining.toLocaleString('en-AU')} · you have ${plan.cash.toLocaleString('en-AU')}</div> : null; })()}
                  {committed ? <div className="text-emerald-300">You committed to this.</div> : <button type="button" className="underline" onClick={() => onCommit(req.id)}>Commit</button>}
                  {/* V10.1 (SECTION 20BI): a V10.1 match chooses and confirms the amount; the V10.0 button is kept as it was, but now says what it does. */}
                  {req.type === 'fund_project' && (fundPlanFor && onFundAmount ? (() => { const plan = fundPlanFor(req.targetId); return plan ? <V101FundNowChooser key={req.id} plan={plan} onConfirm={a => onFundAmount(req.targetId, a)} /> : null; })() : onFund && <button type="button" className="underline ml-2" title="Puts all your cash (up to what the project still needs) in at once" onClick={() => onFund(req.targetId)}>Fund now</button>)}
                </div>
              )}
              {expanded && (
                <div className="mt-1 space-y-0.5 pl-2" data-testid="rf-faction-detail">
                  <div className="opacity-90">{x.def.description}</div>
                  <div><span className="opacity-70">Cares about: </span>{x.def.supportedSectors.join(', ')}{x.def.opposedSectors.length ? `; resists ${x.def.opposedSectors.join(', ')}` : ''}</div>
                  <div><span className="opacity-70">Goals: </span>{x.f.currentGoals.filter(g => g.status === 'active').map(g => g.label).join('; ') || '—'}</div>
                  <div><span className="opacity-70">Influence: </span>{x.f.activeRegions.map(c => `${c} ${rfInfluenceLabel(x.f.influenceByRegion[c] || 0)}`).join(' · ')}</div>
                  <div><span className="opacity-70">Rivals: </span>{rivals.map(a => { const r = rfVisibleRelationship(st, x.def.id, a.id, view.viewerKeys, s.fogOfWar); return `${a.name}: ${r.band ? RF_REL_LABEL[r.band] : r.observed || 'hidden'}`; }).join(' · ') || '—'}</div>
                  <div><span className="opacity-70">Supports: </span>{x.def.preferredInfrastructure.map(t => t.replace(/_/g, ' ')).join(', ') || '—'}{(x.def.opposedInfrastructure.length || x.def.policyInterests.includes('automation_skeptic')) && <> · <span className="opacity-70">Opposes: </span>{[...x.def.opposedInfrastructure.map(t => t.replace(/_/g, ' ')), ...(x.def.policyInterests.includes('automation_skeptic') ? ['automation-heavy projects'] : [])].join(', ')}</>}</div>
                  <div><span className="opacity-70">With you: </span>{(x.f.relationshipsByActor[me]?.history || []).slice(-3).reverse().map(h => `${h.delta > 0 ? '+' : '−'} ${h.text}`).join(' · ') || 'no history yet'}</div>
                  {onAsk && <button type="button" className="underline" onClick={() => onAsk(`Show me ways to improve relations with the ${x.def.name}`)}>How do I improve relations?</button>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {dilemma && !decided && (
        <div className="rounded border border-amber-500/50 p-2 space-y-1" data-testid="rf-dilemma">
          <div className="font-bold">⚖ {dilemma.title}</div>
          <div className="opacity-80">{dilemma.need}.</div>
          {dilemma.options.map(o => (
            <div key={o.id} className="border-t border-slate-700/40 pt-1">
              <div className="font-semibold">{o.label}{o.cost !== null ? ` — $${Math.round(o.cost).toLocaleString('en-AU')}` : ''}</div>
              <div>{o.stances.filter(x => x.stance !== 'neutral').map(x => `${RF_DEF_BY_ID[x.factionId].name}: ${RF_STANCE_LABEL[x.stance]}`).join(' · ') || 'No stakeholder reaction'}</div>
              <div className="opacity-80">Expected: {o.effect.join('; ')}{o.risk.length ? ` · Risk: ${o.risk.join('; ')}` : ''}</div>
              <button type="button" className="underline" onClick={() => onChoose(dilemma, o.id)}>Choose</button>
            </div>
          ))}
          <div className="opacity-70">Choosing records your commitments; the work itself is done with normal game actions.</div>
        </div>
      )}
    </section>
  );
};

/** PLAY: new/urgent requests and commitments due soon (never a flood). */
export const FactionsPlayStrip: React.FC<{ view: RegionalFactionsWorldView | null; turn: number; onView: (regionId: string) => void; onCommit: (requestId: string) => void }> = ({ view, turn, onView, onCommit }) => {
  const [dismissed, setDismissed] = useState<string[]>([]);
  if (!view) return null;
  const st = view.state; const me = view.viewerId;
  const due = st.commitments.filter(c => c.actorId === me && c.compliance === 'pending').sort((a, b) => a.dueTurn - b.dueTurn);
  const fresh = st.requests.filter(r => r.status === 'open' && turn - r.issuedTurn <= 1 && !dismissed.includes(r.id) && !st.commitments.some(c => c.requestId === r.id && c.actorId === me)).sort((a, b) => (a.urgency === 'urgent' ? -1 : 1) - (b.urgency === 'urgent' ? -1 : 1) || a.id.localeCompare(b.id)).slice(0, 2);
  if (!due.length && !fresh.length) return null;
  return (
    <div className="rounded-xl border border-indigo-500/50 bg-indigo-500/5 p-2 text-xs space-y-1" data-testid="rf-play-strip" aria-label="Faction requests and commitments">
      {due.length > 0 && <div data-testid="rf-commitments"><span className="font-semibold">Faction commitments: </span>{due.slice(0, 3).map(c => `${RF_DEF_BY_ID[c.factionId].name} — ${c.promise} (${c.dueTurn - turn <= 0 ? 'due now' : `due in ${c.dueTurn - turn} ${view.timeWord === 'day' ? 'day' : 'round'}${c.dueTurn - turn === 1 ? '' : 's'}`})`).join(' · ')}</div>}
      {fresh.map(r => (
        <div key={r.id} className="flex items-start gap-2">
          <div className="flex-1"><span className="font-semibold">🏛 {RF_DEF_BY_ID[r.factionId].name}:</span> {r.title} by {view.timeWord === 'day' ? 'day' : 'round'} {r.deadlineTurn}{r.urgency === 'urgent' ? ' (urgent)' : ''}<div className="opacity-80">{r.why}</div></div>
          <button type="button" className="underline" onClick={() => onCommit(r.id)}>Commit</button>
          <button type="button" className="underline" onClick={() => onView(r.regionId)}>View</button>
          <button type="button" className="opacity-60 hover:opacity-100" aria-label="Dismiss faction request" onClick={() => setDismissed(x => [...x, r.id])}>✕</button>
        </div>
      ))}
    </div>
  );
};

/** LAB: raw faction state (developer surface; includes hidden values — never shown in PLAY). */
export const FactionInspector: React.FC<{ view: RegionalFactionsWorldView | null; theme: any }> = ({ view, theme }) => {
  const [sel, setSel] = useState<string>('');
  if (!view) return null;
  const st = view.state;
  const ids = Object.keys(st.factions).sort();
  const id = st.factions[sel] ? sel : ids[0];
  const f = st.factions[id]; const def = RF_DEF_BY_ID[id];
  if (!f || !def) return null;
  const d = st.diagnostics;
  const line = (k: string, v: React.ReactNode) => <div><span className="opacity-70">{k}: </span>{v}</div>;
  return (
    <section aria-labelledby="rf-lab-heading" data-testid="rf-lab-inspector" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs space-y-2`}>
      <h3 id="rf-lab-heading" className="font-bold text-sm">🏛 Faction & Stakeholder Inspector</h3>
      <label className="flex items-center gap-2">Faction <select aria-label="Inspect faction" value={id} onChange={e => setSel(e.target.value)} className="bg-transparent border rounded px-1">{ids.map(x => <option key={x} value={x}>{RF_DEF_BY_ID[x].name}</option>)}</select></label>
      <div data-testid="rf-lab-diag">Applied {d.eventsApplied} · ignored {d.eventsIgnored} · rounds {d.rounds} · requests issued {d.requestsIssued} / fulfilled {d.requestsFulfilled} / expired {d.requestsExpired} · coalitions {d.coalitionsFormed}/{d.coalitionsDissolved} · derived {d.derivedEmitted} · last {d.lastMs} ms · state rev {st.revision} · faction rev {f.revision}</div>
      {line('State', `${f.status} · type ${def.type} · home ${def.homeRegions.join(',')} · active ${f.activeRegions.join(',') || '—'}`)}
      {line('Regional influence', Object.entries(f.influenceByRegion).map(([k, v]) => `${k} ${v} (${rfInfluenceLabel(v)})`).join(' · ') || '—')}
      {line('Actor relationships (raw)', Object.entries(f.relationshipsByActor).map(([k, r]) => `${k} ${r.value} rel ${r.reliability}`).join(' · ') || '—')}
      {line('Priorities', f.priorities.map(p => `${p.label} [${p.goalType} ${p.score}]`).join(' | ') || '—')}
      {line('Concerns', f.concerns.map(c => `${c.label} ${c.severity} — ${c.cause}`).join(' | ') || '—')}
      {line('Goals', f.currentGoals.map(g => `${g.type} ${g.targetId || ''} ${g.status}`).join(' | ') || '—')}
      {line('Requests', st.requests.filter(r => r.factionId === id).map(r => `${r.title} ${r.status} R${r.issuedTurn}→R${r.deadlineTurn}${r.fulfilledBy ? ` by ${r.fulfilledBy}` : ''}`).join(' | ') || '—')}
      {line('Commitments', st.commitments.filter(c => c.factionId === id).map(c => `${c.actorId}: ${c.promise} ${c.compliance}`).join(' | ') || '—')}
      {line('Supported / opposed projects', `${def.preferredInfrastructure.join(', ') || '—'} / ${[...def.opposedInfrastructure, ...(def.policyInterests.includes('automation_skeptic') ? RF_AUTOMATION_HEAVY.map(x => `${x}*`) : [])].join(', ') || '—'}`)}
      {line('Coalitions', st.coalitions.map(c => `${c.status} ${c.kind} ${c.regionId} [${c.memberIds.join('+')}] ${c.goal}${c.reason ? ` (${c.reason})` : ''}`).join(' | ') || '—')}
      {line('Conflict by region', Object.entries(st.conflictByRegion).filter(([, v]) => v !== 'low').map(([k, v]) => `${k} ${v}`).join(' · ') || 'all low')}
      {line('World Reaction inputs / history', f.recentHistory.map(h => `R${h.turn} ${h.text}${h.sourceEventId ? ` [${h.sourceEventId}]` : ''}`).join(' | ') || '—')}
      {line('Relationship evidence (visibility)', Object.values(f.relationshipsByActor).flatMap(r => r.history).slice(-6).map(h => `R${h.turn} ${h.actorId} ${h.delta > 0 ? '+' : ''}${h.delta} ${h.text} [${h.public ? 'public' : 'private'}]`).join(' | ') || '—')}
      {line('Derived events', st.derived.filter(x => x.factionId === id).map(x => `R${x.turn} ${x.kind} depth ${x.reactionDepth}`).join(' | ') || '—')}
      {line('Preferences', `focus [${st.preferences.focus.join(', ')}] avoid [${st.preferences.avoid.join(', ')}]`)}
    </section>
  );
};

// ---- Regional Factions & Stakeholders 2.0 self-tests (deterministic fixtures) --------------------------


