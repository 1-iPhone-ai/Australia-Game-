// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type CurrentObjective } from '../data/types';
import { type GuardianDetectedRisk, type GuardianEvaluationContext } from '../rival/decision-systems';
import { extractActorState } from '../rival/governance';
import { makeRequirement } from '../assistants/guardian';
import { type GameIntelligenceAnswer, type GameIntelligenceButton, nextIntelligenceAnswerId, type V9Theme } from '../screens/play-experience';
import { getGILocationName, type GICondition, type GIConversationContext, type GISemanticFrame, type GIWorld, sanitizeTeamCommandIntent, teamName } from './game-intelligence-2';
import { parseTeamCommandFromFrame, type TeamCommandIntent, type TeamResponsibility } from './team-intelligence';
import { sanitizeMegaprojectsPersisted } from '../world/megaprojects';
import { buildSystemicRiskInputs, systemicLiquidityWarning } from '../world/resilience';
import { nationalPriorityGuardianWarning } from '../world/national-priorities';
import { economicGeographyGuardianWarning, type EconomicGeographyState, v108SectorForProject } from '../world/economic-geography';
import { type NationalStateCapacityState, stateCapacityGuardianWarning } from '../world/state-capacity';
import { type NationalPublicFinanceState, publicFinanceGuardianWarning } from '../world/public-finance';
import { householdGuardianWarning, type NationalHouseholdEconomyState } from '../world/households';
import { isSystemVisible } from './experience-modes';
import { v111AndList, v111NameList, v111OnlyHolding, v111RegionRiskText, v111SoonAtRisk, v111WorldRegionRisk } from '../data/foundations-v111';
// </imports>
// ============================================================================
// SECTION 20E: GAME INTELLIGENCE 3.0 — STRATEGIC COMMAND CENTER
// ----------------------------------------------------------------------------
// Persistent strategic intent ABOVE GI 2.1 (language), Team Intelligence 2.0 (team coordination) and
// the existing Strategic Command (AI actor directives). GI3 owns WHAT the player is trying to achieve
// over several turns; it compiles GI 2.1 frames (never raw text), derives progress only from canonical
// state, hands the team-relevant subset to the Team Operating System, and never executes actions or
// changes authority. Names are GI3-prefixed so nothing collides with Strategic Command.
// ============================================================================

export type GI3StrategyStatus = 'draft' | 'active' | 'paused' | 'achieved' | 'failed' | 'superseded' | 'abandoned';
export type GI3StrategySource = 'player_command' | 'player_goal' | 'team_plan' | 'scenario_objective' | 'campaign_objective' | 'inferred_from_explicit_goal' | 'imported';
export type GI3StrategyScope = 'personal' | 'team' | 'hybrid';
export type GI3GoalType = 'protect_region' | 'control_region' | 'reach_cash' | 'control_n_regions' | 'increase_net_worth' | 'complete_project' | 'focus_contracts' | 'eliminate_debt';
export type GI3GoalStatus = 'pending' | 'active' | 'completed' | 'maintained' | 'blocked' | 'failed' | 'removed';
export type GI3OnTrack = 'on_track' | 'ahead' | 'at_risk' | 'blocked' | 'recovering' | 'needs_decision' | 'completed' | 'failed';

export interface GI3StrategyGoal {
  id: string;
  type: GI3GoalType;
  label: string;
  order: number;
  role: 'primary' | 'secondary' | 'supporting';
  dependsOn: string[];
  regionId?: string;
  amount?: number;
  count?: number;
  projectId?: string;
  baseline?: number;
  owner: string;          // 'player' | 'team' | actor id
  status: GI3GoalStatus;
  locked: boolean;
  deadlineTurn: number | null;
  /** A protected region that was lost and must be won back; it returns to protection once retaken. */
  retake?: boolean;
}

export interface GI3StrategyMilestone {
  id: string;
  goalId: string;
  label: string;
  type: 'cash' | 'regions' | 'region_status' | 'project_funding' | 'contracts' | 'debt' | 'net_worth';
  target: number;
  current: number;
  unit: '$' | 'regions' | '%' | 'count' | 'status';
  status: 'pending' | 'reached';
  progress: number;
  completionCondition: string;
  deadlineTurn: number | null;
  confidence: 'high' | 'moderate' | 'low';
}

export interface GI3Constraints {
  loanPolicy: 'allowed' | 'avoid' | 'forbidden';
  minimumCashReserve: number | null;
  maximumSpendFraction: number | null;
  deprioritizedRegions: string[];
  droppedTopics: string[];
}

export interface GI3Contingency {
  id: string;
  label: string;
  trigger: { kind: 'region_critical' | 'region_lost' | 'cash_below'; regionId?: string; threshold?: number };
  effect: 'prioritize_protect' | 'pause_expansion';
  status: 'armed' | 'triggered' | 'resolved';
  source: 'player' | 'default';
}

export interface GI3Assumption {
  id: string;
  label: string;
  kind: 'region_stable' | 'no_new_debt' | 'income_available' | 'teammate_economy';
  regionId?: string;
  actorId?: string;
  confidence: 'low' | 'moderate' | 'high';
  status: 'holding' | 'violated';
}

export interface GI3StrategyLocks { mission: boolean; primaryGoal: boolean; reserve: boolean; regions: string[]; responsibilities: boolean; ordering: boolean }

export interface GI3StrategyRevision {
  revision: number;
  turn: number;
  trigger: string;
  changes: string[];
  reason: string;
  source: 'player' | 'automatic' | 'team_os';
  confidence: 'high' | 'moderate' | 'low';
}

export interface GI3StrategyContract {
  id: string;
  ownerActorId: string;
  status: GI3StrategyStatus;
  revision: number;
  createdTurn: number;
  updatedTurn: number;
  source: GI3StrategySource;
  scope: GI3StrategyScope;
  mission: { kind: 'regions' | 'net_worth' | 'money' | 'custom'; label: string };
  goals: GI3StrategyGoal[];
  primaryGoalId: string | null;
  constraints: GI3Constraints;
  responsibilities: TeamResponsibility[];
  /** The team-relevant subset handed to Team Intelligence 2.0 (never a second team plan). */
  teamIntent: TeamCommandIntent | null;
  contingencies: GI3Contingency[];
  assumptions: GI3Assumption[];
  successConditions: string[];
  failureConditions: string[];
  timeHorizon: { kind: 'multi_turn' | 'turns' | 'endgame'; turns: number | null };
  confidence: 'high' | 'moderate' | 'low';
  locks: GI3StrategyLocks;
  revisions: GI3StrategyRevision[];
  summary: string;
  originalText: string;
  phaseIndex: number;
  phaseEnteredTurn: number;
  lastReplanTurn: number | null;
}

export interface GI3Blocker { goalId: string; kind: 'money' | 'reserve' | 'location' | 'project' | 'team_task' | 'treasury' | 'governor' | 'prerequisite' | 'region_pressure' | 'deadline' | 'region_lost'; label: string; chain: string[]; shortfall?: number }

export interface GI3ProgressState {
  strategyId: string;
  revision: number;
  phaseIndex: number;
  goalProgress: Record<string, { progress: number; status: GI3GoalStatus; detail: string }>;
  milestones: GI3StrategyMilestone[];
  blockers: GI3Blocker[];
  resourceStatus: { cash: number; cashSource: 'player' | 'team'; reserve: number | null; freeAboveReserve: number; debt: number; loanPolicy: GI3Constraints['loanPolicy'] };
  regionStatus: Record<string, 'held_stable' | 'held_at_risk' | 'held_unknown' | 'lost' | 'not_held'>;
  responsibilityStatus: Array<{ actorId: string; focus: string; regionId?: string; status: string }>;
  onTrack: GI3OnTrack;
  trend: 'improving' | 'flat' | 'worsening' | 'unknown';
  overallProgress: number;
  nextMove: { label: string; reason: string } | null;
  lastMeaningfulEvent: string | null;
  updatedTurn: number;
}

export type GI3EventKind = 'milestone_reached' | 'goal_completed' | 'goal_blocked' | 'region_lost' | 'region_secured' | 'region_at_risk' | 'cash_threshold_crossed'
  | 'reserve_breached' | 'debt_changed' | 'project_progress' | 'contract_completed' | 'contingency_triggered' | 'contingency_resolved' | 'phase_changed'
  | 'team_plan_changed' | 'strategy_modified' | 'player_override' | 'strategy_achieved' | 'goal_failed' | 'assumption_violated' | 'drift_detected';

export interface GI3StrategyEvent { id: string; turn: number; kind: GI3EventKind; significance: 'minor' | 'meaningful' | 'major' | 'critical'; summary: string; goalId?: string }

export interface GI3ReplanDecision { replan: boolean; reason: string; trigger: string | null; changes: string[] }

export interface GI3StrategyState {
  version: 1;
  active: GI3StrategyContract | null;
  progress: GI3ProgressState | null;
  events: GI3StrategyEvent[];
  history: Array<{ id: string; summary: string; status: GI3StrategyStatus; endedTurn: number; revisions: number }>;
  recentPlayerActions: Array<{ turn: number; category: string; key: string }>;
  lastObservedLedgerId: string | null;
  notices: Array<{ id: string; kind: 'divergence' | 'drift' | 'impossible' | 'recommend_change' | 'achieved'; text: string; revision: number; turn: number; dismissed: boolean }>;
}

export const GI3_LIMITS = { goals: 6, revisions: 25, events: 30, history: 5, recentActions: 12, notices: 6, replanCooldownTurns: 2, minPhaseTurns: 1 };

export function createEmptyGI3StrategyState(): GI3StrategyState {
  return { version: 1, active: null, progress: null, events: [], history: [], recentPlayerActions: [], lastObservedLedgerId: null, notices: [] };
}

export const gi3Money = (n: number) => `$${Math.round(n).toLocaleString('en-AU')}`;
const gi3Hash = (text: string) => { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
const gi3RegionName = (world: GIWorld, code?: string) => (code ? world.regions[code]?.name || getGILocationName(code) || code : 'the region');

// ---- Detection: persistent strategy vs ordinary question -------------------------------------------

export type GI3IntentKind = 'create' | 'update' | 'status' | 'control' | 'whatif' | 'none';
export type GI3Control = 'pause' | 'resume' | 'abandon' | 'replan' | 'lock' | 'unlock';

const GI3_CREATE_SIGNALS = /\b(my plan|the plan is|our plan is|our strategy|my strategy|strategy should|i want to|i want us to|we want to|over the next|for the next few|next few turns|help me (get|reach|win)|i need to (reach|get)|we need to (reach|get|secure|take|hold)|let'?s focus|focus on|until we|win through|win by|win via|win on|going forward|long term|get me to|get me above|build (cash )?to|then|after that|first\b)/;
const GI3_UPDATE_SIGNALS = /\b(change the plan|change of plan|update the plan|new plan|actually|instead|make that|make it|forget|drop the|remove the|stop caring|make \w+ the (priority|next target)|keep \$?\d|switch to|swap|no, |go back to|resume the old)\b/;
const GI3_STATUS_SIGNALS = /\b(how are we doing|how am i doing|are we on track|am i on track|on track|what are we working toward|what am i working toward|what'?s next|what is next|what changed|what'?s blocking|what is blocking|blocking (the|my|our) plan|how far|why did (the|my|our) (strategy|plan) change|why did we replan|what is my plan|what'?s my plan|what is our plan|what'?s our plan|what phase|which phase|waiting for|how much more money|ahead or behind|which milestone|what happens after|what should \w+ be doing|ignore the plan|what is the strategy|what'?s the strategy|summari[sz]e (the|my|our) (plan|strategy)|strategy status|plan status|how is (my|the|our) (strategy|plan)|why is \w+ (paused|waiting)|progress)\b/;

/** Does this GI 2.1 frame express a persistent multi-turn strategy (or a change to one)? */
export function detectGI3StrategyIntent(frame: GISemanticFrame, world: GIWorld, ctx: GIConversationContext | null, active: GI3StrategyContract | null): { kind: GI3IntentKind; control?: GI3Control; signals: string[] } {
  const text = ` ${frame.normalizedText.toLowerCase()} `;
  const readings = (frame.strategic || []).filter(r => !r.negated);
  const goalReadings = readings.filter(r => ['protect_region', 'target_region', 'cash_target', 'regions_count', 'project', 'contracts', 'debt'].includes(r.kind));
  const missionReading = readings.some(r => r.kind.startsWith('mission_'));
  const leavesOut = readings.some(r => r.kind === 'deprioritize_region');
  const signals: string[] = [];
  const hasActive = Boolean(active && (active.status === 'active' || active.status === 'paused'));
  const strategyNoun = /\b(strategy|plan|mission)\b/.test(text);
  // Control of an existing strategy (no gameplay action).
  if (hasActive && strategyNoun || /\b(the|my|our) (strategy|plan)\b/.test(text)) {
    const control: GI3Control | null = /\b(pause|hold off on|put .* on hold)\b/.test(text) ? 'pause' : /\b(resume|restart|unpause|continue with)\b/.test(text) && !/\bold plan\b/.test(text) ? 'resume'
      : /\b(abandon|cancel|scrap|throw out|give up on)\b/.test(text) ? 'abandon' : /\b(replan|re-plan|rethink|redo)\b/.test(text) ? 'replan' : /\bunlock\b/.test(text) ? 'unlock' : null;
    if (control && hasActive) return { kind: 'control', control, signals: [`control:${control}`] };
  }
  if (/\b(explain|how (do|can) i (change|modify|edit)) (this|the|my|our) (strategy|plan)\b/.test(text) && (ctx?.pendingGI3Draft || hasActive)) return { kind: 'status', signals: ['explain'] }; // V11.1: the Modify button got "I cannot answer that from this drawer"
  if (/\b(what if|what would happen if|suppose)\b/.test(text) && (strategyNoun || /\b(switch|instead|first|focus)\b/.test(text)) && (hasActive || goalReadings.length)) return { kind: 'whatif', signals: ['whatif'] };
  if (hasActive && GI3_STATUS_SIGNALS.test(text) && (frame.isQuestion || /^\s*(how|what|why|are|am|which|where|when|summari)/.test(text)) && !goalReadings.some(r => r.kind === 'cash_target' && /\bmake that|make it\b/.test(text))) return { kind: 'status', signals: ['status'] };
  // Repairs / edits to an active strategy ("make that $20K", "actually Queensland instead", "forget Victoria").
  const recentGI3 = Boolean(ctx?.lastStrategyDomain === 'gi3' || ctx?.pendingGI3Draft);
  if (hasActive || ctx?.pendingGI3Draft) {
    const editsContent = goalReadings.length > 0 || readings.some(r => ['deprioritize_region', 'allow_region', 'reserve', 'spend_cap', 'loan_allowed', 'contracts_drop', 'threat_cleared', 'lock'].includes(r.kind)) || frame.constraints.some(c => c.subject === 'loan' || c.subject === 'cash_floor');
    // V11.1: a question about a region ("Will the rival take Queensland?") wants an answer, not a change of plan.
    const asking = frame.isQuestion && !GI3_UPDATE_SIGNALS.test(text) && !/^\s*(can|could|would|will) (you|we)\b/.test(text);
    if (editsContent && !asking && (GI3_UPDATE_SIGNALS.test(text) || recentGI3 || leavesOut || /\b(plan|strategy|priority)\b/.test(text)) && !(ctx?.lastStrategyDomain === 'team' && /\b(make that|make it|swap|switch)\b/.test(text))) { signals.push('update'); return { kind: 'update', signals }; }
    if (/\bswap (riley and me|me and \w+|us|roles)\b/.test(text) && ctx?.lastStrategyDomain === 'gi3') return { kind: 'update', signals: ['swap'] };
  }
  // Questions stay questions ("should I … or …?"), unless the player explicitly states a plan.
  // V11.1: a sentence that rules a region out ("X instead of Y", "not X or Y") or puts it off says what to do; it is no choice to be answered.
  const choice = frame.comparisons.length > 0 && (frame.isQuestion || !(leavesOut || / for later /.test(text)) || /\b(vs|versus|compared to)\b/.test(text));
  if ((frame.isQuestion || choice) && !/\b(my plan is|the plan is|our plan is|help me (get|reach|win))\b/.test(text)) return { kind: 'none', signals: ['question'] };
  // Creation: explicit strategic language with strategic goals, several ordered goals, or a mission.
  const explicit = GI3_CREATE_SIGNALS.test(text);
  const goalKeys = new Map<string, number>();
  goalReadings.forEach(r => { const k = `${r.kind === 'protect_region' || r.kind === 'target_region' ? 'region' : r.kind}:${r.regionId || r.amount || r.count || r.projectHint || ''}`; if (!goalKeys.has(k)) goalKeys.set(k, r.order); });
  const ordered = goalKeys.size >= 2 && new Set(goalKeys.values()).size >= 2;
  const persistentCash = goalReadings.some(r => r.kind === 'cash_target') && /\b(get me to|reach|build|above|over the|need to get|i want)\b/.test(text);
  if (missionReading) signals.push('mission');
  if (ordered) signals.push('ordered goals');
  if (persistentCash) signals.push('cash target');
  if (explicit && goalReadings.length) signals.push('explicit strategy language');
  // V11.1: "hold X and avoid Y" is a strategy (it used to pass as one only because Y was misread as a second goal); "avoid Y" alone is told that it needs a goal.
  const withoutRegion = goalReadings.length > 0 && readings.some(r => /^(deprioritize|allow)_region$/.test(r.kind));
  const onlyWithout = leavesOut && !world.team?.enabled && readings.every(r => r.kind === 'deprioritize_region');
  if (withoutRegion && !(world.team?.enabled && frame.entities.some(e => world.teammateIds.includes(e.id)))) signals.push('leaves a region out');
  if ((explicit && goalReadings.length) || ordered || withoutRegion || onlyWithout || missionReading || persistentCash || (goalReadings.length && /\b(until|the whole time|few turns|over time)\b/.test(text))) {
    // A purely tactical sequence of concrete actions ("sell gold then put $3K into NSW") stays a GI 2.1 plan.
    const strongWords = /\b(my plan|the plan is|our plan|strategy|i want|we want|over the next|few turns|help me|i need to reach|let'?s focus|focus on|until we|win through|win by|going forward|long term|get me to|get me above)\b/.test(text);
    const tactical = frame.actions.some(a => a.amount || a.family === 'sell' || a.family === 'buy') && !missionReading && !strongWords;
    // A choice ("X or Y?") or a GI 2.1 conditional instruction ("if Riley attacks NSW, defend it") is not a persistent strategy.
    const choiceOrConditional = (choice || frame.conditions.some(cd => cd.isStrategy)) && !strongWords && !missionReading;
    if (!tactical && !choiceOrConditional) return { kind: 'create', signals };
  }
  return { kind: 'none', signals };
}

// ---- Compiler: GI 2.1 frame → GI3 strategy contract ----------------------------------------------

function gi3GoalLabel(g: Pick<GI3StrategyGoal, 'type' | 'regionId' | 'amount' | 'count' | 'projectId'>, world: GIWorld): string {
  switch (g.type) {
    case 'protect_region': return `Protect ${gi3RegionName(world, g.regionId)}`;
    case 'control_region': return `Expand into ${gi3RegionName(world, g.regionId)}`;
    case 'reach_cash': return `Reach ${gi3Money(g.amount || 0)}`;
    case 'control_n_regions': return `Control ${g.count} regions`;
    case 'increase_net_worth': return g.amount ? `Reach ${gi3Money(g.amount)} net worth` : 'Grow net worth';
    case 'complete_project': return `Finish ${world.projects.find(p => p.id === g.projectId)?.title || 'the project'}`;
    case 'focus_contracts': return 'Complete a contract';
    case 'eliminate_debt': return 'Clear all debt';
  }
}

function gi3NewGoal(type: GI3GoalType, order: number, world: GIWorld, extra: Partial<GI3StrategyGoal> = {}): GI3StrategyGoal {
  const base: GI3StrategyGoal = { id: '', type, label: '', order, role: 'supporting', dependsOn: [], owner: 'player', status: 'pending', locked: false, deadlineTurn: null, ...extra };
  base.id = `g3_${type}_${extra.regionId || extra.projectId || extra.amount || extra.count || order}`;
  base.label = gi3GoalLabel(base, world);
  return base;
}

/** Recompute roles, dependencies and labels after any goal change (bounded DAG: a simple chain). */
function gi3NormalizeGoals(goals: GI3StrategyGoal[], world: GIWorld): GI3StrategyGoal[] {
  const live = goals.filter(g => g.status !== 'removed');
  // Protection runs first (stabilize), then the stated order — unless the player explicitly ordered otherwise.
  const key = (g: GI3StrategyGoal) => (g.order <= -100 ? -1000 + g.order : g.type === 'protect_region' && g.order <= 0 ? -500 + g.order : g.order);
  live.sort((a, b) => key(a) - key(b)); // V11.1: "take Victoria and SA" keeps that order (it was put in alphabetical order)
  const seen = new Set<string>();
  const out: GI3StrategyGoal[] = [];
  live.forEach(g => { if (!seen.has(g.id) && out.length < GI3_LIMITS.goals) { seen.add(g.id); out.push({ ...g, label: gi3GoalLabel(g, world) }); } });
  out.forEach((g, i) => { g.role = i === 0 ? 'primary' : i === 1 ? 'secondary' : 'supporting'; g.dependsOn = i === 0 ? [] : [out[i - 1].id]; g.order = i; });
  return [...out, ...goals.filter(g => g.status === 'removed')];
}

function gi3Summary(c: Pick<GI3StrategyContract, 'goals' | 'constraints' | 'mission'>): string {
  const live = c.goals.filter(g => g.status !== 'removed');
  const steps = live.map((g, i) => (i === 0 ? g.label : i === live.length - 1 && live.length > 1 ? `then ${g.label.charAt(0).toLowerCase()}${g.label.slice(1)}` : g.label.charAt(0).toLowerCase() + g.label.slice(1)));
  const tail = [c.constraints.loanPolicy === 'forbidden' ? 'without new loans' : c.constraints.loanPolicy === 'avoid' ? 'avoiding loans' : null, c.constraints.minimumCashReserve ? `keeping ${gi3Money(c.constraints.minimumCashReserve)} safe` : null, c.constraints.deprioritizedRegions.length ? `leaving ${v111NameList(c.constraints.deprioritizedRegions)} alone` : null].filter(Boolean) as string[];
  const body = steps.join(', ') || c.mission.label;
  return `${body}${tail.length ? `, ${v111AndList(tail)}` : ''}.`.replace(/^./, m => m.toUpperCase());
}

/** Default contingencies and assumptions derived from the goals (bounded, deterministic). */
function gi3DeriveSafety(c: GI3StrategyContract, world: GIWorld, conditions: GICondition[]): Pick<GI3StrategyContract, 'contingencies' | 'assumptions'> {
  const contingencies: GI3Contingency[] = [];
  const protect = c.goals.filter(g => g.type === 'protect_region' && g.status !== 'removed');
  const expansion = c.goals.some(g => g.type === 'control_region' && g.status !== 'removed');
  conditions.filter(cd => cd.trigger.regionId && (cd.trigger.event === 'pressure_critical' || cd.trigger.event === 'rival_attacks' || cd.trigger.event === 'region_lost')).forEach(cd => {
    contingencies.push({ id: `g3c_${cd.trigger.event}_${cd.trigger.regionId}`, label: `If ${cd.trigger.regionId} ${cd.trigger.event === 'region_lost' ? 'is lost' : 'becomes critical'}, prioritise it${expansion ? ' and pause expansion' : ''}`, trigger: { kind: cd.trigger.event === 'region_lost' ? 'region_lost' : 'region_critical', regionId: cd.trigger.regionId }, effect: 'prioritize_protect', status: 'armed', source: 'player' });
  });
  protect.forEach(g => {
    if (!contingencies.some(x => x.trigger.regionId === g.regionId)) contingencies.push({ id: `g3c_region_critical_${g.regionId}`, label: `If ${g.regionId} becomes critical, return to protecting it${expansion ? ' and pause expansion' : ''}`, trigger: { kind: 'region_critical', regionId: g.regionId }, effect: 'prioritize_protect', status: 'armed', source: 'default' });
  });
  if (c.constraints.minimumCashReserve) contingencies.push({ id: 'g3c_cash_below_reserve', label: `If cash falls below ${gi3Money(c.constraints.minimumCashReserve)}, pause spending goals`, trigger: { kind: 'cash_below', threshold: c.constraints.minimumCashReserve }, effect: 'pause_expansion', status: 'armed', source: 'default' });
  const assumptions: GI3Assumption[] = [];
  protect.forEach(g => assumptions.push({ id: `g3a_stable_${g.regionId}`, label: `${g.regionId} stays stable${c.goals.some(x => x.type !== 'protect_region' && x.status !== 'removed') ? ' while the plan builds toward later phases' : ''}`, kind: 'region_stable', regionId: g.regionId, confidence: 'moderate', status: 'holding' }));
  if (c.constraints.loanPolicy !== 'allowed') assumptions.push({ id: 'g3a_no_debt', label: 'The plan can be funded without new loans', kind: 'no_new_debt', confidence: 'moderate', status: 'holding' });
  if (c.goals.some(g => g.type === 'reach_cash' && g.status !== 'removed')) assumptions.push({ id: 'g3a_income', label: 'Income opportunities (sales, contracts, work) stay available', kind: 'income_available', confidence: 'moderate', status: 'holding' });
  const mateEconomy = c.responsibilities.find(r => r.actorId !== 'player' && r.focus === 'economy');
  if (mateEconomy) assumptions.push({ id: `g3a_mate_${mateEconomy.actorId}`, label: `${world.actors.find(a => a.id === mateEconomy.actorId)?.name || 'Your teammate'} keeps earning for the team`, kind: 'teammate_economy', actorId: mateEconomy.actorId, confidence: 'moderate', status: 'holding' });
  return { contingencies: contingencies.slice(0, 5), assumptions: assumptions.slice(0, 5) };
}

/** Team-relevant subset for Team Intelligence 2.0: current responsibilities + reserve; future targets join when their phase starts. */
export function gi3TeamIntentForPhase(c: GI3StrategyContract, phaseIndex: number): TeamCommandIntent | null {
  if (!c.teamIntent && !c.responsibilities.length) return null;
  const live = c.goals.filter(g => g.status !== 'removed');
  const futureRegions = new Set(live.slice(phaseIndex + 1).filter(g => g.type === 'control_region' && g.regionId).map(g => g.regionId!));
  const currentExpansion = live[phaseIndex]?.type === 'control_region' ? live[phaseIndex].regionId : null;
  const base: TeamCommandIntent = c.teamIntent || { responsibilities: [], reserveFloor: null, contingencies: [], priorities: [], deprioritizedRegions: [], spendLocks: [], missionHint: null, swap: false, evidence: [] };
  const responsibilities = (c.responsibilities.length ? c.responsibilities : base.responsibilities).filter(r => !(r.focus === 'expansion' && r.regionId && futureRegions.has(r.regionId)));
  if (currentExpansion && !responsibilities.some(r => r.regionId === currentExpansion)) {
    const owner = c.responsibilities.find(r => r.regionId === currentExpansion)?.actorId || 'player';
    responsibilities.push({ actorId: owner, focus: 'expansion', regionId: currentExpansion });
  }
  return {
    ...base,
    responsibilities,
    reserveFloor: c.constraints.minimumCashReserve ?? base.reserveFloor ?? null,
    deprioritizedRegions: Array.from(new Set([...(base.deprioritizedRegions || []), ...c.constraints.deprioritizedRegions])),
    missionHint: base.missionHint || c.mission.kind === 'custom' ? base.missionHint : c.mission.label,
    evidence: [...(base.evidence || []).slice(0, 4), `GI3 strategy rev ${c.revision}`]
  };
}

export interface GI3CompileResult { contract: GI3StrategyContract; changes: string[]; notes: string[] }

/**
 * Compile the GI 2.1 frame into a strategy contract. With `base`, only the parts the player referred
 * to change ("make that $20K" changes the cash target; everything else is preserved).
 */
export function compileGI3StrategyIntent(frame: GISemanticFrame, world: GIWorld, ctx: GIConversationContext | null, base: GI3StrategyContract | null): GI3CompileResult {
  const text = ` ${frame.normalizedText.toLowerCase()} `;
  const readings = (frame.strategic || []).filter(r => !r.negated).slice().sort((a, b) => a.order - b.order);
  const notes: string[] = [];
  const changes: string[] = [];
  const turn = world.turn;
  const regionHeld = (code: string) => Boolean(world.regions[code]?.controlledByPlayer);
  let goals: GI3StrategyGoal[] = base ? base.goals.map(g => ({ ...g })) : [];
  const constraints: GI3Constraints = base ? { ...base.constraints, deprioritizedRegions: [...base.constraints.deprioritizedRegions], droppedTopics: [...base.constraints.droppedTopics] } : { loanPolicy: 'allowed', minimumCashReserve: null, maximumSpendFraction: null, deprioritizedRegions: [], droppedTopics: [] };
  const locks: GI3StrategyLocks = base ? { ...base.locks, regions: [...base.locks.regions] } : { mission: false, primaryGoal: false, reserve: false, regions: [], responsibilities: false, ordering: false };
  let mission = base?.mission || { kind: 'custom' as const, label: '' };
  const findGoal = (pred: (g: GI3StrategyGoal) => boolean) => goals.find(g => g.status !== 'removed' && pred(g));
  const addGoal = (g: GI3StrategyGoal) => { goals = [...goals.filter(x => x.status !== 'removed' || x.id !== g.id), g]; };
  const replaceWord = /\b(instead|replace|rather than|make \w+ the (next target|priority)|swap .* for)\b/.test(text);
  const lockAll = readings.some(r => r.kind === 'lock');
  const firstExplicit = /\bfirst\b/.test(text);
  readings.forEach(r => {
    const order = r.order;
    switch (r.kind) {
      case 'protect_region': {
        if (!r.regionId) break;
        const existing = findGoal(g => g.regionId === r.regionId && (g.type === 'protect_region' || g.type === 'control_region'));
        if (existing && base) { if (firstExplicit) { existing.order = Math.min(-100, r.order - 200); changes.push(`${r.regionId} moved first`); } }
        else if (!existing) { addGoal(gi3NewGoal(regionHeld(r.regionId) ? 'protect_region' : 'control_region', order, world, { regionId: r.regionId, locked: lockAll })); if (base) changes.push(`added ${regionHeld(r.regionId) ? 'protect' : 'take'} ${r.regionId}`); }
        if (lockAll && !locks.regions.includes(r.regionId)) locks.regions.push(r.regionId);
        constraints.deprioritizedRegions = constraints.deprioritizedRegions.filter(x => x !== r.regionId);
        break;
      }
      case 'target_region': {
        if (!r.regionId) break;
        const existing = findGoal(g => g.regionId === r.regionId);
        if (existing) { if (base && firstExplicit) { existing.order = Math.min(-100, r.order - 200); changes.push(`${r.regionId} moved first`); } break; }
        // "Actually Queensland instead of Victoria" → replace the future expansion target only.
        const future = base ? goals.filter(g => g.status !== 'removed' && g.type === 'control_region' && !(locks.regions.includes(g.regionId || ''))) : [];
        // V11.1: "Tasmania instead of Victoria" replaces Victoria, not whatever comes last; a region that was no goal is not replaced by dropping another one.
        const named = readings.filter(x => x.kind === 'deprioritize_region').map(x => x.regionId);
        const old = named.length ? future.find(g => named.includes(g.regionId)) : future[future.length - 1];
        if (base && old && (replaceWord || /\b(actually|next target|go \w+ next)\b/.test(text)) && !firstExplicit) {
          changes.push(`future target ${old.regionId} → ${r.regionId}`);
          const replaced = gi3NewGoal('control_region', old.order, world, { regionId: r.regionId, owner: old.owner });
          goals = goals.map(g => (g.id === old.id ? replaced : g));
        } else {
          addGoal(gi3NewGoal('control_region', firstExplicit && base ? Math.min(-100, r.order - 200) : order, world, { regionId: r.regionId }));
          if (base) changes.push(`added expand ${r.regionId}${firstExplicit ? ' (first)' : ''}`);
        }
        constraints.deprioritizedRegions = constraints.deprioritizedRegions.filter(x => x !== r.regionId);
        break;
      }
      case 'deprioritize_region': {
        if (!r.regionId) break;
        if (locks.regions.includes(r.regionId)) { notes.push(`${r.regionId} is locked in your strategy, so it was not dropped.`); break; }
        // V11.1: a region left out also loses its protect goal ("forget Queensland" kept "Protect Queensland").
        goals.forEach(g => { if (g.regionId === r.regionId && g.status !== 'removed' && (g.type === 'control_region' || g.type === 'protect_region')) { g.status = 'removed'; changes.push(`dropped ${g.label}`); } });
        if (!constraints.deprioritizedRegions.includes(r.regionId)) { constraints.deprioritizedRegions.push(r.regionId); if (base) changes.push(`leaving ${gi3RegionName(world, r.regionId)} alone`); }
        break;
      }
      case 'allow_region': {
        if (!r.regionId || !constraints.deprioritizedRegions.includes(r.regionId)) break;
        constraints.deprioritizedRegions = constraints.deprioritizedRegions.filter(x => x !== r.regionId);
        changes.push(`${gi3RegionName(world, r.regionId)} is no longer left alone`);
        break;
      }
      case 'threat_cleared': notes.push(`${r.regionId} is no longer treated as under threat.`); break;
      case 'cash_target': {
        if (!r.amount) break;
        const existing = findGoal(g => g.type === 'reach_cash');
        if (existing) { if (existing.amount !== r.amount) { changes.push(`cash target ${gi3Money(existing.amount || 0)} → ${gi3Money(r.amount)}`); existing.amount = r.amount; existing.status = existing.status === 'completed' ? 'pending' : existing.status; existing.id = `g3_reach_cash_${r.amount}`; } }
        else goals.push(gi3NewGoal('reach_cash', order, world, { amount: r.amount, owner: r.agentId && r.agentId !== 'player' ? r.agentId : 'player' }));
        break;
      }
      case 'reserve': if (r.amount) { if (constraints.minimumCashReserve !== r.amount) changes.push(`reserve ${constraints.minimumCashReserve ? gi3Money(constraints.minimumCashReserve) : 'none'} → ${gi3Money(r.amount)}`); constraints.minimumCashReserve = r.amount; if (lockAll) locks.reserve = true; } break;
      case 'spend_cap': constraints.maximumSpendFraction = r.fraction ?? (r.amount && world.player.money ? Math.min(1, r.amount / world.player.money) : null); break;
      case 'regions_count': if (r.count && !findGoal(g => g.type === 'control_n_regions')) goals.push(gi3NewGoal('control_n_regions', order, world, { count: r.count })); break;
      case 'project': {
        const hint = String(r.projectHint || '');
        const match = world.projects.find(p => p.title.toLowerCase().includes(hint)) || (hint === 'project' || hint === 'infrastructure' ? world.projects.find(p => p.status !== 'completed' && p.invested > 0) : null);
        if (match) { if (!findGoal(g => g.projectId === match.id)) goals.push(gi3NewGoal('complete_project', order, world, { projectId: match.id })); }
        else notes.push(`No ${hint} project exists in this match, so it was not added as a goal.`);
        break;
      }
      case 'contracts': if (!findGoal(g => g.type === 'focus_contracts')) goals.push(gi3NewGoal('focus_contracts', order, world, { baseline: world.contracts.filter(c => c.assignedToPlayer && /complete/i.test(c.status)).length })); break;
      case 'contracts_drop': goals.forEach(g => { if (g.type === 'focus_contracts' && g.status !== 'removed') { g.status = 'removed'; changes.push('dropped contract focus'); } }); if (!constraints.droppedTopics.includes('contracts')) constraints.droppedTopics.push('contracts'); break;
      case 'debt': if (!findGoal(g => g.type === 'eliminate_debt')) goals.push(gi3NewGoal('eliminate_debt', order, world, { baseline: world.player.debtTotal })); break;
      case 'mission_regions': mission = { kind: 'regions', label: 'Win through regional control' }; if (base && base.mission.kind !== 'regions') changes.push('mission → regions'); break;
      case 'mission_net_worth': mission = { kind: 'net_worth', label: 'Win through net worth' }; if (base && base.mission.kind !== 'net_worth') changes.push('mission → net worth'); break;
      case 'mission_money': mission = { kind: 'money', label: 'Win with the most money' }; break;
      case 'loan_allowed': if (constraints.loanPolicy !== 'allowed') changes.push('loan restriction removed'); constraints.loanPolicy = 'allowed'; break;
      case 'deadline_turn': { const target = goals.filter(g => g.status !== 'removed').slice(-1)[0]; if (target && r.count) target.deadlineTurn = r.count; break; }
      default: break;
    }
  });
  // V11.1: "only Victoria" keeps that region and lets the other region goals go.
  if (base && readings.some(r => r.only)) goals.forEach(g => {
    if (!g.regionId || g.status === 'removed' || locks.regions.includes(g.regionId) || readings.some(r => r.regionId === g.regionId && /^(target|protect)_region$/.test(r.kind))) return;
    g.status = 'removed'; changes.push(`dropped ${g.label}`);
  });
  // Loans and reserves from GI 2.1 constraints (polarity already resolved there).
  const loan = [...frame.constraints, ...frame.preferences].find(c => c.subject === 'loan');
  if (loan) { const policy = loan.policy === 'forbidden' ? 'forbidden' : loan.policy === 'avoid' || loan.policy === 'fallback_only' ? 'avoid' : loan.policy === 'allowed' ? 'allowed' : constraints.loanPolicy; if (policy !== constraints.loanPolicy) changes.push(`loans ${constraints.loanPolicy} → ${policy}`); constraints.loanPolicy = policy; }
  const floor = frame.constraints.find(c => c.subject === 'cash_floor' && c.amount?.value);
  if (floor && floor.amount?.value && !readings.some(r => r.kind === 'reserve')) { if (constraints.minimumCashReserve !== floor.amount.value) changes.push(`reserve → ${gi3Money(floor.amount.value)}`); constraints.minimumCashReserve = floor.amount.value; }
  // "Keep $10K instead" / "Make that $20K" after a reserve vs target: a bare amount repairs the last-touched money field.
  if (base && !readings.some(r => r.kind === 'cash_target' || r.kind === 'reserve') && /\b(make that|make it|actually|instead)\b/.test(text)) {
    const amount = frame.quantities.find(q => q.unit === '$' && q.value)?.value;
    if (amount) {
      const cash = findGoal(g => g.type === 'reach_cash');
      if (ctx?.lastStrategyField === 'reserve' || (!cash && constraints.minimumCashReserve)) { changes.push(`reserve → ${gi3Money(amount)}`); constraints.minimumCashReserve = amount; }
      else if (cash) { changes.push(`cash target ${gi3Money(cash.amount || 0)} → ${gi3Money(amount)}`); cash.amount = amount; cash.id = `g3_reach_cash_${amount}`; cash.status = 'pending'; }
    }
  }
  // Responsibilities (Team Mode): GI 2.1 team command parsing — GI3 keeps the subset, Team OS runs it.
  let teamIntent: TeamCommandIntent | null = base?.teamIntent || null;
  let responsibilities: TeamResponsibility[] = base ? base.responsibilities.map(r => ({ ...r })) : [];
  if (world.team?.enabled) {
    const cmd = parseTeamCommandFromFrame(frame, world, ctx);
    if (cmd && (cmd.responsibilities.length || cmd.swap)) {
      if (base && responsibilities.length) changes.push(cmd.swap ? 'responsibilities swapped' : 'responsibilities updated');
      // "…while I defend" names no region: the Team OS parser falls back to the actor's location, but in a
      // strategy the defended region is the one the strategy protects (e.g. "Keep NSW safe").
      const named = new Set((frame.strategic || []).map(r => r.regionId).filter(Boolean) as string[]);
      const guarded = (frame.strategic || []).find(r => r.kind === 'protect_region' && !r.negated && r.regionId)?.regionId
        || goals.find(g => g.status !== 'removed' && g.type === 'protect_region' && g.regionId)?.regionId;
      responsibilities = cmd.responsibilities.map(r => (r.focus === 'region' && r.regionId && !named.has(r.regionId) && guarded && !cmd.responsibilities.some(x => x.regionId === guarded) ? { ...r, regionId: guarded } : { ...r }));
      teamIntent = { ...cmd, responsibilities: responsibilities.map(r => ({ ...r })) };
    } else if (cmd && !teamIntent) teamIntent = cmd;
    // A teammate responsible for a later expansion target ("then we push VIC") is recorded on the goal.
    // V11.1: a region that is a goal again, or allowed again, is no longer set aside for the team either.
    const wanted = readings.filter(r => /^(target|protect|allow)_region$/.test(r.kind)).map(r => r.regionId!);
    if (teamIntent) teamIntent = { ...teamIntent, deprioritizedRegions: teamIntent.deprioritizedRegions.filter(r => !wanted.includes(r)) };
    goals.forEach(g => { const owner = responsibilities.find(r => r.regionId && r.regionId === g.regionId); if (owner) g.owner = owner.actorId; });
    if (/\b(we|us|our|both|team)\b/.test(text)) goals.forEach(g => { if (g.type === 'control_region' && g.owner === 'player' && !responsibilities.some(r => r.regionId === g.regionId)) g.owner = 'team'; });
  }
  goals = gi3NormalizeGoals(goals, world);
  const live = goals.filter(g => g.status !== 'removed');
  if (!mission.label) {
    const regionsFocused = live.some(g => g.type === 'control_region' || g.type === 'control_n_regions') && world.win?.regionsTarget;
    mission = regionsFocused && /\bwin\b/.test(text) ? { kind: 'regions', label: 'Win through regional control' } : { kind: 'custom', label: live.map(g => g.label).join(' → ') || 'Player strategy' };
  }
  if (mission.kind === 'custom') mission = { kind: 'custom', label: live.map(g => g.label).join(' → ') || 'Player strategy' };
  const scope: GI3StrategyScope = responsibilities.some(r => r.actorId !== 'player') ? (responsibilities.some(r => r.actorId === 'player') ? 'hybrid' : 'team') : world.team?.enabled && /\b(we|us|our|team)\b/.test(text) ? 'team' : 'personal';
  const horizonTime = frame.time.find(t => t.kind === 'horizon' && t.count);
  const timeHorizon = /\b(endgame|end of (the )?game|before the end)\b/.test(text) ? { kind: 'endgame' as const, turns: null } : horizonTime ? { kind: 'turns' as const, turns: horizonTime.count || null } : base?.timeHorizon || { kind: 'multi_turn' as const, turns: null };
  const revision = (base?.revision || 0) + 1;
  const contract: GI3StrategyContract = {
    id: base?.id || `gi3_${gi3Hash(`${frame.normalizedText}|${turn}`)}`,
    ownerActorId: world.player.id,
    status: base?.status === 'active' || base?.status === 'paused' ? base.status : 'draft',
    revision,
    createdTurn: base?.createdTurn ?? turn,
    updatedTurn: turn,
    source: base?.source || (readings.some(r => r.kind.startsWith('mission_')) || live.length > 1 ? 'player_command' : 'player_goal'),
    scope,
    mission,
    goals,
    primaryGoalId: live[0]?.id || null,
    constraints,
    responsibilities,
    teamIntent,
    contingencies: [],
    assumptions: [],
    successConditions: live.map(g => `${g.label}${g.type === 'protect_region' ? ' (held and stable)' : ''}`),
    failureConditions: [...live.filter(g => g.type === 'protect_region').map(g => `${g.regionId} is lost`), ...live.filter(g => g.deadlineTurn).map(g => `${g.label} not done by turn ${g.deadlineTurn}`)],
    timeHorizon,
    confidence: live.length ? (frame.confidence.semanticFrameConfidence >= 0.7 ? 'high' : 'moderate') : 'low',
    locks: { ...locks, primaryGoal: locks.primaryGoal || (lockAll && live[0]?.type === 'protect_region') },
    revisions: base?.revisions || [],
    summary: '',
    originalText: base ? base.originalText : frame.originalQuery.slice(0, 300),
    phaseIndex: base?.phaseIndex ?? 0,
    phaseEnteredTurn: base?.phaseEnteredTurn ?? turn,
    lastReplanTurn: base?.lastReplanTurn ?? null
  };
  Object.assign(contract, gi3DeriveSafety(contract, world, frame.conditions));
  if (base) contract.contingencies = contract.contingencies.map(c => { const prev = base.contingencies.find(x => x.id === c.id); return prev ? { ...c, status: prev.status } : c; });
  contract.summary = gi3Summary(contract);
  contract.teamIntent = world.team?.enabled ? gi3TeamIntentForPhase(contract, contract.phaseIndex) : null;
  return { contract, changes, notes };
}

// ---- Progress, phases, events, replanning ------------------------------------------------------------

function gi3RegionStatus(world: GIWorld, code: string): GI3ProgressState['regionStatus'][string] {
  if (!world.regions[code]?.controlledByPlayer) return 'not_held';
  // V11.1: the shared rule. A match from before 11.1 keeps the old one: the phase it decides orders the teammates and leans on the Co-Pilot.
  const { when } = v111WorldRegionRisk(world.olderMatch ? { ...world, rivalStakes: 'cash' } : world, code);
  return when === 'next_turn' ? 'held_at_risk' : when === 'unknown' ? 'held_unknown' : 'held_stable';
}

function gi3CashMeasure(c: GI3StrategyContract, world: GIWorld): { cash: number; source: 'player' | 'team' } {
  if ((c.scope === 'team' || c.scope === 'hybrid') && world.team?.enabled) return { cash: Math.round(world.team.evaluation.resources.freeCash), source: 'team' };
  return { cash: Math.round(world.player.money), source: 'player' };
}

function gi3CashMilestones(goalId: string, target: number, cash: number, deadline: number | null): GI3StrategyMilestone[] {
  const steps = Array.from(new Set([0.5, 0.75, 1].map(f => (f === 1 ? target : Math.round((target * f) / 1000) * 1000)))).filter(v => v > 0).sort((a, b) => a - b);
  return steps.map((v, i) => ({ id: `${goalId}_m${i}`, goalId, label: `${gi3Money(v)} cash`, type: 'cash', target: v, current: cash, unit: '$', status: cash >= v ? 'reached' : 'pending', progress: Math.min(1, cash / v), completionCondition: `cash ≥ ${gi3Money(v)}`, deadlineTurn: v === target ? deadline : null, confidence: 'high' }));
}

/** Pure evaluation of one goal against canonical state (no manual progress increments, ever). */
function gi3EvaluateGoal(g: GI3StrategyGoal, c: GI3StrategyContract, world: GIWorld): { progress: number; status: GI3GoalStatus; detail: string; milestones: GI3StrategyMilestone[]; blockers: GI3Blocker[] } {
  const blockers: GI3Blocker[] = [];
  const deadlinePassed = g.deadlineTurn !== null && world.turn > g.deadlineTurn;
  const { cash } = gi3CashMeasure(c, world);
  const reserve = c.constraints.minimumCashReserve || 0;
  const free = Math.max(0, cash - reserve);
  switch (g.type) {
    case 'protect_region': {
      const st = gi3RegionStatus(world, g.regionId || '');
      // V11.1: a rival that stands there with the price, but not its reserve on top, is no alarm for the next turn and no "stable" either.
      const soon = st === 'held_stable' && v111SoonAtRisk(v111WorldRegionRisk(world, g.regionId || '')), safe = st === 'held_unknown' || (st === 'held_stable' && !soon);
      const ms: GI3StrategyMilestone[] = [{ id: `${g.id}_held`, goalId: g.id, label: `${g.regionId} held and stable`, type: 'region_status', target: 1, current: safe ? 1 : 0, unit: 'status', status: safe ? 'reached' : 'pending', progress: soon ? 0.8 : st === 'held_stable' ? 1 : st === 'held_unknown' ? 0.8 : st === 'held_at_risk' ? 0.5 : 0, completionCondition: `${g.regionId} held with no visible rival able to take it`, deadlineTurn: null, confidence: st === 'held_unknown' ? 'low' : 'high' }];
      if (st === 'not_held') { blockers.push({ goalId: g.id, kind: 'region_lost', label: `${g.regionId} is not under your control`, chain: [g.label, `${g.regionId} must be retaken first`] }); return { progress: 0, status: 'blocked', detail: `${g.regionId} is not held`, milestones: ms, blockers }; }
      if (st === 'held_at_risk') { const cost = world.regions[g.regionId!]?.rivalCostToControl || 0; blockers.push({ goalId: g.id, kind: 'region_pressure', label: `A visible rival can afford the ${gi3Money(cost)} needed to take ${g.regionId}`, chain: [g.label, `rival pressure on ${g.regionId}`] }); return { progress: 0.5, status: 'active', detail: `${g.regionId} is at risk`, milestones: ms, blockers }; }
      return { progress: st === 'held_stable' && !soon ? 1 : 0.8, status: 'maintained', detail: soon ? `${g.regionId} is held, but a rival there could take it soon` : st === 'held_stable' ? `${g.regionId} is held and stable` : `${g.regionId} is held (rival cash hidden)`, milestones: ms, blockers };
    }
    case 'control_region': {
      const r = world.regions[g.regionId || ''];
      if (!r) return { progress: 0, status: 'failed', detail: 'unknown region', milestones: [], blockers };
      if (r.controlledByPlayer) return { progress: 1, status: 'completed', detail: `${g.regionId} is under your control`, milestones: [], blockers };
      const cost = Math.max(0, r.playerCostToControl || 0);
      const travel = r.isHere ? 0 : Math.max(0, r.travelCost || 0);
      const need = cost + travel;
      const funded = free >= need;
      const ms: GI3StrategyMilestone[] = [
        { id: `${g.id}_funds`, goalId: g.id, label: `${gi3Money(need)} free above reserve for ${g.regionId}`, type: 'cash', target: need, current: free, unit: '$', status: funded ? 'reached' : 'pending', progress: need ? Math.min(1, free / need) : 1, completionCondition: `free cash above the reserve ≥ ${gi3Money(need)}`, deadlineTurn: null, confidence: 'high' },
        { id: `${g.id}_control`, goalId: g.id, label: `Control ${g.regionId}`, type: 'region_status', target: 1, current: 0, unit: 'status', status: 'pending', progress: 0, completionCondition: `${g.regionId} under your control`, deadlineTurn: g.deadlineTurn, confidence: 'moderate' }
      ];
      if (!funded) blockers.push({ goalId: g.id, kind: reserve && cash >= need ? 'reserve' : 'money', label: `You need ${gi3Money(need - free)} more free cash before ${g.regionId} can start`, chain: [g.label, `needs ${gi3Money(cost)} deposit${travel ? ` + ${gi3Money(travel)} travel` : ''}`, reserve ? `${gi3Money(free)} is free above your ${gi3Money(reserve)} reserve` : `you have ${gi3Money(cash)}`], shortfall: need - free });
      if (deadlinePassed) return { progress: 0, status: 'failed', detail: `the deadline (turn ${g.deadlineTurn}) has passed`, milestones: ms, blockers: [{ goalId: g.id, kind: 'deadline', label: `The turn ${g.deadlineTurn} deadline has passed`, chain: [g.label] }] };
      return { progress: Math.round((need ? Math.min(1, free / need) : 1) * 0.6 * 100) / 100, status: funded ? 'active' : 'blocked', detail: funded ? `funded — ready to contest ${g.regionId}` : `${gi3Money(need - free)} short`, milestones: ms, blockers };
    }
    case 'reach_cash': {
      const target = g.amount || 0;
      const ms = gi3CashMilestones(g.id, target, cash, g.deadlineTurn);
      if (cash >= target) return { progress: 1, status: 'completed', detail: `${gi3Money(cash)} of ${gi3Money(target)}`, milestones: ms, blockers };
      if (deadlinePassed) return { progress: cash / target, status: 'failed', detail: `deadline turn ${g.deadlineTurn} passed at ${gi3Money(cash)}`, milestones: ms, blockers: [{ goalId: g.id, kind: 'deadline', label: `The turn ${g.deadlineTurn} deadline has passed`, chain: [g.label] }] };
      blockers.push({ goalId: g.id, kind: 'money', label: `You need ${gi3Money(target - cash)} more`, chain: [g.label, `${gi3Money(cash)} of ${gi3Money(target)}`], shortfall: target - cash });
      return { progress: Math.round(Math.min(1, cash / Math.max(1, target)) * 100) / 100, status: 'active', detail: `${gi3Money(cash)} of ${gi3Money(target)}`, milestones: ms, blockers };
    }
    case 'control_n_regions': {
      const have = Object.values(world.regions).filter(r => r.controlledByPlayer).length;
      const n = g.count || 1;
      const ms: GI3StrategyMilestone[] = Array.from(new Set([Math.max(1, n - 2), Math.max(1, n - 1), n])).map((v, i) => ({ id: `${g.id}_m${i}`, goalId: g.id, label: `${v} regions`, type: 'regions', target: v, current: have, unit: 'regions', status: have >= v ? 'reached' : 'pending', progress: Math.min(1, have / v), completionCondition: `control ${v} regions`, deadlineTurn: v === n ? g.deadlineTurn : null, confidence: 'high' }));
      if (have >= n) return { progress: 1, status: 'completed', detail: `${have} of ${n} regions`, milestones: ms, blockers };
      return { progress: Math.round((have / n) * 100) / 100, status: 'active', detail: `${have} of ${n} regions`, milestones: ms, blockers };
    }
    case 'complete_project': {
      const p = world.projects.find(x => x.id === g.projectId);
      if (!p) return { progress: 0, status: 'failed', detail: 'the project is no longer available', milestones: [], blockers };
      const funded = p.totalCost ? p.invested / p.totalCost : 0;
      const done = /complete|built|finished|operational/i.test(p.status) || (p.totalCost > 0 && p.remaining <= 0);
      const ms: GI3StrategyMilestone[] = [0.5, 0.75, 1].map((f, i) => ({ id: `${g.id}_m${i}`, goalId: g.id, label: `${Math.round(f * 100)}% funded`, type: 'project_funding', target: Math.round(f * 100), current: Math.round(funded * 100), unit: '%', status: funded >= f ? 'reached' : 'pending', progress: Math.min(1, funded / f), completionCondition: `${p.title} ${Math.round(f * 100)}% funded`, deadlineTurn: f === 1 ? g.deadlineTurn : null, confidence: 'high' }));
      if (done) return { progress: 1, status: 'completed', detail: `${p.title} is complete`, milestones: ms, blockers };
      if (p.requiredDevTier !== null && p.regionDevTier !== null && p.regionDevTier < p.requiredDevTier) blockers.push({ goalId: g.id, kind: 'project', label: `${p.title} needs development tier ${p.requiredDevTier} (the region is tier ${p.regionDevTier})`, chain: [g.label, 'regional development requirement'] });
      if (p.remaining > free) blockers.push({ goalId: g.id, kind: 'money', label: `${p.title} still needs ${gi3Money(p.remaining)}; ${gi3Money(free)} is free${reserve ? ` above your ${gi3Money(reserve)} reserve` : ''}`, chain: [g.label, `${gi3Money(p.remaining)} remaining`], shortfall: p.remaining - free });
      return { progress: Math.round(funded * 100) / 100, status: blockers.length ? 'blocked' : 'active', detail: `${Math.round(funded * 100)}% funded`, milestones: ms, blockers };
    }
    case 'focus_contracts': {
      const done = world.contracts.filter(k => k.assignedToPlayer && /complete/i.test(k.status)).length - (g.baseline || 0);
      const activeOnes = world.contracts.filter(k => k.assignedToPlayer && !/complete|fail|expire/i.test(k.status)).length;
      if (done >= 1) return { progress: 1, status: 'completed', detail: 'a contract was completed', milestones: [], blockers };
      if (!activeOnes && !world.contracts.some(k => /available/i.test(k.status))) blockers.push({ goalId: g.id, kind: 'prerequisite', label: 'No contract is available or active right now', chain: [g.label] });
      return { progress: activeOnes ? 0.5 : 0, status: blockers.length ? 'blocked' : 'active', detail: activeOnes ? `${activeOnes} contract(s) in progress` : 'no active contract yet', milestones: [], blockers };
    }
    case 'eliminate_debt': {
      const debt = world.player.debtTotal;
      if (debt <= 0) return { progress: 1, status: 'completed', detail: 'no debt', milestones: [], blockers };
      const base = Math.max(debt, g.baseline || debt);
      return { progress: Math.round((1 - debt / base) * 100) / 100, status: 'active', detail: `${gi3Money(debt)} still owed`, milestones: [{ id: `${g.id}_zero`, goalId: g.id, label: 'Debt cleared', type: 'debt', target: 0, current: debt, unit: '$', status: 'pending', progress: 1 - debt / base, completionCondition: 'debt = $0', deadlineTurn: g.deadlineTurn, confidence: 'high' }], blockers };
    }
    case 'increase_net_worth': {
      const value = world.win?.playerValue ?? world.player.money;
      const target = g.amount || Math.round((g.baseline || value) * 1.25);
      if (value >= target) return { progress: 1, status: 'completed', detail: `${gi3Money(value)}`, milestones: [], blockers };
      return { progress: Math.round(Math.min(1, value / target) * 100) / 100, status: 'active', detail: `${gi3Money(value)} of ${gi3Money(target)}`, milestones: [], blockers };
    }
  }
}

export interface GI3Evaluation {
  state: GI3StrategyState;
  progress: GI3ProgressState | null;
  events: GI3StrategyEvent[];
  replan: GI3ReplanDecision;
}

function gi3Significance(kind: GI3EventKind): GI3StrategyEvent['significance'] {
  return kind === 'region_lost' || kind === 'goal_failed' ? 'critical' : ['reserve_breached', 'contingency_triggered', 'region_at_risk', 'phase_changed', 'strategy_achieved', 'assumption_violated'].includes(kind) ? 'major'
    : ['milestone_reached', 'goal_completed', 'region_secured', 'contract_completed', 'team_plan_changed', 'contingency_resolved', 'goal_blocked', 'drift_detected'].includes(kind) ? 'meaningful' : 'minor';
}

/**
 * Event-driven evaluation. STATUS REFRESH (progress, milestones, blockers, phase readiness) every time;
 * REPLAN (goal order/phase/contingency response) only on material triggers, with a cooldown, minimum
 * phase duration and player locks — so small value changes never make the strategy oscillate.
 */
export function evaluateGI3Strategy(stateIn: GI3StrategyState | null | undefined, world: GIWorld): GI3Evaluation {
  const state = stateIn || createEmptyGI3StrategyState();
  const c0 = state.active;
  const noReplan: GI3ReplanDecision = { replan: false, reason: 'no active strategy', trigger: null, changes: [] };
  if (!c0 || c0.status !== 'active') return { state, progress: state.progress, events: [], replan: noReplan };
  const turn = world.turn;
  let c: GI3StrategyContract = { ...c0, goals: c0.goals.map(g => ({ ...g })), contingencies: c0.contingencies.map(x => ({ ...x })), assumptions: c0.assumptions.map(a => ({ ...a })) };
  const prev = state.progress && state.progress.strategyId === c.id ? state.progress : null;
  const events: GI3StrategyEvent[] = [];
  const ev = (kind: GI3EventKind, summary: string, goalId?: string) => events.push({ id: `g3e_${turn}_${kind}_${gi3Hash(summary)}`, turn, kind, significance: gi3Significance(kind), summary, goalId });
  const live = () => c.goals.filter(g => g.status !== 'removed');
  // 1) Goal evaluation from canonical state.
  const evals = new Map(live().map(g => [g.id, gi3EvaluateGoal(g, c, world)]));
  const regionStatus: GI3ProgressState['regionStatus'] = {};
  live().filter(g => g.regionId).forEach(g => { regionStatus[g.regionId!] = gi3RegionStatus(world, g.regionId!); });
  // 2) Region events (compared with the last observed status).
  Object.entries(regionStatus).forEach(([code, st]) => {
    const before = prev?.regionStatus[code];
    if (!before) return;
    const heldBefore = before.startsWith('held');
    if (heldBefore && st === 'not_held') ev('region_lost', `${code} was lost`);
    if (!heldBefore && st.startsWith('held')) ev('region_secured', `${code} is now under your control`);
    if (before !== 'held_at_risk' && st === 'held_at_risk') ev('region_at_risk', `${code} is now at risk: a visible rival can afford to take it`);
  });
  // 3) Contingencies (fire once per arming; resolved when the condition stops holding).
  const { cash } = gi3CashMeasure(c, world);
  c.contingencies = c.contingencies.map(x => {
    const st = x.trigger.regionId ? regionStatus[x.trigger.regionId] || gi3RegionStatus(world, x.trigger.regionId) : null;
    const active = x.trigger.kind === 'region_critical' ? st === 'held_at_risk' : x.trigger.kind === 'region_lost' ? st === 'not_held' : x.trigger.kind === 'cash_below' ? cash < (x.trigger.threshold || 0) : false;
    if (active && x.status !== 'triggered') { ev('contingency_triggered', x.label); return { ...x, status: 'triggered' as const }; }
    if (!active && x.status === 'triggered') { ev('contingency_resolved', `Resolved: ${x.label}`); return { ...x, status: 'resolved' as const }; }
    return x;
  });
  // 4) Assumptions.
  c.assumptions = c.assumptions.map(a => {
    const violated = a.kind === 'region_stable' ? regionStatus[a.regionId || ''] === 'held_at_risk' || regionStatus[a.regionId || ''] === 'not_held'
      : a.kind === 'no_new_debt' ? world.player.debtTotal > 0 && c.constraints.loanPolicy === 'forbidden' && (prev ? world.player.debtTotal > prev.resourceStatus.debt : false)
      : a.kind === 'teammate_economy' ? Boolean(world.systems?.teammates.find(m => m.id === a.actorId)?.inRecovery) : false;
    if (violated && a.status === 'holding') { ev('assumption_violated', `Assumption no longer holds: ${a.label}`); return { ...a, status: 'violated' as const }; }
    if (!violated && a.status === 'violated') return { ...a, status: 'holding' as const };
    return a;
  });
  // 5) Replan decision (material triggers only).
  const decision: GI3ReplanDecision = { replan: false, reason: 'status refresh', trigger: null, changes: [] };
  const cooling = c.lastReplanTurn !== null && turn - c.lastReplanTurn < GI3_LIMITS.replanCooldownTurns;
  const lost = events.filter(e => e.kind === 'region_lost');
  const lostCodes = lost.map(e => e.summary.split(' ')[0]).filter(code => c.goals.some(g => g.regionId === code && g.status !== 'removed' && (g.type === 'protect_region' || (g.type === 'control_region' && (g.status === 'completed' || g.status === 'maintained')))));
  if (lostCodes.length) {
    // Critical: a held strategy region was lost → retake it first; expansion waits (it stays a goal).
    lostCodes.forEach(code => {
      c.goals = c.goals.map(g => (g.regionId === code && g.status !== 'removed' && (g.type === 'protect_region' || g.status === 'completed' || g.status === 'maintained') ? { ...g, type: 'control_region' as const, id: `g3_control_region_${code}`, order: -100, status: 'pending' as const, retake: true } : g));
      decision.changes.push(`${code}: protect → retake first`);
    });
    decision.replan = true; decision.trigger = lostCodes.map(code => `${code} was lost`).join('; '); decision.reason = 'A protected region was lost, so retaking it comes before later phases.';
  }
  const failedGoal = live().find(g => evals.get(g.id)?.status === 'failed' && g.status !== 'failed');
  if (failedGoal) { ev('goal_failed', `${failedGoal.label} can no longer be achieved (${evals.get(failedGoal.id)!.detail})`, failedGoal.id); c.goals = c.goals.map(g => (g.id === failedGoal.id ? { ...g, status: 'failed' as const } : g)); }
  if (decision.replan && cooling && c.revisions.length) {
    // Hysteresis: a repeat within the replan cooldown restructures the goals (safety first) but is folded
    // into the current revision instead of producing a new one — no revision churn, no thrashing.
    c.goals = gi3NormalizeGoals(c.goals, world);
    const last = c.revisions[c.revisions.length - 1];
    c.revisions = [...c.revisions.slice(0, -1), { ...last, changes: Array.from(new Set([...last.changes, ...decision.changes])).slice(-8) }];
    c.summary = gi3Summary(c);
    decision.replan = false; decision.reason = `${decision.reason} (folded into rev ${c.revision}: replan cooldown)`;
  } else if (decision.replan) {
    c.goals = gi3NormalizeGoals(c.goals, world);
    c.revision += 1; c.lastReplanTurn = turn; c.updatedTurn = turn;
    c.revisions = [...c.revisions, { revision: c.revision, turn, trigger: decision.trigger || decision.reason, changes: decision.changes, reason: decision.reason, source: 'automatic' as const, confidence: 'high' as const }].slice(-GI3_LIMITS.revisions);
    c.summary = gi3Summary(c);
  } else if (cooling) decision.reason = `status refresh (replan cooldown until turn ${(c.lastReplanTurn || 0) + GI3_LIMITS.replanCooldownTurns})`;
  // Re-evaluate after any structural change.
  let evals2 = new Map(live().map(g => [g.id, gi3EvaluateGoal(g, c, world)]));
  // 6) Goal status + phase. A goal completes only on real completion; protection is "maintained".
  let retaken = false;
  c.goals = c.goals.map(g => {
    if (g.status === 'removed' || g.status === 'failed') return g;
    const e = evals2.get(g.id)!;
    const prevStatus = prev?.goalProgress[g.id]?.status;
    const done = e.status === 'completed' || e.status === 'maintained';
    if (done && prevStatus && prevStatus !== 'completed' && prevStatus !== 'maintained') ev('goal_completed', `${g.label}: ${e.detail}`, g.id);
    // A completed retake becomes protection again (hold what was won back).
    if (g.retake && g.type === 'control_region' && e.status === 'completed' && g.regionId) { retaken = true; return { ...g, type: 'protect_region' as const, id: `g3_protect_region_${g.regionId}`, label: `Protect ${gi3RegionName(world, g.regionId)}`, status: 'maintained' as const, retake: false }; }
    return { ...g, status: e.status };
  });
  if (retaken) {
    c.goals = gi3NormalizeGoals(c.goals, world);
    evals2 = new Map(live().map(g => [g.id, gi3EvaluateGoal(g, c, world)]));
  }
  const liveGoals = live();
  const triggeredProtect = c.contingencies.find(x => x.status === 'triggered' && x.effect === 'prioritize_protect');
  let phaseIndex = liveGoals.findIndex(g => g.status !== 'completed' && g.status !== 'maintained' && g.status !== 'failed');
  if (triggeredProtect?.trigger.regionId) {
    const idx = liveGoals.findIndex(g => g.regionId === triggeredProtect.trigger.regionId);
    if (idx >= 0 && (phaseIndex < 0 || idx < phaseIndex || liveGoals[phaseIndex]?.type === 'control_region')) phaseIndex = idx;
  }
  if (phaseIndex < 0) phaseIndex = liveGoals.length;   // every goal done
  // Minimum phase duration: never step BACK to an earlier phase within the same turn unless critical.
  if (phaseIndex < c.phaseIndex && turn - c.phaseEnteredTurn < GI3_LIMITS.minPhaseTurns && !events.some(e => e.significance === 'critical' || e.kind === 'contingency_triggered')) phaseIndex = c.phaseIndex;
  if (!world.olderMatch && v111OnlyHolding(liveGoals)) phaseIndex = 0;
  if (phaseIndex !== c.phaseIndex) {
    const from = liveGoals[c.phaseIndex]?.label || 'start';
    const to = liveGoals[phaseIndex]?.label || 'complete';
    ev('phase_changed', `Phase ${Math.min(c.phaseIndex, liveGoals.length) + 1} (${from}) → phase ${Math.min(phaseIndex, liveGoals.length) + 1} (${to})${triggeredProtect && liveGoals[phaseIndex]?.regionId === triggeredProtect.trigger.regionId ? ` because ${triggeredProtect.label.toLowerCase()}` : ''}`);
    if (triggeredProtect && phaseIndex < c.phaseIndex) {
      c.revision += 1; c.lastReplanTurn = turn;
      c.revisions = [...c.revisions, { revision: c.revision, turn, trigger: triggeredProtect.label, changes: [`phase returned to ${to}`], reason: `${triggeredProtect.trigger.regionId} became critical, so expansion waits while it is stabilised.`, source: 'automatic' as const, confidence: 'high' as const }].slice(-GI3_LIMITS.revisions);
      decision.replan = true; decision.trigger = triggeredProtect.label; decision.reason = 'contingency'; decision.changes.push(`phase → ${to}`);
    }
    c.phaseIndex = phaseIndex; c.phaseEnteredTurn = turn;
  }
  // 7) Milestones, blockers (incl. Team OS feedback), resources, responsibilities.
  const milestones = liveGoals.flatMap(g => evals2.get(g.id)?.milestones || []);
  milestones.forEach(m => { const before = prev?.milestones.find(x => x.id === m.id); if (before && before.status !== 'reached' && m.status === 'reached') ev(m.type === 'cash' ? 'cash_threshold_crossed' : 'milestone_reached', `Milestone reached: ${m.label}`, m.goalId); });
  const current = liveGoals[phaseIndex] || null;
  const blockers: GI3Blocker[] = current ? [...(evals2.get(current.id)?.blockers || [])] : [];
  if (world.team?.enabled && current) {
    // Team OS discovers execution reality (Treasury / Governor / task blockers); GI3 surfaces it, never re-decides it.
    world.team.evaluation.fundingIntents.filter(f => !current.regionId || world.team!.state.contract?.taskGraph.find(t => t.id === f.taskId)?.regionId === current.regionId).slice(0, 2).forEach(f => blockers.push({ goalId: current.id, kind: f.governorReason ? 'governor' : 'treasury', label: `${teamName(world, f.actorId)} can safely fund ${gi3Money(f.actorSafe)} of ${gi3Money(f.required)} for “${f.purpose}”${f.treasuryCanCover ? ' — a Treasury request is the suggested path' : ' — the Treasury cannot cover the gap yet'}`, chain: [current.label, f.purpose, f.governorReason ? `Economy Governor: ${f.governorReason}` : 'funding gap'], shortfall: f.gap }));
    (world.team.state.contract?.taskGraph || []).filter(t => t.status === 'blocked' && t.regionId && t.regionId === current.regionId && !t.id.startsWith('task_fund_')).slice(0, 1).forEach(t => { if (!blockers.some(b => b.label.includes(t.label))) blockers.push({ goalId: current.id, kind: 'team_task', label: `Team task “${t.label}” is blocked: ${t.blockers[0] || 'no reason recorded'}`, chain: [current.label, t.label] }); });
  }
  const reserve = c.constraints.minimumCashReserve;
  if (reserve && cash < reserve && !(prev && prev.resourceStatus.cash < reserve)) ev('reserve_breached', `Cash ${gi3Money(cash)} is below your ${gi3Money(reserve)} strategy reserve`);
  if (prev && world.player.debtTotal > prev.resourceStatus.debt) ev('debt_changed', `Debt rose to ${gi3Money(world.player.debtTotal)}`);
  if (world.team?.enabled && prev && state.events.length && world.team.state.contract && !state.events.some(e => e.kind === 'team_plan_changed' && e.summary.includes(`rev ${world.team!.state.contract!.revision}`))) {
    const teamRev = world.team.state.contract.revision;
    const lastSeen = state.events.filter(e => e.kind === 'team_plan_changed').slice(-1)[0];
    if (lastSeen && !lastSeen.summary.includes(`rev ${teamRev}`)) ev('team_plan_changed', `Team strategy moved to rev ${teamRev}`);
  }
  const responsibilityStatus = c.responsibilities.map(r => {
    const task = world.team?.state.contract?.taskGraph.find(t => t.assignedActorIds.includes(r.actorId === 'player' ? world.player.id : r.actorId) && ['ready', 'active', 'blocked'].includes(t.status));
    return { actorId: r.actorId, focus: r.focus, regionId: r.regionId, status: task ? `${task.label} (${task.status})` : 'no active team task' };
  });
  // 8) Overall state.
  const weights = liveGoals.map(g => (g.role === 'primary' ? 2 : 1));
  const overall = liveGoals.length ? Math.round((liveGoals.reduce((s, g, i) => s + (evals2.get(g.id)?.progress || 0) * weights[i], 0) / weights.reduce((a, b) => a + b, 0)) * 100) / 100 : 0;
  // V11.1: "hold Queensland and avoid Tasmania" was called complete the moment it was stored, and Tasmania was recommended again. (A match from before 11.1 keeps that: the phase orders the teammates.)
  const holding = !world.olderMatch && v111OnlyHolding(liveGoals);
  const allDone = !holding && liveGoals.length > 0 && liveGoals.every(g => g.status === 'completed' || g.status === 'maintained');
  const anyFailed = liveGoals.some(g => g.status === 'failed');
  const atRisk = Object.values(regionStatus).includes('held_at_risk') || (reserve !== null && cash < reserve);
  const trend: GI3ProgressState['trend'] = !prev ? 'unknown' : overall > prev.overallProgress + 0.02 ? 'improving' : overall < prev.overallProgress - 0.02 ? 'worsening' : 'flat';
  const onTrack: GI3OnTrack = allDone ? 'completed' : anyFailed ? 'needs_decision' : lost.length ? 'blocked' : atRisk ? 'at_risk'
    : prev && (prev.onTrack === 'at_risk' || prev.onTrack === 'blocked') && trend === 'improving' ? 'recovering'
    : current && evals2.get(current.id)?.status === 'blocked' && trend !== 'improving' ? 'blocked' : 'on_track';
  if (allDone && c.status === 'active') {
    ev('strategy_achieved', `Strategy achieved: ${c.summary}`);
    c = { ...c, status: 'achieved', updatedTurn: turn };
  }
  const nextMove = current ? gi3NextMove(current, evals2.get(current.id)!, c, world) : null;
  const progress: GI3ProgressState = {
    strategyId: c.id, revision: c.revision, phaseIndex,
    goalProgress: Object.fromEntries(liveGoals.map(g => [g.id, { progress: evals2.get(g.id)?.progress || 0, status: g.status, detail: evals2.get(g.id)?.detail || '' }])),
    milestones, blockers,
    resourceStatus: { cash, cashSource: gi3CashMeasure(c, world).source, reserve, freeAboveReserve: Math.max(0, cash - (reserve || 0)), debt: world.player.debtTotal, loanPolicy: c.constraints.loanPolicy },
    regionStatus, responsibilityStatus, onTrack, trend, overallProgress: overall, nextMove,
    lastMeaningfulEvent: events.filter(e => e.significance !== 'minor').slice(-1)[0]?.summary || prev?.lastMeaningfulEvent || null,
    updatedTurn: turn
  };
  // Achieved / impossible → a player notice (never an automatic new long-term goal).
  let notices = state.notices;
  if (c.status === 'achieved') notices = [...notices, { id: `g3n_achieved_${c.id}`, kind: 'achieved' as const, text: 'Strategy complete. Want to set a new one?', revision: c.revision, turn, dismissed: false }];
  if (anyFailed && !notices.some(n => n.kind === 'impossible' && n.revision === c.revision)) notices = [...notices, { id: `g3n_impossible_${c.id}_${c.revision}`, kind: 'impossible' as const, text: `${liveGoals.find(g => g.status === 'failed')?.label} can no longer be achieved. Update the strategy?`, revision: c.revision, turn, dismissed: false }];
  const nextState: GI3StrategyState = {
    ...state,
    active: c,
    progress,
    events: [...state.events, ...events.filter(e => e.significance !== 'minor' && !state.events.some(x => x.id === e.id))].slice(-GI3_LIMITS.events),
    notices: notices.slice(-GI3_LIMITS.notices)
  };
  return { state: nextState, progress, events, replan: decision };
}

/** The action that best advances the current phase (a strategic pointer; Contextual Actions picks the legal move). */
function gi3NextMove(g: GI3StrategyGoal, e: { status: GI3GoalStatus; blockers: GI3Blocker[] }, c: GI3StrategyContract, world: GIWorld): { label: string; reason: string } {
  const loanNote = c.constraints.loanPolicy !== 'allowed' ? ' without new loans' : '';
  switch (g.type) {
    case 'protect_region': return e.status === 'active' ? { label: `Reinforce ${g.regionId}`, reason: `${g.regionId} is at risk and protecting it is the current phase.` } : e.status === 'blocked' ? { label: `Retake ${g.regionId}`, reason: `${g.regionId} is not under your control.` } : v111OnlyHolding(c.goals.filter(x => x.status !== 'removed')) ? { label: `Hold ${v111NameList(c.goals.filter(x => x.status !== 'removed').map(x => x.regionId || ''))}`, reason: `${v111RegionRiskText(v111WorldRegionRisk(world, g.regionId || ''), gi3RegionName(world, g.regionId))}.` } : { label: 'Build cash for the next phase', reason: `${g.regionId} is stable, so the plan moves on.` };
    case 'reach_cash': return { label: `Earn income${loanNote}`, reason: e.blockers[0]?.label || 'The cash milestone is the current phase.' };
    case 'control_region': return e.status === 'blocked' ? { label: `Save toward ${g.regionId}${loanNote}`, reason: e.blockers[0]?.label || '' } : { label: world.regions[g.regionId || '']?.isHere ? `Deposit to take ${g.regionId}` : `Travel to ${g.regionId}`, reason: `The expansion into ${g.regionId} is funded.` };
    case 'control_n_regions': return { label: 'Take the cheapest available region', reason: 'Each region counts toward the target.' };
    case 'complete_project': return { label: `Fund ${world.projects.find(p => p.id === g.projectId)?.title || 'the project'}`, reason: e.blockers[0]?.label || 'Funding moves the project milestones.' };
    case 'focus_contracts': return { label: 'Work on an active contract', reason: 'Finishing a contract is the current phase.' };
    case 'eliminate_debt': return { label: 'Repay debt', reason: 'Clearing debt is the current phase.' };
    case 'increase_net_worth': return { label: 'Grow net worth', reason: 'Net worth is the current phase.' };
  }
}

// ---- Signatures, persistence, ledger ---------------------------------------------------------------

export function gi3StrategySignature(state: GI3StrategyState | null | undefined): string {
  const c = state?.active;
  const p = state?.progress;
  if (!c) return `none:${(state?.history || []).length}`;
  return gi3Hash([
    c.id, c.status, c.revision, c.phaseIndex, c.goals.map(g => `${g.id}:${g.status}`).join(','), c.contingencies.map(x => `${x.id}:${x.status}`).join(','), c.assumptions.map(a => `${a.id}:${a.status}`).join(','),
    p ? [p.onTrack, p.phaseIndex, Object.entries(p.goalProgress).map(([k, v]) => `${k}:${Math.round(v.progress * 20)}`).join(','), p.milestones.map(m => `${m.id}:${m.status}`).join(','), p.blockers.map(b => `${b.kind}:${Math.round((b.shortfall || 0) / 500)}`).join(','), Math.round(p.resourceStatus.cash / 500), Object.entries(p.regionStatus).map(([k, v]) => `${k}:${v}`).join(',')].join('|') : '',
    state!.events.length, state!.notices.filter(n => !n.dismissed).length, state!.recentPlayerActions.length, state!.lastObservedLedgerId || ''
  ].join('|'));
}

export function gi3LedgerEvents(prev: GI3StrategyState | null | undefined, next: GI3StrategyState): Array<{ kind: string; summary: string }> {
  const out: Array<{ kind: string; summary: string }> = [];
  const pc = prev?.active || null;
  const nc = next.active;
  if (nc && (!pc || pc.id !== nc.id) && nc.status === 'active') out.push({ kind: 'strategy_activated', summary: `Strategy activated: ${nc.summary}` });
  if (nc && pc && pc.id === nc.id && nc.revision !== pc.revision) {
    const r = nc.revisions[nc.revisions.length - 1];
    out.push({ kind: r?.source === 'automatic' ? 'strategy_replan' : 'strategy_modified', summary: `Strategy rev ${nc.revision}: ${r ? `${r.trigger} — ${r.changes.slice(0, 3).join('; ')}` : 'updated'}` });
  }
  if (nc && pc && pc.id === nc.id && pc.status !== nc.status) out.push({ kind: `strategy_${nc.status}`, summary: `Strategy ${nc.status}: ${nc.summary}` });
  const newEvents = next.events.filter(e => !(prev?.events || []).some(x => x.id === e.id) && ['phase_changed', 'milestone_reached', 'cash_threshold_crossed', 'contingency_triggered', 'region_lost', 'goal_failed', 'strategy_achieved', 'reserve_breached'].includes(e.kind));
  newEvents.forEach(e => out.push({ kind: `strategy_${e.kind}`, summary: e.summary }));
  if (!nc && pc) out.push({ kind: 'strategy_ended', summary: `Strategy ended: ${pc.summary}` });
  return out.slice(0, 6);
}

export function sanitizeGI3StrategyState(raw: unknown): GI3StrategyState {
  const out = createEmptyGI3StrategyState();
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as any;
  const arr = (v: unknown) => (Array.isArray(v) ? v : []);
  const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d);
  const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const c = r.active;
  if (c && typeof c === 'object' && typeof c.id === 'string' && Array.isArray(c.goals)) {
    const goals: GI3StrategyGoal[] = arr(c.goals).filter((g: any) => g && typeof g.id === 'string' && typeof g.type === 'string').slice(0, GI3_LIMITS.goals + 4).map((g: any) => ({
      id: g.id, type: g.type, label: str(g.label), order: num(g.order), role: ['primary', 'secondary', 'supporting'].includes(g.role) ? g.role : 'supporting', dependsOn: arr(g.dependsOn).map(String).slice(0, 3),
      regionId: g.regionId ? String(g.regionId) : undefined, amount: typeof g.amount === 'number' ? g.amount : undefined, count: typeof g.count === 'number' ? g.count : undefined, projectId: g.projectId ? String(g.projectId) : undefined,
      baseline: typeof g.baseline === 'number' ? g.baseline : undefined, owner: str(g.owner, 'player'), status: ['pending', 'active', 'completed', 'maintained', 'blocked', 'failed', 'removed'].includes(g.status) ? g.status : 'pending', retake: g.retake === true || undefined, locked: g.locked === true, deadlineTurn: typeof g.deadlineTurn === 'number' ? g.deadlineTurn : null
    }));
    const k = c.constraints || {};
    out.active = {
      id: c.id, ownerActorId: str(c.ownerActorId, 'player'), status: ['draft', 'active', 'paused', 'achieved', 'failed', 'superseded', 'abandoned'].includes(c.status) ? c.status : 'paused', revision: num(c.revision, 1),
      createdTurn: num(c.createdTurn), updatedTurn: num(c.updatedTurn), source: str(c.source, 'player_command') as GI3StrategySource, scope: ['personal', 'team', 'hybrid'].includes(c.scope) ? c.scope : 'personal',
      mission: { kind: ['regions', 'net_worth', 'money', 'custom'].includes(c.mission?.kind) ? c.mission.kind : 'custom', label: str(c.mission?.label, 'Player strategy') },
      goals, primaryGoalId: typeof c.primaryGoalId === 'string' ? c.primaryGoalId : goals[0]?.id || null,
      constraints: { loanPolicy: ['allowed', 'avoid', 'forbidden'].includes(k.loanPolicy) ? k.loanPolicy : 'allowed', minimumCashReserve: typeof k.minimumCashReserve === 'number' ? k.minimumCashReserve : null, maximumSpendFraction: typeof k.maximumSpendFraction === 'number' ? k.maximumSpendFraction : null, deprioritizedRegions: arr(k.deprioritizedRegions).map(String).slice(0, 8), droppedTopics: arr(k.droppedTopics).map(String).slice(0, 6) },
      responsibilities: arr(c.responsibilities).filter((x: any) => x && x.actorId).slice(0, 6).map((x: any) => ({ actorId: String(x.actorId), focus: x.focus, regionId: x.regionId ? String(x.regionId) : undefined, untilCash: typeof x.untilCash === 'number' ? x.untilCash : null })),
      teamIntent: c.teamIntent && typeof c.teamIntent === 'object' ? sanitizeTeamCommandIntent(c.teamIntent) : null,
      contingencies: arr(c.contingencies).filter((x: any) => x && x.id).slice(0, 6).map((x: any) => ({ id: String(x.id), label: str(x.label), trigger: { kind: ['region_critical', 'region_lost', 'cash_below'].includes(x.trigger?.kind) ? x.trigger.kind : 'region_critical', regionId: x.trigger?.regionId, threshold: typeof x.trigger?.threshold === 'number' ? x.trigger.threshold : undefined }, effect: x.effect === 'pause_expansion' ? 'pause_expansion' : 'prioritize_protect', status: ['armed', 'triggered', 'resolved'].includes(x.status) ? x.status : 'armed', source: x.source === 'player' ? 'player' : 'default' })),
      assumptions: arr(c.assumptions).filter((x: any) => x && x.id).slice(0, 6).map((x: any) => ({ id: String(x.id), label: str(x.label), kind: x.kind, regionId: x.regionId, actorId: x.actorId, confidence: ['low', 'moderate', 'high'].includes(x.confidence) ? x.confidence : 'moderate', status: x.status === 'violated' ? 'violated' : 'holding' })),
      successConditions: arr(c.successConditions).map(String).slice(0, 8), failureConditions: arr(c.failureConditions).map(String).slice(0, 8),
      timeHorizon: { kind: ['multi_turn', 'turns', 'endgame'].includes(c.timeHorizon?.kind) ? c.timeHorizon.kind : 'multi_turn', turns: typeof c.timeHorizon?.turns === 'number' ? c.timeHorizon.turns : null },
      confidence: ['high', 'moderate', 'low'].includes(c.confidence) ? c.confidence : 'moderate',
      locks: { mission: c.locks?.mission === true, primaryGoal: c.locks?.primaryGoal === true, reserve: c.locks?.reserve === true, regions: arr(c.locks?.regions).map(String).slice(0, 8), responsibilities: c.locks?.responsibilities === true, ordering: c.locks?.ordering === true },
      revisions: arr(c.revisions).slice(-GI3_LIMITS.revisions).map((x: any) => ({ revision: num(x?.revision), turn: num(x?.turn), trigger: str(x?.trigger), changes: arr(x?.changes).map(String).slice(0, 8), reason: str(x?.reason), source: ['player', 'automatic', 'team_os'].includes(x?.source) ? x.source : 'player', confidence: ['high', 'moderate', 'low'].includes(x?.confidence) ? x.confidence : 'moderate' })),
      summary: str(c.summary), originalText: str(c.originalText).slice(0, 300), phaseIndex: num(c.phaseIndex), phaseEnteredTurn: num(c.phaseEnteredTurn), lastReplanTurn: typeof c.lastReplanTurn === 'number' ? c.lastReplanTurn : null
    };
  }
  const p = r.progress;
  if (out.active && p && typeof p === 'object' && p.strategyId === out.active.id) {
    out.progress = {
      strategyId: p.strategyId, revision: num(p.revision), phaseIndex: num(p.phaseIndex),
      goalProgress: Object.fromEntries(Object.entries(p.goalProgress && typeof p.goalProgress === 'object' ? p.goalProgress : {}).slice(0, 12).map(([k, v]: [string, any]) => [k, { progress: num(v?.progress), status: v?.status || 'pending', detail: str(v?.detail) }])),
      milestones: arr(p.milestones).slice(0, 24), blockers: arr(p.blockers).slice(0, 8),
      resourceStatus: { cash: num(p.resourceStatus?.cash), cashSource: p.resourceStatus?.cashSource === 'team' ? 'team' : 'player', reserve: typeof p.resourceStatus?.reserve === 'number' ? p.resourceStatus.reserve : null, freeAboveReserve: num(p.resourceStatus?.freeAboveReserve), debt: num(p.resourceStatus?.debt), loanPolicy: ['allowed', 'avoid', 'forbidden'].includes(p.resourceStatus?.loanPolicy) ? p.resourceStatus.loanPolicy : 'allowed' },
      regionStatus: p.regionStatus && typeof p.regionStatus === 'object' ? p.regionStatus : {}, responsibilityStatus: arr(p.responsibilityStatus).slice(0, 6),
      onTrack: p.onTrack || 'on_track', trend: p.trend || 'unknown', overallProgress: num(p.overallProgress), nextMove: p.nextMove && typeof p.nextMove === 'object' ? { label: str(p.nextMove.label), reason: str(p.nextMove.reason) } : null,
      lastMeaningfulEvent: typeof p.lastMeaningfulEvent === 'string' ? p.lastMeaningfulEvent : null, updatedTurn: num(p.updatedTurn)
    };
  }
  out.events = arr(r.events).filter((e: any) => e && e.id).slice(-GI3_LIMITS.events).map((e: any) => ({ id: String(e.id), turn: num(e.turn), kind: e.kind, significance: e.significance || 'minor', summary: str(e.summary).slice(0, 200), goalId: e.goalId }));
  out.history = arr(r.history).slice(-GI3_LIMITS.history).map((h: any) => ({ id: str(h?.id), summary: str(h?.summary), status: h?.status || 'superseded', endedTurn: num(h?.endedTurn), revisions: num(h?.revisions) }));
  out.recentPlayerActions = arr(r.recentPlayerActions).slice(-GI3_LIMITS.recentActions).map((a: any) => ({ turn: num(a?.turn), category: str(a?.category), key: str(a?.key) }));
  out.lastObservedLedgerId = typeof r.lastObservedLedgerId === 'string' ? r.lastObservedLedgerId : null;
  out.notices = arr(r.notices).slice(-GI3_LIMITS.notices).map((n: any) => ({ id: str(n?.id), kind: n?.kind || 'divergence', text: str(n?.text), revision: num(n?.revision), turn: num(n?.turn), dismissed: n?.dismissed === true }));
  return out;
}

// ---- Lifecycle (strategic state only — never gameplay) ----------------------------------------------

export function activateGI3Strategy(state: GI3StrategyState, draft: GI3StrategyContract, turn: number, note: string): GI3StrategyState {
  const prev = state.active;
  const replacing = prev && prev.id !== draft.id && (prev.status === 'active' || prev.status === 'paused');
  const history = replacing ? [...state.history, { id: prev!.id, summary: prev!.summary, status: 'superseded' as const, endedTurn: turn, revisions: prev!.revisions.length }].slice(-GI3_LIMITS.history) : state.history;
  const sameStrategy = prev && prev.id === draft.id;
  const revisionEntry: GI3StrategyRevision = { revision: draft.revision, turn, trigger: note, changes: sameStrategy ? ['player edit'] : ['strategy created'], reason: sameStrategy ? 'Player correction' : 'Player activated a new strategy', source: 'player', confidence: draft.confidence };
  const active: GI3StrategyContract = { ...draft, status: 'active', updatedTurn: turn, revisions: [...draft.revisions, revisionEntry].slice(-GI3_LIMITS.revisions) };
  return { ...state, active, progress: sameStrategy ? state.progress : null, history, notices: state.notices.filter(n => n.dismissed || n.kind === 'achieved' ? false : true) };
}

export function controlGI3Strategy(state: GI3StrategyState, control: GI3Control, turn: number): { state: GI3StrategyState; message: string } {
  const c = state.active;
  if (!c) return { state, message: 'There is no active strategy.' };
  const rev = (status: GI3StrategyStatus, reason: string): GI3StrategyContract => ({ ...c, status, revision: c.revision + 1, updatedTurn: turn, revisions: [...c.revisions, { revision: c.revision + 1, turn, trigger: `player ${control}`, changes: [`status ${c.status} → ${status}`], reason, source: 'player' as const, confidence: 'high' as const }].slice(-GI3_LIMITS.revisions) });
  switch (control) {
    case 'pause': return { state: { ...state, active: rev('paused', 'Paused by the player') }, message: 'Strategy paused. Tracking and recommendations stop until you resume it.' };
    case 'resume': return { state: { ...state, active: rev('active', 'Resumed by the player') }, message: 'Strategy resumed.' };
    case 'abandon': return { state: { ...state, active: null, progress: null, history: [...state.history, { id: c.id, summary: c.summary, status: 'abandoned' as const, endedTurn: turn, revisions: c.revisions.length }].slice(-GI3_LIMITS.history) }, message: 'Strategy abandoned. Its history is kept.' };
    case 'replan': return { state: { ...state, active: { ...c, lastReplanTurn: null, phaseEnteredTurn: turn - GI3_LIMITS.minPhaseTurns } }, message: 'The strategy will be re-evaluated against the current state now.' };
    case 'lock': return { state: { ...state, active: { ...c, locks: { ...c.locks, primaryGoal: true, ordering: true } } }, message: 'Primary goal and ordering locked: automatic replans will not change them.' };
    case 'unlock': return { state: { ...state, active: { ...c, locks: { mission: false, primaryGoal: false, reserve: false, regions: [], responsibilities: false, ordering: false } } }, message: 'Strategy locks cleared.' };
  }
}

// ---- Current Objective projection, Contextual Actions alignment, Co-Pilot / Guardian context -----------

/** The active phase as the existing Current Objective surface (only when the player has not tracked one manually). */
export function projectGI3CurrentObjective(state: GI3StrategyState | null | undefined): CurrentObjective | null {
  const c = state?.active;
  const p = state?.progress;
  if (!c || c.status !== 'active' || !p) return null;
  const live = c.goals.filter(g => g.status !== 'removed');
  const g = live[p.phaseIndex];
  if (!g || v111OnlyHolding(live)) return null; // V11.1: a region that is safe is nothing to work on
  const ms = p.milestones.filter(m => m.goalId === g.id);
  return {
    id: `gi3:${c.id}:${g.id}`, sourceType: 'manual', sourceId: `gi3_${g.id}`,
    title: g.label, description: `Phase ${p.phaseIndex + 1} of ${live.length} of your strategy: ${c.summary}`,
    priority: 1,
    progress: { completed: ms.filter(m => m.status === 'reached').length, total: Math.max(1, ms.length) },
    requirements: ms.map(m => makeRequirement(m.id, m.label, m.status === 'reached')),
    blockers: p.blockers.filter(b => b.goalId === g.id).map(b => b.label).slice(0, 3),
    recommendedNextStep: p.nextMove ? { id: `gi3_next_${g.id}`, label: p.nextMove.label, completed: false } : null,
    completionState: p.goalProgress[g.id]?.status === 'blocked' ? 'blocked' : 'active'
  };
}

export interface GI3RankingContext { contract: GI3StrategyContract; progress: GI3ProgressState; cash: number }
export interface GI3ActionAlignment { score: number; label: 'high' | 'medium' | 'low' | 'conflict'; reason: string; dimensions: { goalProgress: number; constraintCompliance: number; phaseAlignment: number } }

export function gi3RankingContext(state: GI3StrategyState | null | undefined, cash: number): GI3RankingContext | null {
  const c = state?.active;
  if (!c || c.status !== 'active' || !state?.progress) return null;
  return { contract: c, progress: state.progress, cash };
}

/** Deterministic, interpretable strategic alignment for a LEGAL candidate (never overrides legality). */
export function scoreGI3ActionAlignment(candidate: any, ctx: GI3RankingContext): GI3ActionAlignment {
  const c = ctx.contract;
  const live = c.goals.filter(g => g.status !== 'removed');
  const g = v111OnlyHolding(live) ? null : live[ctx.progress.phaseIndex] || null; // V11.1: a region that is safe needs no deposit
  const type = String(candidate?.actionType || candidate?.type || '').toLowerCase();
  const blob = `${type} ${candidate?.title || ''} ${candidate?.category || ''}`.toLowerCase();
  const region = String(candidate?.regionId || candidate?.targetId || candidate?.multiTurnPlanSequence?.[0]?.targetId || '').toUpperCase();
  const cost = Math.max(0, Number(candidate?.costEstimate || 0));
  const gain = Number(candidate?.expectedStateDelta?.cashDelta || 0);
  let goalProgress = 0; let constraint = 0; let phase = 0;
  const reasons: string[] = [];
  const reserve = c.constraints.minimumCashReserve || 0;
  if (/loan|borrow/.test(blob) && c.constraints.loanPolicy !== 'allowed') { constraint -= c.constraints.loanPolicy === 'forbidden' ? 40 : 20; reasons.push('conflicts with your no-loan rule'); }
  if (cost > 0 && reserve && ctx.cash - cost < reserve) { constraint -= 30; reasons.push(`would drop you below your ${gi3Money(reserve)} strategy reserve`); }
  if (region && c.constraints.deprioritizedRegions.includes(region) && !/sell|work/.test(blob)) { constraint -= 20; reasons.push(`${region} is deprioritised in your strategy`); }
  if (g) {
    const isDeposit = /deposit|defend|reinforce|secure|control|claim/.test(blob);
    const isTravel = /travel|move/.test(blob);
    switch (g.type) {
      case 'reach_cash': {
        const short = Math.max(1, (g.amount || 0) - ctx.progress.resourceStatus.cash);
        if (gain > 0) { goalProgress += Math.min(35, 12 + (gain / short) * 25); reasons.push(`moves you toward the ${gi3Money(g.amount || 0)} cash milestone${c.constraints.loanPolicy !== 'allowed' ? ' without a loan' : ''}`); }
        else if (cost > 0) { goalProgress -= 8; }
        break;
      }
      case 'protect_region': if (region === g.regionId && isDeposit) { goalProgress += 35; reasons.push(`protects ${g.regionId}, the current phase`); } else if (region === g.regionId && isTravel) { goalProgress += 15; reasons.push(`positions you in ${g.regionId}`); } break;
      case 'control_region': if (region === g.regionId && isDeposit) { goalProgress += 35; reasons.push(`contests ${g.regionId}, the current phase`); } else if (region === g.regionId && isTravel) { goalProgress += 25; reasons.push(`gets you to ${g.regionId} for the expansion phase`); } else if (gain > 0) { goalProgress += 10; reasons.push(`funds the ${g.regionId} expansion`); } break;
      case 'complete_project': if (/invest|fund|project|infrastructure/.test(blob)) { goalProgress += 35; reasons.push('funds the project in your strategy'); } else if (gain > 0) goalProgress += 8; break;
      case 'focus_contracts': if (/contract/.test(blob)) { goalProgress += 30; reasons.push('works on the contract phase'); } break;
      case 'eliminate_debt': if (/repay|debt/.test(blob)) { goalProgress += 35; reasons.push('pays down debt, the current phase'); } else if (gain > 0) goalProgress += 8; break;
      default: break;
    }
    phase = goalProgress > 0 ? 5 : 0;
  }
  const score = Math.max(-45, Math.min(45, Math.round(goalProgress + constraint + phase)));
  const label: GI3ActionAlignment['label'] = constraint <= -20 ? 'conflict' : score >= 30 ? 'high' : score >= 10 ? 'medium' : 'low';
  return { score, label, reason: reasons.length ? reasons.join('; ') : g ? `does not directly advance “${g.label}”` : 'no active phase', dimensions: { goalProgress: Math.round(goalProgress), constraintCompliance: constraint, phaseAlignment: phase } };
}

/** Compact strategy context for Co-Pilot (context only — it grants no authority). */
export function gi3CoPilotContext(state: GI3StrategyState | null | undefined): { phase: string; goal: string; constraints: string[]; reserve: number | null; blocker: string | null; summary: string } | null {
  const c = state?.active;
  if (!c || c.status !== 'active') return null;
  const live = c.goals.filter(g => g.status !== 'removed');
  const p = state!.progress;
  const g = live[p?.phaseIndex ?? 0];
  return { phase: `${(p?.phaseIndex ?? 0) + 1}/${live.length}`, goal: g?.label || c.summary, constraints: [c.constraints.loanPolicy !== 'allowed' ? `loans: ${c.constraints.loanPolicy}` : '', c.constraints.minimumCashReserve ? `reserve ${gi3Money(c.constraints.minimumCashReserve)}` : ''].filter(Boolean), reserve: c.constraints.minimumCashReserve, blocker: p?.blockers[0]?.label || null, summary: c.summary };
}

/** Divergence: does a player action materially conflict with the active strategy? (The player stays free.) */
export function checkGI3Divergence(state: GI3StrategyState | null | undefined, action: { actionType?: string; cost?: number; regionId?: string | null; cashAfter?: number | null; label?: string }, cash: number): { conflict: boolean; severity: 'none' | 'notice' | 'major'; message: string; delaysMilestone: string | null } {
  const c = state?.active;
  if (!c || c.status !== 'active') return { conflict: false, severity: 'none', message: '', delaysMilestone: null };
  const cost = Math.max(0, Number(action.cost || 0));
  const type = String(action.actionType || '').toLowerCase();
  const after = typeof action.cashAfter === 'number' ? action.cashAfter : cash - cost;
  const reserve = c.constraints.minimumCashReserve;
  const msgs: string[] = [];
  let major = false;
  if (/loan|borrow/.test(type) && c.constraints.loanPolicy === 'forbidden') { msgs.push('Your active strategy rules out new loans.'); major = true; }
  if (reserve && cost > 0 && after < reserve && cost >= Math.max(500, cash * 0.1)) { msgs.push(`Your active strategy keeps ${gi3Money(reserve)} in reserve, and this leaves ${gi3Money(after)}.`); major = true; }
  if (action.regionId && c.constraints.deprioritizedRegions.includes(String(action.regionId)) && cost >= 500) msgs.push(`${action.regionId} is deprioritised in your strategy.`);
  const cashGoal = c.goals.find(g => g.type === 'reach_cash' && g.status !== 'completed' && g.status !== 'removed');
  const delays = cashGoal && cost >= Math.max(500, cash * 0.1) && !/sell|work|contract/.test(type) ? `${cashGoal.label}` : null;
  if (!msgs.length) return { conflict: false, severity: 'none', message: '', delaysMilestone: null };
  return { conflict: true, severity: major ? 'major' : 'notice', message: `${msgs.join(' ')}${delays ? ` It also delays “${delays}”.` : ''}`, delaysMilestone: delays };
}

/** Drift: repeated player actions outside every active goal (never silently rewrites the strategy). */
export function observeGI3PlayerActions(state: GI3StrategyState, actions: Array<{ id: string; turn: number; summary: string; eventType?: string }>): GI3StrategyState {
  if (!actions.length) return state;
  const categorize = (s: string) => /invest|infrastructure|project|fund/.test(s) ? 'infrastructure' : /deposit|region|control/.test(s) ? 'regions' : /contract/.test(s) ? 'contracts' : /sell|buy|market|trade|work/.test(s) ? 'economy' : /travel/.test(s) ? 'travel' : /challenge/.test(s) ? 'challenges' : 'other';
  const recent = [...state.recentPlayerActions, ...actions.map(a => ({ turn: a.turn, category: categorize(`${a.eventType || ''} ${a.summary}`.toLowerCase()), key: a.id }))].slice(-GI3_LIMITS.recentActions);
  let notices = state.notices;
  const c = state.active;
  if (c && c.status === 'active' && !v111OnlyHolding(c.goals.filter(g => g.status !== 'removed'))) {
    const wanted = new Set<string>(['economy', 'travel', 'other']);
    c.goals.filter(g => g.status !== 'removed').forEach(g => { if (g.type === 'complete_project') wanted.add('infrastructure'); if (g.type === 'focus_contracts') wanted.add('contracts'); if (g.type === 'protect_region' || g.type === 'control_region' || g.type === 'control_n_regions') wanted.add('regions'); if (g.type === 'reach_cash') wanted.add('contracts'); });
    const last = recent.slice(-6);
    const counts = new Map<string, number>();
    last.forEach(a => counts.set(a.category, (counts.get(a.category) || 0) + 1));
    const off = Array.from(counts.entries()).filter(([k, n]) => !wanted.has(k) && n >= 4)[0];
    const turns = new Set(last.map(a => a.turn)).size;
    if (off && turns >= 2 && !notices.some(n => n.kind === 'drift' && n.revision === c.revision)) {
      notices = [...notices, { id: `g3n_drift_${c.id}_${c.revision}`, kind: 'drift' as const, text: `Your recent actions are prioritising ${off[0]} over the active strategy (${c.summary.replace(/\.$/, '')}).`, revision: c.revision, turn: Math.max(...last.map(a => a.turn)), dismissed: false }].slice(-GI3_LIMITS.notices);
    }
  }
  return { ...state, recentPlayerActions: recent, lastObservedLedgerId: actions[actions.length - 1].id, notices };
}

// ---- Strategy What-If (isolated; never mutates the live strategy or game state) -----------------------

export interface GI3WhatIfResult { current: { summary: string; phase: string; firstShortfall: number; atRisk: string[] }; alternative: { summary: string; phase: string; firstShortfall: number; atRisk: string[] }; metrics: Array<{ metric: string; current: string; alternative: string; better: 'current' | 'alternative' | 'same' }>; verdict: string; alternativeContract: GI3StrategyContract }

export function simulateGI3Alternative(state: GI3StrategyState, world: GIWorld, alternative: GI3StrategyContract): GI3WhatIfResult {
  const describe = (c: GI3StrategyContract) => {
    const sandbox: GI3StrategyState = { ...createEmptyGI3StrategyState(), active: { ...JSON.parse(JSON.stringify(c)), status: 'active' as const } };
    const e = evaluateGI3Strategy(sandbox, world);
    const p = e.progress!;
    const live = e.state.active!.goals.filter(g => g.status !== 'removed');
    const phaseGoal = live[p.phaseIndex];
    const exposed = Object.entries(world.regions).filter(([code, r]) => r.controlledByPlayer && gi3RegionStatus(world, code) === 'held_at_risk' && !live.some(g => g.regionId === code && g.type === 'protect_region')).map(([code]) => code);
    return { summary: e.state.active!.summary, phase: phaseGoal ? phaseGoal.label : 'complete', firstShortfall: Math.round(p.blockers.find(b => b.shortfall)?.shortfall || 0), atRisk: exposed, overall: p.overallProgress };
  };
  const a = describe(state.active!);
  const b = describe(alternative);
  const cmp = (x: number, y: number, lowerBetter: boolean) => (x === y ? 'same' as const : (x < y) === lowerBetter ? 'current' as const : 'alternative' as const);
  const metrics: GI3WhatIfResult['metrics'] = [
    { metric: 'Current phase', current: a.phase, alternative: b.phase, better: 'same' },
    { metric: 'Immediate funding gap', current: a.firstShortfall ? gi3Money(a.firstShortfall) : 'none', alternative: b.firstShortfall ? gi3Money(b.firstShortfall) : 'none', better: cmp(a.firstShortfall, b.firstShortfall, true) },
    { metric: 'Held regions left unprotected while at risk', current: a.atRisk.join(', ') || 'none', alternative: b.atRisk.join(', ') || 'none', better: cmp(a.atRisk.length, b.atRisk.length, true) },
    { metric: 'Progress toward goals', current: `${Math.round(a.overall * 100)}%`, alternative: `${Math.round(b.overall * 100)}%`, better: cmp(a.overall, b.overall, false) }
  ];
  const score = (side: 'current' | 'alternative') => metrics.filter(m => m.better === side).length;
  const verdict = score('alternative') > score('current') ? 'The alternative looks stronger on the measurable factors.' : score('current') > score('alternative') ? 'Your current strategy looks stronger on the measurable factors.' : 'Both strategies are about even on the measurable factors.';
  return { current: a, alternative: b, metrics, verdict, alternativeContract: alternative };
}

/** Divergence notice as a Game Intelligence card: Continue / Explain / Modify Strategy / Cancel. Never a block. */
export function buildGI3DivergenceAnswer(check: { message: string; severity: 'none' | 'notice' | 'major' }, candidate: { id: string; label: string }, state: GI3StrategyState | null | undefined): GameIntelligenceAnswer {
  const c = state?.active;
  return {
    id: nextIntelligenceAnswerId('gi3div'),
    query: candidate.label,
    kind: 'why',
    title: 'This differs from your strategy',
    lines: [
      `${candidate.label}: ${check.message}`,
      c ? `Active strategy: ${c.summary}` : 'No active strategy.',
      'You are free to continue — the strategy is guidance, not a rule. Continuing records it as a player override.'
    ],
    evidence: [{ source: 'Game Intelligence 3.0', detail: `Explicit strategy constraints${c ? ` (rev ${c.revision})` : ''} compared with the action's cost and target.` }],
    buttons: [
      { id: `gi3_continue_${candidate.id}`, label: 'Continue', kind: 'gi3_continue_action', candidateId: candidate.id, tone: check.severity === 'major' ? 'danger' : 'primary' },
      { id: 'gi3_div_explain', label: 'Explain', kind: 'ask', query: 'Explain this strategy' },
      { id: 'gi3_div_modify', label: 'Modify Strategy', kind: 'ask', query: 'How do I change the strategy?' },
      { id: 'gi3_div_cancel', label: 'Cancel', kind: 'gi3_cancel', tone: 'secondary' }
    ],
    sourceSystems: ['Game Intelligence 3.0'],
    grounded: true
  };
}

/** Guardian evaluator: an intended action that breaks an explicit strategy constraint (Guardian still owns protection). */
/** V10.6 Guardian evaluator: a spend that leaves a fragile liquidity buffer given debt and capital tied up in unfinished
 *  programs. Reads canonical cash / loans / program memory only; returns information — never blocks on its own. */
export function evaluateSystemicRiskGuardian(context: GuardianEvaluationContext): readonly GuardianDetectedRisk[] {
  if (context.isReplay) return [];
  const gs: any = context.gameState || {};
  if (gs.gameSettings && !isSystemVisible('systemicRisk', gs.gameSettings)) return [];
  const payload = context.actionPayload || {};
  const cost = typeof payload.cost === 'number' ? payload.cost : typeof payload.amount === 'number' && !/loan/.test(context.actionType) ? payload.amount : typeof payload.price === 'number' ? payload.price : 0;
  if (!(cost > 0)) return [];
  const actor: any = extractActorState(context) || {};
  const inputs = buildSystemicRiskInputs({ turn: context.turn, national: null, industries: null, networks: null, innovation: null, megaprojects: sanitizeMegaprojectsPersisted(gs.megaprojects), projects: [], viewer: { ...actor, id: context.actorId, money: context.currentCash } });
  const w = systemicLiquidityWarning(inputs, cost);
  if (!w.warn) return [];
  return [{ id: `risk_systemic_liquidity_${context.actorId}_t${context.turn}_${context.actionType}`, category: 'liquidity', severity: w.severity, title: 'Systemic risk: thin liquidity buffer', description: w.text, evidence: w.evidence,
    assumptions: ['Uses canonical cash, debt interest and capital already committed to unfinished programs — no invented liabilities. Fragile high-growth play is allowed.'], probability: 1, estimatedImpact: cost, confidence: 0.85, reversible: true, immediate: false, triggeredSettingKeys: [], systemIds: ['systemic_risk'] }];
}

/** V10.7 Guardian evaluator: spending most remaining cash while a national priority is CRITICAL. Warn-only — no forced altruism. */
export function evaluateNationalPriorityGuardian(context: GuardianEvaluationContext): readonly GuardianDetectedRisk[] {
  if (context.isReplay) return [];
  const gs: any = context.gameState || {};
  if (gs.gameSettings && !isSystemVisible('nationalPriorities', gs.gameSettings)) return [];
  const payload = context.actionPayload || {};
  const cost = typeof payload.cost === 'number' ? payload.cost : typeof payload.amount === 'number' && !/loan/.test(context.actionType) ? payload.amount : typeof payload.price === 'number' ? payload.price : 0;
  const w = nationalPriorityGuardianWarning(gs.nationalPriorities || null, Number(context.currentCash) || 0, cost);
  if (!w.warn) return [];
  return [{ id: `risk_national_priority_${context.actorId}_t${context.turn}_${context.actionType}`, category: 'liquidity', severity: 'informational', title: 'National priority is critical', description: w.text, evidence: [`Critical national priority: ${w.priority}`, `Spend $${Math.round(cost).toLocaleString('en-AU')} of $${Math.round(Number(context.currentCash) || 0).toLocaleString('en-AU')}`],
    assumptions: ['Uses the public national-priority state and canonical cash only. Ignoring a national priority is a legitimate strategy.'], probability: 1, estimatedImpact: cost, confidence: 0.8, reversible: true, immediate: false, triggeredSettingKeys: [], systemIds: ['national_priorities'] }];
}

/** V10.8 Guardian evaluator: warns when committing capital to an overconcentrated or congested region where a stronger alternative site exists. Warn-only. */
export function evaluateEconomicGeographyGuardian(context: GuardianEvaluationContext): readonly GuardianDetectedRisk[] {
  if (context.isReplay) return [];
  const gs: any = context.gameState || {};
  if (gs.gameSettings && !isSystemVisible('economicGeography', gs.gameSettings)) return [];
  const payload = context.actionPayload || {};
  const regionId = typeof payload.regionId === 'string' ? payload.regionId : typeof payload.region === 'string' ? payload.region : null;
  if (!regionId || !/infra|project|build|invest|deposit/i.test(String(context.actionType || ''))) return [];
  const egSnap = gs.economicGeographyState as EconomicGeographyState | undefined;
  if (!egSnap) return [];
  const w = economicGeographyGuardianWarning(egSnap, regionId, payload.projectType ? v108SectorForProject(String(payload.projectType)) : undefined);
  if (!w.warn) return [];
  const cost = typeof payload.cost === 'number' ? payload.cost : typeof payload.amount === 'number' ? payload.amount : 0;
  return [{ id: `risk_economic_geography_${context.actorId}_t${context.turn}_${context.actionType}`, category: 'liquidity', severity: 'informational', title: 'Regional concentration / headroom check', description: w.text, evidence: [`Region: ${regionId}`, ...(w.alternativeRegionId ? [`Alternative site with stronger headroom: ${w.alternativeRegionId}`] : [])],
    assumptions: ['Uses public regional attractiveness, congestion and concentration only. Building in a concentrated hub remains legal.'], probability: 1, estimatedImpact: cost, confidence: 0.8, reversible: true, immediate: false, triggeredSettingKeys: [], systemIds: ['economic_geography'] }];
}

/** V10.11 Guardian evaluator: warns when starting or advancing a high-complexity program under strained or overloaded national state capacity. Warn-only — never blocks by default. */
export function evaluateStateCapacityGuardian(context: GuardianEvaluationContext): readonly GuardianDetectedRisk[] {
  if (context.isReplay) return [];
  const gs: any = context.gameState || {};
  if (gs.gameSettings && !isSystemVisible('stateCapacity', gs.gameSettings)) return [];
  const scSnap = gs.stateCapacityState as NationalStateCapacityState | undefined;
  if (!scSnap) return [];
  const payload = context.actionPayload || {};
  const w = stateCapacityGuardianWarning(scSnap, String(context.actionType || ''), payload);
  if (!w.warn) return [];
  const cost = typeof payload.cost === 'number' ? payload.cost : typeof payload.amount === 'number' ? payload.amount : 0;
  return [{
    id: `risk_state_capacity_${context.actorId}_t${context.turn}_${context.actionType}`,
    category: 'liquidity',
    severity: 'informational',
    title: w.title,
    description: w.text,
    evidence: [
      `Capital: ${w.capitalStatus} • Workforce: ${w.workforceStatus} • National Coordination: ${w.coordinationStatus}`,
      ...(w.reliefSuggestion ? [`Relief path: ${w.reliefSuggestion}`] : [])
    ],
    assumptions: ['Uses public national state capacity and implementation load only. Proceeding under high coordination load remains legal.'],
    probability: 1,
    estimatedImpact: cost,
    confidence: 0.85,
    reversible: true,
    immediate: false,
    triggeredSettingKeys: [],
    systemIds: ['state_capacity']
  }];
}

/** V10.12 Guardian evaluator: warns when committing to a major public program under strained or critical national fiscal capacity. Warn-only — never blocks by default. */
export function evaluatePublicFinanceGuardianContext(context: GuardianEvaluationContext): readonly GuardianDetectedRisk[] {
  if (context.isReplay) return [];
  const gs: any = context.gameState || {};
  if (gs.gameSettings && !isSystemVisible('publicFinance', gs.gameSettings)) return [];
  const pfSnap = gs.publicFinanceState as NationalPublicFinanceState | undefined;
  if (!pfSnap) return [];
  const payload = context.actionPayload || {};
  const actType = String(context.actionType || '');
  const w = publicFinanceGuardianWarning(pfSnap, {
    actionType: actType,
    programId: typeof payload.programId === 'string' ? payload.programId : typeof payload.projectId === 'string' ? payload.projectId : undefined,
    isMajorPublicCommitment: Boolean(payload.isMajorPublicCommitment || payload.programId || actType.includes('megaproject') || actType.includes('national'))
  });
  if (!w || !w.shouldWarn) return [];
  const cost = typeof payload.cost === 'number' ? payload.cost : typeof payload.amount === 'number' ? payload.amount : 0;
  return [{
    id: `risk_public_finance_${context.actorId}_t${context.turn}_${context.actionType}`,
    category: 'liquidity',
    severity: 'informational',
    title: w.title,
    description: w.explanation,
    evidence: [w.mitigation],
    assumptions: ['Uses public national fiscal capacity and commitment load only. Proceeding under strained fiscal capacity remains legal.'],
    probability: 1,
    estimatedImpact: cost,
    confidence: 0.85,
    reversible: true,
    immediate: false,
    triggeredSettingKeys: [],
    systemIds: ['public_finance']
  }];
}

/** V10.13 Guardian evaluator: warns when concentrating another industrial expansion into a region with severe housing or affordability strain. Warn-only — never blocks by default. */
export function evaluateHouseholdsGuardianContext(context: GuardianEvaluationContext): readonly GuardianDetectedRisk[] {
  if (context.isReplay) return [];
  const gs: any = context.gameState || {};
  if (gs.gameSettings && !isSystemVisible('households', gs.gameSettings)) return [];
  const hhSnap = gs.householdEconomyState as NationalHouseholdEconomyState | undefined;
  if (!hhSnap) return [];
  const actType = String(context.actionType || '').toLowerCase();
  if (actType === 'buy' || actType === 'sell' || actType === 'harvest' || actType === 'travel' || actType === 'prospect' || actType === 'upgrade_equipment') return [];
  const payload = context.actionPayload || {};
  const regId = typeof payload.regionId === 'string' ? payload.regionId : typeof payload.region === 'string' ? payload.region : undefined;
  if (!regId && !actType.includes('invest') && !actType.includes('fund') && !actType.includes('megaproject')) return [];
  const w = householdGuardianWarning(hhSnap, {
    title: String(payload.title || payload.projectType || context.actionType || ''),
    regionId: regId,
    category: String(payload.category || payload.projectType || context.actionType || '')
  });
  if (!w || !w.hasWarning) return [];
  const cost = typeof payload.cost === 'number' ? payload.cost : typeof payload.amount === 'number' ? payload.amount : 0;
  return [{
    id: `risk_households_${context.actorId}_t${context.turn}_${context.actionType}`,
    category: 'liquidity',
    severity: 'informational',
    title: w.headline,
    description: w.explanation,
    evidence: [w.regionId ? `Region: ${w.regionId}` : 'Scope: National Household Economy'],
    assumptions: ['Uses public regional living standards, housing pressure, and affordability only. Proceeding remains legal.'],
    probability: 1,
    estimatedImpact: cost,
    confidence: 0.85,
    reversible: true,
    immediate: false,
    triggeredSettingKeys: [],
    systemIds: ['households']
  }];
}


export function evaluateGI3StrategyRisk(context: GuardianEvaluationContext): readonly GuardianDetectedRisk[] {
  const state = context.gameState?.gi3Strategy as GI3StrategyState | undefined;
  const c = state?.active;
  if (!c || c.status !== 'active' || context.isReplay) return [];
  const payload = context.actionPayload || {};
  const cost = typeof payload.cost === 'number' ? payload.cost : typeof payload.amount === 'number' && !/loan/.test(context.actionType) ? payload.amount : typeof payload.price === 'number' ? payload.price : 0;
  const check = checkGI3Divergence(state, { actionType: context.actionType, cost, regionId: typeof payload.regionId === 'string' ? payload.regionId : typeof payload.region === 'string' ? payload.region : null }, context.currentCash);
  if (!check.conflict) return [];
  return [{
    id: `risk_gi3_strategy_${context.actorId}_t${context.turn}_${context.actionType}`, category: 'liquidity', severity: check.severity === 'major' ? 'caution' : 'informational',
    title: 'Conflicts with your active strategy', description: `This also conflicts with your active strategy: ${check.message}`,
    evidence: [`Active strategy: ${c.summary}`], assumptions: ['You can keep, change or ignore the strategy — this is information, not a block.'],
    probability: 1, estimatedImpact: cost, confidence: 0.9, reversible: true, immediate: false, triggeredSettingKeys: [], systemIds: ['gi3_strategy']
  }];
}


// ---- Game Intelligence 3.0 deterministic self-tests -------------------------------------------------


// ---- GI3 UI: Strategic Command Center (INTELLIGENCE), compact PLAY strip, LAB inspector -------------
// Information + buttons only. Every button routes through handleV9Button / Game Intelligence; nothing
// here executes a game action or changes authority.

const GI3_ONTRACK_META: Record<GI3OnTrack, { label: string; cls: string }> = {
  on_track: { label: 'On track', cls: 'bg-emerald-600 text-white' },
  ahead: { label: 'Ahead', cls: 'bg-emerald-700 text-white' },
  at_risk: { label: 'At risk', cls: 'bg-amber-500 text-black' },
  blocked: { label: 'Blocked', cls: 'bg-red-600 text-white' },
  recovering: { label: 'Recovering', cls: 'bg-sky-600 text-white' },
  needs_decision: { label: 'Needs decision', cls: 'bg-purple-600 text-white' },
  completed: { label: 'Completed', cls: 'bg-emerald-800 text-white' },
  failed: { label: 'Failed', cls: 'bg-red-800 text-white' }
};

const gi3GoalIcon = (s: GI3GoalStatus) => (s === 'completed' ? '✅' : s === 'maintained' ? '🛡️' : s === 'blocked' ? '⛔' : s === 'failed' ? '❌' : s === 'active' ? '▶️' : '⏳');

export interface GI3PanelProps {
  state: GI3StrategyState | null;
  theme: V9Theme;
  onAsk: (query: string) => void;
  onButton: (button: GameIntelligenceButton) => void;
}

/** INTELLIGENCE layer: the full strategy at a glance (mission, phases, milestones, resources, team, next move). */
export const GI3StrategicCommandCenter: React.FC<GI3PanelProps & { nameOf?: (id: string) => string }> = ({ state, theme, onAsk, onButton, nameOf }) => {
  const label = 'text-[11px] font-semibold uppercase tracking-wider opacity-70';
  const c = state?.active || null;
  const p = state?.progress || null;
  const btn = `${theme.buttonSecondary} px-2.5 py-1 rounded-lg text-xs`;
  if (!c) {
    return (
      <section aria-labelledby="gi3-center-heading" data-testid="gi3-command-center" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} space-y-2 text-sm`}>
        <h2 id="gi3-center-heading" className="font-bold">🎯 Strategic Command Center</h2>
        <p className="text-xs opacity-80">No active strategy. Tell Game Intelligence what you are trying to achieve over the next few turns — for example “Keep NSW safe, reach $15K without loans, then take Victoria.” You will see a preview before anything is saved.</p>
        {(state?.history || []).length > 0 && <div className="text-xs opacity-70">Previous: {state!.history[state!.history.length - 1].summary} ({state!.history[state!.history.length - 1].status})</div>}
        <button type="button" className={`${theme.button} px-2.5 py-1 rounded-lg text-xs font-semibold`} onClick={() => onAsk('My strategy: keep my regions safe and reach $15K without loans')}>Try an example strategy</button>
      </section>
    );
  }
  const live = c.goals.filter(g => g.status !== 'removed');
  const phaseGoal = live[p?.phaseIndex ?? c.phaseIndex] || null;
  const meta = p ? GI3_ONTRACK_META[p.onTrack] : null;
  const notices = (state?.notices || []).filter(n => !n.dismissed);
  const who = (id: string) => (id === 'player' ? 'You' : nameOf ? nameOf(id) : id);
  return (
    <section aria-labelledby="gi3-center-heading" data-testid="gi3-command-center" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} space-y-3 text-sm`}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="gi3-center-heading" className="font-bold">🎯 Strategic Command Center</h2>
        {c.status !== 'active' && <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-500 text-white">{c.status}</span>}
        {meta && c.status === 'active' && <span data-testid="gi3-ontrack" className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${meta.cls}`}>{meta.label}</span>}
        <span className="text-[11px] opacity-70">Rev {c.revision} • {c.scope}{p ? ` • trend ${p.trend}` : ''}</span>
      </div>
      <div>
        <div className={label}>Mission</div>
        <div className="font-bold" data-testid="gi3-mission">{c.mission.label}</div>
        <div className="text-xs opacity-80">{c.summary}</div>
      </div>
      <div>
        <div className={label}>Phases</div>
        <ol className="text-xs space-y-0.5" aria-label="Strategy phases">
          {live.map((g, i) => (
            <li key={g.id} className={i === (p?.phaseIndex ?? c.phaseIndex) ? 'font-semibold' : ''}>
              {gi3GoalIcon(g.status === 'active' && i > (p?.phaseIndex ?? c.phaseIndex) ? 'pending' : g.status)} Phase {i + 1}: {g.label}{p?.goalProgress[g.id] ? ` — ${Math.round(p.goalProgress[g.id].progress * 100)}%` : ''}{g.locked ? ' 🔒' : ''}
            </li>
          ))}
        </ol>
      </div>
      {p && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className={label}>Resources</div>
            <div className="font-bold">${Math.round(p.resourceStatus.cash).toLocaleString('en-AU')}<span className="text-xs font-normal opacity-75"> {p.resourceStatus.cashSource === 'team' ? 'team free cash' : 'cash'}</span></div>
            <div className="text-xs opacity-75">{p.resourceStatus.reserve ? `reserve $${Math.round(p.resourceStatus.reserve).toLocaleString('en-AU')} • ` : ''}loans {p.resourceStatus.loanPolicy}</div>
          </div>
          <div>
            <div className={label}>Progress</div>
            <div className="font-bold">{Math.round(p.overallProgress * 100)}%</div>
            <div className="text-xs opacity-75">{p.milestones.filter(m => m.status === 'reached').length}/{p.milestones.length} milestones</div>
          </div>
        </div>
      )}
      {p && p.milestones.some(m => m.goalId === phaseGoal?.id) && (
        <div>
          <div className={label}>Milestones — current phase</div>
          <ul className="text-xs space-y-0.5">
            {p.milestones.filter(m => m.goalId === phaseGoal?.id).slice(0, 4).map(m => <li key={m.id}>{m.status === 'reached' ? '✅' : '◻️'} {m.label}</li>)}
          </ul>
        </div>
      )}
      {c.responsibilities.length > 0 && (
        <div>
          <div className={label}>Team responsibilities</div>
          <ul className="text-xs space-y-0.5">
            {(p?.responsibilityStatus.length ? p.responsibilityStatus : c.responsibilities.map(r => ({ actorId: r.actorId, focus: r.focus, regionId: r.regionId, status: 'assigned' }))).map((r, i) => (
              <li key={`${r.actorId}_${i}`}><span className="font-semibold">{who(r.actorId)}</span>: {r.focus}{r.regionId ? ` ${r.regionId}` : ''} ({r.status})</li>
            ))}
          </ul>
        </div>
      )}
      {p && p.blockers.length > 0 && (
        <div>
          <div className={label}>Blockers</div>
          <ul className="text-xs space-y-0.5">{p.blockers.slice(0, 3).map((b, i) => <li key={i}>⛔ {b.label}</li>)}</ul>
        </div>
      )}
      {p?.nextMove && <div className="text-xs" data-testid="gi3-next-move"><span className="font-semibold">Next move:</span> {p.nextMove.label} <span className="opacity-75">— {p.nextMove.reason}</span></div>}
      {notices.map(n => (
        <div key={n.id} role="group" aria-label="Strategy notice" className={`rounded-lg border ${theme.border} px-2 py-1.5 text-xs flex flex-wrap items-center gap-2`}>
          <span className="flex-1 min-w-[12rem]">{n.kind === 'drift' ? '🧭' : n.kind === 'impossible' ? '⚠️' : 'ℹ️'} {n.text}</span>
          <button type="button" className={btn} onClick={() => onAsk('How do I change the strategy?')}>Update Strategy</button>
          <button type="button" className={btn} onClick={() => onButton({ id: `gi3_dismiss_${n.id}`, label: 'Dismiss', kind: 'gi3_dismiss', candidateId: n.id })}>Dismiss</button>
        </div>
      ))}
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={`${theme.button} px-2.5 py-1 rounded-lg text-xs font-semibold`} onClick={() => onAsk('How are we doing with the strategy?')}>Ask</button>
        <button type="button" className={btn} onClick={() => onAsk('How do I change the strategy?')}>Modify</button>
        <button type="button" className={btn} onClick={() => onAsk('What if we focus on cash first instead?')}>What If?</button>
        {c.status === 'active' && <button type="button" className={btn} onClick={() => onButton({ id: 'gi3_replan', label: 'Replan', kind: 'gi3_control', query: 'replan' })}>Replan</button>}
        {c.status === 'active' && <button type="button" className={btn} onClick={() => onButton({ id: 'gi3_pause', label: 'Pause', kind: 'gi3_control', query: 'pause' })}>Pause</button>}
        {c.status === 'paused' && <button type="button" className={btn} onClick={() => onButton({ id: 'gi3_resume', label: 'Resume', kind: 'gi3_control', query: 'resume' })}>Resume</button>}
      </div>
    </section>
  );
};

/** PLAY layer: one compact line — goal · phase · status · next move, with Why? and View Strategy. */
export const GI3PlayStrip: React.FC<GI3PanelProps & { onView: () => void }> = ({ state, theme, onAsk, onView }) => {
  const c = state?.active;
  const p = state?.progress;
  if (!c || (c.status !== 'active' && c.status !== 'paused')) return null;
  const live = c.goals.filter(g => g.status !== 'removed');
  const idx = p?.phaseIndex ?? c.phaseIndex;
  const g = live[idx];
  const meta = p ? GI3_ONTRACK_META[p.onTrack] : null;
  return (
    <div data-testid="gi3-play-strip" className={`${theme.card} ${theme.border} border rounded-xl px-3 py-2 text-xs flex flex-wrap items-center gap-2`}>
      <span className="font-bold truncate max-w-[16rem]" title={c.summary}>🎯 {g?.label || c.mission.label}</span>
      <span className="opacity-80">Phase {Math.min(idx + 1, live.length)} of {live.length}</span>
      {c.status === 'paused' ? <span className="px-2 py-0.5 rounded-full font-bold bg-slate-500 text-white">Paused</span> : meta && <span className={`px-2 py-0.5 rounded-full font-bold ${meta.cls}`}>{meta.label}</span>}
      {p?.nextMove && c.status === 'active' && <span className="flex-1 min-w-[10rem] truncate" title={p.nextMove.reason}>Next: {p.nextMove.label}</span>}
      <button type="button" className="underline" onClick={() => onAsk('Why is that the next move for my strategy?')}>Why?</button>
      <button type="button" className="underline" onClick={onView}>View Strategy</button>
    </div>
  );
};

export interface GI3LabInspectorProps {
  state: GI3StrategyState | null;
  theme: V9Theme;
  alignments: Array<{ id: string; label: string; alignment: GI3ActionAlignment | null | undefined }>;
  teamOsContract: { id: string; revision: number; mission: string } | null;
  coPilot: ReturnType<typeof gi3CoPilotContext>;
}

/** LAB: every GI3 structure, as data (no hidden reasoning — only what the contract and evaluator hold). */
export const GI3LabInspector: React.FC<GI3LabInspectorProps> = ({ state, theme, alignments, teamOsContract, coPilot }) => {
  const [open, setOpen] = React.useState(false);
  const c = state?.active || null;
  const p = state?.progress || null;
  const label = 'text-[11px] font-semibold uppercase tracking-wider opacity-70 mt-2';
  const row = (k: string, v: React.ReactNode, key?: string | number) => <div key={key ?? k} className="flex gap-2"><span className="opacity-70 min-w-[9rem]">{k}</span><span className="break-words min-w-0">{v}</span></div>;
  return (
    <section aria-labelledby="gi3-lab-heading" data-testid="gi3-lab-inspector" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs`}>
      <div className="flex items-center gap-2">
        <h2 id="gi3-lab-heading" className="font-bold text-sm">🎯 GI3 Strategy Inspector</h2>
        <span className="opacity-70">{c ? `${c.status} • rev ${c.revision}` : 'no active strategy'}</span>
        <button type="button" className="ml-auto underline" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Hide' : 'Inspect'}</button>
      </div>
      {open && (
        <div className="space-y-1 mt-2">
          {!c && <div className="opacity-80">No active strategy. {state?.history.length ? `History: ${state.history.map(h => `${h.summary} (${h.status})`).join(' | ')}` : ''}</div>}
          {c && (
            <>
              <div className={label}>Contract</div>
              {row('id', c.id)}{row('source / scope', `${c.source} / ${c.scope}`)}{row('mission', `${c.mission.kind}: ${c.mission.label}`)}
              {row('created / updated', `turn ${c.createdTurn} / turn ${c.updatedTurn}`)}{row('time horizon', `${c.timeHorizon.kind}${c.timeHorizon.turns ? ` (${c.timeHorizon.turns})` : ''}`)}{row('confidence', c.confidence)}
              {row('original text', c.originalText || '—')}
              <div className={label}>Goals</div>
              {c.goals.map(g => row(`${g.id} (${g.role})`, `${g.type} • ${g.label} • ${g.status} • order ${g.order}${g.dependsOn.length ? ` • after ${g.dependsOn.join(',')}` : ''}${g.locked ? ' • locked' : ''}${g.deadlineTurn !== null ? ` • by turn ${g.deadlineTurn}` : ''}`))}
              <div className={label}>Phase</div>
              {row('phase index', `${c.phaseIndex} (entered turn ${c.phaseEnteredTurn}; last replan ${c.lastReplanTurn ?? 'never'})`)}
              {p && row('evaluated', `${p.onTrack} • trend ${p.trend} • ${Math.round(p.overallProgress * 100)}% • turn ${p.updatedTurn}`)}
              <div className={label}>Milestones</div>
              {(p?.milestones || []).map(m => row(m.id, `${m.label} • ${m.status} • ${Math.round(m.progress * 100)}% (${m.current}/${m.target}${m.unit === '$' ? ' $' : ` ${m.unit}`})`))}
              <div className={label}>Constraints & resources</div>
              {row('loan policy', c.constraints.loanPolicy)}{row('reserve', c.constraints.minimumCashReserve ?? '—')}{row('max spend', c.constraints.maximumSpendFraction !== null ? `${Math.round(c.constraints.maximumSpendFraction * 100)}%` : '—')}
              {row('deprioritised', c.constraints.deprioritizedRegions.join(', ') || '—')}
              {p && row('resource status', `cash ${Math.round(p.resourceStatus.cash)} (${p.resourceStatus.cashSource}) • free above reserve ${Math.round(p.resourceStatus.freeAboveReserve)} • debt ${Math.round(p.resourceStatus.debt)}`)}
              {p && row('regions', Object.entries(p.regionStatus).map(([k, v]) => `${k}:${v}`).join(', ') || '—')}
              <div className={label}>Contingencies & assumptions</div>
              {c.contingencies.map(x => row(x.id, `${x.label} • ${x.status} (${x.source})`))}
              {c.assumptions.map(a => row(a.id, `${a.label} • ${a.status} (${a.confidence})`))}
              <div className={label}>Blockers</div>
              {(p?.blockers || []).length ? p!.blockers.map((b, i) => row(`${b.kind}`, `${b.label}${b.chain.length ? ` ← ${b.chain.join(' ← ')}` : ''}`, i)) : <div className="opacity-70">none</div>}
              <div className={label}>Locks</div>
              {row('locks', Object.entries(c.locks).filter(([, v]) => (Array.isArray(v) ? v.length : v)).map(([k, v]) => (Array.isArray(v) ? `${k}:${v.join('/')}` : k)).join(', ') || 'none')}
              <div className={label}>Team OS mapping</div>
              {row('team intent', c.teamIntent ? `${c.teamIntent.responsibilities.map(r => `${r.actorId}→${r.focus}${r.regionId ? ` ${r.regionId}` : ''}`).join('; ') || 'no responsibilities'}${c.teamIntent.reserveFloor ? ` • reserve ${c.teamIntent.reserveFloor}` : ''}` : c.scope === 'personal' ? 'personal strategy (no team subset)' : '—')}
              {row('team contract', teamOsContract ? `${teamOsContract.id} rev ${teamOsContract.revision}: ${teamOsContract.mission}` : 'Team OS not active')}
              {row('Co-Pilot context', coPilot ? coPilot.summary : '—')}
              <div className={label}>Recommendation alignment</div>
              {alignments.length ? alignments.slice(0, 8).map((a, i) => row(a.label, a.alignment ? `${a.alignment.label} (${a.alignment.score >= 0 ? '+' : ''}${a.alignment.score}) — ${a.alignment.reason}` : 'not scored', `${a.id}_${i}`)) : <div className="opacity-70">no ranked actions</div>}
              <div className={label}>Revisions</div>
              {c.revisions.slice(-8).map((r, i) => row(`rev ${r.revision} · t${r.turn}`, `${r.trigger} (${r.source}) — ${r.changes.join('; ')}`, i))}
            </>
          )}
          <div className={label}>Events</div>
          {(state?.events || []).slice(-10).map(e => row(`t${e.turn} ${e.kind}`, `${e.summary} (${e.significance})`, e.id))}
          {!(state?.events || []).length && <div className="opacity-70">none</div>}
        </div>
      )}
    </section>
  );
};


