// <imports> written by `npm run imports`: do not edit this block
import { isPersistenceConsentActive, loadPersistencePolicy } from '../../../src/game/rival/memory';
import { GAME_VERSION, REGIONS, VERSION_CONSTANTS } from '../../../src/game/data/regions-challenges-goods';
import { type ActionTransitionResult, type GameAction, reduceGameAction } from '../../../src/game/data/types';
import { createDefaultGameSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { drawGameplayRandom, globalDeterministicCounters, globalRngRegistry, setRngMasterSeed } from '../../../src/game/core/helpers';
import {
  computeReplayChecksum, findFirstReplayRngDivergence, REPLAY_SCHEMA_VERSION, replayActionAttemptAlreadyRecorded, type ReplayEvent,
  type ReplayEventCategory, type ReplayFile,
} from '../../../src/game/saves/save-load-replay';
import { assertApprovalSessionInvariants } from '../../../src/game/rival/decision-systems';
import { createTuningMatchState } from '../../../src/game/advice/ask-the-game';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import {
  analyzeHistoryGrowth, capNotificationHistory, checkReplayIntegrity, collectArrayLengths, createV95SaveFixture, decideAiTurnWatchdog,
  formatReleaseDiagnosticSummary, measureV95PerformanceBaseline, prepareSaveLoadTransaction, type ReleaseReadinessReport, runV95LongMatchStress,
  sanitizeSavedRngRegistryState, V95_AUDIT_FINDINGS, V95_EXISTING_SUITES, V95_NOTIFICATION_HISTORY_CAP, V95_PROFILE_SCOPED_SETTING_KEYS,
  type V95AuditFinding, type V95CheckResult, v95IsFiniteNum, v95MigrateSaveForLoad, v95Now, type V95ReleaseSection, type V95Severity, type V95SuiteSpec,
  v95WithIsolatedGlobals, validateCriticalGameInvariants, validateSaveDataCore, verifySaveLoadCandidate,
} from '../../../src/game/saves/stability-and-release-checks';
import { v96WithIsolatedGlobalsAsync } from '../../../src/game/rival/turn-controller';
import { runV96HumanVsAiFidelitySelfTests } from '../rival/turn-controller';
import { PINNED_BUILD } from '../data/foundations-v111';
// </imports>

export type ReplayDivergenceClass = 'identical' | 'config' | 'expected_truncation' | 'rng' | 'event' | 'checkpoint' | 'result';

export interface ReplayDivergence { classification: ReplayDivergenceClass; sequence: number | null; day: number | null; turn: number | null; detail: string }


const v95EventKey = (e: any) => JSON.stringify([e?.category, e?.actorId, e?.day, e?.turn, e?.summary, e?.payload ?? null]);


export function findFirstReplayDivergence(a: any, b: any): ReplayDivergence {
  const cfg = (f: any) => JSON.stringify([f?.initialConfig?.aiSeed, f?.initialConfig?.worldSeed, f?.initialConfig?.selectedMode, f?.initialConfig?.aiDifficulty]);
  if (cfg(a) !== cfg(b)) return { classification: 'config', sequence: null, day: 1, turn: 0, detail: 'The two replays started from different seeds, mode or difficulty.' };
  const ea: any[] = Array.isArray(a?.events) ? a.events : [], eb: any[] = Array.isArray(b?.events) ? b.events : [];
  const n = Math.min(ea.length, eb.length);
  let eventDiv: ReplayDivergence | null = null;
  for (let i = 0; i < n; i++) {
    if (v95EventKey(ea[i]) !== v95EventKey(eb[i])) {
      eventDiv = { classification: 'event', sequence: v95IsFiniteNum(ea[i]?.sequence) ? ea[i].sequence : i, day: ea[i]?.day ?? null, turn: ea[i]?.turn ?? null, detail: `Event ${i} differs: "${String(ea[i]?.summary || ea[i]?.category)}" vs "${String(eb[i]?.summary || eb[i]?.category)}".` };
      break;
    }
  }
  let rngDiv: ReplayDivergence | null = null;
  try {
    const r = findFirstReplayRngDivergence(a as ReplayFile, b as ReplayFile);
    if (r) rngDiv = { classification: 'rng', sequence: r.sequence, day: r.day, turn: r.turn, detail: r.explanation };
  } catch { rngDiv = null; }
  if (rngDiv && (!eventDiv || (rngDiv.sequence ?? Infinity) <= (eventDiv.sequence ?? Infinity))) return rngDiv;
  if (eventDiv) return eventDiv;
  if (ea.length !== eb.length) {
    const shorter = ea.length < eb.length ? a : b;
    const longer = ea.length < eb.length ? eb : ea;
    const next = longer[n];
    if (shorter?.truncated) return { classification: 'expected_truncation', sequence: next?.sequence ?? n, day: next?.day ?? null, turn: next?.turn ?? null, detail: 'One replay is a truncated prefix of the other (expected, deterministic prefix).' };
    return { classification: 'event', sequence: next?.sequence ?? n, day: next?.day ?? null, turn: next?.turn ?? null, detail: `Event counts differ (${ea.length} vs ${eb.length}) with no truncation recorded.` };
  }
  const ca: any[] = Array.isArray(a?.checkpoints) ? a.checkpoints : [], cb: any[] = Array.isArray(b?.checkpoints) ? b.checkpoints : [];
  for (let i = 0; i < Math.max(ca.length, cb.length); i++) {
    const x = ca[i], y = cb[i];
    if (JSON.stringify([x?.sequence, x?.kind, x?.day, x?.stateHash ?? null]) !== JSON.stringify([y?.sequence, y?.kind, y?.day, y?.stateHash ?? null])) {
      return { classification: 'checkpoint', sequence: x?.sequence ?? y?.sequence ?? null, day: x?.day ?? y?.day ?? null, turn: x?.turn ?? y?.turn ?? null, detail: `Checkpoint ${i} differs.` };
    }
  }
  if (JSON.stringify(a?.finalResult ?? null) !== JSON.stringify(b?.finalResult ?? null)) return { classification: 'result', sequence: null, day: a?.finalResult?.day ?? null, turn: a?.finalResult?.turn ?? null, detail: 'Same events, different recorded result.' };
  return { classification: 'identical', sequence: null, day: null, turn: null, detail: 'No divergence.' };
}

export interface V95FuzzResult { cases: number; breaches: string[] }

export function runV95ResourceConservationFuzz(seed = 95): V95FuzzResult {
  const out: V95FuzzResult = { cases: 0, breaches: [] };
  const hostile = [-500, -1, 0, NaN, Infinity, -Infinity, 1e308, 0.5, 5, 250];
  const base = createTuningMatchState(seed, false);
  const totalCash = (s: any) => {
    const ids = new Set<string>(['player', 'ai', ...Object.keys(s.actorsById || {})]);
    let sum = 0; ids.forEach(id => { const a = s.actorsById?.[id] || (id === 'player' ? s.player : id === 'ai' ? s.aiPlayer : null); sum += Number(a?.money) || 0; });
    return sum;
  };
  const deposits = (s: any) => { let sum = 0; Object.values(s.gameState?.regionDeposits || {}).forEach((o: any) => Object.values(o || {}).forEach(v => { sum += Number(v) || 0; })); return sum; };
  const mk = (type: string, amount: number): GameAction => ({ type, actorId: 'player', targetActorId: 'ai', targetRegion: 'NSW', investmentAmount: amount, price: amount, parameters: { amount, targetActorId: 'ai', region: 'NSW', regionCode: 'NSW' } } as unknown as GameAction);
  ['give_cash', 'transfer_cash', 'region_deposit'].forEach(type => hostile.forEach(amount => {
    out.cases += 1;
    let r: ActionTransitionResult | null = null;
    try { r = reduceGameAction(base, mk(type, amount)); } catch (err) { out.breaches.push(`${type}(${amount}) threw: ${err instanceof Error ? err.message : err}`); return; }
    const next: any = r?.nextState;
    if (!next) return;
    const pm = Number((next.actorsById?.player || next.player)?.money);
    if (!Number.isFinite(pm)) out.breaches.push(`${type}(${amount}) left cash non-finite`);
    const beforeTotal = totalCash(base) + deposits(base), afterTotal = totalCash(next) + deposits(next);
    if (Number.isFinite(afterTotal) && Math.abs(afterTotal - beforeTotal) > 1e-6) out.breaches.push(`${type}(${amount}) created or destroyed $${Math.round(afterTotal - beforeTotal)}`);
    const recipientBefore = Number((base.actorsById?.ai || (base as any).aiPlayer)?.money), recipientAfter = Number((next.actorsById?.ai || next.aiPlayer)?.money);
    if (type !== 'region_deposit' && recipientAfter < recipientBefore) out.breaches.push(`${type}(${amount}) took $${Math.round(recipientBefore - recipientAfter)} from the recipient`);
    // 0 / NaN fall back to the executor's documented default amount; negative and infinite amounts must fail.
    if ((amount < 0 || !Number.isFinite(amount)) && !Number.isNaN(amount) && r?.success) out.breaches.push(`${type}(${amount}) succeeded with a non-positive / non-finite amount`);
  }));
  return out;
}


export const V95_RELEASE_SECTIONS: V95ReleaseSection[] = [
  'Critical Invariants', 'Save Health', 'Migration', 'Replay Integrity', 'Determinism', 'Long-Match Stress',
  'AI Turn Reliability', 'Memory/History Bounds', 'Performance', 'UI Recovery', 'System Regression', 'Known Issues'
];


const V95_SEVERITY_RANK: Record<V95Severity, number> = { BLOCKER: 5, CRITICAL: 4, MAJOR: 3, MINOR: 2, COSMETIC: 1 };


export function buildReleaseReadinessReport(checks: V95CheckResult[], mode: 'quick' | 'full', durationMs = 0, findings: V95AuditFinding[] = V95_AUDIT_FINDINGS): ReleaseReadinessReport {
  const failures = checks.filter(c => !c.passed).sort((a, b) => V95_SEVERITY_RANK[b.severity] - V95_SEVERITY_RANK[a.severity]);
  const failuresBySeverity: Record<V95Severity, number> = { BLOCKER: 0, CRITICAL: 0, MAJOR: 0, MINOR: 0, COSMETIC: 0 };
  failures.forEach(f => { failuresBySeverity[f.severity] += 1; });
  const openKnownIssues = findings.filter(f => f.status !== 'fixed');
  const sections = V95_RELEASE_SECTIONS.map(section => {
    const inSection = checks.filter(c => c.section === section);
    const failed = inSection.filter(c => !c.passed);
    const worst = failed.reduce<V95Severity | null>((w, c) => (!w || V95_SEVERITY_RANK[c.severity] > V95_SEVERITY_RANK[w] ? c.severity : w), null);
    return { section, passed: inSection.length - failed.length, failed: failed.length, worst };
  });
  const gateReasons: string[] = [];
  if (failuresBySeverity.BLOCKER) gateReasons.push(`${failuresBySeverity.BLOCKER} blocker failure(s)`);
  if (failuresBySeverity.CRITICAL) gateReasons.push(`${failuresBySeverity.CRITICAL} critical failure(s)`);
  openKnownIssues.filter(f => f.severity === 'BLOCKER' || f.severity === 'CRITICAL').forEach(f => gateReasons.push(`open ${f.severity.toLowerCase()} issue ${f.id}: ${f.title}`));
  const warnings = failuresBySeverity.MAJOR + failuresBySeverity.MINOR + failuresBySeverity.COSMETIC + openKnownIssues.length;
  const status: ReleaseReadinessReport['status'] = gateReasons.length ? 'NOT_READY' : warnings ? 'READY_WITH_WARNINGS' : 'READY';
  return {
    status, mode, generatedAtVersion: VERSION_CONSTANTS.GAME_VERSION,
    totals: { checks: checks.length, passed: checks.length - failures.length, failed: failures.length },
    failuresBySeverity, sections, failures, openKnownIssues, gateReasons, durationMs
  };
}


function v95NormalizeSuiteResults(raw: unknown): Array<{ name: string; passed: boolean; detail: string; skipped?: boolean }> {
  const r: any = raw;
  const arr: any[] = Array.isArray(r) ? r : (r?.results || r?.tests || r?.categories?.flatMap?.((c: any) => c.results || c.tests || []) || []);
  return arr.map((t: any) => ({
    name: String(t?.id || t?.name || t?.testId || 'test'),
    passed: t?.passed === true || t?.pass === true || t?.status === 'pass' || t?.status === 'passed',
    detail: String(t?.detail ?? t?.message ?? t?.reason ?? ''),
    ...(t?.skipped === true && t?.passed !== true ? { skipped: true } : {}) // V11.0 (SECTION 20BS): a row that did not run stays skipped: neither a pass nor a failure
  }));
}


export function runV95ExistingSuite(spec: V95SuiteSpec): V95CheckResult[] {
  const t0 = v95Now();
  let rows: Array<{ name: string; passed: boolean; detail: string; skipped?: boolean }> = []; // V11.0 (SECTION 20BS): + skipped
  try { rows = v95NormalizeSuiteResults(spec.run()); }
  catch (err) {
    return [{ id: `${spec.id}:threw`, name: `${spec.label} suite`, section: spec.section, severity: 'BLOCKER', passed: false, detail: `Suite threw: ${err instanceof Error ? err.message : String(err)}`, system: spec.label, reproduction: `Run ${spec.label} self-tests from LAB` }];
  }
  const ms = Math.round(v95Now() - t0);
  // V10.1 (SECTION 20BK): rows listed in spec.knownFailures are red on purpose: they do not fail the suite, but a listed row that PASSES (or is gone) does, so
  // the list cannot go stale. A failing row that matches spec.criticalRows raises this suite's check to CRITICAL (data-loss and migration rows).
  const known = new Set(spec.knownFailures || []);
  const skippedRows = rows.filter(r => r.skipped === true).length; // V11.0 (SECTION 20BS): a skipped row (it could not run here, e.g. no static renderer in the LAB) is reported as skipped
  const failedAll = rows.filter(r => !r.passed && r.skipped !== true); // V11.0 (SECTION 20BS): … and is not a failure (nor a pass: the count below leaves it out)
  const failed = failedAll.filter(r => !known.has(r.name));
  const knownRed = failedAll.length - failed.length;
  const staleKnown = Array.from(known).filter(name => !failedAll.some(r => r.name === name));
  const severity: V95Severity = spec.criticalRows && failed.some(r => spec.criticalRows!.test(r.name)) ? 'CRITICAL' : spec.severity;
  const check: V95CheckResult = {
    id: `${spec.id}:suite`, name: `${spec.label} suite`, section: spec.section, severity,
    passed: rows.length > skippedRows && failed.length === 0 && staleKnown.length === 0, // V11.0 (SECTION 20BS): a suite where nothing ran does not pass (was rows.length > 0)
    detail: rows.length ? `${rows.length - failedAll.length - skippedRows}/${rows.length} passed${skippedRows ? ` (${skippedRows} skipped)` : ''}${knownRed ? ` (${knownRed} known)` : ''}${failed.length ? ` — failing: ${failed.slice(0, 4).map(f => `${f.name}${f.detail ? ` (${f.detail.slice(0, 80)})` : ''}`).join('; ')}` : ''}${staleKnown.length ? ` — listed as a known failure but not failing now: ${staleKnown.join(', ')}` : ''}` : 'Suite returned no results',
    expected: `${rows.length}/${rows.length}`, actual: `${rows.length - failed.length - skippedRows}/${rows.length}`, system: spec.label, // V11.0 (SECTION 20BS): − the skipped rows
    reproduction: `LAB › Run self-tests (${spec.label})`, durationMs: ms
  };
  return [check];
}


function v95SyntheticReplay(n = 6): ReplayFile {
  const events: ReplayEvent[] = Array.from({ length: n }, (_, i) => ({
    id: `v95e${i}`, sequence: i, category: (i === n - 1 ? 'match_result' : i % 2 ? 'ai_decision' : 'human_action') as ReplayEventCategory,
    day: Math.floor(i / 2) + 1, turn: i, actorId: i % 2 ? 'ai' : 'player', teamId: null, summary: `step ${i}`, payload: { n: i }, timestamp: 1 + i
  }));
  const file: ReplayFile = {
    schemaVersion: REPLAY_SCHEMA_VERSION, gameVersion: VERSION_CONSTANTS.GAME_VERSION, matchId: 'v95_fixture', createdAt: 1,
    initialConfig: { gameSettings: createDefaultGameSettings(), actorsById: {}, teamsById: {}, selectedMode: 'ai', aiDifficulty: 'medium', aiSeed: 1337, worldSeed: 1337 } as any,
    events, checkpoints: [{ id: 'c0', sequence: 0, day: 1, turn: 0, label: 'Match start', kind: 'match_start' } as any, { id: 'c1', sequence: n - 1, day: Math.floor((n - 1) / 2) + 1, turn: n - 1, label: 'Match end', kind: 'match_end' } as any],
    finalResult: { winnerTeamId: 'team_player', winnerActorId: 'player', reason: 'net worth', day: 3, turn: n - 1, scoresByTeam: {} } as any,
    randomDraws: [{ seq: 0, value: 0.25, stream: 'World', context: 'World', day: 1, turn: 0 } as any, { seq: 1, value: 0.75, stream: 'World', context: 'World', day: 1, turn: 1 } as any],
    bookmarks: [], branches: []
  };
  file.checksum = computeReplayChecksum(file);
  return file;
}


/** Section tag for each V9.5 check id prefix. */
const V95_TEST_SECTION: Record<string, V95ReleaseSection> = {
  s: 'Save Health', m: 'Migration', r: 'Replay Integrity', d: 'Determinism', a: 'AI Turn Reliability', b: 'Memory/History Bounds',
  i: 'Critical Invariants', p: 'Performance', u: 'UI Recovery', v: 'System Regression', rr: 'System Regression', k: 'Known Issues'
};


export function runV95ReleaseReadinessSelfTests(opts: { stressTurns?: number } = {}): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const fixture = () => JSON.parse(JSON.stringify(createV95SaveFixture()));

  // ---- Version consistency
  check('v_game_version', 'GAME_VERSION reports the pinned build', () => GAME_VERSION === PINNED_BUILD || `GAME_VERSION=${GAME_VERSION}`); // V11.0 (SECTION 20BL): pin moved with the version bump (V10.1 moved it from 10.0.0)
  check('v_schema_labels', 'Save / replay schema labels agree with their numeric forms', () =>
    (VERSION_CONSTANTS.SAVE_SCHEMA_VERSION === '7.1' && Number.parseInt(VERSION_CONSTANTS.REPLAY_SCHEMA_VERSION, 10) === REPLAY_SCHEMA_VERSION) || `${VERSION_CONSTANTS.SAVE_SCHEMA_VERSION}/${VERSION_CONSTANTS.REPLAY_SCHEMA_VERSION}/${REPLAY_SCHEMA_VERSION}`);

  // ---- Save health / round trip
  check('s_roundtrip_intact', 'A fresh save round-trips intact (no repairs, no drops)', () => {
    const t = prepareSaveLoadTransaction(JSON.stringify(fixture()));
    return (t.ok && t.report.integrityStatus === 'intact' && !t.report.fieldsRepaired.length && !t.report.fieldsDropped.length) || `${t.report.integrityStatus} repaired=${t.report.fieldsRepaired.slice(0, 4).join(', ')} dropped=${t.report.fieldsDropped.slice(0, 4).join(', ')} warn=${t.report.warnings.slice(0, 2).join(', ')}`;
  });
  check('s_roundtrip_repeat', 'Repeated save → load round trips do not drift', () => {
    let cur: any = validateSaveDataCore(fixture());
    const first = JSON.stringify(cur);
    for (let i = 0; i < 4; i++) cur = validateSaveDataCore(JSON.parse(JSON.stringify(cur)));
    return JSON.stringify(cur) === first || 'drifted after repeated round trips';
  });
  check('s_rng_counters_restored', 'RNG stream state and id counters survive a load (F01)', () => {
    const v: any = validateSaveDataCore(fixture());
    return (v.rngRegistryState?.World?.currentState === 4242 && v.rngRegistryState.World.drawCount === 7 && v.deterministicCounters?.actionAttempt === 17 && v.deterministicCounters.correlation === 77) || JSON.stringify({ r: v.rngRegistryState?.World, c: v.deterministicCounters }).slice(0, 160);
  });
  check('s_rng_corrupt_dropped', 'A corrupted RNG stream is dropped, never imported', () => {
    const f: any = fixture(); f.rngRegistryState = { World: { streamSeed: 'x', currentState: NaN }, AIReasoning: { streamSeed: 3, currentState: 5, drawCount: -4 } };
    const v: any = validateSaveDataCore(f);
    return (!v.rngRegistryState.World && v.rngRegistryState.AIReasoning?.drawCount === 0) || JSON.stringify(v.rngRegistryState);
  });
  check('s_match_settings_restored', 'Match-scoped settings are restored from the save (F03)', () => {
    const f: any = fixture(); f.gameSettings.v93ContentEnabled = false; f.gameSettings.v93CrisisIntensity = 'high'; f.gameSettings.opponentGenomeId = 'genome_x';
    const v: any = validateSaveDataCore(f).gameSettings;
    return (v.v93ContentEnabled === false && v.v93CrisisIntensity === 'high' && v.opponentGenomeId === 'genome_x') || JSON.stringify([v.v93ContentEnabled, v.v93CrisisIntensity, v.opponentGenomeId]);
  });
  check('s_match_settings_type_checked', 'Match-scoped settings with the wrong type fall back to defaults', () => {
    const f: any = fixture(); f.gameSettings.v93ContentEnabled = 'yes'; f.gameSettings.v93ContentThemes = 'x';
    const v: any = validateSaveDataCore(f).gameSettings;
    return (v.v93ContentEnabled === (DEFAULT_GAME_SETTINGS as any).v93ContentEnabled && JSON.stringify(v.v93ContentThemes) === JSON.stringify((DEFAULT_GAME_SETTINGS as any).v93ContentThemes)) || JSON.stringify([v.v93ContentEnabled, v.v93ContentThemes]);
  });
  check('s_profile_not_overwritten', 'Loading never overwrites profile preferences such as reduce motion (K03)', () => {
    const f: any = fixture(); f.metadata.gameVersion = '7.0.0';
    const v = validateSaveDataCore(f);
    const m = v95MigrateSaveForLoad(v);
    const s: any = m.data.gameSettings;
    return (m.migrated && s.accessibilitySettings === undefined && s.dockSettings === undefined) || `accessibility=${JSON.stringify(s.accessibilitySettings)?.slice(0, 40)} dock=${Boolean(s.dockSettings)}`;
  });
  check('s_settings_classified', 'Every default setting is either restored, match-scoped or profile-scoped', () => {
    const v = validateSaveDataCore(fixture()).gameSettings as unknown as Record<string, unknown>;
    const missing = Object.keys(DEFAULT_GAME_SETTINGS).filter(k => !(k in v) && !V95_PROFILE_SCOPED_SETTING_KEYS.includes(k));
    return missing.length === 0 || missing.join(', ');
  });
  check('s_adaptive_threshold_roundtrip', 'Rival adaptation threshold survives a load (F04)', () => {
    const v = validateSaveDataCore(fixture()).gameSettings;
    return v.adaptiveAiNetWorthThreshold === DEFAULT_GAME_SETTINGS.adaptiveAiNetWorthThreshold || `${v.adaptiveAiNetWorthThreshold}`;
  });
  check('s_auto_goal_roundtrip', 'Auto Mode primary goal survives a load (F05)', () => {
    const f: any = fixture(); f.gameSettings.autoModeSettings = { ...f.gameSettings.autoModeSettings, primaryGoal: 'regional_control' };
    return (validateSaveDataCore(f).gameSettings.autoModeSettings as any).primaryGoal === 'regional_control' || 'primaryGoal lost';
  });
  check('s_consent_enforced', 'A save cannot switch Persistent AI Memory on without consent', () => {
    const f: any = fixture(); f.gameSettings.aiPersistentMemoryEnabled = true;
    let consent = false; try { consent = isPersistenceConsentActive(loadPersistencePolicy()); } catch { consent = false; }
    const v = validateSaveDataCore(f).gameSettings;
    return consent || v.aiPersistentMemoryEnabled === false || 'persistent memory enabled from a save without consent';
  });
  check('s_preview_no_side_effects', 'Validating a save preview never advances live id counters (F10)', () => {
    const f: any = fixture(); f.notifications = [{ type: 'info', message: 'legacy without id' }]; f.player.loans = [{ amount: 100 }];
    const before = JSON.stringify(globalDeterministicCounters);
    const v: any = validateSaveDataCore(f);
    return (JSON.stringify(globalDeterministicCounters) === before && v.notifications[0].id === 'legacy_notif_0' && String(v.player.loans[0].id).startsWith('legacy_loan_')) || 'counters advanced or ids not deterministic';
  });
  check('s_size_measured', 'Save size is measured and bounded by the notification cap', () => {
    const small = JSON.stringify(createV95SaveFixture({ notifications: 3 })).length;
    const f: any = createV95SaveFixture({ notifications: 5000 });
    const v = validateSaveDataCore(JSON.parse(JSON.stringify(f)));
    const big = JSON.stringify(v).length;
    return (v.notifications.length === V95_NOTIFICATION_HISTORY_CAP && big < small * 6) || `small=${small} capped=${big} notifs=${v.notifications.length}`;
  });
  check('s_ephemeral_not_persisted', 'Load clears transient runtime (AI thinking, open negotiation panel)', () => {
    const f: any = fixture(); f.gameState.isAiThinking = true;
    const v: any = validateSaveDataCore(f);
    return v.gameState.isAiThinking === false || 'isAiThinking restored as true';
  });

  // ---- Corruption / numeric safety
  const corrupt = (mut: (f: any) => void) => { const f: any = fixture(); mut(f); return prepareSaveLoadTransaction(JSON.stringify(f).replace(/"__INF__"/g, '1e999')); };
  check('s_corrupt_invalid_json', 'Invalid JSON is rejected with a clear reason', () => { const t = prepareSaveLoadTransaction('{"metadata": {'); return (!t.ok && t.data === null && /not a readable save/.test(t.report.fatalErrors[0] || '')) || t.report.fatalErrors.join('|'); });
  check('s_corrupt_truncated', 'A truncated file is rejected', () => { const s = JSON.stringify(fixture()); const t = prepareSaveLoadTransaction(s.slice(0, Math.floor(s.length / 2))); return (!t.ok && t.report.integrityStatus === 'corrupt') || 'truncated file accepted'; });
  check('s_corrupt_not_object', 'Non-object JSON is rejected', () => { const t = prepareSaveLoadTransaction('[1,2,3]'); return !t.ok || 'array accepted'; });
  check('s_corrupt_missing_sections', 'A save missing core sections is rejected', () => { const t = corrupt(f => { delete f.player; }); return (!t.ok && t.report.fatalErrors.length > 0) || 'accepted without player'; });
  check('s_corrupt_missing_version', 'A save without version information is rejected', () => { const t = corrupt(f => { delete f.metadata.gameVersion; }); return !t.ok || 'accepted without version'; });
  check('s_numeric_infinity', 'Infinity cash (1e999) is repaired to a finite value (F12)', () => {
    const t = corrupt(f => { f.player.money = '__INF__'; });
    return (t.ok && Number.isFinite((t.data as any).player.money) && t.report.fieldsRepaired.some(r => r.startsWith('player.money'))) || `${t.ok} ${JSON.stringify((t.data as any)?.player?.money)} ${t.report.fieldsRepaired.join(',')}`;
  });
  check('s_numeric_text', 'Text where a number belongs is repaired', () => { const t = corrupt(f => { f.player.money = 'lots'; f.gameState.day = 'three'; }); return (t.ok && typeof (t.data as any).player.money === 'number' && (t.data as any).gameState.day === 1) || 'not repaired'; });
  check('s_numeric_negative_day', 'A negative day is repaired to day 1', () => { const t = corrupt(f => { f.gameState.day = -3; }); return (t.ok && (t.data as any).gameState.day === 1) || `${(t.data as any)?.gameState?.day}`; });
  check('s_bad_region', 'An unknown region is repaired to a real one', () => { const t = corrupt(f => { f.player.currentRegion = 'ATLANTIS'; }); return (t.ok && REGIONS[(t.data as any).player.currentRegion] !== undefined) || 'unknown region kept'; });
  check('s_bad_loans', 'Non-finite loans are dropped', () => { const t = corrupt(f => { f.player.loans = [{ id: 'a', amount: '__INF__' }, { id: 'b', amount: 50 }]; }); return (t.ok && (t.data as any).player.loans.length === 1) || JSON.stringify((t.data as any)?.player?.loans); });
  check('s_extreme_settings', 'Extreme settings are clamped (no crash, no loop)', () => {
    const t = corrupt(f => { f.gameSettings.maxActionsPerTurn = 9999; f.gameSettings.totalDays = -5; f.gameSettings.overrideCost = '__INF__'; });
    const s: any = t.data?.gameSettings;
    return (t.ok && s.maxActionsPerTurn <= 12 && s.totalDays >= 10 && Number.isFinite(s.overrideCost)) || JSON.stringify([s?.maxActionsPerTurn, s?.totalDays, s?.overrideCost]);
  });
  check('s_future_version', 'A save from a newer version loads with a warning', () => { const t = corrupt(f => { f.metadata.gameVersion = '99.0.0'; }); return (t.ok && t.report.warnings.some(w => /newer version/.test(w))) || t.report.warnings.join('|'); });
  check('s_failed_load_no_data', 'A rejected load returns no candidate (live match untouched)', () => { const t = prepareSaveLoadTransaction('nope'); return (t.data === null && !t.report.loadable) || 'candidate returned'; });
  check('s_verify_rejects_unplayable', 'Pre-apply verification rejects an unplayable candidate', () => {
    const f: any = createV95SaveFixture(); delete f.player.character; f.aiPlayer.money = NaN; f.gameState.day = 0;
    const v = verifySaveLoadCandidate(f);
    return (!v.ok && v.errors.length >= 3) || v.errors.join('|');
  });
  check('s_verify_accepts_valid', 'Pre-apply verification accepts a valid candidate', () => { const v = verifySaveLoadCandidate(validateSaveDataCore(fixture())); return v.ok || v.errors.join('|'); });

  // ---- Migration
  check('m_idempotent', 'Migration is idempotent', () => {
    const f: any = fixture(); f.metadata.gameVersion = '6.9.0';
    const t = prepareSaveLoadTransaction(JSON.stringify(f));
    return (t.ok && t.report.migrationRequired && t.report.migrationIdempotent) || JSON.stringify({ req: t.report.migrationRequired, idem: t.report.migrationIdempotent, fatal: t.report.fatalErrors });
  });
  check('m_current_no_migration', 'A current save needs no migration', () => { const t = prepareSaveLoadTransaction(JSON.stringify(fixture())); return !t.report.migrationRequired || 'migration flagged for a current save'; });
  check('m_stamps_version', 'Migration stamps the current version', () => { const f: any = validateSaveDataCore(fixture()); f.metadata.gameVersion = '7.0.0'; const m = v95MigrateSaveForLoad(f); return (m.data.metadata.gameVersion === GAME_VERSION && m.sourceVersion === '7.0.0') || JSON.stringify(m.data.metadata); });

  // ---- Critical invariants
  check('i_clean_fixture', 'A healthy save has no invariant violations', () => {
    const v = validateSaveDataCore(fixture());
    const x = validateCriticalGameInvariants({ player: v.player, aiPlayer: v.aiPlayer, gameState: v.gameState, gameSettings: v.gameSettings, notifications: v.notifications });
    return x.length === 0 || x.map(y => `${y.id}:${y.actual}`).join(', ');
  });
  check('i_detects_nan_cash', 'NaN cash is a blocker', () => { const f: any = createV95SaveFixture(); f.player.money = NaN; const x = validateCriticalGameInvariants({ player: f.player, aiPlayer: f.aiPlayer, gameState: f.gameState }); return x.some(y => y.severity === 'BLOCKER' && y.id === 'money_finite_player') || 'not detected'; });
  check('i_detects_turn_order', 'Current actor outside the turn order is critical', () => { const f: any = createV95SaveFixture(); f.gameState.currentActorId = 'ghost'; const x = validateCriticalGameInvariants({ player: f.player, aiPlayer: f.aiPlayer, gameState: f.gameState }); return x.some(y => y.id === 'current_actor_in_order' && y.severity === 'CRITICAL') || 'not detected'; });
  check('i_detects_negative_deposit', 'A negative regional deposit is critical', () => { const f: any = createV95SaveFixture(); f.gameState.regionDeposits.NSW.player = -10; const x = validateCriticalGameInvariants({ player: f.player, aiPlayer: f.aiPlayer, gameState: f.gameState }); return x.some(y => y.id === 'deposit_value_NSW_player') || 'not detected'; });
  check('i_consent_invariant', 'Persistent memory without consent is flagged', () => {
    let consent = false; try { consent = isPersistenceConsentActive(loadPersistencePolicy()); } catch { consent = false; }
    const f: any = createV95SaveFixture(); f.gameSettings.aiPersistentMemoryEnabled = true;
    const x = validateCriticalGameInvariants({ player: f.player, aiPlayer: f.aiPlayer, gameState: f.gameState, gameSettings: f.gameSettings });
    return consent || x.some(y => y.id === 'persistence_consent') || 'not flagged';
  });
  check('i_cheap', 'Invariant check stays cheap (on demand, never per render)', () => {
    const f: any = createV95SaveFixture({ notifications: V95_NOTIFICATION_HISTORY_CAP });
    const t = v95Now(); for (let k = 0; k < 20; k++) validateCriticalGameInvariants({ player: f.player, aiPlayer: f.aiPlayer, gameState: f.gameState, gameSettings: f.gameSettings, notifications: f.notifications });
    const ms = (v95Now() - t) / 20; return ms < 8 || `${ms.toFixed(2)}ms`;
  });

  // ---- Replay integrity + divergence
  check('r_clean', 'A clean replay passes integrity', () => { const r = checkReplayIntegrity(v95SyntheticReplay()); return (r.ok && r.checksum === 'ok' && r.issues.length === 0) || JSON.stringify(r.issues); });
  check('r_tamper', 'An edited replay fails its checksum', () => { const f: any = v95SyntheticReplay(); f.events[2].summary = 'edited'; const r = checkReplayIntegrity(f); return (!r.ok && r.checksum === 'mismatch') || r.checksum; });
  check('r_order', 'Out-of-order events are detected', () => { const f: any = v95SyntheticReplay(); [f.events[1].sequence, f.events[2].sequence] = [f.events[2].sequence, f.events[1].sequence]; f.checksum = computeReplayChecksum(f); const r = checkReplayIntegrity(f); return r.issues.some(x => x.code === 'event_order') || JSON.stringify(r.issues); });
  check('r_duplicate_ids', 'Duplicate event ids are detected', () => { const f: any = v95SyntheticReplay(); f.events[3].id = f.events[2].id; f.checksum = computeReplayChecksum(f); return checkReplayIntegrity(f).issues.some(x => x.code === 'event_duplicate_id') || 'not detected'; });
  check('r_missing_events', 'A replay without events is a blocker', () => { const r = checkReplayIntegrity({ initialConfig: {} }); return (!r.ok && r.issues.some(x => x.severity === 'BLOCKER')) || 'accepted'; });
  check('r_truncation_prefix', 'A truncated replay must be a clean prefix', () => {
    const clean: any = v95SyntheticReplay(); clean.truncated = true; clean.truncatedAtSequence = 10; clean.checksum = computeReplayChecksum(clean);
    const bad: any = v95SyntheticReplay(); bad.truncated = true; bad.truncatedAtSequence = 2; bad.checksum = computeReplayChecksum(bad);
    return (checkReplayIntegrity(clean).ok && checkReplayIntegrity(bad).issues.some(x => x.code === 'truncation_prefix')) || 'prefix semantics not enforced';
  });
  check('r_bad_draw', 'A random draw outside [0,1) is detected', () => { const f: any = v95SyntheticReplay(); f.randomDraws[0].value = 1.5; return checkReplayIntegrity(f).issues.some(x => x.code === 'draw_range') || 'not detected'; });
  check('r_div_identical', 'Identical replays report no divergence', () => { const d = findFirstReplayDivergence(v95SyntheticReplay(), v95SyntheticReplay()); return d.classification === 'identical' || d.classification; });
  check('r_div_event', 'First divergent event is located', () => { const b: any = v95SyntheticReplay(); b.events[3].summary = 'different'; const d = findFirstReplayDivergence(v95SyntheticReplay(), b); return (d.classification === 'event' && d.sequence === 3) || JSON.stringify(d); });
  check('r_div_rng', 'An RNG divergence is classified before its effects', () => { const b: any = v95SyntheticReplay(); b.randomDraws[1].value = 0.9; b.events[4].summary = 'effect'; const d = findFirstReplayDivergence(v95SyntheticReplay(), b); return (d.classification === 'rng' && d.sequence === 1) || JSON.stringify(d); });
  check('r_div_config', 'Different seeds are a configuration divergence', () => { const b: any = v95SyntheticReplay(); b.initialConfig.worldSeed = 9; return findFirstReplayDivergence(v95SyntheticReplay(), b).classification === 'config' || 'not config'; });
  check('r_div_truncation', 'A truncated prefix is an expected divergence', () => { const b: any = v95SyntheticReplay(8); const a: any = v95SyntheticReplay(8); a.events = a.events.slice(0, 5); a.truncated = true; a.truncatedAtSequence = 4; return findFirstReplayDivergence(a, b).classification === 'expected_truncation' || findFirstReplayDivergence(a, b).classification; });
  check('r_attempt_dedupe', 'A human action attempt is recorded once (existing attempt ids)', () => { const f = v95SyntheticReplay(); (f.events[1] as any).actionAttemptId = 'm:action:5'; return (replayActionAttemptAlreadyRecorded(f.events, 'm:action:5') && !replayActionAttemptAlreadyRecorded(f.events, 'm:action:6')) || 'dedupe failed'; });

  // ---- AI turn reliability
  check('a_watchdog_recovers', 'Watchdog recovers a real hang', () => decideAiTurnWatchdog({ isThinking: true, hasPendingApprovals: false, msSinceLastAction: 16000 }) === 'recover' || 'no recovery');
  check('a_watchdog_approval', 'Watchdog never kills a legitimate pending approval', () => decideAiTurnWatchdog({ isThinking: true, hasPendingApprovals: true, msSinceLastAction: 600000 }) === 'waiting_for_approval' || 'approval killed');
  check('a_watchdog_healthy', 'Watchdog leaves a working AI turn alone', () => (decideAiTurnWatchdog({ isThinking: true, hasPendingApprovals: false, msSinceLastAction: 2000 }) === 'healthy' && decideAiTurnWatchdog({ isThinking: false, hasPendingApprovals: false, msSinceLastAction: 99999 }) === 'idle') || 'wrong state');
  check('a_approval_session_repair', 'Approval session invariants repair an inconsistent session', () => {
    const s: any = { isPausedForApproval: true, currentProposal: null, currentApprovalRequestId: 'x', isFinished: false };
    const ok = assertApprovalSessionInvariants(s, 'v95');
    return (!ok && s.isPausedForApproval === false && s.currentApprovalRequestId === undefined) || JSON.stringify(s);
  });
  check('a_resource_fuzz', 'Money transfers conserve cash under hostile amounts (F08)', () => {
    const f = v95WithIsolatedGlobals(() => runV95ResourceConservationFuzz());
    return f.breaches.length === 0 || `${f.breaches.length}/${f.cases}: ${f.breaches.slice(0, 3).join('; ')}`;
  });

  // ---- Determinism + long match
  const turns = opts.stressTurns ?? 60;
  const sampleEvery = Math.max(5, Math.floor(turns / 6));
  const s1 = v95WithIsolatedGlobals(() => runV95LongMatchStress({ seed: 9501, turns, sampleEvery }));
  const s2 = v95WithIsolatedGlobals(() => runV95LongMatchStress({ seed: 9501, turns, sampleEvery }));
  check('d_stress_repeatable', `AI vs AI ${turns}-turn match is deterministic for a seed`, () => (s1.finalHash !== '' && s1.finalHash === s2.finalHash) || `${s1.finalHash} vs ${s2.finalHash} ${s1.errors.join('|')}`);
  check('d_isolation', 'Stress runs never change the live RNG streams or id counters', () => {
    const before = JSON.stringify([globalRngRegistry.exportStreamStates(), globalDeterministicCounters]);
    v95WithIsolatedGlobals(() => runV95LongMatchStress({ seed: 3, turns: 6 }));
    return JSON.stringify([globalRngRegistry.exportStreamStates(), globalDeterministicCounters]) === before || 'globals changed';
  });
  check('d_rng_resume', 'Restoring saved RNG streams resumes the exact sequence', () => v95WithIsolatedGlobals(() => {
    setRngMasterSeed(777, true);
    drawGameplayRandom('World');
    const saved = sanitizeSavedRngRegistryState(JSON.parse(JSON.stringify(globalRngRegistry.exportStreamStates())))!;
    const expected = [drawGameplayRandom('World'), drawGameplayRandom('World')];
    setRngMasterSeed(1, true);
    globalRngRegistry.importStreamStates(saved);
    const got = [drawGameplayRandom('World'), drawGameplayRandom('World')];
    return JSON.stringify(expected) === JSON.stringify(got) || `${expected} vs ${got}`;
  }));
  check('b_long_match_clean', `Long match (${turns} turns) has no errors or invariant violations`, () => (s1.errors.length === 0 && s1.violations.length === 0 && s1.turns === turns) || `${s1.errors.join('|')} ${s1.violations.slice(0, 3).map(v => v.message).join('|')}`);
  check('a_failed_actions_free', 'Failed AI actions never consume resources', () => s1.moneyConservationBreaks === 0 || `${s1.moneyConservationBreaks} failed actions changed cash`);
  check('b_state_growth_bounded', 'Canonical state size does not accelerate over a long match', () => {
    const z = s1.sizes; if (z.length < 3) return `only ${z.length} samples`;
    const mid = Math.floor(z.length / 2);
    const early = (z[mid].bytes - z[0].bytes) / Math.max(1, z[mid].turn - z[0].turn);
    const late = (z[z.length - 1].bytes - z[mid].bytes) / Math.max(1, z[z.length - 1].turn - z[mid].turn);
    return late <= Math.max(early * 1.5, 400) || `early ${early.toFixed(0)} B/turn, late ${late.toFixed(0)} B/turn`;
  });

  // ---- Bounds
  check('b_notification_cap', 'Mass notifications stay capped and keep unread critical ones', () => {
    const list = Array.from({ length: 5000 }, (_, i) => ({ id: `n${i}`, type: i === 3 ? 'error' : 'info', notificationType: 'system', read: i !== 3 }));
    const capped = capNotificationHistory(list);
    return (capped.length === V95_NOTIFICATION_HISTORY_CAP && capped.some(n => n.id === 'n3') && capped[capped.length - 1].id === 'n4999') || `${capped.length}`;
  });
  check('b_notification_noop', 'The notification cap is a no-op under the limit (same array)', () => { const l = [{ id: 'a', read: true }]; return capNotificationHistory(l) === l || 'copied'; });
  check('b_growth_analyzer', 'History growth analysis flags large growing arrays only', () => {
    const rows = analyzeHistoryGrowth({ day: 1, lengths: { a: 10, b: 500, c: 20 } }, { day: 11, lengths: { a: 10, b: 900, c: 30 } });
    const by = Object.fromEntries(rows.map(r => [r.path, r.status]));
    return (by.a === 'bounded' && by.b === 'suspicious' && by.c === 'growing') || JSON.stringify(by);
  });
  check('b_collect_lengths', 'Array-length scan is depth-bounded and cycle-safe', () => {
    const o: any = { x: [1, 2, 3], y: { z: [{ w: [1] }] } }; o.self = o;
    const r = collectArrayLengths(o);
    return (r.x === 3 && r['y.z'] === 1 && r['y.z[].w'] === 1) || JSON.stringify(r);
  });

  // ---- Performance
  const perf = v95WithIsolatedGlobals(() => measureV95PerformanceBaseline(3));
  check('p_baseline', 'Performance baseline measured for core paths', () => perf.length >= 6 || `${perf.length} rows`);
  check('p_no_critical', 'No core path is in the CRITICAL budget band', () => { const bad = perf.filter(r => r.band === 'CRITICAL'); return bad.length === 0 || bad.map(r => `${r.id} ${r.ms}ms`).join(', '); });

  // ---- Release readiness model
  const mk = (sev: V95Severity, passed: boolean): V95CheckResult => ({ id: `x_${sev}`, name: sev, section: 'Save Health', severity: sev, passed, detail: '' });
  check('rr_blocker', 'Any blocker failure makes the build NOT_READY', () => buildReleaseReadinessReport([mk('BLOCKER', false), mk('MINOR', true)], 'quick', 0, []).status === 'NOT_READY' || 'gate did not fail');
  check('rr_critical', 'A critical failure makes the build NOT_READY', () => buildReleaseReadinessReport([mk('CRITICAL', false)], 'quick', 0, []).status === 'NOT_READY' || 'gate did not fail');
  check('rr_major_warns', 'A major failure only warns', () => buildReleaseReadinessReport([mk('MAJOR', false)], 'quick', 0, []).status === 'READY_WITH_WARNINGS' || 'wrong status');
  check('rr_ready', 'All passing with no open issues is READY', () => buildReleaseReadinessReport([mk('MAJOR', true)], 'quick', 0, []).status === 'READY' || 'wrong status');
  check('rr_known_issue_warns', 'Open known issues keep the build at READY_WITH_WARNINGS', () => buildReleaseReadinessReport([mk('MAJOR', true)], 'quick', 0, V95_AUDIT_FINDINGS).status === 'READY_WITH_WARNINGS' || 'wrong status');
  check('rr_no_fake_score', 'The readiness report has a status, never a 0–100 score', () => { const r: any = buildReleaseReadinessReport([], 'quick'); return (!('score' in r) && typeof r.status === 'string') || 'score present'; });
  check('rr_failure_details', 'Failure details carry expected / actual / reproduction', () => {
    const r = buildReleaseReadinessReport([{ ...mk('MAJOR', false), expected: '1', actual: '2', reproduction: 'do x', seed: 5, turn: 3 }], 'full', 0, []);
    const txt = formatReleaseDiagnosticSummary(r);
    return (/expected 1/.test(txt) && /actual 2/.test(txt) && /seed 5/.test(txt) && /repro: do x/.test(txt)) || txt;
  });
  check('k_findings_classified', 'Every audit finding has a severity and a status', () => V95_AUDIT_FINDINGS.every(f => f.severity && f.status && f.title) || 'unclassified finding');
  check('k_no_open_blockers', 'No open blocker/critical finding remains', () => { const o = V95_AUDIT_FINDINGS.filter(f => f.status !== 'fixed' && (f.severity === 'BLOCKER' || f.severity === 'CRITICAL')); return o.length === 0 || o.map(f => f.id).join(','); });

  return results;
}


/** Maps a V9.5 self-test to its release section + failure severity. */
function v95ClassifyOwnTest(t: V9SelfTestResult): V95CheckResult {
  const prefix = t.id.startsWith('rr_') ? 'rr' : t.id.split('_')[0];
  const section = V95_TEST_SECTION[prefix] || 'System Regression';
  const severity: V95Severity = /^(s_rng|s_corrupt|s_failed_load|s_verify|i_detects_nan|d_stress|d_rng|d_isolation|a_watchdog_approval|a_resource|a_failed|rr_blocker|rr_critical|k_no_open)/.test(t.id) ? 'CRITICAL'
    : /^(p_|b_collect|b_growth|v_|rr_no_fake)/.test(t.id) ? 'MINOR' : 'MAJOR';
  return { id: `v95:${t.id}`, name: t.name, section, severity, passed: t.passed, detail: t.detail || 'ok', system: section, reproduction: `LAB › Release Readiness › ${section} (${t.id})`, seed: /^(d_|b_long|a_failed|b_state)/.test(t.id) ? 9501 : null };
}


/**
 * Master release check. Orchestrates the V9.5 checks and the EXISTING suites (never rewrites them). Async only
 * to yield between suites so the page stays responsive — no artificial delays. Local only.
 */
export async function runV95ReleaseCheck(mode: 'quick' | 'full', onProgress?: (label: string, done: number, total: number) => void): Promise<{ report: ReleaseReadinessReport; checks: V95CheckResult[] }> {
  const t0 = v95Now();
  const suites = V95_EXISTING_SUITES.filter(s => mode === 'full' || s.tier === 'quick');
  const total = suites.length + 1;
  const yieldToUi = () => new Promise<void>(res => (typeof setTimeout === 'function' ? setTimeout(res, 0) : res()));
  const checks: V95CheckResult[] = [];
  onProgress?.('V9.5 release checks', 0, total);
  await yieldToUi();
  const own = v95WithIsolatedGlobals(() => runV95ReleaseReadinessSelfTests({ stressTurns: mode === 'full' ? 120 : 40 }));
  own.forEach(t => checks.push(v95ClassifyOwnTest(t)));
  let done = 1;
  for (const s of suites) {
    onProgress?.(s.label, done, total);
    await yieldToUi();
    checks.push(...v95WithIsolatedGlobals(() => runV95ExistingSuite(s)));
    done += 1;
  }
  // V9.6 Human VS AI fidelity suite (async; isolated from the live match like every other suite).
  onProgress?.('V9.6 Human VS AI turn flow', done, total);
  await yieldToUi();
  try {
    const v96 = await v96WithIsolatedGlobalsAsync(() => runV96HumanVsAiFidelitySelfTests());
    const failed = v96.filter(t => !t.passed);
    checks.push({ id: 'v96:suite', name: 'V9.6 Human VS AI turn flow suite', section: 'AI Turn Reliability', severity: 'CRITICAL', passed: v96.length > 0 && failed.length === 0,
      detail: `${v96.length - failed.length}/${v96.length} passed${failed.length ? ` — failing: ${failed.slice(0, 4).map(f => `${f.id} (${f.detail.slice(0, 80)})`).join('; ')}` : ''}`,
      expected: `${v96.length}/${v96.length}`, actual: `${v96.length - failed.length}/${v96.length}`, system: 'Human VS AI', reproduction: 'LAB › Human VS AI Turn Flow Inspector › Run Human VS AI Health' });
  } catch (err) {
    checks.push({ id: 'v96:threw', name: 'V9.6 Human VS AI turn flow suite', section: 'AI Turn Reliability', severity: 'BLOCKER', passed: false, detail: `Suite threw: ${err instanceof Error ? err.message : String(err)}` });
  }
  onProgress?.('done', total, total);
  return { report: buildReleaseReadinessReport(checks, mode, Math.round(v95Now() - t0)), checks };
}

