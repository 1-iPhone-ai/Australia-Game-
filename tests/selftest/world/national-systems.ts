// <imports> written by `npm run imports`: do not edit this block
import { REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { SWR_SUBSCRIPTIONS, type SWRKind } from '../../../src/game/world/world-reactions';
import { initializeLivingRegions, LR_PROJECT_PROFILE, lrApplyWorldEvent } from '../../../src/game/world/living-regions';
import { type ContentReq, CONTRACT_TEMPLATE_REGISTRY, evaluateContentReq } from '../../../src/game/rules/scenarios-and-dilemmas';
import { V95_MATCH_SCOPED_SETTING_KEYS } from '../../../src/game/saves/stability-and-release-checks';
import { isHumanLockedOutForSoloRival } from '../../../src/game/rival/turn-controller';
import {
  buildNationalSystemsInputs, composeNationalSystemsAnswer, computeNationalSystems, detectNationalSystemsQuery, NATIONAL_CONDITION_DASH,
  NATIONAL_CONDITION_ICON, NATIONAL_CONDITION_LABEL, NATIONAL_LIMITS, NATIONAL_NETWORKS, type NationalCorridorDef, type NationalDerivedEvent,
  nationalLinkWidth, nationalMapBadge, type NationalNetworkCondition, type NationalNetworkKind, nationalPlayStrip, nationalRegionOutlook,
  nationalSystemsInputHash, type NationalSystemsInputs, type NationalSystemsPersisted, type NationalSystemsState, NS_COND_RANK, nsToWorldEvent,
  projectNationalImpact, sanitizeNationalSystemsPersisted, validateNationalSystemsState,
} from '../../../src/game/world/national-systems';
import { createLRFixtureInputs } from './living-regions';
// </imports>
/** V9.3 content tags (e.g. network:freight:bottleneck, dependency:critical) for a region. */
export function nationalContentTags(s: NationalSystemsState | null, regionId: string | null): string[] {
  if (!s) return [];
  const tags: string[] = [];
  const reg = regionId ? s.regions[regionId] : null;
  if (reg) NATIONAL_NETWORKS.forEach(n => {
    const c = reg.networks[n].condition;
    tags.push(`network:${n}:${c}`);
    if (c === 'bottlenecked' || c === 'critical') tags.push(`network:${n}:bottleneck`);
    if (c === 'surplus' && reg.networks[n].exportedCapacity > 2) tags.push(`network:${n}:exporter`);
  });
  if (reg?.criticalDependencies.length) tags.push('dependency:critical');
  if (s.national.criticalDependencies.length) tags.push('national:dependency:critical');
  return tags;
}

type NsFxRegion = Partial<NationalSystemsInputs['regions'][number]>;

export function createNationalSystemsFixtureInputs(o: { regions?: Record<string, NsFxRegion>; projects?: NationalSystemsInputs['projects']; crises?: NationalSystemsInputs['crises']; modifiers?: NationalSystemsInputs['modifiers']; corridors?: NationalCorridorDef[]; turn?: number } = {}): NationalSystemsInputs {
  return {
    turn: o.turn ?? 5,
    regions: Object.keys(REGIONS).sort().map(code => ({ code, name: REGIONS[code].name, devScore: 20, econScore: 40, momentum: 0, sectors: {}, needs: [], ...(o.regions?.[code] || {}) })),
    projects: o.projects || [], crises: o.crises || [], modifiers: o.modifiers, corridors: o.corridors
  };
}

const nsStrip = (s: NationalSystemsState) => JSON.stringify({ ...s, computeMs: 0 });

const nsProj = (id: string, regionId: string, projectType: string, status = 'active') => ({ id, title: id, regionId, projectType, status });


export function runV100NationalSystemsSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const fx = createNationalSystemsFixtureInputs;
  const run = (i: NationalSystemsInputs, prev: NationalSystemsPersisted | null = null) => computeNationalSystems(i, prev);
  const net = (s: NationalSystemsState, c: string, n: NationalNetworkKind) => s.regions[c].networks[n];
  const vicDeficit = (extra: Partial<Parameters<typeof fx>[0]> = {}) => fx({ modifiers: { VIC: { energy: -30 }, ...(extra.modifiers || {}) }, ...extra });

  check('ns01_determinism', 'Same inputs → identical snapshot, persisted memory and hash', () => {
    const i = fx({ projects: [nsProj('p1', 'SA', 'renewable_grid')] });
    const a = run(i), b = run(JSON.parse(JSON.stringify(i)));
    return (nsStrip(a.state) === nsStrip(b.state) && JSON.stringify(a.persisted) === JSON.stringify(b.persisted) && a.state.inputHash === nationalSystemsInputHash(i)) || 'snapshots differ';
  });
  check('ns02_zero_infra', 'No infrastructure: every region/network has finite demand and base capacity; validation clean', () => {
    const s = run(fx()).state;
    const errs = validateNationalSystemsState(s);
    const ok = Object.values(s.regions).every(r => NATIONAL_NETWORKS.every(n => r.networks[n].localCapacity > 0 && Number.isFinite(r.networks[n].demand)));
    return (ok && !errs.length && Object.keys(s.regions).length === Object.keys(REGIONS).length) || errs.join('; ') || 'missing capacity';
  });
  check('ns03_project_contribution', 'An active project adds its LR-profile capacity (documented as project evidence)', () => {
    const a = run(fx()).state, b = run(fx({ projects: [nsProj('rail', 'QLD', 'inland_rail_hub')] })).state;
    const d = net(b, 'QLD', 'freight').localCapacity - net(a, 'QLD', 'freight').localCapacity;
    return (Math.abs(d - (LR_PROJECT_PROFILE.inland_rail_hub.capacity.transport || 0)) < 0.6 && net(b, 'QLD', 'freight').sources.some(x => x.source === 'project:rail')) || `delta ${d}`;
  });
  check('ns04_damaged', 'Damaged infrastructure contributes reduced capacity (status factor), under construction contributes none', () => {
    const act = run(fx({ projects: [nsProj('g', 'SA', 'renewable_grid')] })).state, dmg = run(fx({ projects: [nsProj('g', 'SA', 'renewable_grid', 'damaged')] })).state, uc = run(fx({ projects: [nsProj('g', 'SA', 'renewable_grid', 'under_construction')] })).state, none = run(fx()).state;
    const e = (s: NationalSystemsState) => net(s, 'SA', 'energy').localCapacity;
    return (e(dmg) < e(act) && e(dmg) > e(none) && Math.abs(e(uc) - e(none)) < 0.01) || `${e(none)} ${e(uc)} ${e(dmg)} ${e(act)}`;
  });
  check('ns05_water', 'Water: drought crisis and open water needs raise demand; a pipeline raises capacity', () => {
    const base = run(fx()).state;
    const dry = run(fx({ crises: [{ id: 'c1', name: 'Severe Drought', category: 'environmental', status: 'active', affectedRegions: ['SA'] }], regions: { SA: { needs: [{ category: 'water', severity: 'high' }] } } })).state;
    const pipe = run(fx({ projects: [nsProj('w', 'SA', 'water_pipeline')] })).state;
    return (net(dry, 'SA', 'water').demand > net(base, 'SA', 'water').demand && net(pipe, 'SA', 'water').localCapacity > net(base, 'SA', 'water').localCapacity) || 'water not responsive';
  });
  check('ns06_digital', 'Digital: a data centre raises capacity; technology sectors raise demand', () => {
    const base = run(fx()).state, dc = run(fx({ projects: [nsProj('d', 'VIC', 'data_center')] })).state, tech = run(fx({ regions: { VIC: { sectors: { technology: 80, research: 50 } } } })).state;
    return (net(dc, 'VIC', 'digital').localCapacity > net(base, 'VIC', 'digital').localCapacity && net(tech, 'VIC', 'digital').demand > net(base, 'VIC', 'digital').demand) || 'digital not responsive';
  });
  check('ns07_energy_sharing', 'Energy surplus flows to a neighbouring deficit (bounded, recorded as flow + provider)', () => {
    const s = run(vicDeficit({ projects: [nsProj('g', 'SA', 'renewable_grid')] })).state;
    const v = net(s, 'VIC', 'energy');
    return (v.importedCapacity > 0 && v.providers.length > 0 && s.flows.some(f => f.network === 'energy' && f.toRegionId === 'VIC')) || JSON.stringify(v).slice(0, 200);
  });
  check('ns08_link_cap', 'Transfers never exceed corridor capacity', () => {
    const corridors: NationalCorridorDef[] = [{ a: 'SA', b: 'VIC', base: { energy: 3 }, label: 'test' }];
    const s = run(vicDeficit({ modifiers: { VIC: { energy: -30 }, SA: { energy: 40 } }, corridors })).state;
    const l = Object.values(s.links).find(x => x.network === 'energy')!;
    return (net(s, 'VIC', 'energy').importedCapacity <= 3.01 && net(s, 'VIC', 'energy').importedCapacity > 2.9 && l.used <= l.effectiveCapacity + 0.01 && Object.values(s.links).every(x => x.used <= x.effectiveCapacity + 0.01)) || `imported ${net(s, 'VIC', 'energy').importedCapacity}`;
  });
  check('ns09_export_limit', 'A provider never exports beyond its reserve-protected surplus', () => {
    const s = run(fx({ modifiers: { VIC: { energy: -60 }, NSW: { energy: -60 } } })).state;
    const errs = validateNationalSystemsState(s).filter(e => /exported beyond/.test(e));
    const ok = Object.values(s.regions).every(r => NATIONAL_NETWORKS.every(n => r.networks[n].exportedCapacity <= Math.max(0, r.networks[n].localCapacity - r.networks[n].demand) + 0.2));
    return (ok && !errs.length) || errs.join('; ');
  });
  check('ns10_multiple_demanders', 'Two deficits sharing one provider: total exported stays within its surplus; the larger deficit is served first', () => {
    const corridors: NationalCorridorDef[] = [{ a: 'SA', b: 'VIC', base: { energy: 30 }, label: 't' }, { a: 'NSW', b: 'SA', base: { energy: 30 }, label: 't' }];
    const s = run(fx({ modifiers: { VIC: { energy: -40 }, NSW: { energy: -20 }, SA: { energy: 12 } }, corridors })).state;
    const sa = net(s, 'SA', 'energy');
    const sur = Math.max(0, sa.localCapacity - sa.demand);
    return (sa.exportedCapacity <= sur + 0.2 && net(s, 'VIC', 'energy').importedCapacity >= net(s, 'NSW', 'energy').importedCapacity) || `SA exp ${sa.exportedCapacity} sur ${sur} VIC ${net(s, 'VIC', 'energy').importedCapacity} NSW ${net(s, 'NSW', 'energy').importedCapacity}`;
  });
  check('ns11_tie_break', 'Equal providers resolve by stable code order, identically every time', () => {
    const corridors: NationalCorridorDef[] = [{ a: 'NSW', b: 'VIC', base: { energy: 30 }, label: 't' }, { a: 'SA', b: 'VIC', base: { energy: 30 }, label: 't' }];
    const i = fx({ modifiers: { VIC: { energy: -30 }, NSW: { energy: 40 }, SA: { energy: 40 } }, corridors });
    const a = run(i).state, b = run(i).state;
    const first = net(a, 'VIC', 'energy').providers.sort((x, y) => y.amount - x.amount || x.regionId.localeCompare(y.regionId))[0];
    return (nsStrip(a) === nsStrip(b) && first?.regionId === 'NSW') || JSON.stringify(net(a, 'VIC', 'energy').providers);
  });
  check('ns12_bottleneck', 'Demand beyond capacity (after sharing) becomes a documented bottleneck', () => {
    const s = run(fx({ modifiers: { WA: { freight: -45 } }, corridors: [] })).state;
    const b = s.bottlenecks.find(x => x.id === 'bn:freight:WA');
    return (Boolean(b) && b!.reason.length > 10 && NS_COND_RANK[net(s, 'WA', 'freight').condition] >= 3) || `${net(s, 'WA', 'freight').condition} ${s.bottlenecks.map(x => x.id)}`;
  });
  check('ns13_hysteresis', 'Utilisation hovering near a band edge does not flicker the condition', () => {
    const i0 = fx({ corridors: [] });
    const cap0 = net(run(i0).state, 'WA', 'freight').localCapacity, dem = net(run(i0).state, 'WA', 'freight').demand;
    const at = (u: number) => fx({ corridors: [], modifiers: { WA: { freight: dem / u - cap0 } } });
    let prev = run(at(1.1)).persisted;
    const seen: string[] = [];
    [1.05, 1.07, 1.045, 1.075].forEach(u => { const r = run(at(u), prev); prev = r.persisted; seen.push(net(r.state, 'WA', 'freight').condition); });
    return seen.every(c => c === 'bottlenecked') || seen.join(',');
  });
  check('ns14_resolved_once', 'A resolved bottleneck emits exactly one resolved event (cooldown + band memory)', () => {
    const bad = fx({ corridors: [], modifiers: { WA: { freight: -45 } } }), good = fx({ corridors: [], modifiers: { WA: { freight: 40 } } });
    let p = run(bad).persisted;
    const evs: NationalDerivedEvent[] = [];
    [good, good, good].forEach((i, k) => { const r = run({ ...i, turn: 6 + k }, p); p = r.persisted; evs.push(...r.derived); });
    return evs.filter(e => e.kind === 'national_bottleneck_resolved' && e.subjectId === 'WA').length === 1 || evs.map(e => e.kind).join(',');
  });
  check('ns15_dependency', 'A large single-provider import becomes a critical dependency', () => {
    const s = run(fx({ corridors: [{ a: 'SA', b: 'VIC', base: { energy: 60 }, label: 't' }], modifiers: { VIC: { energy: -22 }, SA: { energy: 40 } } })).state;
    const d = s.dependencies.find(x => x.consumerRegionId === 'VIC' && x.providerRegionId === 'SA' && x.network === 'energy');
    return (Boolean(d) && (d!.importance === 'critical' || d!.importance === 'high') && d!.alternativeProviders.length === 0) || JSON.stringify(s.dependencies.slice(0, 3));
  });
  check('ns16_redundancy', 'A second provider (redundancy) lowers dependency importance', () => {
    const one = run(fx({ corridors: [{ a: 'SA', b: 'VIC', base: { energy: 60 }, label: 't' }], modifiers: { VIC: { energy: -22 }, SA: { energy: 40 } } })).state;
    const two = run(fx({ corridors: [{ a: 'SA', b: 'VIC', base: { energy: 4 }, label: 't' }, { a: 'NSW', b: 'VIC', base: { energy: 4 }, label: 't' }], modifiers: { VIC: { energy: -22 }, SA: { energy: 40 }, NSW: { energy: 40 } } })).state;
    const fragile = (s: NationalSystemsState) => s.dependencies.filter(d => d.consumerRegionId === 'VIC' && d.fragile).length;
    return (fragile(one) > 0 && fragile(two) === 0 && two.dependencies.some(d => d.consumerRegionId === 'VIC' && d.alternativeProviders.length > 0)) || `${fragile(one)} vs ${fragile(two)}`;
  });
  check('ns17_crisis', 'An active crisis cuts matching network capacity and constrains its corridors; inactive crises do nothing', () => {
    const base = run(fx()).state;
    const cy = run(fx({ crises: [{ id: 'cy', name: 'Cyclone Alfred', category: 'environmental', status: 'active', affectedRegions: ['QLD'] }] })).state;
    const off = run(fx({ crises: [{ id: 'cy', name: 'Cyclone Alfred', category: 'environmental', status: 'resolved', affectedRegions: ['QLD'] }] })).state;
    const lq = Object.values(cy.links).find(l => l.network === 'freight' && (l.fromRegionId === 'QLD' || l.toRegionId === 'QLD'))!;
    return (net(cy, 'QLD', 'freight').localCapacity < net(base, 'QLD', 'freight').localCapacity && lq.activeConstraints.length > 0 && nsStrip(off) === nsStrip({ ...base, inputHash: off.inputHash, revision: off.revision })) || 'crisis effect wrong';
  });
  check('ns18_living_regions', 'Living Regions interprets a national bottleneck as its own condition, and clears it when resolved', () => {
    const s = createLRFixtureInputs();
    const lr = initializeLivingRegions(s);
    const d: NationalDerivedEvent = { id: 'nsx', turn: s.turn, kind: 'national_bottleneck_formed', network: 'freight', subjectId: 'QLD', regionIds: ['QLD'], text: 'Queensland freight became bottlenecked.', significance: 'meaningful', evidence: [] };
    const a = lrApplyWorldEvent(lr, nsToWorldEvent(d, ['player', 'ai']), s).state;
    const has = a.regions.QLD.conditions.some(c => c.kind === 'infrastructure_bottleneck' && c.source === 'national systems');
    const b = lrApplyWorldEvent(a, nsToWorldEvent({ ...d, id: 'nsy', kind: 'national_bottleneck_resolved' }, ['player', 'ai']), s).state;
    return (has && !b.regions.QLD.conditions.some(c => c.kind === 'infrastructure_bottleneck' && c.source === 'national systems')) || 'LR did not interpret';
  });
  check('ns19_contracts', 'Contract content requires a real network condition (bottleneck/dependency) — never invented', () => {
    const tpl = CONTRACT_TEMPLATE_REGISTRY.find(t => t.id === 'nat_freight_capacity');
    const ctx = (cond: NationalNetworkCondition | null) => ({ regions: { QLD: { name: 'Queensland' } }, national: cond ? { QLD: { freight: cond } } : null, nationalDeps: [] }) as any;
    const req: ContentReq = { k: 'network', network: 'freight', conditions: ['bottlenecked', 'critical'] };
    const dep: ContentReq = { k: 'dependency', network: 'energy', critical: true };
    const depCtx = { regions: { VIC: { name: 'Victoria' } }, national: {}, nationalDeps: [{ consumer: 'VIC', provider: 'SA', network: 'energy', importance: 'critical' }] } as any;
    return (Boolean(tpl) && (tpl as any).requires.some((r: any) => r.k === 'network') && evaluateContentReq(req, ctx('bottlenecked'), 'QLD', null).ok && !evaluateContentReq(req, ctx('healthy'), 'QLD', null).ok && !evaluateContentReq(req, ctx(null), 'QLD', null).ok && evaluateContentReq(dep, depCtx, 'VIC', null).ok) || 'content gating wrong';
  });
  check('ns20_factions', 'World Reaction routes national bottlenecks to Factions, Living Regions and Contracts (they interpret; NS owns none)', () => {
    const subs = (k: SWRKind) => SWR_SUBSCRIPTIONS.filter(x => x.kinds.includes(k)).map(x => x.system);
    const f = subs('national_bottleneck_formed');
    return (['factions', 'living_regions', 'contracts', 'rival_strategy', 'gi3', 'team_os'].every(x => f.includes(x as any)) && subs('national_dependency_became_critical').includes('diplomacy' as any)) || f.join(',');
  });
  check('ns21_swr_event', 'A band transition becomes one public World Reaction root event with region/network tags', () => {
    let p = run(fx({ corridors: [] })).persisted;
    const r = run({ ...fx({ corridors: [], modifiers: { WA: { freight: -45 } } }), turn: 6 }, p);
    const d = r.derived.find(x => x.kind === 'national_bottleneck_formed' && x.subjectId === 'WA');
    if (!d) return `no event: ${r.derived.map(x => x.kind)}`;
    const e = nsToWorldEvent(d, ['player', 'ai']);
    return (e.visibility === 'public' && e.reactionDepth === 0 && e.rootEventId === e.id && e.tags.includes('network:freight') && e.tags.includes('region:WA') && e.sourceSystem === 'national_systems') || JSON.stringify(e).slice(0, 200);
  });
  check('ns22_swr_cycle', 'NS → Living Regions → NS loop settles: no repeated events, bounded total', () => {
    const s = createLRFixtureInputs();
    let lr = initializeLivingRegions(s);
    let p: NationalSystemsPersisted | null = null;
    let total = 0; let last = -1;
    for (let k = 0; k < 6; k++) {
      const i = buildNationalSystemsInputs({ turn: s.turn + k, lr, projects: s.projects as any, crises: [], modifiers: { QLD: { freight: -80 } } });
      const r = computeNationalSystems(i, p);
      p = r.persisted; total += r.derived.length; last = r.derived.length;
      r.derived.forEach(d => { lr = lrApplyWorldEvent(lr, nsToWorldEvent(d, ['player']), s).state; });
    }
    return (total <= 12 && last === 0) || `total ${total} last ${last}`;
  });
  check('ns23_whatif_isolation', 'What-If projection never mutates inputs or persisted memory', () => {
    const i = fx({ modifiers: { QLD: { freight: -30 } } });
    const p = run(i).persisted;
    const bi = JSON.stringify(i), bp = JSON.stringify(p);
    const imp = projectNationalImpact(i, p, { projectType: 'freight_rail_upgrade', regionId: 'QLD' });
    return (JSON.stringify(i) === bi && JSON.stringify(p) === bp && imp.after.regions.QLD.networks.freight.localCapacity > imp.before.regions.QLD.networks.freight.localCapacity) || 'mutated or no effect';
  });
  check('ns24_save_load', 'Persisted memory survives JSON save/load and reproduces the same snapshot', () => {
    const i = fx({ modifiers: { WA: { freight: -45 } } });
    const a = run(i);
    const loaded = sanitizeNationalSystemsPersisted(JSON.parse(JSON.stringify(a.persisted)))!;
    return (JSON.stringify(loaded) === JSON.stringify(a.persisted) && nsStrip(run(i, loaded).state) === nsStrip(run(i, a.persisted).state)) || 'round trip differs';
  });
  check('ns25_old_save', 'Pre-V10 save: no national memory → initialised from state with no fake history or events', () => {
    const none = sanitizeNationalSystemsPersisted(undefined);
    const r = run(fx({ modifiers: { WA: { freight: -45 } } }), none);
    return (none === null && r.derived.length === 0 && r.persisted.history.length === 0 && r.persisted.initializedTurn === 5 && sanitizeNationalSystemsPersisted({ junk: true, history: [{ bad: 1 }] })!.history.length === 0) || 'fake history';
  });
  check('ns26_replay', 'Replaying the same input sequence reproduces identical history and hashes', () => {
    const seq = [fx({ turn: 1 }), fx({ turn: 2, modifiers: { WA: { freight: -45 } } }), fx({ turn: 3, modifiers: { WA: { freight: -45 }, VIC: { energy: -30 } } }), fx({ turn: 4 }), fx({ turn: 7 })];
    const play = () => { let p: NationalSystemsPersisted | null = null; const log: string[] = []; seq.forEach(i => { const r = computeNationalSystems(i, p); p = r.persisted; log.push(r.state.inputHash, ...r.derived.map(d => d.id)); }); return JSON.stringify({ log, p }); };
    return play() === play() || 'replay diverged';
  });
  check('ns27_disabled', 'Setting OFF: default ON, match-scoped, and every consumer is inert without a snapshot', () => {
    return ((DEFAULT_GAME_SETTINGS as any).nationalSystemsEnabled === true && (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('nationalSystemsEnabled') && nationalRegionOutlook(null, 'QLD').factor === 0 && nationalPlayStrip(null).length === 0 && nationalContentTags(null, 'QLD').length === 0 && detectNationalSystemsQuery('where are the bottlenecks', { national: null } as any) === null) || 'not inert';
  });
  check('ns28_ai', 'AI outlook is bounded (−0.1…+0.06) and lower for bottlenecked regions', () => {
    const s = run(fx({ modifiers: { WA: { freight: -45 } }, corridors: [] })).state;
    const all = Object.keys(s.regions).map(c => nationalRegionOutlook(s, c).factor);
    return (all.every(f => f >= -0.1 && f <= 0.06) && nationalRegionOutlook(s, 'WA').factor < 0 && Boolean(nationalRegionOutlook(s, 'WA').reason)) || all.join(',');
  });
  check('ns29_human_vs_ai', 'Human VS AI safe: compute never mutates inputs; the AI nudge only rescales existing candidates', () => {
    const i = fx({ modifiers: { WA: { freight: -45 } }, corridors: [] });
    const frozen = JSON.parse(JSON.stringify(i));
    const deep = (o: any) => { Object.freeze(o); Object.values(o).forEach(v => { if (v && typeof v === 'object' && !Object.isFrozen(v)) deep(v); }); return o; };
    const s = computeNationalSystems(deep(frozen)).state;
    const cands = [{ type: 'region_deposit', data: { region: 'WA' }, score: 10 }, { type: 'travel', data: { region: 'NSW' }, score: 10 }, { type: 'sell', data: {}, score: 10 }];
    const before = cands.length;
    cands.forEach(c => { if (c.type === 'region_deposit' || c.type === 'travel') c.score *= 1 + nationalRegionOutlook(s, c.data.region!).factor; });
    return (cands.length === before && cands[0].score < 10 && cands[2].score === 10 && typeof isHumanLockedOutForSoloRival === 'function') || 'nudge changed the candidate set';
  });
  check('ns30_performance', 'Recompute is fast and bounded (50 recomputes)', () => {
    const i = fx({ projects: [nsProj('a', 'QLD', 'inland_rail_hub'), nsProj('b', 'SA', 'renewable_grid'), nsProj('c', 'VIC', 'data_center')], modifiers: { VIC: { energy: -30 }, WA: { freight: -45 } } });
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let p: NationalSystemsPersisted | null = null;
    for (let k = 0; k < 50; k++) { const r = computeNationalSystems({ ...i, turn: k }, p); p = r.persisted; if (r.state.flows.length > NATIONAL_LIMITS.flows || r.persisted.history.length > NATIONAL_LIMITS.history) return 'unbounded'; }
    const ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    return ms < 1500 || `${Math.round(ms)}ms`;
  });
  check('ns31_extreme_demand', 'Extreme demand / negative capacity stays finite and valid (critical, never NaN)', () => {
    const hot = { devScore: 100, econScore: 100, momentum: 1, sectors: { mining: 100, manufacturing: 100, technology: 100, trade: 100, agriculture: 100 } as any };
    const s = run(fx({ regions: Object.fromEntries(Object.keys(REGIONS).map(c => [c, hot])), modifiers: { NT: { energy: -9999 } } })).state;
    return (validateNationalSystemsState(s).length === 0 && net(s, 'NT', 'energy').condition === 'critical' && Number.isFinite(s.national.resilienceScore)) || validateNationalSystemsState(s).join('; ');
  });
  check('ns32_no_links', 'No corridors: nothing is shared and no flows appear', () => {
    const s = run(fx({ corridors: [], modifiers: { VIC: { energy: -30 } } })).state;
    return (s.flows.length === 0 && Object.keys(s.links).length === 0 && Object.values(s.regions).every(r => NATIONAL_NETWORKS.every(n => r.networks[n].importedCapacity === 0))) || 'shared without links';
  });
  check('ns33_map_mode', 'Map network mode: badges carry icon + label (not colour alone); width follows capacity band; dash differs by condition', () => {
    const s = run(fx({ modifiers: { WA: { freight: -45 } }, corridors: [] })).state;
    const b = nationalMapBadge(s, 'WA', 'freight');
    return (Boolean(b) && b!.text.includes(NATIONAL_CONDITION_ICON[b!.condition]) && b!.text.includes(NATIONAL_CONDITION_LABEL[b!.condition]) && nationalLinkWidth(40) > nationalLinkWidth(10) && nationalLinkWidth(10) > nationalLinkWidth(2) && NATIONAL_CONDITION_DASH.healthy !== NATIONAL_CONDITION_DASH.bottlenecked) || JSON.stringify(b);
  });
  check('ns34_fog', 'Fog: national state uses only public structural inputs (no deposits, controllers or hidden actor data)', () => {
    const s = createLRFixtureInputs({ fogOfWar: true });
    const lr = initializeLivingRegions(s);
    const i = buildNationalSystemsInputs({ turn: s.turn, lr, projects: s.projects as any, crises: [] });
    const txt = JSON.stringify(i) + JSON.stringify(computeNationalSystems(i).state);
    return (!/deposit|controller|standing|ownerKey/i.test(txt)) || 'hidden data leaked';
  });
  check('ns35_public_good', 'Public good: a player-funded project can help neighbours (including rivals) — reported, not hidden', () => {
    const tight = Object.fromEntries(Object.keys(REGIONS).map(c => [c, { energy: c === 'VIC' ? -20 : -13 }]));
    const i = fx({ modifiers: tight });
    const imp = projectNationalImpact(i, null, { projectType: 'renewable_grid', regionId: 'SA' });
    const gw = { national: { state: imp.before, inputs: i, persisted: null, regionOwners: { SA: 'you', VIC: 'rival' } } } as any;
    const q = detectNationalSystemsQuery('What if I build a renewable grid in South Australia?', gw);
    const ans = q ? composeNationalSystemsAnswer(q, gw) : null;
    const text = ans ? ans.sections.flatMap(x => x.claims.map(c => c.text)).join(' ') : '';
    return (imp.beneficiaries.includes('VIC') && /Public good/.test(text) && /Value to your strategy/.test(text) && ans!.sections.some(x => x.claims.some(c => c.kind === 'projection'))) || `${imp.beneficiaries} :: ${text.slice(0, 200)}`;
  });
  return results;
}

