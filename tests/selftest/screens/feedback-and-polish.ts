// <imports> written by `npm run imports`: do not edit this block
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { initialGameState } from '../../../src/game/rival/decision-systems';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import {
  applyFeedbackEvents, contractStateChip, currentDeltaFor, deriveFeedbackEvents, type FeelSnapshot, fmtDelta, fmtMoneyCompact, resolveUiMotionMode,
  selectVisibleFeedback, UI_FEEDBACK_LIMITS, UI_MOTION, UI_TONE, type UiFeedbackEvent, V94_STYLESHEET,
} from '../../../src/game/screens/feedback-and-polish';
// </imports>
export function createFeelSnapshotFixture(o: Partial<FeelSnapshot> = {}): FeelSnapshot {
  return {
    matchKey: 'ai|x|1', day: 5, turnKey: '5|9|player', humanTurn: true, controlOwner: 'you', cash: 20000, ap: 3, region: 'NSW', standingHere: 10, level: 2,
    focusId: 'obj_a', focusTitle: 'Protect NSW', focusDone: 2, focusTotal: 3, focusCompleted: false, strategyPhase: null,
    controllers: { NSW: null, VIC: 'rival', QLD: null, WA: null, SA: null, TAS: null, NT: null, ACT: null }, rivalRegion: 'VIC', rivalName: 'Riley',
    contracts: {}, projects: {}, crises: {}, momentum: {}, factionBands: {}, deals: {}, ...o
  };
}


export function runV94GameFeelPolishSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try { const out = fn(); results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') }); }
    catch (e) { results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) }); }
  };
  const J = (v: unknown) => JSON.stringify(v);
  const fx = createFeelSnapshotFixture;
  const kinds = (evs: UiFeedbackEvent[]) => evs.map(e => e.kind);
  const now = 1_000_000;

  check('v94_reduced_motion', 'Reduced Motion reuses the existing setting and disables movement/scaling globally (OS preference honoured when unset)', () => {
    const r = resolveUiMotionMode({ accessibilitySettings: { reduceMotion: true } }); const sys = resolveUiMotionMode({ accessibilitySettings: {} });
    const css = V94_STYLESHEET;
    return (r === 'reduced' && sys === 'system' && /\[data-motion="reduced"\] \*/.test(css) && /animation-iteration-count: 1 !important/.test(css) && /--tw-scale-x: 1/.test(css) && /prefers-reduced-motion: reduce/.test(css) && /\[data-motion="reduced"\] button:active \{ transform: none/.test(css)) || J({ r, sys });
  });
  check('v94_offline_bounded_css', 'Motion is self-contained and bounded: no remote assets/imports, a fixed set of keyframes, endless pulses capped', () => {
    const css = V94_STYLESHEET;
    const frames = (css.match(/@keyframes/g) || []).length;
    return (!/url\(|https?:|@import|@font-face/.test(css) && frames <= 8 && /\.animate-pulse \{ animation-iteration-count: 3 \}/.test(css) && !/animate-spin/.test(css)) || J({ frames });
  });
  check('v94_money_grouped', 'Contract completion is ONE grouped event; its reward is not repeated as a separate cash animation', () => {
    const prev = fx({ contracts: { c1: { status: 'active', title: 'Agricultural Logistics', reward: 35000, standing: 15, region: 'NSW' } } });
    const next = fx({ cash: 55000, standingHere: 25, contracts: { c1: { status: 'completed', title: 'Agricultural Logistics', reward: 35000, standing: 15, region: 'NSW' } } });
    const evs = deriveFeedbackEvents(prev, next, now);
    const done = evs.filter(e => e.kind === 'contract_completed');
    return (done.length === 1 && !evs.some(e => e.kind === 'cash_change' || e.kind === 'standing_change') && done[0].lines.some(l => l.includes('+$35K')) && done[0].lines.some(l => l.includes('+15 Standing')) && done[0].regions.includes('NSW')) || J(evs.map(e => [e.kind, e.lines]));
  });
  check('v94_money_delta', 'Visual cash delta matches the canonical delta exactly (sign + label, not color only)', () => {
    const evs = deriveFeedbackEvents(fx(), fx({ cash: 10000 }), now);
    const c = evs.find(e => e.kind === 'cash_change');
    return (Boolean(c) && c!.before === 20000 && c!.after === 10000 && c!.title === '−$10K' && c!.tone === 'negative' && UI_TONE[c!.tone].icon === '▼') || J(c);
  });
  check('v94_ap_delta', 'AP change emits once with before/after; spending the last action raises the End Turn cue (never auto-ends)', () => {
    const a = deriveFeedbackEvents(fx({ ap: 3 }), fx({ ap: 2 }), now);
    const b = deriveFeedbackEvents(fx({ ap: 1 }), fx({ ap: 0 }), now);
    const newTurn = deriveFeedbackEvents(fx({ ap: 0, turnKey: 'a' }), fx({ ap: 3, turnKey: 'b' }), now);
    return (a.filter(e => e.kind === 'ap_change').length === 1 && a[0].before === 3 && a[0].after === 2 && kinds(b).includes('ap_exhausted') && !kinds(newTurn).includes('ap_change')) || J({ a: kinds(a), b: kinds(b), n: kinds(newTurn) });
  });
  check('v94_region_control', 'Region control changes are immediately understandable (secured / lost / rival gained) and light the map', () => {
    const won = deriveFeedbackEvents(fx(), fx({ controllers: { ...fx().controllers, NSW: 'you' } }), now)[0];
    const lost = deriveFeedbackEvents(fx({ controllers: { ...fx().controllers, NSW: 'you' } }), fx(), now)[0];
    const riv = deriveFeedbackEvents(fx(), fx({ controllers: { ...fx().controllers, QLD: 'rival' } }), now)[0];
    return (won.kind === 'region_control_changed' && won.importance === 'major' && won.lines[0] === 'Neutral → You' && lost.importance === 'critical' && riv.title.includes('Riley') && riv.regions[0] === 'QLD') || J([won, lost, riv].map(e => [e?.importance, e?.title]));
  });
  check('v94_travel', 'Travel feedback connects origin → destination; canonical location changes exactly once', () => {
    const evs = deriveFeedbackEvents(fx({ region: 'NSW' }), fx({ region: 'VIC' }), now);
    const t = evs.filter(e => e.kind === 'travel_arrival');
    return (t.length === 1 && t[0].regions.includes('NSW') && t[0].regions.includes('VIC') && t[0].title === 'Arrived in Victoria') || J(evs);
  });
  check('v94_objective_complete', 'Completing the Current Focus shows ✓ completion and names the next focus; progress shows x / y → x / y', () => {
    const done = deriveFeedbackEvents(fx({ focusDone: 2, focusTotal: 3 }), fx({ focusId: 'obj_b', focusTitle: 'Reach $15K', focusDone: 0, focusTotal: 1 }), now).find(e => e.kind === 'objective_completed');
    const prog = deriveFeedbackEvents(fx({ focusDone: 1 }), fx({ focusDone: 2 }), now).find(e => e.kind === 'objective_progress');
    return (Boolean(done) && done!.title === '✓ Protect NSW' && done!.lines.includes('Next focus: Reach $15K') && Boolean(prog) && prog!.lines[0] === '1 / 3 → 2 / 3') || J({ done, prog });
  });
  check('v94_infra_crisis', 'Infrastructure completion and crisis resolution are clear, grouped completions', () => {
    const inf = deriveFeedbackEvents(fx({ projects: { p: { status: 'under_construction', title: 'Rail Hub', region: 'QLD' } } }), fx({ projects: { p: { status: 'active', title: 'Rail Hub', region: 'QLD' } } }), now);
    const cr = deriveFeedbackEvents(fx({ crises: { k: { status: 'active', title: 'Cyclone', stage: 'Landfall', regions: ['QLD'] } } }), fx({ crises: { k: { status: 'resolved', title: 'Cyclone', stage: 'Landfall', regions: ['QLD'] } } }), now);
    return (inf[0]?.kind === 'infrastructure_completed' && inf[0].regions[0] === 'QLD' && cr[0]?.kind === 'crisis_resolved' && cr[0].lines.includes('Critical → Resolved')) || J({ inf: kinds(inf), cr: kinds(cr) });
  });
  check('v94_turn_control', 'Turn start, AI turn and Co-Pilot control changes each get a clear transition (authority untouched)', () => {
    const start = deriveFeedbackEvents(fx({ humanTurn: false, controlOwner: 'rival' }), fx(), now);
    const ai = deriveFeedbackEvents(fx(), fx({ humanTurn: false, controlOwner: 'rival' }), now);
    const cp = deriveFeedbackEvents(fx(), fx({ controlOwner: 'copilot' }), now);
    return (start.some(e => e.kind === 'turn_start' && e.title === 'YOUR TURN' && e.lines.includes('Day 5')) && ai.some(e => e.kind === 'ai_turn' && e.title === "RILEY'S TURN") && cp.some(e => e.kind === 'control_changed' && e.title === 'CO-PILOT CONTROLLING')) || J({ s: kinds(start), a: kinds(ai), c: kinds(cp) });
  });
  check('v94_diplomacy_faction', 'Agreement activation and faction band shifts are visible; tiny internal adjustments are not', () => {
    const d = deriveFeedbackEvents(fx({ deals: { d1: { status: 'accepted', title: 'NSW pact' } } }), fx({ deals: { d1: { status: 'active', title: 'NSW pact' } } }), now)[0];
    const f = deriveFeedbackEvents(fx({ factionBands: { qld_port_authority: 'neutral' } }), fx({ factionBands: { qld_port_authority: 'positive' } }), now)[0];
    const same = deriveFeedbackEvents(fx({ factionBands: { qld_port_authority: 'neutral' } }), fx({ factionBands: { qld_port_authority: 'neutral' } }), now);
    return (d?.title === '✓ AGREEMENT ACTIVE' && d.importance === 'major' && f?.kind === 'relationship_shift' && same.length === 0) || J({ d, f });
  });
  check('v94_rapid_bounded', 'Rapid actions: the queue stays bounded and only the newest value of a subject survives (no stale deltas)', () => {
    let q: UiFeedbackEvent[] = []; let cash = 20000;
    for (let k = 0; k < 20; k++) { const prev = fx({ cash }); cash -= 500; q = applyFeedbackEvents(q, deriveFeedbackEvents(prev, fx({ cash }), now + k), now + k).queue; }
    const cashEvs = q.filter(e => e.subject === 'cash');
    const live = currentDeltaFor(q, 'cash', cash, now + 30); const stale = currentDeltaFor(q, 'cash', cash + 500, now + 30);
    return (q.length <= UI_FEEDBACK_LIMITS.queue && cashEvs.length === 1 && cashEvs[0].after === cash && Boolean(live) && stale === null) || J({ len: q.length, cash: cashEvs.length });
  });
  check('v94_attention_budget', 'Attention budget: at most one major emphasis and three minor chips at once', () => {
    const many = [
      ...deriveFeedbackEvents(fx(), fx({ controllers: { ...fx().controllers, NSW: 'you', QLD: 'rival', WA: 'rival' }, region: 'VIC', rivalRegion: 'SA', focusDone: 3 }), now),
      ...deriveFeedbackEvents(fx({ projects: { p: { status: 'under_construction', title: 'X', region: 'SA' } } }), fx({ projects: { p: { status: 'active', title: 'X', region: 'SA' } } }), now)
    ];
    const q = applyFeedbackEvents([], many, now).queue; const v = selectVisibleFeedback(q, now);
    return (Boolean(v.major) && v.minor.length <= UI_FEEDBACK_LIMITS.visibleMinor && q.length <= UI_FEEDBACK_LIMITS.queue) || J({ n: many.length, minor: v.minor.length });
  });
  check('v94_expiry', 'Temporary emphasis always expires (no permanent glow)', () => {
    const q = applyFeedbackEvents([], deriveFeedbackEvents(fx(), fx({ controllers: { ...fx().controllers, NSW: 'you' } }), now), now).queue;
    const later = applyFeedbackEvents(q, [], now + UI_MOTION.emphasisMs.critical + 1).queue;
    return (q.length > 0 && later.length === 0 && q.every(e => Number.isFinite(e.expiresAt))) || J(later);
  });
  check('v94_no_phantoms', 'No feedback across a match boundary, on load (no previous snapshot) or when a replay rewinds', () => {
    const a = deriveFeedbackEvents(null, fx(), now);
    const b = deriveFeedbackEvents(fx({ matchKey: 'old' }), fx({ cash: 1 }), now);
    const c = deriveFeedbackEvents(fx({ day: 9 }), fx({ day: 3, cash: 1 }), now);
    return (a.length === 0 && b.length === 0 && c.length === 0) || J({ a: a.length, b: b.length, c: c.length });
  });
  check('v94_deterministic', 'Same canonical change → same presentation (no randomness; gameplay state untouched)', () => {
    const prev = fx(); const next = fx({ cash: 5000, region: 'QLD', ap: 2 });
    const before = J(prev) + J(next);
    const a = deriveFeedbackEvents(prev, next, now).map(e => [e.kind, e.title, e.lines]);
    const b = deriveFeedbackEvents(prev, next, now).map(e => [e.kind, e.title, e.lines]);
    const src = [deriveFeedbackEvents, applyFeedbackEvents, selectVisibleFeedback].map(String).join('');
    return (J(a) === J(b) && J(prev) + J(next) === before && !/Math\.random|drawGameplayRandom/.test(src)) || 'nondeterministic';
  });
  check('v94_not_persisted', 'Ephemeral animation state is never persisted (not in game state, settings or saves)', () => {
    const settingsKeys = Object.keys(DEFAULT_GAME_SETTINGS).filter(k => /v94|uiFeedback|motionDebug/i.test(k));
    const stateKeys = Object.keys(initialGameState).filter(k => /v94|uiFeedback/i.test(k));
    return (settingsKeys.length === 0 && stateKeys.length === 0) || J({ settingsKeys, stateKeys });
  });
  check('v94_formatting', 'Number formatting is consistent: $950 · $1.2K · $15K · $1.2M, signed deltas always carry + or −', () => {
    const f = [fmtMoneyCompact(950), fmtMoneyCompact(1200), fmtMoneyCompact(15000), fmtMoneyCompact(1_200_000), fmtDelta(35000), fmtDelta(-3000), fmtDelta(-1, 'actions'), fmtDelta(15, 'standing')];
    return J(f) === J(['$950', '$1.2K', '$15K', '$1.2M', '+$35K', '−$3K', '−1 Action', '+15 Standing']) || J(f);
  });
  check('v94_contract_states', 'Contract states are visually distinct with icon + label (available / active / expiring / completed / failed)', () => {
    const labels = [{ status: 'available' }, { status: 'active', turnsRemaining: 5 }, { status: 'active', turnsRemaining: 2 }, { status: 'active', turnsRemaining: 1 }, { status: 'completed' }, { status: 'failed' }].map(c => contractStateChip(c));
    return (new Set(labels.map(l => l.label)).size === 6 && labels.every(l => l.icon && l.label) && labels[3].label === '1 turn left') || J(labels);
  });
  check('v94_theme_tones', 'Feedback semantics pair colour with an icon and a label in every tone (theme-safe)', () => {
    return (Object.values(UI_TONE).every(t => t.icon && t.cls) && Object.keys(UI_TONE).length === 8) || 'missing tone channel';
  });
  check('v94_perf', 'Deriving feedback is cheap (bounded snapshot diff, < 2ms per change)', () => {
    const big = fx({ contracts: Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`c${i}`, { status: 'active', title: `C${i}`, reward: 100, standing: 1, region: 'NSW' }])), projects: Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`p${i}`, { status: 'unlocked', title: `P${i}`, region: 'QLD' }])) });
    const t0 = Date.now(); for (let k = 0; k < 200; k++) deriveFeedbackEvents(big, { ...big, cash: big.cash + k }, now); const ms = (Date.now() - t0) / 200;
    return ms < 2 || `${ms}ms`;
  });
  return results;
}

