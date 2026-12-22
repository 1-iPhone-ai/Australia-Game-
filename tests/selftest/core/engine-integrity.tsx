// <imports> written by `npm run imports`: do not edit this block
import { VERSION_CONSTANTS } from '../../../src/game/data/regions-challenges-goods';
import { type PlayerTrackedObjective, type RngStreamState, type UnscopedRngIncident } from '../../../src/game/data/types';
import { createDefaultGameSettings } from '../../../src/game/data/default-settings';
import {
  drawGameplayRandom, drawGameRandom, globalDeterministicCounters, globalRngRegistry, type RecordedRandomDraw, setGlobalDeterministicCounters,
  setRngMasterSeed,
} from '../../../src/game/core/helpers';
import {
  computeReplayChecksum, migrateReplayFileWithReport, reexecuteReplayMatch, REPLAY_SCHEMA_VERSION, type ReplayCheckpoint, type ReplayFile,
  type ReplayInitialConfigSnapshot, type SaveGameData, seekReplayToSequenceDeterministic, spawnMatchBranchFromCheckpoint,
} from '../../../src/game/saves/save-load-replay';
import { type ActorState, gameStateReducer } from '../../../src/game/rules/actions-and-reducer';
import { type ExtendedGameState, initialGameState, sanitizeAutoModeRuntimeState } from '../../../src/game/rival/decision-systems';
import { createSeedGenome, runMatch, TUNING_LAB_GOALS } from '../../../src/game/advice/ask-the-game';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { LEARNING_CONCEPTS } from '../../../src/game/screens/guided-learning';
import {
  createV95SaveFixture, decideAiTurnWatchdog, V95_EXISTING_SUITES, V95_SURFACE_ERRORS, type V95CheckResult, type V95ReleaseSection, type V95Severity,
  type V95SuiteSpec, v95WithIsolatedGlobals, verifySaveLoadCandidate,
} from '../../../src/game/saves/stability-and-release-checks';
import { isToastShown } from '../../../src/game/saves/session-safety';
import { V99ToastLaneBelow } from '../../../src/game/screens/play-screen-v99';
import { V100_RULES_VERSION } from '../../../src/game/data/foundations-v100';
import { isV101Match, V101_RULES_VERSION } from '../../../src/game/data/foundations-v101';
import {
  runIsolatedSuite, V101_DOWNLOAD_REVOKE_MS, V101_ERROR_NET_BOUNDARY_WINDOW_MS, V101_ERROR_NET_MIN_GAP_MS, V101_LAB_SKIP, V101_MAX_EVENT_RNG_DRAWS,
  V101_PAINT_FALLBACK_MS, V101_PAINT_HIDDEN_MS, V101_SOURCE_SCAN_SKIPS, v101AdvisorActive, v101AfterNextPaint, v101DescribeErrorEvent,
  type V101DownloadEnv, V101ErrorNet, v101ErrorNetDecision, v101ErrorNetHandle, type V101ErrorNetReason, V101ErrorNetView, type V101ErrorReport,
  v101LoadPreflight, v101NewErrorNetState, v101NextTimelineId, v101NoteBoundaryCatch, v101RegistrylessLoadSeed, v101ReplayConfigMatchFields,
  v101ReplayMatchId, v101RunLabReleaseOwn, v101RunLabSpec, v101SuiteRows, v101TriggerDownload, v101WatchdogStart, v101WatchdogTick,
  v101WatchdogTicksEnough, withReplayGlobals,
} from '../../../src/game/core/engine-integrity';
import { AustraliaGame } from '../../../src/game/app/australia-game';
import { runV9GuidedLearningSelfTests } from '../screens/guided-learning';
import { buildReleaseReadinessReport, runV95ExistingSuite } from '../saves/stability-and-release-checks';
import { v101RenderStatic, v101StaticRendererReady } from '../world/world-layer-honesty';
import { v110IsSkipNote, v110RenderSkipNote } from '../screens/find-anything';
// </imports>

/**
 * Runs every registered suite for the LAB button, each isolated from the live match and each in its own try / catch, so one suite that throws shows as
 * one failed row instead of losing every result. The list IS the registry (it was a hand-written list that had drifted to about half of it).
 */
export function runV101LabSuites(specs: readonly V95SuiteSpec[] = V95_EXISTING_SUITES, includeReleaseOwn: boolean = true): V9SelfTestResult[] {
  const out: V9SelfTestResult[] = [];
  for (const spec of specs) out.push(...v101RunLabSpec(spec));
  if (includeReleaseOwn) out.push(...v101RunLabReleaseOwn());
  return out;
}


/**
 * Every exported suite function (run...SelfTests / run...DevTests), and where it runs: the id of its row in V95_EXISTING_SUITES, 'async-lab' (the LAB
 * button's async list), 'release' / 'fidelity' (run by the release check itself) or 'part-of:<suite>' (called by that suite). A suite function that is
 * in none of these is an orphan: tools/selftest/registry-integrity.mjs fails on it, and the v101en registry test fails on a registry row that is not listed here.
 */
export const V101_SUITE_MANIFEST: ReadonlyArray<readonly [string, string]> = [
  ['runV96ExperienceModesSelfTests', 'v96em'], ['runV96ChallengeDecisionSelfTests', 'v96cd'], ['runV96ChallengeContentSelfTests', 'v96ex'],
  ['runV96MapMotionSoundSelfTests', 'v96mf'], ['runV96OpponentMindSelfTests', 'v96om'], ['runV96MatchShapeSelfTests', 'v96mt'],
  ['runV96GuidedFirstRunSelfTests', 'v96fr'], ['runV96PerformanceSelfTests', 'v96pf'], ['runV97CorrectnessSweepSelfTests', 'v97cs'],
  ['runV98CampaignStateSelfTests', 'v98c1'], ['runV99FoundationsSelfTests', 'v99fx'], ['runV99TrustworthyAdviceSelfTests', 'v99ad'],
  ['runV99MatchFlowSelfTests', 'v99mf'], ['runV99SessionSafetySelfTests', 'v99ss'], ['runV99PlayScreenRulesSelfTests', 'v99ps'],
  ['runV99MatchRecoverySelfTests', 'v99mr'], ['runV99MatchJournalSelfTests', 'v99mj'], ['runV99TurnDigestSelfTests', 'v99td'],
  ['runV100FoundationsSelfTests', 'v100fx'], ['runV100RivalRacesSelfTests', 'v100rr'],
  ['runV101FoundationsSelfTests', 'v101fx'], ['runV101EconomySelfTests', 'v101ec'], ['runV101RivalSelfTests', 'v101rv'],
  ['runV101MatchRulesSelfTests', 'v101ru'], ['runV101FirstRunSelfTests', 'v101fr'], ['runV101PlayScreenSelfTests', 'v101ui'],
  ['runV101SettingsSelfTests', 'v101st'], ['runV101AdviceSelfTests', 'v101ai'], ['runV101WorldSelfTests', 'v101wl'],
  ['runV101ContentSelfTests', 'v101ct'], ['runV101EngineSelfTests', 'v101en'],
  ['runV110FindAnythingSelfTests', 'v110fa'], // V11.0 (SECTION 20BM)
  ['runV113SettingsLayersSelfTests', 'v113sl'], // V11.0 (SECTION 20BO)
  ['runV114WhatsInTheGameSelfTests', 'v114wg'], // V11.0 (SECTION 20BQ)
  ['runV115DockedPanelSelfTests', 'v115dp'], // V11.0 (SECTION 20BS)
  ['runV116SwitchOverSelfTests', 'v116so'], // V11.0 (SECTION 20BW)
  ['runV102StrategicInfrastructureNetworksSelfTests', 'v102'], ['runV103NationalMegaprojectSelfTests', 'v103'], ['runV104NationalDevelopmentSelfTests', 'v104'],
  ['runV105InnovationCapabilitiesSelfTests', 'v105'], ['runV106ResilienceSystemicRiskSelfTests', 'v106'], ['runV107DynamicNationalPrioritiesSelfTests', 'v107'],
  ['runV108RegionalCompetitionSelfTests', 'v108'], ['runV109StrategicCapitalSelfTests', 'v109'], ['runV1010WorkforceHumanCapitalSelfTests', 'v1010'],
  ['runV1011AdaptiveGovernanceSelfTests', 'v1011'], ['runV1012PublicFinanceSelfTests', 'v1012'], ['runV1013HouseholdsLivingStandardsSelfTests', 'v1013'],
  ['runV101IndustriesSupplyChainsSelfTests', 'v101'], ['runV100NationalSystemsSelfTests', 'v100'], ['runV94GameFeelPolishSelfTests', 'v94'],
  ['runV93ContentReplayabilitySelfTests', 'v93'], ['runV9GuidedLearningSelfTests', 'v92'], ['runStrategicDepthBalanceSelfTests', 'v91'],
  ['runV9GameplayCohesionSelfTests', 'v9c'], ['runV9ExperienceSelfTests', 'v9x'], ['runRegionalFactions2SelfTests', 'rf2'],
  ['runLivingRegions2SelfTests', 'lr2'], ['runStrategicWorldReactionSelfTests', 'swr'], ['runDiplomacyNegotiation2SelfTests', 'dn2'],
  ['runSettingsIntelligence2SelfTests', 'si2'], ['runBackgroundAISelfTests', 'bg'], ['runGameIntelligence3SelfTests', 'gi3'],
  ['runTeamOsScenarioSelfTests', 'teamos'], ['runTeamIntelligence2SelfTests', 'ti2'], ['runGameIntelligence21SelfTests', 'gi21'],
  ['runGameIntelligence2SelfTests', 'gi2'], ['runReplayStudioSelfTests', 'replay'], ['runPlayerIntentLayerSelfTests', 'intent'],
  ['runCoPilotDevSelfTests', 'copilot'], ['runAiTuningLabSelfTests', 'tuning'],
  ['runAiMemoryPhase1SelfTests', 'memory'], ['runAiMemoryPhase2SelfTests', 'memory'], ['runAiMemoryPhase3SelfTests', 'memory'], ['runAiMemoryPhase4SelfTests', 'memory'],
  ['runAiMemoryPhase5SelfTests', 'memory'], ['runAiMemoryPhase6SelfTests', 'memory'], ['runAiMemoryPhase61SelfTests', 'memory'],
  ['runGameIntelligence2AsyncSelfTests', 'async-lab'], ['runGameIntelligence21AsyncSelfTests', 'async-lab'],
  ['runV95ReleaseReadinessSelfTests', 'release'], ['runV96HumanVsAiFidelitySelfTests', 'fidelity'],
  ['runCoPilotCategory1SelfTests', 'part-of:copilot'], ['runCoPilotCategory2SelfTests', 'part-of:copilot'], ['runCoPilotCategory3SelfTests', 'part-of:copilot'],
  ['runCoPilotCategory4SelfTests', 'part-of:copilot'], ['runCoPilotCategory5SelfTests', 'part-of:copilot'], ['runCoPilotCategory6SelfTests', 'part-of:copilot'],
  ['runCoPilotCategory7SelfTests', 'part-of:copilot'], ['runCoPilotCategory8SelfTests', 'part-of:copilot'], ['runCoPilotCategory9SelfTests', 'part-of:copilot'],
  ['runV1010WorkforceSelfTests', 'part-of:v1010'], ['runStateCapacitySelfTests', 'part-of:v1011'], // aliases of the V10.10 and V10.11 suites
  ['runAutoModeRuntimeDevTests', 'part-of:v101au'], ['runStrategyPlannerM6DevTests', 'part-of:v101sp'],
  // Suites that had no caller anywhere (they never ran, so a regression in them was invisible). Registered below as rows of their own.
  ['runAutoModeDevSelfTests', 'v101au'],
  ['runAiCommandCenterM4DevTests', 'unregistered:needs a real browser window (position clamping reads the viewport) and moves windows in the live manager; fails headless'],
  ['runAiCommandCenterM5DevTests', 'unregistered:needs a real browser window (overlay position tracking, keyboard focus) and moves windows in the live manager; fails headless'],
  ['runGlobalUISurfaceManagerDevTests', 'v101sm'], ['runStrategyPlannerDevTests', 'v101sp'], ['runStrategyPlannerM3DevTests', 'v101p3'],
  ['runStrategyPlannerM4DevTests', 'v101p4'], ['runStrategyPlannerM5DevTests', 'v101p5']
];


/**
 * Checks a registry against the manifest and (when the caller can list the module's exports) the exports against both.
 * Returns the problems found; an empty list means the registry is whole.
 */
export function v101CheckSuiteManifest(registry: readonly V95SuiteSpec[], manifest: ReadonlyArray<readonly [string, string]> = V101_SUITE_MANIFEST, exportedNames: readonly string[] | null = null): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  registry.forEach(spec => {
    if (ids.has(spec.id)) problems.push(`registry id ${spec.id} is used twice`);
    ids.add(spec.id);
    if (typeof spec.run !== 'function') problems.push(`registry row ${spec.id} has no run function`);
    if (!manifest.some(([, where]) => where === spec.id)) problems.push(`registry row ${spec.id} is not in V101_SUITE_MANIFEST`);
  });
  const named = new Set<string>();
  manifest.forEach(([fn, where]) => {
    if (named.has(fn)) problems.push(`${fn} is listed twice in the manifest`);
    named.add(fn);
    if (!where.startsWith('part-of:') && !where.startsWith('unregistered:') && where !== 'async-lab' && where !== 'release' && where !== 'fidelity' && !ids.has(where)) problems.push(`${fn} points at ${where}, which is not a registry row`);
  });
  if (exportedNames) exportedNames.filter(name => /^run\w*(SelfTests|DevTests)$/.test(name) && !named.has(name)).forEach(name => problems.push(`${name} is exported but is in no suite (add it to the registry and V101_SUITE_MANIFEST, or list it as part-of:<suite>)`));
  return problems;
}

export function v101SkipSourceScan(id: string): true {
  if (!V101_SOURCE_SCAN_SKIPS.includes(id)) V101_SOURCE_SCAN_SKIPS.push(id);
  return true;
}

export function runV101EngineSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true || v110IsSkipNote(r), detail: r === true ? '' : String(r) }); } // V11.0 (SECTION 20BM, Q8): a SKIPPED: note keeps V10.1's raw pass and says so; the LAB shows it as skipped
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const json = (v: unknown) => JSON.stringify(v);
  /** The whole shared RNG state and id counters as text: equal text means byte-identical state. */
  const liveSig = () => json({ streams: globalRngRegistry.exportStreamStates(), seed: globalRngRegistry.masterSeed, counters: { ...globalDeterministicCounters }, det: globalRngRegistry.isDeterministic, policy: globalRngRegistry.auditPolicy, scope: globalRngRegistry.scopeStack, incidents: globalRngRegistry.incidentLog.length });
  const primeLive = () => { setRngMasterSeed(777, true); drawGameplayRandom('World'); drawGameplayRandom('World'); drawGameplayRandom('Markets'); setGlobalDeterministicCounters({ ...globalDeterministicCounters, correlation: 41, replayActionsExecuted: 3 }); };
  /** A replay whose every event is a what-if fork: the reducer draws one random number per event, so a replay that touches the wrong registry shows at once. */
  const forkReplay = (n: number, worldSeed: number = 4321, config: Partial<ReplayInitialConfigSnapshot> = {}): ReplayFile => {
    const events = Array.from({ length: n }, (_, i) => ({ id: `en_e${i}`, sequence: i, category: 'create_whatif_timeline', day: 1, turn: i + 1, actorId: 'player', teamId: null, summary: `fork ${i}`, payload: {}, timestamp: 1 + i }));
    const file = {
      schemaVersion: REPLAY_SCHEMA_VERSION, gameVersion: VERSION_CONSTANTS.GAME_VERSION, matchId: 'v101en_fixture', createdAt: 1,
      initialConfig: { gameSettings: createDefaultGameSettings(), actorsById: {}, teamsById: {}, selectedMode: 'ai', aiDifficulty: 'medium', aiSeed: 1337, worldSeed, ...config },
      events, checkpoints: [{ id: 'c0', sequence: 0, day: 1, turn: 0, label: 'Match start', kind: 'match_start' }], finalResult: null, randomDraws: [], bookmarks: [], branches: []
    } as unknown as ReplayFile;
    file.checksum = computeReplayChecksum(file);
    return file;
  };
  const worldDraws = (runtime: { rngRegistryState?: Record<string, RngStreamState> }) => runtime.rngRegistryState?.World?.drawCount ?? -1;

  // ---- 1. Isolation ----------------------------------------------------------------------------------------------------------
  check('v101en_01_replay_seek_leaves_live_registry_untouched', 'A replay seek runs on the replay\'s own streams: the live registry, master seed and id counters are byte-identical afterwards', () => {
    primeLive();
    const before = liveSig();
    const r = seekReplayToSequenceDeterministic(forkReplay(6), 5, 'skip_invalid', false);
    const after = liveSig();
    return (before === after && worldDraws(r.runtime) === 5) || `live changed: ${before === after ? 'no' : 'yes'}, replay world draws ${worldDraws(r.runtime)} (want 5)`;
  });
  check('v101en_02_reexecution_leaves_live_registry_untouched', 'Run Re-Execution (every policy, including the one that reverts streams) leaves the live registry and counters byte-identical', () => {
    primeLive();
    const before = liveSig();
    const file = forkReplay(6);
    const reports = ['strict', 'skip_invalid', 'adaptive_fallback', 'force_reconstruction'].map(policy => reexecuteReplayMatch(file, policy));
    return (before === liveSig() && reports.every(r => r.totalEventsProcessed === 6)) || `live ${before === liveSig() ? 'same' : 'CHANGED'}, processed ${reports.map(r => r.totalEventsProcessed).join('/')}`;
  });
  check('v101en_03_same_replay_same_states_whatever_the_live_position', 'Two runs of the same replay give the same states even when the live match has moved in between (the replay no longer reads the live position)', () => {
    const file = forkReplay(6);
    primeLive();
    const a = seekReplayToSequenceDeterministic(file, 5, 'skip_invalid', false);
    drawGameplayRandom('World'); drawGameplayRandom('World'); setGlobalDeterministicCounters({ ...globalDeterministicCounters, correlation: 900 });
    const b = seekReplayToSequenceDeterministic(file, 5, 'skip_invalid', false);
    return (json(a.runtime) === json(b.runtime) && worldDraws(a.runtime) === 5) || `runtime differs or no draws (${worldDraws(a.runtime)}/${worldDraws(b.runtime)})`;
  });
  check('v101en_04_replay_continues_from_its_own_start_state', 'A seek from a checkpoint that saved its streams continues from THOSE streams, not from the recording\'s opening ones', () => {
    primeLive();
    const first = seekReplayToSequenceDeterministic(forkReplay(6), 2, 'skip_invalid', false);
    const mid = first.runtime.rngRegistryState as Record<string, RngStreamState>;
    const file = forkReplay(6);
    file.checkpoints = [...file.checkpoints, { id: 'c2', sequence: 2, day: 1, turn: 2, label: 'Day 1', kind: 'day', fullStateSnapshot: { rngRegistryState: mid, gameState: {} } } as unknown as ReplayCheckpoint];
    const resumed = seekReplayToSequenceDeterministic(file, 5, 'skip_invalid', false);
    const whole = seekReplayToSequenceDeterministic(forkReplay(6), 5, 'skip_invalid', false);
    return (worldDraws(first.runtime) === 2 && worldDraws(resumed.runtime) === 5 && worldDraws(whole.runtime) === 5) || `draws first ${worldDraws(first.runtime)}, resumed ${worldDraws(resumed.runtime)}, whole ${worldDraws(whole.runtime)}`;
  });
  check('v101en_05_branch_fast_forward_isolated', '"Continue from here" on a checkpoint without a snapshot fast-forwards on the replay\'s streams and leaves the live match untouched', () => {
    primeLive();
    const before = liveSig();
    const branch = spawnMatchBranchFromCheckpoint({ id: 'c5', sequence: 5, day: 1, turn: 5, label: 'Day 1', kind: 'day' } as unknown as ReplayCheckpoint, forkReplay(6));
    const streams = branch.rngRegistryState as unknown as Record<string, RngStreamState> | undefined;
    return (before === liveSig() && (streams?.World?.drawCount ?? -1) === 6) || `live ${before === liveSig() ? 'same' : 'CHANGED'}, branch world draws ${streams?.World?.drawCount} (want 6: events 0 to 5)`;
  });
  check('v101en_06_withReplayGlobals_restores_on_throw', 'withReplayGlobals puts the live streams, seed, flags and counters back even when the replay throws', () => {
    primeLive();
    const before = liveSig();
    let threw = false;
    try { withReplayGlobals({ seed: 99, streams: null, counters: null }, () => { drawGameplayRandom('World'); globalRngRegistry.isDeterministic = false; throw new Error('boom'); }); } catch { threw = true; }
    return (threw && before === liveSig()) || `threw ${threw}, live ${before === liveSig() ? 'same' : 'CHANGED'}`;
  });
  check('v101en_07_isolation_restores_master_seed_and_scope', 'The isolation helpers now restore the master seed, the scope stack and the incident log too (the master seed used to stay wherever a suite left it)', () => {
    primeLive();
    const before = liveSig();
    v95WithIsolatedGlobals(() => { setRngMasterSeed(5, true); globalRngRegistry.scopeStack.push('World'); globalRngRegistry.activeRngScope = 'World'; globalRngRegistry.incidentLog.push({ id: 'x', timestamp: 0, requestedDomain: undefined, activeScope: null } as UnscopedRngIncident); });
    const sync = before === liveSig();
    let threw = false;
    try { runIsolatedSuite(() => { setRngMasterSeed(6, true); throw new Error('suite broke'); }); } catch { threw = true; }
    return (sync && threw && before === liveSig() && globalRngRegistry.masterSeed === 777) || `sync ${sync}, threw ${threw}, seed ${globalRngRegistry.masterSeed}`;
  });
  check('v101en_08_run_buttons_leave_live_match_alone', 'The in-game "Run self-tests" path (runIsolatedSuite) leaves the live registry and counters unchanged for suites that draw and re-seed (Settings Intelligence, Game Intelligence 3, Co-Pilot); the same suite run raw does move them', () => {
    const ids = ['si2', 'gi3', 'copilot'];
    const run = (id: string, wrapped: boolean) => { const spec = V95_EXISTING_SUITES.find(x => x.id === id)!; return wrapped ? runIsolatedSuite(() => spec.run()) : spec.run(); };
    const leaks: string[] = [];
    ids.forEach(id => { primeLive(); const before = liveSig(); run(id, true); if (before !== liveSig()) leaks.push(id); });
    primeLive();
    const rawBefore = liveSig();
    run('si2', false);
    const rawMoves = rawBefore !== liveSig();
    primeLive();
    return (leaks.length === 0 && rawMoves) || `wrapped leaked: ${leaks.join(',') || 'none'}; raw run moved live: ${rawMoves}`;
  });
  check('v101en_09_tuning_lab_match_isolated_at_source', 'A Tuning Lab match (runMatch) no longer re-seeds the live registry or zeroes the id counters on its own, whatever button started it', () => {
    primeLive();
    const before = liveSig();
    const genome = createSeedGenome('en_parent');
    const match = runMatch({ genomeA: genome, genomeB: genome, seed: 2024, maxTurns: 6, goal: TUNING_LAB_GOALS[0], positionSwap: false, wallClockMs: 1500 });
    return (before === liveSig() && match.turnsPlayed > 0) || `live ${before === liveSig() ? 'same' : 'CHANGED'}, turns ${match.turnsPlayed}`;
  });

  // ---- 2. The registry ---------------------------------------------------------------------------------------------------------
  check('v101en_10_registry_integrity', 'Every registry row has a run function and a place in the suite manifest, ids are unique, and every manifest entry points at a real row', () => {
    const problems = v101CheckSuiteManifest(V95_EXISTING_SUITES);
    const bad = v101CheckSuiteManifest([...V95_EXISTING_SUITES, { ...V95_EXISTING_SUITES[0] }, { id: 'zz_unlisted', label: 'x', tier: 'quick', section: 'System Regression', severity: 'MAJOR', run: () => [] }], V101_SUITE_MANIFEST, ['runBrandNewSelfTests', 'runV96ExperienceModesSelfTests']);
    const catches = bad.some(p => /used twice/.test(p)) && bad.some(p => /zz_unlisted/.test(p)) && bad.some(p => /runBrandNewSelfTests/.test(p)) && !bad.some(p => /runV96ExperienceModesSelfTests/.test(p));
    return (problems.length === 0 && catches) || json({ problems, catches });
  });
  check('v101en_11_formerly_orphan_suites_registered', 'The suites that had no caller (the 57-test Auto Mode suite and the planner / command-centre dev suites) are registered rows now, and they pass', () => {
    const ids = ['v101au', 'v101sm', 'v101sp', 'v101p3', 'v101p4', 'v101p5'];
    const missing = ids.filter(id => !V95_EXISTING_SUITES.some(spec => spec.id === id));
    if (missing.length) return `not registered: ${missing.join(', ')}`;
    const rowsById = ids.map(id => ({ id, rows: v101SuiteRows(runIsolatedSuite(() => V95_EXISTING_SUITES.find(spec => spec.id === id)!.run())) }));
    const red = rowsById.filter(r => r.rows.length === 0 || r.rows.some(row => !row.passed)).map(r => `${r.id}:${r.rows.filter(row => !row.passed).slice(0, 2).map(row => row.id).join('+') || 'no rows'}`);
    const au = rowsById.find(r => r.id === 'v101au')!.rows.length;
    return (red.length === 0 && au >= 57) || `red: ${red.join('; ')}; auto mode rows ${au}`;
  });
  check('v101en_12_lab_run_isolates_and_survives_a_throwing_suite', 'The LAB run goes through every suite in its own try / catch and isolation: a suite that throws is one failed row, the others still run, and the live match is untouched', () => {
    primeLive();
    const before = liveSig();
    const specs: V95SuiteSpec[] = [
      { id: 'zz1', label: 'Throws', tier: 'quick', section: 'System Regression', severity: 'MAJOR', run: () => { setRngMasterSeed(1, true); throw new Error('suite broke'); } },
      { id: 'zz2', label: 'Reseeds', tier: 'quick', section: 'System Regression', severity: 'MAJOR', run: () => { setRngMasterSeed(9001, true); drawGameplayRandom('World'); return [{ id: 'zz2_a', name: 'ok', passed: true, detail: '' }]; } },
      { id: 'zz3', label: 'Object shape', tier: 'quick', section: 'System Regression', severity: 'MAJOR', run: () => ({ testResults: [{ id: 'zz3_a', name: 'second shape', status: 'passed' }, { id: 'zz3_b', name: 'failing', status: 'failed', errorMessage: 'no' }] }) }
    ];
    const rows = runV101LabSuites(specs, false);
    const ok = rows.length === 4 && rows[0].id === 'zz1:threw' && !rows[0].passed && rows[1].passed && rows[2].passed && !rows[3].passed && rows[3].detail === 'no';
    return (ok && before === liveSig()) || json({ rows: rows.map(r => `${r.id}:${r.passed}`), same: before === liveSig() });
  });
  check('v101en_13_lab_list_is_the_registry', 'The LAB list covers every registered suite (nothing is skipped); the old hand-written list covered about half', () => {
    const covered = V95_EXISTING_SUITES.filter(spec => !V101_LAB_SKIP.has(spec.id)).length;
    return (covered === V95_EXISTING_SUITES.length && V101_LAB_SKIP.size === 0 && V95_EXISTING_SUITES.length >= 67) || `${covered} of ${V95_EXISTING_SUITES.length}`;
  });

  // ---- 3. The error net ---------------------------------------------------------------------------------------------------------
  const report = (message: string, extra: Partial<V101ErrorReport> = {}): V101ErrorReport => ({ source: 'error', message, filename: 'game.js', handled: false, ...extra });
  check('v101en_14_error_net_decides_what_shows', 'The error net shows an ordinary uncaught error and stays quiet for noise (ResizeObserver, opaque Script error, extensions, cancelled requests), for errors the page already handled, and for the one the root error screen just showed', () => {
    const state = v101NewErrorNetState();
    const verdicts = [
      v101ErrorNetDecision(state, report('Cannot read properties of undefined'), 100000).reason,
      v101ErrorNetDecision(state, report('ResizeObserver loop completed with undelivered notifications.'), 100000).reason,
      v101ErrorNetDecision(state, report('Script error.', { filename: '' }), 100000).reason,
      v101ErrorNetDecision(state, report('x is not a function', { filename: 'chrome-extension://abc/content.js' }), 100000).reason,
      v101ErrorNetDecision(state, report('AbortError: The operation was aborted.', { source: 'unhandledrejection' }), 100000).reason,
      v101ErrorNetDecision(state, report('handled elsewhere', { handled: true }), 100000).reason,
      v101ErrorNetDecision(state, report('', { filename: '' }), 100000).reason
    ];
    const boundary = v101NewErrorNetState(); v101NoteBoundaryCatch(new Error('render blew up'), 5000, boundary);
    const same = v101ErrorNetDecision(boundary, report('render blew up'), 6000).reason;
    const other = v101ErrorNetDecision(boundary, report('a click handler threw'), 6000).reason;
    const late = v101ErrorNetDecision(boundary, report('render blew up'), 5000 + V101_ERROR_NET_BOUNDARY_WINDOW_MS + 1).reason;
    return (json(verdicts) === json(['show', 'noise', 'noise', 'noise', 'noise', 'handled', 'noise']) && same === 'boundary' && other === 'show' && late === 'show') || json({ verdicts, same, other, late });
  });
  check('v101en_15_error_net_rate_limits_and_cannot_loop', 'The error net never shows twice at once, repeats a message at most once a minute, keeps a gap between banners and stops after three a session: a storm of 500 errors shows at most one banner', () => {
    const storm = v101NewErrorNetState();
    let shown = 0;
    for (let i = 0; i < 500; i++) { const v = v101ErrorNetDecision(storm, report(`error ${i % 7}`), 1000 + i); Object.assign(storm, v.next); if (v.show) shown += 1; }
    const spaced = v101NewErrorNetState();
    const reasons: V101ErrorNetReason[] = [];
    let now = 1000;
    for (let i = 0; i < 6; i++) { const v = v101ErrorNetDecision(spaced, report(`distinct ${i}`), now); Object.assign(spaced, v.next); reasons.push(v.reason); spaced.visible = false; now += V101_ERROR_NET_MIN_GAP_MS + 1; }
    const tooSoon = v101NewErrorNetState(); Object.assign(tooSoon, v101ErrorNetDecision(tooSoon, report('first'), 1000).next); tooSoon.visible = false;
    const soon = v101ErrorNetDecision(tooSoon, report('second'), 1000 + V101_ERROR_NET_MIN_GAP_MS - 1).reason;
    const dup = v101ErrorNetDecision(tooSoon, report('first'), 1000 + V101_ERROR_NET_MIN_GAP_MS + 5).reason;
    return (shown === 1 && json(reasons) === json(['show', 'show', 'show', 'cap', 'cap', 'cap']) && soon === 'rate_limited' && dup === 'duplicate') || json({ shown, reasons, soon, dup });
  });
  check('v101en_16_error_event_reading', 'Window error and promise-rejection events are read into a report without ever throwing, whatever the rejection reason is', () => {
    const e1 = v101DescribeErrorEvent('error', { message: 'Uncaught TypeError: x', filename: 'https://x/game.js', error: new TypeError('x is undefined'), defaultPrevented: false });
    const e2 = v101DescribeErrorEvent('unhandledrejection', { reason: new Error('save failed') });
    const e3 = v101DescribeErrorEvent('unhandledrejection', { reason: 'plain text' });
    const e4 = v101DescribeErrorEvent('unhandledrejection', { reason: { message: 'object reason' } });
    const e5 = v101DescribeErrorEvent('unhandledrejection', { reason: undefined });
    const e6 = v101DescribeErrorEvent('error', null);
    const e7 = v101DescribeErrorEvent('error', { message: 'only a message', defaultPrevented: true });
    return (e1.message === 'x is undefined' && e1.filename === 'https://x/game.js' && e2.message === 'save failed' && e3.message === 'plain text' && e4.message === 'object reason' && e5.message === '' && e6.message === '' && e7.message === 'only a message' && e7.handled) || json([e1, e2, e3, e4, e5, e6, e7]);
  });
  check('v101en_17_error_net_handle_records_and_survives', 'Handling a report stores the next state, logs it for the Release Center once, and never throws', () => {
    const state = v101NewErrorNetState();
    const before = V95_SURFACE_ERRORS.length;
    const quiet = console.error;
    console.error = () => undefined;
    let shown = false, again = true, survived = true;
    try { shown = v101ErrorNetHandle(report('a handler threw'), 5000, state); again = v101ErrorNetHandle(report('a handler threw'), 5001, state); survived = !v101ErrorNetHandle(null as unknown as V101ErrorReport, 5002, state); }
    finally { console.error = quiet; }
    const added = V95_SURFACE_ERRORS.length - before;
    while (V95_SURFACE_ERRORS.length > before) V95_SURFACE_ERRORS.shift();
    return (shown && !again && survived && added === 1 && state.shown === 1 && state.visible) || json({ shown, again, survived, added, state });
  });
  check('v101en_18_error_net_banner_markup', 'The banner says what happened in plain words and offers a recovery download only when a recovery save exists (rendered, not mirrored)', () => {
    if (!v101StaticRendererReady()) return v110RenderSkipNote(); // no static renderer in this runner (V10.1 SECTION 20BI note): the pure checks above carry the guarantee. V11.0 (SECTION 20BM, Q8): says so
    const withSave = v101RenderStatic(<V101ErrorNetView hasRecovery={true} downloaded={false} onDownload={() => undefined} onDismiss={() => undefined} />);
    const noSave = v101RenderStatic(<V101ErrorNetView hasRecovery={false} downloaded={false} onDownload={() => undefined} onDismiss={() => undefined} />);
    const done = v101RenderStatic(<V101ErrorNetView hasRecovery={true} downloaded={true} onDownload={() => undefined} onDismiss={() => undefined} />);
    const full = v101RenderStatic(<V101ErrorNet />);
    return (/Something went wrong/.test(withSave) && /Your match is still here/.test(withSave) && /Download a recovery copy/.test(withSave) && /role="alert"/.test(withSave)
      && !/v101-error-net-download/.test(noSave) && /Dismiss/.test(noSave) && !/v101-error-net-download/.test(done) && /saved to your downloads/.test(done) && full === '') || json({ withSave: withSave.slice(0, 200), noSave: noSave.slice(0, 120), full });
  });

  // ---- 4. Small fixes ---------------------------------------------------------------------------------------------------------------
  check('v101en_19_paint_wait_falls_back_to_a_timer', 'The wait-for-paint helper runs the work exactly once: after the frames when it can paint, from a short timer in a hidden tab, and from a safety timer when frames never come', () => {
    const run = (env: { raf: boolean; hidden: boolean; fireFrames: boolean }) => {
      const timers: Array<{ fn: () => void; ms: number }> = []; const frames: Array<() => void> = [];
      let calls = 0;
      v101AfterNextPaint(() => { calls += 1; }, { raf: env.raf ? cb => { frames.push(cb); return frames.length; } : null, later: (fn, ms) => { timers.push({ fn, ms }); return timers.length; }, hidden: env.hidden });
      if (env.fireFrames) { for (let i = 0; i < 4; i++) { const next = frames.splice(0); next.forEach(cb => cb()); } }
      const waits = timers.map(t => t.ms);
      [...timers].sort((a, b) => a.ms - b.ms).forEach(t => t.fn());
      return { calls, waits };
    };
    const visible = run({ raf: true, hidden: false, fireFrames: true });
    const frozen = run({ raf: true, hidden: false, fireFrames: false });
    const hidden = run({ raf: true, hidden: true, fireFrames: false });
    const noRaf = run({ raf: false, hidden: false, fireFrames: false });
    return (visible.calls === 1 && frozen.calls === 1 && frozen.waits.includes(V101_PAINT_FALLBACK_MS) && hidden.calls === 1 && hidden.waits.length === 1 && hidden.waits[0] === V101_PAINT_HIDDEN_MS && noRaf.calls === 1 && noRaf.waits[0] === 32) || json({ visible, frozen, hidden, noRaf });
  });
  check('v101en_20_download_helper_order', 'A download adds the link to the page, clicks it, removes it and revokes the blob URL only after the delay (a fake page records the order); a failure returns false instead of throwing', () => {
    const log: string[] = []; let revoke: (() => void) | null = null; let delay = 0;
    const env: V101DownloadEnv = {
      createObjectURL: () => { log.push('create'); return 'blob:x'; }, revokeObjectURL: u => { log.push(`revoke ${u}`); },
      createAnchor: () => ({ href: '', download: '', click() { log.push(`click ${this.href} ${this.download}`); } }),
      append: () => { log.push('append'); }, remove: () => { log.push('remove'); }, later: (fn, ms) => { revoke = fn; delay = ms; return 1; }
    };
    const ok = v101TriggerDownload(env, new Blob(['{}']), 'save.json');
    const beforeDelay = log.join('|');
    if (revoke) (revoke as () => void)();
    const lastEntry = log[log.length - 1];
    const bad = v101TriggerDownload({ ...env, createObjectURL: () => { throw new Error('no blobs'); } }, new Blob(['{}']), 'x.json');
    const clickFails = v101TriggerDownload({ ...env, createAnchor: () => ({ href: '', download: '', click() { throw new Error('blocked'); } }) }, new Blob(['{}']), 'x.json');
    return (ok && beforeDelay === 'create|append|click blob:x save.json|remove' && lastEntry === 'revoke blob:x' && delay === V101_DOWNLOAD_REVOKE_MS && V101_DOWNLOAD_REVOKE_MS >= 1000 && !bad && !clickFails) || json({ ok, beforeDelay, delay, bad, clickFails });
  });
  check('v101en_21_watchdog_ignores_a_sleep', 'The AI-turn watchdog needs a run of ordinary one-second checks with no progress: a laptop that slept (one check, a huge gap) cannot end a healthy turn, a real hang still can', () => {
    const start = 1000000;
    let sleeper = v101WatchdogStart(start, 7);
    sleeper = v101WatchdogTick(sleeper, start + 600000, 7);
    const sleepVerdict = decideAiTurnWatchdog({ isThinking: true, hasPendingApprovals: false, msSinceLastAction: 600000 }) === 'recover' && v101WatchdogTicksEnough(sleeper);
    let hung = v101WatchdogStart(start, 7);
    let recoveredAt = -1;
    for (let sec = 1; sec <= 30 && recoveredAt < 0; sec++) {
      hung = v101WatchdogTick(hung, start + sec * 1000, 7);
      if (decideAiTurnWatchdog({ isThinking: true, hasPendingApprovals: false, msSinceLastAction: sec * 1000 }) === 'recover' && v101WatchdogTicksEnough(hung)) recoveredAt = sec;
    }
    const progress = v101WatchdogTick({ lastTickAt: start, lastProgressAt: 7, ticks: 11 }, start + 1000, 8);
    return (!sleepVerdict && recoveredAt === 16 && progress.ticks === 0 && !v101WatchdogTicksEnough({ lastTickAt: 0, lastProgressAt: 0, ticks: 5 })) || json({ sleepVerdict, recoveredAt, progress });
  });
  check('v101en_22_track_goal_writes_only_the_goal', 'Track as Goal merges just the goal: the day and the rival-thinking flag changed since the screen last drew are left alone (writing the drawn state back, as it did, rolled them back)', () => {
    // What the screen last drew (day 9, rival thinking) and what the match is now (day 10, the rival has finished): the click arrives in between.
    const drawn = { ...initialGameState, gameMode: 'game', day: 9, isAiThinking: true, playerTrackedObjective: null };
    const live = { ...drawn, day: 10, isAiThinking: false };
    const goal = { id: 'g1', sourceType: 'contract', sourceId: 'c1', title: 'Deliver wool' } as unknown as PlayerTrackedObjective;
    const next = gameStateReducer(live, { type: 'UPDATE_GAME_STATE', payload: { playerTrackedObjective: goal } });
    const old = gameStateReducer(live, { type: 'LOAD_STATE', payload: { ...drawn, playerTrackedObjective: goal } });
    return (next.isAiThinking === false && next.day === 10 && next.playerTrackedObjective === goal && old.day === 9 && old.isAiThinking === true) || json({ thinking: next.isAiThinking, day: next.day, oldDay: old.day, oldThinking: old.isAiThinking });
  });
  check('v101en_23_replay_integrity_reads_healthy', 'A good replay is reported Healthy (it always read Unsupported); a tampered one Corrupted; a non-replay and a future schema stay Unsupported', () => {
    const good = forkReplay(3);
    const healthy = migrateReplayFileWithReport(JSON.parse(JSON.stringify(good))).compatibility;
    const tampered = JSON.parse(JSON.stringify(good)) as ReplayFile; tampered.events[0].summary = 'edited by hand';
    const corrupted = migrateReplayFileWithReport(tampered).compatibility;
    const junk = migrateReplayFileWithReport('nope').compatibility;
    const future = migrateReplayFileWithReport({ ...JSON.parse(JSON.stringify(good)), schemaVersion: REPLAY_SCHEMA_VERSION + 5 }).compatibility;
    return (healthy.integrityStatus === 'Healthy' && healthy.status === 'exact' && corrupted.integrityStatus === 'Corrupted' && junk.integrityStatus === 'Unsupported' && future.integrityStatus === 'Unsupported') || json([healthy.integrityStatus, healthy.status, corrupted.integrityStatus, junk.integrityStatus, future.integrityStatus]);
  });
  check('v101en_24_automode_runtime_fields_survive_load', 'The six Auto Mode runtime fields (overlays, step stats, status history, policy snapshot, pending replay events) come back from a V10.1 match load; wrong shapes are dropped; a runtime without them gains none; a V10.0-stamped or unstamped save still drops them', () => {
    const src = { actorOverlays: { player: { x: 1 } }, teamOverlays: { team_player: { treasuryReserve: 0.2 } }, turnStepStats: { totalEvaluations: 4, packagesApplied: 2, packagesRolledBack: 0, proposalsGenerated: 1, lastEvaluationTurn: 3 }, packageStatusHistory: [{ n: 1 }], activePolicySnapshot: { player: { p: 1 } }, pendingMatchReplayEvents: [{ e: 1 }] };
    const v101 = { rulesVersion: V101_RULES_VERSION };
    const kept = sanitizeAutoModeRuntimeState(JSON.parse(JSON.stringify(src)), undefined, v101);
    const wrong = sanitizeAutoModeRuntimeState({ actorOverlays: 'x', teamOverlays: [1], turnStepStats: 5, packageStatusHistory: {}, activePolicySnapshot: null, pendingMatchReplayEvents: 'e' }, undefined, v101);
    const plain = sanitizeAutoModeRuntimeState({}, undefined, v101);
    const long = sanitizeAutoModeRuntimeState({ packageStatusHistory: Array.from({ length: 700 }, (_, i) => ({ i })) }, undefined, v101);
    const keys = ['actorOverlays', 'teamOverlays', 'turnStepStats', 'packageStatusHistory', 'pendingMatchReplayEvents'];
    const rt = (r: unknown) => r as Record<string, unknown>;
    // a V10.0-stamped, unstamped or source-less load keeps dropping all six (as V10.0 did); a save wrapper carrying the stamp under gameState counts; inner junk is filtered
    const dropped = (r: unknown) => keys.concat('activePolicySnapshot').every(k => rt(r)[k] === undefined);
    const v100Save = sanitizeAutoModeRuntimeState(JSON.parse(JSON.stringify(src)), undefined, { rulesVersion: V100_RULES_VERSION });
    const unstamped = sanitizeAutoModeRuntimeState(JSON.parse(JSON.stringify(src)), undefined, {});
    const noSource = sanitizeAutoModeRuntimeState(JSON.parse(JSON.stringify(src)));
    const viaParent = sanitizeAutoModeRuntimeState(JSON.parse(JSON.stringify(src)), { gameState: v101 });
    const inner = sanitizeAutoModeRuntimeState({ teamOverlays: { a: { x: 1 }, b: 5 }, turnStepStats: { totalEvaluations: 'x' }, packageStatusHistory: [{ n: 1 }, 7, null] }, undefined, v101);
    const guard = dropped(v100Save) && dropped(unstamped) && dropped(noSource) && json(rt(viaParent).teamOverlays) === json(src.teamOverlays)
      && json(rt(inner).teamOverlays) === json({ a: { x: 1 } }) && rt(inner).turnStepStats === undefined && json(rt(inner).packageStatusHistory) === json([{ n: 1 }]);
    if (!guard) return json({ v100Save, unstamped, noSource, inner });
    return (json(rt(kept).actorOverlays) === json(src.actorOverlays) && json(rt(kept).teamOverlays) === json(src.teamOverlays) && json(rt(kept).turnStepStats) === json(src.turnStepStats) && json(rt(kept).packageStatusHistory) === json(src.packageStatusHistory)
      && json(rt(kept).pendingMatchReplayEvents) === json(src.pendingMatchReplayEvents) && json(rt(kept).activePolicySnapshot) === json(src.activePolicySnapshot)
      && keys.every(k => rt(wrong)[k] === undefined) && rt(wrong).activePolicySnapshot !== null && keys.every(k => rt(plain)[k] === undefined) && (rt(long).packageStatusHistory as unknown[]).length === 500) || json({ kept, wrong });
  });
  check('v101en_25_replay_branch_is_a_match_not_the_menu', 'Continue from here on a checkpoint without a snapshot builds a match in progress that keeps the recording\'s seed and rules stamp (an older recording keeps none), and the load check accepts it; a recording with no actors keeps the old menu state', () => {
    const cp = { id: 'c5', sequence: 5, day: 3, turn: 5, label: 'Day 3', kind: 'day' } as unknown as ReplayCheckpoint;
    const fixture = createV95SaveFixture();
    const actors = { actorsById: { player: fixture.player, ai: fixture.aiPlayer } as unknown as Record<string, ActorState> };
    const stamped = spawnMatchBranchFromCheckpoint(cp, forkReplay(6, 4321, { ...actors, matchSeed: 2468, rulesVersion: V101_RULES_VERSION }));
    const old = spawnMatchBranchFromCheckpoint(cp, forkReplay(6));
    const bare = spawnMatchBranchFromCheckpoint(cp);
    const g = (d: SaveGameData) => d.gameState as unknown as { gameMode?: string; matchSeed?: number; rulesVersion?: number };
    const verified = verifySaveLoadCandidate(stamped).ok;
    const fields = v101ReplayConfigMatchFields({ matchSeed: 2468, rulesVersion: 1010 });
    // a recording with no actors in its start configuration cannot become a playable match: it keeps the old menu state (no match fields) instead of a "Load cancelled" error
    const menuState = (d: SaveGameData) => g(d).gameMode === initialGameState.gameMode && g(d).matchSeed === undefined && g(d).rulesVersion === undefined;
    const oldWithActors = spawnMatchBranchFromCheckpoint(cp, forkReplay(6, 4321, { ...actors }));
    return (g(stamped).gameMode === 'game' && g(stamped).matchSeed === 2468 && g(stamped).rulesVersion === 1010 && g(oldWithActors).gameMode === 'game' && g(oldWithActors).matchSeed === undefined && g(oldWithActors).rulesVersion === undefined
      && menuState(old) && menuState(bare) && g(bare).gameMode !== 'game' && verified && fields.matchSeed === 2468 && fields.rulesVersion === 1010 && json(v101ReplayConfigMatchFields({})) === '{}') || json({ stamped: g(stamped), old: g(old), oldWithActors: g(oldWithActors), verified });
  });
  check('v101en_26_load_preflight_cancels_before_touching_anything', 'A save that cannot be built is stopped by the load preflight (which runs before the match epoch moves and the rival\'s timers are torn down); a good save passes', () => {
    const good = createV95SaveFixture();
    const broken = { ...good, gameState: null } as unknown as SaveGameData;
    return (v101LoadPreflight(good) === null && typeof v101LoadPreflight(broken) === 'string') || json([v101LoadPreflight(good), v101LoadPreflight(broken)]);
  });

  // ---- 5. Determinism details ------------------------------------------------------------------------------------------------
  check('v101en_27_draw_log_bounded_and_frozen_safe', 'drawGameRandom keeps at most 64 draw records per Auto Mode replay event (newest kept), still records the draw, and does not throw on a frozen event', () => {
    setRngMasterSeed(31, true);
    const state = { day: 3, turn: 3, autoModeRuntime: { replayEvents: [{ id: 'e1' }] } } as unknown as ExtendedGameState;
    let last = -1;
    for (let i = 0; i < 200; i++) last = drawGameRandom(state, 'World');
    const draws = (state.autoModeRuntime as unknown as { replayEvents: Array<{ rngDraws: RecordedRandomDraw[] }> }).replayEvents[0].rngDraws;
    const frozen = { day: 1, turn: 1, autoModeRuntime: { replayEvents: [Object.freeze({ id: 'f' })] } } as unknown as ExtendedGameState;
    let threw = false;
    try { drawGameRandom(frozen, 'World'); } catch { threw = true; }
    return (draws.length === V101_MAX_EVENT_RNG_DRAWS && draws[draws.length - 1].value === last && !threw) || `len ${draws.length}, threw ${threw}`;
  });
  check('v101en_28_reducer_fork_id_is_pure_on_v101_matches', 'The what-if fork reducer draws nothing on a V10.1 match (React may run a reducer twice) and gives the same id for the same state; a V10.0 match still draws exactly as before', () => {
    const base = { ...initialGameState, gameMode: 'game', whatIfTimelines: {} };
    primeLive();
    const before = liveSig();
    const a = gameStateReducer({ ...base, rulesVersion: V101_RULES_VERSION }, { type: 'CREATE_WHATIF_TIMELINE', payload: {} });
    const b = gameStateReducer({ ...base, rulesVersion: V101_RULES_VERSION }, { type: 'CREATE_WHATIF_TIMELINE', payload: {} });
    const pure = before === liveSig() && a.activeTimelineId === b.activeTimelineId && a.activeTimelineId === 'timeline_1';
    const second = gameStateReducer(a, { type: 'CREATE_WHATIF_TIMELINE', payload: {} }).activeTimelineId === 'timeline_2';
    gameStateReducer({ ...base, rulesVersion: V100_RULES_VERSION }, { type: 'CREATE_WHATIF_TIMELINE', payload: {} });
    const classicDraws = before !== liveSig();
    primeLive();
    const primed = liveSig();
    gameStateReducer({ ...base }, { type: 'CREATE_WHATIF_TIMELINE', payload: {} });
    const unstampedDraws = liveSig() !== primed;
    return (pure && second && classicDraws && unstampedDraws && v101NextTimelineId({ timeline_1: 1, timeline_2: 1 }) === 'timeline_3') || json({ pure, second, classicDraws, unstampedDraws });
  });
  check('v101en_29_registryless_load_uses_the_match_seed', 'A V10.1 match loaded without saved streams is reseeded from its own match seed; a V10.0, unstamped or seedless match keeps the settings seed it always used', () => {
    const settings = { worldRngSeed: 99, aiDeterministicSeed: 7 };
    return (v101RegistrylessLoadSeed({ rulesVersion: V101_RULES_VERSION, matchSeed: 555 }, settings) === 555
      && v101RegistrylessLoadSeed({ rulesVersion: V100_RULES_VERSION, matchSeed: 555 }, settings) === 99
      && v101RegistrylessLoadSeed({ matchSeed: 555 }, settings) === 99
      && v101RegistrylessLoadSeed({ rulesVersion: V101_RULES_VERSION }, settings) === 99
      && v101RegistrylessLoadSeed({ rulesVersion: V101_RULES_VERSION, matchSeed: 555 }, { aiDeterministicSeed: 7 }) === 555
      && v101RegistrylessLoadSeed({}, undefined) === 1337) || 'wrong load seed';
  });
  check('v101en_30_replay_ids_differ_between_matches', 'Two recordings started in different matches get different ids (the counter alone repeated "replay:corr:1" every time); the counter part is kept in front', () => {
    const a = v101ReplayMatchId('replay:corr:1', 48213, 1700000000000);
    const b = v101ReplayMatchId('replay:corr:1', 48214, 1700000000000);
    const c = v101ReplayMatchId('replay:corr:1', 48213, 1700000999000);
    const none = v101ReplayMatchId('replay:corr:1', null, Number.NaN);
    return (a !== b && a !== c && b !== c && a.startsWith('replay:corr:1_') && none === 'replay:corr:1_m0_0' && !isV101Match({ rulesVersion: V100_RULES_VERSION }) && !isV101Match({})) || json([a, b, c, none]);
  });

  // ---- 6. Performance --------------------------------------------------------------------------------------------------------------
  check('v101en_31_spectator_has_no_advisor_only_on_v101_matches', 'A V10.1 AI-vs-AI spectator match skips the player advisor; a V10.0, unstamped or classic-rules spectator match, and every match with a player, keep it exactly as before', () => {
    const spec = (rulesVersion: number | undefined, selectedMode: string) => ({ selectedMode, ...(rulesVersion !== undefined ? { rulesVersion } : {}) });
    return (!v101AdvisorActive(true, spec(V101_RULES_VERSION, 'team_ai_vs_ai'))
      && v101AdvisorActive(true, spec(V100_RULES_VERSION, 'team_ai_vs_ai'))
      && v101AdvisorActive(true, spec(undefined, 'team_ai_vs_ai'))
      && v101AdvisorActive(true, spec(V101_RULES_VERSION, 'solo'))
      && v101AdvisorActive(true, spec(V101_RULES_VERSION, 'ai'))
      && !v101AdvisorActive(false, spec(V100_RULES_VERSION, 'ai'))
      && !v101AdvisorActive(false, null)) || 'advisor gate wrong';
  });
  check('v101en_32_measuring_components_still_render', 'The screen-measuring components (the toast lane under the first-run panel) still draw their content now that they measure once per frame (rendered)', () => {
    if (!v101StaticRendererReady()) return v110RenderSkipNote(); // V11.0 (SECTION 20BM, Q8): was a silent true
    const lane = v101RenderStatic(<V99ToastLaneBelow active={true}><span>first-run panel</span></V99ToastLaneBelow>);
    const idle = v101RenderStatic(<V99ToastLaneBelow active={false}><span>first-run panel</span></V99ToastLaneBelow>);
    return (/first-run panel/.test(lane) && /v99-toast-lane-below/.test(lane) && /first-run panel/.test(idle)) || json({ lane, idle });
  });

  // ---- 7. A test setup to trust ---------------------------------------------------------------------------------------------------
  check('v101en_33_gl_perf_is_stable', 'The guided-learning speed check keeps its row in the v92 suite and its concept list stays within the cap (the timing itself is judged by v92, not here: a wall-clock bound would make this suite depend on machine load)', () => {
    const row = runV9GuidedLearningSelfTests().find(r => r.id === 'gl_perf');
    return (Boolean(row) && LEARNING_CONCEPTS.length <= 64) || `gl_perf row ${row ? 'present' : 'missing'}, ${LEARNING_CONCEPTS.length} concepts`;
  });
  check('v101en_34_data_loss_suites_can_block_a_release', 'A failing save, migration, session-safety, recovery or campaign-persistence row makes the release NOT_READY; a failing feature row in the same suites still only warns', () => {
    const spec = (row: string): V95SuiteSpec => ({ id: 'zzs', label: 'Fixture', tier: 'quick', section: 'System Regression', severity: 'MAJOR', criticalRows: /save|migrat|load|recover|autosave|persist/i, run: () => [{ id: row, name: row, passed: false, detail: 'red' }, { id: 'ok_row', name: 'ok_row', passed: true, detail: '' }] });
    const dataLoss = runV95ExistingSuite(spec('save_roundtrip_migrates'));
    const feature = runV95ExistingSuite(spec('toast_colour'));
    const gate = (c: V95CheckResult[]) => buildReleaseReadinessReport(c, 'quick', 0, []).status;
    const guarded = ['v98c1', 'v99ss', 'v99mr', 'v99fx', 'v100fx'].filter(id => { const s = V95_EXISTING_SUITES.find(x => x.id === id); return !s || (s.severity !== 'CRITICAL' && !(s.criticalRows instanceof RegExp)); });
    return (dataLoss[0].severity === 'CRITICAL' && gate(dataLoss) === 'NOT_READY' && feature[0].severity === 'MAJOR' && gate(feature) === 'READY_WITH_WARNINGS' && guarded.length === 0) || json({ a: dataLoss[0].severity, b: gate(dataLoss), c: feature[0].severity, d: gate(feature), guarded });
  });
  check('v101en_35_known_failures_work', 'A row listed in knownFailures does not fail its suite, but a listed row that now passes (or is gone) does, so the list cannot go stale', () => {
    const rows = (okKnown: boolean) => [{ id: 'known_red', name: 'known_red', passed: okKnown, detail: '' }, { id: 'fine', name: 'fine', passed: true, detail: '' }];
    const base = { id: 'zzk', label: 'Known', tier: 'quick' as const, section: 'System Regression' as V95ReleaseSection, severity: 'MAJOR' as V95Severity };
    const stillRed = runV95ExistingSuite({ ...base, knownFailures: ['known_red'], run: () => rows(false) })[0];
    const nowPasses = runV95ExistingSuite({ ...base, knownFailures: ['known_red'], run: () => rows(true) })[0];
    const unlisted = runV95ExistingSuite({ ...base, run: () => rows(false) })[0];
    const newRegression = runV95ExistingSuite({ ...base, knownFailures: ['known_red'], run: () => [...rows(false), { id: 'new_break', name: 'new_break', passed: false, detail: 'x' }] })[0];
    return (stillRed.passed && /1 known/.test(stillRed.detail) && !nowPasses.passed && /not failing now/.test(nowPasses.detail) && !unlisted.passed && !newRegression.passed && /new_break/.test(newRegression.detail)) || json([stillRed, nowPasses, unlisted.passed, newRegression.detail]);
  });
  check('v101en_36_toast_filter_is_the_tested_function', 'The toast lane filter and the helper the tests exercise are one function (isToastShown): a restored-from-save toast, a quiet toast and a classic toast are treated the same way in both', () => {
    const live = { id: 'a' };
    const restored = { id: 'r', metadata: { restoredFromSave: true } };
    return (isToastShown(live, null) && !isToastShown(live, new Set(['a'])) && isToastShown(live, new Set(['b'])) && !isToastShown(restored, null) && isToastShown(restored, null, true) && !isToastShown(restored, new Set(['r']), true)) || 'isToastShown behaves differently';
  });
  {
    // The source-scanning checks (v97_settings_keys_exist, v99ps_e51 / e52 / e54) read the component's own text. In a minified build that text is unreadable, and they used to pass
    // silently there. They now record that they were skipped (v101SkipSourceScan); this row says so out loud and proves the recording works.
    const probeId = 'zz_probe';
    const recorded = v101SkipSourceScan(probeId) === true && V101_SOURCE_SCAN_SKIPS.includes(probeId);
    const probeAt = V101_SOURCE_SCAN_SKIPS.indexOf(probeId); if (probeAt >= 0) V101_SOURCE_SCAN_SKIPS.splice(probeAt, 1);
    const componentText = String(AustraliaGame);
    const readable = /\bgameSettings\b/.test(componentText) && /addNotification/.test(componentText);
    results.push({ id: 'v101en_37_source_scans_report_when_skipped', name: 'The source-scanning checks record a skip (and this row says so) when the component text is unreadable, instead of passing silently', passed: recorded, detail: recorded ? (readable ? '' : 'SKIPPED: the component source is not readable in this build (minified), so the source-scanning checks in v97cs and v99ps did not inspect it') : 'skip was not recorded' });
  }
  return results;
}

