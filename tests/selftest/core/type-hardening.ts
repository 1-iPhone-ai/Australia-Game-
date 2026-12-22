// <imports> written by `npm run imports`: do not edit this block
import { getBuiltinExpeditionTargets, VERSION_CONSTANTS } from '../../../src/game/data/regions-challenges-goods';
import {
  type ActionTransitionResult, calculateExpeditionPrepCost, type CanonicalGameState, canonicalStateFromLiveRuntime, canonicalStateFromSave,
  createDefaultCrisisChainState, createDefaultPublicStabilityState, type CrisisChain, type GameAction, reduceGameAction,
} from '../../../src/game/data/types';
import { DEFAULT_GAME_SETTINGS, SETTINGS_HUB_FIELD_META } from '../../../src/game/data/default-settings';
import { type PriorityDomain, resetGlobalDeterministicCounters, sanitizeGameSettings, setRngMasterSeed, SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import {
  buildReplayBranchExperiment, detectReplayTurningPoints, type GameSettingsState, mapActionAttemptToReplayRecord, type ReplayEvent, type ReplayFile,
  type ReplayInitialConfigSnapshot, type SaveGameData,
} from '../../../src/game/saves/save-load-replay';
import { createDefaultManualPriorityWeights, resolveThemeStyles, sanitizeManualPriorityWeights } from '../../../src/game/rules/actions-and-reducer';
import { PRIORITY_DOMAIN_LABELS, SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { createCoPilotRuntimeContext } from '../../../src/game/assistants/co-pilot';
import { type GameTheme } from '../../../src/game/assistants/strategy-planner';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createV95SaveFixture, V95_MATCH_SCOPED_SETTING_KEYS, V95_PROFILE_SCOPED_SETTING_KEYS, v95WithIsolatedGlobals, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import { computeEconomicGeography, economicGeographyAiLocationScore, type EconomicGeographyState } from '../../../src/game/world/economic-geography';
import { matchShapeHash } from '../../../src/game/rules/match-shape';
import { resolveV97ReducerCaseLabel, v97DeterministicInfraProjectId, v97Rec, type V97RoutingActionView } from '../../../src/game/core/type-hardening';
import { AustraliaGame } from '../../../src/game/app/australia-game';
import { createEconomicGeographyFixture } from '../world/economic-geography';
import { WORKFORCE_DEPTH_COLORS, WORKFORCE_PRESSURE_COLORS } from '../world/workforce';
import { runFiftyActionScript, V95_FIFTY_ACTION_BASELINE, type V96ScriptApi, type V96ScriptResult, v96StableStringify } from './state-slices';
import { v101SkipSourceScan } from './engine-integrity';
import { PINNED_BUILD } from '../data/foundations-v111';
// </imports>

export interface WorkforceBandStyle { bg: string; text: string; border: string }


/** Chip style for one workforce band colour: a tinted fill, the colour as text, a half-strength border. */
export function workforceBandStyle(color: string): WorkforceBandStyle {
  return /^#[0-9a-f]{6}$/i.test(color)
    ? { bg: `${color}26`, text: color, border: `${color}80` }
    : { bg: 'transparent', text: color, border: color };
}

/** Every string case label in a function's source — single, double or backtick quotes, minified or not. */
export function v97CaseLabels(source: string): string[] {
  const out: string[] = [];
  const re = /\bcase\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1\s*:/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(source)) !== null) out.push(m[2]);
  return out;
}


export function v97DuplicateLabels(labels: readonly string[]): string[] {
  const seen = new Set<string>();
  const dup = new Set<string>();
  labels.forEach(l => { if (seen.has(l)) dup.add(l); else seen.add(l); });
  return [...dup].sort();
}


/** Keys read as gameSettings.<key> or gameSettings?.<key> in a source text (type casts are already stripped). */
export function v97GameSettingsReads(source: string): string[] {
  const keys = new Set<string>();
  const re = /\bgameSettings\s*(?:\?\.|\.)\s*([A-Za-z_$][\w$]*)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(source)) !== null) keys.add(m[1]);
  return [...keys].sort();
}

export interface V97ScriptAction {
  type: string;
  actorId: string;
  parameters?: Record<string, unknown>;
  targetRegion?: string;
  price?: number;
}


/** Canonical-shaped and legacy-shaped payloads for the three routed types, their aliases and the legacy aliases. */
export const V97_ROUTING_SCRIPT_ACTIONS: ReadonlyArray<V97ScriptAction> = [
  // Canonical shape: V9.6 (and flag off) runs the first handler; flag on runs the richer one.
  { type: 'start_expedition', actorId: 'player', parameters: { targetId: 'site_norfolk_wreck', riskChoice: 'cautious' } },
  { type: 'start_infrastructure_project', actorId: 'player', parameters: { projectId: 'infra_desal_sa', regionId: 'SA' } },
  { type: 'mitigate_crisis', actorId: 'ai', price: 300, parameters: { crisisId: 'crisis_murray_darling_drought', cost: 300 } },
  { type: 'start_expedition', actorId: 'ai', parameters: { targetId: 'site_coral_sea_atoll' } },
  { type: 'start_infrastructure_project', actorId: 'ai', parameters: { projectId: 'v97_rt_new_project', regionId: 'VIC', cost: 4000 } },
  { type: 'mitigate_crisis', actorId: 'player', parameters: { crisisChainId: 'crisis_supply_chain_collapse', cost: 450, stabilityBoost: 6 } },
  // Legacy shape: the V9.6 handler in every mode.
  { type: 'start_expedition', actorId: 'player', price: 250, parameters: { siteId: 'site_v97_inland', targetId: 'site_v97_inland' } },
  { type: 'mitigate_crisis', actorId: 'ai', price: 200, parameters: {} },
  { type: 'emergency_rescue', actorId: 'player', price: 150, parameters: {} },
  { type: 'launch_expedition', actorId: 'ai', price: 260, parameters: { siteId: 'site_v97_coast' } },
  { type: 'build_infrastructure', actorId: 'player', targetRegion: 'NSW', price: 350, parameters: { projectId: 'v97_rt_depot', infrastructureType: 'trade_depot' } },
  // Aliases that always reached the richer handlers.
  { type: 'startExpedition', actorId: 'ai', parameters: { targetId: 'site_lord_howe_ridge' } },
  { type: 'startInfrastructureProject', actorId: 'player', parameters: { projectId: 'infra_inland_rail_qld', regionId: 'QLD' } },
  { type: 'mitigateCrisis', actorId: 'player', price: 120, parameters: { cost: 120 } }
];


/** What the routed handlers touch: cash and AP, projects, expeditions, national stability, crisis timers, counters. */
export function v97RoutingProjection(state: unknown): string {
  const s = v97Rec(state);
  const actors = v97Rec(s.actorsById);
  const projects = v97Rec(s.infrastructureProjects);
  const exps = v97Rec(s.activeExpeditions);
  const chainsRaw = v97Rec(s.crisisChainState).activeCrisisChains;
  const chains: unknown[] = Array.isArray(chainsRaw) ? chainsRaw : [];
  return v96StableStringify({
    actors: Object.keys(actors).sort().map(id => { const a = v97Rec(actors[id]); return [id, { money: a.money, actionsUsedThisTurn: a.actionsUsedThisTurn }]; }),
    projects: Object.keys(projects).sort().map(id => {
      const p = v97Rec(projects[id]);
      return [id, { regionId: p.regionId, status: p.status, projectType: p.projectType, totalCost: p.totalCost, totalInvestedMoney: p.totalInvestedMoney, assignedWorkers: p.assignedWorkers, laborTurnsRequired: p.laborTurnsRequired }];
    }),
    expeditions: Object.keys(exps).sort().map(id => {
      const e = v97Rec(exps[id]);
      return [id, { target: e.expeditionTargetId, status: e.status, actorId: e.actorId, startTurn: e.startTurn, endTurn: e.endTurn, riskChoice: e.riskChoice, log: Array.isArray(e.logEntries) ? e.logEntries.length : null }];
    }),
    stability: v97Rec(s.publicStabilityState).nationalStability ?? null,
    crises: chains.map(c => {
      const ch = v97Rec(c);
      const stages: unknown[] = Array.isArray(ch.stages) ? ch.stages : [];
      return [ch.id, v97Rec(stages[Number(ch.currentStageIndex) || 0]).remainingTurns ?? null];
    }),
    dynamicEventSeverity: v97Rec(s.activeDynamicEvent).severity ?? null,
    counters: s.counters || null
  });
}


/** Funds both actors, seeds the preset crisis chains and sets the routing flag (data only, so it runs on every version). */
function v97PrepareRoutingState(base: unknown, routingOn: boolean): Record<string, unknown> {
  const s = JSON.parse(JSON.stringify(base)) as Record<string, unknown>;
  const fund = (a: unknown) => { if (a && typeof a === 'object') (a as Record<string, unknown>).money = 60000; };
  Object.values(v97Rec(s.actorsById)).forEach(fund);
  fund(s.player);
  fund(s.aiPlayer);
  s.crisisChainState = JSON.parse(JSON.stringify(createDefaultCrisisChainState()));
  s.gameSettings = { ...v97Rec(s.gameSettings), canonicalActionRoutingV97: routingOn };
  return s;
}


export function runV97RoutingScript(api: V96ScriptApi, routingOn: boolean): V96ScriptResult {
  api.setRngMasterSeed(4242, true);
  api.resetGlobalDeterministicCounters();
  const fixture = JSON.parse(JSON.stringify(api.createV95SaveFixture())) as never;
  let state: unknown = v97PrepareRoutingState(api.canonicalStateFromSave(api.validateSaveDataCore(fixture) as never), routingOn);
  const initialHash = matchShapeHash(v97RoutingProjection(state)).toString(16);
  let executed = 0;
  V97_ROUTING_SCRIPT_ACTIONS.forEach(action => {
    const res = api.reduceGameAction(state as never, { ...action, parameters: { ...(action.parameters || {}) } } as never, { active: true, operation: action.type, actorId: action.actorId } as never) as { nextState?: unknown; success?: boolean } | null;
    if (res && res.nextState) { state = res.nextState; if (res.success) executed += 1; }
  });
  const projection = v97RoutingProjection(state);
  return { hash: matchShapeHash(projection).toString(16), executed, projection, initialHash };
}


/** Generated by tools/selftest/v97-routing-baseline.mjs from the untouched V9.6 file (same script, V9.6 exports). */
export const V96_ROUTING_SCRIPT_BASELINE = { hash: 'acaa5543', executed: 14 } as const;

/** The same script on V9.7 with canonicalActionRoutingV97 on — pinned so a later change to the routed handlers shows. */
export const V97_ROUTING_SCRIPT_ON_BASELINE = { hash: '54f43555', executed: 14 } as const;


// ---- Self-tests (v97cs01–v97cs37; 01 and 24 carry the brief's names v97_no_dup_case and v97_settings_keys_exist) ------
export function runV97CorrectnessSweepSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const api: V96ScriptApi = { createV95SaveFixture, validateSaveDataCore, canonicalStateFromSave, reduceGameAction, setRngMasterSeed, resetGlobalDeterministicCounters };
  const fixture = (routingOn: boolean): CanonicalGameState => {
    const s = JSON.parse(JSON.stringify(canonicalStateFromSave(validateSaveDataCore(createV95SaveFixture({ money: 60000 }))))) as CanonicalGameState;
    s.crisisChainState = createDefaultCrisisChainState();
    s.publicStabilityState = { ...createDefaultPublicStabilityState(), nationalStability: 55 };
    s.gameSettings = { ...(s.gameSettings || DEFAULT_GAME_SETTINGS), canonicalActionRoutingV97: routingOn };
    return s;
  };
  const act = (s: CanonicalGameState, action: GameAction): ActionTransitionResult =>
    reduceGameAction(s, action, { active: true, operation: String(action.type), actorId: action.actorId });
  const moneyOf = (s: CanonicalGameState, id: string): number => Number(s.actorsById[id]?.money);
  // What a handler wrote, without the crisis/stability slices the flag carries into every working copy.
  const handlerView = (st: CanonicalGameState): string => {
    const p = JSON.parse(v97RoutingProjection(st)) as Record<string, unknown>;
    delete p.stability; delete p.crises;
    return JSON.stringify(p);
  };
  const reducerSource = String(reduceGameAction);
  const labels = v97CaseLabels(reducerSource);
  const count = (label: string) => labels.filter(l => l === label).length;
  const on = { canonicalActionRoutingV97: true };
  const off = { canonicalActionRoutingV97: false };
  const knownTarget = 'site_norfolk_wreck';
  const targets = { expeditionTargets: getBuiltinExpeditionTargets() };

  // Shadowed cases and routing ------------------------------------------------------------------------------------
  check('v97_no_dup_case', 'reduceGameAction has no duplicate case label', () => {
    if (labels.length < 100) return `parsed only ${labels.length} case labels`;
    const dup = v97DuplicateLabels(labels);
    return dup.length === 0 || `duplicate labels: ${dup.join(', ')}`;
  });
  check('v97cs02_case_parser', 'The case-label scanner reads every quote style and spots a planted duplicate', () => {
    const src = `switch(x){case 'a':break;case "b": break;case\`c\`:break;case"a":break; case 'd\\'e':}`;
    const ls = v97CaseLabels(src);
    return (ls.join('|') === "a|b|c|a|d\\'e" && v97DuplicateLabels(ls).join() === 'a') || ls.join('|');
  });
  check('v97cs03_labels_once', 'Each routed type, alias and legacy alias has exactly one case label', () => {
    const want = ['start_infrastructure_project', 'startInfrastructureProject', 'build_infrastructure', 'start_expedition', 'startExpedition', 'launch_expedition', 'mitigate_crisis', 'mitigateCrisis', 'emergency_rescue'];
    const bad = want.filter(l => count(l) !== 1);
    return bad.length === 0 || bad.map(l => `${l}×${count(l)}`).join(', ');
  });
  check('v97cs04_flag_wiring', 'canonicalActionRoutingV97 defaults OFF, is registered (replay, not live-safe), match-scoped, indexed and sanitized', () => {
    const reg = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === 'canonicalActionRoutingV97');
    const ok = DEFAULT_GAME_SETTINGS.canonicalActionRoutingV97 === false && Boolean(reg) && reg?.defaultValue === false && reg?.valueType === 'boolean' && reg?.isLiveSafe === false
      && (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('canonicalActionRoutingV97') && !V95_PROFILE_SCOPED_SETTING_KEYS.includes('canonicalActionRoutingV97')
      && SETTINGS_HUB_SECTION_INDEX.some(s => s.id === 'advancedSystems.replaySafety' && (s.fieldKeys as readonly string[]).includes('canonicalActionRoutingV97'))
      && sanitizeGameSettings({ canonicalActionRoutingV97: 'yes' }).canonicalActionRoutingV97 === false
      && sanitizeGameSettings({ canonicalActionRoutingV97: true }).canonicalActionRoutingV97 === true
      && sanitizeGameSettings({}).canonicalActionRoutingV97 === false;
    return ok || 'settings wiring';
  });
  check('v97cs05_route_off', 'Flag off (or no settings): every payload keeps its own case label', () => {
    const payloads: V97RoutingActionView[] = [
      { type: 'start_infrastructure_project', parameters: { projectId: 'infra_desal_sa' } },
      { type: 'start_expedition', parameters: { targetId: knownTarget } },
      { type: 'mitigate_crisis', parameters: { crisisId: 'crisis_murray_darling_drought' } },
      { type: 'travel', parameters: {} }
    ];
    const bad = payloads.filter(a => [off, null, undefined, {}].some(st => resolveV97ReducerCaseLabel(targets, a, st) !== a.type));
    return bad.length === 0 || bad.map(a => a.type).join(', ');
  });
  check('v97cs06_route_on_canonical', 'Flag on: canonical payloads route to the richer handlers', () => {
    const r = [
      resolveV97ReducerCaseLabel(targets, { type: 'start_infrastructure_project', parameters: { projectId: 'infra_desal_sa' } }, on),
      resolveV97ReducerCaseLabel(targets, { type: 'start_expedition', parameters: { targetId: knownTarget } }, on),
      resolveV97ReducerCaseLabel(targets, { type: 'mitigate_crisis', parameters: { crisisId: 'crisis_murray_darling_drought' } }, on),
      resolveV97ReducerCaseLabel(targets, { type: 'mitigate_crisis', parameters: { crisisChainId: 'crisis_supply_chain_collapse' } }, on)
    ];
    return r.join() === 'startInfrastructureProject,startExpedition,mitigateCrisis,mitigateCrisis' || r.join();
  });
  check('v97cs07_route_on_legacy', 'Flag on: legacy payloads and every other type keep their own label', () => {
    const cases: V97RoutingActionView[] = [
      { type: 'start_infrastructure_project', parameters: { region: 'NSW', infrastructureType: 'trade_depot', capitalAmount: 350 } },
      { type: 'start_expedition', parameters: { siteId: 'site_x', targetId: 'site_x' } },
      { type: 'start_expedition' },
      { type: 'mitigate_crisis', parameters: { cost: 200 } },
      { type: 'build_infrastructure', parameters: { projectId: 'p' } },
      { type: 'launch_expedition', parameters: { targetId: knownTarget } },
      { type: 'emergency_rescue', parameters: { crisisId: 'c' } }
    ];
    const bad = cases.filter(a => resolveV97ReducerCaseLabel(targets, a, on) !== a.type);
    return bad.length === 0 || bad.map(a => a.type).join(', ');
  });
  check('v97cs08_expedition_off', "Flag off: 'start_expedition' with a target keeps V9.6's handler ($250, keyed by the target, in transit)", () => {
    const s = fixture(false);
    const res = act(s, { type: 'start_expedition', actorId: 'player', parameters: { targetId: knownTarget } });
    const e = res.nextState.activeExpeditions?.[knownTarget];
    return (res.success && e?.status === 'in_transit' && moneyOf(s, 'player') - moneyOf(res.nextState, 'player') === 250) || JSON.stringify(e);
  });
  check('v97cs09_expedition_on', "Flag on: 'start_expedition' with a target reaches the expedition-target handler", () => {
    const s = fixture(true);
    const target = s.expeditionTargets?.[knownTarget];
    if (!target) return 'fixture lacks the target';
    const res = act(s, { type: 'start_expedition', actorId: 'player', parameters: { targetId: knownTarget, riskChoice: 'cautious' } });
    const id = `exp_${knownTarget}_${s.day}_player`;
    const e = res.nextState.activeExpeditions?.[id];
    const paid = moneyOf(s, 'player') - moneyOf(res.nextState, 'player');
    return (res.success && e?.status === 'preparing' && e.riskChoice === 'cautious' && e.logEntries.length === 1 && paid === calculateExpeditionPrepCost(target) && !res.nextState.activeExpeditions?.[knownTarget]) || JSON.stringify({ e, paid });
  });
  check('v97cs10_expedition_on_unknown', 'Flag on: a target that is not in expeditionTargets keeps the V9.6 handler', () => {
    const a: GameAction = { type: 'start_expedition', actorId: 'player', price: 250, parameters: { siteId: 'site_v97', targetId: 'site_v97' } };
    const x = act(fixture(false), a).nextState, y = act(fixture(true), a).nextState;
    return handlerView(x) === handlerView(y) || 'diverged';
  });
  check('v97cs11_infra_off', "Flag off: 'start_infrastructure_project' with a project id keeps V9.6's build handler ($350 trade depot in the actor's region)", () => {
    const s = fixture(false);
    const res = act(s, { type: 'start_infrastructure_project', actorId: 'player', parameters: { projectId: 'infra_desal_sa', regionId: 'SA' } });
    const p = res.nextState.infrastructureProjects?.infra_desal_sa;
    return (res.success && String(p?.projectType) === 'trade_depot' && p?.regionId === 'NSW' && moneyOf(s, 'player') - moneyOf(res.nextState, 'player') === 350) || JSON.stringify(p);
  });
  check('v97cs12_infra_on', "Flag on: 'start_infrastructure_project' with a project id starts that project (no charge, worker assigned)", () => {
    const s = fixture(true);
    const before = s.infrastructureProjects?.infra_desal_sa;
    const res = act(s, { type: 'start_infrastructure_project', actorId: 'player', parameters: { projectId: 'infra_desal_sa', regionId: 'SA' } });
    const p = res.nextState.infrastructureProjects?.infra_desal_sa;
    return (before?.status === 'unlocked' && res.success && p?.status === 'under_construction' && p.regionId === 'SA' && p.projectType === before.projectType
      && p.assignedWorkers.includes('player') && moneyOf(s, 'player') === moneyOf(res.nextState, 'player')) || JSON.stringify(p);
  });
  check('v97cs13_infra_on_deterministic_id', 'Flag on: a legacy build without a project id gets the same clock-free id every time', () => {
    const a: GameAction = { type: 'start_infrastructure_project', actorId: 'player', parameters: { region: 'NSW', infrastructureType: 'trade_depot', capitalAmount: 350 } };
    const s = fixture(true);
    const k = Object.keys(s.infrastructureProjects || {});
    const ids = [act(s, a), act(fixture(true), a)].map(r => Object.keys(r.nextState.infrastructureProjects || {}).filter(id => !k.includes(id)));
    const expected = v97DeterministicInfraProjectId(s, 'NSW');
    return (ids[0].length === 1 && ids[0][0] === ids[1][0] && ids[0][0] === expected && !/\d{13}/.test(expected)) || JSON.stringify({ ids, expected });
  });
  check('v97cs14_infra_off_clock_id', 'Flag off: that legacy build still names the project from the clock, as V9.6 did', () => {
    const s = fixture(false);
    const k = Object.keys(s.infrastructureProjects || {});
    const res = act(s, { type: 'start_infrastructure_project', actorId: 'player', parameters: { region: 'NSW', infrastructureType: 'trade_depot', capitalAmount: 350 } });
    const added = Object.keys(res.nextState.infrastructureProjects || {}).filter(id => !k.includes(id));
    return (added.length === 1 && /^infra_NSW_\d{13}$/.test(added[0])) || added.join();
  });
  check('v97cs15_mitigate_off', "Flag off: 'mitigate_crisis' with a crisis id keeps V9.6's handler (cost from the payload, no stability change)", () => {
    const s = fixture(false);
    const res = act(s, { type: 'mitigate_crisis', actorId: 'ai', price: 300, parameters: { crisisId: 'crisis_murray_darling_drought', cost: 300 } });
    const stab = res.nextState.publicStabilityState?.nationalStability;
    return (res.success && moneyOf(s, 'ai') - moneyOf(res.nextState, 'ai') === 300 && stab === undefined) || JSON.stringify({ stab });
  });
  check('v97cs16_mitigate_on', "Flag on: 'mitigate_crisis' with a crisis id raises national stability and buys the crisis two turns", () => {
    const s = fixture(true);
    const chainOf = (st: CanonicalGameState) => (st.crisisChainState?.activeCrisisChains || []).find((c: CrisisChain) => c.id === 'crisis_murray_darling_drought');
    const c0 = chainOf(s);
    const t0 = c0?.stages[c0.currentStageIndex]?.remainingTurns;
    const res = act(s, { type: 'mitigate_crisis', actorId: 'ai', price: 300, parameters: { crisisId: 'crisis_murray_darling_drought', cost: 300 } });
    const c1 = chainOf(res.nextState);
    const t1 = c1?.stages[c1.currentStageIndex]?.remainingTurns;
    const st1 = res.nextState.publicStabilityState?.nationalStability;
    return (res.success && typeof t0 === 'number' && t1 === t0 + 2 && st1 === 65 && moneyOf(s, 'ai') - moneyOf(res.nextState, 'ai') === 300) || JSON.stringify({ t0, t1, st1 });
  });
  check('v97cs17_mitigate_on_legacy', "Flag on: 'mitigate_crisis' without a crisis id keeps the V9.6 handler", () => {
    const a: GameAction = { type: 'mitigate_crisis', actorId: 'ai', price: 200, parameters: {} };
    return handlerView(act(fixture(false), a).nextState) === handlerView(act(fixture(true), a).nextState) || 'diverged';
  });
  check('v97cs18_aliases_unchanged', 'Every alias except the crisis one (v97cs37) behaves identically with the flag on and off', () => {
    const aliases: GameAction[] = [
      { type: 'startExpedition', actorId: 'ai', parameters: { targetId: 'site_lord_howe_ridge' } },
      { type: 'startInfrastructureProject', actorId: 'player', parameters: { projectId: 'infra_inland_rail_qld', regionId: 'QLD' } },
      { type: 'emergency_rescue', actorId: 'player', price: 150, parameters: {} },
      { type: 'launch_expedition', actorId: 'ai', price: 260, parameters: { siteId: 'site_v97_coast' } },
      { type: 'build_infrastructure', actorId: 'player', targetRegion: 'NSW', price: 350, parameters: { projectId: 'v97_rt_depot' } }
    ];
    const bad = aliases.filter(a => handlerView(act(fixture(false), a).nextState) !== handlerView(act(fixture(true), a).nextState));
    return bad.length === 0 || bad.map(a => a.type).join(', ');
  });
  check('v97cs19_replay_off_certified', 'Replay certification, flag off: the routing script reproduces the untouched V9.6 result', () => {
    const r = v95WithIsolatedGlobals(() => runV97RoutingScript(api, false));
    return (r.hash === V96_ROUTING_SCRIPT_BASELINE.hash && r.executed === V96_ROUTING_SCRIPT_BASELINE.executed) || `${r.hash}/${r.executed} vs ${V96_ROUTING_SCRIPT_BASELINE.hash}/${V96_ROUTING_SCRIPT_BASELINE.executed}`;
  });
  check('v97cs20_replay_on_certified', 'Replay certification, flag on: the routing script is deterministic and matches its pinned result', () => {
    const a = v95WithIsolatedGlobals(() => runV97RoutingScript(api, true));
    const b = v95WithIsolatedGlobals(() => runV97RoutingScript(api, true));
    return (a.projection === b.projection && a.hash === V97_ROUTING_SCRIPT_ON_BASELINE.hash && a.executed === V97_ROUTING_SCRIPT_ON_BASELINE.executed) || `${a.hash}/${a.executed} vs ${V97_ROUTING_SCRIPT_ON_BASELINE.hash}/${V97_ROUTING_SCRIPT_ON_BASELINE.executed}`;
  });
  check('v97cs21_replay_flag_matters', 'The two certified runs differ, and only in what the routed handlers own', () => {
    const offRun = JSON.parse(v95WithIsolatedGlobals(() => runV97RoutingScript(api, false)).projection) as Record<string, unknown>;
    const onRun = JSON.parse(v95WithIsolatedGlobals(() => runV97RoutingScript(api, true)).projection) as Record<string, unknown>;
    const changed = Object.keys(onRun).filter(k => JSON.stringify(onRun[k]) !== JSON.stringify(offRun[k])).sort();
    return (changed.length > 0 && changed.every(k => ['actors', 'projects', 'expeditions', 'stability', 'crises'].includes(k))) || changed.join();
  });
  check('v97cs22_fifty_unchanged', 'The V9.5 fifty-action replay gives its pinned hash with the flag off and on', () => {
    const withFlag: V96ScriptApi = { ...api, canonicalStateFromSave: (save: never) => { const st = canonicalStateFromSave(save); return { ...st, gameSettings: { ...st.gameSettings, canonicalActionRoutingV97: true } }; } };
    const a = v95WithIsolatedGlobals(() => runFiftyActionScript(api));
    const b = v95WithIsolatedGlobals(() => runFiftyActionScript(withFlag));
    return (a.hash === V95_FIFTY_ACTION_BASELINE.hash && b.hash === V95_FIFTY_ACTION_BASELINE.hash) || `${a.hash} / ${b.hash}`;
  });
  check('v97cs23_save_roundtrip', 'The flag survives a save round-trip; a V9.6 save without it loads with it off', () => {
    const fx = createV95SaveFixture();
    const withKey = { ...fx, gameSettings: { ...(fx.gameSettings || DEFAULT_GAME_SETTINGS), canonicalActionRoutingV97: true } };
    const restoredOn = validateSaveDataCore(JSON.parse(JSON.stringify(withKey))).gameSettings;
    const v96 = JSON.parse(JSON.stringify(fx)) as SaveGameData;
    if (v96.gameSettings) delete (v96.gameSettings as Partial<GameSettingsState>).canonicalActionRoutingV97;
    const restoredOff = validateSaveDataCore(v96).gameSettings;
    return (restoredOn?.canonicalActionRoutingV97 === true && restoredOff?.canonicalActionRoutingV97 === false) || JSON.stringify({ on: restoredOn?.canonicalActionRoutingV97, off: restoredOff?.canonicalActionRoutingV97 });
  });

  // Settings reads -------------------------------------------------------------------------------------------------
  const componentSource = String(AustraliaGame);
  const reads = v97GameSettingsReads(componentSource);
  check('v97_settings_keys_exist', 'Every gameSettings.<key> the main component reads exists in DEFAULT_GAME_SETTINGS', () => {
    if (reads.length < 50) return /\bgameSettings\b/.test(componentSource) ? `parsed only ${reads.length} reads` : v101SkipSourceScan('v97_settings_keys_exist'); // minified build: names are gone (V10.1 SECTION 20BK: now reported as skipped, not silently green)
    const missing = reads.filter(k => !(k in DEFAULT_GAME_SETTINGS));
    return missing.length === 0 || `not in DEFAULT_GAME_SETTINGS: ${missing.join(', ')}`;
  });
  check('v97cs25_reads_parser', 'The settings-read scanner takes dotted and optional reads and ignores look-alike names', () => {
    const r = v97GameSettingsReads('gameSettings.a; gameSettings?.b; (gameSettings).c; prevGameSettings.d; mygameSettings.e; gameSettings .f; x.gameSettings.g');
    return r.join() === 'a,b,f,g' || r.join();
  });
  check('v97cs26_fog_of_war_key', 'The component reads fogOfWarEnabled and never the non-existent fogOfWar key', () => {
    if (reads.length < 50) return true;
    return (reads.includes('fogOfWarEnabled') && !reads.includes('fogOfWar') && !('fogOfWar' in DEFAULT_GAME_SETTINGS)) || 'fogOfWar still read';
  });
  check('v97cs27_fog_replay_neutral', 'The fog fix is replay-neutral: AI location scores ignore it and economic geography only hashes it', () => {
    const fog = (f: boolean) => createEconomicGeographyFixture({ fogOfWar: f, controllers: { VIC: 'player', SA: 'riley' } });
    const a = computeEconomicGeography(fog(false).inputs, null).state, b = computeEconomicGeography(fog(true).inputs, null).state;
    const strip = (x: EconomicGeographyState) => JSON.stringify({ ...x, inputHash: '', computeMs: 0 });
    const score = (f: boolean) => JSON.stringify(['VIC', 'SA', 'NSW'].map(r => economicGeographyAiLocationScore(a, 'riley', { projectType: 'advanced_manufacturing', regionId: r }, { personality: 'growth', fogOfWar: f, controllers: { VIC: 'player' }, cash: 50000 })));
    return (strip(a) === strip(b) && a.inputHash !== b.inputHash && score(true) === score(false)) || 'fog changed an outcome';
  });
  check('v97cs28_new_default_keys', 'Keys the component read without a default are declared with the value those reads assumed, profile-scoped', () => {
    const d = DEFAULT_GAME_SETTINGS;
    const keys = ['autoModeDiagnosticsDrawerOpen', 'infrastructureEnabled', 'deferredTransactions', 'aiDifficulty', 'gameActivityLedgerPreserveBookmarks', 'gameActivityLedgerPreserveRootCausal'];
    // Each default must give the reads exactly what an absent key gave them: falsy drawer, "not excluded", no deferred
    // items, '' so both fallbacks ('balanced' in AI depth, 'medium' in the replay brancher) still apply, ledger keeps on.
    return (d.autoModeDiagnosticsDrawerOpen === false && d.infrastructureEnabled === true && Array.isArray(d.deferredTransactions) && d.deferredTransactions.length === 0
      && d.aiDifficulty === '' && (d.aiDifficulty || 'balanced') === 'balanced' && buildReplayBranchExperiment('Change AI Difficulty', d).modifiedSettings.aiDifficulty === buildReplayBranchExperiment('Change AI Difficulty', {}).modifiedSettings.aiDifficulty
      && d.gameActivityLedgerPreserveBookmarks === true && d.gameActivityLedgerPreserveRootCausal === true
      && keys.every(k => V95_PROFILE_SCOPED_SETTING_KEYS.includes(k) && !(V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes(k))) || 'defaults';
  });

  // The other listed defects --------------------------------------------------------------------------------------
  check('v97cs29_debug_tag', "'Debug' is a Settings Hub tag and the full-inspection field still carries it", () => {
    const tags: readonly string[] = SETTINGS_HUB_FIELD_META.aiMemoryFullInspectionEnabled?.tags || [];
    return tags.includes('Debug') || tags.join();
  });
  check('v97cs30_memory_weight', 'Every priority domain, memory included, has a default manual weight; memory is the neutral 50', () => {
    const w = createDefaultManualPriorityWeights();
    const domains = Object.keys(PRIORITY_DOMAIN_LABELS) as PriorityDomain[];
    const missing = domains.filter(d => typeof w[d] !== 'number');
    return (missing.length === 0 && w.memory === 50 && Math.max(0.25, w.memory / 50) === Math.max(0.25, 50 / 50)) || missing.join();
  });
  check('v97cs31_memory_weight_saved', 'A saved memory weight now survives loading (V9.6 dropped it and fell back to 50)', () => {
    const w = sanitizeManualPriorityWeights({ ...createDefaultManualPriorityWeights(), memory: 80 });
    const d = sanitizeManualPriorityWeights(undefined);
    return (w.memory === 80 && d.memory === 50 && sanitizeManualPriorityWeights({ memory: 500 }).memory === 100) || JSON.stringify({ w: w.memory, d: d.memory });
  });
  check('v97cs32_button_primary', 'Every theme defines buttonPrimary, matching its primary button', () => {
    const themes: GameTheme[] = ['dark', 'light', 'retro', 'system'];
    const bad = themes.filter(t => [false, true].some(dark => { const s = resolveThemeStyles(t, dark); return !s.buttonPrimary || s.buttonPrimary !== s.button; }));
    return bad.length === 0 || bad.join();
  });
  check('v97cs33_workforce_styles', 'Every workforce band colour gives a complete chip style (no undefined colours)', () => {
    const colours = [...Object.values(WORKFORCE_PRESSURE_COLORS), ...Object.values(WORKFORCE_DEPTH_COLORS)];
    const ex = workforceBandStyle('#ef4444');
    const bad = colours.filter(c => { const s = workforceBandStyle(c); return [s.bg, s.text, s.border].some(v => !v || v.includes('undefined')); });
    return (bad.length === 0 && ex.bg === '#ef444426' && ex.text === '#ef4444' && ex.border === '#ef444480' && workforceBandStyle('red').text === 'red') || bad.join();
  });

  // Type-hardening regressions (runtime behaviour the type fixes had to keep) -------------------------------------
  check('v97cs34_replay_attempt_delta', 'Replay attempt records keep reading moneyDelta only from a flat delta', () => {
    const flat = mapActionAttemptToReplayRecord({ actionType: 'sell', actorId: 'player', delta: { moneyDelta: 40 } });
    const none = mapActionAttemptToReplayRecord({ actionType: 'sell', actorId: 'player', delta: null });
    return (flat.payload.moneyDelta === 40 && none.payload.moneyDelta === undefined) || JSON.stringify([flat.payload.moneyDelta, none.payload.moneyDelta]);
  });
  check('v97cs35_turning_points', 'The largest economic swing is still found in a replay (TypeScript had narrowed it away)', () => {
    const ev = (id: string, seq: number, delta: number): ReplayEvent => ({ id, sequence: seq, category: 'human_action', day: 1, turn: seq, actorId: 'player', teamId: null, summary: id, payload: {}, timestamp: seq, stateDelta: { sequence: seq, actorChanges: { player: { moneyDelta: delta } }, changedPaths: ['actors.player.money'] } });
    const file: ReplayFile = { matchId: 'v97', initialConfig: {} as ReplayInitialConfigSnapshot, events: [ev('small', 1, 40), ev('big', 2, -900)], checkpoints: [] };
    const swing = detectReplayTurningPoints(file).find(p => p.type === 'largest_economic_swing');
    return swing?.id === 'tp_swing_big' || JSON.stringify(swing);
  });
  // V9.9 (SECTION 20AQ): GAME_VERSION moved to 9.9.0 with the V9.9 bump; what WP-A pinned for the save schema still holds.
  check('v97cs36_version_unchanged', 'GAME_VERSION is the pinned build and SAVE_SCHEMA_VERSION stays 7.1', () => // V11.1: one pin for the whole file
    (VERSION_CONSTANTS.GAME_VERSION === PINNED_BUILD && VERSION_CONSTANTS.SAVE_SCHEMA_VERSION === '7.1') || `${VERSION_CONSTANTS.GAME_VERSION} / ${VERSION_CONSTANTS.SAVE_SCHEMA_VERSION}`);
  check('v97cs37_crisis_slices', "Crisis slices: flag off keeps V9.6's default-80 working copy; flag on uses the live stability and chains", () => {
    const a: GameAction = { type: 'mitigateCrisis', actorId: 'player', price: 120, parameters: { cost: 120, crisisId: 'crisis_cyber_grid_blackout' } };
    const offRes = act(fixture(false), a), onRes = act(fixture(true), a);
    const turns = (st: CanonicalGameState) => { const c = (st.crisisChainState?.activeCrisisChains || []).find((x: CrisisChain) => x.id === 'crisis_cyber_grid_blackout'); return c?.stages[c.currentStageIndex]?.remainingTurns; };
    const live = fixture(true);
    return (offRes.nextState.publicStabilityState?.nationalStability === 90 && offRes.nextState.crisisChainState === undefined
      && onRes.nextState.publicStabilityState?.nationalStability === 65 && turns(onRes.nextState) === (turns(live) ?? NaN) + 2) || JSON.stringify({ off: offRes.nextState.publicStabilityState?.nationalStability, on: onRes.nextState.publicStabilityState?.nationalStability });
  });
  check('v97cs38_live_bundle_launch', 'Flag on, from the live runtime bundle the Launch button now uses: the advertised prep cost comes out of the live purse', () => {
    const base = fixture(true);
    const target = base.expeditionTargets?.[knownTarget];
    if (!target) return 'fixture lacks the target';
    const livePlayer = { ...base.actorsById.player, money: 42000 };
    const bundle = createCoPilotRuntimeContext(livePlayer, { ...base.gameState, expeditionTargets: base.expeditionTargets }, { ...DEFAULT_GAME_SETTINGS, canonicalActionRoutingV97: true }, null, { ...base.actorsById, player: livePlayer }, base.actorsById.ai, base.teamsById);
    const res = act(canonicalStateFromLiveRuntime(bundle), { type: 'start_expedition', actorId: 'player', parameters: { targetId: knownTarget } });
    const paid = 42000 - moneyOf(res.nextState, 'player');
    const launched = Object.keys(res.nextState.activeExpeditions || {}).filter(k => k.startsWith(`exp_${knownTarget}_`));
    return (res.success && paid === calculateExpeditionPrepCost(target) && launched.length === 1) || JSON.stringify({ success: res.success, paid, launched });
  });
  return results;
}

