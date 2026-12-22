// <imports> written by `npm run imports`: do not edit this block
import { rankContextualRecommendations } from '../../../src/game/assistants/guardian';
import { buildContextualActionSet, type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createGIConversationContext, type GIWorld, parseGILanguage, runGameIntelligenceCore } from '../../../src/game/advice/game-intelligence-2';
import { evaluateTeamOperatingSystem, parseTeamCommandFromFrame } from '../../../src/game/advice/team-intelligence';
import { activateGI3Strategy, compileGI3StrategyIntent, createEmptyGI3StrategyState, evaluateGI3Strategy, type GI3StrategyState } from '../../../src/game/advice/game-intelligence-3';
import {
  annotateContextualActionsWithBackground, applyBackgroundHandoffToCoPilotCandidates, BACKGROUND_AI_BUDGETS, BACKGROUND_AI_CAN_EXECUTE,
  type BackgroundAIMode, type BackgroundAIState, backgroundLedgerEvents, buildBackgroundHandoffPackage, buildBackgroundPreActionAnswer,
  buildBackgroundShadowPlan, classifyBackgroundMoves, composeBackgroundAIAnswer, createEmptyBackgroundAIState, deriveBackgroundAssessment,
  deriveBackgroundAttention, deriveBackgroundDivergence, deriveBackgroundHypotheses, deriveBackgroundIntervention, deriveBackgroundOpportunities,
  deriveBackgroundPredictions, deriveBackgroundTeamInsights, deriveBackgroundThreats, evaluateBackgroundAI, evaluateBackgroundMoves,
  evaluateBackgroundPreAction, markBackgroundHandoffDelivered, noteBackgroundAdviceFollowed, prepareBackgroundSimulations, recordBackgroundCoPilotReturn,
  recordBackgroundOverride, sanitizeBackgroundAIState,
} from '../../../src/game/advice/background-ai';
import { createGIFixtureWorld } from './game-intelligence-2';
import { createTeamGIFixtureWorld, createTeamOSFixtureInputs } from './team-intelligence';
// </imports>
export function runBackgroundAISelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const MAIN = 'Protect NSW, reach $15K, then go Victoria. No loans.';
  const cand = (id: string, actionType: string, title: string, utility: number, cashDelta: number, cost: number, targetId?: string) => ({
    id, actionType, title, description: title, category: 'economy', apCost: 1, costEstimate: cost, utilityScore: utility, riskFactor: 10, rewardScore: 60,
    isValid: true, expectedStateDelta: { cashDelta, apDelta: -1 }, parameters: targetId ? { region: targetId } : {}, targetId
  });
  const withActions = (w: GIWorld, cands: any[]): GIWorld => {
    const ranked = rankContextualRecommendations(cands, w.objective, { apRemaining: 3, cash: w.player.money, limit: 12 });
    return { ...w, actionSet: buildContextualActionSet({ rankedRecommendations: ranked, invalidCandidates: [], objective: w.objective, attention: w.attention, apRemaining: 3, isHumanTurn: true }) };
  };
  const setRival = (w: GIWorld, money: number | null): GIWorld => ({ ...w, actors: w.actors.map(a => (a.relation === 'rival' ? { ...a, money, visible: money !== null } : a)), settings: { ...w.settings, fogOfWar: money === null } });
  const setCash = (w: GIWorld, money: number): GIWorld => ({ ...w, player: { ...w.player, money }, actors: w.actors.map(a => (a.relation === 'self' ? { ...a, money } : a)) });
  const turnOf = (w: GIWorld, turn: number): GIWorld => ({ ...w, turn });
  const base = () => { const w = createGIFixtureWorld().world; return { ...w, actors: w.actors.map(a => (a.relation === 'rival' ? { ...a, location: 'NSW' } : a)) }; }; // V11.1: a rival in Victoria cannot take NSW next turn, so the alarm tests put it there
  const STD = (w: GIWorld) => withActions(w, [
    cand('c_sell_gold', 'sell', 'Sell Gold at market', 70, 1000, 0),
    cand('c_def_nsw_small', 'deposit_region', 'Deposit $1,000 into NSW', 55, -1000, 1000, 'NSW'),
    cand('c_def_nsw', 'deposit_region', 'Deposit $2,000 into NSW', 60, -2000, 2000, 'NSW'),
    cand('c_vic', 'deposit_region', 'Deposit $5,500 into VIC', 65, -5500, 5500, 'VIC'),
    cand('c_loan', 'take_loan', 'Take Commercial Loan', 45, 1000, 0)
  ]);
  const ev = (st: BackgroundAIState | null, w: GIWorld, force = false) => evaluateBackgroundAI(st, w, { force });
  const fresh = (mode: BackgroundAIMode) => createEmptyBackgroundAIState(mode);
  const gi3For = (w: GIWorld) => {
    const ctx = createGIConversationContext();
    const c = compileGI3StrategyIntent(parseGILanguage(MAIN, w, ctx), w, ctx, null).contract;
    return evaluateGI3Strategy(activateGI3Strategy(createEmptyGI3StrategyState(), c, w.turn, 'test'), w).state;
  };
  const withGi3 = (w: GIWorld, prev?: GI3StrategyState | null): GIWorld => ({ ...w, gi3: prev ? evaluateGI3Strategy(prev, w).state : gi3For(w) });
  const canon = (v: unknown) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x));

  // Boundary / safety
  check('bg_boundary', 'Boundary: BACKGROUND_AI_CAN_EXECUTE is false and evaluation never mutates the world', () => {
    const w = STD(base());
    const before = canon({ ...w, tools: null });
    const out = ev(fresh('coach'), w);
    if (canon({ ...w, tools: null }) !== before) return 'world mutated';
    if (JSON.stringify(JSON.parse(JSON.stringify(out.state))) !== JSON.stringify(out.state)) return 'state is not plain data';
    return BACKGROUND_AI_CAN_EXECUTE === false || 'can execute';
  });
  check('bg_action_safety', 'Action safety: no Background AI function references an executor, dispatcher, end turn or Co-Pilot start', () => {
    const fns: Array<(...a: any[]) => any> = [evaluateBackgroundAI, deriveBackgroundThreats, deriveBackgroundOpportunities, deriveBackgroundAssessment, deriveBackgroundPredictions, deriveBackgroundHypotheses, deriveBackgroundAttention, evaluateBackgroundMoves, classifyBackgroundMoves, prepareBackgroundSimulations, buildBackgroundShadowPlan, deriveBackgroundDivergence, deriveBackgroundIntervention, deriveBackgroundTeamInsights, buildBackgroundHandoffPackage, evaluateBackgroundPreAction, recordBackgroundOverride, sanitizeBackgroundAIState, composeBackgroundAIAnswer, annotateContextualActionsWithBackground];
    const forbidden = /dispatchGameState|dispatchPlayer|executeIntentRecommendation|executeAction|requestManualAction|handleEndTurn|requestCoPilotStart|initiateCoPilotTakeover|setGameSettings|trackedSetGameSettings|Math\.random/;
    const bad = fns.filter(f => forbidden.test(String(f)));
    return !bad.length || `forbidden reference in: ${bad.map(f => f.name).join(', ')}`;
  });
  check('bg_modes', 'Modes: Observe silent · Alert significant only · Advisor recommends · Strategist plans+simulates · all execute nothing', () => {
    const w = STD(base());
    const ob = ev(fresh('observe'), w).state;
    const al = ev(fresh('alert'), w).state;
    const ad = ev(fresh('advisor'), w).state;
    const sg = ev(fresh('strategist'), w).state;
    if (ob.interventionRecommendation && ob.interventionRecommendation.level !== 'silent') return `observe level ${ob.interventionRecommendation.level}`;
    if (evaluateBackgroundPreAction(ob, w, { id: 'c_vic', label: 'Deposit $5,500 into VIC', actionType: 'deposit_region', costEstimate: 5500, targetId: 'VIC' }).warn) return 'observe pre-action warned';
    if (!al.interventionRecommendation || !['notice', 'warning', 'critical'].includes(al.interventionRecommendation.level)) return `alert level ${al.interventionRecommendation?.level}`;
    if (!ad.recommendedNextMove) return 'advisor has no recommendation';
    if (!sg.shadowPlan || !sg.alternativeMoves.length) return 'strategist lacks plan/alternatives';
    if (ad.preparedSimulations.length > BACKGROUND_AI_BUDGETS.advisor.simulations || sg.preparedSimulations.length > BACKGROUND_AI_BUDGETS.strategist.simulations) return 'simulation budget exceeded';
    if (ob.preparedSimulations.length || al.preparedSimulations.length) return 'observe/alert ran simulations';
    return true;
  });
  check('bg_event_driven', 'Event-driven: identical and trivial changes skip; meaningful changes recompute', () => {
    const w = STD(base());
    const a = ev(fresh('advisor'), w);
    const same = ev(a.state, w);
    const trivial = ev(a.state, setCash(w, w.player.money + 50));
    const big = ev(a.state, setCash(w, w.player.money - 3000));
    if (!same.report.skipped || same.state !== a.state) return 'identical world re-evaluated';
    if (!trivial.report.skipped) return `trivial change recomputed (${trivial.report.significance})`;
    return (!big.report.skipped && big.report.recomputed.length > 0) || 'meaningful change skipped';
  });
  check('bg_dependency_graph', 'Dependency graph: a market-only change does not recompute team insights or the plan structure', () => {
    const w = STD(base());
    const a = ev(fresh('advisor'), w).state;
    const moved = { ...w, market: { ...w.market, Gold: Math.round(w.market.Gold * 1.3) } };
    const r = ev(a, moved).report;
    return (!r.recomputed.includes('teamInsights') && r.recomputed.includes('opportunities')) || r.recomputed.join(',');
  });

  // Attention
  check('bg_attention_dynamic', 'Attention: NSW medium → critical as pressure rises, then decays when it resolves', () => {
    const fogged = STD({ ...setRival(base(), null), regions: { ...base().regions, NSW: { ...base().regions.NSW, rivalCostToControl: 1200 } } });
    const s1 = ev(fresh('advisor'), fogged).state;
    const n1 = s1.attentionQueue.find(i => i.subject.startsWith('NSW'));
    if (n1?.importance !== 'medium') return `start ${n1?.importance}`;
    const hot = withGi3(STD(setRival(base(), 9000)));
    const s2 = ev(s1, hot).state;
    const n2 = s2.attentionQueue.find(i => i.subject.startsWith('NSW'));
    if (n2?.importance !== 'critical' || n2.trend !== 'rising') return `hot ${n2?.importance} ${n2?.trend}`;
    const calm = { ...hot, actors: hot.actors.map(a => (a.relation === 'rival' ? { ...a, money: 500 } : a)) };
    const s3 = ev(s2, calm).state;
    const n3 = s3.attentionQueue.find(i => i.subject.startsWith('NSW'));
    if (n3?.status !== 'decaying') return `after resolve ${n3?.status}`;
    const s4 = ev(s3, turnOf(calm, calm.turn + 1)).state;
    return !s4.attentionQueue.some(i => i.subject.startsWith('NSW')) || 'stale attention kept';
  });

  // Interruptions
  check('bg_interruptions', 'Interruptions: opportunity ≤ notice · region threat warning · strategy-protected critical · cooldown prevents spam', () => {
    const calm = STD(setRival(base(), 1000));
    const c = ev(fresh('advisor'), calm).state.interventionRecommendation;
    if (c && ['warning', 'critical'].includes(c.level)) return `calm ${c.level}`;
    const hot = STD(setRival(base(), 9000));
    const h = ev(fresh('advisor'), hot);
    if (h.state.interventionRecommendation?.level !== 'warning' || !h.report.surfaced) return `threat ${h.state.interventionRecommendation?.level}`;
    const crit = ev(fresh('advisor'), withGi3(hot)).state.interventionRecommendation;
    if (crit?.level !== 'critical') return `protected ${crit?.level}`;
    const again = ev(h.state, hot, true);
    const later = ev(again.state, turnOf(hot, hot.turn + 1), true);
    return (!again.report.surfaced && !later.report.surfaced) || 'repeated identical issue surfaced again';
  });
  check('bg_interrupt_resurface', 'Cooldown: resurfaces when severity escalates or the condition returns after resolving', () => {
    const hot = STD(setRival(base(), 9000));
    const s = ev(fresh('advisor'), hot).state;
    const esc = ev(s, withGi3(hot), true);
    if (!esc.report.surfaced || esc.report.surfaced.level !== 'critical') return 'escalation not surfaced';
    const calm = ev(esc.state, STD(setRival(base(), 500))).state;
    const back = ev(calm, turnOf(withGi3(hot), hot.turn), true);
    return Boolean(back.report.surfaced) || 'returned condition not surfaced';
  });

  // Shadow plan
  check('bg_shadow_plan_stability', 'Shadow Plan: same state → same plan; irrelevant change → stable; major change → updated', () => {
    const w = STD(setRival(base(), 1000));
    const a = ev(fresh('strategist'), w).state;
    const b = ev(fresh('strategist'), w).state;
    if (canon(a.shadowPlan) !== canon(b.shadowPlan)) return 'non-deterministic plan';
    const minor = ev(a, { ...w, market: { ...w.market, 'Iron Ore': (w.market['Iron Ore'] || 100) + 5 } }, true).state;
    if (minor.shadowPlan?.revision !== a.shadowPlan?.revision) return 'plan churned on an irrelevant change';
    const major = ev(a, STD(setRival(base(), 9000))).state;
    return (major.shadowPlan!.revision > a.shadowPlan!.revision && major.shadowPlan!.focusRegion === 'NSW') || `rev ${major.shadowPlan?.revision} focus ${major.shadowPlan?.focusRegion}`;
  });
  check('bg_player_label', 'Plan labels: without GI3 it is “Background AI plan”, never “your plan”', () => {
    const p = ev(fresh('strategist'), STD(base())).state.shadowPlan!;
    return (p.source === 'background' && /Background AI plan/.test(p.label) && !/your plan/i.test(p.label)) || p.label;
  });
  check('bg_gi3_respect', 'GI3: the Shadow Plan carries the player strategy, never rewrites it, and states divergence explicitly', () => {
    const w = withGi3(STD(setRival(base(), 1000)));
    const before = canon(w.gi3);
    const s = ev(fresh('strategist'), w).state;
    if (canon(w.gi3) !== before) return 'GI3 strategy mutated';
    if (s.shadowPlan?.source !== 'player_strategy') return `source ${s.shadowPlan?.source}`;
    const labels = w.gi3!.active!.goals.filter(g => g.status !== 'removed').map(g => g.label);
    if (!labels.every(l => s.shadowPlan!.strategySummary.includes(l))) return s.shadowPlan!.strategySummary;
    // Advance the strategy to the Victoria phase, then threaten NSW: divergence, not a rewrite.
    const vicPhase = { ...w.gi3!, active: { ...w.gi3!.active!, phaseIndex: 2 }, progress: { ...w.gi3!.progress!, phaseIndex: 2 } };
    const hot = { ...STD(setRival(base(), 9000)), gi3: vicPhase };
    const d = ev(s, hot).state;
    return (d.planDivergence?.kind === 'strategy' && /NSW/.test(d.planDivergence.backgroundPlan) && canon(hot.gi3) === canon(vicPhase)) || JSON.stringify(d.planDivergence);
  });

  // Player override
  check('bg_player_override', 'Override: the player’s choice stands, the plan adapts, no repeated nagging', () => {
    const hot = STD(setRival(base(), 9000));
    const s = ev(fresh('strategist'), hot).state;
    const o = recordBackgroundOverride(s, { turn: hot.turn, recommended: s.recommendedNextMove?.label || 'defend', chosen: 'Deposit $5,500 into VIC', chosenRegion: 'VIC' });
    const after = ev(o, setCash(hot, hot.player.money - 5500), true);
    const plan = after.state.shadowPlan!;
    if (!/Since you prioritized Victoria/.test(plan.adaptation || '')) return plan.adaptation || 'no adaptation';
    if (after.report.surfaced && after.report.surfaced.cooldownKey.startsWith('threat:bgt_region_NSW')) return 'nagged about NSW again';
    return (evaluateBackgroundPreAction(after.state, hot, { id: 'c_vic', label: 'Deposit $5,500 into VIC', actionType: 'deposit_region', costEstimate: 5500, targetId: 'VIC' }).warn === false) || 'pre-action warned again after Continue Anyway';
  });

  // Simulations
  check('bg_simulations', 'Prepared simulations: cached when unchanged, invalidated on relevant change, never touch the live game', () => {
    const fx = createGIFixtureWorld({ simulate: true });
    const w = STD(fx.world);
    const live = JSON.stringify(fx.liveState);
    const a = ev(fresh('strategist'), w).state;
    if (!a.preparedSimulations.length) return 'no simulations prepared';
    const b = ev(a, { ...w, turn: w.turn + 1 }, true).state;
    if (b.preparedSimulations[0] !== a.preparedSimulations[0]) return 'cache not reused';
    const c = ev(b, setCash(w, w.player.money - 2000)).state;
    if (c.preparedSimulations.some(s => a.preparedSimulations.some(x => x === s))) return 'stale simulation reused';
    return JSON.stringify(fx.liveState) === live || 'simulation mutated the live state';
  });

  // Predictions / hypotheses
  check('bg_predictions_fog', 'Predictions: under fog of war only observable evidence, with explicit uncertainty', () => {
    const w = STD(setRival(base(), null));
    const s = ev(fresh('strategist'), w).state;
    if (s.predictions.some(p => p.watchCondition === 'rival_can_challenge')) return 'used hidden rival cash';
    if (s.predictions.some(p => p.evidence.some(e => /\$9,000/.test(e)))) return 'leaked hidden cash';
    return s.predictions.every(p => ['high', 'moderate', 'low', 'uncertain'].includes(p.likelihoodBand)) || 'numeric probability';
  });
  check('bg_prediction_calibration', 'Calibration: predictions resolve as supported or contradicted after their horizon', () => {
    const hot = STD(setRival(base(), 9000));
    const s = ev(fresh('strategist'), hot).state;
    const later = ev(s, turnOf(STD(setRival(base(), 500)), hot.turn + 2)).state;
    return (later.calibration.contradicted + later.calibration.supported > 0) || JSON.stringify(later.calibration);
  });
  check('bg_hypotheses', 'Hypotheses: supporting evidence strengthens, contradicting evidence weakens', () => {
    const w = STD(setRival(base(), 1000));
    const s0 = ev(fresh('strategist'), w).state;
    const spend = (x: GIWorld, cash: number, dep: number): GIWorld => ({ ...setCash(x, cash), regions: { ...x.regions, NSW: { ...x.regions.NSW, playerDeposit: dep } } });
    const s1 = ev(s0, turnOf(spend(w, 4000, 5000), w.turn + 1)).state;
    const s2 = ev(s1, turnOf(spend(w, 2500, 6500), w.turn + 2)).state;
    const h2 = s2.hypotheses.find(h => h.id === 'bgh_economy');
    if (!h2 || h2.confidence !== 'high' || !/regional deposits/.test(h2.explanation)) return `strengthen: ${h2?.confidence} ${h2?.explanation}`;
    const s3 = ev(s2, turnOf(spend(w, 6000, 6500), w.turn + 3)).state;
    const h3 = s3.hypotheses.find(h => h.id === 'bgh_economy');
    return (h3?.status === 'weakened' && h3.contradictingEvidence.length > 0) || JSON.stringify(h3);
  });

  // Team OS
  check('bg_team_os', 'Team OS: roles are read, a completed economy task is surfaced as a suggestion, Team OS is never changed', () => {
    const ins = createTeamOSFixtureInputs({ mateMoney: 12000 });
    const w0 = createTeamGIFixtureWorld(ins);
    const ctx = createGIConversationContext();
    const cmd = parseTeamCommandFromFrame(parseGILanguage("I'll defend NSW. Riley makes money.", w0, ctx), w0, ctx);
    if (!cmd) return 'team command not parsed';
    const w = createTeamGIFixtureWorld(ins, evaluateTeamOperatingSystem(null, ins, cmd).state);
    const before = canon(w.team!.state);
    const s = ev(fresh('advisor'), w).state;
    if (canon(w.team!.state) !== before) return 'Team OS state mutated';
    const cashTask = w.team!.state.contract?.taskGraph.find(t => t.type === 'generate_cash');
    if (!cashTask) return 'fixture has no economy task';
    return (s.teamInsights.length > 0 && /Team Intelligence decides/.test(s.teamInsights[0].suggestion)) || `insights ${JSON.stringify(s.teamInsights)}`;
  });

  // Co-Pilot handoff / return
  check('bg_copilot_handoff', 'Co-Pilot handoff: context only, and only while the player has delegated a session', () => {
    const w = withGi3(STD(setRival(base(), 9000)));
    const s = ev(fresh('strategist'), w).state;
    const h = s.coPilotHandoffPackage!;
    if (!h || !/Your strategy/.test(h.strategySummary) || !h.constraints.some(c => /debt/.test(c)) || h.recommendedSequence[0]?.targetId !== 'NSW') return JSON.stringify({ sum: h?.strategySummary, cons: h?.constraints, seq: h?.recommendedSequence });
    const mk = () => [{ id: 'a', actionType: 'deposit_region', targetId: 'NSW', title: 'Deposit into NSW', utilityScore: 40, isValid: true }, { id: 'b', actionType: 'take_loan', title: 'Take loan', utilityScore: 60, isValid: true }, { id: 'c', actionType: 'sell', title: 'Sell', utilityScore: 50, isValid: false }];
    const plain = mk();
    const delivered = mk();
    applyBackgroundHandoffToCoPilotCandidates(delivered, markBackgroundHandoffDelivered(s, 'tok', w.turn).coPilotHandoffPackage);
    const returned = mk();
    applyBackgroundHandoffToCoPilotCandidates(returned, { ...h, status: 'returned' });
    if (delivered[0].utilityScore <= plain[0].utilityScore || delivered[1].utilityScore >= plain[1].utilityScore) return 'handoff did not bias Co-Pilot ranking';
    if (delivered[2].isValid !== false || delivered[2].utilityScore !== 50) return 'invalid candidate touched';
    return canon(returned) === canon(plain) || 'returned package still biased Co-Pilot';
  });
  check('bg_control_return', 'Control return: Co-Pilot results are recorded and analysis resumes without a reset', () => {
    const w = withGi3(STD(setRival(base(), 9000)));
    const s = markBackgroundHandoffDelivered(ev(fresh('strategist'), w).state, 'tok', w.turn);
    const r = recordBackgroundCoPilotReturn(s, ['Deposited $2,000 into NSW'], w.turn + 1);
    const after = ev(r, turnOf(setCash(w, 4000), w.turn + 1)).state;
    return (after.shadowPlan !== null && after.history.some(h => h.kind === 'copilot_handoff') && after.history.some(h => h.kind === 'copilot_return') && after.coPilotReturn?.actions.length === 1 && !after.diagnostics.skipped) || 'context lost on return';
  });

  // Pre-action / impact
  check('bg_pre_action', 'Pre-action: warns on a meaningful risk only; mitigation and small moves pass silently; never a block', () => {
    const w = STD(setRival(base(), 9000));
    const s = ev(fresh('advisor'), setCash(w, 7000)).state;
    const vic = evaluateBackgroundPreAction(s, setCash(w, 7000), { id: 'c_vic', label: 'Deposit $5,500 into VIC', actionType: 'deposit_region', costEstimate: 5500, targetId: 'VIC' });
    if (!vic.warn || !vic.lines.some(l => /\$1,500/.test(l)) || !vic.lines.some(l => /challenge NSW/.test(l))) return JSON.stringify(vic.lines);
    const ans = buildBackgroundPreActionAnswer(vic, { id: 'c_vic', label: 'Deposit $5,500 into VIC' });
    if (!ans.buttons.some(b => b.kind === 'bg_continue_action' && b.label === 'Continue Anyway') || !ans.buttons.some(b => b.label === 'Show Safer Move')) return ans.buttons.map(b => b.label).join(',');
    if (evaluateBackgroundPreAction(s, setCash(w, 7000), { id: 'c_def_nsw', label: 'Deposit $2,000 into NSW', actionType: 'deposit_region', costEstimate: 2000, targetId: 'NSW' }).warn) return 'warned on the mitigation';
    return !evaluateBackgroundPreAction(s, setCash(w, 7000), { id: 'x', label: 'Buy a map', actionType: 'buy', costEstimate: 100 }).warn || 'warned on a trivial purchase';
  });
  check('bg_impact', 'After-action impact: measured from the actual post-action state', () => {
    const w = STD(setRival(base(), 9000));
    const w1 = { ...setCash(w, 14000), ledgerEvents: [{ id: 'l1', category: 'action', actorId: 'player', turn: w.turn, summary: 'start' }] };
    const s = ev(fresh('coach'), w1).state;
    const w2 = { ...setCash(w, 7000), regions: { ...w.regions, NSW: { ...w.regions.NSW, playerDeposit: 10000, rivalCostToControl: 12000 } }, ledgerEvents: [...(w1.ledgerEvents as any[]), { id: 'l2', category: 'action', actorId: 'player', turn: w.turn, summary: 'Deposited $7,000 into NSW' }] };
    const imp = ev(s, w2).state.recentImpactAssessment;
    if (!imp) return 'no impact assessment';
    const liq = imp.lines.find(l => l.label === 'Liquidity');
    const nsw = imp.lines.find(l => l.label === 'NSW threat');
    return (liq?.before === '$14,000' && liq.after === '$7,000' && nsw?.direction === 'better') || JSON.stringify(imp.lines);
  });

  // Persistence / determinism / GI
  check('bg_save_load', 'Save/load: sanitised; simulations and domain hashes are not restored; old saves load safely', () => {
    const s = ev(fresh('strategist'), STD(setRival(base(), 9000))).state;
    const loaded = sanitizeBackgroundAIState(JSON.parse(JSON.stringify(s)));
    if (loaded.preparedSimulations.length || Object.keys(loaded.domainHashes).length) return 'stale cache restored';
    if (loaded.mode !== 'strategist' || canon(loaded.shadowPlan) !== canon(s.shadowPlan)) return 'plan/mode lost';
    const legacy = sanitizeBackgroundAIState(undefined);
    const junk = sanitizeBackgroundAIState({ mode: 'godmode', threats: 'x', shadowPlan: { strategySummary: 5 } });
    return (legacy.mode === 'advisor' && legacy.enabled && junk.mode === 'advisor' && junk.shadowPlan === null && junk.threats.length === 0) || 'bad input survived';
  });
  check('bg_rehydration', 'Rehydration: after load the first evaluation re-validates advice against the live state', () => {
    const s = ev(fresh('strategist'), STD(setRival(base(), 9000))).state;
    const loaded = sanitizeBackgroundAIState(JSON.parse(JSON.stringify(s)));
    const calmNow = STD(setRival(base(), 500));
    const r = ev(loaded, calmNow);
    return (!r.report.skipped && !r.state.threats.some(t => t.status === 'active' && t.regionId === 'NSW') && r.state.preparedSimulations.every(p => p.stateHash !== 'x')) || 'stale threat kept after load';
  });
  check('bg_determinism', 'Determinism: identical state + settings → identical analysis', () => {
    const w = withGi3(STD(setRival(base(), 9000)));
    return canon(ev(fresh('coach'), w).state) === canon(ev(fresh('coach'), w).state) || 'outputs differ';
  });
  check('bg_gi_queries', 'Game Intelligence can query Background AI; ordinary questions keep their routes', () => {
    const w = STD(setRival(base(), 9000));
    const world = { ...w, backgroundAI: ev(fresh('strategist'), w).state };
    const qs = ['What are you watching?', 'What are you worried about?', "What's your current plan?", 'What would you do?', 'What have you simulated?', 'How does my plan differ from yours?', 'What happens if I ignore NSW?'];
    const bad = qs.filter(q => runGameIntelligenceCore(q, world, createGIConversationContext()).understanding.primary !== 'background_ai');
    if (bad.length) return `not routed: ${bad.join(' | ')}`;
    const g = runGameIntelligenceCore('Should I sell Gold?', world, createGIConversationContext());
    const why = runGameIntelligenceCore('What would you do?', world, createGIConversationContext());
    if (why.answer.buttons.some(b => b.kind !== 'do' && b.kind !== 'why' && b.kind !== 'ask')) return 'unexpected authority-bearing button';
    return g.understanding.primary !== 'background_ai' || 'ordinary question captured';
  });
  check('bg_ledger', 'Ledger: only meaningful intelligence events, nothing for skipped evaluations', () => {
    const w = STD(setRival(base(), 9000));
    const a = ev(fresh('advisor'), w);
    const first = backgroundLedgerEvents(createEmptyBackgroundAIState(), a.state, a.report);
    const b = ev(a.state, w);
    return (first.some(e => e.kind === 'bg_warning_surfaced') && backgroundLedgerEvents(a.state, b.state, b.report).length === 0) || `${first.map(e => e.kind)}`;
  });
  check('bg_contextual_metadata', 'Contextual Actions: Background AI adds metadata only — the canonical set, order and legality are unchanged', () => {
    const w = STD(setRival(base(), 9000));
    const s = ev(fresh('advisor'), w).state;
    const view = annotateContextualActionsWithBackground(w.actionSet!, s);
    if (view.ranked.map(c => `${c.id}:${c.legal}`).join(',') !== w.actionSet!.ranked.map(c => `${c.id}:${c.legal}`).join(',')) return 'order or legality changed';
    return view.ranked.some(c => typeof c.backgroundRank === 'number' && c.backgroundReason) || 'no metadata';
  });

  // Longitudinal scenario (Part 69)
  check('bg_longitudinal', 'Scenario: follow → pressure → override → Co-Pilot handoff → control return, with continuity throughout', () => {
    let w = withGi3(STD(setRival(setCash(base(), 6000), 1000)));
    let st = ev(fresh('strategist'), w).state;
    // Turn 1: calm — a liquidity move; the player follows it.
    if (!/sell/i.test(st.recommendedNextMove?.label || '')) return `T1 rec ${st.recommendedNextMove?.label}`;
    const summary1 = st.shadowPlan!.strategySummary;
    w = withGi3(STD(setRival(turnOf(setCash(base(), 7000), 8), 1000)), w.gi3);
    st = ev(noteBackgroundAdviceFollowed(st), w).state;
    if (st.shadowPlan!.strategySummary !== summary1) return 'T1 strategy drifted';
    // Turn 2: heavy NSW pressure.
    w = withGi3(STD(setRival(turnOf(setCash(base(), 7000), 9), 9000)), w.gi3);
    const t2 = ev(st, w);
    st = t2.state;
    const nsw = st.attentionQueue.find(i => i.subject.startsWith('NSW'));
    if (nsw?.importance !== 'critical') return `T2 attention ${nsw?.importance}`;
    if (st.recommendedNextMove?.targetId !== 'NSW') return `T2 rec ${st.recommendedNextMove?.label}`;
    if (!t2.report.surfaced || !['warning', 'critical'].includes(t2.report.surfaced.level)) return 'T2 no warning';
    // Turn 3: the player expands VIC anyway.
    const pre = evaluateBackgroundPreAction(st, w, { id: 'c_vic', label: 'Deposit $5,500 into VIC', actionType: 'deposit_region', costEstimate: 5500, targetId: 'VIC' });
    if (!pre.warn) return 'T3 no pre-action warning';
    st = recordBackgroundOverride(st, { turn: 9, recommended: st.recommendedNextMove!.label, chosen: 'Deposit $5,500 into VIC', chosenRegion: 'VIC' });
    w = { ...withGi3(STD(setRival(turnOf(setCash(base(), 1500), 9), 9000)), w.gi3), ledgerEvents: [{ id: 'lv', category: 'action', actorId: 'player', turn: 9, summary: 'Deposited $5,500 into VIC' }] };
    const t3 = ev(st, w);
    st = t3.state;
    if (!/cheapest way to stabilize New South Wales without abandoning it/.test(st.shadowPlan?.adaptation || '')) return `T3 ${st.shadowPlan?.adaptation}`;
    if (t3.report.surfaced?.cooldownKey === 'threat:bgt_region_NSW') return 'T3 nagged';
    if (!st.history.some(h => h.kind === 'divergence_acknowledged')) return 'T3 divergence not recorded';
    // Turn 4: the player hands the turn to Co-Pilot.
    st = markBackgroundHandoffDelivered(st, 'session-1', 10);
    const h = st.coPilotHandoffPackage!;
    if (h.focusRegion !== 'NSW' || !h.constraints.some(c => /debt/.test(c)) || !/Your strategy/.test(h.strategySummary)) return 'T4 handoff incomplete';
    // Turn 5: control returns; analysis resumes from the new state without a reset.
    st = recordBackgroundCoPilotReturn(st, ['Deposited $1,000 into NSW'], 11);
    w = withGi3(STD(setRival(turnOf(setCash(base(), 900), 11), 9000)), w.gi3);
    const t5 = ev(st, w).state;
    return (t5.shadowPlan !== null && t5.overrides.length >= 1 && t5.history.some(x => x.kind === 'copilot_return') && t5.lastEvaluationTurn === 11) || 'T5 continuity lost';
  });
  return results;
}

