// <imports> written by `npm run imports`: do not edit this block
import { PRESET_INFRASTRUCTURE_PROJECTS, REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { type LRSector } from '../../../src/game/world/living-regions';
import { V93_INFRASTRUCTURE_PROJECTS } from '../../../src/game/rules/scenarios-and-dilemmas';
import { V95_MATCH_SCOPED_SETTING_KEYS } from '../../../src/game/saves/stability-and-release-checks';
import { computeNationalSystems, type NationalCorridorDef, type NationalSystemsInputs } from '../../../src/game/world/national-systems';
import { computeIndustriesSupplyChains, type IndustriesInputs } from '../../../src/game/world/industries';
import {
  buildInfraNetworkInputs, computeStrategicInfrastructureNetworks, detectInfraNetworkQuery, INFRA_NETWORK_KINDS, infraMapBadge, type InfraNetworkInputs,
  infraNetworkRegionStates, type InfraNetworksPersisted, infraPlayLine, infraProjectNetworkOutlook, infraToWorldEvent, projectInfraNetworkImpact,
  sanitizeInfraNetworksPersisted, type StrategicInfrastructureState, V102_LIMITS, validateStrategicInfrastructureNetworks,
} from '../../../src/game/world/infrastructure';
import { createNationalSystemsFixtureInputs } from './national-systems';
// </imports>
export function createInfraNetworkFixtureWorld(o: { statuses?: Record<string, string>; sectors?: Record<string, Partial<Record<LRSector, number>>>; corridors?: NationalCorridorDef[]; nsModifiers?: NationalSystemsInputs['modifiers'];
  indModifiers?: IndustriesInputs['modifiers']; contributions?: Record<string, Record<string, number>>; turn?: number; modifiers?: InfraNetworkInputs['modifiers'] } = {}): { nsi: NationalSystemsInputs; ii: IndustriesInputs; xi: InfraNetworkInputs } {
  const turn = o.turn ?? 5;
  const projects = [...PRESET_INFRASTRUCTURE_PROJECTS, ...V93_INFRASTRUCTURE_PROJECTS].map(p => ({ id: p.id, title: p.title, regionId: p.regionId, projectType: p.projectType, status: o.statuses?.[p.id] || (p.status === 'locked' ? 'locked' : 'unlocked'), contributions: o.contributions?.[p.id] }));
  const nsi = createNationalSystemsFixtureInputs({ projects, corridors: o.corridors, modifiers: o.nsModifiers, turn });
  const ns = computeNationalSystems(nsi).state;
  const ii: IndustriesInputs = { turn, regions: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'].map(code => ({ code, name: REGIONS[code].name, devScore: 20, momentum: 0, stability: null, sectors: o.sectors?.[code] || {} })), projects, national: ns, modifiers: o.indModifiers };
  const ind = computeIndustriesSupplyChains(ii).state;
  return { nsi, ii, xi: buildInfraNetworkInputs({ turn, projects, national: ns, industries: ind, modifiers: o.modifiers }) };
}


export function runV102StrategicInfrastructureNetworksSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const W = createInfraNetworkFixtureWorld;
  const run = (w: { xi: InfraNetworkInputs }, prev: InfraNetworksPersisted | null = null) => computeStrategicInfrastructureNetworks(w.xi, prev);
  const strip = (s: StrategicInfrastructureState) => JSON.stringify({ ...s, computeMs: 0 });
  const freight = (s: StrategicInfrastructureState) => s.networks.filter(n => n.networkKind === 'freight');
  const spine = (s: StrategicInfrastructureState) => s.networks.find(n => n.archetypeId === 'eastern_freight_spine') || freight(s).sort((a, b) => b.regionIds.length - a.regionIds.length)[0];
  const A = 'active';
  const QLD = 'infra_inland_rail_qld', NSWR = 'infra_v102_nsw_interstate_rail', VICT = 'infra_v102_vic_freight_terminal', SAC = 'infra_v102_sa_freight_corridor', WAF = 'infra_v93_wa_freight_rail';
  const east = (extra: Record<string, string> = {}) => ({ [QLD]: A, [NSWR]: A, [VICT]: A, ...extra });

  check('in01_determinism', 'Same project state → identical networks', () => { const w = W({ statuses: east() }); return strip(run(w).state) === strip(run(JSON.parse(JSON.stringify(w))).state) || 'differs'; });
  check('in02_single_project', 'One freight project is a local / emerging network — never a fake national backbone', () => {
    const n = freight(run(W({ statuses: { [QLD]: A } })).state)[0];
    return (Boolean(n) && n.memberRegionIds.length === 1 && n.maturity === 'emerging') || JSON.stringify(n && { m: n.maturity, r: n.memberRegionIds });
  });
  check('in03_connected', 'Compatible QLD + NSW projects form one connected freight network', () => {
    const f = freight(run(W({ statuses: { [QLD]: A, [NSWR]: A } })).state);
    return (f.length === 1 && ['QLD', 'NSW'].every(r => f[0].memberRegionIds.includes(r))) || JSON.stringify(f.map(n => n.regionIds));
  });
  check('in04_disconnected', 'Compatible projects in disconnected topology stay separate components', () => {
    const f = freight(run(W({ statuses: { [QLD]: A, [WAF]: A } })).state);
    return (f.length === 2 && !f.some(n => n.memberRegionIds.includes('QLD') && n.memberRegionIds.includes('WA'))) || JSON.stringify(f.map(n => n.regionIds));
  });
  check('in05_extension', 'Adding VIC freight infrastructure extends coverage where topology supports it', () => {
    const a = spine(run(W({ statuses: { [QLD]: A, [NSWR]: A } })).state), b = spine(run(W({ statuses: east() })).state);
    return (b.regionIds.includes('VIC') && b.coverage >= a.coverage && b.memberRegionIds.length > a.memberRegionIds.length) || `${a.coverage}→${b.coverage}`;
  });
  check('in06_wrong_type', 'An unrelated desalination plant does not join the freight network', () => {
    const s = run(W({ statuses: east({ infra_desal_sa: A }) })).state;
    return (!freight(s).some(n => n.memberProjectIds.includes('infra_desal_sa')) && s.networks.some(n => n.networkKind === 'water' && n.memberProjectIds.includes('infra_desal_sa'))) || 'desal leaked';
  });
  check('in07_damaged_member', 'Damaging the critical NSW project fragments the network (condition, resilience drop)', () => {
    const a = spine(run(W({ statuses: east() })).state), b = spine(run(W({ statuses: east({ [NSWR]: 'damaged' }) })).state);
    return (b.maturity === 'fragmented' && b.condition === 'disrupted' && b.resilience < a.resilience && b.impairedProjectIds.includes(NSWR)) || JSON.stringify({ m: b.maturity, c: b.condition, r: [a.resilience, b.resilience] });
  });
  check('in08_restored', 'Repairing restores the identical network deterministically', () => strip(run(W({ statuses: east() })).state) === strip(run(W({ statuses: east({ [NSWR]: A }) })).state) || 'not restored');
  check('in09_critical_bridge', 'The only QLD↔VIC connection makes NSW a detected critical bridge', () => {
    const s = run(W({ statuses: east() })).state;
    return s.criticalPoints.some(c => c.type === 'region' && c.subjectId === 'NSW' && c.severity !== 'meaningful') || JSON.stringify(s.criticalPoints.map(c => c.id));
  });
  check('in10_alternative_route', 'A second route (SA corridor) improves redundancy and removes the NSW–VIC single link', () => {
    const a = spine(run(W({ statuses: east() })).state), b = spine(run(W({ statuses: east({ [SAC]: A }) })).state);
    return (b.redundancy > a.redundancy && a.criticalLinkIds.includes('freight:NSW-VIC') && !b.criticalLinkIds.includes('freight:NSW-VIC')) || JSON.stringify({ a: [a.redundancy, a.criticalLinkIds], b: [b.redundancy, b.criticalLinkIds] });
  });
  const tradeSectors = { NT: { trade: 70 }, NSW: { trade: 70 } };
  check('in11_gateway', 'A single active trade gateway for several regions is detected as gateway dependence', () => {
    const s = run(W({ statuses: { infra_v93_qld_port_automated: A }, sectors: tradeSectors })).state;
    return s.criticalPoints.some(c => c.id.includes(':gateway:infra_v93_qld_port_automated')) || JSON.stringify(s.networks.filter(n => n.networkKind === 'trade').map(n => n.regionIds));
  });
  check('in12_second_gateway', 'A second gateway removes the single-gateway dependence and improves resilience', () => {
    const a = run(W({ statuses: { infra_v93_qld_port_automated: A }, sectors: tradeSectors })).state, b = run(W({ statuses: { infra_v93_qld_port_automated: A, infra_v93_nsw_port: A }, sectors: tradeSectors })).state;
    const ta = a.networks.find(n => n.networkKind === 'trade')!, tb = b.networks.find(n => n.networkKind === 'trade')!;
    return (!b.criticalPoints.some(c => c.id.includes(':gateway:')) && tb.gatewayProjectIds.length === 2 && tb.resilience >= ta.resilience) || JSON.stringify({ a: ta.resilience, b: tb.resilience, g: tb.gatewayProjectIds });
  });
  const chainSectors = { QLD: { mining: 85 }, VIC: { manufacturing: 80 } };
  const chainMods = { NSW: { mining: -40 }, SA: { mining: -40 }, NT: { mining: -40 }, WA: { mining: -40 } } as IndustriesInputs['modifiers'];
  check('in13_industry_support', 'A network carrying a real V10.1 supply path lists its downstream industries', () => {
    const n = spine(run(W({ statuses: east(), sectors: chainSectors, indModifiers: chainMods })).state);
    return (n.downstream.some(d => /VIC Manufacturing/.test(d)) && n.economicRelevance !== 'low') || JSON.stringify(n.downstream);
  });
  check('in14_no_industry', 'Without industry use the network still exists structurally but with low economic relevance', () => {
    const n = spine(run(W({ statuses: east() })).state);
    return (Boolean(n) && n.economicRelevance === 'low' && !n.downstream.some(d => /←/.test(d))) || JSON.stringify({ rel: n?.economicRelevance, d: n?.downstream });
  });
  check('in15_utilization', 'Demand approaching V10.0 capacity makes the network strained/bottlenecked', () => {
    // Freight demand comes from V10.0's own demand model; stress it with capacity cuts on every region.
    const n = spine(run(W({ statuses: east(), nsModifiers: Object.fromEntries(['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'].map(c => [c, { freight: -70 }])) })).state);
    return (n.utilization >= 0.92 && (n.condition === 'strained' || n.condition === 'bottlenecked' || n.condition === 'fragile')) || JSON.stringify({ u: n.utilization, c: n.condition });
  });
  check('in16_surplus', 'Large spare capacity reads as healthy capacity — no money anywhere', () => {
    const s = run(W({ statuses: east({ [SAC]: A }), nsModifiers: { QLD: { freight: 80 }, NSW: { freight: 80 }, VIC: { freight: 80 }, SA: { freight: 80 } } })).state; const n = spine(s);
    return (n.utilization < 0.7 && n.condition === 'healthy' && !/"(money|cash|income)"/.test(JSON.stringify(s))) || JSON.stringify({ u: n.utilization, c: n.condition });
  });
  check('in17_double_bonus', 'Joining a network never re-grants canonical bonuses (structural effects only; projects untouched)', () => {
    const w = W({ statuses: east() }); const before = JSON.stringify(w.xi.projects); const s = run(w).state;
    const allowed = ['capacity_support', 'bottleneck_relief', 'resilience_support', 'dependency_reduction', 'industry_enablement', 'trade_access', 'mobility_access'];
    return (JSON.stringify(w.xi.projects) === before && s.effects.every(e => allowed.includes(e.kind)) && !/income_boost|trade_discount|standing_multiplier|providedBonuses/.test(JSON.stringify(s))) || 'bonus leaked';
  });
  check('in18_world_reaction', 'EMERGING → INTEGRATED emits exactly one integration event (public root)', () => {
    const p = run(W({ statuses: { [QLD]: A, [NSWR]: A } })).persisted;
    const r = run(W({ statuses: east({ [SAC]: A }), turn: 6 }), p);
    const ev = r.derived.filter(d => d.kind === 'infrastructure_network_integrated');
    const e = ev[0] ? infraToWorldEvent(ev[0], ['player']) : null;
    return (ev.length === 1 && e!.visibility === 'public' && e!.reactionDepth === 0) || r.derived.map(d => `${d.kind}:${d.networkId}`).join(',');
  });
  check('in19_event_spam', 'Minor capacity changes emit no repeated structural events', () => {
    let p = run(W({ statuses: east() })).persisted; let n = 0;
    [1, 2, 3, 2].forEach((d, k) => { const r = run(W({ statuses: east(), nsModifiers: { NSW: { freight: d } }, turn: 6 + k }), p); p = r.persisted; n += r.derived.length; });
    return n === 0 || `${n} events`;
  });
  check('in20_crisis_damage', 'Canonical damage (status) is reflected as fragmentation; V10.2 runs no crisis and sets no status', () => {
    const p = run(W({ statuses: east() })).persisted; const w = W({ statuses: east({ [NSWR]: 'damaged' }), turn: 6 }); const before = JSON.stringify(w.xi.projects);
    const r = run(w, p);
    return (r.derived.some(d => d.kind === 'infrastructure_network_fragmented') && JSON.stringify(w.xi.projects) === before && !('crises' in w.xi)) || r.derived.map(d => d.kind).join(',');
  });
  check('in21_contributions', 'Two actors funding one network aggregate canonical provenance correctly', () => {
    const n = spine(run(W({ statuses: east(), contributions: { [QLD]: { player: 140000 }, [NSWR]: { ai: 55000 }, [VICT]: { player: 10000, ai: 5000 } } })).state);
    return (n.contributors.player === 150000 && n.contributors.ai === 60000 && !('owner' in (n as any))) || JSON.stringify(n.contributors);
  });
  check('in22_public_good', 'A player-funded corridor still serves the (rival-important) VIC industry chain', () => {
    const n = spine(run(W({ statuses: east(), sectors: chainSectors, indModifiers: chainMods, contributions: { [QLD]: { player: 100000 }, [NSWR]: { player: 100000 } } })).state);
    return (n.regionIds.includes('VIC') && n.downstream.some(d => /^VIC/.test(d)) && Object.keys(n.contributors).every(k => k === 'player')) || JSON.stringify(n.downstream);
  });
  check('in23_whatif_build', 'What-If missing-link project projects integration; live inputs unchanged', () => {
    const w = W({ statuses: east() }); const b = JSON.stringify(w.xi);
    const imp = projectInfraNetworkImpact(w.nsi, null, w.ii, null, w.xi, null, { projectId: SAC, status: 'active' });
    const sp = imp.networks.find(n => n.name === 'Eastern Freight Spine');
    return (JSON.stringify(w.xi) === b && Boolean(sp) && /Integrated/.test(sp!.to) && imp.critical.removed.length > 0) || JSON.stringify(imp.networks);
  });
  check('in24_whatif_damage', 'What-If failure of the critical node projects fragmentation; live inputs unchanged', () => {
    const w = W({ statuses: east() }); const b = JSON.stringify(w.xi);
    const imp = projectInfraNetworkImpact(w.nsi, null, w.ii, null, w.xi, null, { projectId: NSWR, status: 'damaged' });
    return (JSON.stringify(w.xi) === b && imp.networks.some(n => /Fragmented/.test(n.to))) || JSON.stringify(imp.networks);
  });
  check('in25_old_save', 'Pre-V10.2 save: networks derived, no fake formation history', () => {
    const none = sanitizeInfraNetworksPersisted(undefined); const r = run(W({ statuses: east() }), none);
    return (none === null && r.derived.length === 0 && r.persisted.history.length === 0 && sanitizeInfraNetworksPersisted({ history: [{ junk: 1 }], networks: { bad: 1 } })!.history.length === 0) || 'fake history';
  });
  check('in26_save_load', 'Persisted memory round-trips; derived networks identical after load', () => {
    const w = W({ statuses: east() }); const a = run(w); const loaded = sanitizeInfraNetworksPersisted(JSON.parse(JSON.stringify(a.persisted)))!;
    return (JSON.stringify(loaded) === JSON.stringify(a.persisted) && strip(run(w, loaded).state) === strip(run(w, a.persisted).state)) || 'round trip differs';
  });
  check('in27_replay', 'Replaying infrastructure completions reproduces identical structural events', () => {
    const seq = [{}, { [QLD]: A }, { [QLD]: A, [NSWR]: A }, east(), east({ [NSWR]: 'damaged' }), east()];
    const play = () => { let p: InfraNetworksPersisted | null = null; const log: string[] = []; seq.forEach((st, k) => { const r = computeStrategicInfrastructureNetworks(W({ statuses: st as Record<string, string>, turn: 1 + k * 3 }).xi, p); p = r.persisted; log.push(...r.derived.map(d => d.id)); }); return JSON.stringify({ log, p }); };
    return play() === play() || 'replay diverged';
  });
  check('in28_ai', 'AI infrastructure candidates get bounded network context (missing-link closer scores higher)', () => {
    const s = run(W({ statuses: { [QLD]: A, [NSWR]: A } })).state;
    const closer = infraProjectNetworkOutlook(s, VICT), unrelated = infraProjectNetworkOutlook(s, 'infra_v93_tas_tourism_precinct');
    return (closer.factor > 0 && closer.factor <= 0.1 && unrelated.factor === 0) || `${closer.factor} ${unrelated.factor} ${JSON.stringify(s.missingLinks)}`;
  });
  check('in29_human_vs_ai', 'Network context only rescales existing candidates; compute never mutates inputs; no AP/turn fields', () => {
    const w = W({ statuses: { [QLD]: A, [NSWR]: A } });
    const deep = (o: any) => { Object.freeze(o); Object.values(o).forEach(v => { if (v && typeof v === 'object' && !Object.isFrozen(v)) deep(v); }); return o; };
    const s = computeStrategicInfrastructureNetworks(deep(JSON.parse(JSON.stringify(w.xi)))).state;
    const cands = [{ type: 'fund_infrastructure', data: { projectId: VICT }, score: 10 }, { type: 'end_turn', data: {}, score: 1 }];
    cands.forEach(c => { if (c.type === 'fund_infrastructure') c.score *= 1 + infraProjectNetworkOutlook(s, String(c.data.projectId)).factor; });
    return (cands.length === 2 && cands[0].score > 10 && cands[1].score === 1 && !/"(actionsUsed|currentTurn|apRemaining)"/.test(JSON.stringify(s))) || JSON.stringify(cands);
  });
  check('in30_team_mode', 'Several teammates funding one network: provenance per actor, no ownership invented', () => {
    const n = spine(run(W({ statuses: east(), contributions: { [QLD]: { player: 50000, ally_ai: 50000 }, [VICT]: { ally_ai: 20000 } } })).state);
    return (n.contributors.player === 50000 && n.contributors.ally_ai === 70000 && !JSON.stringify(n).includes('"owner')) || JSON.stringify(n.contributors);
  });
  check('in31_feature_off', 'OFF: default ON + match-scoped; every consumer inert; V10.0/V10.1 independent of V10.2', () => {
    const w = W({ statuses: east() }); const a = computeNationalSystems(w.nsi).state, b = computeNationalSystems(w.nsi).state;
    return ((DEFAULT_GAME_SETTINGS as any).infraNetworksEnabled === true && (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('infraNetworksEnabled') && infraProjectNetworkOutlook(null, VICT).factor === 0
      && infraPlayLine(null, ['NSW']) === null && infraNetworkRegionStates(null, 'NSW').length === 0 && detectInfraNetworkQuery('why is nsw critical', { national: { infra: null } } as any) === null
      && JSON.stringify({ ...a, computeMs: 0 }) === JSON.stringify({ ...b, computeMs: 0 })) || 'leak';
  });
  check('in32_performance', 'Repeated derivations stay cheap (30 recomputes incl. bounded opportunity sims)', () => {
    const w = W({ statuses: east({ [SAC]: A, [WAF]: A, infra_v93_sa_renewable_grid: A, infra_wind_tas: A }) });
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now(); let p: InfraNetworksPersisted | null = null;
    for (let k = 0; k < 30; k++) { const r = computeStrategicInfrastructureNetworks({ ...w.xi, turn: k }, p); p = r.persisted; }
    const ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    return ms < 2500 || `${Math.round(ms)}ms`;
  });
  check('in33_max_catalog', 'Every project active: bounded, valid, no combinatorial explosion', () => {
    const all = Object.fromEntries([...PRESET_INFRASTRUCTURE_PROJECTS, ...V93_INFRASTRUCTURE_PROJECTS].map(p => [p.id, A]));
    const w = W({ statuses: all }); const t0 = Date.now(); const s = run(w).state; const ms = Date.now() - t0;
    return (validateStrategicInfrastructureNetworks(s, w.xi).length === 0 && s.criticalPoints.length <= V102_LIMITS.criticalPoints && s.missingLinks.length <= V102_LIMITS.missingLinks && ms < 1500) || `${validateStrategicInfrastructureNetworks(s, w.xi).join(';')} ${ms}ms`;
  });
  check('in34_naming', 'Same topology → same deterministic name and id (archetype recognised from members)', () => {
    const a = spine(run(W({ statuses: east() })).state), b = spine(run(W({ statuses: east() })).state);
    const c = freight(run(W({ statuses: { [WAF]: A } })).state)[0];
    return (a.name === 'Eastern Freight Spine' && a.id === b.id && a.id === 'inet:freight:eastern_freight_spine' && c.name === c.name && /Western Australia Freight Hub/.test(c.name)) || `${a.name}|${a.id}|${c?.name}`;
  });
  check('in35_map_mode', 'Map overlay helpers read only: role text + icon (not colour alone); no canonical mutation', () => {
    const w = W({ statuses: east() }); const s = run(w).state; const before = JSON.stringify(s) + JSON.stringify(w.xi);
    const b = INFRA_NETWORK_KINDS.map(k => infraMapBadge(s, 'NSW', k)).filter(Boolean);
    return (b.length > 0 && b.some(x => /Bridge|Member|Hub|Gateway|Served/.test(x!.text)) && JSON.stringify(s) + JSON.stringify(w.xi) === before) || JSON.stringify(b);
  });
  return results;
}

