// <imports> written by `npm run imports`: do not edit this block
import { getBuiltinRegionalContracts, LOAN_AMOUNT, PRESET_CAMPAIGN_CHAPTERS, PRESET_GAME_SCENARIOS, PRESET_INFRASTRUCTURE_PROJECTS, REGIONAL_RESOURCES } from '../../../src/game/data/regions-challenges-goods';
import { createDefaultPublicStabilityState, type CrisisChain, type CrisisChoice, type CrisisStage } from '../../../src/game/data/types';
import { evaluateNarrativeDecisions, evaluateTurnCrisisChains, resolveCrisisChoice } from '../../../src/game/assistants/command-center';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { resolveFactionIdFromIssuer, RF_DEF_BY_ID } from '../../../src/game/world/factions';
import { createEmptyLearningState, LEARNING_CONCEPTS, type LearningConceptStatus, newConceptState, selectNextLearningMoment } from '../../../src/game/screens/guided-learning';
import {
  analyzeContentReachability, applyInfrastructureCompetition, auditLegacyContent, buildContentBalanceReport, buildContentCoverageMatrix,
  buildMatchContentProfile, campaignVariableProducers, CONTENT_CORE_REGIONS, CONTENT_EXECUTABLE, CONTENT_LIMITS, CONTENT_TEMPLATE_BY_ID,
  type ContentContext, type ContentDayPlan, contentNeutralContext, contentSyntheticWorld, type ContentTemplateBase, CONTRACT_TEMPLATE_BY_ID,
  CONTRACT_TEMPLATE_REGISTRY, createMatchContentState, CRISIS_CONTENT_REGISTRY, type CrisisContentTemplate, deriveContentOpportunities,
  DILEMMA_TEMPLATE_BY_ID, DILEMMA_TEMPLATE_REGISTRY, evaluateTemplateEligibility, eventFromTemplate, instantiateContractTemplate, type MatchContentState,
  planContentDay, planContentMatchStart, REGIONAL_OPENING_BY_ID, resolveContentDilemma, runContentVarietySimulation, sanitizeMatchContentState,
  satisfyReq, scaleDilemmaChoices, selectContentMoment, syncContentCrisisEvents, V93_INFRASTRUCTURE_PROJECTS, validateAllContent,
  validateStrategicContentDefinition, WORLD_EVENT_BY_ID,
} from '../../../src/game/rules/scenarios-and-dilemmas';
import { createLearningContextFixture } from '../screens/guided-learning';
// </imports>
export const CRISIS_TEMPLATE_BY_ID: Record<string, CrisisContentTemplate> = Object.fromEntries(CRISIS_CONTENT_REGISTRY.map(t => [t.id, t]));

export function runV93ContentReplayabilitySelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const J = (v: unknown) => JSON.stringify(v);
  const ctx0 = (o: (c: ContentContext) => void = () => {}, seed = 5, day = 10) => { const c = contentNeutralContext(seed, day); o(c); return c; };
  const prof = (o: Partial<Parameters<typeof buildMatchContentProfile>[0]> = {}) => buildMatchContentProfile({ seed: 5, totalDays: 30, ...o });
  const st0 = (p = prof()) => createMatchContentState(p, 5, 1);
  const eligible = (id: string, region: string | null, c: ContentContext, st: MatchContentState | null = st0()) => evaluateTemplateEligibility(CONTENT_TEMPLATE_BY_ID[id], region, c, st, false);

  check('v93_validation', 'Every preset/template references valid canonical ids (regions, factions, resources, projects, contract types, effects)', () => {
    const v = validateAllContent();
    return v.issues.length === 0 || J(v.issues.slice(0, 6));
  });
  check('v93_legacy_audit', 'Legacy content audit catches broken references (and the fixed WA income bonus stays fixed)', () => {
    const issues = auditLegacyContent();
    const waFixed = !issues.some(i => i.id === 'infra_hydrogen_wa' && i.problem === 'invalid_value');
    const flagsYield = issues.some(i => i.id === 'infra_inland_rail_qld' && i.problem === 'effect_without_executor');
    const broken = validateStrategicContentDefinition({ ...CONTRACT_TEMPLATE_REGISTRY[0], id: 'broken_probe', regions: ['ZZZ'], issuingFactionId: 'ghost_faction', objective: { type: 'explore_site' as any, base: 1 } } as any);
    return (waFixed && flagsYield && broken.some(i => i.problem === 'invalid_reference') && broken.some(i => i.problem === 'missing_faction') && broken.some(i => i.problem === 'dead_objective')) || J({ waFixed, flagsYield, broken });
  });
  check('v93_reachability', 'Every template can become eligible; impossible combinations are detected', () => {
    const r = analyzeContentReachability();
    const bad = r.filter(x => !x.reachable);
    const probe: ContentTemplateBase = { id: 'impossible_probe', kind: 'dilemma', title: 'x', summary: 'x', regions: ['NSW'], themes: [], roles: [], rarity: 'common', cooldownDays: 1, requires: [{ k: 'momentum_min', band: 'booming' }, { k: 'momentum_max', band: 'declining' }] };
    const ctx = contentNeutralContext(); const st = st0();
    probe.requires.forEach(q => satisfyReq(q, ctx, st, 'NSW'));
    const e = evaluateTemplateEligibility(probe, 'NSW', ctx, st, false);
    return (bad.length === 0 && !e.ok) || J({ bad: bad.slice(0, 5), probe: e });
  });
  check('v93_coverage', 'Coverage matrix: every region has multiple contracts, infrastructure paths, dilemmas and crises', () => {
    const m = buildContentCoverageMatrix();
    const weak = CONTENT_CORE_REGIONS.filter(r => m.byRegion[r].contracts < 3 || m.byRegion[r].infrastructure < 2 || m.byRegion[r].dilemmas < 2 || m.byRegion[r].crises < 1);
    const roles = Object.keys(m.byRole).length;
    return (weak.length === 0 && roles >= 14 && Object.keys(m.byArchetype).length === 8) || J({ weak, roles, arch: m.byArchetype });
  });
  check('v93_contract_variety', 'Different regional states produce different eligible contracts', () => {
    const boomWA = ctx0(c => { c.regions.WA.conditions = ['commodity_boom']; c.regions.WA.sectors = { mining: 30 }; });
    const flatWA = ctx0();
    const bottleneckQLD = ctx0(c => { c.regions.QLD.needs = [{ category: 'transport', severity: 'high' }]; });
    const pool = (c: ContentContext) => CONTRACT_TEMPLATE_REGISTRY.filter(t => t.regions.some(r => evaluateTemplateEligibility(t, r, c, st0(), false).ok)).map(t => t.id);
    const a = pool(boomWA), b = pool(flatWA), q = pool(bottleneckQLD);
    return (a.includes('wa_automated_logistics') && !b.includes('wa_automated_logistics') && q.includes('qld_freight_capacity') && !b.includes('qld_freight_capacity') && J(a) !== J(q)) || J({ a, b, q });
  });
  check('v93_contract_tradeoffs', 'Archetypes create different commitments (capital locked vs inventory vs presence vs infrastructure)', () => {
    const inst = (id: string) => instantiateContractTemplate(CONTRACT_TEMPLATE_BY_ID[id], CONTRACT_TEMPLATE_BY_ID[id].regions[0], 5);
    const types = new Set(['nsw_financial_services', 'qld_mining_export', 'vic_research_consortium', 'nsw_port_modernization'].map(id => inst(id).objectives[0].type));
    const rapid = inst('vic_dairy_rapid'); const capital = inst('wa_automated_logistics');
    return (types.size === 4 && rapid.durationTurns < capital.durationTurns && (capital.rewards.money || 0) > (rapid.rewards.money || 0)) || J({ types: Array.from(types), rapid: rapid.durationTurns, capital: capital.durationTurns });
  });
  check('v93_contract_dedupe', 'Contract rotation is bounded and the same template cannot spam', () => {
    let st = st0(prof({ contractAbundance: 'normal' })); const contracts: Record<string, any> = {};
    const c = ctx0(x => { Object.values(x.regions).forEach(r => { r.needs = [{ category: 'transport', severity: 'high' }]; r.sectors = { mining: 30, technology: 30, tourism: 20, agriculture: 20, renewables: 20, manufacturing: 20 }; }); });
    const offered: string[] = [];
    for (let day = 1; day <= 12; day++) { const p = planContentDay({ ...c, day }, st, contracts, []); st = p.state; p.newContracts.forEach(x => { contracts[x.id] = x; offered.push(`${x.v93.templateId}@${x.issuingRegionId}`); }); }
    const live = st.offers.length;
    const dupes = offered.filter((x, i) => offered.indexOf(x) !== i);
    return (live <= st.profile.budgets.concurrentOffers && dupes.length === 0 && offered.length >= 3) || J({ live, dupes, offered });
  });
  check('v93_crisis_eligibility', 'Contextually impossible crisis is suppressed (no cyclone in winter; no commodity crash without a boom)', () => {
    const winter = ctx0(c => { c.season = 'Winter'; });
    const summer = ctx0(c => { c.season = 'Summer'; });
    const noBoom = ctx0(c => { c.regions.WA.sectors = { mining: 5 }; });
    const boom = ctx0(c => { c.regions.WA.conditions = ['commodity_boom']; });
    return (!eligible('qld_cyclone', 'QLD', winter).ok && eligible('qld_cyclone', 'QLD', summer).ok && !eligible('wa_commodity_crash', 'WA', noBoom).ok && eligible('wa_commodity_crash', 'WA', boom).ok) || 'crisis eligibility mismatch';
  });
  check('v93_crisis_chain', 'Multi-stage crisis progresses deterministically through the canonical engine (warning → impact → recovery)', () => {
    const chain = JSON.parse(J(CRISIS_TEMPLATE_BY_ID.qld_cyclone.chain)) as CrisisChain;
    chain.id = 'v93c_qld_cyclone_d5'; chain.status = 'active'; chain.activeStageId = chain.stages[0].id;
    const gs: any = { day: 5, crisisChainState: { activeCrisisChains: [chain], activeNationalEvents: [], history: [] }, publicStabilityState: createDefaultPublicStabilityState() };
    const settings: any = { dynamicCrisisChainsEnabled: true };
    let s1 = evaluateTurnCrisisChains(gs, settings); s1 = evaluateTurnCrisisChains({ ...s1, day: 6 }, settings);
    const afterWarn = s1.crisisChainState.activeCrisisChains[0];
    const ev = syncContentCrisisEvents([], s1.crisisChainState.activeCrisisChains);
    // A successful impact response moves to RECOVERY (nextStageOnSuccess), not straight to resolved.
    const impactStage = afterWarn.stages[afterWarn.currentStageIndex];
    const forced = { ...impactStage, choices: impactStage.choices.map((c: CrisisChoice) => ({ ...c, successProbability: 1 })) };
    const withForced = { ...s1, crisisChainState: { ...s1.crisisChainState, activeCrisisChains: [{ ...afterWarn, stages: afterWarn.stages.map((s: CrisisStage, i: number) => (i === afterWarn.currentStageIndex ? forced : s)) }] } };
    const s2 = resolveCrisisChoice(withForced as any, afterWarn.id, forced.choices[0].id, { money: 10000 });
    const after = s2.crisisChainState!.activeCrisisChains[0];
    return (afterWarn.activeStageId === 'qld_cyclone_impact' && ev.some(e => e.effect.travelCost === 1.5) && after.status === 'active' && after.activeStageId === 'qld_cyclone_recovery') || J({ w: afterWarn.activeStageId, ev: ev.map(e => e.effect), after: after.activeStageId, st: after.status });
  });
  check('v93_crisis_branching', 'Preparing at the warning stage resolves the chain before impact (response changes later stages)', () => {
    const chain = JSON.parse(J(CRISIS_TEMPLATE_BY_ID.nsw_bushfire.chain)) as CrisisChain;
    chain.id = 'v93c_nsw_bushfire_d5'; chain.status = 'active'; chain.activeStageId = chain.stages[0].id;
    chain.stages[0].choices[0].successProbability = 1;
    const gs: any = { day: 5, crisisChainState: { activeCrisisChains: [chain], activeNationalEvents: [], history: [] }, publicStabilityState: createDefaultPublicStabilityState() };
    const out = resolveCrisisChoice(gs, chain.id, chain.stages[0].choices[0].id, { money: 5000 });
    return out.crisisChainState!.activeCrisisChains[0].status === 'resolved' || J(out.crisisChainState!.activeCrisisChains[0].status);
  });
  check('v93_regional_dilemma', 'Transport bottleneck + growth makes the freight dilemma eligible; without them it is suppressed', () => {
    const yes = ctx0(c => { c.regions.QLD.momentum = 'growing'; c.regions.QLD.needs = [{ category: 'transport', severity: 'high' }]; });
    const no = ctx0(c => { c.regions.QLD.momentum = 'stable'; });
    const e1 = eligible('qld_export_capacity_crunch', 'QLD', yes); const e2 = eligible('qld_export_capacity_crunch', 'QLD', no);
    return (e1.ok && !e2.ok && e1.reasons.length >= 2) || J({ e1, e2 });
  });
  check('v93_faction_dilemma', 'Conflicting faction priorities make the faction dilemma eligible, using canonical faction ids', () => {
    const yes = ctx0(c => { c.factionConflicts = [{ a: 'pilbara_mining_consortium', b: 'tas_wilderness_trust', regionId: 'TAS' }]; });
    const e1 = eligible('mining_vs_environment', 'TAS', yes); const e2 = eligible('mining_vs_environment', 'TAS', ctx0());
    const t = DILEMMA_TEMPLATE_BY_ID.mining_vs_environment;
    const ids = t.choices.flatMap(c => [...(c.factions?.winners || []), ...(c.factions?.losers || [])]);
    return (e1.ok && !e2.ok && ids.every(id => Boolean(RF_DEF_BY_ID[id]))) || J({ e1, e2, ids });
  });
  check('v93_dilemma_quality', 'Every dilemma has ≥2 defensible choices; no choice dominates another (V9.1 decision quality)', () => {
    const b = buildContentBalanceReport();
    const few = DILEMMA_TEMPLATE_REGISTRY.filter(d => d.choices.length < 2 || d.choices.some(c => !c.pros.length || !c.cons.length)).map(d => d.id);
    return (b.dominantChoices.length === 0 && few.length === 0) || J({ dom: b.dominantChoices, few });
  });
  check('v93_rare_needs_eligibility', 'Rare event still requires eligibility — rarity alone cannot trigger it', () => {
    let st = st0(prof({ rareFrequency: 'high' }));
    let fired = false;
    for (let day = 1; day <= 40; day++) { const p = planContentDay(ctx0(c => { c.regions.WA.sectors = { mining: 2 }; Object.values(c.regions).forEach(r => { r.devTier = 'highly_developed'; r.momentum = 'declining'; }); }, 9, day), st, {}, []); st = p.state; if (p.newEvents.some(e => e.v93.templateId === 'major_mineral_discovery' || e.v93.templateId === 'iron_ore_collapse' || e.v93.templateId === 'technology_breakthrough')) fired = true; }
    return !fired || 'rare event fired without eligibility';
  });
  check('v93_rare_budget', 'Exceptional/rare events cannot spam one match (budget + once-per-match)', () => {
    const p0 = prof({ rareFrequency: 'high', totalDays: 60 });
    let st = st0(p0); let rare = 0; let events: any[] = [];
    const rich = (day: number) => ctx0(c => { Object.values(c.regions).forEach(r => { r.sectors = { mining: 30, technology: 30, renewables: 30 }; r.devTier = 'emerging'; r.momentum = 'growing'; r.economy = 'weak'; r.conditions = ['commodity_boom']; r.opportunities = ['development_potential']; }); c.crises = [{ id: 'crisis_x', category: 'economic', status: 'active', stageIndex: 1, affectedRegions: ['NSW'], v93: false }]; c.factionInfluence = { regional_labor_coalition: 60 }; }, 13, day);
    for (let day = 1; day <= 60; day++) { events = events.map(e => ({ ...e, remainingDays: e.remainingDays - 1 })).filter(e => e.remainingDays > 0); const p = planContentDay(rich(day), st, {}, events); st = p.state; p.newEvents.forEach(e => { events.push(e); if (e.v93.kind === 'rare') rare += 1; }); }
    return (rare <= p0.budgets.rare + p0.budgets.exceptional && st.used.exceptional <= 1) || J({ rare, budget: p0.budgets });
  });
  check('v93_cooldown', 'A resolved template respects its cooldown', () => {
    const c = ctx0(x => { x.regions.QLD.momentum = 'growing'; x.regions.QLD.needs = [{ category: 'transport', severity: 'high' }]; });
    const t = DILEMMA_TEMPLATE_BY_ID.qld_export_capacity_crunch;
    let st = st0(); st.activeDilemma = { id: 'd1', templateId: t.id, regionId: 'QLD', openedDay: 4, expiresDay: 7, title: t.title, prompt: t.prompt, evidence: [], choices: scaleDilemmaChoices(t, 4) };
    st = resolveContentDilemma(st, 'delay', 5, 99999).state;
    let reopened = false;
    for (let day = 6; day < 5 + t.cooldownDays; day++) { const p = planContentDay({ ...c, day }, st, {}, []); st = p.state; if (p.openedDilemma?.templateId === t.id && p.openedDilemma.regionId === 'QLD') reopened = true; if (st.activeDilemma) st = { ...st, activeDilemma: null }; }
    return (!reopened && st.cooldowns[`${t.id}@QLD`] === 5 + t.cooldownDays) || J({ reopened, cd: st.cooldowns });
  });
  check('v93_scenario_difference', 'Commodity Boom and Great Drought produce meaningfully different starting strategic states', () => {
    const find = (id: string) => PRESET_GAME_SCENARIOS.find(s => s.id === id)!;
    const a = find('v93_commodity_boom'), b = find('v93_great_drought');
    const pa = buildMatchContentProfile({ seed: a.forcedSeed!, totalDays: 30, themes: (a.forcedSettings as any).v93ContentThemes, regionalOpening: (a.forcedSettings as any).v93RegionalOpening, startingPackage: (a.forcedSettings as any).v93StartingPackage, crisisIntensity: (a.forcedSettings as any).v93CrisisIntensity });
    const pb = buildMatchContentProfile({ seed: b.forcedSeed!, totalDays: 30, themes: (b.forcedSettings as any).v93ContentThemes, regionalOpening: (b.forcedSettings as any).v93RegionalOpening, startingPackage: (b.forcedSettings as any).v93StartingPackage, crisisIntensity: (b.forcedSettings as any).v93CrisisIntensity });
    const sa = planContentMatchStart(pa, a.forcedSeed!, a.startingRegions[0], {}, 1, a); const sb = planContentMatchStart(pb, b.forcedSeed!, b.startingRegions[0], {}, 1, b);
    const diff = (sa.priceMultipliers['Iron Ore'] || 1) > 1.2 && !sb.priceMultipliers['Iron Ore'] && (sb.priceMultipliers.Wheat || 1) > 1.2 && (sb.stability.SA || 0) < 0 && !Object.keys(sa.stability).length && pa.budgets.crises < pb.budgets.crises && sa.items.length > 0 && sb.devTier.SA === 1 && a.startingRegions[0] !== b.startingRegions[0];
    return diff || J({ sa: { p: sa.priceMultipliers, st: sa.stability, items: sa.items, dev: sa.devTier }, sb: { p: sb.priceMultipliers, st: sb.stability, dev: sb.devTier }, c: [pa.budgets.crises, pb.budgets.crises] });
  });
  check('v93_scenario_count', 'Scenario variety increases, with complexity tags and learn tags on every new scenario', () => {
    const v = PRESET_GAME_SCENARIOS.filter(s => s.id.startsWith('v93_'));
    return (v.length >= 8 && v.every(s => (s as any).complexity && (s.youWillLearn || []).length >= 3) && new Set(v.map(s => (s as any).complexity)).size >= 3) || J(v.map(s => [s.id, (s as any).complexity]));
  });
  check('v93_starting_package', 'Starting-condition package applies canonical values correctly', () => {
    const base = prof();
    const dp = planContentMatchStart({ ...base, startingPackage: 'debt_pressure', regionalOpening: 'balanced' }, 5, 'QLD', {});
    const rp = planContentMatchStart({ ...base, startingPackage: 'regional_power', regionalOpening: 'balanced' }, 5, 'QLD', {});
    const rh = planContentMatchStart({ ...base, startingPackage: 'resource_heavy', regionalOpening: 'balanced' }, 5, 'QLD', {});
    const db = planContentMatchStart({ ...base, startingPackage: 'development_base', regionalOpening: 'balanced' }, 5, 'QLD', {});
    return (dp.cashDelta === 1100 && dp.loans.length === 2 && dp.loans.every(l => l.amount === LOAN_AMOUNT) && rp.stake?.region === 'QLD' && rp.stake.amount === 300 && rp.cashDelta === 0 && rh.items.length === 5 && rh.items.every(i => i === REGIONAL_RESOURCES.QLD[0]) && db.devTier.QLD === 1 && db.standing.QLD === 10) || J({ dp, rp: rp.stake, rh: rh.items, db: db.devTier });
  });
  check('v93_balance_starts', 'Starting packages are balanced (no objectively best start) — value within ±150 of standard', () => {
    const b = buildContentBalanceReport();
    return b.packages.every(p => p.ok) || J(b.packages);
  });
  check('v93_balance_rewards', 'New contracts, infrastructure and rare rewards pass balance (no power creep vs legacy content)', () => {
    const b = buildContentBalanceReport();
    const badC = b.contracts.filter(c => !c.ok); const badI = b.infra.filter(i => !i.ok);
    return (badC.length === 0 && badI.length === 0 && b.rareRewardOk) || J({ badC: badC.slice(0, 4), badI, rare: b.rareRewardOk, ceiling: b.ceiling });
  });
  check('v93_cohesion', 'Multiple eligible items never flood PLAY: one notice per day, one content moment', () => {
    const c = ctx0(x => { Object.values(x.regions).forEach(r => { r.needs = [{ category: 'transport', severity: 'high' }, { category: 'water', severity: 'high' }]; r.momentum = 'rapid_growth'; r.risks = ['infrastructure_bottleneck', 'overdependence']; r.sectors = { mining: 40, technology: 40, tourism: 30, renewables: 30, agriculture: 30, manufacturing: 30, trade: 30 }; }); x.season = 'Summer'; x.diplomacy.tension = 90; });
    let st = st0(); let maxNotices = 0; let events: any[] = []; const contracts: Record<string, any> = {};
    for (let day = 1; day <= 20; day++) { const p = planContentDay({ ...c, day }, st, contracts, events); st = p.state; maxNotices = Math.max(maxNotices, p.notices.length); p.newEvents.forEach(e => events.push(e)); p.newContracts.forEach(x => { contracts[x.id] = x; }); }
    const moment = selectContentMoment(st, events, contracts, 20, false);
    const momentWithDecision = selectContentMoment({ ...st, activeDilemma: st.activeDilemma || { id: 'x', templateId: 'wa_diversify', regionId: 'WA', openedDay: 20, expiresDay: 23, title: 'x', prompt: 'x', evidence: [], choices: [] } }, events, contracts, 20, true);
    return (maxNotices <= 1 && Boolean(moment) && momentWithDecision?.kind !== 'dilemma' && st.opportunities.length <= CONTENT_LIMITS.opportunities) || J({ maxNotices, moment: moment?.kind, withDecision: momentWithDecision?.kind });
  });
  check('v93_guidance', 'First encounter with a new content type can receive a contextual explanation (Guided Learning)', () => {
    const fx = createLearningContextFixture({ contentDilemma: 'Export Capacity Crunch' } as any);
    const st = { ...createEmptyLearningState(), welcome: 'started' as const, concepts: Object.fromEntries(LEARNING_CONCEPTS.filter(c => c.id !== 'dilemmas').map(c => [c.id, { ...newConceptState(), status: 'understood' as LearningConceptStatus }])) };
    const sel = selectNextLearningMoment(fx, st as any, { playerIntentOnboardingEnabled: true, smartSettingsProfile: { guidance: 'guided' } }, 'guided');
    const again = selectNextLearningMoment(fx, { ...st, concepts: { ...st.concepts, dilemmas: { ...newConceptState(), status: 'introduced' as LearningConceptStatus } } } as any, { playerIntentOnboardingEnabled: true, smartSettingsProfile: { guidance: 'guided' } }, 'guided');
    return (sel.moment?.conceptId === 'dilemmas' && /several valid responses|different priorities/i.test(J(sel.moment.lesson)) && again.moment?.conceptId !== 'dilemmas') || J({ m: sel.moment?.conceptId, again: again.moment?.conceptId });
  });
  check('v93_world_reaction', 'World Reaction windows surface as opportunities pointing to existing actions (no new actions, no loop)', () => {
    const c = ctx0(x => { x.windows = [{ id: 'w1', type: 'expansion_opportunity', subject: 'WA', expiresTurn: 14, reason: 'WA rival pressure dropped' }]; x.strategyRegion = 'WA'; });
    const st = st0(); const a = deriveContentOpportunities(c, st, 10); const b = deriveContentOpportunities(c, { ...st, opportunities: a }, 10);
    const o = a[0];
    return (o?.source === 'world_reaction' && o.nav === 'map' && o.track?.sourceType === 'region_control' && o.strategyAligned && b.length === a.length) || J(a);
  });
  check('v93_living_regions', 'Regional state influences eligibility; content never writes regional state', () => {
    const c = ctx0(x => { x.regions.SA.needs = [{ category: 'water', severity: 'high' }]; });
    const before = J(c.regions);
    const p = planContentDay(c, st0(), {}, []);
    return (eligible('sa_water_security', 'SA', c).ok && !eligible('sa_water_security', 'SA', ctx0()).ok && J(c.regions) === before && !('regions' in (p as any))) || 'living regions boundary';
  });
  check('v93_factions', 'Contract issuers reference canonical factions (no duplicate identity)', () => {
    const bad = CONTRACT_TEMPLATE_REGISTRY.filter(t => t.issuingFactionId && !RF_DEF_BY_ID[t.issuingFactionId]).map(t => t.id);
    const inst = instantiateContractTemplate(CONTRACT_TEMPLATE_BY_ID.qld_freight_capacity, 'QLD', 3);
    return (bad.length === 0 && inst.issuingFactionId === 'qld_port_authority' && inst.issuingFaction === RF_DEF_BY_ID.qld_port_authority.name && resolveFactionIdFromIssuer(inst.issuingFaction) === 'qld_port_authority') || J({ bad, inst: inst.issuingFactionId });
  });
  check('v93_diplomacy', 'Diplomatic situations route through canonical Diplomacy (navigation only, never a direct pact)', () => {
    const t = DILEMMA_TEMPLATE_BY_ID.diplomatic_ceasefire;
    const e1 = evaluateTemplateEligibility(t, null, ctx0(x => { x.diplomacy.tension = 85; }), st0(), false);
    const e2 = evaluateTemplateEligibility(t, null, ctx0(x => { x.diplomacy.enabled = false; x.diplomacy.tension = 85; }), st0(), false);
    const propose = t.choices.find(c => c.id === 'propose')!;
    return (e1.ok && !e2.ok && propose.nav === 'diplomacy' && propose.effects.every(e => e.k === 'flag')) || J({ e1, e2 });
  });
  check('v93_replay', 'Same seed + state + actions reproduce the same selected content', () => {
    const run = (seed: number) => { let st = createMatchContentState(buildMatchContentProfile({ seed, totalDays: 30 }), seed, 1); const out: string[] = []; const contracts: Record<string, any> = {}; let events: any[] = []; let c: ContentContext | null = null; let p: ContentDayPlan | null = null;
      for (let day = 1; day <= 20; day++) { c = contentSyntheticWorld(seed, REGIONAL_OPENING_BY_ID.commodity_boom, day, c, p); p = planContentDay(c, st, contracts, events); st = p.state; p.newContracts.forEach(x => { contracts[x.id] = x; out.push(x.id); }); p.newEvents.forEach(e => { events.push(e); out.push(e.id); }); if (p.startCrisis) out.push(p.startCrisis.id); if (p.openedDilemma) out.push(p.openedDilemma.id); }
      return out; };
    const a = run(42), b = run(42), c2 = run(43);
    return (J(a) === J(b) && J(a) !== J(c2) && a.length > 3) || J({ a: a.length, same: J(a) === J(b) });
  });
  check('v93_save_load', 'Active dilemma / offers / cooldowns / history survive save-load; unknown data dropped', () => {
    const c = ctx0(x => { x.regions.QLD.momentum = 'growing'; x.regions.QLD.needs = [{ category: 'transport', severity: 'high' }]; });
    let st = st0(); for (let day = 2; day <= 12 && !st.activeDilemma; day++) st = planContentDay({ ...c, day }, st, {}, []).state;
    const raw = JSON.parse(J({ ...st, junk: 1, offers: [...st.offers, { contractId: 'x', templateId: 'no_such_template' }], history: [...st.history, { bogus: true }] }));
    const back = sanitizeMatchContentState(raw)!;
    return (Boolean(st.activeDilemma) && back.activeDilemma?.id === st.activeDilemma!.id && back.activeDilemma.choices.length === st.activeDilemma!.choices.length && J(back.cooldowns) === J(st.cooldowns) && back.history.length === st.history.length && !back.offers.some(o => o.templateId === 'no_such_template') && !('junk' in back)) || J({ had: Boolean(st.activeDilemma), back: back.activeDilemma?.id });
  });
  check('v93_old_save', 'Pre-V9.3 save loads without content reset (no state → fresh profile; existing contracts untouched)', () => {
    const none = sanitizeMatchContentState(undefined); const garbage = sanitizeMatchContentState({ foo: 1 });
    const contracts = getBuiltinRegionalContracts();
    const p = planContentDay(ctx0(), st0(), contracts, []);
    const untouched = Object.keys(contracts).every(id => !p.expiredOfferIds.includes(id));
    return (none === null && garbage === null && untouched) || 'old save handling';
  });
  check('v93_campaign_followups', 'Campaign decisions matter later: follow-up decisions trigger only from earlier choices', () => {
    const ch2 = PRESET_CAMPAIGN_CHAPTERS[1];
    const gs = (vars: Record<string, any>, hist: Record<string, string> = {}) => ({ day: 3, campaignState: { chapterIndex: 1, storyDecisionHistory: hist, campaignVariables: vars }, narrativePopup: { isOpen: false, dialogueQueue: [] } } as any);
    const firstDone = { [ch2.storyDecisions[0].id]: 'c_automation' };
    const local = evaluateNarrativeDecisions(gs({ pioneer_choice: 'local' }, firstDone)).narrativePopup?.currentDecision?.id;
    const wall = evaluateNarrativeDecisions(gs({ pioneer_choice: 'wall_street' }, firstDone)).narrativePopup?.currentDecision?.id;
    const none = evaluateNarrativeDecisions(gs({}, firstDone)).narrativePopup?.currentDecision?.id;
    const produced = campaignVariableProducers();
    return (local === 'dec_ch2_local_miners' && wall === 'dec_ch2_investor_terms' && !none && Boolean(produced.energy_path)) || J({ local, wall, none });
  });
  check('v93_infra_competition', 'Competing infrastructure: funding one locks its rival (opportunity cost); regions have multiple paths', () => {
    const projects: Record<string, any> = {}; V93_INFRASTRUCTURE_PROJECTS.forEach(p => { projects[p.id] = JSON.parse(J(p)); });
    projects.infra_v93_qld_port_automated.totalInvestedMoney = 5000;
    const out = applyInfrastructureCompetition(projects);
    const paths = CONTENT_CORE_REGIONS.map(r => [...PRESET_INFRASTRUCTURE_PROJECTS, ...V93_INFRASTRUCTURE_PROJECTS].filter(p => p.regionId === r && p.status !== 'locked').length);
    return (out.projects.infra_v93_qld_port_partnership.status === 'locked' && out.projects.infra_v93_qld_port_automated.status === 'unlocked' && paths.every(n => n >= 2)) || J({ locked: out.locked, paths });
  });
  check('v93_rival_content', 'Rival behaviour makes content eligible (heavy rival investment → bidding war / counter-investment)', () => {
    const c = ctx0(x => { x.regions.VIC.rivalDepositDelta = 800; x.regions.VIC.rivalDeposit = 800; });
    return (eligible('rival_bidding_war', 'VIC', c).ok && eligible('rival_counter_investment', 'VIC', c).ok && !eligible('rival_bidding_war', 'VIC', ctx0()).ok) || 'rival content';
  });
  check('v93_market_events', 'Market content uses canonical activeEvents modifiers (resourcePrice/travelCost/challengeBonus/yield only)', () => {
    const e = eventFromTemplate(WORLD_EVENT_BY_ID.unexpected_regional_boom, 'TAS', 4);
    return (Object.keys(e.effect).every(k => CONTENT_EXECUTABLE.eventEffectKeys.includes(k)) && REGIONAL_RESOURCES.TAS.every(r => e.effect.resourcePrice[r] === 1.25) && !('@region' in e.effect.resourcePrice)) || J(e.effect);
  });
  check('v93_variety', 'Deterministic matches across seeds/scenarios diverge (no identical openings, no dominant template)', () => {
    const v = runContentVarietySimulation([11, 23, 37, 41], ['balanced', 'commodity_boom', 'great_drought', 'technology_race'], 24);
    const strictNever = v.neverSeen.filter(n => !n.rareByDesign);
    return (v.identicalOpenings <= 1 && v.overexposed.length <= 2 && v.openingSimilarity < 0.5 && v.avgUniquePerRun >= 5 && strictNever.length <= 8) || J({ ident: v.identicalOpenings, over: v.overexposed, sim: v.openingSimilarity, avg: v.avgUniquePerRun, never: strictNever.map(n => n.id) });
  });
  check('v93_budgets_scale', 'Content budgets scale with match length (15-day < 60-day)', () => {
    const a = buildMatchContentProfile({ seed: 1, totalDays: 15 }), b = buildMatchContentProfile({ seed: 1, totalDays: 60 });
    return (a.budgets.crises <= b.budgets.crises && a.budgets.dilemmas < b.budgets.dilemmas && a.budgets.totalOffers < b.budgets.totalOffers && a.budgets.rare <= b.budgets.rare && a.budgets.exceptional === 0) || J({ a: a.budgets, b: b.budgets });
  });
  check('v93_perf', 'Large content library stays cheap: cached eligibility on unchanged domains; a day plan runs in < 25ms', () => {
    const c = ctx0(); const st = st0();
    planContentDay(c, st, {}, []);
    const t0 = Date.now(); let cached = 0, evaluated = 0;
    for (let k = 0; k < 20; k++) { const p = planContentDay(c, st, {}, []); cached += p.evaluation.cached; evaluated += p.evaluation.evaluated; }
    const ms = (Date.now() - t0) / 20;
    return (ms < 25 && cached / Math.max(1, evaluated) > 0.8) || J({ ms, cached, evaluated });
  });
  check('v93_no_random', 'Selection is seeded — no Math.random in the content layer', () => {
    const src = [planContentDay, deriveContentOpportunities, instantiateContractTemplate, buildMatchContentProfile, runContentVarietySimulation, planContentMatchStart].map(f => String(f)).join('\n');
    return !/Math\.random|drawGameplayRandom/.test(src) || 'uncontrolled randomness found';
  });
  return results;
}

