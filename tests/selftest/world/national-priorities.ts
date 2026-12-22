// <imports> written by `npm run imports`: do not edit this block
import { REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { createDefaultGameSettings } from '../../../src/game/data/default-settings';
import { evaluateNeutralMatchVictory, rankContextualRecommendations } from '../../../src/game/assistants/guardian';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { SWR_SUBSCRIPTIONS, type SWRKind } from '../../../src/game/world/world-reactions';
import { RF_FACTION_DEFS, rfApplyWorldEvent, rfNationalPriorityStance } from '../../../src/game/world/factions';
import { type NationalSystemsInputs } from '../../../src/game/world/national-systems';
import { type IndustriesInputs } from '../../../src/game/world/industries';
import { buildNationalDevelopmentInputs, computeNationalDevelopment } from '../../../src/game/world/development-strategy';
import { computeInnovationCapabilities, type InnovationCapabilitiesState } from '../../../src/game/world/innovation';
import { computeSystemicRisk, type SystemicRiskInputs } from '../../../src/game/world/resilience';
import {
  buildNationalPriorityInputs, composeNationalPriorityAnswer, computeNationalPriorities, deriveNationalPriorityCandidates, detectNationalPriorityQuery,
  NATIONAL_PRIORITY_BY_ID, NATIONAL_PRIORITY_URGENCY_RANK, type NationalPrioritiesPersisted, type NationalPrioritiesState,
  nationalPriorityActionAlignment, nationalPriorityAiOutlook, type NationalPriorityDerivedEvent, nationalPriorityGuardianWarning, type NationalPriorityId,
  type NationalPriorityInputs, nationalPriorityInterest, nationalPriorityProjectRelevance, type NationalPriorityQueryTopic,
  type NationalPriorityRankingContext, nationalPriorityStrategyAlignment, nationalPriorityToWorldEvent, nationalPriorityWhatIf,
  PRIORITY_CONTRIBUTION_RANK, type PriorityContributionBand, sanitizeNationalPrioritiesPersisted, V107_LIMITS, V107_THRESHOLDS,
  validateNationalPrioritiesState,
} from '../../../src/game/world/national-priorities';
import { createInnovationFixtureInputs } from './innovation';
import { createSystemicRiskFixture } from './resilience';
// </imports>
/** Canonical statuses + sectors (+ modifiers, crises, stability, contributions, control, strategies) → V10.0 → … → V10.6 + V10.4 → V10.7 inputs. */
export function createNationalPriorityFixture(o: Parameters<typeof createSystemicRiskFixture>[0] & { contributions?: Record<string, Record<string, number>>; controllers?: Record<string, string | null>;
  strategies?: NationalPriorityInputs['strategies']; actors?: NationalPriorityInputs['actors']; regionalStability?: Record<string, number>; noDevelopment?: boolean } = {}): { inputs: NationalPriorityInputs; ctx: { nsInputs: NationalSystemsInputs; scInputs: IndustriesInputs } } {
  const turn = o.turn ?? 5; const f = createSystemicRiskFixture(o);
  const sr: SystemicRiskInputs = o.regionalStability ? { ...f.inputs, stability: { ...f.inputs.stability, regional: { ...o.regionalStability } } } : f.inputs;
  const sys = computeSystemicRisk(sr, null, { emit: false }).state;
  const lr: any = { regions: Object.fromEntries(Object.keys(REGIONS).map(c => [c, { sectors: o.sectors?.[c] || {}, development: { score: 20 }, momentum: { value: 0 }, stability: { value: 60 } }])) };
  const dev = o.noDevelopment ? null : computeNationalDevelopment(buildNationalDevelopmentInputs({ turn, lr, national: sr.national, industries: sr.industries, networks: sr.networks, megaprojects: null, projects: sr.projects as any, contracts: [], owners: {}, viewer: null }), null).profile;
  const projects = sr.projects.map(p => ({ ...p, contributions: o.contributions?.[p.id] || {} }));
  return { inputs: buildNationalPriorityInputs({ turn, sr, systemic: sys, development: dev, projects, controllers: o.controllers || {}, actors: o.actors || [{ id: 'player', name: 'You', isHuman: true }, { id: 'riley', name: 'Riley', isHuman: false }], strategies: o.strategies || {} }), ctx: f.ctx };
}


export function runV107DynamicNationalPrioritiesSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const J = (x: any) => JSON.stringify(x);
  const A = (...ids: string[]) => Object.fromEntries(ids.map(i => [i, 'active']));
  type FO = Parameters<typeof createNationalPriorityFixture>[0];
  const X = (o: FO = {}) => createNationalPriorityFixture(o);
  const MFG_P = A('infra_v93_vic_manufacturing', 'infra_v102_vic_freight_terminal', 'infra_v102_nsw_interstate_rail', 'infra_inland_rail_qld', 'infra_snowy_nsw', 'infra_v102_sa_freight_corridor', 'infra_v93_wa_freight_rail');
  const HUNGRY: any = { VIC: { manufacturing: 100 }, NSW: { manufacturing: 95 }, SA: { mining: 70 }, QLD: { manufacturing: 70, mining: 90 } };
  const NO_ALT: IndustriesInputs['modifiers'] = Object.fromEntries(['NSW', 'NT', 'QLD', 'WA', 'TAS', 'ACT'].map(r => [r, { mining: -100 }]));
  const WS: any = { SA: { agriculture: 80 }, VIC: { agriculture: 70, manufacturing: 60 }, NSW: { agriculture: 60 } };
  const CTRL = { SA: 'player', VIC: 'riley', NSW: 'riley' };
  /** Water world: k = water capacity modifier in SA / VIC / NSW (−40 severe, −25 moderate, 0 healthy). */
  const W = (turn: number, k = -40, o: FO = {}) => X({ turn, sectors: WS, nsModifiers: k ? { SA: { water: k }, VIC: { water: k }, NSW: { water: k } } : {}, controllers: CTRL, ...o });
  const ENERGY = (turn: number, o: FO = {}) => X({ turn, statuses: MFG_P, sectors: HUNGRY, nsModifiers: { VIC: { energy: -60 }, NSW: { energy: -50 }, SA: { energy: -40 } }, controllers: { VIC: 'riley', NSW: 'riley', SA: 'player' }, ...o });
  const TECH_S: any = { VIC: { technology: 90, research: 90 }, NSW: { technology: 80, research: 85 }, ACT: { research: 80 } };
  const TECH = (turn: number, o: FO = {}) => X({ turn, statuses: A('infra_v93_vic_manufacturing'), sectors: TECH_S, ...o });
  const seq = (steps: NationalPriorityInputs[], start: NationalPrioritiesPersisted | null = null) => {
    let p = start; let last: ReturnType<typeof computeNationalPriorities> | null = null; const events: NationalPriorityDerivedEvent[] = []; const states: NationalPrioritiesState[] = [];
    steps.forEach(i => { last = computeNationalPriorities(i, p); p = last.persisted; events.push(...last.events); states.push(last.state); });
    return { p: p!, last: last!, events, states };
  };
  const turns = (from: number, to: number, f: (t: number) => NationalPriorityInputs) => Array.from({ length: to - from + 1 }, (_, k) => f(from + k));
  const cand = (i: NationalPriorityInputs, d: NationalPriorityId) => deriveNationalPriorityCandidates(i, null).find(c => c.definitionId === d)!;
  const live = (s: NationalPrioritiesState, d: NationalPriorityId) => s.active.find(a => a.definitionId === d) || null;
  const strip = (s: NationalPrioritiesState) => J({ ...s, computeMs: 0 });
  const valid = (s: NationalPrioritiesState, p?: NationalPrioritiesPersisted) => { const v = validateNationalPrioritiesState(s, p, ['player', 'riley']); return v.length ? v.join('; ') : true; };
  /** Healthy turn 1, then the given world from turn 2 (history only starts after the initialization turn). */
  const waterRun = (n: number, f: (t: number) => NationalPriorityInputs = t => W(t).inputs) => seq([W(1, 0).inputs, ...turns(2, n, f)]);
  const Wp = (turn: number, k: number, st: Record<string, string>, contributions: Record<string, Record<string, number>>) => X({ turn, sectors: WS, nsModifiers: k ? { SA: { water: k }, VIC: { water: k }, NSW: { water: k } } : {}, statuses: st, contributions, controllers: CTRL });

  check('np1', 'TEST 1 — no national issue: healthy systems force no problem priority', () => {
    const r = seq(turns(1, 5, t => X({ turn: t }).inputs));
    const probs = r.last.state.candidates.filter(c => c.mode === 'problem' && c.eligible);
    return (!probs.length && r.last.state.active.every(a => a.mode === 'opportunity') && valid(r.last.state, r.p) === true) || J({ probs: probs.map(c => c.definitionId), active: r.last.state.active.map(a => a.definitionId) });
  });
  check('np2', 'TEST 2 — water strain + national dependency → Water Security candidate high', () => {
    const c = cand(W(5).inputs, 'water_security'); const top = deriveNationalPriorityCandidates(W(5).inputs, null)[0];
    return (c.eligible && c.national && c.score >= V107_THRESHOLDS.activate && top.definitionId === 'water_security' && c.categories.length >= 2) || J({ s: c.score, e: c.eligible, top: top.definitionId });
  });
  check('np3', 'TEST 3 — an isolated low-importance regional water issue is not automatically national', () => {
    const c = cand(X({ nsModifiers: { NT: { water: -40 } } }).inputs, 'water_security');
    return (!c.eligible && !c.national && c.score < V107_THRESHOLDS.activate && /local/i.test(c.whyNot || '')) || J({ s: c.score, e: c.eligible, n: c.national, w: c.whyNot });
  });
  check('np4', 'TEST 4 — high energy demand + low redundancy → Energy Resilience', () => {
    const c = cand(ENERGY(5).inputs, 'energy_resilience');
    return (c.eligible && NATIONAL_PRIORITY_URGENCY_RANK[c.urgency] >= 2 && c.categories.includes('capacity') && (c.categories.includes('redundancy') || c.categories.includes('dependency'))) || J({ s: c.score, u: c.urgency, cats: c.categories });
  });
  check('np5', 'TEST 5 — a freight bottleneck constraining several supply chains activates Freight Modernization', () => {
    const F = (t: number) => X({ turn: t, statuses: MFG_P, sectors: HUNGRY, nsModifiers: t === 1 ? {} : { SA: { freight: -80 }, VIC: { freight: -80 }, NSW: { freight: -80 }, QLD: { freight: -80 } } }).inputs;
    const r = seq(turns(1, 4, F));
    return (Boolean(live(r.last.state, 'freight_modernization')) && r.events.some(e => e.kind === 'national_priority_activated' && e.definitionId === 'freight_modernization')) || J({ active: r.last.state.active.map(a => a.definitionId), c: cand(F(4), 'freight_modernization').score });
  });
  check('np6', 'TEST 6 — research + digital + technology + energy strong → Technology Competitiveness opportunity may emerge', () => {
    const c = cand(TECH(5).inputs, 'technology_competitiveness'); const r = seq(turns(1, 5, t => TECH(t).inputs));
    const seen = live(r.last.state, 'technology_competitiveness') || (r.last.state.emerging?.definitionId === 'technology_competitiveness' ? r.last.state.emerging : null);
    return (c.eligible && c.mode === 'opportunity' && c.score >= V107_THRESHOLDS.watch && Boolean(seen)) || J({ s: c.score, e: c.eligible, w: c.whyNot });
  });
  check('np7', 'TEST 7 — research strong but digital / energy constrained → technology opportunity weak or inactive', () => {
    const blocked = X({ statuses: A('infra_v93_vic_manufacturing'), sectors: TECH_S, nsModifiers: Object.fromEntries(Object.keys(REGIONS).map(r => [r, { digital: -200, energy: -200 }])) }).inputs;
    const c = cand(blocked, 'technology_competitiveness');
    return (!c.eligible && c.score < V107_THRESHOLDS.activate && /constrained|blocks/i.test(c.whyNot || '')) || J({ s: c.score, e: c.eligible, w: c.whyNot });
  });
  const MONO_DEP = (t = 5) => X({ turn: t, statuses: MFG_P, sectors: { SA: { mining: 100 }, VIC: { manufacturing: 40 }, NSW: { manufacturing: 30 } }, indModifiers: NO_ALT });
  const SPEC_OK = (t = 5) => X({ turn: t, statuses: MFG_P, sectors: { SA: { mining: 100 }, WA: { mining: 95 }, QLD: { mining: 90 }, VIC: { manufacturing: 20 } } });
  check('np8', 'TEST 8 — high national concentration + systemic exposure → Economic Diversification relevant', () => {
    const c = cand(MONO_DEP().inputs, 'economic_diversification');
    return (c.eligible && c.categories.includes('concentration') && c.score >= V107_THRESHOLDS.activate) || J({ s: c.score, cats: c.categories, w: c.whyNot });
  });
  check('np9', 'TEST 9 — specialized but resilient (several suppliers, low risk) → diversification significantly lower', () => {
    const a = cand(MONO_DEP().inputs, 'economic_diversification'), b = cand(SPEC_OK().inputs, 'economic_diversification');
    return (!b.eligible && b.score <= a.score - 20 && /resilient/i.test(b.whyNot || '')) || J({ a: a.score, b: b.score, w: b.whyNot });
  });
  const MANY = (t: number) => X({ turn: t, statuses: { ...MFG_P, infra_v102_sa_freight_corridor: 'damaged', infra_v102_nsw_interstate_rail: 'damaged' }, sectors: { ...HUNGRY, SA: { mining: 70, agriculture: 80 }, VIC: { manufacturing: 100, agriculture: 60 } }, indModifiers: NO_ALT, stability: 30, regionalStability: { SA: 30, VIC: 35, NSW: 30 },
    nsModifiers: t === 1 ? {} : { VIC: { energy: -60, water: -40 }, NSW: { energy: -50, water: -40 }, SA: { energy: -40, water: -40 } }, crises: t === 1 ? [] : [{ id: 'c_unrest', name: 'Unrest', category: 'social', status: 'active', affectedRegions: ['SA'] }] });
  check('np10', 'TEST 10 — five strong candidates → only the primary/secondary budget is active', () => {
    const r = seq(turns(1, 6, t => MANY(t).inputs)); const strong = r.last.state.candidates.filter(c => c.eligible && c.score >= V107_THRESHOLDS.activate);
    return (strong.length >= 4 && r.last.state.active.length === V107_LIMITS.active && r.states.every(s => s.active.length <= V107_LIMITS.active) && valid(r.last.state, r.p) === true) || J({ strong: strong.map(c => c.definitionId), active: r.states.map(s => s.active.length) });
  });
  check('np11', 'TEST 11 — a third-ranked candidate above the watch threshold appears as Emerging only', () => {
    const s = seq(turns(1, 6, t => MANY(t).inputs)).last.state;
    return (Boolean(s.emerging) && s.emerging!.status === 'emerging' && !s.active.some(a => a.definitionId === s.emerging!.definitionId) && s.emerging!.score >= V107_THRESHOLDS.watch) || J({ em: s.emerging?.definitionId, active: s.active.map(a => a.definitionId) });
  });
  check('np12', 'TEST 12 — a candidate fluctuating near the threshold does not flicker active/inactive', () => {
    // Activate at −32, then oscillate between just-below-activation (−30) and below-resolution (−28) readings.
    const r = waterRun(14, t => W(t, t <= 3 ? -32 : t % 2 ? -30 : -28).inputs);
    const acts = r.events.filter(e => e.kind === 'national_priority_activated' && e.definitionId === 'water_security').length; const res = r.events.filter(e => e.kind === 'national_priority_resolved' && e.definitionId === 'water_security').length;
    const states = r.states.slice(3).map(s => Boolean(live(s, 'water_security')));
    return (acts === 1 && res === 0 && states.every(Boolean)) || J({ acts, res, states });
  });
  check('np13', 'TEST 13 — an active priority that improves slightly for one turn does not instantly resolve', () => {
    const r = waterRun(6, t => W(t, t === 6 ? -25 : -40).inputs);
    return (Boolean(live(r.last.state, 'water_security')) && !r.events.some(e => e.kind === 'national_priority_resolved')) || J({ active: r.last.state.active.map(a => `${a.definitionId}:${a.status}`) });
  });
  check('np14', 'TEST 14 — sustained underlying improvement resolves the priority (after persistence; not on the first good turn)', () => {
    const r = waterRun(12, t => W(t, t <= 6 ? -40 : -25).inputs);
    const resolvedAt = r.events.find(e => e.kind === 'national_priority_resolved' && e.definitionId === 'water_security')?.turn ?? null;
    return (resolvedAt !== null && resolvedAt >= 8 && !live(r.last.state, 'water_security') && r.last.state.resolved.some(x => x.definitionId === 'water_security')) || J({ resolvedAt, ev: r.events.map(e => `${e.turn}:${e.kind}:${e.definitionId}`) });
  });
  check('np15', 'TEST 15 — no point system: relevant actions improve the world through canonical systems, no hidden currency', () => {
    const last = Wp(5, -40, A('infra_desal_sa'), { infra_desal_sa: { player: 100000 } }).inputs; const before = J(last);
    const r = seq([W(1, 0).inputs, ...turns(2, 4, t => W(t).inputs), last]);
    const blob = J(r.p) + J(r.last.state);
    return (!/"(points|priorityPoints|supportPoints|currency|tokens?|reward|rewards|money|cash|bonus)"\s*:/i.test(blob) && J(last) === before) || 'a priority currency / reward field appeared, or canonical inputs changed';
  });
  /** Moderate-severe water strain (−32) active from turn 3; the change lands on turn 5. */
  const D3 = A('infra_desal_sa', 'infra_v93_sa_water_pipeline', 'infra_v103_murray_water_grid');
  const contrib = (o: { k?: number; st?: Record<string, string>; c?: Record<string, Record<string, number>> } = {}) => seq([W(1, 0).inputs, ...turns(2, 4, t => W(t, -32).inputs), Wp(5, o.k ?? -32, o.st || {}, o.c || {}).inputs, Wp(6, o.k ?? -32, o.st || {}, o.c || {}).inputs]);
  check('np16', 'TEST 16 — a player project that materially improves the outcome is recognised as a contribution', () => {
    const r = contrib({ st: A('infra_desal_sa'), c: { infra_desal_sa: { player: 120000 } } }); const p = live(r.last.state, 'water_security');
    const before = cand(Wp(6, -32, {}, {}).inputs, 'water_security'), after = cand(Wp(6, -32, A('infra_desal_sa'), {}).inputs, 'water_security');
    return (Boolean(p) && after.signals.some(s => s.id === 'water_capacity') && before.evidence.some(e => e.label.startsWith('SA water')) && !after.evidence.some(e => e.label.startsWith('SA water')) && PRIORITY_CONTRIBUTION_RANK[p!.actors.player.contribution] >= 3 && r.p.history.some(h => h.kind === 'actor_contributed' && h.actorId === 'player')) || J({ p: p?.actors, h: r.p.history.map(h => h.kind) });
  });
  check('np17', 'TEST 17 — an action that helps through a downstream / out-of-region path is classified Indirect', () => {
    const E = (t: number, extra: Record<string, string> = {}, c: any = {}) => X({ turn: t, statuses: { ...MFG_P, ...extra }, sectors: HUNGRY, nsModifiers: t === 1 ? {} : { VIC: { energy: -60 }, NSW: { energy: -50 }, SA: { energy: -40 } }, contributions: c }).inputs;
    const pre = seq(turns(1, 4, t => E(t))).last.state; const regs = live(pre, 'energy_resilience')?.relevantRegionIds || [];
    const pick = [['infra_v93_qld_renewable_grid', 'renewable_grid', 'QLD'], ['infra_hydrogen_wa', 'green_hydrogen_terminal', 'WA']].find(x => !regs.includes(x[2]))!;
    const r = seq([...turns(1, 4, t => E(t)), E(5, A(pick[0]), { [pick[0]]: { player: 90000 } })]); const p = live(r.last.state, 'energy_resilience');
    const rel = nationalPriorityProjectRelevance(NATIONAL_PRIORITY_BY_ID.energy_resilience, { projectType: pick[1], regionId: pick[2] }, regs);
    return (Boolean(p) && rel === 'indirect' && p!.actors.player.contribution === 'indirect') || J({ regs, pick, rel, band: p?.actors.player.contribution });
  });
  check('np18', 'TEST 18 — an unrelated action earns no contribution', () => {
    const r = contrib({ st: A('infra_v93_tas_tourism_precinct'), c: { infra_v93_tas_tourism_precinct: { player: 80000 } } }); const p = live(r.last.state, 'water_security');
    return (Boolean(p) && p!.actors.player.contribution === 'none' && !r.p.history.some(h => h.kind === 'actor_contributed')) || J(p?.actors);
  });
  check('np19', 'TEST 19 — free rider: Riley solves a major part, the player contributes nothing, the priority improves for everyone', () => {
    const base = contrib(); const r = contrib({ st: D3, c: { infra_desal_sa: { riley: 120000 }, infra_v93_sa_water_pipeline: { riley: 90000 }, infra_v103_murray_water_grid: { riley: 150000 } } });
    const a = cand(Wp(6, -32, {}, {}).inputs, 'water_security'), b = cand(Wp(6, -32, D3, {}).inputs, 'water_security');
    const p = live(r.last.state, 'water_security') || null; const rec = r.last.state.resolved.find(x => x.definitionId === 'water_security');
    const rileyBand = p ? p.actors.riley.contribution : rec?.contributors.riley || 'none'; const playerBand = p ? p.actors.player.contribution : rec?.contributors.player || 'none';
    return (b.score < a.score && PRIORITY_CONTRIBUTION_RANK[rileyBand as PriorityContributionBand] >= 3 && playerBand === 'none' && Boolean(live(base.last.state, 'water_security'))) || J({ a: a.score, b: b.score, rileyBand, playerBand });
  });
  check('np20', 'TEST 20 — beneficiary ≠ contributor: the player gains from Riley\'s public-good investment while contributing nothing', () => {
    const r = seq([W(1, 0).inputs, ...turns(2, 6, t => W(t, -32).inputs), ...turns(7, 12, t => Wp(t, -32, D3, { infra_desal_sa: { riley: 120000 }, infra_v93_sa_water_pipeline: { riley: 90000 }, infra_v103_murray_water_grid: { riley: 150000 } }).inputs)]);
    const p = live(r.last.state, 'water_security'); const rec = r.last.state.resolved.find(x => x.definitionId === 'water_security');
    const benefited = p ? p.actors.player.benefited : Boolean(rec?.benefited.includes('player')); const band = p ? p.actors.player.contribution : rec?.contributors.player || 'none';
    return (benefited && band === 'none') || J({ p: p?.actors.player, rec });
  });
  check('np21', 'TEST 21 — GI3 boundary: a conflicting strategy stays unchanged; the conflict is explained', () => {
    const strategies = { player: { label: 'Double down on WA mining', text: 'Double down on WA mining resource exports', regionIds: ['WA'] } };
    const i = { ...MONO_DEP().inputs, strategies }; const before = J(strategies);
    const r = computeNationalPriorities(i, null); const al = nationalPriorityStrategyAlignment(NATIONAL_PRIORITY_BY_ID.economic_diversification, ['SA'], strategies.player);
    return (al.alignment === 'conflict' && /does not block/i.test(al.reason) && J(strategies) === before && J(i.strategies) === before && !('gi3Strategy' in (r.persisted as any))) || J(al);
  });
  check('np22', 'TEST 22 — Current Objective boundary: a manual objective still outranks a critical national priority', () => {
    const objective: any = { id: 'obj', title: 'Complete VIC Contract', description: 'contract VIC', sourceType: 'contract', sourceId: 'c1', completionState: 'active', recommendedNextStep: { label: 'Complete VIC Contract', actionType: 'complete_contract' } };
    const ctx: NationalPriorityRankingContext = { priorities: [{ definitionId: 'water_security', urgency: 'critical', regions: ['SA'] }], projects: { infra_desal_sa: { projectType: 'desalination_plant', regionId: 'SA' } } };
    const cands = [{ id: 'a', actionType: 'complete_contract', category: 'contract', title: 'Complete VIC Contract', utilityScore: 50 }, { id: 'b', actionType: 'fund_infrastructure', title: 'Fund SA Desalination', targetId: 'infra_desal_sa', utilityScore: 50 }];
    const ranked = rankContextualRecommendations(cands, objective, { apRemaining: 3, cash: 100000, limit: 2, nationalPriority: ctx });
    return (ranked[0].id === 'a' && objective.title === 'Complete VIC Contract') || J(ranked.map(r => r.id));
  });
  check('np23', 'TEST 23 — contextual actions: a legal action gets a priority-alignment factor; legality is never overridden', () => {
    const ctx: NationalPriorityRankingContext = { priorities: [{ definitionId: 'water_security', urgency: 'urgent', regions: ['SA', 'VIC'] }], projects: { infra_desal_sa: { projectType: 'desalination_plant', regionId: 'SA' } } };
    const legal = { id: 'b', actionType: 'fund_infrastructure', title: 'Fund SA Desalination', targetId: 'infra_desal_sa', utilityScore: 30 };
    const illegal = { ...legal, id: 'c', isValid: false };
    const ranked = rankContextualRecommendations([illegal, legal], null, { apRemaining: 3, cash: 100000, limit: 5, nationalPriority: ctx });
    const al = nationalPriorityActionAlignment(ctx, legal);
    return (al?.band === 'strong' && ranked.length === 1 && ranked[0].id === 'b' && ranked[0].nationalPriorityAlignment?.band === 'strong') || J({ al, ranked: ranked.map(r => r.id) });
  });
  check('np24', 'TEST 24 — recommendation: an action that strongly helps GI3 AND the priority mentions both', () => {
    const gi3: any = { contract: { goals: [{ id: 'g', type: 'protect_region', regionId: 'SA', status: 'active', label: 'Hold SA' }], constraints: { loanPolicy: 'allowed', minimumCashReserve: 0, deprioritizedRegions: [] } }, progress: { phaseIndex: 0, resourceStatus: { cash: 0 } }, cash: 200000 };
    const ctx: NationalPriorityRankingContext = { priorities: [{ definitionId: 'water_security', urgency: 'urgent', regions: ['SA'] }], projects: { infra_desal_sa: { projectType: 'desalination_plant', regionId: 'SA' } } };
    const c = { id: 'b', actionType: 'fund_infrastructure', title: 'Fund desalination and secure SA', regionId: 'SA', targetId: 'infra_desal_sa', utilityScore: 40 };
    const r = rankContextualRecommendations([c], null, { apRemaining: 3, cash: 200000, limit: 1, strategy: gi3, nationalPriority: ctx })[0];
    return (r.whyPoints.some(w => /strategy/i.test(w)) && r.whyPoints.some(w => /national water security/i.test(w))) || J(r.whyPoints);
  });
  check('np25', 'TEST 25 — self-interest: nationally good but mostly helps the rival → tradeoff explained, not automatically recommended', () => {
    const s = waterRun(5).last.state; const p = live(s, 'water_security')!; const it = nationalPriorityInterest(p, 'player', Object.fromEntries(p.relevantRegionIds.map(r => [r, 'riley'])));
    const ctx: NationalPriorityRankingContext = { priorities: [{ definitionId: 'water_security', urgency: 'urgent', regions: p.relevantRegionIds }], projects: { infra_v103_murray_water_grid: { projectType: 'water_pipeline', regionId: 'NSW' } } };
    const ranked = rankContextualRecommendations([{ id: 'x', actionType: 'fund_infrastructure', title: 'Fund Murray Water Grid', targetId: 'infra_v103_murray_water_grid', utilityScore: 40 }, { id: 'y', actionType: 'sell', title: 'Sell goods', utilityScore: 50 }], null, { apRemaining: 3, cash: 1e5, limit: 2, nationalPriority: ctx });
    return (it.direct === 'LOW' && it.helpsRival === 'HIGH' && ranked[0].id === 'y') || J({ it, r: ranked.map(r => r.id) });
  });
  check('np26', 'TEST 26 — rival AI evaluates the priority against its own position: supports where it benefits, little where it does not', () => {
    const s = waterRun(5).last.state;
    const mine = nationalPriorityAiOutlook(s, 'riley', { projectType: 'water_pipeline', regionId: 'VIC' }, { controllers: CTRL });
    const theirs = nationalPriorityAiOutlook(s, 'riley', { projectType: 'desalination_plant', regionId: 'SA' }, { controllers: CTRL });
    const none = nationalPriorityAiOutlook(s, 'riley', { projectType: 'automated_port', regionId: 'VIC' }, { controllers: CTRL });
    return (mine.factor > theirs.factor && none.factor === 0 && mine.factor <= 0.06) || J({ mine, theirs, none });
  });
  check('np27', 'TEST 27 — AI free-riding: when others already fund a solution the AI rationally avoids redundant spending', () => {
    const s = waterRun(5).last.state;
    const a = nationalPriorityAiOutlook(s, 'riley', { projectType: 'water_pipeline', regionId: 'VIC' }, { controllers: CTRL }), b = nationalPriorityAiOutlook(s, 'riley', { projectType: 'water_pipeline', regionId: 'VIC' }, { controllers: CTRL, othersFunding: 50000 });
    return (b.factor < a.factor && /already funding/.test(b.reason || '')) || J({ a, b });
  });
  check('np28', 'TEST 28 — Human VS AI: evaluation is pure context — no actions, no extra loop, bounded score multipliers only', () => {
    const s = seq(turns(1, 6, t => MANY(t).inputs)).last.state;
    const decisions = Array.from({ length: 8 }, (_, k) => ({ type: k % 2 ? 'fund_infrastructure' : 'invest', score: 100, data: { region: ['SA', 'VIC', 'NSW', 'WA'][k % 4] } }));
    const before = decisions.length;
    decisions.forEach(d => { const o = nationalPriorityAiOutlook(s, 'riley', { projectType: d.type === 'fund_infrastructure' ? 'water_pipeline' : '', regionId: d.data.region }, { controllers: CTRL }); d.score *= 1 + o.factor; });
    const keys = Object.keys(computeNationalPriorities(MANY(7).inputs, null));
    return (decisions.length === before && decisions.every(d => d.score <= 106.0001) && J(keys) === J(['state', 'persisted', 'events'])) || J({ keys, scores: decisions.map(d => d.score) });
  });
  check('np29', 'TEST 29 — Co-Pilot: an urgent priority never lets a candidate exceed delegated authority', () => {
    const ctx: NationalPriorityRankingContext = { priorities: [{ definitionId: 'water_security', urgency: 'critical', regions: ['SA'] }], projects: { infra_desal_sa: { projectType: 'desalination_plant', regionId: 'SA' } } };
    const c = { id: 'b', actionType: 'fund_infrastructure', title: 'Fund SA Desalination', targetId: 'infra_desal_sa', utilityScore: 90, requiresCoPilotAuthority: true };
    const r = rankContextualRecommendations([c], null, { apRemaining: 3, cash: 1e5, limit: 3, settings: { coPilotSettings: { authorityMode: 'off' } }, nationalPriority: ctx });
    return r.length === 0 || J(r.map(x => x.id));
  });
  check('np30', 'TEST 30 — Guardian: warn-only, and only for a critical priority + a near-total cash spend', () => {
    const crit = waterRun(5).p; const cur: any = JSON.parse(J(crit)); Object.values(cur.current.entries).forEach((e: any) => { if (e.status === 'active') e.urgency = 'critical'; });
    const a = nationalPriorityGuardianWarning(cur, 100000, 85000), b = nationalPriorityGuardianWarning(cur, 100000, 30000), c = nationalPriorityGuardianWarning(crit, 100000, 85000);
    return (a.warn && /information only/i.test(a.text) && !b.warn && !c.warn) || J({ a: a.warn, b: b.warn, c: c.warn });
  });
  check('np31', 'TEST 31 — Team mode: Team OS hears priority transitions; the priority itself assigns nothing', () => {
    const sub = SWR_SUBSCRIPTIONS.find(x => x.system === 'team_os'); const s = waterRun(5).last.state;
    return (Boolean(sub) && (sub!.kinds === '*' || (sub!.kinds as SWRKind[]).includes('national_priority_activated')) && !/assign/i.test(J(s.active))) || 'Team OS not subscribed or an assignment field exists';
  });
  check('np32', 'TEST 32 — factions read a relevant priority through their own system (stance), with no blanket relationship change', () => {
    const stances = RF_FACTION_DEFS.map(def => rfNationalPriorityStance(def, 'water_security'));
    const src = rfApplyWorldEvent.toString();
    return (stances.some(s => s !== 'neutral') && stances.some(s => s === 'neutral' || s === 'conditional') && !/national_priority[\s\S]{0,400}relChange/.test(src.slice(src.indexOf('V10.7'), src.indexOf('V10.7') + 900))) || J(stances);
  });
  check('np33', 'TEST 33 — crisis: drought raises Water Security urgency; V10.7 never advances the crisis', () => {
    const crises = [{ id: 'c_drought', name: 'Severe Drought', category: 'environmental', status: 'active', affectedRegions: ['SA', 'VIC'] }];
    const before = J(crises); const a = cand(W(5, -25).inputs, 'water_security'), b = cand(W(5, -25, { crises }).inputs, 'water_security');
    computeNationalPriorities(W(5, -25, { crises }).inputs, null);
    return (b.score > a.score && NATIONAL_PRIORITY_URGENCY_RANK[b.urgency] >= NATIONAL_PRIORITY_URGENCY_RANK[a.urgency] && b.categories.includes('crisis') && J(crises) === before) || J({ a: [a.score, a.urgency], b: [b.score, b.urgency] });
  });
  check('np34', 'TEST 34 — systemic risk: a V10.6 critical supply dependency raises Supply Chain Security', () => {
    const conc = cand(X({ statuses: MFG_P, sectors: { VIC: { manufacturing: 100 }, NSW: { manufacturing: 95 }, SA: { mining: 70 } }, indModifiers: NO_ALT }).inputs, 'supply_chain_security');
    const div = cand(X({ statuses: MFG_P, sectors: { VIC: { manufacturing: 30 }, SA: { mining: 70 }, QLD: { mining: 90 }, WA: { mining: 90 } } }).inputs, 'supply_chain_security');
    return (conc.eligible && conc.score > div.score + 10 && conc.evidence.some(e => e.sourceSystem === 'systemic_risk' || e.category === 'dependency')) || J({ conc: conc.score, div: div.score });
  });
  check('np35', 'TEST 35 — capability: AI Compute nearly operational raises the technology opportunity; nothing is unlocked', () => {
    const base = computeInnovationCapabilities(createInnovationFixtureInputs({ turn: 1 }), null).state;
    const inn: InnovationCapabilitiesState = { ...base, capabilities: { ...base.capabilities, ai_compute_infrastructure: { ...base.capabilities.ai_compute_infrastructure, maturity: 'demonstrated' } } };
    const before = J(inn); const a = cand(TECH(5).inputs, 'technology_competitiveness'), b = cand(TECH(5, { innovation: inn }).inputs, 'technology_competitiveness');
    return (b.score > a.score && b.categories.includes('capability') && J(inn) === before) || J({ a: a.score, b: b.score });
  });
  check('np36', 'TEST 36 — tension: industrial expansion vs a resource-constrained priority is identified, never forced', () => {
    const i = X({ statuses: MFG_P, sectors: { ...HUNGRY, SA: { mining: 70, agriculture: 70 }, NSW: { manufacturing: 95, agriculture: 60 } }, nsModifiers: { SA: { water: -40 }, VIC: { water: -40 }, NSW: { water: -40 } } }).inputs;
    const s = computeNationalPriorities(i, null).state; const t = s.tensions.find(x => x.priorityAId === 'industrial_capacity');
    return (Boolean(t) && t!.reason.length > 20 && t!.sharedResources.length > 0 && !('resolution' in (t as any))) || J(s.tensions);
  });
  check('np37', 'TEST 37 — World Reaction: activation produces exactly one meaningful event (with a dedupe key)', () => {
    const r = waterRun(4); const acts = r.events.filter(e => e.kind === 'national_priority_activated' && e.definitionId === 'water_security');
    const we = acts[0] ? nationalPriorityToWorldEvent(acts[0], ['player'], 1) : null;
    return (acts.length === 1 && Boolean(we) && we!.dedupeKey === `np:national_priority_activated:water_security:${acts[0].turn}` && we!.significance === 'major') || J(r.events.map(e => `${e.turn}:${e.kind}`));
  });
  check('np38', 'TEST 38 — event spam: small score changes produce no World Reaction events', () => {
    const r = waterRun(4); const p2 = seq([W(5, -38).inputs, W(6, -40).inputs, W(7, -39).inputs], r.p);
    return p2.events.length === 0 || J(p2.events.map(e => `${e.turn}:${e.kind}`));
  });
  check('np39', 'TEST 39 — What-If: previewing infrastructure projects the priority change; live state unchanged', () => {
    const f = W(5); const s = computeNationalPriorities(f.inputs, waterRun(4).p).state; const before = J(f.inputs);
    const w = nationalPriorityWhatIf(f.inputs, f.ctx, { overrides: { infra_desal_sa: 'active', infra_v93_sa_water_pipeline: 'active', infra_v103_murray_water_grid: 'active' } }, s);
    const ws = w.after.find(c => c.definitionId === 'water_security')!; const now = s.candidates.find(c => c.definitionId === 'water_security')!;
    return (w.lines.some(l => /Water Security/.test(l)) && ws.score < now.score && J(f.inputs) === before) || J({ lines: w.lines, a: now.score, b: ws.score });
  });
  check('np40', 'TEST 40 — win condition: solving a national priority never changes the canonical winner (Riley wins on cash)', () => {
    const r = contrib({ st: A('infra_desal_sa'), c: { infra_desal_sa: { player: 120000 } } });
    const state: any = { teamsById: { team_player: { actorIds: ['player'] }, team_ai: { actorIds: ['ai'] } }, actorsById: { player: { money: 10000 }, ai: { money: 60000 } } };
    const r1 = evaluateNeutralMatchVictory(state, { ...createDefaultGameSettings(), winCondition: 'money' } as any);
    const r2 = evaluateNeutralMatchVictory({ ...state, nationalPriorities: r.p }, { ...createDefaultGameSettings(), winCondition: 'money' } as any);
    return (r1.winner === 'team_opponent' && r2.winner === 'team_opponent' && r2.playerScore === r1.playerScore) || J({ r1: r1.winner, r2: r2.winner });
  });
  check('np41', 'TEST 41 — save / load: lifecycle, hysteresis and history restore; evidence is recomputed', () => {
    const r = waterRun(6); const loaded = sanitizeNationalPrioritiesPersisted(JSON.parse(J(r.p)))!;
    const a = computeNationalPriorities(W(7).inputs, r.p), b = computeNationalPriorities(W(7).inputs, loaded);
    return (strip(a.state) === strip(b.state) && J(a.events) === J(b.events) && loaded.history.length === r.p.history.length && loaded.current.candidateTurns.water_security === r.p.current.candidateTurns.water_security) || 'round-trip diverged';
  });
  check('np42', 'TEST 42 — old save: current priorities are derived conservatively; no fake history or events', () => {
    const r = computeNationalPriorities(MANY(12).inputs, sanitizeNationalPrioritiesPersisted(undefined));
    return (r.events.length === 0 && r.persisted.history.length === 0 && r.state.active.every(a => a.startedTurn === 12 && a.score >= V107_THRESHOLDS.activate + 5) && r.state.active.length <= V107_LIMITS.active) || J({ ev: r.events.length, h: r.persisted.history.length, a: r.state.active.map(a => [a.definitionId, a.startedTurn, a.score]) });
  });
  check('np43', 'TEST 43 — replay: the same canonical sequence reproduces the same transitions', () => {
    const steps = [W(1, 0).inputs, ...turns(2, 12, t => W(t, t <= 6 ? -40 : -25).inputs)];
    const a = seq(steps), b = seq(steps);
    return (J(a.p.history) === J(b.p.history) && J(a.events) === J(b.events) && strip(a.last.state) === strip(b.last.state)) || 'replay diverged';
  });
  check('np44', 'TEST 44 — determinism: the same world state yields the same ranking and active priorities', () => {
    const i = MANY(6).inputs; const a = deriveNationalPriorityCandidates(i, null), b = deriveNationalPriorityCandidates(JSON.parse(J(i)), null);
    const x = computeNationalPriorities(i, null), y = computeNationalPriorities(i, null);
    return (J(a) === J(b) && strip(x.state) === strip(y.state)) || 'non-deterministic ranking';
  });
  check('np46', 'Ask the Game: national-priority questions route here with Fact / Calculated / Inference / Projection; unrelated questions do not', () => {
    const steps = seq([W(1, 0).inputs, ...turns(2, 6, t => MANY(t).inputs)]); const f = MANY(6); const before = J(steps.p);
    const gw: any = { national: { priorities: { state: steps.last.state, persisted: steps.p, inputs: { ...f.inputs, strategies: { player: { label: 'Expand WA Resource Exports', text: 'Expand WA resource exports mining', regionIds: ['WA'] } } }, ctx: f.ctx, viewerId: 'player', names: { player: 'You', riley: 'Riley' }, strategy: { label: 'Expand WA Resource Exports' } } } };
    const qs: Array<[string, NationalPriorityQueryTopic]> = [["What is Australia's current national priority?", 'current'], ['Why is Water Security the priority?', 'why_priority'], ["Why isn't Energy the main priority?", 'why_not'],
      ['What happens if nobody addresses it?', 'nobody'], ['Does this priority help my strategy?', 'helps_strategy'], ['Does Riley benefit more than I do?', 'rival_benefit'], ['Who has contributed most?', 'who_contributed'],
      ['What actions could help this priority?', 'actions'], ['Can I ignore it?', 'can_ignore'], ['Why did the national priority change?', 'why_changed'], ['What would resolve Freight Modernization?', 'resolve_what'],
      ['Why is Technology Competitiveness only secondary?', 'why_secondary'], ['What national problem is emerging next?', 'next_emerging'], ['Which priority conflicts with my strategy?', 'conflicts'],
      ['What happens to the national priority if I build the SA Desalination plant?', 'whatif_build'], ['What if I ignore this priority for five turns?', 'whatif_ignore'], ['What if I expand VIC manufacturing instead?', 'whatif_instead'],
      ['Make Energy Resilience part of my strategy', 'adopt'], ['Ignore the national priority. Keep focusing on WA exports.', 'reject']];
    const bad: string[] = []; const kinds = new Set<string>();
    qs.forEach(([q, topic]) => { const d = detectNationalPriorityQuery(q, gw); if (!d || d.topic !== topic) { bad.push(`${q} → ${d?.topic}`); return; } const a = composeNationalPriorityAnswer(d, gw); if (!a.sections.length) bad.push(`${q}: empty`);
      a.sections.forEach(s => s.claims.forEach(c => { kinds.add(String((c as any).kind)); if ((c as any).kind === 'fact' && (c as any).certainty === 'high') kinds.add('calculated'); })); });
    const unrelated = [detectNationalPriorityQuery('How much money do I have?', gw), detectNationalPriorityQuery('What is my biggest systemic risk?', gw), detectNationalPriorityQuery('Which capability is closest to emerging?', gw)].filter(Boolean);
    return (!bad.length && ['fact', 'calculated', 'inference', 'projection'].every(k => kinds.has(k)) && !unrelated.length && J(steps.p) === before) || J({ bad, kinds: Array.from(kinds), unrelated: unrelated.map(u => u!.topic) });
  });
  check('np45', 'TEST 45 — performance: repeated evaluation is cheap and the save stays bounded', () => {
    const steps = turns(1, 30, t => MANY(t).inputs); const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let p: NationalPrioritiesPersisted | null = null; steps.forEach(i => { p = computeNationalPriorities(i, p).persisted; });
    const ms = ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0) / steps.length;
    return (ms < 40 && J(p).length < 60000 && p!.history.length <= V107_LIMITS.history) || `${ms.toFixed(1)}ms per evaluation, ${J(p).length} bytes`;
  });
  return results;
}

