// <imports> written by `npm run imports`: do not edit this block
import { ADJACENT_REGIONS, PRESET_INFRASTRUCTURE_PROJECTS, PRESET_REGIONAL_CONTRACTS, REGIONAL_RESOURCES, REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { type ContextualActionCandidate, type ContextualActionSet, type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createGIConversationContext, type GIWorld, parseGILanguage } from '../../../src/game/advice/game-intelligence-2';
import { compileGI3StrategyIntent, createEmptyGI3StrategyState, type GI3StrategyState } from '../../../src/game/advice/game-intelligence-3';
import { type DiplomacyWorld, diplomaticRegionStake } from '../../../src/game/world/diplomacy';
import { createEmptyWorldReactionState, processWorldReactions, type StrategicWorldEvent, type SWRKind, type WorldReactionIntent } from '../../../src/game/world/world-reactions';
import {
  annotateContextualActionsWithRegions, backgroundLivingRegionInputs, composeLivingRegionsAnswer, detectLivingRegionsQuery, type DynamicRegionalState,
  gi3ConsiderRegionalChange, initializeLivingRegions, type LivingRegionsState, LR_LIMITS, LR_SECTORS, LR_SEV_RANK, lrAdjustAiDecisions, lrAdvanceRound,
  lrApplyWorldEvent, lrContractRelevance, type LRDerivedEvent, lrDiplomacyContext, type LRInputs, type LRMomentumBand, lrPreviewProject, lrRawEconomy,
  lrRecompute, lrStorySummary, lrToWorldEvent, lrVisiblePresence, sanitizeLivingRegionsState,
} from '../../../src/game/world/living-regions';
import { createGIFixtureWorld } from '../advice/game-intelligence-2';
import { createDiplomacyFixture } from './diplomacy';
import { createSWRFixtureInputs } from './world-reactions';
// </imports>
export function createLRFixtureInputs(o: Partial<LRInputs> = {}): LRInputs {
  const codes = Object.keys(REGIONS);
  const resources = Array.from(new Set(codes.flatMap(c => REGIONAL_RESOURCES[c] || [])));
  const basePrices: Record<string, number> = Object.fromEntries(resources.map(r => [r, 100]));
  return {
    turn: 5, fogOfWar: false,
    regions: codes.map(code => ({ code, name: REGIONS[code]?.name || code, controller: null, deposits: {}, devTier: 0, devProgress: 0, investedCapital: 0, adjacent: ((ADJACENT_REGIONS as Record<string, string[]>)[code] || []), resources: REGIONAL_RESOURCES[code] || [], stability: 60 })),
    projects: PRESET_INFRASTRUCTURE_PROJECTS.map(p => ({ id: p.id, title: p.title, regionId: p.regionId, projectType: p.projectType, status: p.status, progress: 0, remainingCost: p.totalCost, completionTurn: null })),
    contracts: PRESET_REGIONAL_CONTRACTS.map(c => ({ id: c.id, title: c.title, regionId: c.issuingRegionId, contractType: c.contractType, status: c.status, assignedActorId: null, completedAtTurn: null, rewardMoney: c.rewards.money || 0 })),
    standing: {}, prices: { ...basePrices }, basePrices, crises: [], nationalStability: 60,
    ownerNames: { player: 'You', ai: 'Riley', ai2: 'Jordan' }, ownerTeams: { player: null, ai: null, ai2: null }, windows: [], winRegionsTarget: null,
    ...o
  };
}


export function runLivingRegions2SelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const canon = (v: unknown) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x));
  const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
  let seq = 0;
  const ev = (kind: SWRKind, subjectType: StrategicWorldEvent['subjectType'], subjectId: string, x: Partial<StrategicWorldEvent> = {}): StrategicWorldEvent => {
    const id = x.id || `t_ev_${++seq}`;
    return { id, turn: 5, day: 1, sourceSystem: 'state_delta', sourceEventId: null, actorId: null, teamId: null, kind, subjectType, subjectId, magnitude: 1, significance: 'major', visibility: 'public', observers: ['player', 'ai'], evidence: [], before: {}, after: {}, delta: {}, strategicMeaning: `${kind} ${subjectId}`, affectedDomains: [], tags: [], layer: 'world', confidence: 'high', claimKind: 'fact', causedByEventId: null, contributingCauses: [], rootEventId: id, reactionDepth: 0, expiresTurn: null, dedupeKey: `t:${id}`, ...x };
  };
  const setProject = (s: LRInputs, id: string, status: string, turn = s.turn): LRInputs => ({ ...s, turn, projects: s.projects.map(p => (p.id === id ? { ...p, status, progress: status === 'active' ? 1 : p.progress } : p)) });
  const setContract = (s: LRInputs, id: string, status: string): LRInputs => ({ ...s, contracts: s.contracts.map(c => (c.id === id ? { ...c, status } : c)) });
  const addProject = (s: LRInputs, id: string, type: string, regionId: string, status = 'unlocked'): LRInputs => ({ ...s, projects: [...s.projects, { id, title: `${regionId} ${type.replace(/_/g, ' ')}`, regionId, projectType: type, status, progress: 0, remainingCost: 50000, completionTurn: null }] });
  const addContract = (s: LRInputs, id: string, type: string, regionId: string, status = 'available'): LRInputs => ({ ...s, contracts: [...s.contracts, { id, title: `${regionId} ${type.replace(/_/g, ' ')}`, regionId, contractType: type, status, assignedActorId: null, completedAtTurn: null, rewardMoney: 20000 }] });
  const apply = (st: LivingRegionsState, e: StrategicWorldEvent, s: LRInputs) => lrApplyWorldEvent(st, e, s).state;
  const round = (st: LivingRegionsState, s: LRInputs, turn: number) => lrAdvanceRound(st, { ...s, turn }).state;
  const base = createLRFixtureInputs();

  check('lr_init', 'Every supported region has persistent dynamic state; no fake history', () => {
    const st = initializeLivingRegions(base);
    const codes = Object.keys(REGIONS);
    return (codes.every(c => st.regions[c] && st.regions[c].identity.label && st.regions[c].history.length === 0) && st.initializedTurn === 5) || canon(Object.keys(st.regions));
  });

  check('lr_infrastructure', 'Major infrastructure: capacity ↑, development signal ↑, history records the project', () => {
    const st0 = initializeLivingRegions(base);
    const s1 = setProject(base, 'infra_inland_rail_qld', 'active');
    const st1 = apply(st0, ev('project_completed', 'project', 'infra_inland_rail_qld'), s1);
    const a = st0.regions.QLD; const b = st1.regions.QLD;
    return (b.infrastructure.capacity.transport > a.infrastructure.capacity.transport + 30 && b.development.structural > a.development.structural && b.history.some(h => /Rail/i.test(h.text)) && b.momentum.value > a.momentum.value) || canon({ a: a.infrastructure.capacity, b: b.infrastructure.capacity, h: b.history });
  });

  check('lr_contract', 'Regional contract: history records it, specialization evidence changes, standing stays canonical', () => {
    const standing = { ai: { WA: 30 } };
    const s0 = createLRFixtureInputs({ standing });
    const st0 = initializeLivingRegions(s0);
    const s1 = setContract(s0, 'mining_tech_wa', 'completed');
    const st1 = apply(st0, ev('contract_completed', 'contract', 'mining_tech_wa'), s1);
    return (st1.regions.WA.history.some(h => h.kind === 'contract') && (st1.regions.WA.sectors.mining || 0) > (st0.regions.WA.sectors.mining || 0) && (st1.regions.WA.sectors.technology || 0) > 0 && canon(s1.standing) === canon(standing)) || canon({ s: st1.regions.WA.sectors, c: s0.contracts.map(c => c.id) });
  });

  // WA mining sequence used by several tests.
  const waMining = () => {
    seq = 1000; // identical event ids on every run (the determinism check compares whole states)
    let s = addProject(addProject(base, 'wa_rail', 'inland_rail_hub', 'WA'), 'wa_rail2', 'high_speed_rail', 'WA');
    s = addContract(addContract(s, 'wa_m1', 'mining_tech_initiative', 'WA'), 'wa_m2', 'mining_tech_initiative', 'WA');
    let st = initializeLivingRegions(s);
    const steps: Array<[string, SWRKind, StrategicWorldEvent['subjectType']]> = [['mining_tech_wa', 'contract_completed', 'contract'], ['wa_m1', 'contract_completed', 'contract'], ['wa_rail', 'project_completed', 'project'], ['wa_m2', 'contract_completed', 'contract']];
    let turn = 5;
    steps.forEach(([id, kind, t]) => { turn += 1; s = t === 'contract' ? setContract({ ...s, turn }, id, 'completed') : setProject({ ...s, turn }, id, 'active'); st = apply(st, ev(kind, t, id, { turn }), s); st = round(st, s, turn); });
    turn += 1; st = round(st, s, turn); turn += 1; st = round(st, s, turn);
    return { st, s: { ...s, turn } };
  };

  check('lr_spec_formation', 'Specialization forms from repeated evidence (emerging → established), not from one action', () => {
    const s0 = base; let st = initializeLivingRegions(s0);
    const one = apply(st, ev('contract_completed', 'contract', 'mining_tech_wa'), setContract(s0, 'mining_tech_wa', 'completed'));
    const afterOne = round(one, setContract(s0, 'mining_tech_wa', 'completed'), 6);
    const oneEst = afterOne.regions.WA.specializations.established.includes('mining');
    const { st: many } = waMining();
    return (!oneEst && many.regions.WA.specializations.established.includes('mining') && many.regions.WA.specializations.primary === 'mining') || canon({ one: afterOne.regions.WA.specializations, oneSec: afterOne.regions.WA.sectors, many: many.regions.WA.specializations, sec: many.regions.WA.sectors });
  });

  check('lr_spec_stability', 'One technology action after strong mining history: mining stays dominant, identity does not thrash', () => {
    const { st, s } = waMining();
    const idBefore = st.regions.WA.identity.label;
    let s2 = addContract(s, 'wa_ai', 'ai_research_center', 'WA');
    s2 = setContract(s2, 'wa_ai', 'completed');
    let st2 = apply(st, ev('contract_completed', 'contract', 'wa_ai', { turn: s.turn + 1 }), { ...s2, turn: s.turn + 1 });
    st2 = round(st2, s2, s.turn + 1);
    return (st2.regions.WA.specializations.primary === 'mining' && st2.regions.WA.identity.label === idBefore) || canon({ sp: st2.regions.WA.specializations, id: [idBefore, st2.regions.WA.identity] });
  });

  check('lr_diversification', 'Sustained renewable investment grows a secondary specialization over time (primary unchanged)', () => {
    let { st, s } = waMining();
    const before = st.regions.WA.sectors.renewables || 0;
    let turn = s.turn;
    for (let i = 0; i < 4; i++) {
      turn += 1; const id = `wa_wind_${i}`;
      s = addProject({ ...s, turn }, id, i % 2 ? 'hydro_expansion' : 'offshore_wind_farm', 'WA', 'active');
      st = apply(st, ev('project_completed', 'project', id, { turn }), s); st = round(st, s, turn);
    }
    const sp = st.regions.WA.specializations;
    return ((st.regions.WA.sectors.renewables || 0) > before + 20 && sp.primary === 'mining' && (sp.secondary === 'renewables' || sp.secondary === 'energy' || sp.emerging === 'renewables')) || canon({ sp, sec: st.regions.WA.sectors });
  });

  // QLD: strong mining/export activity with thin transport.
  const qldGrowth = () => {
    let s = createLRFixtureInputs();
    let st = initializeLivingRegions(s);
    const q = st.regions.QLD;
    st = { ...st, regions: { ...st.regions, QLD: { ...q, sectors: { ...q.sectors, mining: 55, trade: 40 }, momentum: { ...q.momentum, value: 0.4, band: 'growing' } } } };
    const out = lrRecompute(st.regions.QLD, s, {});
    st = { ...st, regions: { ...st.regions, QLD: out.region } };
    return { st, s };
  };

  check('lr_need_transport', 'High growth + weak transport → Transport need High (emerges from conditions)', () => {
    const { st } = qldGrowth();
    const n = st.regions.QLD.needs.find(x => x.category === 'transport' && x.status === 'open');
    return (Boolean(n) && LR_SEV_RANK[n!.severity] >= 3) || canon(st.regions.QLD.needs);
  });

  check('lr_need_resolution', 'Transport infrastructure completed → transport need decreases/resolves', () => {
    const { st, s } = qldGrowth();
    const before = st.regions.QLD.needs.find(x => x.category === 'transport')!;
    const s1 = setProject(s, 'infra_inland_rail_qld', 'active');
    const st1 = apply(st, ev('project_completed', 'project', 'infra_inland_rail_qld'), s1);
    const after = st1.regions.QLD.needs.find(x => x.category === 'transport');
    return (!after || after.status === 'resolved' || after.score < before.score - 20) || canon({ before, after });
  });

  check('lr_momentum', 'Several positive events: Stable → Growing only after a sufficient threshold', () => {
    const s0 = addContract(addContract(base, 'nsw_c2', 'maritime_export_hub', 'NSW'), 'nsw_c3', 'maritime_export_hub', 'NSW');
    const st0 = initializeLivingRegions(s0);
    const one = apply(st0, ev('contract_completed', 'contract', 'nsw_c2'), setContract(s0, 'nsw_c2', 'completed'));
    const two = apply(one, ev('contract_completed', 'contract', 'nsw_c3'), setContract(setContract(s0, 'nsw_c2', 'completed'), 'nsw_c3', 'completed'));
    return (st0.regions.NSW.momentum.band === 'stable' && one.regions.NSW.momentum.band === 'stable' && two.regions.NSW.momentum.band === 'growing') || canon([st0.regions.NSW.momentum, one.regions.NSW.momentum, two.regions.NSW.momentum]);
  });

  check('lr_momentum_hysteresis', 'A small negative event does not instantly drop a growing region back to Stable', () => {
    const st0 = initializeLivingRegions(base);
    const n = st0.regions.NSW;
    const st = { ...st0, regions: { ...st0.regions, NSW: { ...n, momentum: { ...n.momentum, value: 0.26, band: 'growing' as LRMomentumBand } } } };
    const after = apply(st, ev('contract_failed', 'contract', 'ag_logistics_nsw', { significance: 'meaningful' }), setContract(base, 'ag_logistics_nsw', 'failed'));
    return (after.regions.NSW.momentum.band === 'growing' && after.regions.NSW.momentum.value < 0.26) || canon(after.regions.NSW.momentum);
  });

  check('lr_crisis', 'Regional crisis: condition worsens appropriately; specializations are not deleted', () => {
    const { st, s } = waMining();
    const crisis = { id: 'cr1', name: 'Mine Collapse', status: 'active', stageIndex: 1, category: 'infrastructure', affectedRegions: ['WA'] };
    const s1 = { ...s, crises: [crisis] };
    const after = apply(st, ev('crisis_escalated', 'crisis', 'cr1', { turn: s.turn }), s1);
    const a = st.regions.WA; const b = after.regions.WA;
    return (b.momentum.value < a.momentum.value && b.economy.score < a.economy.score && b.conditions.some(c => c.kind === 'crisis_active') && b.specializations.established.includes('mining') && b.needs.some(n => n.category === 'emergency_relief' && n.status === 'open')) || canon({ a: a.momentum, b: b.momentum, c: b.conditions, sp: b.specializations });
  });

  check('lr_recovery', 'Sustained recovery: the post-crisis condition eventually resolves', () => {
    const { st, s } = waMining();
    const crisis = { id: 'cr1', name: 'Mine Collapse', status: 'active', stageIndex: 1, category: 'infrastructure', affectedRegions: ['WA'] };
    let st1 = apply(st, ev('crisis_escalated', 'crisis', 'cr1', { turn: s.turn }), { ...s, crises: [crisis] });
    const resolved = { ...s, crises: [{ ...crisis, status: 'resolved' }] };
    st1 = apply(st1, ev('crisis_resolved', 'crisis', 'cr1', { turn: s.turn + 1 }), { ...resolved, turn: s.turn + 1 });
    const hadRecovery = st1.regions.WA.conditions.some(c => c.kind === 'post_crisis_recovery');
    let turn = s.turn + 1;
    for (let i = 0; i < 6 && st1.regions.WA.conditions.some(c => c.kind === 'post_crisis_recovery'); i++) { turn += 1; st1 = round(st1, resolved, turn); }
    return (hadRecovery && !st1.regions.WA.conditions.some(c => c.kind === 'post_crisis_recovery') && st1.regions.WA.history.some(h => h.kind === 'recovery_complete')) || canon({ c: st1.regions.WA.conditions, m: st1.regions.WA.momentum });
  });

  // Riley deeply invested in VIC with infrastructure and long control.
  const rileyVic = () => {
    let s = createLRFixtureInputs({ standing: { ai: { VIC: 60 } } });
    s = { ...s, regions: s.regions.map(r => (r.code === 'VIC' ? { ...r, controller: 'ai', deposits: { ai: 20000, player: 2000 }, devTier: 3, devProgress: 0.5 } : r)) };
    s = addProject(s, 'vic_park', 'tech_innovation_park', 'VIC', 'active');
    let st = initializeLivingRegions({ ...s, turn: 1 });
    for (let t = 2; t <= 6; t++) st = round(st, s, t);
    return { st, s: { ...s, turn: 6 } };
  };

  check('lr_diplomacy_value', 'Diplomacy receives high VIC importance (core region); Living Regions does not decide the response', () => {
    const { st } = rileyVic();
    const ctx = lrDiplomacyContext(st);
    const f = createDiplomacyFixture();
    const worldCtx: DiplomacyWorld = { ...f.world, regional: ctx };
    const plain = diplomaticRegionStake(f.world, 'ai', 'VIC').stake;
    const rich = diplomaticRegionStake(worldCtx, 'ai', 'VIC');
    const deals = canon(f.state);
    return (ctx.VIC.coreFor === 'ai' && ctx.VIC.valueMultiplier >= 1.1 && rich.stake >= plain && /core/.test(rich.reason) && canon(f.state) === deals) || canon({ vic: ctx.VIC, plain, rich });
  });

  check('lr_rival_ai', 'Rival AI receives richer regional value as a bounded score input; targets are not set directly', () => {
    const { st, s } = rileyVic();
    const decisions = [{ type: 'deposit_region', score: 50, data: { region: 'VIC' } }, { type: 'deposit_region', score: 50, data: { region: 'NT' } }, { type: 'rest', score: 40, data: {} }];
    const out = lrAdjustAiDecisions(decisions, st, s, 'ai', 'ai');
    return (out.length === 3 && out[0].score! > out[1].score! && out[0].score! - 50 <= 12 && out[2].score === 40 && decisions[0].score === 50) || canon(out);
  });

  check('lr_gi3', 'GI3 consumes regional context as a notice; the explicit strategy is not overwritten', () => {
    const f = createGIFixtureWorld();
    const ctx = createGIConversationContext();
    const contract = compileGI3StrategyIntent(parseGILanguage('Protect NSW, then reach $15K, then expand into VIC', f.world, ctx), f.world, ctx, null).contract;
    const gi3: GI3StrategyState = { ...createEmptyGI3StrategyState(), active: { ...contract, status: 'active' } };
    const d: LRDerivedEvent = { id: 'lre_x', turn: 6, kind: 'regional_growth_accelerated', regionId: 'VIC', text: 'Victoria moved from stable to growing.', significance: 'meaningful', causedByEventId: null, rootEventId: null, reactionDepth: 0, actorKey: null, evidence: [] };
    const e = lrToWorldEvent(d, base, ['player']);
    const next = gi3ConsiderRegionalChange(gi3, e);
    return (next.notices.length === gi3.notices.length + 1 && canon(next.active!.goals) === canon(gi3.active!.goals) && /more attractive/.test(next.notices[next.notices.length - 1].text)) || canon(next.notices);
  });

  check('lr_background_ai', 'Background AI may surface a transport bottleneck; Living Regions itself does not interrupt', () => {
    const { st, s } = qldGrowth();
    const hasBn = st.regions.QLD.risks.some(x => x.kind === 'infrastructure_bottleneck');
    const f = createGIFixtureWorld();
    const gw: GIWorld = { ...f.world, livingRegions: { state: st, inputs: s, viewerId: 'player', viewerKeys: ['player'], names: s.ownerNames } };
    const bg = backgroundLivingRegionInputs(gw);
    const item = bg.attention.find(a => a.subject === 'QLD' && /transport/i.test(a.reason));
    return (hasBn && Boolean(item) && /Queensland/.test(item!.reason)) || canon({ risks: st.regions.QLD.risks, bg });
  });

  check('lr_contract_relevance', 'SA high energy need: energy contract relevance ↑ (the contract engine stays canonical)', () => {
    let s = createLRFixtureInputs();
    let st = initializeLivingRegions(s);
    const sa = st.regions.SA;
    st = { ...st, regions: { ...st.regions, SA: lrRecompute({ ...sa, sectors: { ...sa.sectors, renewables: 35, technology: 40, mining: 45 }, economy: { ...sa.economy, score: 60 }, momentum: { ...sa.momentum, value: 0.4, band: 'growing' } }, s, {}).region } };
    const grid = s.contracts.find(c => c.contractType === 'renewable_energy_grid')!;
    const eco = { ...grid, id: 'x', contractType: 'eco_tourism_network' };
    const a = lrContractRelevance(st, grid); const b = lrContractRelevance(st, eco);
    const energyNeed = st.regions.SA.needs.find(n => n.category === 'energy' && n.status === 'open');
    return (Boolean(energyNeed) && a.score > b.score + 10 && a.reasons.some(r => /energy/.test(r)) && s.contracts.length === PRESET_REGIONAL_CONTRACTS.length) || canon({ a, b, needs: st.regions.SA.needs });
  });

  check('lr_history', 'History keeps major project/contract/crisis events, ignores minor ones, stays bounded', () => {
    let s = base; let st = initializeLivingRegions(s);
    st = apply(st, ev('project_started', 'project', 'infra_hsr_nsw_vic', { significance: 'minor' }), setProject(s, 'infra_hsr_nsw_vic', 'under_construction'));
    st = apply(st, ev('market_shift_major', 'market', 'Coal', { significance: 'meaningful', before: { price: 100 }, after: { price: 110 } }), s);
    const minorKept = st.regions.NSW.history.length;
    for (let i = 0; i < 20; i++) { s = addContract({ ...s, turn: 6 + i }, `nsw_h${i}`, 'agricultural_logistics', 'NSW', 'completed'); st = apply(st, ev('contract_completed', 'contract', `nsw_h${i}`, { turn: 6 + i }), s); }
    return (minorKept === 0 && st.regions.NSW.history.length <= LR_LIMITS.history && st.regions.NSW.history.some(h => h.kind === 'contract')) || canon({ minorKept, n: st.regions.NSW.history.length });
  });

  check('lr_fog', 'Fog of war: the player view never reveals exact hidden rival investment', () => {
    const { st, s } = rileyVic();
    const fog = { ...s, fogOfWar: true };
    const pres = lrVisiblePresence(fog, 'VIC', ['player']);
    const riley = pres.find(p => p.ownerKey === 'ai');
    const mine = pres.find(p => p.ownerKey === 'player');
    const story = lrStorySummary(st.regions.VIC, fog, ['player']);
    return (Boolean(riley) && riley!.amount === null && mine?.amount === 2000 && !/20,?000/.test(story)) || canon({ pres, story });
  });

  check('lr_world_reaction_loop', 'A regional derived event is processed by World Reaction once — no feedback loop', () => {
    const { st: st0, s } = qldGrowth();
    let lr = st0;
    const s1 = setProject(s, 'infra_inland_rail_qld', 'active');
    const swrS = createSWRFixtureInputs();
    let calls = 0;
    const derive = { living_regions: (_i: WorldReactionIntent, e: StrategicWorldEvent) => { calls += 1; const r = lrApplyWorldEvent(lr, e, s1); lr = r.state; return r.derived.map(d => lrToWorldEvent(d, s1, ['player', 'ai'])); } };
    const root = ev('project_completed', 'project', 'infra_inland_rail_qld', { turn: 5 });
    const out = processWorldReactions(createEmptyWorldReactionState(), [root], swrS, { derive });
    const lrEvents = out.events.filter(e => e.sourceSystem === 'living_regions');
    const again = processWorldReactions(out.state, lrEvents, swrS, { derive });
    return (lrEvents.length >= 1 && calls === 1 && lrEvents.every(e => e.rootEventId === root.id && e.reactionDepth === 1) && again.events.filter(e => e.sourceSystem === 'living_regions').length === lrEvents.length && calls === 1) || canon({ calls, kinds: out.events.map(e => [e.kind, e.reactionDepth]), n: lrEvents.length });
  });

  check('lr_determinism', 'Same sequence → same regional state', () => {
    const a = waMining(); const b = waMining();
    return canon(a.st) === canon(b.st) || 'diverged';
  });

  check('lr_save_load', 'Save/load: a growing mining-specialized WA keeps development, momentum, specialization, needs and history', () => {
    const { st } = waMining();
    const back = sanitizeLivingRegionsState(clone(st))!;
    const k = (r: DynamicRegionalState) => canon([r.development, r.momentum, r.specializations, r.needs, r.history, r.identity, r.sectors]);
    return (k(back.regions.WA) === k(st.regions.WA) && back.revision === st.revision) || 'mismatch';
  });

  check('lr_old_save', 'Old save without Living Regions: safe initialisation from canonical systems', () => {
    const none = sanitizeLivingRegionsState(undefined);
    let s = setContract(base, 'green_energy_sa', 'completed');
    s = { ...s, regions: s.regions.map(r => (r.code === 'SA' ? { ...r, devTier: 2 } : r)) };
    const st = initializeLivingRegions(s);
    return (none === null && st.regions.SA.development.canonicalTier === 2 && (st.regions.SA.sectors.renewables || 0) > 0 && st.regions.SA.history.length === 0) || canon(st.regions.SA.development);
  });

  check('lr_ai_vs_ai', 'AI vs AI: an AI investment changes a region with no human involved', () => {
    let s = createLRFixtureInputs({ ownerNames: { ai: 'Riley', ai2: 'Jordan' } });
    s = { ...s, regions: s.regions.map(r => (r.code === 'NT' ? { ...r, controller: 'ai2', deposits: { ai2: 8000 } } : r)) };
    let st = initializeLivingRegions(s);
    const s1 = setProject(s, 'infra_subsea_nt', 'active');
    const id = s.projects.find(p => p.regionId === 'NT')?.id || 'infra_subsea_nt';
    const s2 = setProject(s, id, 'active');
    st = apply(st, ev('project_completed', 'project', id, { actorId: 'ai2' }), s2);
    return (st.regions.NT.history.length > 0 && st.regions.NT.infrastructure.capacity.technology > 40 && Boolean(s1)) || canon(st.regions.NT);
  });

  check('lr_bounded', 'All regional arrays stay bounded under heavy event load', () => {
    let s = base; let st = initializeLivingRegions(s);
    for (let i = 0; i < 40; i++) { s = addContract({ ...s, turn: 6 + i }, `b${i}`, i % 2 ? 'renewable_energy_grid' : 'ai_research_center', 'SA', 'completed'); st = apply(st, ev('contract_completed', 'contract', `b${i}`, { turn: 6 + i }), s); st = round(st, s, 6 + i); }
    const r = st.regions.SA;
    return (r.history.length <= LR_LIMITS.history && r.needs.length <= LR_LIMITS.needs + 2 && r.opportunities.length <= LR_LIMITS.opportunities && r.risks.length <= LR_LIMITS.risks && r.conditions.length <= LR_LIMITS.conditions && r.evidence.length <= LR_LIMITS.evidence && st.derived.length <= LR_LIMITS.derived && r.momentum.history.length <= LR_LIMITS.momentumHistory && Object.keys(r.sectors).length <= LR_SECTORS.length) || canon({ h: r.history.length, e: r.evidence.length, d: st.derived.length });
  });

  check('lr_dev_slow', 'Development is slow: one deposit never makes a region Advanced', () => {
    const st0 = initializeLivingRegions(base);
    const s1 = { ...base, regions: base.regions.map(r => (r.code === 'TAS' ? { ...r, controller: 'player', deposits: { player: 2000 } } : r)) };
    const st1 = apply(st0, ev('region_reinforced', 'region', 'TAS', { actorId: 'player' }), s1);
    return (st1.regions.TAS.development.tier === st0.regions.TAS.development.tier && st1.regions.TAS.development.structural === st0.regions.TAS.development.structural) || canon([st0.regions.TAS.development, st1.regions.TAS.development]);
  });

  check('lr_full_ripple', 'QLD: rail hub + mining contract → growth, specialization and a traceable story', () => {
    let s = addContract(createLRFixtureInputs(), 'qld_mine', 'mining_tech_initiative', 'QLD');
    let st = initializeLivingRegions(s);
    const q = st.regions.QLD;
    st = { ...st, regions: { ...st.regions, QLD: lrRecompute({ ...q, sectors: { ...q.sectors, mining: 30, trade: 20 } }, s, {}).region } };
    s = setProject({ ...s, turn: 6 }, 'infra_inland_rail_qld', 'active');
    const r1 = lrApplyWorldEvent(st, ev('project_completed', 'project', 'infra_inland_rail_qld', { turn: 6 }), s); st = r1.state; st = round(st, s, 6);
    s = setContract({ ...s, turn: 8 }, 'qld_mine', 'completed');
    st = apply(st, ev('contract_completed', 'contract', 'qld_mine', { turn: 8 }), s);
    for (let t = 8; t <= 10; t++) st = round(st, s, t);
    const reg = st.regions.QLD;
    const derivedGrowth = r1.derived.some(d => d.kind === 'regional_growth_accelerated');
    return (derivedGrowth && reg.history.some(h => /Rail/i.test(h.text)) && reg.history.some(h => h.kind === 'contract') && (reg.sectors.mining || 0) > 40 && reg.infrastructure.capacity.transport >= 60) || canon({ d: r1.derived.map(x => x.kind), h: reg.history, sec: reg.sectors, m: reg.momentum });
  });

  check('lr_what_if', 'What-if: completing the QLD rail projects capacity gains and changes nothing', () => {
    const { st, s } = qldGrowth();
    const before = canon(st);
    const p = lrPreviewProject(st, s, 'infra_inland_rail_qld');
    return (Boolean(p) && p!.regional.some(x => /Transport capacity ↑/.test(x)) && p!.immediate[0].startsWith('−$') && canon(st) === before) || canon(p);
  });

  check('lr_contextual', 'Contextual Actions: a legal action matching a regional need ranks higher; illegal ones untouched', () => {
    const { st } = qldGrowth();
    const mk = (id: string, legal: boolean) => ({ id, label: 'Invest in Inland Rail Hub (QLD)', description: 'Fund rail in Queensland', legal, relevance: 10, reasons: [] as string[] }) as unknown as ContextualActionCandidate;
    const set = { recommended: null, useful: [mk('a', true)], available: [mk('b', false)], ranked: [mk('a', true), mk('b', false)] } as unknown as ContextualActionSet;
    const out = annotateContextualActionsWithRegions(set, st);
    return (out.useful[0].relevance > 10 && out.useful[0].reasons.some(r => /transport/.test(r)) && out.available[0].relevance === 10) || canon(out);
  });

  check('lr_gi_routing', 'GI: region questions route to Living Regions; existing phrasings are not hijacked', () => {
    const { st, s } = rileyVic();
    const f = createGIFixtureWorld();
    const gw: GIWorld = { ...f.world, livingRegions: { state: st, inputs: s, viewerId: 'player', viewerKeys: ['player'], names: s.ownerNames } };
    const t = (q: string) => detectLivingRegionsQuery(q, gw)?.topic || null;
    const got = { happening: t("What's happening in Queensland?"), valuable: t('Why is Victoria valuable?'), fastest: t('Which region is growing fastest?'), needs: t('What does South Australia need?'), infra: t('Which regions have infrastructure problems?'), invest: t('Where should I invest?'), preview: t('What happens if I build the Tasmania wind farm?'), cheapest: t('Which region is cheapest to take next?'), changed: t('What changed?'), cash: t('How much money do I have?') };
    return canon(got) === canon({ happening: 'status', valuable: 'value', fastest: 'fastest', needs: 'needs', infra: 'infra_problems', invest: 'invest_where', preview: 'project_preview', cheapest: null, changed: null, cash: null }) || canon(got);
  });

  check('lr_gi_fog', 'GI: under fog, rival-investment answers never state hidden amounts; projections are labelled', () => {
    const { st, s } = rileyVic();
    const f = createGIFixtureWorld();
    const actors = [...f.world.actors.filter(a => a.id !== 'ai'), { ...(f.world.actors.find(a => a.id === 'ai') as any), id: 'ai', name: 'Riley', relation: 'rival' }] as GIWorld['actors'];
    const gw: GIWorld = { ...f.world, actors, livingRegions: { state: st, inputs: { ...s, fogOfWar: true }, viewerId: 'player', viewerKeys: ['player'], names: s.ownerNames } };
    const q1 = detectLivingRegionsQuery('Which region is Riley most invested in?', gw)!;
    const q2 = detectLivingRegionsQuery('Why does Riley care about Victoria?', gw)!;
    const text = [composeLivingRegionsAnswer(q1, gw), composeLivingRegionsAnswer(q2, gw)].flatMap(a => a.sections.flatMap(x => x.claims.map(c => c.text))).join(' ');
    const prev = composeLivingRegionsAnswer(detectLivingRegionsQuery('What happens if I build the Tasmania wind farm?', gw)!, gw);
    const projOk = prev.sections.filter(x => x.id === 'regional' || x.id === 'likely' || x.id === 'second').every(x => x.claims.every(c => c.kind === 'projection'));
    return (!/20,?000/.test(text) && /Fog of war/.test(text) && /Victoria/.test(text) && projOk) || text.slice(0, 400);
  });

  check('lr_market_exposure', 'Specialization amplifies commodity exposure (no regional price is created)', () => {
    const { st, s } = waMining();
    const plain = initializeLivingRegions(s);
    const boom = { ...s, prices: { ...s.prices, 'Iron Ore': 130, Gold: 130 } };
    const a = lrRawEconomy(boom, 'WA', st.regions.WA) - lrRawEconomy(s, 'WA', st.regions.WA);
    const b = lrRawEconomy(boom, 'WA', { ...plain.regions.WA, sectors: {} }) - lrRawEconomy(s, 'WA', { ...plain.regions.WA, sectors: {} });
    return (a > b && canon(boom.basePrices) === canon(s.basePrices)) || canon({ a, b });
  });

  return results;
}

