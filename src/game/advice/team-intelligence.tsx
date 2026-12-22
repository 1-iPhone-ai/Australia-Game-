// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type TeamGoal } from '../core/helpers';
import { evaluateTeamGovernanceApproval } from '../assistants/team-oversight';
import { type GameIntelligenceButton, type V9Theme } from '../screens/play-experience';
import { GI_NUMBER_WORDS, type GIConversationContext, giEscape, type GISemanticFrame, type GIToken, type GIWorld, resolveGIQuantityAmount } from './game-intelligence-2';
import { type DNRestriction } from '../world/diplomacy';
import { v111RegionRiskText, type V111RivalStakes, v111TeamRegionRisks, v111WorldRegionRisks } from '../data/foundations-v111';
// </imports>
// ============================================================================
// SECTION 20D: TEAM INTELLIGENCE 2.0 — TEAM OPERATING SYSTEM
// ----------------------------------------------------------------------------
// A coordination layer ABOVE the existing specialist team systems. It describes WHAT the team is
// trying to do (mission → objectives → task graph → roles → resource envelopes → contingencies)
// and explains it; it never executes gameplay actions. Actual AI decisions keep flowing through the
// canonical 11-stage pipeline (Algorithm → Strategic Command → Sequence → Requirements → Cash Vault
// → Economy Governor → Treasury → Overseer → Approval → Execution → Auditor).
//
//  • Team Brain (chooseTeamObjective / assignTeamAiRole) stays the fallback planning engine.
//  • Strategic Command reads the contract's per-actor goal (teamOsGoalForActor) only when a strategy
//    was explicitly applied or team authority allows it; otherwise it behaves exactly as before.
//  • Treasury and the Economy Governor stay authoritative: envelopes are planning intentions, never
//    money, and Governor rulings are explained with mission context, never overridden.
//  • Governance resolves strategy changes that need votes/approval (routeTeamStrategyChange).
//  • The Overseer remains strategic oversight; the Auditor remains operational oversight (Team OS
//    adds operational checks only — never strategic judgments).
//
// Pure and deterministic: no Math.random, no clocks; ids derive from team + turn + revision.
// ============================================================================

export type TeamOSAuthorityLevel = 'manual' | 'advisor' | 'assisted' | 'delegated' | 'autonomous';

export const TEAM_OS_AUTHORITY_META: Record<TeamOSAuthorityLevel, { label: string; summary: string }> = {
  manual: { label: 'Manual Coordination', summary: 'Team AI can analyse, but never changes the team strategy.' },
  advisor: { label: 'Advisor', summary: 'Team AI recommends plan, role and resource changes; you decide.' },
  assisted: { label: 'Assisted', summary: 'Minor plan changes (priorities, pausing) may be made inside your constraints.' },
  delegated: { label: 'Strategic Delegation', summary: 'Team OS manages tasks and roles inside the approved mission.' },
  autonomous: { label: 'Autonomous Team', summary: 'Team OS may replan inside your explicit locks and constraints.' }
};

/**
 * Explicit conflict-resolution framework (lower number wins). Derived from the game's existing
 * authority order: rules/validators first, then the player's locks, Governance, mandatory safety and
 * approvals, then the strategy's hard constraints, then win-critical and recovery needs.
 */
export const TEAM_OS_PRIORITY_FRAMEWORK: Array<{ tier: number; key: string; label: string }> = [
  { tier: 1, key: 'legality', label: 'Game rules and canonical validators (AP, legality, requirements)' },
  { tier: 2, key: 'player_authority', label: 'Player authority and player locks' },
  { tier: 3, key: 'governance', label: 'Hard Governance decisions (votes, vetoes, leader rulings)' },
  { tier: 4, key: 'safety', label: 'Safety systems and mandatory approvals (Cash Vault, Guardian, Approval)' },
  { tier: 5, key: 'strategy_constraint', label: 'Hard Team Strategy constraints (reserve floors, forbidden categories)' },
  { tier: 6, key: 'win_critical', label: 'Win-condition-critical objectives (holding threatened regions)' },
  { tier: 7, key: 'recovery', label: 'Emergency economic recovery' },
  { tier: 8, key: 'mission', label: 'Active mission priorities' },
  { tier: 9, key: 'efficiency', label: 'Resource efficiency' },
  { tier: 10, key: 'optional', label: 'Optional objectives' }
];

export type TeamMissionKind = 'control_regions' | 'secure_region' | 'expand_region' | 'protect_lead' | 'recover_economy' | 'net_worth' | 'money' | 'challenges' | 'infrastructure' | 'support_teammate' | 'scenario';
export type TeamMissionSource = 'player_command' | 'player_plan' | 'scenario' | 'win_condition' | 'strategic_command' | 'team_brain';

export interface TeamMission {
  kind: TeamMissionKind;
  label: string;
  regionIds: string[];
  source: TeamMissionSource;
  targetRegions?: number | null;
}

export type TeamObjectiveType = 'hold_region' | 'take_region' | 'raise_cash' | 'preserve_reserve' | 'position_actor' | 'support_teammate' | 'recover_economy' | 'complete_contract' | 'grow_metric';
export type TeamObjectiveStatus = 'active' | 'paused' | 'blocked' | 'completed' | 'failed';

export interface TeamObjective {
  id: string;
  description: string;
  type: TeamObjectiveType;
  priority: number;            // 1 (highest) … 5
  tier: number;                // TEAM_OS_PRIORITY_FRAMEWORK tier it belongs to
  status: TeamObjectiveStatus;
  progress: number;            // 0..1, derived from real state
  dependencies: string[];
  completionCondition: string;
  failureCondition: string;
  horizonTurns: number;
  assignedActorIds: string[];
  requiredCash: number;
  reason: string;
  regionId?: string;
  amount?: number;
  pausedReason?: string;
}

export type TeamTaskStatus = 'proposed' | 'ready' | 'active' | 'waiting' | 'blocked' | 'completed' | 'failed' | 'superseded' | 'cancelled';
export type TeamTaskType = 'defend_region' | 'take_region' | 'reach_region' | 'generate_cash' | 'request_treasury' | 'preserve_reserve' | 'support_actor' | 'recover' | 'complete_contract' | 'monitor_rival';
export type TeamHumanTaskStatus = 'suggested' | 'accepted' | 'active' | 'completed' | 'ignored' | 'declined';

export interface TeamTaskNode {
  id: string;
  objectiveId: string;
  type: TeamTaskType;
  label: string;
  assignedActorIds: string[];
  status: TeamTaskStatus;
  priority: number;
  dependencies: string[];
  blockers: string[];
  fallbackTaskIds: string[];
  deadlineTurn: number | null;
  resourceRequirement: number;
  completionPredicate: string;
  actionHints: string[];
  createdTurn: number;
  updatedTurn: number;
  confidence: number;
  regionId?: string;
  amount?: number;
  /** Tasks for the human are suggestions until the player commits — never auto-executed. */
  humanStatus?: TeamHumanTaskStatus;
}

export type TeamRole = 'earner' | 'explorer' | 'crafter' | 'support' | 'controller' | 'saboteur' | 'recovery';

export interface ActorRoleAssignment {
  actorId: string;
  primaryRole: TeamRole;
  secondaryRole: TeamRole | null;
  responsibility: string;
  reason: string;
  objectiveIds: string[];
  taskIds: string[];
  startTurn: number;
  reviewCondition: string;
  temporary: boolean;
  confidence: number;
  /** Set by an explicit player instruction; Team OS never changes it without the player. */
  explicit: boolean;
}

export type TeamEnvelopeCategory = 'defense' | 'expansion' | 'economy' | 'contracts' | 'infrastructure' | 'support' | 'emergency' | 'flexible';

export interface TeamResourceEnvelope {
  category: TeamEnvelopeCategory;
  target: number;
  allocated: number;
  hardFloor: boolean;
  priority: number;
  forObjectiveIds: string[];
}

/** Planning allocations over REAL balances — never a second pool of money. */
export interface TeamResourcePlan {
  actorCash: number;
  protectedCash: number;
  treasuryBalance: number;
  treasuryReserve: number;
  /** Money any team member could actually spend right now (cash − protected + treasury above reserve). */
  freeCash: number;
  strategyReserveFloor: number;
  envelopes: TeamResourceEnvelope[];
  unallocated: number;
  shortfall: number;
  notes: string[];
}

export type TeamConflictType = 'objective_vs_objective' | 'treasury_vs_objective' | 'governor_vs_task' | 'overseer_vs_plan' | 'role_collision' | 'resource_collision' | 'governance_veto' | 'approval_delay' | 'scenario_vs_side' | 'recovery_vs_expansion' | 'reserve_vs_spending';

export interface TeamStrategicConflict {
  id: string;
  type: TeamConflictType;
  parties: string[];
  conflictingGoals: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  evidence: string[];
  candidateResolutions: string[];
  selectedResolution: string | null;
  reason: string;
  requiresPlayerDecision: boolean;
  status: 'open' | 'resolved' | 'awaiting_player';
  winnerTier?: number;
  loserTier?: number;
}

export type TeamContingencyTrigger = 'region_margin_below' | 'free_cash_below' | 'rival_contests' | 'pressure_critical' | 'actor_recovery_exit';
export type TeamContingencyEffect =
  | { kind: 'pause_objective_type'; objectiveType: TeamObjectiveType }
  | { kind: 'raise_region_priority'; regionId: string }
  | { kind: 'assign_support'; actorId: string; regionId: string }
  | { kind: 'switch_role'; actorId: string; role: TeamRole }
  | { kind: 'pause_capital_spending' };

export interface TeamContingency {
  id: string;
  label: string;
  trigger: { kind: TeamContingencyTrigger; regionId?: string; threshold?: number; actorId?: string };
  effects: TeamContingencyEffect[];
  priority: number;
  authority: 'advisory' | 'requires_approval' | 'automatic';
  status: 'armed' | 'triggered' | 'resolved';
  firedRevision: number | null;
  source: 'player' | 'default';
}

export interface TeamStrategyRevision {
  revision: number;
  turn: number;
  trigger: string;
  changes: string[];
  reason: string;
  kind: 'created' | 'objective_changed' | 'role_changed' | 'contingency_triggered' | 'resource_policy_changed' | 'task_completed' | 'task_failed' | 'replan' | 'player_override' | 'governance_decision';
}

export interface TeamPlanProposal {
  id: string;
  proposerActorId: string;
  reason: string;
  trigger: string;
  currentPlanImpact: string;
  proposedChanges: string[];
  resourceImpact: string;
  roleChanges: Array<{ actorId: string; from: TeamRole | null; to: TeamRole; responsibility: string }>;
  constraints: string[];
  confidence: number;
  requiresApproval: boolean;
  expiresTurn: number;
  status: 'open' | 'accepted' | 'rejected' | 'modified' | 'expired';
}

export interface TeamResponsibility {
  actorId: string;       // 'player' or an actor id
  focus: 'region' | 'economy' | 'contracts' | 'recovery' | 'support' | 'expansion';
  regionId?: string;
  untilCash?: number | null;
}

/** What the player asked for, in structured form (from GI 2.1 language or the Team Plan). */
export interface TeamCommandIntent {
  responsibilities: TeamResponsibility[];
  reserveFloor: number | null;
  contingencies: Array<{ trigger: TeamContingencyTrigger; regionId?: string; actorId?: string; supportRegionId?: string }>;
  priorities: Array<'contracts' | 'expansion' | 'defense' | 'economy'>;
  deprioritizedRegions: string[];
  spendLocks: string[];            // actor ids whose discretionary spending the player wants stopped
  missionHint: string | null;
  swap: boolean;
  evidence: string[];
}

export interface TeamStrategyContract {
  id: string;
  teamId: string;
  status: 'draft' | 'active' | 'superseded';
  revision: number;
  createdTurn: number;
  updatedTurn: number;
  mission: TeamMission;
  primaryObjectiveId: string | null;
  objectives: TeamObjective[];
  priorities: string[];
  constraints: { reserveFloor: number | null; spendLockedActorIds: string[]; deprioritizedRegions: string[] };
  preferences: string[];
  targetRegions: string[];
  protectedRegions: string[];
  roles: ActorRoleAssignment[];
  assignments: TeamResponsibility[];
  resourcePolicy: { reserveFloor: number | null; envelopes: TeamResourceEnvelope[] };
  milestones: string[];
  taskGraph: TeamTaskNode[];
  contingencies: TeamContingency[];
  replanConditions: string[];
  timeHorizonTurns: number;
  authorityPolicy: TeamOSAuthorityLevel;
  confidence: number;
  source: TeamMissionSource;
  locks: { mission: boolean; roles: string[]; reserve: boolean; regions: string[] };
  /** The player's structured intent this contract was compiled from (kept so replans honour it). */
  commandIntent?: TeamCommandIntent | null;
}

export interface TeamOSTeamState {
  contract: TeamStrategyContract | null;
  conflicts: TeamStrategicConflict[];
  proposals: TeamPlanProposal[];
  revisions: TeamStrategyRevision[];
  lastReplanTurn: number | null;
  lastSignificance: string | null;
  roleSince: Record<string, number>;
  feedback: string[];
}

export interface TeamOperatingSystemState {
  version: 1;
  byTeam: Record<string, TeamOSTeamState>;
}

export const TEAM_OS_LIMITS = { objectives: 6, tasks: 14, revisions: 30, conflicts: 8, proposals: 4, contingencies: 6, feedback: 6, roleMinTurns: 2, replanCooldownTurns: 2 };

// ---- Inputs + Team Situation Snapshot (B21) -------------------------------------------------

export interface TeamOSActorInput {
  id: string;
  name: string;
  isHuman: boolean;
  money: number;
  protectedCash: number;
  inRecovery: boolean;
  location: string | null;
  apRemaining: number | null;
  brainRole: TeamRole | null;
}

export interface TeamOSRegionInput {
  code: string;
  name: string;
  controlledByTeam: boolean;
  controlledByOpponent: boolean;
  /** Deposit the opponent needs to take it from the team (null when not the team's). */
  opponentCostToTake: number | null;
  /** Deposit the team needs to take it (0 when already held). */
  teamCostToTake: number | null;
  travelCostFor: Record<string, number | null>;
  /** Living Regions: regional value (0..100), opportunity/risk weight and a short label (ranking input only). */
  regional?: { value: number; opportunity: number; risk: number; label: string };
}

export interface TeamOSInputs {
  teamId: string;
  teamName: string;
  turn: number;
  day: number;
  totalDays: number;
  actors: TeamOSActorInput[];
  opponents: Array<{ id: string; name: string; money: number | null; location: string | null; visible: boolean }>;
  regions: TeamOSRegionInput[];
  treasury: { balance: number; reserve: number; pendingRequests: number } | null;
  governorEnabled: boolean;
  governanceMode: string;
  overseer: { mode: string | null; safeMode: boolean; lockedActorIds: string[] };
  pendingApprovals: number;
  win: { metric: string; label: string; teamValue: number; opponentValue: number; regionsTarget: number | null; teamRegions: number; opponentRegions: number } | null;
  scenarioObjectives: string[];
  /** V11.1: where the rivals stake money; only for the words shown, the planner does not read it. */
  rivalStakes?: V111RivalStakes;
  playerPlan: { objective: string; secondary: string | null; regions: string[]; status: string } | null;
  brainGoal: { kind: string; description: string; targetRegion?: string } | null;
  fogOfWar: boolean;
  authority: TeamOSAuthorityLevel;
  /** Optional canonical Economy Governor check (evaluateEconomySpendingApproval) for explanations. */
  governorCheck?: (actorId: string, category: string, cost: number) => { approved: boolean; reason: string };
  /** Authorized AI Memory tendencies (only when inspection is permitted). */
  observedTendencies?: string[];
  /** Planning QUALITY for AI-run teams (difficulty) — never extra information. */
  planningDepth?: 'basic' | 'standard' | 'deep';
  /** Diplomacy 2.0: regions this team's actors promised not to pressure (strategic constraints, not game rules). */
  diplomaticRestrictions?: DNRestriction[];
  /** World Reaction: meaningful world changes as ordinary replan triggers (Team OS applies its own rules). */
  worldReactionTriggers?: TeamReplanTrigger[];
}

export interface TeamSituationSnapshot {
  teamId: string;
  turn: number;
  mission: TeamMission;
  topObjectives: string[];
  winProgress: { label: string; team: number; opponent: number; target: number | null } | null;
  controlledRegions: string[];
  threatenedRegions: Array<{ code: string; opponentCostToTake: number; opponentCanAfford: boolean | null }>;
  opportunities: Array<{ code: string; cost: number }>;
  liquidity: TeamResourcePlan;
  activeTasks: number;
  blockedTasks: number;
  actorReadiness: Array<{ actorId: string; name: string; ready: boolean; reason: string }>;
  roles: Array<{ actorId: string; role: TeamRole; responsibility: string }>;
  recoveringActors: string[];
  rivalPressure: 'low' | 'medium' | 'high' | 'critical';
  activeContingencies: string[];
  strategyMode: string | null;
  planConfidence: number;
  hash: string;
}

function teamOsHash(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(36);
}

const tosMoney = (n: number) => `$${Math.round(n).toLocaleString('en-AU')}`;

/** Threat level per held region from observable information only (fog of war respected). */
export function assessTeamThreats(inputs: TeamOSInputs): TeamSituationSnapshot['threatenedRegions'] {
  const bestRival = inputs.opponents.filter(o => o.visible && o.money !== null).sort((a, b) => (b.money || 0) - (a.money || 0) || a.id.localeCompare(b.id))[0] || null;
  return inputs.regions
    .filter(r => r.controlledByTeam && r.opponentCostToTake !== null)
    .map(r => ({ code: r.code, opponentCostToTake: r.opponentCostToTake as number, opponentCanAfford: bestRival ? (bestRival.money || 0) >= (r.opponentCostToTake as number) : null }))
    .filter(t => t.opponentCanAfford !== false)
    .sort((a, b) => a.opponentCostToTake - b.opponentCostToTake || a.code.localeCompare(b.code));
}

// ---- Mission (B3) --------------------------------------------------------------------------

function missionFromText(text: string, source: TeamMissionSource, inputs: TeamOSInputs): TeamMission | null {
  const t = String(text || '').toLowerCase();
  if (!t.trim()) return null;
  const regionIds = inputs.regions.filter(r => new RegExp(`\\b(${giEscape(r.code.toLowerCase())}|${giEscape(r.name.toLowerCase())})\\b`).test(t)).map(r => r.code);
  const count = t.match(/\b(\d+|two|three|four|five|six)\s+regions?\b/);
  const n = count ? (GI_NUMBER_WORDS[count[1]] ?? parseInt(count[1], 10)) : null;
  if (n) return { kind: 'control_regions', label: `Control ${n} regions`, regionIds, source, targetRegions: n };
  if (/\b(recover|recovery|rebuild)\b/.test(t)) return { kind: 'recover_economy', label: 'Recover the team economy', regionIds, source };
  if (/\b(expand|take|push into|go after)\b/.test(t) && regionIds.length) return { kind: 'expand_region', label: `Expand into ${regionIds.join(' & ')}`, regionIds, source };
  if (regionIds.length) return { kind: 'secure_region', label: `Secure ${regionIds.join(' & ')}`, regionIds, source };
  if (/\b(net worth)\b/.test(t)) return { kind: 'net_worth', label: 'Win by net worth', regionIds, source };
  if (/\b(money|cash|income|economy)\b/.test(t)) return { kind: 'money', label: 'Build the team’s cash', regionIds, source };
  if (/\b(lead|protect)\b/.test(t)) return { kind: 'protect_lead', label: 'Protect the current lead', regionIds, source };
  if (/\b(rail|project|infrastructure|build)\b/.test(t)) return { kind: 'infrastructure', label: 'Complete a major infrastructure objective', regionIds, source };
  return { kind: 'scenario', label: text.slice(0, 80), regionIds, source };
}

/** Mission from the first available source in TEAM_MISSION_SOURCE_ORDER. */
export function deriveTeamMission(inputs: TeamOSInputs, command?: TeamCommandIntent | null): TeamMission {
  if (command && (command.missionHint || command.responsibilities.length)) {
    const regionResp = command.responsibilities.filter(r => r.regionId);
    const regions = Array.from(new Set(regionResp.map(r => r.regionId!)));
    const expanding = command.responsibilities.some(r => r.focus === 'expansion');
    const economyOnly = !regions.length && command.responsibilities.some(r => r.focus === 'economy' || r.focus === 'recovery');
    const label = command.missionHint
      || (regions.length ? `${expanding ? 'Hold and expand' : 'Secure'} ${regions.join(' & ')}${command.responsibilities.some(r => r.focus === 'economy') ? ' while building team cash' : ''}` : economyOnly ? 'Build the team economy' : 'Coordinate the team');
    return { kind: regions.length ? (expanding && regionResp.every(r => r.focus === 'expansion') ? 'expand_region' : 'secure_region') : economyOnly ? 'money' : 'protect_lead', label, regionIds: regions, source: 'player_command' };
  }
  if (inputs.playerPlan && !/paused|completed|cancel|supersed/i.test(inputs.playerPlan.status)) {
    const m = missionFromText(`${inputs.playerPlan.objective} ${inputs.playerPlan.regions.join(' ')}`, 'player_plan', inputs);
    if (m) return { ...m, label: inputs.playerPlan.objective.slice(0, 80) || m.label };
  }
  if (inputs.scenarioObjectives.length) {
    const m = missionFromText(inputs.scenarioObjectives[0], 'scenario', inputs);
    if (m) return { ...m, label: inputs.scenarioObjectives[0].slice(0, 80) };
  }
  if (inputs.win) {
    if (inputs.win.regionsTarget) return { kind: 'control_regions', label: `Control ${inputs.win.regionsTarget} regions`, regionIds: [], source: 'win_condition', targetRegions: inputs.win.regionsTarget };
    if (/net/i.test(inputs.win.metric)) return { kind: 'net_worth', label: 'Win by net worth', regionIds: [], source: 'win_condition' };
    if (/challenge/i.test(inputs.win.metric)) return { kind: 'challenges', label: 'Win on challenges', regionIds: [], source: 'win_condition' };
    if (/money|cash/i.test(inputs.win.metric)) return { kind: 'money', label: 'Finish with the most money', regionIds: [], source: 'win_condition' };
  }
  if (inputs.brainGoal) {
    const k = inputs.brainGoal.kind;
    return {
      kind: k === 'control' || k === 'regions' ? 'secure_region' : k === 'support' ? 'support_teammate' : k === 'recovery' ? 'recover_economy' : k === 'netWorth' ? 'net_worth' : 'money',
      label: inputs.brainGoal.description, regionIds: inputs.brainGoal.targetRegion ? [inputs.brainGoal.targetRegion] : [], source: 'strategic_command'
    };
  }
  return { kind: 'money', label: 'Build the team’s cash', regionIds: [], source: 'team_brain' };
}

// ---- Resource planner (B10–B11) -----------------------------------------------------------

export function planTeamResources(inputs: TeamOSInputs, objectives: TeamObjective[], reserveFloor: number | null): TeamResourcePlan {
  const actorCash = inputs.actors.reduce((s, a) => s + Math.max(0, a.money), 0);
  const protectedCash = inputs.actors.reduce((s, a) => s + Math.max(0, a.protectedCash), 0);
  const treasuryBalance = inputs.treasury?.balance || 0;
  const treasuryReserve = inputs.treasury?.reserve || 0;
  const freeCash = Math.max(0, actorCash - protectedCash) + Math.max(0, treasuryBalance - treasuryReserve);
  const floor = Math.max(0, reserveFloor || 0);
  const envelopes: TeamResourceEnvelope[] = [];
  const add = (category: TeamEnvelopeCategory, target: number, priority: number, ids: string[], hardFloor = false) => {
    if (target <= 0) return;
    const e = envelopes.find(x => x.category === category);
    if (e) { e.target += target; e.forObjectiveIds.push(...ids); e.priority = Math.min(e.priority, priority); }
    else envelopes.push({ category, target, allocated: 0, hardFloor, priority, forObjectiveIds: [...ids] });
  };
  if (floor) add('emergency', floor, 0, [], true);
  objectives.filter(o => o.status === 'active' || o.status === 'blocked').forEach(o => {
    const cat: TeamEnvelopeCategory = o.type === 'hold_region' ? 'defense' : o.type === 'take_region' || o.type === 'position_actor' ? 'expansion' : o.type === 'complete_contract' ? 'contracts' : o.type === 'support_teammate' || o.type === 'recover_economy' ? 'support' : 'flexible';
    if (o.requiredCash > 0 && o.type !== 'raise_cash' && o.type !== 'preserve_reserve') add(cat, o.requiredCash, o.priority, [o.id]);
  });
  // Allocate in priority order against what actually exists; nothing here moves or creates money.
  let left = freeCash;
  envelopes.sort((a, b) => a.priority - b.priority || a.category.localeCompare(b.category)).forEach(e => { const take = Math.min(left, e.target); e.allocated = take; left -= take; });
  const need = envelopes.reduce((s, e) => s + e.target, 0);
  const notes = [
    'Envelopes are planning intentions over real balances — the Treasury and each actor still hold the money.',
    ...(protectedCash ? [`${tosMoney(protectedCash)} is physically protected in Cash Vaults and never planned for spending.`] : []),
    ...(treasuryReserve ? [`${tosMoney(treasuryReserve)} is the Treasury's own reserve.`] : [])
  ];
  if (left > 0) envelopes.push({ category: 'flexible', target: left, allocated: left, hardFloor: false, priority: 9, forObjectiveIds: [] });
  return { actorCash, protectedCash, treasuryBalance, treasuryReserve, freeCash, strategyReserveFloor: floor, envelopes, unallocated: Math.max(0, left), shortfall: Math.max(0, need - freeCash), notes };
}

// ---- Objective decomposition (B4) -------------------------------------------------------------

export function decomposeTeamMission(inputs: TeamOSInputs, mission: TeamMission, command: TeamCommandIntent | null, reserveFloor: number | null): TeamObjective[] {
  const out: TeamObjective[] = [];
  const turn = inputs.turn;
  const threats = assessTeamThreats(inputs);
  const add = (o: Omit<TeamObjective, 'id' | 'status' | 'progress' | 'dependencies' | 'assignedActorIds' | 'horizonTurns'> & { dependencies?: string[]; horizonTurns?: number }) => {
    if (out.length >= TEAM_OS_LIMITS.objectives) return null;
    const id = `obj_${o.type}_${o.regionId || out.length}`;
    if (out.some(x => x.id === id)) return out.find(x => x.id === id)!.id;
    out.push({ ...o, id, status: 'active', progress: 0, dependencies: o.dependencies || [], assignedActorIds: [], horizonTurns: o.horizonTurns ?? 3 });
    return id;
  };
  const deprioritized = new Set(command?.deprioritizedRegions || []);
  // Diplomatic commitments: never plan ordinary aggression into a region the team promised to leave alone.
  const dipBlocked = new Set((inputs.diplomaticRestrictions || []).filter(r => inputs.actors.some(a => a.id === r.actorId) && (r.untilTurn === null || r.untilTurn >= inputs.turn)).map(r => r.regionId));
  const regionById = (code: string) => inputs.regions.find(r => r.code === code) || null;
  const holdRegion = (code: string, reason: string, priority: number) => {
    const r = regionById(code);
    if (!r) return null;
    if (!r.controlledByTeam && dipBlocked.has(code)) return null;
    const threat = threats.find(t => t.code === code);
    if (r.controlledByTeam) {
      const need = threat ? Math.max(1000, Math.round(threat.opponentCostToTake * 0.5)) : 0;
      return add({ type: 'hold_region', description: `Hold ${r.name}`, priority, tier: threat ? 6 : 8, completionCondition: `${r.name} stays under team control through the horizon`, failureCondition: `${r.name} is lost`, requiredCash: need, reason, regionId: code });
    }
    return add({ type: 'take_region', description: `Take ${r.name}`, priority, tier: 8, completionCondition: `The team controls ${r.name}`, failureCondition: `${r.name} stays out of reach for 3 turns`, requiredCash: Math.max(0, r.teamCostToTake || 0), reason, regionId: code });
  };
  // Player responsibilities first (explicit intent is the strategy's backbone).
  (command?.responsibilities || []).forEach(res => {
    if (res.regionId && !deprioritized.has(res.regionId)) {
      if (res.focus === 'expansion') {
        const r = regionById(res.regionId);
        if (r && !r.controlledByTeam && dipBlocked.has(r.code)) return;
        if (r && !r.controlledByTeam) add({ type: 'take_region', description: `Expand into ${r.name}`, priority: 2, tier: 8, completionCondition: `The team controls ${r.name}`, failureCondition: `${r.name} stays out of reach for 3 turns`, requiredCash: Math.max(0, r.teamCostToTake || 0), reason: 'You asked for this expansion.', regionId: r.code });
        else holdRegion(res.regionId, 'You asked for this region.', 1);
      } else holdRegion(res.regionId, 'You took responsibility for this region.', 1);
    }
  });
  // Mission-driven objectives.
  if (mission.kind === 'secure_region' || mission.kind === 'expand_region') {
    mission.regionIds.filter(c => !deprioritized.has(c)).forEach(c => holdRegion(c, `The mission is to ${mission.label.toLowerCase()}.`, 1));
  }
  // Threatened held regions are win-critical whenever the win condition counts regions.
  threats.slice(0, 2).forEach(t => { if (!deprioritized.has(t.code)) holdRegion(t.code, t.opponentCanAfford ? 'The opponent has the cash to take it.' : 'It is the team’s most exposed region.', 1); });
  if (mission.kind === 'control_regions' && inputs.win) {
    const target = mission.targetRegions || inputs.win.regionsTarget || 0;
    if (inputs.win.teamRegions < target) {
      // Cost-effectiveness: regional value/opportunity (Living Regions) lowers the effective cost; risk raises it.
      const effCost = (r: TeamOSRegionInput) => (r.teamCostToTake || 0) / (r.regional ? Math.max(0.6, 1 + (r.regional.value - 50) / 200 + r.regional.opportunity * 0.05 - r.regional.risk * 0.04) : 1);
      const cheapest = inputs.regions.filter(r => !r.controlledByTeam && r.teamCostToTake !== null && !deprioritized.has(r.code) && !dipBlocked.has(r.code))
        .sort((a, b) => effCost(a) - effCost(b) || a.code.localeCompare(b.code))[0];
      if (cheapest) add({ type: 'take_region', description: `Take ${cheapest.name}`, priority: 2, tier: 8, completionCondition: `The team controls ${cheapest.name}`, failureCondition: `${cheapest.name} stays out of reach for 3 turns`, requiredCash: Math.max(0, cheapest.teamCostToTake || 0), reason: `The team holds ${inputs.win.teamRegions} of ${target} regions; this is the ${cheapest.regional ? 'most cost-effective' : 'cheapest'} next one.${cheapest.regional ? ` (${cheapest.regional.label})` : ''}`, regionId: cheapest.code });
    }
  }
  const recovering = inputs.actors.filter(a => a.inRecovery && !a.isHuman);
  if (mission.kind === 'recover_economy' || recovering.length) {
    add({ type: 'recover_economy', description: recovering.length ? `Recover ${recovering.map(a => a.name).join(', ')}` : 'Recover the team economy', priority: mission.kind === 'recover_economy' ? 1 : 3, tier: 7, completionCondition: 'No team member is in economic recovery', failureCondition: 'A member stays in recovery for 3 turns', requiredCash: 0, reason: 'An actor in recovery cannot contribute to the plan.' });
  }
  // Cash: what the spending objectives need beyond free cash (+ the reserve floor).
  const spendNeed = out.reduce((s, o) => s + (o.type === 'hold_region' || o.type === 'take_region' ? o.requiredCash : 0), 0);
  const plan = planTeamResources(inputs, out, reserveFloor);
  const cashGap = Math.max(0, spendNeed + (reserveFloor || 0) - plan.freeCash);
  const topPriority = (command?.priorities || [])[0] || null;
  if (topPriority === 'defense') {
    // "Focus on defense": every held region gets a hold objective; expansion waits (never deleted).
    inputs.regions.filter(r => r.controlledByTeam && !deprioritized.has(r.code)).slice(0, 3).forEach(r => holdRegion(r.code, 'You asked the team to focus on defense.', 1));
    out.forEach(o => { if (o.type === 'take_region') { o.status = 'paused'; o.pausedReason = 'paused: you prioritised defense'; } });
  } else if (topPriority === 'expansion') {
    out.forEach(o => { if (o.type === 'take_region') o.priority = 1; });
  }
  const wantsEconomy = (command?.responsibilities || []).some(r => r.focus === 'economy') || topPriority === 'economy' || ['money', 'net_worth', 'recover_economy', 'protect_lead'].includes(mission.kind);
  if (cashGap > 0 || wantsEconomy) {
    const amount = Math.max(cashGap, wantsEconomy ? Math.max(1000, Math.round((reserveFloor || 0) * 0.5)) : 0);
    add({ type: 'raise_cash', description: `Generate ${tosMoney(amount)} of team liquidity`, priority: cashGap > 0 ? 2 : 3, tier: 8, completionCondition: `Team free cash rises by ${tosMoney(amount)}`, failureCondition: 'No cash progress for 3 turns', requiredCash: 0, reason: cashGap > 0 ? `The plan's spending needs ${tosMoney(cashGap)} more than the team can spend.` : 'Your strategy asks for team income.', amount });
  }
  if (reserveFloor) add({ type: 'preserve_reserve', description: `Keep at least ${tosMoney(reserveFloor)} untouched`, priority: 1, tier: 5, completionCondition: 'Team free cash never drops below the floor', failureCondition: 'Free cash falls below the floor', requiredCash: 0, reason: 'You set this reserve as a hard constraint.', amount: reserveFloor, horizonTurns: 99 });
  if ((command?.priorities || []).includes('contracts')) add({ type: 'complete_contract', description: 'Finish active contracts first', priority: 2, tier: 8, completionCondition: 'Active contracts are completed', failureCondition: 'A contract expires', requiredCash: 0, reason: 'You asked to focus contracts first.' });
  if (!out.length) add({ type: 'grow_metric', description: mission.label, priority: 2, tier: 8, completionCondition: 'The win metric improves', failureCondition: 'No progress for 3 turns', requiredCash: 0, reason: 'Default mission objective.' });
  // Deterministic order: priority, then tier, then id.
  out.sort((a, b) => a.priority - b.priority || a.tier - b.tier || a.id.localeCompare(b.id));
  // Expansion depends on cash when cash is short.
  const cash = out.find(o => o.type === 'raise_cash');
  if (cash && cashGap > 0) out.filter(o => o.type === 'take_region').forEach(o => { if (!o.dependencies.includes(cash.id)) o.dependencies.push(cash.id); });
  void turn;
  return out;
}

// ---- Roles (B7–B9) ---------------------------------------------------------------------------

const TASK_ROLE: Partial<Record<TeamTaskType, TeamRole>> = {
  defend_region: 'controller', take_region: 'controller', reach_region: 'explorer', generate_cash: 'earner', request_treasury: 'earner',
  support_actor: 'support', recover: 'recovery', complete_contract: 'earner', monitor_rival: 'controller', preserve_reserve: 'earner'
};

// ---- Task graph (B5–B6) + assignment + parallel conflicts (B45–B46) ---------------------------

export function validateTeamTaskGraph(tasks: TeamTaskNode[], actorIds: string[]): string[] {
  const issues: string[] = [];
  const ids = new Set(tasks.map(t => t.id));
  if (tasks.length > TEAM_OS_LIMITS.tasks) issues.push(`task graph exceeds ${TEAM_OS_LIMITS.tasks} tasks`);
  tasks.forEach(t => {
    t.dependencies.forEach(d => { if (!ids.has(d)) issues.push(`dangling dependency ${t.id} → ${d}`); });
    t.assignedActorIds.forEach(a => { if (!actorIds.includes(a)) issues.push(`task ${t.id} assigned to unknown actor ${a}`); });
  });
  // Cycle detection (iterative DFS, bounded).
  const state: Record<string, 0 | 1 | 2> = {};
  const byId = new Map(tasks.map(t => [t.id, t]));
  const visit = (id: string, depth: number): boolean => {
    if (depth > 32) return true;
    if (state[id] === 1) return true;
    if (state[id] === 2) return false;
    state[id] = 1;
    for (const d of byId.get(id)?.dependencies || []) if (byId.has(d) && visit(d, depth + 1)) return true;
    state[id] = 2;
    return false;
  };
  tasks.forEach(t => { if (visit(t.id, 0) && !issues.some(i => i.startsWith('cycle'))) issues.push(`cycle through ${t.id}`); });
  return issues;
}

export function buildTeamTaskGraph(inputs: TeamOSInputs, objectives: TeamObjective[], command: TeamCommandIntent | null, resources: TeamResourcePlan, previous: TeamTaskNode[] = []): TeamTaskNode[] {
  const tasks: TeamTaskNode[] = [];
  const turn = inputs.turn;
  const actors = inputs.actors;
  const human = actors.find(a => a.isHuman) || null;
  const ai = actors.filter(a => !a.isHuman);
  const explicit = command?.responsibilities || [];
  const prevById = new Map(previous.map(t => [t.id, t]));
  const make = (t: Omit<TeamTaskNode, 'createdTurn' | 'updatedTurn' | 'status' | 'blockers' | 'fallbackTaskIds' | 'confidence'> & { confidence?: number }) => {
    if (tasks.length >= TEAM_OS_LIMITS.tasks || tasks.some(x => x.id === t.id)) return tasks.find(x => x.id === t.id)?.id || null;
    const prev = prevById.get(t.id);
    tasks.push({ ...t, status: 'proposed', blockers: [], fallbackTaskIds: [], confidence: t.confidence ?? 0.8, createdTurn: prev?.createdTurn ?? turn, updatedTurn: turn, humanStatus: prev?.humanStatus ?? t.humanStatus });
    return t.id;
  };
  const responsibleFor = (regionId: string): string | null => explicit.find(r => r.regionId === regionId && (r.focus === 'region' || r.focus === 'expansion'))?.actorId || null;
  const economyActor = (): string | null => explicit.find(r => r.focus === 'economy')?.actorId || null;
  // Suitability-scored assignment (greedy, bounded — no factorial search). Humans only by explicit choice
  // or as a suggestion; AI actors in recovery are left for recovery tasks.
  const busy = new Map<string, number>();
  const pick = (type: TeamTaskType, regionId?: string): string[] => {
    const forced = regionId ? responsibleFor(regionId) : type === 'generate_cash' ? economyActor() : null;
    const spendingType = type === 'defend_region' || type === 'take_region' || type === 'reach_region';
    if (forced && !(spendingType && (command?.spendLocks || []).includes(forced))) return [forced === 'player' ? (human?.id || 'player') : forced];
    // Live spend locks: a locked actor is never handed a Team OS spending task.
    const spends = type === 'defend_region' || type === 'take_region' || type === 'reach_region';
    const candidates = ai.filter(a => (!a.inRecovery || type === 'recover' || type === 'generate_cash') && !(spends && (command?.spendLocks || []).includes(a.id)));
    // The human already standing in a region they could defend gets it as a suggestion (never auto-run).
    if (regionId && type === 'defend_region' && human && human.location === regionId && !candidates.some(a => a.location === regionId)) return [human.id];
    const scored = candidates.map(a => {
      let s = 0;
      if (type === 'generate_cash' && (a.brainRole === 'earner' || a.brainRole === 'crafter')) s += 30;
      if ((type === 'defend_region' || type === 'take_region') && a.brainRole === 'controller') s += 30;
      if (regionId && a.location === regionId) s += 25;
      if (type === 'generate_cash') s += 10;
      s -= (busy.get(a.id) || 0) * 20;
      return { a, s };
    }).sort((x, y) => y.s - x.s || x.a.id.localeCompare(y.a.id));
    if (scored[0]) return [scored[0].a.id];
    return human ? [human.id] : [];
  };
  const assign = (ids: string[]) => { ids.forEach(id => busy.set(id, (busy.get(id) || 0) + 1)); return ids; };
  const cashTaskId = (() => {
    const o = objectives.find(x => x.type === 'raise_cash');
    if (!o) return null;
    const who = assign(pick('generate_cash'));
    return make({ id: `task_cash_${o.id}`, objectiveId: o.id, type: 'generate_cash', label: `Generate ${tosMoney(o.amount || 0)}`, assignedActorIds: who, priority: o.priority, dependencies: [], deadlineTurn: turn + o.horizonTurns, resourceRequirement: 0, completionPredicate: `team free cash ≥ ${Math.round(resources.freeCash + (o.amount || 0))}`, actionHints: ['sell idle resources', 'complete contracts', 'work', 'low-risk challenges'], amount: o.amount });
  })();
  objectives.forEach(o => {
    if (o.type === 'hold_region' && o.regionId) {
      const who = assign(pick('defend_region', o.regionId));
      const deps: string[] = [];
      if (o.requiredCash > resources.freeCash && cashTaskId) deps.push(cashTaskId);
      if (inputs.treasury && inputs.treasury.balance - inputs.treasury.reserve > 0 && o.requiredCash > 0) {
        const tr = make({ id: `task_treasury_${o.regionId}`, objectiveId: o.id, type: 'request_treasury', label: `Request Treasury funding for ${o.regionId} defense`, assignedActorIds: who, priority: o.priority, dependencies: cashTaskId && o.requiredCash > resources.freeCash ? [cashTaskId] : [], deadlineTurn: turn + 1, resourceRequirement: 0, completionPredicate: 'a funding request is resolved by the Treasury', actionHints: ['Treasury funding request'], humanStatus: who[0] === human?.id ? 'suggested' : undefined, amount: Math.min(o.requiredCash, inputs.treasury.balance - inputs.treasury.reserve) });
        if (tr) deps.push(tr);
      }
      make({ id: `task_defend_${o.regionId}`, objectiveId: o.id, type: 'defend_region', label: `Defend ${o.regionId}`, assignedActorIds: who, priority: o.priority, dependencies: deps, deadlineTurn: turn + 1, resourceRequirement: o.requiredCash, completionPredicate: `${o.regionId} held with a safe margin`, actionHints: ['region deposit'], regionId: o.regionId, humanStatus: who[0] === human?.id ? 'suggested' : undefined });
      make({ id: `task_watch_${o.regionId}`, objectiveId: o.id, type: 'monitor_rival', label: `Watch rival pressure on ${o.regionId}`, assignedActorIds: [], priority: o.priority + 1, dependencies: [], deadlineTurn: null, resourceRequirement: 0, completionPredicate: 'pressure subsides', actionHints: ['observable rival deposits'], regionId: o.regionId });
    } else if ((o.type === 'take_region' || o.type === 'position_actor') && o.regionId) {
      const who = assign(pick('take_region', o.regionId));
      const actor = actors.find(a => a.id === who[0]);
      const deps: string[] = o.dependencies.map(d => objectives.find(x => x.id === d)?.type === 'raise_cash' ? cashTaskId : null).filter(Boolean) as string[];
      let reach: string | null = null;
      if (actor && actor.location !== o.regionId) {
        reach = make({ id: `task_reach_${o.regionId}`, objectiveId: o.id, type: 'reach_region', label: `Reach ${o.regionId}`, assignedActorIds: who, priority: o.priority, dependencies: [], deadlineTurn: turn + 2, resourceRequirement: inputs.regions.find(r => r.code === o.regionId)?.travelCostFor[actor.id] || 0, completionPredicate: `${actor.name} is in ${o.regionId}`, actionHints: ['travel'], regionId: o.regionId, humanStatus: actor.isHuman ? 'suggested' : undefined });
      }
      make({ id: `task_take_${o.regionId}`, objectiveId: o.id, type: 'take_region', label: `Take ${o.regionId}`, assignedActorIds: who, priority: o.priority, dependencies: [...deps, ...(reach ? [reach] : [])], deadlineTurn: turn + o.horizonTurns, resourceRequirement: o.requiredCash, completionPredicate: `the team controls ${o.regionId}`, actionHints: ['region deposit'], regionId: o.regionId, humanStatus: actor?.isHuman ? 'suggested' : undefined });
    } else if (o.type === 'recover_economy') {
      inputs.actors.filter(a => a.inRecovery && !a.isHuman).forEach(a => make({ id: `task_recover_${a.id}`, objectiveId: o.id, type: 'recover', label: `${a.name} recovers`, assignedActorIds: [a.id], priority: o.priority, dependencies: [], deadlineTurn: turn + 3, resourceRequirement: 0, completionPredicate: `${a.name} exits economic recovery`, actionHints: ['income actions'] }));
    } else if (o.type === 'preserve_reserve') {
      make({ id: 'task_reserve', objectiveId: o.id, type: 'preserve_reserve', label: `Keep ${tosMoney(o.amount || 0)} untouched`, assignedActorIds: [], priority: o.priority, dependencies: [], deadlineTurn: null, resourceRequirement: 0, completionPredicate: 'standing constraint', actionHints: ['Treasury reserve', 'Economy Governor context'] });
    } else if (o.type === 'complete_contract') {
      make({ id: 'task_contracts', objectiveId: o.id, type: 'complete_contract', label: 'Finish active contracts', assignedActorIds: assign(pick('complete_contract')), priority: o.priority, dependencies: [], deadlineTurn: turn + 3, resourceRequirement: 0, completionPredicate: 'no active contract left unfinished', actionHints: ['contract actions'] });
    }
  });
  // Support contingencies prepared as fallbacks.
  (command?.contingencies || []).forEach(c => {
    if (c.actorId && c.supportRegionId) {
      const id = make({ id: `task_support_${c.actorId}_${c.supportRegionId}`, objectiveId: objectives.find(o => o.regionId === c.supportRegionId)?.id || objectives[0]?.id || 'obj', type: 'support_actor', label: `Support ${c.supportRegionId} if pressure turns critical`, assignedActorIds: [c.actorId], priority: 4, dependencies: [], deadlineTurn: null, resourceRequirement: 0, completionPredicate: 'contingency not needed or pressure subsides', actionHints: ['travel', 'region deposit'], regionId: c.supportRegionId });
      const defend = tasks.find(t => t.type === 'defend_region' && t.regionId === c.supportRegionId);
      if (id && defend) defend.fallbackTaskIds.push(id);
      const sup = tasks.find(t => t.id === id);
      if (sup) sup.status = 'waiting';
    }
  });
  return tasks;
}

/** Update task statuses from real state (completion predicates, dependencies, resources). */
export function updateTeamTaskStatuses(tasks: TeamTaskNode[], inputs: TeamOSInputs, resources: TeamResourcePlan, objectives: TeamObjective[]): TeamTaskNode[] {
  const byId = new Map(tasks.map(t => [t.id, t]));
  const paused = new Set(objectives.filter(o => o.status === 'paused').map(o => o.id));
  const done = (t: TeamTaskNode): boolean => {
    const r = t.regionId ? inputs.regions.find(x => x.code === t.regionId) : null;
    switch (t.type) {
      case 'take_region': return Boolean(r?.controlledByTeam);
      case 'reach_region': return t.assignedActorIds.every(id => inputs.actors.find(a => a.id === id)?.location === t.regionId);
      case 'recover': return t.assignedActorIds.every(id => !inputs.actors.find(a => a.id === id)?.inRecovery);
      case 'generate_cash': { const target = Number((t.completionPredicate.match(/≥ (\d+)/) || [])[1]); return Number.isFinite(target) && target > 0 && resources.freeCash >= target; }
      default: return false;
    }
  };
  return tasks.map(t => {
    if (['completed', 'failed', 'superseded', 'cancelled'].includes(t.status)) return t;
    const next = { ...t, blockers: [] as string[] };
    if (paused.has(t.objectiveId)) { next.status = 'waiting'; next.blockers = [objectives.find(o => o.id === t.objectiveId)?.pausedReason || 'objective paused']; return next; }
    if (t.type === 'support_actor' && t.status === 'waiting') return next;
    if (done(t)) { next.status = 'completed'; return next; }
    const openDeps = t.dependencies.filter(d => byId.get(d) && byId.get(d)!.status !== 'completed');
    if (openDeps.length) { next.status = 'waiting'; next.blockers = openDeps.map(d => `waiting on ${byId.get(d)!.label}`); return next; }
    if (t.resourceRequirement > 0 && resources.freeCash - resources.strategyReserveFloor < t.resourceRequirement) {
      next.status = 'blocked';
      next.blockers = [`needs ${tosMoney(t.resourceRequirement)}; the team can spend ${tosMoney(Math.max(0, resources.freeCash - resources.strategyReserveFloor))} above its ${tosMoney(resources.strategyReserveFloor)} reserve`];
      return next;
    }
    if (t.assignedActorIds.some(id => inputs.actors.find(a => a.id === id)?.inRecovery) && t.type !== 'recover' && t.type !== 'generate_cash') { next.status = 'blocked'; next.blockers = ['the assigned actor is in economic recovery']; return next; }
    next.status = t.humanStatus && t.humanStatus !== 'accepted' && t.humanStatus !== 'active' ? 'ready' : (t.type === 'monitor_rival' || t.type === 'preserve_reserve' ? 'active' : 'ready');
    return next;
  });
}

// ---- Roles with hysteresis ----------------------------------------------------------------

export function assignTeamRoles(inputs: TeamOSInputs, tasks: TeamTaskNode[], command: TeamCommandIntent | null, previous: ActorRoleAssignment[], roleSince: Record<string, number>, lockedRoles: string[]): ActorRoleAssignment[] {
  return inputs.actors.map(a => {
    const prev = previous.find(p => p.actorId === a.id) || null;
    const explicitResp = (command?.responsibilities || []).find(r => r.actorId === a.id || (a.isHuman && r.actorId === 'player'));
    const mine = tasks.filter(t => t.assignedActorIds.includes(a.id) && !['completed', 'cancelled', 'superseded'].includes(t.status) && t.type !== 'support_actor');
    const top = mine.slice().sort((x, y) => x.priority - y.priority || x.id.localeCompare(y.id))[0];
    let role: TeamRole = a.inRecovery && !a.isHuman ? 'recovery' : top ? (TASK_ROLE[top.type] || 'earner') : (a.brainRole || 'earner');
    if (explicitResp) role = explicitResp.focus === 'economy' ? 'earner' : explicitResp.focus === 'recovery' ? 'recovery' : explicitResp.focus === 'support' ? 'support' : explicitResp.focus === 'expansion' ? 'explorer' : explicitResp.focus === 'contracts' ? 'earner' : 'controller';
    const responsibility = explicitResp
      ? (explicitResp.regionId ? `${explicitResp.focus === 'expansion' ? 'Expand into' : 'Hold'} ${explicitResp.regionId}` : explicitResp.focus === 'economy' ? 'Team income' : explicitResp.focus === 'recovery' ? `Recover${explicitResp.untilCash ? ` until ${tosMoney(explicitResp.untilCash)}` : ''}` : explicitResp.focus)
      : top ? top.label : 'No active task';
    // Hysteresis: a non-explicit role holds for TEAM_OS_LIMITS.roleMinTurns unless recovery forces a change.
    const since = roleSince[a.id] ?? inputs.turn;
    const locked = lockedRoles.includes(a.id) || Boolean(prev?.explicit && !explicitResp && command === null);
    if (prev && !explicitResp && (locked || (prev.primaryRole !== role && inputs.turn - since < TEAM_OS_LIMITS.roleMinTurns && role !== 'recovery'))) {
      return { ...prev, taskIds: mine.map(t => t.id), objectiveIds: Array.from(new Set(mine.map(t => t.objectiveId))) };
    }
    return {
      actorId: a.id,
      primaryRole: role,
      secondaryRole: mine[1] ? (TASK_ROLE[mine[1].type] || null) : null,
      responsibility,
      reason: explicitResp ? 'You assigned this responsibility.' : a.inRecovery && !a.isHuman ? 'Economic recovery comes first.' : top ? `Assigned to “${top.label}”.` : 'Team Brain default role.',
      objectiveIds: Array.from(new Set(mine.map(t => t.objectiveId))),
      taskIds: mine.map(t => t.id),
      startTurn: prev && prev.primaryRole === role ? prev.startTurn : inputs.turn,
      reviewCondition: role === 'recovery' ? 'exits economic recovery' : top ? `“${top.label}” completes or is blocked` : 'next replan',
      temporary: role === 'recovery' || Boolean(explicitResp?.untilCash),
      confidence: explicitResp ? 0.95 : top ? 0.8 : 0.6,
      explicit: Boolean(explicitResp)
    };
  });
}

// ---- Conflicts + resolution (B13–B15) -------------------------------------------------------

export function detectTeamConflicts(inputs: TeamOSInputs, objectives: TeamObjective[], tasks: TeamTaskNode[], resources: TeamResourcePlan): { conflicts: TeamStrategicConflict[]; objectives: TeamObjective[] } {
  const conflicts: TeamStrategicConflict[] = [];
  const objs = objectives.map(o => ({ ...o }));
  const add = (c: Omit<TeamStrategicConflict, 'id'>) => { if (conflicts.length < TEAM_OS_LIMITS.conflicts) conflicts.push({ ...c, id: `conflict_${c.type}_${conflicts.length}` }); };
  // Resource conflict between defense and expansion under the reserve floor.
  const spendable = Math.max(0, resources.freeCash - resources.strategyReserveFloor);
  const defense = objs.filter(o => o.type === 'hold_region' && o.requiredCash > 0 && o.status === 'active');
  const expansion = objs.filter(o => o.type === 'take_region' && o.requiredCash > 0 && o.status === 'active');
  const defenseNeed = defense.reduce((s, o) => s + o.requiredCash, 0);
  const expansionNeed = expansion.reduce((s, o) => s + o.requiredCash, 0);
  if (defense.length && expansion.length && defenseNeed + expansionNeed > spendable) {
    // Tier framework: win-critical defense (6) beats mission expansion (8).
    const loser = defense.some(o => o.tier <= 6) ? expansion : defense;
    const winner = loser === expansion ? defense : expansion;
    loser.forEach(o => { o.status = 'paused'; o.pausedReason = `postponed: funding both would break the ${tosMoney(resources.strategyReserveFloor)} reserve`; });
    add({
      type: 'objective_vs_objective', parties: [...winner.map(o => o.description), ...loser.map(o => o.description)], conflictingGoals: [`${winner[0].description} (${tosMoney(defenseNeed)})`, `${loser[0].description} (${tosMoney(expansionNeed)})`],
      severity: 'high', evidence: [`spendable above reserve: ${tosMoney(spendable)}`, `defense needs ${tosMoney(defenseNeed)}`, `expansion needs ${tosMoney(expansionNeed)}`],
      candidateResolutions: [`delay ${loser[0].description}`, 'request Treasury funding', 'reduce the deposit size', 'lower the reserve (your decision)'],
      selectedResolution: `delay ${loser.map(o => o.description).join(' and ')}`,
      reason: `${winner[0].description} is ${winner[0].tier <= 6 ? 'win-critical (the region is threatened)' : 'the higher mission priority'}, and funding both would have broken the team's ${tosMoney(resources.strategyReserveFloor)} reserve, so ${loser.map(o => o.description).join(' and ')} is temporarily delayed.`,
      requiresPlayerDecision: false, status: 'resolved', winnerTier: winner[0].tier, loserTier: loser[0].tier
    });
  }
  // Envelope competition: scarce cash goes to the higher-priority envelope first (never double-claimed).
  if (!conflicts.some(c => c.type === 'objective_vs_objective')) {
    const env = resources.envelopes.filter(e => e.category !== 'flexible' && e.target > 0);
    const starved = env.filter(e => e.allocated < e.target && !e.hardFloor);
    const funded = env.filter(e => e.allocated >= e.target || e.hardFloor);
    if (starved.length && funded.length) {
      const loserObjectives = objs.filter(o => starved.some(e => e.forObjectiveIds.includes(o.id)));
      add({
        type: 'resource_collision', parties: [...funded.map(e => e.category), ...starved.map(e => e.category)],
        conflictingGoals: [...funded.map(e => `${e.category} ${tosMoney(e.target)}`), ...starved.map(e => `${e.category} ${tosMoney(e.target)}`)],
        severity: starved.some(e => e.allocated === 0) ? 'high' : 'medium',
        evidence: [`free cash ${tosMoney(resources.freeCash)}`, ...env.map(e => `${e.category}: ${tosMoney(e.allocated)} of ${tosMoney(e.target)}`)],
        candidateResolutions: ['fund the higher priority first', 'request Treasury funding', 'raise cash', 'reduce a target'],
        selectedResolution: `fund ${funded.map(e => e.category).join(' + ')} first; ${starved.map(e => `${e.category} ${e.allocated > 0 ? 'partially allocated' : 'waits'}`).join(', ')}`,
        reason: `The team cannot fund ${env.map(e => `${e.category} (${tosMoney(e.target)})`).join(' + ')} from ${tosMoney(resources.freeCash)}; ${funded.map(e => e.category).join(' and ')} ranks higher, so ${starved.map(e => `${e.category} gets ${tosMoney(e.allocated)} of ${tosMoney(e.target)}`).join(' and ')}${loserObjectives.length ? ` (${loserObjectives.map(o => o.description).join(', ')})` : ''}.`,
        requiresPlayerDecision: false, status: 'resolved'
      });
    }
  }
  // Treasury vs objective.
  if (inputs.treasury && resources.shortfall > 0) {
    add({ type: 'treasury_vs_objective', parties: ['Team Treasury', 'Team Strategy'], conflictingGoals: ['Treasury reserve', 'Planned spending'], severity: resources.shortfall > spendable ? 'high' : 'medium', evidence: [`planned needs exceed free cash by ${tosMoney(resources.shortfall)}`, `Treasury reserve ${tosMoney(inputs.treasury.reserve)}`], candidateResolutions: ['raise cash first', 'delay the lowest-priority spending', 'request a governed Treasury exception'], selectedResolution: 'raise cash first', reason: `The plan needs ${tosMoney(resources.shortfall)} more than the team can spend; the Treasury keeps its own reserve, so income comes first.`, requiresPlayerDecision: false, status: 'resolved' });
  }
  // Governor vs task (canonical Governor ruling, explained — never overridden).
  if (inputs.governorCheck) {
    tasks.filter(t => t.resourceRequirement > 0 && !['completed', 'cancelled'].includes(t.status)).slice(0, 4).forEach(t => {
      t.assignedActorIds.forEach(actorId => {
        const actor = inputs.actors.find(a => a.id === actorId);
        if (!actor || actor.isHuman) return;
        const cat = t.type === 'defend_region' || t.type === 'take_region' ? 'region_deposit' : t.type === 'reach_region' ? 'travel' : 'investment';
        const ruling = inputs.governorCheck!(actorId, cat, t.resourceRequirement);
        if (!ruling.approved) add({ type: 'governor_vs_task', parties: ['Economy Governor', actor.name], conflictingGoals: [t.label, 'actor reserve'], severity: t.priority <= 1 ? 'high' : 'medium', evidence: [ruling.reason], candidateResolutions: ['request Treasury funding', 'reduce the amount', 'delay a lower-priority allocation', 'wait one turn'], selectedResolution: 'request Treasury funding', reason: `The Economy Governor blocks ${actor.name}'s ${tosMoney(t.resourceRequirement)} for “${t.label}”: ${ruling.reason} The Governor stays authoritative; a Treasury-assisted action is the suggested path.`, requiresPlayerDecision: false, status: 'resolved' });
      });
    });
  }
  // Recovery vs expansion.
  const rec = objs.find(o => o.type === 'recover_economy' && o.status === 'active');
  if (rec && expansion.some(o => o.status === 'active')) {
    add({ type: 'recovery_vs_expansion', parties: ['Recovery', 'Expansion'], conflictingGoals: [rec.description, expansion[0].description], severity: 'medium', evidence: ['an AI teammate is in economic recovery'], candidateResolutions: ['recover first', 'expand with the healthy actor only'], selectedResolution: 'expand with the healthy actor only', reason: 'Recovery (tier 7) outranks mission expansion (tier 8), so only healthy actors are assigned to expansion.', requiresPlayerDecision: false, status: 'resolved' });
  }
  // Role / resource collisions between parallel tasks (duplicate targets).
  const seenTarget = new Map<string, TeamTaskNode>();
  tasks.filter(t => (t.type === 'defend_region' || t.type === 'take_region') && t.regionId).forEach(t => {
    const other = seenTarget.get(t.regionId!);
    if (other && other.assignedActorIds.join() !== t.assignedActorIds.join() && other.type === t.type) add({ type: 'resource_collision', parties: [...other.assignedActorIds, ...t.assignedActorIds], conflictingGoals: [other.label, t.label], severity: 'medium', evidence: [`two actors target ${t.regionId}`], candidateResolutions: ['one actor leads, the other supports'], selectedResolution: 'one actor leads, the other supports', reason: 'Two actors depositing into the same region wastes cash; one leads.', requiresPlayerDecision: false, status: 'resolved' });
    seenTarget.set(t.regionId!, t);
  });
  // Governance: strategy changes need a vote in consensus / weighted modes.
  if (/CONSENSUS|WEIGHTED/i.test(inputs.governanceMode)) {
    add({ type: 'governance_veto', parties: ['Team Governance'], conflictingGoals: ['strategy changes'], severity: 'low', evidence: [`governance mode: ${inputs.governanceMode}`], candidateResolutions: ['route strategy changes through Governance'], selectedResolution: 'route strategy changes through Governance', reason: 'Team Governance decides strategy changes in this mode; Team OS only proposes.', requiresPlayerDecision: false, status: 'resolved' });
  }
  if (inputs.pendingApprovals > 0) add({ type: 'approval_delay', parties: ['AI Action Approval'], conflictingGoals: ['pending approvals'], severity: 'low', evidence: [`${inputs.pendingApprovals} approval(s) pending`], candidateResolutions: ['answer the pending approvals'], selectedResolution: null, reason: 'Some AI actions are waiting for your approval.', requiresPlayerDecision: true, status: 'awaiting_player' });
  return { conflicts, objectives: objs };
}

// ---- Contingencies (B16–B17) --------------------------------------------------------------

export function buildTeamContingencies(inputs: TeamOSInputs, command: TeamCommandIntent | null, objectives: TeamObjective[], authority: TeamOSAuthorityLevel): TeamContingency[] {
  const out: TeamContingency[] = [];
  const auth = (effects: TeamContingencyEffect[]): TeamContingency['authority'] => {
    if (authority === 'manual' || authority === 'advisor') return 'advisory';
    if (authority === 'assisted') return effects.some(e => e.kind === 'switch_role' || e.kind === 'assign_support') ? 'requires_approval' : 'automatic';
    return 'automatic';
  };
  const push = (c: Omit<TeamContingency, 'id' | 'status' | 'firedRevision' | 'authority'>) => {
    if (out.length >= TEAM_OS_LIMITS.contingencies) return;
    // A contingency the player wrote is the player's own decision made in advance (priority tier 2),
    // so it applies as soon as its condition holds; Team OS defaults follow the authority level.
    out.push({ ...c, id: `cont_${c.trigger.kind}_${c.trigger.regionId || c.trigger.actorId || out.length}`, status: 'armed', firedRevision: null, authority: c.source === 'player' ? 'automatic' : auth(c.effects) });
  };
  (command?.contingencies || []).forEach(c => {
    const effects: TeamContingencyEffect[] = [];
    if (c.actorId && c.supportRegionId) effects.push({ kind: 'assign_support', actorId: c.actorId, regionId: c.supportRegionId });
    if (c.supportRegionId) effects.push({ kind: 'raise_region_priority', regionId: c.supportRegionId });
    effects.push({ kind: 'pause_objective_type', objectiveType: 'take_region' });
    push({ label: `If ${c.regionId || c.supportRegionId || 'the region'} becomes critical, ${c.actorId ? inputs.actors.find(a => a.id === c.actorId)?.name || 'a teammate' : 'the team'} helps defend it`, trigger: { kind: c.trigger, regionId: c.regionId || c.supportRegionId, actorId: c.actorId }, effects, priority: 1, source: 'player' });
  });
  const held = objectives.find(o => o.type === 'hold_region' && o.regionId);
  if (held && inputs.planningDepth !== 'basic' && !out.some(c => c.trigger.regionId === held.regionId)) {
    const earner = inputs.actors.filter(a => !a.isHuman && !a.inRecovery && a.location !== held.regionId)
      .sort((a, b) => Number(b.brainRole === 'earner') - Number(a.brainRole === 'earner') || a.id.localeCompare(b.id))[0]
      || inputs.actors.find(a => !a.isHuman && !a.inRecovery);
    push({ label: `If ${held.regionId}'s control margin falls below $1,000, pause expansion and focus ${held.regionId}`, trigger: { kind: 'region_margin_below', regionId: held.regionId, threshold: 1000 }, effects: [{ kind: 'pause_objective_type', objectiveType: 'take_region' }, { kind: 'raise_region_priority', regionId: held.regionId! }, ...(earner ? [{ kind: 'assign_support' as const, actorId: earner.id, regionId: held.regionId! }] : [])], priority: 2, source: 'default' });
  }
  // Default liquidity guard: the player's floor, else half of today's free cash (it must be able to FALL
  // below — a guard that is already breached when the plan is made would only spam proposals).
  const floor = command?.reserveFloor || Math.max(500, Math.min(5000, Math.round(planTeamResources(inputs, objectives, null).freeCash * 0.5 / 100) * 100));
  push({ label: `If team free cash falls below ${tosMoney(floor)}, pause non-essential capital spending`, trigger: { kind: 'free_cash_below', threshold: floor }, effects: [{ kind: 'pause_capital_spending' }, { kind: 'pause_objective_type', objectiveType: 'take_region' }], priority: 3, source: 'default' });
  return out.sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));
}

/**
 * Evaluate contingencies once per arming: a triggered contingency does not re-fire until it resolves,
 * and effects never re-trigger other contingencies in the same pass (non-recursive, priority order).
 */
export function evaluateTeamContingencies(contingencies: TeamContingency[], inputs: TeamOSInputs, resources: TeamResourcePlan, revision: number): { contingencies: TeamContingency[]; fired: TeamContingency[]; resolved: TeamContingency[] } {
  const threats = assessTeamThreats(inputs);
  const fired: TeamContingency[] = [];
  const resolved: TeamContingency[] = [];
  const next = contingencies.map(c => {
    const r = c.trigger.regionId ? inputs.regions.find(x => x.code === c.trigger.regionId) : null;
    const active = (() => {
      switch (c.trigger.kind) {
        case 'region_margin_below': return Boolean(r?.controlledByTeam && r.opponentCostToTake !== null && r.opponentCostToTake < (c.trigger.threshold || 0));
        case 'pressure_critical': { const t = threats.find(x => x.code === c.trigger.regionId); return Boolean(t && t.opponentCanAfford); }
        // The rival is actively contesting: it can (visibly) afford to take the region, or already took it.
        case 'rival_contests': { const t = threats.find(x => x.code === c.trigger.regionId); return Boolean((r && !r.controlledByTeam && r.controlledByOpponent) || (t && t.opponentCanAfford)); }
        case 'free_cash_below': return resources.freeCash < (c.trigger.threshold || 0);
        case 'actor_recovery_exit': return Boolean(c.trigger.actorId && !inputs.actors.find(a => a.id === c.trigger.actorId)?.inRecovery);
        default: return false;
      }
    })();
    if (active && (c.status === 'armed' || c.status === 'resolved')) { const f = { ...c, status: 'triggered' as const, firedRevision: revision }; fired.push(f); return f; }
    if (!active && c.status === 'triggered') { const r = { ...c, status: 'resolved' as const }; resolved.push(r); return r; }
    return c;
  });
  return { contingencies: next, fired: fired.sort((a, b) => a.priority - b.priority), resolved };
}

function applyContingencyEffects(fired: TeamContingency[], objectives: TeamObjective[], tasks: TeamTaskNode[], roles: ActorRoleAssignment[]): { objectives: TeamObjective[]; tasks: TeamTaskNode[]; roles: ActorRoleAssignment[]; changes: string[] } {
  const changes: string[] = [];
  let objs = objectives.map(o => ({ ...o }));
  let tks = tasks.map(t => ({ ...t }));
  let rls = roles.map(r => ({ ...r }));
  fired.filter(c => c.authority === 'automatic').forEach(c => c.effects.forEach(e => {
    if (e.kind === 'pause_objective_type' || e.kind === 'pause_capital_spending') {
      const type = e.kind === 'pause_objective_type' ? e.objectiveType : 'take_region';
      objs = objs.map(o => (o.type === type && o.status === 'active' ? (changes.push(`paused “${o.description}”`), { ...o, status: 'paused' as const, pausedReason: `contingency: ${c.label}` }) : o));
    }
    if (e.kind === 'raise_region_priority') objs = objs.map(o => (o.regionId === e.regionId && o.priority > 1 ? (changes.push(`raised ${e.regionId} to priority 1`), { ...o, priority: 1 }) : o));
    // A player-written contingency may temporarily override the player's own explicit role.
    const mayOverride = (r: ActorRoleAssignment) => !r.explicit || c.source === 'player';
    if (e.kind === 'assign_support') {
      // An active support task carries the region's defense need, so the Governor / Treasury path applies.
      const need = objs.find(o => o.type === 'hold_region' && o.regionId === e.regionId)?.requiredCash || 0;
      if (!tks.some(t => t.type === 'support_actor' && t.assignedActorIds.includes(e.actorId) && t.regionId === e.regionId)) {
        const objectiveId = objs.find(o => o.regionId === e.regionId)?.id || objs[0]?.id || 'obj';
        const turn = tks[0]?.updatedTurn ?? 0;
        tks = [...tks, { id: `task_support_${e.actorId}_${e.regionId}`, objectiveId, type: 'support_actor', label: `Support ${e.regionId} if pressure turns critical`, assignedActorIds: [e.actorId], status: 'waiting', priority: 4, dependencies: [], blockers: [], fallbackTaskIds: [], deadlineTurn: null, resourceRequirement: 0, completionPredicate: 'contingency not needed or pressure subsides', actionHints: ['travel', 'region deposit'], createdTurn: turn, updatedTurn: turn, confidence: 0.7, regionId: e.regionId }];
      }
      tks = tks.map(t => (t.type === 'support_actor' && t.assignedActorIds.includes(e.actorId) && t.regionId === e.regionId && (t.status === 'waiting' || t.priority > 1 || t.resourceRequirement !== need)
        ? (changes.push(`activated support of ${e.regionId}`), { ...t, status: t.status === 'waiting' ? 'ready' as const : t.status, priority: 1, resourceRequirement: need, label: `Support ${e.regionId} defense (contingency active)` }) : t));
      rls = rls.map(r => (r.actorId === e.actorId && mayOverride(r) && r.primaryRole !== 'support' ? (changes.push(`${r.actorId} → support`), { ...r, primaryRole: 'support' as TeamRole, responsibility: `Support ${e.regionId}`, reason: `Contingency: ${c.label}`, temporary: true }) : r));
    }
    if (e.kind === 'switch_role') rls = rls.map(r => (r.actorId === e.actorId && mayOverride(r) && r.primaryRole !== e.role ? { ...r, primaryRole: e.role, reason: `Contingency: ${c.label}`, temporary: true } : r));
  }));
  return { objectives: objs, tasks: tks, roles: rls, changes };
}

// ---- Replanning (B18–B20) -----------------------------------------------------------------

export interface TeamReplanTrigger { key: string; label: string; severity: number }

/** Material-change triggers between two evaluations; tiny changes (a $100 swing) never qualify. */
export function detectTeamReplanTriggers(prev: TeamSituationSnapshot | null, next: TeamSituationSnapshot): TeamReplanTrigger[] {
  if (!prev) return [{ key: 'initial', label: 'Strategy created', severity: 3 }];
  const out: TeamReplanTrigger[] = [];
  const lost = prev.controlledRegions.filter(c => !next.controlledRegions.includes(c));
  const gained = next.controlledRegions.filter(c => !prev.controlledRegions.includes(c));
  if (lost.length) out.push({ key: `lost:${lost.join(',')}`, label: `Region lost: ${lost.join(', ')}`, severity: 5 });
  if (gained.length) out.push({ key: `gained:${gained.join(',')}`, label: `Region secured: ${gained.join(', ')}`, severity: 3 });
  const newThreats = next.threatenedRegions.filter(t => t.opponentCanAfford && !prev.threatenedRegions.some(p => p.code === t.code && p.opponentCanAfford));
  if (newThreats.length) out.push({ key: `threat:${newThreats.map(t => t.code).join(',')}`, label: `The opponent now has the cash to take ${newThreats.map(t => t.code).join(', ')}`, severity: 5 });   // a held region suddenly takeable is critical: bypasses the cooldown
  const enteredRec = next.recoveringActors.filter(a => !prev.recoveringActors.includes(a));
  const exitedRec = prev.recoveringActors.filter(a => !next.recoveringActors.includes(a));
  if (enteredRec.length) out.push({ key: `rec+:${enteredRec.join(',')}`, label: 'An actor entered economic recovery', severity: 3 });
  if (exitedRec.length) out.push({ key: `rec-:${exitedRec.join(',')}`, label: 'An actor exited economic recovery', severity: 2 });
  const cashSwing = Math.abs(next.liquidity.freeCash - prev.liquidity.freeCash);
  if (cashSwing >= Math.max(2000, prev.liquidity.freeCash * 0.25)) out.push({ key: `cash:${Math.round(next.liquidity.freeCash / 1000)}`, label: `Team liquidity changed by ${tosMoney(cashSwing)}`, severity: 2 });
  if (next.liquidity.strategyReserveFloor && next.liquidity.freeCash < next.liquidity.strategyReserveFloor && prev.liquidity.freeCash >= prev.liquidity.strategyReserveFloor) out.push({ key: 'reserve_violation', label: 'Team reserve violated', severity: 4 });
  if (next.blockedTasks >= 2 && prev.blockedTasks < 2) out.push({ key: 'blocked', label: 'Tasks repeatedly blocked', severity: 2 });
  if (next.strategyMode !== prev.strategyMode && next.strategyMode) out.push({ key: `overseer:${next.strategyMode}`, label: `Overseer strategy shifted to ${next.strategyMode}`, severity: 2 });
  if (next.winProgress && next.winProgress.target && next.winProgress.team >= next.winProgress.target - 1 && !(prev.winProgress && prev.winProgress.team >= (prev.winProgress.target || 0) - 1)) out.push({ key: 'near_win', label: 'Win condition nearly complete', severity: 3 });
  return out;
}

export function shouldTeamReplan(triggers: TeamReplanTrigger[], lastReplanTurn: number | null, turn: number, cooldownTurns: number = TEAM_OS_LIMITS.replanCooldownTurns): { replan: boolean; reason: string } {
  if (!triggers.length) return { replan: false, reason: 'no material change' };
  const top = triggers.reduce((m, t) => Math.max(m, t.severity), 0);
  const total = triggers.reduce((s, t) => s + t.severity, 0);
  const cooling = lastReplanTurn !== null && turn - lastReplanTurn < cooldownTurns;
  if (top >= 5) return { replan: true, reason: `critical: ${triggers[0].label}` };
  if (cooling) return { replan: false, reason: `cooldown (last replan turn ${lastReplanTurn})` };
  if (total >= 3) return { replan: true, reason: triggers.map(t => t.label).join('; ') };
  return { replan: false, reason: 'below significance threshold' };
}

// ---- Readiness, confidence, health (B23–B24, B51) -------------------------------------------

export interface TeamReadiness { overall: number; resources: number; positioning: number; actors: number; tasks: number; threatExposure: number; viability: number; label: string }

export function computeTeamReadiness(inputs: TeamOSInputs, tasks: TeamTaskNode[], resources: TeamResourcePlan): TeamReadiness {
  const live = tasks.filter(t => !['cancelled', 'superseded'].includes(t.status) && t.type !== 'support_actor' && t.type !== 'monitor_rival');
  const need = live.reduce((s, t) => s + (t.status === 'completed' ? 0 : t.resourceRequirement), 0) + resources.strategyReserveFloor;
  const resourcesScore = need <= 0 ? 1 : Math.min(1, resources.freeCash / need);
  const positional = live.filter(t => t.regionId && (t.type === 'defend_region' || t.type === 'take_region'));
  const positioning = positional.length ? positional.filter(t => t.assignedActorIds.every(id => inputs.actors.find(a => a.id === id)?.location === t.regionId)).length / positional.length : 1;
  const aiActors = inputs.actors.filter(a => !a.isHuman);
  const actorsScore = aiActors.length ? aiActors.filter(a => !a.inRecovery && (a.apRemaining === null || a.apRemaining > 0)).length / aiActors.length : 1;
  const tasksScore = live.length ? live.filter(t => ['ready', 'active', 'completed'].includes(t.status)).length / live.length : 1;
  const held = inputs.regions.filter(r => r.controlledByTeam).length;
  const threatened = assessTeamThreats(inputs).filter(t => t.opponentCanAfford).length;
  const threatExposure = held ? 1 - threatened / held : 1;
  const viability = live.length ? 1 - live.filter(t => t.status === 'blocked' || t.status === 'failed').length / live.length : 1;
  const overall = resourcesScore * 0.25 + positioning * 0.15 + actorsScore * 0.15 + tasksScore * 0.15 + threatExposure * 0.15 + viability * 0.15;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  return { overall: r2(overall), resources: r2(resourcesScore), positioning: r2(positioning), actors: r2(actorsScore), tasks: r2(tasksScore), threatExposure: r2(threatExposure), viability: r2(viability), label: overall >= 0.75 ? 'Ready' : overall >= 0.5 ? 'Partly ready' : 'Not ready' };
}

export function computeTeamPlanConfidence(inputs: TeamOSInputs, tasks: TeamTaskNode[]): { value: number; label: string; reasons: string[] } {
  let v = 0.9;
  const reasons: string[] = [];
  if (inputs.fogOfWar || inputs.opponents.some(o => !o.visible)) { v -= 0.2; reasons.push('rival cash and plans are hidden (fog of war)'); }
  const blocked = tasks.filter(t => t.status === 'blocked').length;
  if (blocked) { v -= Math.min(0.3, blocked * 0.1); reasons.push(`${blocked} task(s) blocked`); }
  if (assessTeamThreats(inputs).some(t => t.opponentCanAfford === null)) { v -= 0.05; reasons.push('rival intentions are inferred, not known'); }
  if (!reasons.length) reasons.push('the plan relies only on visible state');
  const value = Math.max(0.1, Math.round(v * 100) / 100);
  return { value, label: value >= 0.75 ? 'High' : value >= 0.5 ? 'Moderate' : 'Low', reasons };
}

export type TeamPlanHealth = 'on_track' | 'at_risk' | 'blocked' | 'recovering' | 'needs_decision' | 'obsolete' | 'completed';

export function computeTeamPlanHealth(contract: TeamStrategyContract | null, readiness: TeamReadiness, conflicts: TeamStrategicConflict[], proposals: TeamPlanProposal[], inputs: TeamOSInputs): { health: TeamPlanHealth; reason: string } {
  if (!contract) return { health: 'obsolete', reason: 'No team strategy yet.' };
  const live = contract.objectives.filter(o => o.status !== 'paused');
  if (live.length && live.every(o => o.status === 'completed')) return { health: 'completed', reason: 'Every objective is complete.' };
  if (proposals.some(p => p.status === 'open') || conflicts.some(c => c.requiresPlayerDecision && c.status === 'awaiting_player')) return { health: 'needs_decision', reason: 'A proposal or approval is waiting for you.' };
  const primary = contract.objectives.find(o => o.id === contract.primaryObjectiveId) || contract.objectives[0];
  const primaryTasks = contract.taskGraph.filter(t => t.objectiveId === primary?.id && t.type !== 'monitor_rival');
  if (primaryTasks.length && primaryTasks.every(t => t.status === 'blocked')) return { health: 'blocked', reason: primaryTasks[0].blockers[0] || 'The main objective is blocked.' };
  if (contract.objectives.some(o => o.type === 'recover_economy' && o.status === 'active') && inputs.actors.some(a => a.inRecovery)) return { health: 'recovering', reason: 'A teammate is recovering before the plan can push.' };
  const blockedTask = contract.taskGraph.find(t => t.status === 'blocked');
  if (readiness.overall < 0.5 || blockedTask) return { health: 'at_risk', reason: blockedTask ? `${blockedTask.label} ${blockedTask.blockers[0] ? `— ${blockedTask.blockers[0]}` : 'is blocked'}.` : 'Readiness is low.' };
  return { health: 'on_track', reason: 'Tasks are ready and resources cover the plan.' };
}

// ---- Blocker tree, timeline, explanation graph (B25, B30, B52) ---------------------------------

export interface TeamBlockerNode { label: string; children: TeamBlockerNode[] }

export function buildTeamBlockerTree(contract: TeamStrategyContract, taskOrObjectiveId: string, resources: TeamResourcePlan, depth = 0): TeamBlockerNode | null {
  if (depth > 5) return null;
  const obj = contract.objectives.find(o => o.id === taskOrObjectiveId);
  const task = contract.taskGraph.find(t => t.id === taskOrObjectiveId) || (obj ? contract.taskGraph.filter(t => t.objectiveId === obj.id && t.status !== 'completed' && t.type !== 'monitor_rival').sort((a, b) => (a.status === 'blocked' ? -1 : 1) - (b.status === 'blocked' ? -1 : 1))[0] : null);
  const label = obj ? obj.description : task?.label || taskOrObjectiveId;
  const node: TeamBlockerNode = { label, children: [] };
  if (obj?.status === 'paused') node.children.push({ label: obj.pausedReason || 'paused', children: [] });
  if (!task) return node;
  task.dependencies.forEach(d => {
    const dep = contract.taskGraph.find(t => t.id === d);
    if (dep && dep.status !== 'completed') { const child = buildTeamBlockerTree(contract, dep.id, resources, depth + 1); if (child) node.children.push(child); }
  });
  if (task.resourceRequirement > 0 && resources.freeCash - resources.strategyReserveFloor < task.resourceRequirement) {
    node.children.push({ label: `Funding: needs ${tosMoney(task.resourceRequirement)}`, children: [{ label: `Team free balance ${tosMoney(resources.freeCash)}`, children: resources.strategyReserveFloor ? [{ label: `${tosMoney(resources.strategyReserveFloor)} reserve floor`, children: [] }] : [] }] });
  }
  task.blockers.filter(b => !/^waiting on|^needs/.test(b)).forEach(b => node.children.push({ label: b, children: [] }));
  return node;
}

export function flattenTeamBlockerTree(node: TeamBlockerNode | null): string[] {
  const out: string[] = [];
  let cur = node;
  let guard = 0;
  while (cur && guard++ < 8) { out.push(cur.label); cur = cur.children[0] || null; }
  return out;
}

export interface TeamTimelineEntry { phase: 'NOW' | 'NEXT' | 'AFTER' | 'CONDITION'; who: string; what: string }

export function buildTeamTimeline(contract: TeamStrategyContract, inputs: TeamOSInputs): TeamTimelineEntry[] {
  const name = (id: string) => inputs.actors.find(a => a.id === id)?.isHuman ? 'You' : inputs.actors.find(a => a.id === id)?.name || id;
  const out: TeamTimelineEntry[] = [];
  const tasks = contract.taskGraph.filter(t => t.type !== 'monitor_rival' && t.type !== 'preserve_reserve');
  tasks.filter(t => t.status === 'ready' || t.status === 'active' || t.status === 'blocked').slice(0, 4).forEach(t => out.push({ phase: 'NOW', who: t.assignedActorIds.map(name).join(' + ') || 'Team', what: `${t.label}${t.status === 'blocked' ? ' (blocked)' : ''}` }));
  tasks.filter(t => t.status === 'waiting' && t.type !== 'support_actor').slice(0, 3).forEach(t => out.push({ phase: 'NEXT', who: t.assignedActorIds.map(name).join(' + ') || 'Team', what: t.label }));
  contract.objectives.filter(o => o.status === 'paused').forEach(o => out.push({ phase: 'AFTER', who: 'Team', what: `Resume: ${o.description}` }));
  contract.roles.filter(r => r.temporary).forEach(r => out.push({ phase: 'AFTER', who: name(r.actorId), what: `Review role (${r.reviewCondition})` }));
  contract.contingencies.filter(c => c.status === 'armed').slice(0, 2).forEach(c => out.push({ phase: 'CONDITION', who: 'Team', what: c.label }));
  return out;
}

// ---- Governor + Treasury integration (B12, B37–B38) ---------------------------------------------

export interface TeamGovernorExplanation {
  requested: number;
  purpose: string;
  ruling: 'allow' | 'allow_with_modification' | 'block' | 'request_treasury' | 'suggest_alternative';
  governorReason: string;
  missionImportance: 'critical' | 'high' | 'normal' | 'low';
  alternatives: string[];
  result: string;
}

/**
 * Structured reasoning around the CANONICAL Governor ruling: mission importance is context only —
 * it never bypasses the Governor, the Cash Vault or the Treasury reserve.
 */
export function explainGovernorWithMission(task: TeamTaskNode, ruling: { approved: boolean; reason: string }, inputs: TeamOSInputs, resources: TeamResourcePlan): TeamGovernorExplanation {
  const importance: TeamGovernorExplanation['missionImportance'] = task.priority <= 1 ? 'critical' : task.priority === 2 ? 'high' : task.priority <= 3 ? 'normal' : 'low';
  const treasuryFree = inputs.treasury ? Math.max(0, inputs.treasury.balance - inputs.treasury.reserve) : 0;
  if (ruling.approved) return { requested: task.resourceRequirement, purpose: task.label, ruling: 'allow', governorReason: ruling.reason, missionImportance: importance, alternatives: [], result: 'Allowed by the Economy Governor.' };
  const alternatives: string[] = [];
  if (treasuryFree > 0) alternatives.push(`Request ${tosMoney(Math.min(treasuryFree, task.resourceRequirement))} from the Treasury`);
  alternatives.push(`Reduce the amount to what the actor can spend above its reserve`);
  const lower = resources.envelopes.filter(e => e.priority > task.priority && e.allocated > 0 && !e.hardFloor)[0];
  if (lower) alternatives.push(`Delay the ${lower.category} allocation (${tosMoney(lower.allocated)})`);
  alternatives.push('Wait one turn for income');
  const rulingKind: TeamGovernorExplanation['ruling'] = treasuryFree > 0 && importance !== 'low' ? 'request_treasury' : 'suggest_alternative';
  return {
    requested: task.resourceRequirement, purpose: task.label, ruling: rulingKind, governorReason: ruling.reason, missionImportance: importance, alternatives,
    result: rulingKind === 'request_treasury' ? 'Treasury-assisted action recommended (the Treasury still decides the amount).' : 'The Governor’s block stands; an alternative is suggested.'
  };
}

// ---- Governance routing (B36) ------------------------------------------------------------------

/** Route a strategy change through the canonical Governance evaluation. Team OS proposes; Governance decides. */
export function routeTeamStrategyChange(change: { summary: string; teamId: string; proposerActorId: string }, teamState: any, settings: any, gameState?: any): { approved: boolean; status: 'approved' | 'awaiting_governance' | 'rejected'; reason: string; mode: string } {
  try {
    const res = evaluateTeamGovernanceApproval({ id: `team_strategy_${change.teamId}`, type: 'team_strategy_change', actorId: change.proposerActorId, teamId: change.teamId, data: { summary: change.summary } }, teamState, change.proposerActorId, settings, gameState);
    const pending = /pending|await|vote/i.test(String(res.resolution?.status || ''));
    return { approved: res.approved, status: res.approved ? 'approved' : pending ? 'awaiting_governance' : 'rejected', reason: res.reason, mode: String(res.mode) };
  } catch (err) {
    return { approved: false, status: 'awaiting_governance', reason: `Governance could not evaluate the change (${err instanceof Error ? err.message : String(err)}).`, mode: 'unknown' };
  }
}

// ---- Main evaluation: build / update the contract ----------------------------------------------

/** Objective progress/status from its tasks and real balances (a status refresh — never a replan). */
export function refreshTeamObjectives(objectives: TeamObjective[], tasks: TeamTaskNode[], resources: TeamResourcePlan): TeamObjective[] {
  return objectives.map(o => {
    const ts = tasks.filter(t => t.objectiveId === o.id && t.type !== 'monitor_rival');
    const done = ts.filter(t => t.status === 'completed').length;
    let progress = ts.length ? Math.round((done / ts.length) * 100) / 100 : o.progress;
    if (o.type === 'raise_cash' && o.amount) {
      // Cash progress is measured against the target the task was created with.
      const cashTask = ts.find(t => t.type === 'generate_cash');
      const target = Number(((cashTask?.completionPredicate || '').match(/≥ (\d+)/) || [])[1]);
      if (Number.isFinite(target) && target > 0) progress = Math.max(0, Math.min(1, Math.round(((resources.freeCash - (target - o.amount)) / o.amount) * 100) / 100));
    }
    const status: TeamObjectiveStatus = o.status === 'paused' ? 'paused' : ts.length && done === ts.length ? 'completed' : ts.length && ts.every(t => t.status === 'blocked') ? 'blocked' : o.status === 'blocked' || o.status === 'completed' ? 'active' : o.status;
    return { ...o, assignedActorIds: Array.from(new Set(ts.flatMap(t => t.assignedActorIds))), progress, status };
  });
}

function teamSituationFromContract(inputs: TeamOSInputs, contract: TeamStrategyContract, resources: TeamResourcePlan, confidence: number): TeamSituationSnapshot {
  const threats = assessTeamThreats(inputs);
  const rivalPressure: TeamSituationSnapshot['rivalPressure'] = threats.some(t => t.opponentCanAfford && t.opponentCostToTake < 1000) ? 'critical' : threats.some(t => t.opponentCanAfford) ? 'high' : threats.length ? 'medium' : 'low';
  const snap: Omit<TeamSituationSnapshot, 'hash'> = {
    teamId: inputs.teamId,
    turn: inputs.turn,
    mission: contract.mission,
    topObjectives: contract.objectives.filter(o => o.status !== 'completed').slice(0, 3).map(o => o.description),
    winProgress: inputs.win ? { label: inputs.win.label, team: inputs.win.regionsTarget ? inputs.win.teamRegions : inputs.win.teamValue, opponent: inputs.win.regionsTarget ? inputs.win.opponentRegions : inputs.win.opponentValue, target: inputs.win.regionsTarget } : null,
    controlledRegions: inputs.regions.filter(r => r.controlledByTeam).map(r => r.code).sort(),
    threatenedRegions: threats,
    opportunities: inputs.regions.filter(r => !r.controlledByTeam && r.teamCostToTake !== null).sort((a, b) => (a.teamCostToTake || 0) - (b.teamCostToTake || 0) || a.code.localeCompare(b.code)).slice(0, 3).map(r => ({ code: r.code, cost: r.teamCostToTake || 0 })),
    liquidity: resources,
    activeTasks: contract.taskGraph.filter(t => t.status === 'active' || t.status === 'ready').length,
    blockedTasks: contract.taskGraph.filter(t => t.status === 'blocked').length,
    actorReadiness: inputs.actors.map(a => ({ actorId: a.id, name: a.name, ready: !a.inRecovery && (a.apRemaining === null || a.apRemaining > 0), reason: a.inRecovery ? 'in economic recovery' : a.apRemaining === 0 ? 'no AP left' : 'ready' })),
    roles: contract.roles.map(r => ({ actorId: r.actorId, role: r.primaryRole, responsibility: r.responsibility })),
    recoveringActors: inputs.actors.filter(a => a.inRecovery).map(a => a.id).sort(),
    rivalPressure,
    activeContingencies: contract.contingencies.filter(c => c.status === 'triggered').map(c => c.label),
    strategyMode: inputs.overseer.mode,
    planConfidence: confidence
  };
  return { ...snap, hash: teamOsHash(JSON.stringify([snap.controlledRegions, snap.threatenedRegions.map(t => [t.code, t.opponentCanAfford]), Math.round(resources.freeCash / 1000), snap.recoveringActors, snap.blockedTasks, snap.strategyMode])) };
}

export interface TeamOSEvaluation {
  state: TeamOSTeamState;
  snapshot: TeamSituationSnapshot;
  resources: TeamResourcePlan;
  readiness: TeamReadiness;
  confidence: { value: number; label: string; reasons: string[] };
  health: { health: TeamPlanHealth; reason: string };
  timeline: TeamTimelineEntry[];
  graphIssues: string[];
  replan: { replan: boolean; reason: string; triggers: TeamReplanTrigger[] };
  fired: TeamContingency[];
  resolved: TeamContingency[];
  fundingIntents: TeamFundingIntent[];
}

export function createEmptyTeamOSTeamState(): TeamOSTeamState {
  return { contract: null, conflicts: [], proposals: [], revisions: [], lastReplanTurn: null, lastSignificance: null, roleSince: {}, feedback: [] };
}

/** Compose a full contract from inputs (+ optional explicit player command and previous contract). */
export function composeTeamStrategyContract(inputs: TeamOSInputs, command: TeamCommandIntent | null, previous: TeamStrategyContract | null, revision: number, roleSince: Record<string, number>): { contract: TeamStrategyContract; resources: TeamResourcePlan; conflicts: TeamStrategicConflict[]; graphIssues: string[] } {
  const reserveFloor = command?.reserveFloor ?? previous?.constraints.reserveFloor ?? null;
  const mission = previous?.locks.mission && previous.mission ? previous.mission : deriveTeamMission(inputs, command);
  const decomposed = decomposeTeamMission(inputs, mission, command, reserveFloor);
  let resources = planTeamResources(inputs, decomposed, reserveFloor);
  let tasks = buildTeamTaskGraph(inputs, decomposed, command, resources, previous?.taskGraph || []);
  const detected = detectTeamConflicts(inputs, decomposed, tasks, resources);
  let objectives = detected.objectives;
  resources = planTeamResources(inputs, objectives, reserveFloor);
  tasks = updateTeamTaskStatuses(tasks, inputs, resources, objectives);
  const graphIssues = validateTeamTaskGraph(tasks, inputs.actors.map(a => a.id));
  if (graphIssues.some(i => i.startsWith('cycle'))) tasks = tasks.map(t => ({ ...t, dependencies: [] }));   // never activate a cyclic graph
  const roles = assignTeamRoles(inputs, tasks, command, previous?.roles || [], roleSince, previous?.locks.roles || []);
  const builtContingencies = previous && !command ? previous.contingencies : buildTeamContingencies(inputs, command, objectives, inputs.authority);
  // Lifecycle survives replans: a contingency already triggered stays triggered (no duplicate firing).
  const contingencies = builtContingencies.map(c => { const p = previous?.contingencies.find(x => x.id === c.id); return p ? { ...c, status: p.status, firedRevision: p.firedRevision } : c; });
  // Objective progress + assigned actors from tasks.
  objectives = refreshTeamObjectives(objectives, tasks, resources);
  // The primary objective is mission work, not a standing constraint or a funding step.
  const primary = objectives.find(o => o.status !== 'completed' && o.status !== 'paused' && o.type !== 'preserve_reserve' && o.type !== 'raise_cash')
    || objectives.find(o => o.status !== 'completed' && o.status !== 'paused') || objectives[0] || null;
  const conf = computeTeamPlanConfidence(inputs, tasks);
  const contract: TeamStrategyContract = {
    id: previous?.id || `tsc_${inputs.teamId}_${inputs.turn}`,
    teamId: inputs.teamId,
    status: 'active',
    revision,
    createdTurn: previous?.createdTurn ?? inputs.turn,
    updatedTurn: inputs.turn,
    mission,
    primaryObjectiveId: primary?.id || null,
    objectives,
    priorities: (command?.priorities?.length ? command.priorities : previous?.priorities) || [],
    constraints: { reserveFloor, spendLockedActorIds: command?.spendLocks || previous?.constraints.spendLockedActorIds || [], deprioritizedRegions: command?.deprioritizedRegions || previous?.constraints.deprioritizedRegions || [] },
    preferences: previous?.preferences || [],
    targetRegions: Array.from(new Set(objectives.filter(o => o.type === 'take_region').map(o => o.regionId!).filter(Boolean))),
    protectedRegions: Array.from(new Set(objectives.filter(o => o.type === 'hold_region').map(o => o.regionId!).filter(Boolean))),
    roles,
    assignments: command?.responsibilities || previous?.assignments || [],
    resourcePolicy: { reserveFloor, envelopes: resources.envelopes },
    milestones: objectives.slice(0, 3).map(o => o.completionCondition),
    taskGraph: tasks,
    contingencies,
    replanConditions: ['region lost or secured', 'major opponent pressure', 'reserve violated', 'actor enters/exits recovery', 'tasks repeatedly blocked', 'Overseer strategy shift', 'player changes the plan'],
    timeHorizonTurns: 3,
    authorityPolicy: inputs.authority,
    confidence: conf.value,
    source: command ? 'player_command' : mission.source,
    locks: previous?.locks || { mission: Boolean(command), roles: (command?.responsibilities || []).map(r => r.actorId).filter(id => id !== 'player'), reserve: Boolean(command?.reserveFloor), regions: [] }
  };
  return { contract, resources, conflicts: detected.conflicts, graphIssues };
}

/**
 * One bounded Team OS evaluation (event-driven: call when the turn changes or the player applies a
 * strategy). Status updates happen every evaluation; a new revision only on material change.
 */
export function evaluateTeamOperatingSystem(prevIn: TeamOSTeamState | null | undefined, inputs: TeamOSInputs, command: TeamCommandIntent | null = null): TeamOSEvaluation {
  const prev = prevIn || createEmptyTeamOSTeamState();
  const prevContract = prev.contract;
  const prevRevision = prevContract?.revision || 0;
  // Snapshot of the previous plan against CURRENT state (for trigger detection).
  const prevResources = prevContract ? planTeamResources(inputs, prevContract.objectives, prevContract.constraints.reserveFloor) : null;
  const prevSnap = prevContract && prev.lastSignificance ? (JSON.parse(prev.lastSignificance) as TeamSituationSnapshot) : null;
  // The player's applied intent keeps shaping every later replan (never silently dropped).
  const effectiveCommand = command || prevContract?.commandIntent || null;
  let composed = composeTeamStrategyContract(inputs, effectiveCommand, command ? prevContract && { ...prevContract, locks: { ...prevContract.locks, mission: false } } : prevContract, prevRevision + (command || !prevContract ? 1 : 0), prev.roleSince);
  composed.contract.commandIntent = effectiveCommand;
  if (effectiveCommand) composed.contract.source = 'player_command';
  const draftSnap = teamSituationFromContract(inputs, composed.contract, composed.resources, composed.contract.confidence);
  const triggers: TeamReplanTrigger[] = command ? [{ key: 'player', label: 'You changed the team plan', severity: 5 }] : detectTeamReplanTriggers(prevSnap, draftSnap);
  // World Reaction triggers: considered once (a trigger already answered by a revision this turn is ignored).
  if (!command) (inputs.worldReactionTriggers || []).filter(t => !prev.revisions.some(rv => rv.trigger.includes(t.key) || rv.trigger.includes(t.label))).forEach(t => { if (!triggers.some(x => x.key === t.key)) triggers.push({ ...t, severity: Math.min(4, t.severity) }); });
  // A contingency that stops holding restores the underlying strategy (a material change).
  if (prevContract && prevResources && !command) {
    const pre = evaluateTeamContingencies(prevContract.contingencies, inputs, prevResources, prevRevision);
    pre.resolved.forEach(c => triggers.push({ key: `resolved:${c.id}`, label: `Contingency resolved: ${c.label}`, severity: 5 }));
  }
  const cooldown = inputs.planningDepth === 'basic' ? TEAM_OS_LIMITS.replanCooldownTurns + 1 : inputs.planningDepth === 'deep' ? Math.max(1, TEAM_OS_LIMITS.replanCooldownTurns - 1) : TEAM_OS_LIMITS.replanCooldownTurns;
  const decision = command || !prevContract ? { replan: true, reason: command ? 'player command' : 'initial strategy' } : shouldTeamReplan(triggers, prev.lastReplanTurn, inputs.turn, cooldown);
  let contract: TeamStrategyContract;
  let revisionRecord: TeamStrategyRevision | null = null;
  if (decision.replan) {
    contract = composed.contract;
    if (prevContract && !command) contract.revision = prevRevision + 1;
    const changes: string[] = [];
    if (prevContract) {
      const before = new Map(prevContract.objectives.map(o => [o.id, o]));
      contract.objectives.forEach(o => { const b = before.get(o.id); if (!b) changes.push(`added “${o.description}”`); else if (b.priority !== o.priority || b.status !== o.status) changes.push(`“${o.description}”: priority ${b.priority}→${o.priority}, ${b.status}→${o.status}`); });
      prevContract.objectives.forEach(o => { if (!contract.objectives.some(x => x.id === o.id)) changes.push(`dropped “${o.description}”`); });
      contract.roles.forEach(r => { const b = prevContract.roles.find(x => x.actorId === r.actorId); if (b && b.primaryRole !== r.primaryRole) changes.push(`${inputs.actors.find(a => a.id === r.actorId)?.name || r.actorId}: ${b.primaryRole} → ${r.primaryRole}`); });
    } else changes.push(`mission: ${contract.mission.label}`, ...contract.objectives.map(o => `objective: ${o.description}`));
    revisionRecord = { revision: contract.revision, turn: inputs.turn, trigger: triggers.map(t => t.label).join('; ') || decision.reason, changes: changes.slice(0, 8), reason: composed.conflicts.find(c => c.selectedResolution)?.reason || decision.reason, kind: command ? 'player_override' : prevContract ? 'replan' : 'created' };
  } else {
    // STATUS REFRESH: keep the plan's structure; refresh tasks, objective progress and envelopes only.
    const resources = planTeamResources(inputs, prevContract!.objectives, prevContract!.constraints.reserveFloor);
    const taskGraph = updateTeamTaskStatuses(prevContract!.taskGraph, inputs, resources, prevContract!.objectives);
    contract = { ...prevContract!, updatedTurn: inputs.turn, taskGraph, objectives: refreshTeamObjectives(prevContract!.objectives, taskGraph, resources), authorityPolicy: inputs.authority };
    composed = { ...composed, contract, resources, conflicts: prev.conflicts };
  }
  // Contingencies: fire once per arming; the effects of every triggered automatic contingency are
  // (re)applied idempotently so they survive replans and disappear when the contingency resolves.
  const cont = evaluateTeamContingencies(contract.contingencies, inputs, composed.resources, contract.revision);
  contract = { ...contract, contingencies: cont.contingencies };
  const proposals = [...prev.proposals.filter(p => p.status === 'open' && p.expiresTurn >= inputs.turn)];
  const triggered = cont.contingencies.filter(c => c.status === 'triggered');
  if (triggered.length) {
    const applied = applyContingencyEffects(triggered, contract.objectives, contract.taskGraph, contract.roles);
    const res = planTeamResources(inputs, applied.objectives, contract.constraints.reserveFloor);
    const tasks = updateTeamTaskStatuses(applied.tasks, inputs, res, applied.objectives);
    contract = { ...contract, objectives: refreshTeamObjectives(applied.objectives, tasks, res), taskGraph: tasks, roles: applied.roles };
    if (cont.fired.length && !revisionRecord) revisionRecord = { revision: contract.revision, turn: inputs.turn, trigger: cont.fired.map(c => c.label).join('; '), changes: applied.changes.slice(0, 6), reason: 'Contingency conditions were met.', kind: 'contingency_triggered' };
  }
  cont.fired.filter(c => c.authority !== 'automatic').forEach(c => {
    if (proposals.length < TEAM_OS_LIMITS.proposals && !proposals.some(p => p.id === `prop_${c.id}`)) proposals.push({
      id: `prop_${c.id}`, proposerActorId: c.effects.find((e): e is Extract<TeamContingencyEffect, { kind: 'assign_support' }> => e.kind === 'assign_support')?.actorId || 'team_os', reason: `Contingency triggered: ${c.label}`, trigger: c.trigger.kind,
      currentPlanImpact: 'Expansion pauses while the threatened region is defended.', proposedChanges: c.effects.map(e => e.kind === 'assign_support' ? `support ${e.regionId}` : e.kind === 'raise_region_priority' ? `prioritise ${e.regionId}` : e.kind === 'pause_objective_type' ? `pause ${e.objectiveType.replace('_', ' ')}` : e.kind.replace(/_/g, ' ')),
      resourceImpact: 'No money moves until canonical actions run.', roleChanges: c.effects.filter((e): e is Extract<TeamContingencyEffect, { kind: 'assign_support' }> => e.kind === 'assign_support').map(e => ({ actorId: e.actorId, from: contract.roles.find(r => r.actorId === e.actorId)?.primaryRole || null, to: 'support' as TeamRole, responsibility: `Support ${e.regionId}` })),
      constraints: contract.constraints.reserveFloor ? [`keep ${tosMoney(contract.constraints.reserveFloor)} reserve`] : [], confidence: 0.7, requiresApproval: true, expiresTurn: inputs.turn + 2, status: 'open'
    });
  });
  // AI teammate proposals: handoff when the human's economy collapses (B33).
  const human = inputs.actors.find(a => a.isHuman);
  const helper = inputs.actors.find(a => !a.isHuman && !a.inRecovery);
  const humanRegionRole = contract.roles.find(r => r.actorId === human?.id && r.primaryRole === 'controller');
  if (human && helper && humanRegionRole && human.money < 500 && proposals.length < TEAM_OS_LIMITS.proposals && !proposals.some(p => p.id === `prop_handoff_${human.id}`)) {
    proposals.push({ id: `prop_handoff_${human.id}`, proposerActorId: helper.id, reason: `${helper.name} can temporarily take over “${humanRegionRole.responsibility}” while you recover.`, trigger: 'human economy collapsed', currentPlanImpact: 'Responsibilities swap until you recover; the mission is unchanged.', proposedChanges: [`${helper.name}: controller (${humanRegionRole.responsibility})`, 'You: recovery / earner'], resourceImpact: 'No money moves until canonical actions run.', roleChanges: [{ actorId: helper.id, from: contract.roles.find(r => r.actorId === helper.id)?.primaryRole || null, to: 'controller', responsibility: humanRegionRole.responsibility }, { actorId: human.id, from: 'controller', to: 'recovery', responsibility: 'Recover your cash' }], constraints: [], confidence: 0.7, requiresApproval: true, expiresTurn: inputs.turn + 2, status: 'open' });
  }
  // No idle AI teammates: an AI actor with nothing actionable keeps generating income for the plan.
  {
    const graph = contract.taskGraph;
    const pausedObj = new Set(contract.objectives.filter(o => o.status === 'paused').map(o => o.id));
    const idle = inputs.actors.filter(a => !a.isHuman && !a.inRecovery && !graph.some(t => t.assignedActorIds.includes(a.id) && ['ready', 'active'].includes(t.status) && !pausedObj.has(t.objectiveId) && t.type !== 'monitor_rival'));
    const anchor = contract.objectives.find(o => o.type === 'raise_cash') || contract.objectives.find(o => o.status === 'active') || contract.objectives[0];
    if (idle.length && anchor) contract = { ...contract, taskGraph: [...graph, ...idle.filter(a => !graph.some(t => t.id === `task_income_${a.id}`)).map(a => ({ id: `task_income_${a.id}`, objectiveId: anchor.id, type: 'generate_cash' as TeamTaskType, label: `${a.name}: generate income while other work waits`, assignedActorIds: [a.id], status: 'ready' as TeamTaskStatus, priority: 4, dependencies: [], blockers: [], fallbackTaskIds: [], deadlineTurn: null, resourceRequirement: 0, completionPredicate: 'standing task (income)', actionHints: ['sell', 'work', 'contracts'], createdTurn: inputs.turn, updatedTurn: inputs.turn, confidence: 0.6 }))] };
  }
  // Governor-aware funding: a task the canonical Governor will not let its actor fund is blocked with a
  // Treasury-assisted path (so Strategic Command does not keep issuing the impossible action).
  const fundingIntents = buildTeamFundingIntents(contract, inputs);
  if (fundingIntents.length) {
    contract = { ...contract, taskGraph: contract.taskGraph.map(t => {
      const f = fundingIntents.find(x => x.taskId === t.id);
      if (!f || !f.governorReason || t.status === 'completed') return t;
      return { ...t, status: 'blocked' as const, blockers: [`Economy Governor: ${f.governorReason} ${f.actorSafe > 0 ? `${tosMoney(f.actorSafe)} is safe to spend; ` : ''}${tosMoney(f.gap)} gap → ${f.treasuryCanCover ? 'Treasury request suggested' : 'the Treasury cannot cover it yet'}`] };
    }) };
  }
  // Treasury-assisted path: the blocked actor's next task is the (suggested) funding request — the
  // Treasury still decides. When the Governor no longer blocks, the request task is complete.
  {
    const graph = contract.taskGraph.slice();
    fundingIntents.filter(f => f.governorReason && f.treasuryCanCover).forEach(f => {
      const parent = graph.find(t => t.id === f.taskId);
      const id = `task_fund_${f.taskId}`;
      if (!parent || graph.some(t => t.id === id) || graph.length >= TEAM_OS_LIMITS.tasks + 2) return;
      graph.push({ id, objectiveId: parent.objectiveId, type: 'request_treasury', label: `Request ${tosMoney(f.gap)} Treasury funding for ${parent.label}`, assignedActorIds: [f.actorId], status: 'ready', priority: parent.priority, dependencies: [], blockers: [], fallbackTaskIds: [], deadlineTurn: inputs.turn + 1, resourceRequirement: 0, completionPredicate: 'the Treasury resolves the funding request', actionHints: ['Treasury funding request'], createdTurn: inputs.turn, updatedTurn: inputs.turn, confidence: 0.7, regionId: parent.regionId, amount: f.gap });
    });
    const stillNeeded = new Set(fundingIntents.filter(f => f.governorReason && f.treasuryCanCover).map(f => `task_fund_${f.taskId}`));
    contract = { ...contract, taskGraph: graph.map(t => (t.id.startsWith('task_fund_') && !stillNeeded.has(t.id) && t.status !== 'completed' ? { ...t, status: 'completed' as const, blockers: [] } : t)) };
  }
  const resources = planTeamResources(inputs, contract.objectives, contract.constraints.reserveFloor);
  const readiness = computeTeamReadiness(inputs, contract.taskGraph, resources);
  const confidence = computeTeamPlanConfidence(inputs, contract.taskGraph);
  contract = { ...contract, confidence: confidence.value, resourcePolicy: { ...contract.resourcePolicy, envelopes: resources.envelopes } };
  const conflicts = decision.replan ? composed.conflicts : prev.conflicts;
  const health = computeTeamPlanHealth(contract, readiness, conflicts, proposals, inputs);
  const snapshot = teamSituationFromContract(inputs, contract, resources, confidence.value);
  const roleSince = { ...prev.roleSince };
  contract.roles.forEach(r => { const b = prevContract?.roles.find(x => x.actorId === r.actorId); if (!b || b.primaryRole !== r.primaryRole) roleSince[r.actorId] = inputs.turn; });
  // Progress feedback with significance thresholds (no spam).
  const feedback: string[] = [];
  if (prevContract) {
    contract.taskGraph.forEach(t => { const b = prevContract.taskGraph.find(x => x.id === t.id); if (b && b.status !== 'completed' && t.status === 'completed') feedback.push(`Completed: ${t.label}.`); });
    cont.fired.forEach(c => feedback.push(`Contingency triggered: ${c.label}.`));
    cont.resolved.forEach(c => feedback.push(`Contingency resolved: ${c.label}.`));
    const prevReadiness = prevResources ? computeTeamReadiness(inputs, prevContract.taskGraph, prevResources) : null;
    if (prevReadiness && Math.abs(prevReadiness.overall - readiness.overall) >= 0.1) feedback.push(`Team readiness ${Math.round(prevReadiness.overall * 100)}% → ${Math.round(readiness.overall * 100)}%.`);
  }
  const state: TeamOSTeamState = {
    contract,
    conflicts: conflicts.slice(0, TEAM_OS_LIMITS.conflicts),
    proposals: proposals.slice(0, TEAM_OS_LIMITS.proposals),
    revisions: revisionRecord ? [...prev.revisions, revisionRecord].slice(-TEAM_OS_LIMITS.revisions) : prev.revisions,
    lastReplanTurn: decision.replan ? inputs.turn : prev.lastReplanTurn,
    lastSignificance: decision.replan || !prev.lastSignificance ? JSON.stringify(snapshot) : prev.lastSignificance,
    roleSince,
    feedback: Array.from(new Set([...feedback, ...prev.feedback])).slice(0, TEAM_OS_LIMITS.feedback)
  };
  return { state, snapshot, resources, readiness, confidence, health, timeline: buildTeamTimeline(contract, inputs), graphIssues: composed.graphIssues, replan: { ...decision, triggers }, fired: cont.fired, resolved: cont.resolved, fundingIntents };
}

// ---- Strategic Command integration (B39) ----------------------------------------------------

/**
 * The actor's goal from the Team Strategy Contract, as a canonical TeamGoal for generateTeamDirective.
 * Returns null (→ Strategic Command's own chooseTeamObjective, unchanged) unless a strategy was
 * explicitly applied by the player, team authority is Strategic Delegation / Autonomous, or the team is
 * AI-run (enemy / AI-only) with its own Team OS. Live constraints apply: spend-locked actors never get
 * spending tasks and deprioritised regions never get expansion goals.
 */
export function teamOsGoalForActor(osState: TeamOperatingSystemState | null | undefined, teamId: string, actorId: string, settings: { teamIntelligenceOsEnabled?: boolean; teamOsAuthorityLevel?: string; teamOsEnemyEnabled?: boolean } | null | undefined, options?: { aiTeam?: boolean }): TeamGoal | null {
  if (!settings || settings.teamIntelligenceOsEnabled === false) return null;
  if (options?.aiTeam && settings.teamOsEnemyEnabled === false) return null;
  const contract = osState?.byTeam?.[teamId]?.contract;
  if (!contract || contract.status !== 'active' || contract.teamId !== teamId) return null;
  const delegated = Boolean(options?.aiTeam) || settings.teamOsAuthorityLevel === 'delegated' || settings.teamOsAuthorityLevel === 'autonomous';
  if (contract.source !== 'player_command' && !delegated) return null;
  const task = teamOsActiveTaskForActor(contract, actorId);
  if (!task) return null;
  const kind: TeamGoal['kind'] = task.type === 'defend_region' || task.type === 'take_region' || task.type === 'reach_region' ? 'control' : task.type === 'recover' ? 'recovery' : task.type === 'support_actor' ? 'support' : task.type === 'complete_contract' ? 'netWorth' : 'money';
  const objective = contract.objectives.find(o => o.id === task.objectiveId);
  const importance = task.priority <= 1 ? 'critical' : task.priority === 2 ? 'high' : task.priority <= 3 ? 'normal' : 'low';
  const contingency = contract.contingencies.find(c => c.status === 'triggered' && c.effects.some(e => e.kind === 'assign_support' && e.actorId === actorId && e.regionId === task.regionId));
  const reason = [
    `Team Strategy task “${task.label}” (${importance}${objective ? `; objective: ${objective.description}` : ''})`,
    task.resourceRequirement > 0 ? `needs ${tosMoney(task.resourceRequirement)}${contract.constraints.reserveFloor ? ` while keeping the ${tosMoney(contract.constraints.reserveFloor)} team reserve` : ''}` : '',
    contingency ? `contingency active: ${contingency.label}` : '',
    `mission: ${contract.mission.label}`
  ].filter(Boolean).join('; ') + '.';
  return { id: `teamos_${task.id}`, kind, description: task.label, priority: Math.max(1, 6 - task.priority), status: 'active', ownerActorId: actorId, targetRegion: task.regionId, reason };
}

/** The task Strategic Command should use for this AI actor right now (live constraints applied). */
export function teamOsActiveTaskForActor(contract: TeamStrategyContract, actorId: string): TeamTaskNode | null {
  const locked = contract.constraints.spendLockedActorIds.includes(actorId);
  const deprioritized = new Set(contract.constraints.deprioritizedRegions);
  const pausedObjectives = new Set(contract.objectives.filter(o => o.status === 'paused').map(o => o.id));
  return contract.taskGraph
    .filter(t => t.assignedActorIds.includes(actorId) && !t.humanStatus && ['ready', 'active', 'blocked'].includes(t.status) && t.type !== 'monitor_rival' && t.type !== 'preserve_reserve')
    .filter(t => !pausedObjectives.has(t.objectiveId))
    .filter(t => !(locked && t.resourceRequirement > 0))
    .filter(t => !(t.regionId && deprioritized.has(t.regionId) && (t.type === 'take_region' || t.type === 'reach_region')))
    // Ready work first, then priority: a blocked task never starves a ready one (no repeated impossible directive).
    .sort((a, b) => Number(a.status === 'blocked') - Number(b.status === 'blocked') || a.priority - b.priority || a.id.localeCompare(b.id))[0] || null;
}

/** A live Strategic Command directive built from an older Team OS task must be replaced (never stale). */
export function shouldSupersedeTeamOsDirective(directive: { teamOsTaskId?: string | null; status?: string }, goal: TeamGoal | null): boolean {
  if (!directive.teamOsTaskId) return false;
  return !goal || goal.id !== `teamos_${directive.teamOsTaskId}`;
}

export function teamOsTaskIdFromGoal(goal: TeamGoal | null | undefined): string | null {
  return goal && goal.id.startsWith('teamos_') ? goal.id.slice('teamos_'.length) : null;
}

// ---- Live persistence: meaningful signatures, loop-safe commits ---------------------------------

/**
 * Compact deterministic signature of the strategically meaningful Team OS state. Cash is bucketed
 * ($500) so small balance moves never cause a write; UI renders never change it.
 */
export function teamOsStateSignature(state: TeamOSTeamState | null | undefined): string {
  if (!state?.contract) return 'none';
  const c = state.contract;
  return teamOsHash([
    c.id, c.revision, c.status, c.source, c.mission.label, c.constraints.reserveFloor ?? '', c.constraints.spendLockedActorIds.join('+'), c.constraints.deprioritizedRegions.join('+'),
    c.objectives.map(o => `${o.id}:${o.status}:${o.priority}:${Math.round(o.progress * 10)}`).join(','),
    c.taskGraph.map(t => `${t.id}:${t.status}:${t.assignedActorIds.join('+')}:${t.priority}:${t.blockers.length}`).join(','),
    c.roles.map(r => `${r.actorId}:${r.primaryRole}:${r.responsibility}`).join(','),
    c.contingencies.map(x => `${x.id}:${x.status}`).join(','),
    state.proposals.map(p => `${p.id}:${p.status}`).join(','),
    c.resourcePolicy.envelopes.map(e => `${e.category}:${Math.round(e.allocated / 500)}:${Math.round(e.target / 500)}`).join(','),
    state.conflicts.map(x => `${x.type}:${x.status}`).join(','),
    state.revisions.length, state.lastReplanTurn ?? ''
  ].join('|'));
}

export const TEAM_OS_MAX_COMMITS_PER_TURN = 12;

export interface TeamOsPersistenceDecision { commit: boolean; signature: string; reason: string }

/**
 * Loop-safe persistence: commit only when the evaluated state differs meaningfully from what is stored
 * AND from what was just committed (the commit's own re-render re-evaluates to the same signature and
 * stops). A per-turn budget is a last-resort guard against any oscillation.
 */
export function decideTeamOsPersistence(stored: TeamOSTeamState | null | undefined, evaluated: TeamOSTeamState, lastCommittedSignature: string | null, commitsThisTurn: number): TeamOsPersistenceDecision {
  const signature = teamOsStateSignature(evaluated);
  if (signature === teamOsStateSignature(stored)) return { commit: false, signature, reason: 'no meaningful change' };
  if (signature === lastCommittedSignature) return { commit: false, signature, reason: 'already committed — waiting for the stored state' };
  if (commitsThisTurn >= TEAM_OS_MAX_COMMITS_PER_TURN) return { commit: false, signature, reason: 'persistence budget reached this turn (loop guard)' };
  const s = stored?.contract;
  const e = evaluated.contract!;
  const reason = !s ? 'strategy created'
    : e.revision !== s.revision ? `strategy revision ${s.revision} → ${e.revision}`
    : e.contingencies.some(c => c.status !== s.contingencies.find(x => x.id === c.id)?.status) ? 'contingency state changed'
    : e.taskGraph.some(t => t.status !== s.taskGraph.find(x => x.id === t.id)?.status) ? 'task status refresh'
    : e.roles.some(r => r.primaryRole !== s.roles.find(x => x.actorId === r.actorId)?.primaryRole) ? 'role change'
    : 'status refresh (progress / resources / proposals)';
  return { commit: true, signature, reason };
}

/** Runtime diagnostics for the LAB inspector (never saved; per team). */
export interface TeamOsRuntimeDiagnostics {
  byTeam: Record<string, { evaluationReason: string | null; signature: string | null; persistence: string | null; replanTrigger: string | null; contingencyTrigger: string | null; directive: string | null; updatedAt: number }>;
}

export function createTeamOsRuntimeDiagnostics(): TeamOsRuntimeDiagnostics { return { byTeam: {} }; }

export function recordTeamOsDiagnostics(diag: TeamOsRuntimeDiagnostics, teamId: string, patch: Partial<{ evaluationReason: string; signature: string; persistence: string; replanTrigger: string; contingencyTrigger: string; directive: string }>): void {
  const cur = diag.byTeam[teamId] || { evaluationReason: null, signature: null, persistence: null, replanTrigger: null, contingencyTrigger: null, directive: null, updatedAt: 0 };
  diag.byTeam[teamId] = { ...cur, ...patch, updatedAt: cur.updatedAt + 1 };
}

/** Difficulty changes planning QUALITY (depth, contingencies, replan sensitivity) — never information. */
export function teamOsPlanningDepthFor(difficulty: string | null | undefined): 'basic' | 'standard' | 'deep' {
  const d = String(difficulty || '').toLowerCase();
  if (/easy|casual|beginner|relaxed/.test(d)) return 'basic';
  if (/hard|expert|elite|competitive|brutal/.test(d)) return 'deep';
  return 'standard';
}

/** Meaningful Team OS changes for the Activity Ledger (never identical recomputations). */
export function teamOsLedgerEvents(prev: TeamOSTeamState | null | undefined, next: TeamOSTeamState): Array<{ kind: string; summary: string }> {
  const out: Array<{ kind: string; summary: string }> = [];
  const p = prev?.contract || null;
  const n = next.contract;
  if (!n) return out;
  next.revisions.slice(prev ? prev.revisions.length : 0).forEach(r => out.push({
    kind: r.kind === 'created' ? 'strategy_created' : r.kind === 'player_override' ? 'strategy_overridden' : r.kind === 'contingency_triggered' ? 'contingency_revision' : r.kind === 'governance_decision' ? 'governance_changed_strategy' : 'major_replan',
    summary: `Team Strategy rev ${r.revision} (${r.kind.replace(/_/g, ' ')}): ${r.trigger}`
  }));
  if (!p) return out.slice(0, 8);
  n.objectives.forEach(o => {
    const b = p.objectives.find(x => x.id === o.id);
    if (b && b.status !== 'completed' && o.status === 'completed') out.push({ kind: 'objective_completed', summary: `Objective completed: ${o.description}` });
    if (b && b.status !== 'failed' && o.status === 'failed') out.push({ kind: 'objective_failed', summary: `Objective failed: ${o.description}` });
  });
  n.roles.forEach(r => { const b = p.roles.find(x => x.actorId === r.actorId); if (b && b.primaryRole !== r.primaryRole) out.push({ kind: 'role_changed', summary: `${r.actorId}: ${b.primaryRole} → ${r.primaryRole} (${r.reason})` }); });
  n.contingencies.forEach(c => {
    const b = p.contingencies.find(x => x.id === c.id);
    if (c.status === 'triggered' && b?.status !== 'triggered') out.push({ kind: 'contingency_activated', summary: `Contingency activated: ${c.label}` });
    if (c.status === 'resolved' && b?.status === 'triggered') out.push({ kind: 'contingency_resolved', summary: `Contingency resolved: ${c.label}` });
  });
  const resourceConflict = (s: TeamOSTeamState | null | undefined) => (s?.conflicts || []).filter(x => x.type === 'objective_vs_objective' || x.type === 'resource_collision' || x.type === 'treasury_vs_objective').map(x => x.type);
  const before = resourceConflict(prev); const after = resourceConflict(next);
  after.filter(t => !before.includes(t)).forEach(t => out.push({ kind: 'resource_conflict_created', summary: `Resource conflict: ${t.replace(/_/g, ' ')}` }));
  before.filter(t => !after.includes(t)).forEach(t => out.push({ kind: 'resource_conflict_resolved', summary: `Resource conflict resolved: ${t.replace(/_/g, ' ')}` }));
  next.proposals.forEach(pr => { const b = prev?.proposals.find(x => x.id === pr.id); if (b && b.status === 'open' && (pr.status === 'accepted' || pr.status === 'rejected')) out.push({ kind: `proposal_${pr.status}`, summary: `Team proposal ${pr.status}: ${pr.reason}` }); });
  const done = (c: TeamStrategyContract | null) => Boolean(c && c.objectives.length && c.objectives.every(o => o.status === 'completed' || o.type === 'preserve_reserve'));
  if (done(n) && !done(p)) out.push({ kind: 'strategy_completed', summary: `Team strategy completed: ${n.mission.label}` });
  return out.slice(0, 8);
}

// ---- Strategic spend context (Economy Governor / Treasury integration) --------------------------

export interface TeamStrategicSpendContext {
  teamId: string;
  contractId: string;
  contractRevision: number;
  mission: string;
  objectiveId: string | null;
  taskId: string | null;
  taskLabel: string | null;
  taskPriority: number | null;
  category: string;
  missionImportance: 'critical' | 'high' | 'normal' | 'low' | 'none';
  resourceEnvelope: TeamEnvelopeCategory | null;
  resourceEnvelopeAllocated: number;
  resourceEnvelopeTarget: number;
  strategyReserveFloor: number;
  actorSpendLocked: boolean;
  deprioritizedRegion: boolean;
  isMissionCritical: boolean;
  isContingencyResponse: boolean;
  lowerPriorityAllocations: Array<{ category: TeamEnvelopeCategory; allocated: number }>;
  reason: string;
}

const TEAM_OS_SPEND_TASKS: Record<string, TeamTaskType[]> = {
  region_deposit: ['defend_region', 'take_region', 'support_actor'],
  travel: ['reach_region', 'support_actor'],
  investment: ['generate_cash', 'complete_contract'],
  equipment: ['generate_cash'],
  support: ['support_actor']
};

/** Derived (never stored) context: why is this actor spending, under the active Team Strategy? */
export function buildTeamStrategicSpendContext(osState: TeamOperatingSystemState | null | undefined, teamId: string, actorId: string, category: string, regionId?: string | null): TeamStrategicSpendContext | null {
  const contract = osState?.byTeam?.[teamId]?.contract;
  if (!contract || contract.status !== 'active') return null;
  const types = TEAM_OS_SPEND_TASKS[category] || [];
  const task = contract.taskGraph
    .filter(t => t.assignedActorIds.includes(actorId) && types.includes(t.type) && !['completed', 'cancelled', 'superseded'].includes(t.status) && (!regionId || !t.regionId || t.regionId === regionId))
    .sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id))[0] || null;
  const envCat: TeamEnvelopeCategory | null = task ? (task.type === 'take_region' || task.type === 'reach_region' ? 'expansion' : task.type === 'defend_region' || task.type === 'support_actor' ? 'defense' : task.type === 'complete_contract' ? 'contracts' : 'economy') : null;
  const env = envCat ? contract.resourcePolicy.envelopes.find(e => e.category === envCat) || null : null;
  const importance: TeamStrategicSpendContext['missionImportance'] = !task ? 'none' : task.priority <= 1 ? 'critical' : task.priority === 2 ? 'high' : task.priority <= 3 ? 'normal' : 'low';
  const contingency = task ? contract.contingencies.some(c => c.status === 'triggered' && c.effects.some(e => (e.kind === 'assign_support' && e.actorId === actorId) || (e.kind === 'raise_region_priority' && e.regionId === task.regionId))) : false;
  const locked = contract.constraints.spendLockedActorIds.includes(actorId);
  const deprioritized = Boolean(regionId && contract.constraints.deprioritizedRegions.includes(regionId));
  return {
    teamId, contractId: contract.id, contractRevision: contract.revision, mission: contract.mission.label,
    objectiveId: task?.objectiveId || null, taskId: task?.id || null, taskLabel: task?.label || null, taskPriority: task?.priority ?? null, category,
    missionImportance: importance,
    resourceEnvelope: envCat, resourceEnvelopeAllocated: env?.allocated || 0, resourceEnvelopeTarget: env?.target || 0,
    strategyReserveFloor: contract.constraints.reserveFloor || 0,
    actorSpendLocked: locked, deprioritizedRegion: deprioritized,
    isMissionCritical: importance === 'critical', isContingencyResponse: contingency,
    lowerPriorityAllocations: contract.resourcePolicy.envelopes.filter(e => env && e.priority > env.priority && e.allocated > 0 && !e.hardFloor).map(e => ({ category: e.category, allocated: e.allocated })),
    reason: task ? `${task.label} (${importance}) for “${contract.mission.label}”` : locked ? 'the player locked this actor’s discretionary spending' : deprioritized ? `${regionId} is deprioritised by the team strategy` : 'not part of the team strategy'
  };
}

export interface TeamStrategyAwareRuling { approved: boolean; reason: string; phase?: string; strategyNote: string | null; alternatives: string[]; strategy: TeamStrategicSpendContext | null }

/**
 * Decorate a canonical Economy Governor ruling with Team Strategy context. The approval is NEVER
 * changed here — a block stays a block; the strategy only adds purpose and legitimate alternatives.
 */
export function annotateGovernorRulingWithStrategy(ruling: { approved: boolean; reason: string; phase?: string }, ctx: TeamStrategicSpendContext | null, amount: number, treasuryFree: number | null): TeamStrategyAwareRuling {
  if (!ctx || !ctx.taskId) return { ...ruling, strategyNote: null, alternatives: [], strategy: ctx };
  const note = `Team Strategy: ${ctx.reason}${ctx.resourceEnvelope ? `; ${ctx.resourceEnvelope} envelope ${tosMoney(ctx.resourceEnvelopeAllocated)} of ${tosMoney(ctx.resourceEnvelopeTarget)}` : ''}${ctx.strategyReserveFloor ? `; team reserve ${tosMoney(ctx.strategyReserveFloor)}` : ''}.`;
  const alternatives: string[] = [];
  if (!ruling.approved) {
    if (treasuryFree && treasuryFree > 0 && ctx.missionImportance !== 'low') alternatives.push(`Request ${tosMoney(Math.min(treasuryFree, amount))} from the Treasury for “${ctx.taskLabel}” (the Treasury decides)`);
    alternatives.push('Reduce the amount to what the Governor allows');
    if (ctx.lowerPriorityAllocations[0]) alternatives.push(`Delay the ${ctx.lowerPriorityAllocations[0].category} allocation (${tosMoney(ctx.lowerPriorityAllocations[0].allocated)})`);
    alternatives.push('Wait for income, or let another teammate take the task');
  }
  return { approved: ruling.approved, reason: ruling.approved ? ruling.reason : `${ruling.reason} ${note}`, phase: ruling.phase, strategyNote: note, alternatives, strategy: ctx };
}

/** Live scoring context for AI decisions: strategy constraints make actions strategically unavailable. */
export function teamStrategicSpendBias(ctx: TeamStrategicSpendContext | null, amount: number, teamFreeCash: number | null): { bias: number; reason: string | null } {
  if (!ctx) return { bias: 0, reason: null };
  if (ctx.actorSpendLocked && !ctx.isContingencyResponse) return { bias: -250, reason: 'spending locked by the team strategy' };
  if (ctx.deprioritizedRegion && !ctx.taskId) return { bias: -150, reason: 'region deprioritised by the team strategy' };
  if (ctx.strategyReserveFloor && teamFreeCash !== null && teamFreeCash - amount < ctx.strategyReserveFloor && !ctx.isContingencyResponse) return { bias: -200, reason: `would break the ${tosMoney(ctx.strategyReserveFloor)} team reserve` };
  if (ctx.taskId) return { bias: ctx.missionImportance === 'critical' ? 60 : ctx.missionImportance === 'high' ? 40 : ctx.missionImportance === 'normal' ? 20 : 5, reason: `team strategy task: ${ctx.taskLabel}` };
  return { bias: 0, reason: null };
}

export interface TeamFundingIntent {
  taskId: string;
  actorId: string;
  purpose: string;
  objective: string;
  priority: 'critical' | 'high' | 'normal' | 'low';
  required: number;
  actorSafe: number;
  gap: number;
  treasuryCanCover: boolean;
  governorReason: string | null;
}

/**
 * Strategic funding intents: where an AI actor cannot safely fund its task (Economy Governor ruling on
 * real balances), the gap becomes a SUGGESTED Treasury request. Nothing is requested automatically.
 */
export function buildTeamFundingIntents(contract: TeamStrategyContract | null, inputs: TeamOSInputs): TeamFundingIntent[] {
  if (!contract) return [];
  const treasuryFree = inputs.treasury ? Math.max(0, inputs.treasury.balance - inputs.treasury.reserve) : 0;
  const out: TeamFundingIntent[] = [];
  contract.taskGraph.filter(t => t.resourceRequirement > 0 && ['ready', 'active', 'blocked'].includes(t.status)).slice(0, 6).forEach(t => {
    const actor = inputs.actors.find(a => a.id === t.assignedActorIds[0]);
    if (!actor || actor.isHuman) return;
    const cat = t.type === 'reach_region' ? 'travel' : 'region_deposit';
    const spendable = Math.max(0, actor.money - actor.protectedCash);
    let safe = Math.min(spendable, t.resourceRequirement);
    let governorReason: string | null = null;
    if (inputs.governorCheck) {
      const full = inputs.governorCheck(actor.id, cat, t.resourceRequirement);
      if (!full.approved) {
        governorReason = full.reason;
        // Largest amount the canonical Governor allows (bounded bisection — the Governor decides).
        let lo = 0; let hi = safe;
        for (let i = 0; i < 10 && hi - lo > 50; i++) { const mid = Math.floor((lo + hi) / 2); if (inputs.governorCheck(actor.id, cat, mid).approved) lo = mid; else hi = mid; }
        safe = lo;
      }
    }
    const gap = Math.max(0, t.resourceRequirement - safe);
    if (gap <= 0) return;
    const objective = contract.objectives.find(o => o.id === t.objectiveId);
    out.push({ taskId: t.id, actorId: actor.id, purpose: t.label, objective: objective?.description || '', priority: t.priority <= 1 ? 'critical' : t.priority === 2 ? 'high' : t.priority <= 3 ? 'normal' : 'low', required: t.resourceRequirement, actorSafe: safe, gap, treasuryCanCover: treasuryFree >= gap, governorReason });
  });
  return out;
}

// ---- Plan negotiation (B31–B33) --------------------------------------------------------------

/** Accept / reject an AI teammate proposal. Acceptance rewrites the player's intent; nothing executes. */
export function resolveTeamProposal(state: TeamOSTeamState, proposalId: string, accept: boolean): { state: TeamOSTeamState; command: TeamCommandIntent | null } {
  const p = state.proposals.find(x => x.id === proposalId);
  if (!p || p.status !== 'open') return { state, command: null };
  const proposals = state.proposals.map(x => (x.id === proposalId ? { ...x, status: accept ? 'accepted' as const : 'rejected' as const } : x));
  if (!accept) return { state: { ...state, proposals }, command: null };
  const base: TeamCommandIntent = state.contract?.commandIntent || { responsibilities: [], reserveFloor: state.contract?.constraints.reserveFloor ?? null, contingencies: [], priorities: [], deprioritizedRegions: [], spendLocks: [], missionHint: null, swap: false, evidence: [] };
  let responsibilities = [...base.responsibilities];
  p.roleChanges.forEach(rc => {
    const actorKey = rc.actorId;
    responsibilities = responsibilities.filter(r => r.actorId !== actorKey && !(r.actorId === 'player' && rc.to === 'recovery' && actorKey !== 'player' && false));
    const region = rc.responsibility.match(/\b([A-Z]{2,4})\b/)?.[1];
    responsibilities.push(rc.to === 'recovery' ? { actorId: actorKey, focus: 'recovery' } : rc.to === 'support' ? { actorId: actorKey, focus: 'support', regionId: region } : region ? { actorId: actorKey, focus: 'region', regionId: region } : { actorId: actorKey, focus: 'economy' });
  });
  return { state: { ...state, proposals }, command: { ...base, responsibilities, evidence: [`accepted proposal: ${p.reason}`] } };
}

// ---- Team What-If (B47–B48) -------------------------------------------------------------------

export interface TeamWhatIfResult {
  current: Record<string, string>;
  alternative: Record<string, string>;
  metrics: Array<{ metric: string; current: string; alternative: string; better: 'current' | 'alternative' | 'same' }>;
  verdict: string;
  alternativeCommand: TeamCommandIntent;
  uncertain: string[];
}

/** Analytic comparison of two responsibility sets on the same snapshot. Never mutates game state. */
export function simulateTeamStrategyAlternative(inputs: TeamOSInputs, current: TeamCommandIntent, alternative: TeamCommandIntent): TeamWhatIfResult {
  const evalOne = (cmd: TeamCommandIntent) => {
    const composed = composeTeamStrategyContract(inputs, cmd, null, 1, {});
    const readiness = computeTeamReadiness(inputs, composed.contract.taskGraph, composed.resources);
    const pausedObj = new Set(composed.contract.objectives.filter(o => o.status === 'paused').map(o => o.id));
    const live = composed.contract.taskGraph.filter(t => !pausedObj.has(t.objectiveId));
    const travel = live.filter(t => t.type === 'reach_region').reduce((s, t) => s + t.resourceRequirement, 0);
    const ap = live.filter(t => ['reach_region', 'defend_region', 'take_region'].includes(t.type)).length;
    const holds = composed.contract.taskGraph.filter(t => t.type === 'defend_region').map(t => {
      const who = inputs.actors.find(a => a.id === t.assignedActorIds[0]);
      return who ? `${t.regionId}: ${who.isHuman ? 'you' : who.name}${who.location === t.regionId ? ' (in place)' : ' (must travel)'}` : `${t.regionId}: unassigned`;
    });
    const expand = composed.contract.taskGraph.filter(t => t.type === 'take_region').map(t => { const who = inputs.actors.find(a => a.id === t.assignedActorIds[0]); return `${t.regionId}: ${who ? (who.isHuman ? 'you' : who.name) : 'unassigned'}${pausedObj.has(t.objectiveId) ? ' (paused)' : ''}`; });
    return { composed, readiness, travel, ap, holds, expand };
  };
  const a = evalOne(current);
  const b = evalOne(alternative);
  const cmp = (x: number, y: number, higherBetter = true): 'current' | 'alternative' | 'same' => (Math.abs(x - y) < 1e-6 ? 'same' : (x > y) === higherBetter ? 'current' : 'alternative');
  const metrics: TeamWhatIfResult['metrics'] = [
    { metric: 'Region security (positioning)', current: `${Math.round(a.readiness.positioning * 100)}%`, alternative: `${Math.round(b.readiness.positioning * 100)}%`, better: cmp(a.readiness.positioning, b.readiness.positioning) },
    { metric: 'Liquidity coverage', current: `${Math.round(a.readiness.resources * 100)}%`, alternative: `${Math.round(b.readiness.resources * 100)}%`, better: cmp(a.readiness.resources, b.readiness.resources) },
    { metric: 'Travel cost', current: tosMoney(a.travel), alternative: tosMoney(b.travel), better: cmp(a.travel, b.travel, false) },
    { metric: 'AP-consuming tasks', current: String(a.ap), alternative: String(b.ap), better: cmp(a.ap, b.ap, false) },
    { metric: 'Overall readiness', current: `${Math.round(a.readiness.overall * 100)}%`, alternative: `${Math.round(b.readiness.overall * 100)}%`, better: cmp(a.readiness.overall, b.readiness.overall) }
  ];
  const score = (side: 'current' | 'alternative') => metrics.filter(m => m.better === side).length;
  const verdict = score('alternative') > score('current') ? 'The alternative looks stronger on the measurable factors.' : score('current') > score('alternative') ? 'The current strategy looks stronger on the measurable factors.' : 'Both strategies are about even on the measurable factors.';
  return {
    current: { holds: a.holds.join('; ') || '—', expansion: a.expand.join('; ') || '—' },
    alternative: { holds: b.holds.join('; ') || '—', expansion: b.expand.join('; ') || '—' },
    metrics, verdict, alternativeCommand: alternative,
    uncertain: ['Rival moves are not predicted — only current observable pressure is used.', ...(inputs.fogOfWar ? ['Fog of war hides rival cash.'] : [])]
  };
}

// ---- Auditor integration (B41): operational checks only ---------------------------------------

export function auditTeamOperatingSystem(state: TeamOSTeamState | null | undefined, inputs: TeamOSInputs): Array<{ id: string; severity: 'info' | 'warning' | 'error'; message: string }> {
  const out: Array<{ id: string; severity: 'info' | 'warning' | 'error'; message: string }> = [];
  const c = state?.contract;
  if (!c) return out;
  const actorIds = inputs.actors.map(a => a.id);
  validateTeamTaskGraph(c.taskGraph, actorIds).forEach((m, i) => out.push({ id: `graph_${i}`, severity: m.startsWith('cycle') || m.startsWith('dangling') ? 'error' : 'warning', message: m }));
  c.objectives.filter(o => o.status === 'active' && !c.taskGraph.some(t => t.objectiveId === o.id)).forEach(o => out.push({ id: `orphan_obj_${o.id}`, severity: 'warning', message: `objective “${o.description}” has no viable task` }));
  c.taskGraph.filter(t => ['ready', 'waiting'].includes(t.status) && inputs.turn - t.createdTurn >= 12).forEach(t => out.push({ id: `stall_${t.id}`, severity: 'warning', message: `task “${t.label}” has not transitioned for ${inputs.turn - t.createdTurn} turns` }));
  const leads = new Map<string, string[]>();
  c.roles.filter(r => r.primaryRole === 'controller').forEach(r => { const key = r.responsibility; leads.set(key, [...(leads.get(key) || []), r.actorId]); });
  leads.forEach((ids, key) => { if (ids.length > 1) out.push({ id: `role_${key}`, severity: 'info', message: `several actors lead “${key}”` }); });
  if (c.contingencies.filter(x => x.status === 'triggered').length > 3) out.push({ id: 'contingency_loop', severity: 'warning', message: 'more than three contingencies triggered at once' });
  if (inputs.turn - c.updatedTurn > 10) out.push({ id: 'stale_strategy', severity: 'warning', message: `strategy revision not refreshed for ${inputs.turn - c.updatedTurn} turns` });
  c.resourcePolicy.envelopes.filter(e => e.forObjectiveIds.length && !e.forObjectiveIds.some(id => c.objectives.some(o => o.id === id))).forEach(e => out.push({ id: `orphan_env_${e.category}`, severity: 'warning', message: `the ${e.category} allocation belongs to no objective` }));
  return out;
}

// ---- Debrief (B55) -------------------------------------------------------------------------------

export function buildTeamDebrief(state: TeamOSTeamState | null | undefined): string[] {
  if (!state?.revisions.length) return ['No team strategy history was recorded this match.'];
  const r = state.revisions;
  const replans = r.filter(x => x.kind === 'replan').length;
  const cont = r.filter(x => x.kind === 'contingency_triggered');
  const roleChanges = r.flatMap(x => x.changes.filter(c => /→/.test(c) && !/priority/.test(c)));
  const treasuryBlocks = (state.conflicts || []).filter(c => c.type === 'treasury_vs_objective' || c.type === 'governor_vs_task').length;
  return [
    `The strategy was revised ${r.length} time(s): ${replans} replan(s), ${cont.length} contingency trigger(s), ${r.filter(x => x.kind === 'player_override').length} player change(s).`,
    ...(cont[0] ? [`First contingency: turn ${cont[0].turn} — ${cont[0].trigger}.`] : []),
    ...(roleChanges.length ? [`Role changes: ${roleChanges.slice(0, 4).join('; ')}.`] : ['Roles stayed stable.']),
    `Treasury / Governor conflicts in the latest plan: ${treasuryBlocks}.`,
    ...(r.length ? [`Latest revision (turn ${r[r.length - 1].turn}): ${r[r.length - 1].trigger}.`] : [])
  ];
}

// ---- Save/load sanitisation (B64) ---------------------------------------------------------------

export function sanitizeTeamOperatingSystemState(raw: unknown): TeamOperatingSystemState {
  const out: TeamOperatingSystemState = { version: 1, byTeam: {} };
  if (!raw || typeof raw !== 'object') return out;
  const byTeam = (raw as any).byTeam;
  if (!byTeam || typeof byTeam !== 'object') return out;
  Object.keys(byTeam).slice(0, 8).forEach(teamId => {
    const t = byTeam[teamId];
    if (!t || typeof t !== 'object') return;
    const c = t.contract;
    const contract: TeamStrategyContract | null = c && typeof c === 'object' && typeof c.id === 'string' && c.mission && Array.isArray(c.objectives) && Array.isArray(c.taskGraph)
      ? {
        ...c,
        objectives: c.objectives.slice(0, TEAM_OS_LIMITS.objectives),
        taskGraph: c.taskGraph.slice(0, TEAM_OS_LIMITS.tasks).map((x: any) => ({ ...x, dependencies: Array.isArray(x.dependencies) ? x.dependencies.slice(0, 6) : [], assignedActorIds: Array.isArray(x.assignedActorIds) ? x.assignedActorIds.slice(0, 4) : [], blockers: Array.isArray(x.blockers) ? x.blockers.slice(0, 4) : [], fallbackTaskIds: Array.isArray(x.fallbackTaskIds) ? x.fallbackTaskIds.slice(0, 4) : [] })),
        roles: Array.isArray(c.roles) ? c.roles.slice(0, 8) : [],
        contingencies: Array.isArray(c.contingencies) ? c.contingencies.slice(0, TEAM_OS_LIMITS.contingencies) : [],
        assignments: Array.isArray(c.assignments) ? c.assignments.slice(0, 8) : [],
        constraints: { reserveFloor: typeof c.constraints?.reserveFloor === 'number' ? c.constraints.reserveFloor : null, spendLockedActorIds: Array.isArray(c.constraints?.spendLockedActorIds) ? c.constraints.spendLockedActorIds : [], deprioritizedRegions: Array.isArray(c.constraints?.deprioritizedRegions) ? c.constraints.deprioritizedRegions : [] },
        resourcePolicy: { reserveFloor: typeof c.resourcePolicy?.reserveFloor === 'number' ? c.resourcePolicy.reserveFloor : null, envelopes: Array.isArray(c.resourcePolicy?.envelopes) ? c.resourcePolicy.envelopes.slice(0, 10) : [] },
        locks: { mission: Boolean(c.locks?.mission), roles: Array.isArray(c.locks?.roles) ? c.locks.roles : [], reserve: Boolean(c.locks?.reserve), regions: Array.isArray(c.locks?.regions) ? c.locks.regions : [] },
        revision: Math.max(0, Math.floor(Number(c.revision) || 0))
      }
      : null;
    out.byTeam[teamId] = {
      contract,
      conflicts: Array.isArray(t.conflicts) ? t.conflicts.slice(0, TEAM_OS_LIMITS.conflicts) : [],
      proposals: Array.isArray(t.proposals) ? t.proposals.slice(0, TEAM_OS_LIMITS.proposals) : [],
      revisions: Array.isArray(t.revisions) ? t.revisions.slice(-TEAM_OS_LIMITS.revisions) : [],
      lastReplanTurn: typeof t.lastReplanTurn === 'number' ? t.lastReplanTurn : null,
      lastSignificance: typeof t.lastSignificance === 'string' ? t.lastSignificance.slice(0, 20000) : null,
      roleSince: t.roleSince && typeof t.roleSince === 'object' ? t.roleSince : {},
      feedback: Array.isArray(t.feedback) ? t.feedback.slice(0, TEAM_OS_LIMITS.feedback).map(String) : []
    };
  });
  return out;
}

// ---- Natural-language team commands via GI 2.1 (B26–B28, B58–B61) ------------------------------

/**
 * Turn a GI 2.1 semantic frame into a structured team command. GI 2.1 does the language work
 * (typos, polarity, agents, bindings, quantities, conditions); this only maps meaning to team terms.
 * Returns null when the message is not a team command (questions and musings never are).
 */
export function parseTeamCommandFromFrame(frame: GISemanticFrame, world: GIWorld, ctx?: GIConversationContext | null, hypothetical = false): TeamCommandIntent | null {
  const text = frame.clauses.map(c => c.tokens.map(t => t.t).join(' ')).join(' | ');
  const mates = world.actors.filter(a => a.relation === 'teammate');
  if (!mates.length) return null;
  // Discussion / information is never a command ("why is Riley allowed to spend?", "maybe Riley shouldn't spend").
  const musing = /\b(maybe|perhaps|might|should he|should she|shouldn't|should not|why|what if|would it|do you think)\b/.test(text) && !/\b(i will|i'll|have|let|make|keep|switch|stop|tell)\b/.test(text.split('|')[0]);
  if (!hypothetical && musing && !/^(have|let|make|keep|switch|stop|tell)\b/.test(text)) return null;
  // Repair of a previous team command's reserve: "make that $15K".
  if (ctx?.lastTeamCommand && /^(make (that|it)|change (that|it) to|actually)\b/.test(text)) {
    const q = frame.quantities.find(x => x.unit === '$');
    if (q) return { ...ctx.lastTeamCommand, reserveFloor: resolveGIQuantityAmount(q, world), evidence: [`reserve → ${q.raw}`] };
  }
  const mateByToken = (t: GIToken) => (t.entity?.kind === 'actor' && mates.some(m => m.id === t.entity!.id) ? t.entity.id : /^(teammate|partner|ally|him|her|he|she)$/.test(t.t) ? (ctx?.lastTeamActorId && mates.some(m => m.id === ctx.lastTeamActorId) ? ctx.lastTeamActorId : mates[0].id) : null);
  const responsibilities: TeamResponsibility[] = [];
  const addResp = (r: TeamResponsibility) => { const i = responsibilities.findIndex(x => x.actorId === r.actorId && x.focus === r.focus && x.regionId === r.regionId); if (i < 0) responsibilities.push(r); };
  const economyWords = /^(money|cash|income|economy|earn|earns|earning|farm|farming|making|make|makes|economic|earner)$/;
  const regionFocusWords = /^(handle|handles|defend|defends|hold|holds|protect|protects|cover|covers|guard|secure|keep|regions|region|map|mine|stay|take|takes|expand|go|going|travel)$/;
  frame.clauses.forEach(c => {
    const toks = c.tokens.filter(t => !t.filler && t.kind !== 'punct');
    const ct = c.tokens.filter(t => t.kind !== 'punct').map(t => t.t).join(' ');
    // Agent of this clause: explicit teammate token, "I/me/my", or possessive "NSW is mine / money is Riley's job".
    let agent: string | null = null;
    const mateTok = toks.find(t => mateByToken(t));
    if (/\b(i|me|my|mine|myself)\b/.test(ct) && !(mateTok && toks.indexOf(mateTok) < toks.findIndex(t => /^(i|me|my|mine)$/.test(t.t)) && /^(have|let|make|tell)/.test(ct))) agent = 'player';
    // "my teammate can handle money": the possessive belongs to the teammate, who is the subject.
    const mateIdx = mateTok ? toks.indexOf(mateTok) : -1;
    const possessiveSubject = mateIdx > 0 && /^(my|our)$/.test(toks[mateIdx - 1].t) && !toks.slice(0, mateIdx - 1).some(t => /^(i|me)$/.test(t.t));
    if (mateTok && (!agent || /^(have|let|make|tell|get|switch)\b/.test(ct) || mateIdx === 0 || possessiveSubject)) agent = mateByToken(mateTok)!;
    if (/\bwe both\b|\bboth of us\b/.test(ct)) agent = 'both';
    if (!agent) return;
    const region = toks.find(t => t.entity?.kind === 'region')?.entity?.id;
    const economy = toks.some(t => economyWords.test(t.t)) && !/\bspend(ing)?\b/.test(ct);
    const recovery = /\brecover(y|ing)?\b/.test(ct);
    const contracts = /\bcontracts?\b/.test(ct);
    const expansion = /\b(take|takes|expand|expansion|go after|push into)\b/.test(ct) && region;
    const who = agent === 'both' ? ['player', mates[0].id] : [agent];
    who.forEach(a => {
      if (recovery) { const until = frame.quantities.find(q => q.clause === c.index && q.unit === '$'); addResp({ actorId: a, focus: 'recovery', untilCash: until ? resolveGIQuantityAmount(until, world) : null }); return; }
      if (region && (toks.some(t => regionFocusWords.test(t.t)) || /\b(is|are) (mine|his|hers|yours)\b/.test(ct))) { addResp({ actorId: a, focus: expansion ? 'expansion' : 'region', regionId: region }); return; }
      if (/\bregions?\b|\bmap\b/.test(ct) && !region) { const held = world.player.location; addResp({ actorId: a, focus: 'region', regionId: world.regions[held] ? held : undefined }); return; }
      if (contracts) { addResp({ actorId: a, focus: 'contracts' }); return; }
      if (economy) { addResp({ actorId: a, focus: 'economy' }); return; }
      if (/\bstay here\b|\bstay put\b/.test(ct) && a === 'player') { addResp({ actorId: 'player', focus: 'region', regionId: world.player.location }); return; }
      // "I'll defend." with no region named → the region you're in (or the most exposed one you hold).
      if (/\b(defend|defending|hold|holding|protect|protecting|guard|cover)\b/.test(ct) && !region) {
        const here = world.regions[a === 'player' ? world.player.location : (world.actors.find(x => x.id === a)?.location || '')];
        // V11.1: the region at most risk first, then the cheapest to take (an older match: the cheapest, as before).
        const exposed = world.regions[v111WorldRegionRisks(world.olderMatch ? { ...world, rivalStakes: null } : world).find(x => world.regions[x.code].rivalCostToControl !== null)?.code || ''];
        const target = here?.controlledByPlayer ? here : exposed || here;
        if (target) addResp({ actorId: a, focus: 'region', regionId: target.code });
      }
    });
    // "money is Riley's job" — possessive agent after the focus word.
    if (/\b(job|thing|responsibility)\b/.test(ct) && economy && mateTok) addResp({ actorId: mateByToken(mateTok)!, focus: 'economy' });
  });
  // "Riley economy, me regions" shorthand (adjacent agent + focus pairs across a comma).
  const flat = frame.clauses.flatMap(c => c.tokens.filter(t => !t.filler && t.kind !== 'punct'));
  flat.forEach((t, i) => {
    const mateId = mateByToken(t);
    const nxt = flat[i + 1];
    if (mateId && nxt && economyWords.test(nxt.t)) addResp({ actorId: mateId, focus: 'economy' });
    if (/^(me|i)$/.test(t.t) && nxt && /^(regions?|defense|defend|map)$/.test(nxt.t)) addResp({ actorId: 'player', focus: 'region', regionId: responsibilities.find(r => r.actorId === 'player')?.regionId || (world.regions[world.player.location] ? world.player.location : undefined) });
  });
  // Reserve floor: "keep at least $8K safe/untouched", "don't let the team spend below $10K".
  const floorQ = frame.quantities.find(q => q.role === 'floor') || (/\b(spend below|go below|drop below|dip below)\b/.test(text) ? frame.quantities.find(q => q.unit === '$') : null);
  const reserveFloor = floorQ ? resolveGIQuantityAmount(floorQ, world) : null;
  // Contingencies: "if NSW gets really bad, have my teammate help me".
  const contingencies: TeamCommandIntent['contingencies'] = [];
  frame.clauses.forEach((c, i) => {
    if (c.marker !== 'if') return;
    const ct = c.tokens.map(t => t.t).join(' ');
    const region = c.tokens.find(t => t.entity?.kind === 'region')?.entity?.id || responsibilities.find(r => r.actorId === 'player' && r.regionId)?.regionId;
    const next = frame.clauses[i + 1] ? frame.clauses[i + 1].tokens.map(t => t.t).join(' ') : '';
    const helper = [...(frame.clauses[i + 1]?.tokens || []), ...c.tokens].map(mateByToken).find(Boolean) || mates[0].id;
    if (/\b(help|support|come|assist|back me up|cover)\b/.test(`${ct} ${next}`) || /\b(bad|critical|pushes|push|attack|pressure|worse)\b/.test(ct)) {
      contingencies.push({ trigger: /\b(bad|critical|worse|really|hard|dangerous|danger|risky|threatened|serious)\b/.test(ct) ? 'pressure_critical' : 'rival_contests', regionId: region, actorId: helper, supportRegionId: region });
    }
  });
  const priorities: TeamCommandIntent['priorities'] = [];
  const firstThen = text.match(/\bfocus (on )?(contracts?|expansion|defen[cs]e|economy|money)\b.*?\bthen\b.*?\b(contracts?|expansion|defen[cs]e|economy|money)\b/);
  if (firstThen) {
    const norm = (w: string): TeamCommandIntent['priorities'][number] => (/contract/.test(w) ? 'contracts' : /expan/.test(w) ? 'expansion' : /defen/.test(w) ? 'defense' : 'economy');
    priorities.push(norm(firstThen[2]), norm(firstThen[3]));
  } else {
    const single = text.match(/\b(?:focus (?:on )?|prioriti[sz]e )(contracts?|expansion|expanding|defen[cs]e|defending|economy|money)\b/);
    if (single) priorities.push(/contract/.test(single[1]) ? 'contracts' : /expan/.test(single[1]) ? 'expansion' : /defen/.test(single[1]) ? 'defense' : 'economy');
    else if (/\b(we|us|team) (all )?(defend|hold|protect) (our|the team'?s?) regions\b/.test(text)) priorities.push('defense');
  }
  // V11.1: the same reading as a strategy ("stay out of", "not X", "don't forget X" were missed or turned round here); a region named as a goal or allowed again comes back.
  const regionWords = (frame.strategic || []).filter(r => r.regionId);
  const setAside = (ctx?.lastTeamCommand || world.team?.state.contract?.commandIntent || null)?.deprioritizedRegions || [];
  const wantedAgain = setAside.filter(r => regionWords.some(x => x.regionId === r && x.kind !== 'deprioritize_region'));
  const deprioritizedRegions = Array.from(new Set(regionWords.filter(r => r.kind === 'deprioritize_region').map(r => r.regionId!)));
  const spendLocks = /\bstop\b.*\bspend/.test(text) ? flat.map(mateByToken).filter(Boolean) as string[] : [];
  const swap = /\b(swap|switch) (us|roles|our roles|them)\b/.test(text);
  // Swap the responsibilities in force: the last command, the applied intent, or the contract's own roles.
  const swapBase: TeamCommandIntent | null = ctx?.lastTeamCommand || world.team?.state.contract?.commandIntent || (() => {
    const c = world.team?.state.contract;
    if (!c) return null;
    const resp: TeamResponsibility[] = c.roles.map(r => {
      const task = c.taskGraph.find(t => r.taskIds.includes(t.id) && t.regionId && (t.type === 'defend_region' || t.type === 'take_region' || t.type === 'reach_region'));
      const actorId = world.team!.inputs.actors.find(a => a.id === r.actorId)?.isHuman ? 'player' : r.actorId;
      if (task?.regionId) return { actorId, focus: task.type === 'defend_region' ? 'region' as const : 'expansion' as const, regionId: task.regionId };
      return { actorId, focus: r.primaryRole === 'recovery' ? 'recovery' as const : 'economy' as const };
    });
    return resp.length ? { responsibilities: resp, reserveFloor: c.constraints.reserveFloor || null, contingencies: [], priorities: [], deprioritizedRegions: [], spendLocks: [], missionHint: null, swap: false, evidence: [] } : null;
  })();
  if (swap && swapBase && mates[0]) {
    const prev = swapBase;
    const mateId = mates[0].id;
    return { ...prev, responsibilities: prev.responsibilities.map(r => ({ ...r, actorId: r.actorId === 'player' ? mateId : r.actorId === mateId ? 'player' : r.actorId })), swap: true, evidence: ['swap us'] };
  }
  if (!responsibilities.length && reserveFloor === null && !contingencies.length && !priorities.length && !deprioritizedRegions.length && !wantedAgain.length && !spendLocks.length) return null;
  // A partial command refines the strategy in force: new responsibilities replace only the actors they
  // name; the reserve, contingencies and other assignments carry over ("Riley handles VIC", "make that $15K").
  const base = ctx?.lastTeamCommand || world.team?.state.contract?.commandIntent || null;
  const named = new Set(responsibilities.map(r => r.actorId));
  const merged = [...responsibilities, ...(base?.responsibilities || []).filter(r => !named.has(r.actorId))];
  return {
    responsibilities: merged,
    reserveFloor: reserveFloor ?? base?.reserveFloor ?? null,
    contingencies: contingencies.length ? contingencies : (base?.contingencies || []),
    priorities: priorities.length ? priorities : (base?.priorities || []),
    deprioritizedRegions: Array.from(new Set([...setAside.filter(r => !wantedAgain.includes(r)), ...deprioritizedRegions])),
    spendLocks: spendLocks.length ? spendLocks : (base?.spendLocks || []),
    missionHint: null,
    swap: false,
    evidence: frame.clauses.map(c => c.text).slice(0, 6)
  };
}

// ---- Compact view for Game Intelligence + the Mission Board --------------------------------------

export interface TeamOSView {
  enabled: boolean;
  teamId: string;
  authority: TeamOSAuthorityLevel;
  inputs: TeamOSInputs;
  state: TeamOSTeamState;
  evaluation: TeamOSEvaluation;
  audit: Array<{ id: string; severity: 'info' | 'warning' | 'error'; message: string }>;
}

export function buildTeamOSView(inputs: TeamOSInputs, stored: TeamOSTeamState | null | undefined, enabled = true): TeamOSView {
  const evaluation = evaluateTeamOperatingSystem(stored, inputs, null);
  return { enabled, teamId: inputs.teamId, authority: inputs.authority, inputs, state: evaluation.state, evaluation, audit: auditTeamOperatingSystem(evaluation.state, inputs) };
}

// ---- Team Mission Board (PLAY) + Team OS inspector (LAB) ----------------------------------------

const TEAM_OS_HEALTH_META: Record<TeamPlanHealth, { label: string; cls: string }> = {
  on_track: { label: 'On track', cls: 'bg-emerald-600 text-white' },
  at_risk: { label: 'At risk', cls: 'bg-amber-500 text-black' },
  blocked: { label: 'Blocked', cls: 'bg-red-600 text-white' },
  recovering: { label: 'Recovering', cls: 'bg-sky-600 text-white' },
  needs_decision: { label: 'Needs your decision', cls: 'bg-violet-600 text-white' },
  obsolete: { label: 'No plan yet', cls: 'bg-slate-500 text-white' },
  completed: { label: 'Completed', cls: 'bg-emerald-700 text-white' }
};

export interface TeamMissionBoardProps {
  view: TeamOSView;
  theme: V9Theme;
  onAsk: (query: string) => void;
  onButton: (button: GameIntelligenceButton) => void;
  onOpenLab: () => void;
}

/** PLAY-layer summary of the Team Strategy Contract. Information + buttons only; nothing executes here. */
export const TeamMissionBoard: React.FC<TeamMissionBoardProps> = ({ view, theme, onAsk, onButton, onOpenLab }) => {
  const [showPlan, setShowPlan] = React.useState(false);
  const c = view.state.contract;
  const ev = view.evaluation;
  const nameOf = (id: string) => { const a = view.inputs.actors.find(x => x.id === id); return a ? (a.isHuman ? 'You' : a.name) : id; };
  const health = TEAM_OS_HEALTH_META[ev.health.health];
  const threat = v111TeamRegionRisks(view.inputs)[0] || null;
  const opportunity = ev.snapshot.opportunities[0] || null;
  const openProposals = view.state.proposals.filter(p => p.status === 'open');
  const label = 'text-[11px] font-semibold uppercase tracking-wider opacity-70';
  if (!c) return null;
  return (
    <section aria-labelledby="team-mission-heading" data-testid="team-mission-board" className={`${theme.card} ${theme.border} border rounded-xl p-3 ${theme.shadow} space-y-2 text-sm`}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="team-mission-heading" className="font-bold">🧭 Team Mission: <span data-testid="team-mission-label">{c.mission.label}</span></h2>
        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${health.cls}`} title={ev.health.reason}>{health.label}</span>
        <span className="text-[11px] opacity-70">Authority: {TEAM_OS_AUTHORITY_META[view.authority].label} • Rev {c.revision}</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="col-span-2 min-w-0">
          <div className={label}>Strategy</div>
          <ul className="text-xs space-y-0.5">
            {c.objectives.filter(o => o.status !== 'completed').slice(0, 3).map(o => (
              <li key={o.id} className="truncate" title={o.reason}>{o.status === 'paused' ? '⏸ ' : o.status === 'blocked' ? '⛔ ' : '• '}{o.description}</li>
            ))}
          </ul>
        </div>
        <div className="col-span-2 min-w-0">
          <div className={label}>Roles</div>
          <ul className="text-xs space-y-0.5">
            {c.roles.slice(0, 4).map(r => (
              <li key={r.actorId} className="truncate" title={r.reason}><span className="font-semibold">{nameOf(r.actorId)}</span>: {r.primaryRole} — {r.responsibility}</li>
            ))}
          </ul>
        </div>
        <div>
          <div className={label}>Resources</div>
          <div className="font-bold">${Math.round(ev.resources.freeCash).toLocaleString('en-AU')} free</div>
          <div className="text-xs opacity-75">{ev.resources.protectedCash ? `$${Math.round(ev.resources.protectedCash).toLocaleString('en-AU')} protected • ` : ''}{c.constraints.reserveFloor ? `reserve $${Math.round(c.constraints.reserveFloor).toLocaleString('en-AU')}` : 'no reserve floor'}</div>
        </div>
        <div>
          <div className={label}>Threat</div>
          <div className="text-xs">{threat ? `${v111RegionRiskText(threat, threat.code)}.` : 'No held region under visible threat'}</div>
        </div>
        <div>
          <div className={label}>Opportunity</div>
          <div className="text-xs">{opportunity ? `${opportunity.code} for $${Math.round(opportunity.cost).toLocaleString('en-AU')}` : 'None affordable now'}</div>
        </div>
        <div>
          <div className={label}>Readiness</div>
          <div className="font-bold">{Math.round(ev.readiness.overall * 100)}% <span className="text-xs font-normal opacity-75">{ev.readiness.label}</span></div>
          <div className="text-xs opacity-75">Confidence: {ev.confidence.label}</div>
        </div>
      </div>
      {c.milestones[0] && <div className="text-xs"><span className="font-semibold">Next milestone:</span> {c.milestones[0]}</div>}
      {ev.timeline.length > 0 && (
        <ol className="text-xs space-y-0.5" aria-label="Team timeline">
          {ev.timeline.slice(0, showPlan ? 10 : 3).map((t, i) => (
            <li key={`${t.phase}_${i}`}><span className="font-mono font-bold">{t.phase}</span> — {t.who}: {t.what}</li>
          ))}
        </ol>
      )}
      {showPlan && (
        <div className="text-xs space-y-0.5" data-testid="team-mission-plan">
          <div className={label}>Task graph</div>
          {c.taskGraph.map(t => (
            <div key={t.id}>{t.status === 'completed' ? '✅' : t.status === 'blocked' ? '⛔' : t.status === 'waiting' ? '⏳' : '▶️'} {t.label} — {t.assignedActorIds.map(nameOf).join(' + ') || 'Team'} ({t.status}{t.blockers.length ? `: ${t.blockers[0]}` : ''}{t.humanStatus ? `, suggestion for you` : ''})</div>
          ))}
          {view.state.revisions.length > 0 && <div className="opacity-75">Last change (rev {view.state.revisions[view.state.revisions.length - 1].revision}): {view.state.revisions[view.state.revisions.length - 1].trigger}</div>}
        </div>
      )}
      {openProposals.map(p => (
        <div key={p.id} role="group" aria-label="Team proposal" className={`rounded-lg border ${theme.border} px-2 py-1.5 text-xs flex flex-wrap items-center gap-2`}>
          <span className="flex-1 min-w-[12rem]"><span className="font-semibold">{nameOf(p.proposerActorId) === 'team_os' ? 'Team AI' : nameOf(p.proposerActorId)} proposes:</span> {p.reason} ({p.proposedChanges.slice(0, 2).join('; ')})</span>
          <button type="button" className={`${theme.button} px-2 py-1 rounded font-semibold`} onClick={() => onButton({ id: `team_accept_${p.id}`, label: 'Accept', kind: 'team_proposal_accept', candidateId: p.id })}>Accept</button>
          <button type="button" className={`${theme.buttonSecondary} px-2 py-1 rounded`} onClick={() => onButton({ id: `team_reject_${p.id}`, label: 'Reject', kind: 'team_proposal_reject', candidateId: p.id })}>Reject</button>
          <button type="button" className={`${theme.buttonSecondary} px-2 py-1 rounded`} onClick={() => onAsk('What should we change?')}>Why?</button>
        </div>
      ))}
      {view.state.feedback.length > 0 && <div className="text-xs opacity-80">{view.state.feedback.slice(0, 2).join(' ')}</div>}
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={`${theme.button} px-2.5 py-1 rounded-lg text-xs font-semibold`} onClick={() => onAsk("How is our team plan going?")}>Ask Team Intelligence</button>
        <button type="button" className={`${theme.buttonSecondary} px-2.5 py-1 rounded-lg text-xs`} onClick={() => onAsk('What should we change?')}>Change Strategy</button>
        <button type="button" className={`${theme.buttonSecondary} px-2.5 py-1 rounded-lg text-xs`} aria-expanded={showPlan} onClick={() => setShowPlan(v => !v)}>{showPlan ? 'Hide Plan' : 'View Plan'}</button>
        <button type="button" className={`${theme.buttonSecondary} px-2.5 py-1 rounded-lg text-xs`} onClick={() => onAsk('What if we focus on defense?')}>What If?</button>
        <button type="button" className={`${theme.buttonSecondary} px-2.5 py-1 rounded-lg text-xs`} onClick={onOpenLab}>Advanced Team Systems</button>
      </div>
    </section>
  );
};

export interface TeamOSIntegrationStatus { system: string; connected: boolean; detail: string }

export interface TeamOSInspectorProps {
  view: TeamOSView | null;
  theme: V9Theme;
  enabled: boolean;
  isTeamMode: boolean;
  authority: TeamOSAuthorityLevel;
  onToggleEnabled: () => void;
  onSetAuthority: (level: TeamOSAuthorityLevel) => void;
  integrations?: TeamOSIntegrationStatus[];
  diagnostics?: TeamOsRuntimeDiagnostics['byTeam'][string] | null;
  enemyEnabled?: boolean;
  onToggleEnemy?: () => void;
  fullInspection?: boolean;
  onToggleFullInspection?: () => void;
  /** Only passed when Full Inspection is on (debug) — the enemy strategy is otherwise never shown. */
  enemyView?: TeamOSView | null;
  enemyDiagnostics?: TeamOsRuntimeDiagnostics['byTeam'][string] | null;
}

/** LAB diagnostics for the Team Operating System: canonical strategy vs live status vs constraints. */
export const TeamOSInspector: React.FC<TeamOSInspectorProps> = ({ view, theme, enabled, isTeamMode, authority, onToggleEnabled, onSetAuthority, integrations, diagnostics, enemyEnabled, onToggleEnemy, fullInspection, onToggleFullInspection, enemyView, enemyDiagnostics }) => {
  const h = 'font-semibold text-xs uppercase tracking-wider opacity-75 mt-3';
  const renderTeam = (v: TeamOSView, diag: TeamOSInspectorProps['diagnostics'], label: string) => {
    const c = v.state.contract;
    if (!c) return <div>No contract yet.</div>;
    const r = v.evaluation.resources;
    return (
      <div className="space-y-0.5" data-testid={`team-os-inspector-${label}`}>
        <div className={h}>Canonical strategy</div>
        <div>{c.id} • revision {c.revision} • {c.status} • source {c.source.replace(/_/g, ' ')} • mission “{c.mission.label}” ({c.mission.source.replace(/_/g, ' ')}) • authority {TEAM_OS_AUTHORITY_META[v.authority].label}</div>
        {c.objectives.map(o => <div key={o.id}>P{o.priority} / tier {o.tier} — {o.description} [{o.status}{o.pausedReason ? `: ${o.pausedReason}` : ''}] {Math.round(o.progress * 100)}%</div>)}
        <div className={h}>Live status</div>
        <div>Health: {v.evaluation.health.health.replace(/_/g, ' ')} — {v.evaluation.health.reason} • readiness {Math.round(v.evaluation.readiness.overall * 100)}% • confidence {v.evaluation.confidence.label}</div>
        <div>Threats: {v111TeamRegionRisks(v.inputs).map(t => v111RegionRiskText(t, t.code)).join('; ') || 'none'}</div>
        {c.taskGraph.map(t => <div key={t.id}>{t.id}: {t.label} → {t.assignedActorIds.join('+') || '—'} [{t.status}{t.humanStatus ? `, ${t.humanStatus}` : ''}] P{t.priority}{t.dependencies.length ? ` deps ${t.dependencies.join(',')}` : ''}{t.blockers.length ? ` — ${t.blockers.join('; ')}` : ''}</div>)}
        {v.evaluation.graphIssues.length > 0 && <div>Graph issues: {v.evaluation.graphIssues.join('; ')}</div>}
        <div className={h}>Constraints</div>
        <div>Reserve floor ${Math.round(c.constraints.reserveFloor || 0).toLocaleString('en-AU')} • spend locks {c.constraints.spendLockedActorIds.join(', ') || 'none'} • protected {c.protectedRegions.join(', ') || 'none'} • deprioritised {c.constraints.deprioritizedRegions.join(', ') || 'none'} • role locks {c.locks.roles.join(', ') || 'none'} • mission lock {String(c.locks.mission)}</div>
        <div className={h}>Resource policy (planning allocations over real balances)</div>
        <div>Free ${Math.round(r.freeCash).toLocaleString('en-AU')} • actor cash ${Math.round(r.actorCash).toLocaleString('en-AU')} • protected ${Math.round(r.protectedCash).toLocaleString('en-AU')} • Treasury ${Math.round(r.treasuryBalance).toLocaleString('en-AU')} (reserve ${Math.round(r.treasuryReserve).toLocaleString('en-AU')}) • shortfall ${Math.round(r.shortfall).toLocaleString('en-AU')}</div>
        {r.envelopes.map(e => <div key={e.category}>{e.category}: ${Math.round(e.allocated).toLocaleString('en-AU')} / ${Math.round(e.target).toLocaleString('en-AU')}{e.allocated < e.target ? ' (partial)' : ''}{e.hardFloor ? ' (hard floor)' : ''} • priority {e.priority}</div>)}
        {v.evaluation.fundingIntents.map(f => <div key={f.taskId}>Funding intent: {f.purpose} — needs ${Math.round(f.required).toLocaleString('en-AU')}, {f.actorId} can safely fund ${Math.round(f.actorSafe).toLocaleString('en-AU')}, gap ${Math.round(f.gap).toLocaleString('en-AU')} → {f.treasuryCanCover ? 'suggested Treasury request' : 'Treasury cannot cover yet'}{f.governorReason ? ` (Governor: ${f.governorReason})` : ''}</div>)}
        <div className={h}>Conflicts</div>
        {v.state.conflicts.length ? v.state.conflicts.map(x => <div key={x.id}>{x.type.replace(/_/g, ' ')} [{x.severity}, {x.status}] — {x.selectedResolution || 'unresolved'} ({x.reason}{x.winnerTier ? `; tier ${x.winnerTier} beats tier ${x.loserTier}` : ''})</div>) : <div>None</div>}
        <div className={h}>Contingencies</div>
        {c.contingencies.map(x => <div key={x.id}>{x.label} [{x.status}, {x.authority}, {x.source}]</div>)}
        <div className={h}>Revisions</div>
        {v.state.revisions.slice(-6).reverse().map(rv => <div key={`${rv.revision}_${rv.turn}_${rv.kind}`}>rev {rv.revision} (turn {rv.turn}, {rv.kind.replace(/_/g, ' ')}): {rv.trigger} — {rv.changes.slice(0, 3).join('; ')}</div>)}
        <div className={h}>Event debugging</div>
        <div>Last evaluation: {v.evaluation.replan.reason}{diag?.evaluationReason ? ` (last committed: ${diag.evaluationReason})` : ''}</div>
        <div>Last meaningful signature: {diag?.signature || teamOsStateSignature(v.state)}</div>
        <div>Last persistence: {diag?.persistence || '—'}</div>
        <div>Last replan trigger: {diag?.replanTrigger || v.state.revisions[v.state.revisions.length - 1]?.trigger || '—'}</div>
        <div>Last contingency trigger: {diag?.contingencyTrigger || '—'}</div>
        <div>Last Strategic Command directive from Team OS: {diag?.directive || '—'}</div>
        <div className={h}>Auditor findings (facts only)</div>
        {v.audit.length ? v.audit.map(a => <div key={a.id}>[{a.severity}] {a.message}</div>) : <div>No findings</div>}
      </div>
    );
  };
  return (
    <section aria-labelledby="team-os-inspector-heading" data-testid="team-os-inspector" className={`${theme.card} ${theme.border} border rounded-xl p-4 mt-4 space-y-1 text-xs`}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="team-os-inspector-heading" className="font-bold text-base">🧭 Team Intelligence 2.0 — Team Operating System</h2>
        <button type="button" className={`${enabled ? theme.button : theme.buttonSecondary} px-2.5 py-1 rounded text-xs font-semibold`} aria-pressed={enabled} onClick={onToggleEnabled}>{enabled ? 'ON' : 'OFF'}</button>
        <label className="flex items-center gap-1">Authority
          <select value={authority} onChange={e => onSetAuthority(e.target.value as TeamOSAuthorityLevel)} className={`${theme.border} border rounded px-1 py-0.5 bg-transparent`}>
            {(Object.keys(TEAM_OS_AUTHORITY_META) as TeamOSAuthorityLevel[]).map(k => <option key={k} value={k}>{TEAM_OS_AUTHORITY_META[k].label}</option>)}
          </select>
        </label>
        {onToggleEnemy && <button type="button" className={`${enemyEnabled ? theme.button : theme.buttonSecondary} px-2.5 py-1 rounded text-xs`} aria-pressed={Boolean(enemyEnabled)} onClick={onToggleEnemy}>Enemy Team OS: {enemyEnabled ? 'ON' : 'OFF'}</button>}
        {onToggleFullInspection && <button type="button" className={`${fullInspection ? theme.button : theme.buttonSecondary} px-2.5 py-1 rounded text-xs`} aria-pressed={Boolean(fullInspection)} onClick={onToggleFullInspection}>Full Inspection (debug): {fullInspection ? 'ON' : 'OFF'}</button>}
      </div>
      <p className="opacity-75">{TEAM_OS_AUTHORITY_META[authority].summary} Planning authority is not action authority: every action still runs through the canonical pipeline.</p>
      {!isTeamMode && <p className="opacity-75">Team OS is active in Team Mode matches only.</p>}
      <div className={h}>Priority framework (lower tier wins)</div>
      <ol className="list-decimal pl-5">{TEAM_OS_PRIORITY_FRAMEWORK.map(t => <li key={t.key}>{t.label}</li>)}</ol>
      {integrations && integrations.length > 0 && (
        <>
          <div className={h}>Integrations (live configuration)</div>
          {integrations.map(i => <div key={i.system}>{i.connected ? '🟢' : '⚪'} {i.system}: {i.connected ? 'connected' : 'not active'} — {i.detail}</div>)}
        </>
      )}
      {view && renderTeam(view, diagnostics || null, 'friendly')}
      {fullInspection && enemyView && (
        <>
          <div className="font-bold text-sm mt-4">Enemy team strategy (Full Inspection — debug only)</div>
          {renderTeam(enemyView, enemyDiagnostics || null, 'enemy')}
        </>
      )}
    </section>
  );
};


// ---- Team OS fixtures (deterministic) ----------------------------------------------------------


// ---- Team Intelligence 2.0 deterministic self-tests ---------------------------------------------


// ---- Team OS live-integration + multi-turn scenario tests (V8.6) --------------------------------


