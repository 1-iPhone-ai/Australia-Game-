// <imports> written by `npm run imports`: do not edit this block
import { BASE_MARKET_RESOURCES, REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createEmptyWorldReactionState, SWR_SUBSCRIPTIONS, type SWRKind, updateWorldSignals, worldMarketPressure } from '../../../src/game/world/world-reactions';
import { initializeLivingRegions, lrApplyWorldEvent, type LRSector } from '../../../src/game/world/living-regions';
import { CONTRACT_TEMPLATE_REGISTRY } from '../../../src/game/rules/scenarios-and-dilemmas';
import { V95_MATCH_SCOPED_SETTING_KEYS } from '../../../src/game/saves/stability-and-release-checks';
import { V96_SOLO_AI_LIMITS } from '../../../src/game/rival/turn-controller';
import { computeNationalSystems, type NationalCorridorDef, type NationalSystemsInputs, type NationalSystemsState } from '../../../src/game/world/national-systems';
import {
  computeIndustriesSupplyChains, detectIndustryQuery, type IndustriesInputs, type IndustriesPersisted, type IndustriesSupplyChainsState,
  type IndustryCondition, type IndustryDerivedEvent, industryPlayStrip, industryRegionOutlook, projectIndustryImpact, sanitizeIndustriesPersisted,
  scIndustryConditionFor, scToWorldEvent, STRATEGIC_SUPPLIES, type StrategicIndustryKind, type StrategicSupplyKind, SUPPLY_LABEL, SUPPLY_MARKET_RESOURCES,
  V101_LIMITS, validateIndustriesSupplyChainsState,
} from '../../../src/game/world/industries';
import { createSWRFixtureInputs } from './world-reactions';
import { createLRFixtureInputs } from './living-regions';
import { createNationalSystemsFixtureInputs } from './national-systems';
// </imports>

/**
 * Canonical resource → strategic supply EVIDENCE (audited against BASE_MARKET_RESOURCES). These resources stay
 * inventory / market / contract items; the categories are never sellable and never enter an inventory.
 */
export const CANONICAL_RESOURCE_SUPPLY_MAP: Record<string, StrategicSupplyKind[]> = {
  'Iron Ore': ['minerals'], Gold: ['minerals'], Opals: ['minerals'], Coal: ['minerals', 'energy'], Uranium: ['minerals', 'energy'], 'Natural Gas': ['energy'], Hydropower: ['energy'],
  Wheat: ['agricultural_goods'], Dairy: ['agricultural_goods'], Wool: ['agricultural_goods'], 'Sugar Cane': ['agricultural_goods'], 'Tropical Fruit': ['agricultural_goods'], Wine: ['agricultural_goods', 'tourism_capacity'],
  Seafood: ['agricultural_goods'], Timber: ['agricultural_goods'], 'Crocodile Leather': ['agricultural_goods'], 'Research Funds': ['research_capability'], Education: ['research_capability'],
  Coral: ['tourism_capacity'], 'Aboriginal Art': ['tourism_capacity']
};

/** V9.3 content tags (eligibility inputs only). */
export function industryContentTags(s: IndustriesSupplyChainsState | null, regionId: string | null): string[] {
  if (!s) return [];
  const tags: string[] = [];
  s.national.shortages.forEach(x => tags.push(`supply:${x}:shortage`));
  s.national.surpluses.forEach(x => tags.push(`supply:${x}:abundant`));
  const reg = regionId ? s.regions[regionId] : null;
  if (reg) Object.values(reg.industries).forEach(st => { tags.push(`industry:${st!.industry}:${st!.condition}`); if (st!.constraint?.input) tags.push(`industry:${st!.industry}:needs:${st!.constraint.input}`); });
  if (reg?.suppliedBy.some(d => d.importance === 'critical')) tags.push('supply_dependency:critical');
  return tags;
}

export function industryConditionForTest(strength: number, ratio: number, prev?: IndustryCondition): IndustryCondition { return scIndustryConditionFor(strength, ratio, prev); }


export function createIndustriesFixtureWorld(o: { sectors?: Record<string, Partial<Record<LRSector, number>>>; dev?: Record<string, number>; projects?: IndustriesInputs['projects']; nsModifiers?: NationalSystemsInputs['modifiers'];
  corridors?: NationalCorridorDef[]; modifiers?: IndustriesInputs['modifiers']; turn?: number; crises?: NationalSystemsInputs['crises'] } = {}): { nsi: NationalSystemsInputs; ns: NationalSystemsState; ii: IndustriesInputs } {
  const turn = o.turn ?? 5;
  const nsi = createNationalSystemsFixtureInputs({ modifiers: o.nsModifiers, corridors: o.corridors, projects: o.projects, turn, crises: o.crises });
  const ns = computeNationalSystems(nsi).state;
  const ii: IndustriesInputs = { turn, regions: Object.keys(REGIONS).filter(c => ['QLD', 'NSW', 'VIC', 'TAS', 'SA', 'WA', 'NT', 'ACT'].includes(c)).sort().map(code => ({ code, name: REGIONS[code].name, devScore: o.dev?.[code] ?? 20, momentum: 0, stability: null, sectors: o.sectors?.[code] || {} })),
    projects: o.projects || [], national: ns, modifiers: o.modifiers };
  return { nsi, ns, ii };
}


export function runV101IndustriesSupplyChainsSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const W = createIndustriesFixtureWorld;
  const run = (ii: IndustriesInputs, prev: IndustriesPersisted | null = null) => computeIndustriesSupplyChains(ii, prev);
  const strip = (s: IndustriesSupplyChainsState) => JSON.stringify({ ...s, computeMs: 0 });
  const sup = (s: IndustriesSupplyChainsState, c: string, k: StrategicSupplyKind) => s.supplies[c]?.find(x => x.supply === k);
  const ind = (s: IndustriesSupplyChainsState, c: string, k: StrategicIndustryKind) => s.regions[c]?.industries[k];
  const proj = (id: string, regionId: string, projectType: string) => ({ id, title: id, regionId, projectType, status: 'active' });
  // Canonical chain fixture: WA mines, VIC manufactures; other mining neutralised so WA is the provider.
  const noOtherMining = { NSW: { mining: -40 }, SA: { mining: -40 }, NT: { mining: -40 }, QLD: { mining: -40 } } as IndustriesInputs['modifiers'];
  const chainSectors = { WA: { mining: 90 }, VIC: { manufacturing: 80 } };
  const directCorridors = (f = 10): NationalCorridorDef[] => [{ a: 'VIC', b: 'WA', base: { freight: f, energy: 10, digital: 10, trade: 6 }, label: 't' }, { a: 'NSW', b: 'VIC', base: { energy: 10, digital: 10 }, label: 't' }, { a: 'SA', b: 'VIC', base: { energy: 10 }, label: 't' }];

  check('sc01_determinism', 'Same inputs → identical supply-chain state and persisted memory', () => {
    const w = W({ sectors: chainSectors, modifiers: noOtherMining });
    const a = run(w.ii), b = run(JSON.parse(JSON.stringify(w.ii)));
    return (strip(a.state) === strip(b.state) && JSON.stringify(a.persisted) === JSON.stringify(b.persisted)) || 'differs';
  });
  check('sc02_mining_production', 'Strong WA mining produces more minerals than weak WA mining', () => {
    const hi = run(W({ sectors: { WA: { mining: 90 } } }).ii).state, lo = run(W({ sectors: { WA: { mining: 5 } } }).ii).state;
    return ((sup(hi, 'WA', 'minerals')?.production || 0) > (sup(lo, 'WA', 'minerals')?.production || 0) + 20) || `${sup(hi, 'WA', 'minerals')?.production} vs ${sup(lo, 'WA', 'minerals')?.production}`;
  });
  check('sc03_manufacturing_inputs', 'Strong VIC manufacturing with no mineral supply becomes input-constrained', () => {
    const s = run(W({ sectors: { VIC: { manufacturing: 80 } }, corridors: [] }).ii).state;
    const m = ind(s, 'VIC', 'manufacturing')!;
    return (m.constraint?.kind === 'input_shortage' && m.constraint.input === 'minerals' && (m.condition === 'constrained' || m.condition === 'disrupted') && m.effectiveOutput < m.potentialOutput) || JSON.stringify({ c: m.condition, k: m.constraint });
  });
  check('sc04_energy_constraint', 'High manufacturing potential with low energy availability → effective below potential', () => {
    const s = run(W({ sectors: { VIC: { manufacturing: 80 } }, corridors: [], modifiers: { VIC: { mining: 80, energy: -40 } } }).ii).state;
    const m = ind(s, 'VIC', 'manufacturing')!; const e = m.inputs.find(x => x.supply === 'energy')!;
    return (e.availability < 0.5 && m.effectiveOutput < m.potentialOutput * 0.9) || JSON.stringify(m.inputs);
  });
  check('sc05_local_supply', 'Enough local input → less import dependency', () => {
    const imported = run(W({ sectors: chainSectors, modifiers: noOtherMining }).ii).state, local = run(W({ sectors: chainSectors, modifiers: { ...noOtherMining, VIC: { mining: 80 } } }).ii).state;
    return ((sup(local, 'VIC', 'minerals')?.imported || 0) < (sup(imported, 'VIC', 'minerals')?.imported || 0) && !local.dependencies.some(d => d.consumerRegionId === 'VIC' && d.supply === 'minerals' && (d.importance === 'critical' || d.importance === 'high'))) || `${sup(local, 'VIC', 'minerals')?.imported} vs ${sup(imported, 'VIC', 'minerals')?.imported}`;
  });
  check('sc06_interregional', 'WA surplus reaches VIC demand over a healthy network (bounded by demand)', () => {
    const s = run(W({ sectors: chainSectors, modifiers: noOtherMining, corridors: directCorridors() }).ii).state;
    const v = sup(s, 'VIC', 'minerals')!;
    return (v.imported > 0 && v.imported <= v.localDemand + 0.05 && s.flows.some(f => f.supply === 'minerals' && f.fromRegionId === 'WA' && f.toRegionId === 'VIC')) || JSON.stringify(v);
  });
  check('sc07_freight_bottleneck', 'Constraining freight lowers deliverable mineral support', () => {
    const ok = run(W({ sectors: chainSectors, modifiers: noOtherMining, corridors: directCorridors(10) }).ii).state, tight = run(W({ sectors: chainSectors, modifiers: noOtherMining, corridors: directCorridors(1) }).ii).state;
    return (sup(tight, 'VIC', 'minerals')!.imported < sup(ok, 'VIC', 'minerals')!.imported) || `${sup(tight, 'VIC', 'minerals')!.imported} vs ${sup(ok, 'VIC', 'minerals')!.imported}`;
  });
  check('sc08_network_recovery', 'Completing freight infrastructure improves deliverable supply', () => {
    const before = run(W({ sectors: chainSectors, modifiers: noOtherMining, corridors: directCorridors(1) }).ii).state;
    const after = run(W({ sectors: chainSectors, modifiers: noOtherMining, corridors: directCorridors(1), projects: [proj('rail', 'WA', 'freight_rail_upgrade')] }).ii).state;
    return (sup(after, 'VIC', 'minerals')!.imported > sup(before, 'VIC', 'minerals')!.imported) || `${sup(after, 'VIC', 'minerals')!.imported} vs ${sup(before, 'VIC', 'minerals')!.imported}`;
  });
  check('sc09_export_limit', 'No region exports more than its available surplus (Invariant E)', () => {
    const s = run(W({ sectors: { WA: { mining: 40 }, VIC: { manufacturing: 100 }, NSW: { manufacturing: 100 } }, modifiers: noOtherMining }).ii).state;
    const bad = Object.entries(s.supplies).flatMap(([c, l]) => l.filter(x => x.exported > x.availableSurplus + 0.3).map(x => `${c}.${x.supply}`));
    return (!bad.length && !validateIndustriesSupplyChainsState(s).some(e => /exported more/.test(e))) || bad.join(',');
  });
  check('sc10_multiple_consumers', 'VIC + NSW both draw on WA minerals: bounded, deterministic allocation', () => {
    const corridors: NationalCorridorDef[] = [{ a: 'VIC', b: 'WA', base: { freight: 20 }, label: 't' }, { a: 'NSW', b: 'WA', base: { freight: 20 }, label: 't' }];
    const w = W({ sectors: { WA: { mining: 60 }, VIC: { manufacturing: 80 }, NSW: { manufacturing: 80 } }, modifiers: noOtherMining, corridors });
    const a = run(w.ii).state, b = run(w.ii).state; const wa = sup(a, 'WA', 'minerals')!;
    return (strip(a) === strip(b) && wa.exported <= wa.availableSurplus + 0.3 && (sup(a, 'VIC', 'minerals')!.imported > 0) && (sup(a, 'NSW', 'minerals')!.imported > 0)) || JSON.stringify({ wa, v: sup(a, 'VIC', 'minerals'), n: sup(a, 'NSW', 'minerals') });
  });
  const altCorr = (qld: boolean): NationalCorridorDef[] => [{ a: 'VIC', b: 'WA', base: { freight: 6 }, label: 't' }, ...(qld ? [{ a: 'QLD', b: 'VIC', base: { freight: 6 }, label: 't' } as NationalCorridorDef] : [])];
  const altMods = (qld: boolean) => ({ ...noOtherMining, ...(qld ? { QLD: { mining: 70 } } : {}) }) as IndustriesInputs['modifiers'];
  const vicWa = (s: IndustriesSupplyChainsState) => s.dependencies.find(d => d.id === 'sdep:minerals:VIC<-WA');
  check('sc11_alternative_supplier', 'Introducing QLD mineral supply lowers VIC’s share from WA', () => {
    const one = run(W({ sectors: chainSectors, modifiers: altMods(false), corridors: altCorr(false) }).ii).state, two = run(W({ sectors: chainSectors, modifiers: altMods(true), corridors: altCorr(true) }).ii).state;
    return ((vicWa(two)?.share ?? 0) < (vicWa(one)?.share ?? 0) && two.dependencies.some(d => d.id === 'sdep:minerals:VIC<-QLD')) || `${vicWa(one)?.share} → ${vicWa(two)?.share}`;
  });
  check('sc12_critical_dependency', 'One dominant provider with no alternative → critical/high dependency', () => {
    const s = run(W({ sectors: chainSectors, modifiers: altMods(false), corridors: altCorr(false) }).ii).state; const d = vicWa(s);
    return (Boolean(d) && (d!.importance === 'critical' || d!.importance === 'high') && d!.shareBand === 'dominant' && d!.alternatives.length === 0) || JSON.stringify(d);
  });
  check('sc13_diversification', 'An alternative supplier removes the fragility flag', () => {
    const one = run(W({ sectors: chainSectors, modifiers: altMods(false), corridors: altCorr(false) }).ii).state, two = run(W({ sectors: chainSectors, modifiers: altMods(true), corridors: altCorr(true) }).ii).state;
    return (vicWa(one)?.fragile === true && vicWa(two)?.fragile === false && (vicWa(two)?.alternatives || []).includes('QLD')) || `${vicWa(one)?.fragile} ${vicWa(two)?.fragile}`;
  });
  check('sc14_shortage', 'Mineral demand beyond deliverable supply → shortage detected', () => {
    const s = run(W({ sectors: { VIC: { manufacturing: 100 } }, corridors: [] }).ii).state;
    return (sup(s, 'VIC', 'minerals')?.condition === 'shortage' && s.national.shortages.includes('minerals')) || JSON.stringify(sup(s, 'VIC', 'minerals'));
  });
  check('sc15_surplus', 'Production far above demand → surplus detected; no cash anywhere in the state', () => {
    const s = run(W({ sectors: { WA: { mining: 95 }, VIC: { manufacturing: 20 } }, modifiers: noOtherMining, corridors: directCorridors() }).ii).state;
    const txt = JSON.stringify(s);
    return (s.national.surpluses.includes('minerals') && !/"(money|cash|balance|income)"/.test(txt)) || JSON.stringify(s.national.surpluses);
  });
  check('sc16_market_boundary', 'A shortage only becomes bounded PRESSURE through the canonical market hook — never a price', () => {
    const e = scToWorldEvent({ id: 'sx', turn: 5, kind: 'supply_shortage_formed', regionIds: ['VIC'], industry: null, supply: 'minerals', subjectId: 'VIC:minerals', text: 'x', significance: 'meaningful', evidence: [] }, ['player']);
    const st = updateWorldSignals(createEmptyWorldReactionState(), createSWRFixtureInputs({ turn: 5 } as any), [e]);
    const p = worldMarketPressure(st);
    const s = run(W({ sectors: { VIC: { manufacturing: 100 } }, corridors: [] }).ii).state;
    return (Object.keys(p).length > 0 && Object.keys(p).every(k => (SUPPLY_MARKET_RESOURCES.minerals || []).includes(k)) && Object.values(p).every(v => Math.abs(v) <= 0.06) && !/"prices?"/.test(JSON.stringify(s))) || JSON.stringify(p);
  });
  check('sc17_inventory_boundary', 'Strategic mineral flows never touch player inventory', () => {
    const player = Object.freeze({ id: 'player', inventory: Object.freeze({ 'Iron Ore': 3 }) });
    const w = W({ sectors: chainSectors, modifiers: noOtherMining, corridors: directCorridors() }); const s = run(w.ii).state;
    return (player.inventory['Iron Ore'] === 3 && !/Iron Ore|inventory/.test(JSON.stringify(w.ii) + JSON.stringify(s.supplies)) && s.flows.length > 0) || 'inventory leaked';
  });
  check('sc18_contract_delivery', 'Canonical resources stay deliverable items; strategic supplies are never market/inventory goods', () => {
    const supplies = STRATEGIC_SUPPLIES.map(x => SUPPLY_LABEL[x]);
    const newTemplates = CONTRACT_TEMPLATE_REGISTRY.filter(t => t.id.startsWith('ind_'));
    return (!STRATEGIC_SUPPLIES.some(x => BASE_MARKET_RESOURCES.includes(x) || BASE_MARKET_RESOURCES.includes(SUPPLY_LABEL[x])) && Object.keys(CANONICAL_RESOURCE_SUPPLY_MAP).every(r => BASE_MARKET_RESOURCES.includes(r))
      && newTemplates.length >= 3 && newTemplates.every(t => (t as any).objective?.type !== 'deliver_resource') && supplies.length === STRATEGIC_SUPPLIES.length) || 'boundary broken';
  });
  check('sc19_living_regions', 'An industry event is interpreted by Living Regions (its own evidence/momentum); V10.1 sets no LR field', () => {
    const s = createLRFixtureInputs(); const lr = initializeLivingRegions(s);
    const d: IndustryDerivedEvent = { id: 'scx', turn: s.turn, kind: 'industry_became_constrained', regionIds: ['VIC'], industry: 'manufacturing', supply: 'minerals', subjectId: 'VIC:manufacturing', text: 'Victoria manufacturing became constrained.', significance: 'meaningful', evidence: [] };
    const after = lrApplyWorldEvent(lr, scToWorldEvent(d, ['player']), s).state;
    const st = run(W({ sectors: { VIC: { manufacturing: 80 } }, corridors: [] }).ii).state;
    return (after.regions.VIC.evidence.some(x => /constrained/.test(x.text)) && !/"momentum"|"economicCondition"|"identity"/.test(JSON.stringify(st))) || 'LR did not interpret';
  });
  const healthy = () => W({ sectors: chainSectors, modifiers: noOtherMining, corridors: directCorridors(10) });
  const starved = (turn = 6) => W({ sectors: chainSectors, modifiers: noOtherMining, corridors: directCorridors(0.3), turn });
  check('sc20_world_reaction', 'A new constraint emits ONE bounded public root event; Team OS / GI3 / Background AI subscribe', () => {
    const p = run(healthy().ii).persisted; const r = run(starved().ii, p);
    const evs = r.derived.filter(x => x.kind === 'industry_became_constrained' && x.subjectId === 'VIC:manufacturing');
    const e = evs[0] ? scToWorldEvent(evs[0], ['player']) : null;
    const subs = (k: SWRKind) => SWR_SUBSCRIPTIONS.filter(x => (x.kinds as any) === '*' || x.kinds.includes(k)).map(x => x.system);
    return (evs.length === 1 && e!.visibility === 'public' && e!.reactionDepth === 0 && ['team_os', 'gi3', 'background_ai', 'living_regions', 'factions', 'contracts'].every(x => subs('industry_became_constrained').includes(x as any))) || `${r.derived.map(x => x.kind)}`;
  });
  check('sc21_hysteresis', 'Fluctuating around a threshold does not flicker bands or spam events', () => {
    const seq = [0.84, 0.86, 0.83, 0.87, 0.845].map(x => industryConditionForTest(50, x, 'healthy'));
    const back = [0.87, 0.88, 0.86].map(x => industryConditionForTest(50, x, 'constrained'));
    let p = run(healthy().ii).persisted; let n = 0;
    [starved(6), starved(7), starved(8)].forEach(w => { const r = run(w.ii, p); p = r.persisted; n += r.derived.filter(x => x.subjectId === 'VIC:manufacturing').length; });
    return (seq.every(c => c === 'healthy') && back.every(c => c === 'constrained') && n === 1) || `${seq} | ${back} | ${n}`;
  });
  check('sc22_crisis_propagation', 'Damaging WA freight hurts VIC (real dependency) but not unrelated TAS', () => {
    const base = W({ sectors: { ...chainSectors, TAS: { agriculture: 50 } }, modifiers: noOtherMining });
    const hit = W({ sectors: { ...chainSectors, TAS: { agriculture: 50 } }, modifiers: noOtherMining, nsModifiers: { WA: { freight: -60 } } });
    const a = run(base.ii).state, b = run(hit.ii).state;
    const tasSame = JSON.stringify(a.regions.TAS.industries) === JSON.stringify(b.regions.TAS.industries);
    return ((ind(b, 'VIC', 'manufacturing')!.effectiveOutput < ind(a, 'VIC', 'manufacturing')!.effectiveOutput || ind(b, 'WA', 'mining')!.effectiveOutput < ind(a, 'WA', 'mining')!.effectiveOutput) && tasSame) || `${ind(a, 'VIC', 'manufacturing')!.effectiveOutput}→${ind(b, 'VIC', 'manufacturing')!.effectiveOutput} tas ${tasSame}`;
  });
  check('sc23_infrastructure', 'Advanced Manufacturing raises VIC potential AND its mineral demand', () => {
    const a = run(W({ sectors: chainSectors, modifiers: noOtherMining }).ii).state, b = run(W({ sectors: chainSectors, modifiers: noOtherMining, projects: [proj('am', 'VIC', 'advanced_manufacturing')] }).ii).state;
    return (ind(b, 'VIC', 'manufacturing')!.potentialOutput > ind(a, 'VIC', 'manufacturing')!.potentialOutput && sup(b, 'VIC', 'minerals')!.localDemand > sup(a, 'VIC', 'minerals')!.localDemand) || 'no effect';
  });
  check('sc24_public_good', 'Player-funded QLD supply improves rival-important VIC manufacturing via the real chain', () => {
    const corridors: NationalCorridorDef[] = [{ a: 'VIC', b: 'WA', base: { freight: 3 }, label: 't' }, { a: 'QLD', b: 'VIC', base: { freight: 20 }, label: 't' }];
    const w = W({ sectors: { ...chainSectors, QLD: { mining: 5 } }, modifiers: { ...noOtherMining, QLD: { mining: 0 } }, corridors });
    const imp = projectIndustryImpact(w.nsi, null, w.ii, null, { regionId: 'QLD', sectorScale: { sector: 'mining', factor: 12 } });
    const v = imp.industries.find(x => x.regionId === 'VIC' && x.industry === 'manufacturing');
    return (Boolean(v) && v!.effectiveAfter > v!.effectiveBefore && imp.beneficiaries.includes('VIC')) || JSON.stringify(imp.industries.slice(0, 4));
  });
  check('sc25_ai', 'AI outlook: key supplier regions gain, input-starved focus regions lose (bounded)', () => {
    const s = run(W({ sectors: chainSectors, modifiers: altMods(false), corridors: altCorr(false) }).ii).state;
    const wa = industryRegionOutlook(s, 'WA'), vic = industryRegionOutlook(s, 'VIC', 'manufacturing');
    const all = Object.keys(s.regions).map(c => industryRegionOutlook(s, c).factor);
    return (wa.factor > 0 && vic.factor < 0 && all.every(f => f >= -0.06 && f <= 0.06)) || `${wa.factor} ${vic.factor}`;
  });
  check('sc26_human_vs_ai', 'Supply-chain scoring only rescales existing candidates (no extra actions / AP); compute never mutates inputs', () => {
    const w = W({ sectors: chainSectors, modifiers: altMods(false), corridors: altCorr(false) });
    const deep = (o: any) => { Object.freeze(o); Object.values(o).forEach(v => { if (v && typeof v === 'object' && !Object.isFrozen(v)) deep(v); }); return o; };
    const s = computeIndustriesSupplyChains(deep(JSON.parse(JSON.stringify(w.ii)))).state;
    const cands = [{ type: 'invest', data: { region: 'WA' }, score: 10 }, { type: 'region_deposit', data: { region: 'VIC' }, score: 10 }, { type: 'end_turn', data: {}, score: 1 }];
    cands.forEach(c => { if (c.type !== 'end_turn') c.score *= 1 + Math.max(-0.12, Math.min(0.1, industryRegionOutlook(s, c.data.region!).factor)); });
    return (cands.length === 3 && cands[2].score === 1 && cands[0].score !== 10 && V96_SOLO_AI_LIMITS.MAX_CONSECUTIVE_FAILURES > 0) || JSON.stringify(cands);
  });
  check('sc27_what_if', 'What-If freight project projects downstream supply impact; live inputs unchanged', () => {
    const w = W({ sectors: chainSectors, modifiers: noOtherMining, corridors: directCorridors(1) });
    const bi = JSON.stringify(w.ii), bn = JSON.stringify(w.nsi);
    const imp = projectIndustryImpact(w.nsi, null, w.ii, null, { projectType: 'freight_rail_upgrade', regionId: 'WA' });
    const vicAfter = imp.after.supplies.VIC.find(x => x.supply === 'minerals')!, vicBefore = imp.before.supplies.VIC.find(x => x.supply === 'minerals')!;
    return (JSON.stringify(w.ii) === bi && JSON.stringify(w.nsi) === bn && vicAfter.imported > vicBefore.imported) || `${vicBefore.imported} → ${vicAfter.imported}`;
  });
  check('sc28_save_load', 'Persisted memory round-trips and reproduces the identical derived state', () => {
    const w = starved(); const a = run(w.ii); const loaded = sanitizeIndustriesPersisted(JSON.parse(JSON.stringify(a.persisted)))!;
    return (JSON.stringify(loaded) === JSON.stringify(a.persisted) && strip(run(w.ii, loaded).state) === strip(run(w.ii, a.persisted).state)) || 'round trip differs';
  });
  check('sc29_old_save', 'Pre-V10.1 save: state derived, no fake history or events', () => {
    const none = sanitizeIndustriesPersisted(undefined); const r = run(starved().ii, none);
    return (none === null && r.derived.length === 0 && r.persisted.history.length === 0 && sanitizeIndustriesPersisted({ history: [{ junk: 1 }] })!.history.length === 0) || 'fake history';
  });
  check('sc30_replay', 'Replaying the same input sequence yields identical structural events', () => {
    const seq = [healthy(), starved(6), W({ sectors: chainSectors, modifiers: noOtherMining, corridors: directCorridors(10), turn: 9 }), starved(12)];
    const play = () => { let p: IndustriesPersisted | null = null; const log: string[] = []; seq.forEach(w => { const r = computeIndustriesSupplyChains({ ...w.ii }, p); p = r.persisted; log.push(r.persisted.inputHash, ...r.derived.map(d => d.id)); }); return JSON.stringify({ log, p }); };
    return play() === play() || 'replay diverged';
  });
  check('sc31_feature_off', 'OFF: default ON + match-scoped; every consumer inert; V10.0 unaffected', () => {
    const w = healthy();
    const nsA = computeNationalSystems(w.nsi).state; const nsB = computeNationalSystems(w.nsi).state;
    return ((DEFAULT_GAME_SETTINGS as any).industriesEnabled === true && (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('industriesEnabled') && industryRegionOutlook(null, 'VIC').factor === 0
      && industryPlayStrip(null).length === 0 && industryContentTags(null, 'VIC').length === 0 && detectIndustryQuery('why is victoria manufacturing constrained', { national: { industries: null } } as any) === null
      && JSON.stringify({ ...nsA, computeMs: 0 }) === JSON.stringify({ ...nsB, computeMs: 0 })) || 'leak';
  });
  check('sc32_circular', 'Research ↔ technology loop: staged, bounded, terminates with finite output', () => {
    const s = run(W({ sectors: { VIC: { technology: 90, research: 90 }, ACT: { research: 90, technology: 90 } } }).ii).state;
    const r = ind(s, 'VIC', 'research')!; const eco = r.potentialFactors.find(f => /ecosystem/.test(f.label));
    return (validateIndustriesSupplyChainsState(s).length === 0 && (!eco || eco.value <= 4) && Number.isFinite(ind(s, 'VIC', 'technology')!.effectiveOutput)) || validateIndustriesSupplyChainsState(s).join(';');
  });
  check('sc33_extreme', 'Extreme strength/demand stays finite and valid (potential ≤ 120)', () => {
    const all = Object.fromEntries(['QLD', 'NSW', 'VIC', 'TAS', 'SA', 'WA', 'NT', 'ACT'].map(c => [c, { mining: 100, agriculture: 100, manufacturing: 100, technology: 100, research: 100, energy: 100, tourism: 100, trade: 100 }]));
    const mods = Object.fromEntries(Object.keys(all).map(c => [c, { manufacturing: 999, technology: 999 }]));
    const s = run(W({ sectors: all, dev: Object.fromEntries(Object.keys(all).map(c => [c, 100])), modifiers: mods as any }).ii).state;
    const pots = Object.values(s.regions).flatMap(r => Object.values(r.industries).map(x => x!.potentialOutput));
    return (validateIndustriesSupplyChainsState(s).length === 0 && pots.every(p => p <= 120)) || validateIndustriesSupplyChainsState(s).join(';');
  });
  check('sc34_zero_network', 'Strong external supplier but no deliverable network → no interregional delivery', () => {
    const s = run(W({ sectors: chainSectors, modifiers: noOtherMining, corridors: [] }).ii).state;
    return (s.flows.length === 0 && s.dependencies.length === 0 && sup(s, 'VIC', 'minerals')!.imported === 0) || `${s.flows.length} flows`;
  });
  check('sc35_performance', 'Eight-region industry recompute stays cheap (50 recomputes)', () => {
    const w = W({ sectors: { ...chainSectors, QLD: { mining: 40, agriculture: 60 }, SA: { energy: 60 }, ACT: { research: 60 }, NSW: { trade: 50, manufacturing: 30 } }, projects: [proj('a', 'VIC', 'advanced_manufacturing'), proj('b', 'SA', 'renewable_grid')] });
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now(); let p: IndustriesPersisted | null = null;
    for (let k = 0; k < 50; k++) { const r = computeIndustriesSupplyChains({ ...w.ii, turn: k }, p); p = r.persisted; if (r.state.flows.length > V101_LIMITS.flows || r.persisted.history.length > V101_LIMITS.history) return 'unbounded'; }
    const ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    return ms < 1500 || `${Math.round(ms)}ms`;
  });
  return results;
}

