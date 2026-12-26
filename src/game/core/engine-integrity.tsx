// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gameSelfTests } from './self-tests-door';
import { type RngAuditPolicy, type RngScopeDomain, type RngStreamState, sanitizeExpeditionRunState, type UnscopedRngIncident } from '../data/types';
import {
  type DeterministicCounters, globalDeterministicCounters, globalRngRegistry, type RecordedRandomDraw, resetGlobalDeterministicCounters,
  setGlobalDeterministicCounters,
} from './helpers';
import { type SaveGameData } from '../saves/save-load-replay';
import { sanitizeDecisionState, sanitizeTeamAdaptiveState } from '../rules/actions-and-reducer';
import { type GameStateSnapshot, sanitizeAutoModeRuntimeState, sanitizeGameActivityLedgerState } from '../rival/decision-systems';
import { sanitizeRegionDeposits } from '../assistants/command-center';
import { type AutoModeRuntimeState } from '../assistants/team-oversight';
import { type V9SelfTestResult } from '../screens/play-experience';
import { V95_AI_TURN_WATCHDOG_MS, V95_EXISTING_SUITES, V95_SURFACE_ERRORS, type V95SuiteSpec, v95WithIsolatedGlobals, verifySaveLoadCandidate } from '../saves/stability-and-release-checks';
import { v96WithIsolatedGlobalsAsync } from '../rival/turn-controller';
import { readMatchSeed, sanitizeMatchSeed } from '../rival/match-flow';
import { cleanLoadedMatchState, downloadSaveBundle, sanitizeLoadedObjectList, V99_EMERGENCY_SAVE } from '../saves/session-safety';
import { readRulesVersion, sanitizeRulesVersion } from '../data/foundations-v100';
import { isV101Match } from '../data/foundations-v101';
import { v110LabAsyncSkipRow, v110MarkSourceScanSkips, v110RowSkipped } from '../screens/find-anything';
// </imports>
// ============================================================================
// SECTION 20BK: V10.1 ENGINE INTEGRITY — DETERMINISM, ISOLATION AND A NET UNDER THE WHOLE GAME
// ============================================================================
// <<V101-SLOT ENGINE begin>>
// ---------------------------------------------------------------------------------------------------------------------
// What this section does (written up in V10.1_DIAGNOSIS.md, Tier 4 "Engineering"). Nothing here changes the rules of a match; it makes the
// machinery under the match behave as it promises:
//   1. ISOLATION. A replay (seek, re-execution, "Continue from here") runs the same reducer the live match runs, and that reducer draws from the ONE
//      global random registry. The replay engines built a private registry nobody drew from, so a replay desynced and, worse, moved the live match's
//      streams. withReplayGlobals loads the replay's own streams into the global registry for the run and puts everything back afterwards.
//      The in-game "Run self-tests" buttons used to run suites directly on the live match (one of them re-seeds the registry): runIsolatedSuite and
//      runIsolatedSuiteAsync are now the one door every button goes through, and the LAB button runs the registry (V95_EXISTING_SUITES) with a
//      try / catch per suite instead of a hand-written list that covered half of it.
//   2. A NET UNDER THE WHOLE GAME. Only render errors reached the root error screen; a throw in a click handler or a promise vanished into the
//      console. V101ErrorNet shows one calm, dismissible banner with a button that downloads the emergency save the game already keeps.
//   3. SMALL FIXES a player can feel: downloads that are not cut short, a rival turn that cannot be ended by a sleeping laptop, a hidden tab that does
//      not stall the team AI, "Track as Goal" that no longer writes a stale copy of the whole match back, a Replay file reported as Healthy.
//   4. PERFORMANCE: no advisor for a spectator; screen measuring once per frame instead of a forced layout after every render.
//   5. A TEST SETUP TO TRUST: the chronic red v92 check fixed at its cause, known failures and critical rows that work, a manifest of every suite.
// Gating: isolation, the error net, downloads, the paint fallback, the watchdog guard, track-goal, replay integrity, Auto Mode fields, the bounded draw log,
// the load preflight and the test setup apply to EVERY match (they are bug fixes). Four changes alter what a match in progress does and read the rules stamp
// (isV101Match): the spectator advisor, the registry-less load seed, the replay recording id and the what-if fork id. A V10.0, unstamped or classic-rules
// match is unchanged in all four.
// New persisted state: none (the replay config gains optional matchSeed / rulesVersion fields inside the replay FILE, not in a save).
// ---------------------------------------------------------------------------------------------------------------------

// ---- 1. Isolation --------------------------------------------------------------------------------------------------------
/** Everything a diagnostic run, a replay or a self-test may touch on the shared RNG and id counters, so that it can be put back exactly. */
export interface V101GlobalsSnapshot {
  masterSeed: number;
  streams: Record<string, RngStreamState>;
  isDeterministic: boolean;
  auditPolicy: RngAuditPolicy;
  strictAuditMode: boolean;
  isReplayCertified: boolean;
  activeRngScope: RngScopeDomain | null;
  scopeStack: RngScopeDomain[];
  incidentLog: UnscopedRngIncident[];
  counters: DeterministicCounters;
}

/** Captures the global registry (streams, master seed, flags, scope stack, incident log) and the global id counters. */
export function v101SnapshotGlobals(): V101GlobalsSnapshot {
  const reg = globalRngRegistry;
  return {
    masterSeed: reg.masterSeed,
    streams: reg.exportStreamStates(),
    isDeterministic: reg.isDeterministic,
    auditPolicy: reg.auditPolicy,
    strictAuditMode: reg.strictAuditMode,
    isReplayCertified: reg.isReplayCertified,
    activeRngScope: reg.activeRngScope,
    scopeStack: [...reg.scopeStack],
    incidentLog: [...reg.incidentLog],
    counters: { ...globalDeterministicCounters }
  };
}

/** Puts a snapshot back. The master seed goes first (an untouched Campaign stream is derived from it), then the streams, then the rest. */
export function v101RestoreGlobals(snapshot: V101GlobalsSnapshot): void {
  const reg = globalRngRegistry;
  reg.masterSeed = snapshot.masterSeed;
  reg.importStreamStates(snapshot.streams);
  reg.isDeterministic = snapshot.isDeterministic;
  reg.auditPolicy = snapshot.auditPolicy;
  reg.strictAuditMode = snapshot.strictAuditMode;
  reg.isReplayCertified = snapshot.isReplayCertified;
  reg.activeRngScope = snapshot.activeRngScope;
  reg.scopeStack = [...snapshot.scopeStack];
  reg.incidentLog = [...snapshot.incidentLog];
  Object.assign(globalDeterministicCounters, snapshot.counters);
}

/**
 * The one door for running a self-test suite (or any diagnostic) against the shared RNG: everything it draws, re-seeds or counts is undone.
 * Every "Run self-tests" button, the LAB list and the release check go through here (or its async twin), so no call site can forget.
 */
export function runIsolatedSuite<T>(fn: () => T): T {
  return v95WithIsolatedGlobals(fn);
}

/**
 * Async twin: the live state is put back only after the awaited work has settled. While it waits, the page can still play: a draw the live match makes
 * in that gap is undone by the restore, so run the async suites from a button, not while a turn is running.
 */
export async function runIsolatedSuiteAsync<T>(fn: () => Promise<T>): Promise<T> {
  return v96WithIsolatedGlobalsAsync(fn);
}

/** What a replay run starts from: the recording's seed, its saved streams (if it has them) and its id counters (if it has them). */
export interface V101ReplayStart { seed: number; streams?: Record<string, RngStreamState> | null; counters?: DeterministicCounters | null }

/**
 * Runs fn with the REPLAY's random streams loaded into the global registry (the reducer a replay runs draws from there), then puts the live match's
 * streams, flags, scope state and id counters back, even if fn throws. Two runs of the same replay therefore see the same draws, and a replay can
 * never move the match that is being played.
 */
export function withReplayGlobals<T>(start: V101ReplayStart, fn: () => T): T {
  const snapshot = v101SnapshotGlobals();
  try {
    const reg = globalRngRegistry;
    reg.initStreams(start.seed);
    if (start.streams && typeof start.streams === 'object') reg.importStreamStates(start.streams);
    reg.isDeterministic = true;
    reg.activeRngScope = null;
    reg.scopeStack = [];
    reg.incidentLog = [];
    resetGlobalDeterministicCounters();
    if (start.counters && typeof start.counters === 'object') setGlobalDeterministicCounters(start.counters);
    return fn();
  } finally {
    v101RestoreGlobals(snapshot);
  }
}

/** The most draws a single Auto Mode replay event keeps (older ones are dropped); the list is saved with the match. */
export const V101_MAX_EVENT_RNG_DRAWS = 64;

/** Adds a draw record to an Auto Mode replay event, keeps only the newest V101_MAX_EVENT_RNG_DRAWS, and leaves a frozen event or list alone. */
export function v101AppendBoundedRngDraw(event: { rngDraws?: RecordedRandomDraw[] }, record: RecordedRandomDraw): void {
  if (Object.isFrozen(event)) return;
  const list = Array.isArray(event.rngDraws) ? event.rngDraws : (event.rngDraws = []);
  if (Object.isFrozen(list)) return;
  list.push(record);
  if (list.length > V101_MAX_EVENT_RNG_DRAWS) list.splice(0, list.length - V101_MAX_EVENT_RNG_DRAWS);
}

/** A what-if timeline id taken from the state (how many timelines exist), never from a random draw: a reducer must give the same answer when React runs it twice. */
export function v101NextTimelineId(timelines: Record<string, unknown> | null | undefined): string {
  const existing = timelines && typeof timelines === 'object' ? timelines : {};
  let n = Object.keys(existing).length + 1;
  while (Object.prototype.hasOwnProperty.call(existing, `timeline_${n}`)) n += 1;
  return `timeline_${n}`;
}

/**
 * The seed a loaded match without saved random streams is reseeded with. A V10.1 match uses ITS OWN seed; before, it took the world seed from the
 * settings, which is whatever the player last typed. An older match (and any match without a seed of its own) keeps the V10.0 choice exactly.
 */
export function v101RegistrylessLoadSeed(gameState: unknown, settings: { worldRngSeed?: unknown; aiDeterministicSeed?: unknown } | null | undefined): number {
  const configSeed = Number(settings?.worldRngSeed) || Number(settings?.aiDeterministicSeed) || 1337;
  if (!isV101Match(gameState)) return configSeed;
  return readMatchSeed(gameState) ?? configSeed;
}

/** The id of a new replay recording. The id counter restarts with every match, so the counter id alone repeats; the match seed and the start time make it one of a kind. */
export function v101ReplayMatchId(counterId: string, matchSeed: number | null, nowMs: number): string {
  const t = Number.isFinite(nowMs) && nowMs > 0 ? Math.floor(nowMs).toString(36) : '0';
  return `${counterId}_m${matchSeed ?? 0}_${t}`;
}

/** The match seed and rules stamp a recording keeps in its start configuration (a branch built without a full snapshot needs them). */
export function v101ReplayConfigMatchFields(gameState: unknown): { matchSeed?: number; rulesVersion?: number } {
  const seed = readMatchSeed(gameState);
  const stamp = readRulesVersion(gameState);
  return { ...(seed !== null ? { matchSeed: seed } : {}), ...(stamp !== null ? { rulesVersion: stamp } : {}) };
}

/**
 * Marks a branch built without a full snapshot as a match in progress, but only when the load check would accept it. A recording with no actors in its start
 * configuration cannot become a playable match; it keeps the old menu state (no gameMode, seed or stamp), as before, instead of ending in a "Load cancelled" error.
 */
export function v101BranchAsMatch(saveData: SaveGameData, config: { matchSeed?: unknown; rulesVersion?: unknown } | null | undefined): SaveGameData {
  const asMatch: SaveGameData = { ...saveData, gameState: { ...saveData.gameState, ...v101BranchMatchFields(config) } as GameStateSnapshot };
  return verifySaveLoadCandidate(asMatch).ok ? asMatch : saveData;
}

/** What a branch built without a full snapshot carries: it is a match in progress (not the menu), with the recording's seed and stamp when it has them. */
export function v101BranchMatchFields(config: { matchSeed?: unknown; rulesVersion?: unknown } | null | undefined): { gameMode: 'game'; matchSeed?: number; rulesVersion?: number } {
  const seed = sanitizeMatchSeed(config?.matchSeed);
  const stamp = sanitizeRulesVersion(config?.rulesVersion);
  return { gameMode: 'game', ...(seed !== null ? { matchSeed: seed } : {}), ...(stamp !== null ? { rulesVersion: stamp } : {}) };
}

/** True when the match (or a save holding one under gameState) carries a V10.1 rules stamp. */
export function v101RulesSourceIsV101Match(source: unknown): boolean {
  if (!source || typeof source !== 'object') return false;
  return isV101Match(source) || isV101Match((source as { gameState?: unknown }).gameState);
}

/**
 * The six Auto Mode runtime fields the game writes and the old sanitizer dropped (kept when they have the right shape, otherwise left out).
 * Callers apply it only to a V10.1 match (see sanitizeAutoModeRuntimeState). Inner contents are checked too: keyed records keep entries that
 * are plain objects, the step counters must all be finite numbers, the two lists keep plain-object entries.
 */
export function v101AutoModeRuntimeExtras(src: Record<string, unknown>): Partial<AutoModeRuntimeState> {
  const isRecord = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  const recordOfRecords = (v: unknown): Record<string, unknown> | null => {
    if (!isRecord(v)) return null;
    const kept: Record<string, unknown> = {};
    Object.keys(v).forEach(k => { if (isRecord(v[k])) kept[k] = v[k]; });
    return kept;
  };
  const listOfRecords = (v: unknown): unknown[] | null => Array.isArray(v) ? v.filter(isRecord).slice(-500) : null;
  const out: Partial<AutoModeRuntimeState> = {};
  const actorOverlays = recordOfRecords(src['actorOverlays']);
  if (actorOverlays) out.actorOverlays = actorOverlays as AutoModeRuntimeState['actorOverlays'];
  const teamOverlays = recordOfRecords(src['teamOverlays']);
  if (teamOverlays) out.teamOverlays = teamOverlays as AutoModeRuntimeState['teamOverlays'];
  const snapshot = recordOfRecords(src['activePolicySnapshot']);
  if (snapshot) out.activePolicySnapshot = snapshot as AutoModeRuntimeState['activePolicySnapshot'];
  const stats = src['turnStepStats'];
  if (isRecord(stats)) {
    const fields = ['totalEvaluations', 'packagesApplied', 'packagesRolledBack', 'proposalsGenerated', 'lastEvaluationTurn'] as const;
    if (fields.every(k => typeof stats[k] === 'number' && Number.isFinite(stats[k] as number))) {
      const kept: Record<string, unknown> = { ...stats };
      out.turnStepStats = kept as unknown as AutoModeRuntimeState['turnStepStats'];
    }
  }
  const history = listOfRecords(src['packageStatusHistory']);
  if (history) out.packageStatusHistory = history as NonNullable<AutoModeRuntimeState['packageStatusHistory']>;
  const pending = listOfRecords(src['pendingMatchReplayEvents']);
  if (pending) out.pendingMatchReplayEvents = pending as NonNullable<AutoModeRuntimeState['pendingMatchReplayEvents']>;
  return out;
}

/**
 * A dry run of the pure parts of a load, done BEFORE anything of the running match is touched (the epoch bump and the timer teardown come after it).
 * Returns null when the save builds, or a short reason when it would throw, so the load is cancelled with the running match intact.
 */
export function v101LoadPreflight(data: SaveGameData): string | null {
  try {
    const gs = data.gameState as unknown as Record<string, unknown>;
    cleanLoadedMatchState(data.gameState);
    sanitizeLoadedObjectList(gs.activeEvents); sanitizeLoadedObjectList(gs.priceHistory); sanitizeLoadedObjectList(gs.netWorthHistory);
    sanitizeRegionDeposits(gs.regionDeposits as never);
    sanitizeDecisionState(gs.decisionState as never);
    sanitizeGameActivityLedgerState(gs.gameActivityLedger as never);
    if (gs.expeditionRun) sanitizeExpeditionRunState(gs.expeditionRun as never);
    sanitizeAutoModeRuntimeState(gs.autoModeRuntime || (data as unknown as Record<string, unknown>).autoModeRuntimeState || (data as unknown as Record<string, unknown>).autoModeRuntime, undefined, gs);
    if (data.teamsById && typeof data.teamsById === 'object') Object.values(data.teamsById).forEach(team => { sanitizeTeamAdaptiveState(team?.adaptiveState); });
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : 'unknown error';
  }
}

// ---- 2. The LAB list and a manifest of every suite ---------------------------------------------------------------------------
/** One suite's rows in the shape the LAB panel shows, whatever shape the suite returns (an array, { results }, { tests }, { testResults }). */
export function v101SuiteRows(raw: unknown): V9SelfTestResult[] {
  const r = raw as { results?: unknown; tests?: unknown; testResults?: unknown; categories?: unknown } | null | undefined;
  const list: unknown[] = Array.isArray(raw) ? raw
    : Array.isArray(r?.results) ? r!.results as unknown[]
    : Array.isArray(r?.tests) ? r!.tests as unknown[]
    : Array.isArray(r?.testResults) ? r!.testResults as unknown[]
    : Array.isArray(r?.categories) ? (r!.categories as Array<{ results?: unknown[]; tests?: unknown[] }>).flatMap(c => c.results || c.tests || [])
    : [];
  return list.map(item => {
    const t = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    const id = String(t.id ?? t.testId ?? t.name ?? 'test');
    const v110Skipped = v110RowSkipped(t); // V11.0 (SECTION 20BM, Q8): a row that says SKIPPED is reported as skipped, never as a pass
    return {
      id, name: String(t.name ?? t.id ?? t.testId ?? 'test'),
      passed: !v110Skipped && (t.passed === true || t.pass === true || t.status === 'pass' || t.status === 'passed'),
      detail: String(t.detail ?? t.message ?? t.reason ?? t.errorMessage ?? ''),
      ...(v110Skipped ? { skipped: true } : {}) // V11.0 (SECTION 20BM, Q8)
    };
  });
}

/** Suites the in-game LAB button does not run. Empty: the LAB list is the whole registry (v101sm was skipped on the claim that it moves windows in the live manager, but it only uses a local GlobalUISurfaceManager and touches no live singleton or page). */
export const V101_LAB_SKIP: ReadonlySet<string> = new Set<string>();

/** One registered suite, isolated, with its own try / catch (a suite the LAB skips returns no rows). */
export function v101RunLabSpec(spec: V95SuiteSpec): V9SelfTestResult[] {
  if (V101_LAB_SKIP.has(spec.id)) return [];
  try { return v110MarkSourceScanSkips(v101SuiteRows(runIsolatedSuite(() => spec.run())), V101_SOURCE_SCAN_SKIPS); } // V11.0 (SECTION 20BM, Q8): a source scan that recorded a skip shows as skipped
  catch (err) { return [{ id: `${spec.id}:threw`, name: `${spec.label} suite threw`, passed: false, detail: err instanceof Error ? err.message : String(err) }]; }
}
export function v101RunLabReleaseOwn(): V9SelfTestResult[] {
  try { return v101SuiteRows(runIsolatedSuite(() => gameSelfTests.runV95ReleaseReadinessSelfTests({ stressTurns: 30 }))); }
  catch (err) { return [{ id: 'v95own:threw', name: 'V9.5 release readiness suite threw', passed: false, detail: err instanceof Error ? err.message : String(err) }]; }
}

let v101LabRunning = false;
/**
 * What the LAB button runs: the whole registry, one suite at a time with a pause between suites (the page stays usable and the panel fills in as it goes;
 * the whole list takes about a minute), then the async suites. A second press while it runs does nothing. Each suite is isolated on its own, so the pauses
 * cannot let a half-finished suite touch the live match.
 */
export async function runV101LabProgressive(onProgress: (rows: V9SelfTestResult[]) => void, specs: readonly V95SuiteSpec[] = V95_EXISTING_SUITES, pause: () => Promise<void> = () => new Promise<void>(resolve => { setTimeout(resolve, 0); }), liveBusy?: () => boolean): Promise<V9SelfTestResult[]> {
  if (v101LabRunning) return [];
  v101LabRunning = true;
  const out: V9SelfTestResult[] = [];
  try {
    for (const spec of specs) {
      out.push(...v101RunLabSpec(spec));
      onProgress([...out]);
      await pause();
    }
    out.push(...v101RunLabReleaseOwn());
    onProgress([...out]);
    await pause();
    out.push(...await runV101LabAsyncSuites(liveBusy));
    onProgress([...out]);
    return out;
  } finally { v101LabRunning = false; }
}

/**
 * The async suites (Game Intelligence 2 and 2.1), run one after the other inside ONE isolation (two overlapping snapshots would restore the wrong state).
 * The restore comes after the awaits, so a draw the live match makes in that gap would be rolled back: when `liveBusy` says a rival turn is running they
 * are not started (one SKIPPED row says so; press the button again between turns). A turn that begins while they run is the one case this cannot stop.
 */
export async function runV101LabAsyncSuites(liveBusy?: () => boolean): Promise<V9SelfTestResult[]> {
  if (liveBusy && liveBusy()) return [v110LabAsyncSkipRow()]; // V11.0 (SECTION 20BM, Q8): was passed: true; a skipped row now says skipped
  try {
    return await runIsolatedSuiteAsync(async () => {
      const first = await gameSelfTests.runGameIntelligence2AsyncSelfTests();
      const second = await gameSelfTests.runGameIntelligence21AsyncSelfTests();
      return [...v101SuiteRows(first), ...v101SuiteRows(second)];
    });
  } catch (err) {
    return [{ id: 'gi-async:threw', name: 'Game Intelligence async suites threw', passed: false, detail: err instanceof Error ? err.message : String(err) }];
  }
}

/**
 * Suites that had no caller (the manifest's v101au ... v101p5): added to the registry as rows, so the LAB list, the release check and the node runner all run them.
 * Two more (AI Command Center M4 / M5) were dormant too, but they need a real browser window and fail headless; they are listed in the manifest as unregistered, with the reason.
 */
const V101_FORMERLY_ORPHAN_SUITES: V95SuiteSpec[] = [
  { id: 'v101au', label: 'Auto Mode (57 dev tests)', tier: 'full', section: 'System Regression', severity: 'MAJOR', run: () => gameSelfTests.runAutoModeDevSelfTests() },
  { id: 'v101sm', label: 'Global UI Surface Manager', tier: 'quick', section: 'UI Recovery', severity: 'MAJOR', run: () => gameSelfTests.runGlobalUISurfaceManagerDevTests() },
  { id: 'v101sp', label: 'Strategy Planner', tier: 'full', section: 'System Regression', severity: 'MAJOR', run: () => gameSelfTests.runStrategyPlannerDevTests() },
  { id: 'v101p3', label: 'Strategy Planner M3', tier: 'full', section: 'System Regression', severity: 'MAJOR', run: () => gameSelfTests.runStrategyPlannerM3DevTests() },
  { id: 'v101p4', label: 'Strategy Planner M4', tier: 'full', section: 'System Regression', severity: 'MAJOR', run: () => gameSelfTests.runStrategyPlannerM4DevTests() },
  { id: 'v101p5', label: 'Strategy Planner M5', tier: 'full', section: 'System Regression', severity: 'MAJOR', run: () => gameSelfTests.runStrategyPlannerM5DevTests() }
];
V101_FORMERLY_ORPHAN_SUITES.forEach(spec => { if (!V95_EXISTING_SUITES.some(existing => existing.id === spec.id)) V95_EXISTING_SUITES.push(spec); });

// ---- 3. A net under the whole game ---------------------------------------------------------------------------------------------
// The root error boundary only sees errors thrown while drawing. A throw inside a click handler, a timer or a promise went to the console and
// nothing else: no message, no way to keep the match. This net listens to the window's 'error' and 'unhandledrejection' events and shows ONE calm,
// dismissible banner, with a button that downloads the emergency save the game already keeps for the error screen (V99_EMERGENCY_SAVE).
// It never changes the game, never throws, shows at most V101_ERROR_NET_MAX_SHOWN times a session and never twice within V101_ERROR_NET_MIN_GAP_MS.
export type V101ErrorSource = 'error' | 'unhandledrejection';
export interface V101ErrorReport { source: V101ErrorSource; message: string; filename: string; handled: boolean }
export interface V101ErrorNetState { shown: number; lastShownAt: number; lastMessage: string; lastMessageAt: number; visible: boolean; ignored: number; boundaryCaughtAt: number; boundaryMessage: string }
export type V101ErrorNetReason = 'show' | 'handled' | 'noise' | 'boundary' | 'visible' | 'duplicate' | 'rate_limited' | 'cap';
export const V101_ERROR_NET_MIN_GAP_MS = 15000;
export const V101_ERROR_NET_SAME_MESSAGE_MS = 60000;
export const V101_ERROR_NET_BOUNDARY_WINDOW_MS = 3000;
export const V101_ERROR_NET_MAX_SHOWN = 3;

export function v101NewErrorNetState(): V101ErrorNetState {
  return { shown: 0, lastShownAt: 0, lastMessage: '', lastMessageAt: 0, visible: false, ignored: 0, boundaryCaughtAt: 0, boundaryMessage: '' };
}
/** The net's own state (module level, so a StrictMode remount of the banner does not reset the rate limit). */
export const V101_ERROR_NET_STATE: V101ErrorNetState = v101NewErrorNetState();

/** Errors that say nothing about the game: layout observers, opaque cross-origin script errors, browser extensions, requests the page itself cancelled. */
export function v101ErrorIsNoise(report: V101ErrorReport): boolean {
  const m = report.message.trim();
  if (!m && !report.filename) return true;
  if (/^ResizeObserver loop/i.test(m)) return true;
  if (/^Script error\.?$/i.test(m)) return true;
  if (/^(chrome|moz|safari|safari-web)-extension:\/\//i.test(report.filename)) return true;
  if (/AbortError|The operation was aborted|The user aborted a request/i.test(m)) return true;
  return false;
}

/**
 * Decides whether an uncaught error earns the banner. Pure: it returns the next state and the caller stores it.
 * Order of the checks: an error the page already handled (preventDefault) or noise is ignored; one the root error screen just showed is not shown again;
 * nothing shows while the banner is up, for the same message within a minute, within the minimum gap, or past the cap for the session.
 */
export function v101ErrorNetDecision(state: V101ErrorNetState, report: V101ErrorReport, nowMs: number): { show: boolean; reason: V101ErrorNetReason; next: V101ErrorNetState } {
  const ignore = (reason: V101ErrorNetReason): { show: boolean; reason: V101ErrorNetReason; next: V101ErrorNetState } => ({ show: false, reason, next: { ...state, ignored: state.ignored + 1 } });
  if (report.handled) return ignore('handled');
  if (v101ErrorIsNoise(report)) return ignore('noise');
  if (state.boundaryCaughtAt > 0 && nowMs - state.boundaryCaughtAt <= V101_ERROR_NET_BOUNDARY_WINDOW_MS && (!state.boundaryMessage || report.message.includes(state.boundaryMessage) || state.boundaryMessage.includes(report.message))) return ignore('boundary');
  if (state.visible) return ignore('visible');
  if (state.shown >= V101_ERROR_NET_MAX_SHOWN) return ignore('cap');
  if (report.message === state.lastMessage && nowMs - state.lastMessageAt < V101_ERROR_NET_SAME_MESSAGE_MS) return ignore('duplicate');
  if (state.lastShownAt > 0 && nowMs - state.lastShownAt < V101_ERROR_NET_MIN_GAP_MS) return ignore('rate_limited');
  return { show: true, reason: 'show', next: { ...state, shown: state.shown + 1, lastShownAt: nowMs, lastMessage: report.message, lastMessageAt: nowMs, visible: true } };
}

/** Reads a window 'error' or 'unhandledrejection' event (or anything shaped like one) into a report. Never throws. */
export function v101DescribeErrorEvent(source: V101ErrorSource, event: unknown): V101ErrorReport {
  try {
    const e = (event && typeof event === 'object' ? event : {}) as { message?: unknown; filename?: unknown; error?: unknown; reason?: unknown; defaultPrevented?: unknown };
    const raw = source === 'error' ? (e.error ?? e.message) : e.reason;
    const message = raw instanceof Error ? raw.message
      : typeof raw === 'string' ? raw
      : raw && typeof raw === 'object' && typeof (raw as { message?: unknown }).message === 'string' ? String((raw as { message: string }).message)
      : source === 'error' && typeof e.message === 'string' ? e.message
      : raw === undefined || raw === null ? '' : String(raw);
    return { source, message: message.slice(0, 300), filename: typeof e.filename === 'string' ? e.filename : '', handled: e.defaultPrevented === true };
  } catch {
    return { source, message: '', filename: '', handled: false };
  }
}

/** Runs one report through the decision, stores the next state, and returns whether to show the banner. Never throws. */
export function v101ErrorNetHandle(report: V101ErrorReport, nowMs: number, state: V101ErrorNetState = V101_ERROR_NET_STATE): boolean {
  try {
    const verdict = v101ErrorNetDecision(state, report, nowMs);
    Object.assign(state, verdict.next);
    if (verdict.show) {
      V95_SURFACE_ERRORS.unshift({ surface: 'Game (uncaught)', message: report.message || 'unknown error', at: nowMs });
      if (V95_SURFACE_ERRORS.length > 20) V95_SURFACE_ERRORS.length = 20;
      console.error('[V10.1 error net]', report.source, report.message);
    }
    return verdict.show;
  } catch { return false; }
}

/** The root error screen just caught an error: the net stays quiet about the same one (React reports a caught render error on the window in development). */
export function v101NoteBoundaryCatch(error: unknown, nowMs: number = Date.now(), state: V101ErrorNetState = V101_ERROR_NET_STATE): void {
  state.boundaryCaughtAt = nowMs;
  state.boundaryMessage = (error instanceof Error ? error.message : String(error ?? '')).slice(0, 300);
}

export interface V101ErrorNetViewProps { hasRecovery: boolean; downloaded: boolean; onDownload: () => void; onDismiss: () => void }
/** The banner itself. Hook-free and styled inline, so it draws whatever state the game is in. */
export function V101ErrorNetView(props: V101ErrorNetViewProps): React.ReactElement {
  const button = (primary: boolean): React.CSSProperties => ({ padding: '6px 12px', borderRadius: 8, border: primary ? 'none' : '1px solid #475569', background: primary ? '#2563eb' : 'transparent', color: '#f8fafc', fontWeight: primary ? 700 : 500, cursor: 'pointer', fontSize: 13 });
  return (
    <div role="alert" data-testid="v101-error-net" style={{ position: 'fixed', left: 12, right: 12, bottom: 12, zIndex: 2147483000, maxWidth: 560, margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 12, background: '#0f172a', color: '#f8fafc', border: '1px solid #475569', boxShadow: '0 8px 24px rgba(0,0,0,0.45)', fontFamily: 'system-ui, sans-serif', fontSize: 14 }}>
      <span style={{ flex: '1 1 220px' }}>
        <strong>Something went wrong.</strong>{' '}
        {props.hasRecovery ? (props.downloaded ? 'Your match is still here, and a recovery copy was saved to your downloads.' : 'Your match is still here. Download a recovery copy?') : 'You can keep playing. If the game stops responding, reload the page.'}
      </span>
      {props.hasRecovery && !props.downloaded && <button type="button" style={button(true)} onClick={props.onDownload} data-testid="v101-error-net-download">Download a recovery copy</button>}
      <button type="button" style={button(false)} onClick={props.onDismiss} data-testid="v101-error-net-dismiss">Dismiss</button>
    </div>
  );
}

/** Keeps a broken banner from ever taking the game down with it. */
class V101ErrorNetGuard extends React.Component<{ children?: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } { return { failed: true }; }
  componentDidCatch(): void { /* the banner is the last line of defence: it stays silent rather than report on itself */ }
  render(): React.ReactNode { return this.state.failed ? null : this.props.children ?? null; }
}

/** Installs the window listeners once (removed on unmount; safe under StrictMode's mount, unmount, mount) and draws the banner when one is due. */
export function V101ErrorNet(): React.ReactElement {
  return <V101ErrorNetGuard><V101ErrorNetBanner /></V101ErrorNetGuard>;
}
function V101ErrorNetBanner(): React.ReactElement | null {
  const [visible, setVisible] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [hasRecovery, setHasRecovery] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return undefined;
    const handler = (source: V101ErrorSource) => (event: Event) => {
      try {
        if (!v101ErrorNetHandle(v101DescribeErrorEvent(source, event), Date.now())) return;
        setHasRecovery(V99_EMERGENCY_SAVE.current !== null);
        setDownloaded(false);
        setVisible(true);
      } catch { /* the net never throws */ }
    };
    const onError = handler('error');
    const onRejection = handler('unhandledrejection');
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => { window.removeEventListener('error', onError); window.removeEventListener('unhandledrejection', onRejection); };
  }, []);
  if (!visible) return null;
  return <V101ErrorNetView
    hasRecovery={hasRecovery}
    downloaded={downloaded}
    onDownload={() => { try { const snapshot = V99_EMERGENCY_SAVE.current; if (snapshot) setDownloaded(downloadSaveBundle(snapshot.data)); } catch { /* stays as it is */ } }}
    onDismiss={() => { V101_ERROR_NET_STATE.visible = false; setVisible(false); }} />;
}

// ---- 4. Small fixes a player can feel ------------------------------------------------------------------------------------------
/** Where the downloaded blob link is revoked: after this long, not at once (a browser that had not started the download yet lost the file). */
export const V101_DOWNLOAD_REVOKE_MS = 4000;
/** Copies a text and says whether the browser allowed it. */
export const copyText = async (text: string): Promise<boolean> => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };
export interface V101DownloadAnchor { href: string; download: string; click: () => void }
export interface V101DownloadEnv {
  createObjectURL: (blob: Blob) => string;
  revokeObjectURL: (url: string) => void;
  createAnchor: () => V101DownloadAnchor;
  append: (anchor: V101DownloadAnchor) => void;
  remove: (anchor: V101DownloadAnchor) => void;
  later: (fn: () => void, ms: number) => unknown;
}
/** Downloads a blob the way every browser accepts: the link is added to the page, clicked, removed, and the blob URL is revoked after a delay. False (never a throw) when it could not. */
export function v101TriggerDownload(env: V101DownloadEnv, blob: Blob, filename: string, revokeAfterMs: number = V101_DOWNLOAD_REVOKE_MS): boolean {
  try {
    const url = env.createObjectURL(blob);
    const anchor = env.createAnchor();
    anchor.href = url;
    anchor.download = filename;
    env.append(anchor);
    try { anchor.click(); } finally { env.remove(anchor); env.later(() => { try { env.revokeObjectURL(url); } catch { /* already gone */ } }, revokeAfterMs); }
    return true;
  } catch { return false; }
}
/** v101TriggerDownload against the real page. */
export function v101DownloadBlob(blob: Blob, filename: string): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return false;
  return v101TriggerDownload({
    createObjectURL: b => URL.createObjectURL(b),
    revokeObjectURL: u => URL.revokeObjectURL(u),
    createAnchor: () => document.createElement('a'),
    append: a => { document.body.appendChild(a as unknown as Node); },
    remove: a => { if ((a as unknown as Node).parentNode) (a as unknown as Node).parentNode!.removeChild(a as unknown as Node); },
    later: (fn, ms) => setTimeout(fn, ms)
  }, blob, filename);
}

/** How long the paint wait (two animation frames) is allowed to take before the work runs anyway: a tab in the background never gets animation frames. */
export const V101_PAINT_FALLBACK_MS = 1000;
export const V101_PAINT_HIDDEN_MS = 50;
export interface V101PaintEnv { raf: ((cb: () => void) => unknown) | null; later: (fn: () => void, ms: number) => unknown; hidden: boolean }
/** Runs fn once, after the next paint when the page can paint, and from a timer when it cannot (hidden tab) or has not within V101_PAINT_FALLBACK_MS. */
export function v101AfterNextPaint(fn: () => void, env: V101PaintEnv): void {
  let done = false;
  const run = () => { if (done) return; done = true; fn(); };
  const raf = env.raf;
  if (!raf) { env.later(run, 32); return; }
  if (env.hidden) { env.later(run, V101_PAINT_HIDDEN_MS); return; }
  raf(() => { raf(() => { env.later(run, 0); }); });
  env.later(run, V101_PAINT_FALLBACK_MS);
}

/**
 * The AI turn watchdog's own clock: it counts the checks that really ran one second apart with no progress, so a sleeping laptop or a blocked page cannot look like a hang.
 * ACCEPTED TRADE-OFF: a gap of more than V101_WATCHDOG_GAP_MS between checks restarts the count. In a hidden tab whose timers the browser throttles to about one a
 * minute the count therefore never builds up, and a genuinely hung rival turn is not recovered until the tab is shown again (the checks run at full speed once it is).
 * Wrongly cutting a rival turn short on a laptop that merely slept is the worse failure, so this is kept.
 */
export interface V101WatchdogClock { lastTickAt: number; lastProgressAt: number; ticks: number }
export const V101_WATCHDOG_TICK_MS = 1000;
export const V101_WATCHDOG_GAP_MS = 4000;
export function v101WatchdogStart(nowMs: number, progressAt: number): V101WatchdogClock { return { lastTickAt: nowMs, lastProgressAt: progressAt, ticks: 0 }; }
export function v101WatchdogTick(clock: V101WatchdogClock, nowMs: number, progressAt: number): V101WatchdogClock {
  if (progressAt !== clock.lastProgressAt) return { lastTickAt: nowMs, lastProgressAt: progressAt, ticks: 0 };
  if (nowMs - clock.lastTickAt > V101_WATCHDOG_GAP_MS) return { lastTickAt: nowMs, lastProgressAt: progressAt, ticks: 0 };
  return { lastTickAt: nowMs, lastProgressAt: progressAt, ticks: clock.ticks + 1 };
}
/** True once enough one-second checks in a row have passed with no progress (three fewer than the threshold's seconds: the wall clock still has to agree). */
export function v101WatchdogTicksEnough(clock: V101WatchdogClock, thresholdMs: number = V95_AI_TURN_WATCHDOG_MS): boolean {
  return clock.ticks >= Math.max(1, Math.floor(thresholdMs / V101_WATCHDOG_TICK_MS) - 3);
}

/** Source-scanning checks that could not read the component's text (a minified build) list themselves here instead of passing silently. */
export const V101_SOURCE_SCAN_SKIPS: string[] = [];

// ---- 5. Performance ---------------------------------------------------------------------------------------------------------------
/** True when the player advisor (candidate moves, Background AI and its simulations) has a player to advise. A V10.1 AI vs AI match has none; older and classic-rules matches keep their advisor. */
export function v101AdvisorActive(isLiveIntentMatch: boolean, gameState: unknown): boolean {
  if (!isLiveIntentMatch) return false;
  const mode = gameState && typeof gameState === 'object' ? (gameState as { selectedMode?: unknown }).selectedMode : null;
  return !(isV101Match(gameState) && mode === 'team_ai_vs_ai');
}

/**
 * Measures the page for a component: once when it mounts (before the first paint, so nothing jumps) and then at most once per animation frame after
 * a render, not a forced layout after every render (these were layout effects with no dependency list). `enabled` false measures nothing.
 * `layoutKey` is a string of the inputs that change the measured layout: when it changes the measure runs at once, in the layout effect (before the paint,
 * so the correction never shows a frame late). A render that changes layout through an input not in the key is measured on the next frame: one frame at the old position.
 */
export function useV101FrameMeasure(measure: () => void, enabled: boolean = true, layoutKey: string = ''): void {
  const measureRef = useRef(measure);
  measureRef.current = measure;
  const frameRef = useRef(0);
  useLayoutEffect(() => { if (enabled) measureRef.current(); }, [enabled, layoutKey]);
  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function' || frameRef.current) return;
    frameRef.current = window.requestAnimationFrame(() => { frameRef.current = 0; measureRef.current(); });
  });
  useEffect(() => () => { if (frameRef.current && typeof window !== 'undefined') window.cancelAnimationFrame(frameRef.current); frameRef.current = 0; }, []);
}

// ---- Self-tests ------------------------------------------------------------------------------------------------------------------
// <<V101-SLOT ENGINE end>>

