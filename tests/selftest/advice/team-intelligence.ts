// <imports> written by `npm run imports`: do not edit this block
import { GAME_VERSION, REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { createDefaultTeamState, TEAM_PLAYER_ID } from '../../../src/game/rules/actions-and-reducer';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createGIConversationContext, type GIConversationContext, type GIWorld, parseGILanguage, runGameIntelligenceCore } from '../../../src/game/advice/game-intelligence-2';
import {
  annotateGovernorRulingWithStrategy, auditTeamOperatingSystem, buildTeamDebrief, buildTeamOSView, buildTeamStrategicSpendContext,
  decideTeamOsPersistence, deriveTeamMission, detectTeamConflicts, evaluateTeamOperatingSystem, explainGovernorWithMission, parseTeamCommandFromFrame,
  planTeamResources, routeTeamStrategyChange, sanitizeTeamOperatingSystemState, shouldSupersedeTeamOsDirective, simulateTeamStrategyAlternative,
  TEAM_OS_LIMITS, TEAM_OS_MAX_COMMITS_PER_TURN, type TeamCommandIntent, type TeamObjective, type TeamOperatingSystemState, type TeamOSActorInput,
  teamOsGoalForActor, type TeamOSInputs, teamOsLedgerEvents, teamOsPlanningDepthFor, type TeamOSRegionInput, teamOsStateSignature, teamOsTaskIdFromGoal,
  type TeamOSTeamState, teamStrategicSpendBias, validateTeamTaskGraph,
} from '../../../src/game/advice/team-intelligence';
import { createGIFixtureWorld } from './game-intelligence-2';
// </imports>

/** Deterministic serialisation for replay comparison (stable key order). */
export function serializeTeamOperatingSystemState(state: TeamOperatingSystemState): string {
  const sortKeys = (v: any): any => (Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o: any, k) => { o[k] = sortKeys(v[k]); return o; }, {}) : v);
  return JSON.stringify(sortKeys(state));
}


/** Compact, comparable summary of a team command (for convergence tests and diagnostics). */
export function summarizeTeamCommand(c: TeamCommandIntent | null): string {
  if (!c) return 'none';
  return JSON.stringify({
    resp: c.responsibilities.map(r => `${r.actorId}:${r.focus}${r.regionId ? ':' + r.regionId : ''}`).sort(),
    floor: c.reserveFloor, cont: c.contingencies.map(x => `${x.trigger}:${x.regionId || ''}:${x.actorId || ''}`).sort(),
    pri: c.priorities, dep: [...c.deprioritizedRegions].sort(), locks: [...c.spendLocks].sort()
  });
}

/** A small deterministic team: you (in NSW) + an AI teammate; one visible rival; NSW held, VIC rival-held. */
export function createTeamOSFixtureInputs(overrides?: Partial<TeamOSInputs> & { mateName?: string; mateMoney?: number; humanMoney?: number; nswOpponentCost?: number; rivalMoney?: number; mateInRecovery?: boolean }): TeamOSInputs {
  const mateName = overrides?.mateName || 'Riley';
  const actors: TeamOSActorInput[] = [
    { id: 'player', name: 'Robin', isHuman: true, money: overrides?.humanMoney ?? 6000, protectedCash: 0, inRecovery: false, location: 'NSW', apRemaining: 3, brainRole: null },
    { id: 'mate', name: mateName, isHuman: false, money: overrides?.mateMoney ?? 2500, protectedCash: 500, inRecovery: Boolean(overrides?.mateInRecovery), location: 'QLD', apRemaining: 3, brainRole: 'earner' }
  ];
  const regions: TeamOSRegionInput[] = Object.keys(REGIONS).map(code => ({
    code, name: REGIONS[code].name || code,
    controlledByTeam: code === 'NSW', controlledByOpponent: code === 'VIC',
    opponentCostToTake: code === 'NSW' ? (overrides?.nswOpponentCost ?? 1501) : null,
    teamCostToTake: code === 'NSW' ? 0 : code === 'VIC' ? 2001 : 1,
    travelCostFor: Object.fromEntries(actors.map(a => [a.id, a.location === code ? 0 : 150]))
  }));
  return {
    teamId: 'team_player', teamName: 'Team Robin', turn: 7, day: 4, totalDays: 30, actors,
    opponents: [{ id: 'ai', name: 'Jordan', money: overrides?.rivalMoney ?? 9000, location: 'VIC', visible: true }],
    regions, treasury: { balance: 4000, reserve: 2500, pendingRequests: 1 }, governorEnabled: true, governanceMode: 'LEADER_DECIDES',
    overseer: { mode: 'balanced', safeMode: false, lockedActorIds: [] }, pendingApprovals: 0,
    win: { metric: 'regions', label: 'Most regions', teamValue: 1, opponentValue: 2, regionsTarget: 5, teamRegions: 1, opponentRegions: 2 },
    scenarioObjectives: [], playerPlan: null, brainGoal: { kind: 'control', description: 'Control NSW', targetRegion: 'NSW' }, fogOfWar: false, authority: 'advisor',
    ...overrides
  } as TeamOSInputs;
}


/** GI fixture world for team commands: teammate "Riley" (AI), rival "Jordan", with a Team OS view attached. */
export function createTeamGIFixtureWorld(inputs?: TeamOSInputs, stored?: TeamOSTeamState | null): GIWorld {
  const w = createGIFixtureWorld({ withTeam: true }).world;
  const ins = inputs || createTeamOSFixtureInputs();
  const actors = w.actors.map(a => (a.id === 'mate' ? { ...a, name: ins.actors.find(x => x.id === 'mate')?.name || 'Riley' } : a.id === 'ai' ? { ...a, name: 'Jordan' } : a));
  const world: GIWorld = { ...w, actors, systems: w.systems ? { ...w.systems, teammates: w.systems.teammates.map(m => ({ ...m, name: ins.actors.find(x => x.id === 'mate')?.name || 'Riley' })) } : w.systems };
  world.team = buildTeamOSView(ins, stored || null, true);
  return world;
}

export function runTeamIntelligence2SelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try {
      const out = fn();
      results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') });
    } catch (e) {
      results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) });
    }
  };
  const I = createTeamOSFixtureInputs;
  const ev = (inputs = I(), prev: TeamOSTeamState | null = null, cmd: TeamCommandIntent | null = null) => evaluateTeamOperatingSystem(prev, inputs, cmd);
  const cmdOf = (q: string, w?: GIWorld, ctx?: GIConversationContext) => {
    const world = w || createTeamGIFixtureWorld();
    return parseTeamCommandFromFrame(parseGILanguage(q, world, ctx || createGIConversationContext()), world, ctx || createGIConversationContext());
  };
  const MAIN = "I'm going to hold NSW. Have Riley focus on making money. Keep at least $8K safe, and if Jordan really pushes NSW, have my teammate come help me.";

  // Strategy
  check('tos_strategy_contract', 'Strategy: one contract compiled from state (mission, objectives, tasks, roles, envelopes)', () => {
    const c = ev().state.contract;
    if (!c) return 'no contract';
    if (!c.mission.label || !c.objectives.length || !c.taskGraph.length || c.roles.length !== 2) return JSON.stringify({ m: c.mission, o: c.objectives.length, t: c.taskGraph.length, r: c.roles.length });
    return c.status === 'active' && c.revision === 1 || `status ${c.status} rev ${c.revision}`;
  });
  check('tos_strategy_determinism', 'Strategy: identical inputs → identical serialized contract (no randomness)', () => {
    const a = JSON.stringify(ev().state); const b = JSON.stringify(ev().state);
    return a === b || 'contracts differ';
  });
  check('tos_strategy_mission_priority', 'Strategy: mission source priority — command > player plan > win condition', () => {
    const base = deriveTeamMission(I());
    const plan = deriveTeamMission(I({ playerPlan: { objective: 'Build team cash', secondary: null, regions: [], status: 'active' } }));
    const cmd = cmdOf(MAIN);
    const withCmd = deriveTeamMission(I({ playerPlan: { objective: 'Build team cash', secondary: null, regions: [], status: 'active' } }), cmd);
    if (base.source !== 'win_condition') return `base ${base.source}`;
    if (plan.source !== 'player_plan') return `plan ${plan.source}`;
    return withCmd.source === 'player_command' || `cmd ${withCmd.source}`;
  });

  // Decomposition + task graph
  check('tos_decomposition_bounded', 'Decomposition: threatened NSW → hold objective; bounded objectives/tasks', () => {
    const c = ev().state.contract!;
    if (!c.objectives.some(o => o.type === 'hold_region' && o.regionId === 'NSW')) return 'no NSW hold objective';
    return (c.objectives.length <= TEAM_OS_LIMITS.objectives && c.taskGraph.length <= TEAM_OS_LIMITS.tasks) || 'limits exceeded';
  });
  check('tos_decomposition_reserve', 'Decomposition: a player reserve becomes a hard preserve-reserve objective', () => {
    const c = ev(I(), null, cmdOf(MAIN)).state.contract!;
    const o = c.objectives.find(x => x.type === 'preserve_reserve');
    return (o && o.amount === 8000 && o.tier === 5) || JSON.stringify(o || null);
  });
  check('tos_task_graph_dag', 'Task graph: built graph is a valid DAG; cycles and dangling deps are detected', () => {
    const c = ev(I(), null, cmdOf(MAIN)).state.contract!;
    const ok = validateTeamTaskGraph(c.taskGraph, ['player', 'mate']);
    if (ok.some(m => m.startsWith('cycle') || m.startsWith('dangling'))) return ok.join('; ');
    const t0 = { ...c.taskGraph[0], id: 'a', dependencies: ['b'] };
    const t1 = { ...c.taskGraph[0], id: 'b', dependencies: ['a'] };
    const bad = validateTeamTaskGraph([t0, t1], ['player', 'mate']);
    return bad.some(m => m.startsWith('cycle')) || `cycle not detected: ${bad.join('; ')}`;
  });
  check('tos_human_tasks_suggested', 'Human participation: tasks for the human are suggestions, never auto-executed', () => {
    const c = ev(I(), null, cmdOf(MAIN)).state.contract!;
    const human = c.taskGraph.filter(t => t.assignedActorIds.includes('player') && ['defend_region', 'take_region', 'reach_region', 'request_treasury'].includes(t.type));
    if (!human.length) return 'no human task';
    if (!human.every(t => t.humanStatus === 'suggested')) return 'human task not marked suggested';
    return teamOsGoalForActor({ version: 1, byTeam: { team_player: ev(I(), null, cmdOf(MAIN)).state } }, 'team_player', 'player', { teamIntelligenceOsEnabled: true, teamOsAuthorityLevel: 'advisor' }) === null || 'human received an AI directive goal';
  });

  // Roles
  const CALM = () => I({ rivalMoney: 1000 });   // the rival cannot afford NSW: no contingency fires
  check('tos_roles_explicit', 'Roles: explicit player assignments are honoured (Riley earner, you controller)', () => {
    const c = ev(CALM(), null, cmdOf(MAIN)).state.contract!;
    const mate = c.roles.find(r => r.actorId === 'mate'); const me = c.roles.find(r => r.actorId === 'player');
    return (mate?.primaryRole === 'earner' && mate.explicit && me?.primaryRole === 'controller') || JSON.stringify(c.roles.map(r => [r.actorId, r.primaryRole, r.explicit]));
  });
  check('tos_roles_hysteresis', 'Roles: no thrashing — a non-explicit role holds for the minimum turns', () => {
    const first = ev(I({ turn: 7 }));
    const mateRole = first.state.contract!.roles.find(r => r.actorId === 'mate')!.primaryRole;
    // Riley moves into NSW next turn (which would favour a different role) — role must hold.
    const moved = I({ turn: 8 });
    moved.actors = moved.actors.map(a => (a.id === 'mate' ? { ...a, location: 'NSW' } : a));
    const second = ev(moved, first.state);
    const after = second.state.contract!.roles.find(r => r.actorId === 'mate')!.primaryRole;
    return after === mateRole || `${mateRole} → ${after}`;
  });
  check('tos_roles_recovery', 'Roles: an AI teammate in economic recovery is assigned recovery', () => {
    const c = ev(I({ mateInRecovery: true })).state.contract!;
    return c.roles.find(r => r.actorId === 'mate')?.primaryRole === 'recovery' || JSON.stringify(c.roles.find(r => r.actorId === 'mate'));
  });

  // Resources
  check('tos_resources_no_duplicate_money', 'Resources: envelopes never exceed real free cash (planning allocations only)', () => {
    const e = ev(I(), null, cmdOf(MAIN));
    const r = e.resources;
    const expectedFree = 6000 + (2500 - 500) + (4000 - 2500);
    if (r.freeCash !== expectedFree) return `freeCash ${r.freeCash} ≠ ${expectedFree}`;
    const allocated = r.envelopes.reduce((s, x) => s + x.allocated, 0);
    return allocated <= r.freeCash + 1e-6 || `allocated ${allocated} > free ${r.freeCash}`;
  });

  // Governor
  check('tos_governor_authoritative', 'Governor: a block stays a block; Team OS only adds mission context and alternatives', () => {
    const e = ev(I(), null, cmdOf(MAIN));
    const task = e.state.contract!.taskGraph.find(t => t.type === 'defend_region')!;
    const x = explainGovernorWithMission({ ...task, resourceRequirement: 3000 }, { approved: false, reason: 'Below cash floor' }, I(), e.resources);
    if (x.ruling === 'allow') return 'Team OS overrode the Governor';
    return (x.governorReason === 'Below cash floor' && x.alternatives.length > 0) || JSON.stringify(x);
  });

  // Conflicts
  check('tos_conflicts_framework', 'Conflicts: defense (tier 6) beats expansion (tier 8) under the reserve; loser paused with reason', () => {
    const cmd = cmdOf('I defend NSW while Riley takes VIC. Keep at least $9K safe.');
    if (!cmd) return 'no command';
    const e = ev(I(), null, cmd);
    const conflict = e.state.conflicts.find(c => c.type === 'resource_collision' || c.type === 'reserve_vs_spending' || c.type === 'objective_vs_objective');
    if (!conflict) return `no conflict: ${e.state.conflicts.map(c => c.type).join(',')}`;
    const vic = e.state.contract!.objectives.find(o => o.regionId === 'VIC');
    return (vic?.status === 'paused' && Boolean(vic.pausedReason) && (conflict.winnerTier || 0) < (conflict.loserTier || 99)) || JSON.stringify({ vic, conflict });
  });

  // Contingency
  check('tos_contingency_once', 'Contingency: fires once when its condition holds, never recursively', () => {
    const cmd = cmdOf(MAIN)!;
    const hot = I({ nswOpponentCost: 400 });
    const a = ev(hot, null, cmd);
    const fired = a.state.contract!.contingencies.filter(c => c.status === 'triggered').length;
    if (!fired) return 'did not fire';
    const b = ev(I({ nswOpponentCost: 400, turn: 8 }), a.state);
    return b.fired.length === 0 || `re-fired ${b.fired.map(c => c.id).join(',')}`;
  });
  check('tos_contingency_authority', 'Contingency: the player’s own contingency applies at once; Team OS defaults only propose (advisor)', () => {
    const a = ev(I({ nswOpponentCost: 400 }), null, cmdOf(MAIN)!);
    const own = a.state.contract!.contingencies.find(c => c.source === 'player');
    if (!own || own.authority !== 'automatic' || own.status !== 'triggered') return `own: ${JSON.stringify(own)}`;
    if (a.state.contract!.roles.find(r => r.actorId === 'mate')?.primaryRole !== 'support') return 'support role not applied';
    const b = ev(I({ nswOpponentCost: 400, humanMoney: 500, mateMoney: 600 }));   // free cash below the default liquidity guard
    const def = b.state.contract!.contingencies.find(c => c.source === 'default' && c.status === 'triggered');
    if (!def) return 'default contingency did not fire';
    return (def.authority === 'advisory' && b.state.proposals.some(p => p.status === 'open' && p.requiresApproval)) || JSON.stringify(def);
  });

  // Replanning
  check('tos_replan_stable', 'Replanning: nothing material changed → no new revision (no churn)', () => {
    const a = ev(I({ turn: 7 }));
    const b = ev(I({ turn: 8 }), a.state);
    return (b.state.revisions.length === a.state.revisions.length && b.state.contract!.revision === a.state.contract!.revision) || `revisions ${a.state.revisions.length}→${b.state.revisions.length}`;
  });
  check('tos_replan_event', 'Replanning: losing a held region triggers a new revision with a reason', () => {
    const a = ev(I({ turn: 7 }));
    const lost = I({ turn: 10 });
    lost.regions = lost.regions.map(r => (r.code === 'NSW' ? { ...r, controlledByTeam: false, controlledByOpponent: true, opponentCostToTake: null, teamCostToTake: 1600 } : r));
    lost.win = { ...lost.win!, teamRegions: 0, opponentRegions: 3 };
    const b = ev(lost, a.state);
    const rev = b.state.revisions[b.state.revisions.length - 1];
    return (b.state.contract!.revision > a.state.contract!.revision && Boolean(rev?.trigger)) || `rev ${a.state.contract!.revision}→${b.state.contract!.revision}`;
  });
  check('tos_replan_player_override', 'Replanning: a player command always creates a player_override revision and persists as intent', () => {
    const a = ev();
    const b = ev(I(), a.state, cmdOf(MAIN));
    const c2 = ev(I({ turn: 8 }), b.state);
    return (b.state.revisions[b.state.revisions.length - 1].kind === 'player_override' && c2.state.contract!.source === 'player_command' && c2.state.contract!.constraints.reserveFloor === 8000) || 'override not persisted';
  });

  // Parallel planning
  check('tos_parallel', 'Parallel: human and AI work in parallel (both have NOW entries, no shared exclusive task)', () => {
    const e = ev(I(), null, cmdOf(MAIN));
    const now = e.timeline.filter(t => t.phase === 'NOW');
    const whos = new Set(now.map(t => t.who));
    const exclusive = e.state.contract!.taskGraph.filter(t => ['defend_region', 'take_region', 'generate_cash'].includes(t.type) && t.assignedActorIds.length > 1);
    return (whos.size >= 2 && !exclusive.length) || JSON.stringify({ now, exclusive: exclusive.map(t => t.id) });
  });

  // Natural language convergence + repairs
  check('tos_nl_convergence', 'NL: paraphrases converge on the same team command', () => {
    const qs = ['Riley earns, I defend NSW', 'I defend NSW while Riley makes money', 'Let my teammate farm cash while I protect NSW.', 'Riley economy, me regions'];
    const base = summarizeTeamCommand(cmdOf(qs[0]));
    for (const q of qs.slice(1)) { const s = summarizeTeamCommand(cmdOf(q)); if (s !== base) return `"${q}": ${s} ≠ ${base}`; }
    return true;
  });
  check('tos_nl_routes', 'NL: team command → preview with Apply/Modify/Explain/Cancel; questions → explanation', () => {
    const w = createTeamGIFixtureWorld();
    const r = runGameIntelligenceCore(MAIN, w, createGIConversationContext());
    if (r.understanding.primary !== 'team_command') return `primary ${r.understanding.primary}`;
    const kinds = r.answer.buttons.map(b => b.kind);
    if (!kinds.includes('team_apply') || !kinds.includes('team_cancel')) return kinds.join(',');
    if (!r.context.pendingTeamDraft) return 'no draft stored';
    const q = runGameIntelligenceCore('What is our team actually trying to do?', w, r.context);
    return q.understanding.primary === 'team_explain' || `question → ${q.understanding.primary}`;
  });
  check('tos_repair', 'Repair: "make that $15K", "actually NSW" and "swap us" edit only the referenced part', () => {
    const w = createTeamGIFixtureWorld();
    let ctx = createGIConversationContext();
    const step = (q: string) => { const r = runGameIntelligenceCore(q, w, ctx); ctx = r.context; return ctx.pendingTeamDraft?.command || null; };
    step(MAIN);
    step('Keep $10K reserved');
    const c1 = step('Make that $15K');
    if (c1?.reserveFloor !== 15000) return `floor ${c1?.reserveFloor}`;
    if (!c1.responsibilities.some(r => r.actorId === 'mate' && r.focus === 'economy')) return 'responsibilities lost';
    const c2 = step('Riley handles VIC');
    const c3 = step('actually NSW');
    if (!c3?.responsibilities.some(r => r.actorId === 'mate' && r.regionId === 'NSW') || c3.reserveFloor !== 15000) return summarizeTeamCommand(c3);
    void c2;
    step('Riley earns, I defend NSW');
    const c4 = step('swap us');
    return (Boolean(c4?.responsibilities.some(r => r.actorId === 'player' && r.focus === 'economy')) && Boolean(c4?.responsibilities.some(r => r.actorId === 'mate' && r.regionId === 'NSW'))) || summarizeTeamCommand(c4);
  });

  // What-If
  check('tos_whatif_pure', 'What-If: compares strategies without mutating state; offers Adopt', () => {
    const w = createTeamGIFixtureWorld();
    const before = JSON.stringify(w.team!.state);
    const r = runGameIntelligenceCore('What if Riley handles NSW and I go Victoria?', w, createGIConversationContext());
    if (r.understanding.primary !== 'team_whatif') return `primary ${r.understanding.primary}`;
    if (JSON.stringify(w.team!.state) !== before) return 'state mutated';
    return r.answer.buttons.some(b => b.kind === 'team_apply') || 'no Adopt button';
  });
  check('tos_whatif_defense', 'What-If: "focus on defense" pauses expansion in the alternative only', () => {
    const inputs = I();
    const cur = cmdOf('Riley earns, I defend NSW')!;
    const res = simulateTeamStrategyAlternative(inputs, cur, { ...cur, priorities: ['defense'] });
    return (/paused/.test(res.alternative.expansion) || res.alternative.expansion === '—') && !/paused/.test(res.current.expansion) || JSON.stringify(res.alternative);
  });

  // Governance
  check('tos_governance_route', 'Governance: strategy changes go through Team Governance (well-formed ruling)', () => {
    const team = createDefaultTeamState(TEAM_PLAYER_ID, 'Blue Team', ['player', 'mate'], '#3b82f6');
    const r = routeTeamStrategyChange({ summary: 'test', teamId: TEAM_PLAYER_ID, proposerActorId: 'player' }, team, DEFAULT_GAME_SETTINGS, null);
    return (typeof r.approved === 'boolean' && ['approved', 'awaiting_governance', 'rejected'].includes(r.status) && r.reason.length > 0) || JSON.stringify(r);
  });

  // Execution / authority
  check('tos_execution_authority', 'Execution: planning ≠ action authority — Strategic Command goal only after an applied strategy or delegation', () => {
    const auto = { version: 1 as const, byTeam: { team_player: ev().state } };
    const settings = { teamIntelligenceOsEnabled: true, teamOsAuthorityLevel: 'advisor' };
    if (teamOsGoalForActor(auto, 'team_player', 'mate', settings) !== null) return 'advisor + automatic plan changed AI goals';
    if (teamOsGoalForActor(auto, 'team_player', 'mate', { ...settings, teamIntelligenceOsEnabled: false }) !== null) return 'disabled Team OS changed AI goals';
    const applied = { version: 1 as const, byTeam: { team_player: ev(CALM(), null, cmdOf(MAIN)).state } };
    const g = teamOsGoalForActor(applied, 'team_player', 'mate', settings);
    return (g !== null && g.ownerActorId === 'mate' && g.kind === 'money') || JSON.stringify(g);
  });
  check('tos_disabled_no_routing', 'Backward compatibility: with Team OS disabled GI never routes to team primaries', () => {
    const w = createTeamGIFixtureWorld();
    w.team = null;
    const r = runGameIntelligenceCore(MAIN, w, createGIConversationContext());
    return !['team_command', 'team_explain', 'team_whatif'].includes(r.understanding.primary) || r.understanding.primary;
  });

  // Auditor
  check('tos_auditor_facts', 'Auditor: operational findings only (no strategic judgments)', () => {
    const e = ev();
    const s = e.state;
    const bad = { ...s, contract: { ...s.contract!, taskGraph: [...s.contract!.taskGraph, { ...s.contract!.taskGraph[0], id: 'x1', dependencies: ['missing_task'] }] } };
    const f = auditTeamOperatingSystem(bad, I());
    if (!f.some(x => /dangling|missing/.test(x.message))) return f.map(x => x.message).join('; ') || 'no finding';
    return !f.some(x => /\b(should|better|recommend)\b/i.test(x.message)) || 'judgmental finding';
  });

  // Fog of war
  check('tos_fog_of_war', 'Fog of war: hidden rival cash is never used or revealed', () => {
    const inputs = I({ fogOfWar: true, opponents: [{ id: 'ai', name: 'Jordan', money: null, location: null, visible: false }] });
    const e = ev(inputs);
    if (e.snapshot.threatenedRegions.some(t => t.opponentCanAfford !== null)) return 'affordability claimed under fog';
    const w = createTeamGIFixtureWorld(inputs);
    const r = runGameIntelligenceCore('Are we still on track?', w, createGIConversationContext());
    return !/9,000|\$9K/.test(r.answer.lines.join(' ')) || 'rival cash leaked';
  });

  // Replay / save-load serialisation
  check('tos_serialization_roundtrip', 'Save/load: Team OS state round-trips through sanitize(serialize()) exactly', () => {
    const state: TeamOperatingSystemState = { version: 1, byTeam: { team_player: ev(I(), null, cmdOf(MAIN)).state } };
    const back = sanitizeTeamOperatingSystemState(JSON.parse(serializeTeamOperatingSystemState(state)));
    return serializeTeamOperatingSystemState(back) === serializeTeamOperatingSystemState(state) || 'round trip differs';
  });
  check('tos_old_save', 'Save/load: old saves (no Team OS) and corrupt data load as an empty state', () => {
    const a = sanitizeTeamOperatingSystemState(undefined);
    const b = sanitizeTeamOperatingSystemState({ version: 99, byTeam: { x: { contract: 'garbage', revisions: 5 } } });
    return (a.version === 1 && !Object.keys(a.byTeam).length && b.version === 1 && Object.values(b.byTeam).every(t => t.contract === null || typeof t.contract === 'object')) || JSON.stringify({ a, b });
  });
  check('tos_replay_evaluation', 'Replay: replaying the same inputs over a restored state reproduces the same contract', () => {
    const s1 = ev(I(), null, cmdOf(MAIN)).state;
    const restored = sanitizeTeamOperatingSystemState(JSON.parse(serializeTeamOperatingSystemState({ version: 1, byTeam: { t: s1 } }))).byTeam.t;
    const a = ev(I({ turn: 8 }), s1); const b = ev(I({ turn: 8 }), restored);
    const ser = (x: TeamOSTeamState) => serializeTeamOperatingSystemState({ version: 1, byTeam: { t: x } });
    return ser(a.state) === ser(b.state) || 'replay diverged';
  });
  check('tos_debrief', 'History: debrief summarises revisions from the ledger of changes', () => {
    const s = ev(I(), ev().state, cmdOf(MAIN)).state;
    const d = buildTeamDebrief(s);
    return (d.length >= 2 && d.some(l => /revision|strategy|mission/i.test(l))) || d.join(' | ');
  });
  return results;
}

/** Deterministic AI-run team fixture (the enemy's perspective): two AI actors, no human. */
export function createEnemyTeamOSFixtureInputs(overrides?: Partial<TeamOSInputs>): TeamOSInputs {
  const actors: TeamOSActorInput[] = [
    { id: 'ai', name: 'Jordan', isHuman: false, money: 9000, protectedCash: 0, inRecovery: false, location: 'VIC', apRemaining: null, brainRole: 'controller' },
    { id: 'enemy_ai_2', name: 'Morgan', isHuman: false, money: 3000, protectedCash: 0, inRecovery: false, location: 'SA', apRemaining: null, brainRole: 'earner' }
  ];
  const regions: TeamOSRegionInput[] = Object.keys(REGIONS).map(code => ({
    code, name: REGIONS[code].name || code,
    controlledByTeam: code === 'VIC' || code === 'TAS', controlledByOpponent: code === 'NSW',
    opponentCostToTake: code === 'VIC' ? 2001 : code === 'TAS' ? 800 : null,
    teamCostToTake: code === 'VIC' || code === 'TAS' ? 0 : code === 'NSW' ? 1501 : 1,
    travelCostFor: Object.fromEntries(actors.map(a => [a.id, a.location === code ? 0 : 150]))
  }));
  return {
    teamId: 'team_opponent', teamName: 'Rose Team', turn: 7, day: 4, totalDays: 30, actors,
    // Fog of war from the enemy's side: the human team's cash and positions are hidden.
    opponents: [{ id: 'player', name: 'Robin', money: null, location: null, visible: false }, { id: 'mate', name: 'Riley', money: null, location: null, visible: false }],
    regions, treasury: { balance: 3000, reserve: 1000, pendingRequests: 0 }, governorEnabled: true, governanceMode: 'LEADER_DECIDES',
    overseer: { mode: 'aggressive', safeMode: false, lockedActorIds: [] }, pendingApprovals: 0,
    win: { metric: 'regions', label: 'Most regions', teamValue: 2, opponentValue: 1, regionsTarget: 5, teamRegions: 2, opponentRegions: 1 },
    scenarioObjectives: [], playerPlan: null, brainGoal: null, fogOfWar: true, authority: 'autonomous', planningDepth: 'standard',
    ...overrides
  } as TeamOSInputs;
}


export function runTeamOsScenarioSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const I = createTeamOSFixtureInputs;
  const MAIN = "I'll defend NSW. Riley makes money. Keep $8K safe. If NSW gets dangerous, have Riley help me.";
  const cmdOf = (q: string, inputs?: TeamOSInputs) => {
    const w = createTeamGIFixtureWorld(inputs || I({ rivalMoney: 1000 }));
    return parseTeamCommandFromFrame(parseGILanguage(q, w, createGIConversationContext()), w, createGIConversationContext());
  };
  const SET = { teamIntelligenceOsEnabled: true, teamOsAuthorityLevel: 'advisor', teamOsEnemyEnabled: true };
  // Governor stand-in with the canonical shape: blocks spends that would leave the actor under $1,500.
  const governorFor = (inputs: TeamOSInputs) => (actorId: string, _cat: string, cost: number) => {
    const a = inputs.actors.find(x => x.id === actorId);
    return a && a.money - a.protectedCash - cost >= 1500 ? { approved: true, reason: 'approved' } : { approved: false, reason: 'accumulation phase reserve of $1500 would be breached.' };
  };
  const withGov = (inputs: TeamOSInputs) => { inputs.governorCheck = governorFor(inputs); return inputs; };
  const calm = (o?: any) => withGov(I({ rivalMoney: 1000, ...o }));
  const hot = (o?: any) => withGov(I({ rivalMoney: 9000, nswOpponentCost: 900, ...o }));
  /** Mirrors the component: evaluate → signature → loop-safe commit → the commit re-renders. */
  const runtime = () => {
    let stored: TeamOperatingSystemState = { version: 1, byTeam: {} };
    const last: Record<string, string> = {};
    let dispatches = 0; let turnSeen = -1; let commits = 0;
    const render = (inputs: TeamOSInputs, command: TeamCommandIntent | null = null) => {
      if (inputs.turn !== turnSeen) { turnSeen = inputs.turn; commits = 0; }
      const ev = evaluateTeamOperatingSystem(stored.byTeam[inputs.teamId] || null, inputs, command);
      const d = decideTeamOsPersistence(stored.byTeam[inputs.teamId] || null, ev.state, last[inputs.teamId] || null, commits);
      if (d.commit) { stored = { version: 1, byTeam: { ...stored.byTeam, [inputs.teamId]: ev.state } }; last[inputs.teamId] = d.signature; dispatches += 1; commits += 1; }
      return { ev, d };
    };
    /** Re-render (as React would after a commit) until nothing more is committed. */
    const settle = (inputs: TeamOSInputs, command: TeamCommandIntent | null = null) => {
      const before = dispatches;
      render(inputs, command);
      for (let i = 0; i < 6; i++) { const n = dispatches; render(inputs); if (dispatches === n) break; }
      return dispatches - before;
    };
    return { render, settle, get stored() { return stored; }, get dispatches() { return dispatches; } };
  };
  const goal = (os: TeamOperatingSystemState, actorId: string, teamId = 'team_player', aiTeam = false) => teamOsGoalForActor(os, teamId, actorId, SET, { aiTeam });
  const ser = (s: TeamOSTeamState | null | undefined) => serializeTeamOperatingSystemState({ version: 1, byTeam: s ? { t: s } : {} });

  // ---- Persistence ----
  check('tosl_persist_loop_safe', 'Persistence: a commit re-evaluates to the same signature — no render loop', () => {
    const rt = runtime();
    const first = rt.settle(calm(), cmdOf(MAIN));
    if (first !== 1) return `strategy creation took ${first} dispatches`;
    for (let i = 0; i < 10; i++) rt.render(calm());
    return rt.dispatches === 1 || `${rt.dispatches} dispatches for identical renders`;
  });
  check('tosl_persist_identical', 'Persistence: identical evaluation never dispatches; a $100 change does not either', () => {
    const rt = runtime();
    rt.settle(calm(), cmdOf(MAIN));
    const n = rt.dispatches;
    rt.settle(calm({ humanMoney: 6100 }));
    return rt.dispatches === n || `dispatched ${rt.dispatches - n} time(s) for a $100 change`;
  });
  check('tosl_persist_same_turn_resource', 'Persistence: a same-turn resource change persists without a new revision', () => {
    const rt = runtime();
    rt.settle(calm(), cmdOf(MAIN));
    const rev = rt.stored.byTeam.team_player.contract!.revision;
    const cashBefore = rt.stored.byTeam.team_player.contract!.objectives.find(o => o.type === 'raise_cash')!.progress;
    const n = rt.settle(calm({ mateMoney: 5500 }));   // same turn: Riley earned $3,000
    const s = rt.stored.byTeam.team_player;
    const cashAfter = s.contract!.objectives.find(o => o.type === 'raise_cash')!.progress;
    if (n < 1) return 'resource change was not persisted';
    if (s.contract!.revision !== rev) return `unnecessary revision ${rev} → ${s.contract!.revision}`;
    return cashAfter > cashBefore || `cash progress ${cashBefore} → ${cashAfter}`;
  });
  check('tosl_persist_same_turn_contingency', 'Persistence: a same-turn contingency persists and reaches Strategic Command', () => {
    const rt = runtime();
    rt.settle(calm({ mateMoney: 6000 }), cmdOf(MAIN));
    const g1 = goal(rt.stored, 'mate');
    rt.settle(hot({ mateMoney: 6000 }));   // same turn 7: NSW becomes critical
    const s = rt.stored.byTeam.team_player;
    const c = s.contract!.contingencies.find(x => x.source === 'player');
    const g2 = goal(rt.stored, 'mate');
    if (c?.status !== 'triggered') return `contingency ${c?.status}`;
    if (!g2 || !/support/i.test(g2.description)) return `goal after: ${g2?.description}`;
    return (g1?.id !== g2.id && shouldSupersedeTeamOsDirective({ teamOsTaskId: teamOsTaskIdFromGoal(g1) }, g2)) || 'old directive not superseded';
  });
  check('tosl_persist_same_turn_task', 'Persistence: a same-turn task completion persists', () => {
    const rt = runtime();
    rt.settle(calm(), cmdOf('I defend NSW while Riley takes ACT'));
    const reach = rt.stored.byTeam.team_player.contract!.taskGraph.find(t => t.type === 'reach_region');
    if (!reach) return 'no reach task';
    const moved = calm(); moved.actors = moved.actors.map(a => (a.id === 'mate' ? { ...a, location: 'ACT' } : a)); moved.governorCheck = governorFor(moved);
    const n = rt.settle(moved);
    const after = rt.stored.byTeam.team_player.contract!.taskGraph.find(t => t.id === reach.id);
    return (n >= 1 && after?.status === 'completed') || `status ${after?.status}, dispatches ${n}`;
  });
  check('tosl_persist_budget', 'Persistence: the per-turn commit budget stops any oscillation', () => {
    const s = evaluateTeamOperatingSystem(null, calm(), cmdOf(MAIN)).state;
    const d = decideTeamOsPersistence(null, s, null, TEAM_OS_MAX_COMMITS_PER_TURN);
    return (!d.commit && /budget/.test(d.reason)) || JSON.stringify(d);
  });

  // ---- Strategic Command ----
  check('tosl_sc_player_command_persists', 'Strategic Command: the player command survives a contingency replan cycle', () => {
    const rt = runtime();
    rt.settle(calm({ mateMoney: 6000 }), cmdOf(MAIN));
    rt.settle(hot({ mateMoney: 6000, turn: 8 }));
    rt.settle(calm({ mateMoney: 6000, turn: 9 }));
    const c = rt.stored.byTeam.team_player.contract!;
    return (c.source === 'player_command' && c.constraints.reserveFloor === 8000 && c.roles.find(r => r.actorId === 'mate')?.primaryRole === 'earner') || JSON.stringify({ src: c.source, floor: c.constraints.reserveFloor, roles: c.roles.map(r => r.primaryRole) });
  });
  check('tosl_sc_never_stale', 'Strategic Command: never receives the previous assignment after a strategy change', () => {
    const rt = runtime();
    rt.settle(calm(), cmdOf('I defend NSW while Riley takes ACT'));
    const g1 = goal(rt.stored, 'mate');
    rt.settle(calm(), cmdOf('Riley earns, I defend NSW'));
    const g2 = goal(rt.stored, 'mate');
    return (g1 !== null && g2 !== null && g1.id !== g2.id && g2.kind === 'money' && shouldSupersedeTeamOsDirective({ teamOsTaskId: teamOsTaskIdFromGoal(g1) }, g2)) || `${g1?.description} → ${g2?.description}`;
  });

  // ---- Resources ----
  check('tosl_resources_conflict', 'Resources: $12K defense + $10K expansion + $8K reserve from $20K → explicit conflict, no double allocation', () => {
    const inputs = I({ humanMoney: 16500 });
    const objectives: TeamObjective[] = [
      { id: 'obj_hold', description: 'Hold New South Wales', type: 'hold_region', priority: 1, tier: 6, status: 'active', progress: 0, dependencies: [], completionCondition: '', failureCondition: '', horizonTurns: 3, assignedActorIds: [], requiredCash: 12000, reason: '', regionId: 'NSW' },
      { id: 'obj_take', description: 'Take Victoria', type: 'take_region', priority: 2, tier: 8, status: 'active', progress: 0, dependencies: [], completionCondition: '', failureCondition: '', horizonTurns: 3, assignedActorIds: [], requiredCash: 10000, reason: '', regionId: 'VIC' }
    ];
    const res = planTeamResources(inputs, objectives, 8000);
    if (res.freeCash !== 20000) return `free ${res.freeCash}`;
    const allocated = res.envelopes.reduce((s, e) => s + e.allocated, 0);
    if (allocated > res.freeCash) return `allocated ${allocated} > ${res.freeCash}`;
    const def = res.envelopes.find(e => e.category === 'defense'); const exp = res.envelopes.find(e => e.category === 'expansion'); const em = res.envelopes.find(e => e.category === 'emergency');
    if (em?.allocated !== 8000 || def?.allocated !== 12000 || (exp?.allocated || 0) !== 0) return JSON.stringify(res.envelopes);
    const det = detectTeamConflicts(inputs, objectives, [], res);
    const vic = det.objectives.find(o => o.id === 'obj_take');
    return (det.conflicts.some(c => c.type === 'objective_vs_objective' || c.type === 'resource_collision') && vic?.status === 'paused') || JSON.stringify({ c: det.conflicts.map(c => c.type), vic: vic?.status });
  });
  check('tosl_resources_partial', 'Resources: a lower-priority envelope is partially allocated and the competition is explicit', () => {
    const inputs = I({ humanMoney: 16500 });
    const objectives: TeamObjective[] = [
      { id: 'obj_hold', description: 'Hold New South Wales', type: 'hold_region', priority: 1, tier: 8, status: 'active', progress: 0, dependencies: [], completionCondition: '', failureCondition: '', horizonTurns: 3, assignedActorIds: [], requiredCash: 12000, reason: '', regionId: 'NSW' },
      { id: 'obj_contract', description: 'Finish contracts', type: 'complete_contract', priority: 2, tier: 8, status: 'active', progress: 0, dependencies: [], completionCondition: '', failureCondition: '', horizonTurns: 3, assignedActorIds: [], requiredCash: 10000, reason: '' }
    ];
    const res = planTeamResources(inputs, objectives, null);
    const det = detectTeamConflicts(inputs, objectives, [], res);
    const cont = res.envelopes.find(e => e.category === 'contracts');
    return (cont?.allocated === 8000 && det.conflicts.some(c => c.type === 'resource_collision' && /partially allocated/.test(c.selectedResolution || ''))) || JSON.stringify({ env: res.envelopes, c: det.conflicts.map(c => c.selectedResolution) });
  });
  check('tosl_resources_reserve_floor', 'Resources: the strategy reserve makes spending that breaks it strategically unavailable', () => {
    const noTreasury = hot({ humanMoney: 1500, mateMoney: 1000 }); noTreasury.treasury = null;
    const s = evaluateTeamOperatingSystem(null, noTreasury, cmdOf(MAIN)).state;
    const defend = s.contract!.taskGraph.find(t => t.type === 'defend_region');
    if (!defend || defend.status !== 'blocked' || !/reserve/.test(defend.blockers[0] || '')) return JSON.stringify(defend);
    const ctx = buildTeamStrategicSpendContext({ version: 1, byTeam: { team_player: s } }, 'team_player', 'mate', 'region_deposit', 'NSW');
    const b = teamStrategicSpendBias(ctx ? { ...ctx, isContingencyResponse: false } : null, 1000, 3500);
    return (b.bias < 0 && /reserve/.test(b.reason || '')) || JSON.stringify(b);
  });
  check('tosl_resources_spend_lock', 'Resources: a spend lock removes Team OS spending tasks, goals and bias for that actor', () => {
    const cmd = cmdOf('I defend NSW while Riley takes ACT. Stop Riley from spending.');
    if (!cmd?.spendLocks.includes('mate')) return `locks: ${JSON.stringify(cmd?.spendLocks)}`;
    const s = evaluateTeamOperatingSystem(null, calm(), cmd).state;
    const spend = s.contract!.taskGraph.filter(t => t.assignedActorIds.includes('mate') && t.resourceRequirement > 0 && t.type !== 'support_actor');
    const g = goal({ version: 1, byTeam: { team_player: s } }, 'mate');
    const ctx = buildTeamStrategicSpendContext({ version: 1, byTeam: { team_player: s } }, 'team_player', 'mate', 'region_deposit', 'ACT');
    const bias = teamStrategicSpendBias(ctx, 500, 9000);
    return (!spend.length && (!g || g.kind !== 'control') && bias.bias < 0) || JSON.stringify({ spend: spend.map(t => t.id), g: g?.description, bias });
  });
  check('tosl_resources_treasury_canonical', 'Resources: Team OS never changes Treasury or actor balances (planning only)', () => {
    const inputs = hot({ mateMoney: 1800 });
    const before = JSON.stringify({ t: inputs.treasury, a: inputs.actors });
    const e = evaluateTeamOperatingSystem(null, inputs, cmdOf(MAIN));
    const after = JSON.stringify({ t: inputs.treasury, a: inputs.actors });
    return (before === after && e.resources.treasuryBalance === 4000) || 'inputs mutated';
  });
  check('tosl_deprioritized_region', 'Constraints: “Stop caring about VIC” generates no VIC expansion goal', () => {
    const cmd = cmdOf('Stop caring about VIC for now. Riley takes VIC.');
    const s = evaluateTeamOperatingSystem(null, calm(), cmd).state;
    const vicTasks = s.contract!.taskGraph.filter(t => t.regionId === 'VIC' && (t.type === 'take_region' || t.type === 'reach_region'));
    const g = goal({ version: 1, byTeam: { team_player: s } }, 'mate');
    return (!vicTasks.length && g?.targetRegion !== 'VIC') || JSON.stringify({ vic: vicTasks.map(t => t.id), g: g?.description });
  });

  // ---- Governor ----
  check('tosl_governor_context', 'Governor: mission context is supplied; the block remains authoritative; Treasury alternative offered', () => {
    const s = evaluateTeamOperatingSystem(null, hot({ mateMoney: 2000 }), cmdOf(MAIN)).state;
    const ctx = buildTeamStrategicSpendContext({ version: 1, byTeam: { team_player: s } }, 'team_player', 'mate', 'region_deposit', 'NSW');
    if (!ctx?.taskId || ctx.missionImportance !== 'critical' || !ctx.isContingencyResponse) return JSON.stringify(ctx);
    const r = annotateGovernorRulingWithStrategy({ approved: false, reason: 'accumulation phase reserve of $1500 would be breached.' }, ctx, 1000, 1500);
    if (r.approved) return 'Team OS approved a blocked spend';
    return (/Team Strategy/.test(r.reason) && r.alternatives.some(a => /Treasury/.test(a))) || JSON.stringify(r);
  });
  check('tosl_governor_no_spam', 'Governor: a Governor-blocked task is not handed to Strategic Command repeatedly; no revision churn', () => {
    const inputs = hot({ mateMoney: 2000, humanMoney: 12000 });
    inputs.treasury = { balance: 2500, reserve: 2500, pendingRequests: 0 };   // Treasury cannot help
    const rt = runtime();
    rt.settle(inputs, cmdOf(MAIN));
    const s = rt.stored.byTeam.team_player;
    const support = s.contract!.taskGraph.find(t => t.type === 'support_actor');
    if (support?.status !== 'blocked') return `support ${support?.status}`;
    const g = goal(rt.stored, 'mate');
    if (g && g.id === `teamos_${support.id}`) return 'blocked task handed to Strategic Command';
    const n = rt.dispatches; const revs = s.revisions.length;
    for (let i = 0; i < 5; i++) rt.settle(inputs);
    return (rt.dispatches === n && rt.stored.byTeam.team_player.revisions.length === revs) || `dispatches +${rt.dispatches - n}, revisions +${rt.stored.byTeam.team_player.revisions.length - revs}`;
  });
  check('tosl_governor_treasury_resolution', 'Treasury resolution: funding makes the task executable; no duplicate money', () => {
    const rt = runtime();
    const blocked = hot({ mateMoney: 2000 });
    rt.settle(blocked, cmdOf(MAIN));
    const s1 = rt.stored.byTeam.team_player;
    const fund = s1.contract!.taskGraph.find(t => t.id.startsWith('task_fund_'));
    if (!fund || fund.status !== 'ready') return `fund task ${fund?.status}`;
    const free1 = evaluateTeamOperatingSystem(s1, blocked).resources.freeCash;
    // The Treasury (canonical) approves $1,000 to Riley: balance moves from Treasury to Riley.
    const funded = hot({ mateMoney: 3000 }); funded.treasury = { balance: 3000, reserve: 2500, pendingRequests: 0 }; funded.governorCheck = governorFor(funded);
    rt.settle(funded);
    const s2 = rt.stored.byTeam.team_player;
    const support = s2.contract!.taskGraph.find(t => t.type === 'support_actor');
    const fund2 = s2.contract!.taskGraph.find(t => t.id === fund.id);
    const free2 = evaluateTeamOperatingSystem(s2, funded).resources.freeCash;
    if (free2 !== free1) return `free cash ${free1} → ${free2} (money duplicated or lost)`;
    return (support?.status === 'ready' && fund2?.status === 'completed' && /support/i.test(goal(rt.stored, 'mate')?.description || '')) || JSON.stringify({ support: support?.status, fund: fund2?.status });
  });

  // ---- Longitudinal scenario ----
  const scenario = () => {
    const rt = runtime();
    const log: string[] = [];
    const snap = (label: string) => { const s = rt.stored.byTeam.team_player; log.push(`${label}|${ser(s)}`); return s; };
    rt.settle(calm(), cmdOf(MAIN)); snap('t1');
    rt.settle(calm({ turn: 8, mateMoney: 5500 })); snap('t2');
    rt.settle(hot({ turn: 9, mateMoney: 2000 })); snap('t3');
    const t4 = hot({ turn: 10, mateMoney: 3500 }); t4.treasury = { balance: 3000, reserve: 2500, pendingRequests: 0 }; t4.governorCheck = governorFor(t4);
    rt.settle(t4); snap('t4');
    rt.settle(calm({ turn: 11, mateMoney: 3500 })); snap('t5');
    return { rt, log };
  };
  check('tosl_scenario_defend_recover_expand', 'Scenario: defend → earn → pressure → Treasury → stabilise', () => {
    const rt = runtime();
    rt.settle(calm(), cmdOf(MAIN));
    let s = rt.stored.byTeam.team_player;
    const c1 = s.contract!;
    if (c1.roles.find(r => r.actorId === 'player')?.primaryRole !== 'controller' || c1.roles.find(r => r.actorId === 'mate')?.primaryRole !== 'earner' || c1.constraints.reserveFloor !== 8000) return 'turn 1 roles/reserve';
    if (!['defend_region', 'generate_cash', 'preserve_reserve'].every(t => c1.taskGraph.some(x => x.type === t))) return `turn 1 tasks: ${c1.taskGraph.map(t => t.type).join(',')}`;
    const rev1 = c1.revision;
    rt.settle(calm({ turn: 8, mateMoney: 5500 }));
    s = rt.stored.byTeam.team_player;
    if (s.contract!.revision !== rev1) return 'turn 2 created an unnecessary revision';
    if (!(s.contract!.objectives.find(o => o.type === 'raise_cash')!.progress > 0)) return 'turn 2 cash progress did not move';
    rt.settle(hot({ turn: 9, mateMoney: 2000 }));
    s = rt.stored.byTeam.team_player;
    if (s.contract!.contingencies.find(c => c.source === 'player')?.status !== 'triggered') return 'turn 3 contingency did not trigger';
    if (s.contract!.roles.find(r => r.actorId === 'mate')?.primaryRole !== 'support') return 'turn 3 Riley not on support';
    if (s.contract!.taskGraph.find(t => t.type === 'support_actor')?.status !== 'blocked') return 'turn 3 support should be Governor-blocked';
    const t4 = hot({ turn: 10, mateMoney: 3500 }); t4.treasury = { balance: 3000, reserve: 2500, pendingRequests: 0 }; t4.governorCheck = governorFor(t4);
    rt.settle(t4);
    s = rt.stored.byTeam.team_player;
    if (s.contract!.taskGraph.find(t => t.type === 'support_actor')?.status !== 'ready') return `turn 4 support ${s.contract!.taskGraph.find(t => t.type === 'support_actor')?.status}`;
    rt.settle(calm({ turn: 11, mateMoney: 3500 }));
    s = rt.stored.byTeam.team_player;
    const own = s.contract!.contingencies.find(c => c.source === 'player');
    if (own?.status !== 'resolved') return `turn 5 contingency ${own?.status}`;
    if (s.contract!.roles.find(r => r.actorId === 'mate')?.primaryRole !== 'earner') return 'turn 5 Riley did not return to earning';
    return s.revisions.some(r => /resolved/i.test(r.trigger)) || s.revisions.map(r => r.trigger).join(' | ');
  });
  check('tosl_scenario_replay', 'Replay: the same scenario reproduces identical revisions, roles, tasks and contingencies', () => {
    const a = scenario().log; const b = scenario().log;
    return (a.length === b.length && a.every((x, i) => x === b[i])) || `diverged at ${a.findIndex((x, i) => x !== b[i])}`;
  });
  check('tosl_scenario_save_load', 'Save/load mid-plan: identical strategy and no duplicate contingency firing', () => {
    const { rt } = scenario();
    const mid = runtime();
    mid.settle(calm(), cmdOf(MAIN));
    mid.settle(hot({ turn: 9, mateMoney: 2000 }));
    const s = mid.stored.byTeam.team_player;
    const loaded = sanitizeTeamOperatingSystemState(JSON.parse(JSON.stringify(serializeTeamOperatingSystemState(mid.stored)) && serializeTeamOperatingSystemState(mid.stored))).byTeam.team_player;
    if (ser(loaded) !== ser(s)) return 'loaded state differs';
    const again = evaluateTeamOperatingSystem(loaded, hot({ turn: 9, mateMoney: 2000 }));
    void rt;
    return (again.fired.length === 0 && teamOsStateSignature(again.state) === teamOsStateSignature(s)) || `fired ${again.fired.map(c => c.id)}`;
  });
  check('tosl_role_hysteresis', 'Roles: mild fluctuation never flips roles every turn; a major trigger can', () => {
    const rt = runtime();
    const roles: string[] = [];
    for (let t = 0; t < 6; t++) {
      const inputs = calm({ turn: 7 + t, mateMoney: 2500 + (t % 2) * 300 });
      inputs.actors = inputs.actors.map(a => (a.id === 'mate' ? { ...a, location: t % 2 ? 'ACT' : 'QLD' } : a));
      inputs.governorCheck = governorFor(inputs);
      rt.settle(inputs);
      roles.push(rt.stored.byTeam.team_player.contract!.roles.find(r => r.actorId === 'mate')!.primaryRole);
    }
    const flips = roles.filter((r, i) => i && r !== roles[i - 1]).length;
    return flips <= 1 || roles.join(' → ');
  });

  // ---- Enemy Team OS / AI vs AI ----
  check('tosl_enemy_same_architecture', 'Enemy Team OS: same evaluator, coordinated roles, no human tasks, own goals', () => {
    const e = evaluateTeamOperatingSystem(null, createEnemyTeamOSFixtureInputs());
    const c = e.state.contract!;
    if (c.teamId !== 'team_opponent') return `teamId ${c.teamId}`;
    if (c.taskGraph.some(t => t.humanStatus)) return 'enemy has human tasks';
    const exclusive = c.taskGraph.filter(t => ['defend_region', 'take_region', 'generate_cash'].includes(t.type) && t.assignedActorIds.length > 1);
    if (exclusive.length) return 'duplicate scarce-resource assignment';
    const os = { version: 1 as const, byTeam: { team_opponent: e.state } };
    const g1 = goal(os, 'ai', 'team_opponent', true); const g2 = goal(os, 'enemy_ai_2', 'team_opponent', true);
    return (g1 !== null && g2 !== null && g1.id !== g2.id) || JSON.stringify({ g1: g1?.description, g2: g2?.description, tasks: c.taskGraph.map(t => `${t.id}<${t.assignedActorIds}>${t.status}`) });
  });
  check('tosl_enemy_no_hidden_info', 'Enemy Team OS: fog of war hides the human team — no affordability claims, no player cash', () => {
    const inputs = createEnemyTeamOSFixtureInputs();
    const e = evaluateTeamOperatingSystem(null, inputs);
    if (inputs.opponents.some(o => o.money !== null || o.visible)) return 'hidden opponent data present';
    if (e.snapshot.threatenedRegions.some(t => t.opponentCanAfford !== null)) return 'claimed to know the human team can afford a region';
    return !/6,000|\$6000/.test(JSON.stringify(e.state)) || 'human cash leaked into the enemy plan';
  });
  check('tosl_enemy_difficulty_quality', 'Enemy Team OS: difficulty changes planning quality, not information', () => {
    const basic = createEnemyTeamOSFixtureInputs({ planningDepth: 'basic' });
    const deep = createEnemyTeamOSFixtureInputs({ planningDepth: 'deep' });
    const strip = (x: TeamOSInputs) => JSON.stringify({ ...x, planningDepth: null, governorCheck: null });
    if (strip(basic) !== strip(deep)) return 'information differs between difficulties';
    const cb = evaluateTeamOperatingSystem(null, basic).state.contract!.contingencies.length;
    const cd = evaluateTeamOperatingSystem(null, deep).state.contract!.contingencies.length;
    return (cd > cb && teamOsPlanningDepthFor('expert') === 'deep' && teamOsPlanningDepthFor('easy') === 'basic') || `contingencies basic ${cb}, deep ${cd}`;
  });
  check('tosl_enemy_adjusts', 'Enemy Team OS: a material player action (enemy loses TAS) replans the enemy strategy', () => {
    const a = evaluateTeamOperatingSystem(null, createEnemyTeamOSFixtureInputs());
    const lost = createEnemyTeamOSFixtureInputs({ turn: 8 });
    lost.regions = lost.regions.map(r => (r.code === 'TAS' ? { ...r, controlledByTeam: false, controlledByOpponent: true, opponentCostToTake: null, teamCostToTake: 900 } : r));
    lost.win = { ...lost.win!, teamRegions: 1, opponentRegions: 2 };
    const b = evaluateTeamOperatingSystem(a.state, lost);
    return (b.state.contract!.revision > a.state.contract!.revision && /TAS/.test(b.state.revisions[b.state.revisions.length - 1].trigger)) || b.state.revisions.map(r => r.trigger).join(' | ');
  });
  check('tosl_ai_vs_ai', 'AI vs AI: two independent Team Operating Systems — separate state, actors, missions; deterministic', () => {
    const run = () => {
      const rt = runtime();
      const friendly = I({ rivalMoney: 1000, authority: 'autonomous', planningDepth: 'deep' } as any);
      friendly.actors = friendly.actors.map(a => ({ ...a, isHuman: false }));
      rt.settle(friendly); rt.settle(createEnemyTeamOSFixtureInputs());
      return rt.stored;
    };
    const s = run();
    const a = s.byTeam.team_player?.contract; const b = s.byTeam.team_opponent?.contract;
    if (!a || !b) return 'missing a team';
    const aActors = new Set(['player', 'mate']); const bActors = new Set(['ai', 'enemy_ai_2']);
    if (a.taskGraph.some(t => t.assignedActorIds.some(id => !aActors.has(id)))) return 'team A task assigned to a team B actor';
    if (b.taskGraph.some(t => t.assignedActorIds.some(id => !bActors.has(id)))) return 'team B task assigned to a team A actor';
    if (a.id === b.id) return 'shared contract id';
    if (goal(s, 'mate', 'team_opponent', true) !== null) return 'cross-team goal lookup succeeded';
    return serializeTeamOperatingSystemState(run()) === serializeTeamOperatingSystemState(s) || 'non-deterministic';
  });
  check('tosl_ledger_events', 'Ledger: meaningful events only — contingency activation logged once, identical recomputation logs nothing', () => {
    const s1 = evaluateTeamOperatingSystem(null, calm({ mateMoney: 6000 }), cmdOf(MAIN)).state;
    const s2 = evaluateTeamOperatingSystem(s1, hot({ mateMoney: 6000 })).state;
    const ev = teamOsLedgerEvents(s1, s2);
    const s3 = evaluateTeamOperatingSystem(s2, hot({ mateMoney: 6000 })).state;
    const again = teamOsLedgerEvents(s2, s3);
    return (ev.some(e => e.kind === 'contingency_activated') && again.length === 0 && teamOsLedgerEvents(null, s1).some(e => e.kind === 'strategy_overridden' || e.kind === 'strategy_created')) || JSON.stringify({ ev, again });
  });
  check('tosl_gi_live_blocker', 'Game Intelligence: explains a live blocker with Governor + Treasury evidence', () => {
    const inputs = hot({ mateMoney: 2000 });
    const s = evaluateTeamOperatingSystem(null, inputs, cmdOf(MAIN)).state;
    const w = createTeamGIFixtureWorld(inputs, s);
    const r = runGameIntelligenceCore("Why isn't Riley defending NSW?", w, createGIConversationContext());
    const text = r.answer.lines.join(' ');
    return (r.understanding.primary === 'team_explain' && /Governor/.test(text) && /Treasury/.test(text) && /support/i.test(text)) || text.slice(0, 400);
  });
  check('tosl_gi_enemy_boundary', 'Game Intelligence: enemy questions use observable evidence only', () => {
    const w = createTeamGIFixtureWorld();
    const r = runGameIntelligenceCore('What is the enemy team probably trying to do?', w, createGIConversationContext());
    const text = r.answer.lines.join(' ');
    return (r.understanding.primary === 'team_explain' && /observe/.test(text) && !/envelope|task #|priority 1/i.test(text)) || text.slice(0, 300);
  });
  check('tosl_version', 'GAME_VERSION is a semantic version', () => /^\d+\.\d+\.\d+$/.test(GAME_VERSION) || GAME_VERSION);
  return results;
}

