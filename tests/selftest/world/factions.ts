// <imports> written by `npm run imports`: do not edit this block
import { PRESET_REGIONAL_CONTRACTS } from '../../../src/game/data/regions-challenges-goods';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createGIConversationContext, type GIWorld, parseGILanguage } from '../../../src/game/advice/game-intelligence-2';
import { compileGI3StrategyIntent, createEmptyGI3StrategyState, type GI3StrategyState } from '../../../src/game/advice/game-intelligence-3';
import { type DiplomacyWorld, diplomaticRegionStake, dnRegionWorth } from '../../../src/game/world/diplomacy';
import { createEmptyWorldReactionState, processWorldReactions, type StrategicWorldEvent, SWR_BUDGETS, type SWRKind, type WorldReactionIntent } from '../../../src/game/world/world-reactions';
import { initializeLivingRegions, type LivingRegionsState, lrApplyWorldEvent, type LRInputs, lrMomentumBand, lrRecompute, type LRSector } from '../../../src/game/world/living-regions';
import {
  backgroundFactionInputs, composeFactionAnswer, detectFactionQuery, gi3ConsiderFactionLandscape, initializeRegionalFactions, type RegionalFactionsState,
  resolveFactionIdFromIssuer, RF_DEF_BY_ID, RF_LIMITS, RF_STANCE_WEIGHT, rfAdvanceRound, rfApplyWorldEvent, rfBuildDilemmas, rfChooseDilemmaOption,
  rfCommitToRequest, rfDiplomacyBacking, type RFInputs, rfToWorldEvent, rfVisibleRelationship, sanitizeRegionalFactionsState,
} from '../../../src/game/world/factions';
import { createGIFixtureWorld } from '../advice/game-intelligence-2';
import { createDiplomacyFixture } from './diplomacy';
import { createSWRFixtureInputs } from './world-reactions';
import { createLRFixtureInputs } from './living-regions';
// </imports>
export function createRFFixtureInputs(o: { lr?: Partial<LRInputs>; regions?: (st: LivingRegionsState, lr: LRInputs) => LivingRegionsState; contributions?: Record<string, Record<string, number>>; fog?: boolean; turn?: number } = {}): RFInputs {
  const lr = createLRFixtureInputs({ ...(o.lr || {}), turn: o.turn ?? o.lr?.turn ?? 5 });
  let regions = initializeLivingRegions(lr);
  if (o.regions) regions = o.regions(regions, lr);
  const issuers: Record<string, string | null> = {};
  lr.contracts.forEach(c => { const p = PRESET_REGIONAL_CONTRACTS.find(x => x.id === c.id); issuers[c.id] = p ? (p.issuingFactionId || resolveFactionIdFromIssuer(p.issuingFaction)) : null; });
  return { turn: lr.turn, fogOfWar: Boolean(o.fog), lr, regions, actors: [{ id: 'player', name: 'You', teamId: null, isHuman: true }, { id: 'ai', name: 'Riley', teamId: null, isHuman: false }], contributions: o.contributions || {}, contractIssuers: issuers };
}


export function runRegionalFactions2SelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const canon = (v: unknown) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x));
  const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
  let seq = 0;
  const ev = (kind: SWRKind, subjectType: StrategicWorldEvent['subjectType'], subjectId: string, x: Partial<StrategicWorldEvent> = {}): StrategicWorldEvent => {
    const id = x.id || `rft_${++seq}`;
    return { id, turn: 5, day: 1, sourceSystem: 'state_delta', sourceEventId: null, actorId: null, teamId: null, kind, subjectType, subjectId, magnitude: 1, significance: 'major', visibility: 'public', observers: ['player', 'ai'], evidence: [], before: {}, after: {}, delta: {}, strategicMeaning: `${kind} ${subjectId}`, affectedDomains: [], tags: [], layer: 'world', confidence: 'high', claimKind: 'fact', causedByEventId: null, contributingCauses: [], rootEventId: id, reactionDepth: 0, expiresTurn: null, dedupeKey: `t:${id}`, ...x };
  };
  /** Set Living Regions sector evidence / momentum for a region and recompute its derived views (canonical LR path). */
  const setReg = (st: LivingRegionsState, lr: LRInputs, code: string, sectors: Partial<Record<LRSector, number>>, momentum?: number) => {
    const r = st.regions[code];
    const next = lrRecompute({ ...r, sectors: { ...r.sectors, ...sectors }, momentum: momentum === undefined ? r.momentum : { ...r.momentum, value: momentum, band: lrMomentumBand(momentum) } }, lr, {}).region;
    return { ...st, regions: { ...st.regions, [code]: next } };
  };
  const withTurn = (s: RFInputs, turn: number): RFInputs => ({ ...s, turn, lr: { ...s.lr, turn } });
  const rounds = (st: RegionalFactionsState, s: RFInputs, from: number, n: number) => { let x = st; for (let t = from; t < from + n; t++) x = rfAdvanceRound(x, withTurn(s, t)).state; return x; };
  const setProject = (s: RFInputs, id: string, status: string, contributions?: Record<string, number>): RFInputs => ({ ...s, lr: { ...s.lr, projects: s.lr.projects.map(p => (p.id === id ? { ...p, status } : p)) }, contributions: contributions ? { ...s.contributions, [id]: contributions } : s.contributions });
  const setContract = (s: RFInputs, id: string, status: string, assigned: string | null): RFInputs => ({ ...s, lr: { ...s.lr, contracts: s.lr.contracts.map(c => (c.id === id ? { ...c, status, assignedActorId: assigned } : c)) } });
  const rel = (st: RegionalFactionsState, fid: string, a: string) => st.factions[fid].relationshipsByActor[a]?.value || 0;

  // QLD: trade/logistics growth outpacing transport — the classic freight dilemma.
  const qld = (extra: Partial<Record<LRSector, number>> = {}) => createRFFixtureInputs({ regions: (st, lr) => setReg(st, lr, 'QLD', { trade: 55, logistics: 60, mining: 30, ...extra }, 0.45) });

  check('rf_contract_link', 'Existing contract issuers resolve to canonical factions (no parallel string system)', () => {
    const ok = PRESET_REGIONAL_CONTRACTS.every(c => c.issuingFactionId && RF_DEF_BY_ID[c.issuingFactionId] && resolveFactionIdFromIssuer(c.issuingFaction) === c.issuingFactionId);
    return (ok && resolveFactionIdFromIssuer('NSW Farmers Co-Op') === 'nsw_farmers_coop' && resolveFactionIdFromIssuer('Unknown Guild') === null) || canon(PRESET_REGIONAL_CONTRACTS.map(c => [c.issuingFaction, c.issuingFactionId]));
  });

  check('rf_influence', 'WA mining strengthens → Pilbara Mining Consortium influence rises, bounded per round', () => {
    const base = createRFFixtureInputs();
    const strong = createRFFixtureInputs({ regions: (st, lr) => setReg(st, lr, 'WA', { mining: 75, trade: 40 }, 0.4) });
    const a = rounds(initializeRegionalFactions(base), base, 6, 5).factions.pilbara_mining_consortium.influenceByRegion.WA;
    let st = initializeRegionalFactions(base);
    const steps: number[] = [];
    for (let t = 6; t < 11; t++) { const before = st.factions.pilbara_mining_consortium.influenceByRegion.WA; st = rfAdvanceRound(st, withTurn(strong, t)).state; steps.push(st.factions.pilbara_mining_consortium.influenceByRegion.WA - before); }
    const b = st.factions.pilbara_mining_consortium.influenceByRegion.WA;
    return (b > a + 8 && b <= 100 && steps.every(x => x <= 6.01)) || canon({ a, b, steps });
  });

  check('rf_influence_stability', 'A small unrelated event causes no major influence change', () => {
    const s = createRFFixtureInputs();
    const st0 = rounds(initializeRegionalFactions(s), s, 6, 4);
    const st1 = rfApplyWorldEvent(st0, ev('market_shift_major', 'market', 'Coral', { significance: 'meaningful' }), withTurn(s, 9)).state;
    const st2 = rfAdvanceRound(st1, withTurn(s, 10)).state;
    const d = Math.max(...Object.keys(st0.factions).flatMap(id => Object.keys(st2.factions[id].influenceByRegion).map(c => Math.abs((st2.factions[id].influenceByRegion[c] || 0) - (st0.factions[id].influenceByRegion[c] || 0)))));
    return d < 3 || `max change ${d}`;
  });

  check('rf_relationship', 'Completing a major faction contract improves that relationship', () => {
    const s0 = createRFFixtureInputs();
    const st0 = initializeRegionalFactions(s0);
    const s1 = setContract(s0, 'mining_tech_wa', 'completed', 'player');
    const st1 = rfApplyWorldEvent(st0, ev('contract_completed', 'contract', 'mining_tech_wa', { actorId: 'player' }), s1).state;
    return (rel(st1, 'pilbara_mining_consortium', 'player') >= 15 && st1.factions.pilbara_mining_consortium.relationshipsByActor.player.history.length === 1) || canon(st1.factions.pilbara_mining_consortium.relationshipsByActor);
  });

  check('rf_rival_relationship', 'Riley funds a project a faction prefers → Riley relationship changes; the player\'s does not', () => {
    const s0 = createRFFixtureInputs();
    const st0 = initializeRegionalFactions(s0);
    const s1 = setProject(s0, 'infra_hydrogen_wa', 'active', { ai: 60000 });
    const st1 = rfApplyWorldEvent(st0, ev('project_completed', 'project', 'infra_hydrogen_wa'), s1).state;
    return (rel(st1, 'pilbara_mining_consortium', 'ai') > 0 && rel(st1, 'pilbara_mining_consortium', 'player') === rel(st0, 'pilbara_mining_consortium', 'player')) || canon(st1.factions.pilbara_mining_consortium.relationshipsByActor);
  });

  check('rf_request', 'QLD transport bottleneck → the logistics faction requests the rail hub; an unrelated faction does not', () => {
    const s = qld();
    const st = rfAdvanceRound(initializeRegionalFactions(s), withTurn(s, 6)).state;
    const port = st.requests.find(r => r.factionId === 'qld_port_authority');
    return (Boolean(port) && port!.type === 'fund_project' && port!.targetId === 'infra_inland_rail_qld' && port!.deadlineTurn > 6 && !st.requests.some(r => r.factionId === 'tas_wilderness_trust')) || canon(st.requests.map(r => [r.factionId, r.type, r.targetId]));
  });

  const committed = () => {
    const s = qld();
    let st = rfAdvanceRound(initializeRegionalFactions(s), withTurn(s, 6)).state;
    const req = st.requests.find(r => r.factionId === 'qld_port_authority')!;
    st = rfCommitToRequest(st, req.id, 'player', 6);
    return { s, st, req };
  };

  check('rf_request_completion', 'Player completes the requested rail project → fulfilled, relationship ↑, history, World Reaction event', () => {
    const { s, st, req } = committed();
    const before = rel(st, 'qld_port_authority', 'player');
    const s1 = setProject(withTurn(s, 7), 'infra_inland_rail_qld', 'active', { player: 80000 });
    const out = rfApplyWorldEvent(st, ev('project_completed', 'project', 'infra_inland_rail_qld', { turn: 7 }), s1);
    const r = out.state.requests.find(x => x.id === req.id)!;
    const c = out.state.commitments.find(x => x.requestId === req.id)!;
    return (r.status === 'fulfilled' && r.fulfilledBy === 'player' && c.compliance === 'completed' && rel(out.state, 'qld_port_authority', 'player') > before + 15 && out.state.factions.qld_port_authority.recentHistory.some(h => /fulfilled/.test(h.text)) && out.derived.some(d => d.kind === 'faction_relationship_changed_major' && d.factionId === 'qld_port_authority')) || canon({ r, c, rel: rel(out.state, 'qld_port_authority', 'player'), d: out.derived.map(x => x.kind) });
  });

  check('rf_request_failure', 'Deadline passes on a commitment → bounded negative consequence', () => {
    const { s, st, req } = committed();
    const before = rel(st, 'qld_port_authority', 'player');
    const after = rounds(st, s, 7, req.deadlineTurn - 6 + 1);
    const c = after.commitments.find(x => x.requestId === req.id)!;
    const now = rel(after, 'qld_port_authority', 'player');
    return (c.compliance === 'violated' && now < before && before - now <= 20 && after.factions.qld_port_authority.relationshipsByActor.player.reliability < 50) || canon({ c, before, now });
  });

  check('rf_conflict', 'Automation-heavy project: Port Authority supports, Labor opposes → opposite relationship effects', () => {
    const s = qld();
    const st0 = rounds(initializeRegionalFactions(s), s, 6, 3);
    const s1 = setProject(withTurn(s, 9), 'infra_inland_rail_qld', 'active', { player: 80000 });
    const st1 = rfApplyWorldEvent(st0, ev('project_completed', 'project', 'infra_inland_rail_qld', { turn: 9 }), s1).state;
    return (rel(st1, 'qld_port_authority', 'player') > rel(st0, 'qld_port_authority', 'player') && rel(st1, 'regional_labor_coalition', 'player') < rel(st0, 'regional_labor_coalition', 'player')) || canon({ port: rel(st1, 'qld_port_authority', 'player'), labor: rel(st1, 'regional_labor_coalition', 'player') });
  });

  check('rf_hybrid', 'Hybrid compromise: delivering labour-valued work first largely placates the opposer', () => {
    const q = qld();
    // A labour-valued contract in the SAME region (compromise is regional).
    const s: RFInputs = { ...q, lr: { ...q.lr, contracts: [...q.lr.contracts, { id: 'qld_defense', title: 'QLD Defence Logistics', regionId: 'QLD', contractType: 'defense_logistics_hub', status: 'available', assignedActorId: null, completedAtTurn: null, rewardMoney: 30000 }] } };
    let st = rounds(initializeRegionalFactions(s), s, 6, 3);
    const plain = rfApplyWorldEvent(st, ev('project_completed', 'project', 'infra_inland_rail_qld', { turn: 9 }), setProject(withTurn(s, 9), 'infra_inland_rail_qld', 'active', { player: 80000 })).state;
    st = rfApplyWorldEvent(st, ev('contract_completed', 'contract', 'qld_defense', { actorId: 'player', turn: 8 }), setContract(withTurn(s, 8), 'qld_defense', 'completed', 'player')).state;
    const laborAfterContract = rel(st, 'regional_labor_coalition', 'player');
    const hybrid = rfApplyWorldEvent(st, ev('project_completed', 'project', 'infra_inland_rail_qld', { turn: 9 }), setProject(setContract(withTurn(s, 9), 'qld_defense', 'completed', 'player'), 'infra_inland_rail_qld', 'active', { player: 80000 })).state;
    const plainHit = rel(plain, 'regional_labor_coalition', 'player') - rel(st, 'regional_labor_coalition', 'player') + (laborAfterContract - rel(st, 'regional_labor_coalition', 'player'));
    const hybridHit = rel(hybrid, 'regional_labor_coalition', 'player') - laborAfterContract;
    return (hybridHit > -5 && hybridHit > plainHit) || canon({ plainHit, hybridHit, laborAfterContract });
  });

  const coalitionRun = () => {
    const s = qld({ logistics: 70, infrastructure: 50 });
    let st = rounds(initializeRegionalFactions(s), s, 6, 7);
    return { s, st };
  };

  check('rf_coalition', 'Two factions sharing a major infrastructure objective form a temporary coalition', () => {
    const { st } = coalitionRun();
    const c = st.coalitions.find(x => x.status === 'active' && x.targetId === 'infra_inland_rail_qld');
    return (Boolean(c) && c!.memberIds.length >= 2 && c!.memberIds.includes('qld_port_authority') && st.coalitions.filter(x => x.status === 'active').length <= RF_LIMITS.coalitions) || canon(st.coalitions.map(x => [x.memberIds, x.targetId, x.status]));
  });

  check('rf_coalition_dissolution', 'Objective resolved → the coalition dissolves', () => {
    const { s, st } = coalitionRun();
    const done = setProject(s, 'infra_inland_rail_qld', 'active', { player: 80000 });
    const after = rfAdvanceRound(st, withTurn(done, 13)).state;
    const c = after.coalitions.find(x => x.targetId === 'infra_inland_rail_qld');
    return (Boolean(c) && c!.status === 'dissolved' && c!.reason === 'goal completed') || canon(after.coalitions);
  });

  check('rf_ai_competition', 'Riley supports an influential faction → relationship ↑; no region control is awarded', () => {
    const s0 = createRFFixtureInputs();
    const st0 = initializeRegionalFactions(s0);
    const before = canon(s0.lr.regions.map(r => [r.code, r.controller]));
    const s1 = setContract(s0, 'maritime_hub_qld', 'completed', 'ai');
    const st1 = rfApplyWorldEvent(st0, ev('contract_completed', 'contract', 'maritime_hub_qld', { actorId: 'ai' }), s1).state;
    return (rel(st1, 'qld_port_authority', 'ai') > 10 && canon(s1.lr.regions.map(r => [r.code, r.controller])) === before && !JSON.stringify(st1).includes('"controller"')) || canon(st1.factions.qld_port_authority.relationshipsByActor);
  });

  check('rf_diplomacy', 'Riley holds strong VIC stakeholder support → Diplomacy values VIC higher (it still decides)', () => {
    const s = createRFFixtureInputs();
    let st = rounds(initializeRegionalFactions(s), s, 6, 3);
    st = { ...st, factions: { ...st.factions, vic_technology_council: { ...st.factions.vic_technology_council, relationshipsByActor: { ai: { value: 70, reliability: 60, history: [] } } } } };
    const backing = rfDiplomacyBacking(st, { ai: ['ai'], player: ['player'] });
    const f = createDiplomacyFixture();
    const vic = f.world.regions.VIC;
    const w0: DiplomacyWorld = { ...f.world, regions: { ...f.world.regions, VIC: { ...vic, controllerId: 'ai' } } };
    const w1: DiplomacyWorld = { ...w0, regional: { VIC: { valueMultiplier: 1, coreFor: null, label: 'x', factionBacking: backing.VIC || {} } } };
    const stake0 = diplomaticRegionStake(w0, 'ai', 'VIC'); const stake1 = diplomaticRegionStake(w1, 'ai', 'VIC');
    return ((backing.VIC?.ai || 0) >= 0.3 && dnRegionWorth(w1, 'VIC') > dnRegionWorth(w0, 'VIC') && stake1.stake >= stake0.stake && /stakeholder/.test(stake1.reason)) || canon({ backing: backing.VIC, w: [dnRegionWorth(w0, 'VIC'), dnRegionWorth(w1, 'VIC')], stake0, stake1 });
  });

  check('rf_gi3', 'GI3: a hostile, influential faction in a goal region surfaces as a blocker notice (goals untouched)', () => {
    const s = createRFFixtureInputs();
    let st = rounds(initializeRegionalFactions(s), s, 6, 3);
    st = { ...st, factions: { ...st.factions, vic_technology_council: { ...st.factions.vic_technology_council, influenceByRegion: { VIC: 60 }, relationshipsByActor: { player: { value: -40, reliability: 50, history: [] } } } } };
    const fx = createGIFixtureWorld(); const ctx = createGIConversationContext();
    const contract = compileGI3StrategyIntent(parseGILanguage('Protect NSW, then reach $15K, then expand into VIC', fx.world, ctx), fx.world, ctx, null).contract;
    const gi3: GI3StrategyState = { ...createEmptyGI3StrategyState(), active: { ...contract, status: 'active' } };
    const next = gi3ConsiderFactionLandscape(gi3, st, 'player', 9);
    return (next.notices.some(n => /Victoria Technology Council/.test(n.text) && /blocker/.test(n.text)) && canon(next.active!.goals) === canon(gi3.active!.goals)) || canon(next.notices);
  });

  check('rf_background_ai', 'Background AI can surface Riley rapidly gaining faction influence (public evidence only)', () => {
    const s = createRFFixtureInputs();
    let st = rounds(initializeRegionalFactions(s), s, 6, 3);
    st = { ...st, factions: { ...st.factions, vic_technology_council: { ...st.factions.vic_technology_council, influenceByRegion: { VIC: 60 }, relationshipsByActor: { ai: { value: 40, reliability: 60, history: [{ turn: 8, actorId: 'ai', delta: 16, text: 'Completed "AI Research Center"', sourceEventId: null, public: true }] } } } } };
    const fx = createGIFixtureWorld();
    const gw: GIWorld = { ...fx.world, turn: 9, factions: { state: st, inputs: withTurn(s, 9), viewerId: 'player', viewerKeys: ['player'], names: { player: 'You', ai: 'Riley' } } };
    const bg = backgroundFactionInputs(gw);
    return bg.attention.some(a => /Riley is building influence/.test(a.reason) && /Victoria/.test(a.reason)) || canon(bg);
  });

  check('rf_stability', 'Faction conflict escalation reaches Public Stability as a routed input (factions never set stability)', () => {
    const s = qld();
    let st = rounds(initializeRegionalFactions(s), s, 6, 4);
    const building = setProject(withTurn(s, 10), 'infra_inland_rail_qld', 'under_construction', { player: 20000 });
    const s2 = { ...building, lr: { ...building.lr, projects: [...building.lr.projects, { id: 'qld_cable', title: 'QLD Subsea Cable', regionId: 'QLD', projectType: 'subsea_cable_hub', status: 'under_construction', progress: 0.5, remainingCost: 20000, completionTurn: null }] } };
    const out = rfAdvanceRound(st, s2);
    const esc = out.derived.find(d => d.kind === 'faction_conflict_escalated');
    if (!esc) return canon(out.state.conflictByRegion);
    const r = processWorldReactions(createEmptyWorldReactionState(), [rfToWorldEvent(esc, s2)], createSWRFixtureInputs());
    return (r.deferred.some(i => i.targetSystem === 'stability' && i.requestedEvaluation === 'stability_negative') && !JSON.stringify(out.state).includes('nationalStability')) || canon(r.deferred.map(i => [i.targetSystem, i.requestedEvaluation]));
  });

  check('rf_fog', 'Fog of war: Riley\'s hidden faction dealings (private evidence) are not visible to the player', () => {
    const s0 = createRFFixtureInputs({ fog: true });
    const st0 = initializeRegionalFactions(s0);
    const s1 = setProject(s0, 'infra_hydrogen_wa', 'active', { ai: 60000 });
    const st1 = rfApplyWorldEvent(st0, ev('project_completed', 'project', 'infra_hydrogen_wa'), s1).state;
    const vis = rfVisibleRelationship(st1, 'pilbara_mining_consortium', 'ai', ['player'], true);
    const own = rfVisibleRelationship(st1, 'pilbara_mining_consortium', 'ai', ['ai'], true);
    return (vis.band === null && vis.observed === null && own.band !== null && rel(st1, 'pilbara_mining_consortium', 'ai') > 0) || canon({ vis, own });
  });

  check('rf_world_reaction', 'Coalition formed → one World Reaction event, processed once, no reaction loop', () => {
    const { s, st } = coalitionRun();
    const formed = st.derived.filter(d => d.kind === 'faction_coalition_formed');
    let calls = 0;
    const derive = { factions: (_i: WorldReactionIntent, e: StrategicWorldEvent) => { calls += 1; return rfApplyWorldEvent(st, e, s).derived.map(d => rfToWorldEvent(d, s)); } };
    const roots = formed.map(d => rfToWorldEvent(d, s));
    const out = processWorldReactions(createEmptyWorldReactionState(), roots, createSWRFixtureInputs(), { derive });
    return (formed.length >= 1 && out.events.filter(e => e.kind === 'faction_coalition_formed').length === formed.length && calls === 0) || canon({ n: formed.length, calls, ev: out.events.map(e => e.kind) });
  });

  check('rf_save_load', 'Save/load keeps relationships, influence, requests and coalitions', () => {
    const { st } = coalitionRun();
    const withCommit = rfCommitToRequest(st, st.requests[0]?.id || 'none', 'player', 12);
    const back = sanitizeRegionalFactionsState(clone(withCommit))!;
    const k = (x: RegionalFactionsState) => canon([Object.values(x.factions).map(f => [f.id, f.influenceByRegion, f.relationshipsByActor, f.status]), x.requests, x.coalitions, x.commitments]);
    return k(back) === k(withCommit) || 'mismatch';
  });

  check('rf_replay', 'Replay: the same sequence reproduces the same faction evolution', () => {
    const run = () => { const { s, st } = coalitionRun(); const s1 = setProject(withTurn(s, 13), 'infra_inland_rail_qld', 'active', { player: 80000 }); const a = rfApplyWorldEvent(st, ev('project_completed', 'project', 'infra_inland_rail_qld', { id: 'fixed_ev', turn: 13 }), s1).state; return rfAdvanceRound(a, withTurn(s1, 14)).state; };
    return canon(run()) === canon(run()) || 'diverged';
  });

  check('rf_old_save', 'Old save: safe initialisation from Living Regions / contracts / standing — no invented history', () => {
    const none = sanitizeRegionalFactionsState(undefined);
    const s = createRFFixtureInputs({ lr: { standing: { player: { NSW: 50 } } } });
    const st = initializeRegionalFactions(s);
    const hist = Object.values(st.factions).flatMap(f => Object.values(f.relationshipsByActor).flatMap(r => r.history));
    return (none === null && hist.length === 0 && rel(st, 'nsw_farmers_coop', 'player') === 15 && st.factions.tas_innovation_network.status === 'dormant') || canon({ rel: rel(st, 'nsw_farmers_coop', 'player'), hist: hist.length });
  });

  check('rf_emergent', 'A predefined dormant faction activates when Tasmania develops a technology base', () => {
    const s = createRFFixtureInputs({ regions: (st, lr) => setReg(st, lr, 'TAS', { technology: 30 }) });
    const st = rfAdvanceRound(initializeRegionalFactions(createRFFixtureInputs()), withTurn(s, 6)).state;
    return (st.factions.tas_innovation_network.status === 'active' && st.factions.tas_innovation_network.activeRegions.includes('TAS')) || canon(st.factions.tas_innovation_network);
  });

  check('rf_decline', 'A declining sector lowers faction influence gradually (no instant collapse)', () => {
    const strong = createRFFixtureInputs({ regions: (st, lr) => setReg(st, lr, 'WA', { mining: 75 }) });
    let st = rounds(initializeRegionalFactions(strong), strong, 6, 8);
    const high = st.factions.pilbara_mining_consortium.influenceByRegion.WA;
    const weak = createRFFixtureInputs({ regions: (x, lr) => setReg(x, lr, 'WA', { mining: 5, renewables: 60 }) });
    st = rfAdvanceRound(st, withTurn(weak, 14)).state;
    const one = st.factions.pilbara_mining_consortium.influenceByRegion.WA;
    return (high - one > 0 && high - one <= 6.01) || canon({ high, one });
  });

  check('rf_market', 'Iron Ore collapse → Mining Consortium profitability concern + diversification priority', () => {
    const s = createRFFixtureInputs({ lr: { prices: { ...createLRFixtureInputs().prices, 'Iron Ore': 60, Gold: 70 } } });
    const st = rfAdvanceRound(initializeRegionalFactions(s), withTurn(s, 6)).state;
    const f = st.factions.pilbara_mining_consortium;
    return (f.concerns.some(c => c.label === 'Profitability') && f.priorities.some(p => p.goalType === 'reduce_regional_risk')) || canon({ c: f.concerns, p: f.priorities });
  });

  check('rf_crisis', 'A regional crisis shifts relief-minded factions to crisis relief', () => {
    const crisis = { id: 'flood', name: 'Murray Flood', status: 'active', stageIndex: 1, category: 'environmental', affectedRegions: ['NSW'] };
    const s = createRFFixtureInputs({ lr: { crises: [crisis] } });
    const regions = lrApplyWorldEvent(s.regions, ev('crisis_escalated', 'crisis', 'flood'), s.lr).state;
    const s2 = { ...s, regions };
    const st = rfAdvanceRound(initializeRegionalFactions(s2), withTurn(s2, 6)).state;
    return (st.factions.nsw_farmers_coop.priorities[0]?.goalType === 'increase_stability') || canon(st.factions.nsw_farmers_coop.priorities);
  });

  check('rf_request_limits', 'Requests are bounded per region, globally and by per-faction cooldown', () => {
    const s = qld({ technology: 50 });
    let st = initializeRegionalFactions(s);
    for (let t = 6; t < 20; t++) st = rfAdvanceRound(st, withTurn(s, t)).state;
    const open = st.requests.filter(r => r.status === 'open');
    const perRegion = Math.max(0, ...Object.values(open.reduce((a, r) => { a[r.regionId] = (a[r.regionId] || 0) + 1; return a; }, {} as Record<string, number>)));
    const byFaction = st.requests.reduce((a, r) => { (a[r.factionId] = a[r.factionId] || []).push(r.issuedTurn); return a; }, {} as Record<string, number[]>);
    const cooldownOk = Object.values(byFaction).every(ts => ts.slice().sort((x, y) => x - y).every((t, i, arr) => i === 0 || t - arr[i - 1] >= 3));
    return (open.length <= RF_LIMITS.openRequests && perRegion <= RF_LIMITS.requestsPerRegion && cooldownOk && st.requests.length <= RF_LIMITS.requestsKept) || canon({ open: open.length, perRegion, byFaction });
  });

  check('rf_dilemma', 'Emergent dilemma: canonical options, no universally good option; choosing records visible commitments', () => {
    const { s, st } = committed();
    const d = rfBuildDilemmas(st, s, 'QLD')[0];
    if (!d) return 'no dilemma';
    const fund = d.options.find(o => o.kind === 'fund')!;
    const everyHasCost = d.options.every(o => o.risk.length > 0 || o.stances.some(x => x.stance === 'opposes'));
    const next = rfChooseDilemmaOption(st, d, fund.id, 'player', 6);
    return (fund.projectId === 'infra_inland_rail_qld' && fund.stances.some(x => x.stance === 'opposes') && fund.stances.some(x => RF_STANCE_WEIGHT[x.stance] > 0) && d.options.some(o => o.kind === 'delay') && everyHasCost && next.decisions.length === 1 && next.commitments.some(c => c.actorId === 'player')) || canon(d.options.map(o => [o.kind, o.stances, o.risk]));
  });

  check('rf_router_reach', 'Factions (and Living Regions) receive events even when many systems react (budget-exempt interpreters)', () => {
    const swr = createSWRFixtureInputs();
    let lrCalls = 0; let rfCalls = 0;
    const root = ev('project_completed', 'project', 'infra_inland_rail_qld', { significance: 'major' });
    const tight = { ...SWR_BUDGETS, major: { maxDepth: 3, maxReactions: 1, maxNewEvents: 1 } };
    processWorldReactions(createEmptyWorldReactionState(), [root], swr, { budgets: tight, derive: { living_regions: () => { lrCalls += 1; return []; }, factions: () => { rfCalls += 1; return []; } } });
    return (lrCalls === 1 && rfCalls === 1) || canon({ lrCalls, rfCalls });
  });

  check('rf_no_spam', 'A calm, fresh world issues no faction requests (requests need real urgency)', () => {
    const s = createRFFixtureInputs();
    const st = rounds(initializeRegionalFactions(s), s, 6, 3);
    return st.requests.length === 0 || canon(st.requests.map(r => [r.factionId, r.type, r.targetId]));
  });

  check('rf_bounded', 'Faction state stays bounded under heavy load', () => {
    const s = qld({ technology: 50 });
    let st = initializeRegionalFactions(s);
    for (let t = 6; t < 40; t++) { st = rfAdvanceRound(st, withTurn(s, t)).state; st = rfApplyWorldEvent(st, ev('contract_completed', 'contract', 'maritime_hub_qld', { actorId: t % 2 ? 'ai' : 'player', turn: t }), setContract(withTurn(s, t), 'maritime_hub_qld', 'completed', t % 2 ? 'ai' : 'player')).state; }
    const f = st.factions.qld_port_authority;
    return (f.recentHistory.length <= RF_LIMITS.factionHistory && Object.values(f.relationshipsByActor).every(r => r.history.length <= RF_LIMITS.relationshipHistory && Math.abs(r.value) <= 100) && st.requests.length <= RF_LIMITS.requestsKept && st.coalitions.length <= RF_LIMITS.coalitionsKept && st.derived.length <= RF_LIMITS.derived && f.priorities.length <= RF_LIMITS.priorities) || canon({ h: f.recentHistory.length, r: st.requests.length });
  });

  check('rf_gi', 'GI: faction questions route and answer; fog hides rival values; existing phrasings are not hijacked', () => {
    const s = createRFFixtureInputs({ fog: true });
    let st = rounds(initializeRegionalFactions(s), s, 6, 3);
    st = { ...st, factions: { ...st.factions, vic_technology_council: { ...st.factions.vic_technology_council, relationshipsByActor: { ai: { value: 83, reliability: 60, history: [{ turn: 8, actorId: 'ai', delta: 16, text: 'secret deal', sourceEventId: null, public: false }] } } } } };
    const fx = createGIFixtureWorld();
    const actors = [...fx.world.actors.filter(a => a.id !== 'ai'), { ...(fx.world.actors.find(a => a.id === 'ai') as any), id: 'ai', name: 'Riley', relation: 'rival' }] as GIWorld['actors'];
    const gw: GIWorld = { ...fx.world, actors, turn: 9, factions: { state: st, inputs: withTurn(s, 9), viewerId: 'player', viewerKeys: ['player'], names: { player: 'You', ai: 'Riley' } } };
    const t = (q: string) => detectFactionQuery(q, gw)?.topic || null;
    const topics = { who: t('Who matters in NSW?'), sup: t('Who supports me in WA?'), why: t('Why does the Mining Consortium dislike me?'), wants: t('What does the Clean Energy Council want?'), rival: t('Who is Riley working with?'), stance: t('Which groups oppose the Inland Rail Hub?'), whatif: t('What happens if I support the Union?'), infl: t('Why did the Mining Consortium lose influence?'), improve: t('Show me ways to improve relations with the Port Authority'), focus: t('Focus on winning over the Clean Energy Council'), avoid: t("Don't support the Mining Consortium"), cheap: t('Which region is cheapest to take next?'), happening: t("What's happening in Queensland?") };
    const exp = { who: 'who_matters', sup: 'supporters', why: 'why_feel', wants: 'wants', rival: 'rival_allies', stance: 'project_stance', whatif: 'what_if_support', infl: 'influence_why', improve: 'improve', focus: 'command', avoid: 'command', cheap: null, happening: null };
    const ans = composeFactionAnswer(detectFactionQuery('Who is Riley working with?', gw)!, gw);
    const text = ans.sections.flatMap(x => x.claims.map(c => c.text)).join(' ');
    return (canon(topics) === canon(exp) && !/83|secret deal/.test(text)) || canon({ topics, text: text.slice(0, 300) });
  });

  return results;
}

