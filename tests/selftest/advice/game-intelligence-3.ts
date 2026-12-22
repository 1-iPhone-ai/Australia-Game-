// <imports> written by `npm run imports`: do not edit this block
import { rankContextualRecommendations } from '../../../src/game/assistants/guardian';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createGIConversationContext, type GIConversationContext, type GIWorld, parseGILanguage, runGameIntelligenceCore } from '../../../src/game/advice/game-intelligence-2';
import { evaluateTeamOperatingSystem } from '../../../src/game/advice/team-intelligence';
import {
  activateGI3Strategy, buildGI3DivergenceAnswer, checkGI3Divergence, compileGI3StrategyIntent, controlGI3Strategy, createEmptyGI3StrategyState,
  detectGI3StrategyIntent, evaluateGI3Strategy, evaluateGI3StrategyRisk, gi3LedgerEvents, gi3RankingContext, type GI3StrategyContract,
  gi3StrategySignature, gi3TeamIntentForPhase, observeGI3PlayerActions, projectGI3CurrentObjective, sanitizeGI3StrategyState, simulateGI3Alternative,
} from '../../../src/game/advice/game-intelligence-3';
import { createGIFixtureWorld } from './game-intelligence-2';
import { createTeamGIFixtureWorld, createTeamOSFixtureInputs } from './team-intelligence';
// </imports>
export function runGameIntelligence3SelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const solo = () => createGIFixtureWorld().world;
  const team = () => createTeamGIFixtureWorld();
  const MAIN = 'Protect NSW, reach $15K, then go Victoria. No loans.';
  const TEAM_MAIN = 'I want to win through regions. Keep NSW safe, get me above $15K without new loans, then go after Victoria. Riley can handle money while I defend.';
  const frameOf = (q: string, w: GIWorld, ctx?: GIConversationContext) => parseGILanguage(q, w, ctx || createGIConversationContext());
  const detect = (q: string, w: GIWorld = solo(), active: GI3StrategyContract | null = null) => detectGI3StrategyIntent(frameOf(q, w), w, createGIConversationContext(), active).kind;
  const compile = (q: string, w: GIWorld = solo(), base: GI3StrategyContract | null = null) => compileGI3StrategyIntent(frameOf(q, w), w, createGIConversationContext(), base);
  const live = (c: GI3StrategyContract) => c.goals.filter(g => g.status !== 'removed');
  const shape = (c: GI3StrategyContract) => live(c).map(g => `${g.type}:${g.regionId || g.amount || g.count || ''}`).join(' > ');
  const activate = (c: GI3StrategyContract, w: GIWorld) => evaluateGI3Strategy(activateGI3Strategy(createEmptyGI3StrategyState(), c, w.turn, 'test'), w).state;
  const withMoney = (w: GIWorld, money: number): GIWorld => ({ ...w, player: { ...w.player, money }, actors: w.actors.map(a => (a.relation === 'self' ? { ...a, money } : a)) });
  const withTurn = (w: GIWorld, turn: number): GIWorld => ({ ...w, turn });
  const loseRegion = (w: GIWorld, code: string): GIWorld => ({ ...w, regions: { ...w.regions, [code]: { ...w.regions[code], controlledByPlayer: false, controlledByRival: true, controllerId: 'ai', playerDeposit: 0 } } });
  const soloActive = () => { const w = solo(); return { w, st: activate(compile(MAIN, w).contract, w) }; };
  /** NSW out of the visible rival's reach (the fixture rival can otherwise afford to take it). */
  const secureNsw = (w: GIWorld): GIWorld => ({ ...w, regions: { ...w.regions, NSW: { ...w.regions.NSW, rivalCostToControl: 50000 } } });
  /** Key-order-independent comparison (JSON drops undefined fields the same way on both sides). */
  const canon = (v: unknown): string => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x));

  // Detection — persistent strategy vs ordinary question
  check('gi3_detect_strategy', 'Detection: a multi-goal plan is a strategy', () => {
    const k = detect(MAIN);
    return k === 'create' || `got ${k}`;
  });
  check('gi3_detect_question', 'Detection: ordinary questions never create a strategy ("Should I sell Gold?")', () => {
    const bad = ['Should I sell Gold?', 'Can I afford Victoria?', 'What should I do next?', 'Is NSW safe?'].filter(q => detect(q) === 'create');
    return !bad.length || `created for: ${bad.join(' | ')}`;
  });
  check('gi3_detect_tactical', 'Detection: a tactical sequence stays tactical (no strategy)', () => {
    const k = detect('sell gold then put $3K into NSW');
    return k === 'none' || `got ${k}`;
  });
  check('gi3_detect_needs_active', 'Detection: status/control only exist with an active strategy', () => {
    const w = solo();
    const a = detect('How are we doing?', w, null);
    const b = detect('Pause the plan', w, null);
    const { st } = soloActive();
    const c = detect('How are we doing?', w, st.active);
    const d = detect('Pause the plan', w, st.active);
    return (a !== 'status' && b !== 'control' && c === 'status' && d === 'control') || JSON.stringify({ a, b, c, d });
  });

  // Compilation
  check('gi3_compile_contract', 'Compilation: goals, order, dependencies, constraints from GI 2.1 frames', () => {
    const c = compile(MAIN).contract;
    const s = shape(c);
    if (s !== 'protect_region:NSW > reach_cash:15000 > control_region:VIC') return s;
    if (c.constraints.loanPolicy === 'allowed') return `loan ${c.constraints.loanPolicy}`;
    const g = live(c);
    if (!g[2].dependsOn.includes(g[1].id)) return `deps ${JSON.stringify(g.map(x => x.dependsOn))}`;
    return (c.status === 'draft' && c.primaryGoalId === g[0].id && c.scope === 'personal') || `${c.status} ${c.primaryGoalId} ${c.scope}`;
  });
  check('gi3_compile_paraphrase', 'Paraphrase: different wordings compile to the same strategy', () => {
    const base = shape(compile(MAIN).contract);
    const variants = [
      "okay basically dont let nsw fall, i need like 15k first and then prob vic, no loans tho",
      'Keep NSW safe, get me above $15K without new loans, then go after Victoria.',
      'Defend NSW, build to $15K with no loans, after that take Victoria.'
    ];
    const diff = variants.map(v => [v, shape(compile(v).contract)]).filter(([, s]) => s !== base);
    return !diff.length || diff.map(([v, s]) => `${v} => ${s}`).join(' | ');
  });
  check('gi3_compile_negation', "Negation: \"don't stop protecting NSW\" protects; \"don't go after Victoria\" never targets it", () => {
    const a = compile("Don't stop protecting NSW, and reach $15K").contract;
    const b = compile("Reach $15K and protect NSW. Don't go after Victoria.").contract;
    if (!live(a).some(g => g.type === 'protect_region' && g.regionId === 'NSW')) return `a: ${shape(a)}`;
    if (live(b).some(g => g.type === 'control_region' && g.regionId === 'VIC')) return `b: ${shape(b)}`;
    return true;
  });
  check('gi3_repair_amount', 'Repair: "Make that $20K" changes only the cash target', () => {
    const { w, st } = soloActive();
    const r = compile('Make that $20K', w, st.active);
    const before = live(st.active!).map(g => g.type === 'reach_cash' ? 'cash' : `${g.type}:${g.regionId}`).join(',');
    const after = live(r.contract).map(g => g.type === 'reach_cash' ? 'cash' : `${g.type}:${g.regionId}`).join(',');
    const cash = live(r.contract).find(g => g.type === 'reach_cash');
    return (cash?.amount === 20000 && before === after && r.contract.constraints.loanPolicy === st.active!.constraints.loanPolicy) || `${cash?.amount} ${before} vs ${after}`;
  });
  check('gi3_repair_region', 'Repair: "Actually Queensland instead of Victoria" replaces only the future target', () => {
    const { w, st } = soloActive();
    const s = shape(compile('Actually Queensland instead of Victoria', w, st.active).contract);
    return s === 'protect_region:NSW > reach_cash:15000 > control_region:QLD' || s;
  });
  check('gi3_repair_constraints', 'Repair: reserve and loan edits change only those fields', () => {
    const { w, st } = soloActive();
    const a = compile('Keep $10K instead', w, st.active).contract;
    const b = compile('Remove the loan restriction', w, st.active).contract;
    if (a.constraints.minimumCashReserve !== 10000 || shape(a) !== shape(st.active!)) return `reserve ${a.constraints.minimumCashReserve} ${shape(a)}`;
    return (b.constraints.loanPolicy === 'allowed' && shape(b) === shape(st.active!)) || `loan ${b.constraints.loanPolicy} ${shape(b)}`;
  });
  check('gi3_preview_apply', 'Preview/apply: GI previews a draft; nothing is active until Activate', () => {
    const w = solo();
    const r = runGameIntelligenceCore(MAIN, w, createGIConversationContext());
    if (r.understanding.primary !== 'strategy_preview') return `primary ${r.understanding.primary}`;
    if (!r.context.pendingGI3Draft || w.gi3) return 'draft missing or world mutated';
    const kinds = r.answer.buttons.map(b => b.kind);
    if (!kinds.includes('gi3_activate') || !kinds.includes('gi3_cancel') || kinds.includes('do')) return kinds.join(',');
    const st = activateGI3Strategy(createEmptyGI3StrategyState(), r.context.pendingGI3Draft.contract, w.turn, 'Activate');
    return st.active?.status === 'active' || `status ${st.active?.status}`;
  });

  // Progress, phases, replanning
  check('gi3_progress_canonical', 'Progress: comes only from canonical state (cash milestone = live money)', () => {
    const { w, st } = soloActive();
    const cashGoal = live(st.active!).find(g => g.type === 'reach_cash')!;
    const p1 = st.progress!.goalProgress[cashGoal.id].progress;
    const st2 = evaluateGI3Strategy(st, withMoney(w, 12000)).state;
    const p2 = st2.progress!.goalProgress[cashGoal.id].progress;
    return (st.progress!.resourceStatus.cash === w.player.money && p2 > p1) || `cash ${st.progress!.resourceStatus.cash} p ${p1}→${p2}`;
  });
  check('gi3_phase_transition', 'Phases: reaching the cash goal advances to the Victoria phase with an event', () => {
    const w = secureNsw(solo());
    const st = activate(compile(MAIN, w).contract, w);
    const s1 = evaluateGI3Strategy(st, withTurn(withMoney(w, 16000), w.turn + 2)).state;
    const g = live(s1.active!)[s1.progress!.phaseIndex];
    return (g?.type === 'control_region' && g.regionId === 'VIC' && s1.events.some(e => e.kind === 'phase_changed')) || `phase ${s1.progress!.phaseIndex} ${g?.label} events ${s1.events.map(e => e.kind).join(',')}`;
  });
  check('gi3_replan_region_lost', 'Replan: losing a protected region triggers one revision (retake first)', () => {
    const { w, st } = soloActive();
    const e = evaluateGI3Strategy(st, withTurn(loseRegion(w, 'NSW'), w.turn + 1));
    if (!e.replan.replan) return `no replan: ${e.replan.reason}`;
    const c = e.state.active!;
    const first = live(c)[0];
    return (c.revision === st.active!.revision + 1 && first.regionId === 'NSW' && e.state.events.some(x => x.kind === 'region_lost')) || `rev ${c.revision} first ${first.label}`;
  });
  check('gi3_no_thrash', 'No thrashing: re-evaluating the same state is stable; cooldown blocks immediate replans', () => {
    const { w, st } = soloActive();
    let s = st;
    const sigs = new Set<string>();
    for (let i = 0; i < 5; i++) { s = evaluateGI3Strategy(s, w).state; sigs.add(gi3StrategySignature(s)); }
    if (sigs.size !== 1 || s.active!.revision !== st.active!.revision) return `sigs ${sigs.size} rev ${s.active!.revision}`;
    const lost = loseRegion(w, 'NSW');
    const a = evaluateGI3Strategy(s, withTurn(lost, w.turn + 1)).state;
    const b = evaluateGI3Strategy(a, withTurn(w, w.turn + 1)).state;
    const c = evaluateGI3Strategy(b, withTurn(lost, w.turn + 1)).state;
    return (c.active!.revision - a.active!.revision <= 0) || `revisions ${st.active!.revision}→${a.active!.revision}→${c.active!.revision}`;
  });
  check('gi3_runtime_loop_safe', 'Persistence: evaluate → commit → re-render settles (no dispatch loop)', () => {
    const { w } = soloActive();
    let stored = activateGI3Strategy(createEmptyGI3StrategyState(), compile(MAIN, w).contract, w.turn, 'x');
    let commits = 0;
    for (let i = 0; i < 8; i++) {
      const next = evaluateGI3Strategy(stored, w).state;
      if (gi3StrategySignature(next) === gi3StrategySignature(stored)) break;
      stored = next; commits += 1;
    }
    return commits <= 2 || `${commits} commits`;
  });

  // Divergence / drift
  check('gi3_divergence', 'Divergence: a loan under a no-loan strategy is flagged (never blocked); a sale is not', () => {
    const { st } = soloActive();
    const loan = checkGI3Divergence(st, { actionType: 'take_loan', cost: 0 }, 6000);
    const sale = checkGI3Divergence(st, { actionType: 'sell', cost: 0 }, 6000);
    const ans = buildGI3DivergenceAnswer(loan, { id: 'c_loan', label: 'Take Commercial Loan' }, st);
    const kinds = ans.buttons.map(b => b.kind);
    return (loan.conflict && !sale.conflict && kinds.includes('gi3_continue_action') && kinds.includes('gi3_cancel') && ans.buttons.some(b => b.label === 'Modify Strategy')) || `${loan.conflict} ${sale.conflict} ${kinds.join(',')}`;
  });
  check('gi3_drift', 'Drift: repeated off-plan actions raise one notice and never rewrite the strategy', () => {
    const { st } = soloActive();
    const acts = [1, 2, 3, 4, 5, 6].map(i => ({ id: `ev${i}`, turn: 7 + (i > 3 ? 1 : 0), summary: 'Invested in infrastructure project', eventType: 'invest_infrastructure' }));
    const s = observeGI3PlayerActions(st, acts);
    const again = observeGI3PlayerActions(s, [{ id: 'ev7', turn: 9, summary: 'Invested in infrastructure project' }]);
    return (s.notices.filter(n => n.kind === 'drift').length === 1 && again.notices.filter(n => n.kind === 'drift').length === 1 && JSON.stringify(s.active) === JSON.stringify(st.active)) || JSON.stringify(s.notices);
  });

  // Team Mode
  check('gi3_team_bridge', 'Team bridge: the team subset compiles into the ONE Team Strategy Contract', () => {
    const w = team();
    const c = compile(TEAM_MAIN, w).contract;
    if (c.scope === 'personal') return `scope ${c.scope}`;
    const intent = gi3TeamIntentForPhase(c, 0);
    if (!intent) return 'no team intent';
    if (intent.responsibilities.some(r => r.regionId === 'VIC')) return 'future VIC leaked into the current team phase';
    if (!intent.responsibilities.some(r => r.actorId === 'mate' && r.focus === 'economy')) return JSON.stringify(intent.responsibilities);
    const mine = compile('Keep NSW safe and reach $15K. My teammate can handle money while I defend.', w).contract;
    if (!mine.responsibilities.some(r => r.actorId === 'mate' && r.focus === 'economy')) return `"my teammate" → ${JSON.stringify(mine.responsibilities)}`;
    // Live start: NSW not yet held (compiles to "expand into NSW") and the player stands in QLD.
    const away: GIWorld = { ...w, player: { ...w.player, location: 'QLD', locationName: 'Queensland' }, regions: { ...w.regions, NSW: { ...w.regions.NSW, controlledByPlayer: false, controllerId: null } } };
    const defend = compile('Keep NSW safe and reach $15K. My teammate can handle money while I defend.', away).contract;
    if (!defend.responsibilities.some(r => r.actorId === 'player' && r.regionId === 'NSW')) return `"I defend" → ${JSON.stringify(defend.responsibilities)}`;
    const ins = createTeamOSFixtureInputs();
    const tev = evaluateTeamOperatingSystem(w.team!.state, ins, intent);
    return (tev.state.contract?.source === 'player_command' && Boolean(tev.state.contract?.taskGraph.length)) || `team contract ${tev.state.contract?.source}`;
  });
  check('gi3_team_feedback', 'Team feedback: Team OS responsibilities and cash feed GI3 progress', () => {
    const w = team();
    const st = activate(compile(TEAM_MAIN, w).contract, w);
    const p = st.progress!;
    return (p.resourceStatus.cashSource === 'team' && p.responsibilityStatus.some(r => r.actorId === 'mate')) || JSON.stringify({ src: p.resourceStatus.cashSource, resp: p.responsibilityStatus });
  });
  check('gi3_solo', 'Solo: personal scope, no team subset, player cash', () => {
    const { st } = soloActive();
    return (st.active!.scope === 'personal' && gi3TeamIntentForPhase(st.active!, 0) === null && st.progress!.resourceStatus.cashSource === 'player') || `${st.active!.scope}`;
  });

  // What-If
  check('gi3_whatif_isolated', 'What-If: isolated comparison, adoption only by explicit Activate', () => {
    const { w, st } = soloActive();
    const before = JSON.stringify(st);
    const alt = compile('Actually VIC first', w, st.active).contract;
    const r = simulateGI3Alternative(st, w, alt);
    return (JSON.stringify(st) === before && r.metrics.length >= 3 && Boolean(r.verdict)) || 'live strategy mutated or empty comparison';
  });

  // Controls, projection, ledger
  check('gi3_controls', 'Controls: pause / resume / lock / abandon', () => {
    const { st } = soloActive();
    const p = controlGI3Strategy(st, 'pause', 8).state;
    const r = controlGI3Strategy(p, 'resume', 8).state;
    const l = controlGI3Strategy(r, 'lock', 8).state;
    const a = controlGI3Strategy(l, 'abandon', 9).state;
    return (p.active!.status === 'paused' && r.active!.status === 'active' && l.active!.locks.primaryGoal && a.active === null && a.history.some(h => h.status === 'abandoned')) || 'lifecycle mismatch';
  });
  check('gi3_objective_projection', 'Current Objective: the active phase is projected; a paused strategy is not', () => {
    const { st } = soloActive();
    const o = projectGI3CurrentObjective(st);
    const paused = projectGI3CurrentObjective(controlGI3Strategy(st, 'pause', 8).state);
    return (o?.title === live(st.active!)[st.progress!.phaseIndex].label && paused === null) || `${o?.title}`;
  });
  check('gi3_ledger', 'Ledger: activation is recorded once; unchanged evaluation adds nothing', () => {
    const { w, st } = soloActive();
    const act = gi3LedgerEvents(createEmptyGI3StrategyState(), st);
    const same = gi3LedgerEvents(st, evaluateGI3Strategy(st, w).state);
    return (act.filter(e => e.kind === 'strategy_activated').length === 1 && same.length === 0) || `${act.map(e => e.kind)} / ${same.map(e => e.kind)}`;
  });

  // Save / load / replay
  check('gi3_save_load', 'Save/load: round-trip is lossless; old or corrupt saves load as an empty state', () => {
    const { st } = soloActive();
    const rt = sanitizeGI3StrategyState(JSON.parse(JSON.stringify(st)));
    if (gi3StrategySignature(rt) !== gi3StrategySignature(st) || canon(rt) !== canon(st)) return 'round-trip changed the strategy';
    const legacy = sanitizeGI3StrategyState(undefined);
    const junk = sanitizeGI3StrategyState({ active: { id: 5, goals: 'x' }, events: 'nope' });
    return (legacy.active === null && junk.active === null && junk.events.length === 0) || 'bad input survived';
  });
  check('gi3_replay_determinism', 'Replay: identical inputs give identical strategy state; Guardian stays silent in replays', () => {
    const w = solo();
    const a = JSON.stringify(activate(compile(MAIN, w).contract, w));
    const b = JSON.stringify(activate(compile(MAIN, w).contract, w));
    const st = JSON.parse(a);
    const ctx: any = { gameState: { gi3Strategy: st }, actorId: 'player', actionType: 'take_loan', actionPayload: { amount: 1000 }, currentCash: 6000, turn: 7, isReplay: true };
    return (a === b && evaluateGI3StrategyRisk(ctx).length === 0 && evaluateGI3StrategyRisk({ ...ctx, isReplay: false }).length === 1) || 'non-deterministic or replay leak';
  });

  // Authority
  check('gi3_authority', 'Authority: alignment only re-ranks legal actions; illegal stays excluded; Guardian only informs', () => {
    const { w, st } = soloActive();
    const ctx = gi3RankingContext(st, w.player.money)!;
    const cands = [
      { id: 'c_sell', actionType: 'sell', title: 'Sell Gold at market', utilityScore: 60, riskFactor: 10, apCost: 1, costEstimate: 0, isValid: true, expectedStateDelta: { cashDelta: 1000 } },
      { id: 'c_loan', actionType: 'take_loan', title: 'Take Commercial Loan', utilityScore: 70, riskFactor: 10, apCost: 1, costEstimate: 0, isValid: true, expectedStateDelta: { cashDelta: 1000 } },
      { id: 'c_bad', actionType: 'buy_equipment', title: 'Illegal', utilityScore: 99, riskFactor: 0, apCost: 1, costEstimate: 0, isValid: false }
    ];
    const plain = rankContextualRecommendations(cands, null, { apRemaining: 3, cash: 6000, limit: 5 });
    const ranked = rankContextualRecommendations(cands, null, { apRemaining: 3, cash: 6000, limit: 5, strategy: ctx });
    if (ranked.some(r => r.id === 'c_bad')) return 'illegal candidate ranked';
    if (plain[0].id !== 'c_loan' || ranked[0].id !== 'c_sell') return `order ${plain.map(r => r.id)} → ${ranked.map(r => r.id)}`;
    if (ranked.find(r => r.id === 'c_loan')?.strategyAlignment?.label !== 'conflict') return 'loan not marked as a strategy conflict';
    const risks = evaluateGI3StrategyRisk({ gameState: { gi3Strategy: st }, actorId: 'player', actionType: 'take_loan', actionPayload: {}, currentCash: 6000, turn: 7, isReplay: false } as any);
    return risks.every(r => r.severity === 'caution' || r.severity === 'informational') || 'Guardian escalated beyond information';
  });
  check('gi3_conversation', 'GI conversation: status answers against the active strategy; ordinary questions stay ordinary', () => {
    const { w, st } = soloActive();
    const world = { ...w, gi3: st };
    const s = runGameIntelligenceCore('How are we doing?', world, createGIConversationContext());
    const g = runGameIntelligenceCore('Should I sell Gold?', world, createGIConversationContext());
    if (s.understanding.primary !== 'strategy_status') return `status → ${s.understanding.primary}`;
    if (!/phase/i.test(s.answer.lines.join(' '))) return 'status answer has no phase';
    return !String(g.understanding.primary).startsWith('strategy') || `sell → ${g.understanding.primary}`;
  });
  return results;
}

