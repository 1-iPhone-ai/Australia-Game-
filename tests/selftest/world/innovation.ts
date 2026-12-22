// <imports> written by `npm run imports`: do not edit this block
import { CRAFTING_RECIPES, PRESET_INFRASTRUCTURE_PROJECTS, REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { createDefaultGameSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { migrateSaveToV71Expansion } from '../../../src/game/assistants/command-center';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { SWR_SUBSCRIPTIONS, type SWRKind } from '../../../src/game/world/world-reactions';
import { type LRSector } from '../../../src/game/world/living-regions';
import { contentIsConditionalByDesign, CONTRACT_TEMPLATE_REGISTRY, DILEMMA_TEMPLATE_REGISTRY, evaluateContentReq, V93_INFRASTRUCTURE_PROJECTS } from '../../../src/game/rules/scenarios-and-dilemmas';
import { V95_MATCH_SCOPED_SETTING_KEYS } from '../../../src/game/saves/stability-and-release-checks';
import { createSoloAiTurnRuntime, soloAiRecordCommit, soloAiRecordDecision, soloAiStopReason, V96_SOLO_AI_LIMITS } from '../../../src/game/rival/turn-controller';
import { computeNationalSystems, NATIONAL_NETWORKS, type NationalSystemsInputs } from '../../../src/game/world/national-systems';
import { computeIndustriesSupplyChains, type IndustriesInputs, STRATEGIC_INDUSTRIES } from '../../../src/game/world/industries';
import { computeStrategicInfrastructureNetworks } from '../../../src/game/world/infrastructure';
import { type MegaprojectsPersisted } from '../../../src/game/world/megaprojects';
import { computeNationalDevelopment, type NationalDevelopmentDirectionId, type NationalDevelopmentProfile } from '../../../src/game/world/development-strategy';
import {
  buildInnovationInputs, CAPABILITY_ADOPTION_RANK, CAPABILITY_DEF_BY_ID, CAPABILITY_DEFINITIONS, CAPABILITY_IDS, CAPABILITY_MATURITY_RANK,
  type CapabilityModifiers, type CapabilityQueryTopic, composeCapabilityAnswer, computeInnovationCapabilities, createEmptyInnovationPersisted,
  detectCapabilityQuery, type EmergingCapabilityId, innovationAiOutlook, type InnovationCapabilitiesState, innovationCapabilityModifiers,
  innovationContentSnapshot, type InnovationDerivedEvent, innovationInputHash, type InnovationInputs, type InnovationPersisted, innovationToWorldEvent,
  mergeCapabilityModifiers, projectInnovationCapabilities, sanitizeInnovationPersisted, V105_LIMITS, validateEmergingCapabilitiesState,
} from '../../../src/game/world/innovation';
import { createInfraNetworkFixtureWorld } from './infrastructure';
import { createNationalDevelopmentFixtureInputs } from './development-strategy';
// </imports>
/** Capability evidence for V10.4 (operational+ only; descriptive, bounded weight; no runaway — V10.5 never reads V10.4 for readiness). */
export function innovationDirectionEvidence(s: InnovationCapabilitiesState | null): Partial<Record<NationalDevelopmentDirectionId, number>> {
  const out: Partial<Record<NationalDevelopmentDirectionId, number>> = {};
  if (!s) return out;
  Object.values(s.capabilities).forEach(c => { const r = CAPABILITY_MATURITY_RANK[c.maturity]; if (r < 3) return; CAPABILITY_DEF_BY_ID[c.id].directions.forEach(d => { out[d] = Math.min(1, (out[d] || 0) + (r >= 4 ? 0.6 : 0.4)); }); });
  return out;
}

/** Canonical statuses + LR sectors (+ optional V10.0/V10.1 modifiers, needs) → V10.0 → V10.1 → V10.2 → V10.5 inputs. */
export function createInnovationFixtureInputs(o: { statuses?: Record<string, string>; sectors?: Record<string, Partial<Record<LRSector, number>>>; turn?: number; nsModifiers?: NationalSystemsInputs['modifiers']; indModifiers?: IndustriesInputs['modifiers'];
  megaprojects?: MegaprojectsPersisted | null; contracts?: Array<{ contractType: string; regionId: string | null; status: string }>; needs?: Record<string, Array<{ category: string; severity: string }>>; direction?: InnovationInputs['direction']; applied?: CapabilityModifiers | null } = {}): InnovationInputs {
  const turn = o.turn ?? 5;
  const w = createInfraNetworkFixtureWorld({ statuses: o.statuses, sectors: o.sectors, nsModifiers: o.nsModifiers, indModifiers: o.indModifiers, turn });
  const ns = computeNationalSystems(w.nsi).state; const ind = computeIndustriesSupplyChains({ ...w.ii, national: ns }).state;
  const net = computeStrategicInfrastructureNetworks({ ...w.xi, national: ns, industries: ind }).state;
  const lr: any = { regions: Object.fromEntries(Object.keys(REGIONS).map(c => [c, { sectors: o.sectors?.[c] || {}, needs: (o.needs?.[c] || []).map(n => ({ ...n, status: 'open' })) }])) };
  const projects = [...PRESET_INFRASTRUCTURE_PROJECTS, ...V93_INFRASTRUCTURE_PROJECTS].map(p => ({ ...p, status: o.statuses?.[p.id] || (p.status === 'locked' ? 'locked' : 'unlocked') }));
  return buildInnovationInputs({ turn, lr, national: ns, industries: ind, networks: net, megaprojects: o.megaprojects ?? null, projects, contracts: o.contracts || [], direction: o.direction ?? null, applied: o.applied ?? null });
}


export function runV105InnovationCapabilitiesSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const A = (...ids: string[]) => Object.fromEntries(ids.map(i => [i, 'active']));
  type FO = Parameters<typeof createInnovationFixtureInputs>[0];
  const I = (o: FO = {}) => createInnovationFixtureInputs(o);
  const J = (x: any) => JSON.stringify(x);
  const strip = (s: InnovationCapabilitiesState) => J({ ...s, computeMs: 0 });
  const RANK = CAPABILITY_MATURITY_RANK;
  /** Runs turns 1..n of the same world (or a per-turn world) through the persisted memory. */
  const seq = (n: number | InnovationInputs[], f?: (t: number) => InnovationInputs, start: InnovationPersisted | null = null, from = 1) => {
    let p = start; let last: ReturnType<typeof computeInnovationCapabilities> | null = null; const events: InnovationDerivedEvent[] = []; const states: InnovationCapabilitiesState[] = [];
    const steps: InnovationInputs[] = typeof n === 'number' ? Array.from({ length: n }, (_, k) => f!(from + k)) : (n as InnovationInputs[]);
    steps.forEach(i => { last = computeInnovationCapabilities(i, p); p = last.persisted; events.push(...last.events); states.push(last.state); });
    return { last: last!, persisted: p!, events, states };
  };
  const valid = (s: InnovationCapabilitiesState, p?: InnovationPersisted) => { const v = validateEmergingCapabilitiesState(s, p); return v.length ? v.join('; ') : true; };
  // Worlds (real canonical projects; LR sectors drive V10.1; V10.0 modifiers simulate energy pressure / damage).
  const TECH_P = A('infra_tech_park_act', 'infra_v93_act_research_campus', 'infra_v93_vic_data_center', 'infra_subsea_nt', 'infra_snowy_nsw', 'infra_v103_eastern_cable_landing');
  const TECH_S: any = { ACT: { technology: 80, research: 90 }, NSW: { technology: 75, trade: 60 }, VIC: { research: 65, technology: 70, manufacturing: 70 }, SA: { renewables: 70, energy: 70 } };
  const tech = (turn: number, extra: FO = {}) => I({ statuses: TECH_P, sectors: TECH_S, turn, ...extra });
  const MINE_P = A('infra_v93_wa_remote_logistics', 'infra_v93_wa_freight_rail', 'infra_hydrogen_wa', 'infra_tech_park_act', 'infra_v93_act_research_campus', 'infra_subsea_nt', 'infra_v93_qld_port_automated');
  const MINE_S: any = { WA: { mining: 90, logistics: 60, energy: 50 }, QLD: { mining: 60 }, ACT: { research: 85, technology: 70 }, VIC: { manufacturing: 70 } };
  const mine = (turn: number, extra: FO = {}) => I({ statuses: MINE_P, sectors: MINE_S, turn, ...extra });
  const ALL = Object.keys(REGIONS);
  const energyCut = (v = -95) => Object.fromEntries(ALL.map(r => [r, { energy: v }])) as NationalSystemsInputs['modifiers'];
  const techDamaged = (turn: number) => I({ statuses: { ...TECH_P, infra_v93_vic_data_center: 'damaged', infra_snowy_nsw: 'damaged' }, sectors: TECH_S, turn, nsModifiers: energyCut(-95) });
  const maturityOf = (s: InnovationCapabilitiesState, id: EmergingCapabilityId) => s.capabilities[id].maturity;

  check('ic1', 'TEST 1 — no foundations: every capability UNAVAILABLE', () => {
    const r = seq(6, t => I({ turn: t }));
    const bad = CAPABILITY_IDS.filter(id => maturityOf(r.last.state, id) !== 'unavailable');
    return (!bad.length && valid(r.last.state, r.persisted) === true) || J({ bad, v: valid(r.last.state) });
  });
  check('ic2', 'TEST 2 — research only (huge research, no infrastructure): no advanced capability becomes operational', () => {
    const r = seq(10, t => I({ turn: t, sectors: { ACT: { research: 100, technology: 100 }, NSW: { research: 90, technology: 90 } } as any }));
    const op = CAPABILITY_IDS.filter(id => RANK[maturityOf(r.last.state, id)] >= 3);
    return (!op.length && maturityOf(r.last.state, 'ai_compute_infrastructure') === 'unavailable') || J({ op, ai: r.last.state.capabilities.ai_compute_infrastructure.requirements });
  });
  check('ic3', 'TEST 3 — infrastructure only (research absent): knowledge-intensive AI Compute is blocked', () => {
    const r = seq(8, t => I({ turn: t, statuses: TECH_P }));
    const ai = r.last.state.capabilities.ai_compute_infrastructure;
    return (ai.maturity === 'unavailable' && ai.requirements.find(q => q.id === 'knowledge')?.met === 'blocking' && ai.bottlenecks[0]?.severity === 'blocking') || J({ m: ai.maturity, reqs: ai.requirements });
  });
  check('ic4', 'TEST 4 — full readiness (research + technology + digital + data centres + energy): AI Compute emerges', () => {
    const r = seq(4, tech); const ai = r.last.state.capabilities.ai_compute_infrastructure;
    return (RANK[ai.maturity] >= 1 && ai.requirements.every(q => q.met !== 'blocking') && ai.originRegionIds.includes('ACT')) || J({ m: ai.maturity, reqs: ai.requirements, o: ai.originRegionIds });
  });
  check('ic5', 'TEST 5 — hard requirement: high composite but critical energy below threshold blocks AI Compute', () => {
    const r = seq(8, t => tech(t, { nsModifiers: energyCut(-95) })); const ai = r.last.state.capabilities.ai_compute_infrastructure;
    const energy = ai.requirements.find(q => q.id === 'energy')!;
    return (energy.met === 'blocking' && ai.maturity === 'unavailable' && ai.readiness.composite >= 50 && /energy/i.test(ai.mainBlocker || '')) || J({ energy, m: ai.maturity, c: ai.readiness.composite, b: ai.mainBlocker });
  });
  check('ic6', 'TEST 6 — maturity progression under sustained evidence: Emerging → Demonstrated → Operational in order, one step per turn at most', () => {
    const r = seq(10, tech); const path = r.states.map(s => maturityOf(s, 'ai_compute_infrastructure'));
    const ranks = path.map(m => RANK[m]); const steps = ranks.slice(1).map((x, k) => x - ranks[k]);
    return (path.includes('emerging') && path.includes('demonstrated') && path.includes('operational') && steps.every(d => d >= 0 && d <= 1) && path.indexOf('emerging') < path.indexOf('demonstrated') && path.indexOf('demonstrated') < path.indexOf('operational')) || path.join(',');
  });
  check('ic7', 'TEST 7 — no instant scale: a strong world appearing in one turn (or an old save) never jumps to Nationally Integrated', () => {
    const empty = seq(3, t => I({ turn: t }));
    const jump = computeInnovationCapabilities(tech(4), empty.persisted).state;
    const first = computeInnovationCapabilities(tech(9), null).state; // old-save style: derived conservatively
    const maxJump = Math.max(...CAPABILITY_IDS.map(id => RANK[maturityOf(jump, id)])), maxFirst = Math.max(...CAPABILITY_IDS.map(id => RANK[maturityOf(first, id)]));
    return (maxJump <= 1 && maxFirst <= 1) || J({ maxJump, maxFirst });
  });
  check('ic8', 'TEST 8 — regional origin: WA (strongest automated-mining evidence) is identified as origin', () => {
    const r = seq(4, mine); const am = r.last.state.capabilities.automated_mining;
    return (am.originRegionIds.includes('WA') && RANK[am.maturity] >= 1) || J({ o: am.originRegionIds, m: am.maturity });
  });
  check('ic9', 'TEST 9 — multi-region origin: ACT research + VIC manufacturing jointly enable Advanced Manufacturing (both represented)', () => {
    const r = seq(4, tech); const am = r.last.state.capabilities.advanced_manufacturing;
    return (am.originRegionIds.includes('ACT') && am.originRegionIds.includes('VIC')) || J(am.originRegionIds);
  });
  check('ic10', 'TEST 10 — diffusion needs conditions: operational in VIC, QLD with weak prerequisites does not adopt', () => {
    const r = seq(10, tech); const ai = r.last.state.capabilities.ai_compute_infrastructure;
    const vic = ai.adoption.find(a => a.regionId === 'VIC')!, qld = ai.adoption.find(a => a.regionId === 'QLD')!;
    return (vic.level === 'operational' && qld.level === 'none' && Boolean(qld.blocker)) || J({ vic, qld });
  });
  check('ic11', 'TEST 11 — diffusion enabled: QLD develops technology + research capacity and adoption progresses', () => {
    const base = seq(10, tech);
    const grown = seq(6, t => I({ statuses: { ...TECH_P, ...A('infra_v93_qld_renewable_grid') }, sectors: { ...TECH_S, QLD: { technology: 80, research: 75 } }, turn: t }), base.persisted, 11);
    const q0 = base.last.state.capabilities.ai_compute_infrastructure.adoption.find(a => a.regionId === 'QLD')!.level;
    const q1 = grown.last.state.capabilities.ai_compute_infrastructure.adoption.find(a => a.regionId === 'QLD')!.level;
    return (CAPABILITY_ADOPTION_RANK[q1] > CAPABILITY_ADOPTION_RANK[q0]) || J({ q0, q1, a: grown.last.state.capabilities.ai_compute_infrastructure.adoption.find(a => a.regionId === 'QLD') });
  });
  check('ic12', 'TEST 12 — knowledge persistence: operational capability hit by infrastructure damage keeps its knowledge; deployment weakens', () => {
    const base = seq(10, tech); if (maturityOf(base.last.state, 'ai_compute_infrastructure') !== 'operational') return `not operational: ${maturityOf(base.last.state, 'ai_compute_infrastructure')}`;
    const hit = seq(2, techDamaged, base.persisted, 11); const ai = hit.last.state.capabilities.ai_compute_infrastructure;
    return (ai.maturity === 'operational' && ai.knowledge === 'established' && ai.operationalCapacity === 'reduced' && ai.momentum === 'weakening') || J({ m: ai.maturity, k: ai.knowledge, cap: ai.operationalCapacity, mo: ai.momentum });
  });
  check('ic13', 'TEST 13 — regression is gradual: long collapse lowers maturity step by step, never below the knowledge floor, never deleted', () => {
    const base = seq(10, tech); const hit = seq(14, techDamaged, base.persisted, 11);
    const path = hit.states.map(s => RANK[maturityOf(s, 'ai_compute_infrastructure')]);
    const drops = path.slice(1).map((x, k) => path[k] - x);
    return (path[0] === 3 && Math.min(...path) >= 2 && drops.every(d => d <= 1) && hit.last.state.capabilities.ai_compute_infrastructure.knowledge === 'established' && path.indexOf(2) >= 3) || path.join(',');
  });
  check('ic14', 'TEST 14 — AI Compute boundary: scaling it never touches game-AI difficulty, search depth or planning budget', () => {
    const settingsBefore = J(createDefaultGameSettings()); const limitsBefore = J(V96_SOLO_AI_LIMITS);
    const r = seq(14, tech); const mods = innovationCapabilityModifiers(r.persisted);
    const keys = [...Object.values(mods.national).flatMap(m => Object.keys(m)), ...Object.values(mods.industries).flatMap(m => Object.keys(m))];
    const okKeys = keys.every(k => (NATIONAL_NETWORKS as string[]).includes(k) || (STRATEGIC_INDUSTRIES as string[]).includes(k));
    return (okKeys && J(createDefaultGameSettings()) === settingsBefore && J(V96_SOLO_AI_LIMITS) === limitsBefore && !/"(difficulty|searchDepth|planningBudget|aiBudget|decisionQuality)"/.test(J(r.last.state))) || J({ keys, okKeys });
  });
  check('ic15', 'TEST 15 — inventory boundary: a capability emerging creates no inventory items and does not mutate its inputs', () => {
    const i = tech(5); const before = J(i); const r = seq([tech(1), tech(2), tech(3), tech(4), i]);
    return (J(i) === before && !/"inventory"|"items"|"money"|"cash"/.test(J(r.last.state)) && !/inventory|money/i.test(J(innovationCapabilityModifiers(r.persisted)))) || 'inventory/cash/input mutation detected';
  });
  check('ic16', 'TEST 16 — crafting boundary: Advanced Manufacturing never changes the canonical recipe table', () => {
    const before = J(CRAFTING_RECIPES); const r = seq(14, tech);
    return (J(CRAFTING_RECIPES) === before && RANK[maturityOf(r.last.state, 'advanced_manufacturing')] >= 1 && !CAPABILITY_DEFINITIONS.some(d => d.effects.some(e => /recipe|craft/i.test(e.label)))) || maturityOf(r.last.state, 'advanced_manufacturing');
  });
  check('ic17', 'TEST 17 — industry effect: Automated Mining operational ⇒ a bounded mining hook through V10.1 modifiers, no free money', () => {
    const r = seq(12, mine); const am = r.last.state.capabilities.automated_mining; if (RANK[am.maturity] < 3) return `not operational: ${am.maturity}`;
    const mods = innovationCapabilityModifiers(r.persisted);
    const wa = Number(mods.industries.WA?.mining || 0), energy = Number(mods.national.WA?.energy || 0);
    // Applied to V10.1: mining strength rises a little (diminishing, capped) — never a multiplier.
    const w = createInfraNetworkFixtureWorld({ statuses: MINE_P, sectors: MINE_S }); const ns = computeNationalSystems(w.nsi).state;
    const a = computeIndustriesSupplyChains({ ...w.ii, national: ns }).state.regions.WA.industries.mining!.strength;
    const b = computeIndustriesSupplyChains({ ...w.ii, national: ns, modifiers: mergeCapabilityModifiers(undefined, mods.industries) }).state.regions.WA.industries.mining!.strength;
    return (wa > 0 && wa <= V105_LIMITS.effectCap && energy < 0 && b > a && b - a <= V105_LIMITS.effectCap + 0.01) || J({ wa, energy, a, b });
  });
  check('ic18', 'TEST 18 — grid storage: reliability improves through V10.0 but is bounded by the renewable base (no energy from nothing)', () => {
    const p = createEmptyInnovationPersisted(); p.current.caps.grid_scale_storage = { ...p.current.caps.grid_scale_storage, maturity: 'operational', knowledge: 'established', adoption: { SA: { level: 'operational', held: 3, fail: 0 }, NT: { level: 'operational', held: 3, fail: 0 } } };
    const m = innovationCapabilityModifiers(p, { SA: { renewables: 70 }, NT: {} });
    const sa = Number(m.national.SA?.energy || 0), nt = Number(m.national.NT?.energy || 0);
    const w = createInfraNetworkFixtureWorld({ sectors: { SA: { renewables: 70, energy: 60 } } as any });
    const before = computeNationalSystems(w.nsi).state.regions.SA.networks.energy.effectiveCapacity, after = computeNationalSystems({ ...w.nsi, modifiers: mergeCapabilityModifiers(undefined, m.national) }).state.regions.SA.networks.energy.effectiveCapacity;
    return (sa > 0 && sa <= 5 && nt === 0 && after > before && after - before <= 5.01) || J({ sa, nt, before, after });
  });
  check('ic19', 'TEST 19 — crisis: with Advanced Water operational a drought stays active; the water impact is only moderated', () => {
    const w = createInfraNetworkFixtureWorld({ statuses: A('infra_desal_sa', 'infra_v93_sa_water_pipeline') });
    const crises = [{ id: 'crisis_drought_sa', name: 'Severe Drought', category: 'environmental', status: 'active', affectedRegions: ['SA'] }];
    const p = createEmptyInnovationPersisted(); p.current.caps.advanced_water_systems = { ...p.current.caps.advanced_water_systems, maturity: 'operational', knowledge: 'established', adoption: { SA: { level: 'operational', held: 3, fail: 0 } } };
    const mods = innovationCapabilityModifiers(p);
    const plain = computeNationalSystems({ ...w.nsi, crises }).state.regions.SA.networks.water, mitigated = computeNationalSystems({ ...w.nsi, crises, modifiers: mergeCapabilityModifiers(undefined, mods.national) }).state.regions.SA.networks.water;
    const crisisStill = mitigated.sources.some(s => String(s.source).startsWith('crisis:') && s.value < 0);
    return (crisisStill && mitigated.effectiveCapacity > plain.effectiveCapacity && mitigated.effectiveCapacity - plain.effectiveCapacity <= 5.01) || J({ crisisStill, a: plain.effectiveCapacity, b: mitigated.effectiveCapacity });
  });
  check('ic20', 'TEST 20 — faction reaction: automation capability events reach the faction system (it decides); V10.5 sets no relationship', () => {
    const r = seq(12, mine); const ev = r.events.find(e => e.capabilityId === 'automated_mining' && e.kind === 'capability_became_operational');
    const swr = ev ? innovationToWorldEvent(ev, ['player']) : null; const sub = SWR_SUBSCRIPTIONS.find(s => s.system === 'factions');
    return (Boolean(swr) && swr!.tags.includes('automation') && Array.isArray(sub?.kinds) && (sub!.kinds as SWRKind[]).includes('capability_became_operational') && !/relationship|influence/.test(J(r.persisted))) || J({ ev: Boolean(ev), tags: swr?.tags });
  });
  check('ic21', 'TEST 21 — content: capability-specific advanced content becomes eligible once the capability is operational', () => {
    const r = seq(12, mine); const snap = innovationContentSnapshot(r.last.state);
    const tpl = CONTRACT_TEMPLATE_REGISTRY.find(t => t.id === 'cap_remote_mining_ops')!;
    const req = tpl.requires.find(q => q.k === 'capability')!;
    const ctx: any = { regions: { WA: { name: 'Western Australia' } }, capabilities: snap };
    const ok = evaluateContentReq(req, ctx, 'WA', null); const notHere = evaluateContentReq(req, ctx, 'TAS', null);
    return (ok.ok && !notHere.ok && contentIsConditionalByDesign(tpl)) || J({ ok, notHere });
  });
  check('ic22', 'TEST 22 — basic content stays available: no basic contract needs a capability; with none, capability content is ineligible', () => {
    const capTpls = [...CONTRACT_TEMPLATE_REGISTRY, ...DILEMMA_TEMPLATE_REGISTRY].filter(t => J(t.requires).includes('"k":"capability"'));
    const basic = CONTRACT_TEMPLATE_REGISTRY.filter(t => !t.id.startsWith('cap_'));
    const snap = innovationContentSnapshot(seq(3, t => I({ turn: t })).last.state);
    const blocked = capTpls.every(t => t.requires.filter(q => q.k === 'capability').some(q => !evaluateContentReq(q, { regions: {}, capabilities: snap } as any, 'NSW', null).ok));
    return (capTpls.length >= 8 && capTpls.length <= 14 && basic.length > 20 && basic.every(t => !J(t.requires).includes('"k":"capability"')) && blocked) || J({ n: capTpls.length, basic: basic.length, blocked });
  });
  check('ic23', 'TEST 23 — national direction: operational AI Compute adds Technology evidence to V10.4 without forcing the direction', () => {
    const r = seq(12, tech); const ev = innovationDirectionEvidence(r.last.state);
    const ndi = createNationalDevelopmentFixtureInputs({ statuses: A('infra_v93_qld_port_automated', 'infra_v93_qld_port_partnership', 'infra_v93_wa_remote_logistics', 'infra_v93_wa_freight_rail', 'infra_v93_nt_gateway', 'infra_inland_rail_qld'), sectors: { WA: { mining: 85, logistics: 50 }, QLD: { mining: 70, trade: 40 }, NT: { mining: 65 } } as any });
    const a = computeNationalDevelopment(ndi, null).profile, b = computeNationalDevelopment({ ...ndi, capabilities: ev }, null).profile;
    const sc = (p: NationalDevelopmentProfile) => p.scores.find(s => s.directionId === 'technology_research_economy')!.score;
    return ((ev.technology_research_economy || 0) > 0 && sc(b) > sc(a) && a.primaryDirection === b.primaryDirection && b.primaryDirection === 'resource_export_powerhouse') || J({ ev, a: sc(a), b: sc(b), pa: a.primaryDirection, pb: b.primaryDirection });
  });
  check('ic24', 'TEST 24 — strategy relevance: a Manufacturing direction raises Advanced Manufacturing relevance; readiness and maturity are unchanged', () => {
    const plain = seq(6, mine), dir = seq(6, t => mine(t, { direction: { primary: 'advanced_manufacturing_economy', secondary: null } }));
    const a = plain.last.state.capabilities.advanced_manufacturing, b = dir.last.state.capabilities.advanced_manufacturing;
    const same = CAPABILITY_IDS.every(id => J(plain.last.state.capabilities[id].readiness) === J(dir.last.state.capabilities[id].readiness) && plain.last.state.capabilities[id].maturity === dir.last.state.capabilities[id].maturity);
    return (same && ({ LOW: 0, MODERATE: 1, HIGH: 2 }[b.relevance] > { LOW: 0, MODERATE: 1, HIGH: 2 }[a.relevance]) && b.relevanceWhy.length > 0) || J({ same, a: a.relevance, b: b.relevance });
  });
  check('ic25', 'TEST 25 — World Reaction: Emerging → Operational produces exactly ONE capability_became_operational event', () => {
    const r = seq(14, tech); const ops = r.events.filter(e => e.capabilityId === 'ai_compute_infrastructure' && e.kind === 'capability_became_operational');
    const swr = ops[0] ? innovationToWorldEvent(ops[0], ['player']) : null;
    return (ops.length === 1 && swr?.sourceSystem === 'innovation' && swr.reactionDepth === 0 && /^ic:/.test(swr.dedupeKey)) || J(r.events.map(e => [e.turn, e.capabilityId, e.kind]));
  });
  check('ic26', 'TEST 26 — no readiness spam: small readiness changes (71 → 72) emit no repeated events', () => {
    const r = seq(16, t => I({ statuses: TECH_P, sectors: { ...TECH_S, ACT: { technology: 80 + (t % 2), research: 90 - (t % 3) } }, turn: t }));
    const counts: Record<string, number> = {}; r.events.forEach(e => { const k = `${e.capabilityId}:${e.kind}`; counts[k] = (counts[k] || 0) + 1; });
    return Object.values(counts).every(c => c <= 1) || J(counts);
  });
  check('ic27', 'TEST 27 — no capability cascade: support between capabilities reads the previous snapshot; same-turn recomputes are stable; ≤ 1 step per turn', () => {
    const r = seq(20, mine); const again = computeInnovationCapabilities(mine(20), r.persisted), again2 = computeInnovationCapabilities(mine(20), again.persisted);
    const stepOk = CAPABILITY_IDS.every(id => r.states.every((s, k) => k === 0 || RANK[maturityOf(s, id)] - RANK[maturityOf(r.states[k - 1], id)] <= 1));
    return (stepOk && strip(again.state) === strip(again2.state) && J(again.persisted) === J(again2.persisted) && again.events.length === 0) || J({ stepOk, ev: again.events.length });
  });
  check('ic28', 'TEST 28 — rival AI: capability opportunity changes candidate scoring by a bounded factor only (no new action)', () => {
    const s = seq(8, tech).last.state; const fs = ALL.map(r => innovationAiOutlook(s, r));
    return (fs.some(o => o.factor > 0) && fs.every(o => o.factor >= 0 && o.factor <= 0.06 && J(Object.keys(o).sort()) === J(['factor', 'reason'])) && innovationAiOutlook(null, 'ACT').factor === 0) || J(fs);
  });
  check('ic29', 'TEST 29 — human vs AI: recomputing capabilities after each AI action keeps V9.6 termination (budget exhausted)', () => {
    const rt = createSoloAiTurnRuntime('ic', 2, 0); let p: InnovationPersisted | null = null; let reason: string | null = null; let guard = 0;
    while (!(reason = soloAiStopReason(rt)) && guard++ < 20) { const a = { type: 'fund_infrastructure', data: { projectId: 'infra_v93_vic_data_center', amount: 1000 + guard } }; soloAiRecordDecision(rt, a, guard); soloAiRecordCommit(rt, a, `fp${guard}`, guard); p = computeInnovationCapabilities(tech(6), p).persisted; }
    return (reason === 'budget_exhausted' && rt.successfulActions === 2 && guard <= 3) || `${reason} after ${rt.successfulActions} (${guard})`;
  });
  check('ic30', 'TEST 30 — no zero-AP loop: V10.5 adds no action; repeated no-progress commits still end the AI turn', () => {
    const rt = createSoloAiTurnRuntime('ic0', 50, 0); let guard = 0; let reason: string | null = null;
    while (!(reason = soloAiStopReason(rt)) && guard++ < 200) { const a = { type: 'invest', data: { region: 'ACT', amount: 1 } }; soloAiRecordDecision(rt, a, guard); soloAiRecordCommit(rt, a, 'same-fingerprint', guard); computeInnovationCapabilities(tech(6), null); }
    const noActions = !Object.keys(CAPABILITY_DEF_BY_ID).some(id => /command|action|pilot/i.test(J(CAPABILITY_DEF_BY_ID[id as EmergingCapabilityId].effects)));
    return (Boolean(reason) && guard < 200 && noActions) || J({ reason, guard });
  });
  check('ic31', 'TEST 31 — What-If: an infrastructure preview projects readiness; live persisted state unchanged', () => {
    const live = seq(8, t => tech(t, { nsModifiers: energyCut(-95) })); const before = J(live.persisted);
    const proj = projectInnovationCapabilities(live.last.state, tech(8), live.persisted);
    return (J(live.persisted) === before && proj.lines.some(l => /AI Compute/.test(l)) && proj.after.capabilities.ai_compute_infrastructure.requirements.find(q => q.id === 'energy')!.met !== 'blocking') || J(proj.lines);
  });
  check('ic32', 'TEST 32 — save / load: knowledge/history restored; current readiness recomputed identically', () => {
    const r = seq(12, tech); const loaded = sanitizeInnovationPersisted(JSON.parse(J(r.persisted)));
    const again = computeInnovationCapabilities(tech(12), loaded).state;
    return (J(loaded) === J(r.persisted) && strip(again) === strip(r.last.state) && again.capabilities.ai_compute_infrastructure.knowledge === 'established') || J({ same: J(loaded) === J(r.persisted) });
  });
  check('ic33', 'TEST 33 — old save: derived conservatively (≤ Emerging), no fake historical milestones, no events', () => {
    const mig = migrateSaveToV71Expansion({ version: '9.0', gameState: { turnCounter: 20 } } as any);
    const r = computeInnovationCapabilities(tech(20), sanitizeInnovationPersisted((mig as any).migratedData?.gameState?.innovation));
    const garbage = sanitizeInnovationPersisted({ current: { caps: { ai_compute_infrastructure: { maturity: 'godlike' } } }, history: 'x' });
    return (sanitizeInnovationPersisted(undefined) === null && r.persisted.history.length === 0 && r.events.length === 0 && CAPABILITY_IDS.every(id => RANK[maturityOf(r.state, id)] <= 1) && CAPABILITY_IDS.every(id => r.state.capabilities[id].emergedTurn === null) && garbage!.current.caps.ai_compute_infrastructure.maturity === 'unavailable') || J({ h: r.persisted.history.length, e: r.events.length });
  });
  check('ic34', 'TEST 34 — replay: the same canonical sequence reproduces the same capability transitions', () => {
    const steps = () => [...Array.from({ length: 8 }, (_, k) => tech(k + 1)), ...Array.from({ length: 6 }, (_, k) => techDamaged(k + 9))];
    const a = seq(steps()), b = seq(steps());
    return (J(a.persisted.history) === J(b.persisted.history) && J(a.events) === J(b.events) && a.persisted.history.length >= 3) || J(a.persisted.history.map(h => h.kind));
  });
  check('ic35', 'TEST 35 — determinism: same inputs → identical readiness and maturity', () => {
    const a = computeInnovationCapabilities(mine(3), null), b = computeInnovationCapabilities(mine(3), null);
    return (strip(a.state) === strip(b.state) && J(a.persisted) === J(b.persisted) && innovationInputHash(mine(3)) === innovationInputHash(mine(3))) || 'differs';
  });
  check('ic36', 'TEST 36 — career boundary: a different career level (no game-system change) leaves readiness unchanged', () => {
    const i = tech(5); const withCareer: any = { ...i, careerLevel: 20, careerXp: 99999, profile: { level: 20 } };
    return (strip(computeInnovationCapabilities(i, null).state) === strip(computeInnovationCapabilities(withCareer, null).state)) || 'career leaked into readiness';
  });
  check('ic37', 'TEST 37 — extreme values: huge / NaN inputs give bounded, finite readiness', () => {
    const i = tech(5); const x: any = JSON.parse(J(i)); x.regions.forEach((r: any) => { r.sectors = { research: 1e9, technology: NaN, mining: -1e9 }; });
    Object.values(x.industries.regions).forEach((r: any) => Object.values(r.industries).forEach((k: any) => { k.strength = 1e12; }));
    const s = computeInnovationCapabilities(x, null).state;
    const ok = CAPABILITY_IDS.every(id => Object.values(s.capabilities[id].readiness).every(v => Number.isFinite(v) && v >= 0 && v <= 100));
    return (ok && valid(s) === true) || valid(s);
  });
  check('ic38', 'TEST 38 — feature off: no capability modifiers; V10.0 / V10.1 compute exactly as before', () => {
    const w = createInfraNetworkFixtureWorld({ statuses: TECH_P, sectors: TECH_S });
    const mods = innovationCapabilityModifiers(null); const ns0 = computeNationalSystems(w.nsi).state, ns1 = computeNationalSystems({ ...w.nsi, modifiers: mergeCapabilityModifiers(w.nsi.modifiers, mods.national) }).state;
    return ((DEFAULT_GAME_SETTINGS as any).innovationEnabled === true && (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('innovationEnabled') && mergeCapabilityModifiers(undefined, mods.national) === undefined && J({ ...ns0, computeMs: 0 }) === J({ ...ns1, computeMs: 0 })) || 'feature-off path changed V10.0';
  });
  check('ic39', 'TEST 39 — long match: many capabilities emerge, diffuse, weaken; histories stay bounded, no runaway', () => {
    const steps: InnovationInputs[] = [];
    for (let t = 1; t <= 70; t++) steps.push(t % 20 < 14 ? I({ statuses: { ...TECH_P, ...MINE_P }, sectors: { ...TECH_S, ...MINE_S, QLD: { mining: 60, technology: 40 + (t % 7) } }, turn: t }) : techDamaged(t));
    const r = seq(steps);
    return (r.persisted.history.length <= V105_LIMITS.history && CAPABILITY_IDS.every(id => r.persisted.current.caps[id].history.length <= V105_LIMITS.perCapabilityHistory) && J(r.persisted).length < 60000 && valid(r.last.state, r.persisted) === true) || J({ h: r.persisted.history.length, size: J(r.persisted).length, v: valid(r.last.state, r.persisted) });
  });
  check('ic41', 'Ask the Game: the 10 capability questions route here with Fact / Calculated / Inference / Projection; unrelated questions do not', () => {
    const r = seq(10, tech); const inputs = tech(10);
    const gw: any = { national: { innovation: { state: r.last.state, persisted: r.persisted, inputs, ctx: { nsInputs: null, scInputs: null }, strategy: { label: 'Build a technology economy', goals: [] } } } };
    const qs: Array<[string, CapabilityQueryTopic]> = [["Why don't I have AI Compute yet?", 'why_not_yet'], ['What do I need for Automated Mining?', 'what_needed'], ['Which capability is closest to emerging?', 'closest'], ['Why did AI Compute become operational?', 'why_operational'],
      ['Which regions are driving Advanced Manufacturing?', 'driving_regions'], ['How can I spread this capability to Queensland?', 'spread_to'], ['What happens if the data center is damaged?', 'damage_what_if'], ['Which capability best supports my strategy?', 'best_for_strategy'],
      ['Why is this capability weakening?', 'why_weakening'], ['What did I build that enabled Advanced Logistics?', 'what_enabled']];
    const bad: string[] = []; const kinds = new Set<string>(); const before = J(r.persisted);
    qs.forEach(([q, topic]) => { const d = detectCapabilityQuery(q, gw); if (!d || d.topic !== topic) { bad.push(`${q} → ${d?.topic}`); return; } const a = composeCapabilityAnswer(d, gw); if (!a.sections.length) bad.push(`${q}: empty`); a.sections.forEach(s => s.claims.forEach(c => kinds.add(String((c as any).kind)))); });
    const unrelated = [detectCapabilityQuery('How much money do I have?', gw), detectCapabilityQuery('What kind of Australia am I building?', gw)].filter(Boolean);
    return (!bad.length && kinds.has('fact') && kinds.has('inference') && kinds.has('projection') && !unrelated.length && J(r.persisted) === before) || J({ bad, kinds: Array.from(kinds), unrelated });
  });
  check('ic40', 'TEST 40 — performance: repeated evaluation is cheap', () => {
    const i = tech(5); let p: InnovationPersisted | null = null; const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    for (let k = 0; k < 40; k++) p = computeInnovationCapabilities({ ...i, turn: 5 + k }, p).persisted;
    const ms = ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0) / 40;
    return ms < 30 || `${ms.toFixed(2)}ms avg`;
  });
  return results;
}

