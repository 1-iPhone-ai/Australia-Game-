// <imports> written by `npm run imports`: do not edit this block
import { REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { type ContextualActionSet, type GameIntelligenceAnswer, type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createGIConversationContext, type GIWorld, parseGILanguage, runGameIntelligenceCore } from '../../../src/game/advice/game-intelligence-2';
import { evaluateTeamOperatingSystem } from '../../../src/game/advice/team-intelligence';
import { compileGI3StrategyIntent, createEmptyGI3StrategyState, type GI3StrategyState } from '../../../src/game/advice/game-intelligence-3';
import {
  annotateContextualActionsWithWorld, backgroundWorldReactionInputs, buildStrategicSnapshot, buildWorldReactionDebrief, createEmptyWorldReactionState,
  deriveStrategicConditions, detectStrategicConsequences, explainWorldConsequence, gi3ConsiderWorldReaction, personalizeWorldText,
  previewStrategicConsequences, processWorldReactions, rehydrateWorldReactionState, releaseDeferredReactions, sanitizeWorldReactionState,
  type StrategicWorldEvent, summarizeWorldChanges, SWR_BUDGETS, SWR_SIG_RANK, type SWRActionRef, type SWRInputs, type SWRTargetSystem,
  updateStrategicWindows, updateWorldSignals, worldMarketPressure, type WorldReactionIntent, type WorldReactionState, worldReactionTeamTriggers,
} from '../../../src/game/world/world-reactions';
import { createGIFixtureWorld } from '../advice/game-intelligence-2';
import { createTeamOSFixtureInputs } from '../advice/team-intelligence';
// </imports>
export function createSWRFixtureInputs(o: Partial<SWRInputs> = {}): SWRInputs {
  const regions = Object.keys(REGIONS).map(code => ({ code, name: REGIONS[code]?.name || code, controller: code === 'NSW' || code === 'VIC' ? 'player' : code === 'SA' ? 'ai' : null, deposits: code === 'NSW' ? { player: 8000, ai: 6500 } : code === 'VIC' ? { player: 5000 } : code === 'SA' ? { ai: 4000 } : {} as Record<string, number> }));
  return {
    turn: 12, day: 6, totalDays: 30, fogOfWar: false,
    actors: [
      { id: 'player', name: 'Robin', teamId: 'team_player', isHuman: true, money: 34000, debt: 0, inRecovery: false, inventory: { Gold: 6 } },
      { id: 'ai', name: 'Riley', teamId: 'team_opponent', isHuman: false, money: 15000, debt: 0, inRecovery: false, inventory: {} }
    ],
    regions, ownerNames: { player: 'Robin', ai: 'Riley', team_player: 'Your team', team_opponent: 'Rival team' }, ownerTeams: { player: 'team_player', ai: 'team_opponent', team_player: 'team_player', team_opponent: 'team_opponent' },
    prices: { Gold: 500, Timber: 100, 'Iron Ore': 120, Coal: 90 }, basePrices: { Gold: 500, Timber: 100, 'Iron Ore': 120, Coal: 90 },
    projects: [{ id: 'rail', title: 'Rail Link', regionId: 'QLD', status: 'planned', progress: 0 }],
    contracts: [{ id: 'c1', title: 'Logistics Contract', regionId: 'NSW', status: 'active', rewardMoney: 12000, turnsRemaining: 3, assignedActorId: 'player' }],
    teams: [{ teamId: 'team_player', name: 'Your team', freeCash: 34000, reserve: 5000, blockedTasks: 0 }],
    gi3: { actorId: 'player', phaseIndex: 0, phaseLabel: 'Protect NSW', cashTarget: 15000, protectRegions: ['NSW'], futureRegions: ['VIC'], goals: [{ id: 'g1', label: 'Protect NSW', status: 'active', regionId: 'NSW' }, { id: 'g2', label: 'Reach $15K', status: 'pending', regionId: null }, { id: 'g3', label: 'Expand into VIC', status: 'pending', regionId: 'VIC' }] },
    deals: [], stability: { national: 75, regional: {} }, crises: [{ id: 'drought', name: 'Drought', status: 'inactive', stageIndex: 0 }], win: { metric: 'regions', target: 5, byOwner: { player: 2, ai: 1 } },
    ...o
  };
}


export function runStrategicWorldReactionSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const canon = (v: unknown) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x));
  const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
  const seed = (i: SWRInputs, st: WorldReactionState = createEmptyWorldReactionState()): WorldReactionState => ({ ...st, bands: detectStrategicConsequences(null, buildStrategicSnapshot(i), st).bands });
  type Handlers = Partial<Record<SWRTargetSystem, (i: WorldReactionIntent, e: StrategicWorldEvent) => void>>;
  const step = (state: WorldReactionState, prevI: SWRInputs, nextI: SWRInputs, handlers?: Handlers, action?: SWRActionRef) => {
    const det = detectStrategicConsequences(buildStrategicSnapshot(prevI), buildStrategicSnapshot(nextI), state, { action: action || null });
    const out = processWorldReactions({ ...state, bands: det.bands }, det.events, nextI, { handlers });
    let st = updateStrategicWindows(out.state, nextI, out.events);
    st = updateWorldSignals(st, nextI, out.events);
    return { state: st, det, out };
  };
  const mut = (i: SWRInputs, f: (x: SWRInputs) => void) => { const n = clone(i); f(n); return n; };
  const cash = (i: SWRInputs, id: string, v: number) => { i.actors.find(a => a.id === id)!.money = v; };
  const dep = (i: SWRInputs, code: string, key: string, v: number) => { const r = i.regions.find(x => x.code === code)!; r.deposits[key] = v; const top = Object.entries(r.deposits).sort((a, b) => b[1] - a[1])[0]; if (!r.controller || (top && top[1] > (r.deposits[r.controller] || 0))) r.controller = top[0]; };
  const base = createSWRFixtureInputs();

  check('swr_small_change_ignored', 'Small change: +$50 cash emits no world event', () => {
    const r = step(seed(base), base, mut(base, x => cash(x, 'player', 34050)));
    return (r.det.events.length === 0 && r.out.delivered.length === 0) || canon(r.det.events.map(e => e.kind));
  });
  check('swr_cash_threshold', 'Cash threshold: $14K → $16K crosses the $15K GI3 milestone → GI3 refresh, nothing unrelated', () => {
    const a = mut(base, x => { cash(x, 'player', 14000); x.teams[0].freeCash = 14000; });
    const r = step(seed(a), a, mut(a, x => { cash(x, 'player', 16000); x.teams[0].freeCash = 16000; }));
    const ev = r.det.events.find(e => e.kind === 'cash_threshold_crossed');
    const systems = r.out.delivered.concat(r.out.deferred).map(i => i.targetSystem);
    return (ev && ev.significance === 'meaningful' && systems.includes('gi3') && !systems.includes('market') && !systems.includes('crisis') && ev.visibility === 'actor_only') || canon({ ev: r.det.events.map(e => [e.kind, e.significance]), systems });
  });
  check('swr_region_reinforcement', 'Region reinforcement: NSW much harder to contest → rival, Background AI and GI3 notified', () => {
    const next = mut(base, x => { dep(x, 'NSW', 'player', 28000); cash(x, 'player', 14000); });
    const r = step(seed(base), base, next);
    const ev = r.det.events.find(e => e.kind === 'region_reinforced' && e.subjectId === 'NSW');
    const targets = r.out.delivered.map(i => `${i.targetSystem}:${i.targetActorId || i.targetTeamId || ''}`);
    return (ev && SWR_SIG_RANK[ev.significance] >= 3 && ev.evidence.some(x => /cost for Riley to contest/.test(x)) && targets.includes('rival_strategy:ai') && targets.includes('background_ai:player') && targets.some(t => t.startsWith('gi3:'))) || canon({ ev: r.det.events.map(e => [e.kind, e.significance]), targets });
  });
  check('swr_rival_boundary', 'Rival boundary: the router only REQUESTS re-evaluation — no target/state is set by it', () => {
    const next = mut(base, x => dep(x, 'NSW', 'player', 28000));
    const frozen = canon(next);
    const got: WorldReactionIntent[] = [];
    const r = step(seed(base), base, next, { rival_strategy: i => { got.push(i); } });
    const reassess = r.out.events.find(e => e.kind === 'rival_target_reassessed');
    return (got.length > 0 && got.every(i => i.requestedEvaluation === 'reconsider_region_target') && canon(next) === frozen && reassess?.claimKind === 'inference' && !('targetRegion' in (next.actors[1] as any))) || canon({ got: got.map(i => i.requestedEvaluation), reassess: reassess?.claimKind });
  });
  check('swr_team_os_boundary', 'Team OS boundary: a safer region becomes a replan TRIGGER; Team OS (not the router) decides', () => {
    const next = mut(base, x => dep(x, 'NSW', 'player', 28000));
    const r = step(seed(base), base, next);
    const triggers = worldReactionTeamTriggers(r.state, 'team_player', 12);
    const inputs = createTeamOSFixtureInputs();
    const first = evaluateTeamOperatingSystem(null, inputs).state;
    const withTriggers = evaluateTeamOperatingSystem(first, { ...inputs, turn: inputs.turn + 3, worldReactionTriggers: triggers });
    const again = evaluateTeamOperatingSystem(withTriggers.state, { ...inputs, turn: inputs.turn + 3, worldReactionTriggers: triggers });
    return (triggers.length > 0 && triggers.every(t => t.severity <= 4) && r.out.delivered.some(i => i.targetSystem === 'team_os' && i.requestedEvaluation === 'reassess_task_priority') && withTriggers.state.revisions.some(rv => /World change/.test(rv.trigger)) && again.state.revisions.length === withTriggers.state.revisions.length) || canon({ triggers, rev: withTriggers.state.revisions.map(x => x.trigger) });
  });
  const pact = (exp: number, status = 'active') => ({ id: 'd1', participants: ['player', 'ai'], status, expirationTurn: exp, regions: ['NSW'], restrictedActors: { ai: ['NSW'] }, visibility: 'participants' as const, violatedBy: null, summary: 'NSW ceasefire with Riley' });
  check('swr_diplomatic_window', 'Diplomatic window: a ceasefire opens a safety window and reaches GI3 + Background AI the same turn', () => {
    const r = step(seed(base), base, mut(base, x => { x.deals = [pact(15)]; }));
    const ev = r.det.events.find(e => e.kind === 'diplomatic_pact_started');
    const win = r.state.windows.find(w => w.type === 'diplomatic_safety' && w.subject === 'NSW' && w.status === 'open');
    const imm = r.out.delivered.map(i => i.targetSystem);
    return (ev && win && win.expiresTurn === 15 && imm.includes('gi3') && imm.includes('background_ai') && ev.observers.includes('ai') && ev.observers.includes('player')) || canon({ ev: ev?.kind, win, imm });
  });
  check('swr_pact_expiry', 'Pact expiry: expiring → ended; the temporary window stops being open', () => {
    let st = seed(base, createEmptyWorldReactionState());
    const a = mut(base, x => { x.deals = [pact(14)]; });
    st = step(st, base, a).state;
    const b = mut(a, x => { x.turn = 13; });
    const r1 = step(st, a, b);
    const c = mut(b, x => { x.turn = 15; x.deals = [pact(14, 'completed')]; });
    const r2 = step(r1.state, b, c);
    const win = r2.state.windows.find(w => w.type === 'diplomatic_safety');
    return (r1.det.events.some(e => e.kind === 'diplomatic_pact_expiring') && r2.det.events.some(e => e.kind === 'diplomatic_pact_ended') && (!win || win.status !== 'open')) || canon({ r1: r1.det.events.map(e => e.kind), r2: r2.det.events.map(e => e.kind), win });
  });
  check('swr_contract', 'Contract: completion → liquidity improves (caused by it) → team resources unblock (Team OS refresh)', () => {
    const a = mut(base, x => { cash(x, 'player', 4000); x.teams[0].freeCash = 4000; });
    const b = mut(a, x => { cash(x, 'player', 16000); x.teams[0].freeCash = 16000; x.contracts[0].status = 'completed'; });
    const r = step(seed(a), a, b);
    const done = r.det.events.find(e => e.kind === 'contract_completed');
    const liq = r.det.events.find(e => e.kind === 'liquidity_improved' || e.kind === 'cash_threshold_crossed');
    const surplus = r.det.events.find(e => e.kind === 'team_resource_surplus');
    return (done && liq && liq.causedByEventId === done.id && surplus && r.out.delivered.some(i => i.targetSystem === 'team_os')) || canon(r.det.events.map(e => [e.kind, e.causedByEventId]));
  });
  check('swr_crisis', 'Crisis: escalation notifies relevant systems (market deferred to day end) and never creates another crisis', () => {
    const r = step(seed(base), base, mut(base, x => { x.crises[0].status = 'active'; }));
    const ev = r.det.events.find(e => e.kind === 'crisis_escalated');
    const rel = releaseDeferredReactions(r.state, 'day_end', 12);
    return (ev && !r.out.delivered.concat(r.out.deferred).some(i => i.targetSystem === 'crisis' && i.sourceEventId === ev.id) && r.out.deferred.some(i => i.targetSystem === 'market') && rel.released.some(i => i.targetSystem === 'market') && rel.state.deferred.every(d => d.targetSystem !== 'market')) || canon({ ev: ev?.kind, def: r.out.deferred.map(i => i.targetSystem) });
  });
  check('swr_fog', 'Fog of war: a hidden rival cash change is never shown to (or explained for) the player', () => {
    const a = mut(base, x => { x.fogOfWar = true; });
    const r = step(seed(a), a, mut(a, x => cash(x, 'ai', 300)));
    const ev = r.det.events.find(e => e.kind === 'liquidity_deteriorated' && e.actorId === 'ai');
    const shown = summarizeWorldChanges(r.state, 'player', 11, 10).some(e => e.actorId === 'ai' && e.kind.startsWith('liquidity'));
    return (ev && !ev.observers.includes('player') && !shown && explainWorldConsequence(ev.id, r.state, 'player') === null && !r.state.windows.some(w => w.type === 'rival_vulnerability') && !r.out.delivered.some(i => i.targetActorId === 'player' && i.sourceEventId === ev.id)) || canon({ ev: ev?.observers, shown });
  });
  check('swr_dedupe', 'Dedupe: a region that stays in the same band emits nothing on repeated evaluations', () => {
    let st = seed(base); let prev = base; let count = 0;
    [6600, 6700, 6800, 6900].forEach(v => { const n = mut(prev, x => dep(x, 'NSW', 'ai', v)); const r = step(st, prev, n); count += r.det.events.filter(e => e.subjectId === 'NSW').length; st = r.state; prev = n; });
    return count === 0 || `emitted ${count}`;
  });
  check('swr_hysteresis', 'Hysteresis: a margin wobbling around the threshold does not flip safe/risk', () => {
    const safe = mut(base, x => { dep(x, 'NSW', 'player', 12000); dep(x, 'NSW', 'ai', 8000); });
    let st = seed(safe); let prev = safe; const bands: string[] = [];
    [8600, 8400, 8600, 8400].forEach(v => { const n = mut(prev, x => dep(x, 'NSW', 'ai', v)); const r = step(st, prev, n); st = r.state; prev = n; bands.push(st.bands['region:NSW'].band); });
    return new Set(bands).size === 1 || canon(bands);
  });
  check('swr_cascade_depth', 'Cascade: hard depth and reaction budgets are respected', () => {
    const r = step(seed(base), base, mut(base, x => dep(x, 'NSW', 'player', 28000)));
    const root = r.det.events[0];
    const deep = { ...root, id: 'deep', reactionDepth: 5, dedupeKey: 'deep' };
    const tight = { ...SWR_BUDGETS, critical: { maxDepth: 3, maxReactions: 2, maxNewEvents: 1 }, major: { maxDepth: 3, maxReactions: 2, maxNewEvents: 1 } };
    const out = processWorldReactions(createEmptyWorldReactionState(), [root], base, { budgets: tight });
    const out2 = processWorldReactions(createEmptyWorldReactionState(), [deep], base);
    // State interpreters (Living Regions / Factions) are budget-exempt by design; reacting systems are capped.
    const reacting = (i: WorldReactionIntent) => i.targetSystem !== 'living_regions' && i.targetSystem !== 'factions';
    return (out.delivered.filter(reacting).length + out.deferred.filter(reacting).length <= 2 && out.suppressed.some(s => /budget/.test(s.reason)) && out2.delivered.length === 0 && out2.suppressed.some(s => /depth/.test(s.reason))) || canon({ d: out.delivered.length, s: out.suppressed.map(s => s.reason), s2: out2.suppressed.map(s => s.reason) });
  });
  check('swr_cycle', 'Cycles: an equivalent reaction in the same causal chain is suppressed', () => {
    const r = step(seed(base), base, mut(base, x => dep(x, 'NSW', 'player', 28000)));
    const root = r.det.events.find(e => e.kind === 'region_reinforced')!;
    const echo: StrategicWorldEvent = { ...root, id: 'echo', kind: 'region_became_contested', reactionDepth: 1, causedByEventId: root.id, dedupeKey: 'echo' };
    const out = processWorldReactions(createEmptyWorldReactionState(), [root, echo], base);
    return (out.state.diagnostics.cyclesBlocked > 0 && out.suppressed.some(s => /cycle/.test(s.reason))) || canon(out.suppressed.map(s => s.reason));
  });
  check('swr_same_turn', 'Same turn: signing a pact updates Background AI + GI3 immediately (no waiting for next turn)', () => {
    const seen: string[] = [];
    step(seed(base), base, mut(base, x => { x.deals = [pact(15)]; }), { background_ai: () => { seen.push('bg'); }, gi3: () => { seen.push('gi3'); } });
    return (seen.includes('bg') && seen.includes('gi3')) || canon(seen);
  });
  check('swr_replay', 'Replay: the same canonical state sequence reproduces the same event chain', () => {
    const seq = [base, mut(base, x => { dep(x, 'NSW', 'player', 28000); cash(x, 'player', 14000); }), mut(base, x => { dep(x, 'NSW', 'player', 28000); cash(x, 'player', 14000); dep(x, 'VIC', 'ai', 4500); x.turn = 13; cash(x, 'ai', 10500); })];
    const run = () => { let st = seed(seq[0]); const kinds: string[] = []; for (let i = 1; i < seq.length; i++) { const r = step(st, seq[i - 1], seq[i]); st = r.state; kinds.push(...r.out.events.map(e => `${e.id}:${e.kind}:${e.rootEventId}:${e.causedByEventId}`)); } return canon(kinds); };
    return run() === run() || 'differs';
  });
  check('swr_save_load', 'Save/load: an active window survives a round trip and is revalidated against the current world', () => {
    const a = mut(base, x => { x.deals = [pact(15)]; });
    const r = step(seed(base), base, a);
    const loaded = sanitizeWorldReactionState(JSON.parse(JSON.stringify(r.state)));
    const still = rehydrateWorldReactionState(loaded, a);
    const gone = rehydrateWorldReactionState(loaded, mut(a, x => { x.deals = []; }));
    const empty = sanitizeWorldReactionState(undefined);
    const junk = sanitizeWorldReactionState({ events: [null, 3, { id: 'x' }], windows: 'no' });
    return (still.windows.some(w => w.type === 'diplomatic_safety' && w.status === 'open') && !gone.windows.some(w => w.status === 'open' && w.type === 'diplomatic_safety') && empty.events.length === 0 && empty.windows.length === 0 && junk.events.length === 0) || canon({ still: still.windows.map(w => w.status), gone: gone.windows.map(w => w.status) });
  });
  check('swr_personal_grammar', 'Personalised text keeps subject-verb agreement ("You now control", "you are")', () => {
    const out = [personalizeWorldText('Player now controls Queensland.', 'Player'), personalizeWorldText('Player has fallen below $5,000 and Player is exposed.', 'Player'), personalizeWorldText("Riley is pressuring Player's VIC.", 'Player')];
    out.push(personalizeWorldText("Player's Team now controls Queensland.", 'Player', "Player's Team"));
    return canon(out) === canon(['You now control Queensland.', 'You have fallen below $5,000 and you are exposed.', 'Riley is pressuring your VIC.', 'Your team now controls Queensland.']) || canon(out);
  });
  check('swr_unchallenged_not_contested', 'A thin hold with no challenger is at risk, never "contested" (no false pressure condition)', () => {
    const i = createSWRFixtureInputs();
    const lone = { ...i, regions: i.regions.map(r => (r.code === 'QLD' ? { ...r, controller: 'player', deposits: { player: 1 } } : r)) };
    const st = seed(lone);
    return (st.bands['region:QLD']?.band === 'at_risk' && !deriveStrategicConditions(st, 'player').includes('QLD_PRESSURE_HIGH')) || canon(st.bands['region:QLD']);
  });
  check('swr_diag_roundtrip', 'LAB diagnostics survive sanitize (save/load and every persist)', () => {
    const st = createEmptyWorldReactionState();
    const back = sanitizeWorldReactionState(clone({ ...st, diagnostics: { ...st.diagnostics, detected: 4, routed: 7, evaluations: 3, lastChangedDomains: ['regions'] } }));
    return (back.diagnostics.detected === 4 && back.diagnostics.routed === 7 && back.diagnostics.evaluations === 3 && back.diagnostics.lastChangedDomains[0] === 'regions') || canon(back.diagnostics);
  });
  check('swr_ai_vs_ai', 'AI vs AI: one AI reinforcing makes the other AI re-evaluate — no human needed', () => {
    const i = createSWRFixtureInputs({ actors: [{ id: 'ai', name: 'Riley', teamId: 'team_a', isHuman: false, money: 20000, debt: 0, inRecovery: false }, { id: 'ai2', name: 'Jordan', teamId: 'team_b', isHuman: false, money: 20000, debt: 0, inRecovery: false }], ownerNames: { ai: 'Riley', ai2: 'Jordan' }, ownerTeams: { ai: 'team_a', ai2: 'team_b' }, gi3: null, teams: [], regions: Object.keys(REGIONS).map(code => ({ code, name: code, controller: code === 'NSW' ? 'ai' : null, deposits: (code === 'NSW' ? { ai: 5000, ai2: 4000 } : {}) as Record<string, number> })) });
    const r = step(seed(i), i, mut(i, x => dep(x, 'NSW', 'ai', 15000)));
    return (r.out.delivered.some(x => x.targetSystem === 'rival_strategy' && x.targetActorId === 'ai2') && !r.out.delivered.some(x => x.targetActorId === 'ai' && x.targetSystem === 'rival_strategy') && r.out.events.some(e => e.kind === 'rival_target_reassessed' && e.actorId === 'ai2')) || canon(r.out.delivered.map(x => `${x.targetSystem}:${x.targetActorId}`));
  });
  check('swr_no_anti_player', 'No anti-player director: a strong player triggers only re-evaluations, never bonuses or state changes', () => {
    const next = mut(base, x => { cash(x, 'player', 90000); dep(x, 'NSW', 'player', 40000); x.teams[0].freeCash = 90000; });
    const before = canon(next);
    const r = step(seed(base), base, next);
    const allowed = new Set(['reconsider_region_target', 'reassess_task_priority', 'refresh_progress', 'evaluate_replan', 'update_attention', 'reassess_leverage', 'contract_relevance', 'refresh_objective', 'relevance_update', 'record_pattern', 'demand_pressure', 'supply_pressure', 'volatility_pressure', 'stability_positive', 'stability_negative', 'crisis_context', 'event_context', 'update_region', 'regional_context', 'update_factions']);
    return (canon(next) === before && r.out.delivered.concat(r.out.deferred).every(i => allowed.has(i.requestedEvaluation)) && !r.out.events.some(e => /bonus|catch/.test(e.kind))) || canon(r.out.delivered.map(i => i.requestedEvaluation));
  });
  const chainRun = () => {
    let st = seed(base);
    const t12 = mut(base, x => { dep(x, 'NSW', 'player', 28000); cash(x, 'player', 14000); x.teams[0].freeCash = 14000; });
    const r1 = step(st, base, t12, undefined, { id: 'led_1', actorId: 'player', actionType: 'region_deposit', regionId: 'NSW', amount: 20000 });
    st = r1.state;
    const t13 = mut(t12, x => { x.turn = 13; dep(x, 'VIC', 'ai', 4500); cash(x, 'ai', 10500); });
    const r2 = step(st, t12, t13, undefined, { id: 'led_2', actorId: 'ai', actionType: 'region_deposit', regionId: 'VIC', amount: 4500 });
    return { r1, r2, state: r2.state, t13 };
  };
  check('swr_causal_explanation', 'Causal chain: reinforce NSW → Riley reconsiders → VIC pressure rises; the explanation reconstructs it', () => {
    const { r1, state } = chainRun();
    const vic = state.events.find(e => e.kind === 'rival_pressure_increased' && e.subjectId === 'VIC');
    const nsw = r1.out.events.find(e => e.kind === 'region_reinforced');
    const ex = vic ? explainWorldConsequence(vic.id, state, 'player') : null;
    return (vic && nsw && vic.rootEventId === nsw.rootEventId && vic.claimKind === 'inference' && ex && ex.chain.some(c => c.kind === 'region_reinforced') && /NSW|New South Wales/.test(ex.directCause?.text || '')) || canon({ vic: vic && [vic.causedByEventId, vic.rootEventId], nsw: nsw?.id, ex: ex?.directCause });
  });
  check('swr_gi3_replan', 'GI3: rising pressure on a future-phase region asks GI3 to evaluate; GI3 adds a notice, goals untouched', () => {
    const { state, r2 } = chainRun();
    const intent = r2.out.delivered.find(i => i.targetSystem === 'gi3' && i.requestedEvaluation === 'evaluate_replan');
    const f = createGIFixtureWorld();
    const ctx = createGIConversationContext();
    const contract = compileGI3StrategyIntent(parseGILanguage('Protect NSW, then reach $15K, then expand into VIC', f.world, ctx), f.world, ctx, null).contract;
    const gi3: GI3StrategyState = { ...createEmptyGI3StrategyState(), active: { ...contract, status: 'active' } };
    const ev = intent ? state.events.find(e => e.id === intent.sourceEventId)! : null;
    const next = intent && ev ? gi3ConsiderWorldReaction(gi3, intent, ev) : gi3;
    return (intent && next.notices.some(n => n.kind === 'recommend_change' && /VIC|Victoria/.test(n.text)) && canon(next.active!.goals) === canon(gi3.active!.goals)) || canon({ intents: r2.out.delivered.map(i => `${i.targetSystem}:${i.requestedEvaluation}`), notices: next.notices });
  });
  check('swr_market_signal', 'Markets: a started project produces a bounded, decaying demand SIGNAL — prices are never set here', () => {
    const r = step(seed(base), base, mut(base, x => { x.projects[0].status = 'in_progress'; x.projects[0].progress = 0.1; }));
    const p = worldMarketPressure(r.state);
    const later = updateWorldSignals(r.state, mut(base, x => { x.turn = 16; }), []);
    const p2 = worldMarketPressure(later);
    return (r.out.deferred.some(i => i.targetSystem === 'market' && i.timing === 'day_end') && Object.values(p).every(v => Math.abs(v) <= 0.06) && (p.Timber || 0) > 0 && (p2.Timber || 0) < (p.Timber || 0)) || canon({ p, p2 });
  });
  check('swr_signal_decay', 'Signals: regional pressure decays and disappears once its cause fades', () => {
    const { state } = chainRun();
    const sig = state.signals.find(s => s.kind === 'regional_competition_pressure' && s.subject === 'VIC');
    const later = updateWorldSignals(state, mut(createSWRFixtureInputs(), x => { x.turn = 22; }), []);
    return (sig && sig.value > 0 && !later.signals.some(s => s.key === sig.key)) || canon({ sig, later: later.signals });
  });
  check('swr_stability_input', 'Stability: a completed project routes a (deferred) positive stability input; Stability stays canonical', () => {
    const a = mut(base, x => { x.projects[0].status = 'in_progress'; x.projects[0].progress = 0.8; });
    const r = step(seed(a), a, mut(a, x => { x.projects[0].status = 'completed'; x.projects[0].progress = 1; }));
    return r.out.deferred.some(i => i.targetSystem === 'stability' && i.requestedEvaluation === 'stability_positive' && i.timing === 'turn_end') || canon(r.out.deferred.map(i => i.targetSystem));
  });
  check('swr_ai_memory_pattern', 'AI Memory: only a REPEATED reinforcement becomes a remembered pattern', () => {
    let st = seed(base);
    const a = mut(base, x => dep(x, 'NSW', 'player', 28000));
    const r1 = step(st, base, a); st = r1.state;
    const b = mut(a, x => { x.turn = 14; dep(x, 'NSW', 'player', 48000); });
    const r2 = step(st, a, b);
    return (!r1.out.delivered.some(i => i.targetSystem === 'ai_memory') && r2.out.delivered.some(i => i.targetSystem === 'ai_memory' && i.targetActorId === 'ai')) || canon({ r1: r1.out.suppressed.map(s => s.reason), r2: r2.out.delivered.map(i => i.targetSystem) });
  });
  const giWorld = (state: WorldReactionState, inputs: SWRInputs) => { const f = createGIFixtureWorld(); return { ...f.world, turn: inputs.turn, worldReaction: { state, viewerId: 'player', viewerTeamId: 'team_player', names: inputs.ownerNames, inputs } } as GIWorld; };
  check('swr_gi_routing', 'Game Intelligence: “What changed?”, “Why did Riley go to Victoria?”, “What did my NSW move change?” route here', () => {
    const { state, t13 } = chainRun();
    const w = giWorld(state, t13);
    const qs = ['What changed this turn?', 'Why did Riley go to Victoria?', 'What did my NSW investment change?', 'What windows do I have?'];
    const bad = qs.filter(q => runGameIntelligenceCore(q, w, createGIConversationContext()).understanding.primary !== 'world_reaction');
    const other = runGameIntelligenceCore('Should I sell Gold?', w, createGIConversationContext()).understanding.primary;
    return (!bad.length && other !== 'world_reaction') || `not routed: ${bad.join(' | ')} / other=${other}`;
  });
  check('swr_gi_answers', 'Answers: the Riley/Victoria chain and the NSW move’s consequences, with facts vs inferences separated', () => {
    const { state, t13 } = chainRun();
    const w = giWorld(state, t13);
    const why = runGameIntelligenceCore('Why did Riley suddenly move to Victoria?', w, createGIConversationContext()).answer;
    const mine = runGameIntelligenceCore('What did my NSW move change overall?', w, createGIConversationContext()).answer;
    const t = (a: GameIntelligenceAnswer) => (a.sections || []).flatMap(s => s.claims.map(c => `${c.kind}:${c.text}`)).join(' | ');
    const wt = t(why); const mt = t(mine);
    return (/NSW|New South Wales/.test(wt) && /Victoria|VIC/.test(wt) && /inference:/.test(wt) && /Directly|fact:/.test(mt) && /cash|milestone/i.test(mt) && /Victoria|VIC/.test(mt)) || `${wt.slice(0, 400)} ### ${mt.slice(0, 400)}`;
  });
  check('swr_preview', 'What-If: a bounded (depth 2) preview of ripple effects, labelled as projections, live history untouched', () => {
    const st = seed(base);
    const before = canon(st);
    const p = previewStrategicConsequences(base, { actorId: 'player', kind: 'deposit', regionId: 'NSW', amount: 20000 }, st);
    return (p.events.some(e => e.kind === 'region_reinforced') && p.events.filter(e => e.reactionDepth > 0).every(e => e.claimKind === 'projection') && p.events.every(e => e.reactionDepth <= 2) && canon(st) === before) || canon({ ev: p.events.map(e => [e.kind, e.reactionDepth, e.claimKind]) });
  });
  check('swr_what_changed_limit', 'What changed: only meaningful, observable changes — at most five, one per subject', () => {
    const { state } = chainRun();
    const list = summarizeWorldChanges(state, 'player', 12, 5);
    return (list.length > 0 && list.length <= 5 && list.every(e => SWR_SIG_RANK[e.significance] >= 2) && new Set(list.map(e => `${e.subjectId}:${e.kind}`)).size === list.length) || canon(list.map(e => e.kind));
  });
  check('swr_bg_inputs', 'Background AI: receives major world events as attention items and windows as opportunities (it ranks them)', () => {
    const r = step(seed(base), base, mut(base, x => { x.deals = [pact(15)]; }));
    const w = giWorld(r.state, base);
    const inp = backgroundWorldReactionInputs(w);
    return (inp.attention.length > 0 && inp.opportunities.some(o => o.type === 'strategic_window' && /no outcome is guaranteed/.test(o.reason))) || canon(inp);
  });
  check('swr_contextual', 'Contextual Actions: an open window promotes a matching LEGAL action; nothing new is invented', () => {
    const { world: f } = createGIFixtureWorld();
    const st = { ...createEmptyWorldReactionState(), windows: [{ id: 'w', type: 'commodity_sell' as const, subject: 'Gold', ownerActorId: 'player', openedTurn: 12, expiresTurn: 13, confidence: 'moderate' as const, reason: 'Gold sells 30% above normal.', sourceEvents: [], status: 'open' as const, observers: ['player'] }] };
    const set = f.actionSet!;
    const out = annotateContextualActionsWithWorld(set, st, 'player');
    const ids = (s: ContextualActionSet) => [s.recommended, ...s.useful, ...s.available].filter(Boolean).map(c => c!.id).sort();
    return (canon(ids(out)) === canon(ids(set)) && out.ranked.some(c => c.reasons.some(r => r.startsWith('World: '))) && out.blocked.length === set.blocked.length) || canon({ a: ids(set), b: ids(out) });
  });
  check('swr_determinism', 'Determinism: identical inputs → identical event ids, routing and windows', () => {
    const run = () => { const r = step(seed(base), base, mut(base, x => { dep(x, 'NSW', 'player', 28000); x.deals = [pact(15)]; })); return canon({ e: r.out.events.map(e => e.id), i: r.out.delivered.map(i => i.id), w: r.state.windows }); };
    return run() === run() || 'differs';
  });
  check('swr_debrief', 'Debrief: the most consequential decision and its effects come from the causal graph', () => {
    const { state } = chainRun();
    const lines = buildWorldReactionDebrief(state, 'player');
    return (lines.length > 0 && /Most consequential/.test(lines[0])) || canon(lines);
  });
  check('swr_e2e', 'End-to-end: $20K into NSW → rival re-evaluates → VIC pressure → GI3 notice, BG attention, Team OS trigger, answers', () => {
    const { state, r1, r2, t13 } = chainRun();
    const w = giWorld(state, t13);
    const teamTrig = worldReactionTeamTriggers(r1.state, 'team_player', 12);
    const bg = backgroundWorldReactionInputs(w);
    const cashEv = r1.out.events.find(e => e.kind === 'cash_threshold_crossed' || e.kind === 'liquidity_deteriorated');
    return (r1.out.events.some(e => e.kind === 'region_reinforced') && r1.out.events.some(e => e.kind === 'rival_target_reassessed') && r2.out.events.some(e => e.kind === 'rival_pressure_increased' && e.subjectId === 'VIC') && Boolean(cashEv?.causedByEventId) && teamTrig.length > 0 && bg.attention.length > 0 && r2.out.delivered.some(i => i.targetSystem === 'gi3')) || canon({ r1: r1.out.events.map(e => e.kind), r2: r2.out.events.map(e => e.kind), cash: cashEv?.causedByEventId, teamTrig });
  });
  return results;
}

