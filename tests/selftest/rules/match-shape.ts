// <imports> written by `npm run imports`: do not edit this block
import { ALL_CHALLENGE_DIFFICULTIES } from '../../../src/game/data/regions-challenges-goods';
import { applySimpleLoanTick } from '../../../src/game/data/types';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { sanitizeGameSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { type GameSettingsState, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { gameStateReducer } from '../../../src/game/rules/actions-and-reducer';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createV95SaveFixture, V95_MATCH_SCOPED_SETTING_KEYS, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import {
  applyMatchShapePatch, applyMatchShapeToMetricValues, buildMatchObjectiveActorView, buildMatchObjectiveContext, buildMatchShapeHudView,
  buildMatchShapeReport, canUseComebackReroll, comebackEffectsFor, computeComebackStatus, createEmptyMatchShapeTally, createMatchShapeState,
  drawFinaleEvent, drawMatchObjectives, evaluateMatchObjective, FINALE_CHALLENGES, FINALE_EVENT_BY_ID, FINALE_EVENTS, finaleChallengeFor,
  type FinaleEventContext, type FinaleSideFacts, finalStretchStartDay, inferMatchObjectives, MATCH_SHAPE_MAINLAND, MATCH_SHAPE_OBJECTIVE_BY_ID,
  MATCH_SHAPE_OBJECTIVES, type MatchObjectiveActorView, type MatchObjectiveContext, type MatchObjectiveProgress, matchObjectiveUnit,
  matchShapeChallengeBias, type MatchShapeFeatureFlags, type MatchShapePair, type MatchShapeSettingsView, type MatchShapeSide, type MatchShapeState,
  matchShapeTravelBias, resolveFinaleEvent, resolveMatchShapeTuning, sanitizeMatchShapeSetting, sanitizeMatchShapeState,
} from '../../../src/game/rules/match-shape';
// </imports>
export function runV96MatchShapeSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const ON: MatchShapeSettingsView = { matchShapeEnabled: true };
  const soloActors = [{ id: 'player', side: 'player' as const }, { id: 'ai', side: 'opponent' as const }];
  const teamActors = [{ id: 'player', side: 'player' as const }, { id: 'ai', side: 'opponent' as const }, { id: 'ally_ai', side: 'player' as const }, { id: 'enemy_support_ai', side: 'opponent' as const }];
  const mk = (seed = 7, extra: MatchShapeSettingsView = {}) => createMatchShapeState({ mode: 'ai', seed, totalDays: 30, settings: { ...ON, ...extra }, actors: soloActors, sideKeys: { player: 'player', opponent: 'ai' } }) as MatchShapeState;
  const view = (o: Partial<MatchObjectiveActorView> = {}): MatchObjectiveActorView => ({ ...buildMatchObjectiveActorView({ id: 'player' }, 'player', { netWorth: 0, debt: 0, relics: 0 }), ...o });
  const ctx = (o: Partial<MatchObjectiveContext> = {}): MatchObjectiveContext => ({ actor: view(), sideKey: 'player', controllerByRegion: {}, investedBySide: 0, tally: createEmptyMatchShapeTally(), lengthFactor: 1, ledAtStretchStart: false, ...o });
  const tuning = resolveMatchShapeTuning(ON);
  const allFlags: MatchShapeFeatureFlags = { relics: true, equipment: true, cultural: true };
  const noFlags: MatchShapeFeatureFlags = { relics: false, equipment: false, cultural: false };
  const facts = (o: Partial<FinaleSideFacts> = {}): FinaleSideFacts => ({ regions: 0, stretchWins: 0, outbackStretchWins: 0, finaleWins: 0, debt: 0, items: 0, netWorth: 0, ...o });

  check('mt01_pool', 'The objective pool has 30+ unique objectives (30+ with every optional system off)', () => {
    const ids = MATCH_SHAPE_OBJECTIVES.map(o => o.id);
    const basic = MATCH_SHAPE_OBJECTIVES.filter(o => !o.requires || o.requires(noFlags)).length;
    return (ids.length >= 30 && new Set(ids).size === ids.length && basic >= 30) || `${ids.length} / ${basic}`;
  });
  check('mt02_evaluate_safe', 'Every objective evaluates on an empty context with a positive target and not done', () => {
    const bad = MATCH_SHAPE_OBJECTIVES.filter(o => { const p = evaluateMatchObjective(o.id, ctx()); return !(p.target > 0) || p.done || p.current < 0; });
    return bad.length === 0 || bad.map(b => b.id).join(',');
  });
  check('mt03_hand_shape', 'Each actor is dealt exactly 2 objectives from different categories', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const slots = drawMatchObjectives(seed, teamActors, allFlags);
      for (const a of teamActors) {
        const hand = slots.filter(s => s.actorId === a.id);
        if (hand.length !== 2) return `seed ${seed} ${a.id} got ${hand.length}`;
        const cats = hand.map(h => MATCH_SHAPE_OBJECTIVE_BY_ID[h.objectiveId].category);
        if (cats[0] === cats[1]) return `seed ${seed} ${a.id} same category`;
      }
    }
    return true;
  });
  check('mt04_deterministic', 'The same seed deals the same hands; different seeds deal different ones', () => {
    const a = JSON.stringify(drawMatchObjectives(99, soloActors, noFlags)); const b = JSON.stringify(drawMatchObjectives(99, soloActors, noFlags));
    const distinct = new Set(Array.from({ length: 12 }, (_, i) => JSON.stringify(drawMatchObjectives(i + 1, soloActors, noFlags)))).size;
    return (a === b && distinct >= 8) || `${a === b} ${distinct}`;
  });
  check('mt05_feasible', 'Relic, equipment and cultural objectives are never dealt when those systems are off', () => {
    const gated = new Set(MATCH_SHAPE_OBJECTIVES.filter(o => o.requires).map(o => o.id));
    for (let seed = 1; seed <= 80; seed++) { const s = drawMatchObjectives(seed, teamActors, noFlags).find(x => gated.has(x.objectiveId)); if (s) return `seed ${seed}: ${s.objectiveId}`; }
    return true;
  });
  check('mt06_side_unique', 'Teammates never share an objective', () => {
    for (let seed = 1; seed <= 80; seed++) {
      const slots = drawMatchObjectives(seed, teamActors, allFlags);
      for (const side of ['player', 'opponent'] as const) { const ids = slots.filter(s => s.side === side).map(s => s.objectiveId); if (new Set(ids).size !== ids.length) return `seed ${seed} ${side}`; }
    }
    return true;
  });
  check('mt07_spec_examples', 'The brief\'s examples are in the pool', () =>
    (['hold_tas_nt', 'wildlife_5', 'zero_debt_relics'].every(id => Boolean(MATCH_SHAPE_OBJECTIVE_BY_ID[id])) && MATCH_SHAPE_OBJECTIVE_BY_ID.hold_tas_nt.title === 'Hold TAS and NT on the final day' && MATCH_SHAPE_OBJECTIVE_BY_ID.zero_debt_relics.title === 'End with zero debt and 3 relics') || 'missing');
  check('mt08_hold', 'Hold TAS and NT: both held → done; one held → 1/2; the rival holding them → 0/2', () => {
    const both = evaluateMatchObjective('hold_tas_nt', ctx({ controllerByRegion: { TAS: 'player', NT: 'player' } }));
    const one = evaluateMatchObjective('hold_tas_nt', ctx({ controllerByRegion: { TAS: 'player', NT: 'ai' } }));
    const none = evaluateMatchObjective('hold_tas_nt', ctx({ controllerByRegion: { TAS: 'ai', NT: 'ai' } }));
    return (both.done && !one.done && one.current === 1 && none.current === 0) || JSON.stringify([both, one, none]);
  });
  check('mt09_debt_relics', 'Zero debt and 3 relics: needs both conditions', () => {
    const ok = evaluateMatchObjective('zero_debt_relics', ctx({ actor: view({ debt: 0, relics: 3 }) })).done;
    const debt = evaluateMatchObjective('zero_debt_relics', ctx({ actor: view({ debt: 100, relics: 5 }) })).done;
    const few = evaluateMatchObjective('zero_debt_relics', ctx({ actor: view({ debt: 0, relics: 2 }) })).done;
    return (ok && !debt && !few) || JSON.stringify([ok, debt, few]);
  });
  check('mt10_type_tally', 'Wildlife challenges count from the tally by type', () => {
    const t = { ...createEmptyMatchShapeTally(), byType: { wildlife: 5, physical: 2 } };
    const p = evaluateMatchObjective('wildlife_5', ctx({ tally: t })); const q = evaluateMatchObjective('physical_5', ctx({ tally: t }));
    return (p.done && !q.done && q.current === 2) || JSON.stringify([p, q]);
  });
  check('mt11_comeback_dead_zone', 'No boost when level or inside the 5% band', () => {
    const level = computeComebackStatus({ player: 1000, opponent: 1000 }, tuning, 3); const close = computeComebackStatus({ player: 980, opponent: 1000 }, tuning, 3);
    return (level.side === null && level.intensity === 0 && close.side === null && close.intensity === 0) || JSON.stringify([level, close]);
  });
  check('mt12_comeback_scale', 'The trailing side gets the boost; it grows with the gap and is full at the configured gap', () => {
    const mid = computeComebackStatus({ player: 700, opponent: 1000 }, tuning, 3); const full = computeComebackStatus({ player: 400, opponent: 1000 }, tuning, 3); const rival = computeComebackStatus({ player: 1000, opponent: 600 }, tuning, 3);
    return (mid.side === 'player' && mid.intensity > 0 && mid.intensity < 1 && full.intensity === 1 && rival.side === 'opponent') || JSON.stringify([mid, full, rival]);
  });
  check('mt13_comeback_fades', 'The boost fades monotonically as the gap closes', () => {
    const seq = [400, 550, 700, 850, 960, 1000].map(p => computeComebackStatus({ player: p, opponent: 1000 }, tuning, 1).intensity);
    return (seq.every((v, i) => i === 0 || v <= seq[i - 1]) && seq[0] === 1 && seq[seq.length - 1] === 0) || JSON.stringify(seq);
  });
  check('mt14_effects', 'Travel and loan relief scale with intensity × strength; strength 0 switches the boost off', () => {
    const st = { ...mk(), comeback: { side: 'player' as const, intensity: 1, gap: 0.6, day: 2 } };
    const full = comebackEffectsFor(st, 'player', tuning); const half = comebackEffectsFor({ ...st, comeback: { ...st.comeback, intensity: 0.5 } }, 'player', tuning);
    const off = comebackEffectsFor(st, 'player', resolveMatchShapeTuning({ ...ON, comebackStrength: 0 })); const other = comebackEffectsFor(st, 'opponent', tuning);
    return (full.travelMult === 0.7 && full.loanMult === 0.6 && half.travelMult === 0.85 && half.loanMult === 0.8 && !off.active && off.travelMult === 1 && !other.active) || JSON.stringify([full, half, off, other]);
  });
  check('mt15_reroll', 'One reroll per turn, only for the trailing side, only above the minimum intensity', () => {
    const st = { ...mk(), comeback: { side: 'player' as const, intensity: 0.6, gap: 0.4, day: 2 } };
    const first = canUseComebackReroll(st, 'player', 4, tuning);
    const used = canUseComebackReroll(applyMatchShapePatch(st, { kind: 'reroll', actorId: 'player', turn: 4, won: false }), 'player', 4, tuning);
    const nextTurn = canUseComebackReroll(applyMatchShapePatch(st, { kind: 'reroll', actorId: 'player', turn: 4, won: false }), 'player', 5, tuning);
    const rival = canUseComebackReroll(st, 'ai', 4, tuning); const weak = canUseComebackReroll({ ...st, comeback: { ...st.comeback, intensity: 0.2 } }, 'player', 4, tuning);
    return (first && !used && nextTurn && !rival && !weak) || JSON.stringify([first, used, nextTurn, rival, weak]);
  });
  check('mt16_stretch_day', 'The Final Stretch covers the last 20% of days by default', () => {
    const r = [finalStretchStartDay(30, 20), finalStretchStartDay(7, 20), finalStretchStartDay(10, 10), finalStretchStartDay(60, 20)];
    return JSON.stringify(r) === '[25,6,10,49]' || JSON.stringify(r);
  });
  check('mt17_event_draw', 'The national finale event is deterministic and drawn from 8 events', () => {
    const ids = Array.from({ length: 30 }, (_, i) => drawFinaleEvent(i + 1));
    return (FINALE_EVENTS.length === 8 && drawFinaleEvent(5) === drawFinaleEvent(5) && ids.every(id => Boolean(FINALE_EVENT_BY_ID[id])) && new Set(ids).size >= 5) || JSON.stringify(ids);
  });
  check('mt18_event_grants', 'Federal grants: more regions wins 2 units; a tie moves nothing', () => {
    const c = (p: number, o: number): FinaleEventContext => ({ metric: 'money', unit: 1500, lengthFactor: 1, player: facts({ regions: p }), opponent: facts({ regions: o }) });
    const a = resolveFinaleEvent('federal_grants', c(4, 2)); const t = resolveFinaleEvent('federal_grants', c(3, 3));
    return (a.player === 3000 && a.opponent === 0 && t.player === 0 && t.opponent === 0) || JSON.stringify([a, t]);
  });
  check('mt19_event_cap', 'Tourism week pays ½ unit per stretch win, capped at 3 units', () => {
    const r = resolveFinaleEvent('tourism_week', { metric: 'money', unit: 1000, lengthFactor: 1, player: facts({ stretchWins: 10 }), opponent: facts({ stretchWins: 2 }) });
    return (r.player === 3000 && r.opponent === 1000) || JSON.stringify(r);
  });
  check('mt20_event_penalty', 'Credit squeeze costs indebted sides, capped at 2 units', () => {
    const r = resolveFinaleEvent('credit_squeeze', { metric: 'money', unit: 1000, lengthFactor: 1, player: facts({ debt: 1100 }), opponent: facts({ debt: 9000 }) });
    return (r.player === -1000 && r.opponent === -2000) || JSON.stringify(r);
  });
  const report = (base: MatchShapePair, doneIds: string[], event: MatchShapePair | null) => {
    const st = { ...mk(3), finale: { ...mk(3).finale, started: true, eventId: 'federal_grants' } };
    const progressByActor: Record<string, Record<string, MatchObjectiveProgress>> = {};
    st.objectives.forEach(s => { progressByActor[s.actorId] = { ...(progressByActor[s.actorId] || {}), [s.objectiveId]: { current: doneIds.includes(s.objectiveId) ? 1 : 0, target: 1, done: doneIds.includes(s.objectiveId) } }; });
    return { st, r: buildMatchShapeReport({ state: st, metric: 'money', unit: 1500, base, day: 30, progressByActor, eventDelta: event, actorNames: { player: 'You', ai: 'Rival' } }) };
  };
  check('mt21_report_sum', 'Final score = base + achieved objectives + finale event, line by line', () => {
    const done = [mk(3).objectives[0].objectiveId];
    const { st, r } = report({ player: 5000, opponent: 6000 }, done, { player: 3000, opponent: 0 });
    const won = (side: MatchShapeSide) => st.objectives.filter(o => o.side === side && done.includes(o.objectiveId)).length * 1500;
    const lineSum = (side: MatchShapeSide) => r.lines.filter(l => l.side === side).reduce((s, l) => s + l.delta, 0);
    return (r.lines.length === st.objectives.length + 2 && r.final.player === 5000 + won('player') + 3000 && r.final.opponent === 6000 + won('opponent') && r.final.player === 5000 + lineSum('player')) || JSON.stringify(r.final);
  });
  check('mt22_report_flip', 'The report flags a result the match shape flipped', () => {
    const { r } = report({ player: 5000, opponent: 6000 }, [], { player: 3000, opponent: 0 });
    const { r: same } = report({ player: 9000, opponent: 6000 }, [], { player: 0, opponent: 0 });
    return (r.flipped && r.baseLeader === 'opponent' && r.finalLeader === 'player' && !same.flipped) || JSON.stringify([r.baseLeader, r.finalLeader, same.flipped]);
  });
  check('mt23_metric_only', 'Applying the report moves only the primary metric', () => {
    const { r } = report({ player: 5000, opponent: 6000 }, [], { player: 3000, opponent: 0 });
    const v = { money: { player: 5000, ai: 6000 }, netWorth: { player: 9000, ai: 8000 }, regions: { player: 2, ai: 3 }, challenges: { player: 10, ai: 11 } };
    const out = applyMatchShapeToMetricValues(v, 'money', r);
    return (out.money.player === 8000 && out.money.ai === 6000 && out.netWorth === v.netWorth && out.regions === v.regions && applyMatchShapeToMetricValues(v, 'money', null) === v) || JSON.stringify(out);
  });
  check('mt24_units', 'Objective units per metric, match length and weight', () => {
    const u = [matchObjectiveUnit('money', 30, 1), matchObjectiveUnit('netWorth', 30, 1), matchObjectiveUnit('regions', 30, 1), matchObjectiveUnit('challenges', 30, 1), matchObjectiveUnit('money', 60, 1), matchObjectiveUnit('money', 30, 0), matchObjectiveUnit('regions', 30, 2)];
    return JSON.stringify(u) === '[1500,2000,1,5,3000,0,2]' || JSON.stringify(u);
  });
  check('mt25_sanitize_roundtrip', 'A valid state survives JSON + sanitize unchanged; junk becomes null', () => {
    const st = mk(11); const back = sanitizeMatchShapeState(JSON.parse(JSON.stringify(st)));
    return (JSON.stringify(back) === JSON.stringify(st) && sanitizeMatchShapeState(null) === null && sanitizeMatchShapeState({ version: 2 }) === null && sanitizeMatchShapeState('x') === null) || 'round trip differs';
  });
  check('mt26_sanitize_clamps', 'Sanitize clamps intensity, drops unknown objectives and negative counts', () => {
    const raw = JSON.parse(JSON.stringify(mk(11))) as Record<string, unknown>;
    raw.comeback = { side: 'player', intensity: 7, gap: 3, day: 2 };
    raw.objectives = [...(raw.objectives as unknown[]), { actorId: 'player', side: 'player', objectiveId: 'nope' }];
    raw.tally = { player: { wins: -4, byType: { wildlife: -2, 'bad key!': 3 } } };
    const s = sanitizeMatchShapeState(raw) as MatchShapeState;
    return (s.comeback.intensity === 1 && s.comeback.gap === 1 && s.objectives.every(o => o.objectiveId !== 'nope') && s.tally.player.wins === 0 && s.tally.player.byType.wildlife === 0 && !('bad key!' in s.tally.player.byType)) || JSON.stringify(s.tally);
  });
  check('mt27_attempt_patch', 'Attempt patches tally wins, types, regions, hard and finale wins; a failed finale only marks the attempt', () => {
    let st: MatchShapeState | null = mk();
    st = applyMatchShapePatch(st, { kind: 'attempt', actorId: 'player', region: 'TAS', challengeType: 'wildlife', difficulty: 3, finale: false, success: true });
    st = applyMatchShapePatch(st, { kind: 'attempt', actorId: 'player', region: 'NSW', challengeType: 'finale', difficulty: 4, finale: true, success: false });
    st = applyMatchShapePatch(st ? { ...st, finale: { ...st.finale, started: true } } : null, { kind: 'attempt', actorId: 'player', region: 'VIC', challengeType: 'finale', difficulty: 4, finale: true, success: true });
    const t = (st as MatchShapeState).tally.player;
    return (t.wins === 2 && t.byType.wildlife === 1 && t.byRegion.TAS === 1 && t.hardWins === 2 && t.finaleWins === 1 && t.stretchWins === 1 && JSON.stringify(t.finaleAttempted) === '["NSW","VIC"]') || JSON.stringify(t);
  });
  check('mt28_null_safe', 'Patches on a missing state stay null (only init creates one)', () =>
    (applyMatchShapePatch(null, { kind: 'attempt', actorId: 'player', region: 'TAS', challengeType: 'wildlife', difficulty: 1, finale: false, success: true }) === null && applyMatchShapePatch(null, { kind: 'init', state: mk() }) !== null && applyMatchShapePatch(mk(), { kind: 'clear' }) === null) || 'null handling');
  check('mt29_inference_evidence', 'Inference: holding TAS and NT with interest there makes that objective the top read', () => {
    const c = ctx({ controllerByRegion: { TAS: 'player', NT: 'player' } });
    const g = inferMatchObjectives({ contexts: [c], regionalInterest: { TAS: 5, NT: 4, NSW: 1 }, flags: noFlags });
    return (g[0]?.objectiveId === 'hold_tas_nt' && g.length === 3 && g[0].probability > g[2].probability) || JSON.stringify(g);
  });
  check('mt30_inference_beliefs', 'Inference uses the belief model: an economic read lifts economy objectives', () => {
    const neutral = inferMatchObjectives({ contexts: [ctx()], beliefs: null, flags: noFlags });
    const econ = inferMatchObjectives({ contexts: [ctx()], beliefs: { economic: 0.95, expansion: 0.05, aggressive: 0.05, cooperative: 0.05 }, flags: noFlags });
    const isEcon = (id?: string) => Boolean(id && MATCH_SHAPE_OBJECTIVE_BY_ID[id].style === 'economic');
    return (econ.every(g => isEcon(g.objectiveId)) && !neutral.every(g => isEcon(g.objectiveId))) || JSON.stringify([neutral, econ]);
  });
  check('mt31_travel_bias', 'AI travel bias: own territory regions attract; denial only in the Final Stretch', () => {
    const own = [{ actorId: 'ai', side: 'opponent' as const, objectiveId: 'hold_tas_nt' }];
    const base = { own, ownSideKey: 'ai', controllerByRegion: { WA: 'player' } as Record<string, string | null>, rivalGuesses: [{ objectiveId: 'hold_wa_sa', probability: 0.3 }], rivalSideKey: 'player', regionChallengeTypes: [], ownTally: null };
    const tas = matchShapeTravelBias({ ...base, region: 'TAS', inFinale: false }); const qld = matchShapeTravelBias({ ...base, region: 'QLD', inFinale: false });
    const denyEarly = matchShapeTravelBias({ ...base, region: 'WA', inFinale: false }); const denyLate = matchShapeTravelBias({ ...base, region: 'WA', inFinale: true });
    return (tas === 60 && qld === 0 && denyEarly === 0 && denyLate > 0) || JSON.stringify([tas, qld, denyEarly, denyLate]);
  });
  check('mt32_challenge_bias', 'AI challenge bias: matching type and finale challenges score higher', () => {
    const own = [{ actorId: 'ai', side: 'opponent' as const, objectiveId: 'wildlife_5' }];
    const wild = matchShapeChallengeBias({ challenge: { type: 'wildlife', difficulty: 1, name: 'Feed kangaroos' }, own, ownTally: createEmptyMatchShapeTally(), inFinale: false, trailing: false });
    const phys = matchShapeChallengeBias({ challenge: { type: 'physical', difficulty: 1, name: 'Surf' }, own, ownTally: createEmptyMatchShapeTally(), inFinale: false, trailing: false });
    const fin = matchShapeChallengeBias({ challenge: FINALE_CHALLENGES.NSW, own, ownTally: createEmptyMatchShapeTally(), inFinale: true, trailing: true });
    return (wild === 40 && phys === 0 && fin === 60) || JSON.stringify([wild, phys, fin]);
  });
  check('mt33_finale_challenges', 'One high-stakes challenge per mainland region, unique, scored by difficulty, offered once', () => {
    const list = MATCH_SHAPE_MAINLAND.map(r => FINALE_CHALLENGES[r]);
    const st = { ...mk(), finale: { ...mk().finale, started: true } };
    const before = finaleChallengeFor(st, 'TAS', 'player'); const after = finaleChallengeFor(applyMatchShapePatch(st, { kind: 'attempt', actorId: 'player', region: 'TAS', challengeType: 'finale', difficulty: 4, finale: true, success: false }), 'TAS', 'player');
    return (list.every(c => c && c.difficulty === 4 && c.reward >= 3 && ALL_CHALLENGE_DIFFICULTIES[c.name] === 4) && new Set(list.map(c => c.name)).size === 8 && before !== null && after === null && finaleChallengeFor(mk(), 'TAS', 'player') === null) || 'finale challenges';
  });
  check('mt34_settings', 'Settings: OFF by default, tunable defaults, registered, match-scoped and indexed', () => {
    const keys = ['matchShapeEnabled', 'matchObjectiveWeight', 'comebackStrength', 'comebackFullGap', 'finalStretchPct'];
    const d = DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>;
    return (d.matchShapeEnabled === false && d.matchObjectiveWeight === 1 && d.comebackStrength === 1 && d.comebackFullGap === 0.5 && d.finalStretchPct === 20 && DEFAULT_GAME_SETTINGS.winCondition === 'money'
      && keys.every(k => SMART_CONTROLLABLE_SETTINGS_REGISTRY.some(s => s.key === k) && (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes(k) && SETTINGS_HUB_SECTION_INDEX.some(s => (s.fieldKeys as readonly string[]).includes(k)))) || 'settings wiring';
  });
  check('mt35_save_roundtrip', 'Match-shape state survives validateSaveDataCore; V9.5 saves load without it', () => {
    const f = JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData;
    (f.gameState as unknown as Record<string, unknown>).matchShape = JSON.parse(JSON.stringify(mk(21)));
    const v = validateSaveDataCore(f).gameState as unknown as Record<string, unknown>;
    const legacy = validateSaveDataCore(JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData).gameState as unknown as Record<string, unknown>;
    return (JSON.stringify(v.matchShape) === JSON.stringify(mk(21)) && legacy.matchShape === undefined) || 'save path';
  });
  check('mt36_loan_tick', 'Loan tick: no multiplier is exactly V9.5; a 0.5 multiplier halves the interest', () => {
    const st = { money: 1000, loans: [{ amount: 500, accrued: 0 }] };
    const v95 = applySimpleLoanTick(st); const one = applySimpleLoanTick(st, 1); const half = applySimpleLoanTick(st, 0.5);
    return (JSON.stringify(v95) === JSON.stringify(one) && v95.money === 875 && half.money === 938) || JSON.stringify([v95, half]);
  });
  check('mt37_hud_hidden', 'The HUD lists only the viewer side\'s objectives; the rival\'s stay hidden', () => {
    const st = mk(5);
    const contexts: Record<string, MatchObjectiveContext> = { player: buildMatchObjectiveContext(st, view(), { controllerByRegion: {}, investedBySideKey: {} }) };
    const hv = buildMatchShapeHudView({ state: st, viewerSide: 'player', metric: 'money', tuning, day: 3, turn: 4, viewerActorId: 'player', contextsByActor: contexts, actorNames: { player: 'You' } });
    const rivalIds = st.objectives.filter(o => o.side === 'opponent').map(o => o.objectiveId).filter(id => !st.objectives.some(o => o.side === 'player' && o.objectiveId === id));
    const text = JSON.stringify(hv.objectives);
    return (hv.objectives.length === 2 && hv.hiddenRivalCount === 2 && rivalIds.every(id => !text.includes(id))) || text;
  });
  check('mt38_reducer', 'gameStateReducer applies V96_MATCH_SHAPE_PATCH and leaves the rest of the state alone', () => {
    const s0 = { day: 4, money: 7, matchShape: undefined };
    const s1 = gameStateReducer(s0, { type: 'V96_MATCH_SHAPE_PATCH', payload: { kind: 'init', state: mk() } });
    const s2 = gameStateReducer(s1, { type: 'V96_MATCH_SHAPE_PATCH', payload: { kind: 'attempt', actorId: 'ai', region: 'NT', challengeType: 'wildlife', difficulty: 2, finale: false, success: true } });
    const ms = sanitizeMatchShapeState((s2 as { matchShape?: unknown }).matchShape);
    return (ms !== null && ms.tally.ai.wins === 1 && (s2 as { day: number }).day === 4 && (s2 as { money: number }).money === 7) || 'reducer';
  });
  check('mt39_modes', 'No match shape for solo, Grand Tour or scenario matches, or with the flag off', () =>
    (['single', 'grand_tour', 'scenario'].every(mode => createMatchShapeState({ mode, seed: 1, totalDays: 30, settings: ON, actors: soloActors, sideKeys: { player: 'player', opponent: 'ai' } }) === null)
      && createMatchShapeState({ mode: 'ai', seed: 1, totalDays: 30, settings: {}, actors: soloActors, sideKeys: { player: 'player', opponent: 'ai' } }) === null
      && createMatchShapeState({ mode: 'team_human_ai_vs_ai_ai', seed: 1, totalDays: 30, settings: ON, actors: teamActors, sideKeys: { player: 'team_player', opponent: 'team_opponent' } }) !== null) || 'mode gate');
  check('mt40_led_at_start', 'Stretch leader objective reads the standings recorded when the stretch began', () => {
    const st = { ...mk(), finale: { ...mk().finale, started: true, standingsAtStart: { player: 9000, opponent: 4000 } } };
    const p = evaluateMatchObjective('stretch_leader', buildMatchObjectiveContext(st, view(), { controllerByRegion: {}, investedBySideKey: {} }));
    const o = evaluateMatchObjective('stretch_leader', buildMatchObjectiveContext(st, { ...view(), id: 'ai', side: 'opponent' }, { controllerByRegion: {}, investedBySideKey: {} }));
    return (p.done && !o.done) || JSON.stringify([p, o]);
  });
  check('mt41_hud_finale', 'The HUD shows the Final Stretch, its national event and the days left once it starts', () => {
    const st = { ...mk(5), finale: { ...mk(5).finale, started: true, eventId: 'honours_list', startedOnDay: 25 } };
    const hv = buildMatchShapeHudView({ state: st, viewerSide: 'player', metric: 'money', tuning, day: 27, turn: 1, viewerActorId: 'player', contextsByActor: {}, actorNames: {} });
    const before = buildMatchShapeHudView({ state: mk(5), viewerSide: 'player', metric: 'money', tuning, day: 3, turn: 1, viewerActorId: 'player', contextsByActor: {}, actorNames: {} });
    return (hv.finale.active && hv.finale.daysLeft === 3 && hv.finale.event?.title === 'Australia Day Honours' && !before.finale.active && before.finale.startDay === 25 && before.finale.event === null) || JSON.stringify([hv.finale, before.finale]);
  });
  check('mt42_setting_clamp', 'Numeric match-shape settings clamp to range and fall back to defaults', () => {
    const r = [sanitizeMatchShapeSetting(9, 1, 0, 3), sanitizeMatchShapeSetting(-1, 1, 0, 2), sanitizeMatchShapeSetting('x', 0.5, 0.1, 0.95), sanitizeMatchShapeSetting(undefined, 20, 5, 50), sanitizeMatchShapeSetting(Number.NaN, undefined, 5, 50)];
    const s = sanitizeGameSettings({ matchObjectiveWeight: 99, finalStretchPct: 'bad' } as unknown as Partial<GameSettingsState>);
    return (JSON.stringify(r) === '[3,0,0.5,20,5]' && s.matchObjectiveWeight === 3 && s.finalStretchPct === 20 && s.matchShapeEnabled === false) || JSON.stringify([r, s.matchObjectiveWeight, s.finalStretchPct]);
  });
  return results;
}

