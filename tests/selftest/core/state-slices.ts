// <imports> written by `npm run imports`: do not edit this block
import { canonicalStateFromLiveRuntime, canonicalStateFromSave, computeTravelCostCore, type GameAction, reduceGameAction } from '../../../src/game/data/types';
import { createDefaultDiagnosticsSettings } from '../../../src/game/data/default-settings';
import { resetGlobalDeterministicCounters, setRngMasterSeed } from '../../../src/game/core/helpers';
import { type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { ExperienceLayerNav, PlayerControlStatusBar, type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { V9CohesionPlay, V9MatchHeader } from '../../../src/game/advice/cohesion';
import { GuidedWelcomeCard } from '../../../src/game/screens/guided-learning';
import { FeedbackStrip } from '../../../src/game/screens/feedback-and-polish';
import { createV95SaveFixture, v95WithIsolatedGlobals, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import { matchShapeHash } from '../../../src/game/rules/match-shape';
import {
  canonicalCloneBatchState, canonicalStateJson, createStableKit, KeyboardShortcutsHelpModal, makeSliceSetters, recordRender, reduceStateSlice,
  resetRenderStats, V96_RENDER_STATS, type V96SliceAction, type V96SliceLive, withCanonicalCloneBatch, withRenderCount,
} from '../../../src/game/core/state-slices';
// </imports>
export interface V96ScriptApi {
  createV95SaveFixture: () => unknown;
  validateSaveDataCore: (raw: never) => unknown;
  canonicalStateFromSave: (save: never) => unknown;
  reduceGameAction: (state: never, action: never, ctx?: never) => unknown;
  setRngMasterSeed: (seed: number, deterministic?: boolean) => void;
  resetGlobalDeterministicCounters: () => void;
}

export interface V96ScriptResult { hash: string; executed: number; projection: string; initialHash: string }

/** The scripted actions: a fixed mix of travel, work, trade, loans, deposits, cash transfers, challenges, crafting,
 *  equipment and turn ends by both actors (50 in all). Only V9.5-era action types and fields are involved. */
export const V96_FIFTY_ACTIONS: ReadonlyArray<{ type: string; actorId: string; parameters?: Record<string, unknown>; targetRegion?: string; item?: string; price?: number; investmentAmount?: number; targetActorId?: string }> = (() => {
  const regions = ['NSW', 'VIC', 'TAS', 'SA', 'WA', 'NT', 'QLD', 'ACT'];
  const out: Array<{ type: string; actorId: string; parameters?: Record<string, unknown>; targetRegion?: string; item?: string; price?: number; investmentAmount?: number; targetActorId?: string }> = [];
  for (let i = 0; i < 50; i++) {
    const actorId = i % 2 === 0 ? 'player' : 'ai';
    const r = regions[i % regions.length];
    switch (i % 10) {
      case 0: out.push({ type: 'travel', actorId, targetRegion: r, price: 200, parameters: { region: r, cost: 200 } }); break;
      case 1: out.push({ type: 'work', actorId, parameters: { region: r } }); break;
      case 2: out.push({ type: 'emergency_loan', actorId, parameters: { principal: 500, amount: 500 } }); break;
      case 3: out.push({ type: 'region_deposit', actorId, targetRegion: r, investmentAmount: 150, parameters: { region: r, amount: 150 } }); break;
      case 4: out.push({ type: 'challenge', actorId, price: 100, parameters: { challengeName: 'Surf at Bondi Beach', wager: 100, difficulty: 1, isWin: i % 4 === 0 } }); break;
      case 5: out.push({ type: 'give_cash', actorId, targetActorId: actorId === 'player' ? 'ai' : 'player', price: 50, parameters: { amount: 50, targetActorId: actorId === 'player' ? 'ai' : 'player' } }); break;
      case 6: out.push({ type: 'buy_market', actorId, item: 'Wool', price: 80, parameters: { resource: 'Wool', price: 80, quantity: 1 } }); break;
      case 7: out.push({ type: 'sell', actorId, item: 'Wool', price: 90, parameters: { resource: 'Wool', price: 90 } }); break;
      case 8: out.push({ type: 'repay_emergency_loan', actorId, parameters: {} }); break;
      default: out.push({ type: 'end_turn', actorId, parameters: {} });
    }
  }
  return out;
})();

export const v96StableStringify = (v: unknown): string => {
  if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
  if (Array.isArray(v)) return `[${v.map(v96StableStringify).join(',')}]`;
  const o = v as Record<string, unknown>;
  return `{${Object.keys(o).filter(k => o[k] !== undefined).sort().map(k => `${JSON.stringify(k)}:${v96StableStringify(o[k])}`).join(',')}}`;
};

/** The V9.5-era projection: per actor, the economy and position fields; plus deposits, day, turn and ID counters. */
export function v95EraProjection(state: unknown): string {
  const s = (state && typeof state === 'object' ? state : {}) as Record<string, unknown>;
  const actors = (s.actorsById && typeof s.actorsById === 'object' ? s.actorsById : {}) as Record<string, Record<string, unknown>>;
  const pick = (a: Record<string, unknown>) => ({
    money: a.money, currentRegion: a.currentRegion, visitedRegions: a.visitedRegions, inventory: a.inventory, debt: a.debt,
    loans: Array.isArray(a.loans) ? a.loans.map(l => { const r = (l || {}) as Record<string, unknown>; return { amount: r.amount, accrued: r.accrued, principal: r.principal }; }) : null,
    actionsUsedThisTurn: a.actionsUsedThisTurn, actionPoints: a.actionPoints, challengesCompleted: a.challengesCompleted, level: a.level, xp: a.xp, equipment: a.equipment
  });
  const gs = (s.gameState && typeof s.gameState === 'object' ? s.gameState : s) as Record<string, unknown>;
  return v96StableStringify({
    actors: Object.keys(actors).sort().map(id => [id, pick(actors[id] || {})]),
    deposits: gs.regionDeposits || s.regionDeposits || null, day: gs.day ?? s.day ?? null, turnCounter: gs.turnCounter ?? s.turnCounter ?? null,
    counters: s.counters || null
  });
}

export function runFiftyActionScript(api: V96ScriptApi): V96ScriptResult {
  api.setRngMasterSeed(4242, true);
  api.resetGlobalDeterministicCounters();
  const fixture = JSON.parse(JSON.stringify(api.createV95SaveFixture())) as never;
  let state = api.canonicalStateFromSave(api.validateSaveDataCore(fixture) as never);
  const initialHash = matchShapeHash(v95EraProjection(state)).toString(16);
  let executed = 0;
  V96_FIFTY_ACTIONS.forEach(action => {
    const res = api.reduceGameAction(state as never, { ...action } as never, { active: true, operation: action.type, actorId: action.actorId } as never) as { nextState?: unknown; success?: boolean; executed?: boolean } | null;
    if (res && res.nextState) { state = res.nextState; executed += 1; }
  });
  const projection = v95EraProjection(state);
  return { hash: matchShapeHash(projection).toString(16), executed, projection, initialHash };
}

/** Generated by tools/selftest/wp7-baseline.mjs from the untouched V9.5 file (same script, V9.5 exports). */
export const V95_FIFTY_ACTION_BASELINE = { hash: '61392998', executed: 50 } as const;

export function runV96PerformanceSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  type T3 = { a: number; b: string; c: number[] };
  const s0: T3 = { a: 1, b: 'x', c: [1] };
  const act = (key: keyof T3, payload: unknown, isFn = false, base: T3 = s0): V96SliceAction<T3> => ({ key, payload, isFn, base });
  const api: V96ScriptApi = { createV95SaveFixture, validateSaveDataCore, canonicalStateFromSave, reduceGameAction, setRngMasterSeed, resetGlobalDeterministicCounters };
  const memoTag = Symbol.for('react.memo');
  const isMemo = (c: unknown) => Boolean(c && typeof c === 'object' && (c as { $$typeof?: symbol }).$$typeof === memoTag);

  check('pf01_slice_set', 'A slice field update returns a new state with only that field changed', () => {
    const s1 = reduceStateSlice(s0, act('a', 2));
    return (s1 !== s0 && s1.a === 2 && s1.b === 'x' && s1.c === s0.c) || JSON.stringify(s1);
  });
  check('pf02_slice_same', 'Setting the current value keeps the same state object (useState bail-out)', () => reduceStateSlice(s0, act('b', 'x')) === s0 || 'new object');
  check('pf03_slice_fn', 'Functional updates read the state at their place in the queue', () => {
    const s1 = reduceStateSlice(s0, act('a', (p: number) => p + 1, true)); const s2 = reduceStateSlice(s1, act('a', (p: number) => p * 10, true, s0));
    return s2.a === 20 || String(s2.a);
  });
  check('pf04_slice_revert', 'A batch that ends where it began returns the rendered object itself', () => {
    const s1 = reduceStateSlice(s0, act('a', 5)); const s2 = reduceStateSlice(s1, act('a', 1, false, s0));
    return s2 === s0 || 'expected the base object';
  });
  check('pf05_slice_object_is', 'Equality follows Object.is (NaN is unchanged; 0 → −0 is a change)', () => {
    const n: T3 = { ...s0, a: Number.NaN };
    const sameNaN = reduceStateSlice(n, act('a', Number.NaN, false, n)) === n;
    const z: T3 = { ...s0, a: 0 };
    const negZero = reduceStateSlice(z, act('a', -0, false, z));
    return (sameNaN && negZero !== z && Object.is(negZero.a, -0)) || 'Object.is semantics';
  });
  const harness = () => {
    const live: V96SliceLive<T3> = { rendered: s0, pending: 0 };
    const sent: V96SliceAction<T3>[] = [];
    const setters = makeSliceSetters<T3>(['a', 'b', 'c'], live, a => sent.push(a));
    return { live, sent, setters };
  };
  check('pf06_eager_bailout', 'With nothing queued, an unchanged value dispatches nothing (no render scheduled)', () => {
    const h = harness(); h.setters.a(1); h.setters.b(p => p); return (h.sent.length === 0 && h.live.pending === 0) || `${h.sent.length} dispatched`;
  });
  check('pf07_eager_value', 'With nothing queued, a changed value is computed now and dispatched as a value', () => {
    const h = harness(); h.setters.a(p => p + 41);
    return (h.sent.length === 1 && h.sent[0].isFn === false && h.sent[0].payload === 42 && h.live.pending === 1) || JSON.stringify(h.sent);
  });
  check('pf08_queued_updater', 'While an update is queued, a functional update is queued unevaluated (as React does)', () => {
    const h = harness(); h.setters.a(5); let calls = 0; h.setters.a(p => { calls++; return p + 1; });
    return (h.sent.length === 2 && h.sent[1].isFn === true && calls === 0) || JSON.stringify(h.sent.map(x => x.isFn));
  });
  check('pf09_queue_order', 'Applying the dispatched queue in order gives the same result as sequential useState updates', () => {
    const h = harness(); h.setters.a(p => p + 1); h.setters.a(p => p * 3); h.setters.b('y'); h.setters.a(p => p - 1);
    const out = h.sent.reduce((st, a) => reduceStateSlice(st, a), s0);
    return (out.a === 5 && out.b === 'y') || JSON.stringify(out);
  });
  check('pf10_setter_keys', 'Setters exist for every field and only those', () => {
    const h = harness(); return (JSON.stringify(Object.keys(h.setters).sort()) === '["a","b","c"]' && Object.values(h.setters).every(f => typeof f === 'function')) || Object.keys(h.setters).join(',');
  });
  check('pf11_kit_fn', 'Stable kit: one function identity per key, always calling the latest closure', () => {
    const kit = createStableKit(); let seen = 0;
    const f1 = kit.fn('k', () => { seen = 1; }); const f2 = kit.fn('k', () => { seen = 2; }); f1();
    return (f1 === f2 && seen === 2) || `${f1 === f2} ${seen}`;
  });
  check('pf12_kit_value', 'Stable kit: values are re-made only when a dependency changes', () => {
    const kit = createStableKit(); let made = 0;
    const v1 = kit.value('v', [1, 'a'], () => ({ n: ++made })); const v2 = kit.value('v', [1, 'a'], () => ({ n: ++made })); const v3 = kit.value('v', [2, 'a'], () => ({ n: ++made }));
    return (v1 === v2 && v3 !== v1 && made === 2) || `${made}`;
  });
  check('pf13_kit_keys', 'Stable kit: different keys get different functions; handler objects keep identity and run the latest methods', () => {
    const kit = createStableKit(); let hit = '';
    const h1 = kit.handlers('h', { go: (x: string) => { hit = `a${x}`; } }); const h2 = kit.handlers('h', { go: (x: string) => { hit = `b${x}`; } }); h1.go('1');
    return (kit.fn('a', () => 1) !== kit.fn('b', () => 1) && h1 === h2 && hit === 'b1') || `${h1 === h2} ${hit}`;
  });
  const fixtureCanon = () => canonicalStateFromSave(validateSaveDataCore(JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData));
  check('pf14_json_outside', 'Outside a batch, canonicalStateJson is exactly JSON.stringify of the canonical projection', () => {
    const st = fixtureCanon(); return canonicalStateJson(st) === JSON.stringify(canonicalStateFromLiveRuntime(st)) || 'differs';
  });
  check('pf15_json_cached', 'Inside a batch the same state object is serialised once', () => {
    const st = fixtureCanon(); const before = canonicalCloneBatchState().hits;
    const [a, b] = withCanonicalCloneBatch(() => [canonicalStateJson(st), canonicalStateJson(st)]);
    return (a === b && canonicalCloneBatchState().hits === before + 1) || 'no reuse';
  });
  check('pf16_json_cleared', 'The cache is dropped when the batch closes', () => {
    const st = fixtureCanon(); withCanonicalCloneBatch(() => canonicalStateJson(st)); const misses = canonicalCloneBatchState().misses;
    withCanonicalCloneBatch(() => canonicalStateJson(st));
    return canonicalCloneBatchState().misses === misses + 1 || 'stale cache survived';
  });
  check('pf17_json_nested', 'Nested batches share one cache until the outermost closes', () => {
    const st = fixtureCanon(); const h0 = canonicalCloneBatchState().hits;
    withCanonicalCloneBatch(() => { canonicalStateJson(st); withCanonicalCloneBatch(() => canonicalStateJson(st)); canonicalStateJson(st); });
    return (canonicalCloneBatchState().hits === h0 + 2 && canonicalCloneBatchState().depth === 0) || `${canonicalCloneBatchState().hits - h0}`;
  });
  check('pf18_reducer_same_in_batch', 'reduceGameAction gives identical results with and without the clone cache', () => {
    const st = fixtureCanon();
    const action = { type: 'travel', actorId: 'player', targetRegion: 'VIC', price: 200, parameters: { region: 'VIC', cost: 200 } } as unknown as GameAction;
    const plain = v95WithIsolatedGlobals(() => { setRngMasterSeed(7, true); resetGlobalDeterministicCounters(); return v95EraProjection(reduceGameAction(st, action).nextState); });
    const batched = v95WithIsolatedGlobals(() => { setRngMasterSeed(7, true); resetGlobalDeterministicCounters(); return withCanonicalCloneBatch(() => { reduceGameAction(st, action); return v95EraProjection(reduceGameAction(st, action).nextState); }); });
    return plain === batched || 'differs';
  });
  const run = () => v95WithIsolatedGlobals(() => runFiftyActionScript(api));
  check('pf19_fifty_executed', 'The 50 scripted actions execute as many as in V9.5', () => { const r = run(); return r.executed === V95_FIFTY_ACTION_BASELINE.executed || `${r.executed} vs ${V95_FIFTY_ACTION_BASELINE.executed}`; });
  check('pf20_fifty_hash', 'After 50 scripted actions the V9.5-era state hash equals the V9.5 baseline', () => { const r = run(); return r.hash === V95_FIFTY_ACTION_BASELINE.hash || `${r.hash} vs ${V95_FIFTY_ACTION_BASELINE.hash}`; });
  check('pf21_fifty_repeatable', 'The scripted run is deterministic and actually changes the state', () => { const a = run(); const b = run(); return (a.hash === b.hash && a.hash !== a.initialHash) || `${a.hash} ${b.hash} ${a.initialHash}`; });
  check('pf22_fifty_batched', 'The scripted run is unchanged inside a clone-cache batch', () => v95WithIsolatedGlobals(() => withCanonicalCloneBatch(() => runFiftyActionScript(api))).hash === run().hash || 'batch changed the result');
  check('pf23_fifty_mix', 'The script has 50 actions from both actors across 10 action types', () =>
    (V96_FIFTY_ACTIONS.length === 50 && new Set(V96_FIFTY_ACTIONS.map(a => a.actorId)).size === 2 && new Set(V96_FIFTY_ACTIONS.map(a => a.type)).size === 10) || 'mix');
  check('pf24_projection_scope', 'The V9.5-era projection ignores V9.6-only state', () => {
    const st = fixtureCanon() as unknown as Record<string, unknown>;
    const plus = { ...st, matchShape: { version: 1 }, opponentDialogue: { history: [] }, contentState: { x: 1 } };
    return v95EraProjection(st) === v95EraProjection(plus) || 'projection picked up new fields';
  });
  check('pf25_render_stats', 'The render counter records only while enabled', () => {
    const was = V96_RENDER_STATS.enabled; const saved = V96_RENDER_STATS.byName;
    try {
      V96_RENDER_STATS.byName = {}; V96_RENDER_STATS.enabled = false; recordRender('T');
      const off = V96_RENDER_STATS.byName.T === undefined;
      V96_RENDER_STATS.enabled = true; recordRender('T'); recordRender('T'); recordRender('T', 4);
      const s = V96_RENDER_STATS.byName.T;
      return (off && s.renders === 2 && s.timed === 1 && s.lastMs === 4) || JSON.stringify(s);
    } finally { V96_RENDER_STATS.enabled = was; V96_RENDER_STATS.byName = saved; }
  });
  check('pf26_render_reset', 'Resetting the render counter clears it', () => {
    const saved = V96_RENDER_STATS.byName;
    try { V96_RENDER_STATS.byName = { X: { renders: 3, lastMs: 0, totalMs: 0, timed: 0 } }; resetRenderStats(); return Object.keys(V96_RENDER_STATS.byName).length === 0 || 'not cleared'; }
    finally { V96_RENDER_STATS.byName = saved; }
  });
  check('pf27_with_render_count', 'withRenderCount names the counted component', () => {
    const C = withRenderCount('Probe', () => null); return (typeof C === 'function' && C.displayName === 'Probe') || String(C.displayName);
  });
  check('pf28_memo_panels', 'HUD panels and the shortcuts modal are memoised module-level components', () =>
    ([ExperienceLayerNav, PlayerControlStatusBar, FeedbackStrip, GuidedWelcomeCard, KeyboardShortcutsHelpModal, V9MatchHeader, V9CohesionPlay] as unknown[]).every(isMemo) || 'not memoised');
  check('pf29_diagnostics_default_off', 'The diagnostics switch (render counter) stays off by default', () => createDefaultDiagnosticsSettings().enabled === false || 'on by default');
  check('pf30_travel_unchanged', 'Travel cost core is unchanged (V9.5 values)', () => {
    const r = [computeTravelCostCore({ from: 'NSW', to: 'VIC' }), computeTravelCostCore({ from: 'NSW', to: 'WA' }), computeTravelCostCore({ from: 'NSW', to: 'TAS' })];
    return JSON.stringify(r) === '[200,500,800]' || JSON.stringify(r);
  });
  check('pf31_slice_pure', 'The slice reducer never mutates its input', () => { const frozen = Object.freeze({ ...s0 }); reduceStateSlice(frozen, act('a', 9, false, frozen)); return frozen.a === 1 || 'mutated'; });
  check('pf32_json_non_object', 'canonicalStateJson handles a missing state like V9.5 did', () => withCanonicalCloneBatch(() => canonicalStateJson(null)) === JSON.stringify(canonicalStateFromLiveRuntime(null)) || 'differs');
  check('pf33_load_identical', 'Loading the same V9.5 save twice gives identical state (bar the two campaign clock stamps V9.5 also writes)', () => {
    const load = () => {
      const v = JSON.parse(JSON.stringify(validateSaveDataCore(JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData))) as Record<string, unknown>;
      const cs = v.campaignState as Record<string, unknown> | null | undefined;
      if (cs && typeof cs === 'object') { delete cs.startedAt; delete cs.lastSavedAt; }
      return JSON.stringify(v);
    };
    return load() === load() || 'load differs';
  });
  check('pf34_save_no_new_keys', 'With every V9.6 flag off a loaded V9.5 save gains no V9.6 runtime state', () => {
    const v = validateSaveDataCore(JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData).gameState as unknown as Record<string, unknown>;
    return (['matchShape', 'opponentDialogue'].every(k => v[k] === undefined)) || 'new keys present';
  });
  return results;
}

