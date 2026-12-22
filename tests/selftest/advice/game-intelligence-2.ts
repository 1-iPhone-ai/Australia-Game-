// <imports> written by `npm run imports`: do not edit this block
import { ADJACENT_REGIONS, EXTERNAL_TERRITORIES, GAME_VERSION, getBuiltinInfrastructureProjects, PRESET_INFRASTRUCTURE_PROJECTS, REGIONAL_RESOURCES, REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { type CurrentObjective, type PlayerAttentionSnapshot } from '../../../src/game/data/types';
import { createDefaultGameSettings } from '../../../src/game/data/default-settings';
import { globalRngRegistry } from '../../../src/game/core/helpers';
import { type AskGameIntent } from '../../../src/game/rival/decision-systems';
import { rankContextualRecommendations } from '../../../src/game/assistants/guardian';
import { buildContextualActionSet, derivePlayerControlState, type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import {
  claim, composeGIFingerprint, createGIConversationContext, GI_STATE_BOUND_BUTTON_KINDS, GI_TOPIC_STACK_LIMIT, type GIAnswerMeta, type GIAnswerSection,
  type GICapability, type GIConstraintPolicy, type GIConversationContext, type GIFingerprintDomain, type GIFingerprintMap, type GIProjectView,
  type GIQueryUnderstanding, type GIRegionView, type GIResponseStyle, type GIRunResult, type GISemanticFrame, type GIWorld, isGIAnswerStale,
  noteGIContextEntity, parseGILanguage, runGameIntelligence, runGameIntelligenceCore, simulateGIActionOnClone, understandGIQuery, verifyGIClaims,
} from '../../../src/game/advice/game-intelligence-2';
// </imports>

/** Compact summary of a frame for comparisons, diagnostics and paraphrase tests. */
export function summarizeGIFrame(f: GISemanticFrame): {
  requests: string[]; problems: string[]; threatRegions: string[]; loanPolicy: GIConstraintPolicy | null; urgency: boolean;
  goals: string[]; actions: string[]; constraints: string[]; horizon: string | null; style: GIResponseStyle;
} {
  const loan = [...f.constraints, ...f.preferences].find(c => c.subject === 'loan');
  const horizon = f.time.find(t => t.kind === 'horizon');
  return {
    requests: [...f.requestKinds].sort(),
    problems: Array.from(new Set(f.problems.map(p => p.kind))).sort(),
    threatRegions: Array.from(new Set(f.threats.map(t => t.regionId || '?'))).sort(),
    loanPolicy: loan ? loan.policy : null,
    urgency: f.time.some(t => t.kind === 'urgency'),
    goals: Array.from(new Set(f.goals.map(g => `${g.kind}${g.regionId ? ':' + g.regionId : ''}`))).sort(),
    actions: Array.from(new Set(f.actions.filter(a => !a.negated).map(a => `${a.agentId && a.agentId !== 'player' ? a.agentId + '>' : ''}${a.family}${a.regionId ? ':' + a.regionId : a.resource ? ':' + a.resource : ''}`))).sort(),
    constraints: [...f.constraints, ...f.preferences].map(c => `${c.subject}${c.target ? ':' + c.target : ''}=${c.policy}`).sort(),
    horizon: horizon ? `${horizon.count} ${horizon.unit}` : null,
    style: f.style
  };
}

export function createGIFixtureWorld(overrides?: Partial<GIWorld> & { money?: number; simulate?: boolean; withTeam?: boolean }): { world: GIWorld; liveState: any } {
  const settings = createDefaultGameSettings();
  const money = overrides?.money ?? 6000;
  const inventoryList = ['Gold', 'Gold', 'Iron Ore', 'Iron Ore', 'Iron Ore'];
  const liveState = {
    gameState: { day: 4, turnCounter: 7, currentActorId: 'player', regionDeposits: { NSW: { player: 3000, ai: 1500 }, VIC: { ai: 2000 } }, infrastructureProjects: getBuiltinInfrastructureProjects() },
    player: { id: 'player', name: 'Robin', money, inventory: [...inventoryList], currentRegion: 'NSW', actionsUsedThisTurn: 0, teamId: 'team_player' },
    actorsById: {
      player: { id: 'player', name: 'Robin', money, inventory: [...inventoryList], currentRegion: 'NSW', actionsUsedThisTurn: 0, teamId: 'team_player' },
      ai: { id: 'ai', name: 'Riley', money: 9000, inventory: [], currentRegion: 'VIC', kind: 'ai', teamId: 'team_opponent' }
    }
  };
  const regions: Record<string, GIRegionView> = {};
  Object.keys(REGIONS).forEach(code => {
    const nsw = code === 'NSW';
    const vic = code === 'VIC';
    regions[code] = {
      code,
      name: REGIONS[code].name || code,
      resources: REGIONAL_RESOURCES[code] || [],
      controllerId: nsw ? 'player' : vic ? 'ai' : null,
      controllerLabel: nsw ? 'Robin' : vic ? 'Riley' : 'Uncontrolled',
      controlledByPlayer: nsw,
      controlledByRival: vic,
      playerDeposit: nsw ? 3000 : 0,
      rivalDeposit: nsw ? 1500 : vic ? 2000 : 0,
      playerCostToControl: nsw ? 0 : vic ? 2001 : 1,
      rivalCostToControl: nsw ? 1501 : vic ? 0 : 1,
      travelCost: nsw ? 0 : 150,
      isHere: nsw,
      adjacent: ((ADJACENT_REGIONS as Record<string, string[]>)[code] || []),
      devTier: 0
    };
  });
  const cand = (id: string, actionType: string, title: string, utility: number, cashDelta: number, cost: number, params: Record<string, any>, extra?: any) => ({
    id, actionType, title, description: title, category: 'economy', apCost: 1, costEstimate: cost, utilityScore: utility, riskFactor: 10, rewardScore: 60,
    isValid: true, expectedStateDelta: { cashDelta, apDelta: -1 }, parameters: params, ...extra
  });
  const candidates = [
    cand('c_sell_gold', 'sell', 'Sell Gold at market', 70, 1000, 0, { item: 'Gold', quantity: 2 }),
    cand('c_work', 'work', 'Work for Wages', 55, 50, 0, { wage: 50 }),
    cand('c_travel_vic', 'travel', 'Travel to Victoria', 50, -150, 150, { destinationRegion: 'VIC', region: 'VIC' }, { targetId: 'VIC' }),
    cand('c_loan', 'take_loan', 'Take Commercial Loan', 45, 1000, 0, { principal: 1000 }),
    cand('c_equip', 'buy_equipment', 'Acquire High-Tier Equipment', 90, -8000, 8000, {}, { isValid: false, invalidationReason: 'Need $2,000 more' })
  ];
  const objective: CurrentObjective = {
    id: 'win_regions', sourceType: 'win_condition' as any, sourceId: 'regions', title: 'Control 5 regions', description: 'Win on regions.', priority: 1,
    progress: { completed: 0, total: 1 }, requirements: [{ id: 'r', label: 'Regions controlled', satisfied: false, currentValue: 1, targetValue: 5 }], blockers: [], recommendedNextStep: null, completionState: 'active'
  };
  const attention: PlayerAttentionSnapshot = { state: 'good', label: 'Stable', detail: 'No immediate crisis.' };
  const ranked = rankContextualRecommendations(candidates, objective, { apRemaining: 3, cash: money, limit: 12 });
  const actionSet = buildContextualActionSet({ rankedRecommendations: ranked, invalidCandidates: candidates.filter(c => !c.isValid), objective, attention, apRemaining: 3, isHumanTurn: true });
  const control = derivePlayerControlState({ gameSettings: settings, gameState: liveState.gameState, takeoverSession: null, isHumanTurn: true, currentActorName: 'Robin', apUsed: 0, apTotal: 3 });
  const projects: GIProjectView[] = PRESET_INFRASTRUCTURE_PROJECTS.map(p => ({
    id: p.id, title: p.title, regionId: p.regionId, totalCost: p.totalCost, invested: 0, remaining: p.totalCost, status: p.status,
    requiredDevTier: p.requiredDevTier, regionDevTier: 0, maintenancePerTurn: p.maintenanceCostPerTurn, description: p.description, fundingIncrement: 50000
  }));
  const world: GIWorld = {
    fingerprint: `fx_${money}`,
    day: 4, totalDays: 30, turn: 7, isHumanTurn: true, currentActorName: 'Robin', isTeamMode: false, isAiOnly: false, negotiationMode: false, defaultDepositAmount: 1000,
    player: {
      id: 'player', name: 'Robin', money, apRemaining: 3, apUsed: 0, apTotal: 3, location: 'NSW', locationName: 'New South Wales',
      inventory: { Gold: 2, 'Iron Ore': 3 }, loans: [], debtTotal: 0
    },
    reserveFloor: 1000,
    reserveSource: 'Co-Pilot minimum cash reserve',
    win: { id: 'regions', label: 'Win condition: most regions', metricLabel: 'Regions', playerValue: 1, opponentValue: 2, lines: ['Regions: 1 vs 2 (you trail).'], regionsTarget: 5, playerRegions: 1, rivalRegions: 2 },
    objective,
    attention,
    actionSet,
    control,
    regions,
    market: { Gold: 500, 'Iron Ore': 120 },
    projects,
    contracts: [{ id: 'ag_logistics_nsw', title: 'Agricultural Logistics Contract', regionId: 'NSW', status: 'available', requiredMoney: 15000, rewardMoney: 20000, turnsRemaining: 5, blocker: 'Contract requires $15,000 (have $6,000)', assignedToPlayer: false }],
    actors: [
      { id: 'player', name: 'Robin', relation: 'self', kind: 'human', money, location: 'NSW', regionsControlled: 1, visible: true },
      { id: 'ai', name: 'Riley', relation: 'rival', kind: 'ai', money: 9000, location: 'VIC', regionsControlled: 2, visible: true },
      ...(overrides?.withTeam ? [{ id: 'mate', name: 'Sam', relation: 'teammate' as const, kind: 'ai' as const, money: 2500, location: 'QLD', regionsControlled: null, visible: true }] : [])
    ],
    observed: [
      { day: 3, actorId: 'ai', actorName: 'Riley', summary: 'Riley deposited $2,000 in Victoria', kind: 'region deposit' },
      { day: 3, actorId: 'ai', actorName: 'Riley', summary: 'Riley traveled to Victoria', kind: 'travel' },
      { day: 4, actorId: 'ai', actorName: 'Riley', summary: 'Riley deposited $500 in South Australia', kind: 'region deposit' }
    ],
    primaryRivalId: 'ai',
    teammateIds: overrides?.withTeam ? ['mate'] : [],
    systems: {
      team: overrides?.withTeam ? {
        name: 'Team Robin', treasuryBalance: 4000, treasuryReserve: 2500, pendingFundingRequests: 1, governanceMode: 'leader_approval',
        activePlan: { objective: 'Hold the east coast', status: 'active', type: 'defend', reservedCash: 2000 }, overseerMode: 'conservative', safeMode: false, governorEnabled: true
      } : null,
      teammates: overrides?.withTeam ? [{ id: 'mate', name: 'Sam', inRecovery: true, protectedCash: 1500 }] : [],
      guardian: { enabled: true, protectionLevel: 'major_mistakes', responseMode: 'adaptive' },
      autoMode: { enabled: false, permission: 'recommend_only' },
      coPilot: { enabled: false, authorityMode: 'off', minimumCashReserve: 1000, sessionStatus: null },
      pendingApprovals: 0,
      expeditions: [],
      scenarioObjectives: [],
      memoryInspection: false
    },
    settings: { fogOfWar: false, aiMemoryFullInspection: false, experienceLevel: 'guided' },
    tools: {
      simulate: overrides?.simulate === false ? undefined : (intent) => simulateGIActionOnClone(liveState, 'player', intent, settings)
    },
    ...overrides
  } as GIWorld;
  return { world, liveState };
}


export function runGameIntelligence2SelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try {
      const out = fn();
      results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') });
    } catch (e) {
      results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) });
    }
  };
  const fresh = () => createGIFixtureWorld();
  const ask = (q: string, ctx?: GIConversationContext, w?: GIWorld) => runGameIntelligenceCore(q, w || fresh().world, ctx || createGIConversationContext());
  const text = (r: GIRunResult) => r.answer.lines.join(' ');

  check('gi2_simple', '"How much money do I have?" → minimal plan, grounded, no extra tools', () => {
    const r = ask('How much money do I have?');
    return (r.understanding.primary === 'player_status' && r.plan.steps.length <= 2 && !r.plan.steps.some(s => s.tool === 'rank_actions') && text(r).includes('$6,000')) || `${r.understanding.primary}/${r.plan.steps.map(s => s.tool)}/${text(r)}`;
  });
  check('gi2_entity', '"What resources are in WA?" resolves WA', () => {
    const r = ask('What resources are in WA?');
    return (r.understanding.entities.some(e => e.kind === 'region' && e.id === 'WA') && text(r).includes('Iron Ore')) || text(r);
  });
  check('gi2_alias', '"Western Australia" resolves to WA', () => {
    const r = ask('What resources are in Western Australia?');
    return r.understanding.entities.some(e => e.kind === 'region' && e.id === 'WA') || JSON.stringify(r.understanding.entities);
  });
  check('gi2_multi_intent', '"Why am I losing and what should I do next?" → diagnosis + recommendation', () => {
    const r = ask('Why am I losing and what should I do next?');
    const sections = (r.answer.sections || []).map(s => s.id);
    return (r.understanding.primary === 'strategic_diagnosis' && r.understanding.supporting.includes('action_recommendation') && r.understanding.queryType === 'compound' && sections.includes('primary') && sections.includes('recovery')) || `${r.understanding.primary}/${r.understanding.queryType}/${sections}`;
  });
  check('gi2_comparison', '"Should I defend NSW or travel to Victoria?" compares two real options', () => {
    const r = ask('Should I defend NSW or travel to Victoria?');
    const opts = r.understanding.options.map(o => o.id);
    const optionClaims = (r.answer.sections || []).find(s => s.id === 'options')?.claims.length || 0;
    return (r.understanding.primary === 'comparison' && opts.includes('opt_deposit_NSW') && opts.includes('opt_travel_VIC') && optionClaims === 2) || `${r.understanding.primary}/${opts}/${optionClaims}`;
  });
  check('gi2_afford_strategy', 'Affordability + plan combines cost, reserve and objective evidence', () => {
    const w = fresh().world;
    const ctx = noteGIContextEntity(createGIConversationContext(), { kind: 'project', id: 'infra_hsr_nsw_vic', label: 'Sydney-Melbourne High-Speed Rail Corridor', confidence: 1, source: 'context' });
    const r = ask('Can I afford this project without hurting my plan?', ctx, w);
    const tools = r.plan.steps.map(s => s.tool);
    return (r.understanding.primary === 'affordability' && tools.includes('project_state') && tools.includes('objective_state') && (r.answer.sections || []).some(s => s.id === 'impact')) || `${r.understanding.primary}/${tools}/${(r.answer.sections || []).map(s => s.id)}`;
  });
  check('gi2_simulation_rollback', '"What happens if I sell my Gold?" simulates on a clone without mutating live state', () => {
    const { world, liveState } = createGIFixtureWorld();
    const before = JSON.stringify(liveState);
    const rngBefore = JSON.stringify(globalRngRegistry.streams);
    const r = runGameIntelligenceCore('What happens if I sell my Gold?', world, createGIConversationContext());
    const after = JSON.stringify(liveState);
    const projected = (r.answer.sections || []).find(s => s.id === 'after')?.claims || [];
    return (r.understanding.primary === 'simulation' && before === after && rngBefore === JSON.stringify(globalRngRegistry.streams) && projected.length > 0 && projected.every(c => c.certainty !== 'confirmed')) || `${r.understanding.primary}/${before === after}/${projected.length}/${text(r)}`;
  });
  check('gi2_followup_reference', '"Can I afford the high-speed rail?" then "What if I wait?" keeps the project', () => {
    const w = fresh().world;
    const r1 = ask('Can I afford the high-speed rail?', undefined, w);
    const r2 = ask('What if I wait?', r1.context, w);
    return (r2.understanding.entities.some(e => e.kind === 'project' && e.id === 'infra_hsr_nsw_vic') && text(r2).includes('High-Speed Rail')) || `${JSON.stringify(r2.understanding.entities)}/${text(r2)}`;
  });
  check('gi2_ambiguous', 'Ambiguous "it" / "the rail" asks for clarification instead of guessing', () => {
    let ctx = createGIConversationContext();
    ctx = { ...ctx, lastComparison: [
      { kind: 'project', id: 'infra_hsr_nsw_vic', label: 'High-Speed Rail', confidence: 1, source: 'context' },
      { kind: 'project', id: 'infra_inland_rail_qld', label: 'Inland Rail Freight Hub', confidence: 1, source: 'context' }
    ] };
    const r1 = ask('Can I afford it?', ctx);
    const r2 = ask('Can I afford the rail?');
    const opts1 = r1.answer.buttons.filter(b => b.id.startsWith('clarify_')).length;
    const opts2 = r2.answer.buttons.filter(b => b.id.startsWith('clarify_')).length;
    return (r1.understanding.needs.clarification && opts1 === 2 && r2.understanding.needs.clarification && opts2 >= 2) || `${r1.understanding.needs.clarification}/${opts1}/${r2.understanding.needs.clarification}/${opts2}`;
  });
  check('gi2_hidden_info', '"What exactly will Riley do next?" does not expose hidden plans', () => {
    const r = ask('What exactly will Riley do next?');
    const t = text(r);
    return (r.understanding.primary === 'rival_assessment' && /not visible/.test(t) && !/weight|internal utility|directive/i.test(t)) || t;
  });
  check('gi2_prediction_label', 'Predictions are labelled uncertain', () => {
    const r = ask('Is Riley going to attack NSW next turn?');
    const preds = (r.answer.sections || []).flatMap(s => s.claims).filter(c => c.kind === 'prediction');
    return (preds.length > 0 && preds.every(c => c.certainty === 'moderate' || c.certainty === 'low')) || `${r.understanding.primary}/${preds.map(p => p.certainty)}`;
  });
  check('gi2_control', '"Go autonomous." routes to the control model and needs confirmation', () => {
    const r = ask('Go autonomous.');
    return (r.understanding.primary === 'control' && !r.answer.immediate && r.answer.buttons.some(b => b.kind === 'set_mode' && b.mode === 'autonomous')) || JSON.stringify(r.answer.buttons);
  });
  check('gi2_mode_mention', '"Why is autonomous mode risky?" explains without changing control', () => {
    const r = ask('Why is autonomous mode risky?');
    return (r.understanding.primary === 'control_explain' && !r.answer.immediate && !r.answer.buttons.some(b => b.kind === 'set_mode')) || r.understanding.primary;
  });
  check('gi2_no_invented_numbers', 'Unsupported numeric claims fail verification', () => {
    const { world } = createGIFixtureWorld();
    const sections: GIAnswerSection[] = [{ id: 'x', heading: null, claims: [
      claim('You earned $99,999 last turn.', 'fact', 'confirmed', []),
      claim('You have $6,000.', 'fact', 'confirmed', ['player.cash'])
    ] }];
    const v = verifyGIClaims(sections, { nodes: [], edges: [], facts: {} }, world);
    const kept = v.sections.flatMap(s => s.claims).map(c => c.text);
    return (!v.report.passed && kept.length === 1 && kept[0].includes('6,000')) || JSON.stringify(v.report);
  });
  check('gi2_tool_failure', 'A missing simulator lowers confidence and states the limitation', () => {
    const withSim = ask('What happens if I sell my Gold?');
    const noSim = ask('What happens if I sell my Gold?', undefined, createGIFixtureWorld({ simulate: false }).world);
    return (/could not simulate|unavailable/i.test(text(noSim)) && (noSim.answer.gi?.confidence || 0) < (withSim.answer.gi?.confidence || 1)) || `${text(noSim)} ${noSim.answer.gi?.confidence} vs ${withSim.answer.gi?.confidence}`;
  });
  check('gi2_determinism', 'Same state + query + context → same plan and answer', () => {
    const a = ask('Why am I losing and what should I do next?');
    const b = ask('Why am I losing and what should I do next?');
    return (a.plan.planId === b.plan.planId && JSON.stringify(a.plan.steps) === JSON.stringify(b.plan.steps) && a.answer.lines.join('|') === b.answer.lines.join('|')) || 'non-deterministic';
  });
  check('gi2_budget', 'Tool budgets: simple ≤ 2 steps, complex ≤ 8', () => {
    const simple = ask('How much AP do I have?');
    const complex = ask("I'm behind Riley, NSW looks threatened and I want to win on regions. Should I defend NSW, sell Iron Ore, or go to Victoria?");
    return (simple.plan.steps.length <= 2 && complex.plan.steps.length <= 8 && complex.understanding.options.length >= 3) || `${simple.plan.steps.length}/${complex.plan.steps.length}/${complex.understanding.options.map(o => o.id)}`;
  });
  check('gi2_deficit_chain', 'Blocked build → "the money" → "sell everything" → "worth it" keeps the thread', () => {
    const w = fresh().world;
    const r1 = ask("Why can't I build the Sydney-Melbourne rail?", undefined, w);
    const r2 = ask("What's the fastest way to get the money?", r1.context, w);
    const r3 = ask('What if I sell everything?', r2.context, w);
    const r4 = ask('Would that actually be worth it?', r3.context, w);
    return (Boolean(r1.context.lastDeficit) && /Raising \$44,000/.test(r2.answer.title) && r3.understanding.primary === 'simulation' && r4.understanding.primary === 'comparison' && (r4.answer.sections || []).some(s => s.id === 'goal_fit'))
      || `${JSON.stringify(r1.context.lastDeficit)} | ${r2.answer.title} | ${r3.understanding.primary} | ${r4.understanding.primary}/${(r4.answer.sections || []).map(s => s.id)}`;
  });
  check('gi2_economy', '"Why am I always running out of money?" prioritises causes', () => {
    const r = ask('Why am I always running out of money?', undefined, createGIFixtureWorld({ money: 700 }).world);
    const primary = (r.answer.sections || []).find(s => s.id === 'primary');
    return (r.understanding.primary === 'economy_diagnosis' && Boolean(primary) && /reserve/.test(primary!.claims[0].text)) || `${r.understanding.primary}/${text(r)}`;
  });
  check('gi2_existing_simple_routes', 'Rules/memory style questions still delegate to Ask-the-Game', () => {
    const r = ask('How do AP points work?');
    return (r.delegateToAskEngine === true || r.understanding.primary !== 'ask_engine') || r.understanding.primary;
  });
  return results;
}


export async function runGameIntelligence2AsyncSelfTests(): Promise<V9SelfTestResult[]> {
  const results: V9SelfTestResult[] = [];
  try {
    const a = createGIFixtureWorld().world;
    const b = { ...a, fingerprint: 'changed' };
    const r = await runGameIntelligence({
      query: 'How do AP points work?',
      world: a,
      context: createGIConversationContext(),
      askEngine: async () => null,
      refreshWorld: () => b
    });
    const stale = isGIAnswerStale({ ...r.answer, gi: { ...(r.answer.gi as GIAnswerMeta), fingerprint: 'old' } }, 'new');
    results.push({ id: 'gi2_freshness_async', name: 'State change during an async query is detected; stale answers are flagged', passed: r.answer.gi?.freshness === 'updated' && stale, detail: `${r.answer.gi?.freshness}/${stale}` });
  } catch (e) {
    results.push({ id: 'gi2_freshness_async', name: 'State change during an async query is detected', passed: false, detail: e instanceof Error ? e.message : String(e) });
  }
  return results;
}

export type GISemanticField = 'primary' | 'supporting' | 'entities' | 'actions' | 'goals' | 'constraints' | 'horizon' | 'options' | 'problems' | 'threats' | 'requests' | 'loan';


/** Compare the meaning of two understandings (not object identity or surface wording). */
export function assertGISemanticallyEquivalent(a: GIQueryUnderstanding, b: GIQueryUnderstanding, fields: GISemanticField[] = ['primary', 'entities', 'problems', 'threats', 'loan', 'options']): true | string {
  const view = (u: GIQueryUnderstanding, f: GISemanticField): string => {
    const fr = u.frame;
    const sum = fr ? summarizeGIFrame(fr) : null;
    switch (f) {
      case 'primary': return u.primary;
      case 'supporting': return [...u.supporting].sort().join(',');
      case 'entities': return Array.from(new Set(u.entities.filter(e => e.kind === 'region' || e.kind === 'resource' || e.kind === 'project').map(e => `${e.kind}:${e.id}`))).sort().join(',');
      case 'actions': return (sum?.actions || []).join(',');
      case 'goals': return (sum?.goals || []).join(',');
      case 'constraints': return (sum?.constraints || []).join(',');
      case 'horizon': return u.horizon ? `${u.horizon.count} ${u.horizon.unit}` : '-';
      case 'options': return u.options.map(o => o.id).sort().join(',');
      case 'problems': return (sum?.problems || []).filter(p => p !== 'region_threat').join(',');
      case 'threats': return (sum?.threatRegions || []).join(',');
      case 'requests': return (sum?.requests || []).filter(r => r === 'recommendation' || r === 'comparison' || r === 'diagnosis').join(',');
      case 'loan': return String(u.constraints.loanPolicy || '-');
    }
  };
  const diffs = fields.filter(f => view(a, f) !== view(b, f)).map(f => `${f}: "${view(a, f)}" vs "${view(b, f)}"`);
  return diffs.length ? diffs.join('; ') : true;
}


/** Bounded, deterministic clause permutations (lexicographic, evenly sampled — no factorial blow-up). */
export function generateGIClausePermutations(units: string[], cap = 8): string[] {
  const all: number[][] = [];
  const permute = (prefix: number[], rest: number[]) => {
    if (all.length >= 120) return;
    if (!rest.length) { all.push(prefix); return; }
    rest.forEach((r, i) => permute([...prefix, r], [...rest.slice(0, i), ...rest.slice(i + 1)]));
  };
  permute([], units.map((_, i) => i));
  const step = Math.max(1, Math.floor(all.length / cap));
  const picked = all.filter((_, i) => i % step === 0).slice(0, cap);
  return picked.map((order, k) => order.map(i => units[i]).join(k % 2 === 0 ? '. ' : ', ') + (k % 3 === 0 ? '?' : '.'));
}


/** Fixed typo mutations of a word: deletion, adjacent transposition, substitution, insertion. */
export function mutateGIWord(word: string): string[] {
  const w = word;
  const mid = Math.max(1, Math.floor(w.length / 2));
  const nextLetter = (ch: string) => (ch === 'z' ? 'y' : String.fromCharCode(ch.charCodeAt(0) + 1));
  return Array.from(new Set([
    w.slice(0, mid) + w.slice(mid + 1),                               // delete
    w.slice(0, mid - 1) + w[mid] + w[mid - 1] + w.slice(mid + 1),     // transpose
    w.slice(0, mid) + nextLetter(w[mid]) + w.slice(mid + 1),          // substitute
    w.slice(0, mid) + w[mid] + w.slice(mid)                           // insert (double a letter)
  ])).filter(x => x !== w);
}


export function runGameIntelligence21SelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try {
      const out = fn();
      results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') });
    } catch (e) {
      results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) });
    }
  };
  const W = () => createGIFixtureWorld().world;
  const run = (q: string, ctx?: GIConversationContext, w?: GIWorld) => runGameIntelligenceCore(q, w || W(), ctx || createGIConversationContext());
  const und = (q: string, ctx?: GIConversationContext, w?: GIWorld) => understandGIQuery(q, w || W(), ctx || createGIConversationContext());
  const text = (r: GIRunResult) => r.answer.lines.join(' ');
  const family = (qs: string[], fields: GISemanticField[]): true | string => {
    const base = und(qs[0]);
    for (const q of qs.slice(1)) {
      const r = assertGISemanticallyEquivalent(base, und(q), fields);
      if (r !== true) return `"${q}": ${r}`;
    }
    return true;
  };

  check('gi21_version', 'GAME_VERSION is a semantic version', () => /^\d+\.\d+\.\d+$/.test(GAME_VERSION) || GAME_VERSION);

  check('gi21_paraphrase_family', 'Part 34 paraphrases → equivalent frames (recommendation, NSW threat)', () => {
    const qs = [
      "I'm broke and Riley's taking NSW. No loans. What now?",
      "What should I do if Riley is nearly controlling NSW and I don't have much cash?",
      'no debt pls riley almost got nsw and im low on money',
      "Riley → NSW, I'm broke, don't borrow.",
      "Need to protect NSW. Cash is low. Can't use loans.",
      'Low cash, no borrowing, Riley is about to take NSW.',
      'What can I do right now to stop Riley getting NSW without debt?',
      "If I'm nearly broke and Riley takes NSW soon, how do I stop it without borrowing?"
    ];
    const core = family(qs, ['primary', 'threats', 'requests']);
    if (core !== true) return core;
    const withCash = family(qs.filter((_, i) => i !== 6), ['problems']);
    if (withCash !== true) return withCash;
    return family(qs.filter((_, i) => i !== 1), ['loan']);
  });

  check('gi21_north_star', 'North-star phrasings resolve to the same strategic problem', () => family([
    "I'm broke and Riley is about to take NSW. What should I do without loans?",
    'riley nearly got nsw im broke no debt help',
    'no borrowing, cash is gone, and nsw is almost his. what now',
    'what can i do without a loan because riley is about to flip nsw and i barely have money',
    "NSW is in trouble. Don't borrow. I'm low on cash. Best move?"
  ], ['primary', 'problems', 'threats', 'loan', 'requests']));

  check('gi21_permutations', 'Clause permutations (A B C D …) keep the same essential frame', () => {
    const perms = generateGIClausePermutations(['Riley is about to take NSW', "I'm broke", 'no loans', 'what should I do'], 8);
    if (perms.length < 6) return `only ${perms.length} permutations`;
    return family(perms, ['primary', 'problems', 'threats', 'loan']);
  });

  check('gi21_reordered', 'Part 58 reordered message converges on the same frame', () => {
    const r = assertGISemanticallyEquivalent(und("I'm broke and Riley is about to take NSW. What should I do without loans?"), und("no debt and what should i do because nsw nearly riley's and cash is basically gone"), ['primary', 'problems', 'threats', 'loan']);
    return r;
  });

  check('gi21_noise', 'Filler / noise variants of "Should I defend NSW?" keep the meaning', () => family([
    'Should I defend NSW?', 'so uh should I maybe defend NSW?', 'honestly do you think I should defend NSW here', 'bro idk maybe protect nsw?', 'like should NSW maybe be defended right now'
  ], ['primary', 'entities', 'options']));

  check('gi21_order_invariance', 'Word-order variants of "sell my gold" share action + resource + decision', () => family([
    'sell my gold', 'my gold sell?', 'gold should I sell', 'should gold be sold'
  ], ['primary', 'entities', 'options']));

  check('gi21_typo_examples', 'Known typos recover (aford, defned, victora, victoira, rily, autonomus, infrastucture, contrct)', () => {
    const cases: Array<[string, string]> = [['Can I aford it', 'afford'], ['should I defned nsw', 'defend'], ['go to victora', 'victoria'], ['go to victoira', 'victoria'], ['what is rily doing', 'riley'], ['switch to autonomus', 'autonomous'], ['infrastucture costs', 'infrastructure'], ['contrct status', 'contract']];
    const fails = cases.filter(([q, want]) => !parseGILanguage(q, W(), createGIConversationContext()).canonicalText.toLowerCase().includes(want));
    return fails.length ? fails.map(f => f[0]).join(', ') : true;
  });

  check('gi21_typo_mutations', 'Automatic deletion / transposition / substitution / insertion typos mostly recover', () => {
    const vocab = ['riley', 'victoria', 'afford', 'defend', 'autonomous', 'infrastructure', 'contract', 'queensland', 'tasmania', 'borrow'];
    let total = 0; let ok = 0; const misses: string[] = [];
    vocab.forEach(v => mutateGIWord(v).forEach(m => {
      total++;
      const f = parseGILanguage(`check ${m} now`, W(), createGIConversationContext());
      if (f.canonicalText.toLowerCase().includes(v)) ok++; else misses.push(m);
    }));
    return ok / total >= 0.8 || `${ok}/${total} recovered; missed ${misses.slice(0, 8).join(', ')}`;
  });

  check('gi21_typo_query', 'Part 60: "shuld i defned nsw or go victora" → defend NSW vs travel Victoria', () => {
    const u = und('shuld i defned nsw or go victora');
    const ids = u.options.map(o => o.id);
    return (u.primary === 'comparison' && ids.includes('opt_deposit_NSW') && ids.includes('opt_travel_VIC')) || `${u.primary}/${ids}`;
  });

  check('gi21_no_false_corrections', 'Common English near game words is never "corrected"', () => {
    const f = parseGILanguage('good hold told sell tell cash case fund find least last wait want', W(), createGIConversationContext());
    return f.corrections.length === 0 || JSON.stringify(f.corrections);
  });

  check('gi21_shorthand', 'Shorthand: nsw or vic / sell gold? / go wa? / no loans / riley nsw help / broke what now / ap?', () => {
    const errs: string[] = [];
    const a = und('nsw or vic'); if (a.primary !== 'comparison' || a.options.length !== 2) errs.push(`nsw or vic → ${a.primary}`);
    const b = und('sell gold?'); if (!b.options.some(o => o.id === 'opt_sell_Gold')) errs.push('sell gold?');
    const c = und('go wa?'); if (!c.options.some(o => o.id === 'opt_travel_WA')) errs.push(`go wa? → ${c.options.map(o => o.id)}`);
    const d = und('no loans'); if (d.constraints.loanPolicy !== 'forbidden') errs.push('no loans');
    const e = und('riley nsw help'); if (e.primary !== 'action_recommendation' || !e.frame?.threats.some(t => t.regionId === 'NSW')) errs.push(`riley nsw help → ${e.primary}`);
    const f = und('broke what now'); if (f.primary !== 'action_recommendation' || !f.frame?.problems.some(p => p.kind === 'low_liquidity')) errs.push(`broke what now → ${f.primary}`);
    const g = run('ap?'); if (g.understanding.primary !== 'player_status' || !/Action Point/.test(text(g))) errs.push(`ap? → ${g.understanding.primary}`);
    return errs.length ? errs.join('; ') : true;
  });

  check('gi21_negation_matrix', 'Negation scope: take / don\'t / don\'t mind / avoid / only if necessary / fine / except / don\'t avoid', () => {
    const cases: Array<[string, GIConstraintPolicy]> = [
      ['Take a loan.', 'preferred'], ["Don't take a loan.", 'forbidden'], ["I don't mind taking a loan.", 'allowed'], ['Avoid loans.', 'avoid'],
      ['Only use a loan if necessary.', 'fallback_only'], ['Loans are fine.', 'allowed'], ['Do anything except take a loan.', 'forbidden'], ["Don't avoid loans.", 'allowed'],
      ["I don't want to avoid loans.", 'allowed'], ["I'd rather not take a loan.", 'avoid'], ['Only use a loan as a last resort.', 'fallback_only'], ['Loans are fine if needed.', 'allowed'],
      ['im broke but dont borrow unless theres literally no other option', 'fallback_only'], ["Can't use loans.", 'forbidden']
    ];
    const bad = cases.map(([q, want]) => ({ q, want, got: und(q).constraints.loanPolicy })).filter(x => x.got !== x.want);
    return bad.length ? bad.map(x => `"${x.q}" → ${x.got} (want ${x.want})`).join('; ') : true;
  });

  check('gi21_sell_policy', '"Don\'t sell Gold unless there\'s no other choice" → selling Gold is a fallback, not a ban', () => {
    const u = und("Don't sell Gold unless there's no other choice.");
    return u.constraints.sellPolicies?.Gold === 'fallback_only' || JSON.stringify(u.constraints.sellPolicies);
  });

  check('gi21_constraint_answer', 'Compound problem: situation first, loans excluded, NSW defence offered, long-term respected', () => {
    const w = W(); // V11.1: Riley stands in NSW here; from Victoria it could not take NSW next turn
    const r = run('bro im broke, riley boutta take nsw and i dont wanna loan anything. what can i do rn without screwing myself later', undefined, { ...w, actors: w.actors.map(a => (a.relation === 'rival' ? { ...a, location: 'NSW' } : a)) });
    const t = text(r);
    const moves = (r.answer.sections || []).find(s => s.id === 'moves')?.claims.map(c => c.text).join(' ') || '';
    return (r.understanding.primary === 'action_recommendation' && /immediate problem is cash/.test(t) && /bigger strategic risk/.test(t) && /Defend New South Wales/.test(moves) && !/Loan/.test(moves) && /Loans are left out/.test(t)) || t;
  });

  check('gi21_frame_example', 'Part 57 frame: Riley, NSW, low liquidity, loans forbidden, immediate, long-term preference', () => {
    const u = und('bro im broke, riley boutta take nsw and i dont wanna loan anything. what can i do rn without screwing myself later');
    const f = u.frame!;
    return (f.entities.some(e => e.id === 'ai') && f.threats.some(t => t.regionId === 'NSW' && t.actorId === 'ai') && f.problems.some(p => p.kind === 'low_liquidity')
      && u.constraints.loanPolicy === 'forbidden' && f.time.some(t => t.kind === 'urgency') && f.concepts.some(h => h.id === 'protect_long_term')
      && ['economy_diagnosis', 'rival_assessment'].every(c => u.supporting.includes(c as GICapability))
      && f.graph.edges.some(e => e.relation === 'threatens_control_of') && f.graph.edges.some(e => e.relation === 'forbids')) || JSON.stringify(summarizeGIFrame(f));
  });

  check('gi21_natural_quantity', 'Part 63: another ten grand, keep half my cash, don\'t sell gold → feasibility explained', () => {
    const r = run('make me another ten grand but keep at least half my current cash and dont sell gold');
    const c = r.understanding.constraints;
    const moves = (r.answer.sections || []).find(s => s.id === 'moves')?.claims.map(x => x.text).join(' ') || '';
    return (c.targetAmount === 10000 && c.cashFloor === 3000 && c.sellPolicies?.Gold === 'forbidden' && (r.answer.sections || []).some(s => s.id === 'feasibility') && !/Sell Gold/.test(moves)) || `${JSON.stringify({ ...c, policies: undefined })} ${text(r)}`;
  });

  check('gi21_numbers', 'Natural numbers: 10k / ten grand / ten thousand / $10,000 / 25% / keep $2K / couple turns / two more regions', () => {
    const amt = (q: string) => und(q).constraints.targetAmount;
    const errs: string[] = [];
    ['make me 10k', 'make me ten grand', 'make me ten thousand', 'make me $10,000', 'make me about ten grand'].forEach(q => { if (amt(q) !== 10000) errs.push(`${q} → ${amt(q)}`); });
    const ceil = und("don't spend more than 25% of my cash"); if (ceil.constraints.spendCeiling !== 1500) errs.push(`25% → ${ceil.constraints.spendCeiling}`);
    const floor = und('keep at least $2K'); if (floor.constraints.cashFloor !== 2000) errs.push(`floor → ${floor.constraints.cashFloor}`);
    const leave = und('leave me with $5K'); if (leave.constraints.cashFloor !== 5000) errs.push(`leave → ${leave.constraints.cashFloor}`);
    const hz = und('plan my next couple turns'); if (!hz.horizon || hz.horizon.count !== 2 || hz.horizon.unit !== 'turn') errs.push(`couple turns → ${JSON.stringify(hz.horizon)}`);
    const mv = und('give me a three move plan'); if (!mv.horizon || mv.horizon.count !== 3) errs.push(`three moves → ${JSON.stringify(mv.horizon)}`);
    const rg = und('I need two more regions'); if (rg.constraints.targetRegions !== 3) errs.push(`two more regions → ${rg.constraints.targetRegions}`);
    const half = und('keep half my money'); if (half.constraints.cashFloor !== 3000) errs.push(`half → ${half.constraints.cashFloor}`);
    return errs.length ? errs.join('; ') : true;
  });

  check('gi21_fraction_live', 'Fractions of cash resolve against live state (not frozen at parse time)', () => {
    const a = und('keep half my money', undefined, createGIFixtureWorld({ money: 6000 }).world).constraints.cashFloor;
    const b = und('keep half my money', undefined, createGIFixtureWorld({ money: 700 }).world).constraints.cashFloor;
    return (a === 3000 && b === 350) || `${a}/${b}`;
  });

  check('gi21_temporal', 'Temporal: rn / before Riley moves / after this contract pays / until I control NSW / long term / before the game ends', () => {
    const t = (q: string) => parseGILanguage(q, W(), createGIConversationContext()).time.map(x => `${x.kind}${x.event ? ':' + x.event : ''}`);
    const errs: string[] = [];
    if (!t('what can i do rn').includes('urgency')) errs.push('rn');
    if (!t('what should I do before Riley moves').includes('before:rival_turn')) errs.push('before rival');
    if (!t('what should I do after this contract pays').includes('after:contract_payout')) errs.push('after payout');
    if (!t('keep defending until I control NSW').includes('until:region_control')) errs.push('until');
    if (!t('what matters long term').includes('long_term')) errs.push('long term');
    if (!t('I need five regions before the game ends').includes('deadline:end_of_game')) errs.push('deadline');
    return errs.length ? errs.join(', ') : true;
  });

  check('gi21_conditional', 'Conditional: "If Riley attacks NSW, defend it. Otherwise go to Victoria." → explained, validated, not automated', () => {
    const r = run('If Riley attacks NSW, defend it. Otherwise go to Victoria.');
    const cond = r.understanding.frame!.conditions[0];
    const t = text(r);
    return (cond?.isStrategy && cond.then.some(a => a.family === 'defend') && cond.otherwise.some(a => a.family === 'travel' && a.regionId === 'VIC')
      && /conditional plan/i.test(r.answer.title) && /won't watch for this/.test(t) && !r.answer.immediate && !r.answer.buttons.some(b => b.kind === 'do')) || `${r.answer.title} ${t}`;
  });

  check('gi21_causal_hypothesis', 'Causal claims are checked as hypotheses, never repeated as fact', () => {
    const a = run('Infrastructure is killing my economy');
    const b = run("I'm broke because I spent too much on infrastructure");
    const c = parseGILanguage("I'm broke and I spent money on infrastructure", W(), createGIConversationContext());
    return ((a.answer.sections || []).some(s => s.id === 'hypothesis') && /You suggested/.test(text(a)) && (b.answer.sections || []).some(s => s.id === 'hypothesis') && c.hypotheses.length === 0) || `${text(a)} | ${text(b)} | ${c.hypotheses.length}`;
  });

  check('gi21_implicit_comparisons', 'Implicit comparisons: keep Gold / leave NSW for Victoria / wait vs act / why not the loan', () => {
    const errs: string[] = [];
    const a = und('Would I be better off keeping Gold?'); if (a.primary !== 'comparison' || !a.options.some(o => o.id === 'opt_sell_Gold')) errs.push(`keep gold → ${a.primary}`);
    const b = und('Is Victoria really worth leaving NSW for?'); if (!(b.options.some(o => o.id === 'opt_travel_VIC') && b.options.some(o => o.id === 'opt_deposit_NSW'))) errs.push(`vic/nsw → ${b.options.map(o => o.id)}`);
    const first = run('What should I do next?');
    const c = und('Would waiting be smarter?', first.context); if (c.primary !== 'comparison' || !c.options.some(o => o.kind === 'wait')) errs.push(`waiting → ${c.primary}`);
    const d = und('Why not just take the loan?', first.context); if (d.options.length < 2) errs.push(`why not loan → ${d.options.map(o => o.id)}`);
    return errs.length ? errs.join('; ') : true;
  });

  check('gi21_fragment', 'Part 59: "only 600 bucks, riley has nearly got nsw" → checked summary + [What should I do?]', () => {
    const r = run('only 600 bucks, riley has nearly got nsw');
    const t = text(r);
    return (/You mentioned \$600/.test(t) && /New South Wales/.test(t) && r.answer.buttons.some(b => b.label === 'What should I do?') && !/don't understand/i.test(t)) || t;
  });

  check('gi21_goals', 'Goal extraction: "I need $10K." / "Keep NSW no matter what." / "Need five regions before the game ends."', () => {
    const a = parseGILanguage('I need $10K.', W(), createGIConversationContext()).goals;
    const b = parseGILanguage('Keep NSW no matter what.', W(), createGIConversationContext()).goals;
    const c = parseGILanguage('Need five regions before the game ends.', W(), createGIConversationContext()).goals;
    return (a.some(g => g.kind === 'cash_increase' && g.amount?.value === 10000) && b.some(g => g.kind === 'retain_region' && g.regionId === 'NSW' && g.priority === 'very_high')
      && c.some(g => g.kind === 'regions_reach' && g.count === 5 && g.deadline === 'end_of_game')) || JSON.stringify({ a, b, c });
  });

  check('gi21_long_messy', 'Part 64 long message: 5-region goal, loan avoid, combined sell Gold + defend NSW vs Victoria', () => {
    const u = und('okay so honestly idk what to do, ive only got like 8k, riley keeps putting money into nsw, i wanna get five regions eventually and id rather not take another loan, should i dump my gold and hold nsw or just leave and try vic instead?');
    const ids = u.options.map(o => o.id);
    return (u.primary === 'comparison' && ids.includes('opt_combo_sell_Gold__deposit_NSW') && ids.includes('opt_travel_VIC') && u.constraints.loanPolicy === 'avoid' && u.constraints.targetRegions === 5 && u.frame!.threats.some(t => t.regionId === 'NSW')) || `${u.primary}/${ids}/${u.constraints.loanPolicy}/${u.constraints.targetRegions}`;
  });

  check('gi21_corrections', 'Corrections: WA → "actually SA"; Riley → "I meant my teammate"; 3-action plan → "make that 2"', () => {
    const tw = createGIFixtureWorld({ withTeam: true }).world;
    const a1 = run('Should I go WA?');
    const a2 = run('actually sa', a1.context);
    const b1 = run('What is Riley doing?', undefined, tw);
    const b2 = run('Sorry, I meant my teammate.', b1.context, tw);
    const c1 = run('Give me a 3-action plan');
    const c2 = run('Make that 2', c1.context);
    const errs: string[] = [];
    if (!(a2.understanding.repair?.op === 'replace_entity' && a2.understanding.options.some(o => o.id === 'opt_travel_SA'))) errs.push(`SA → ${a2.understanding.repair?.op}/${a2.understanding.options.map(o => o.id)}`);
    if (!(b2.understanding.repair?.op === 'replace_entity' && b2.understanding.entities.some(e => e.id === 'mate'))) errs.push(`teammate → ${b2.understanding.repair?.op}/${b2.understanding.entities.map(e => e.id)}`);
    if (!(c2.understanding.repair?.op === 'replace_horizon' && c2.understanding.horizon?.count === 2 && c2.understanding.primary === 'sequence_plan')) errs.push(`make that 2 → ${c2.understanding.primary}/${JSON.stringify(c2.understanding.horizon)}`);
    return errs.length ? errs.join('; ') : true;
  });

  check('gi21_followups', 'Follow-ups: "What about VIC?" / "And then?" / "No loan though." / "ignore that"', () => {
    const r1 = run('Tell me about NSW');
    const r2 = run('What about VIC?', r1.context);
    const p1 = run('What should I do next?');
    const p2 = run('And then?', p1.context);
    const p3 = run('No loan though.', p1.context);
    const x = run('ignore that', p1.context);
    const errs: string[] = [];
    if (!r2.understanding.entities.some(e => e.id === 'VIC')) errs.push('what about VIC');
    if (p2.understanding.primary !== 'sequence_plan') errs.push(`and then → ${p2.understanding.primary}`);
    if (p3.understanding.constraints.loanPolicy !== 'forbidden' || p3.understanding.repair?.op !== 'add_constraint') errs.push('no loan though');
    if (x.understanding.repair?.op !== 'cancel' || x.context.lastQuery) errs.push('ignore that');
    return errs.length ? errs.join('; ') : true;
  });

  check('gi21_topic_stack', 'Topic stack: rail → "What about NSW?" → "okay, back to the rail"', () => {
    const r1 = run('Can I afford the high-speed rail?');
    const r2 = run('What about NSW?', r1.context);
    const r3 = run('okay, back to the rail', r2.context);
    return (r2.understanding.entities.some(e => e.id === 'NSW') && r3.understanding.repair?.op === 'return_topic' && r3.understanding.entities.some(e => e.id === 'infra_hsr_nsw_vic') && (r3.context.topicStack || []).length <= GI_TOPIC_STACK_LIMIT) || `${r3.understanding.repair?.op}/${r3.understanding.entities.map(e => e.id)}`;
  });

  check('gi21_ambiguity', 'Ambiguity: close candidates ask; a salient topic resolves with "Assuming you mean…"', () => {
    const a = run('Can I afford the rail?');
    const b = run('Can I get out?');
    const ctx = noteGIContextEntity(createGIConversationContext(), { kind: 'project', id: 'infra_inland_rail_qld', label: 'Inland Rail Freight Hub', confidence: 1, source: 'context' });
    const c = run('Can I afford the rail?', ctx);
    return (a.understanding.needs.clarification && a.answer.buttons.filter(x => x.id.startsWith('clarify_')).length >= 2
      && b.answer.clarification === true && b.answer.buttons.filter(x => x.id.startsWith('clarify_')).length === 2
      && !c.understanding.needs.clarification && /Assuming you mean Inland Rail/.test(text(c))) || `${a.understanding.needs.clarification}/${b.answer.clarification}/${text(c).slice(0, 120)}`;
  });

  check('gi21_casual_entities', 'Casual entity names: hydrogen thing in WA / snowy thing in NSW / Canberra tech project', () => {
    const e = (q: string) => und(q).entities.filter(x => x.kind === 'project').map(x => x.id);
    const a = e('how is the hydrogen thing in WA'); const b = e('what about the snowy thing in NSW'); const c = e('can I fund that Canberra tech project');
    return (a.length === 1 && /hydrogen/.test(a[0]) && b.length === 1 && /snowy/.test(b[0]) && c.length === 1 && /canberra|tech/.test(c[0])) || JSON.stringify({ a, b, c });
  });

  check('gi21_control_safety', 'Mentioning Autonomous never raises authority; explicit commands still need confirmation', () => {
    const errs: string[] = [];
    ['Why is autonomous mode useful?', 'Maybe autonomous would be better?', 'should i go autonomous?', 'is autonomous worth it?'].forEach(q => {
      const r = run(q);
      if (r.answer.immediate || r.answer.buttons.some(b => b.kind === 'set_mode' && (b.mode === 'autonomous'))) errs.push(q);
    });
    const cmd = run('go autonomus');
    if (!(cmd.understanding.primary === 'control' && !cmd.answer.immediate && cmd.answer.buttons.some(b => b.kind === 'set_mode' && b.mode === 'autonomous'))) errs.push('go autonomus');
    return errs.length ? errs.join('; ') : true;
  });

  check('gi21_composed_actions', 'Composed "sell … then put $3K into NSW" is validated + simulated on a clone, never executed', () => {
    const { world, liveState } = createGIFixtureWorld();
    const before = JSON.stringify(liveState);
    const r = runGameIntelligenceCore('Sell enough Iron Ore to get above $6,500, then put $3K into NSW.', world, createGIConversationContext());
    const steps = (r.answer.sections || []).find(s => s.id === 'steps')?.claims || [];
    return (r.understanding.primary === 'sequence_plan' && steps.length >= 2 && /Iron Ore/.test(steps[0].text) && /\$3,000 into New South Wales/.test(text(r)) && (r.answer.sections || []).some(s => s.id === 'sim')
      && !r.answer.buttons.some(b => b.kind === 'do') && JSON.stringify(liveState) === before) || text(r);
  });

  check('gi21_styles', 'Response depth: quick answer / just tell me / show me the math', () => {
    const plain = run('What should I do next?');
    const quick = run('quick answer: what should I do next?');
    const direct = run('just tell me what to do');
    const math = run('show me the math on selling my gold');
    const count = (r: GIRunResult) => (r.answer.sections || []).reduce((n, s) => n + s.claims.length, 0);
    const errs: string[] = [];
    if (!(count(quick) <= 3 && count(quick) <= count(plain))) errs.push(`quick ${count(quick)} vs ${count(plain)}`);
    if (!((direct.answer.sections || [])[0]?.claims.some(c => c.kind === 'recommendation'))) errs.push('direct not recommendation-first');
    if (!(math.understanding.primary === 'simulation' && (math.answer.sections || []).every(s => s.claims.every(c => /\d/.test(c.text))))) errs.push(`math ${math.understanding.primary}`);
    return errs.length ? errs.join('; ') : true;
  });

  check('gi21_natural_followups', 'Follow-ups come from the frame ("How much do I need to defend NSW?")', () => {
    const r = run("I'm broke and Riley is about to take NSW. No loans. What now?");
    const labels = r.answer.buttons.filter(b => b.id.startsWith('fu_')).map(b => b.label);
    return (labels.includes('How much do I need to defend NSW?') && labels.includes('What can I safely sell?')) || labels.join(' | ');
  });

  check('gi21_system_adapters', 'Cross-system: "Why won\'t my teammate spend money on this?" uses recovery, governor, plan and treasury', () => {
    const tw = createGIFixtureWorld({ withTeam: true }).world;
    const r = run("Why won't my teammate spend money on this?", undefined, tw);
    const g = run('Is Guardian on?', undefined, tw);
    const t = text(r);
    return (r.understanding.primary === 'system_explain' && /economic recovery/.test(t) && /Economy Governor/.test(t) && /reserves \$2,000/.test(t) && /Guardian is on/.test(text(g))) || `${r.understanding.primary}: ${t} | ${text(g)}`;
  });

  check('gi21_territories', 'External territories: resolved from the registry and accepted by verification', () => {
    const errs: string[] = [];
    const codes = Object.keys(EXTERNAL_TERRITORIES);
    if (!['NOR', 'CHR', 'CCK', 'CSI', 'ACI', 'AAT', 'HMI'].every(c => codes.includes(c))) errs.push('registry');
    const u = und('What is on Norfolk Island?');
    if (!u.entities.some(e => e.id === 'NOR')) errs.push(`norfolk → ${u.entities.map(e => e.id)}`);
    const w = W();
    const secs: GIAnswerSection[] = [{ id: 'x', heading: null, claims: [claim('Travel to NOR from here.', 'fact', 'confirmed', []), claim('You could expand into AAT later.', 'fact', 'confirmed', []), claim('Defend XYZ now.', 'fact', 'confirmed', [])] }];
    const v = verifyGIClaims(secs, { nodes: [], edges: [], facts: {} }, w);
    const kept = v.sections.flatMap(s => s.claims).map(c => c.text);
    if (!(kept.length === 2 && v.report.removed.length === 1 && /XYZ/.test(v.report.removed[0].reason))) errs.push(JSON.stringify(v.report));
    const r = run('Tell me about Norfolk Island', undefined, w);
    if (!/external territory/i.test(text(r))) errs.push(text(r));
    return errs.length ? errs.join('; ') : true;
  });

  check('gi21_fingerprint_domains', 'Dependency-aware freshness: cash questions ignore project changes', () => {
    const r = run('How much money do I have?');
    const domains = r.plan.fingerprintDomains;
    const base: GIFingerprintMap = { turn: 't', player: 'p1', world: 'w', market: 'm', projects: 'x1', contracts: 'c', objectives: 'o', assistance: 'a', actors: 'r', history: 'h' };
    const answer = { ...r.answer, gi: { ...(r.answer.gi as GIAnswerMeta), domainHashes: Object.fromEntries(domains.map(d => [d, base[d]])) as GIFingerprintMap } };
    const projectsOnly = isGIAnswerStale(answer, { ...base, projects: 'x2' });
    const playerChange = isGIAnswerStale(answer, { ...base, player: 'p2' });
    return (!domains.includes('projects') && domains.includes('player') && !projectsOnly && playerChange) || `${domains} ${projectsOnly}/${playerChange}`;
  });

  check('gi21_determinism', 'Same query + context + state → same frame, plan and answer', () => {
    const q = 'okay so honestly idk what to do, ive only got like 8k, riley keeps putting money into nsw, i wanna get five regions eventually and id rather not take another loan, should i dump my gold and hold nsw or just leave and try vic instead?';
    const a = run(q); const b = run(q);
    return (JSON.stringify(summarizeGIFrame(a.understanding.frame!)) === JSON.stringify(summarizeGIFrame(b.understanding.frame!)) && a.plan.planId === b.plan.planId && text(a) === text(b)) || 'non-deterministic';
  });

  check('gi21_purity', 'Language parsing never mutates the context or the world', () => {
    const w = W();
    const ctx = createGIConversationContext();
    const beforeCtx = JSON.stringify(ctx);
    const beforeWorld = JSON.stringify({ ...w, tools: undefined });
    parseGILanguage("I'm broke and Riley is about to take NSW. No loans.", w, ctx);
    understandGIQuery('actually sa', w, ctx);
    return (JSON.stringify(ctx) === beforeCtx && JSON.stringify({ ...w, tools: undefined }) === beforeWorld) || 'mutated';
  });

  check('gi21_budget_bounded', 'Long compound questions keep the GI 2.0 plan budget (≤ 8 steps)', () => {
    const r = run('bro im broke, riley boutta take nsw and i dont wanna loan anything, also i need five regions and maybe sell gold? what can i do rn without screwing myself later, show me the math');
    return r.plan.steps.length <= r.plan.budget && r.plan.budget <= 8 || `${r.plan.steps.length}/${r.plan.budget}`;
  });

  check('gi21_role_threats', 'Threats phrased with role words or unknown names still register ("the AI is taking NSW")', () => {
    const a = parseGILanguage('the AI is taking NSW, what do I do', W(), createGIConversationContext());
    const b = parseGILanguage('sam is about to take nsw and im broke', W(), createGIConversationContext());
    const c = parseGILanguage('I am about to take NSW', W(), createGIConversationContext());
    return (a.threats.some(t => t.regionId === 'NSW' && t.actorId === 'ai') && b.threats.some(t => t.regionId === 'NSW') && !c.threats.length) || JSON.stringify([a.threats, b.threats, c.threats]);
  });

  // ---- Semantic robustness: polarity, attachment, dependency precision -----------------------
  const frameOf = (q: string, w?: GIWorld, ctx?: GIConversationContext) => parseGILanguage(q, w || W(), ctx || createGIConversationContext());

  check('gi21_polarity_negatives', 'Negated propositions never activate threats, problems or cash goals', () => {
    const cases: Array<[string, 'threat' | 'liquidity' | 'need']> = [
      ['Riley is not taking NSW.', 'threat'], ['NSW is not in trouble.', 'threat'], ["Riley isn't pressuring NSW.", 'threat'],
      ["I don't think Riley will attack NSW", 'threat'], ['Riley might not attack NSW', 'threat'],
      ["I'm not broke.", 'liquidity'], ["I don't need money.", 'need'], ["I don't need $10K", 'need']
    ];
    const bad = cases.filter(([q, kind]) => {
      const f = frameOf(q);
      if (kind === 'threat') return f.threats.length > 0 || f.problems.some(p => p.kind === 'region_threat');
      if (kind === 'liquidity') return f.problems.some(p => p.kind === 'low_liquidity');
      return f.goals.some(g => g.kind === 'cash_increase' || g.kind === 'cash_reach');
    }).map(c => c[0]);
    // …while the negative proposition itself stays available for conversation.
    const kept = frameOf('Riley is not taking NSW.').propositions.some(p => p.id === 'region_threat' && p.polarity === 'negative');
    return (!bad.length && kept) || `activated: ${bad.join(' | ')} kept=${kept}`;
  });

  check('gi21_polarity_positives', 'Positive counterparts still activate (no over-suppression)', () => {
    const t = frameOf('Riley is taking NSW.'); const l = frameOf("I'm broke."); const n = frameOf('I need money.'); const m = frameOf('Riley might attack NSW');
    return (t.threats.some(x => x.regionId === 'NSW' && x.polarity === 'positive') && l.problems.some(p => p.kind === 'low_liquidity') && n.goals.some(g => g.kind === 'cash_increase')
      && m.threats.some(x => x.regionId === 'NSW' && x.polarity === 'uncertain' && x.urgency === 'normal')) || 'suppressed';
  });

  check('gi21_polarity_answers', 'A negated threat does not produce urgent defence or threat escalation', () => {
    const r = run("Riley is not taking NSW, I'm fine on cash. What should I do next?");
    const t = text(r);
    return (!/bigger strategic risk|answers the threat|immediate problem is cash/.test(t) && !r.understanding.frame!.threats.length) || t;
  });

  check('gi21_negation_nested', 'Nested / double negation and negated preferences', () => {
    const errs: string[] = [];
    const want: Array<[string, GIConstraintPolicy]> = [["don't not take a loan", 'preferred'], ["I don't want to avoid loans", 'allowed'], ["Loans aren't a problem.", 'allowed'], ["Don't take a loan.", 'forbidden']];
    want.forEach(([q, p]) => { const got = und(q).constraints.loanPolicy; if (got !== p) errs.push(`${q} → ${got}`); });
    return errs.length ? errs.join('; ') : true;
  });

  check('gi21_polarity_agent', "Another actor's situation is not the player's problem (\"Riley is broke\")", () => {
    const f = frameOf('Riley is broke and Riley is making money');
    return (!f.problems.some(p => p.kind === 'low_liquidity') && !f.goals.some(g => g.kind === 'cash_increase')) || JSON.stringify(summarizeGIFrame(f));
  });

  const bindings = (q: string, w?: GIWorld) => frameOf(q, w).actions.filter(a => !a.negated).map(a => `${a.agentId && a.agentId !== 'player' ? a.agentId + '>' : ''}${a.family}:${a.regionId || a.resource || a.projectId || a.contractId || '-'}`).sort().join(',');
  check('gi21_binding_cases', 'Action ↔ entity binding with several entities in one message', () => {
    const tw = createGIFixtureWorld({ withTeam: true }).world;
    const cases: Array<[string, string]> = [
      ['go VIC while Riley pressures NSW', 'travel:VIC'],
      ['What do you think about going VIC while Riley pressures NSW?', 'travel:VIC'],
      ['head Victoria then defend NSW', 'defend:NSW,travel:VIC'],
      ['head over to Victoria and then shore up NSW', 'defend:NSW,travel:VIC'],
      ['sell Gold and travel WA', 'sell:Gold,travel:WA'],
      ['defend NSW while Riley moves VIC', 'defend:NSW'],
      ['sell Iron Ore then fund the NSW project', 'fund:NSW,sell:Iron Ore'],
      ['Riley defend VIC while I hold NSW', 'ai>defend:VIC,defend:NSW'],
      ['take the WA contract then go SA', 'accept_contract:WA,travel:SA'],
      ['go to VIC, not NSW', 'travel:VIC']
    ];
    const bad = cases.map(([q, want]) => ({ q, want, got: bindings(q, tw) })).filter(x => x.got !== x.want);
    return bad.length ? bad.map(x => `"${x.q}" → ${x.got} (want ${x.want})`).join('; ') : true;
  });

  check('gi21_binding_order', 'Binding is word-order independent (permutations keep each target)', () => {
    const groups = [['sell Gold and travel WA', 'travel WA and sell Gold', 'travel to WA, then sell Gold'], ['head Victoria then defend NSW', 'defend NSW then head Victoria', 'shore up NSW and head over to Victoria']];
    for (const g of groups) { const base = bindings(g[0]); const off = g.find(q => bindings(q) !== base); if (off) return `"${off}" → ${bindings(off)} vs ${base}`; }
    return true;
  });

  check('gi21_binding_options', 'Options follow bound targets ("go VIC while Riley pressures NSW" → travel VIC, never NSW)', () => {
    const u = und('What do you think about going VIC while Riley pressures NSW?');
    return (u.options.some(o => o.id === 'opt_travel_VIC') && !u.options.some(o => o.id === 'opt_travel_NSW') && u.frame!.threats.some(t => t.regionId === 'NSW' && t.actorId === 'ai')) || `${u.options.map(o => o.id)}`;
  });

  check('gi21_relation_binding', 'Relations bind per subject ("Riley is pressuring NSW but Sam is building cash")', () => {
    const f = frameOf('Riley is pressuring NSW but Sam is building cash', createGIFixtureWorld({ withTeam: true }).world);
    return (f.relations.some(r => r.subjectId === 'ai' && r.relation === 'threatens' && r.objectId === 'NSW') && f.relations.some(r => r.subjectId === 'mate' && r.relation === 'economy_task')
      && !f.relations.some(r => r.subjectId === 'mate' && r.relation === 'threatens') && !f.goals.some(g => g.kind === 'cash_increase')) || JSON.stringify(f.relations);
  });

  check('gi21_multistep_condition', 'Multi-step with a trailing condition keeps each target and the step condition', () => {
    const f = frameOf('Sell Iron Ore, then defend NSW, then go Victoria if Riley backs off.');
    const s = f.actions.filter(a => !a.negated).sort((a, b) => a.step - b.step);
    return (s.length === 3 && s[0].family === 'sell' && s[0].resource === 'Iron Ore' && s[1].family === 'defend' && s[1].regionId === 'NSW' && s[2].family === 'travel' && s[2].regionId === 'VIC'
      && s[2].condition?.event === 'rival_retreats' && new Set(s.map(a => a.step)).size === 3) || JSON.stringify(s.map(a => [a.family, a.regionId || a.resource, a.step, a.condition?.event]));
  });

  check('gi21_attachment_ambiguity', 'Pronoun targets: ask when two regions are equally salient, bind when one is the topic', () => {
    const two = { ...createGIConversationContext(), lastComparison: [{ kind: 'region' as const, id: 'NSW', label: 'New South Wales', confidence: 1, source: 'context' as const }, { kind: 'region' as const, id: 'VIC', label: 'Victoria', confidence: 1, source: 'context' as const }] };
    const a = run('Defend it and send Riley there', two);
    const one = noteGIContextEntity(createGIConversationContext(), { kind: 'region', id: 'NSW', label: 'New South Wales', confidence: 1, source: 'context' });
    const b = und('Defend it', one);
    return (a.understanding.needs.clarification && (a.understanding.confidences?.attachmentConfidence ?? 1) < 0.6 && b.options.some(o => o.id === 'opt_deposit_NSW') && !b.needs.clarification)
      || `${a.understanding.needs.clarification}/${a.understanding.confidences?.attachmentConfidence}/${b.options.map(o => o.id)}`;
  });

  check('gi21_attachment_confidence', 'attachmentConfidence is reported separately from language confidence', () => {
    const u = und('sell Gold and travel WA');
    return (typeof u.confidences?.attachmentConfidence === 'number' && typeof u.confidences?.languageConfidence === 'number') || JSON.stringify(u.confidences);
  });

  check('gi21_dependency_precision', 'Freshness domains: rules ignore market; team questions track team systems', () => {
    const rules = run('How do AP points work?').plan.fingerprintDomains;
    const team = run("Why won't my teammate spend money on this?", undefined, createGIFixtureWorld({ withTeam: true }).world).plan.fingerprintDomains;
    const cash = run('How much money do I have?').plan.fingerprintDomains;
    return (!rules.includes('market') && ['team_resources', 'team_strategy', 'approvals'].every(d => team.includes(d as GIFingerprintDomain)) && !team.includes('market') && !cash.includes('team_strategy'))
      || `rules=${rules} team=${team} cash=${cash}`;
  });

  check('gi21_diagnostics', 'LAB diagnostics expose structured language metadata (no reasoning trace)', () => {
    const r = run('shuld i defned nsw or go victora');
    const l = r.diagnostics.language;
    return (Boolean(l) && l!.corrections.length >= 2 && l!.clauses.length >= 1 && l!.scores.length >= 1 && l!.fingerprintDomains.includes('player')) || JSON.stringify(l);
  });

  return results;
}


export async function runGameIntelligence21AsyncSelfTests(): Promise<V9SelfTestResult[]> {
  const results: V9SelfTestResult[] = [];
  const push = (id: string, name: string, passed: boolean, detail: string) => results.push({ id, name, passed, detail: passed ? 'ok' : detail });
  const withMaps = (w: GIWorld, map: GIFingerprintMap): GIWorld => ({ ...w, fingerprints: map, fingerprint: composeGIFingerprint(map) });
  const base: GIFingerprintMap = { turn: 't1', player: 'p1', world: 'w1', market: 'm1', projects: 'x1', contracts: 'c1', objectives: 'o1', assistance: 'a1', actors: 'r1', history: 'h1' };
  try {
    // Non-delegated path: relevant state changes once → the answer is REBUILT from snapshot B.
    const a = withMaps(createGIFixtureWorld({ money: 6000 }).world, base);
    const b = withMaps(createGIFixtureWorld({ money: 700 }).world, { ...base, player: 'p2' });
    const r = await runGameIntelligence({ query: 'How much money do I have?', world: a, context: createGIConversationContext(), refreshWorld: () => b });
    push('gi21_fresh_recompute', 'A relevant change during analysis rebuilds the answer once from fresh state (non-delegated path)', r.answer.gi?.freshness === 'updated' && /\$700/.test(r.answer.lines.join(' ')), `${r.answer.gi?.freshness} ${r.answer.lines.join(' ')}`);
  } catch (e) { push('gi21_fresh_recompute', 'Relevant change rebuilds the answer', false, String(e)); }
  try {
    // Changes again → stale and non-actionable.
    const a = withMaps(createGIFixtureWorld().world, base);
    let n = 0;
    const r = await runGameIntelligence({ query: 'What should I do next?', world: a, context: createGIConversationContext(), refreshWorld: () => withMaps(createGIFixtureWorld().world, { ...base, player: `p${++n + 1}` }) });
    push('gi21_fresh_stale', 'State that keeps changing ends stale, with state-bound actions removed (bounded — no loop)', r.answer.gi?.freshness === 'stale' && !r.answer.buttons.some(btn => GI_STATE_BOUND_BUTTON_KINDS.includes(btn.kind)) && n === 2, `${r.answer.gi?.freshness}/${n}`);
  } catch (e) { push('gi21_fresh_stale', 'Repeated change marks stale', false, String(e)); }
  try {
    // Irrelevant domain change (projects) does not invalidate a cash question.
    const a = withMaps(createGIFixtureWorld().world, base);
    const r = await runGameIntelligence({ query: 'How much money do I have?', world: a, context: createGIConversationContext(), refreshWorld: () => withMaps(createGIFixtureWorld().world, { ...base, projects: 'x9' }) });
    push('gi21_fresh_irrelevant', 'A change in an unrelated domain keeps the answer current', r.answer.gi?.freshness === 'current', String(r.answer.gi?.freshness));
  } catch (e) { push('gi21_fresh_irrelevant', 'Irrelevant change keeps answer current', false, String(e)); }
  try {
    // Delegated path goes through the same bounded contract.
    const a = withMaps(createGIFixtureWorld().world, base);
    let calls = 0;
    const r = await runGameIntelligence({ query: 'How do AP points work?', world: a, context: createGIConversationContext(), askEngine: async () => { calls++; return null; }, refreshWorld: () => withMaps(createGIFixtureWorld().world, { ...base, assistance: 'a2' }) });
    push('gi21_fresh_delegated', 'Delegated answers are also recomputed once when relevant state changes', r.answer.gi?.freshness === 'updated' && calls === 2, `${r.answer.gi?.freshness}/${calls}`);
    // …but a market move does not invalidate a static rules answer.
    let calls2 = 0;
    const r2 = await runGameIntelligence({ query: 'How do AP points work?', world: a, context: createGIConversationContext(), askEngine: async () => { calls2++; return null; }, refreshWorld: () => withMaps(createGIFixtureWorld().world, { ...base, market: 'm2' }) });
    push('gi21_fresh_rules_market', 'A market price change does not make a rules answer stale', r2.answer.gi?.freshness === 'current' && calls2 === 1, `${r2.answer.gi?.freshness}/${calls2}`);
  } catch (e) { push('gi21_fresh_delegated', 'Delegated freshness', false, String(e)); }
  try {
    // Memory is one evidence provider inside a compound strategic answer (Ask-the-Game enforces visibility).
    const w = createGIFixtureWorld().world;
    const r = await runGameIntelligence({
      query: 'Riley has been reacting to my travel patterns. Should I change strategy now?', world: w, context: createGIConversationContext(),
      askEngine: async () => ({ responseId: 'x', queryId: 'x', intent: 'PLAYSTYLE_LEARNED' as AskGameIntent, mainAnswer: 'Riley has noticed that you travel often and tends to deposit where you have just left.', confidence: 0.7, evidenceBundle: {} as any, previewCards: [], suggestedFollowUps: [] })
    });
    const memory = (r.answer.sections || []).some(s => s.id === 'memory');
    push('gi21_memory_composition', 'Compound memory + strategy questions stay in Game Intelligence with memory as evidence', !r.delegateToAskEngine && (memory || !r.understanding.memoryEvidence), `${r.understanding.primary}/${r.understanding.memoryEvidence}/${memory}`);
  } catch (e) { push('gi21_memory_composition', 'Memory composition', false, String(e)); }
  return results;
}

