// <imports> written by `npm run imports`: do not edit this block
import { calculateActionPointOverrideCost, computeTravelCostCore } from '../../../src/game/data/types';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { REGION_MIN_CONTROL_STAKE } from '../../../src/game/assistants/command-center';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import {
  applyLearningEvent, buildBlockedActionHelp, buildFirstUseConfirmation, createEmptyLearningState, deriveLearningUses, LEARNING_CONCEPT_BY_ID,
  LEARNING_CONCEPTS, LEARNING_LIMITS, type LearningContext, type LearningSnapshot, MECHANICS_DIRECTORY_ENTRIES, type PlayerLearningState,
  resolveLearningLevel, resolveLearningMode, sanitizeLearningState, selectNextLearningMoment,
} from '../../../src/game/screens/guided-learning';
// </imports>
export function createLearningContextFixture(o: Partial<LearningContext> = {}): LearningContext {
  return {
    turn: 1, day: 1, totalDays: 30, isHumanTurn: true, apFinite: true, apRemaining: 3, apTotal: 3, cash: 1000, netWorth: 1000, inventoryCount: 0, inventoryValue: 0,
    currentRegion: 'NSW', currentRegionName: 'New South Wales', standingHere: null, standingEnabled: false, myDepositHere: 0, controllerHere: 'none', regionsControlled: 0, rivalRegionsControlled: 0, minStake: REGION_MIN_CONTROL_STAKE,
    focusTitle: 'Finish with the most money', focusSource: 'objective', recommendedLabel: 'Travel to QLD', recommendedIsTravel: true, usefulCount: 1, recommendedCostShare: 0.2,
    strategyPhases: [], strategyPhaseIndex: 0, strategyActive: false, winLabel: 'Most Money', winMetric: 'money', leading: null, daysLeft: 29, rivalName: 'Riley', teamMode: false, teamMission: null, teamRole: null,
    contractsEnabled: false, contractAvailableTitle: null, contractActiveTitle: null, infrastructureEnabled: false, infrastructureHint: null, investmentsEnabled: false,
    loanCount: 0, loansPossible: true, liquidityProblem: false, decisionActive: false, criticalActive: false, copilotControlling: false, playerBusy: false,
    worldChain: null, regionShift: null, stakeholder: null, diplomacyOpportunity: null, lostRegion: null, overrideOfAdvice: false, blocked: null, ...o
  };
}


export function runV9GuidedLearningSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const J = (v: unknown) => JSON.stringify(v);
  const fx = createLearningContextFixture;
  const guided = { playerIntentOnboardingEnabled: true, smartSettingsProfile: { guidance: 'guided' } };
  const started = (o: Partial<PlayerLearningState> = {}): PlayerLearningState => ({ ...createEmptyLearningState(), welcome: 'started', ...o });
  const show = (st: PlayerLearningState, id: string, turn = 1) => applyLearningEvent(st, { kind: 'shown', conceptId: id, turn });
  const sel = (ctx: LearningContext, st: PlayerLearningState, settings: any = guided, pres = 'guided') => selectNextLearningMoment(ctx, st, settings, pres);

  check('gl_first_turn_single', 'First turn: exactly one fundamental lesson, not a stack', () => {
    const s = sel(fx(), started());
    return (s.moment?.conceptId === 'current_focus' && s.moment.lesson.target === 'focus' && !s.eligible.some(e => ['loans', 'factions', 'diplomacy', 'infrastructure', 'world_reactions'].includes(e.id))) || J({ m: s.moment?.conceptId, e: s.eligible });
  });
  check('gl_welcome_blocks', 'While the welcome card is pending no lessons stack on top of it', () => sel(fx(), createEmptyLearningState()).moment === null || 'lesson shown during welcome');
  check('gl_skip', 'Skip Guidance: non-critical proactive teaching stops', () => {
    const st = applyLearningEvent(createEmptyLearningState(), { kind: 'welcome', welcome: 'skipped', turn: 1 });
    const s = sel(fx({ inventoryCount: 5, inventoryValue: 700 }), st);
    return (st.skipGuidance && s.mode === 'off' && s.moment === null) || J({ skip: st.skipGuidance, mode: s.mode, m: s.moment?.conceptId });
  });
  check('gl_guided_no_mechanic_change', 'Guided mode teaches without changing canonical rules', () => {
    const before = [calculateActionPointOverrideCost({ netWorth: 5000 }, DEFAULT_GAME_SETTINGS, 1), computeTravelCostCore({ from: 'NSW', to: 'WA' }), REGION_MIN_CONTROL_STAKE];
    sel(fx(), started());
    const after = [calculateActionPointOverrideCost({ netWorth: 5000 }, DEFAULT_GAME_SETTINGS, 1), computeTravelCostCore({ from: 'NSW', to: 'WA' }), REGION_MIN_CONTROL_STAKE];
    return J(before) === J(after) || 'rules changed';
  });
  check('gl_expert', 'Expert presentation: minimal proactive teaching (only cannot-proceed), help still available', () => {
    const s1 = sel(fx({ inventoryCount: 6, inventoryValue: 900 }), started({ concepts: { current_focus: { ...show(started(), 'current_focus').concepts.current_focus, status: 'understood' } } }), guided, 'expert');
    const s2 = sel(fx({ apRemaining: 0 }), started(), guided, 'expert');
    const forced = sel(fx(), started({ forcedLessonId: 'market' }), guided, 'expert');
    return (s1.level === 1 && !s1.eligible.some(e => e.id === 'market') && s2.moment?.conceptId === 'end_turn' && forced.moment?.conceptId === 'market') || J({ l: s1.level, e1: s1.eligible, m2: s2.moment?.conceptId, f: forced.moment?.conceptId });
  });
  check('gl_ap_once', 'AP: lesson appears once; normal repeated use never repeats it', () => {
    let st = started({ concepts: { current_focus: { status: 'understood' } as any, recommended_action: { status: 'understood' } as any } });
    st = sanitizeLearningState(st);
    const a = sel(fx({ apRemaining: 2 }), st);
    st = show(st, 'action_points', 1); st = applyLearningEvent(st, { kind: 'dismiss', conceptId: 'action_points', turn: 1 });
    st = applyLearningEvent(st, { kind: 'used', conceptId: 'action_points', turn: 2, detail: 'used 1 action' });
    const b = sel(fx({ turn: 3, apRemaining: 1 }), st);
    return (a.moment?.conceptId === 'action_points' && b.moment?.conceptId !== 'action_points') || J([a.moment?.conceptId, b.moment?.conceptId]);
  });
  check('gl_travel', 'Travel: taught on first relevance; after two travels no further hint', () => {
    let st = sanitizeLearningState({ welcome: 'started', concepts: { current_focus: { status: 'understood' }, recommended_action: { status: 'understood' } } });
    const a = sel(fx({ recommendedIsTravel: true }), st);
    st = applyLearningEvent(st, { kind: 'used', conceptId: 'travel', turn: 1, detail: 'NSW→QLD' }); st = applyLearningEvent(st, { kind: 'used', conceptId: 'travel', turn: 2, detail: 'QLD→NT' });
    const b = sel(fx({ turn: 5, recommendedIsTravel: true }), st);
    return (a.moment?.conceptId === 'travel' && st.concepts.travel.status === 'understood' && b.moment?.conceptId !== 'travel') || J([a.moment?.conceptId, st.concepts.travel?.status, b.moment?.conceptId]);
  });
  check('gl_market_relevance', 'Market: not taught with an empty inventory; eligible once it matters', () => {
    const st = sanitizeLearningState({ welcome: 'started', concepts: { current_focus: { status: 'understood' }, recommended_action: { status: 'understood' }, travel: { status: 'understood' }, challenges: { status: 'understood' } } });
    const a = sel(fx({ inventoryCount: 0 }), st); const b = sel(fx({ inventoryCount: 4, inventoryValue: 520 }), st);
    return (!a.eligible.some(e => e.id === 'market') && b.moment?.conceptId === 'market' && /4 items/.test(b.moment.lesson.lines[0])) || J([a.eligible, b.moment]);
  });
  check('gl_contract_block', 'Blocked contract: why, current value, required value, how to improve', () => {
    const h = buildBlockedActionHelp('contract_accept', 'Contract requires 20 regional standing (have 12)', { cash: 5000, currentRegion: 'NSW', currentRegionName: 'New South Wales', loansPossible: true, inventoryCount: 0 }, 0);
    return (/20 regional standing/.test(h.why) && h.need === '20 standing (you have 12)' && h.how.some(x => /New South Wales challenges/.test(x)) && h.conceptId === 'standing') || J(h);
  });
  check('gl_repeated_block', 'Repeated block: help escalates one step at a time and is bounded', () => {
    let st = started();
    for (let k = 0; k < 7; k++) st = applyLearningEvent(st, { kind: 'blocked', conceptId: 'standing', turn: 2, detail: 'contract' });
    const ctx = { cash: 5000, currentRegion: 'NSW', currentRegionName: 'New South Wales', loansPossible: true, inventoryCount: 0 };
    const h0 = buildBlockedActionHelp('c', 'Contract requires 20 regional standing (have 12)', ctx, 0);
    const h2 = buildBlockedActionHelp('c', 'Contract requires 20 regional standing (have 12)', ctx, 2);
    return (st.concepts.standing.helpLevel === 4 && st.concepts.standing.mistakeCount === 7 && h2.how.length > h0.how.length && st.events.length <= LEARNING_LIMITS.events) || J({ c: st.concepts.standing, h0: h0.how, h2: h2.how });
  });
  check('gl_cash_block', 'Short on cash: shows the exact shortfall and real options (no automatic rescue)', () => {
    const h = buildBlockedActionHelp('deposit', 'Contract requires $15,000 (have $12,000)', { cash: 12000, currentRegion: 'NSW', currentRegionName: 'New South Wales', loansPossible: true, inventoryCount: 3 }, 1);
    return (h.need === '$3,000 more (you have $12,000)' && h.how.includes('Sell resources') && h.how.some(x => /loan/i.test(x))) || J(h);
  });
  check('gl_strategy', 'Strategy vs Current Focus is taught without internal system names', () => {
    const st = sanitizeLearningState({ welcome: 'started', concepts: { current_focus: { status: 'understood' }, recommended_action: { status: 'understood' } } });
    const s = sel(fx({ strategyActive: true, strategyPhases: ['Protect NSW', 'Reach $15K', 'Expand VIC'] }), st);
    const text = J(s.moment?.lesson);
    return (s.moment?.conceptId === 'strategy' && /Protect NSW → Reach \$15K → Expand VIC/.test(text) && /larger plan/.test(text) && !/GI3|Intelligence 3/.test(text)) || text;
  });
  check('gl_recommendation_agency', 'Recommendation lesson explicitly preserves player choice', () => {
    const txt = J(LEARNING_CONCEPT_BY_ID.recommended_action.lesson(fx()));
    return (/not a requirement/.test(txt) && /Other Useful Options/.test(txt)) || txt;
  });
  check('gl_no_scolding', 'Lesson language never scolds', () => {
    const all = LEARNING_CONCEPTS.map(c => J(c.lesson(fx({ lostRegion: 'NSW', worldChain: 'x', regionShift: 'y', stakeholder: 'z', diplomacyOpportunity: 'w' })))).join(' ');
    return !/wrong move|bad decision|mistake!|you should have/i.test(all) || 'scolding language';
  });
  check('gl_guardian_copilot', 'Learning never changes Co-Pilot authority or Guardian (read-only layer)', () => {
    const settings = { ...guided, coPilotSettings: { authorityMode: 'advisor' } };
    const snap = J(settings);
    sel(fx({ copilotControlling: true }), started(), settings);
    const cp = LEARNING_CONCEPT_BY_ID.copilot.lesson(fx());
    return (J(settings) === snap && /Take Control/.test(J(cp)) && !('execute' in (cp as any))) || 'authority touched';
  });
  check('gl_ask_context', 'Why/Ask links carry the subject (live region / concept prompt)', () => {
    const h = buildBlockedActionHelp('c', 'Contract requires 20 regional standing (have 12)', { cash: 1, currentRegion: 'VIC', currentRegionName: 'Victoria', loansPossible: false, inventoryCount: 0 }, 1);
    return (h.nav?.label === 'Show VIC actions' && h.asks.includes('How do I increase my standing?') && LEARNING_CONCEPT_BY_ID.contracts.askPrompt === 'Is this contract worth it?') || J(h);
  });
  check('gl_learn_more', 'Learn More deep-links to a real Mechanics Directory entry for every concept', () => {
    const ids = new Set(MECHANICS_DIRECTORY_ENTRIES.map(e => e.id));
    const bad = LEARNING_CONCEPTS.filter(c => !ids.has(c.directoryId)).map(c => c.id);
    return bad.length === 0 || J(bad);
  });
  check('gl_world_reaction', 'World reaction lesson teaches through the visible event text only', () => {
    const st = sanitizeLearningState({ welcome: 'started', concepts: Object.fromEntries(LEARNING_CONCEPTS.filter(c => c.id !== 'world_reactions').map(c => [c.id, { status: 'understood' }])) });
    const s = sel(fx({ worldChain: 'You reinforced NSW → Riley shifted toward VIC.' }), st);
    return (s.moment?.conceptId === 'world_reactions' && /Riley shifted toward VIC/.test(J(s.moment.lesson)) && !/Router|World Reaction/.test(J(s.moment.lesson))) || J(s.moment);
  });
  check('gl_living_regions_once', 'Region development lesson appears once, then stops', () => {
    let st = sanitizeLearningState({ welcome: 'started', concepts: Object.fromEntries(LEARNING_CONCEPTS.filter(c => c.id !== 'regional_development').map(c => [c.id, { status: 'understood' }])) });
    const a = sel(fx({ regionShift: 'Queensland is now Growing.' }), st);
    st = show(st, 'regional_development', 1); st = applyLearningEvent(st, { kind: 'dismiss', conceptId: 'regional_development', turn: 1 });
    const b = sel(fx({ turn: 8, regionShift: 'WA specialises in Mining.' }), st);
    return (a.moment?.conceptId === 'regional_development' && b.moment === null) || J([a.moment?.conceptId, b.moment?.conceptId]);
  });
  check('gl_factions_diplomacy_team', 'Stakeholders / negotiation / team lessons only when relevant, one at a time', () => {
    const st = sanitizeLearningState({ welcome: 'started', concepts: Object.fromEntries(LEARNING_CONCEPTS.filter(c => !['factions', 'diplomacy', 'team_mode'].includes(c.id)).map(c => [c.id, { status: 'understood' }])) });
    const none = sel(fx(), st);
    const f = sel(fx({ stakeholder: 'Pilbara Mining Consortium wants more mining investment.' }), st);
    const t = sel(fx({ teamMode: true, teamMission: 'Control 5 regions', teamRole: 'Economy' }), st);
    return (none.moment === null && f.moment?.conceptId === 'factions' && t.moment?.conceptId === 'team_mode' && !/Team OS|Team Intelligence/.test(J(t.moment.lesson))) || J([none.moment?.conceptId, f.moment?.conceptId, t.moment?.conceptId]);
  });
  check('gl_dismissed', 'Dismissed lesson does not immediately reappear; class dismissal is respected', () => {
    let st = started(); st = show(st, 'current_focus', 1); st = applyLearningEvent(st, { kind: 'dismiss', conceptId: 'current_focus', turn: 1 });
    const a = sel(fx({ turn: 1 }), st);
    let st2 = sanitizeLearningState({ welcome: 'started', concepts: { current_focus: { status: 'understood' }, recommended_action: { status: 'understood' }, travel: { status: 'understood' }, challenges: { status: 'understood' } } });
    st2 = applyLearningEvent(st2, { kind: 'dismiss_class', category: 'economy', turn: 1 });
    const b = sel(fx({ inventoryCount: 5, inventoryValue: 600 }), st2);
    return (a.moment?.conceptId !== 'current_focus' && b.moment?.conceptId !== 'market') || J([a.moment?.conceptId, b.moment?.conceptId]);
  });
  check('gl_budget', 'Hint budget: at most one proactive lesson per turn; critical help can override', () => {
    let st = started(); st = show(st, 'current_focus', 3); st = applyLearningEvent(st, { kind: 'dismiss', conceptId: 'current_focus', turn: 3 });
    const a = sel(fx({ turn: 3, inventoryCount: 5 }), st);
    const b = sel(fx({ turn: 3, apRemaining: 0 }), st);
    return (a.moment === null && a.suppressed.some(x => /budget/.test(x.reason)) && b.moment?.conceptId === 'end_turn') || J([a.moment?.conceptId, b.moment?.conceptId]);
  });
  check('gl_critical_decision', 'No unrelated tip while a decision needs attention', () => {
    const st = sanitizeLearningState({ welcome: 'started', concepts: { current_focus: { status: 'understood' }, recommended_action: { status: 'understood' }, travel: { status: 'understood' }, challenges: { status: 'understood' } } });
    const s = sel(fx({ decisionActive: true, inventoryCount: 5, inventoryValue: 500 }), st);
    return (s.moment === null && s.suppressed.some(x => /decision/.test(x.reason))) || J(s.moment);
  });
  check('gl_mastered', 'Mastery through evidence suppresses the lesson', () => {
    let st = started();
    for (let k = 0; k < 4; k++) st = applyLearningEvent(st, { kind: 'used', conceptId: 'market', turn: k + 1, detail: 'sold' });
    return (st.concepts.market.status === 'mastered' && sel(fx({ inventoryCount: 6 }), st).moment?.conceptId !== 'market' && st.concepts.market.masteryEvidence.length <= LEARNING_LIMITS.evidence) || J(st.concepts.market);
  });
  check('gl_reset', 'Reset Guided Learning makes lessons eligible again (keeps the welcome done)', () => {
    let st = started(); st = applyLearningEvent(st, { kind: 'used', conceptId: 'travel', turn: 1 }); st = applyLearningEvent(st, { kind: 'reset', turn: 2 });
    return (Object.keys(st.concepts).length === 0 && st.welcome === 'started' && sel(fx(), st).moment?.conceptId === 'current_focus') || J(st);
  });
  check('gl_save_load', 'Save/load: learning state round-trips, stays bounded, unknown data dropped, no restart spam', () => {
    let st = started(); st = applyLearningEvent(st, { kind: 'used', conceptId: 'travel', turn: 1, detail: 'x' }); st = show(st, 'current_focus', 1);
    const loaded = sanitizeLearningState({ ...JSON.parse(J(st)), concepts: { ...JSON.parse(J(st)).concepts, bogus: { status: 'mastered' } }, events: Array.from({ length: 90 }, () => ({ turn: 1, kind: 'x', conceptId: null, detail: '' })) });
    const again = sel(fx({ recommendedIsTravel: true }), loaded);
    return (loaded.concepts.travel.status === 'practiced' && !loaded.concepts.bogus && loaded.events.length === LEARNING_LIMITS.events && loaded.welcome === 'started' && again.moment?.conceptId !== 'travel' && sanitizeLearningState(null).welcome === 'pending') || J({ c: loaded.concepts, w: loaded.welcome, m: again.moment?.conceptId });
  });
  check('gl_force_survives_update', '"Show lesson again" survives the in-session sanitize between events; a new match clears it', () => {
    const forced = sanitizeLearningState(JSON.parse(J(applyLearningEvent(show(started(), 'current_focus', 1), { kind: 'force', conceptId: 'action_points', turn: 1 }))));
    const s1 = sel(fx({}), forced);
    const cleared = applyLearningEvent(forced, { kind: 'match_start', turn: 1 });
    return (s1.moment?.conceptId === 'action_points' && s1.moment.forced && cleared.forcedLessonId === null) || J({ m: s1.moment?.conceptId, f: forced.forcedLessonId });
  });
  check('gl_uses_from_state', 'Mastery evidence comes from real state changes (travel / action / sale / end turn)', () => {
    const p: LearningSnapshot = { turn: 4, humanTurn: true, region: 'NSW', apUsed: 0, inventory: 3, cash: 1000, myDeposits: 0, regionsControlled: 0, contractsActive: 0, contractsDone: 0, loans: 0, strategy: false, copilot: false, lostRegions: [] };
    const n1 = { ...p, region: 'QLD', apUsed: 1 }; const n2 = { ...n1, inventory: 2, cash: 1150 }; const n3 = { ...n2, humanTurn: false };
    const ids = [...deriveLearningUses(p, n1), ...deriveLearningUses(n1, n2), ...deriveLearningUses(n2, n3)].map(u => u.conceptId);
    return J(ids) === J(['travel', 'action_points', 'market', 'end_turn']) || J(ids);
  });
  check('gl_first_use_confirmation', 'After-action learning uses real values', () => {
    const l = buildFirstUseConfirmation('regional_control', fx({ cash: 12000, controllerHere: 'you' }), 'staked $10000');
    return (Boolean(l) && /\$12,000/.test(J(l)) && /tied up/.test(J(l))) || J(l);
  });
  check('gl_live_values', 'Lessons use live values, never canned tutorial numbers', () => {
    const l = LEARNING_CONCEPT_BY_ID.standing.lesson(fx({ standingHere: 12, currentRegionName: 'Queensland' }));
    const ap = LEARNING_CONCEPT_BY_ID.action_points.lesson(fx({ apRemaining: 2, apTotal: 5 }));
    return (/Queensland is 12/.test(J(l)) && /2 \/ 5/.test(J(ap))) || J([l, ap]);
  });
  check('gl_fog', 'Lessons read only visible context (no hidden rival cash / plans)', () => {
    const keys = Object.keys(fx());
    return !keys.some(k => /rivalCash|hidden|secret|plan(?!s)/i.test(k)) || J(keys);
  });
  check('gl_modes_map_existing', 'Learning modes reuse the existing Guidance preference and onboarding toggle', () => {
    const m = ['minimal', 'important_only', 'guided', 'teaching'].map(g => resolveLearningMode({ smartSettingsProfile: { guidance: g } }, null));
    return (J(m) === J(['minimal', 'important_only', 'guided', 'teaching']) && resolveLearningMode({ playerIntentOnboardingEnabled: false, smartSettingsProfile: { guidance: 'teaching' } }, null) === 'off' && resolveLearningLevel('teaching', 'advanced') === 2 && resolveLearningLevel('guided', 'simple') === 3) || J(m);
  });
  check('gl_endgame_setback', 'Setback and endgame lessons appear when they matter and offer recovery / pressure', () => {
    const st = sanitizeLearningState({ welcome: 'started', concepts: Object.fromEntries(LEARNING_CONCEPTS.filter(c => !['setback', 'endgame'].includes(c.id)).map(c => [c.id, { status: 'understood' }])) });
    const lost = sel(fx({ lostRegion: 'NSW' }), st); const end = sel(fx({ daysLeft: 2, leading: false }), st);
    return (lost.moment?.conceptId === 'setback' && /not always best/.test(J(lost.moment.lesson)) && end.moment?.conceptId === 'endgame' && /Riley leads/.test(J(end.moment.lesson))) || J([lost.moment?.conceptId, end.moment?.conceptId]);
  });
  check('gl_perf', 'Selector is cheap (bounded registry; 2,000 selections well under a frame budget each)', () => {
    // V10.1 (SECTION 20BK): this check was chronically red for two reasons that were not about speed: the concept cap (48) had been passed by
    // later releases (51 concepts), and one cold 2,000-call timing run swings with machine load. The cap is now 64 (still a sanity bound, not
    // a feature limit) and the time is the MEDIAN of five batches of 400 calls after a warm-up, held to the same per-call budget as before
    // (1500 ms per 2,000 calls = 0.75 ms each), so a load spike in one batch no longer fails it and a selector that really got slow still does.
    const st = started(); const c = fx();
    for (let k = 0; k < 200; k++) sel(c, st);
    const batches: number[] = [];
    for (let b = 0; b < 5; b++) { const t0 = Date.now(); for (let k = 0; k < 400; k++) sel(c, st); batches.push(Date.now() - t0); }
    batches.sort((x, y) => x - y);
    const medianMs = batches[2];
    return (LEARNING_CONCEPTS.length <= 64 && medianMs < 300) || `${LEARNING_CONCEPTS.length} concepts, median ${medianMs}ms per 400 calls (${batches.join('/')})`;
  });
  return results;
}

