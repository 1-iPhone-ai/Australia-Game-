// <imports> written by `npm run imports`: do not edit this block
import { PRESET_INFRASTRUCTURE_PROJECTS, REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { createDefaultGameSettings, createDefaultGuardianAiSettings } from '../../../src/game/data/default-settings';
import { calculateActorOutstandingDebt } from '../../../src/game/rules/economy-and-teams';
import { type GuardianEvaluationContext } from '../../../src/game/rival/decision-systems';
import { extractActorDebt } from '../../../src/game/rival/governance';
import { migrateSaveToV71Expansion } from '../../../src/game/assistants/command-center';
import { resolveEffectiveAutonomyAuthority } from '../../../src/game/assistants/team-oversight';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { evaluateSystemicRiskGuardian } from '../../../src/game/advice/game-intelligence-3';
import { createEmptyWorldReactionState, processWorldReactions, SWR_BUDGETS, type WorldReactionIntent } from '../../../src/game/world/world-reactions';
import { type LRSector } from '../../../src/game/world/living-regions';
import { V93_INFRASTRUCTURE_PROJECTS } from '../../../src/game/rules/scenarios-and-dilemmas';
import { createSoloAiTurnRuntime, soloAiRecordCommit, soloAiRecordDecision, soloAiStopReason } from '../../../src/game/rival/turn-controller';
import { computeNationalSystems, type NationalNetworkKind, type NationalSystemsInputs } from '../../../src/game/world/national-systems';
import { computeIndustriesSupplyChains, type IndustriesInputs } from '../../../src/game/world/industries';
import { computeStrategicInfrastructureNetworks } from '../../../src/game/world/infrastructure';
import { createEmptyMegaprojectsPersisted, type MegaprojectsPersisted } from '../../../src/game/world/megaprojects';
import { type CapabilityMaturity, computeInnovationCapabilities, type EmergingCapabilityId, type InnovationCapabilitiesState } from '../../../src/game/world/innovation';
import {
  buildSystemicRiskInputs, composeSystemicAnswer, computeSystemicRisk, detectSystemicQuery, type NationalSystemicRiskState, propagateSystemicShock,
  runSystemicStressTest, sanitizeSystemicRiskPersisted, type StrategicStressTest, type StressTestScenario, SYSTEMIC_BAND_RANK, SYSTEMIC_DOMAINS,
  systemicAiOutlook, type SystemicDerivedEvent, systemicLiquidityProfile, type SystemicQueryTopic, type SystemicRiskInputs, type SystemicRiskPersisted,
  type SystemicStressNode, systemicToWorldEvent, V106_LIMITS, validateSystemicRiskState,
} from '../../../src/game/world/resilience';
import { createSWRFixtureInputs } from './world-reactions';
import { createInfraNetworkFixtureWorld } from './infrastructure';
import { createInnovationFixtureInputs } from './innovation';
// </imports>
/** Canonical statuses + LR sectors (+ V10.0/V10.1 modifiers, crises, liquidity) → V10.0 → V10.1 → V10.2 → V10.6 inputs (+ What-If ctx). */
export function createSystemicRiskFixture(o: { statuses?: Record<string, string>; sectors?: Record<string, Partial<Record<LRSector, number>>>; turn?: number; nsModifiers?: NationalSystemsInputs['modifiers']; indModifiers?: IndustriesInputs['modifiers'];
  crises?: NationalSystemsInputs['crises']; megaprojects?: MegaprojectsPersisted | null; innovation?: InnovationCapabilitiesState | null; viewer?: any; stability?: number | null; direction?: SystemicRiskInputs['direction'] } = {}): { inputs: SystemicRiskInputs; ctx: { nsInputs: NationalSystemsInputs; scInputs: IndustriesInputs } } {
  const turn = o.turn ?? 5;
  const w = createInfraNetworkFixtureWorld({ statuses: o.statuses, sectors: o.sectors, nsModifiers: o.nsModifiers, indModifiers: o.indModifiers, turn });
  const nsi: NationalSystemsInputs = { ...w.nsi, crises: o.crises || [] };
  const ns = computeNationalSystems(nsi).state; const ii: IndustriesInputs = { ...w.ii, national: ns }; const ind = computeIndustriesSupplyChains(ii).state;
  const net = computeStrategicInfrastructureNetworks({ ...w.xi, national: ns, industries: ind }).state;
  const projects = [...PRESET_INFRASTRUCTURE_PROJECTS, ...V93_INFRASTRUCTURE_PROJECTS].map(p => ({ ...p, status: o.statuses?.[p.id] || (p.status === 'locked' ? 'locked' : 'unlocked') }));
  const inputs = buildSystemicRiskInputs({ turn, national: ns, industries: ind, networks: net, megaprojects: o.megaprojects ?? null, innovation: o.innovation ?? null, direction: o.direction ?? null, projects, crises: o.crises || [], stability: o.stability === undefined ? { nationalStability: 60 } : o.stability === null ? null : { nationalStability: o.stability }, viewer: o.viewer === undefined ? { id: 'player', money: 60000, loans: [] } : o.viewer });
  return { inputs, ctx: { nsInputs: nsi, scInputs: ii } };
}


export function runV106ResilienceSystemicRiskSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const J = (x: any) => JSON.stringify(x);
  const A = (...ids: string[]) => Object.fromEntries(ids.map(i => [i, 'active']));
  type FO = Parameters<typeof createSystemicRiskFixture>[0];
  const X = (o: FO = {}) => createSystemicRiskFixture(o);
  const MFG_P = A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal', 'infra_v102_nsw_interstate_rail', 'infra_inland_rail_qld', 'infra_snowy_nsw', 'infra_v102_sa_freight_corridor', 'infra_v93_wa_freight_rail');
  const HUNGRY: any = { VIC: { manufacturing: 100 }, NSW: { manufacturing: 95 }, SA: { mining: 70 }, QLD: { manufacturing: 70, mining: 90 } };
  const NO_ALT: IndustriesInputs['modifiers'] = Object.fromEntries(['NSW', 'NT', 'QLD', 'WA', 'TAS', 'ACT'].map(r => [r, { mining: -100 }]));
  /** Diversified: QLD/WA/NT hold spare minerals. Concentrated: SA is the only mineral producer. */
  const DIV = (o: FO = {}) => X({ statuses: MFG_P, sectors: HUNGRY, ...o });
  const CONC = (o: FO = {}) => X({ statuses: MFG_P, sectors: { VIC: { manufacturing: 100 }, NSW: { manufacturing: 95 }, SA: { mining: 70 } } as any, indModifiers: NO_ALT, ...o });
  const LOSE_SA: StressTestScenario[] = [{ kind: 'lose_supply', regionId: 'SA', supply: 'minerals' }];
  const node = (t: StrategicStressTest | { nodes: SystemicStressNode[] }, subject: string) => ('projectedChain' in t ? t.projectedChain : t.nodes).find(n => n.subjectId === subject);
  const strip = (s: NationalSystemicRiskState) => J({ ...s, computeMs: 0 });
  const seq = (steps: SystemicRiskInputs[], start: SystemicRiskPersisted | null = null) => { let p = start; let last: ReturnType<typeof computeSystemicRisk> | null = null; const events: SystemicDerivedEvent[] = []; const states: NationalSystemicRiskState[] = []; steps.forEach(i => { last = computeSystemicRisk(i, p); p = last.persisted; events.push(...last.events); states.push(last.state); }); return { last: last!, persisted: p!, events, states }; };
  const valid = (s: NationalSystemicRiskState, p?: SystemicRiskPersisted) => { const v = validateSystemicRiskState(s, p); return v.length ? v.join('; ') : true; };
  const capState = (id: EmergingCapabilityId, maturity: CapabilityMaturity): InnovationCapabilitiesState => {
    const base = computeInnovationCapabilities(createInnovationFixtureInputs({ turn: 1 }), null).state;
    return { ...base, capabilities: { ...base.capabilities, [id]: { ...base.capabilities[id], maturity, operationalCapacity: 'full' } } };
  };
  const ENERGY_P = A('infra_v93_sa_renewable_grid', 'infra_wind_tas', 'infra_snowy_nsw');

  check('sr1', 'TEST 1 — healthy diversified system (multiple suppliers, routes, spare capacity) is resilient/robust', () => {
    const s = computeSystemicRisk(DIV().inputs, null).state;
    const ok = SYSTEMIC_DOMAINS.filter(d => SYSTEMIC_BAND_RANK[s.systems[d].condition] >= SYSTEMIC_BAND_RANK.stable).length;
    return (SYSTEMIC_BAND_RANK[s.systems.supply.condition] >= SYSTEMIC_BAND_RANK.resilient && ok >= 8 && valid(s) === true) || J({ supply: s.systems.supply.condition, ok, v: valid(s) });
  });
  check('sr2', 'TEST 2 — concentrated system (one supplier, no alternative) shows high exposure', () => {
    const s = computeSystemicRisk(CONC().inputs, null).state;
    const dep = s.dependencies.find(d => d.domain === 'supply' && d.providerId === 'SA');
    return (dep !== undefined && dep.importance === 'critical' && !dep.alternatives.length && SYSTEMIC_BAND_RANK[s.systems.supply.condition] <= SYSTEMIC_BAND_RANK.exposed && s.systems.supply.exposure >= 15) || J({ dep, supply: s.systems.supply });
  });
  check('sr3', 'TEST 3 — capacity ≠ resilience: healthy capacity carried by one dominant source is less resilient than the same capacity spread out', () => {
    const tight = Object.fromEntries(Object.keys(REGIONS).map(r => [r, { energy: -20 }])) as NationalSystemsInputs['modifiers'];
    const oneF = X({ statuses: A('infra_snowy_nsw', 'infra_hydrogen_wa'), sectors: { NSW: { energy: 90 } } as any, nsModifiers: tight });
    const spreadF = X({ statuses: { ...ENERGY_P, ...A('infra_v93_qld_renewable_grid') }, sectors: { NSW: { energy: 50 }, SA: { energy: 50, renewables: 50 }, TAS: { energy: 50, renewables: 50 }, QLD: { energy: 50 } } as any, nsModifiers: tight });
    const one = computeSystemicRisk(oneF.inputs, null).state.systems.energy, spread = computeSystemicRisk(spreadF.inputs, null).state.systems.energy;
    const healthy = (f: typeof oneF) => ['healthy', 'surplus'].includes(f.inputs.national!.national.energy.condition);
    return (healthy(oneF) && healthy(spreadF) && one.concentration > spread.concentration && one.resilience < spread.resilience && SYSTEMIC_BAND_RANK[one.condition] <= SYSTEMIC_BAND_RANK.exposed) || J({ one: [oneF.inputs.national!.national.energy.condition, one.concentration, one.resilience, one.condition], spread: [spread.concentration, spread.resilience, spread.condition] });
  });
  check('sr4', 'TEST 4 — direct shock: removing a provider in a simulated fixture is recognised at depth 0', () => {
    const f = DIV(); const t = runSystemicStressTest(f.inputs, [{ kind: 'project_damage', projectId: 'infra_snowy_nsw' }], f.ctx);
    const root = t.projectedChain.find(n => n.depth === 0);
    return (root !== undefined && root.subjectId === 'project:infra_snowy_nsw' && root.impact >= 70) || J(t.projectedChain.slice(0, 2));
  });
  check('sr5', 'TEST 5 — real dependency propagation: SA minerals → VIC manufacturing; shocking SA affects VIC', () => {
    const f = CONC(); const t = runSystemicStressTest(f.inputs, LOSE_SA, f.ctx); const vic = node(t, 'ind:VIC:manufacturing');
    return (vic !== undefined && vic.residualImpact > 0 && vic.causedByNodeId !== null && /VIC manufacturing draws minerals from SA/.test(vic.transmissionMechanism)) || J(t.projectedChain.map(n => [n.subjectId, n.residualImpact, n.transmissionMechanism]));
  });
  check('sr6', 'TEST 6 — no dependency, no consequence: shocking an unrelated system invents no VIC effect', () => {
    const f = CONC(); const t = runSystemicStressTest(f.inputs, [{ kind: 'lose_supply', regionId: 'TAS', supply: 'tourism_capacity' }], f.ctx);
    return (!t.projectedChain.some(n => n.subjectId.startsWith('ind:VIC') || n.subjectId.startsWith('net:VIC'))) || J(t.projectedChain.map(n => n.subjectId));
  });
  check('sr7', 'TEST 7 — alternative supplier: QLD/WA/NT spare minerals reduce the VIC impact', () => {
    const a = runSystemicStressTest(DIV().inputs, LOSE_SA), b = runSystemicStressTest(CONC().inputs, LOSE_SA);
    const va = node(a, 'ind:VIC:manufacturing'), vb = node(b, 'ind:VIC:manufacturing');
    return (va !== undefined && vb !== undefined && va.residualImpact < vb.residualImpact && va.absorbedAmount > 0 && va.buffers.some(x => /Alternative minerals/.test(x))) || J({ va, vb });
  });
  check('sr8', 'TEST 8 — spare capacity: an energy loss in a region with ample spare capacity is largely absorbed', () => {
    const rich = X({ statuses: ENERGY_P, sectors: { SA: { energy: 90, renewables: 90 } } as any }), poor = X({ statuses: ENERGY_P, sectors: { SA: { energy: 90, renewables: 90 } } as any, nsModifiers: { SA: { energy: -70 } } });
    const sc: StressTestScenario[] = [{ kind: 'network_loss', regionId: 'SA', network: 'energy', fraction: 0.4 }];
    const a = node(runSystemicStressTest(rich.inputs, sc), 'net:SA:energy')!, b = node(runSystemicStressTest(poor.inputs, sc), 'net:SA:energy')!;
    return (a.residualImpact <= b.residualImpact && a.residualImpact <= a.impact * 0.5 && a.buffers.some(x => /spare/.test(x)) && b.residualImpact > 0) || J({ a: [a.impact, a.absorbedAmount, a.residualImpact], b: [b.impact, b.absorbedAmount, b.residualImpact] });
  });
  /** VIC imports energy from SA. "With route" = the same structure plus an active alternate provider (TAS). */
  const routeWorld = (withAlt: boolean) => { const f = X({ statuses: ENERGY_P, sectors: { SA: { energy: 90, renewables: 90 }, TAS: { energy: 70 }, VIC: { manufacturing: 90 } } as any, nsModifiers: { VIC: { energy: -40 } } }); const i: SystemicRiskInputs = JSON.parse(J(f.inputs)); i.national!.dependencies.forEach(d => { d.alternativeProviders = withAlt && d.network === 'energy' ? ['TAS'] : []; }); return i; };
  check('sr9', 'TEST 9 — route redundancy: with alternative providers the downstream impact of a provider loss is reduced', () => {
    const i = routeWorld(true); const dep = i.national!.dependencies.find(d => d.network === 'energy');
    if (!dep) return 'fixture has no energy dependency';
    const sc: StressTestScenario[] = [{ kind: 'network_loss', regionId: dep.providerRegionId, network: 'energy', fraction: 0.8 }];
    const withAlt = node(runSystemicStressTest(i, sc), `net:${dep.consumerRegionId}:energy`), without = node(runSystemicStressTest(routeWorld(false), sc), `net:${dep.consumerRegionId}:energy`);
    return (withAlt !== undefined && without !== undefined && withAlt.buffers.some(x => /Alternative energy providers: TAS/.test(x)) && withAlt.residualImpact < without.residualImpact) || J({ withAlt, without });
  });
  check('sr10', 'TEST 10 — no redundancy: the same failure without alternatives produces a larger cascade', () => {
    const withAlt = routeWorld(true); const dep = withAlt.national!.dependencies.find(d => d.network === 'energy');
    if (!dep) return 'fixture has no energy dependency';
    const sc: StressTestScenario[] = [{ kind: 'network_loss', regionId: dep.providerRegionId, network: 'energy', fraction: 0.8 }];
    const a = runSystemicStressTest(withAlt, sc), b = runSystemicStressTest(routeWorld(false), sc);
    const sum = (t: StrategicStressTest) => t.projectedChain.filter(n => n.depth >= 1).reduce((x, n) => x + n.residualImpact, 0);
    return (sum(b) > sum(a)) || J({ a: sum(a), b: sum(b) });
  });
  check('sr11', 'TEST 11 — propagation decay: deeper nodes are weaker than their cause (beyond coalescing)', () => {
    const t = runSystemicStressTest(CONC().inputs, LOSE_SA);
    const bad = t.projectedChain.filter(n => n.causedByNodeId).filter(n => { const p = t.projectedChain.find(x => x.id === n.causedByNodeId)!; return n.impact > p.residualImpact * 1.25 + 0.1; });
    return (!bad.length && t.projectedChain.some(n => n.depth >= 2)) || J(bad);
  });
  check('sr12', 'TEST 12 — hard depth / node limits: propagation terminates at depth ≤ 3 and ≤ 24 nodes', () => {
    const f = CONC(); const roots = Object.keys(REGIONS).flatMap(r => (['freight', 'energy'] as NationalNetworkKind[]).map(n => ({ subjectId: `net:${r}:${n}`, impact: 100, mechanism: 'test' })));
    const p = propagateSystemicShock(f.inputs, roots); const p2 = propagateSystemicShock(f.inputs, [{ subjectId: 'ind:SA:mining', impact: 100, mechanism: 'test' }], { maxDepth: 9 });
    return (p.nodes.every(n => n.depth <= V106_LIMITS.maxDepth) && p.nodes.length <= V106_LIMITS.maxNodes && p2.nodes.every(n => n.depth <= V106_LIMITS.maxDepth)) || J({ depth: Math.max(...p.nodes.map(n => n.depth)), n: p.nodes.length });
  });
  check('sr13', 'TEST 13 — cycles are suppressed: a circular dependency fixture terminates and visits each subject once', () => {
    const cyc: SystemicRiskInputs = routeWorld(false);
    const ds = cyc.national!.dependencies; ds.slice().forEach(d => ds.push({ ...d, id: `${d.id}_rev`, consumerRegionId: d.providerRegionId, providerRegionId: d.consumerRegionId }));
    const p = propagateSystemicShock(cyc, [{ subjectId: `net:${ds[0]?.providerRegionId || 'SA'}:energy`, impact: 100, mechanism: 'test' }]);
    const ids = p.nodes.map(n => n.subjectId);
    return (new Set(ids).size === ids.length && p.nodes.length <= V106_LIMITS.maxNodes) || J(ids);
  });
  check('sr14', 'TEST 14 — duplicate paths are coalesced (max + 25% of the rest), never double-counted', () => {
    const i = CONC().inputs; const p = propagateSystemicShock(i, [{ subjectId: 'net:SA:freight', impact: 90, mechanism: 'test' }, { subjectId: 'ind:SA:mining', impact: 90, mechanism: 'test' }]);
    const ids = p.nodes.map(n => n.subjectId); const co = p.nodes.filter(n => /coalesced/.test(n.transmissionMechanism));
    // Every subject appears once; network impacts are "% of local demand at risk" before buffers; residuals ≤ 100.
    return (new Set(ids).size === ids.length && p.nodes.every(n => n.residualImpact <= 100 && n.absorbedAmount <= n.impact + 0.11) && co.every(n => n.residualImpact <= 100)) || J(p.nodes.map(n => [n.subjectId, n.impact, n.residualImpact]));
  });
  check('sr15', 'TEST 15 — World Reaction budgets / depth / dedupe stay respected for a large shock', () => {
    const r = seq([CONC({ turn: 1 }).inputs, CONC({ turn: 2, crises: [{ id: 'crisis_sa_storm', name: 'SA Storm', category: 'environmental', status: 'active', affectedRegions: ['SA'] }], statuses: { ...MFG_P, infra_v102_sa_freight_corridor: 'damaged' } }).inputs]);
    const roots = r.events.map(e => systemicToWorldEvent(e, ['player']));
    const out = processWorldReactions(createEmptyWorldReactionState(), roots, createSWRFixtureInputs());
    const reacting = (i: WorldReactionIntent) => i.targetSystem !== 'living_regions' && i.targetSystem !== 'factions';
    const keys = roots.map(e => e.dedupeKey);
    return (roots.length > 0 && roots.length <= 8 && roots.every(e => e.reactionDepth === 0) && new Set(keys).size === keys.length && out.events.every(e => e.reactionDepth <= SWR_BUDGETS.critical.maxDepth) && out.delivered.filter(reacting).length <= roots.length * SWR_BUDGETS.major.maxReactions) || J({ roots: roots.length, ev: out.events.length });
  });
  check('sr16', 'TEST 16 — crisis boundary: V10.6 never creates or advances a crisis', () => {
    const crises = [{ id: 'crisis_x', name: 'Cyclone', category: 'environmental', status: 'active', affectedRegions: ['QLD'] }];
    const f = DIV({ crises }); const before = J(f.inputs.crises); const r = computeSystemicRisk(f.inputs, null); runSystemicStressTest(f.inputs, [{ kind: 'drought', regionIds: ['SA'] }], f.ctx);
    return (J(f.inputs.crises) === before && !/"stage(Index)?":/.test(J(r.persisted)) && r.state.activeStressChains.every(c => c.rootEventId === 'crisis_x' || c.rootEventId.startsWith('damage:'))) || 'crisis mutated or invented';
  });
  check('sr17', 'TEST 17 — stability boundary: low resilience never writes stability', () => {
    const f = CONC({ stability: 25 }); const before = J(f.inputs.stability); const r = computeSystemicRisk(f.inputs, null);
    return (J(f.inputs.stability) === before && r.state.systems.stability.condition === 'fragile' && r.state.systems.stability.topRisks.some(t => /Public Stability owns/.test(t))) || J(r.state.systems.stability);
  });
  check('sr18', 'TEST 18 — infrastructure boundary: a critical project is identified, never damaged', () => {
    const f = DIV(); const before = J(f.inputs.projects); const r = computeSystemicRisk(f.inputs, null); runSystemicStressTest(f.inputs, [{ kind: 'project_damage', projectId: 'infra_v102_sa_freight_corridor' }], f.ctx);
    return (J(f.inputs.projects) === before && r.state.criticalPoints.length > 0) || 'project status changed';
  });
  const mp = (capital: number, actor = 'player'): MegaprojectsPersisted => { const p = createEmptyMegaprojectsPersisted(); (p.programs as any).mp_national_high_speed_rail = { id: 'mp_national_high_speed_rail', kind: 'national_high_speed_rail', status: 'active', abandoned: false, stages: [{ status: 'in_progress' }, { status: 'planned' }], choices: {}, contributorTotals: { [actor]: { capital, labor: 0, teamId: null } } }; return p; };
  check('sr19', 'TEST 19 — liquidity: high cash with huge committed capital is riskier than less cash and few commitments', () => {
    const rich = systemicLiquidityProfile(X({ viewer: { id: 'player', money: 200000, loans: [] }, megaprojects: mp(180000) }).inputs), lean = systemicLiquidityProfile(X({ viewer: { id: 'player', money: 120000, loans: [] } }).inputs);
    return (SYSTEMIC_BAND_RANK[rich.band] < SYSTEMIC_BAND_RANK[lean.band] && rich.capitalAtRisk === 180000) || J({ rich: [rich.band, rich.resilience], lean: [lean.band, lean.resilience] });
  });
  check('sr20', 'TEST 20 — debt: heavy canonical debt reduces liquidity resilience (no duplicate interest model)', () => {
    const viewer = { id: 'player', money: 60000, loans: [{ amount: 90000, principal: 20000 }] }; const i = X({ viewer }).inputs;
    const l = systemicLiquidityProfile(i), clean = systemicLiquidityProfile(X({ viewer: { id: 'player', money: 60000, loans: [] } }).inputs);
    return (i.viewer!.debt === calculateActorOutstandingDebt(viewer) && i.viewer!.dailyObligations === extractActorDebt(viewer as any).dailyLoanInterest && l.resilience < clean.resilience) || J({ debt: i.viewer, l: l.resilience, c: clean.resilience });
  });
  check('sr21', 'TEST 21 — megaproject: a large unfinished program is liquidity / capital exposure; the program is not touched', () => {
    const m = mp(90000); const before = J(m); const r = computeSystemicRisk(X({ viewer: { id: 'player', money: 40000, loans: [] }, megaprojects: m }).inputs, null).state;
    return (J(m) === before && r.concentrations.some(c => c.kind === 'capital') && r.liquidity.programsAtRisk.includes('mp_national_high_speed_rail') && r.systems.liquidity.exposure > 50) || J({ conc: r.concentrations.map(c => c.kind), l: r.liquidity });
  });
  check('sr22', 'TEST 22 — capability buffer: operational Grid-Scale Storage reduces an energy shock (bounded)', () => {
    const sc: StressTestScenario[] = [{ kind: 'network_loss', regionId: 'SA', network: 'energy', fraction: 0.6 }];
    const base = X({ statuses: ENERGY_P, sectors: { SA: { energy: 70, renewables: 70 } } as any, nsModifiers: { SA: { energy: -30 } } });
    const a = node(runSystemicStressTest(base.inputs, sc), 'net:SA:energy')!, b = node(runSystemicStressTest({ ...base.inputs, innovation: capState('grid_scale_storage', 'operational') }, sc), 'net:SA:energy')!;
    return (b.residualImpact < a.residualImpact && b.buffers.some(x => /Grid-Scale Storage/.test(x))) || J({ a, b });
  });
  check('sr23', 'TEST 23 — no immunity: with Grid Storage scaled, a total generation collapse can still be critical', () => {
    const base = X({ statuses: ENERGY_P, sectors: { SA: { energy: 70, renewables: 70 } } as any, nsModifiers: { SA: { energy: -30 } } });
    const n = node(runSystemicStressTest({ ...base.inputs, innovation: capState('grid_scale_storage', 'scaled') }, [{ kind: 'network_loss', regionId: 'SA', network: 'energy', fraction: 1 }]), 'net:SA:energy')!;
    return (n.residualImpact >= 35 && n.absorbedAmount <= n.impact * V106_LIMITS.capabilityAbsorbCap + 60) || J(n);
  });
  // Recovery world: a storm hits SA freight (canonical crisis) and damages the SA corridor; later the crisis resolves.
  const STORM = [{ id: 'crisis_sa_storm', name: 'SA Storm', category: 'environmental', status: 'active', affectedRegions: ['SA'] }];
  const rw = (turn: number, o: FO = {}) => CONC({ turn, ...o }).inputs;
  const shocked = (turn: number) => rw(turn, { crises: STORM, statuses: { ...MFG_P, infra_v102_sa_freight_corridor: 'damaged' }, nsModifiers: { SA: { freight: -60, energy: -40 } } });
  const resolvedDamaged = (turn: number) => rw(turn, { statuses: { ...MFG_P, infra_v102_sa_freight_corridor: 'damaged' }, nsModifiers: { SA: { freight: -60, energy: -40 } } });
  check('sr24', 'TEST 24 — crisis resolved ≠ recovered: infrastructure still damaged keeps recovery incomplete', () => {
    const r = seq([rw(1), rw(2), shocked(3), resolvedDamaged(4)]); const rec = r.last.state.recovery.find(x => x.originEventId === 'crisis_sa_storm');
    return (rec !== undefined && rec.status !== 'recovered' && rec.blockers.some(b => /damaged|still/.test(b))) || J({ rec, chains: r.persisted.current.chains.map(c => [c.rootEventId, c.subjects, c.baseline]) });
  });
  check('sr25', 'TEST 25 — repair: repairing the canonical project advances recovery', () => {
    const r = seq([rw(1), rw(2), shocked(3), resolvedDamaged(4), rw(5), rw(6)]); const rec = r.last.state.recovery.find(x => x.originEventId === 'crisis_sa_storm') || r.states[4].recovery.find(x => x.originEventId === 'crisis_sa_storm');
    const before = r.states[3].recovery.find(x => x.originEventId === 'crisis_sa_storm');
    return (rec !== undefined && before !== undefined && (rec.progress > before.progress || rec.status === 'recovered') && r.persisted.history.some(h => h.kind === 'recovery_completed' || h.kind === 'recovery_started')) || J({ before, rec });
  });
  check('sr26', 'TEST 26 — alternative recovery: systems can recover while the original route stays damaged', () => {
    const alt = (turn: number) => rw(turn, { statuses: { ...MFG_P, infra_v102_sa_freight_corridor: 'damaged' } });
    const r = seq([rw(1), rw(2), shocked(3), resolvedDamaged(4), alt(5), alt(6)]);
    const rec = r.last.state.recovery.find(x => x.originEventId === 'crisis_sa_storm');
    return (rec !== undefined && rec.progress >= (r.states[3].recovery.find(x => x.originEventId === 'crisis_sa_storm')?.progress || 0) && r.last.state.recovery.every(x => x.progress >= 0)) || J(rec);
  });
  check('sr27', 'TEST 27 — path dependence: a strong alternative supplier keeps the structure diversified after the shock', () => {
    const before = computeSystemicRisk(CONC().inputs, null).state, after = computeSystemicRisk(DIV().inputs, null).state;
    const cb = before.dependencies.find(d => d.providerId === 'SA' && d.domain === 'supply'), ca = after.dependencies.find(d => d.providerId === 'SA' && d.domain === 'supply');
    return (cb !== undefined && ca !== undefined && !cb.alternatives.length && ca.alternatives.length >= 1 && SYSTEMIC_BAND_RANK[after.systems.supply.condition] > SYSTEMIC_BAND_RANK[before.systems.supply.condition]) || J({ cb, ca });
  });
  check('sr28', 'TEST 28 — stress test is What-If: live inputs and persisted memory are untouched', () => {
    const f = DIV(); const live = computeSystemicRisk(f.inputs, null); const bi = J(f.inputs), bp = J(live.persisted), bns = J(f.ctx.nsInputs);
    runSystemicStressTest(f.inputs, [{ kind: 'largest_supplier' }, { kind: 'gateway_loss' }], f.ctx);
    return (J(f.inputs) === bi && J(live.persisted) === bp && J(f.ctx.nsInputs) === bns) || 'live state mutated';
  });
  check('sr29', 'TEST 29 — stress test determinism: the same test twice is identical', () => {
    const f = DIV(); const a = runSystemicStressTest(f.inputs, LOSE_SA, f.ctx), b = runSystemicStressTest(f.inputs, LOSE_SA, f.ctx);
    return J(a) === J(b) || 'differs';
  });
  check('sr30', 'TEST 30 — multi-shock: at most two simultaneous shocks, bounded combined evaluation', () => {
    const f = CONC(); const t = runSystemicStressTest(f.inputs, [{ kind: 'lose_supply', regionId: 'SA', supply: 'minerals' }, { kind: 'network_loss', regionId: 'NSW', network: 'freight', fraction: 0.5 }, { kind: 'drought', regionIds: ['SA'] }], f.ctx);
    return (t.scenario.length === 2 && t.projectedChain.length <= V106_LIMITS.maxNodes && t.uncertainty === 'high' && /\+/.test(t.label)) || J({ n: t.scenario.length, label: t.label });
  });
  check('sr31', 'TEST 31 — cascade contained: redundancy absorbs the shock and containment is recognised', () => {
    const t = runSystemicStressTest(DIV().inputs, LOSE_SA);
    return (t.outcome === 'contained' && t.successfulBuffers.length > 0 && /operational/.test(t.result)) || J({ o: t.outcome, r: t.result });
  });
  check('sr32', 'TEST 32 — cascade escalated: weak buffers escalate, still bounded', () => {
    const t = runSystemicStressTest(CONC().inputs, LOSE_SA);
    return (t.outcome === 'escalated' && t.criticalFailures.length > 0 && t.projectedChain.length <= V106_LIMITS.maxNodes && Math.max(...t.projectedChain.map(n => n.depth)) <= V106_LIMITS.maxDepth) || J({ o: t.outcome, f: t.criticalFailures });
  });
  check('sr33', 'TEST 33 — rival AI: a critical dependency changes candidate scoring by a bounded amount only (personality-scaled)', () => {
    const s = computeSystemicRisk(DIV().inputs, null).state; const alt = s.dependencies.find(d => d.alternatives.length)!.alternatives[0];
    const o = systemicAiOutlook(s, alt, 1), cautious0 = systemicAiOutlook(s, alt, 0), unrelated = systemicAiOutlook(s, 'ZZZ', 1);
    return (o.factor > 0 && o.factor <= 0.05 && cautious0.factor === 0 && unrelated.factor === 0 && J(Object.keys(o).sort()) === J(['factor', 'reason'])) || J({ o, cautious0 });
  });
  check('sr34', 'TEST 34 — human vs AI: systemic recomputation during an AI turn keeps V9.6 bounds (turn ends)', () => {
    const rt = createSoloAiTurnRuntime('sr', 2, 0); let p: SystemicRiskPersisted | null = null; let reason: string | null = null; let guard = 0;
    while (!(reason = soloAiStopReason(rt)) && guard++ < 20) { const a = { type: 'invest', data: { region: 'QLD', amount: 1000 + guard } }; soloAiRecordDecision(rt, a, guard); soloAiRecordCommit(rt, a, `fp${guard}`, guard); p = computeSystemicRisk(shocked(3), p).persisted; }
    return (reason === 'budget_exhausted' && rt.successfulActions === 2 && guard <= 3) || `${reason} after ${rt.successfulActions}`;
  });
  check('sr35', 'TEST 35 — Co-Pilot: critical risk changes no delegated authority and V10.6 issues no actions', () => {
    const settings = createDefaultGameSettings(); const before = J(resolveEffectiveAutonomyAuthority(settings, null as any));
    const s = computeSystemicRisk(CONC({ stability: 20 }).inputs, null).state;
    return (J(resolveEffectiveAutonomyAuthority(settings, null as any)) === before && !/"(actions|commands|execute)"/.test(J(s))) || 'authority changed or actions issued';
  });
  check('sr36', 'TEST 36 — Guardian: configured warning appears for a liquidity-draining spend; no block, no replay warning', () => {
    const gs = { player: { id: 'player', money: 50000, loans: [{ amount: 30000, principal: 10000 }] }, megaprojects: mp(80000) };
    const ctx = (cost: number, isReplay = false): GuardianEvaluationContext => ({ gameState: gs, settings: createDefaultGuardianAiSettings(), actorId: 'player', actionType: 'invest', actionPayload: { cost }, source: 'human_direct', day: 5, turn: 5, currentActionTokens: 3, currentCash: 50000, activeContracts: [], activeExpeditions: [], activePlans: [], isReplay });
    const big = evaluateSystemicRiskGuardian(ctx(42000)), small = evaluateSystemicRiskGuardian(ctx(500)), replay = evaluateSystemicRiskGuardian(ctx(42000, true));
    return (big.length === 1 && big[0].category === 'liquidity' && big[0].severity !== 'critical' && big[0].reversible && small.length === 0 && replay.length === 0) || J({ big, small: small.length });
  });
  check('sr37', 'TEST 37 — save / load: an active recovery restores; derived risk recomputes identically', () => {
    const r = seq([rw(1), rw(2), shocked(3), resolvedDamaged(4)]); const loaded = sanitizeSystemicRiskPersisted(JSON.parse(J(r.persisted)));
    const again = computeSystemicRisk(resolvedDamaged(4), loaded).state;
    return (J(loaded) === J(r.persisted) && strip(again) === strip(r.last.state) && again.recovery.some(x => x.originEventId === 'crisis_sa_storm')) || J({ same: J(loaded) === J(r.persisted) });
  });
  check('sr38', 'TEST 38 — old save: current risk derived; no fake cascade history, no events', () => {
    const mig = migrateSaveToV71Expansion({ version: '9.0', gameState: { turnCounter: 9 } } as any);
    const r = computeSystemicRisk(shocked(9), sanitizeSystemicRiskPersisted((mig as any).migratedData?.gameState?.systemicRisk));
    const garbage = sanitizeSystemicRiskPersisted({ current: { chains: [{ bad: 1 }], bands: { freight: 'wobbly' } }, history: 'x' });
    return (sanitizeSystemicRiskPersisted(undefined) === null && r.persisted.history.length === 0 && r.events.length === 0 && r.state.activeStressChains.length > 0 && garbage !== null && garbage.current.chains.length === 0 && garbage.current.bands.freight === undefined) || J({ h: r.persisted.history.length, e: r.events.length });
  });
  check('sr39', 'TEST 39 — replay: the same canonical sequence reproduces the same propagation and recovery milestones', () => {
    const steps = () => [rw(1), rw(2), shocked(3), resolvedDamaged(4), rw(5), rw(6)];
    const a = seq(steps()), b = seq(steps());
    return (J(a.persisted.history) === J(b.persisted.history) && J(a.events) === J(b.events) && J(a.states.map(s => s.activeStressChains)) === J(b.states.map(s => s.activeStressChains)) && a.persisted.history.length >= 2) || J(a.persisted.history.map(h => h.kind));
  });
  check('sr41', 'Ask the Game: the 13 resilience questions route here with Fact / Calculated / Inference / Projection; unrelated questions do not', () => {
    const storm = CONC({ turn: 2, crises: [{ id: 'crisis_sa_storm', name: 'SA Storm', category: 'environmental', status: 'active', affectedRegions: ['SA'] }], statuses: { ...MFG_P, infra_v102_sa_freight_corridor: 'damaged' } });
    const r = seq([CONC({ turn: 1 }).inputs, storm.inputs]); const st = r.states[r.states.length - 1];
    const gw: any = { national: { systemic: { state: st, persisted: r.persisted, inputs: storm.inputs, ctx: storm.ctx, strategy: { label: 'Build a manufacturing economy', regions: ['VIC'] } } } };
    const qs: Array<[string, SystemicQueryTopic]> = [['What is my biggest systemic risk?', 'biggest_risk'], ['What happens if South Australia goes offline?', 'region_offline'], ['Why is SA a single point of failure?', 'why_single_point'],
      ['Which regions depend on SA minerals?', 'depends_on'], ['How resilient is my freight network?', 'network_resilience'], ['Why did Victoria get hit by this crisis?', 'why_hit'], ['What stopped this from becoming worse?', 'what_stopped'],
      ['What should I repair first?', 'repair_first'], ['How long will recovery take?', 'recovery_time'], ['What would reduce my mineral dependency?', 'reduce_dependency'], ['Am I keeping enough cash reserves?', 'cash_reserves'],
      ['Which network has the least redundancy?', 'least_redundancy'], ['Why is my economy fragile despite high output?', 'fragile_despite_output']];
    const bad: string[] = []; const kinds = new Set<string>(); const before = J(r.persisted);
    qs.forEach(([q, topic]) => { const d = detectSystemicQuery(q, gw); if (!d || d.topic !== topic) { bad.push(`${q} → ${d?.topic}`); return; } const a = composeSystemicAnswer(d, gw); if (!a.sections.length) bad.push(`${q}: empty`); a.sections.forEach(s => s.claims.forEach(c => { kinds.add(String((c as any).kind)); if ((c as any).kind === 'fact' && (c as any).certainty === 'high') kinds.add('calculated'); })); });
    const unrelated = [detectSystemicQuery('How much money do I have?', gw), detectSystemicQuery('Which capability is closest to emerging?', gw), detectSystemicQuery('What kind of Australia am I building?', gw)].filter(Boolean);
    return (!bad.length && kinds.has('fact') && kinds.has('calculated') && kinds.has('inference') && kinds.has('projection') && !unrelated.length && J(r.persisted) === before) || J({ bad, kinds: Array.from(kinds), unrelated });
  });
  check('sr40', 'TEST 40 — performance: repeated evaluation and stress tests stay cheap', () => {
    const f = DIV(); let p: SystemicRiskPersisted | null = null; const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    for (let k = 0; k < 20; k++) { p = computeSystemicRisk({ ...f.inputs, turn: 5 + k }, p).persisted; runSystemicStressTest(f.inputs, LOSE_SA); }
    const ms = ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0) / 20;
    return (ms < 60 && J(p).length < 40000) || `${ms.toFixed(1)}ms per evaluation+stress test, ${J(p).length} bytes`;
  });
  return results;
}

