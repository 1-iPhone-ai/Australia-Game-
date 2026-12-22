// <imports> written by `npm run imports`: do not edit this block
import React, { useMemo, useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import { PRESET_INFRASTRUCTURE_PROJECTS, REGIONS } from '../data/regions-challenges-goods';
import { type InfrastructureProject, type InfrastructureProjectType } from '../data/types';
import { type V9SelfTestResult } from '../screens/play-experience';
import { type GIAnswerSection, type GIAnswerShape, type GIClaim, type GIComposePart, type GIWorld } from '../advice/game-intelligence-2';
import { type StrategicWorldEvent, type SWRKind } from './world-reactions';
import { type LRClaim } from './living-regions';
import { type RegionalFactionsState, RF_FACTION_DEFS } from './factions';
import { V93_INFRASTRUCTURE_PROJECTS } from '../rules/scenarios-and-dilemmas';
import {
  NATIONAL_CONDITION_LABEL, NATIONAL_NETWORK_LABEL, NATIONAL_NETWORKS, type NationalNetworkCondition, type NationalNetworkKind, type NationalSystemsState,
  nsClaim, nsRegionInText,
} from './national-systems';
import { type IndustriesSupplyChainsState, INDUSTRY_LABEL, STRATEGIC_INDUSTRIES, type StrategicIndustryKind } from './industries';
import {
  INFRA_MATURITY_LABEL, INFRA_NETWORK_KINDS, INFRA_NETWORK_LABEL, INFRA_NETWORK_PROFILES, INFRA_ROLE_LABEL, type InfrastructureNetworkMaturity,
  type StrategicInfrastructureNetworkKind, type StrategicInfrastructureState,
} from './infrastructure';
import { runIsolatedSuite } from '../core/engine-integrity';
// </imports>
// ============================================================================
// SECTION 20V: V10.3 NATIONAL MEGAPROJECTS
// The multi-project PROGRAM layer only: identity, stages, prerequisites, funding/contributors, milestones,
// strategic choices, coordination, completion and national consequences. A program never builds, funds,
// maintains, repairs or bonuses a project itself — every stage REFERENCES canonical InfrastructureProject ids and
// reads their canonical status (never a duplicated progress counter). Capacity stays with V10.0, supply with V10.1,
// topology with V10.2. Program memory (proposals, contributions, choices, stage progress, milestones) is NOT
// derivable, so it is persisted in gameState.megaprojects; eligibility, views and assessments are re-derived.
// Funding policy: current-stage funding only (no pre-funding), capped at the stage remainder. Capital committed to
// an unfinished stage is strategically sunk: it stays with the program (kept if the program resumes) and is never
// refunded automatically; completed stages and their canonical projects always remain.
// Operations cost: none. Component maintenance is charged once by the Infrastructure Engine; the program layer adds
// no separate per-turn cost (MEGAPROJECT_OPERATIONS_COST_PER_TURN = 0, documented and asserted in tests).
// ============================================================================

export type MegaprojectKind = 'national_high_speed_rail' | 'eastern_energy_supergrid' | 'national_water_security' | 'australian_ai_compute_network'
  | 'northern_export_corridor' | 'green_hydrogen_export_network' | 'continental_digital_backbone' | 'national_freight_modernization';
export type MegaprojectStatus = 'unavailable' | 'eligible' | 'proposed' | 'committed' | 'under_construction' | 'partially_operational' | 'completed' | 'stalled' | 'suspended' | 'damaged';
/** Program-stage lifecycle (distinct from canonical InfrastructureStatus). A completed stage never becomes incomplete. */
export type MegaprojectStageStatus = 'planned' | 'awaiting_choice' | 'active' | 'funded' | 'completed' | 'stalled' | 'suspended' | 'abandoned';
export type MegaprojectPrerequisiteKind = 'network_condition' | 'industry_strength' | 'regional_development' | 'project_active' | 'capital' | 'faction_support' | 'scenario_flag';
export type MegaprojectCommandOp = 'propose' | 'commit' | 'contribute' | 'choose' | 'suspend' | 'resume';
export const MEGAPROJECT_STATUS_LABEL: Record<MegaprojectStatus, string> = { unavailable: 'Unavailable', eligible: 'Eligible', proposed: 'Proposed', committed: 'Committed', under_construction: 'Under construction', partially_operational: 'Partially operational', completed: 'Completed', stalled: 'Stalled', suspended: 'Suspended', damaged: 'Damaged' };
export const MEGAPROJECT_STATUS_ICON: Record<MegaprojectStatus, string> = { unavailable: '▫', eligible: '◇', proposed: '✎', committed: '🤝', under_construction: '🏗', partially_operational: '◐', completed: '✓', stalled: '⏸', suspended: '⏹', damaged: '⚠' };
export const MEGAPROJECT_STAGE_LABEL: Record<MegaprojectStageStatus, string> = { planned: 'Locked', awaiting_choice: 'Awaiting decision', active: 'Open for funding', funded: 'Funded — waiting on component projects', completed: 'Completed', stalled: 'Stalled', suspended: 'Suspended', abandoned: 'Abandoned' };
export const MEGAPROJECT_STAGE_ICON: Record<MegaprojectStageStatus, string> = { planned: '○', awaiting_choice: '?', active: '●', funded: '◍', completed: '✓', stalled: '⏸', suspended: '⏹', abandoned: '✕' };
export const V103_LIMITS = { programs: 8, contributions: 60, programHistory: 40, history: 80, evidence: 6, proposalLapseTurns: 8, suspendAbandonTurns: 10, minContribution: 250, aiMaxShareOfCash: 0.25, aiReserve: 6000, aiMaxContribution: 5000 } as const;
const V103_COND_RANK: Record<NationalNetworkCondition, number> = { surplus: 0, healthy: 1, strained: 2, bottlenecked: 3, critical: 4 };
const V103_MAT_RANK: Record<InfrastructureNetworkMaturity, number> = { fragmented: 0, emerging: 1, connected: 2, integrated: 3, national_backbone: 4 };

export interface MegaprojectPrerequisite {
  id: string; kind: MegaprojectPrerequisiteKind; label: string;
  /** Hard prerequisites sharing a group are alternatives (any one satisfies the group). */
  group?: string;
  /** Soft prerequisites never block — they inform risk and AI value (factions are an input, never a lock). */
  soft?: boolean;
  network?: NationalNetworkKind; atLeast?: NationalNetworkCondition; atMost?: NationalNetworkCondition;
  infraKind?: StrategicInfrastructureNetworkKind; minMaturity?: InfrastructureNetworkMaturity;
  industry?: StrategicIndustryKind; regionId?: string; minStrength?: number; minTier?: number;
  projectId?: string; minProjectStatus?: 'under_construction' | 'active'; amount?: number; minSupport?: number; flag?: string;
}
export interface MegaprojectPrereqResult { id: string; kind: MegaprojectPrerequisiteKind; label: string; met: boolean; soft: boolean; group: string; detail: string }
/**
 * Explicit, modest effects. 'component_network' effects come from canonical projects through V10.0/V10.1/V10.2 — the program
 * never applies them. 'program_coordination' effects are the ONLY program-level effects: delivered as World Reaction milestones
 * that Living Regions (bounded momentum) and Factions (relationships with contributors) interpret.
 */
export interface MegaprojectNetworkEffect { kind: 'component_network' | 'program_coordination'; network: StrategicInfrastructureNetworkKind | null; regionIds: string[]; projectIds: string[]; label: string; magnitude: number }
export interface MegaprojectStageDef {
  id: string; title: string; description: string; requiredCapital: number; requiredLabor: number; requiredRegionIds: string[]; requiredProjectIds: string[];
  prerequisites: MegaprojectPrerequisite[];
  /** Canonical projects OPENED for funding (locked → unlocked) when this stage starts — the program never funds or builds them. */
  unlocksProjectIds: string[];
  /** Canonical projects this stage brings into program operation when it completes (its component projects). */
  activatesProjectIds: string[];
  partialEffects: MegaprojectNetworkEffect[];
}
export type MegaprojectStageOverride = Partial<Pick<MegaprojectStageDef, 'requiredCapital' | 'requiredLabor' | 'requiredRegionIds' | 'requiredProjectIds' | 'unlocksProjectIds' | 'description' | 'prerequisites'>>;
export interface MegaprojectChoiceOption {
  id: string; label: string; description: string; tradeoffs: string[]; effectTags: string[]; stageOverrides: Record<string, MegaprojectStageOverride>; resilience: 'lower' | 'similar' | 'higher';
  /** Derived at load from canonical project costs / labour turns, V10.2 profiles and faction preferences (never hand-tuned). */
  costDelta: number; timeDelta: number; networkModifiers: MegaprojectNetworkEffect[]; factionHooks: string[];
}
/** Decided before its stage opens for funding (so the stage's requirements are known) — therefore always before completion. */
export interface MegaprojectChoice { id: string; stageId: string; title: string; description: string; options: MegaprojectChoiceOption[]; requiredBeforeStageCompletion: boolean }
export interface MegaprojectDefinition {
  kind: MegaprojectKind; title: string; icon: string; summary: string; focus: string[]; regionIds: string[]; primaryNetwork: NationalNetworkKind; infraKind: StrategicInfrastructureNetworkKind;
  eligibility: MegaprojectPrerequisite[]; stages: MegaprojectStageDef[]; choices: MegaprojectChoice[]; risks: string[]; completionEffects: MegaprojectNetworkEffect[]; capstoneProjectId: string;
}

// ---- Persisted program memory -----------------------------------------------------------------------------
export interface MegaprojectStage extends MegaprojectStageDef { status: MegaprojectStageStatus; progressCapital: number; progressLabor: number; startedTurn: number | null; completedTurn: number | null; stallReason: string | null }
export interface MegaprojectStageProgress { id: string; status: MegaprojectStageStatus; progressCapital: number; progressLabor: number; startedTurn: number | null; completedTurn: number | null; stallReason: string | null }
/** One executed contribution (provenance). Executes exactly once through the canonical action path. */
export interface MegaprojectContributionRecord { id: string; turn: number; actorId: string; teamId: string | null; stageId: string; capital: number; labor: number; kind: 'commitment' | 'capital' | 'labor' | 'capital_and_labor' }
export type MegaprojectHistoryKind = 'proposed' | 'committed' | 'stage_started' | 'stage_completed' | 'choice_made' | 'stalled' | 'resumed' | 'suspended' | 'completed' | 'abandoned';
export interface MegaprojectHistoryEntry { id: string; turn: number; megaprojectId: string; kind: MegaprojectHistoryKind; stageId?: string; actorId?: string; summary: string; sourceEventIds: string[] }
export interface MegaprojectEmitMemory { proposed: boolean; committed: boolean; stagesCompleted: number; partial: boolean; stalled: boolean; damaged: boolean; completed: boolean; abandoned: boolean }
export interface NationalMegaproject {
  id: string; kind: MegaprojectKind; status: MegaprojectStatus; proposedBy: string; proposedTeamId: string | null; proposedTurn: number; committedTurn: number | null; committedBy: string | null;
  completedTurn: number | null; suspendedTurn: number | null; suspendedBy: string | null; abandoned: boolean; closedReason: string | null;
  currentStageIndex: number; stages: MegaprojectStageProgress[];
  choices: Record<string, { optionId: string; actorId: string; turn: number }>;
  contributions: MegaprojectContributionRecord[]; contributorTotals: Record<string, { capital: number; labor: number; teamId: string | null }>; teamTotals: Record<string, number>;
  stallReason: string | null; history: MegaprojectHistoryEntry[]; emitted: MegaprojectEmitMemory; revision: number;
}
export interface MegaprojectsPersisted { schemaVersion: '10.3'; revision: number; seq: number; programs: Record<string, NationalMegaproject>; history: MegaprojectHistoryEntry[]; tracked: Record<string, string>; lastEvaluatedTurn: number; lastWorldHash: string }

export interface MegaprojectWorld {
  turn: number; totalDays: number; enabled: boolean; infrastructureEnabled: boolean; gameOver: boolean;
  projects: Record<string, { id: string; title: string; regionId: string | null; projectType: string; status: string; totalInvestedMoney: number; totalCost: number; laborTurnsRequired: number; maintenanceCostPerTurn: number; lockedReason?: string | null; contributions?: Record<string, number> }>;
  devTiers: Record<string, number>;
  national: NationalSystemsState | null; industries: IndustriesSupplyChainsState | null; networks: StrategicInfrastructureState | null;
  factions: RegionalFactionsState | null; flags: Record<string, any>;
}
export type MegaprojectDerivedKind = 'megaproject_proposed' | 'megaproject_committed' | 'megaproject_stage_completed' | 'megaproject_partially_operational' | 'megaproject_stalled' | 'megaproject_resumed' | 'megaproject_completed' | 'megaproject_abandoned';
export interface MegaprojectDerivedEvent { id: string; turn: number; kind: MegaprojectDerivedKind; programId: string; programKind: MegaprojectKind; regionIds: string[]; actorId: string | null; text: string; significance: 'meaningful' | 'major'; evidence: string[]; projectIds: string[]; projectTypes: string[]; contributorIds: string[] }
export interface MegaprojectCommand { op: MegaprojectCommandOp; kind?: MegaprojectKind; programId?: string; amount?: number; labor?: number; choiceId?: string; optionId?: string }
export interface MegaprojectActorContext { id: string; kind: 'human' | 'ai'; teamId: string | null; money: number; currentRegion: string | null; apRemaining: number; apCost: number; turnOwner: boolean }

// ---- Curated catalog (8 distinct programs over canonical project ids) -------------------------------------
const mpq = (id: string, kind: MegaprojectPrerequisiteKind, label: string, extra: Partial<MegaprojectPrerequisite> = {}): MegaprojectPrerequisite => ({ id, kind, label, ...extra });
const mps = (id: string, title: string, description: string, requiredCapital: number, requiredLabor: number, requiredRegionIds: string[], requiredProjectIds: string[], extra: { prerequisites?: MegaprojectPrerequisite[]; unlocks?: string[]; coordination?: string } = {}): MegaprojectStageDef =>
  ({ id, title, description, requiredCapital, requiredLabor, requiredRegionIds, requiredProjectIds, prerequisites: extra.prerequisites || [], unlocksProjectIds: extra.unlocks || [], activatesProjectIds: [...requiredProjectIds],
    partialEffects: extra.coordination ? [{ kind: 'program_coordination', network: null, regionIds: [...requiredRegionIds], projectIds: [], label: extra.coordination, magnitude: 0.03 }] : [] });
const mpo = (id: string, label: string, description: string, tradeoffs: string[], effectTags: string[], stageOverrides: Record<string, MegaprojectStageOverride>, resilience: MegaprojectChoiceOption['resilience']): MegaprojectChoiceOption =>
  ({ id, label, description, tradeoffs, effectTags, stageOverrides, resilience, costDelta: 0, timeDelta: 0, networkModifiers: [], factionHooks: [] });
const mpc = (id: string, stageId: string, title: string, description: string, options: MegaprojectChoiceOption[]): MegaprojectChoice => ({ id, stageId, title, description, options, requiredBeforeStageCompletion: true });
const uc = (projectId: string, label: string, group = 'traction'): MegaprojectPrerequisite => mpq(`pre_${projectId}`, 'project_active', label, { projectId, minProjectStatus: 'under_construction', group });
const fsSoft = mpq('factions', 'faction_support', 'Stakeholder support', { soft: true, minSupport: 0 });
const co = (regionIds: string[], label: string, magnitude = 0.05): MegaprojectNetworkEffect => ({ kind: 'program_coordination', network: null, regionIds, projectIds: [], label, magnitude });
const P_HSR = 'infra_hsr_nsw_vic', CAP_HSR = 'infra_v103_hsr_brisbane_extension', CAP_WATER = 'infra_v103_murray_water_grid', CAP_AI = 'infra_v103_sovereign_compute', CAP_NORTH = 'infra_v103_darwin_export_port';
const CAP_H2 = 'infra_v103_gladstone_hydrogen_hub', CAP_DIG = 'infra_v103_eastern_cable_landing', CAP_FR = 'infra_v103_parkes_freight_hub', GRID = 'infra_v93_national_grid';

export const MEGAPROJECT_DEFINITIONS: MegaprojectDefinition[] = [
  {
    kind: 'national_high_speed_rail', title: 'National High-Speed Rail Network', icon: '🚄', capstoneProjectId: CAP_HSR, focus: ['mobility', 'trade', 'east-coast integration'],
    summary: 'Sydney–Melbourne core, Canberra integration, a Brisbane extension and network commissioning: fast east-coast mobility, very long build.',
    regionIds: ['QLD', 'NSW', 'ACT', 'VIC'], primaryNetwork: 'freight', infraKind: 'mobility',
    eligibility: [uc(P_HSR, 'Sydney–Melbourne HSR under construction'), mpq('pre_nsw_dev', 'regional_development', 'NSW development tier 2+', { regionId: 'NSW', minTier: 2, group: 'traction' }),
      mpq('pre_freight', 'network_condition', 'Freight network under pressure (Strained or worse)', { network: 'freight', atLeast: 'strained', group: 'pressure' }), mpq('pre_mobility', 'network_condition', 'A mobility network exists', { infraKind: 'mobility', minMaturity: 'emerging', group: 'pressure' }),
      mpq('pre_capital', 'capital', 'National capital base ($15K+ cash to propose)', { amount: 15000 }), fsSoft],
    stages: [
      mps('hsr_core', 'Sydney–Melbourne Core', 'The canonical Sydney–Melbourne HSR corridor carries the trunk; the program coordinates stations, signalling and timetables.', 10000, 2, ['NSW', 'VIC'], [P_HSR]),
      mps('hsr_canberra', 'Canberra Integration', 'Brings Canberra into the south-east corridor through its technology base.', 12000, 2, ['ACT', 'NSW'], ['infra_tech_park_act']),
      mps('hsr_brisbane', 'Brisbane Extension', 'A dedicated fast line north to Brisbane, fed by the Queensland freight hub.', 14000, 3, ['QLD', 'NSW'], ['infra_inland_rail_qld', CAP_HSR],
        { unlocks: [CAP_HSR], prerequisites: [mpq('s3_qld_dev', 'regional_development', 'Queensland development tier 1+', { regionId: 'QLD', minTier: 1 })] }),
      mps('hsr_commission', 'Network Commissioning', 'Integrated timetabling, signalling and resilience across the whole corridor.', 8000, 2, ['NSW', 'VIC', 'QLD', 'ACT'], [],
        { prerequisites: [mpq('s4_mobility', 'network_condition', 'An operating mobility network', { infraKind: 'mobility', minMaturity: 'emerging' })], coordination: 'Integrated national timetabling' })
    ],
    choices: [
      mpc('canberra_model', 'hsr_canberra', 'Canberra anchor', 'Integrate Canberra through the technology park or the national research campus? (shared ACT site — funding one closes the other)', [
        mpo('tech_park', 'Technology park', 'Commercial technology anchor at the Canberra station precinct.', ['+ stronger commercial base (national standing gains)', '− costlier component project', '− closes the research-campus site'], ['commercial', 'technology'], {}, 'similar'),
        mpo('research_campus', 'National research campus', 'Public research anchor with broad institutional support.', ['+ cheaper component project', '+ research accessibility', '− weaker commercial return', '− closes the tech-park site'], ['research', 'public_good'], { hsr_canberra: { requiredProjectIds: ['infra_v93_act_research_campus'] } }, 'similar')
      ]),
      mpc('service_model', 'hsr_brisbane', 'Service model', 'Passenger priority on a dedicated line, or mixed mobility / trade integration on upgraded freight paths?', [
        mpo('passenger_priority', 'Passenger priority', 'A dedicated Brisbane HSR extension (a new canonical project opens).', ['+ full passenger speed and Queensland standing', '+ no conflict with freight', '− another large component project', '− longer build'], ['mobility', 'dedicated'], {}, 'higher'),
        mpo('mixed_trade', 'Mixed mobility / trade', 'Passenger services share the upgraded NSW interstate freight rail.', ['+ cheaper: reuses freight infrastructure', '+ trade benefits on the shared corridor', '− slower passenger service', '− freight and passengers compete for paths'], ['trade', 'shared_corridor'],
          { hsr_brisbane: { requiredProjectIds: ['infra_inland_rail_qld', 'infra_v102_nsw_interstate_rail'], unlocksProjectIds: [], requiredCapital: 11000 } }, 'lower')
      ])
    ],
    risks: ['Very long build: the trunk alone is a $150K canonical project.', 'Rivals travelling the corridor benefit without contributing (free-riding is allowed).', 'The Canberra anchor closes the competing ACT site.'],
    completionEffects: [co(['NSW', 'VIC', 'QLD', 'ACT'], 'East-coast fast rail commissioned')]
  },
  {
    kind: 'eastern_energy_supergrid', title: 'Eastern Energy Supergrid', icon: '⚡', capstoneProjectId: GRID, focus: ['energy sharing', 'redundancy', 'renewables', 'technology/manufacturing support'],
    summary: 'Firmed southern renewables, a Bass Strait link, an east-coast storage backbone and a national interconnector.',
    regionIds: ['SA', 'VIC', 'NSW', 'TAS'], primaryNetwork: 'energy', infraKind: 'energy',
    eligibility: [mpq('pre_energy', 'network_condition', 'Energy network under pressure (Strained or worse)', { network: 'energy', atLeast: 'strained', group: 'pressure' }), mpq('pre_energy_ind', 'industry_strength', 'Strong South Australian energy industry (55+)', { industry: 'energy', regionId: 'SA', minStrength: 55, group: 'pressure' }),
      uc('infra_v93_sa_renewable_grid', 'SA grid firming under construction'), uc('infra_wind_tas', 'Bass Strait wind under construction'), uc('infra_snowy_nsw', 'Snowy 2.0 under construction'), mpq('pre_historic', 'scenario_flag', 'Historic infrastructure opportunity', { flag: 'historic_infra', group: 'traction' }), fsSoft],
    stages: [
      mps('grid_south', 'Southern Firming', 'Batteries and interconnectors firm South Australian renewables for Victorian industry.', 10000, 2, ['SA', 'VIC'], ['infra_v93_sa_renewable_grid']),
      mps('grid_bass', 'Bass Strait Link', 'Tasmanian wind joins the mainland grid across Bass Strait.', 8000, 2, ['TAS', 'VIC'], ['infra_wind_tas']),
      mps('grid_storage', 'Storage Backbone', 'Deep storage that carries the east coast through still nights.', 9000, 2, ['NSW'], ['infra_snowy_nsw']),
      mps('grid_interconnector', 'National Interconnector', 'Opens the National Grid Interconnector for canonical funding and integrates the backbone.', 15000, 2, ['ACT', 'NSW', 'VIC'], [GRID], { unlocks: [GRID], coordination: 'Shared grid balancing' })
    ],
    choices: [
      mpc('storage_strategy', 'grid_storage', 'Storage strategy', 'One large pumped-hydro site, or distributed grid storage across Queensland and NSW?', [
        mpo('pumped_hydro', 'Pumped hydro (Snowy 2.0)', 'Deep long-duration storage at one site.', ['+ deep, cheap long-duration storage', '+ water storage benefits', '− one site is a single point of failure'], ['centralized', 'storage'], {}, 'lower'),
        mpo('distributed', 'Distributed grid storage', 'North Queensland grid storage plus extra coordination across Queensland and NSW.', ['+ no single site can stop the backbone', '+ brings Queensland into the grid', '− more coordination labour and capital', '− less firm through long still periods'], ['distributed', 'redundancy'],
          { grid_storage: { requiredProjectIds: ['infra_v93_qld_renewable_grid'], requiredRegionIds: ['QLD', 'NSW'], requiredCapital: 12000, requiredLabor: 4 } }, 'higher')
      ])
    ],
    risks: ['Data centres and hydrogen compete for the same southern capacity.', 'The interconnector is a $240K canonical project.'],
    completionEffects: [co(['SA', 'VIC', 'NSW', 'TAS'], 'National grid integrated')]
  },
  {
    kind: 'national_water_security', title: 'National Water Security Program', icon: '💧', capstoneProjectId: CAP_WATER, focus: ['desalination', 'water pipelines', 'regional resilience', 'agricultural support'],
    summary: 'SA desalination, interregional water infrastructure, an agricultural resilience program and national coordination.',
    regionIds: ['SA', 'NSW', 'QLD', 'VIC'], primaryNetwork: 'water', infraKind: 'water',
    eligibility: [mpq('pre_water', 'network_condition', 'Water network under pressure (Strained or worse)', { network: 'water', atLeast: 'strained', group: 'pressure' }), mpq('pre_agri', 'industry_strength', 'Strong agriculture (55+) anywhere', { industry: 'agriculture', minStrength: 55, group: 'pressure' }),
      uc('infra_desal_sa', 'Adelaide desalination under construction'), uc('infra_v93_sa_water_pipeline', 'Murray pipeline under construction'), uc('infra_snowy_nsw', 'Snowy 2.0 under construction'), fsSoft],
    stages: [
      mps('water_desal', 'SA Desalination Expansion', 'A climate-independent base supply for Adelaide.', 8000, 2, ['SA'], ['infra_desal_sa']),
      mps('water_interregional', 'Interregional Water Infrastructure', 'Moves water between states through a new inter-state water grid.', 12000, 2, ['NSW', 'SA'], [CAP_WATER], { unlocks: [CAP_WATER] }),
      mps('water_agri', 'Agricultural Resilience Program', 'Drought-resilient allocations for the farming regions.', 9000, 2, ['NSW', 'QLD'], [],
        { prerequisites: [mpq('s3_agri_nsw', 'industry_strength', 'NSW agriculture 40+', { industry: 'agriculture', regionId: 'NSW', minStrength: 40, group: 'agri' }), mpq('s3_agri_qld', 'industry_strength', 'Queensland agriculture 40+', { industry: 'agriculture', regionId: 'QLD', minStrength: 40, group: 'agri' }),
          mpq('s3_water', 'network_condition', 'Water network no worse than Strained', { network: 'water', atMost: 'strained' })], coordination: 'Drought-resilient allocations' }),
      mps('water_coord', 'National Coordination', 'A national water-sharing framework across all participating states.', 6000, 2, ['SA', 'NSW', 'VIC', 'QLD'], [],
        { prerequisites: [mpq('s4_water_net', 'network_condition', 'An operating water network', { infraKind: 'water', minMaturity: 'emerging' })], coordination: 'Cross-region water coordination' })
    ],
    choices: [
      mpc('water_architecture', 'water_interregional', 'Water architecture', 'Centralised capacity through one inter-state grid, or distributed regional resilience?', [
        mpo('centralized_capacity', 'Centralised capacity', 'One large inter-state water grid (a new canonical project opens).', ['+ highest transfer capacity', '+ one integrated system', '− large new component project', '− the single grid is a single point of failure'], ['centralized', 'capacity'], {}, 'lower'),
        mpo('distributed_resilience', 'Distributed regional resilience', 'Snowy storage plus regional coordination crews in NSW, Queensland and Victoria.', ['+ storage spread across regions', '+ reuses existing canonical storage', '− more labour across three states', '− lower peak transfer capacity'], ['distributed', 'redundancy'],
          { water_interregional: { requiredProjectIds: ['infra_snowy_nsw'], requiredRegionIds: ['NSW', 'QLD', 'VIC'], unlocksProjectIds: [], requiredCapital: 13000, requiredLabor: 4 } }, 'higher')
      ])
    ],
    risks: ['Desalination and the Murray pipeline share a site — funding the pipeline closes stage 1.', 'Agricultural resilience stalls while the water network is bottlenecked.'],
    completionEffects: [co(['SA', 'NSW', 'VIC', 'QLD'], 'Water secured nationally')]
  },
  {
    kind: 'australian_ai_compute_network', title: 'Australian AI Compute Network', icon: '🧠', capstoneProjectId: CAP_AI, focus: ['research', 'digital', 'energy', 'technology'],
    summary: 'A research anchor, national compute capacity (centralised or distributed) and network commissioning.',
    regionIds: ['ACT', 'NSW', 'VIC', 'SA'], primaryNetwork: 'digital', infraKind: 'digital',
    eligibility: [mpq('pre_research', 'industry_strength', 'ACT research strong (50+)', { industry: 'research', regionId: 'ACT', minStrength: 50 }),
      mpq('pre_tech_vic', 'industry_strength', 'VIC technology strong (50+)', { industry: 'technology', regionId: 'VIC', minStrength: 50, group: 'tech' }), mpq('pre_tech_nsw', 'industry_strength', 'NSW technology strong (50+)', { industry: 'technology', regionId: 'NSW', minStrength: 50, group: 'tech' }),
      mpq('pre_digital', 'network_condition', 'Digital network at least Connected', { infraKind: 'digital', minMaturity: 'connected' }),
      mpq('pre_power', 'network_condition', 'Energy not Critical (compute needs power headroom)', { network: 'energy', atMost: 'bottlenecked' }),
      uc('infra_v93_vic_data_center', 'Melbourne data centre under construction'), uc('infra_tech_park_act', 'Canberra tech park under construction'), uc('infra_v93_act_research_campus', 'National research campus under construction'), fsSoft],
    stages: [
      mps('ai_research', 'Research Anchor', 'National research capability in Canberra.', 9000, 2, ['ACT'], ['infra_v93_act_research_campus']),
      mps('ai_compute', 'Compute Capacity', 'Sovereign compute capacity in Canberra (a new canonical project opens).', 12000, 2, ['ACT', 'NSW'], [CAP_AI],
        { unlocks: [CAP_AI], prerequisites: [mpq('s2_power', 'network_condition', 'Energy not Critical', { network: 'energy', atMost: 'bottlenecked' })] }),
      mps('ai_commission', 'National Compute Commissioning', 'Connects compute to researchers and industry across the national network.', 8000, 2, ['ACT', 'NSW', 'VIC'], [],
        { prerequisites: [mpq('s3_power', 'network_condition', 'Energy not Critical', { network: 'energy', atMost: 'bottlenecked' }), mpq('s3_digital', 'network_condition', 'An operating digital network', { infraKind: 'digital', minMaturity: 'emerging' })], coordination: 'National digital interoperability' })
    ],
    choices: [
      mpc('research_model', 'ai_research', 'Research model', 'Public research campus or industry tech park? (shared ACT research budget — the other closes)', [
        mpo('public_research', 'Public research campus', 'Broad national standing and institutional support.', ['+ broad faction support', '+ cheaper component', '− slower commercial return'], ['research', 'public_good'], {}, 'similar'),
        mpo('industry_park', 'Industry tech park', 'A commercial technology base.', ['+ stronger commercial base', '− costlier component', '− narrower support'], ['commercial', 'technology'], { ai_research: { requiredProjectIds: ['infra_tech_park_act'], requiredCapital: 11000 } }, 'similar')
      ]),
      mpc('compute_architecture', 'ai_compute', 'Compute architecture', 'Centralised sovereign compute in Canberra, or distributed compute across Victoria and South Australia?', [
        mpo('centralized', 'Centralised compute (ACT + NSW)', 'One sovereign facility in Canberra.', ['+ higher peak efficiency', '+ lower construction complexity (one site)', '− higher concentration risk', '− heavy draw on one grid region'], ['centralized', 'efficiency'], {}, 'lower'),
        mpo('distributed', 'Distributed compute (ACT + NSW + VIC + SA)', 'The Melbourne data centre plus SA grid firming for clean power.', ['+ redundancy across regions', '+ stronger national connectivity', '− higher capital and energy requirements', '− slower completion'], ['distributed', 'redundancy'],
          { ai_compute: { requiredProjectIds: ['infra_v93_vic_data_center', 'infra_v93_sa_renewable_grid'], requiredRegionIds: ['VIC', 'SA', 'NSW'], unlocksProjectIds: [], requiredCapital: 16000, requiredLabor: 4 } }, 'higher')
      ])
    ],
    risks: ['The Melbourne data centre closes the Victorian manufacturing precinct (shared grid site).', 'Compute stages stall if the energy network becomes critical.'],
    completionEffects: [co(['ACT', 'NSW', 'VIC'], 'Sovereign AI capability online')]
  },
  {
    kind: 'northern_export_corridor', title: 'Northern Export Corridor', icon: '🚢', capstoneProjectId: CAP_NORTH, focus: ['resources', 'ports', 'remote logistics', 'trade'],
    summary: 'Darwin gateway logistics, a Pilbara haul link, a Queensland export port and a deep-water Darwin port.',
    regionIds: ['WA', 'NT', 'QLD'], primaryNetwork: 'trade', infraKind: 'trade',
    eligibility: [mpq('pre_mining', 'industry_strength', 'Mining strength 55+', { industry: 'mining', minStrength: 55, group: 'pressure' }), mpq('pre_trade', 'network_condition', 'Trade network under pressure (Strained or worse)', { network: 'trade', atLeast: 'strained', group: 'pressure' }),
      uc('infra_v93_nt_gateway', 'Darwin gateway under construction'), uc('infra_subsea_nt', 'Darwin cable hub under construction'), uc('infra_v93_wa_freight_rail', 'Pilbara freight rail under construction'), uc('infra_v93_qld_port_automated', 'Automated QLD port under construction'), uc('infra_v93_qld_port_partnership', 'Partnership QLD port under construction'), fsSoft],
    stages: [
      mps('north_gateway', 'Darwin Gateway', 'A frontier logistics base for northern trade.', 8000, 2, ['NT'], ['infra_v93_nt_gateway']),
      mps('north_pilbara', 'Pilbara Haul Link', 'Heavy-haul rail from the Pilbara mines.', 9000, 2, ['WA'], ['infra_v93_wa_freight_rail'], { prerequisites: [mpq('s2_mining', 'industry_strength', 'WA mining 40+ (export demand)', { industry: 'mining', regionId: 'WA', minStrength: 40 })] }),
      mps('north_qld_port', 'Queensland Export Port', 'Export berths for the north-east.', 10000, 2, ['QLD'], ['infra_v93_qld_port_automated']),
      mps('north_darwin_port', 'Darwin Deep-Water Port', 'Opens the Darwin export port for canonical funding.', 12000, 2, ['NT', 'WA'], [CAP_NORTH], { unlocks: [CAP_NORTH], coordination: 'Northern export coordination' })
    ],
    choices: [
      mpc('port_model', 'north_qld_port', 'Port model', 'Automated berths or a labour-partnership expansion? (same site — the other closes)', [
        mpo('automated', 'Automated berths', 'High-productivity automated berths.', ['+ higher throughput and trade discount', '− labour groups oppose'], ['automation', 'throughput'], {}, 'similar'),
        mpo('partnership', 'Labour partnership', 'A slower expansion built with the unions.', ['+ labour support and standing', '− slower and costlier'], ['labour', 'standing'], { north_qld_port: { requiredProjectIds: ['infra_v93_qld_port_partnership'], requiredCapital: 11000 } }, 'similar')
      ])
    ],
    risks: ['The two Queensland port options share a site.', 'A single northern gateway is a critical point until the second port is built.'],
    completionEffects: [co(['NT', 'QLD', 'WA'], 'Northern exports flowing')]
  },
  {
    kind: 'green_hydrogen_export_network', title: 'Green Hydrogen Export Network', icon: '⚗', capstoneProjectId: CAP_H2, focus: ['renewables', 'energy', 'export infrastructure', 'trade'],
    summary: 'Renewable feedstock, firmed generation and a Gladstone hydrogen export hub.',
    regionIds: ['WA', 'SA', 'QLD'], primaryNetwork: 'energy', infraKind: 'energy',
    eligibility: [mpq('pre_energy_ind', 'industry_strength', 'Energy industry strength 50+', { industry: 'energy', minStrength: 50 }),
      uc('infra_hydrogen_wa', 'Pilbara hydrogen under construction'), uc('infra_v93_sa_renewable_grid', 'SA grid firming under construction'), uc('infra_v93_qld_renewable_grid', 'North Queensland grid under construction'),
      mpq('pre_headroom', 'network_condition', 'Energy at most Strained (hydrogen needs spare power)', { network: 'energy', atMost: 'strained' }), fsSoft],
    stages: [
      mps('h2_feedstock', 'Renewable Feedstock', 'Electrolysis-grade renewable supply.', 10000, 2, ['WA'], ['infra_hydrogen_wa']),
      mps('h2_firming', 'Firmed Generation', 'Queensland generation to firm the export chain.', 9000, 2, ['QLD'], ['infra_v93_qld_renewable_grid'], { prerequisites: [mpq('s2_headroom', 'network_condition', 'Energy not Critical', { network: 'energy', atMost: 'bottlenecked' })] }),
      mps('h2_export', 'Gladstone Export Hub', 'Opens the Gladstone hydrogen export hub for canonical funding.', 14000, 2, ['QLD', 'WA'], [CAP_H2], { unlocks: [CAP_H2], coordination: 'Hydrogen export coordination' })
    ],
    choices: [
      mpc('feedstock_region', 'h2_feedstock', 'Feedstock region', 'Pilbara hydrogen first, or South Australian renewables first?', [
        mpo('pilbara_first', 'Pilbara first', 'A world-scale export terminal in the Pilbara.', ['+ world-scale export capacity', '− very large component project', '− closes the Pilbara logistics site'], ['export_scale'], {}, 'similar'),
        mpo('southern_first', 'South Australia first', 'Builds on SA grid firming.', ['+ cheaper start', '+ firms the southern grid too', '− smaller export scale'], ['renewables', 'grid'], { h2_feedstock: { requiredProjectIds: ['infra_v93_sa_renewable_grid'], requiredRegionIds: ['SA'], requiredCapital: 8000 } }, 'similar')
      ])
    ],
    risks: ['Hydrogen competes with data centres and industry for energy headroom.', 'The Pilbara terminal closes the remote logistics base.'],
    completionEffects: [co(['WA', 'QLD', 'SA'], 'Hydrogen export network operating')]
  },
  {
    kind: 'continental_digital_backbone', title: 'Continental Digital Backbone', icon: '🛰', capstoneProjectId: CAP_DIG, focus: ['digital resilience', 'research connectivity', 'technology'],
    summary: 'A northern cable gateway, national data capacity, a second international landing and a western reach.',
    regionIds: ['NT', 'ACT', 'NSW', 'VIC', 'WA'], primaryNetwork: 'digital', infraKind: 'digital',
    eligibility: [mpq('pre_digital', 'network_condition', 'A digital network exists', { infraKind: 'digital', minMaturity: 'emerging', group: 'pressure' }), mpq('pre_tech', 'industry_strength', 'Technology industry strength 45+', { industry: 'technology', minStrength: 45, group: 'pressure' }),
      uc('infra_subsea_nt', 'Darwin cable hub under construction'), uc('infra_v93_vic_data_center', 'Melbourne data centre under construction'), fsSoft],
    stages: [
      mps('dig_gateway', 'Northern Cable Gateway', 'International capacity through Darwin.', 8000, 2, ['NT'], ['infra_subsea_nt']),
      mps('dig_capacity', 'National Data Capacity', 'A national data anchor for the backbone.', 9000, 2, ['VIC'], ['infra_v93_vic_data_center']),
      mps('dig_landing', 'Second International Landing', 'Opens an east-coast cable landing — redundancy for the whole backbone.', 11000, 2, ['NSW'], [CAP_DIG], { unlocks: [CAP_DIG] }),
      mps('dig_west', 'Western Reach', 'Brings Western Australia onto the backbone.', 7000, 2, ['WA', 'NT'], [], { prerequisites: [mpq('s4_wa_dev', 'regional_development', 'WA development tier 1+', { regionId: 'WA', minTier: 1 })], coordination: 'National digital interoperability' })
    ],
    choices: [
      mpc('network_priority', 'dig_capacity', 'Network priority', 'Enterprise data capacity or a public research network?', [
        mpo('enterprise', 'Enterprise capacity', 'Commercial data capacity in Melbourne.', ['+ stronger economic return', '− heavy power draw', '− closes the VIC manufacturing precinct'], ['commercial'], {}, 'similar'),
        mpo('public_research', 'Public research network', 'Routes through the national research campus.', ['+ broad support', '+ research connectivity', '− lower commercial return', '− closes the ACT tech park'], ['research', 'public_good'], { dig_capacity: { requiredProjectIds: ['infra_v93_act_research_campus'], requiredRegionIds: ['ACT'], requiredCapital: 10000 } }, 'similar')
      ])
    ],
    risks: ['Until the second landing, Darwin is a single international gateway.'],
    completionEffects: [co(['NT', 'NSW', 'VIC', 'WA'], 'Redundant continental backbone')]
  },
  {
    kind: 'national_freight_modernization', title: 'National Freight Modernisation Program', icon: '🚆', capstoneProjectId: CAP_FR, focus: ['freight continuity', 'supply-chain resilience', 'national trade'],
    summary: 'A priority freight corridor, a northern freight hub and a national freight control hub. Useful long before every state is connected.',
    regionIds: ['WA', 'SA', 'VIC', 'NSW', 'QLD', 'NT'], primaryNetwork: 'freight', infraKind: 'freight',
    eligibility: [mpq('pre_freight', 'network_condition', 'Freight network under pressure (Strained or worse)', { network: 'freight', atLeast: 'strained', group: 'pressure' }), mpq('pre_freight_net', 'network_condition', 'A connected freight network exists', { infraKind: 'freight', minMaturity: 'connected', group: 'pressure' }),
      uc('infra_v102_nsw_interstate_rail', 'NSW interstate rail under construction'), uc('infra_v102_sa_freight_corridor', 'Adelaide freight corridor under construction'), uc('infra_inland_rail_qld', 'Inland rail hub under construction'), uc('infra_v93_wa_freight_rail', 'Pilbara freight rail under construction'), fsSoft],
    stages: [
      mps('fr_corridor', 'Priority Corridor', 'Upgrade the priority interstate freight corridor.', 10000, 2, ['NSW', 'VIC'], ['infra_v102_nsw_interstate_rail', 'infra_v102_vic_freight_terminal']),
      mps('fr_north', 'Northern Freight Hub', 'The inland rail hub ties Queensland into the corridor.', 8000, 2, ['QLD'], ['infra_inland_rail_qld'], { prerequisites: [mpq('s2_mining', 'industry_strength', 'Mining 40+ somewhere (freight demand)', { industry: 'mining', minStrength: 40 })] }),
      mps('fr_parkes', 'National Freight Control Hub', 'Opens the Parkes freight control hub for canonical funding.', 12000, 2, ['NSW'], [CAP_FR], { unlocks: [CAP_FR], coordination: 'National freight network management' })
    ],
    choices: [
      mpc('corridor_priority', 'fr_corridor', 'Corridor priority', 'East-coast spine first, or the trans-continental link?', [
        mpo('east_coast', 'East-coast spine', 'Serves the densest freight demand first.', ['+ highest immediate demand', '− Western Australia stays on one route'], ['demand'], {}, 'similar'),
        mpo('transcontinental', 'Trans-continental link', 'Links Western Australia through Adelaide.', ['+ an alternative to NSW routes', '+ WA mining access', '− longer, costlier corridor'], ['redundancy', 'mining'], { fr_corridor: { requiredRegionIds: ['SA', 'WA'], requiredProjectIds: ['infra_v102_sa_freight_corridor', 'infra_v93_wa_freight_rail'], requiredCapital: 11000 } }, 'higher')
      ])
    ],
    risks: ['Freight hubs are critical points until the network has redundancy.', 'Low freight demand lowers the immediate strategic value.'],
    completionEffects: [co(['NSW', 'VIC', 'QLD', 'SA'], 'Freight modernised')]
  }
];
export const MEGAPROJECT_DEF_BY_KIND: Record<MegaprojectKind, MegaprojectDefinition> = Object.fromEntries(MEGAPROJECT_DEFINITIONS.map(d => [d.kind, d])) as Record<MegaprojectKind, MegaprojectDefinition>;
export const megaprojectIdFor = (kind: MegaprojectKind) => `mp_${kind}`;
/** Locked reason marker for capstones: only the owning program stage opens them. */
export const V103_CAPSTONE_LOCK_PREFIX = 'Opens with the national program: ';

// ---- Helpers ----------------------------------------------------------------------------------------------
export const v103N = (v: any, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
export const v103Functional = (status: string | undefined) => status === 'active' || status === 'upgraded';
const v103Started = (status: string | undefined) => status === 'under_construction' || v103Functional(status) || status === 'damaged';
const V103_PROJECT_INDEX: Record<string, InfrastructureProject> = Object.fromEntries([...PRESET_INFRASTRUCTURE_PROJECTS, ...V93_INFRASTRUCTURE_PROJECTS].map(p => [p.id, p]));
/** Network role of one canonical component (from the V10.2 sidecar profile — the program never applies it). */
export function megaprojectComponentEffects(projectIds: string[]): MegaprojectNetworkEffect[] {
  const out: MegaprojectNetworkEffect[] = [];
  projectIds.forEach(id => { const p = V103_PROJECT_INDEX[id]; const prof = p ? INFRA_NETWORK_PROFILES[p.projectType] : null; if (!p || !prof) return;
    prof.contributesTo.filter(c => c.role !== 'local_support').forEach(c => out.push({ kind: 'component_network', network: c.network, regionIds: [p.regionId], projectIds: [id], label: `${p.title}: ${INFRA_NETWORK_LABEL[c.network]} ${INFRA_ROLE_LABEL[c.role].toLowerCase()}`, magnitude: c.capacityWeight })); });
  return out;
}
// Derive every option's cost/time deltas, network modifiers and faction hooks from canonical data (deterministic, at load).
MEGAPROJECT_DEFINITIONS.forEach(def => def.choices.forEach(ch => {
  const measure = (o: MegaprojectChoiceOption) => {
    const st = def.stages.find(s => s.id === ch.stageId)!; const ov = o.stageOverrides[ch.stageId] || {};
    const ids = ov.requiredProjectIds || st.requiredProjectIds;
    return { cost: v103N(ov.requiredCapital ?? st.requiredCapital) + ids.reduce((a, id) => a + v103N(V103_PROJECT_INDEX[id]?.totalCost), 0), time: ids.reduce((a, id) => a + v103N(V103_PROJECT_INDEX[id]?.laborTurnsRequired), 0) + v103N(ov.requiredLabor ?? st.requiredLabor) - st.requiredLabor, ids };
  };
  const base = measure(ch.options[0]);
  ch.options.forEach(o => {
    const m = measure(o); o.costDelta = m.cost - base.cost; o.timeDelta = m.time - base.time; o.networkModifiers = megaprojectComponentEffects(m.ids);
    const types = new Set(m.ids.map(id => V103_PROJECT_INDEX[id]?.projectType).filter(Boolean) as string[]);
    o.factionHooks = RF_FACTION_DEFS.filter(f => !f.emergent).flatMap(f => (Array.from(types).some(t => f.preferredInfrastructure.includes(t)) ? [`${f.name} supports`] : Array.from(types).some(t => f.opposedInfrastructure.includes(t)) ? [`${f.name} opposes`] : [])).slice(0, 4);
  });
}));

export function createEmptyMegaprojectsPersisted(): MegaprojectsPersisted { return { schemaVersion: '10.3', revision: 0, seq: 0, programs: {}, history: [], tracked: {}, lastEvaluatedTurn: 0, lastWorldHash: '' }; }

/** Effective stage definitions after the program's persistent choices are applied (deterministic). */
export function megaprojectStageDefs(def: MegaprojectDefinition, choices: Record<string, { optionId: string }> = {}): MegaprojectStageDef[] {
  return def.stages.map(s => {
    let out: MegaprojectStageDef = { ...s, requiredRegionIds: [...s.requiredRegionIds], requiredProjectIds: [...s.requiredProjectIds], unlocksProjectIds: [...s.unlocksProjectIds], prerequisites: [...s.prerequisites] };
    def.choices.forEach(c => { const pick = choices[c.id]; const opt = pick ? c.options.find(o => o.id === pick.optionId) : null; const ov = opt?.stageOverrides[s.id]; if (ov) out = { ...out, ...ov }; });
    out.activatesProjectIds = [...out.requiredProjectIds];
    out.partialEffects = [...megaprojectComponentEffects(out.requiredProjectIds), ...s.partialEffects.filter(e => e.kind === 'program_coordination').map(e => ({ ...e, regionIds: [...out.requiredRegionIds] }))];
    return out;
  });
}
export function megaprojectStageView(p: NationalMegaproject): MegaprojectStage[] {
  const defs = megaprojectStageDefs(MEGAPROJECT_DEF_BY_KIND[p.kind], p.choices);
  return defs.map((d, i) => ({ ...d, ...(p.stages[i] || { id: d.id, status: 'planned', progressCapital: 0, progressLabor: 0, startedTurn: null, completedTurn: null, stallReason: null }) }));
}
/** The choice (if any) that must be decided before a stage can open. */
export function megaprojectPendingChoice(p: NationalMegaproject, stageIndex: number): MegaprojectChoice | null {
  const def = MEGAPROJECT_DEF_BY_KIND[p.kind]; const stageId = def.stages[stageIndex]?.id;
  return def.choices.find(c => c.stageId === stageId && !p.choices[c.id]) || null;
}
/** Spec stage lifecycle (locked / available / active / completed) for display and the inspector. */
export function megaprojectStageSpecStatus(p: NationalMegaproject, i: number): 'locked' | 'available' | 'active' | 'completed' {
  const s = p.stages[i]; if (!s) return 'locked';
  if (s.status === 'completed') return 'completed';
  if (i !== p.currentStageIndex || p.committedTurn === null || p.abandoned) return 'locked';
  return s.progressCapital > 0 || s.progressLabor > 0 ? 'active' : 'available';
}

/** Program-level stakeholder support from REAL faction preferences (−1 … +1). An input, never a lock. */
export function megaprojectFactionSupport(def: MegaprojectDefinition, world: Pick<MegaprojectWorld, 'factions' | 'projects'>, choices: Record<string, { optionId: string }> = {}): { score: number; supporters: string[]; opponents: string[] } {
  const types = new Set<string>();
  megaprojectStageDefs(def, choices).forEach(s => s.requiredProjectIds.forEach(id => { const t = world.projects[id]?.projectType || V103_PROJECT_INDEX[id]?.projectType; if (t) types.add(t); }));
  let wsum = 0, ssum = 0; const supporters: string[] = [], opponents: string[] = [];
  RF_FACTION_DEFS.forEach(fd => {
    const live = world.factions?.factions?.[fd.id];
    if (live && live.status !== 'active') return;
    if (!live && fd.emergent) return;
    const inf = def.regionIds.reduce((a, r) => a + (live ? v103N(live.influenceByRegion?.[r]) : (fd.homeRegions.includes(r) ? 0.5 : 0)), 0);
    if (inf <= 0) return;
    let stance = 0, n = 0;
    types.forEach(t => { if (fd.preferredInfrastructure.includes(t)) { stance += 1; n++; } else if (fd.opposedInfrastructure.includes(t)) { stance -= 1; n++; } else if (fd.conditionalInfrastructure.includes(t)) { stance += 0.3; n++; } });
    if (!n) return;
    const s = stance / n; wsum += inf; ssum += inf * s;
    if (s > 0.25) supporters.push(fd.name); else if (s < -0.25) opponents.push(fd.name);
  });
  return { score: wsum ? Math.round((ssum / wsum) * 100) / 100 : 0, supporters: supporters.slice(0, 4), opponents: opponents.slice(0, 4) };
}

/** Evaluate one prerequisite against REAL systems only (V10.0 / V10.1 / V10.2 / canonical projects / dev tiers / factions / content flags). */
export function evaluateMegaprojectPrerequisite(p: MegaprojectPrerequisite, world: MegaprojectWorld, def?: MegaprojectDefinition, actor?: Pick<MegaprojectActorContext, 'money'> | null): MegaprojectPrereqResult {
  const r = (met: boolean, detail: string): MegaprojectPrereqResult => ({ id: p.id, kind: p.kind, label: p.label, met, soft: Boolean(p.soft), group: p.group || p.id, detail });
  switch (p.kind) {
    case 'network_condition': {
      if (p.infraKind) {
        const nets = (world.networks?.networks || []).filter(n => n.networkKind === p.infraKind && (!p.regionId || n.regionIds.includes(p.regionId)));
        const best = nets.reduce((m, n) => Math.max(m, V103_MAT_RANK[n.maturity]), -1);
        if (best < 0) return r(false, world.networks ? `No ${INFRA_NETWORK_LABEL[p.infraKind].toLowerCase()} network yet` : 'Strategic networks unavailable');
        const need = p.minMaturity || 'emerging'; const bestLabel = (Object.keys(V103_MAT_RANK) as InfrastructureNetworkMaturity[]).find(k => V103_MAT_RANK[k] === best)!;
        return r(best >= V103_MAT_RANK[need], `${INFRA_NETWORK_LABEL[p.infraKind]} network is ${INFRA_MATURITY_LABEL[bestLabel]} (needs ${INFRA_MATURITY_LABEL[need]})`);
      }
      const net = p.network || 'freight'; const cond = world.national?.national?.[net]?.condition;
      if (!cond) return r(false, 'National Systems unavailable');
      const rank = V103_COND_RANK[cond];
      if (p.atLeast && rank < V103_COND_RANK[p.atLeast]) return r(false, `${NATIONAL_NETWORK_LABEL[net]} is ${NATIONAL_CONDITION_LABEL[cond]} (needs ${NATIONAL_CONDITION_LABEL[p.atLeast]} or worse)`);
      if (p.atMost && rank > V103_COND_RANK[p.atMost]) return r(false, `${NATIONAL_NETWORK_LABEL[net]} is ${NATIONAL_CONDITION_LABEL[cond]} (needs ${NATIONAL_CONDITION_LABEL[p.atMost]} or better)`);
      return r(true, `${NATIONAL_NETWORK_LABEL[net]} is ${NATIONAL_CONDITION_LABEL[cond]}`);
    }
    case 'industry_strength': {
      const k = p.industry || 'energy'; const regs = world.industries?.regions || {};
      if (!world.industries) return r(false, 'Industries unavailable');
      const vals = (p.regionId ? [p.regionId] : Object.keys(regs)).map(c => ({ c, v: v103N(regs[c]?.industries?.[k]?.strength) }));
      const best = vals.reduce((m, x) => (x.v > m.v ? x : m), { c: p.regionId || '', v: 0 });
      return r(best.v >= v103N(p.minStrength, 50), `${INDUSTRY_LABEL[k]} strength ${Math.round(best.v)}${best.c ? ` in ${best.c}` : ''} (needs ${v103N(p.minStrength, 50)})`);
    }
    case 'regional_development': { const t = v103N(world.devTiers[p.regionId || ''], 0); return r(t >= v103N(p.minTier, 1), `${p.regionId} development tier ${t} (needs ${v103N(p.minTier, 1)})`); }
    case 'project_active': {
      const pr = world.projects[p.projectId || '']; if (!pr) return r(false, `Unknown project ${p.projectId}`);
      const ok = p.minProjectStatus === 'active' ? v103Functional(pr.status) : v103Started(pr.status);
      return r(ok, `${pr.title}: ${pr.status.replace(/_/g, ' ')}`);
    }
    case 'capital': { if (!actor) return r(true, 'Checked against the acting team\'s cash'); return r(actor.money >= v103N(p.amount), `Cash $${Math.round(actor.money).toLocaleString('en-AU')} (needs $${v103N(p.amount).toLocaleString('en-AU')})`); }
    case 'faction_support': {
      const s = def ? megaprojectFactionSupport(def, world) : { score: 0, supporters: [], opponents: [] };
      return r(s.score >= v103N(p.minSupport, 0), `Stakeholder support ${s.score >= 0 ? '+' : ''}${s.score}${s.supporters.length ? ` · for: ${s.supporters.join(', ')}` : ''}${s.opponents.length ? ` · against: ${s.opponents.join(', ')}` : ''}`);
    }
    case 'scenario_flag': return r(Boolean(world.flags?.[p.flag || '']), world.flags?.[p.flag || ''] ? 'Active in this match' : 'Not active in this match');
  }
  return r(false, 'Unknown prerequisite');
}
/** Hard groups must each have ≥1 met member; soft prerequisites never block. */
export function evaluateMegaprojectPrereqSet(list: MegaprojectPrerequisite[], world: MegaprojectWorld, def?: MegaprojectDefinition, actor?: Pick<MegaprojectActorContext, 'money'> | null): { met: boolean; results: MegaprojectPrereqResult[]; missing: string[] } {
  const results = list.map(p => evaluateMegaprojectPrerequisite(p, world, def, actor));
  const groups: Record<string, MegaprojectPrereqResult[]> = {};
  results.filter(x => !x.soft).forEach(x => { (groups[x.group] = groups[x.group] || []).push(x); });
  const missing = Object.values(groups).filter(g => !g.some(x => x.met)).map(g => g.length > 1 ? `one of: ${g.map(x => x.label).join(' / ')}` : g[0].label);
  return { met: missing.length === 0, results, missing };
}

/** Intentional pacing: short matches get one focused program; 60-day matches support full programs. */
export function megaprojectPacing(totalDays: number): { concurrent: number; perMatch: number } {
  const d = v103N(totalDays, 30);
  if (d <= 20) return { concurrent: 1, perMatch: 1 };
  if (d <= 45) return { concurrent: 2, perMatch: 2 };
  return { concurrent: 2, perMatch: 3 };
}
const v103IsOpen = (p: NationalMegaproject) => !p.abandoned && p.status !== 'completed';

export interface MegaprojectEligibilityRow { kind: MegaprojectKind; title: string; icon: string; status: MegaprojectStatus; eligible: boolean; reasons: string[]; prereqs: MegaprojectPrereqResult[]; support: { score: number; supporters: string[]; opponents: string[] } }
/** World-state eligibility (no level locks): systems on, prerequisites met, and the program-pacing caps. */
export function megaprojectEligibility(world: MegaprojectWorld, persisted: MegaprojectsPersisted | null, actor?: Pick<MegaprojectActorContext, 'money'> | null): MegaprojectEligibilityRow[] {
  const programs = Object.values(persisted?.programs || {});
  const pace = megaprojectPacing(world.totalDays);
  const open = programs.filter(v103IsOpen).length;
  return MEGAPROJECT_DEFINITIONS.map(def => {
    const existing = persisted?.programs?.[megaprojectIdFor(def.kind)] || null;
    const set = evaluateMegaprojectPrereqSet(def.eligibility, world, def, actor);
    const support = megaprojectFactionSupport(def, world);
    const reasons: string[] = [];
    if (existing) return { kind: def.kind, title: def.title, icon: def.icon, status: existing.status, eligible: false, reasons: existing.abandoned ? ['Abandoned this match'] : [], prereqs: set.results, support };
    if (!world.enabled) reasons.push('National Megaprojects are off in Settings');
    if (!world.infrastructureEnabled) reasons.push('State infrastructure is off — programs need canonical component projects');
    if (world.gameOver) reasons.push('The match is over');
    reasons.push(...set.missing.map(m => `Needs ${m}`));
    if (open >= pace.concurrent) reasons.push(`Program capacity reached (${pace.concurrent} active at once in a ${world.totalDays}-day match)`);
    if (programs.length >= pace.perMatch) reasons.push(`Programs are rare: ${pace.perMatch} per ${world.totalDays}-day match`);
    const eligible = reasons.length === 0;
    return { kind: def.kind, title: def.title, icon: def.icon, status: eligible ? 'eligible' : 'unavailable', eligible, reasons, prereqs: set.results, support };
  });
}

export function megaprojectWorldHash(world: MegaprojectWorld, persisted: MegaprojectsPersisted | null): string {
  let h = 2166136261 >>> 0;
  const mix = (s: string) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } };
  mix(`${world.turn}|${world.totalDays}|${world.enabled}|${world.infrastructureEnabled}|${world.gameOver}|${persisted?.revision ?? -1}`);
  Object.keys(world.projects).sort().forEach(id => mix(`${id}:${world.projects[id].status}:${world.projects[id].lockedReason ? 1 : 0}`));
  Object.keys(world.devTiers).sort().forEach(r => mix(`${r}${world.devTiers[r]}`));
  NATIONAL_NETWORKS.forEach(n => mix(world.national?.national?.[n]?.condition || '-'));
  (world.networks?.networks || []).forEach(n => mix(`${n.id}${n.maturity}`));
  if (world.industries) Object.keys(world.industries.regions).sort().forEach(r => STRATEGIC_INDUSTRIES.forEach(k => mix(String(Math.round(v103N(world.industries!.regions[r]?.industries?.[k]?.strength) / 5)))));
  Object.keys(world.flags || {}).sort().forEach(k => mix(`${k}=${world.flags[k] ? 1 : 0}`));
  if (world.factions) Object.keys(world.factions.factions || {}).sort().forEach(k => mix(`${k}${world.factions!.factions[k].status}`));
  return h.toString(36);
}

export function buildMegaprojectWorld(src: { turn: number; totalDays?: number; enabled?: boolean; infrastructureEnabled?: boolean; gameOver?: boolean; projects: Record<string, any> | any[] | null | undefined; regionalDevLevels?: Record<string, any> | null; national?: NationalSystemsState | null; industries?: IndustriesSupplyChainsState | null; networks?: StrategicInfrastructureState | null; factions?: RegionalFactionsState | null; flags?: Record<string, any> | null }): MegaprojectWorld {
  const list: any[] = Array.isArray(src.projects) ? src.projects : Object.values(src.projects || {});
  const projects: MegaprojectWorld['projects'] = {};
  list.forEach(p => { if (p && typeof p.id === 'string') projects[p.id] = { id: p.id, title: String(p.title || p.id), regionId: p.regionId || p.stateCode || null, projectType: String(p.projectType || ''), status: String(p.status || 'unlocked'), totalInvestedMoney: v103N(p.totalInvestedMoney), totalCost: v103N(p.totalCost, 1),
    laborTurnsRequired: v103N(p.laborTurnsRequired, 3), maintenanceCostPerTurn: v103N(p.maintenanceCostPerTurn), lockedReason: p.lockedReason || null, contributions: p.contributions && typeof p.contributions === 'object' ? { ...p.contributions } : undefined }; });
  const devTiers: Record<string, number> = {};
  Object.entries(src.regionalDevLevels || {}).forEach(([k, v]: [string, any]) => { devTiers[k] = v103N(v?.tier); });
  return { turn: v103N(src.turn, 1), totalDays: v103N(src.totalDays, 30), enabled: src.enabled !== false, infrastructureEnabled: Boolean(src.infrastructureEnabled), gameOver: Boolean(src.gameOver), projects, devTiers,
    national: src.national || null, industries: src.industries || null, networks: src.networks || null, factions: src.factions || null, flags: src.flags || {} };
}

// ---- Commands (the ONE validation used by the reducer, the AI and the UI) --------------------------------
function v103Clone(p: MegaprojectsPersisted): MegaprojectsPersisted { return JSON.parse(JSON.stringify(p)); }
function v103PushHistory(state: MegaprojectsPersisted, prog: NationalMegaproject, kind: MegaprojectHistoryKind, turn: number, actorId: string | null, summary: string, stageId?: string, sourceEventIds: string[] = []) {
  state.seq += 1;
  const e: MegaprojectHistoryEntry = { id: `${prog.id}:h${state.seq}`, turn, megaprojectId: prog.id, kind, ...(stageId ? { stageId } : {}), ...(actorId ? { actorId } : {}), summary: summary.slice(0, 200), sourceEventIds: sourceEventIds.slice(0, 4) };
  prog.history = [...prog.history, e].slice(-V103_LIMITS.programHistory);
  state.history = [...state.history, e].slice(-V103_LIMITS.history);
}
export function megaprojectAuthority(p: NationalMegaproject, actorId: string, teamId: string | null): boolean {
  if (p.proposedBy === actorId || (teamId && p.proposedTeamId === teamId)) return true;
  const totals = Object.entries(p.contributorTotals);
  if (!totals.length) return false;
  const top = totals.reduce((m, x) => (x[1].capital + x[1].labor * 1000 > m[1].capital + m[1].labor * 1000 ? x : m));
  return top[0] === actorId || (Boolean(teamId) && top[1].teamId === teamId);
}
/** Tracking is a viewer preference (PLAY line / Current Focus), not a game action: no AP, no money. */
export function setMegaprojectTracked(prev: MegaprojectsPersisted | null, actorId: string, programId: string | null): MegaprojectsPersisted {
  const s = v103Clone(prev || createEmptyMegaprojectsPersisted());
  if (programId && s.programs[programId]) s.tracked[actorId] = programId; else delete s.tracked[actorId];
  s.revision += 1; return s;
}

export interface MegaprojectCommandResult { ok: boolean; reason: string | null; persisted: MegaprojectsPersisted; moneySpent: number; laborApplied: number; programId: string | null }
/**
 * Validate + apply one command to program memory (pure). Money is NOT touched here — the caller (reduceGameAction for the
 * human path, executeAiAction for the rival) deducts exactly `moneySpent` from the real actor once.
 */
export function applyMegaprojectCommand(prev: MegaprojectsPersisted | null, cmd: MegaprojectCommand, actor: MegaprojectActorContext, world: MegaprojectWorld): MegaprojectCommandResult {
  const base = prev || createEmptyMegaprojectsPersisted();
  const fail = (reason: string): MegaprojectCommandResult => ({ ok: false, reason, persisted: base, moneySpent: 0, laborApplied: 0, programId: null });
  if (world.gameOver) return fail('The match is over.');
  if (!world.enabled) return fail('National Megaprojects are off in Settings.');
  if (!actor.turnOwner) return fail('It is not your turn.');
  if (actor.apRemaining < actor.apCost) return fail('No actions left this turn.');
  const turn = world.turn;
  const state = v103Clone(base);
  const bump = (p: NationalMegaproject) => { p.revision += 1; state.revision += 1; };
  if (cmd.op === 'propose') {
    const kind = cmd.kind; if (!kind || !MEGAPROJECT_DEF_BY_KIND[kind]) return fail('Unknown program.');
    const row = megaprojectEligibility(world, base, actor).find(r => r.kind === kind)!;
    if (!row.eligible) return fail(row.reasons[0] || 'Not eligible yet.');
    const def = MEGAPROJECT_DEF_BY_KIND[kind]; const id = megaprojectIdFor(kind);
    const prog: NationalMegaproject = { id, kind, status: 'proposed', proposedBy: actor.id, proposedTeamId: actor.teamId, proposedTurn: turn, committedTurn: null, committedBy: null, completedTurn: null, suspendedTurn: null, suspendedBy: null, abandoned: false, closedReason: null,
      currentStageIndex: 0, stages: def.stages.map(s => ({ id: s.id, status: 'planned', progressCapital: 0, progressLabor: 0, startedTurn: null, completedTurn: null, stallReason: null })), choices: {}, contributions: [], contributorTotals: {}, teamTotals: {}, stallReason: null, history: [],
      emitted: { proposed: false, committed: false, stagesCompleted: 0, partial: false, stalled: false, damaged: false, completed: false, abandoned: false }, revision: 0 };
    state.programs[id] = prog; v103PushHistory(state, prog, 'proposed', turn, actor.id, `${def.title} proposed`);
    bump(prog);
    return { ok: true, reason: null, persisted: state, moneySpent: 0, laborApplied: 0, programId: id };
  }
  const prog = cmd.programId ? state.programs[cmd.programId] : (cmd.kind ? state.programs[megaprojectIdFor(cmd.kind)] : null);
  if (!prog) return fail('No such program.');
  const def = MEGAPROJECT_DEF_BY_KIND[prog.kind];
  if (prog.abandoned) return fail('This program was abandoned.');
  if (prog.status === 'completed') return fail('This program is already complete.');
  if (cmd.op === 'choose') {
    const ch = def.choices.find(c => c.id === cmd.choiceId); if (!ch) return fail('Unknown decision.');
    if (prog.choices[ch.id]) return fail('This decision is already made — program choices are permanent.');
    const opt = ch.options.find(o => o.id === cmd.optionId); if (!opt) return fail('Unknown option.');
    const gateIdx = def.stages.findIndex(s => s.id === ch.stageId);
    if (gateIdx >= 0 && (prog.stages[gateIdx]?.status === 'completed' || gateIdx < prog.currentStageIndex)) return fail('That stage is already built.');
    if (!megaprojectAuthority(prog, actor.id, actor.teamId) && !prog.contributorTotals[actor.id]) return fail('Only the proposer or a contributor can decide program design.');
    prog.choices[ch.id] = { optionId: opt.id, actorId: actor.id, turn };
    v103PushHistory(state, prog, 'choice_made', turn, actor.id, `${ch.title}: ${opt.label}`, ch.stageId);
    bump(prog);
    return { ok: true, reason: null, persisted: state, moneySpent: 0, laborApplied: 0, programId: prog.id };
  }
  if (cmd.op === 'suspend') {
    if (prog.status === 'suspended') return fail('Already suspended.');
    if (!megaprojectAuthority(prog, actor.id, actor.teamId)) return fail('Only the proposer or the largest contributor can suspend the program.');
    prog.status = 'suspended'; prog.suspendedTurn = turn; prog.suspendedBy = actor.id;
    prog.stages.forEach(s => { if (s.status !== 'completed') s.status = 'suspended'; });
    v103PushHistory(state, prog, 'suspended', turn, actor.id, `${def.title} suspended — completed stages keep operating; capital in the unfinished stage stays committed (no refund)`);
    bump(prog);
    return { ok: true, reason: null, persisted: state, moneySpent: 0, laborApplied: 0, programId: prog.id };
  }
  if (cmd.op === 'resume') {
    if (prog.status !== 'suspended') return fail('The program is not suspended.');
    if (!megaprojectAuthority(prog, actor.id, actor.teamId)) return fail('Only the proposer or the largest contributor can resume the program.');
    prog.status = prog.committedTurn !== null ? 'committed' : 'proposed'; prog.suspendedTurn = null; prog.suspendedBy = null;
    prog.stages.forEach(s => { if (s.status === 'suspended') s.status = 'planned'; });
    v103PushHistory(state, prog, 'resumed', turn, actor.id, `${def.title} resumed with all progress intact`);
    bump(prog);
    return { ok: true, reason: null, persisted: state, moneySpent: 0, laborApplied: 0, programId: prog.id };
  }
  // commit / contribute — current-stage funding only, capped at the stage remainder.
  if (prog.status === 'suspended') return fail('The program is suspended.');
  if (cmd.op === 'commit' && prog.committedTurn !== null) return fail('Already committed.');
  if (cmd.op === 'contribute' && prog.committedTurn === null) return fail('Commit the program first.');
  if (prog.status === 'stalled' || prog.status === 'damaged') return fail(`${prog.status === 'damaged' ? 'Damaged' : 'Stalled'}: ${prog.stallReason || 'a prerequisite is missing'}.`);
  const idx = prog.currentStageIndex; const st = prog.stages[idx];
  if (!st) return fail('No open stage.');
  const pending = megaprojectPendingChoice(prog, idx);
  if (pending) return fail(`Decide “${pending.title}” first.`);
  if (st.status === 'stalled') return fail(`Stage stalled: ${st.stallReason || 'prerequisite missing'}.`);
  const sdef = megaprojectStageDefs(def, prog.choices)[idx];
  const capLeft = Math.max(0, sdef.requiredCapital - st.progressCapital);
  const laborLeft = Math.max(0, sdef.requiredLabor - st.progressLabor);
  const want = Math.max(0, Math.floor(v103N(cmd.amount)));
  const capital = Math.min(want, capLeft);
  let labor = Math.min(Math.max(0, Math.floor(v103N(cmd.labor))), 1, laborLeft);
  if (labor > 0) {
    const regs = sdef.requiredRegionIds.length ? sdef.requiredRegionIds : def.regionIds;
    if (!actor.currentRegion || !regs.includes(actor.currentRegion)) { if (!capital) return fail(`Labour must be on site: travel to ${regs.join(' / ')}.`); labor = 0; }
  }
  if (capital <= 0 && labor <= 0) return fail(capLeft <= 0 && laborLeft <= 0 ? 'This stage is fully funded — it completes when its component projects are active.' : 'A contribution must add capital or on-site labour.');
  if (capital > 0 && capital < Math.min(V103_LIMITS.minContribution, capLeft)) return fail(`Minimum contribution is $${Math.min(V103_LIMITS.minContribution, capLeft).toLocaleString('en-AU')}.`);
  if (capital > actor.money) return fail(`Not enough cash ($${Math.round(actor.money).toLocaleString('en-AU')} available).`);
  if (cmd.op === 'commit' && capital <= 0) return fail('Commitment needs a capital contribution.');
  st.progressCapital += capital; st.progressLabor += labor;
  if (st.startedTurn === null) st.startedTurn = turn;
  state.seq += 1;
  const contrib: MegaprojectContributionRecord = { id: `${prog.id}:c${state.seq}`, turn, actorId: actor.id, teamId: actor.teamId, stageId: st.id, capital, labor, kind: cmd.op === 'commit' ? 'commitment' : capital && labor ? 'capital_and_labor' : capital ? 'capital' : 'labor' };
  prog.contributions = [...prog.contributions, contrib].slice(-V103_LIMITS.contributions);
  const tot = prog.contributorTotals[actor.id] || { capital: 0, labor: 0, teamId: actor.teamId };
  prog.contributorTotals[actor.id] = { capital: tot.capital + capital, labor: tot.labor + labor, teamId: actor.teamId };
  if (actor.teamId) prog.teamTotals[actor.teamId] = v103N(prog.teamTotals[actor.teamId]) + capital;
  // Contributions are recorded in the program's contribution list (provenance) and the Activity Ledger — never as program history.
  if (cmd.op === 'commit') { prog.committedTurn = turn; prog.committedBy = actor.id; prog.status = 'committed'; v103PushHistory(state, prog, 'committed', turn, actor.id, `${def.title} committed with $${capital.toLocaleString('en-AU')}`, st.id); }
  bump(prog);
  return { ok: true, reason: null, persisted: state, moneySpent: capital, laborApplied: labor, programId: prog.id };
}

// ---- Evaluation (stage progression / stall / resume / completion — deterministic, idempotent) -------------
export interface MegaprojectAdvanceResult { persisted: MegaprojectsPersisted; events: MegaprojectDerivedEvent[]; unlockProjectIds: string[]; changed: boolean }
/** Canonical locked projects a stage may open: v10.3 capstones and the content-gated national grid. */
export function megaprojectCanUnlock(p: MegaprojectWorld['projects'][string] | undefined): boolean {
  return Boolean(p && p.status === 'locked' && (!p.lockedReason || String(p.lockedReason).startsWith(V103_CAPSTONE_LOCK_PREFIX)));
}
export function applyMegaprojectUnlocks(projects: Record<string, any>, ids: string[]): Record<string, any> {
  let out = projects;
  ids.forEach(id => { const p = projects?.[id]; if (p && p.status === 'locked' && (!p.lockedReason || String(p.lockedReason).startsWith(V103_CAPSTONE_LOCK_PREFIX))) { if (out === projects) out = { ...projects }; out[id] = { ...p, status: 'unlocked', lockedReason: undefined }; } });
  return out;
}

export function advanceNationalMegaprojects(prevIn: MegaprojectsPersisted | null, world: MegaprojectWorld): MegaprojectAdvanceResult {
  const prev = prevIn || createEmptyMegaprojectsPersisted();
  const state = v103Clone(prev);
  const events: MegaprojectDerivedEvent[] = []; const unlocks: string[] = [];
  const turn = world.turn;
  const ev = (prog: NationalMegaproject, kind: MegaprojectDerivedKind, text: string, regionIds: string[], significance: 'meaningful' | 'major', projectIds: string[] = [], evidence: string[] = []): string => {
    const id = `mpe:${prog.id}:${kind}:${turn}:${events.length}`;
    events.push({ id, turn, kind, programId: prog.id, programKind: prog.kind, regionIds: regionIds.filter(r => REGIONS[r]), actorId: null, text, significance, evidence: evidence.slice(0, V103_LIMITS.evidence), projectIds,
      projectTypes: Array.from(new Set(projectIds.map(pid => world.projects[pid]?.projectType).filter(Boolean) as string[])), contributorIds: Object.keys(prog.contributorTotals).sort() });
    return id;
  };
  Object.values(state.programs).sort((a, b) => a.id.localeCompare(b.id)).forEach(prog => {
    const def = MEGAPROJECT_DEF_BY_KIND[prog.kind]; if (!def) return;
    const defs = megaprojectStageDefs(def, prog.choices);
    if (!prog.emitted.proposed) { prog.emitted.proposed = true; ev(prog, 'megaproject_proposed', `${def.title} proposed — ${def.summary}`, def.regionIds, 'meaningful'); }
    if (prog.committedTurn !== null && !prog.emitted.committed) { prog.emitted.committed = true; ev(prog, 'megaproject_committed', `${def.title} committed: stage 1 “${defs[0].title}” is open for funding.`, defs[0].requiredRegionIds, 'major'); }
    if (prog.abandoned) return;
    // Lapse / abandonment (bounded, deterministic). Completed stages and their canonical projects always remain.
    if (prog.committedTurn === null && prog.status === 'proposed' && turn - prog.proposedTurn >= V103_LIMITS.proposalLapseTurns) {
      prog.abandoned = true; prog.closedReason = 'Proposal lapsed without a commitment'; prog.status = 'suspended';
      prog.emitted.abandoned = true;
      const eid = ev(prog, 'megaproject_abandoned', `${def.title} lapsed: no team committed funding within ${V103_LIMITS.proposalLapseTurns} turns.`, def.regionIds, 'meaningful');
      v103PushHistory(state, prog, 'abandoned', turn, null, `${def.title} lapsed — nobody committed funding`, undefined, [eid]);
      return;
    }
    if (prog.status === 'suspended') {
      if (prog.suspendedTurn !== null && turn - prog.suspendedTurn >= V103_LIMITS.suspendAbandonTurns) {
        prog.abandoned = true; prog.closedReason = 'Suspended too long — future stages abandoned';
        prog.stages.forEach(s => { if (s.status !== 'completed') s.status = 'abandoned'; });
        const done = prog.stages.filter(s => s.status === 'completed').length;
        prog.emitted.abandoned = true;
        const eid = ev(prog, 'megaproject_abandoned', `${def.title} abandoned after a long suspension. ${done} completed stage(s) and their projects keep operating.`, def.regionIds, 'major');
        v103PushHistory(state, prog, 'abandoned', turn, null, `${def.title} abandoned at stage ${done}/${prog.stages.length} — completed stages remain`, undefined, [eid]);
      }
      return;
    }
    // Damage to a completed stage's canonical component degrades the program (the stage itself stays completed).
    const damaged: Array<{ id: string; stage: number }> = [];
    prog.stages.forEach((s, i) => { if (s.status === 'completed') defs[i].requiredProjectIds.forEach(id => { if (world.projects[id]?.status === 'damaged') damaged.push({ id, stage: i }); }); });
    // Current stage progression (at most one completion per evaluation — pacing).
    if (prog.committedTurn !== null) {
      const idx = prog.currentStageIndex; const s = prog.stages[idx]; const d = defs[idx];
      if (s && d) {
        const choice = megaprojectPendingChoice(prog, idx);
        const reasons: string[] = damaged.map(x => `${world.projects[x.id]?.title || x.id} (stage ${x.stage + 1} “${defs[x.stage].title}”) is damaged`);
        if (!choice) {
          const pre = evaluateMegaprojectPrereqSet(d.prerequisites, world, def);
          reasons.push(...pre.missing.map(m => `needs ${m}`));
          d.requiredProjectIds.forEach(id => { const pr = world.projects[id]; if (!pr) reasons.push(`component ${id} is missing`); else if (pr.status === 'locked' && !d.unlocksProjectIds.includes(id)) reasons.push(`${pr.title} is closed${pr.lockedReason ? ` (${pr.lockedReason})` : ''}`); else if (pr.status === 'damaged') reasons.push(`${pr.title} is damaged`); });
        }
        const wasStalled = s.status === 'stalled';
        if (choice && !damaged.length) {
          if (wasStalled) { const eid = ev(prog, 'megaproject_resumed', `${def.title} resumed — “${d.title}” now awaits the “${choice.title}” decision.`, d.requiredRegionIds, 'meaningful', d.requiredProjectIds); v103PushHistory(state, prog, 'resumed', turn, null, `${d.title} resumed`, d.id, [eid]); }
          s.status = 'awaiting_choice'; s.stallReason = null;
        }
        else if (reasons.length) {
          s.status = 'stalled'; s.stallReason = reasons[0];
          if (!wasStalled) { const eid = ev(prog, 'megaproject_stalled', `${def.title} stalled at “${d.title}”: ${reasons[0]}. Completed work is kept.`, d.requiredRegionIds, 'major', d.requiredProjectIds, reasons); v103PushHistory(state, prog, 'stalled', turn, null, `${d.title} stalled: ${reasons[0]}`, d.id, [eid]); }
        } else {
          if (wasStalled) { const eid = ev(prog, 'megaproject_resumed', `${def.title} resumed at “${d.title}” with all progress intact.`, d.requiredRegionIds, 'meaningful', d.requiredProjectIds); v103PushHistory(state, prog, 'resumed', turn, null, `${d.title} resumed`, d.id, [eid]); }
          s.stallReason = null;
          if (s.startedTurn === null) s.startedTurn = turn;
          const opened = d.unlocksProjectIds.filter(id => megaprojectCanUnlock(world.projects[id]));
          opened.forEach(id => { if (!unlocks.includes(id)) unlocks.push(id); });
          if (s.status === 'planned' || s.status === 'awaiting_choice') v103PushHistory(state, prog, 'stage_started', turn, null, `Stage ${idx + 1} “${d.title}” started${opened.length ? ` — opened ${opened.map(id => world.projects[id].title).join(', ')} for funding` : ''}`, d.id);
          const funded = s.progressCapital >= d.requiredCapital && s.progressLabor >= d.requiredLabor;
          const built = d.requiredProjectIds.every(id => v103Functional(world.projects[id]?.status));
          if (funded && built) {
            s.status = 'completed'; s.completedTurn = turn; prog.currentStageIndex = Math.min(prog.stages.length, idx + 1);
            const eid = ev(prog, 'megaproject_stage_completed', `${def.title}: stage ${idx + 1} “${d.title}” is operational.`, d.requiredRegionIds, 'major', d.requiredProjectIds, [...d.requiredProjectIds.map(id => `${world.projects[id]?.title || id} active`), ...d.partialEffects.filter(e => e.kind === 'program_coordination').map(e => e.label)]);
            v103PushHistory(state, prog, 'stage_completed', turn, null, `Stage ${idx + 1} “${d.title}” completed`, d.id, [eid]);
          } else s.status = funded ? 'funded' : 'active';
        }
      }
    }
    // Program status (derived from stages; suspension handled above).
    const done = prog.stages.filter(s => s.status === 'completed').length;
    const cur = prog.stages[prog.currentStageIndex];
    let status: MegaprojectStatus;
    if (damaged.length) status = 'damaged';
    else if (done === prog.stages.length) status = 'completed';
    else if (cur?.status === 'stalled') status = 'stalled';
    else if (prog.committedTurn === null) status = 'proposed';
    else if (done > 0) status = 'partially_operational';
    else if (prog.contributions.some(c => c.kind !== 'commitment')) status = 'under_construction';
    else status = 'committed';
    if (status !== prog.status) prog.revision += 1;
    prog.status = status; prog.stallReason = status === 'stalled' || status === 'damaged' ? (cur?.stallReason || (damaged[0] ? `${world.projects[damaged[0].id]?.title || damaged[0].id} is damaged` : null)) : null;
    if (done > 0 && done < prog.stages.length && !prog.emitted.partial) { prog.emitted.partial = true; ev(prog, 'megaproject_partially_operational', `${def.title} is partially operational: ${done} of ${prog.stages.length} stages working.`, def.regionIds, 'meaningful'); }
    if (done === prog.stages.length && !prog.emitted.completed) {
      prog.emitted.completed = true; prog.completedTurn = turn;
      const eid = ev(prog, 'megaproject_completed', `${def.title} completed — a national program across ${def.regionIds.join(', ')}.`, def.regionIds, 'major', defs.flatMap(x => x.requiredProjectIds), def.completionEffects.map(e => e.label));
      v103PushHistory(state, prog, 'completed', turn, null, `${def.title} completed`, undefined, [eid]);
    }
    prog.emitted.stagesCompleted = done; prog.emitted.stalled = status === 'stalled'; prog.emitted.damaged = status === 'damaged';
  });
  state.lastEvaluatedTurn = turn;
  const changed = JSON.stringify({ ...state, lastWorldHash: '' }) !== JSON.stringify({ ...prev, lastWorldHash: '' }) || unlocks.length > 0;
  if (changed) state.revision = prev.revision + 1;
  state.lastWorldHash = megaprojectWorldHash(world, state);
  return { persisted: changed ? state : { ...prev, lastWorldHash: state.lastWorldHash }, events, unlockProjectIds: unlocks, changed };
}

// ---- Persistence ----------------------------------------------------------------------------------------
export function sanitizeMegaprojectsPersisted(raw: unknown): MegaprojectsPersisted | null {
  if (!raw || typeof raw !== 'object') return null;
  const r: any = raw; const out = createEmptyMegaprojectsPersisted();
  out.revision = Math.max(0, Math.floor(v103N(r.revision))); out.seq = Math.max(0, Math.floor(v103N(r.seq)));
  out.lastEvaluatedTurn = Math.max(0, Math.floor(v103N(r.lastEvaluatedTurn))); out.lastWorldHash = typeof r.lastWorldHash === 'string' ? r.lastWorldHash.slice(0, 24) : '';
  const statuses = Object.keys(MEGAPROJECT_STATUS_LABEL), sst = Object.keys(MEGAPROJECT_STAGE_LABEL);
  const hk: MegaprojectHistoryKind[] = ['proposed', 'committed', 'stage_started', 'stage_completed', 'choice_made', 'stalled', 'resumed', 'suspended', 'completed', 'abandoned'];
  const hist = (arr: any, max: number): MegaprojectHistoryEntry[] => (Array.isArray(arr) ? arr : []).filter((h: any) => h && typeof h.id === 'string' && typeof h.summary === 'string' && hk.includes(h.kind)).slice(-max)
    .map((h: any) => ({ id: h.id.slice(0, 80), turn: Math.floor(v103N(h.turn)), megaprojectId: String(h.megaprojectId || '').slice(0, 60), kind: h.kind, ...(typeof h.stageId === 'string' ? { stageId: h.stageId.slice(0, 40) } : {}), ...(typeof h.actorId === 'string' ? { actorId: h.actorId.slice(0, 40) } : {}),
      summary: h.summary.slice(0, 200), sourceEventIds: (Array.isArray(h.sourceEventIds) ? h.sourceEventIds : []).filter((x: any) => typeof x === 'string').slice(0, 4).map((x: string) => x.slice(0, 100)) }));
  Object.entries(r.programs && typeof r.programs === 'object' ? r.programs : {}).slice(0, V103_LIMITS.programs).forEach(([id, v]: [string, any]) => {
    if (!v || typeof v !== 'object' || !MEGAPROJECT_DEF_BY_KIND[v.kind as MegaprojectKind] || id !== megaprojectIdFor(v.kind)) return;
    const def = MEGAPROJECT_DEF_BY_KIND[v.kind as MegaprojectKind];
    const stages: MegaprojectStageProgress[] = def.stages.map((sd, i) => { const s = Array.isArray(v.stages) ? v.stages[i] : null; return { id: sd.id, status: s && sst.includes(s.status) ? s.status : 'planned', progressCapital: Math.max(0, v103N(s?.progressCapital)), progressLabor: Math.max(0, Math.floor(v103N(s?.progressLabor))), startedTurn: s?.startedTurn == null ? null : Math.floor(v103N(s.startedTurn)), completedTurn: s?.completedTurn == null ? null : Math.floor(v103N(s.completedTurn)), stallReason: typeof s?.stallReason === 'string' ? s.stallReason.slice(0, 160) : null }; });
    const choices: NationalMegaproject['choices'] = {};
    Object.entries(v.choices && typeof v.choices === 'object' ? v.choices : {}).forEach(([cid, c]: [string, any]) => { const ch = def.choices.find(x => x.id === cid); if (ch && c && ch.options.some(o => o.id === c.optionId)) choices[cid] = { optionId: c.optionId, actorId: String(c.actorId || '').slice(0, 40), turn: Math.floor(v103N(c.turn)) }; });
    const contributions: MegaprojectContributionRecord[] = (Array.isArray(v.contributions) ? v.contributions : []).filter((c: any) => c && typeof c.id === 'string' && typeof c.actorId === 'string').slice(-V103_LIMITS.contributions)
      .map((c: any) => ({ id: c.id.slice(0, 80), turn: Math.floor(v103N(c.turn)), actorId: c.actorId.slice(0, 40), teamId: typeof c.teamId === 'string' ? c.teamId.slice(0, 40) : null, stageId: String(c.stageId || '').slice(0, 40), capital: Math.max(0, v103N(c.capital)), labor: Math.max(0, Math.floor(v103N(c.labor))), kind: ['commitment', 'capital', 'labor', 'capital_and_labor'].includes(c.kind) ? c.kind : 'capital' }));
    const contributorTotals: NationalMegaproject['contributorTotals'] = {};
    Object.entries(v.contributorTotals && typeof v.contributorTotals === 'object' ? v.contributorTotals : {}).slice(0, 16).forEach(([a, t]: [string, any]) => { contributorTotals[a.slice(0, 40)] = { capital: Math.max(0, v103N(t?.capital)), labor: Math.max(0, Math.floor(v103N(t?.labor))), teamId: typeof t?.teamId === 'string' ? t.teamId.slice(0, 40) : null }; });
    const teamTotals: Record<string, number> = {}; Object.entries(v.teamTotals && typeof v.teamTotals === 'object' ? v.teamTotals : {}).slice(0, 8).forEach(([t, n]) => { teamTotals[t.slice(0, 40)] = Math.max(0, v103N(n)); });
    const em = v.emitted || {};
    out.programs[id] = { id, kind: v.kind, status: statuses.includes(v.status) ? v.status : 'proposed', proposedBy: String(v.proposedBy || 'unknown').slice(0, 40), proposedTeamId: typeof v.proposedTeamId === 'string' ? v.proposedTeamId.slice(0, 40) : null,
      proposedTurn: Math.floor(v103N(v.proposedTurn)), committedTurn: v.committedTurn == null ? null : Math.floor(v103N(v.committedTurn)), committedBy: typeof v.committedBy === 'string' ? v.committedBy.slice(0, 40) : null,
      completedTurn: v.completedTurn == null ? null : Math.floor(v103N(v.completedTurn)), suspendedTurn: v.suspendedTurn == null ? null : Math.floor(v103N(v.suspendedTurn)), suspendedBy: typeof v.suspendedBy === 'string' ? v.suspendedBy.slice(0, 40) : null,
      abandoned: Boolean(v.abandoned), closedReason: typeof v.closedReason === 'string' ? v.closedReason.slice(0, 160) : null,
      currentStageIndex: Math.max(0, Math.min(def.stages.length, Math.floor(v103N(v.currentStageIndex)))), stages, choices, contributions, contributorTotals, teamTotals,
      stallReason: typeof v.stallReason === 'string' ? v.stallReason.slice(0, 160) : null, history: hist(v.history, V103_LIMITS.programHistory),
      emitted: { proposed: Boolean(em.proposed), committed: Boolean(em.committed), stagesCompleted: Math.max(0, Math.floor(v103N(em.stagesCompleted))), partial: Boolean(em.partial), stalled: Boolean(em.stalled), damaged: Boolean(em.damaged), completed: Boolean(em.completed), abandoned: Boolean(em.abandoned) },
      revision: Math.max(0, Math.floor(v103N(v.revision))) };
  });
  out.history = hist(r.history, V103_LIMITS.history);
  Object.entries(r.tracked && typeof r.tracked === 'object' ? r.tracked : {}).slice(0, 16).forEach(([a, pid]) => { if (typeof pid === 'string' && out.programs[pid]) out.tracked[a.slice(0, 40)] = pid; });
  return out;
}

// ---- Validation (spec checks + invariants A–J) ------------------------------------------------------------
export function validateNationalMegaproject(p: NationalMegaproject, world?: Pick<MegaprojectWorld, 'projects'> | null): string[] {
  const issues: string[] = []; const def = MEGAPROJECT_DEF_BY_KIND[p.kind];
  if (!def) return [`J: unknown program kind ${p.kind}`];
  if (p.id !== megaprojectIdFor(p.kind)) issues.push(`J: unstable id ${p.id}`);
  const defs = megaprojectStageDefs(def, p.choices);
  if (p.stages.length !== defs.length || p.stages.some((s, i) => s.id !== defs[i].id)) issues.push('stage ids do not match the catalog');
  p.stages.forEach((s, i) => {
    const d = defs[i]; if (!d) return;
    if (!Number.isFinite(s.progressCapital) || !Number.isFinite(d.requiredCapital)) issues.push(`${s.id}: non-finite cost/progress`);
    if (s.progressCapital < 0 || s.progressCapital > d.requiredCapital + 0.001) issues.push(`E: ${s.id} capital ${s.progressCapital} outside 0…${d.requiredCapital}`);
    if (s.progressLabor < 0 || s.progressLabor > d.requiredLabor) issues.push(`E: ${s.id} labour ${s.progressLabor} outside 0…${d.requiredLabor}`);
    if (s.status === 'completed' && s.completedTurn === null) issues.push(`D: ${s.id} completed without a turn`);
    if (s.status === 'completed' && i > 0 && p.stages[i - 1].status !== 'completed') issues.push(`H: ${s.id} completed before the prior stage`);
    if (i < p.currentStageIndex && s.status !== 'completed') issues.push(`H: ${s.id} before the current stage is not complete`);
    if (i > p.currentStageIndex && (s.progressCapital > 0 || s.progressLabor > 0)) issues.push(`E: future stage ${s.id} received funding (no pre-funding)`);
    d.requiredRegionIds.forEach(r => { if (!REGIONS[r]) issues.push(`${s.id}: unknown region ${r}`); });
    if (world) d.requiredProjectIds.concat(d.unlocksProjectIds).forEach(id => { if (!world.projects[id]) issues.push(`C: ${s.id} references non-canonical project ${id}`); });
  });
  if (!NATIONAL_NETWORKS.includes(def.primaryNetwork) || !INFRA_NETWORK_KINDS.includes(def.infraKind)) issues.push('invalid network kind');
  const stageCap = p.stages.reduce((a, s) => a + s.progressCapital, 0);
  const totCap = Object.values(p.contributorTotals).reduce((a, t) => a + t.capital, 0);
  if (Math.abs(stageCap - totCap) > 0.5) issues.push(`A/F: contributions $${totCap} ≠ stage progress $${stageCap}`);
  const teamCap = Object.values(p.teamTotals).reduce((a, n) => a + n, 0);
  if (teamCap > totCap + 0.5) issues.push('A: team totals exceed contributions');
  if (new Set(p.contributions.map(c => c.id)).size !== p.contributions.length) issues.push('F: duplicate contribution ids');
  Object.entries(p.choices).forEach(([cid, c]) => { const ch = def.choices.find(x => x.id === cid); if (!ch || !ch.options.some(o => o.id === c.optionId)) issues.push(`invalid choice ${cid}=${c.optionId}`); });
  const done = p.stages.filter(s => s.status === 'completed').length;
  if (p.status === 'completed' && done !== p.stages.length) issues.push('H: completed with unfinished stages');
  if (p.status === 'partially_operational' && done === 0) issues.push('H: partially operational with no completed stage');
  if (p.committedTurn === null && stageCap > 0) issues.push('H: funded before commitment');
  if (Object.keys(p as any).some(k => /capacity|bonus|income|maintenance|owner/i.test(k))) issues.push('B: program carries a capacity/bonus/maintenance/ownership field');
  if (p.contributions.length > V103_LIMITS.contributions || p.history.length > V103_LIMITS.programHistory) issues.push('I: unbounded program memory');
  return issues;
}
export function validateMegaprojectsPersisted(s: MegaprojectsPersisted, world?: Pick<MegaprojectWorld, 'projects'> | null): string[] {
  const issues: string[] = [];
  const progs = Object.values(s.programs);
  if (progs.length > V103_LIMITS.programs) issues.push('I: too many programs');
  if (s.history.length > V103_LIMITS.history) issues.push('I: unbounded history');
  progs.forEach(p => validateNationalMegaproject(p, world).forEach(x => issues.push(`${p.id} ${x}`)));
  MEGAPROJECT_DEFINITIONS.forEach(d => {
    if (d.stages.length < 3 || d.choices.length < 1 || d.choices.length > 3) issues.push(`catalog: ${d.kind} must have ≥3 stages and 1–3 choices`);
    if (new Set(d.stages.map(x => x.id)).size !== d.stages.length) issues.push(`catalog: ${d.kind} duplicate stage ids`);
    d.choices.forEach(c => { if (!d.stages.some(x => x.id === c.stageId)) issues.push(`catalog: ${d.kind} choice ${c.id} → unknown stage`); if (c.options.length < 2) issues.push(`catalog: ${c.id} needs ≥2 options`); });
    d.stages.forEach(x => x.requiredProjectIds.concat(x.unlocksProjectIds).forEach(id => { if (!V103_PROJECT_INDEX[id]) issues.push(`catalog: ${d.kind}/${x.id} non-canonical project ${id}`); }));
    if (!V103_PROJECT_INDEX[d.capstoneProjectId]) issues.push(`catalog: ${d.kind} capstone ${d.capstoneProjectId} missing`);
  });
  return issues;
}

// ---- World Reaction adapter + read-only consumers ----------------------------------------------------------
export function megaprojectToWorldEvent(d: MegaprojectDerivedEvent, observers: string[], day = 0): StrategicWorldEvent {
  const region = d.regionIds.length === 1 && REGIONS[d.regionIds[0]] ? d.regionIds[0] : null;
  return {
    id: d.id, turn: d.turn, day, sourceSystem: 'megaprojects', sourceEventId: null, actorId: d.actorId, teamId: null, kind: d.kind as SWRKind,
    subjectType: region ? 'region' : 'nation', subjectId: region || 'AUS', magnitude: d.significance === 'major' ? 3 : 2, significance: d.significance, visibility: 'public', observers,
    evidence: d.evidence.slice(0, 3), before: {}, after: {}, delta: {}, strategicMeaning: d.text, affectedDomains: ['regions', 'projects', 'economy'],
    tags: ['megaprojects', `megaproject:${d.programKind}`, `program_id:${d.programId}`, ...d.regionIds.map(r => `region:${r}`), ...d.projectIds.slice(0, 6).map(p => `project:${p}`), ...d.projectTypes.map(t => `ptype:${t}`), ...d.contributorIds.slice(0, 6).map(a => `contributor:${a}`)], layer: 'world', confidence: 'high',
    claimKind: 'fact', causedByEventId: null, contributingCauses: [], rootEventId: d.id, reactionDepth: 0, expiresTurn: d.turn + 4, dedupeKey: `mp:${d.kind}:${d.programId}:${d.turn}`
  };
}

export interface MegaprojectProgramView {
  program: NationalMegaproject; def: MegaprojectDefinition; stages: MegaprojectStage[]; current: MegaprojectStage | null; pendingChoice: MegaprojectChoice | null;
  capitalTotal: number; capitalDone: number; laborTotal: number; laborDone: number; componentRemaining: Array<{ projectId: string; title: string; remaining: number; status: string }>; support: { score: number; supporters: string[]; opponents: string[] };
  contributors: Array<{ actorId: string; capital: number; labor: number; teamId: string | null; share: number }>;
}
export function megaprojectProgramView(p: NationalMegaproject, world: MegaprojectWorld): MegaprojectProgramView {
  const def = MEGAPROJECT_DEF_BY_KIND[p.kind]; const stages = megaprojectStageView(p);
  const current = p.currentStageIndex < stages.length ? stages[p.currentStageIndex] : null;
  const capitalTotal = stages.reduce((a, s) => a + s.requiredCapital, 0), capitalDone = stages.reduce((a, s) => a + s.progressCapital, 0);
  const laborTotal = stages.reduce((a, s) => a + s.requiredLabor, 0), laborDone = stages.reduce((a, s) => a + s.progressLabor, 0);
  const ids = Array.from(new Set(stages.slice(p.currentStageIndex).flatMap(s => s.requiredProjectIds)));
  const componentRemaining = ids.map(id => { const pr = world.projects[id]; return { projectId: id, title: pr?.title || id, remaining: pr ? (v103Functional(pr.status) ? 0 : Math.max(0, pr.totalCost - pr.totalInvestedMoney)) : 0, status: pr?.status || 'missing' }; });
  const tot = Object.values(p.contributorTotals).reduce((a, t) => a + t.capital, 0) || 1;
  const contributors = Object.entries(p.contributorTotals).map(([actorId, t]) => ({ actorId, capital: t.capital, labor: t.labor, teamId: t.teamId, share: Math.round((t.capital / tot) * 100) / 100 })).sort((a, b) => b.capital - a.capital || a.actorId.localeCompare(b.actorId));
  return { program: p, def, stages, current, pendingChoice: megaprojectPendingChoice(p, p.currentStageIndex), capitalTotal, capitalDone, laborTotal, laborDone, componentRemaining, support: megaprojectFactionSupport(def, world, p.choices), contributors };
}

/** Regions participating in programs, with the segment state used by the map overlay. */
export function megaprojectRegionSegments(s: MegaprojectsPersisted | null): Record<string, Array<{ programId: string; kind: MegaprojectKind; state: 'completed' | 'under_construction' | 'planned' | 'stalled' }>> {
  const out: Record<string, Array<any>> = {};
  Object.values(s?.programs || {}).filter(p => !p.abandoned || p.stages.some(x => x.status === 'completed')).forEach(p => {
    megaprojectStageView(p).forEach((st, i) => {
      const state = st.status === 'completed' ? 'completed' : st.status === 'stalled' ? 'stalled' : (i === p.currentStageIndex && !p.abandoned && p.committedTurn !== null && p.status !== 'suspended') ? 'under_construction' : p.abandoned ? null : 'planned';
      if (!state) return;
      st.requiredRegionIds.forEach(r => { if (!REGIONS[r]) return; const list = out[r] = out[r] || []; if (!list.some((x: any) => x.programId === p.id && x.state === state)) list.push({ programId: p.id, kind: p.kind, state }); });
    });
  });
  return out;
}

// ---- Strategic assessment (never one universal score) -----------------------------------------------------
export type MegaprojectRiskBand = 'LOW' | 'MODERATE' | 'HIGH';
export interface MegaprojectAssessment {
  networkImpact: string; industryImpact: string; resilienceImpact: string; capitalBurden: string; time: string; strategyRelevance: string;
  risks: { liquidity: { band: MegaprojectRiskBand; evidence: string }; completion: { band: MegaprojectRiskBand; evidence: string }; dependency: { band: MegaprojectRiskBand; evidence: string }; freeRider: { band: MegaprojectRiskBand; evidence: string } };
  remainingCapital: number; remainingCoordination: number; estimatedTurns: number; daysLeft: number; lowDemand: boolean;
}
/** Evidence-based impacts and risk bands for a program (existing or prospective) from the viewer's position. */
export function megaprojectAssessment(kind: MegaprojectKind, prog: NationalMegaproject | null, world: MegaprojectWorld, viewer: { id: string; money: number; regions: string[]; rivalRegions: string[]; day: number }, choices?: Record<string, { optionId: string }>): MegaprojectAssessment {
  const def = MEGAPROJECT_DEF_BY_KIND[kind]; const full = projectMegaprojectFullProgram(kind, choices || prog?.choices || {}, world, prog);
  const remainingCapital = full.coordinationCapital + full.componentCapital;
  const remainingIds = full.projects.filter(x => x.remaining > 0).map(x => x.id);
  const estimatedTurns = Math.max(1, remainingIds.reduce((a, id) => a + v103N(world.projects[id]?.laborTurnsRequired, 3), 0) + Math.ceil(full.labor / 2));
  const daysLeft = Math.max(0, world.totalDays - viewer.day);
  const nets = (world.networks?.networks || []).filter(n => n.networkKind === def.infraKind);
  const covered = def.regionIds.filter(r => nets.some(n => n.regionIds.includes(r))).length;
  const netKinds = Array.from(new Set(full.projects.flatMap(p => p.networks)));
  const cond = world.national?.national?.[def.primaryNetwork]?.condition || null;
  const lowDemand = cond === 'surplus';
  const strong = STRATEGIC_INDUSTRIES.map(k => ({ k, v: Math.max(0, ...def.regionIds.map(r => v103N(world.industries?.regions?.[r]?.industries?.[k]?.strength))) })).filter(x => x.v >= 40).sort((a, b) => b.v - a.v).slice(0, 3);
  const res = (choices ? Object.entries(choices) : Object.entries(prog?.choices || {})).map(([cid, c]) => def.choices.find(x => x.id === cid)?.options.find(o => o.id === c.optionId)?.resilience).filter(Boolean);
  const ratio = viewer.money > 0 ? remainingCapital / viewer.money : Infinity;
  const nextNeed = prog && prog.currentStageIndex < prog.stages.length ? Math.max(0, megaprojectStageDefs(def, prog.choices)[prog.currentStageIndex].requiredCapital - prog.stages[prog.currentStageIndex].progressCapital) : megaprojectStageDefs(def, choices || {})[0].requiredCapital;
  const liqBand: MegaprojectRiskBand = nextNeed > viewer.money * 0.6 ? 'HIGH' : nextNeed > viewer.money * 0.3 ? 'MODERATE' : 'LOW';
  const compBand: MegaprojectRiskBand = estimatedTurns > daysLeft ? 'HIGH' : estimatedTurns > daysLeft * 0.6 ? 'MODERATE' : 'LOW';
  const blocked = full.projects.filter(x => (world.projects[x.id]?.status === 'locked' && !megaprojectCanUnlock(world.projects[x.id])) || world.projects[x.id]?.status === 'damaged');
  const depBand: MegaprojectRiskBand = blocked.length || prog?.status === 'stalled' || prog?.status === 'damaged' ? 'HIGH' : remainingIds.length >= 3 ? 'MODERATE' : 'LOW';
  const rivalShare = def.regionIds.filter(r => viewer.rivalRegions.includes(r)).length / def.regionIds.length;
  const myShare = def.regionIds.filter(r => viewer.regions.includes(r)).length / def.regionIds.length;
  const frBand: MegaprojectRiskBand = rivalShare >= 0.5 ? 'HIGH' : rivalShare > 0 ? 'MODERATE' : 'LOW';
  return {
    networkImpact: `${netKinds.length ? netKinds.join(' + ') : INFRA_NETWORK_LABEL[def.infraKind]} via ${full.projects.length} canonical component project(s); ${INFRA_NETWORK_LABEL[def.infraKind].toLowerCase()} networks currently reach ${covered}/${def.regionIds.length} program regions.`,
    industryImpact: `${strong.length ? `Supports ${strong.map(x => `${INDUSTRY_LABEL[x.k].toLowerCase()} (${Math.round(x.v)})`).join(', ')}` : 'No strong industry in the program regions yet'}${lowDemand ? ` — ${NATIONAL_NETWORK_LABEL[def.primaryNetwork].toLowerCase()} demand is currently low (surplus), so the immediate value is lower` : cond ? ` — ${NATIONAL_NETWORK_LABEL[def.primaryNetwork].toLowerCase()} is ${NATIONAL_CONDITION_LABEL[cond]}` : ''}.`,
    resilienceImpact: res.length ? `Chosen design: ${res.join(', ')} resilience vs the alternative.` : `Design not chosen yet: ${def.choices.map(c => `${c.title} (${c.options.map(o => `${o.label}: ${o.resilience}`).join(' / ')})`).join('; ')}.`,
    capitalBurden: `≈$${Math.round(remainingCapital).toLocaleString('en-AU')} still needed ($${Math.round(full.coordinationCapital).toLocaleString('en-AU')} program + $${Math.round(full.componentCapital).toLocaleString('en-AU')} canonical components) — ${Number.isFinite(ratio) ? `${ratio.toFixed(1)}× your cash` : 'you have no cash'}.`,
    time: `≈${estimatedTurns} turns of construction/coordination left; ${daysLeft} days remain in this match.`,
    strategyRelevance: myShare > 0 ? `${Math.round(myShare * 100)}% of program regions are part of your position.` : 'None of the program regions are part of your position yet.',
    risks: {
      liquidity: { band: liqBand, evidence: `Next stage needs $${Math.round(nextNeed).toLocaleString('en-AU')} vs your $${Math.round(viewer.money).toLocaleString('en-AU')}.` },
      completion: { band: compBand, evidence: `≈${estimatedTurns} turns needed vs ${daysLeft} days left.` },
      dependency: { band: depBand, evidence: blocked.length ? `${blocked.map(x => x.title).join(', ')} closed or damaged.` : prog?.stallReason ? prog.stallReason : `${remainingIds.length} component project(s) still to build.` },
      freeRider: { band: frBand, evidence: `Rivals hold ${Math.round(rivalShare * 100)}% of the program regions and benefit whether or not they contribute.` }
    },
    remainingCapital, remainingCoordination: full.coordinationCapital, estimatedTurns, daysLeft, lowDemand
  };
}

/**
 * Bounded rival-AI valuation (long-horizon). Considers cost, time remaining, network value, its regional stake,
 * free-rider value, liquidity, risk and opportunity cost. May decline ("not worth it right now"), may free-ride,
 * never colludes and makes at most one program contribution per turn (and only through its normal decision → AP).
 */
export function megaprojectAiCandidate(s: MegaprojectsPersisted | null, world: MegaprojectWorld, actor: MegaprojectActorContext, stake: { regions: string[]; day?: number }): { cmd: MegaprojectCommand; score: number; reason: string } | { cmd: null; score: 0; reason: string } {
  if (!s || !world.enabled || world.gameOver) return { cmd: null, score: 0, reason: 'no programs' };
  const progs = Object.values(s.programs).filter(p => !p.abandoned && p.status !== 'completed' && p.status !== 'suspended' && p.status !== 'stalled' && p.status !== 'damaged' && p.committedTurn !== null).sort((a, b) => a.id.localeCompare(b.id));
  let best: { cmd: MegaprojectCommand; score: number; reason: string } | null = null; let lastReason = 'no open programs';
  for (const p of progs) {
    if (p.contributions.some(c => c.actorId === actor.id && c.turn === world.turn)) { lastReason = 'already contributed this turn'; continue; }
    const view = megaprojectProgramView(p, world); const st = view.current; if (!st || view.pendingChoice) { lastReason = 'stage not open'; continue; }
    const capLeft = Math.max(0, st.requiredCapital - st.progressCapital);
    if (capLeft <= 0) { lastReason = 'stage fully funded'; continue; }
    const regionStake = view.def.regionIds.filter(r => stake.regions.includes(r)).length / view.def.regionIds.length;
    if (regionStake <= 0) { lastReason = 'no regional stake — not worth it right now'; continue; }
    const others = st.progressCapital - (p.contributions.filter(c => c.actorId === actor.id && c.stageId === st.id).reduce((a, c) => a + c.capital, 0));
    if (others / Math.max(1, st.requiredCapital) >= 0.6) { lastReason = 'free-ride: others are close to finishing this stage'; continue; }
    const daysLeft = Math.max(0, world.totalDays - v103N(stake.day, world.turn));
    const turnsLeft = view.componentRemaining.filter(c => c.remaining > 0).reduce((a, c) => a + v103N(world.projects[c.projectId]?.laborTurnsRequired, 3), 0);
    if (turnsLeft > daysLeft) { lastReason = 'too little match time left to benefit — not worth it right now'; continue; }
    const spendable = Math.max(0, actor.money - V103_LIMITS.aiReserve);
    const amount = Math.floor(Math.min(capLeft, spendable * V103_LIMITS.aiMaxShareOfCash, V103_LIMITS.aiMaxContribution));
    if (amount < Math.min(V103_LIMITS.minContribution, capLeft)) { lastReason = 'cash reserved for its own plan (opportunity cost)'; continue; }
    const score = 8 + 10 * regionStake + 4 * Math.max(0, view.support.score) + 3 * view.stages.filter(x => x.status === 'completed').length;
    if (!best || score > best.score) best = { cmd: { op: 'contribute', programId: p.id, amount }, score, reason: `long-horizon value: ${Math.round(regionStake * 100)}% of ${view.def.title} regions` };
  }
  return best || { cmd: null, score: 0, reason: lastReason };
}

// ---- What-If (isolated: no live mutation) ---------------------------------------------------------------------
export function projectMegaprojectStageFunding(s: MegaprojectsPersisted, programId: string, amount: number, world: MegaprojectWorld, cash?: number): { capped: number; remainingAfter: number; completesFunding: boolean; waitingOn: string[]; cashBefore: number | null; cashAfter: number | null; liquidityBefore: MegaprojectRiskBand | null; liquidityAfter: MegaprojectRiskBand | null; networks: string[]; text: string } {
  const none = { capped: 0, remainingAfter: 0, completesFunding: false, waitingOn: [], cashBefore: null, cashAfter: null, liquidityBefore: null, liquidityAfter: null, networks: [] };
  const p = s.programs[programId]; if (!p) return { ...none, text: 'No such program.' };
  const v = megaprojectProgramView(p, world); const st = v.current; if (!st) return { ...none, text: 'All stages are complete.' };
  const left = Math.max(0, st.requiredCapital - st.progressCapital); const capped = Math.min(Math.max(0, Math.floor(amount)), left);
  const waitingOn = st.requiredProjectIds.filter(id => !v103Functional(world.projects[id]?.status)).map(id => world.projects[id]?.title || id);
  const laborLeft = Math.max(0, st.requiredLabor - st.progressLabor);
  const completesFunding = capped >= left && laborLeft === 0;
  const band = (c: number): MegaprojectRiskBand => (c < 5000 ? 'HIGH' : c < 15000 ? 'MODERATE' : 'LOW');
  const cashBefore = typeof cash === 'number' ? cash : null; const cashAfter = cashBefore === null ? null : cashBefore - capped;
  const networks = Array.from(new Set(st.partialEffects.filter(e => e.network).map(e => `${INFRA_NETWORK_LABEL[e.network!]} (${e.regionIds.join(', ')})`)));
  return { capped, remainingAfter: left - capped, completesFunding, waitingOn, cashBefore, cashAfter, liquidityBefore: cashBefore === null ? null : band(cashBefore), liquidityAfter: cashAfter === null ? null : band(cashAfter), networks,
    text: `${cashBefore !== null ? `Cash $${Math.round(cashBefore).toLocaleString('en-AU')} → $${Math.round(cashAfter!).toLocaleString('en-AU')}. ` : ''}$${capped.toLocaleString('en-AU')} of $${amount.toLocaleString('en-AU')} would apply (stage remainder $${left.toLocaleString('en-AU')} — the rest stays with you). Stage ${p.currentStageIndex + 1} ${Math.round((st.progressCapital / Math.max(1, st.requiredCapital)) * 100)}% → ${completesFunding ? 'funded' : `${Math.round(((st.progressCapital + capped) / Math.max(1, st.requiredCapital)) * 100)}%`}. ${completesFunding ? (waitingOn.length ? `Funding complete, but the stage waits on: ${waitingOn.join(', ')}.` : 'The stage would complete at the next evaluation.') : `Still needed: $${(left - capped).toLocaleString('en-AU')}${laborLeft ? ` and ${laborLeft} on-site labour` : ''}.`}${networks.length ? ` Likely improves: ${networks.join(', ')} (through the component projects).` : ''}` };
}
export function projectMegaprojectFullProgram(kind: MegaprojectKind, choices: Record<string, { optionId: string }>, world: MegaprojectWorld, progress?: NationalMegaproject | null): { coordinationCapital: number; componentCapital: number; labor: number; projects: Array<{ id: string; title: string; remaining: number; networks: string[] }>; longHorizon: true; text: string } {
  const def = MEGAPROJECT_DEF_BY_KIND[kind]; const defs = megaprojectStageDefs(def, choices);
  const from = progress ? progress.currentStageIndex : 0;
  const coordinationCapital = defs.slice(from).reduce((a, d, i) => a + Math.max(0, d.requiredCapital - (progress?.stages[from + i]?.progressCapital || 0)), 0);
  const labor = defs.slice(from).reduce((a, d, i) => a + Math.max(0, d.requiredLabor - (progress?.stages[from + i]?.progressLabor || 0)), 0);
  const ids = Array.from(new Set(defs.slice(from).flatMap(d => d.requiredProjectIds)));
  const projects = ids.map(id => { const pr = world.projects[id]; const prof = pr ? INFRA_NETWORK_PROFILES[pr.projectType as InfrastructureProjectType] : null; return { id, title: pr?.title || id, remaining: pr ? (v103Functional(pr.status) ? 0 : Math.max(0, pr.totalCost - pr.totalInvestedMoney)) : 0, networks: (prof?.contributesTo || []).filter(c => c.role !== 'local_support').map(c => INFRA_NETWORK_LABEL[c.network]) }; });
  const componentCapital = projects.reduce((a, x) => a + x.remaining, 0);
  return { coordinationCapital, componentCapital, labor, projects, longHorizon: true,
    text: `LONG-HORIZON PROJECTION (uncertain): about $${(coordinationCapital + componentCapital).toLocaleString('en-AU')} in total — $${coordinationCapital.toLocaleString('en-AU')} program coordination plus $${componentCapital.toLocaleString('en-AU')} still owed on ${projects.filter(p => p.remaining > 0).length} canonical component project(s) — and ${labor} on-site labour. Anyone may fund the component projects; benefits reach non-contributors too.` };
}
export function compareMegaprojectChoice(kind: MegaprojectKind, choiceId: string, world: MegaprojectWorld, decided: Record<string, { optionId: string }> = {}): Array<{ optionId: string; label: string; tradeoffs: string[]; total: number; resilience: string; projects: string[]; networks: string[]; regions: string[]; costDelta: number; timeDelta: number; factionHooks: string[] }> {
  const def = MEGAPROJECT_DEF_BY_KIND[kind]; const ch = def.choices.find(c => c.id === choiceId); if (!ch) return [];
  return ch.options.map(o => { const full = projectMegaprojectFullProgram(kind, { ...decided, [choiceId]: { optionId: o.id } }, world); const st = megaprojectStageDefs(def, { ...decided, [choiceId]: { optionId: o.id } }).find(s => s.id === ch.stageId)!;
    return { optionId: o.id, label: o.label, tradeoffs: o.tradeoffs, total: full.coordinationCapital + full.componentCapital, resilience: o.resilience, projects: st.requiredProjectIds.map(id => world.projects[id]?.title || id),
      networks: Array.from(new Set(o.networkModifiers.map(e => `${INFRA_NETWORK_LABEL[e.network!]} ${e.regionIds.join('/')}`))), regions: st.requiredRegionIds, costDelta: o.costDelta, timeDelta: o.timeDelta, factionHooks: o.factionHooks }; });
}

/** PLAY line: only for a tracked program (explicitly tracked, or the player's own / contributed program). */
export function megaprojectPlayLine(s: MegaprojectsPersisted | null, world: MegaprojectWorld, actorId: string): { text: string; need: string; next: string | null; programId: string; tone: 'info' | 'warning' } | null {
  if (!s) return null;
  const trackedId = s.tracked[actorId] || null;
  const tracked = Object.values(s.programs).filter(p => !p.abandoned && p.status !== 'completed' && (p.id === trackedId || p.proposedBy === actorId || p.contributorTotals[actorId])).sort((a, b) => a.id.localeCompare(b.id));
  const p = tracked.find(x => x.id === trackedId) || (trackedId ? null : tracked[0]); if (!p) return null;
  const v = megaprojectProgramView(p, world); const st = v.current; const def = v.def;
  const head = `${def.icon} ${def.title} · Stage ${Math.min(p.currentStageIndex + 1, v.stages.length)} / ${v.stages.length}`;
  const next = st ? st.title : null;
  if (p.status === 'stalled' || p.status === 'damaged') return { text: head, need: `${p.status === 'damaged' ? 'Damaged' : 'Stalled'}: ${p.stallReason}`, next, programId: p.id, tone: 'warning' };
  if (p.status === 'suspended') return { text: head, need: 'Suspended — completed stages keep operating', next, programId: p.id, tone: 'warning' };
  if (v.pendingChoice) return { text: head, need: `Decide “${v.pendingChoice.title}”`, next, programId: p.id, tone: 'warning' };
  if (p.committedTurn === null) return { text: head, need: 'Needs a funding commitment', next, programId: p.id, tone: 'info' };
  if (!st) return null;
  const left = Math.max(0, st.requiredCapital - st.progressCapital), lab = Math.max(0, st.requiredLabor - st.progressLabor);
  const waiting = st.requiredProjectIds.filter(id => !v103Functional(world.projects[id]?.status)).map(id => world.projects[id]?.title || id);
  return { text: head, need: left || lab ? `$${left.toLocaleString('en-AU')}${lab ? ` + ${lab} labour` : ''}` : waiting.length ? `Waiting on ${waiting[0]}${waiting.length > 1 ? ` +${waiting.length - 1}` : ''}` : 'Ready to complete', next, programId: p.id, tone: 'info' };
}
/** Current Focus: only when the player explicitly tracks a program (never hijacked by mere existence). */
export function megaprojectFocus(s: MegaprojectsPersisted | null, world: MegaprojectWorld, actorId: string): { title: string; regionIds: string[]; risk: string | null } | null {
  const id = s?.tracked[actorId]; const p = id ? s!.programs[id] : null; if (!p || p.abandoned || p.status === 'completed') return null;
  const v = megaprojectProgramView(p, world); const st = v.current; if (!st) return null;
  return { title: `Complete Stage ${p.currentStageIndex + 1}: ${st.title}`, regionIds: st.requiredRegionIds, risk: p.status === 'stalled' || p.status === 'damaged' ? `${v.def.title}: ${p.stallReason}` : v.pendingChoice ? `${v.def.title}: decide “${v.pendingChoice.title}”` : null };
}

// ---- V10.3 National Megaprojects self-tests (pure, deterministic, bounded) --------------------------------------

// ---- V10.3 National Megaprojects: UI (renders program memory + derived views; every action goes through onCommand) ----

const V103_SEG_STYLE = { completed: { stroke: '#22c55e', dash: undefined, w: 5, label: '✓ built' }, under_construction: { stroke: '#f59e0b', dash: '6 3', w: 4, label: '● building' }, planned: { stroke: '#94a3b8', dash: '2 4', w: 2, label: '○ planned' }, stalled: { stroke: '#ef4444', dash: '4 4', w: 4, label: '⏸ stalled' } } as const;
const v103Money = (n: number) => `$${Math.round(n).toLocaleString('en-AU')}`;
const V103_RISK_CLASS: Record<MegaprojectRiskBand, string> = { LOW: 'text-emerald-300', MODERATE: 'text-amber-300', HIGH: 'text-rose-300' };

/** Map badge for one program: participating region + segment state (icon + text, never colour alone). */
export function megaprojectMapBadge(s: MegaprojectsPersisted | null, regionId: string, programId: string): { text: string; title: string; tone: 'ok' | 'warn' | 'bad' | 'plan' } | null {
  const segs = (megaprojectRegionSegments(s)[regionId] || []).filter(x => x.programId === programId);
  if (!segs.length) return null;
  const rank = { stalled: 3, under_construction: 2, completed: 1, planned: 0 } as const;
  const top = [...segs].sort((a, b) => rank[b.state] - rank[a.state])[0];
  const def = MEGAPROJECT_DEF_BY_KIND[top.kind];
  return { text: V103_SEG_STYLE[top.state].label, title: `${def.title}: ${REGIONS[regionId]?.name || regionId} — ${segs.map(x => x.state.replace(/_/g, ' ')).join(', ')}`, tone: top.state === 'stalled' ? 'bad' : top.state === 'under_construction' ? 'warn' : top.state === 'completed' ? 'ok' : 'plan' };
}

/** Program geography on the existing map: one segment per consecutive pair of stage regions, styled by stage state. */
export const MegaprojectMapOverlay: React.FC<{ persisted: MegaprojectsPersisted; programId: string }> = ({ persisted, programId }) => {
  const p = persisted.programs[programId]; if (!p) return null;
  const pos = (r: string) => REGIONS[r]?.position;
  const stages = megaprojectStageView(p);
  const segs: Array<{ key: string; a: string; b: string; state: keyof typeof V103_SEG_STYLE }> = [];
  stages.forEach((st, i) => {
    const state: keyof typeof V103_SEG_STYLE = st.status === 'completed' ? 'completed' : st.status === 'stalled' ? 'stalled' : (i === p.currentStageIndex && p.committedTurn !== null && !p.abandoned && p.status !== 'suspended') ? 'under_construction' : 'planned';
    if (p.abandoned && state !== 'completed') return;
    const regs = st.requiredRegionIds.filter(r => REGIONS[r]);
    for (let k = 1; k < regs.length; k++) segs.push({ key: `${st.id}_${k}`, a: regs[k - 1], b: regs[k], state });
    if (regs.length === 1 && i > 0) { const prevR = stages[i - 1].requiredRegionIds.find(r => REGIONS[r] && r !== regs[0]); if (prevR) segs.push({ key: `${st.id}_link`, a: prevR, b: regs[0], state }); }
  });
  const def = MEGAPROJECT_DEF_BY_KIND[p.kind];
  return (
    <>
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-testid="mp-map-links">
        {segs.map(sg => { const a = pos(sg.a), b = pos(sg.b); if (!a || !b) return null; const st = V103_SEG_STYLE[sg.state];
          return <line key={sg.key} data-testid={`mp-seg-${sg.state}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={st.stroke} strokeOpacity={0.9} strokeWidth={st.w} strokeDasharray={st.dash} strokeLinecap="round" vectorEffect="non-scaling-stroke" />; })}
      </svg>
      <div className="absolute left-1 bottom-1 text-[10px] bg-slate-950/85 text-slate-100 px-1.5 py-0.5 rounded z-[6]" data-testid="mp-map-legend">
        {def.icon} {def.title} · {MEGAPROJECT_STATUS_LABEL[p.status]} · ✓ built ● building ○ planned ⏸ stalled
      </div>
    </>
  );
};

/** PLAY: one concise line, only for a tracked / own program. */
export const MegaprojectPlayLine: React.FC<{ line: ReturnType<typeof megaprojectPlayLine>; theme: any; onOpen: () => void; onAsk: (q: string) => void }> = ({ line, theme, onOpen, onAsk }) => {
  if (!line) return null;
  return (
    <section aria-label="Megaproject" className={`${theme.card} ${theme.border} border rounded-lg px-3 py-2 text-xs flex flex-wrap items-center gap-2`} data-testid="mp-play-line">
      <span className="font-bold uppercase tracking-wide opacity-70">Megaproject</span>
      <button type="button" className={`px-2 py-0.5 rounded border ${line.tone === 'warning' ? 'border-amber-500' : 'border-sky-500'}`} onClick={onOpen}>{line.text}</button>
      <span>Current need: <b>{line.need}</b></span>
      {line.next && <span className="opacity-80">Next milestone: {line.next}</span>}
      <button type="button" className="underline opacity-80" onClick={() => onAsk('What is the biggest risk to finishing this megaproject?')}>Biggest risk?</button>
    </section>
  );
};

export interface MegaprojectViewer { id: string; money: number; regions: string[]; rivalRegions: string[]; day: number; currentRegion: string | null; teamId: string | null }
/** INTELLIGENCE › National Megaprojects (Available · Active · Stages · Requirements · Contributors · Network Impact · Choices · Risks · History). */
export const MegaprojectCenter: React.FC<{ persisted: MegaprojectsPersisted | null; world: MegaprojectWorld; viewer: MegaprojectViewer; names: Record<string, string>; theme: any;
  onCommand: (cmd: MegaprojectCommand) => void; onTrack: (programId: string | null) => void; onAsk: (q: string) => void; onMap: (programId: string) => void; guardian?: (amount: number) => React.ReactNode }> = ({ persisted, world, viewer, names, theme, onCommand, onTrack, onAsk, onMap, guardian }) => {
  const tabs = ['available', 'active', 'stages', 'requirements', 'contributors', 'network impact', 'choices', 'risks', 'history'] as const;
  const [tab, setTab] = useState<typeof tabs[number]>('active');
  const programs = Object.values(persisted?.programs || {}).sort((a, b) => a.id.localeCompare(b.id));
  const [sel, setSel] = useState<string | null>(null);
  const p = (sel && persisted?.programs[sel]) || programs.find(x => !x.abandoned && x.status !== 'completed') || programs[0] || null;
  const [amount, setAmount] = useState(5000);
  const [whatIf, setWhatIf] = useState<string[] | null>(null);
  const elig = useMemo(() => megaprojectEligibility(world, persisted, { money: viewer.money }), [world, persisted, viewer.money]);
  const view = p ? megaprojectProgramView(p, world) : null;
  const assess = p ? megaprojectAssessment(p.kind, p, world, viewer) : null;
  const name = (a: string) => (a === viewer.id ? 'You' : names[a] || a);
  const tracked = persisted?.tracked[viewer.id] || null;
  const stageLine = (st: MegaprojectStage, i: number) => (
    <div key={st.id} className="mb-1" data-testid="mp-stage">
      <div><b>{MEGAPROJECT_STAGE_ICON[st.status]} Stage {i + 1}</b> {st.title} <span className="opacity-70">· {MEGAPROJECT_STAGE_LABEL[st.status]}</span></div>
      {st.status !== 'completed' && i === p!.currentStageIndex && <div className="pl-4">{v103Money(st.progressCapital)} / {v103Money(st.requiredCapital)} · {st.progressLabor} / {st.requiredLabor} labour{st.stallReason ? <span className="text-rose-300"> · ⏸ {st.stallReason}</span> : null}</div>}
      {st.requiredProjectIds.length > 0 && <div className="pl-4 opacity-80">Components: {st.requiredProjectIds.map(id => `${world.projects[id]?.title || id} (${(world.projects[id]?.status || 'missing').replace(/_/g, ' ')})`).join(' · ')}</div>}
    </div>);
  const runWhatIf = (kind: 'stage' | 'full' | 'design') => {
    if (!p || !persisted) return;
    if (kind === 'stage') { const f = projectMegaprojectStageFunding(persisted, p.id, amount, world, viewer.money); setWhatIf([`WHAT IF you fund ${v103Money(amount)} now (isolated preview — nothing changes):`, f.text, f.liquidityBefore ? `Liquidity risk ${f.liquidityBefore} → ${f.liquidityAfter}.` : '']); }
    else if (kind === 'full') { setWhatIf([projectMegaprojectFullProgram(p.kind, p.choices, world, p).text]); }
    else { const ch = MEGAPROJECT_DEF_BY_KIND[p.kind].choices.find(c => !p.choices[c.id]) || MEGAPROJECT_DEF_BY_KIND[p.kind].choices[0];
      setWhatIf([`ALTERNATIVE DESIGN — ${ch.title}:`, ...compareMegaprojectChoice(p.kind, ch.id, world, p.choices).map(c => `${c.label}: ≈${v103Money(c.total)} total · resilience ${c.resilience} · regions ${c.regions.join('/')} · networks ${c.networks.join(', ') || '—'} · ${c.tradeoffs.join(' ')}`)]); }
  };
  return (
    <section aria-labelledby="mp-center-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} text-sm`} data-testid="mp-center">
      <div className="flex items-center justify-between gap-2"><h3 id="mp-center-h" className="font-bold">🏗 National Megaprojects</h3>
        {programs.length > 0 && <select aria-label="Program" className="bg-transparent border rounded text-xs px-1" value={p?.id || ''} onChange={e => setSel(e.target.value)} data-testid="mp-center-select">{programs.map(x => <option key={x.id} value={x.id}>{MEGAPROJECT_DEF_BY_KIND[x.kind].icon} {MEGAPROJECT_DEF_BY_KIND[x.kind].title}</option>)}</select>}</div>
      <div className="opacity-80 text-xs">Multi-stage national programs built from canonical projects. Completed stages work before the whole program finishes; contributions are public provenance, never ownership.</div>
      <div className="flex flex-wrap gap-1 mt-2 text-xs">{tabs.map(t => <button key={t} type="button" onClick={() => setTab(t)} className={`px-1.5 py-0.5 rounded border ${tab === t ? 'border-sky-400 font-bold' : theme.border}`} data-testid={`mp-tab-${t.replace(/ /g, '-')}`}>{t}</button>)}</div>
      <div className="mt-2 text-xs space-y-1" data-testid="mp-center-body">
        {tab === 'available' && elig.filter(r => r.eligible || !persisted?.programs[megaprojectIdFor(r.kind)]).map(r => (
          <div key={r.kind} className="mb-1" data-testid={`mp-available-${r.kind}`}>
            <div className="flex justify-between gap-2"><b>{r.icon} {r.title}</b><span>{r.eligible ? '◇ ELIGIBLE' : '▫ unavailable'}</span></div>
            <div className="opacity-80">{MEGAPROJECT_DEF_BY_KIND[r.kind].summary}</div>
            {r.eligible ? <button type="button" className="underline" onClick={() => onCommand({ op: 'propose', kind: r.kind })} data-testid={`mp-propose-${r.kind}`}>Propose program (1 action)</button>
              : <div className="opacity-70">{r.reasons.slice(0, 2).join(' · ')}</div>}
          </div>))}
        {!p && tab !== 'available' && <div className="opacity-70">No program has been proposed in this match yet. Programs are rare: see “available”.</div>}
        {p && view && tab === 'active' && (
          <div>
            <div className="flex flex-wrap justify-between gap-2"><b>{view.def.icon} {view.def.title}</b><span>{MEGAPROJECT_STATUS_ICON[p.status]} {MEGAPROJECT_STATUS_LABEL[p.status]}{p.abandoned ? ' (abandoned)' : ''}</span></div>
            <div>Regions {view.def.regionIds.join(' • ')} · Stage {Math.min(p.currentStageIndex + 1, view.stages.length)} / {view.stages.length} · program capital {v103Money(view.capitalDone)} / {v103Money(view.capitalTotal)} · labour {view.laborDone} / {view.laborTotal}</div>
            {p.stallReason && <div className="text-rose-300">Reason: {p.stallReason}</div>}
            {view.current && !p.abandoned && p.status !== 'completed' && (
              <div className="mt-1 p-2 rounded border border-sky-700/40">
                {view.pendingChoice ? <div className="text-amber-300">Decide “{view.pendingChoice.title}” first (see choices).</div> : p.committedTurn === null ? (
                  <div className="flex flex-wrap items-center gap-2">Commit with <input aria-label="Commitment" type="number" min={0} step={500} value={amount} onChange={e => setAmount(Math.max(0, Number(e.target.value) || 0))} className="w-24 bg-transparent border rounded px-1" />
                    <button type="button" className={`px-2 py-0.5 rounded border ${theme.border}`} onClick={() => onCommand({ op: 'commit', programId: p.id, amount })} data-testid="mp-commit">Commit</button></div>
                ) : p.status !== 'suspended' && (
                  <div className="flex flex-wrap items-center gap-2">Fund stage {p.currentStageIndex + 1} <input aria-label="Contribution" type="number" min={0} step={500} value={amount} onChange={e => setAmount(Math.max(0, Number(e.target.value) || 0))} className="w-24 bg-transparent border rounded px-1" data-testid="mp-amount" />
                    <button type="button" className={`px-2 py-0.5 rounded border ${theme.border}`} onClick={() => onCommand({ op: 'contribute', programId: p.id, amount })} data-testid="mp-contribute">Contribute</button>
                    <button type="button" className={`px-2 py-0.5 rounded border ${theme.border}`} disabled={!viewer.currentRegion || !view.current.requiredRegionIds.includes(viewer.currentRegion)} title={`On-site labour in ${view.current.requiredRegionIds.join(' / ')}`} onClick={() => onCommand({ op: 'contribute', programId: p.id, labor: 1 })} data-testid="mp-labor">+1 labour on site</button>
                    <span className="opacity-70">Capped at the stage remainder; costs 1 action.</span></div>
                )}
                {guardian && p.committedTurn !== null && guardian(amount)}
              </div>)}
            <div className="flex flex-wrap gap-2 mt-1">
              <button type="button" className="underline" onClick={() => onTrack(tracked === p.id ? null : p.id)} data-testid="mp-track">{tracked === p.id ? 'Stop tracking' : 'Track (PLAY + Current Focus)'}</button>
              <button type="button" className="underline" onClick={() => onMap(p.id)}>Show on map</button>
              {!p.abandoned && p.status !== 'completed' && (p.status === 'suspended' ? <button type="button" className="underline" onClick={() => onCommand({ op: 'resume', programId: p.id })} data-testid="mp-resume">Resume</button>
                : <button type="button" className="underline" onClick={() => onCommand({ op: 'suspend', programId: p.id })} data-testid="mp-suspend">Suspend future stages</button>)}
              <button type="button" className="underline" onClick={() => runWhatIf('stage')} data-testid="mp-whatif-stage">What-If: fund this stage</button>
              <button type="button" className="underline" onClick={() => runWhatIf('full')} data-testid="mp-whatif-full">What-If: full program</button>
              <button type="button" className="underline" onClick={() => runWhatIf('design')} data-testid="mp-whatif-design">What-If: alternative design</button>
            </div>
            {whatIf && <div className="mt-1 p-2 rounded bg-slate-900/50" data-testid="mp-whatif">{whatIf.filter(Boolean).map(l => <div key={l}>{l}</div>)}</div>}
          </div>)}
        {p && view && tab === 'stages' && <div data-testid="mp-stages">{view.def.icon} <b>{view.def.title.toUpperCase()}</b>{view.stages.map(stageLine)}</div>}
        {p && view && tab === 'requirements' && view.stages.map((st, i) => (
          <div key={st.id} className="mb-1"><b>Stage {i + 1} {st.title}</b>: {v103Money(st.requiredCapital)} + {st.requiredLabor} labour in {st.requiredRegionIds.join('/')}
            {st.requiredProjectIds.length ? ` · canonical projects: ${st.requiredProjectIds.map(id => world.projects[id]?.title || id).join(', ')}` : ' · coordination only'}
            {st.prerequisites.length ? ` · needs: ${evaluateMegaprojectPrereqSet(st.prerequisites, world, view.def).results.map(r => `${r.met ? '✓' : '✕'} ${r.detail}`).join('; ')}` : ''}
            {st.unlocksProjectIds.length ? ` · opens ${st.unlocksProjectIds.map(id => world.projects[id]?.title || id).join(', ')} for funding` : ''}</div>))}
        {p && view && tab === 'contributors' && (view.contributors.length ? view.contributors.map(c => <div key={c.actorId}>{name(c.actorId)}: {v103Money(c.capital)} · {c.labor} labour · {Math.round(c.share * 100)}%</div>).concat([<div key="note" className="opacity-60">Public program provenance — not ownership. Benefits reach everyone using the network.</div>])
          : <div className="opacity-70">No contributions yet.</div>)}
        {p && assess && tab === 'network impact' && <div>
          <div><b>Network impact</b>: {assess.networkImpact}</div><div><b>Industry impact</b>: {assess.industryImpact}</div><div><b>Resilience impact</b>: {assess.resilienceImpact}</div>
          <div><b>Capital burden</b>: {assess.capitalBurden}</div><div><b>Time</b>: {assess.time}</div><div><b>Strategy relevance</b>: {assess.strategyRelevance}</div>
          <div className="opacity-80">Effects by stage: {view!.stages.map((st, i) => `S${i + 1} ${st.status === 'completed' ? '(active)' : '(not yet)'} ${st.partialEffects.map(e => e.label).join('; ') || '—'}`).join(' | ')}</div></div>}
        {p && tab === 'choices' && MEGAPROJECT_DEF_BY_KIND[p.kind].choices.map(ch => (
          <div key={ch.id} className="mb-1" data-testid={`mp-choice-${ch.id}`}>
            <div><b>{ch.title}</b> — {ch.description}</div>
            {ch.options.map(o => (
              <div key={o.id} className="pl-3">
                <span>{p.choices[ch.id]?.optionId === o.id ? '◉' : '○'} <b>{o.label}</b>: {o.tradeoffs.join(' ')} <span className="opacity-70">({o.costDelta === 0 ? 'reference cost' : `${o.costDelta > 0 ? '+' : '−'}${v103Money(Math.abs(o.costDelta))}`}{o.timeDelta ? `, ${o.timeDelta > 0 ? '+' : ''}${o.timeDelta} turns` : ''}{o.factionHooks.length ? ` · ${o.factionHooks.join(', ')}` : ''})</span></span>
                {!p.choices[ch.id] && !p.abandoned && <button type="button" className="underline ml-1" onClick={() => onCommand({ op: 'choose', programId: p.id, choiceId: ch.id, optionId: o.id })} data-testid={`mp-choose-${o.id}`}>Choose</button>}
              </div>))}
            {p.choices[ch.id] && <div className="pl-3 opacity-70">Decided by {name(p.choices[ch.id].actorId)} in round {p.choices[ch.id].turn} — permanent.</div>}
          </div>))}
        {p && assess && tab === 'risks' && <div data-testid="mp-risks">
          {([['Liquidity Risk', assess.risks.liquidity], ['Completion Risk', assess.risks.completion], ['Dependency Risk', assess.risks.dependency], ['Rival Free-Rider Exposure', assess.risks.freeRider]] as const).map(([l, r]) => <div key={l}>{l}: <b className={V103_RISK_CLASS[r.band]}>{r.band}</b> — {r.evidence}</div>)}
          {MEGAPROJECT_DEF_BY_KIND[p.kind].risks.map(r => <div key={r} className="opacity-80">• {r}</div>)}</div>}
        {p && tab === 'history' && (p.history.length ? [...p.history].reverse().slice(0, 12).map(h => <div key={h.id}>R{h.turn}: {h.summary}</div>) : <div className="opacity-70">No milestones yet.</div>)}
      </div>
      <div className="flex flex-wrap gap-2 mt-2 text-xs">{["Why can't I start National Rail?", 'Can I afford the next stage?', 'Would Riley benefit?', 'What is the biggest risk to finishing this megaproject?'].map(q => <button key={q} type="button" className="underline" onClick={() => onAsk(q)}>{q}</button>)}</div>
    </section>
  );
};

/** Debrief: structural program milestones (bounded; partial programs remain meaningful). */
export function buildMegaprojectDebrief(s: MegaprojectsPersisted | null): string[] {
  if (!s) return [];
  return Object.values(s.programs).map(p => { const def = MEGAPROJECT_DEF_BY_KIND[p.kind]; const done = p.stages.filter(x => x.status === 'completed').length;
    return `${def.icon} ${def.title}: ${MEGAPROJECT_STATUS_LABEL[p.status]}${p.abandoned ? ' (abandoned)' : ''} — ${done}/${p.stages.length} stages${done ? ` (${megaprojectStageView(p).filter(x => x.status === 'completed').map(x => x.title).join(', ')})` : ''}`; });
}

/** LAB › V10.3 Megaproject Inspector (16 views). Observes only. */
export const MegaprojectInspector: React.FC<{ persisted: MegaprojectsPersisted | null; world: MegaprojectWorld; theme: any; diag: { evaluations: number; lastReason: string; lastMs: number; eventsEmitted: number; commands: number; rejected: number }; enabled: boolean }> = ({ persisted, world, theme, diag, enabled }) => {
  const [open, setOpen] = useState(false); const [tab, setTab] = useState('registry'); const [busy, setBusy] = useState(false); const [tests, setTests] = useState<V9SelfTestResult[] | null>(null);
  const tabs = ['registry', 'eligibility', 'active programs', 'stages', 'requirements', 'contributions', 'choices', 'component projects', 'network effects', 'industry effects', 'stall reasons', 'history', 'world reaction', 'replay', 'performance', 'self tests'];
  const progs = Object.values(persisted?.programs || {});
  const issues = persisted ? validateMegaprojectsPersisted(persisted, world) : validateMegaprojectsPersisted(createEmptyMegaprojectsPersisted(), world);
  const runTests = () => { if (busy) return; setBusy(true); try { setTests(/* V10.1 (SECTION 20BK): isolated from the live match */ runIsolatedSuite(() => gameSelfTests.runV103NationalMegaprojectSelfTests())); } catch (err) { console.error('[V10.3 self-tests]', err); } finally { setBusy(false); } };
  return (
    <section aria-labelledby="mp-lab-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs`} data-testid="mp-inspector">
      <div className="flex items-center justify-between"><h3 id="mp-lab-h" className="font-bold text-sm">🏗 V10.3 Megaproject Inspector</h3><button type="button" className="underline" onClick={() => setOpen(o => !o)} data-testid="mp-inspector-toggle">{open ? 'Hide' : 'Inspect'}</button></div>
      <div className="opacity-80">{enabled ? `rev ${persisted?.revision ?? 0} · ${progs.length} program(s) · pacing ${JSON.stringify(megaprojectPacing(world.totalDays))} · validation ${issues.length ? `${issues.length} issue(s)` : 'OK'}` : 'National Megaprojects is OFF (V10.0–V10.2 continue)'}</div>
      {open && (
        <div className="mt-2">
          <div className="flex flex-wrap gap-1">{tabs.map(t => <button key={t} type="button" onClick={() => setTab(t)} className={`px-1.5 py-0.5 rounded border ${tab === t ? 'border-sky-400 font-bold' : theme.border}`} data-testid={`mp-lab-tab-${t.replace(/ /g, '-')}`}>{t}</button>)}</div>
          <div className="mt-2 max-h-72 overflow-auto font-mono" data-testid="mp-inspector-body">
            {tab === 'registry' && <>{MEGAPROJECT_DEFINITIONS.map(d => <div key={d.kind}>{d.kind}: {d.stages.length} stages [{d.stages.map(s => s.id).join(', ')}] · regions {d.regionIds.join('/')} · choices {d.choices.map(c => c.id).join(', ')} · capstone {d.capstoneProjectId}</div>)}{issues.map(x => <div key={x} className="text-rose-300">{x}</div>)}</>}
            {tab === 'eligibility' && megaprojectEligibility(world, persisted).map(r => <div key={r.kind}>{r.kind}: {r.status} — {r.prereqs.map(x => `${x.met ? '✓' : '✕'}${x.soft ? '(soft)' : ''} ${x.label}`).join('; ')}{r.reasons.length ? ` | ${r.reasons.join('; ')}` : ''}</div>)}
            {tab === 'active programs' && (progs.length ? progs.map(p => <div key={p.id}>{p.id} {p.status} stage {p.currentStageIndex}/{p.stages.length} proposed R{p.proposedTurn} by {p.proposedBy}{p.committedTurn !== null ? ` committed R${p.committedTurn}` : ''}{p.abandoned ? ` ABANDONED (${p.closedReason})` : ''} rev {p.revision}</div>) : <div>No programs (none invented for older saves).</div>)}
            {tab === 'stages' && progs.map(p => <div key={p.id}>{p.id}: {megaprojectStageView(p).map((s, i) => `${s.id}=${s.status}/${megaprojectStageSpecStatus(p, i)} $${s.progressCapital}/${s.requiredCapital} L${s.progressLabor}/${s.requiredLabor}`).join(' | ')}</div>)}
            {tab === 'requirements' && progs.map(p => <div key={p.id}>{p.id}: {megaprojectStageView(p).map(s => `${s.id} needs [${s.requiredProjectIds.join(', ')}] prereqs [${s.prerequisites.map(x => x.id).join(', ')}] unlocks [${s.unlocksProjectIds.join(', ')}]`).join(' | ')}</div>)}
            {tab === 'contributions' && progs.map(p => <div key={p.id}>{p.id}: {p.contributions.map(c => `${c.id} R${c.turn} ${c.actorId} ${c.kind} $${c.capital} L${c.labor}`).join(' | ') || '—'} · totals {JSON.stringify(p.contributorTotals)} · teams {JSON.stringify(p.teamTotals)}</div>)}
            {tab === 'choices' && progs.map(p => <div key={p.id}>{p.id}: {JSON.stringify(p.choices)}</div>)}
            {tab === 'component projects' && progs.map(p => <div key={p.id}>{p.id}: {megaprojectProgramView(p, world).componentRemaining.map(c => `${c.projectId} ${c.status} remaining $${c.remaining}`).join(' | ') || 'all built'}</div>)}
            {tab === 'network effects' && progs.map(p => <div key={p.id}>{p.id}: {megaprojectStageView(p).flatMap(s => s.partialEffects.map(e => `${s.id}:${e.kind}:${e.network || 'program'}:${e.label}`)).join(' | ')}</div>)}
            {tab === 'industry effects' && progs.map(p => <div key={p.id}>{p.id}: {megaprojectAssessment(p.kind, p, world, { id: 'player', money: 0, regions: [], rivalRegions: [], day: world.turn }).industryImpact}</div>)}
            {tab === 'stall reasons' && progs.map(p => <div key={p.id}>{p.id}: {p.stallReason || '—'}{p.stages.filter(s => s.stallReason).map(s => ` | ${s.id}: ${s.stallReason}`).join('')}</div>)}
            {tab === 'history' && ((persisted?.history || []).length ? persisted!.history.map(h => <div key={h.id}>R{h.turn} {h.megaprojectId} {h.kind}{h.stageId ? `(${h.stageId})` : ''}: {h.summary}{h.sourceEventIds.length ? ` ← ${h.sourceEventIds.join(',')}` : ''}</div>) : <div>No milestones.</div>)}
            {tab === 'world reaction' && <div>events emitted {diag.eventsEmitted} · kinds: megaproject_proposed, committed, stage_completed, partially_operational, stalled, resumed, completed, abandoned</div>}
            {tab === 'replay' && <div>world hash {persisted?.lastWorldHash || '—'} (current {megaprojectWorldHash(world, persisted)}) · seq {persisted?.seq ?? 0} · ids are stable (mp_&lt;kind&gt;, :c&lt;seq&gt;, :h&lt;seq&gt;) — never Date-based</div>}
            {tab === 'performance' && <div>evaluations {diag.evaluations} · last {diag.lastMs} ms · reason: {diag.lastReason} · commands {diag.commands} (rejected {diag.rejected}) · bounds: programs {V103_LIMITS.programs}, contributions {V103_LIMITS.contributions}, history {V103_LIMITS.history}</div>}
            {tab === 'self tests' && <div><button type="button" className={`px-2 py-1 rounded border ${theme.border}`} onClick={runTests} disabled={busy} data-testid="mp-run-tests">{busy ? 'Running…' : 'Run V10.3 self-tests'}</button>
              {tests && <div data-testid="mp-test-results">{tests.filter(t => t.passed).length}/{tests.length} passed{tests.filter(t => !t.passed).map(t => <div key={t.id} className="text-rose-300">{t.id}: {t.detail}</div>)}</div>}</div>}
          </div>
        </div>
      )}
    </section>
  );
};

// ---- V10.3 National Megaprojects: Game Intelligence (Fact / Calculated / Inference / Projection) -----------------

export interface MegaprojectWorldView { persisted: MegaprojectsPersisted | null; world: MegaprojectWorld; viewer: MegaprojectViewer; rivalId: string | null; names: Record<string, string> }
export type MegaprojectQueryTopic = 'why_cant_start' | 'stage_requires' | 'beneficiaries' | 'stop_funding' | 'regions' | 'stall_why' | 'rival_benefit' | 'afford' | 'choice_what_if' | 'biggest_risk' | 'overview';
export interface MegaprojectQuery { topic: MegaprojectQueryTopic; kind: MegaprojectKind | null; stageIndex: number | null; optionId: string | null; regionId: string | null }

const V103_KIND_WORDS: Array<[MegaprojectKind, RegExp]> = [
  ['national_high_speed_rail', /\b(national rail|high[- ]speed rail|hsr|fast rail|rail network)\b/], ['eastern_energy_supergrid', /\b(supergrid|energy grid program|eastern energy)\b/],
  ['national_water_security', /\b(water security|water program)\b/], ['australian_ai_compute_network', /\b(ai compute|compute network|sovereign compute|distributed compute|centrali[sz]ed compute)\b/],
  ['northern_export_corridor', /\b(northern export|export corridor)\b/], ['green_hydrogen_export_network', /\b(hydrogen)\b/],
  ['continental_digital_backbone', /\b(digital backbone|continental digital)\b/], ['national_freight_modernization', /\b(freight moderni[sz]ation|freight program)\b/]
];
const v103Open = (p: NationalMegaproject) => !p.abandoned && p.status !== 'completed';

/** Detects megaproject questions. Generic phrasings ("this stage", "stop funding it") only route here when a program exists. */
export function detectMegaprojectQuery(raw: string, gw: GIWorld): MegaprojectQuery | null {
  const v = gw.national?.megaprojects; if (!v || !v.world.enabled) return null;
  const q = ` ${String(raw || '').toLowerCase().replace(/[’']/g, "'").replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const named = V103_KIND_WORDS.find(([, re]) => re.test(q))?.[0] || null;
  const explicit = /\b(megaprojects?|national programs?|program)\b/.test(q) || Boolean(named);
  const progs = Object.values(v.persisted?.programs || {});
  const hasOpen = progs.some(v103Open);
  const tracked = v.persisted?.tracked[v.viewer.id] || null;
  const focus = named || (tracked ? v.persisted!.programs[tracked]?.kind : null) || progs.filter(v103Open).sort((a, b) => a.id.localeCompare(b.id))[0]?.kind || null;
  const stageM = q.match(/\bstage (\d)\b/); const stageIndex = stageM ? Number(stageM[1]) - 1 : null;
  const regionId = nsRegionInText(q);
  const mk = (topic: MegaprojectQueryTopic, extra: Partial<MegaprojectQuery> = {}): MegaprojectQuery => ({ topic, kind: focus, stageIndex, optionId: null, regionId, ...extra });
  if (/\bwhy (can'?t|cannot|can not) (i|we) (start|propose|begin|launch)\b|\bwhy (is|isn'?t) .{0,30}\b(available|eligible)\b/.test(q) && explicit) return mk('why_cant_start', { kind: named || focus });
  if (!explicit && !hasOpen) return null;
  const opt = focus ? MEGAPROJECT_DEF_BY_KIND[focus].choices.flatMap(c => c.options).find(o => q.includes(o.label.toLowerCase().split(' (')[0]) || q.includes(o.id.replace(/_/g, ' '))) : null;
  const anyOpt = !opt ? MEGAPROJECT_DEFINITIONS.flatMap(d => d.choices.flatMap(c => c.options.map(o => ({ d, o })))).find(x => q.includes(x.o.label.toLowerCase().split(' (')[0])) : null;
  if (/\bwhat (happens|would happen) if (i|we) (choose|pick|go with|select)\b|\bif (i|we) choose\b/.test(q) && (opt || anyOpt)) return mk('choice_what_if', { optionId: (opt || anyOpt!.o).id, kind: opt ? focus : anyOpt!.d.kind });
  if (/\bwhat does stage \d (require|need)\b|\bwhat (is|are) (needed|required) for stage\b|\bstage \d requirements?\b/.test(q)) return mk('stage_requires');
  if (/\bwhy did (this|the|that) stage stall\b|\bwhy (is|did) .{0,30}\bstall/.test(q)) return mk('stall_why');
  if (/\bwhat (happens|would happen) if (i|we) stop funding\b|\bstop funding (it|this)\b/.test(q)) return mk('stop_funding');
  if (/\bcan (i|we) afford (the )?next stage\b|\bafford (the )?(next )?stage\b/.test(q)) return mk('afford');
  if (/\bbiggest risk\b|\bwhat could (stop|derail)\b/.test(q)) return mk('biggest_risk');
  if (/\bwhich regions? benefit\b/.test(q)) return mk('regions');
  if (/\bwould .{1,30} benefit\b|\bdoes (the )?rival benefit\b/.test(q)) return mk('rival_benefit');
  if (/\bwho benefits\b/.test(q)) return mk('beneficiaries');
  if (explicit && /\b(status|progress|how is|tell me about|what is|overview)\b/.test(q)) return mk('overview');
  return explicit && named ? mk('overview') : null;
}

export function composeMegaprojectAnswer(query: MegaprojectQuery, gw: GIWorld): GIComposePart & { shape: GIAnswerShape } {
  const v = gw.national!.megaprojects!; const w = v.world; const sections: GIAnswerSection[] = [];
  const say = (id: string, heading: string | null, claims: Array<GIClaim | null | false | '' | undefined>) => { const cs = claims.filter(Boolean) as GIClaim[]; if (cs.length) sections.push({ id, heading, claims: cs }); };
  const C = (t: string, k: LRClaim) => nsClaim(t, k);
  const $ = (n: number) => `$${Math.round(n).toLocaleString('en-AU')}`;
  const kind = query.kind; let title = 'National megaprojects'; let shape: GIAnswerShape = 'explanation';
  const def = kind ? MEGAPROJECT_DEF_BY_KIND[kind] : null;
  const p = kind ? v.persisted?.programs[megaprojectIdFor(kind)] || null : null;
  const view = p ? megaprojectProgramView(p, w) : null;
  const rivalName = v.rivalId ? v.names[v.rivalId] || 'the rival' : 'the rival';
  const assess = def ? megaprojectAssessment(def.kind, p, w, v.viewer) : null;
  switch (query.topic) {
    case 'why_cant_start': {
      if (!def) break; title = `Why can't I start ${def.title}?`; shape = 'diagnosis';
      const row = megaprojectEligibility(w, v.persisted, { money: v.viewer.money }).find(r => r.kind === def.kind)!;
      if (p) { say('f', 'Fact', [C(`${def.title} already exists in this match: ${MEGAPROJECT_STATUS_LABEL[p.status]}${p.abandoned ? ' (abandoned)' : ''}.`, 'fact')]); break; }
      say('f', 'Fact', row.prereqs.map(r => C(`${r.met ? '✓' : '✕'} ${r.label}: ${r.detail}${r.soft ? ' (input, not a lock)' : ''}.`, 'fact')));
      say('c', 'Calculated', [row.eligible ? C('Every requirement is met — you can propose it now (1 action).', 'calculated') : C(`Blocking: ${row.reasons.join('; ')}.`, 'calculated')]);
      say('i', 'Inference', [C('Eligibility comes from the world — networks, industries, development and projects — never from a level lock.', 'inference')]);
      break;
    }
    case 'stage_requires': {
      if (!def) break; const defs = megaprojectStageDefs(def, p?.choices || {}); const i = query.stageIndex ?? (p ? p.currentStageIndex : 0); const st = defs[i]; if (!st) break;
      title = `${def.title}: stage ${i + 1} requirements`; shape = 'fact';
      say('f', 'Fact', [C(`Stage ${i + 1} “${st.title}” requires ${$(st.requiredCapital)} program capital and ${st.requiredLabor} on-site labour in ${st.requiredRegionIds.join(' / ')}.`, 'fact'),
        st.requiredProjectIds.length ? C(`Canonical component projects that must be active: ${st.requiredProjectIds.map(id => `${w.projects[id]?.title || id} (${w.projects[id]?.status || 'missing'})`).join(', ')}.`, 'fact') : C('Coordination only — no component project.', 'fact'),
        st.unlocksProjectIds.length ? C(`Starting it opens ${st.unlocksProjectIds.map(id => w.projects[id]?.title || id).join(', ')} for canonical funding.`, 'fact') : null]);
      if (st.prerequisites.length) say('c', 'Calculated', evaluateMegaprojectPrereqSet(st.prerequisites, w, def).results.map(r => C(`${r.met ? '✓' : '✕'} ${r.detail}.`, 'calculated')));
      const ch = def.choices.find(c => c.stageId === st.id && !p?.choices[c.id]);
      if (ch) say('i', 'Inference', [C(`The “${ch.title}” decision comes first and changes these requirements (${ch.options.map(o => o.label).join(' vs ')}).`, 'inference')]);
      break;
    }
    case 'beneficiaries': case 'regions': {
      if (!def) break; title = `Who benefits from ${def.title}`; shape = 'explanation';
      say('f', 'Fact', [C(`Participating regions: ${def.regionIds.map(r => REGIONS[r]?.name || r).join(', ')}.`, 'fact'), view && view.contributors.length ? C(`Contributors so far: ${view.contributors.map(c => `${c.actorId === v.viewer.id ? 'you' : v.names[c.actorId] || c.actorId} ${$(c.capital)}`).join(', ')}.`, 'fact') : null]);
      if (assess) say('c', 'Calculated', [C(assess.networkImpact, 'calculated'), C(assess.industryImpact, 'calculated')]);
      say('i', 'Inference', [C('Benefits flow through the canonical projects and national networks to anyone operating in those regions — contribution is not ownership.', 'inference')]);
      break;
    }
    case 'rival_benefit': {
      if (!def || !assess) break; title = `Would ${rivalName} benefit from ${def.title}?`; shape = 'diagnosis';
      const rivalRegs = def.regionIds.filter(r => v.viewer.rivalRegions.includes(r));
      say('f', 'Fact', [C(`${rivalName} holds ${rivalRegs.length ? rivalRegs.join(', ') : 'none'} of the program regions (${def.regionIds.join(', ')}).`, 'fact'),
        view ? C(`${rivalName} has contributed ${$(view.contributors.find(c => c.actorId === v.rivalId)?.capital || 0)}.`, 'fact') : null]);
      say('c', 'Calculated', [C(`Rival free-rider exposure: ${assess.risks.freeRider.band} — ${assess.risks.freeRider.evidence}`, 'calculated')]);
      say('i', 'Inference', [C(rivalRegs.length ? `Yes — completed stages improve networks ${rivalName} also uses. You could seek shared funding through Diplomacy (existing deal terms).` : `Little direct benefit for ${rivalName} unless it expands into these regions.`, 'inference')]);
      break;
    }
    case 'afford': {
      if (!p || !view || !view.current || !def) { say('f', 'Fact', [C('No open program stage to fund right now.', 'fact')]); break; }
      title = `Can I afford ${def.title} stage ${p.currentStageIndex + 1}?`; shape = 'diagnosis';
      const need = Math.max(0, view.current.requiredCapital - view.current.progressCapital); const after = v.viewer.money - need;
      say('f', 'Fact', [C(`Stage ${p.currentStageIndex + 1} still requires ${$(need)} and ${Math.max(0, view.current.requiredLabor - view.current.progressLabor)} labour.`, 'fact')]);
      say('c', 'Calculated', [C(`You currently have ${$(v.viewer.money)}.`, 'calculated'), C(`Committing the full remaining amount would leave ${$(after)} in cash.`, 'calculated')]);
      say('i', 'Inference', [C(after < 0 ? 'You cannot fund it alone yet — partial contributions are allowed and stay with the program.' : after < 5000 ? 'That would substantially reduce your liquidity buffer.' : 'You would keep a workable liquidity buffer.', 'inference')]);
      const waiting = view.current.requiredProjectIds.filter(id => !['active', 'upgraded'].includes(w.projects[id]?.status || ''));
      say('p', 'Projection', [C(waiting.length ? `Even when funded, the stage completes only once ${waiting.map(id => w.projects[id]?.title || id).join(', ')} ${waiting.length > 1 ? 'are' : 'is'} active (≈${$(view.componentRemaining.filter(c => waiting.includes(c.projectId)).reduce((a, c) => a + c.remaining, 0))} of canonical funding still owed).` : 'With no component project outstanding, funding plus labour completes the stage at the next evaluation.', 'projection')]);
      break;
    }
    case 'stop_funding': {
      if (!p || !def) break; title = `What happens if I stop funding ${def.title}?`; shape = 'simulation';
      const done = p.stages.filter(s => s.status === 'completed').length;
      say('f', 'Fact', [C(`${done} of ${p.stages.length} stages are complete; the current stage holds ${$(p.stages[p.currentStageIndex]?.progressCapital || 0)} of committed capital.`, 'fact')]);
      say('c', 'Calculated', [C('Committed capital is not refunded; completed stages and their canonical projects keep working.', 'calculated'), C(`A proposal lapses after ${V103_LIMITS.proposalLapseTurns} turns without commitment; a suspended program is abandoned after ${V103_LIMITS.suspendAbandonTurns} turns.`, 'calculated')]);
      say('p', 'Projection', [C(`If nobody else funds it, the program likely stays at stage ${done}/${p.stages.length}; others may still contribute (or free-ride on what exists).`, 'projection')]);
      break;
    }
    case 'stall_why': {
      if (!p || !def) break; title = `Why did ${def.title} stall?`; shape = 'diagnosis';
      if (!p.stallReason) { say('f', 'Fact', [C(`${def.title} is not stalled (${MEGAPROJECT_STATUS_LABEL[p.status]}).`, 'fact')]); break; }
      say('f', 'Fact', [C(`Reason: ${p.stallReason}.`, 'fact'), C(`Completed stages remain complete: ${p.stages.filter(s => s.status === 'completed').length} of ${p.stages.length}.`, 'fact')]);
      say('i', 'Inference', [C('The program resumes automatically — without losing progress — once that condition is restored (repair, network relief or the missing prerequisite).', 'inference')]);
      break;
    }
    case 'choice_what_if': {
      if (!def || !query.optionId) break; const ch = def.choices.find(c => c.options.some(o => o.id === query.optionId))!; const opt = ch.options.find(o => o.id === query.optionId)!;
      title = `What if you choose ${opt.label}?`; shape = 'comparison';
      const cmp = compareMegaprojectChoice(def.kind, ch.id, w, p?.choices || {});
      say('f', 'Fact', [C(`${opt.label}: ${opt.description}`, 'fact'), p?.choices[ch.id] ? C(`This decision is already made (${ch.options.find(o => o.id === p.choices[ch.id].optionId)?.label}) and is permanent.`, 'fact') : null]);
      say('c', 'Calculated', cmp.map(c => C(`${c.label}: ≈$${Math.round(c.total).toLocaleString('en-AU')} total · regions ${c.regions.join('/')} · ${c.networks.join(', ') || 'no network component'} · resilience ${c.resilience}.`, 'calculated')));
      say('i', 'Inference', [C(opt.tradeoffs.join(' '), 'inference')]);
      say('p', 'Projection', [C('Long-horizon and uncertain: effects arrive only as the canonical component projects become active.', 'projection')]);
      break;
    }
    case 'biggest_risk': {
      if (!def || !assess) break; title = `Biggest risk to finishing ${def.title}`; shape = 'diagnosis';
      const risks = [['Liquidity', assess.risks.liquidity], ['Completion', assess.risks.completion], ['Dependency', assess.risks.dependency], ['Rival free-rider exposure', assess.risks.freeRider]] as const;
      const rank = { HIGH: 2, MODERATE: 1, LOW: 0 } as const; const top = [...risks].sort((a, b) => rank[b[1].band] - rank[a[1].band])[0];
      say('c', 'Calculated', risks.map(([l, r]) => C(`${l} risk ${r.band}: ${r.evidence}`, 'calculated')));
      say('i', 'Inference', [C(`The biggest risk is ${top[0].toLowerCase()} (${top[1].band}).`, 'inference')]);
      say('p', 'Projection', [C(assess.time, 'projection')]);
      break;
    }
    case 'overview': {
      if (!def) break; title = def.title; shape = 'status';
      say('f', 'Fact', [C(def.summary, 'fact'), p ? C(`Status ${MEGAPROJECT_STATUS_LABEL[p.status]} · stage ${Math.min(p.currentStageIndex + 1, p.stages.length)} / ${p.stages.length}.`, 'fact') : C('Not proposed in this match.', 'fact')]);
      if (assess) say('c', 'Calculated', [C(assess.capitalBurden, 'calculated'), C(assess.time, 'calculated')]);
      break;
    }
  }
  if (!sections.length) say('none', null, [C('No megaproject matches that question yet.', 'fact')]);
  return { title, sections, buttons: [], shape };
}

