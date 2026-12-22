// <imports> written by `npm run imports`: do not edit this block
import { PRESET_INFRASTRUCTURE_PROJECTS, REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { createDefaultGameSettings } from '../../../src/game/data/default-settings';
import { evaluateNeutralMatchVictory } from '../../../src/game/assistants/guardian';
import { migrateSaveToV71Expansion } from '../../../src/game/assistants/command-center';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { type LRSector } from '../../../src/game/world/living-regions';
import { V93_INFRASTRUCTURE_PROJECTS } from '../../../src/game/rules/scenarios-and-dilemmas';
import { createSoloAiTurnRuntime, soloAiRecordCommit, soloAiRecordDecision, soloAiStopReason } from '../../../src/game/rival/turn-controller';
import { computeNationalSystems, type NationalCorridorDef } from '../../../src/game/world/national-systems';
import { computeIndustriesSupplyChains } from '../../../src/game/world/industries';
import { computeStrategicInfrastructureNetworks } from '../../../src/game/world/infrastructure';
import { createEmptyMegaprojectsPersisted, type MegaprojectsPersisted } from '../../../src/game/world/megaprojects';
import {
  buildNationalDevelopmentDebrief, buildNationalDevelopmentInputs, composeNationalDevelopmentAnswer, computeNationalDevelopment,
  createEmptyNationalDevelopmentMemory, detectNationalDevelopmentQuery, NATIONAL_DIRECTIONS, type NationalDevelopmentDerivedEvent,
  type NationalDevelopmentDirectionId, type NationalDevelopmentInputs, type NationalDevelopmentPersisted, nationalDevelopmentPlayLine,
  type NationalDevelopmentProfile, type NationalDevelopmentQueryTopic, nationalDevelopmentToWorldEvent, nationalDirectionAiOutlook,
  type NationalDirectionScore, nationalStrategyAlignment, projectNationalDevelopment, sanitizeNationalDevelopmentPersisted, selectNationalDirection,
  V104_LIMITS, V104_THRESHOLDS, validateNationalDevelopmentProfile,
} from '../../../src/game/world/development-strategy';
import { createInfraNetworkFixtureWorld } from './infrastructure';
// </imports>
/** Fixture: canonical project statuses + Living-Regions-style sectors → V10.0 → V10.1 → V10.2 → V10.4 inputs. */
export function createNationalDevelopmentFixtureInputs(o: { statuses?: Record<string, string>; sectors?: Record<string, Partial<Record<LRSector, number>>>; turn?: number; corridors?: NationalCorridorDef[];
  megaprojects?: MegaprojectsPersisted | null; contracts?: Array<{ contractType: string; regionId: string | null; status: string; assignedActorId: string | null }>; owners?: Record<string, 'you' | 'rival' | 'neutral'>;
  viewer?: NationalDevelopmentInputs['viewer']; contributions?: Record<string, Record<string, number>> } = {}): NationalDevelopmentInputs {
  const turn = o.turn ?? 5;
  const w = createInfraNetworkFixtureWorld({ statuses: o.statuses, sectors: o.sectors, corridors: o.corridors, turn, contributions: o.contributions });
  const ns = computeNationalSystems(w.nsi).state; const ind = computeIndustriesSupplyChains({ ...w.ii, national: ns }).state;
  const net = computeStrategicInfrastructureNetworks({ ...w.xi, national: ns, industries: ind }).state;
  const lr: any = { regions: Object.fromEntries(Object.keys(REGIONS).map(c => [c, { sectors: o.sectors?.[c] || {}, development: { score: 20 }, momentum: { value: 0 }, stability: { value: 60 } }])) };
  const projects = [...PRESET_INFRASTRUCTURE_PROJECTS, ...V93_INFRASTRUCTURE_PROJECTS].map(p => ({ ...p, status: o.statuses?.[p.id] || (p.status === 'locked' ? 'locked' : 'unlocked'), contributions: o.contributions?.[p.id] || {} }));
  return buildNationalDevelopmentInputs({ turn, lr, national: ns, industries: ind, networks: net, megaprojects: o.megaprojects ?? null, projects, contracts: o.contracts || [], owners: o.owners || {}, viewer: o.viewer ?? null });
}


export function runV104NationalDevelopmentSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const A = (...ids: string[]) => Object.fromEntries(ids.map(i => [i, 'active']));
  type FO = Parameters<typeof createNationalDevelopmentFixtureInputs>[0];
  const I = (o: FO = {}) => createNationalDevelopmentFixtureInputs(o);
  const run = (i: NationalDevelopmentInputs, prev: NationalDevelopmentPersisted | null = null) => computeNationalDevelopment(i, prev);
  const strip = (p: NationalDevelopmentProfile) => JSON.stringify({ ...p, computeMs: 0 });
  const sc = (p: NationalDevelopmentProfile, d: NationalDevelopmentDirectionId) => p.scores.find(s => s.directionId === d)?.score ?? 0;
  const valid = (p: NationalDevelopmentProfile, s?: NationalDevelopmentPersisted) => { const v = validateNationalDevelopmentProfile(p, s); return v.length ? v.join('; ') : true; };
  // Archetype worlds (real canonical projects; Living Regions sectors drive V10.1 industry strength).
  const RES_P = A('infra_v93_qld_port_automated', 'infra_v93_qld_port_partnership', 'infra_v93_wa_remote_logistics', 'infra_v93_wa_freight_rail', 'infra_v93_nt_gateway', 'infra_inland_rail_qld');
  const RES_S = { WA: { mining: 85, logistics: 50 }, QLD: { mining: 70, trade: 40 }, NT: { mining: 65 } };
  const MFG_P = A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal', 'infra_v102_nsw_interstate_rail', 'infra_inland_rail_qld', 'infra_snowy_nsw', 'infra_v102_sa_freight_corridor');
  const MFG_S = { VIC: { manufacturing: 85 }, NSW: { manufacturing: 70 }, SA: { manufacturing: 65, energy: 50 }, WA: { mining: 70 } };
  const TECH_P = A('infra_tech_park_act', 'infra_v93_act_research_campus', 'infra_v93_vic_data_center', 'infra_subsea_nt', 'infra_snowy_nsw');
  const TECH_S = { ACT: { technology: 80, research: 85 }, NSW: { technology: 75 }, VIC: { research: 70, technology: 60 } };
  const REN_P = A('infra_v93_sa_renewable_grid', 'infra_v93_qld_renewable_grid', 'infra_wind_tas', 'infra_snowy_nsw', 'infra_hydrogen_wa');
  const REN_S = { SA: { renewables: 85, energy: 75 }, TAS: { renewables: 80, energy: 70 }, QLD: { renewables: 60, energy: 55 } };
  const TRD_P = A('infra_v93_nsw_port', 'infra_v93_qld_port_partnership', 'infra_v93_qld_port_automated', 'infra_inland_rail_qld', 'infra_v102_nsw_interstate_rail', 'infra_v102_vic_freight_terminal');
  const TRD_S = { NSW: { trade: 80, logistics: 70 }, QLD: { trade: 70, logistics: 60 }, VIC: { trade: 65, logistics: 60 } };
  const resW = (turn = 5) => I({ statuses: RES_P, sectors: RES_S, turn });
  const mfgW = (turn = 5) => I({ statuses: MFG_P, sectors: MFG_S, turn });
  /** After a manufacturing transformation: the resource base (sectors + export infrastructure) is still there. */
  const pivotW = (turn: number) => I({ statuses: { ...RES_P, ...MFG_P }, sectors: { ...RES_S, VIC: { manufacturing: 90 }, NSW: { manufacturing: 85 }, SA: { manufacturing: 80, energy: 50 }, QLD: { mining: 55, manufacturing: 70, trade: 40 }, WA: { mining: 70, logistics: 50 } }, turn });
  /** Runs a sequence of (turn, inputs) through the persisted memory; returns the last result + all events. */
  const seq = (steps: Array<NationalDevelopmentInputs>, start: NationalDevelopmentPersisted | null = null) => {
    let s = start; let last: ReturnType<typeof computeNationalDevelopment> | null = null; const events: NationalDevelopmentDerivedEvent[] = []; const profiles: NationalDevelopmentProfile[] = [];
    steps.forEach(i => { last = computeNationalDevelopment(i, s); s = last.persisted; events.push(...last.events); profiles.push(last.profile); });
    return { last: last!, events, profiles, persisted: s! };
  };
  const turns = (from: number, to: number, f: (t: number) => NationalDevelopmentInputs) => { const out: NationalDevelopmentInputs[] = []; for (let t = from; t <= to; t++) out.push(f(t)); return out; };
  const mkScores = (o: Partial<Record<NationalDevelopmentDirectionId, number>>): NationalDirectionScore[] => NATIONAL_DIRECTIONS.map(d => ({ directionId: d, score: o[d] ?? 10, factors: [{ label: 'synthetic', value: 0.5, weight: 1, contribution: o[d] ?? 10, source: 'industries' as const, sourceId: 'test' }] })).sort((a, b) => b.score - a.score || a.directionId.localeCompare(b.directionId));

  check('nd1', 'TEST 1 — empty / early match: no fake national identity (primary null or confidence unclear); PLAY says "Still emerging"', () => {
    const p = run(I({ turn: 1 })).profile;
    const line = nationalDevelopmentPlayLine(p);
    return ((p.primaryDirection === null || p.confidenceBand === 'unclear') && line?.title === 'Still emerging' && valid(p) === true) || JSON.stringify({ prim: p.primaryDirection, band: p.confidenceBand, line, v: valid(p) });
  });
  check('nd2', 'TEST 2 — resource economy (mining + trade + freight + exports) → Resource Export direction emerges', () => {
    const p = run(resW()).profile;
    return (p.primaryDirection === 'resource_export_powerhouse' && p.scores[0].directionId === 'resource_export_powerhouse' && valid(p) === true) || JSON.stringify({ prim: p.primaryDirection, top: p.scores.slice(0, 3).map(s => [s.directionId, s.score]) });
  });
  check('nd3', 'TEST 3 — manufacturing (industry + inputs + energy + freight) → Manufacturing direction', () => {
    const p = run(mfgW()).profile;
    return (p.primaryDirection === 'advanced_manufacturing_economy' && valid(p) === true) || JSON.stringify({ prim: p.primaryDirection, top: p.scores.slice(0, 3).map(s => [s.directionId, s.score]) });
  });
  check('nd4', 'TEST 4 — technology (research + technology + digital + energy) → Technology & Research direction', () => {
    const p = run(I({ statuses: TECH_P, sectors: TECH_S })).profile;
    return (p.primaryDirection === 'technology_research_economy' && valid(p) === true) || JSON.stringify({ prim: p.primaryDirection, top: p.scores.slice(0, 3).map(s => [s.directionId, s.score]) });
  });
  check('nd5', 'TEST 5 — renewables + energy surplus + grid + hydrogen → Renewable direction', () => {
    const p = run(I({ statuses: REN_P, sectors: REN_S })).profile;
    return (p.primaryDirection === 'renewable_energy_powerhouse' && valid(p) === true) || JSON.stringify({ prim: p.primaryDirection, top: p.scores.slice(0, 3).map(s => [s.directionId, s.score]) });
  });
  check('nd6', 'TEST 6 — trade + ports + freight + gateways → Trade & Logistics direction', () => {
    const p = run(I({ statuses: TRD_P, sectors: TRD_S })).profile;
    return (p.primaryDirection === 'trade_logistics_hub' && valid(p) === true) || JSON.stringify({ prim: p.primaryDirection, top: p.scores.slice(0, 3).map(s => [s.directionId, s.score]) });
  });
  check('nd7', 'TEST 7 — multiple strong sectors + low dependency concentration + high regional diversity → Diversified Resilient becomes plausible', () => {
    const p = run(I({ statuses: A('infra_tech_park_act', 'infra_v93_vic_manufacturing', 'infra_v93_sa_renewable_grid', 'infra_v93_qld_port_partnership', 'infra_v93_wa_freight_rail', 'infra_v93_tas_tourism_precinct'),
      sectors: { WA: { mining: 70 }, ACT: { research: 70, technology: 60 }, VIC: { manufacturing: 70 }, SA: { renewables: 70, energy: 65 }, NSW: { trade: 60, finance: 70 }, QLD: { tourism: 70, agriculture: 60 }, TAS: { agriculture: 60, renewables: 50 } } })).profile;
    const d = sc(p, 'diversified_resilient_economy');
    return (d >= V104_THRESHOLDS.entry && p.scores[0].directionId === 'diversified_resilient_economy' && p.dimensions.regionalDiversity >= 60) || JSON.stringify({ d, top: p.scores.slice(0, 3).map(s => [s.directionId, s.score]), dims: p.dimensions });
  });
  check('nd8', 'TEST 8 — one extremely strong WA mining region scores weaker than a genuinely broad resource economy', () => {
    const one = run(I({ statuses: RES_P, sectors: { WA: { mining: 100, logistics: 80 } } })).profile, broad = run(resW()).profile;
    return (sc(one, 'resource_export_powerhouse') < sc(broad, 'resource_export_powerhouse') - 5) || `${sc(one, 'resource_export_powerhouse')} vs ${sc(broad, 'resource_export_powerhouse')}`;
  });
  check('nd9', 'TEST 9 — manufacturing dominant + renewables strong → Primary Manufacturing, Secondary Renewable', () => {
    const p = run(I({ statuses: { ...MFG_P, ...A('infra_v93_sa_renewable_grid', 'infra_wind_tas') }, sectors: { ...MFG_S, SA: { manufacturing: 65, energy: 65, renewables: 70 }, TAS: { renewables: 65, energy: 55 } } })).profile;
    return (p.primaryDirection === 'advanced_manufacturing_economy' && p.secondaryDirection === 'renewable_energy_powerhouse' && valid(p) === true) || JSON.stringify({ prim: p.primaryDirection, sec: p.secondaryDirection, top: p.scores.slice(0, 3).map(s => [s.directionId, s.score]) });
  });
  check('nd10', 'TEST 10 — hysteresis: two nearly tied, fluctuating directions do not flip every turn', () => {
    let mem = createEmptyNationalDevelopmentMemory(); const prims: string[] = [];
    for (let t = 1; t <= 12; t++) {
      const sres = t === 1 ? 60 : t % 2 ? 61 : 58, strd = t === 1 ? 50 : t % 2 ? 58 : 61;
      mem = selectNationalDirection(mkScores({ resource_export_powerhouse: sres, trade_logistics_hub: strd }), mem, t, 6).mem; prims.push(String(mem.primary?.id));
    }
    return (prims.every(x => x === 'resource_export_powerhouse') && !mem.transition) || prims.join(',');
  });
  check('nd11', 'TEST 11 — pivot: Resource established → sustained manufacturing transformation → transitioning, then Manufacturing established only after the structural threshold', () => {
    const a = seq([...turns(1, 6, resW), ...turns(7, 18, pivotW)]);
    const est = a.profiles[5];
    const transIdx = a.profiles.findIndex(p => p.directionMomentum === 'transitioning');
    const switchIdx = a.profiles.findIndex(p => p.primaryDirection === 'advanced_manufacturing_economy');
    const estIdx = a.profiles.findIndex(p => p.primaryDirection === 'advanced_manufacturing_economy' && (p.confidenceBand === 'established' || p.confidenceBand === 'strongly_established'));
    return (est.primaryDirection === 'resource_export_powerhouse' && est.confidenceBand === 'established' && transIdx >= 6 && switchIdx > transIdx + 2 && estIdx > switchIdx
      && a.events.some(e => e.kind === 'national_strategy_transition_started') && a.events.some(e => e.kind === 'national_strategy_transition_completed'))
      || JSON.stringify({ est: [est.primaryDirection, est.confidenceBand], transIdx, switchIdx, estIdx, seq: a.profiles.map(p => `${p.primaryDirection?.slice(0, 4)}:${p.confidenceBand.slice(0, 4)}:${p.directionMomentum.slice(0, 4)}:${sc(p, 'resource_export_powerhouse')}/${sc(p, 'advanced_manufacturing_economy')}`) });
  });
  check('nd12', 'TEST 12 — legacy strength: after the pivot the resource base remains a legacy / supporting strength', () => {
    const p = seq([...turns(1, 6, resW), ...turns(7, 18, pivotW)]).last.profile;
    return (p.primaryDirection === 'advanced_manufacturing_economy' && (p.legacyStrengths.some(l => l.directionId === 'resource_export_powerhouse') || p.secondaryDirection === 'resource_export_powerhouse')) || JSON.stringify({ prim: p.primaryDirection, sec: p.secondaryDirection, legacy: p.legacyStrengths });
  });
  check('nd13', 'TEST 13 — completed AI Compute Network megaproject raises the technology score but forces no classification', () => {
    const mp = createEmptyMegaprojectsPersisted();
    (mp.programs as any)['mp_ai'] = { id: 'mp_ai', kind: 'australian_ai_compute_network', status: 'completed', choices: {}, stages: [1, 2, 3].map(n => ({ status: 'completed', progressCapital: 20000, index: n })) };
    const base = run(I({ turn: 6 })).profile, withMp = run(I({ turn: 6, megaprojects: mp })).profile;
    return (sc(withMp, 'technology_research_economy') > sc(base, 'technology_research_economy') && withMp.primaryDirection !== 'technology_research_economy') || JSON.stringify({ b: sc(base, 'technology_research_economy'), w: sc(withMp, 'technology_research_economy'), prim: withMp.primaryDirection });
  });
  check('nd14', 'TEST 14 — manufacturing dependent on one mineral provider: direction stays Manufacturing, vulnerability highlights the dependence', () => {
    const p = run(mfgW()).profile;
    return (p.primaryDirection === 'advanced_manufacturing_economy' && p.vulnerabilities.some(v => v.category === 'dependency' && /Input Dependence/.test(v.label)) && p.dependencies.length > 0) || JSON.stringify({ prim: p.primaryDirection, vul: p.vulnerabilities.map(v => v.label), deps: p.dependencies.length });
  });
  check('nd15', 'TEST 15 — adding an alternative infrastructure route improves resilience without arbitrarily changing direction', () => {
    const a = run(mfgW()).profile, b = run(I({ statuses: { ...MFG_P, ...A('infra_v93_wa_freight_rail', 'infra_hsr_nsw_vic', 'infra_v93_nsw_port') }, sectors: MFG_S })).profile;
    const cp = (p: NationalDevelopmentProfile) => p.vulnerabilities.filter(v => v.category === 'network').length;
    return (b.primaryDirection === a.primaryDirection && (b.dimensions.networkResilience > a.dimensions.networkResilience || cp(b) < cp(a) || b.dimensions.infrastructureIntegration > a.dimensions.infrastructureIntegration)) || JSON.stringify({ a: [a.primaryDirection, a.dimensions.networkResilience, cp(a)], b: [b.primaryDirection, b.dimensions.networkResilience, cp(b)] });
  });
  check('nd16', 'TEST 16 — win-condition boundary: a stronger national profile never changes the configured winner (rival wins on cash)', () => {
    const strong = seq(turns(1, 8, resW));
    const state: any = { teamsById: { team_player: { actorIds: ['player'] }, team_ai: { actorIds: ['ai'] } }, actorsById: { player: { money: 10000 }, ai: { money: 60000 } } };
    const r1 = evaluateNeutralMatchVictory(state, { ...createDefaultGameSettings(), winCondition: 'money' } as any);
    const r2 = evaluateNeutralMatchVictory({ ...state, nationalDevelopment: strong.persisted, nationalDevelopmentProfile: strong.last.profile }, { ...createDefaultGameSettings(), winCondition: 'money' } as any);
    const deb = buildNationalDevelopmentDebrief(strong.last.profile, strong.persisted, null, { you: 'resource_export_powerhouse', rival: null, rivalName: 'Rival' });
    return (r1.winner === 'team_opponent' && r2.winner === 'team_opponent' && r2.playerScore === r1.playerScore && deb.some(l => /win condition/.test(l))) || JSON.stringify({ r1: r1.winner, r2: r2.winner });
  });
  check('nd17', 'TEST 17 — GI3: Technology strategy vs Resource direction → mismatch reported, GI3 strategy unchanged', () => {
    const p = run(resW()).profile; const strat = { label: 'Technology leadership', goals: [{ type: 'build_project', label: 'Build the research campus', regionId: 'ACT' }] };
    const before = JSON.stringify(strat); const al = nationalStrategyAlignment(p, strat);
    return ((al.alignment === 'LOW' || al.alignment === 'MODERATE') && al.implied.includes('technology_research_economy') && /dominates/.test(al.explanation) && JSON.stringify(strat) === before) || JSON.stringify(al);
  });
  check('nd18', 'TEST 18 — Auto Mode goal "Infrastructure Growth" does not make the direction Infrastructure-Led: direction stays derived', () => {
    const i = resW(); const withGoal: any = { ...i, autoModeGoal: 'infrastructure_growth', gi3Goal: 'infrastructure' };
    const a = run(i).profile, b = run(withGoal).profile;
    return (strip(a) === strip(b) && b.primaryDirection !== 'infrastructure_led_growth') || `${a.primaryDirection} / ${b.primaryDirection}`;
  });
  check('nd19', 'TEST 19 — rival AI reads the PUBLIC direction: bounded candidate-score context only, no extra action', () => {
    const p = seq(turns(1, 8, resW)).last.profile;
    const core = p.regionalContributions.find(c => c.role === 'core');
    const o = core ? nationalDirectionAiOutlook(p, core.regionId) : { factor: 0, reason: null };
    const early = nationalDirectionAiOutlook(run(I({ turn: 1 })).profile, 'WA');
    return (o.factor > 0 && o.factor <= 0.05 && Object.keys(o).sort().join(',') === 'factor,reason' && early.factor === 0) || JSON.stringify({ o, early, band: p.confidenceBand, core });
  });
  check('nd20', 'TEST 20 — human vs AI: recomputing the profile after each AI action does not change V9.6 turn termination', () => {
    const rt = createSoloAiTurnRuntime('nd', 2, 0); let prev: NationalDevelopmentPersisted | null = null; let reason: string | null = null; let guard = 0;
    while (!(reason = soloAiStopReason(rt)) && guard++ < 20) {
      const a = { type: 'invest', data: { region: 'WA', amount: 1000 + guard } };
      soloAiRecordDecision(rt, a, guard); soloAiRecordCommit(rt, a, `fp${guard}`, guard);
      prev = computeNationalDevelopment(resW(5), prev).persisted;
    }
    return (reason === 'budget_exhausted' && rt.successfulActions === 2 && guard <= 3) || `${reason} after ${rt.successfulActions} (${guard})`;
  });
  check('nd21', 'TEST 21 — Emerging → Established produces ONE meaningful World Reaction event (valid SWR adapter)', () => {
    const a = seq([...turns(1, 10, resW), resW(10), resW(10)]);
    const st = a.events.filter(e => e.kind === 'national_direction_strengthened');
    const swr = st[0] ? nationalDevelopmentToWorldEvent(st[0], ['player']) : null;
    return (st.length === 1 && !!swr && swr.sourceSystem === 'national_development' && swr.kind === 'national_direction_strengthened' && swr.reactionDepth === 0 && /^nd:/.test(swr.dedupeKey)) || JSON.stringify(a.events.map(e => [e.turn, e.kind]));
  });
  check('nd22', 'TEST 22 — minor score movement produces no repeated national-direction notifications', () => {
    const a = seq(turns(1, 14, t => I({ statuses: RES_P, sectors: { ...RES_S, WA: { mining: 85 + (t % 3) * 2, logistics: 50 - (t % 2) * 3 } }, turn: t })));
    const counts: Record<string, number> = {}; a.events.forEach(e => { counts[e.kind] = (counts[e.kind] || 0) + 1; });
    return (Object.values(counts).every(c => c <= 1) && a.events.length <= 3) || JSON.stringify(counts);
  });
  check('nd23', 'TEST 23 — What-If: a strategic pivot projection describes the direction change and leaves live state untouched', () => {
    const live = seq(turns(1, 6, resW)); const before = JSON.stringify(live.persisted);
    const proj = projectNationalDevelopment(live.last.profile, pivotW(7), live.persisted);
    return (JSON.stringify(live.persisted) === before && proj.lines.some(l => /Manufacturing/.test(l)) && sc(proj.after, 'advanced_manufacturing_economy') > sc(live.last.profile, 'advanced_manufacturing_economy')) || JSON.stringify(proj.lines);
  });
  check('nd24', 'TEST 24 — save / load: persisted history round-trips; the current profile is reproduced; pivot state preserved', () => {
    const a = seq([...turns(1, 6, resW), ...turns(7, 9, pivotW)]);
    const loaded = sanitizeNationalDevelopmentPersisted(JSON.parse(JSON.stringify(a.persisted)));
    const again = computeNationalDevelopment(pivotW(9), loaded).profile;
    return (JSON.stringify(loaded) === JSON.stringify(a.persisted) && strip(again) === strip(a.last.profile) && (loaded!.current.transition !== null || a.last.profile.transition === null)) || JSON.stringify({ same: JSON.stringify(loaded) === JSON.stringify(a.persisted), trans: loaded?.current.transition });
  });
  check('nd25', 'TEST 25 — old save: profile derived from the current world, no fake history, no events on load', () => {
    const mig = migrateSaveToV71Expansion({ version: '9.0', gameState: { turnCounter: 9 } } as any);
    const r = computeNationalDevelopment(resW(9), sanitizeNationalDevelopmentPersisted((mig as any).migratedData?.gameState?.nationalDevelopment));
    const garbage = sanitizeNationalDevelopmentPersisted({ current: { primary: { id: 'moon_economy' } }, milestones: 'x' });
    return (sanitizeNationalDevelopmentPersisted(undefined) === null && r.profile.transformationHistory.length === 0 && r.events.length === 0 && r.profile.primaryDirection === 'resource_export_powerhouse' && garbage !== null && garbage.current.primary === null) || JSON.stringify({ h: r.profile.transformationHistory.length, e: r.events.length });
  });
  check('nd26', 'TEST 26 — replay: the same decisions produce the same direction milestones', () => {
    const steps = () => [...turns(1, 6, resW), ...turns(7, 16, pivotW)];
    const a = seq(steps()), b = seq(steps());
    return (JSON.stringify(a.persisted.milestones) === JSON.stringify(b.persisted.milestones) && a.persisted.milestones.length >= 2) || JSON.stringify(a.persisted.milestones.map(m => m.kind));
  });
  check('nd27', 'TEST 27 — determinism: same inputs → identical profile (and same-turn recomputes do not advance memory)', () => {
    const p1 = run(mfgW()), p2 = run(mfgW());
    const s1 = seq(turns(1, 4, resW)); const again = computeNationalDevelopment(resW(4), s1.persisted); const again2 = computeNationalDevelopment(resW(4), again.persisted);
    return (strip(p1.profile) === strip(p2.profile) && JSON.stringify(p1.persisted) === JSON.stringify(p2.persisted) && strip(again.profile) === strip(again2.profile) && JSON.stringify(again.persisted.current) === JSON.stringify(again2.persisted.current)) || 'differs';
  });
  check('nd28', 'TEST 28 — extreme specialization: strength AND exposure recognized, no arbitrary collapse', () => {
    const a = seq(turns(1, 8, t => I({ statuses: RES_P, sectors: { WA: { mining: 100, logistics: 70 }, QLD: { mining: 95 }, NT: { mining: 95 }, SA: { mining: 80 } }, turn: t })));
    const p = a.last.profile;
    return (p.primaryDirection === 'resource_export_powerhouse' && p.strengths.some(s => /Mineral Supply/.test(s.label)) && p.vulnerabilities.some(v => v.category === 'concentration') && p.sectorConcentration.band === 'HIGH' && a.profiles.slice(1).every(x => x.primaryDirection === 'resource_export_powerhouse') && valid(p) === true)
      || JSON.stringify({ prim: p.primaryDirection, str: p.strengths.map(s => s.label), vul: p.vulnerabilities.map(v => v.label), conc: p.sectorConcentration });
  });
  check('nd29', 'TEST 29 — balanced but weak: all sectors equally weak is NOT Diversified Resilient', () => {
    const weak = Object.fromEntries(Object.keys(REGIONS).map(r => [r, { mining: 30, agriculture: 30, manufacturing: 30, technology: 30, research: 30, energy: 30, renewables: 30, trade: 30, tourism: 30 }]));
    const p = run(I({ sectors: weak as any, statuses: A('infra_v93_vic_manufacturing', 'infra_v93_sa_renewable_grid', 'infra_tech_park_act') })).profile;
    return (p.primaryDirection !== 'diversified_resilient_economy' && sc(p, 'diversified_resilient_economy') < V104_THRESHOLDS.entry) || JSON.stringify({ d: sc(p, 'diversified_resilient_economy'), prim: p.primaryDirection });
  });
  check('nd31', 'Ask the Game: the 12 national-development questions route here and answer with Fact / Calculated / Inference / Projection claims', () => {
    const a = seq(turns(1, 6, mfgW)); const inputs = mfgW(6);
    const gw: any = { national: { development: { profile: a.last.profile, persisted: a.persisted, inputs, strategy: { label: 'Technology leadership', goals: [] }, autoModeGoal: 'Infrastructure Growth', rivalName: 'Riley', you: null, rival: null, ctx: { nsInputs: null, scInputs: null } } } };
    const qs: Array<[string, NationalDevelopmentQueryTopic]> = [['What kind of Australia am I building?', 'what_kind'], ['Why am I considered a manufacturing economy?', 'why_direction'], ['Which regions are driving my national strategy?', 'driving_regions'], ['What is my biggest national weakness?', 'weakness'],
      ['Am I too dependent on Western Australia?', 'dependent_on_region'], ['How diversified is Australia?', 'diversified'], ['Is my technology strategy actually working?', 'strategy_working'], ['What would move Australia toward renewable energy?', 'move_toward'], ['Why is my national direction changing?', 'why_changing'],
      ['What is the difference between my Strategy and National Direction?', 'strategy_vs_direction'], ['Which megaproject changed Australia the most?', 'megaproject_impact'], ['What would happen if VIC manufacturing declined?', 'region_decline']];
    const bad: string[] = []; const kinds = new Set<string>(); const before = JSON.stringify(a.persisted);
    qs.forEach(([q, topic]) => { const d = detectNationalDevelopmentQuery(q, gw); if (!d || d.topic !== topic) { bad.push(`${q} → ${d?.topic}`); return; } const ans = composeNationalDevelopmentAnswer(d, gw); if (!ans.sections.length) bad.push(`${q}: empty`); ans.sections.forEach(s => s.claims.forEach(c => kinds.add(String((c as any).kind)))); });
    const unrelated = detectNationalDevelopmentQuery('How much money do I have?', gw);
    return (!bad.length && kinds.has('fact') && kinds.has('inference') && kinds.has('projection') && !unrelated && JSON.stringify(a.persisted) === before) || JSON.stringify({ bad, kinds: Array.from(kinds), unrelated });
  });
  check('nd30', 'TEST 30 — performance: repeated derivation is cheap and bounded', () => {
    const i = mfgW(); let s: NationalDevelopmentPersisted | null = null;
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    for (let k = 0; k < 60; k++) { const r = computeNationalDevelopment({ ...i, turn: 5 + k }, s); s = r.persisted; }
    const ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    return (ms / 60 < 25 && s!.milestones.length <= V104_LIMITS.milestones && s!.current.scoreHistory.length <= V104_LIMITS.scoreHistory && JSON.stringify(s).length < 40000) || `${(ms / 60).toFixed(2)}ms avg, ${JSON.stringify(s).length} bytes`;
  });
  return results;
}

