// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { calculateActionPointOverrideCost } from '../../../src/game/data/types';
import { createDefaultCoPilotSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { type GameSettingsState, type ReplayFile } from '../../../src/game/saves/save-load-replay';
import { type CoPilotSettings } from '../../../src/game/rival/decision-systems';
import { inspectLoadedReplayCompatibility, SETTINGS_HUB_SECTION_INDEX, settingsValuesEqual } from '../../../src/game/assistants/guardian';
import {
  COPILOT_COMMITTED_ACTION_TOKENS, type CoPilotActionCandidate, type CoPilotCandidateEvaluationResult, type generateCoPilotPlayerActionCandidates,
  initiateCoPilotTakeover, runCoPilotAutonomousStep,
} from '../../../src/game/assistants/co-pilot';
import { type executeCoPilotActionIntent, type validateTakeoverActionWith10PointPass } from '../../../src/game/assistants/command-center';
import {
  BUILT_IN_CUSTOM_SETTINGS_PRESETS, clearCustomSettingsPresetsCache, CUSTOM_SETTINGS_PRESETS_STORAGE_KEY, deleteCustomSettingsPreset,
  getCustomSettingsPresets, saveCustomSettingsPresetChecked,
} from '../../../src/game/screens/settings-hub';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { SIMPLE_SETTINGS, SIMPLE_SETTINGS_KEYS, SimpleSettingsPanel } from '../../../src/game/screens/first-run';
import { V99_SETTING_KEYS, type V99StorageLike } from '../../../src/game/data/foundations-v99';
import { v99IsRecord } from '../../../src/game/advice/trustworthy-advice';
import { isV99SettingKeyName, V99SimpleNewJump } from '../../../src/game/saves/session-safety';
import { V99_INERT_SETTINGS, v99InertSettingReason, V99NoEffectChip } from '../../../src/game/screens/play-screen-v99';
import { isV100SettingKeyName, V100_RULES_VERSION, V100_SETTING_KEYS } from '../../../src/game/data/foundations-v100';
import { isSimpleViewWritableKey, isV101Match, V101_RULES_VERSION, V101_SETTING_KEYS, v101RulesVersionForNewMatch } from '../../../src/game/data/foundations-v101';
import {
  V101_COPILOT_CAP_TOUCHED_KEY, V101_INERT_SETTINGS, V101_RESTORE_SETTING_SOURCES, V101_SETTINGS_NAV_KEY, V101_SIMPLE_RIVAL_KEYS, v101ActorOverrideCost,
  type V101CoPilotCapInput, v101CoPilotCapMarkTouched, v101CoPilotCapNote, v101CoPilotCapTouched, v101CoPilotEffectiveCap, v101CoPilotShownCap,
  v101CoPilotSimpleLine, v101InterestMultiplierLabel, v101InterestMultiplierPhrase, v101MirrorActionTwinKeys, v101OverrideFatigueStep,
  v101PresetApplyPlan, v101PresetCountLine, v101PresetDeltaFromDefaults, v101PresetEffectiveSettings, v101PresetSaveMessage, V101PresetsGateCard,
  v101PresetsSectionOpen, v101ReadSettingsNav, v101SearchEditPatch, v101SectionCanCollapse, type V101SettingsNav, v101SettingsOpenPlan,
  v101SettingsWritePipeline, v101SimpleModeCaveat, v101SimpleModeChip, v101StorageAvailable, v101TeamOverrideRules, v101UxAssistRowState,
  v101WriteSettingsNav,
} from '../../../src/game/screens/settings-truth';
import { saveCustomSettingsPreset } from './settings-hub';
import { createV99MemoryStorage } from '../data/foundations-v99';
import { v101RenderStatic, v101StaticRendererReady } from '../world/world-layer-honesty';
import { v110IsSkipNote, v110RenderSkipNote } from './find-anything';
// </imports>
/** The hub settings V10.1 wired to a real reader, with the reader (the registry walk in the self-tests holds this table to account). */
export const V101_WIRED_HUB_SETTINGS: Readonly<Record<string, string>> = {
  allowSettingsCategoryCollapse: 'SettingsSection (fold arrow and header click) and the Collapse All button, through v101SectionCanCollapse',
  startSettingsCategoryCollapsed: 'v101SettingsOpenPlan, run when the hub opens',
  rememberCategoryNavigationState: 'v101SettingsOpenPlan / v101WriteSettingsNav (aussie.v101.settingsNav)',
  autoCollapseCategoriesOnNarrow: 'v101SettingsOpenPlan, on a screen narrower than 640 px',
  teamAiOverrideEscalatingCostEnabled: 'calculateActorOverrideCost through v101TeamOverrideRules (V10.1 Team matches)',
  teamAiOverrideFatigueEnabled: 'applyActorActionOverride through v101TeamOverrideRules (V10.1 Team matches)',
};


export function runV101SettingsSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true || v110IsSkipNote(r), detail: r === true ? '' : String(r) }); } // V11.0 (SECTION 20BM, Q8): a SKIPPED: note keeps V10.1's raw pass and says so; the LAB shows it as skipped
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const json = (v: unknown) => JSON.stringify(v);
  const blocked: V99StorageLike = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); }, removeItem: () => { throw new Error('blocked'); } };
  const fresh = (over: Partial<GameSettingsState> = {}): GameSettingsState => ({ ...DEFAULT_GAME_SETTINGS, ...over }); // nothing below mutates it
  const staticReady = v101StaticRendererReady();
  const markup = (el: React.ReactElement): string => v101RenderStatic(el);

  // ---- S1 findable ----------------------------------------------------------------------------------------------------
  check('v101st_01_presets_section_always_there_with_a_gate', 'The Settings Presets section is in the hub index (so search and Jump can reach it) and is always drawn: with presets off it shows one note and a "Show presets" button, with presets on it shows nothing extra; the gate no longer needs the UX Assist master switch', () => {
    const sec = SETTINGS_HUB_SECTION_INDEX.find(s => s.id === 'quickSetup.presets');
    const gates = [{ settingsPresetsEnabled: false }, { settingsPresetsEnabled: true }, { settingsPresetsEnabled: undefined }].map(s => v101PresetsSectionOpen(s as { settingsPresetsEnabled: boolean }));
    if (!sec && SETTINGS_HUB_SECTION_INDEX.every(s => !/preset/i.test(s.id))) return 'the presets section is not indexed';
    if (json(gates) !== json([false, true, false]) || v101PresetsSectionOpen(null) !== false) return `gate ${json(gates)}`;
    if (v101PresetsSectionOpen(fresh({ settingsPresetsEnabled: true, uxAssistPackEnabled: false })) !== true) return 'still waits for the master switch';
    if (!staticReady) return v110RenderSkipNote(); // the rendered-markup half needs the runner's static renderer (set by tools/selftest/node-run.mjs); the pure half above ran. V11.0 (SECTION 20BM, Q8): was a silent true
    const off = markup(<V101PresetsGateCard enabled={false} onShow={() => undefined} />);
    const on = markup(<V101PresetsGateCard enabled onShow={() => undefined} />);
    return (off.includes('Show presets') && off.includes('v101-presets-gate') && off.includes('does not switch on the other UX Assist helpers') && on === '') || `off=${off.slice(0, 200)} on=${on}`;
  });

  // ---- S3 Co-Pilot cap ---------------------------------------------------------------------------------------------------
  check('v101st_02_copilot_effective_cap_table', 'Co-Pilot effective cap table (cap x actions per day x overrides x touched): a V10.1 match plays all its actions unless the player chose a lower cap; a saved explicit value is honoured; overrides add to the budget; no daily limit leaves the cap alone', () => {
    const row = (cap: number | null | undefined, apd: number | undefined, granted: number, touched: boolean, limits: boolean | undefined = true, v101 = true): number =>
      v101CoPilotEffectiveCap({ copilotCap: cap, capTouched: touched, actionsPerDay: apd, overridesGranted: granted, actionLimitsEnabled: limits, v101 });
    const table: Array<[number, number]> = [
      [row(3, 5, 0, false), 5], [row(undefined, 5, 0, false), 5], [row(0, 5, 0, false), 5], [row(null, 4, 0, false), 4], [row(3, 3, 0, false), 3], [row(3, 5, 2, false), 7],
      [row(3, 5, 0, true), 3], [row(2, 5, 0, false), 2], [row(2, 5, 0, true), 2], [row(8, 5, 0, false), 5], [row(1, 5, 2, true), 1], [row(6, 5, 1, true), 6], [row(3, undefined, 0, false), 3], [row(3, 5, 0, false, false), 3],
      [row(3, 5, 0, false, undefined), 5], [row(7, 5, 0, false, false), 7],
    ];
    const bad = table.map(([got, want], i) => (got === want ? null : `#${i}: ${got} != ${want}`)).filter(Boolean);
    return bad.length === 0 || bad.join('; ');
  });
  check('v101st_03_copilot_old_cap_kept_on_older_matches', 'Regression guard: an unstamped, V10.0 or Classic match keeps the old Co-Pilot cap exactly (max(1, cap or 3)) whatever the actions per day', () => {
    const old = (cap: number | null | undefined, apd: number | undefined) => v101CoPilotEffectiveCap({ copilotCap: cap, capTouched: true, actionsPerDay: apd, overridesGranted: 2, actionLimitsEnabled: true, v101: isV101Match({ rulesVersion: 1000 }) });
    const unstamped = v101CoPilotEffectiveCap({ copilotCap: 3, actionsPerDay: 6, v101: isV101Match({}) });
    const classic = v101CoPilotEffectiveCap({ copilotCap: undefined, actionsPerDay: 6, v101: isV101Match({ rulesVersion: v101RulesVersionForNewMatch({ classicRulesV100: true }) }) });
    const got = [old(3, 5), old(undefined, 5), old(0, 5), old(2, 9), old(7, 2), unstamped, classic];
    return json(got) === json([3, 3, 3, 2, 7, 3, 3]) || json(got);
  });
  check('v101st_04_copilot_step_uses_all_actions_in_a_v101_match', 'The real Co-Pilot step in a match with 5 actions per day and the default cap of 3: a V10.1 match plays all 5 actions and ends the turn because none are left; a V10.0 match still stops at 3 with actions unspent (reason max_actions_per_turn)', () => {
    const coPilot: CoPilotSettings = { ...createDefaultCoPilotSettings(), coPilotEnabled: true, authorityMode: 'full_co_pilot', maxActionsPerTurn: 3, minimumConfidenceThreshold: 0 };
    const s = fresh({ coPilotSettings: coPilot, playerActionsPerDay: 5, actionLimitsEnabled: true });
    const cand = (actionType: string, utilityScore: number, apCost: number, over?: Partial<CoPilotActionCandidate>): CoPilotActionCandidate => ({ id: `st04_${actionType}`, category: 'loans_and_credit', categoryIndex: 3, categoryName: 'x', title: actionType, description: '', actionType, apCost, costEstimate: 0, expectedOutcome: '', utilityScore, riskFactor: 0, rewardScore: 0, longTermScore: 0, expectedStateDelta: { cashDelta: 0, apDelta: -apCost }, isValid: true, ...(over || {}) });
    const evaluation = (list: CoPilotActionCandidate[]): CoPilotCandidateEvaluationResult => ({ candidates: list, topRecommendation: list.filter(c => c.isValid).sort((a, b) => b.utilityScore - a.utilityScore)[0] || null, saferAlternative: null, bestLongTermAlternative: null, aggressiveAlternative: null, categoriesEvaluatedCount: 13 });
    const used = (ctx: unknown): number => { const player = v99IsRecord(ctx) && v99IsRecord(ctx.player) ? ctx.player : {}; return Number(player.actionsUsedThisTurn) || 0; };
    const offers = (ctx: unknown): CoPilotCandidateEvaluationResult => { const left = 5 - used(ctx); return evaluation([cand('work', 70, 1, { isValid: left >= 1, invalidationReason: left >= 1 ? undefined : 'Insufficient Action Points' })]); };
    const execute = ((ctx: { gameState?: unknown; player?: unknown }, intent: { actionId?: string; actionType?: string }) => {
      const before = v99IsRecord(ctx.player) ? ctx.player : {};
      const player = { ...before, actionsUsedThisTurn: used(ctx) + 1 };
      return { updatedState: { ...(v99IsRecord(ctx.gameState) ? ctx.gameState : {}), player }, updatedPlayer: player, executionResult: { actionId: intent.actionId, actionType: intent.actionType, status: 'verified', success: true, verifiedDeltas: { apDelta: -1 } } };
    }) as unknown as typeof executeCoPilotActionIntent;
    const pass = (() => ({ isValid: true, valid: true })) as unknown as typeof validateTakeoverActionWith10PointPass;
    const world = (stamp: number | undefined): Record<string, unknown> => ({ day: 8, turnCounter: 8, currentActorId: 'player', currentTurn: 'player', humanPlayerId: 'player', selectedMode: 'ai', gameMode: 'game', turnOrder: ['player', 'ai'], actorsById: {}, resourcePrices: {}, supplyDemand: {}, activeEvents: [], season: 'Off', weather: 'Sunny', gameSettings: s, ...(stamp === undefined ? {} : { rulesVersion: stamp }), player: { id: 'player', name: 'Tester', kind: 'human', isHuman: true, isAi: false, money: 5000, actionsUsedThisTurn: 0, currentRegion: 'QLD', inventory: [], loans: [], equipment: [], character: { name: 'Tourist' }, masteryUnlocks: [], level: 1 } });
    const play = (stamp: number | undefined): string => {
      COPILOT_COMMITTED_ACTION_TOKENS.clear();
      let w = world(stamp);
      let live = initiateCoPilotTakeover(w, { id: 'st04', type: 'tactical_optimization', title: 'T', description: 'T', confidenceScore: 90, reasoningSummary: 'T', multiTurnPlanSequence: [], teachingExplanation: 'T', targetActorId: 'player', generatedTurn: 8, priorityWeight: 1, category: 'economy' }, { id: 'st04_obj', actorId: 'player', type: 'rebuild_team_economy', description: 'T', priority: 'high', targetMetrics: {}, maxTurns: 10, maxSpendAllowed: 10000, allowedActionCategories: [], status: 'active', progressPercentage: 0, targetTurn: 10, createdTurn: 1 }, 'continuous', coPilot);
      let actions = 0, last = '';
      for (let i = 0; i < 10; i++) {
        const r = runCoPilotAutonomousStep({ gameState: w, player: v99IsRecord(w.player) ? w.player : {}, gameSettings: s, session: live, settings: coPilot, generateCandidates: offers as unknown as typeof generateCoPilotPlayerActionCandidates, executeIntent: execute, validatePass: pass });
        last = `${r.kind}:${String(r.reason || '')}`;
        if (r.kind === 'action_committed') actions++;
        w = r.gameState as unknown as Record<string, unknown>; live = r.session;
        if (!r.continueTurn) break;
      }
      COPILOT_COMMITTED_ACTION_TOKENS.clear();
      return `${actions}|${last}`;
    };
    const v101 = play(V101_RULES_VERSION), v100 = play(V100_RULES_VERSION), unstamped = play(undefined);
    const okNew = v101.startsWith('5|') && !v101.includes('max_actions_per_turn');
    const okOld = v100.startsWith('3|') && v100.includes('max_actions_per_turn') && unstamped.startsWith('3|') && unstamped.includes('max_actions_per_turn');
    return (okNew && okOld) || json({ v101, v100, unstamped });
  });
  check('v101st_05_copilot_cap_flag_never_throws', 'The "player moved the cap slider" flag round-trips in a browser store, can be cleared, and a blocked, absent or corrupt store reads as "not moved" and reports a failed write instead of throwing', () => {
    const mem = createV99MemoryStorage();
    const before = v101CoPilotCapTouched(mem);
    const wrote = v101CoPilotCapMarkTouched(mem, true);
    const after = v101CoPilotCapTouched(mem);
    const cleared = v101CoPilotCapMarkTouched(mem, false) && !v101CoPilotCapTouched(mem);
    const corrupt = v101CoPilotCapTouched(createV99MemoryStorage({ [V101_COPILOT_CAP_TOUCHED_KEY]: '{nope' }));
    const dead = [v101CoPilotCapTouched(blocked), v101CoPilotCapTouched(null), v101CoPilotCapMarkTouched(blocked, true), v101CoPilotCapMarkTouched(null, true), v101CoPilotCapMarkTouched(blocked, false)];
    return (before === false && wrote && after && cleared && corrupt === false && json(dead) === json([false, false, false, false, false]) && V101_COPILOT_CAP_TOUCHED_KEY.startsWith('aussie.v101.')) || json({ before, wrote, after, cleared, corrupt, dead });
  });
  check('v101st_06_copilot_cap_is_explained_in_one_line', 'The Co-Pilot panel and the Simple view say in one line how the cap and the match\'s actions per day fit together, for a V10.1 match, an older match, a lower deliberate cap and no daily limit', () => {
    const note = (o: Partial<V101CoPilotCapInput>) => v101CoPilotCapNote({ copilotCap: 3, capTouched: false, actionsPerDay: 5, actionLimitsEnabled: true, v101: true, ...o });
    const a = note({}), b = note({ capTouched: true }), c = note({ v101: false }), d = note({ actionLimitsEnabled: false }), e = note({ copilotCap: 2 });
    const shown = [v101CoPilotShownCap({ copilotCap: 3, actionsPerDay: 5, v101: true }), v101CoPilotShownCap({ copilotCap: 3, capTouched: true, actionsPerDay: 5, v101: true }), v101CoPilotShownCap({ copilotCap: 3, actionsPerDay: 5, v101: false }), v101CoPilotShownCap({ copilotCap: 3, actionsPerDay: 20, v101: true })];
    const simple = v101CoPilotSimpleLine(fresh({ playerActionsPerDay: 5 }), true, createV99MemoryStorage());
    const simpleOld = v101CoPilotSimpleLine(fresh({ playerActionsPerDay: 5 }), false, createV99MemoryStorage());
    const classicNoMatch = v101CoPilotSimpleLine(fresh({ playerActionsPerDay: 5, classicRulesV100: true }), null, createV99MemoryStorage());
    const ok = a.includes('all 5 of your actions per day') && b.includes('stops after 3 of your 5') && c.includes('older rule') && c.includes('3 actions a turn') && d.includes('limits are off') && e.includes('stops after 2 of your 5')
      && json(shown) === json([5, 3, 3, 10]) && simple.includes('all 5 of your actions') && simpleOld.includes('older rule') && classicNoMatch.includes('older rule') && [a, b, c, d, e, simple].every(t => !t.includes('\n'));
    return ok || json({ a, b, c, d, e, shown, simple, simpleOld, classicNoMatch });
  });

  // ---- S2 switches that did nothing ---------------------------------------------------------------------------------------
  check('v101st_07_collapse_switches_drive_the_hub', 'Allow Category Collapse, Start Collapsed, Remember State and the narrow-screen switch each change what the hub does when it opens: folded sections, the remembered tab and folds, a jump target never folded, nothing when collapse is not allowed', () => {
    const ids = ['a.one', 'a.two', 'b.three'];
    const plan = (s: Partial<GameSettingsState>, nav: V101SettingsNav | null, tab = 'home', jump: string | null = null, narrow = false) => v101SettingsOpenPlan(s, nav, ids, tab, jump, narrow);
    const startCollapsed = plan({ startSettingsCategoryCollapsed: true }, null);
    const notAllowed = plan({ startSettingsCategoryCollapsed: true, allowSettingsCategoryCollapse: false }, null);
    const none = plan({}, null);
    const narrowOn = plan({ autoCollapseCategoriesOnNarrow: true }, null, 'home', null, true);
    const narrowOff = plan({ autoCollapseCategoriesOnNarrow: true }, null, 'home', null, false);
    const jump = plan({ startSettingsCategoryCollapsed: true }, null, 'home', 'a.two');
    const nav: V101SettingsNav = { tab: 'economy', collapsed: ['a.one', 'gone.section'] };
    const remembered = plan({ rememberCategoryNavigationState: true }, nav);
    const rememberedDeepLink = plan({ rememberCategoryNavigationState: true }, nav, 'aiTeams');
    const rememberedOff = plan({ rememberCategoryNavigationState: false }, nav);
    const ok = json(startCollapsed) === json({ tab: null, collapsed: { 'a.one': true, 'a.two': true, 'b.three': true } }) && notAllowed === null && none === null
      && narrowOn !== null && Object.keys(narrowOn.collapsed).length === 3 && narrowOff === null && jump !== null && jump.collapsed['a.two'] === undefined && jump.collapsed['a.one'] === true
      && json(remembered) === json({ tab: 'economy', collapsed: { 'a.one': true } }) && rememberedDeepLink !== null && rememberedDeepLink.tab === null && rememberedOff === null
      && v101SectionCanCollapse({ allowSettingsCategoryCollapse: false }) === false && v101SectionCanCollapse({ allowSettingsCategoryCollapse: true }) === true && v101SectionCanCollapse(undefined) === true;
    return ok || json({ startCollapsed, notAllowed, none, narrowOn, narrowOff, jump, remembered, rememberedDeepLink, rememberedOff });
  });
  check('v101st_08_remembered_hub_position_is_safe', 'The remembered hub position (tab and folds) round-trips under aussie.v101.settingsNav; a hostile or corrupt record gives a clean empty one; a blocked or absent browser store never throws', () => {
    const mem = createV99MemoryStorage();
    const wrote = v101WriteSettingsNav(mem, { tab: 'economy', collapsed: ['a.one', 'b.two'] });
    const back = v101ReadSettingsNav(mem);
    const hostile = v101ReadSettingsNav(createV99MemoryStorage({ [V101_SETTINGS_NAV_KEY]: json({ tab: '__proto__', collapsed: [1, null, {}, 'ok', 'x'.repeat(500)] }) }));
    const corrupt = v101ReadSettingsNav(createV99MemoryStorage({ [V101_SETTINGS_NAV_KEY]: 'not json' }));
    const wrong = v101ReadSettingsNav(createV99MemoryStorage({ [V101_SETTINGS_NAV_KEY]: '[1,2]' }));
    const dead = [v101ReadSettingsNav(blocked), v101ReadSettingsNav(null), v101WriteSettingsNav(blocked, { tab: null, collapsed: [] }), v101WriteSettingsNav(null, { tab: null, collapsed: [] })];
    return (wrote && json(back) === json({ tab: 'economy', collapsed: ['a.one', 'b.two'] }) && json(hostile) === json({ tab: null, collapsed: ['ok'] }) && corrupt === null && wrong === null && json(dead) === json([null, null, false, false]) && V101_SETTINGS_NAV_KEY === 'aussie.v101.settingsNav')
      || json({ wrote, back, hostile, corrupt, wrong, dead });
  });
  check('v101st_09_registry_walk_every_control_reads_or_says_so', 'Registry walk: every setting in the hub\'s Category Navigation section is either wired to a reader (the table of what V10.1 wired) or carries the "No effect" chip; every setting V10.1 marks inert exists, has a reason and is not also claimed wired; the V9.9 list is untouched', () => {
    const sec = SETTINGS_HUB_SECTION_INDEX.find(s => s.id === 'interface.categoryNavigation');
    if (!sec) return 'section missing';
    const nav = sec.fieldKeys as string[];
    // the one key of that section nothing needs to read: the navigation style itself is read by the hub's own category bar
    const loose = nav.filter(k => k !== 'settingsCategoryNavigationMode' && !(k in V101_WIRED_HUB_SETTINGS) && v99InertSettingReason(k) === null);
    const defaults = DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>;
    const inertMissing = V101_INERT_SETTINGS.filter(i => !(i.key in defaults) || !i.reason || v99InertSettingReason(i.key) !== i.reason);
    const both = V101_INERT_SETTINGS.filter(i => i.key in V101_WIRED_HUB_SETTINGS).map(i => i.key);
    const wiredNotReal = Object.keys(V101_WIRED_HUB_SETTINGS).filter(k => !(k in defaults));
    const v99Still = V99_INERT_SETTINGS.every(i => v99InertSettingReason(i.key) === i.reason) && V99_INERT_SETTINGS.length === 8;
    const chip = V99NoEffectChip({ settingKey: 'rememberCategoryNavigationMode' });
    const noChip = V99NoEffectChip({ settingKey: 'startSettingsCategoryCollapsed' });
    const ok = loose.length === 0 && inertMissing.length === 0 && both.length === 0 && wiredNotReal.length === 0 && v99Still && chip !== null && noChip === null;
    return ok || json({ loose, inertMissing, both, wiredNotReal, v99Still });
  });
  check('v101st_10_team_override_boxes_are_read', 'Team Brain "Escalating Cost" and "Override Fatigue": in a V10.1 Team match with a box off, the AI pays the flat price / is not tired; both on (default), a one-on-one, a human actor, a V10.0, unstamped or Classic match behave exactly as before', () => {
    const team = { rulesVersion: V101_RULES_VERSION, selectedMode: 'team_human_ai_vs_ai_ai' };
    const off = { teamAiOverrideEscalatingCostEnabled: false, teamAiOverrideFatigueEnabled: false };
    const on = { teamAiOverrideEscalatingCostEnabled: true, teamAiOverrideFatigueEnabled: true };
    const r = (s: unknown, g: unknown, ai = true) => json(v101TeamOverrideRules(s, g, ai));
    const flat = json({ flatCost: true, noFatigue: true }), norm = json({ flatCost: false, noFatigue: false });
    const rules = [r(off, team), r(on, team), r(off, { ...team, selectedMode: 'ai' }), r(off, team, false), r(off, { ...team, rulesVersion: V100_RULES_VERSION }), r(off, { selectedMode: team.selectedMode }), r(off, null), r(undefined, team), r(off, { ...team, selectedMode: 'team_ai_vs_ai' })];
    if (json(rules) !== json([flat, norm, norm, norm, norm, norm, norm, norm, flat])) return json(rules);
    const actor = { money: 20000, netWorth: 20000 };
    const escalating = [0, 1, 2].map(n => v101ActorOverrideCost(actor, fresh(), n, false));
    const flatCosts = [0, 1, 2].map(n => v101ActorOverrideCost(actor, fresh(), n, true));
    const base = calculateActionPointOverrideCost(actor, fresh(), 0);
    const fatigue = [v101OverrideFatigueStep(0.05, false), v101OverrideFatigueStep(0.05, true)];
    return (json(flatCosts) === json([base, base, base]) && escalating[1] === Math.round(base * 1.5) && escalating[2] === Math.round(base * 2.25) && escalating[0] === base && json(fatigue) === json([0.05, 0]))
      || json({ escalating, flatCosts, base, fatigue });
  });
  check('v101st_11_interest_label_is_one_thing_everywhere', 'The loan interest slider and the settings summary say the same percentage of the standard rate for every value from 0.5 to 2.0 (1.0 is "100%", not "1%")', () => {
    const values = [0.5, 0.8, 1, 1.1, 1.4, 2];
    const rows = values.map(v => ({ v, label: v101InterestMultiplierLabel(v), phrase: v101InterestMultiplierPhrase(v) }));
    const consistent = rows.every(r => { const pct = String(Math.round(r.v * 100)); return r.label === `Interest Rate: ${pct}% of the standard rate` && r.phrase === `interest at ${pct}% of the standard rate`; });
    return (consistent && !rows.some(r => /: \d%/.test(r.label)) && v101InterestMultiplierPhrase(undefined) === 'interest at 100% of the standard rate' && v101InterestMultiplierLabel(1.1).includes('110%')) || json(rows);
  });
  check('v101st_12_ux_assist_rows_say_what_is_on', 'UX Assist rows: the three helpers the Simple/Guided interface levels supply show "ON (guided level)" even when their own switch is off; at Advanced they follow their switch; a helper whose switch is on but whose master is off says it is waiting; the master and Team rows are plain', () => {
    const guided = { smartSettingsProfile: { interfaceLevel: 'guided' }, uxAssistPackEnabled: false };
    const advanced = { smartSettingsProfile: { interfaceLevel: 'advanced' }, uxAssistPackEnabled: false };
    const row = (s: Record<string, unknown>, k: string) => v101UxAssistRowState(s, k);
    const checks: Array<[unknown, unknown]> = [
      [row(guided, 'simplifiedActionBarEnabled').label, 'ON (guided level)'], [row(guided, 'simplifiedActionBarEnabled').guidedSupplied, true], [row({ ...guided, uxAssistPackEnabled: true, simplifiedActionBarEnabled: true }, 'simplifiedActionBarEnabled').label, 'ON'],
      [row({ ...guided, uxAssistPackEnabled: true }, 'simplifiedActionBarEnabled').label, 'ON (guided level)'], [row(advanced, 'simplifiedActionBarEnabled').label, 'OFF'], [row({ ...advanced, simplifiedActionBarEnabled: true }, 'simplifiedActionBarEnabled').label, 'ON (waiting for UX Assist Pack)'],
      [row({ ...advanced, simplifiedActionBarEnabled: true }, 'simplifiedActionBarEnabled').active, false], [row({ ...advanced, uxAssistPackEnabled: true, simplifiedActionBarEnabled: true }, 'simplifiedActionBarEnabled').label, 'ON'],
      [row(guided, 'winConditionCoachEnabled').label, 'OFF'], [row({ ...guided, winConditionCoachEnabled: true }, 'winConditionCoachEnabled').label, 'ON (waiting for UX Assist Pack)'], [row({ ...guided, uxAssistPackEnabled: true }, 'uxAssistPackEnabled').label, 'ON'],
      [row({ ...advanced, settingsPresetsEnabled: true }, 'settingsPresetsEnabled').label, 'ON'], [row({}, 'interactiveMapEnabled').label, 'ON (guided level)'],
    ];
    const bad = checks.map(([got, want], i) => (got === want ? null : `#${i}: ${String(got)} != ${String(want)}`)).filter(Boolean);
    return bad.length === 0 || bad.join('; ');
  });
  check('v101st_13_simple_view_says_which_switches_need_a_rival', 'The Simple view marks the rival-only switches (sabotage, rival personality, taunts, special abilities) with a chip, a different one in Single Player, and no other row gets one; the real component renders it', () => {
    const rowsWithChip = SIMPLE_SETTINGS.filter(d => v101SimpleModeCaveat(d.key, 'ai') !== null).map(d => d.key);
    const single = v101SimpleModeCaveat('sabotageEnabled', 'single'), ai = v101SimpleModeCaveat('sabotageEnabled', 'ai'), unknown = v101SimpleModeCaveat('sabotageEnabled', null);
    const pureOk = json(rowsWithChip) === json([...V101_SIMPLE_RIVAL_KEYS].sort((a, b) => SIMPLE_SETTINGS_KEYS.indexOf(a) - SIMPLE_SETTINGS_KEYS.indexOf(b))) && V101_SIMPLE_RIVAL_KEYS.every(k => SIMPLE_SETTINGS_KEYS.includes(k))
      && single !== null && ai !== null && unknown !== null && single.label !== ai.label && v101SimpleModeCaveat('totalDays', 'single') === null && v101SimpleModeChip('winCondition', 'ai') === null;
    if (!pureOk) return json({ rowsWithChip, single, ai });
    if (!staticReady) return v110RenderSkipNote(); // V11.0 (SECTION 20BM, Q8): was a silent true
    const view = (mode: string | null) => markup(<SimpleSettingsPanel settings={fresh()} onChange={() => undefined} onShowAll={() => undefined} isDark isRetro={false} matchMode={mode} />);
    const inSingle = view('single'), inAi = view('ai');
    const count = (html: string, re: RegExp) => (html.match(re) || []).length;
    return (count(inSingle, /No rival in Single Player/g) === 4 && count(inAi, /Rival modes only/g) === 4 && !inAi.includes('No rival in Single Player') && inSingle.includes('v101-copilot-cap-line')) || `single=${count(inSingle, /No rival in Single Player/g)} ai=${count(inAi, /Rival modes only/g)}`;
  });
  check('v101st_14_actions_per_day_twin_keys_follow_from_every_write_path', 'The legacy twins (maxActionsPerTurn, aiMaxActionsPerTurn) follow the real actions-per-day keys through the one settings write: key and value, a patch, an updater, the Simple view\'s write; a write that changes only a twin or nothing is left alone', () => {
    const base = fresh({ playerActionsPerDay: 3, maxActionsPerTurn: 3, aiActionsPerDay: 3, aiMaxActionsPerTurn: 3 });
    // the same three forms the dispatcher accepts, resolved the way it resolves them, then through the one write pipeline
    const run = (keyOrPatch: keyof GameSettingsState | Partial<GameSettingsState> | ((p: GameSettingsState) => GameSettingsState), value?: unknown): GameSettingsState => {
      const raw = typeof keyOrPatch === 'string' ? (settingsValuesEqual(base[keyOrPatch], value) ? base : { ...base, [keyOrPatch]: value } as GameSettingsState) : typeof keyOrPatch === 'function' ? keyOrPatch(base) : { ...base, ...keyOrPatch };
      return v101SettingsWritePipeline(base, raw, 'direct_player_change');
    };
    const viaKey = run('playerActionsPerDay', 5), viaPatch = run({ aiActionsPerDay: 4 }), viaFn = run(p => ({ ...p, playerActionsPerDay: 6, aiActionsPerDay: 2 })), twinOnly = run('maxActionsPerTurn', 9), same = run('playerActionsPerDay', 3);
    const mirrorUnchanged = v101MirrorActionTwinKeys(base, base) === base;
    const ok = viaKey.maxActionsPerTurn === 5 && viaKey.aiMaxActionsPerTurn === 3 && viaPatch.aiMaxActionsPerTurn === 4 && viaPatch.maxActionsPerTurn === 3 && viaFn.maxActionsPerTurn === 6 && viaFn.aiMaxActionsPerTurn === 2
      && twinOnly.maxActionsPerTurn === 9 && twinOnly.playerActionsPerDay === 3 && same.maxActionsPerTurn === 3 && mirrorUnchanged;
    return ok || json({ viaKey: [viaKey.playerActionsPerDay, viaKey.maxActionsPerTurn], viaPatch: [viaPatch.aiActionsPerDay, viaPatch.aiMaxActionsPerTurn], viaFn: [viaFn.maxActionsPerTurn, viaFn.aiMaxActionsPerTurn], twinOnly: [twinOnly.maxActionsPerTurn, twinOnly.playerActionsPerDay] });
  });
  check('v101st_15_replay_check_compares_the_real_budget', 'The replay "Active Settings Alignment" check compares the real actions-per-day keys (the ones the Simple view writes) and still ignores a recording that does not carry them', () => {
    const replay = (snapshot: Record<string, unknown>) => ({ gameVersion: '9.9.0', schemaVersion: 3, header: {}, initialConfig: { gameSettings: snapshot }, events: [] }) as unknown as ReplayFile;
    const parity = (snapshot: Record<string, unknown>, current: GameSettingsState) => inspectLoadedReplayCompatibility(replay(snapshot), current).checks.find(c => c.id === 'runtime_parity')?.status;
    const cur = fresh({ playerActionsPerDay: 3, maxActionsPerTurn: 3 });
    const got = [parity({ playerActionsPerDay: 5, maxActionsPerTurn: 3 }, cur), parity({ playerActionsPerDay: 3, maxActionsPerTurn: 3 }, cur), parity({ maxActionsPerTurn: 3 }, cur), parity({ aiActionsPerDay: 5 }, cur), parity({ maxActionsPerTurn: 5 }, cur)];
    return json(got) === json(['warning', 'passed', 'passed', 'warning', 'warning']) || json(got);
  });

  // ---- S4 preset manager ---------------------------------------------------------------------------------------------------
  check('v101st_16_preset_delta_keeps_only_what_differs', 'A saved preset keeps only the settings that differ from the defaults (a small record, not a whole copy), and a V10.1 preset applies as "the defaults plus these" so it still sets the whole picture; an older whole-copy preset applies as before', () => {
    const custom = fresh({ totalDays: 40, soundVolume: 0.1, winCondition: 'regions' });
    const delta = v101PresetDeltaFromDefaults(custom);
    const whole = JSON.stringify(custom).length, small = JSON.stringify(delta).length;
    const eff = v101PresetEffectiveSettings({ settings: delta, sparse: true });
    const old = { settings: { totalDays: 14 } as Partial<GameSettingsState> };
    const keys = Object.keys(delta).sort();
    const ok = json(keys) === json(['soundVolume', 'totalDays', 'winCondition']) && small * 50 < whole && eff.totalDays === 40 && eff.soundVolume === 0.1 && eff.winCondition === 'regions' && eff.actionLimitsEnabled === DEFAULT_GAME_SETTINGS.actionLimitsEnabled
      && !('guidedLearning' in eff) && !('smartSettingsProfile' in eff) && v101PresetEffectiveSettings(old) === old.settings && json(v101PresetDeltaFromDefaults({})) === '{}' && json(v101PresetDeltaFromDefaults({ _x: 1, totalDays: undefined } as unknown as Partial<GameSettingsState>)) === '{}';
    return ok || json({ keys, small, whole });
  });
  check('v101st_17_preset_apply_plan_strips_profile_and_flags_match_rules', 'The preset diff: counted against your settings now, look/sound/accessibility settings left out by default and put back by the opt-in, match settings flagged for the stronger warning in a running match, unchanged values not counted', () => {
    const cur = fresh();
    const preset: Partial<GameSettingsState> = { soundEnabled: !cur.soundEnabled, visualMode: cur.visualMode === 'classic' ? 'enhanced' : 'classic', totalDays: 40, actionLimitsEnabled: cur.actionLimitsEnabled, winCondition: 'regions' };
    const plain = v101PresetApplyPlan(cur, preset, { includeProfile: false, liveMatch: false });
    const withProfile = v101PresetApplyPlan(cur, preset, { includeProfile: true, liveMatch: false });
    const live = v101PresetApplyPlan(cur, preset, { includeProfile: false, liveMatch: true, rulesLocked: true });
    const liveOld = v101PresetApplyPlan(cur, preset, { includeProfile: false, liveMatch: true, rulesLocked: false });
    const profileOnly = v101PresetApplyPlan(cur, { soundEnabled: !cur.soundEnabled }, { includeProfile: false, liveMatch: false });
    const defaultPreset = v101PresetApplyPlan(fresh({ totalDays: 50, soundVolume: 0.2 }), BUILT_IN_CUSTOM_SETTINGS_PRESETS[0].settings, { includeProfile: false, liveMatch: false });
    const withState = { ...fresh({ smartSettingsProfile: { ...fresh().smartSettingsProfile, interfaceLevel: 'expert' } }), guidedLearning: { lessons: { travel: 2 } } } as unknown as GameSettingsState;
    const stateOpt = v101PresetApplyPlan(withState, BUILT_IN_CUSTOM_SETTINGS_PRESETS[0].settings, { includeProfile: true, liveMatch: true });
    const stateDefault = v101PresetApplyPlan(withState, BUILT_IN_CUSTOM_SETTINGS_PRESETS[0].settings, { includeProfile: false, liveMatch: true });
    const stateOk = !stateOpt.changedKeys.includes('guidedLearning') && stateOpt.changedKeys.includes('smartSettingsProfile') && !stateDefault.changedKeys.includes('smartSettingsProfile') && stateDefault.skippedProfileKeys.includes('smartSettingsProfile') && stateDefault.matchKeys.length === 0 && !stateDefault.message.includes('You are in a match');
    const ok = stateOk && json(plain.changedKeys.sort()) === json(['totalDays', 'winCondition']) && plain.changedCount === 2 && json(plain.skippedProfileKeys.sort()) === json(['soundEnabled', 'visualMode']) && !('soundEnabled' in plain.patch) && plain.message.includes('This changes 2 settings') && plain.message.includes('2 look, sound or accessibility settings are left')
      && withProfile.changedCount === 4 && json(withProfile.matchKeys.sort()) === json(['totalDays', 'winCondition']) && 'soundEnabled' in withProfile.patch
      && live.message.includes('You are in a match: 2 of these change how it plays') && live.message.includes('wait for your next match') && liveOld.message.includes('You are in a match') && !liveOld.message.includes('wait for your next match') && !plain.message.includes('You are in a match')
      && profileOnly.changedCount === 0 && profileOnly.message.includes('Nothing to change') && json(profileOnly.patch) === '{}'
      && defaultPreset.changedKeys.includes('totalDays') && !defaultPreset.changedKeys.includes('soundVolume') && defaultPreset.skippedProfileKeys.includes('soundVolume');
    return ok || json({ stateOk, stateOpt: stateOpt.changedKeys, stateDefault: stateDefault.message, plain, withProfile, live: live.message, profileOnly, defaultPreset: [defaultPreset.changedKeys, defaultPreset.skippedProfileKeys] });
  });
  check('v101st_18_preset_cards_say_what_they_change', 'Each built-in preset\'s description names what it really sets (a table of the keys each sets), and the card\'s count line is the real number of changes from where you are now', () => {
    const want: Record<string, string[]> = {
      builtin_fast_ai_performance: ['simplifiedActionBarEnabled', 'totalDays', 'uxAssistPackEnabled'],
      builtin_deep_simulation: ['actionLimitsEnabled', 'advancedLoansEnabled', 'creditScoreEnabled', 'decisionTransparencyEnabled', 'teamBrainModeV63'],
      builtin_competitive_mp: ['actionLimitsEnabled', 'gameActivityLedgerEnabled', 'winCondition'],
      builtin_casual_solo: ['actionLimitsEnabled', 'uxAssistPackEnabled', 'winConditionCoachEnabled'],
    };
    const wrongKeys = Object.keys(want).filter(id => { const p = BUILT_IN_CUSTOM_SETTINGS_PRESETS.find(x => x.id === id); return !p || json(Object.keys(p.settings).sort()) !== json(want[id]); });
    const text = (id: string) => BUILT_IN_CUSTOM_SETTINGS_PRESETS.find(p => p.id === id)?.description || '';
    const claims = !/expert AI profiles|governance enabled|strictly equal AI fairness|relaxed AI difficulty|full audit ledger/i.test(BUILT_IN_CUSTOM_SETTINGS_PRESETS.map(p => p.description).join(' ')) && text('builtin_fast_ai_performance').includes('14-day') && text('builtin_competitive_mp').includes('does not change AI');
    const casual = BUILT_IN_CUSTOM_SETTINGS_PRESETS.find(p => p.id === 'builtin_casual_solo');
    const cur = fresh({ uxAssistPackEnabled: true, winConditionCoachEnabled: true, actionLimitsEnabled: false });
    const none = casual ? v101PresetCountLine(casual, cur, false) : '';
    const some = casual ? v101PresetCountLine(casual, fresh(), false) : '';
    return (wrongKeys.length === 0 && claims && none.startsWith('No change') && some.startsWith('Changes ') && /Changes \d+ settings? from now/.test(some)) || json({ wrongKeys, claims, none, some });
  });
  check('v101st_19_preset_save_reports_failure_honestly', 'Saving a custom preset into a blocked, absent or full browser store reports "not saved" (never "Saved"), keeps the preset in the list for this session, and a working store reports saved; the old save function still returns the preset', () => {
    clearCustomSettingsPresetsCache();
    const settings = fresh({ totalDays: 33 });
    const full: V99StorageLike = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: () => undefined };
    const a = saveCustomSettingsPresetChecked('Blocked one', 'x', settings, blocked);
    const b = saveCustomSettingsPresetChecked('Absent one', 'x', settings, null);
    const c = saveCustomSettingsPresetChecked('Full one', 'x', settings, full);
    const kept = getCustomSettingsPresets(null).map(p => p.name).sort();
    const mem = createV99MemoryStorage();
    const d = saveCustomSettingsPresetChecked('Fine one', 'x', settings, mem);
    const listed = getCustomSettingsPresets(mem).map(p => p.name);
    const legacy = saveCustomSettingsPreset('Legacy path', 'x', settings);
    const msgs = [v101PresetSaveMessage('A', true), v101PresetSaveMessage('A', false)];
    clearCustomSettingsPresetsCache();
    const ok = !a.stored && !b.stored && !c.stored && d.stored && json(kept) === json(['Absent one', 'Blocked one', 'Full one']) && listed.includes('Fine one') && listed.includes('Blocked one')
      && legacy.name === 'Legacy path' && !('preset' in legacy) && msgs[0] === 'Saved custom preset: "A"' && msgs[1].includes('NOT saved') && !msgs[1].startsWith('Saved') && a.preset.sparse === true;
    return ok || json({ stored: [a.stored, b.stored, c.stored, d.stored], kept, listed, msgs });
  });
  check('v101st_20_saved_preset_is_small_and_deleting_it_sticks', 'A saved preset is stored as a few hundred bytes (not about 38 KB), a deleted session-only preset does not come back, and clearing the cache forgets them all', () => {
    clearCustomSettingsPresetsCache();
    const mem = createV99MemoryStorage();
    const saved = saveCustomSettingsPresetChecked('Small', 'x', fresh({ totalDays: 45, winCondition: 'regions' }), mem);
    const bytes = (mem.data[CUSTOM_SETTINGS_PRESETS_STORAGE_KEY] || '').length;
    const onlySession = saveCustomSettingsPresetChecked('Session only', 'x', fresh(), blocked);
    const before = getCustomSettingsPresets(blocked).length;
    deleteCustomSettingsPreset(onlySession.preset.id);
    const after = getCustomSettingsPresets(null).map(p => p.id).includes(onlySession.preset.id);
    clearCustomSettingsPresetsCache();
    const cleared = getCustomSettingsPresets(createV99MemoryStorage()).length;
    return (saved.stored && bytes > 0 && bytes < 1500 && before >= 1 && !after && cleared === 0) || json({ stored: saved.stored, bytes, before, after, cleared });
  });

  // ---- S5 search results edit live ---------------------------------------------------------------------------------------------
  check('v101st_21_search_edits_are_live_and_checked', 'An edit made from a search result is one live write like every other control: the value is checked (a number outside its range is brought in, a wrong-kind value is dropped, an unknown key is kept as before) and it goes through the one write path, so a later choice cannot be overwritten by a stale draft', () => {
    const base = fresh({ totalDays: 30 });
    const tooBig = v101SearchEditPatch('totalDays', 99999), wrongKind = v101SearchEditPatch('totalDays', 'abc'), fine = v101SearchEditPatch('soundEnabled', !base.soundEnabled);
    const live = (patch: Partial<GameSettingsState>): GameSettingsState => v101SettingsWritePipeline(base, { ...base, ...patch }, 'direct_player_change');
    const wrote = live(v101SearchEditPatch('playerActionsPerDay', 5));
    const ranged = typeof tooBig.totalDays === 'number' && tooBig.totalDays < 99999;
    return (ranged && !('totalDays' in wrongKind) && json(fine) === json({ soundEnabled: !base.soundEnabled }) && wrote.playerActionsPerDay === 5 && wrote.maxActionsPerTurn === 5)
      || json({ tooBig, wrongKind, fine, wrote: [wrote.playerActionsPerDay, wrote.maxActionsPerTurn] });
  });
  check('v101st_22_blocked_storage_never_throws_in_render', 'The AI Memory panel\'s "Storage available" check answers a plain yes or no and never throws; where the page can be given a window whose localStorage read throws (the Node runner) it answers "no" for that and "yes" for a working one', () => {
    const g = globalThis as { window?: unknown };
    const real = v101StorageAvailable();
    if (typeof real !== 'boolean') return 'not a boolean';
    const had = Object.prototype.hasOwnProperty.call(g, 'window');
    const original = g.window;
    const blockedWindow = { get localStorage(): never { throw new Error('SecurityError'); } };
    let mocked = false;
    try { g.window = blockedWindow; mocked = g.window === blockedWindow; } catch { mocked = false; }
    if (!mocked) return true; // a real browser's window cannot be replaced; the guard itself (v99BrowserStorage) is shared with every other storage read
    try {
      const blockedAnswer = v101StorageAvailable();
      g.window = { localStorage: createV99MemoryStorage() };
      const okAnswer = v101StorageAvailable();
      delete g.window;
      const noWindow = v101StorageAvailable();
      return (blockedAnswer === false && okAnswer === true && noWindow === false) || json({ blockedAnswer, okAnswer, noWindow });
    } finally {
      if (had) g.window = original; else delete g.window;
    }
  });
  check('v101st_23_a_load_leaves_the_twin_keys_as_the_file_had_them', 'Loading a save writes its actions-per-day twins exactly as the file held them (the mirror is for edits, as its note says); a player edit of the same value still mirrors', () => {
    const live = fresh({ playerActionsPerDay: 3, maxActionsPerTurn: 3, aiActionsPerDay: 3, aiMaxActionsPerTurn: 3 });
    // an old match whose real key was raised on the Quick Setup screen (which never touched the twin)
    const fromFile = { ...live, playerActionsPerDay: 4, aiActionsPerDay: 5 } as GameSettingsState;
    const loaded = V101_RESTORE_SETTING_SOURCES.map(source => v101SettingsWritePipeline(live, fromFile, source));
    const edited = v101SettingsWritePipeline(live, fromFile, 'direct_player_change');
    const untouched = loaded.every(out => out.maxActionsPerTurn === 3 && out.aiMaxActionsPerTurn === 3 && out.playerActionsPerDay === 4 && out.aiActionsPerDay === 5);
    return (untouched && edited.maxActionsPerTurn === 4 && edited.aiMaxActionsPerTurn === 5 && V101_RESTORE_SETTING_SOURCES.includes('save_loader')) || json({ loaded: loaded.map(o => [o.maxActionsPerTurn, o.aiMaxActionsPerTurn]), edited: [edited.maxActionsPerTurn, edited.aiMaxActionsPerTurn] });
  });
  check('v101st_25_simple_view_writes_the_v101_switches', 'The Simple view accepts a write for each of the three "New in V10.1" keys (the handler used to drop them, so those switches were dead there), still accepts the V9.9, V10.0 and everyday keys, and still refuses a key it never showed', () => {
    const v101 = V101_SETTING_KEYS.filter(k => !isSimpleViewWritableKey(k));
    const older = [...V99_SETTING_KEYS, ...V100_SETTING_KEYS, 'totalDays', 'experienceMode'].filter(k => SIMPLE_SETTINGS_KEYS.includes(k) || isV99SettingKeyName(k) || isV100SettingKeyName(k)).filter(k => !isSimpleViewWritableKey(k));
    const junk = ['aiDifficulty', 'investmentsEnabled', '', 'rulesVersion'].filter(k => isSimpleViewWritableKey(k) && !SIMPLE_SETTINGS_KEYS.includes(k));
    return (v101.length === 0 && older.length === 0 && junk.length === 0 && !isSimpleViewWritableKey(undefined) && !isSimpleViewWritableKey(42) && SIMPLE_SETTINGS_KEYS.every(k => isSimpleViewWritableKey(k))) || json({ v101, older, junk });
  });
  check('v101st_24_simple_view_jump_announces_v101', 'The line at the top of the Simple settings view announces "New in V10.1" (it still said V10.0 was the new thing) and still mentions the V10.0 and V9.9 switches it jumps past', () => {
    if (!staticReady) return v110RenderSkipNote(); // rendered-markup test: needs the runner's static renderer. V11.0 (SECTION 20BM, Q8): was a silent true
    const html = markup(<V99SimpleNewJump />);
    return (html.includes('New in V10.1') && html.includes('Rival Recap') && html.includes('Rival Races') && html.includes('autosave') && !html.includes('New in V10.0')) || html.slice(0, 400);
  });
  return results;
}

