// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import {
  AI_DIFFICULTY_PROFILES, AI_SAFETY_BUFFER, CHARACTERS, GRAND_TOUR_FINAL_CHALLENGE, GRAND_TOUR_FINAL_REGION, MINIMUM_WAGER, OVERRIDE_DAILY_CAP,
  PRESET_GAME_SCENARIOS, REGION_CONTROL_MAJORITY, REGIONS,
} from '../../../src/game/data/regions-challenges-goods';
import {
  calculateActionPointOverrideCost, canonicalStateFromLiveRuntime, createDefaultPublicStabilityState, type DebriefAnalyticsReport,
  evaluateScenarioObjective, evaluateScenarioOutcome, type GameModeSelection, type GameScenario, generatePostMatchDebriefAnalytics, RNG_STREAM_NAMES,
  type RngStreamName, type ScenarioObjective, type ScenarioObjectiveTargetType, type WinMetric,
} from '../../../src/game/data/types';
import { createDefaultGameSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { drawGameplayRandom, GameplayRngRegistry, globalDeterministicCounters, globalRngRegistry, sanitizeGameSettings, setRngMasterSeed } from '../../../src/game/core/helpers';
import { type GameSettingsState, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { ALLY_AI_ID, createActorSnapshot, ENEMY_SUPPORT_AI_ID, gameStateReducer, initialPlayerState, isTeamModeSelection, TEAM_OPPONENT_ID, TEAM_PLAYER_ID } from '../../../src/game/rules/actions-and-reducer';
import { type GameStateSnapshot, initialGameState, playerReducer } from '../../../src/game/rival/decision-systems';
import {
  AI_TUNING_LAB_DEFAULT_PLAN, type AIAction, chooseAction, type ClassicAiRuntimeContext, classicSuccessChance, createSeededRng, createSeedGenome,
  createTuningMatchState, enumerateLegalActions, scoreCandidate, type SeededRng, weightsToGameSettings,
} from '../../../src/game/advice/ask-the-game';
import { getWinConditionProgressSummary } from '../../../src/game/assistants/guardian';
import { getRequiredDepositToControl, REGION_MIN_CONTROL_STAKE, sanitizeRegionDeposits } from '../../../src/game/assistants/command-center';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { resolveV9GameplayCohesion, v9DedupeNotifications } from '../../../src/game/advice/cohesion';
import { buildMatchContentProfile, createMatchContentState, resolveRegionalOpening } from '../../../src/game/rules/scenarios-and-dilemmas';
import { V94OutcomeHero } from '../../../src/game/screens/feedback-and-polish';
import { createV95SaveFixture, prepareSaveLoadTransaction, V95_AI_TURN_WATCHDOG_MS, V95_EXISTING_SUITES, V95_PROFILE_SCOPED_SETTING_KEYS, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import {
  claimSoloAiTurn, computeSoloAiTurnKey, createSoloAiClaimRegistry, createSoloAiTurnRuntime, finishSoloAiTurnClaim, isSoloRivalModeSelection,
  releaseSoloAiTurnAfterFatal, soloAiActionSignature, soloAiBeginFinalize, soloAiIsRejected, soloAiRecordCommit, soloAiRecordDecision,
  soloAiRecordFailure, soloAiStopReason, V96_SOLO_AI_LIMITS,
} from '../../../src/game/rival/turn-controller';
import { type ChallengeContentSettingsLike, computeChallengeBoard, isChallengeBoardActive } from '../../../src/game/rules/challenge-expansion';
import { type FirstRunOutcome, SIMPLE_SETTINGS, SIMPLE_SETTINGS_KEYS } from '../../../src/game/screens/first-run';
import { buildCampaignMatchSummary, CAMPAIGN_CHAPTER_COUNT } from '../../../src/game/saves/campaign';
import { DEFAULT_RIVAL_TURN_PACE, RIVAL_TURN_PACES, type RivalTurnPace, type V99StorageLike } from '../../../src/game/data/foundations-v99';
import { v99IsRecord } from '../../../src/game/advice/trustworthy-advice';
import {
  advanceRivalStallClock, allocateMatchSerial, applyScenarioCompletion, approvalIsAskedOfThePlayer, buildMatchDebriefReport, buildMatchEndRecord,
  buildMatchRecap, buildRivalEndOfTurnSteps, buildRivalHandBackSteps, buildRivalLiveHooks, campaignChapterSeed, challengeStatFigures, challengeStatRow,
  classicAiProposable, configuredMatchSeed, contentInitKey, countScenarioProposalsPassed, createRivalRetryGuard, createRivalSettleState,
  createRivalTurnSleeper, decideRivalStallRecovery, decideSoloFatalRecovery, deriveMatchSeed, describeDaysToPlay, describeDecidedBy, describeMatchEnd,
  describeScenarioRecord, describeSwing, drawMatchCharacterIndexes, endScreenActions, endTurnButtonLabel, evaluateMercyRule, finalDayCountdownText,
  finalDayNotice, finalStretchChipText, firstRunFinishNotice, gradeMatchResult, isFinalPlayableDay, isFirstRunFinishNotice, isSimpleCompanionSettingKey,
  MATCH_END_CAUSES, MATCH_SEED_MAX, MATCH_SERIAL_MAX, MATCH_SERIAL_STORAGE_KEY, type MatchEndCause, type MatchEndNames, type MatchEndRecord,
  matchEndsInText, type MatchEndWinner, type MatchHistoryPoint, matchLengthInDays, matchMetricWording, type MatchRecap, type MatchSeedSettingsView,
  matchSerialAvoidingSeed, matchTurnsPlayed, MERCY_RATIO, MERCY_STREAK_DAYS, mercyCountdownNotice, mercyHeaderWarning, mercyResetNotice,
  type MercyRuleInput, type MercyRuleResult, mercyRuleSuspension, type MercySuspension, type MercyTracker, type MetricOutcomeLike, pickNextTimeLine,
  planMatchSeed, playableDaysLeft, previewRivalCandidates, readMatchEnd, readMatchSeed, readMatchSerial, readScenarioRecords, recordScenarioCompletion,
  refineRivalCandidates, type ResolvedMatchOutcome, resolveEffectiveMatchSeed, resolveMatchEndOutcome, resolveMatchSeed, RIVAL_CLAIM_TRAVEL_BONUS,
  RIVAL_INSTANT_STATUS, RIVAL_OVERRIDE_GOAL_CASH_SHARE, RIVAL_OVERRIDE_RESERVE, RIVAL_OWNER_KEY, RIVAL_PACE_CONTROL_LABEL, RIVAL_PICK_SHARES,
  RIVAL_SETTLE_LIMITS, RIVAL_STAMP_CHALLENGE_BONUS, RIVAL_STAMP_TRAVEL_BONUS, RIVAL_TRAVEL_RESERVE, RIVAL_TURN_BASE_WAIT_MS, RIVAL_TURN_FAST_FACTOR,
  RIVAL_TURN_STEP_ADVANCE_DAY, RIVAL_WAGER_CAP, RIVAL_WAGER_CASH_SHARE, rivalActionBudgetShown, rivalActionsNote, type RivalCandidate,
  rivalCandidateCashValue, rivalCandidateKnownRefused, type RivalDayCloser, type RivalDecisionOptions, rivalDisciplineActive, rivalExpectedActionGain,
  rivalLiveHooksFor, rivalMercyProgress, rivalOverrideWorthBuying, rivalPaceChangeWakesSleeps, rivalPaceControlAloneShown, rivalPaceControlShown,
  rivalPillCopySuppressed, rivalRetryBlocks, type RivalSettleProbe, rivalSettleStep, rivalSettleTickSkipsTimer, rivalStakeShare, type RivalStallInput,
  rivalThinkTimeMs, rivalTurnAlreadyHandedBack, rivalTurnPageHidden, rivalTurnProgressMarker, rivalTurnRecoveryNotice, rivalTurnStatusLine,
  rivalTurnStepsShown, rivalTurnWait, type RivalTurnWaitKind, rivalTurnWaitPlan, rivalWagerFor, rivalWaitSettlesAfterSleep, runGuardedSteps,
  sanitizeMatchEndRecord, sanitizeMatchHistory, sanitizeMatchSeed, savePreviewChallengeLine, SCENARIO_RECORD_STORAGE_KEY, scenarioLongestDayTarget,
  scenarioTotalDays, shouldRivalBuyOverride, soloMoneyMetricValue, V99_RIVAL_STALL_MIN_TICKS, V99_RIVAL_STALL_MS, V99EndScreenActions, V99FinalDayChip,
  V99MatchSeedLine, V99RivalActionsRow, V99RivalPaceControl,
} from '../../../src/game/rival/match-flow';
import { V99_PERSISTED_PROFILE_SETTING_KEYS } from '../../../src/game/saves/session-safety';
import { createV9CohesionFixture } from '../advice/cohesion';
import { createV99MemoryStorage } from '../data/foundations-v99';
// </imports>

export function runV99MatchFlowSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  check('v99mf_00_registered', 'Suite v99mf is registered in V95_EXISTING_SUITES', () => V95_EXISTING_SUITES.some(s => s.id === 'v99mf') || 'v99mf is not registered');
  // ---- B1: every match is a different match ---------------------------------------------------------------------------
  const json = (v: unknown) => JSON.stringify(v);
  const inSeedRange = (n: number) => Number.isInteger(n) && n >= 1 && n <= MATCH_SEED_MAX;
  const randomMode: MatchSeedSettingsView = { worldRngMode: 'random', worldRngSeed: 1337, aiDeterministicSeed: 1337 };
  const fixedMode: MatchSeedSettingsView = { worldRngMode: 'deterministic', worldRngSeed: 4242, aiDeterministicSeed: 99 };
  /** Draw counts of every stream of the live registry (to prove a helper never touched it). */
  const liveDrawCounts = () => json(RNG_STREAM_NAMES.map(name => globalRngRegistry.streams[name]?.drawCount ?? -1));
  /** Runs fn with the live registry seeded as asked, then puts the master seed back (the suite wrapper restores the streams). */
  const withMasterSeed = <T,>(fn: () => T): T => { const saved = globalRngRegistry.masterSeed; try { return fn(); } finally { globalRngRegistry.masterSeed = saved; } };
  const firstDraws = (seed: number, stream: RngStreamName, n = 5) => { const registry = new GameplayRngRegistry(seed); return Array.from({ length: n }, () => registry.draw(stream)); };

  check('v99mf_01_derive_stable_distinct', 'A derived match seed is reproducible, differs for every serial and world seed, and stays in the seed range', () => {
    const a = Array.from({ length: 50 }, (_, i) => deriveMatchSeed(1337, i + 1));
    const b = Array.from({ length: 50 }, (_, i) => deriveMatchSeed(1337, i + 1));
    const other = Array.from({ length: 50 }, (_, i) => deriveMatchSeed(1338, i + 1));
    return (json(a) === json(b) && new Set(a).size === 50 && a.every(inSeedRange) && other.every(inSeedRange) && other.every((s, i) => s !== a[i]) && !a.includes(1337))
      || json({ distinct: new Set(a).size, first: a.slice(0, 3) });
  });
  check('v99mf_02_derive_pinned', "This browser's 1st, 2nd and 3rd default match keep the seeds they have today (a journal entry must replay the same match later)", () => {
    const got = [1, 2, 3].map(n => deriveMatchSeed(1337, n));
    return json(got) === json([2053342, 1377141462, 560536806]) || json(got);
  });
  check('v99mf_03_derive_bad_inputs', 'Odd world seeds and serials (NaN, 0, negative, fractions, huge) never throw and still give a seed in range', () => {
    const worlds = [NaN, 0, -5, 1.9, Infinity, 1e15, 2147483646];
    const serials = [NaN, 0, -3, 2.7, Infinity, 1e12];
    const bad: string[] = [];
    worlds.forEach(w => serials.forEach(s => { const seed = deriveMatchSeed(w, s); if (!inSeedRange(seed)) bad.push(`${w}/${s}→${seed}`); }));
    return (bad.length === 0 && deriveMatchSeed(1337, 0) === deriveMatchSeed(1337, 1) && deriveMatchSeed(NaN, 1) === deriveMatchSeed(1337, 1) && deriveMatchSeed(1337, 2.7) === deriveMatchSeed(1337, 2)) || bad.join('; ') || 'normalisation differs';
  });
  check('v99mf_04_configured_seed_is_v98', 'The configured seed is exactly the expression V9.8 seeded every match with', () => {
    const table: MatchSeedSettingsView[] = [{ worldRngSeed: 1337, aiDeterministicSeed: 7 }, { worldRngSeed: 0, aiDeterministicSeed: 7 }, { worldRngSeed: 0, aiDeterministicSeed: 0 }, {}, { worldRngSeed: 2147483646, aiDeterministicSeed: 1 }, { aiDeterministicSeed: 31337 }];
    const wrong = table.filter(s => configuredMatchSeed(s) !== (s.worldRngSeed || s.aiDeterministicSeed || 1337));
    return (wrong.length === 0 && configuredMatchSeed(null) === 1337 && configuredMatchSeed(undefined) === 1337 && configuredMatchSeed(DEFAULT_GAME_SETTINGS) === 1337) || json(wrong);
  });
  check('v99mf_05_deterministic_mode_unchanged', 'Deterministic mode uses the configured seed whatever the match serial — exactly as before', () => {
    const seeds = [1, 2, 3, 50, 999].map(n => resolveMatchSeed(fixedMode, n));
    const fallback = resolveMatchSeed({ worldRngMode: 'deterministic', worldRngSeed: 0, aiDeterministicSeed: 77 }, 5);
    const none = resolveMatchSeed({ worldRngMode: 'deterministic' }, 5);
    return (seeds.every(r => r.seed === 4242 && r.source === 'configured') && fallback.seed === 77 && none.seed === 1337 && none.source === 'configured') || json({ seeds, fallback, none });
  });
  check('v99mf_06_random_mode_new_seed', 'Random mode (the default) gives every match its own seed, derived from the world seed and the match serial', () => {
    const def = DEFAULT_GAME_SETTINGS;
    const seeds = Array.from({ length: 20 }, (_, i) => resolveMatchSeed(def, i + 1));
    const odd = resolveMatchSeed({ worldRngMode: undefined, worldRngSeed: 1337 }, 3);
    return (def.worldRngMode === 'random' && seeds.every((r, i) => r.source === 'derived' && r.seed === deriveMatchSeed(1337, i + 1) && r.seed !== 1337) && new Set(seeds.map(r => r.seed)).size === 20
      && resolveMatchSeed({ ...randomMode, worldRngSeed: 555 }, 1).seed !== seeds[0].seed && odd.source === 'derived' && odd.seed === seeds[2].seed) || json(seeds.slice(0, 3));
  });
  check('v99mf_07_explicit_seed_wins', 'An explicit seed wins in both modes; an unusable one (0, NaN, a fraction, negative, null) is ignored', () => {
    const wins = [resolveMatchSeed(randomMode, 4, 48213), resolveMatchSeed(fixedMode, 4, 48213), resolveMatchSeed(null, 4, 48213), resolveMatchSeed(randomMode, 4, 48213, true)];
    const ignored: ReadonlyArray<number | null | undefined> = [0, NaN, 1.5, -3, null, undefined, Infinity];
    const fallThrough = ignored.map(x => resolveMatchSeed(randomMode, 4, x));
    const fixedFallThrough = ignored.map(x => resolveMatchSeed(fixedMode, 4, x));
    return (wins.every(r => r.seed === 48213 && r.source === 'explicit') && fallThrough.every(r => r.source === 'derived' && r.seed === deriveMatchSeed(1337, 4)) && fixedFallThrough.every(r => r.source === 'configured' && r.seed === 4242))
      || json({ wins, fallThrough: fallThrough.slice(0, 2) });
  });
  check('v99mf_08_first_match_stays_designed', 'The guided first match keeps the configured seed even in Random mode, and takes no match serial', () => {
    const store = createV99MemoryStorage();
    const plan = planMatchSeed({ settings: DEFAULT_GAME_SETTINGS, fixed: true, storage: store, sessionSerial: 0 });
    return (plan.seed === 1337 && plan.source === 'configured' && plan.serial === null && !plan.persisted && Object.keys(store.data).length === 0 && resolveMatchSeed(DEFAULT_GAME_SETTINGS, 9, undefined, true).seed === 1337) || json(plan);
  });
  check('v99mf_09_scenarios_run_on_their_seed', 'Every built-in scenario has its own authored seed, and that seed is the one the scenario match runs on', () => {
    const seeds = PRESET_GAME_SCENARIOS.map(s => s.forcedSeed);
    const wrong = PRESET_GAME_SCENARIOS.filter(s => {
      const settings: MatchSeedSettingsView = { ...DEFAULT_GAME_SETTINGS, ...(s.forcedSettings || {}), worldRngMode: 'deterministic', worldRngSeed: s.forcedSeed ?? 1337 };
      const viaExplicit = resolveMatchSeed(DEFAULT_GAME_SETTINGS, 7, s.forcedSeed);
      const viaSettings = resolveMatchSeed(settings, 7, undefined);
      return typeof s.forcedSeed !== 'number' || viaExplicit.seed !== s.forcedSeed || viaExplicit.source !== 'explicit' || viaSettings.seed !== s.forcedSeed;
    }).map(s => s.id);
    const custom = resolveMatchSeed({ worldRngMode: 'deterministic', worldRngSeed: 1337, aiDeterministicSeed: 1337 }, 7, undefined);
    return (PRESET_GAME_SCENARIOS.length > 0 && wrong.length === 0 && new Set(seeds).size === seeds.length && custom.seed === 1337 && custom.source === 'configured') || json({ wrong, seeds });
  });
  check('v99mf_10_serial_storage', 'The match serial is a versioned record in browser storage: it starts at 0, counts up, and survives a reload', () => {
    const store = createV99MemoryStorage();
    const empty = readMatchSerial(store);
    const first = allocateMatchSerial(store, 0);
    const second = allocateMatchSerial(store, first.serial);
    const reloaded = allocateMatchSerial(createV99MemoryStorage({ ...store.data }), 0);
    return (empty === 0 && first.serial === 1 && first.persisted && second.serial === 2 && second.persisted && reloaded.serial === 3 && store.data[MATCH_SERIAL_STORAGE_KEY] === json({ version: 1, serial: 2 })
      && MATCH_SERIAL_STORAGE_KEY === 'aussie-adventure.v99.match-serial' && Object.keys(store.data).length === 1) || json({ empty, first, second, reloaded, data: store.data });
  });
  check('v99mf_11_serial_corrupt_storage', 'A corrupt, foreign or absurd serial record reads as 0 (or is clamped) and never throws', () => {
    const variants: Array<[string, number]> = [['{not json', 0], ['', 0], ['null', 0], ['[]', 0], ['7', 0], ['"7"', 0], [json({ version: 2, serial: 9 }), 0], [json({ serial: 9 }), 0], [json({ version: 1, serial: '9' }), 0],
      [json({ version: 1, serial: -4 }), 0], [json({ version: 1, serial: 6.9 }), 6], [json({ version: 1, serial: 1e15 }), MATCH_SERIAL_MAX], [json({ version: 1, serial: 12 }), 12]];
    const wrong = variants.filter(([raw, want]) => readMatchSerial(createV99MemoryStorage({ [MATCH_SERIAL_STORAGE_KEY]: raw })) !== want).map(([raw]) => raw);
    const capped = allocateMatchSerial(createV99MemoryStorage({ [MATCH_SERIAL_STORAGE_KEY]: json({ version: 1, serial: MATCH_SERIAL_MAX }) }), 0);
    return (wrong.length === 0 && capped.serial === MATCH_SERIAL_MAX && inSeedRange(deriveMatchSeed(1337, capped.serial))) || json(wrong);
  });
  check('v99mf_12_serial_blocked_storage', 'With storage blocked or throwing the session still counts up in memory, so matches keep differing', () => {
    const hostile: V99StorageLike = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('SecurityError'); }, removeItem: () => undefined };
    const full: V99StorageLike & { writes: number } = { writes: 0, getItem: () => null, setItem() { this.writes += 1; throw new Error('QuotaExceededError'); }, removeItem: () => undefined };
    const run = (storage: V99StorageLike | null) => { let session = 0; const out: number[] = []; const kept: boolean[] = []; for (let i = 0; i < 3; i++) { const a = allocateMatchSerial(storage, session); session = a.serial; out.push(a.serial); kept.push(a.persisted); } return { out, kept }; };
    const a = run(null), b = run(hostile), c = run(full);
    const store = createV99MemoryStorage();
    const readOnly = allocateMatchSerial(store, 4, false);
    return (json([a, b, c].map(r => r.out)) === json([[1, 2, 3], [1, 2, 3], [1, 2, 3]]) && [a, b, c].every(r => r.kept.every(k => k === false)) && full.writes === 3
      && readOnly.serial === 5 && !readOnly.persisted && Object.keys(store.data).length === 0) || json({ a, b, c, readOnly });
  });
  check('v99mf_13_plan_takes_serial_only_when_derived', 'Only a Random-mode match takes a match serial; Deterministic mode, an explicit seed and the first match leave the counter alone', () => {
    const store = createV99MemoryStorage();
    const det = planMatchSeed({ settings: fixedMode, storage: store, sessionSerial: 0 });
    const explicit = planMatchSeed({ settings: randomMode, explicitSeed: 10842, storage: store, sessionSerial: 0 });
    const untouched = Object.keys(store.data).length === 0;
    const m1 = planMatchSeed({ settings: randomMode, storage: store, sessionSerial: 0 });
    const m2 = planMatchSeed({ settings: randomMode, storage: store, sessionSerial: m1.serial ?? 0 });
    const ahead = planMatchSeed({ settings: randomMode, storage: createV99MemoryStorage(), sessionSerial: 7 });
    const replay = planMatchSeed({ settings: randomMode, storage: store, sessionSerial: 2, persist: false });
    return (det.seed === 4242 && det.serial === null && explicit.seed === 10842 && explicit.source === 'explicit' && explicit.serial === null && untouched
      && m1.serial === 1 && m1.persisted && m1.seed === deriveMatchSeed(1337, 1) && m2.serial === 2 && m2.seed === deriveMatchSeed(1337, 2) && m1.seed !== m2.seed
      && ahead.serial === 8 && ahead.seed === deriveMatchSeed(1337, 8) && replay.serial === 3 && !replay.persisted && readMatchSerial(store) === 2) || json({ det, explicit, m1, m2, ahead, replay });
  });
  check('v99mf_14_different_seed_different_world', 'Two consecutive default matches roll different weather, markets, events, challenges and rival decisions; the same seed rolls the same', () => {
    const s1 = deriveMatchSeed(1337, 1), s2 = deriveMatchSeed(1337, 2);
    const streams: RngStreamName[] = ['World', 'Weather', 'Markets', 'RandomEvents', 'Challenges', 'AIReasoning', 'TeamDraft'];
    const same = streams.filter(st => json(firstDraws(s1, st)) === json(firstDraws(s2, st)));
    const unstable = streams.filter(st => json(firstDraws(s1, st)) !== json(firstDraws(s1, st)));
    const legacy = streams.filter(st => json(firstDraws(s1, st)) === json(firstDraws(1337, st)));
    return (same.length === 0 && unstable.length === 0 && legacy.length === 0) || json({ same, unstable, legacy });
  });
  check('v99mf_15_opening_follows_the_seed', 'Seeded first, drawn second: a seed always meets the same rivals and deal, whatever was played before; no in-match stream moves', () => withMasterSeed(() => {
    const open = () => { setRngMasterSeed(42, true); const rivals = drawMatchCharacterIndexes(3, [0], CHARACTERS.length); const deal = Math.floor(drawGameplayRandom('TeamDraft') * MATCH_SEED_MAX) + 1; return { rivals, deal, teamDraft: globalRngRegistry.streams.TeamDraft.drawCount, others: (['World', 'AIReasoning', 'Markets', 'RandomEvents', 'Weather', 'Challenges'] as RngStreamName[]).map(n => globalRngRegistry.streams[n].drawCount) }; };
    const fresh = open();
    setRngMasterSeed(777, true);
    for (let i = 0; i < 5; i++) drawGameplayRandom('TeamDraft');
    drawGameplayRandom('World');
    const later = open();
    setRngMasterSeed(43, true);
    const otherSeed = Array.from({ length: 12 }, (_, i) => { setRngMasterSeed(100 + i, true); return json(drawMatchCharacterIndexes(3, [0], CHARACTERS.length)); });
    return (json(fresh) === json(later) && fresh.teamDraft === 4 && fresh.others.every(n => n === 0) && inSeedRange(fresh.deal) && new Set(otherSeed).size > 1) || json({ fresh, later });
  }));
  check('v99mf_16_rival_draw_shape', "The rival draw never picks the player's character, never repeats while characters remain, and fills up with repeats after that", () => withMasterSeed(() => {
    setRngMasterSeed(9, true);
    const count = CHARACTERS.length;
    const bad: string[] = [];
    for (let playerIndex = 0; playerIndex < count; playerIndex++) {
      const picked = drawMatchCharacterIndexes(3, [playerIndex], count);
      if (picked.length !== 3 || picked.includes(playerIndex) || picked.some(i => !Number.isInteger(i) || i < 0 || i >= count) || (count >= 4 && new Set(picked).size !== 3)) bad.push(`${playerIndex}:${json(picked)}`);
    }
    const overflow = drawMatchCharacterIndexes(5, [0], 3);
    const none = drawMatchCharacterIndexes(3, [], 0);
    const zero = drawMatchCharacterIndexes(0, [], count);
    return (bad.length === 0 && overflow.length === 5 && new Set(overflow.slice(0, 2)).size === 2 && !overflow.slice(0, 2).includes(0) && overflow.every(i => i >= 0 && i < 3) && none.length === 0 && zero.length === 0) || json({ bad, overflow, none });
  }));
  check('v99mf_17_match_seed_on_state', "A match's seed is read from its state; a match without one (older saves) falls back to the seed that call site always used", () => {
    const fixture = createV95SaveFixture().gameState;
    const table: Array<[unknown, number | null]> = [[{ matchSeed: 48213 }, 48213], [{ matchSeed: 1 }, 1], [{ matchSeed: 0 }, null], [{ matchSeed: -5 }, null], [{ matchSeed: 1.5 }, null], [{ matchSeed: '48213' }, null], [{ matchSeed: NaN }, null],
      [{ matchSeed: null }, null], [{}, null], [null, null], [undefined, null], ['x', null], [fixture, null]];
    const wrong = table.filter(([state, want]) => readMatchSeed(state) !== want).map(([state]) => json(state).slice(0, 40));
    return (wrong.length === 0 && resolveEffectiveMatchSeed({ matchSeed: 48213 }, 1337) === 48213 && resolveEffectiveMatchSeed(fixture, 1337) === 1337 && resolveEffectiveMatchSeed({}, 12345) === 12345 && resolveEffectiveMatchSeed(null, 1) === 1
      && sanitizeMatchSeed(2147483646) === 2147483646 && sanitizeMatchSeed(Number.MAX_SAFE_INTEGER + 2) === null) || json(wrong);
  });
  check('v99mf_18_content_follows_the_seed', 'The regional opening and the content plan follow the match seed: consecutive matches get different ones, the same seed the same', () => {
    const seeds = Array.from({ length: 12 }, (_, i) => deriveMatchSeed(1337, i + 1));
    const openings = seeds.map(s => resolveRegionalOpening('auto', s).id);
    const profile = (s: number) => buildMatchContentProfile({ seed: s, totalDays: 30, regionalOpening: 'auto' });
    const spotlight = seeds.map(s => json(profile(s).regionWeights));
    const again = seeds.map(s => resolveRegionalOpening('auto', s).id);
    const state = createMatchContentState(profile(seeds[0]), seeds[0], 1);
    return (new Set(openings).size >= 3 && json(openings) === json(again) && new Set(spotlight).size >= 3 && json(profile(seeds[0])) === json(profile(seeds[0])) && state.seed === seeds[0]
      && resolveRegionalOpening('auto', resolveEffectiveMatchSeed({}, 1337)).id === resolveRegionalOpening('auto', 1337).id) || json({ openings });
  });
  check('v99mf_19_challenge_board_follows_the_seed', 'The challenge board follows the match seed: different seeds deal different boards, the same seed the same board', () => {
    const settings: ChallengeContentSettingsLike = { expandedChallengeContentEnabled: true };
    const board = (seed: number, region: string) => computeChallengeBoard(region, 0, { settings, seed, seasonNames: [], completedNames: [], unlockedIds: [], themesOverride: [] }).slots.map(d => d.id).join(',');
    const regions = ['NSW', 'VIC', 'QLD', 'WA'];
    const s1 = deriveMatchSeed(1337, 1), s2 = deriveMatchSeed(1337, 2);
    const differing = regions.filter(r => board(s1, r) !== board(s2, r));
    const stable = regions.every(r => board(s1, r) === board(s1, r) && board(s1, r).length > 0);
    return (isChallengeBoardActive(settings) && differing.length >= 1 && stable) || json({ differing, sample: board(s1, 'NSW') });
  });
  check('v99mf_20_save_round_trip', 'The match seed survives save and load; a damaged value is dropped; validating twice changes nothing', () => {
    const withSeed = (value: unknown): SaveGameData => { const f: SaveGameData = JSON.parse(json(createV95SaveFixture())); (f.gameState as unknown as Record<string, unknown>).matchSeed = value; return f; };
    const tx = prepareSaveLoadTransaction(json(withSeed(48213)));
    const loaded = tx.data ? readMatchSeed(tx.data.gameState) : null;
    const once = validateSaveDataCore(withSeed(48213));
    const twice = validateSaveDataCore(JSON.parse(json(once)) as SaveGameData);
    const damaged = ['abc', -1, 1.5, 0, null, {}].map(v => readMatchSeed(validateSaveDataCore(withSeed(v)).gameState));
    const dropped = json(validateSaveDataCore(withSeed('abc')).gameState).includes('matchSeed');
    return (tx.ok && loaded === 48213 && readMatchSeed(once.gameState) === 48213 && json(once.gameState) === json(twice.gameState) && damaged.every(v => v === null) && !dropped) || json({ ok: tx.ok, loaded, damaged, dropped });
  });
  check('v99mf_21_old_save_gains_no_seed', 'A save made before V9.9 loads without a match seed (no key is added) and keeps the content seed it always had', () => {
    const plain: SaveGameData = JSON.parse(json(createV95SaveFixture()));
    const old: SaveGameData = { ...plain, metadata: { ...plain.metadata, gameVersion: '9.6.0' } };
    const direct = validateSaveDataCore(JSON.parse(json(plain)) as SaveGameData).gameState as unknown as Record<string, unknown>;
    const tx = prepareSaveLoadTransaction(json(old));
    const viaLoad = tx.data ? (tx.data.gameState as unknown as Record<string, unknown>) : null;
    const legacy = Number(plain.gameSettings.worldRngSeed) || 1;
    return (!('matchSeed' in direct) && tx.ok && viaLoad !== null && !('matchSeed' in viaLoad) && tx.report.migrationChangedData === false && resolveEffectiveMatchSeed(viaLoad, legacy) === legacy) || json({ ok: tx.ok, direct: 'matchSeed' in direct });
  });
  check('v99mf_22_content_key_per_match', 'The content pass is keyed per match: the 2nd match of a session (same mode, same seed, day 1) is a new key; a re-run inside one match is not', () => {
    const first = contentInitKey(1, 1337, 1, 'ai'), again = contentInitKey(1, 1337, 1, 'ai'), second = contentInitKey(2, 1337, 1, 'ai');
    const others = [contentInitKey(1, 1338, 1, 'ai'), contentInitKey(1, 1337, 2, 'ai'), contentInitKey(1, 1337, 1, 'single'), contentInitKey(11, 337, 1, 'ai')];
    return (first === again && first !== second && new Set([first, second, ...others]).size === 6) || json({ first, second, others });
  });
  check('v99mf_23_campaign_chapters_differ', 'Each of the eight campaign chapters runs on its own seed; a campaign seed always gives the same eight', () => {
    const chapters = (seed: number) => Array.from({ length: CAMPAIGN_CHAPTER_COUNT }, (_, i) => campaignChapterSeed(seed, i));
    const a = chapters(424242), b = chapters(424242), c = chapters(424243);
    const odd = [campaignChapterSeed(NaN, 0), campaignChapterSeed(424242, NaN), campaignChapterSeed(424242, -2), campaignChapterSeed(424242, 2.9), campaignChapterSeed(0, 0)];
    return (json(a) === json(b) && new Set(a).size === CAMPAIGN_CHAPTER_COUNT && a.every(inSeedRange) && c.every((s, i) => s !== a[i]) && odd.every(inSeedRange) && odd[1] === a[0] && odd[2] === a[0] && odd[3] === a[2]
      && resolveMatchSeed(DEFAULT_GAME_SETTINGS, 3, a[4]).seed === a[4]) || json({ a, odd });
  });
  check('v99mf_24_helpers_leave_live_rng_alone', 'Resolving a seed never draws from the live game: no stream moves and no id counter changes', () => {
    const before = liveDrawCounts(), master = globalRngRegistry.masterSeed, counters = json(globalDeterministicCounters);
    const store = createV99MemoryStorage();
    deriveMatchSeed(1337, 5); campaignChapterSeed(99, 3); resolveMatchSeed(DEFAULT_GAME_SETTINGS, 2); planMatchSeed({ settings: DEFAULT_GAME_SETTINGS, storage: store, sessionSerial: 0 });
    resolveEffectiveMatchSeed({ matchSeed: 5 }, 1); contentInitKey(1, 2, 3, 'ai'); readMatchSerial(store);
    return (liveDrawCounts() === before && globalRngRegistry.masterSeed === master && json(globalDeterministicCounters) === counters) || 'the live registry or the counters moved';
  });
  check('v99mf_25_seed_line', 'The match standing panel shows the seed of a match that has one and nothing for an older save', () => {
    const none = V99MatchSeedLine({ seed: null });
    const shown = V99MatchSeedLine({ seed: 48213 });
    const props = React.isValidElement(shown) ? (shown.props as { 'data-testid'?: string; children?: unknown }) : null;
    return (none === null && props !== null && props['data-testid'] === 'v99-match-seed' && json(props.children).includes('48213')) || 'seed line wrong';
  });
  // ---- B2: endings that are true ----------------------------------------------------------------------------------------
  /** All text a React node would show (function components without hooks are called; anything else contributes its children). */
  const nodeText = (node: unknown): string => {
    if (node === null || node === undefined || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(nodeText).join('');
    if (React.isValidElement(node)) {
      const el = node as React.ReactElement<{ children?: unknown }>;
      if (typeof el.type === 'function') { try { return nodeText((el.type as (p: unknown) => unknown)(el.props)); } catch { return ''; } }
      return nodeText(el.props.children);
    }
    return '';
  };
  /** The data-testid values in a React node, in order. */
  const nodeTestIds = (node: unknown): string[] => {
    if (Array.isArray(node)) return node.flatMap(nodeTestIds);
    if (!React.isValidElement(node)) return [];
    const el = node as React.ReactElement<{ children?: unknown; 'data-testid'?: string; disabled?: boolean }>;
    if (typeof el.type === 'function') { try { return nodeTestIds((el.type as (p: unknown) => unknown)(el.props)); } catch { return []; } }
    return [...(typeof el.props['data-testid'] === 'string' ? [`${el.props['data-testid']}${el.props.disabled ? ':disabled' : ''}`] : []), ...nodeTestIds(el.props.children)];
  };
  const endNames: MatchEndNames = { rivalSide: 'Scientist AI', metricLabel: 'Most Money', regionsGoal: false, teamMode: false };
  const metricWin: MetricOutcomeLike = { playerWon: true, reason: 'You led on most money ($5,000 vs $2,000).', playerValue: 5000, aiValue: 2000, decidingMetric: 'money' };
  const metricLoss: MetricOutcomeLike = { playerWon: false, reason: 'Scientist AI led on most money ($9,000 vs $1,000).', playerValue: 1000, aiValue: 9000, decidingMetric: 'money' };

  check('v99mf_26_final_day_predicate', 'The last day that is played is totalDays − 1: day 29 of 30 is the final day, day 28 is not', () => {
    const table: Array<[number, number, boolean]> = [[29, 30, true], [28, 30, false], [1, 30, false], [9, 10, true], [8, 10, false], [30, 30, true], [1, 2, true], [1, 1, false], [NaN, 30, false], [5, NaN, false]];
    const wrong = table.filter(([d, t, want]) => isFinalPlayableDay(d, t) !== want).map(([d, t]) => `${d}/${t}`);
    return wrong.length === 0 || wrong.join(', ');
  });
  check('v99mf_27_days_to_play', 'Days to play count today; a 30-day setting is 29 days of play and a 10-day setting is 9', () => {
    const got = [playableDaysLeft(25, 30), playableDaysLeft(29, 30), playableDaysLeft(30, 30), playableDaysLeft(40, 30), playableDaysLeft(NaN, 30), matchLengthInDays(30), matchLengthInDays(10), matchLengthInDays(1), matchLengthInDays(NaN)];
    return (json(got) === json([5, 1, 0, 0, 0, 29, 9, 1, 1]) && describeDaysToPlay(3, 30) === '27 days to play, today included' && describeDaysToPlay(28, 30) === '2 days to play, today included'
      && describeDaysToPlay(29, 30).startsWith('Final day')) || json({ got, a: describeDaysToPlay(3, 30), b: describeDaysToPlay(29, 30) });
  });
  check('v99mf_28_header_final_day', 'The header marks the final day; on every other day the header is what it was (day label unchanged)', () => {
    const mid = resolveV9GameplayCohesion(createV9CohesionFixture()).header;
    const last = resolveV9GameplayCohesion(createV9CohesionFixture({ day: 29, turn: 29 })).header;
    const short = resolveV9GameplayCohesion(createV9CohesionFixture({ day: 9, totalDays: 10 })).header;
    const team = resolveV9GameplayCohesion(createV9CohesionFixture({ teamMode: true })).header;
    return (mid.finalDay === false && mid.dayLabel === 'Day 6 / 30' && last.finalDay === true && last.dayLabel === 'Day 29 / 30' && short.finalDay === true && team.dayLabel === 'Day 6 / 30 · Round 6' && team.finalDay === false)
      || json({ mid: mid.dayLabel, last: last.dayLabel, flags: [mid.finalDay, last.finalDay, short.finalDay] });
  });
  check('v99mf_29_final_day_chip_and_button', 'The FINAL DAY chip shows only on the final day, and End Turn then says it finishes the match', () => {
    const shown = V99FinalDayChip({ show: true }), hidden = V99FinalDayChip({ show: false });
    return (hidden === null && nodeText(shown).includes('FINAL DAY') && nodeTestIds(shown)[0] === 'v99-final-day'
      && endTurnButtonLabel(29, 30) === 'End Turn — finish match' && endTurnButtonLabel(28, 30) === 'End Turn' && endTurnButtonLabel(9, 10, 'End Day') === 'End Day — finish match') || 'chip or label wrong';
  });
  check('v99mf_30_final_day_notices', 'The end is announced at day start: three days out and on the final day, and on no other day', () => {
    const days = Array.from({ length: 30 }, (_, i) => i + 1).filter(d => finalDayNotice(d, 30) !== null);
    const last = finalDayNotice(29, 30), early = finalDayNotice(27, 30);
    const short = Array.from({ length: 10 }, (_, i) => i + 1).filter(d => finalDayNotice(d, 10) !== null);
    const tiny = Array.from({ length: 5 }, (_, i) => i + 1).filter(d => finalDayNotice(d, 5) !== null);
    return (json(days) === json([27, 29]) && last !== null && last.type === 'warning' && last.message.includes('Final day') && early !== null && early.type === 'info' && early.message.includes('day 29')
      && json(short) === json([7, 9]) && json(tiny) === json([4]) && finalDayNotice(30, 30) === null && finalDayNotice(NaN, 30) === null) || json({ days, short, tiny });
  });
  check('v99mf_31_days_left_lines', 'Lines that state the time left say "final day" on it and count today everywhere else', () => {
    const ctx = (day: number) => ({ winCondition: 'money' as WinMetric, selectedMode: 'ai' as GameModeSelection, day, totalDays: 30, playerValue: 1000, opponentValue: 900, playerLabel: 'You', opponentLabel: 'AI', playerMoney: 1000, opponentMoney: 900, playerNetWorth: 1000, opponentNetWorth: 900, playerRegions: 0, opponentRegions: 0, isTeamMode: false });
    const coachLast = getWinConditionProgressSummary(ctx(29)).timeLine, coachMid = getWinConditionProgressSummary(ctx(3)).timeLine, coachTwo = getWinConditionProgressSummary(ctx(28)).timeLine;
    return (coachLast.startsWith('Final day') && coachMid === '27 days remaining.' && coachTwo === '2 days remaining.'
      && finalStretchChipText(1).includes('FINAL DAY') && finalStretchChipText(3) === '🏁 Final Stretch · 3 days to play, today included' && finalStretchChipText(0).includes('FINAL DAY')
      && matchEndsInText(1) === 'Match ends when this day ends' && matchEndsInText(4) === 'Match ends in 4 days (today included)'
      && finalDayCountdownText(1) === 'this is the final day' && finalDayCountdownText(2) === '2 days left including today') || json({ coachLast, coachMid, coachTwo });
  });
  check('v99mf_32_end_record_sanitizer', 'An end record is kept only when well-formed: unknown causes, missing winners and bad days are dropped', () => {
    const good: Array<[unknown, MatchEndRecord]> = [
      [{ cause: 'day_limit', winner: null, day: 29 }, { cause: 'day_limit', winner: null, day: 29 }],
      [{ cause: 'day_limit', winner: 'player', day: 29.7 }, { cause: 'day_limit', winner: null, day: 29 }],
      [{ cause: 'player_bankrupt', winner: 'opponent', day: 3 }, { cause: 'player_bankrupt', winner: 'opponent', day: 3 }],
      [{ cause: 'mercy_player', winner: 'player', day: 11, extra: 1 }, { cause: 'mercy_player', winner: 'player', day: 11 }],
      [{ cause: 'scenario', winner: 'player', day: 8 }, { cause: 'scenario', winner: 'player', day: 8 }]
    ];
    const bad: unknown[] = [null, undefined, 'x', 7, [], {}, { cause: 'timeout', winner: 'player', day: 3 }, { cause: 'player_bankrupt', day: 3 }, { cause: 'mercy_rival', winner: 'nobody', day: 3 }, { cause: 'day_limit', winner: null, day: 0 }, { cause: 'day_limit', winner: null, day: 'x' }, { cause: 'day_limit', winner: null, day: NaN }];
    const wrongGood = good.filter(([raw, want]) => json(sanitizeMatchEndRecord(raw)) !== json(want)).map(([raw]) => json(raw));
    const wrongBad = bad.filter(raw => sanitizeMatchEndRecord(raw) !== null).map(raw => json(raw));
    return (wrongGood.length === 0 && wrongBad.length === 0 && readMatchEnd(createV95SaveFixture().gameState) === null && readMatchEnd({ matchEnd: { cause: 'rival_bankrupt', winner: 'player', day: 4 } })?.cause === 'rival_bankrupt'
      && buildMatchEndRecord('day_limit', 'player', 29).winner === null && buildMatchEndRecord('mercy_rival', 'opponent', NaN).day === 1) || json({ wrongGood, wrongBad });
  });
  check('v99mf_33_no_record_is_v98', 'Without an end record (a live match, a save made before V9.9) the result is the metric comparison, untouched', () => {
    const a = resolveMatchEndOutcome(null, metricWin, { ...endNames, solo: false });
    const b = resolveMatchEndOutcome(null, metricLoss, { ...endNames, solo: false });
    const same = (r: ResolvedMatchOutcome, m: MetricOutcomeLike) => r.playerWon === m.playerWon && r.reason === m.reason && r.playerValue === m.playerValue && r.aiValue === m.aiValue && r.decidingMetric === m.decidingMetric;
    return (same(a, metricWin) && same(b, metricLoss) && a.endCause === null && a.endLine === null && !a.endedEarly && !b.endedEarly) || json({ a, b });
  });
  check('v99mf_34_bankrupt_is_never_a_win', 'A bankrupt player is not shown a victory, even while leading on the win metric; a bankrupt rival loses even while ahead', () => {
    const lost = resolveMatchEndOutcome({ cause: 'player_bankrupt', winner: 'opponent', day: 6 }, metricWin, { ...endNames, solo: false });
    const won = resolveMatchEndOutcome({ cause: 'rival_bankrupt', winner: 'player', day: 9 }, metricLoss, { ...endNames, solo: false });
    return (lost.playerWon === false && lost.endedEarly && lost.endCause === 'player_bankrupt' && lost.reason === lost.endLine && /Ended early on day 6: you went bankrupt/.test(lost.reason) && lost.playerValue === 5000 && lost.aiValue === 2000
      && won.playerWon === true && won.endedEarly && /Ended early on day 9: Scientist AI went bankrupt/.test(won.reason)) || json({ lost, won });
  });
  check('v99mf_35_single_player_outcome', 'Single Player: a run that reaches its last day is complete, a bankrupt run is not a victory, and no rival is involved', () => {
    const soloMetric: MetricOutcomeLike = { playerWon: true, reason: 'Solo mode completed.', playerValue: 8000, aiValue: 0, decidingMetric: 'money' };
    const done = resolveMatchEndOutcome({ cause: 'day_limit', winner: null, day: 29 }, soloMetric, { ...endNames, solo: true });
    const broke = resolveMatchEndOutcome({ cause: 'player_bankrupt', winner: 'opponent', day: 3 }, soloMetric, { ...endNames, solo: true });
    return (done.playerWon && done.solo && !done.endedEarly && done.reason === 'Solo mode completed.' && done.endLine === 'The match ran its full length: 29 days played.'
      && broke.playerWon === false && broke.solo && broke.endedEarly && /you went bankrupt/.test(broke.reason)) || json({ done, broke });
  });
  check('v99mf_36_day_limit_keeps_comparison', 'A match that runs its full length is decided by the standings, and says that it ran its full length', () => {
    const r = resolveMatchEndOutcome({ cause: 'day_limit', winner: null, day: 29 }, metricLoss, { ...endNames, solo: false });
    return (r.playerWon === false && r.reason === metricLoss.reason && r.endCause === 'day_limit' && !r.endedEarly && r.endLine === 'The match ran its full length: 29 days played.') || json(r);
  });
  check('v99mf_37_end_sentences', 'Every way a match can end has a plain sentence: the day, the cause, and who it happened to', () => {
    const line = (cause: MatchEndCause, winner: MatchEndWinner | null, names: MatchEndNames = endNames) => describeMatchEnd({ cause, winner, day: 12 }, names);
    const team: MatchEndNames = { rivalSide: 'Rose Team', metricLabel: 'Most Money', regionsGoal: false, teamMode: true };
    const regions: MatchEndNames = { ...endNames, metricLabel: 'Most Controlled Regions', regionsGoal: true };
    const got = { mercyRival: line('mercy_rival', 'opponent'), mercyPlayer: line('mercy_player', 'player'), mercyRegions: line('mercy_rival', 'opponent', regions), teamBroke: line('player_bankrupt', 'opponent', team), finaleYou: line('grand_tour_finale', 'player'), finaleRival: line('grand_tour_finale', 'opponent'), scenWon: line('scenario', 'player'), scenLost: line('scenario', 'opponent') };
    return (got.mercyRival === 'Ended early on day 12 by the mercy rule: Scientist AI led you 5-to-1 on most money for 5 days in a row.'
      && got.mercyPlayer === 'Ended early on day 12 by the mercy rule: you led Scientist AI 5-to-1 on most money for 5 days in a row.'
      && got.mercyRegions.includes('held a decisive majority of regions') && got.teamBroke.includes('your team went bankrupt') && got.teamBroke.includes('$50') && got.finaleYou.includes('you completed the National Champion finale')
      && got.finaleRival.includes('Scientist AI completed') && got.scenWon.includes('objectives were completed') && got.scenLost.includes('scenario was lost')
      && MATCH_END_CAUSES.every(c => line(c, c === 'day_limit' ? null : 'player').includes('12'))) || json(got);
  });
  check('v99mf_38_end_record_save_round_trip', 'The end record survives save and load; a damaged one is dropped; a save made before V9.9 gains no key', () => {
    const withEnd = (value: unknown): SaveGameData => { const f: SaveGameData = JSON.parse(json(createV95SaveFixture())); (f.gameState as unknown as Record<string, unknown>).matchEnd = value; return f; };
    const record = { cause: 'mercy_rival', winner: 'opponent', day: 11 };
    const tx = prepareSaveLoadTransaction(json(withEnd(record)));
    const once = validateSaveDataCore(withEnd(record));
    const twice = validateSaveDataCore(JSON.parse(json(once)) as SaveGameData);
    const damaged = ['abc', 7, {}, { cause: 'x', winner: 'player', day: 2 }, null].map(v => readMatchEnd(validateSaveDataCore(withEnd(v)).gameState));
    const plain = validateSaveDataCore(JSON.parse(json(createV95SaveFixture())) as SaveGameData).gameState as unknown as Record<string, unknown>;
    const oldTx = prepareSaveLoadTransaction(json({ ...createV95SaveFixture(), metadata: { ...createV95SaveFixture().metadata, gameVersion: '9.6.0' } }));
    return (tx.ok && tx.data !== null && json(readMatchEnd(tx.data.gameState)) === json(record) && json(readMatchEnd(once.gameState)) === json(record) && json(once.gameState) === json(twice.gameState)
      && damaged.every(v => v === null) && !('matchEnd' in plain) && oldTx.ok && oldTx.data !== null && !('matchEnd' in (oldTx.data.gameState as unknown as Record<string, unknown>)) && oldTx.report.migrationChangedData === false)
      || json({ ok: tx.ok, damaged, plainHas: 'matchEnd' in plain });
  });
  check('v99mf_39_money_metric_is_net', 'The money the end-of-match checks count is net of loans and protected cash — the number the end screen shows', () => {
    const borrower = { money: 4125, loans: [{ amount: 500 }, { amount: 500 }, { amount: 500 }] };
    const got = [soloMoneyMetricValue(borrower, false), soloMoneyMetricValue({ money: 3000, protectedCash: 1000 }, true), soloMoneyMetricValue({ money: 3000, protectedCash: 1000 }, false), soloMoneyMetricValue({ money: 100, loans: [{ amount: 900 }] }, false), soloMoneyMetricValue(null, false), soloMoneyMetricValue({}, true)];
    return json(got) === json([2625, 2000, 3000, 0, 0, 0]) || json(got);
  });
  // The mercy rule
  const mercyDay = (over: Partial<MercyRuleInput>): MercyRuleInput => ({ selectedMode: 'ai', scenarioActive: false, matchShapeEnabled: false, regionsGoal: false, playerValue: 1000, rivalValue: 1000, playerRegions: 0, rivalRegions: 0, tracker: { player: 0, ai: 0 }, ...over });
  const mercyRun = (days: number, over: Partial<MercyRuleInput>) => { let tracker: MercyTracker = { player: 0, ai: 0 }; const out: MercyRuleResult[] = []; for (let i = 0; i < days; i++) { const r = evaluateMercyRule(mercyDay({ ...over, tracker })); tracker = r.tracker; out.push(r); if (r.ended) break; } return out; };
  check('v99mf_40_mercy_never_in_single_player', 'Single Player is never ended by the mercy rule: ten days at 10× the idle placeholder, or at a tenth of it, leave both counts at 0', () => {
    const ahead = mercyRun(10, { selectedMode: 'single', playerValue: 11000, rivalValue: 1100 });
    const behind = mercyRun(10, { selectedMode: 'single', playerValue: 150, rivalValue: 1100 });
    const stale = evaluateMercyRule(mercyDay({ selectedMode: 'single', playerValue: 150, rivalValue: 1100, tracker: { player: 0, ai: 4 } }));
    const ok = (run: MercyRuleResult[]) => run.length === 10 && run.every(r => r.ended === null && r.tracker.player === 0 && r.tracker.ai === 0 && r.suspended === 'no_rival');
    return (ok(ahead) && ok(behind) && stale.ended === null && stale.tracker.ai === 0) || json({ ahead: ahead.length, behind: behind.length, stale });
  });
  check('v99mf_41_mercy_in_ai_mode', 'Against a real rival the rule is unchanged: five days in a row at 5-to-1 end the match, and a day below it resets the count', () => {
    const playerRun = mercyRun(10, { playerValue: 8000, rivalValue: 1100 });
    const rivalRun = mercyRun(10, { playerValue: 1000, rivalValue: 5000 });
    let tracker: MercyTracker = { player: 0, ai: 0 };
    const counts: number[] = [];
    [9000, 9000, 9000, 4000, 9000, 9000].forEach(rv => { tracker = evaluateMercyRule(mercyDay({ playerValue: 1000, rivalValue: rv, tracker })).tracker; counts.push(tracker.ai); });
    const edge = [evaluateMercyRule(mercyDay({ playerValue: 4999, rivalValue: 1000 })).tracker.player, evaluateMercyRule(mercyDay({ playerValue: 5000, rivalValue: 1000 })).tracker.player, evaluateMercyRule(mercyDay({ playerValue: 5000, rivalValue: 0 })).tracker.player, evaluateMercyRule(mercyDay({ playerValue: 0, rivalValue: 5000 })).tracker.ai];
    return (json(playerRun.map(r => r.tracker.player)) === json([1, 2, 3, 4, 5]) && playerRun[4].ended === 'player' && playerRun.slice(0, 4).every(r => r.ended === null)
      && json(rivalRun.map(r => r.tracker.ai)) === json([1, 2, 3, 4, 5]) && rivalRun[4].ended === 'rival' && json(counts) === json([1, 2, 3, 0, 1, 2]) && json(edge) === json([0, 1, 0, 0])) || json({ counts, edge });
  });
  check('v99mf_42_mercy_matches_v98_arithmetic', 'Where the rule runs it counts exactly as V9.8 did, for money and for regions', () => {
    const values = [0, 1, 50, 999, 1000, 4999, 5000, 5001, 25000];
    const regionCounts = [0, 1, 2, 4, 5, 6, 8];
    const bad: string[] = [];
    values.forEach(p => values.forEach(a => [0, 2].forEach(prev => {
      const want = { player: a > 0 && p / a >= 5 ? prev + 1 : 0, ai: p > 0 && a / p >= 5 ? prev + 1 : 0 };
      const got = evaluateMercyRule(mercyDay({ playerValue: p, rivalValue: a, tracker: { player: prev, ai: prev } })).tracker;
      if (json(got) !== json(want)) bad.push(`money ${p}/${a}`);
    })));
    regionCounts.forEach(p => regionCounts.forEach(a => {
      const want = { player: p >= Math.max(REGION_CONTROL_MAJORITY, a + 4) ? 3 : 0, ai: a >= Math.max(REGION_CONTROL_MAJORITY, p + 4) ? 3 : 0 };
      const got = evaluateMercyRule(mercyDay({ regionsGoal: true, playerRegions: p, rivalRegions: a, playerValue: p, rivalValue: a, tracker: { player: 2, ai: 2 } })).tracker;
      if (json(got) !== json(want)) bad.push(`regions ${p}/${a}`);
    }));
    return (bad.length === 0 && MERCY_RATIO === 5 && MERCY_STREAK_DAYS === 5) || bad.slice(0, 5).join('; ');
  });
  check('v99mf_43_mercy_suspensions', 'The mercy rule does not run in Grand Tour, in a scenario or while Secret objectives & Final Stretch is on; it does in team matches', () => {
    const lop = { playerValue: 100, rivalValue: 9000, tracker: { player: 0, ai: 4 } };
    const got = {
      grandTour: evaluateMercyRule(mercyDay({ ...lop, selectedMode: 'grand_tour' })), scenarioMode: evaluateMercyRule(mercyDay({ ...lop, selectedMode: 'scenario' })), scenarioFlag: evaluateMercyRule(mercyDay({ ...lop, scenarioActive: true })),
      matchShape: evaluateMercyRule(mercyDay({ ...lop, matchShapeEnabled: true })), team: evaluateMercyRule(mercyDay({ ...lop, selectedMode: 'team_human_ai_vs_ai_ai' })), sim: evaluateMercyRule(mercyDay({ ...lop, selectedMode: 'team_ai_vs_ai' })), ai: evaluateMercyRule(mercyDay(lop))
    };
    const off = (r: MercyRuleResult, why: MercySuspension) => r.suspended === why && r.ended === null && r.tracker.player === 0 && r.tracker.ai === 0;
    return (off(got.grandTour, 'grand_tour') && off(got.scenarioMode, 'scenario') && off(got.scenarioFlag, 'scenario') && off(got.matchShape, 'match_shape')
      && got.team.ended === 'rival' && got.sim.ended === 'rival' && got.ai.ended === 'rival' && got.ai.suspended === null && mercyRuleSuspension({ selectedMode: 'ai', scenarioActive: false, matchShapeEnabled: false }) === null) || json(got);
  });
  check('v99mf_44_mercy_is_announced', 'Each of the four days before the mercy rule fires is announced, in both directions, with the days left', () => {
    const rival = [0, 1, 2, 3, 4, 5].map(n => mercyCountdownNotice({ player: 0, ai: n }, endNames));
    const mine = [0, 1, 2, 3, 4, 5].map(n => mercyCountdownNotice({ player: n, ai: 0 }, endNames));
    const regions = mercyCountdownNotice({ player: 0, ai: 2 }, { ...endNames, regionsGoal: true });
    return (rival[0] === null && rival[5] === null && [1, 2, 3, 4].every(n => rival[n] !== null && rival[n]!.type === 'warning' && rival[n]!.message.includes(`${n} of 5 days`) && rival[n]!.message.includes(`${5 - n} more day`))
      && rival[4]!.message.includes('1 more day.') && rival[1]!.message.includes('Scientist AI has led you 5-to-1 on most money')
      && mine[0] === null && mine[5] === null && [1, 2, 3, 4].every(n => mine[n] !== null && mine[n]!.type === 'info' && mine[n]!.message.includes(`${n} of 5 days`))
      && regions !== null && regions.message.includes('decisive majority of regions') && mercyCountdownNotice(null, endNames) === null) || json({ rival: rival.map(r => r && r.message), mine: mine.map(r => r && r.message) });
  });
  check('v99mf_45_mercy_header_and_progress', "The header warns while the rival's count is running, and the rival's 'victory progress' is its share of the five days (not 100% on day one)", () => {
    const chips = [0, 1, 4, 5].map(n => mercyHeaderWarning({ player: 0, ai: n }, 'game'));
    const progress = [0, 1, 2, 4, 5, 9].map(n => rivalMercyProgress({ player: 0, ai: n }, 'ai'));
    return (chips[0] === null && chips[3] === null && chips[1] !== null && chips[1].label === 'Mercy rule: 1 of 5 days' && chips[2] !== null && chips[2].detail.includes('1 more day.')
      && mercyHeaderWarning({ player: 3, ai: 0 }, 'game') === null && mercyHeaderWarning({ player: 0, ai: 3 }, 'end') === null
      && json(progress) === json([0, 0.2, 0.4, 0.8, 1, 1]) && rivalMercyProgress({ player: 0, ai: 4 }, 'single') === null && rivalMercyProgress(null, 'ai') === 0) || json({ chips, progress });
  });
  // The debrief
  const hist = (rows: Array<[number, number, number]>): MatchHistoryPoint[] => rows.map(([day, playerWorth, aiWorth]) => ({ day, playerWorth, aiWorth }));
  const wins = (playerId: string, n: number) => Array.from({ length: n }, (_, i) => ({ id: `c${playerId}${i}`, playerId, challengeName: `Challenge ${i}`, turn: i + 1, timestamp: 0 }));
  const debriefFor = (o: { mode?: string; day?: number; history?: MatchHistoryPoint[]; completions?: unknown[]; matchEnd?: MatchEndRecord | null; outcome?: MetricOutcomeLike; standing?: Record<string, number>; logs?: unknown[] }): DebriefAnalyticsReport =>
    buildMatchDebriefReport({
      gameState: { selectedMode: o.mode || 'ai', day: o.day ?? 30, netWorthHistory: o.history || [], challengeCompletions: o.completions || [], matchEnd: o.matchEnd === undefined ? { cause: 'day_limit', winner: null, day: (o.day ?? 30) - 1 } : o.matchEnd, aiDifficulty: 'medium' },
      gameSettings: { ...DEFAULT_GAME_SETTINGS, winCondition: 'money', totalDays: 30 }, player: { id: 'player', name: 'Matilda' }, aiPlayer: { id: 'ai', name: 'Scientist AI', character: { name: 'Scientist' } }, teamsById: {},
      eventLogs: o.logs || [], regionalStandingData: o.standing || {}, outcome: o.outcome || metricWin
    });
  const idleHistory = hist(Array.from({ length: 11 }, (_, i): [number, number, number] => [i + 1, 1000, 1000 + 600 * (i + 1)]));
  const winHistory = hist([[1, 1000, 1100], [2, 1800, 1300], [3, 1500, 2400], [4, 4200, 2600], [5, 6000, 2500], [6, 9100, 3000]]);
  check('v99mf_46_idle_match_debrief', 'A match lost by doing nothing is not called flawless: net worth grew on 0 days, the grade is F, and no figure is invented', () => {
    const r = debriefFor({ day: 12, history: idleHistory, matchEnd: { cause: 'mercy_rival', winner: 'opponent', day: 11 }, outcome: { ...metricLoss, playerValue: 1000, aiValue: 7600 } });
    const text = json(r);
    const invented = ['Flawless', 'Opening Strategy Execution', 'Mid-Game Competitive Shift', 'Final Climax', 'Monitored', 'aggression spikes', 'New South Wales', 'Northern Territory', 'Decisive victory'].filter(s => text.includes(s));
    return (invented.length === 0 && r.blunders.tacticalEfficiencyScore === 0 && r.facts !== undefined && r.facts.growthDays === 0 && r.facts.changeDays === 10 && r.overallGrade === 'F' && r.totalTurns === 11 && !r.playerWon
      && r.swingPoints.length === 3 && r.swingPoints.every(sp => sp.netWorthDelta === -600) && r.governanceCompliance.totalDirectivesIssued === 0 && r.facts.endLine !== null && r.facts.endLine.includes('mercy rule')
      && r.facts.nextTime !== null && r.facts.nextTime.includes('5-to-1') && r.facts.lines.includes('Scores when it ended (most money): you $1,000, Scientist AI $7,600.') && !r.facts.lines.some(l => l.includes('Scientist AI won: '))) || json({ invented, eff: r.blunders.tacticalEfficiencyScore, grade: r.overallGrade, sw: r.swingPoints, turns: r.totalTurns });
  });
  check('v99mf_47_swings_are_the_real_ones', 'The swing points are the days the gap really moved most, with the real day and the real amount', () => {
    const r = debriefFor({ day: 7, history: winHistory, completions: [...wins('player', 6), ...wins('ai', 2)], matchEnd: { cause: 'day_limit', winner: null, day: 6 }, outcome: { ...metricWin, playerValue: 9100, aiValue: 3000 } });
    // gap changes: d2 +600, d3 −1400, d4 +2500, d5 +1900, d6 +2600 → the three largest are d4, d5, d6 (shown in day order)
    const got = r.swingPoints.map(sp => [sp.turn, sp.netWorthDelta]);
    const recap = buildMatchRecap({ history: winHistory, completions: [...wins('player', 6), ...wins('ai', 2)], playerIds: ['player'], rivalIds: ['ai'], hasRival: true, rivalName: 'Scientist AI' });
    return (json(got) === json([[4, 2500], [5, 1900], [6, 2600]]) && r.swingPoints[0].description.includes('$2,500') && r.swingPoints.every(sp => sp.pivotalAction === 'Gained ground')
      && recap.daysLed === 4 && recap.daysTrailed === 2 && recap.leadChanges === 3 && recap.lastLeadChangeDay === 4 && recap.growthDays === 4 && recap.bestDay?.day === 6 && recap.worstDay?.day === 3
      && recap.playerChallengeWins === 6 && recap.rivalChallengeWins === 2 && r.facts?.lines.includes("You won: $9,100 against Scientist AI's $3,000 on most money.") === true && r.blunders.totalBlunders === 1 && r.blunders.blunderEvents[0].turn === 3 && r.blunders.blunderEvents[0].costEstimate === 300
      && r.blunders.tacticalEfficiencyScore === 80 && r.opponentRead.readAccuracy === 67 && r.facts?.daysLed === 4) || json({ got, recap: { led: recap.daysLed, changes: recap.leadChanges, last: recap.lastLeadChangeDay }, bl: r.blunders });
  });
  check('v99mf_48_turns_played', 'The debrief counts the days that were played: 29 for a full 30-day match, the day of an early ending, never one more', () => {
    const got = [matchTurnsPlayed({ cause: 'day_limit', winner: null, day: 29 }, 30, 30), matchTurnsPlayed({ cause: 'mercy_rival', winner: 'opponent', day: 11 }, 12, 30), matchTurnsPlayed(null, 30, 30), matchTurnsPlayed(null, 10, 10), matchTurnsPlayed(null, 7, 30), matchTurnsPlayed(null, NaN, 30), matchTurnsPlayed(null, 1, 30)];
    const full = debriefFor({ day: 30, history: winHistory });
    return (json(got) === json([29, 11, 29, 9, 7, 1, 1]) && full.totalTurns === 29 && full.facts?.endLine === 'The match ran its full length: 29 days played.') || json({ got, total: full.totalTurns });
  });
  check('v99mf_49_grades_follow_the_result', 'The grade comes from the result: a win by $1 and a win by $50,000 differ, a bankruptcy is an F, a mercy-rule loss is never above D', () => {
    const g = (o: Partial<Parameters<typeof gradeMatchResult>[0]>) => gradeMatchResult({ won: true, hasRival: true, playerValue: 1000, rivalValue: 1000, cause: 'day_limit', growthShare: 0.5, growthMultiple: null, ...o });
    const narrow = g({ playerValue: 10001, rivalValue: 10000 }), blowout = g({ playerValue: 60000, rivalValue: 10000, growthShare: 0.7 }), clear = g({ playerValue: 13000, rivalValue: 10000, growthShare: 0.7 });
    const closeLoss = g({ won: false, playerValue: 9500, rivalValue: 10000, growthShare: 0.6 }), badLoss = g({ won: false, playerValue: 1000, rivalValue: 9000, growthShare: 0 });
    const bankrupt = g({ won: false, cause: 'player_bankrupt', playerValue: 20, rivalValue: 4 }), bankruptLeading = g({ won: true, cause: 'player_bankrupt', playerValue: 90000, rivalValue: 4, growthShare: 1 });
    const mercy = g({ won: false, cause: 'mercy_rival', playerValue: 9900, rivalValue: 10000, growthShare: 1 });
    const solo = [g({ hasRival: false, growthMultiple: 12 }), g({ hasRival: false, growthMultiple: 5 }), g({ hasRival: false, growthMultiple: 2.5 }), g({ hasRival: false, growthMultiple: 1 }), g({ hasRival: false, growthMultiple: 0.4 }), g({ hasRival: false, growthMultiple: null })];
    return (narrow === 'B' && blowout === 'S' && clear === 'A' && closeLoss === 'C' && badLoss === 'F' && bankrupt === 'F' && bankruptLeading === 'F' && mercy === 'D' && json(solo) === json(['S', 'A', 'B', 'C', 'D', 'C']))
      || json({ narrow, blowout, clear, closeLoss, badLoss, bankrupt, mercy, solo });
  });
  check('v99mf_50_no_data_says_so', 'With nothing recorded the debrief says so: no swing points, no directives, no default regions, and every card is flagged as without data', () => {
    const r = debriefFor({ day: 2, history: [], matchEnd: null, outcome: metricLoss });
    const f = r.facts;
    return (f !== undefined && r.swingPoints.length === 0 && r.blunders.totalBlunders === 0 && r.blunders.tacticalEfficiencyScore === 0 && r.governanceCompliance.totalDirectivesIssued === 0 && r.regionalStanding.topRegion === '—' && r.regionalStanding.lowestRegion === '—'
      && r.regionalStanding.averageStanding === 0 && !f.data.history && !f.data.swingPoints && !f.data.growth && !f.data.governance && !f.data.standing && f.data.opponent
      && typeof f.notes.swingPoints === 'string' && typeof f.notes.growth === 'string' && typeof f.notes.governance === 'string' && typeof f.notes.standing === 'string' && f.endLine === null && r.totalTurns === 2
      && f.lines.some(l => l.includes('too short to record'))) || json({ facts: f, sw: r.swingPoints.length });
  });
  check('v99mf_51_single_player_debrief', 'A Single Player debrief has no rival in it: no opponent card data, no rival name, and the grade follows how far net worth grew', () => {
    const soloHistory = hist([[1, 1000, 1100], [2, 2600, 1100], [3, 5200, 1100], [4, 11000, 1100]]);
    const r = debriefFor({ mode: 'single', day: 5, history: soloHistory, completions: wins('player', 4), matchEnd: { cause: 'day_limit', winner: null, day: 4 }, outcome: { playerWon: true, reason: 'Solo mode completed.', playerValue: 11000, aiValue: 0, decidingMetric: 'money' } });
    const text = json({ lines: r.facts?.lines, swings: r.swingPoints, summary: r.summary, blunders: r.blunders });
    return (r.facts !== undefined && !r.facts.data.opponent && r.facts.notes.opponent !== undefined && !text.includes('Scientist') && r.opponentRead.opponentName === 'No rival' && r.opponentRead.keyAdaptations.length === 0
      && r.overallGrade === 'S' && r.swingPoints.length === 3 && r.swingPoints[2].netWorthDelta === 5800 && r.facts.lines.some(l => l.startsWith('You finished the run on $11,000'))) || json({ text: text.slice(0, 300), grade: r.overallGrade });
  });
  check('v99mf_52_debrief_shape_and_determinism', 'The report keeps its shape (every V9.8 field is still there) and is the same for the same match', () => {
    const args = { day: 7, history: winHistory, completions: [...wins('player', 6), ...wins('ai', 2)], matchEnd: { cause: 'day_limit', winner: null, day: 6 } as MatchEndRecord, outcome: { ...metricWin, playerValue: 9100, aiValue: 3000 } };
    const a = debriefFor(args), b = debriefFor(args);
    const keys = ['generatedAt', 'playerWon', 'totalTurns', 'overallGrade', 'summary', 'swingPoints', 'blunders', 'opponentRead', 'governanceCompliance', 'regionalStanding'];
    const viaGenerator = generatePostMatchDebriefAnalytics({ gameState: { selectedMode: 'ai', day: 7, netWorthHistory: winHistory, matchEnd: args.matchEnd }, gameSettings: DEFAULT_GAME_SETTINGS, outcome: args.outcome, generatedAt: 'fixed' });
    const loss = debriefFor({ ...args, outcome: { ...metricLoss, playerValue: 3000, aiValue: 9100 } });
    return (json(a) === json(b) && keys.every(k => k in a) && a.generatedAt === '' && viaGenerator.generatedAt === 'fixed' && viaGenerator.totalTurns === 6 && json(viaGenerator.swingPoints.map(sp => [sp.turn, sp.netWorthDelta])) === json(a.swingPoints.map(sp => [sp.turn, sp.netWorthDelta]))
      && ['S', 'A', 'B', 'C', 'D', 'F'].includes(a.overallGrade) && a.overallGrade !== loss.overallGrade && a.summary !== loss.summary && typeof a.blunders.severityBreakdown.major === 'number' && Array.isArray(a.opponentRead.keyAdaptations)) || json({ grade: [a.overallGrade, loss.overallGrade] });
  });
  check('v99mf_68_team_debrief', 'A team match is reported for the team: "your team" against the opposing team, with challenge wins counted per side', () => {
    const r = buildMatchDebriefReport({
      gameState: { selectedMode: 'team_human_ai_vs_ai_ai', day: 7, netWorthHistory: winHistory, challengeCompletions: [...wins('player', 2), ...wins(ALLY_AI_ID, 3), ...wins('ai', 1), ...wins(ENEMY_SUPPORT_AI_ID, 1)], matchEnd: { cause: 'day_limit', winner: null, day: 6 } },
      gameSettings: { ...DEFAULT_GAME_SETTINGS, winCondition: 'money', totalDays: 30 }, player: { id: 'player' }, aiPlayer: { id: 'ai', name: 'Scientist AI' },
      teamsById: { [TEAM_PLAYER_ID]: { name: "Matilda's Team", actorIds: ['player', ALLY_AI_ID] }, [TEAM_OPPONENT_ID]: { name: 'Rose Team', actorIds: ['ai', ENEMY_SUPPORT_AI_ID] } }, outcome: { ...metricWin, playerValue: 9100, aiValue: 3000 }
    });
    const lines = r.facts ? r.facts.lines : [];
    const lost = buildMatchDebriefReport({ gameState: { selectedMode: 'team_human_ai_vs_ai_ai', rulesVersion: 1010 /* V10.1 (SECTION 20BD): a V10.1 team match tests plain cash, so its end line says "cash"; an older team match says "cash after loans" (v101ru_12) */, day: 5, netWorthHistory: winHistory, matchEnd: { cause: 'player_bankrupt', winner: 'opponent', day: 4 } }, gameSettings: DEFAULT_GAME_SETTINGS, teamsById: { [TEAM_OPPONENT_ID]: { name: 'Rose Team', actorIds: ['ai'] } }, outcome: metricLoss });
    return (lines.includes("Your team won: $9,100 against Rose Team's $3,000 on most money.") && lines.includes('Challenges won: your team 5, Rose Team 2.') && lines.some(l => l.startsWith('Your team was ahead on net worth')) && lines.some(l => l.startsWith("Your team's net worth grew"))
      && r.facts?.data.governance === false && (r.facts?.notes.governance || '').includes('Game Activity Ledger') && lost.facts?.endLine === 'Ended early on day 4: your team went bankrupt (cash under $50 at 3 day-ends in a row).' && lost.overallGrade === 'F'
      && (lost.facts?.lines || []).includes('Scores when it ended (most money): your team $1,000, Rose Team $9,000.')) || json({ lines, lost: lost.facts?.lines });
  });
  check('v99mf_53_standing_card_is_real', 'The standing card shows the standing the match really produced (best and worst region by name), or says that it did not move', () => {
    const moved = debriefFor({ history: winHistory, standing: { NSW: 30, QLD: -40, VIC: 0, TAS: 80 } });
    const flat = debriefFor({ history: winHistory, standing: { NSW: 0, QLD: 0 } });
    return (moved.facts?.data.standing === true && moved.regionalStanding.topRegion === 'Tasmania' && moved.regionalStanding.lowestRegion === 'Queensland' && moved.regionalStanding.averageStanding === 18
      && json(moved.regionalStanding.tierDistribution) === json({ Honored: 1, Friendly: 1, Neutral: 1, Hostile: 1 }) && flat.facts?.data.standing === false && flat.regionalStanding.topRegion === '—') || json({ moved: moved.regionalStanding, flat: flat.regionalStanding });
  });
  check('v99mf_54_next_time_line', 'The "next time" line is picked from the match: bankruptcy, the mercy rule, no challenges, out-challenged — and nothing for a win', () => {
    const recap = (h: MatchHistoryPoint[], mine: number, theirs: number) => buildMatchRecap({ history: h, completions: [...wins('player', mine), ...wins('ai', theirs)], playerIds: ['player'], rivalIds: ['ai'], hasRival: true, rivalName: 'Scientist AI' });
    const pick = (o: { won?: boolean; cause?: MatchEndCause | null; recap: MatchRecap }) => pickNextTimeLine({ won: o.won ?? false, hasRival: true, cause: o.cause ?? 'day_limit', recap: o.recap, rivalName: 'Scientist AI', metricLabel: 'Most Money' });
    const got = { broke: pick({ cause: 'player_bankrupt', recap: recap(idleHistory, 3, 3) }), mercy: pick({ cause: 'mercy_rival', recap: recap(idleHistory, 3, 3) }), none: pick({ recap: recap(idleHistory, 0, 6) }), out: pick({ recap: recap(winHistory, 2, 9) }), won: pick({ won: true, recap: recap(winHistory, 6, 2) }), empty: pick({ recap: recap([], 1, 0) }) };
    return (got.broke !== null && got.broke.includes('$50') && got.mercy !== null && got.mercy.includes('5-to-1') && got.none !== null && got.none.includes('no challenges') && got.out !== null && got.out.includes('9 challenges to your 2') && got.won === null && got.empty === null) || json(got);
  });
  check('v99mf_55_history_sanitizer', 'The recorded history is read defensively: junk rows are skipped, days are ordered, a repeated day keeps its last record', () => {
    const got = sanitizeMatchHistory([{ day: 3, playerWorth: 30, aiWorth: 3 }, null, 'x', { day: 1, playerWorth: 10, aiWorth: 1 }, { day: 'two', playerWorth: 1 }, { day: 2, playerWorth: NaN }, { day: 3, playerWorth: 33, aiWorth: 4 }, { day: 2, playerWorth: 20 }]);
    const empty = buildMatchRecap({ history: [], completions: [], playerIds: ['player'], rivalIds: ['ai'], hasRival: true, rivalName: 'x' });
    return (json(got) === json([{ day: 1, playerWorth: 10, aiWorth: 1 }, { day: 2, playerWorth: 20, aiWorth: 0 }, { day: 3, playerWorth: 33, aiWorth: 4 }]) && sanitizeMatchHistory('x').length === 0 && sanitizeMatchHistory(null).length === 0
      && empty.daysRecorded === 0 && empty.changes.length === 0 && empty.swings.length === 0 && empty.bestDay === null && empty.playerFirst === null && empty.lastLeadChangeDay === null) || json(got);
  });
  // The end screen
  check('v99mf_56_end_screen_actions', 'The end screen offers Rematch in every ordinary mode, not in scenarios or campaign chapters, and is honest about the replay', () => {
    const act = (o: Partial<Parameters<typeof endScreenActions>[0]>) => endScreenActions({ selectedMode: 'ai', hasReplay: false, recordingEnabled: false, campaignChapter: false, scenario: false, journalEnabled: true, ...o }); // W4A: with the journal on (see v99mf_z01)
    const modes = ['single', 'ai', 'grand_tour', 'team_human_ai_vs_ai_ai', 'team_ai_vs_ai'].map(m => act({ selectedMode: m }).rematch);
    return (modes.every(Boolean) && !act({ selectedMode: 'scenario' }).rematch && !act({ scenario: true }).rematch && !act({ campaignChapter: true }).rematch && !act({ selectedMode: null }).rematch
      && act({}).replay === 'no_recording' && act({}).offerRecording && act({ hasReplay: true }).replay === 'ready' && !act({ hasReplay: true }).offerRecording && !act({ recordingEnabled: true }).offerRecording) || json(modes);
  });
  check('v99mf_57_end_screen_buttons', 'With no recording, Watch Replay is disabled and says why, and "Record my next match" is offered; with one, it is a live button', () => {
    const noop = () => undefined;
    const none = V99EndScreenActions({ actions: { rematch: true, replay: 'no_recording', offerRecording: true }, onRematch: noop, onWatchReplay: noop, onRecordNext: noop, layout: 'bar' });
    const armed = V99EndScreenActions({ actions: { rematch: true, replay: 'no_recording', offerRecording: false }, onRematch: noop, onWatchReplay: noop, onRecordNext: noop, layout: 'stack' });
    const ready = V99EndScreenActions({ actions: { rematch: false, replay: 'ready', offerRecording: false }, onRematch: noop, onWatchReplay: noop, onRecordNext: noop, layout: 'stack' });
    const idsNone = nodeTestIds(none), idsReady = nodeTestIds(ready), idsArmed = nodeTestIds(armed);
    return (json(idsNone) === json(['v99-rematch', 'v99-no-replay', 'v99-watch-replay:disabled', 'v99-record-next']) && nodeText(none).includes('This match was not recorded.') && nodeText(none).includes('Rematch')
      && json(idsReady) === json(['v99-watch-replay']) && !nodeText(ready).includes('not recorded') && idsArmed.includes('v99-recording-on') && !idsArmed.includes('v99-record-next')) || json({ idsNone, idsReady, idsArmed });
  });
  check('v99mf_58_outcome_hero', 'The result hero states how the match ended, and in Single Player shows the score alone (no phantom rival)', () => {
    const base = { won: false, winLabel: 'Most Money', metricLabel: 'Most Money', you: '$20', rival: '$4', rivalName: 'Scientist AI', turningPoints: [] as string[], lesson: null };
    const early = V94OutcomeHero({ ...base, reason: 'Ended early on day 6: you went bankrupt (x).', endLine: 'Ended early on day 6: you went bankrupt (x).', endedEarly: true });
    const solo = V94OutcomeHero({ ...base, won: true, reason: 'Solo mode completed.', solo: true, endLine: 'The match ran its full length: 29 days played.' });
    const legacy = V94OutcomeHero({ ...base, reason: 'Scientist AI led on most money ($4 vs $20).' });
    const tEarly = nodeText(early), tSolo = nodeText(solo), tLegacy = nodeText(legacy);
    return (tEarly.includes('MATCH OVER') && tEarly.split('Ended early on day 6').length === 2 && tEarly.includes('vs') && nodeTestIds(early).includes('v99-end-line') && !tEarly.includes('decided by') && tEarly.includes('scores when the match ended') && tLegacy.includes('decided by Most Money')
      && tSolo.includes('VICTORY') && !tSolo.includes('Scientist') && !tSolo.includes('vs') && tSolo.includes('Solo run') && tSolo.includes('29 days played') && tSolo.includes('Solo mode completed.')
      && tLegacy.includes('Scientist AI led on most money') && tLegacy.includes('◆ Scientist AI $4') && !nodeTestIds(legacy).includes('v99-end-line')) || json({ tEarly, tSolo });
  });
  // Scenarios
  const scenarioState = (over: Record<string, unknown>): GameStateSnapshot => ({ ...createV95SaveFixture().gameState, ...over } as GameStateSnapshot);
  const scenarioCtx = (gameState: GameStateSnapshot, player: Record<string, unknown>, aiPlayer: Record<string, unknown> = { id: 'ai', money: 5000 }) => ({ player, aiPlayer, gameState, gameSettings: { ...DEFAULT_GAME_SETTINGS, totalDays: 9999 } });
  const objective = (targetType: ScenarioObjectiveTargetType, targetValue: number, extra: Partial<ScenarioObjective> = {}): ScenarioObjective => ({ id: 'o', label: 'o', description: 'o', targetType, targetValue, isPrimary: true, ...extra });
  check('v99mf_59_scenario_region_control', '"Control region X" means controlling X: standing in it while holding another region does not count; holding it from elsewhere does', () => {
    const control = objective('specific_region_controlled', 1, { targetRegionId: 'QLD' });
    const run = (deposits: Record<string, Record<string, number>>, currentRegion: string) => evaluateScenarioObjective(control, scenarioCtx(scenarioState({ regionDeposits: deposits }), { id: 'player', currentRegion })).completed;
    const got = [run({ NSW: { player: 5000 } }, 'QLD'), run({ QLD: { player: 5000 } }, 'NSW'), run({ QLD: { ai: 5000 }, NT: { player: 5000 } }, 'QLD'), run({ QLD: { player: 5000, ai: 9000 } }, 'QLD'), run({}, 'QLD')];
    return json(got) === json([false, true, false, false, false]) || json(got);
  });
  check('v99mf_60_scenario_proposals', 'Proposals count once they went through (accepted or completed); pending, declined and cancelled ones do not', () => {
    const statuses = ['pending', 'accepted', 'declined', 'completed', 'cancelled'];
    const counts = statuses.map(status => evaluateScenarioObjective(objective('governance_proposals_passed', 3), scenarioCtx(scenarioState({ proposals: Array.from({ length: 10 }, (_, i) => ({ id: `p${i}`, status })) }), { id: 'player' })).currentValue);
    const mixed = countScenarioProposalsPassed([{ status: 'accepted' }, { status: 'completed' }, { status: 'pending' }, null, 'x', { status: 'passed' }]);
    return (json(counts) === json([0, 10, 0, 10, 0]) && mixed === 3 && countScenarioProposalsPassed(null) === 0) || json({ counts, mixed });
  });
  check('v99mf_61_scenario_standing_and_stability', 'Standing objectives read the standing map play writes; a stability of 0 reads as 0', () => {
    const live = scenarioState({ standingPerActor: { player: { NSW: 85, QLD: 5, VIC: -20 }, ai: { NSW: 99 } } });
    const std = (type: ScenarioObjectiveTargetType, gs: GameStateSnapshot, player: Record<string, unknown>) => evaluateScenarioObjective(objective(type, 10), scenarioCtx(gs, player)).currentValue;
    const got = { max: std('regionalStanding', live, { id: 'player' }), reached: std('standing_reached', live, { id: 'player' }), threshold: std('standing_threshold', live, { id: 'player' }), avg: Math.round(std('multi_actor_standing_avg', live, { id: 'player' })),
      legacy: std('regionalStanding', scenarioState({ standingPerActor: {} }), { id: 'player', regionalStanding: { NSW: 40 } }), none: std('regionalStanding', scenarioState({ standingPerActor: {} }), { id: 'player' }), negative: std('standing_threshold', scenarioState({ standingPerActor: { player: { NSW: -30 } } }), { id: 'player' }) };
    const stability = [0, 55, undefined].map(v => evaluateScenarioObjective(objective('public_stability', 70), scenarioCtx(scenarioState({ publicStabilityState: v === undefined ? undefined : { ...createDefaultPublicStabilityState(), nationalStability: v } }), { id: 'player' })).currentValue);
    return (got.max === 85 && got.reached === 85 && got.threshold === 85 && got.avg === 23 && got.legacy === 40 && got.none === 0 && got.negative === 0 && json(stability) === json([0, 55, 100])) || json({ got, stability });
  });
  const idealScenarioRun = (scenario: GameScenario, over: Record<string, unknown> = {}) => {
    const names = Array.from({ length: 60 }, (_, i) => `Challenge ${i}`);
    const gameState = scenarioState({
      day: 500, regionDeposits: Object.fromEntries(Object.keys(REGIONS).map(r => [r, { player: 20000 }])), standingPerActor: { player: Object.fromEntries(Object.keys(REGIONS).map(r => [r, 100])) },
      proposals: Array.from({ length: 5 }, (_, i) => ({ id: `p${i}`, status: i % 2 ? 'accepted' : 'completed' })), publicStabilityState: { ...createDefaultPublicStabilityState(), nationalStability: 95 }, bankruptcyTracker: { player: 0, ai: 3 }, ...over
    });
    const player = { id: 'player', money: 5000000, inventory: [], investments: Array.from({ length: 10 }, () => 'NSW'), loans: [], challengesCompleted: names, challengeMastery: Object.fromEntries(names.map(n => [n, 1])), visitedRegions: Object.keys(REGIONS), currentRegion: 'TAS', sabotageTargetedCount: 0 };
    return evaluateScenarioOutcome(scenario, scenarioCtx(gameState, player, { id: 'ai', money: 0 }));
  };
  check('v99mf_62_every_scenario_winnable', 'Every built-in scenario can be won from a state made only of fields live play writes', () => {
    const stuck = PRESET_GAME_SCENARIOS.map(s => ({ id: s.id, outcome: idealScenarioRun(s) })).filter(x => !x.outcome.isVictory)
      .map(x => `${x.id}: ${Object.values(x.outcome.objectivesProgress).filter(p => p.isPrimary && !p.completed).map(p => `${p.targetType} ${p.currentValue}/${p.targetValue}`).join(', ')}`);
    return (PRESET_GAME_SCENARIOS.length >= 16 && stuck.length === 0) || stuck.join(' | ');
  });
  check('v99mf_63_three_scenarios_unlocked', 'Diplomatic Blitz, Coastal Supremacy and Renewable Energy Revolution: winnable with the standing and proposals a match produces, lost without them', () => {
    const ids = ['diplomatic_blitz', 'coastal_supremacy', 'renewable_energy_revolution'];
    const scenarios = ids.map(id => PRESET_GAME_SCENARIOS.find(s => s.id === id));
    if (scenarios.some(s => !s)) return 'a scenario id is missing';
    const modest = { standingPerActor: { player: { NSW: 10 } } };
    const won = scenarios.map(s => idealScenarioRun(s as GameScenario, modest).isVictory);
    const noStanding = scenarios.map(s => idealScenarioRun(s as GameScenario, { standingPerActor: { player: { NSW: 9 } } }).isVictory);
    const noProposals = idealScenarioRun(scenarios[2] as GameScenario, { ...modest, proposals: Array.from({ length: 10 }, (_, i) => ({ id: `p${i}`, status: 'pending' })) }).isVictory;
    const standingTargets = scenarios.flatMap(s => (s as GameScenario).objectives.filter(o => o.targetType === 'regionalStanding' || o.targetType === 'standing_threshold').map(o => o.targetValue));
    return (won.every(Boolean) && noStanding.every(v => v === false) && noProposals === false && standingTargets.length === 3 && standingTargets.every(t => t <= 10)) || json({ won, noStanding, noProposals, standingTargets });
  });
  check('v99mf_64_scenario_records', 'Scenario completions are remembered per device: count and best day, in a versioned record that survives a reload and ignores junk', () => {
    const store = createV99MemoryStorage();
    const first = recordScenarioCompletion(store, 'diplomatic_blitz', 14);
    const slower = recordScenarioCompletion(store, 'diplomatic_blitz', 20);
    const faster = recordScenarioCompletion(store, 'diplomatic_blitz', 9);
    const other = recordScenarioCompletion(createV99MemoryStorage({ ...store.data }), 'coastal_supremacy', 5);
    const reloaded = readScenarioRecords(createV99MemoryStorage({ ...store.data }));
    const junk = ['{bad', 'null', '[]', json({ version: 2, scenarios: { a: { completions: 1, bestDay: 2 } } }), json({ version: 1, scenarios: { a: { completions: 0, bestDay: 2 }, b: { completions: 'x' }, c: { completions: 2.9, bestDay: 4.2 } } })]
      .map(raw => json(readScenarioRecords(createV99MemoryStorage({ [SCENARIO_RECORD_STORAGE_KEY]: raw })).scenarios));
    const blocked = recordScenarioCompletion(null, 'x', 3);
    const pure = applyScenarioCompletion({ version: 1, scenarios: {} }, 'x', NaN);
    return (first.firstCompletion && !first.newBest && first.saved && first.entry.completions === 1 && first.entry.bestDay === 14 && !slower.firstCompletion && !slower.newBest && slower.entry.bestDay === 14 && slower.entry.completions === 2
      && faster.newBest && faster.entry.bestDay === 9 && faster.entry.completions === 3 && json(reloaded.scenarios) === json({ diplomatic_blitz: { completions: 3, bestDay: 9 } }) && other.firstCompletion
      && json(junk) === json(['{}', '{}', '{}', '{}', json({ c: { completions: 2, bestDay: 4 } })]) && !blocked.saved && blocked.firstCompletion && pure.entry.bestDay === 1 && Object.keys(store.data).length === 1
      && SCENARIO_RECORD_STORAGE_KEY === 'aussie-adventure.v99.scenario-records') || json({ first, slower, faster, junk });
  });
  check('v99mf_65_scenario_acknowledgement', 'The scenario end screen acknowledges a completion: first time, a new best, a repeat — and reminds a losing player of an earlier win', () => {
    const got = [describeScenarioRecord({ completions: 1, bestDay: 14 }, true, 14, { firstCompletion: true, newBest: false }), describeScenarioRecord({ completions: 3, bestDay: 9 }, true, 9, { firstCompletion: false, newBest: true }),
      describeScenarioRecord({ completions: 2, bestDay: 14 }, true, 20, { firstCompletion: false, newBest: false }), describeScenarioRecord({ completions: 2, bestDay: 14 }, false, 30, null), describeScenarioRecord(null, false, 30, null), describeScenarioRecord(null, true, 12, null)];
    return ((got[0] || '').startsWith('First completion!') && (got[1] || '').startsWith('New best: day 9') && got[2] === 'Completed 2 times on this device — best: day 14.' && (got[3] || '').includes('2 times before') && got[4] === null && got[5] === 'Completed on day 12.') || json(got);
  });
  check('v99mf_66_tutorial_finish_is_honest', 'The guided first match ends with a green "success" only when the goal was met; a missed goal says what was reached', () => {
    const missed = firstRunFinishNotice('deadline', { money: 1000, challengesWon: 0 }, '');
    const met = firstRunFinishNotice('goal_met', { money: 2400, challengesWon: 3 }, ' Teams line.');
    const skipped = firstRunFinishNotice('skipped', { money: 0, challengesWon: 0 }, ' ignored');
    return (missed.type === 'info' && missed.message.includes('not this time') && missed.message.includes('$1,000 of $2,000') && missed.message.includes('0 of 3 challenges') && !missed.message.includes('tutorial complete')
      && met.type === 'success' && met.message.includes('Goal met') && met.message.endsWith(' Teams line.') && skipped.type === 'info' && skipped.message.includes('skipped') && !skipped.message.includes('ignored')) || json({ missed, met, skipped });
  });
  check('v99mf_67_b2_helpers_leave_live_state_alone', 'None of the ending helpers draws from the live game, moves an id counter or reads the clock', () => {
    const before = liveDrawCounts(), master = globalRngRegistry.masterSeed, counters = json(globalDeterministicCounters);
    const a = json(debriefFor({ history: winHistory, completions: wins('player', 3) }));
    evaluateMercyRule(mercyDay({ playerValue: 9000 })); resolveMatchEndOutcome({ cause: 'mercy_player', winner: 'player', day: 3 }, metricWin, { ...endNames, solo: false }); finalDayNotice(29, 30);
    PRESET_GAME_SCENARIOS.forEach(s => idealScenarioRun(s)); applyScenarioCompletion({ version: 1, scenarios: {} }, 'x', 3); firstRunFinishNotice('deadline', { money: 1, challengesWon: 1 }, '');
    const b = json(debriefFor({ history: winHistory, completions: wins('player', 3) }));
    return (a === b && liveDrawCounts() === before && globalRngRegistry.masterSeed === master && json(globalDeterministicCounters) === counters) || 'the live registry, the counters or the report moved';
  });
  // Review follow-up
  check('v99mf_69_mercy_counts_a_broke_rival', 'On a money goal a rival that falls to $0 no longer stops the count (the announced match: $4,180 v $687, then $0 for days) — and the same holds against the player', () => {
    const cash = (over: Partial<MercyRuleInput>) => mercyDay({ currencyGoal: true, ...over });
    let tracker: MercyTracker = { player: 0, ai: 0 };
    const counts: number[] = []; const endings: Array<MercyRuleResult['ended']> = [];
    for (const [p, a] of [[4180, 687], [6180, 0], [7900, 0], [9100, 0], [10400, 0]] as Array<[number, number]>) { const r = evaluateMercyRule(cash({ playerValue: p, rivalValue: a, tracker })); tracker = r.tracker; counts.push(tracker.player); endings.push(r.ended); }
    const ended = endings[endings.length - 1];
    const old = evaluateMercyRule(mercyDay({ playerValue: 6180, rivalValue: 0, tracker: { player: 1, ai: 0 } }));
    const edge = [cash({ playerValue: 4, rivalValue: 0 }), cash({ playerValue: 5, rivalValue: 0 }), cash({ playerValue: 5, rivalValue: -300 }), cash({ playerValue: 0, rivalValue: 0 }), cash({ playerValue: -5, rivalValue: -900 })].map(i => evaluateMercyRule(i).tracker.player);
    const against = [cash({ playerValue: 0, rivalValue: 4 }), cash({ playerValue: 0, rivalValue: 1100 }), cash({ playerValue: -40, rivalValue: 5 })].map(i => evaluateMercyRule(i).tracker.ai);
    const bad: string[] = [];
    [1, 2, 50, 999, 1000, 4999, 5000, 5001, 25000].forEach(p => [1, 2, 50, 999, 1000, 4999, 5000, 5001, 25000].forEach(a => {
      const want = { player: p / a >= 5 ? 3 : 0, ai: a / p >= 5 ? 3 : 0 };
      if (json(evaluateMercyRule(cash({ playerValue: p, rivalValue: a, tracker: { player: 2, ai: 2 } })).tracker) !== json(want)) bad.push(`${p}/${a}`);
    }));
    // A count goal keeps the zero guard: one challenge against none on day 1 is not a rout.
    const countGoal = evaluateMercyRule(mercyDay({ playerValue: 6, rivalValue: 0 })).tracker.player;
    return (json(counts) === json([1, 2, 3, 4, 5]) && ended === 'player' && old.tracker.player === 0 && json(edge) === json([0, 1, 1, 0, 0]) && json(against) === json([0, 1, 1]) && bad.length === 0 && countGoal === 0)
      || json({ counts, ended, edge, against, bad: bad.slice(0, 4), countGoal });
  });
  check('v99mf_70_mercy_reset_is_said', 'A running mercy count that stops without ending the match says so once, in both directions; a count that grows, ends or never ran says nothing', () => {
    const day = (prev: MercyTracker, over: Partial<MercyRuleInput>) => { const r = evaluateMercyRule(mercyDay({ tracker: prev, ...over })); return mercyResetNotice(prev, r, endNames); };
    const mineStopped = day({ player: 2, ai: 0 }, { playerValue: 3000, rivalValue: 1000 });
    const theirsStopped = day({ player: 0, ai: 3 }, { playerValue: 1000, rivalValue: 3000 });
    const growing = day({ player: 2, ai: 0 }, { playerValue: 9000, rivalValue: 1000 });
    const ending = day({ player: 4, ai: 0 }, { playerValue: 9000, rivalValue: 1000 });
    const idle = day({ player: 0, ai: 0 }, {});
    const suspended = day({ player: 0, ai: 4 }, { selectedMode: 'single', playerValue: 1000, rivalValue: 1000 });
    const team = mercyResetNotice({ player: 1, ai: 0 }, { suspended: null, tracker: { player: 0, ai: 0 }, ended: null }, { ...endNames, rivalSide: 'Rose Team', teamMode: true });
    const regions = mercyResetNotice({ player: 0, ai: 1 }, { suspended: null, tracker: { player: 0, ai: 0 }, ended: null }, { ...endNames, regionsGoal: true });
    return (mineStopped !== null && mineStopped.type === 'info' && mineStopped.message === 'Mercy rule: your count is back to 0 — you no longer lead Scientist AI 5-to-1 on most money. The match plays on.'
      && theirsStopped !== null && theirsStopped.message === 'Mercy rule: the count against you is back to 0 — Scientist AI no longer leads you 5-to-1 on most money.'
      && growing === null && ending === null && idle === null && suspended === null
      && team !== null && team.message.includes('your team no longer leads Rose Team') && regions !== null && regions.message.includes('no longer holds a decisive majority of regions') && !regions.message.includes('5-to-1'))
      || json({ mineStopped, theirsStopped, growing, ending, idle, suspended, team, regions });
  });
  check('v99mf_71_mercy_header_names_the_rule', "The header's mercy warning describes the rule that is running: 5-to-1 on a ratio goal, a decisive majority on a regions goal", () => {
    const ratio = mercyHeaderWarning({ player: 0, ai: 2 }, 'game'), ratioExplicit = mercyHeaderWarning({ player: 0, ai: 2 }, 'game', false), regions = mercyHeaderWarning({ player: 0, ai: 2 }, 'game', true);
    return (ratio !== null && regions !== null && json(ratio) === json(ratioExplicit) && ratio.detail === 'The rival has led 5-to-1 for 2 days. Close the gap or the match ends in 3 more days.'
      && regions.detail === 'The rival has held a decisive majority of regions for 2 days. Close the gap or the match ends in 3 more days.' && regions.label === ratio.label
      && mercyHeaderWarning({ player: 0, ai: 2 }, 'end', true) === null) || json({ ratio, regions });
  });
  check('v99mf_72_grand_tour_is_scored_on_stamps', 'A Grand Tour result is worded in passport stamps — never "most controlled regions" or the money condition — on the hero and in the debrief', () => {
    const gt = matchMetricWording('grand_tour', 'regions', 'money');
    const ai = matchMetricWording('ai', 'regions', 'money'), plain = matchMetricWording('ai', 'money', 'money'), odd = matchMetricWording('ai', undefined, 'netWorth');
    const lost = debriefFor({ mode: 'grand_tour', outcome: { playerWon: false, reason: 'AI beat You on passport stamps (0 vs 1).', playerValue: 0, aiValue: 1, decidingMetric: 'regions' } });
    const level = debriefFor({ mode: 'grand_tour', outcome: { playerWon: true, reason: 'You beat AI on net worth (5000 vs 4000).', playerValue: 3, aiValue: 3, decidingMetric: 'regions' } });
    const regionsMatch = debriefFor({ mode: 'ai', outcome: { playerWon: true, reason: 'You led.', playerValue: 5, aiValue: 2, decidingMetric: 'regions' } });
    const lines = (r: DebriefAnalyticsReport) => (r.facts ? r.facts.lines : []).join(' ');
    return (json(gt) === json({ winLabel: 'Grand Tour', metricLabel: 'Passport stamps' }) && json(ai) === json({ winLabel: 'Most Money', metricLabel: 'Most Controlled Regions' }) && plain.metricLabel === 'Most Money' && odd.metricLabel === odd.winLabel
      && lines(lost).includes("Scientist AI won: 1 against your 0 on passport stamps.") && !lines(lost).toLowerCase().includes('controlled regions')
      && lines(level).includes('Passport stamps were level at 3 each; the tie-breakers gave it to you.') && lines(regionsMatch).includes('on most controlled regions.'))
      || json({ gt, ai, lost: lines(lost).slice(0, 200), level: lines(level).slice(0, 200) });
  });
  check('v99mf_73_watch_replay_means_this_match', 'Watch Replay is live only when THIS match was recorded; a replay of an earlier match is offered separately, under its own name', () => {
    const noop = () => undefined;
    const act = (o: Partial<Parameters<typeof endScreenActions>[0]>) => endScreenActions({ selectedMode: 'ai', hasReplay: false, recordingEnabled: false, campaignChapter: false, scenario: false, journalEnabled: true, ...o }); // W4A: with the journal on
    const stale = act({ earlierReplay: true }), fresh = act({ hasReplay: true, earlierReplay: true }), none = act({});
    const node = V99EndScreenActions({ actions: stale, onRematch: noop, onWatchReplay: noop, onRecordNext: noop, onOpenEarlierReplay: noop, layout: 'bar' });
    const noHandler = V99EndScreenActions({ actions: stale, onRematch: noop, onWatchReplay: noop, onRecordNext: noop, layout: 'bar' });
    const ready = V99EndScreenActions({ actions: fresh, onRematch: noop, onWatchReplay: noop, onRecordNext: noop, onOpenEarlierReplay: noop, layout: 'stack' });
    const ids = nodeTestIds(node);
    return (stale.replay === 'no_recording' && stale.openEarlier === true && stale.offerRecording && fresh.replay === 'ready' && fresh.openEarlier === false && none.openEarlier === false
      && json(ids) === json(['v99-rematch', 'v99-no-replay', 'v99-watch-replay:disabled', 'v99-record-next', 'v99-open-earlier-replay']) && nodeText(node).includes('This match was not recorded.') && nodeText(node).includes('earlier match')
      && !nodeTestIds(noHandler).includes('v99-open-earlier-replay') && json(nodeTestIds(ready)) === json(['v99-rematch', 'v99-watch-replay'])) || json({ stale, fresh, ids, ready: nodeTestIds(ready) });
  });
  check('v99mf_74_campaign_stores_days_played', 'A campaign chapter stores the days that were played, as the end screen counts them: 3 for a bankruptcy on day 3, 29 for a full 30-day chapter', () => {
    const summary = (day: number) => buildCampaignMatchSummary({ chapterIndex: 0, playerWon: false, playerValue: 10, aiValue: 20, metric: 'money', day, finalRegion: 'NSW', branch: { kind: 'none' } }).daysPlayed;
    const early = matchTurnsPlayed(readMatchEnd({ matchEnd: { cause: 'player_bankrupt', winner: 'opponent', day: 3 } }), 4, 30);
    const full = matchTurnsPlayed(readMatchEnd({ matchEnd: { cause: 'day_limit', winner: null, day: 29 } }), 30, 30);
    const legacy = matchTurnsPlayed(readMatchEnd({}), 30, 30);
    return (early === 3 && full === 29 && summary(early) === 3 && summary(full) === 29 && legacy >= 29 && legacy <= 30 && matchLengthInDays(10) === 9 && matchLengthInDays(30) === 29) || json({ early, full, legacy });
  });

  // ---- Package W4B1 (leftovers 8 and 15) ------------------------------------------------------------------------------
  check('v99mf_x02_approvals_only_for_the_players_team', "In a team mode the player is asked to approve only the AI on the player's own team — never the rival team's; outside team modes the gate is as it was", () => {
    const got = [approvalIsAskedOfThePlayer(true, TEAM_PLAYER_ID), approvalIsAskedOfThePlayer(true, TEAM_OPPONENT_ID), approvalIsAskedOfThePlayer(true, undefined), approvalIsAskedOfThePlayer(true, null), approvalIsAskedOfThePlayer(false, TEAM_OPPONENT_ID), approvalIsAskedOfThePlayer(false, undefined)];
    return got.join() === 'true,false,false,false,true,true' || got.join();
  });
  check('v99mf_x03_load_preview_counts_wins', 'The Load Save preview says how many challenges were won, with the different ones in brackets — the figures of the end screen, not the number of different challenges called "wins"', () => {
    const wins = (id: string, n: number) => Array.from({ length: n }, (_, i) => ({ id: `c_${id}_${i}`, playerId: id, challengeName: `Challenge ${i % 3}`, region: 'QLD', turn: i + 1, timestamp: 0 }));
    const player = { id: 'player', challengesCompleted: ['A', 'B', 'C'], challengeMastery: { A: {}, B: {}, C: {} } };
    const got = [
      savePreviewChallengeLine({ gameState: { challengeCompletions: [...wins('player', 6), ...wins('ai', 4)] }, player }),
      savePreviewChallengeLine({ gameState: {}, player }),                                   // a save from before the log: the completed list
      savePreviewChallengeLine({ gameState: { challengeCompletions: wins('ai', 4) }, player: { id: 'player', challengesCompleted: [] } }),
      savePreviewChallengeLine(null)
    ];
    const rival = challengeStatRow(challengeStatFigures({ challengeCompletions: [...wins('player', 6), ...wins('ai', 4)] }, { id: 'ai', challengesCompleted: ['A', 'B'], challengeMastery: { A: {}, B: {} } }, ['ai']), null, '').value;
    return (json(got) === json(['Challenges Won: 6 (3 different)', 'Challenges Won: 3', 'Challenges Won: 0', 'Challenges Won: 0']) && rival === '4 (2 different)') || json({ got, rival });
  });
  runV99RivalTurnChecks(check);   // Track R (the rival's turn): ids v99mf_r…
  runV99RivalDisciplineChecks(check);   // Track R, package R2 (a rival that does not defeat itself): ids v99mf_r30…
  // ---- W4A (final review) ----------------------------------------------------------------------------------------------
  check('v99mf_z01_end_screen_without_the_journal', 'f2-03: with the Match Journal off the end screen has no Rematch and no "Record my next match" (Watch Replay stays honest); on = both', () => {
    const base = { selectedMode: 'ai', hasReplay: false, recordingEnabled: false, campaignChapter: false, scenario: false };
    const off = endScreenActions(base), on = endScreenActions({ ...base, journalEnabled: true }), offRecording = endScreenActions({ ...base, recordingEnabled: true }), offReady = endScreenActions({ ...base, hasReplay: true });
    const noop = () => undefined;
    const offIds = nodeTestIds(V99EndScreenActions({ actions: off, onRematch: noop, onWatchReplay: noop, onRecordNext: noop, layout: 'bar' }));
    const onIds = nodeTestIds(V99EndScreenActions({ actions: on, onRematch: noop, onWatchReplay: noop, onRecordNext: noop, layout: 'bar' }));
    const recIds = nodeTestIds(V99EndScreenActions({ actions: offRecording, onRematch: noop, onWatchReplay: noop, onRecordNext: noop, layout: 'bar' }));
    return (!off.rematch && !off.offerRecording && off.replay === 'no_recording' && off.plainReplayNote === true && on.rematch && on.offerRecording && offReady.replay === 'ready' && !offReady.rematch
      && !offIds.includes('v99-rematch') && !offIds.includes('v99-record-next') && !offIds.includes('v99-recording-on') && offIds.includes('v99-watch-replay:disabled') && offIds.includes('v99-no-replay')
      && onIds.includes('v99-rematch') && onIds.includes('v99-record-next') && recIds.includes('v99-recording-on') && !recIds.includes('v99-rematch')) || json({ off, on, offIds, onIds, recIds });
  });
  check('v99mf_z02_old_save_keeps_the_v98_rival_on_a_failed_move', 'F4-01: without a match seed the chooser gets no hooks and the retry guard blocks nothing (V9.8 proposes a failed move once more); with a seed both apply', () => {
    const guard = createRivalRetryGuard();
    const deposit = { type: 'region_deposit', data: { region: 'NSW', amount: 200 } };
    guard.note(deposit, false);
    const seedless = { day: 13 }, seeded = { day: 13, matchSeed: 2053342 };
    const s = DEFAULT_GAME_SETTINGS;
    const oldHooks = rivalLiveHooksFor({ options: { isRejected: () => true }, aiState: {}, gameState: seedless, playerState: {}, settings: s, difficultyKey: 'medium' });
    const newHooks = rivalLiveHooksFor({ options: { isRejected: () => true }, aiState: {}, gameState: seeded, playerState: {}, settings: s, difficultyKey: 'medium' });
    return (guard.blocks(deposit) && rivalRetryBlocks(guard, seedless, deposit) === false && rivalRetryBlocks(guard, seeded, deposit) === true && oldHooks === undefined
      && newHooks !== undefined && typeof newHooks.isRejected === 'function' && rivalDisciplineActive(seedless) === false) || json({ old: oldHooks === undefined, fresh: newHooks !== undefined });
  });
  check('v99mf_z03_rematch_gets_a_new_seed', 'F4-04: a match whose derived seed would repeat the match just played takes the next serial; any other seed is left alone', () => {
    const random = { ...DEFAULT_GAME_SETTINGS, worldRngMode: 'random' as const };
    const s1 = deriveMatchSeed(1337, 1), s2 = deriveMatchSeed(1337, 2);
    const store = createV99MemoryStorage();
    const again = planMatchSeed({ settings: random, storage: store, sessionSerial: 0, avoidSeed: s1 });
    const free = planMatchSeed({ settings: random, storage: createV99MemoryStorage(), sessionSerial: 0, avoidSeed: 12345 });
    const none = planMatchSeed({ settings: random, storage: createV99MemoryStorage(), sessionSerial: 0 });
    const explicit = planMatchSeed({ settings: random, storage: createV99MemoryStorage(), sessionSerial: 0, explicitSeed: s1, avoidSeed: s1 });
    return (again.seed === s2 && again.serial === 2 && readMatchSerial(store) === 2 && free.seed === s1 && free.serial === 1 && none.seed === s1 && explicit.seed === s1 && explicit.source === 'explicit'
      && matchSerialAvoidingSeed(random, 1, s1) === 2 && matchSerialAvoidingSeed(random, 1, null) === 1) || json({ again, free, none, explicit });
  });
  check('v99mf_z04_tutorial_finish_notice_is_recognised', 'f1-02: all three closing sentences of the guided match are recognised (they stay on screen until dismissed); the welcome and unlock notices are not', () => {
    const three = (['goal_met', 'deadline', 'skipped'] as FirstRunOutcome[]).map(o => firstRunFinishNotice(o, { money: 1000, challengesWon: 0 }, ' Teams line.').message);
    const others = ['🎓 Welcome! Your first match: Earn $2,000', '🆕 Trade unlocked — sell what you carry', 'Day 7 is done', ''];
    return (three.every(m => isFirstRunFinishNotice(m)) && others.every(m => !isFirstRunFinishNotice(m)) && !isFirstRunFinishNotice(null)) || json(three);
  });
  check('v99mf_z05_survival_scenarios_can_be_won', 'f3-02: every scenario with a "survive N days" objective is launched with enough days, whatever game length is chosen; the others keep the chosen length', () => {
    const lengths = [10, 15, 30, 100];
    const unreachable: string[] = [];
    PRESET_GAME_SCENARIOS.forEach(s => lengths.forEach(chosen => {
      const forced = (s.forcedSettings || {}) as { totalDays?: unknown };
      const total = scenarioTotalDays(s, forced.totalDays ?? chosen);
      const target = scenarioLongestDayTarget(s);
      if (target > 0 && matchLengthInDays(total) < target) unreachable.push(`${s.id}@${chosen}: ${matchLengthInDays(total)} < ${target}`);
      if (target === 0 && total !== Number(forced.totalDays ?? chosen)) unreachable.push(`${s.id}@${chosen}: length changed to ${total}`);
    }));
    const siege = PRESET_GAME_SCENARIOS.find(s => s.id === 'outback_siege');
    return (unreachable.length === 0 && siege !== undefined && scenarioLongestDayTarget(siege) === 15 && scenarioTotalDays(siege, 10) === 16 && scenarioTotalDays(siege, 30) === 30
      && scenarioTotalDays({ objectives: [] }, 10) === 10 && scenarioTotalDays(null, 'x') === Number(DEFAULT_GAME_SETTINGS.totalDays)) || json(unreachable);
  });
  check('v99mf_z06_swing_and_decided_by_wording', 'f1-07: a day the rival gained is told as the rival gaining (not "you lost" beside "yours +$0"), and the hero prints one label once', () => {
    const lost = describeSwing({ amount: -1800, playerDelta: 0, rivalDelta: 1800, rivalSide: 'Scientist AI', watched: null, teamMode: false });
    const won = describeSwing({ amount: 900, playerDelta: 1200, rivalDelta: 300, rivalSide: 'Scientist AI', watched: null, teamMode: false });
    const team = describeSwing({ amount: -500, playerDelta: -200, rivalDelta: 300, rivalSide: 'Rose Team', watched: null, teamMode: true });
    const seen = describeSwing({ amount: 500, playerDelta: 700, rivalDelta: 200, rivalSide: 'Rose Team', watched: 'Gold Team', teamMode: true });
    return (lost === 'Scientist AI gained $1,800 on you in net worth (you +$0, them +$1,800).' && won === 'You gained $900 on Scientist AI in net worth (you +$1,200, them +$300).'
      && team === 'Rose Team gained $500 on your team in net worth (your team -$200, them +$300).' && seen === 'Gold Team gained $500 on Rose Team in net worth (Gold Team +$700, Rose Team +$200).'
      && describeDecidedBy('Most Money', 'Most Money') === 'Match decided by Most Money' && describeDecidedBy('Most Money', 'Net Worth') === 'Most Money · decided by Net Worth') || json({ lost, won, team, seen });
  });
  return results;
}


/** Track R's part of suite v99mf (called from runV99MatchFlowSelfTests). */
function runV99RivalTurnChecks(check: (id: string, name: string, fn: () => true | string) => void): void {
  const json = (v: unknown) => JSON.stringify(v);
  const profiles = [AI_DIFFICULTY_PROFILES.easy, AI_DIFFICULTY_PROFILES.medium, AI_DIFFICULTY_PROFILES.hard, AI_DIFFICULTY_PROFILES.expert];
  type Candidate = AIAction & { score: number };

  // ---- R1: pace ------------------------------------------------------------------------------------------------------------
  check('v99mf_r01_normal_is_v98_timing', "At 'normal' every wait of the rival's turn is the V9.8 timer and nothing else: 1000 ms before it starts, the drawn thinking time, 800 ms after an action, 700 ms before the hand-back", () => {
    const plans = [rivalTurnWaitPlan('schedule', RIVAL_TURN_BASE_WAIT_MS.schedule, 'normal'), rivalTurnWaitPlan('think', 1234.5, 'normal'), rivalTurnWaitPlan('settle', RIVAL_TURN_BASE_WAIT_MS.settle, 'normal'), rivalTurnWaitPlan('finalize', RIVAL_TURN_BASE_WAIT_MS.finalize, 'normal')];
    return (json(plans) === json([{ sleepMs: 1000, settle: false }, { sleepMs: 1234.5, settle: false }, { sleepMs: 800, settle: false }, { sleepMs: 700, settle: false }])
      && DEFAULT_RIVAL_TURN_PACE === 'normal' && createDefaultGameSettings().rivalTurnPace === 'normal') || json(plans);
  });
  check('v99mf_r02_faster_paces', "'fast' sleeps 35% of each wait and 'instant' does not sleep; both then wait for the match to settle (except before the turn starts); neither is ever longer than 'normal'", () => {
    const kinds: RivalTurnWaitKind[] = ['schedule', 'think', 'settle', 'finalize'];
    const bases = [0, 1, 500, 700, 800, 1000, 1499.6, 2500];
    const bad: string[] = [];
    kinds.forEach(kind => bases.forEach(base => {
      const normal = rivalTurnWaitPlan(kind, base, 'normal'), fast = rivalTurnWaitPlan(kind, base, 'fast'), instant = rivalTurnWaitPlan(kind, base, 'instant');
      if (fast.sleepMs !== Math.round(base * 0.35) || fast.sleepMs > normal.sleepMs || instant.sleepMs !== 0) bad.push(`${kind}/${base}: sleep`);
      if (fast.settle !== (kind !== 'schedule') || instant.settle !== (kind !== 'schedule') || normal.settle) bad.push(`${kind}/${base}: settle`);
    }));
    const junk = [NaN, -5, Infinity].map(b => rivalTurnWaitPlan('settle', b, 'fast').sleepMs);
    return (bad.length === 0 && json(junk) === json([0, 0, 0]) && RIVAL_TURN_FAST_FACTOR === 0.35) || json({ bad: bad.slice(0, 4), junk });
  });
  check('v99mf_r03_think_draw_at_every_pace', "The thinking time is V9.8's expression with its one draw, and a three-decision turn draws the same numbers at every pace (the pace only scales the wait)", () => {
    const expression = profiles.every(p => [0, 0.25, 0.999].every(d => rivalThinkTimeMs(p, () => d) === p.thinkingTimeMin + d * (p.thinkingTimeMax - p.thinkingTimeMin)));
    const turn = (pace: RivalTurnPace) => {
      const registry = new GameplayRngRegistry(4242);
      let draws = 0;
      const waits = [0, 1, 2].map(() => rivalTurnWaitPlan('think', rivalThinkTimeMs(AI_DIFFICULTY_PROFILES.medium, () => { draws += 1; return registry.draw('AIReasoning'); }), pace).sleepMs);
      return { draws, next: registry.draw('AIReasoning'), waits };
    };
    const normal = turn('normal'), fast = turn('fast'), instant = turn('instant');
    return (expression && normal.draws === 3 && fast.draws === 3 && instant.draws === 3 && normal.next === fast.next && normal.next === instant.next
      && normal.waits.every(w => w >= 800 && w <= 1500) && fast.waits.every((w, i) => w === Math.round(normal.waits[i] * 0.35)) && instant.waits.every(w => w === 0)) || json({ expression, normal, fast, instant });
  });
  check('v99mf_r04_settle_needs_two_still_checks', 'The match counts as settled only after two checks in a row with no new render and no pending effect; a render in between starts the count again', () => {
    const run = (probes: RivalSettleProbe[]) => {
      let state = createRivalSettleState(probes[0]);
      const done: Array<string | null> = [];
      probes.slice(1).forEach((probe, i) => { const step = rivalSettleStep(state, probe, (i + 1) * 16); state = step.state; done.push(step.done); });
      return done;
    };
    const still = run([{ renders: 5, flushed: 5 }, { renders: 5, flushed: 5 }, { renders: 5, flushed: 5 }]);
    const interrupted = run([{ renders: 5, flushed: 5 }, { renders: 5, flushed: 5 }, { renders: 6, flushed: 6 }, { renders: 6, flushed: 6 }, { renders: 6, flushed: 6 }]);
    const effectsPending = run([{ renders: 5, flushed: 4 }, { renders: 5, flushed: 4 }, { renders: 5, flushed: 4 }, { renders: 5, flushed: 5 }, { renders: 5, flushed: 5 }]);
    return (json(still) === json([null, 'quiet']) && json(interrupted) === json([null, null, null, 'quiet']) && json(effectsPending) === json([null, null, null, 'quiet'])
      && RIVAL_SETTLE_LIMITS.QUIET_CHECKS === 2) || json({ still, interrupted, effectsPending });
  });
  check('v99mf_r05_settle_waits_out_a_chain', 'A chain "action → render → effect → dispatch → render" is waited out to its end, however slow each render is; an endless re-render is cut off', () => {
    // One probe per check. The chain: render 11 commits, its effects run (and dispatch), render 12 commits, its effects run.
    // The check that falls between "effects ran" and "next render" (the 2nd) looks still on its own — that is why two in a row are needed.
    const chain: RivalSettleProbe[] = [{ renders: 10, flushed: 10 }, { renders: 11, flushed: 10 }, { renders: 11, flushed: 11 }, { renders: 12, flushed: 11 }, { renders: 12, flushed: 12 }, { renders: 12, flushed: 12 }, { renders: 12, flushed: 12 }];
    let state = createRivalSettleState(chain[0]);
    let doneAt = -1;
    chain.slice(1).forEach((probe, i) => { if (doneAt >= 0) return; const step = rivalSettleStep(state, probe, (i + 1) * 900); state = step.state; if (step.done === 'quiet') doneAt = i + 1; });
    let endless = createRivalSettleState({ renders: 0, flushed: 0 });
    let cutAt = -1;
    for (let i = 1; i <= 40 && cutAt < 0; i++) { const step = rivalSettleStep(endless, { renders: i, flushed: i }, i * 16); endless = step.state; if (step.done) cutAt = step.done === 'cap' ? i : -2; }
    const slow = rivalSettleStep(createRivalSettleState({ renders: 3, flushed: 3 }), { renders: 4, flushed: 3 }, RIVAL_SETTLE_LIMITS.CAP_MS).done;
    return (doneAt === 5 && cutAt === RIVAL_SETTLE_LIMITS.MAX_RENDERS && slow === 'cap') || json({ doneAt, cutAt, slow });
  });
  check('v99mf_r06_sleeper', 'A sleep ends when its timer fires, or at once when the player picks a faster pace — and then its timer is cancelled', () => {
    const timers = new Map<number, () => void>();
    let nextHandle = 0;
    const cleared: number[] = [];
    const sleeper = createRivalTurnSleeper({ set: fn => { nextHandle += 1; timers.set(nextHandle, fn); return nextHandle; }, clear: handle => { cleared.push(Number(handle)); timers.delete(Number(handle)); } });
    void sleeper.sleep(800); void sleeper.sleep(1500); void sleeper.sleep(700);
    const pendingBefore = sleeper.pending();
    timers.get(1)?.(); timers.delete(1);   // the first timer fires on its own
    const afterFire = sleeper.pending();
    const woken = sleeper.wake();
    return (pendingBefore === 3 && afterFire === 2 && woken === 2 && sleeper.pending() === 0 && json(cleared) === json([2, 3]) && timers.size === 0 && sleeper.wake() === 0) || json({ pendingBefore, afterFire, woken, cleared });
  });
  check('v99mf_r07_wait_first_step', "A wait starts the way its pace says: 'normal' sets one timer and does not look at the screen; 'instant' sets no timer and waits for the match to settle; before the turn starts nothing waits to settle", () => {
    const probe = (kind: RivalTurnWaitKind, base: number, pace: RivalTurnPace) => {
      const calls: string[] = [];
      const never = new Promise<void>(() => undefined);
      void rivalTurnWait(kind, base, { pace: () => pace, sleep: ms => { calls.push(`sleep ${ms}`); return never; }, settle: () => { calls.push('settle'); return never; } });
      return calls.join(',');
    };
    const got = [probe('settle', 800, 'normal'), probe('settle', 800, 'fast'), probe('settle', 800, 'instant'), probe('think', 1000, 'instant'), probe('finalize', 700, 'instant'), probe('schedule', 1000, 'instant'), probe('schedule', 1000, 'normal')];
    return json(got) === json(['sleep 800', 'sleep 280', 'settle', 'settle', 'settle', '', 'sleep 1000']) || json(got);
  });
  check('v99mf_r07c_normal_never_settles', "After its sleep a 'normal' wait is over — it never goes on to wait for the screen (V9.8 timing exactly); 'fast' and 'instant' do, and so does a wait whose pace was raised while it slept; nothing settles before the turn starts", () => {
    const kinds: RivalTurnWaitKind[] = ['think', 'settle', 'finalize'];
    const after = (kind: RivalTurnWaitKind, planned: RivalTurnPace, now: RivalTurnPace) => rivalWaitSettlesAfterSleep(kind, rivalTurnWaitPlan(kind, 800, planned), now);
    const normalStays = kinds.every(kind => !after(kind, 'normal', 'normal'));
    const fasterSettle = kinds.every(kind => after(kind, 'fast', 'fast') && after(kind, 'instant', 'instant') && after(kind, 'fast', 'normal'));
    const raised = kinds.every(kind => after(kind, 'normal', 'fast') && after(kind, 'normal', 'instant'));
    const schedule = RIVAL_TURN_PACES.every(planned => RIVAL_TURN_PACES.every(now => !after('schedule', planned, now)));
    return (normalStays && fasterSettle && raised && schedule) || json({ normalStays, fasterSettle, raised, schedule });
  });
  check('v99mf_r07b_background_tab','A background tab is recognised (its timers are throttled, so the settle check does not use one there); a visible page and a missing document are not hidden', () => {
    const canHop = typeof MessageChannel !== 'undefined';
    return (rivalTurnPageHidden({ visibilityState: 'hidden' }) && !rivalTurnPageHidden({ visibilityState: 'visible' }) && !rivalTurnPageHidden({}) && !rivalTurnPageHidden(null)
      && rivalSettleTickSkipsTimer(true, 0) === canHop && rivalSettleTickSkipsTimer(true, RIVAL_SETTLE_LIMITS.HIDDEN_FAST_CHECKS - 1) === canHop
      && !rivalSettleTickSkipsTimer(true, RIVAL_SETTLE_LIMITS.HIDDEN_FAST_CHECKS) && !rivalSettleTickSkipsTimer(false, 0)) || 'wrong';
  });
  check('v99mf_r08_pace_change_wakes', 'Only a change to a faster pace cuts the waits that are running', () => {
    const wakes = RIVAL_TURN_PACES.flatMap(from => RIVAL_TURN_PACES.filter(to => rivalPaceChangeWakesSleeps(from, to)).map(to => `${from}>${to}`));
    return json(wakes) === json(['normal>fast', 'normal>instant', 'fast>instant']) || json(wakes);
  });
  check('v99mf_r09_pace_is_a_profile_setting', 'The pace is a profile preference: never stored in a save, kept between visits, and anything unknown reads as Normal', () => {
    const save: SaveGameData = JSON.parse(json(createV95SaveFixture()));
    (save.gameSettings as unknown as Record<string, unknown>).rivalTurnPace = 'instant';
    const restored = validateSaveDataCore(save).gameSettings as unknown as Record<string, unknown>;
    return (V95_PROFILE_SCOPED_SETTING_KEYS.includes('rivalTurnPace') && V99_PERSISTED_PROFILE_SETTING_KEYS.includes('rivalTurnPace') && !('rivalTurnPace' in restored)
      && sanitizeGameSettings({ rivalTurnPace: 'turbo' }).rivalTurnPace === 'normal' && sanitizeGameSettings({}).rivalTurnPace === 'normal' && sanitizeGameSettings({ rivalTurnPace: 'instant' }).rivalTurnPace === 'instant')
      || json({ inSave: 'rivalTurnPace' in restored });
  });

  // ---- R1: the pace control --------------------------------------------------------------------------------------------------
  check('v99mf_r10_control_where', "The speed control is drawn with the turn pill while the solo rival plays, stays on the player's turn once a pace other than Normal is chosen, and is never on the status-only copy or in team modes", () => {
    const shown = (soloRival: boolean, isPlayerTurn: boolean, overBoard: boolean, pace: RivalTurnPace) => rivalPaceControlShown({ soloRival, isPlayerTurn, overBoard, pace });
    return (shown(true, false, false, 'normal') && shown(true, false, false, 'instant') && !shown(true, true, false, 'normal') && shown(true, true, false, 'fast') && shown(true, true, false, 'instant')
      && !shown(true, false, true, 'normal') && !shown(true, true, true, 'instant') && !shown(false, false, false, 'instant') && !shown(false, true, false, 'fast')) || 'wrong placement rule';
  });
  check('v99mf_r10b_control_in_scenario_mode', "Scenario Mode has no turn pill, so the docked turn row carries the speed control on its own: during the scenario rival's turn, and on the player's turn once another pace than Normal is chosen — never floating, never in Single Player", () => {
    const alone = (docked: boolean, soloRival: boolean, isPlayerTurn: boolean, pace: RivalTurnPace, overBoard = false) => rivalPaceControlAloneShown({ docked, overBoard, soloRival, isPlayerTurn, pace });
    const scenarioRival = isSoloRivalModeSelection('scenario') && !isTeamModeSelection('scenario');
    return (scenarioRival && !isSoloRivalModeSelection('single')
      && alone(true, scenarioRival, false, 'normal') && alone(true, scenarioRival, false, 'instant') && alone(true, scenarioRival, true, 'fast') && !alone(true, scenarioRival, true, 'normal')
      && !alone(false, scenarioRival, false, 'instant') && !alone(true, scenarioRival, false, 'instant', true) && !alone(true, isSoloRivalModeSelection('single'), false, 'instant')) || 'wrong placement rule';
  });
  check('v99mf_r11_control_markup','The control offers Normal / Fast / Instant, marks the current one, and reports only a change', () => {
    const picked: string[] = [];
    const node = V99RivalPaceControl({ pace: 'fast', onChange: pace => picked.push(pace), activeClassName: 'on', idleClassName: 'off', frameClassName: 'frame' });
    const caption = (n: unknown) => { const kids = (n as { props?: { children?: unknown } } | null)?.props?.children; const first = Array.isArray(kids) ? kids[0] : null; return String((first as { props?: { children?: unknown } } | null)?.props?.children); };
    const compactCaption = caption(V99RivalPaceControl({ pace: 'fast', onChange: () => undefined, activeClassName: 'on', idleClassName: 'off', frameClassName: 'frame', compact: true }));
    const root = node as { props?: { children?: unknown; role?: string; 'data-testid'?: string; 'data-pace'?: string; className?: string } } | null;
    const flat = (children: unknown): unknown[] => (Array.isArray(children) ? children.flatMap(flat) : [children]);
    type ButtonNode = { type?: unknown; props: { 'data-testid'?: string; 'aria-pressed'?: boolean; 'aria-label'?: string; className?: string; children?: unknown; onClick?: () => void } };
    const buttons = flat(root?.props?.children).filter((c): c is ButtonNode => Boolean(c) && typeof c === 'object' && (c as { type?: unknown }).type === 'button');
    buttons.forEach(b => b.props.onClick?.());
    const view = buttons.map(b => `${b.props['data-testid']}:${b.props['aria-pressed']}:${String(b.props.className).includes(' on') ? 'on' : 'off'}:${String(b.props.children)}`);
    return (root?.props?.role === 'group' && root?.props?.['data-testid'] === 'v99-rival-pace' && root?.props?.['data-pace'] === 'fast' && String(root?.props?.className).includes('pointer-events-auto')
      && json(view) === json(['v99-rival-pace-normal:false:off:Normal', 'v99-rival-pace-fast:true:on:✓ Fast', 'v99-rival-pace-instant:false:off:Instant'])
      && json(picked) === json(['normal', 'instant']) && buttons.every(b => String(b.props['aria-label']).startsWith(RIVAL_PACE_CONTROL_LABEL))
      && caption(node) === '⏩ Rival speed' && compactCaption === '⏩ Rival') || json({ view, picked, caption: caption(node), compactCaption });
  });
  check('v99mf_r12_instant_is_steady', "At 'instant' the pill keeps one status line and the floating copy is left out; at 'normal' and 'fast' every step is shown as before", () => {
    return (rivalTurnStatusLine('instant', 'Attempt Surf at Gold Coast') === RIVAL_INSTANT_STATUS && rivalTurnStatusLine('instant', null) === null
      && rivalTurnStatusLine('normal', 'Thinking...') === 'Thinking...' && rivalTurnStatusLine('fast', 'Ending turn...') === 'Ending turn...'
      && rivalTurnStepsShown('normal') && rivalTurnStepsShown('fast') && !rivalTurnStepsShown('instant')
      && rivalPillCopySuppressed('instant', true) && !rivalPillCopySuppressed('instant', false) && !rivalPillCopySuppressed('normal', true) && !rivalPillCopySuppressed('fast', true)) || 'wrong';
  });

  // ---- R1: the turn always comes back -----------------------------------------------------------------------------------------
  check('v99mf_r13_guarded_steps', 'Every step runs, in order, whatever the earlier ones did; the failed ones are reported — even when reporting itself throws', () => {
    const ran: string[] = [];
    const reported: string[] = [];
    const failed = runGuardedSteps([
      { id: 'a', run: () => { ran.push('a'); } },
      { id: 'b', run: () => { ran.push('b'); throw new Error('boom'); } },
      { id: 'c', run: () => { ran.push('c'); } },
      { id: 'd', run: () => { ran.push('d'); throw new Error('again'); } },
      { id: 'e', run: () => { ran.push('e'); } }
    ], (id) => { reported.push(id); throw new Error('reporter failed'); });
    return (json(ran) === json(['a', 'b', 'c', 'd', 'e']) && json(failed) === json(['b', 'd']) && json(reported) === json(['b', 'd']) && runGuardedSteps([]).length === 0) || json({ ran, failed, reported });
  });
  /**
   * The rival's end of turn as the game runs it: the SHIPPED step lists (buildRivalEndOfTurnSteps, then
   * buildRivalHandBackSteps — what finalizeSoloAiTurn and v99HandBackSoloAiTurn pass to runGuardedSteps), with the real
   * reducers and the real claim registry behind the callbacks. `throwAt` makes one callback throw; `mode` 'normal' is
   * the ordinary end, 'forced' a recovery's hand-back alone, 'normal+forced' a recovery arriving after the ordinary end
   * already tried the day.
   */
  const endOfTurnModel = (throwAt: string | null, mode: 'normal' | 'forced' | 'normal+forced' = 'normal') => {
    let gs = gameStateReducer({ ...JSON.parse(JSON.stringify(initialGameState)), selectedMode: 'ai', gameMode: 'game', currentTurn: 'ai', currentActorId: 'ai', turnCounter: 4, day: 2, isAiThinking: true }, { type: 'SET_AI_THINKING', payload: true });
    let player = playerReducer({ ...JSON.parse(JSON.stringify(initialPlayerState)), actionsUsedThisTurn: 3 }, { type: 'MERGE_STATE', payload: {} });
    const claims = createSoloAiClaimRegistry();
    const key = computeSoloAiTurnKey(gs, 1);
    claimSoloAiTurn(claims, key);
    const rt = createSoloAiTurnRuntime(key, 3, 0);
    soloAiBeginFinalize(rt, 'budget_exhausted', 0);
    const ran: string[] = [];
    const step = (id: string, run?: () => void) => () => { ran.push(id); if (throwAt === id) throw new Error(`injected ${id}`); run?.(); };
    let dayTried = false;
    const day: RivalDayCloser = { tried: () => dayTried, mark: () => { dayTried = true; }, advance: step(RIVAL_TURN_STEP_ADVANCE_DAY, () => { gs = gameStateReducer(gs, { type: 'NEXT_DAY' }); }) };
    const thinkingOff = step('ai_thinking_off', () => { gs = gameStateReducer(gs, { type: 'SET_AI_THINKING', payload: false }); });
    const handBack = (forced: boolean) => runGuardedSteps(buildRivalHandBackSteps({
      thinkingOff, day,
      resetPlayerActions: step('reset_player_actions', () => { player = playerReducer(player, { type: 'RESET_ACTIONS' }); }),
      turnToPlayer: step('turn_to_player', () => { gs = gameStateReducer(gs, { type: 'SET_TURN', payload: 'player' }); }),
      clearAction: step('clear_ai_action'),
      releaseClaim: step('release_claim', () => finishSoloAiTurnClaim(claims, key)),
      idle: step('idle', () => { rt.phase = 'finished'; })
    }, { forced }));
    const failed: string[] = [];
    if (mode !== 'forced') {
      failed.push(...runGuardedSteps(buildRivalEndOfTurnSteps({ notify: step('end_notification'), ledger: step('ledger'), turnTransition: step('turn_transition'), thinkingOff, day })));
      failed.push(...handBack(false));
    }
    if (mode !== 'normal') failed.push(...handBack(true));
    return { gs, player, claims, key, rt, failed, ran };
  };
  check('v99mf_r14_turn_always_comes_back', "Whichever end-of-turn step throws — the notification, the ledger, the turn transition, the day advance — the player gets the turn back with fresh actions and the rival's claim is closed", () => {
    const steps = [null, 'end_notification', 'ledger', 'turn_transition', 'ai_thinking_off', RIVAL_TURN_STEP_ADVANCE_DAY, 'clear_ai_action'];
    const bad = steps.filter(step => {
      const m = endOfTurnModel(step);
      const handedBack = m.gs.currentTurn === 'player' && Number(m.player.actionsUsedThisTurn) === 0 && m.claims.active === null && m.claims.finished.includes(m.key) && m.rt.phase === 'finished';
      const reported = step === null ? m.failed.length === 0 : json(m.failed) === json([step]);
      const dayOk = step === RIVAL_TURN_STEP_ADVANCE_DAY ? Number(m.gs.day) === 2 : Number(m.gs.day) === 3;   // the day closes exactly once, or (when that is what failed) not at all
      return !(handedBack && reported && dayOk);
    });
    return bad.length === 0 || `not handed back when this step throws: ${json(bad)}`;
  });
  check('v99mf_r15_recovered_turn_gets_a_new_key', "After a hand-back whose day could not advance, the rival's next turn is still a new turn: it can be claimed, and the old one can not be played twice", () => {
    const m = endOfTurnModel(RIVAL_TURN_STEP_ADVANCE_DAY);
    const nextRivalTurn = gameStateReducer(m.gs, { type: 'SET_TURN', payload: 'ai' });
    const nextKey = computeSoloAiTurnKey(nextRivalTurn, 1);
    return (Number(nextRivalTurn.day) === 2 && nextKey !== m.key && !claimSoloAiTurn(m.claims, m.key) && claimSoloAiTurn(m.claims, nextKey)) || json({ key: m.key, nextKey });
  });
  check('v99mf_r15b_no_second_ending', 'A turn that a recovery already handed back is not ended a second time; a turn that is merely claimed, or was released for a retry, still is', () => {
    const reg = createSoloAiClaimRegistry();
    claimSoloAiTurn(reg, 'a'); claimSoloAiTurn(reg, 'b');
    const claimed = rivalTurnAlreadyHandedBack(reg, 'b');
    releaseSoloAiTurnAfterFatal(reg, 'b');
    const released = rivalTurnAlreadyHandedBack(reg, 'b');
    finishSoloAiTurnClaim(reg, 'b');
    return (!claimed && !released && rivalTurnAlreadyHandedBack(reg, 'b') && !rivalTurnAlreadyHandedBack(reg, 'a') && !rivalTurnAlreadyHandedBack(reg, 'never-seen')) || json(reg);
  });
  check('v99mf_r15c_shipped_step_order', "The end of the rival's turn runs in V9.6's order — notification, ledger, turn transition, thinking flag, day, then the hand-back: actions reset, turn to the player, label cleared, claim released, idle", () => {
    const m = endOfTurnModel(null);
    const ids = [...buildRivalEndOfTurnSteps({ notify: () => undefined, ledger: () => undefined, turnTransition: () => undefined, thinkingOff: () => undefined, day: { tried: () => false, mark: () => undefined, advance: () => undefined } }).map(s => s.id),
      ...buildRivalHandBackSteps({ thinkingOff: () => undefined, day: { tried: () => false, mark: () => undefined, advance: () => undefined }, resetPlayerActions: () => undefined, turnToPlayer: () => undefined, clearAction: () => undefined, releaseClaim: () => undefined, idle: () => undefined }, { forced: false }).map(s => s.id)];
    const want = ['end_notification', 'ledger', 'turn_transition', 'ai_thinking_off', RIVAL_TURN_STEP_ADVANCE_DAY, 'reset_player_actions', 'turn_to_player', 'clear_ai_action', 'release_claim', 'idle'];
    return (json(m.ran) === json(want) && json(ids) === json(want) && m.failed.length === 0) || json({ ran: m.ran, ids });
  });
  check('v99mf_r15d_forced_hand_back', "A recovery's hand-back drops the thinking flag and closes the day when the turn never tried to — and never closes it a second time; whichever of its steps throws, the player still gets the turn", () => {
    const alone = endOfTurnModel(null, 'forced');
    const after = endOfTurnModel(null, 'normal+forced');
    const afterFailedDay = endOfTurnModel(RIVAL_TURN_STEP_ADVANCE_DAY, 'normal+forced');
    const count = (list: string[], id: string) => list.filter(x => x === id).length;
    const back = (m: ReturnType<typeof endOfTurnModel>) => m.gs.currentTurn === 'player' && m.gs.isAiThinking === false && Number(m.player.actionsUsedThisTurn) === 0 && m.claims.active === null && m.claims.finished.includes(m.key) && m.rt.phase === 'finished';
    const order = json(alone.ran) === json(['ai_thinking_off', RIVAL_TURN_STEP_ADVANCE_DAY, 'reset_player_actions', 'turn_to_player', 'clear_ai_action', 'release_claim', 'idle']);
    const stubborn = ['ai_thinking_off', RIVAL_TURN_STEP_ADVANCE_DAY, 'reset_player_actions', 'clear_ai_action', 'release_claim', 'idle'].filter(id => {
      const m = endOfTurnModel(id, 'forced');
      return !(m.gs.currentTurn === 'player' && json(m.failed) === json([id]));
    });
    return (order && back(alone) && Number(alone.gs.day) === 3 && back(after) && Number(after.gs.day) === 3 && count(after.ran, RIVAL_TURN_STEP_ADVANCE_DAY) === 1
      && back(afterFailedDay) && Number(afterFailedDay.gs.day) === 2 && count(afterFailedDay.ran, RIVAL_TURN_STEP_ADVANCE_DAY) === 1 && stubborn.length === 0)
      || json({ order, alone: alone.ran, afterDay: after.gs.day, afterAdvances: count(after.ran, RIVAL_TURN_STEP_ADVANCE_DAY), failedDay: afterFailedDay.gs.day, stubborn });
  });
  check('v99mf_r16_fatal_recovery_table', "A rival turn that threw is recovered by what it had reached: handed back if it was ending, finished if it had acted (never replayed), retried if nothing happened, ended after too many retries", () => {
    const d = (sameTurn: boolean, endIssued: boolean, successfulActions: number, verdict: 'retry' | 'end_turn') => decideSoloFatalRecovery({ sameTurn, endIssued, successfulActions, verdict });
    const reg = createSoloAiClaimRegistry();
    const verdicts: string[] = [];
    for (let i = 0; i <= V96_SOLO_AI_LIMITS.MAX_FATAL_RECOVERIES_PER_TURN; i++) { claimSoloAiTurn(reg, 'k'); verdicts.push(d(true, false, 0, releaseSoloAiTurnAfterFatal(reg, 'k'))); }
    return (d(true, true, 0, 'retry') === 'force_hand_back' && d(true, true, 3, 'end_turn') === 'force_hand_back' && d(true, false, 2, 'retry') === 'finalize' && d(true, false, 0, 'retry') === 'retry'
      && d(true, false, 0, 'end_turn') === 'end_turn' && d(true, false, 2, 'end_turn') === 'end_turn' && d(false, true, 2, 'retry') === 'abandon' && d(false, false, 0, 'end_turn') === 'abandon'
      && json(verdicts) === json(['retry', 'retry', 'end_turn']) && reg.active === null) || json(verdicts);
  });
  check('v99mf_r17_recovery_notice', 'The player is told in plain words that the game recovered, and that the day may not have advanced when it did not; the toast lane does not swallow the line as a repeat of the turn lines', () => {
    const ok = rivalTurnRecoveryNotice(true), stuckDay = rivalTurnRecoveryNotice(false);
    const lane = (notice: string) => v9DedupeNotifications([
      { message: 'Your turn ended', type: 'info' }, { message: "🤖 Scientist AI's turn begins", type: 'ai' }, { message: '🤖 Scientist AI is thinking...', type: 'ai' },
      { message: '🤖 Scientist AI ended their turn — turn recovered safely', type: 'ai' }, { message: 'Day 3 begins', type: 'info' }, { message: notice, type: 'warning' }
    ], [], () => false).some(n => n.message === notice);
    return (ok.includes('recovered') && ok.includes('back to you') && !ok.includes('day') && stuckDay.includes('the day may not have advanced') && lane(ok) && lane(stuckDay)) || json({ ok, stuckDay, laneOk: lane(ok), laneStuck: lane(stuckDay) });
  });
  check('v99mf_r18_stall_watchdog_table', "The second watchdog acts only when the rival owns the turn and nothing moved for 20 s (and 5 ticks): it starts the turn again once, then hands it back; a turn that was ending is handed back; a waiting approval or a live loop is left alone", () => {
    const base: RivalStallInput = { rivalOwnsTurn: true, hasPendingApprovals: false, msStalled: V99_RIVAL_STALL_MS, ticksStalled: V99_RIVAL_STALL_MIN_TICKS, claimActive: false, turnFinished: false, endIssued: false, relaunchTried: false };
    const d = (over: Partial<RivalStallInput>) => decideRivalStallRecovery({ ...base, ...over });
    const got = [d({}), d({ relaunchTried: true }), d({ endIssued: true, claimActive: true }), d({ turnFinished: true }), d({ claimActive: true }),
      d({ hasPendingApprovals: true, endIssued: true }), d({ rivalOwnsTurn: false, endIssued: true }), d({ msStalled: V99_RIVAL_STALL_MS - 1, endIssued: true }), d({ ticksStalled: V99_RIVAL_STALL_MIN_TICKS - 1, msStalled: 9e9, endIssued: true }), d({ msStalled: NaN })];
    return (json(got) === json(['relaunch', 'force_hand_back', 'force_hand_back', 'force_hand_back', 'none', 'none', 'none', 'none', 'none', 'none']) && V99_RIVAL_STALL_MS > V95_AI_TURN_WATCHDOG_MS) || json(got);
  });
  check('v99mf_r19_stall_clock', 'The stall clock restarts whenever anything in the rival turn moves (an attempt, a commit, a phase, the claim) and only counts while nothing does', () => {
    const rt = createSoloAiTurnRuntime('ai:e1:t3:d2', 3, 0);
    const marker = (lastAttemptAt = 0, claimActive = true) => rivalTurnProgressMarker({ turnKey: rt.turnKey, runtime: rt, claimActive, turnFinished: false, lastAttemptAt, lastCommitAt: 0 });
    const m0 = marker();
    let clock = advanceRivalStallClock(null, m0, 1000);
    clock = advanceRivalStallClock(clock, marker(), 2000);
    clock = advanceRivalStallClock(clock, marker(), 3000);
    const idle = { since: clock.since, ticks: clock.ticks };
    soloAiRecordDecision(rt, { type: 'travel' }, 5);
    const m1 = marker();
    soloAiRecordCommit(rt, { type: 'travel' }, 'fp', 6);
    const m2 = marker();
    soloAiBeginFinalize(rt, 'budget_exhausted', 7);
    const m3 = marker();
    const moved = advanceRivalStallClock(clock, m3, 4000);
    const distinct = new Set([m0, m1, m2, m3, marker(99), marker(0, false), rivalTurnProgressMarker({ turnKey: 'other', runtime: null, claimActive: false, turnFinished: false, lastAttemptAt: 0, lastCommitAt: 0 })]).size;
    return (json(idle) === json({ since: 1000, ticks: 2 }) && moved.since === 4000 && moved.ticks === 0 && distinct === 7) || json({ idle, moved, distinct });
  });
  check('v99mf_r19b_stall_clock_follows_a_load', "A save loaded while the rival owns the turn (a new match epoch, same day and turn) gives the watchdog a new turn key: its clock starts again and keeps counting — it is not switched off for that turn", () => {
    const gs = { turnCounter: 6, day: 3 };
    const before = computeSoloAiTurnKey(gs, 4), afterLoad = computeSoloAiTurnKey(gs, 5);
    const marker = (key: string) => rivalTurnProgressMarker({ turnKey: key, runtime: null, claimActive: false, turnFinished: false, lastAttemptAt: 0, lastCommitAt: 0 });
    let clock = advanceRivalStallClock(null, marker(before), 0);
    for (let tick = 1; tick <= 8; tick++) clock = advanceRivalStallClock(clock, marker(before), tick * 1000);
    const restarted = advanceRivalStallClock(clock, marker(afterLoad), 9000);
    let counting = restarted;
    for (let tick = 10; tick <= 30; tick++) counting = advanceRivalStallClock(counting, marker(afterLoad), tick * 1000);
    const verdict = decideRivalStallRecovery({ rivalOwnsTurn: true, hasPendingApprovals: false, msStalled: 30000 - counting.since, ticksStalled: counting.ticks, claimActive: false, turnFinished: false, endIssued: false, relaunchTried: false });
    return (before !== afterLoad && clock.ticks === 8 && restarted.since === 9000 && restarted.ticks === 0 && counting.ticks === 21 && verdict === 'relaunch') || json({ before, afterLoad, restarted, counting, verdict });
  });

  // ---- R1: a move that failed is not proposed again ----------------------------------------------------------------------------
  const weights = createSeedGenome().weights;
  const countingRng = (seed: number) => { const inner = createSeededRng(seed); const box = { draws: 0, rng: { next: () => { box.draws += 1; return inner.next(); } } as SeededRng }; return box; };
  check('v99mf_r20_no_hooks_is_unchanged', 'Without live hooks the chooser is what it was: same list object, same choice, same number of draws (AI Tuning Lab, reference bots, team AI)', () => {
    const list: Candidate[] = [{ type: 'travel', description: 'a', score: 2 }, { type: 'sell', description: 'b', score: 1 }];
    const state = createTuningMatchState(99, false);
    const same = [1, 5, 9, 42, 99, 1234].every(seed => {
      const a = countingRng(seed), b = countingRng(seed), c = countingRng(seed);
      const plain = chooseAction(state, 'ai', weights, a.rng, { difficultyKey: 'medium' });
      const noLive = chooseAction(state, 'ai', weights, b.rng, { difficultyKey: 'medium', live: undefined });
      const emptyLive = chooseAction(state, 'ai', weights, c.rng, { difficultyKey: 'medium', live: {} });
      return json(plain) === json(noLive) && json(plain) === json(emptyLive) && a.draws === b.draws && a.draws === c.draws;
    });
    return (classicAiProposable(list, undefined) === list && classicAiProposable(list, null) === list && classicAiProposable(list, {}) === list && same) || 'the chooser changed without hooks';
  });
  check('v99mf_r21_rejected_is_never_chosen', 'With the filter the chooser never returns a rejected move (200 seeds, every difficulty) and draws exactly as many numbers as without it', () => {
    const state = createTuningMatchState(7, false);
    const bad: string[] = [];
    (['easy', 'medium', 'hard', 'expert'] as const).forEach(difficultyKey => {
      for (let seed = 1; seed <= 50; seed++) {
        const free = countingRng(seed);
        const first = chooseAction(state, 'ai', weights, free.rng, { difficultyKey });
        if (!first || first.type === 'think') continue;
        const signature = soloAiActionSignature(first);
        const filtered = countingRng(seed);
        const second = chooseAction(state, 'ai', weights, filtered.rng, { difficultyKey, live: { isRejected: candidate => soloAiActionSignature(candidate) === signature } });
        if (second && soloAiActionSignature(second) === signature) bad.push(`${difficultyKey}/${seed}: rejected move chosen again`);
        if (free.draws !== filtered.draws) bad.push(`${difficultyKey}/${seed}: ${free.draws} vs ${filtered.draws} draws`);
      }
    });
    const none = chooseAction(state, 'ai', weights, createSeededRng(3), { difficultyKey: 'expert', live: { isRejected: () => true } });
    return (bad.length === 0 && (none === null || none.type === 'think')) || json({ bad: bad.slice(0, 4), none: none && none.type });
  });
  check('v99mf_r22_retry_guard', 'A move that just failed is blocked until something else commits; a different move is never blocked', () => {
    const guard = createRivalRetryGuard();
    const deposit = { type: 'region_deposit', data: { region: 'NSW', amount: 200 } }, travel = { type: 'travel', data: { region: 'VIC' } };
    const before = guard.blocks(deposit);
    guard.note(deposit, false);
    const afterFail = [guard.blocks(deposit), guard.blocks({ type: 'region_deposit', data: { region: 'NSW', amount: 200 } }), guard.blocks(travel), guard.blocks({ type: 'region_deposit', data: { region: 'QLD', amount: 200 } })];
    guard.note(travel, true);
    return (!before && json(afterFail) === json([true, true, false, false]) && !guard.blocks(deposit) && guard.failedSinceCommit().length === 0) || json({ before, afterFail });
  });
  /** The turn loop's own bookkeeping, run without waits: decide → (refuse | commit) → record, until the loop's stop rule fires. */
  const playTurn = (budget: number, decide: (isRejected: (a: unknown) => boolean) => Candidate | null, accepts: (a: Candidate) => boolean, useGuard: boolean) => {
    const rt = createSoloAiTurnRuntime('model', budget, 0);
    const guard = createRivalRetryGuard();
    const tried: string[] = [];
    for (let i = 0; i < 200; i++) {
      const stop = soloAiStopReason(rt);
      if (stop) return { rt, reason: stop as string, tried };
      const decision = decide(a => soloAiIsRejected(rt, a) || (useGuard && guard.blocks(a)));
      if (!decision || decision.type === 'end_turn') return { rt, reason: 'end_turn_selected', tried };
      soloAiRecordDecision(rt, decision, i);
      if (soloAiIsRejected(rt, decision)) { soloAiRecordFailure(rt, decision, 'rejected_this_turn', i); continue; }
      tried.push(soloAiActionSignature(decision));
      const ok = accepts(decision);
      guard.note(decision, ok);
      if (ok) soloAiRecordCommit(rt, decision, `fp${rt.successfulActions}`, i); else soloAiRecordFailure(rt, decision, 'not_committed', i);
    }
    return { rt, reason: 'runaway', tried };
  };
  check('v99mf_r23_failed_move_does_not_end_the_turn', "When the game refuses the rival's favourite move, the rival now plays its other moves and uses its whole turn; V9.8 kept proposing the refused move and stopped early", () => {
    const state = createTuningMatchState(11, false);
    let wiredFull = 0, wiredRepeats = 0, legacyEarly = 0, cases = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const favourite = chooseAction(state, 'ai', weights, createSeededRng(seed), { difficultyKey: 'expert' });
      if (!favourite || favourite.type === 'think') continue;
      cases += 1;
      const refused = soloAiActionSignature(favourite);
      const wiredRng = createSeededRng(seed), legacyRng = createSeededRng(seed);
      const wired = playTurn(3, isRejected => chooseAction(state, 'ai', weights, wiredRng, { difficultyKey: 'expert', live: { isRejected } }), a => soloAiActionSignature(a) !== refused, true);
      const legacy = playTurn(3, () => chooseAction(state, 'ai', weights, legacyRng, { difficultyKey: 'expert' }), a => soloAiActionSignature(a) !== refused, false);
      if (wired.rt.successfulActions === 3 && wired.reason === 'budget_exhausted') wiredFull += 1;
      // never twice in a row, and never more often than the V9.6 limit allows
      if (wired.tried.some((sig, i) => sig === refused && wired.tried[i + 1] === refused) || wired.tried.filter(sig => sig === refused).length > V96_SOLO_AI_LIMITS.MAX_SAME_SIGNATURE_FAILURES) wiredRepeats += 1;
      if (legacy.rt.successfulActions < 3) legacyEarly += 1;
    }
    return (cases >= 20 && wiredFull === cases && wiredRepeats === 0 && legacyEarly > cases / 2) || json({ cases, wiredFull, wiredRepeats, legacyEarly });
  });
  check('v99mf_r24_known_refused_sabotage', 'Sabotage that is already active on the player is not proposed (the game always refuses it); expired sabotage, other moves and matches without sabotage are untouched', () => {
    const active = [{ type: 'customs_hold', remainingDays: 1 }], expired = [{ type: 'customs_hold', remainingDays: 0 }];
    const sabotage = { type: 'sabotage', data: { sabotageId: 'customs_hold' } };
    const refused = (candidate: unknown, sabotageEnabled: boolean, opponentDebuffs: unknown) => rivalCandidateKnownRefused(candidate as { type?: unknown; data?: unknown }, { sabotageEnabled, opponentDebuffs });
    const hooks = buildRivalLiveHooks(candidate => candidate.type === 'travel', { sabotageEnabled: true, opponentDebuffs: active });
    const c = (type: AIAction['type'], data?: unknown): Candidate => ({ type, description: type, data, score: 1 });
    return (refused(sabotage, true, active) && !refused(sabotage, true, expired) && !refused(sabotage, true, undefined) && !refused(sabotage, false, active)
      && !refused({ type: 'sabotage', data: { sabotageId: 'border_lockdown' } }, true, active) && !refused({ type: 'travel', data: { sabotageId: 'customs_hold' } }, true, active) && !refused(null, true, active)
      && hooks.isRejected?.(c('sabotage', { sabotageId: 'customs_hold' })) === true && hooks.isRejected?.(c('travel')) === true && hooks.isRejected?.(c('sell')) === false) || 'wrong';
  });
}


/** Track R's R2 part of suite v99mf (called from runV99MatchFlowSelfTests): ids v99mf_r30… */
function runV99RivalDisciplineChecks(check: (id: string, name: string, fn: () => true | string) => void): void {
  const json = (v: unknown) => JSON.stringify(v);
  type Candidate = AIAction & { score: number };
  type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
  const weights = createSeedGenome().weights;
  const countingRng = (seed: number) => { const inner = createSeededRng(seed); const box = { draws: 0, rng: { next: () => { box.draws += 1; return inner.next(); } } as SeededRng }; return box; };
  const dataOf = (c: { data?: unknown } | null | undefined): Record<string, unknown> => (c && v99IsRecord(c.data) ? c.data : {});
  const challengeName = (c: { data?: unknown }): string => { const ch = dataOf(c).challenge; return v99IsRecord(ch) ? String(ch.name) : ''; };
  const allRegions = Object.keys(REGIONS);
  const expertQuality = Number(AI_DIFFICULTY_PROFILES.expert.decisionQuality) || 0.95;
  const near = (a: number, b: number) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));

  /** A live solo match as the rival's decision reads it: settings, the two actors, the game state (with or without a match seed). */
  interface BundleOptions {
    /** null = a match from before V9.9 (no seed). */
    seed?: number | null; money?: number; playerMoney?: number; region?: string; mode?: string; winCondition?: WinMetric; difficulty?: Difficulty;
    deposits?: Record<string, Record<string, number>>; stamps?: string[]; finalCompleted?: boolean; completed?: string[]; settings?: Partial<GameSettingsState>;
  }
  const bundle = (o: BundleOptions = {}) => {
    const settings: GameSettingsState = { ...createDefaultGameSettings(), winCondition: o.winCondition || 'money', ...(o.settings || {}) };
    const player: Record<string, unknown> = { ...createActorSnapshot({ id: 'player', name: 'You', teamId: TEAM_PLAYER_ID, kind: 'human', role: 'leader', character: CHARACTERS[0] }), money: o.playerMoney ?? 1000 };
    const rival: Record<string, unknown> = { ...createActorSnapshot({ id: 'ai', name: 'Rival', teamId: TEAM_OPPONENT_ID, kind: 'ai', role: 'leader', character: CHARACTERS[1], currentRegion: o.region || 'QLD' }), money: o.money ?? 1500, completedThisSeason: [...(o.completed || [])], inventory: [] };
    const mode = o.mode || 'ai';
    const stamps = o.stamps || [];
    const gameState: Record<string, unknown> = {
      ...(JSON.parse(JSON.stringify(initialGameState)) as Record<string, unknown>),
      gameMode: 'game', selectedMode: mode, currentTurn: 'ai', currentActorId: 'ai', turnOrder: ['player', 'ai'], turnCounter: 3, day: 2, aiDifficulty: o.difficulty || 'expert',
      regionDeposits: o.deposits || {},
      ...(mode === 'grand_tour' ? { grandTourState: { progressByActorId: { ai: { stamps, finalUnlocked: allRegions.every(code => stamps.includes(code)), finalCompleted: o.finalCompleted === true }, player: { stamps: [], finalUnlocked: false, finalCompleted: false } }, winnerActorId: null, finalChallengeRegion: GRAND_TOUR_FINAL_REGION, requiredRegions: allRegions } } : {}),
      ...(o.seed === null ? {} : { matchSeed: o.seed ?? 48213 })
    };
    return { settings, player, rival, gameState, difficulty: o.difficulty || ('expert' as Difficulty) };
  };
  type Bundle = ReturnType<typeof bundle>;
  const canonical = (b: Bundle) => canonicalStateFromLiveRuntime({ gameState: b.gameState, player: b.player, aiPlayer: b.rival, gameSettings: b.settings, actorsById: { player: b.player, ai: b.rival } });
  const hooksFor = (b: Bundle, options?: RivalDecisionOptions) => rivalLiveHooksFor({ options, aiState: b.rival, gameState: b.gameState, playerState: b.player, settings: b.settings, difficultyKey: b.difficulty });
  const preview = (b: Bundle): Candidate[] => previewRivalCandidates({ gameState: b.gameState, player: b.player, aiPlayer: b.rival, settings: b.settings, weights, specialAbilityActive: false });
  const rankedPreview = (b: Bundle): Candidate[] => previewRivalCandidates({ gameState: b.gameState, player: b.player, aiPlayer: b.rival, settings: b.settings, weights, specialAbilityActive: false }, true);
  const choose = (b: Bundle, rng: SeededRng, options?: RivalDecisionOptions) => chooseAction(canonical(b), 'ai', weights, rng, { difficultyKey: b.difficulty, settings: b.settings, live: hooksFor(b, options) });
  const worth = (b: Bundle, cost: number) => rivalOverrideWorthBuying({ gameState: b.gameState, player: b.player, aiPlayer: b.rival, settings: b.settings, weights, specialAbilityActive: false, cost });
  const travelScore = (list: Candidate[], code: string): number | null => { const hit = list.find(c => c.type === 'travel' && dataOf(c).region === code); return hit ? hit.score : null; };
  const best = (list: Candidate[]): Candidate | null => list.reduce<Candidate | null>((top, c) => (!top || c.score > top.score ? c : top), null);

  // ---- R2: which matches -----------------------------------------------------------------------------------------------------
  check('v99mf_r30_only_matches_started_on_v99', "The R2 rules apply only to a match started on V9.9 (it carries a match seed). A V9.8 save, a replay checkpoint or any state without a seed keeps the V9.8 rival: nothing is reshaped, a paid-for action can still be spent thinking, every override the roll allows is bought; a saved V9.9 match keeps the new rules when it is loaded", () => {
    const fixture = validateSaveDataCore(JSON.parse(json(createV95SaveFixture())) as SaveGameData).gameState;
    // a save of a match started on V9.9 carries its seed through the save sanitizer: the loaded match keeps the R2 rival
    const seeded: SaveGameData = JSON.parse(json(createV95SaveFixture()));
    (seeded.gameState as unknown as Record<string, unknown>).matchSeed = 48213;
    const reloaded = rivalDisciplineActive(validateSaveDataCore(seeded).gameState);
    const table: Array<[unknown, boolean]> = [[{ matchSeed: 48213 }, true], [{ matchSeed: 1 }, true], [{}, false], [{ matchSeed: 0 }, false], [{ matchSeed: '48213' }, false], [{ matchSeed: null }, false], [null, false], [undefined, false], [fixture, false]];
    const wrong = table.filter(([gs, want]) => rivalDisciplineActive(gs) !== want).length;
    const old = bundle({ seed: null }), fresh = bundle({});
    const reject = () => false;
    const oldPlain = hooksFor(old), oldTurn = hooksFor(old, { isRejected: reject, paidSlot: true });
    const newPlain = hooksFor(fresh), newPaid = hooksFor(fresh, { isRejected: reject, paidSlot: true }), newFree = hooksFor(fresh, { isRejected: reject, paidSlot: false });
    const oldBuys = rivalOverrideWorthBuying({ gameState: old.gameState, player: old.player, aiPlayer: { ...old.rival, money: 500 }, settings: old.settings, weights, specialAbilityActive: false, cost: 500 });
    const newBuys = rivalOverrideWorthBuying({ gameState: fresh.gameState, player: fresh.player, aiPlayer: { ...fresh.rival, money: 500 }, settings: fresh.settings, weights, specialAbilityActive: false, cost: 500 });
    return (wrong === 0 && reloaded && oldPlain === undefined && oldTurn === undefined /* W4A (F4-01): no seed = no hooks at all, also when the turn loop passes its filter */
      && newPlain !== undefined && typeof newPlain.refine === 'function' && newPlain.suppressMistake === undefined && newPaid?.suppressMistake === true && newFree?.suppressMistake === undefined
      && oldBuys === true && newBuys === false) || json({ wrong, reloaded, oldPlain: oldPlain === undefined, oldTurn: oldTurn && Object.keys(oldTurn), newPlain: newPlain && Object.keys(newPlain), oldBuys, newBuys });
  });
  check('v99mf_r31_old_match_rival_is_unchanged', 'In a match without a seed the chooser gets no hooks at all (W4A, F4-01) — the V9.8 choice with the same number of draws, whatever the turn loop passes (its filter, a paid-for action)', () => {
    const bad: string[] = [];
    difficulties.forEach(difficulty => {
      for (let seed = 1; seed <= 25; seed++) {
        const old = bundle({ seed: null, difficulty, money: 2000, winCondition: seed % 2 ? 'money' : 'regions' });
        const blocked = (candidate: Candidate) => candidate.type === 'sell';
        const a = countingRng(seed), b = countingRng(seed), c = countingRng(seed), d = countingRng(seed);
        const viaR2 = choose(old, a.rng, { isRejected: blocked, paidSlot: true });
        const viaR1 = chooseAction(canonical(old), 'ai', weights, b.rng, { difficultyKey: difficulty, settings: old.settings, live: buildRivalLiveHooks(blocked, { sabotageEnabled: false, opponentDebuffs: undefined }) });
        const open = choose(old, c.rng, { isRejected: () => false, paidSlot: true });
        const v98 = chooseAction(canonical(old), 'ai', weights, d.rng, { difficultyKey: difficulty, settings: old.settings });
        // viaR1 is what R1's hooks alone would choose (a seeded match's filter); the seedless match ignores the filter as V9.8 did.
        if (json(viaR2) !== json(v98) || a.draws !== d.draws) bad.push(`${difficulty}/${seed}: the loop's filter changed a seedless decision`);
        if (viaR1 === undefined || b.draws < 0) bad.push(`${difficulty}/${seed}: R1 hooks gave no decision`);
        if (json(open) !== json(v98) || c.draws !== d.draws) bad.push(`${difficulty}/${seed}: differs from V9.8`);
      }
    });
    return bad.length === 0 || json(bad.slice(0, 4));
  });

  check('v99mf_r31b_rule_failure_keeps_the_turn', "If the new rules themselves fail on a decision, the rival still decides — from the list as the chooser enumerated it (the V9.8 list) — and the failure is reported; it never costs the rival its turn", () => {
    const b = bundle({ money: 2000, winCondition: 'regions', region: 'NSW' });
    const broken: Record<string, unknown> = { ...b.rival };
    Object.defineProperty(broken, 'money', { enumerable: true, get: () => { throw new Error('injected'); } });   // the rules read the rival's cash first
    const reported: string[] = [];
    const hooks = buildRivalLiveHooks(() => false, { sabotageEnabled: false, opponentDebuffs: undefined, discipline: { actor: broken, gameState: b.gameState, settings: b.settings, difficultyKey: 'expert', ownerKey: RIVAL_OWNER_KEY }, onRuleError: error => { reported.push(error instanceof Error ? error.message : String(error)); throw new Error('reporter failed too'); } });
    const list: Candidate[] = [{ type: 'travel', description: 'a', score: 2 }, { type: 'region_deposit', description: 'b', data: { region: 'NSW', amount: 200 }, score: 1 }];
    const out = hooks.refine ? hooks.refine(list) : null;
    const healthy = buildRivalLiveHooks(() => false, { sabotageEnabled: false, opponentDebuffs: undefined, discipline: { actor: b.rival, gameState: b.gameState, settings: b.settings, difficultyKey: 'expert', ownerKey: RIVAL_OWNER_KEY }, onRuleError: error => { reported.push(`healthy: ${String(error)}`); } });
    const refined = healthy.refine ? healthy.refine(list) : [];
    return (out === list && json(reported) === json(['injected']) && refined !== list && refined.some(c => c.type === 'region_deposit' && Number(dataOf(c).amount) === 300) && !refined.some(c => Number(dataOf(c).amount) === 200)) || json({ same: out === list, reported, refined: refined.map(c => `${c.type}:${dataOf(c).amount ?? ''}`) });
  });

  // ---- R2: stakes ------------------------------------------------------------------------------------------------------------
  check('v99mf_r32_wager_table', "The rival's stake is a share of its cash — at most 40%, and no more than the odds justify (a one-in-three shot at a 4x prize is worth 15% of its cash, not $500) — capped at V9.8's $500 and never under the $50 minimum", () => {
    const table: Array<[number, number]> = [[60, 50], [125, 50], [300, 120], [499, 199], [1000, 400], [1249, 499], [1250, 500], [5000, 500], [0, 50], [-20, 50], [NaN, 50], [Infinity, 50]];
    const wrong = table.filter(([cash, want]) => rivalWagerFor(cash) !== want).map(([cash]) => cash);
    const keeps = [126, 200, 499, 800, 1249].every(cash => cash - rivalWagerFor(cash) >= Math.floor(cash * 0.6));
    const shares: Array<[number, number, number]> = [[0.32, 4, 0.15], [0.57, 2, 0.355], [0.42, 3, 0.42 - 0.58 / 3], [0.72, 2, 0.4], [0.9, 3, 0.4], [1, 2, 0.4], [0.2, 4, 0], [0.1, 2, 0]];
    const shareWrong = shares.filter(([chance, reward, want]) => !near(rivalStakeShare(chance, reward), want)).map(([chance, reward]) => `${chance}/${reward}`);
    const noOdds = [rivalStakeShare(), rivalStakeShare(NaN, 2), rivalStakeShare(0.5, 0), rivalStakeShare(0.5, NaN), rivalStakeShare(0.5)];
    // a long shot: $187 of $1,250, the full $500 only from about $3,340; fair odds: $443 of $1,250, $500 from $1,500; good odds: $500 from $1,250; a bet not worth taking: the minimum
    const stakes = [rivalWagerFor(1250, 0.32, 4), rivalWagerFor(3340, 0.32, 4), rivalWagerFor(410, 0.32, 4), rivalWagerFor(1250, 0.57, 2), rivalWagerFor(1500, 0.57, 2), rivalWagerFor(1250, 0.72, 2), rivalWagerFor(2000, 0.2, 4)];
    return (wrong.length === 0 && keeps && shareWrong.length === 0 && noOdds.every(share => share === RIVAL_WAGER_CASH_SHARE) && json(stakes) === json([187, 500, 61, 443, 500, 500, 50])
      && RIVAL_WAGER_CAP === 500 && RIVAL_WAGER_CASH_SHARE === 0.4 && MINIMUM_WAGER === 50) || json({ wrong, keeps, shareWrong, noOdds, stakes });
  });
  check('v99mf_r33_stakes_reach_the_chooser', "Every challenge the live rival considers carries the stake for its own odds, and its score moves with the stake exactly as the chooser's own formula does (so a long shot also ranks lower); a match from before V9.9 still stakes min(cash, $500)", () => {
    const bad: string[] = [];
    let compared = 0;
    [60, 150, 300, 499, 800, 1249, 1250, 3000].forEach(cash => {
      const stakes = (list: Candidate[]) => list.filter(c => c.type === 'challenge').map(c => { const offer = dataOf(c).challenge; return { name: challengeName(c), wager: Number(dataOf(c).wager), score: c.score, chance: Number(dataOf(c).successChance), reward: (v99IsRecord(offer) ? Number(offer.reward) : 0) || 2 }; });
      const fresh = stakes(preview(bundle({ money: cash }))), old = stakes(preview(bundle({ money: cash, seed: null })));
      if (fresh.length !== old.length) { bad.push(`${cash}: ${fresh.length} vs ${old.length} challenges`); return; }
      fresh.forEach((x, i) => {
        const y = old[i];
        compared += 1;
        if (x.name !== y.name || x.wager !== rivalWagerFor(cash, x.chance, x.reward) || x.wager > Math.max(MINIMUM_WAGER, Math.floor(cash * RIVAL_WAGER_CASH_SHARE)) || y.wager !== Math.max(MINIMUM_WAGER, Math.min(cash, 500)) || !near(x.score * y.wager, y.score * x.wager)) bad.push(`${cash}/${x.name}: ${json(x)} vs ${json(y)}`);
      });
    });
    return (bad.length === 0 && compared >= 8) || json({ bad: bad.slice(0, 3), compared });
  });

  // ---- R2: Action Overrides ----------------------------------------------------------------------------------------------------
  check('v99mf_r34_override_decision_table', 'An extra action is bought only when paying leaves the reserve ($1,000) and — on a money or net-worth goal — the action is expected to earn more than it costs; on a regions or challenges goal only for a goal action at 15% of cash or less', () => {
    const buy = (cost: number, cash: number, expectedActionGain: number, goalKind = 'money', goalAction = false) => shouldRivalBuyOverride({ cost, cash, expectedActionGain, goalKind, goalAction });
    const got = [buy(500, 5000, 350), buy(500, 5000, 900), buy(500, 900, 900), buy(500, 1499, 900), buy(500, 1500, 900), buy(750, 5000, 750), buy(750, 5000, 751), buy(1125, 5000, 900), buy(500, 5000, 900, 'net_worth'),
      buy(500, 5000, 0, 'regions', true), buy(500, 5000, 9999, 'regions', false), buy(500, 3000, 0, 'regions', true), buy(750, 5000, 0, 'challenges', true), buy(1125, 5000, 0, 'challenges', true),
      buy(0, 5000, 900), buy(-5, 5000, 900), buy(NaN, 5000, 900), buy(500, NaN, 900), buy(500, 5000, NaN)];
    const want = [false, true, false, false, true, false, true, false, true, true, false, false, true, false, false, false, false, false, false];
    return (json(got) === json(want) && RIVAL_OVERRIDE_RESERVE === 1000 && RIVAL_OVERRIDE_GOAL_CASH_SHARE === 0.15) || json(got);
  });
  check('v99mf_r35_override_value_is_what_an_action_brings', "What one more action is worth is read from the moves the rival would really pick — a challenge's expected winnings at its stake, a sale's price — weighted by how often it picks each (Expert its best nine times in ten, Medium evenly among its best three); the value check agrees with it at every price ($500 / $750 / $1,125)", () => {
    const value = [rivalCandidateCashValue({ type: 'challenge', data: { wager: 500, successChance: 0.7, challenge: { reward: 3 } } }), rivalCandidateCashValue({ type: 'challenge', data: { wager: 500, successChance: 0.6, challenge: { reward: 2 } } }),
      rivalCandidateCashValue({ type: 'sell', data: { price: 180 } }), rivalCandidateCashValue({ type: 'travel', data: { cost: 200 } }), rivalCandidateCashValue({ type: 'region_deposit', data: { amount: 300 } }), rivalCandidateCashValue(null)];
    const sale = (price: number) => ({ type: 'sell', data: { price } });
    const moves = [sale(900), sale(300), sale(0), sale(600)];
    const picked = [rivalExpectedActionGain(moves, 'expert'), rivalExpectedActionGain(moves, 'hard'), rivalExpectedActionGain(moves, 'medium'), rivalExpectedActionGain(moves, 'easy'), rivalExpectedActionGain(moves, 'unknown'),
      rivalExpectedActionGain([sale(900)], 'expert'), rivalExpectedActionGain([sale(900)], 'easy'), rivalExpectedActionGain([sale(900), sale(300)], 'medium'), rivalExpectedActionGain([], 'medium')];
    const pickedOk = [840, 744, 400, 450, 840, 900, 900, 600, 0].every((want, i) => near(picked[i], want));
    const shareSums = Object.values(RIVAL_PICK_SHARES).every(shares => near(shares.reduce((sum, share) => sum + share, 0), 1));
    const prices = [0, 1, 2].map(used => calculateActionPointOverrideCost({ money: 5000 }, createDefaultGameSettings(), used));
    const agree = difficulties.map(difficulty => {
      const rich = bundle({ money: 5000, playerMoney: 9000, difficulty });
      const gain = rivalExpectedActionGain(rankedPreview(rich), difficulty);
      return { difficulty, gain: Math.round(gain), ok: gain > 0 && prices.every(cost => worth(rich, cost) === (gain > cost)) };
    });
    const thin = bundle({ money: 1400, playerMoney: 9000 });   // $1,400 − $500 leaves less than the reserve
    const regions = bundle({ money: 5000, playerMoney: 9000, winCondition: 'regions', region: 'NSW' });   // NSW can be claimed: a goal action
    const regionsHeld = bundle({ money: 5000, playerMoney: 9000, winCondition: 'regions', region: 'NSW', deposits: allRegions.reduce<Record<string, Record<string, number>>>((acc, code) => { acc[code] = { ai: 300 }; return acc; }, {}) });
    const unreadable = rivalOverrideWorthBuying({ gameState: thin.gameState, player: thin.player, aiPlayer: null, settings: thin.settings, weights, specialAbilityActive: false, cost: 500 });
    const sorted = rankedPreview(bundle({ money: 5000 })).every((c, i, list) => i === 0 || list[i - 1].score >= c.score);
    return (near(value[0], 900) && near(value[1], 400) && value[2] === 180 && value[3] === 0 && value[4] === 0 && value[5] === 0 && pickedOk && shareSums && json(prices) === json([500, 750, 1125]) && agree.every(a => a.ok) && sorted
      && !worth(thin, 500) && worth(regions, 500) && !worth(regions, 1125) && !worth(regionsHeld, 500) && unreadable === false) || json({ value, picked, shareSums, prices, agree, sorted, thin: worth(thin, 500), regions: [worth(regions, 500), worth(regions, 1125), worth(regionsHeld, 500)], unreadable });
  });
  check('v99mf_r36_value_check_draws_nothing', "The value check reads the rival's options without a single random draw (the override roll stays where it was in the sequence), and a decision under the R2 rules draws exactly as many numbers as the V9.8 decision", () => {
    const b = bundle({ money: 3000, playerMoney: 9000 });
    let enumerateDraws = 0;
    const ctx: ClassicAiRuntimeContext = { settings: weightsToGameSettings(b.settings, weights), weights, rng: { next: () => { enumerateDraws += 1; return 0.5; } }, difficultyKey: 'expert', specialAbilityActive: false };
    const listed = enumerateLegalActions(canonical(b), 'ai', ctx).length;
    const before = json(globalRngRegistry.exportStreamStates());
    worth(b, 500); preview(b); refineRivalCandidates(preview(bundle({ money: 3000, seed: null })), { actor: b.rival, gameState: b.gameState, settings: b.settings, difficultyKey: 'expert', ownerKey: RIVAL_OWNER_KEY });
    const untouched = json(globalRngRegistry.exportStreamStates()) === before;
    const uneven: string[] = [];
    difficulties.forEach(difficulty => {
      for (let seed = 1; seed <= 20; seed++) {
        (['money', 'regions'] as const).forEach(winCondition => {
          const a = countingRng(seed), c = countingRng(seed);
          choose(bundle({ money: 2000, difficulty, winCondition }), a.rng);
          choose(bundle({ money: 2000, difficulty, winCondition, seed: null }), c.rng);
          if (a.draws !== c.draws) uneven.push(`${difficulty}/${seed}/${winCondition}: ${a.draws} vs ${c.draws}`);
        });
      }
    });
    return (listed > 0 && enumerateDraws === 0 && untouched && uneven.length === 0) || json({ listed, enumerateDraws, untouched, uneven: uneven.slice(0, 4) });
  });
  check('v99mf_r37_paid_action_is_never_thinking', "An action bought with an override is never spent on 'Contemplating strategy…': the mistake roll is still drawn (same sequence) but ignored, and when the roll would not have been a mistake the choice is the same", () => {
    const b = bundle({ difficulty: 'easy', money: 2000 });
    let thinksFree = 0, thinksPaid = 0, changed = 0, drawGap = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const f = countingRng(seed), p = countingRng(seed);
      const free = choose(b, f.rng, { paidSlot: false }), paid = choose(b, p.rng, { paidSlot: true });
      if (free && free.type === 'think') thinksFree += 1;
      if (paid && paid.type === 'think') thinksPaid += 1;
      if (free && free.type !== 'think' && json(free) !== json(paid)) changed += 1;
      if (free && free.type !== 'think' && f.draws !== p.draws) drawGap += 1;
    }
    const old = bundle({ difficulty: 'easy', money: 2000, seed: null });
    let oldThinks = 0;
    for (let seed = 1; seed <= 200; seed++) { const pick = choose(old, createSeededRng(seed), { isRejected: () => false, paidSlot: true }); if (pick && pick.type === 'think') oldThinks += 1; }
    return (thinksPaid === 0 && thinksFree >= 40 && thinksFree <= 100 && changed === 0 && drawGap === 0 && oldThinks === thinksFree) || json({ thinksFree, thinksPaid, changed, drawGap, oldThinks });
  });

  // ---- R2: regions -------------------------------------------------------------------------------------------------------------
  check('v99mf_r38_region_claim_at_the_real_price', "On a regions goal the rival offers the price control really costs ($300 for an empty region, one more than the leader's stake otherwise) — the amount the game accepts — and only when it keeps its $600 buffer; the $200 deposit the game always refused is gone on every goal", () => {
    const bad: string[] = [];
    const claims = (b: Bundle) => preview(b).filter(c => c.type === 'region_deposit');
    [400, 899, 900, 1200, 2000, 5000].forEach(cash => {
      const offered = claims(bundle({ money: cash, winCondition: 'regions', region: 'NSW' }));
      const required = getRequiredDepositToControl({}, 'NSW', RIVAL_OWNER_KEY);
      if (offered.length !== (cash - required >= AI_SAFETY_BUFFER ? 1 : 0)) bad.push(`$${cash}: ${offered.length} claims`);
      if (offered.some(c => Number(dataOf(c).amount) !== required || dataOf(c).region !== 'NSW')) bad.push(`$${cash}: wrong amount`);
      (['money', 'netWorth', 'challenges'] as const).forEach(winCondition => { if (claims(bundle({ money: cash, winCondition, region: 'NSW' })).length) bad.push(`$${cash}: deposit on ${winCondition}`); });
    });
    const amountOf = (deposits: Record<string, Record<string, number>>) => claims(bundle({ money: 3000, winCondition: 'regions', region: 'NSW', deposits })).map(c => Number(dataOf(c).amount));
    const contested = amountOf({ NSW: { player: 700 } }), retake = amountOf({ NSW: { player: 301, ai: 300 } }), held = amountOf({ NSW: { ai: 300 } }), tooDear = amountOf({ NSW: { player: 2500 } });
    const accepted = (deposits: Record<string, Record<string, number>>, amount: number) => amount >= getRequiredDepositToControl(sanitizeRegionDeposits(deposits), 'NSW', RIVAL_OWNER_KEY);
    const legacy = claims(bundle({ money: 2000, winCondition: 'regions', region: 'NSW', seed: null })).map(c => Number(dataOf(c).amount));
    const elsewhere = [claims(bundle({ money: 3000, winCondition: 'regions', region: 'NSW', mode: 'grand_tour' })).length, claims(bundle({ money: 3000, winCondition: 'regions', region: 'NSW', settings: { negotiationMode: true } })).length];
    return (bad.length === 0 && json(contested) === json([701]) && json(retake) === json([2]) && held.length === 0 && tooDear.length === 0 && accepted({ NSW: { player: 700 } }, 701) && accepted({ NSW: { player: 301, ai: 300 } }, 2) && accepted({}, 300)
      && json(legacy) === json([200]) && !accepted({}, 200) && json(elsewhere) === json([0, 0]) && REGION_MIN_CONTROL_STAKE === 300) || json({ bad: bad.slice(0, 4), contested, retake, held, tooDear, legacy, elsewhere });
  });
  check('v99mf_r39_rival_claims_then_moves_on', 'Where the rival stands and can claim, the claim leads its list (an Expert rival takes it); once it holds the region, journeys to regions it could still claim are favoured — never while a claim is open here, never to a region it holds, never when it could not pay for the claim on arrival', () => {
    let claimed = 0;
    for (let seed = 1; seed <= 40; seed++) { const pick = choose(bundle({ money: 2000, winCondition: 'regions', region: 'NSW' }), createSeededRng(seed)); if (pick && pick.type === 'region_deposit') claimed += 1; }
    const openHere = bundle({ money: 2500, winCondition: 'regions', region: 'NSW' });
    const ranked = preview(openHere).map(c => scoreCandidate(canonical(openHere), c, weights).candidate);   // as the chooser ranks them (a regions goal weighs a claim up)
    const leads = best(ranked)?.type === 'region_deposit' && ranked.filter(c => c.score >= (best(ranked)?.score ?? 0)).length === 1;
    const deposits = { NSW: { ai: 300 }, VIC: { ai: 300 } };
    const held = preview(bundle({ money: 2500, winCondition: 'regions', region: 'NSW', deposits }));
    const plain = preview(bundle({ money: 2500, winCondition: 'regions', region: 'NSW', deposits, seed: null }));
    const bonus = RIVAL_CLAIM_TRAVEL_BONUS * expertQuality;
    const targets = allRegions.filter(code => code !== 'NSW' && code !== 'VIC');
    const favoured = targets.filter(code => { const now = travelScore(held, code), was = travelScore(plain, code); return now !== null && near(now, was === null ? bonus : was + bonus); });
    const heldSame = travelScore(held, 'VIC') === travelScore(plain, 'VIC');
    const noWander = allRegions.every(code => travelScore(preview(openHere), code) === travelScore(preview(bundle({ money: 2500, winCondition: 'regions', region: 'NSW', seed: null })), code));
    const poor = preview(bundle({ money: 1000, winCondition: 'regions', region: 'NSW', deposits }));   // $1,000 − journey − $300 is under the buffer
    const poorPlain = preview(bundle({ money: 1000, winCondition: 'regions', region: 'NSW', deposits, seed: null }));
    const poorSame = allRegions.every(code => travelScore(poor, code) === travelScore(poorPlain, code));
    const noCashOut = !held.some(c => c.type === 'cashout_region') && !held.some(c => c.type === 'region_deposit');
    return (claimed >= 30 && leads && favoured.length === targets.length && heldSame && noWander && poorSame && noCashOut) || json({ claimed, leads, favoured, targets, heldSame, noWander, poorSame, noCashOut });
  });
  check('v99mf_r40_cash_out_only_what_it_controls', 'A cash-out is only proposed for a region the rival controls (the game refuses any other), and never on a regions goal, where holding regions is the goal', () => {
    const cashOuts = (o: BundleOptions) => preview(bundle({ money: 1500, region: 'QLD', settings: { allowCashOut: true }, ...o })).filter(c => c.type === 'cashout_region').length;
    const minority = { QLD: { ai: 100, player: 400 } }, control = { QLD: { ai: 400 } };
    const got = [cashOuts({ deposits: minority }), cashOuts({ deposits: control }), cashOuts({ deposits: control, winCondition: 'regions' }), cashOuts({ deposits: minority, seed: null }), cashOuts({ deposits: control, seed: null })];
    return json(got) === json([0, 1, 0, 1, 1]) || json(got);
  });

  // ---- R2: Grand Tour ------------------------------------------------------------------------------------------------------------
  check('v99mf_r41_grand_tour_finale', "With every stamp held and standing in the finale's region the rival is offered National Champion at its stake, at the top of its list — an Expert rival attempts it; elsewhere the journey to that region leads; without the cash for a stake, after the finale, or in a match from before V9.9, nothing is added", () => {
    const inAct = bundle({ mode: 'grand_tour', stamps: allRegions, region: GRAND_TOUR_FINAL_REGION, money: 2000 });
    const list = preview(inAct);
    const finale = list.filter(c => challengeName(c) === GRAND_TOUR_FINAL_CHALLENGE.name);
    const payload = dataOf(finale[0]);
    const offer = v99IsRecord(payload.challenge) ? payload.challenge : {};
    const executable = typeof offer.name === 'string' && typeof offer.reward === 'number' && typeof offer.difficulty === 'number' && typeof payload.wager === 'number' && Number(payload.wager) <= 2000;   // what executeAiAction validates
    let attempts = 0;
    for (let seed = 1; seed <= 20; seed++) { const pick = choose(inAct, createSeededRng(seed)); if (pick && challengeName(pick) === GRAND_TOUR_FINAL_CHALLENGE.name) attempts += 1; }
    const away = best(preview(bundle({ mode: 'grand_tour', stamps: allRegions, region: 'NSW', money: 2000 })));
    const has = (o: BundleOptions) => preview(bundle({ mode: 'grand_tour', stamps: allRegions, region: GRAND_TOUR_FINAL_REGION, money: 2000, ...o })).some(c => challengeName(c) === GRAND_TOUR_FINAL_CHALLENGE.name);
    const none = [has({ money: 40 }), has({ finalCompleted: true }), has({ seed: null }), has({ stamps: allRegions.slice(1) }), has({ mode: 'ai' })];
    return (finale.length === 1 && best(list) === finale[0] && payload.wager === rivalWagerFor(2000, Number(payload.successChance), GRAND_TOUR_FINAL_CHALLENGE.reward) && Number(payload.wager) >= MINIMUM_WAGER && executable && attempts >= 15
      && away !== null && away.type === 'travel' && dataOf(away).region === GRAND_TOUR_FINAL_REGION && json(none) === json([false, false, false, false, false])) || json({ finale: finale.length, top: best(list)?.description, executable, attempts, away: away && away.description, none });
  });
  check('v99mf_r42_grand_tour_stamps', 'Where its stamp is missing the rival goes for a challenge (and does not leave); where it holds the stamp, journeys to regions without one are favoured and journeys to stamped regions are not; with no worthwhile challenge it tries the best odds at the minimum wager, because any win earns the stamp', () => {
    const missingHere = { mode: 'grand_tour', stamps: ['NSW'], region: 'QLD', money: 2000 };
    const a = preview(bundle(missingHere)), a0 = preview(bundle({ ...missingHere, seed: null }));
    const challenges = (list: Candidate[]) => list.filter(c => c.type === 'challenge');
    // the same challenge at its V9.9 stake (its score moves with the stake), then the stamp bonus on top where there is one
    const restaked = (c: Candidate, old: Candidate) => old.score * (Number(dataOf(c).wager) / Number(dataOf(old).wager));
    const boosted = challenges(a).length > 0 && challenges(a).length === challenges(a0).length && challenges(a).every((c, i) => near(c.score, restaked(c, challenges(a0)[i]) + RIVAL_STAMP_CHALLENGE_BONUS * expertQuality * Number(dataOf(c).successChance)));
    const stays = allRegions.every(code => travelScore(a, code) === travelScore(a0, code));
    const heldHere = { mode: 'grand_tour', stamps: ['QLD', 'NSW'], region: 'QLD', money: 2000 };
    const b = preview(bundle(heldHere)), b0 = preview(bundle({ ...heldHere, seed: null }));
    const bonus = RIVAL_STAMP_TRAVEL_BONUS * expertQuality;
    const wanted = allRegions.filter(code => code !== 'QLD' && code !== 'NSW');
    const onward = wanted.filter(code => { const now = travelScore(b, code), was = travelScore(b0, code); return now !== null && near(now, was === null ? bonus : was + bonus); });
    const stampedSame = travelScore(b, 'NSW') === travelScore(b0, 'NSW') && challenges(b).length === challenges(b0).length && challenges(b).every((c, i) => near(c.score, restaked(c, challenges(b0)[i])));
    const lastResort = (money: number) => { const x = bundle({ ...missingHere, money }); return refineRivalCandidates([], { actor: x.rival, gameState: x.gameState, settings: x.settings, difficultyKey: 'expert', ownerKey: RIVAL_OWNER_KEY }); };
    const tried = lastResort(60).filter(c => c.type === 'challenge'), broke = lastResort(40).filter(c => c.type === 'challenge');
    const odds = (REGIONS.QLD.challenges as Array<{ name: string; difficulty: number; reward: number; type: string }>).map(c => classicSuccessChance(c, bundle(missingHere).rival));
    const bestOdds = tried.length === 1 && dataOf(tried[0]).wager === MINIMUM_WAGER && near(Number(dataOf(tried[0]).successChance), Math.max(...odds));
    return (boosted && stays && onward.length === wanted.length && stampedSame && bestOdds && broke.length === 0) || json({ boosted, stays, onward, wanted, stampedSame, tried: tried.map(c => c.description), broke: broke.length });
  });

  // ---- R2: the whole thing, played ------------------------------------------------------------------------------------------------
  /**
   * A model match (labelled a model: the real chooser, the real value check and the real override price, with a small
   * executor — a challenge pays its stake times its reward or loses the stake, a journey costs its price). The human
   * is always ahead, so V9.8's override rule (behind + can pay + a 60 % roll) fires whenever it can.
   */
  const arena = (seed: number, disciplined: boolean, difficulty: Difficulty) => {
    const rng = createSeededRng(seed);
    const b = bundle({ seed: disciplined ? 48213 : null, money: 1500, difficulty, playerMoney: 4000 });
    const rival = b.rival;
    let spent = 0, thinksOnPaid = 0, lowest = Number(rival.money);
    for (let day = 1; day <= 12; day++) {
      b.player.money = 4000 + day * 1500;
      let done = 0, budget = 3, overrides = 0;
      for (let guard = 0; guard < 12; guard++) {
        if (done >= budget) {
          const cost = calculateActionPointOverrideCost({ money: Number(rival.money) }, b.settings, overrides);
          if (overrides >= OVERRIDE_DAILY_CAP || Number(rival.money) < cost || rng.next() >= 0.6) break;
          if (!worth(b, cost)) break;   // always true in a match without a seed
          rival.money = Number(rival.money) - cost; spent += cost; overrides += 1; budget += 1;
        }
        const action = choose(b, rng, { paidSlot: done >= 3 });
        if (!action) break;
        const d = dataOf(action);
        if (action.type === 'think') { if (done >= 3) thinksOnPaid += 1; }
        else if (action.type === 'challenge') {
          const wager = Number(d.wager) || 0, offer = v99IsRecord(d.challenge) ? d.challenge : {};
          if (rng.next() < Number(d.successChance)) { rival.money = Number(rival.money) + wager * (Number(offer.reward) || 2); rival.completedThisSeason = [...(rival.completedThisSeason as string[]), String(offer.name)]; }
          else rival.money = Number(rival.money) - wager;
        } else if (action.type === 'travel') { rival.money = Number(rival.money) - (Number(d.cost) || 0); rival.currentRegion = String(d.region); }
        lowest = Math.min(lowest, Number(rival.money));
        done += 1;
      }
    }
    return { money: Number(rival.money), spent, thinksOnPaid, lowest };
  };
  check('v99mf_r43_trailing_rival_keeps_its_cash', "Model match, human always ahead, 12 days, 24 seeds each on Easy, Medium and Expert: under V9.8's rules the rival pours its cash into extra actions and long shots and mostly ends broke; under the R2 rules it spends a fraction of that on extra actions, never thinks on one it paid for, goes broke a third as often at most, and ends with money in hand", () => {
    const report = (['easy', 'medium', 'expert'] as const).map(difficulty => {
      const seeds = Array.from({ length: 24 }, (_, i) => i + 1);
      const old = seeds.map(seed => arena(seed, false, difficulty)), fresh = seeds.map(seed => arena(seed, true, difficulty));
      const sum = (list: Array<{ spent: number }>) => list.reduce((total, m) => total + m.spent, 0);
      const median = (list: Array<{ money: number }>) => [...list].map(m => m.money).sort((x, y) => x - y)[Math.floor(list.length / 2)];
      const broke = (list: Array<{ money: number }>) => list.filter(m => m.money < 100).length;
      return { difficulty, oldSpent: sum(old), newSpent: sum(fresh), oldBroke: broke(old), newBroke: broke(fresh), oldMedian: median(old), newMedian: median(fresh), paidThinks: fresh.reduce((total, m) => total + m.thinksOnPaid, 0), oldPaidThinks: old.reduce((total, m) => total + m.thinksOnPaid, 0) };
    });
    const ok = report.every(r => r.oldSpent > 0 && r.newSpent * 4 <= r.oldSpent && r.newBroke * 3 <= r.oldBroke && r.newMedian >= 2000 && r.newMedian > r.oldMedian && r.paidThinks === 0);
    return (ok && report.some(r => r.oldBroke > r.newBroke) && report.some(r => r.oldPaidThinks > 0)) || json(report);
  });
  // ---- W4B: the last dollars are not spent on a journey ---------------------------------------------------------------------------
  check('v99mf_x01_no_journey_on_the_last_dollars', "A rival with $250 and an open challenge is offered no journey (none would leave it $300); with $2,000 every journey that leaves $300 stays; with nothing to attempt or sell where it stands its journeys are all kept; something to sell counts like a challenge; a match without a seed keeps V9.8's list", () => {
    const travel = (list: Array<{ type?: unknown; data?: unknown }>) => list.filter(c => c.type === 'travel').map(c => `${String(dataOf(c).region)}:${Number(dataOf(c).cost)}`).sort();
    const poor = bundle({ money: 250 }), poorOld = bundle({ money: 250, seed: null });
    const listed = preview(poor), listedOld = preview(poorOld);
    const raw = (b: Bundle) => enumerateLegalActions(canonical(b), 'ai', { settings: weightsToGameSettings(b.settings, weights), weights, rng: { next: () => 0 }, difficultyKey: b.difficulty, specialAbilityActive: false });
    const oldUnchanged = json(listedOld) === json(raw(poorOld)) && travel(listedOld).length > 0;
    const staysPut = travel(listed).length === 0 && listed.some(c => c.type === 'challenge');
    const rich = bundle({ money: 2000 }), richOld = bundle({ money: 2000, seed: null });
    const richKeeps = json(travel(preview(rich))) === json(travel(preview(richOld)).filter(key => 2000 - Number(key.split(':')[1]) >= RIVAL_TRAVEL_RESERVE)) && travel(preview(rich)).length > 0;
    // every challenge of the region is done this season and the bag is empty: moving on is the only way to earn
    const doneHere = (REGIONS.QLD.challenges as Array<{ name: string }>).map(c => c.name);
    const stuck = bundle({ money: 250, completed: doneHere }), stuckOld = bundle({ money: 250, completed: doneHere, seed: null });
    const stuckList = preview(stuck);
    const movesOn = !stuckList.some(c => c.type === 'challenge' || c.type === 'sell') && travel(stuckList).length > 0 && json(travel(stuckList)) === json(travel(preview(stuckOld)));
    // the rule itself, on a hand-made list: a sale keeps the rival here like a challenge does; the input list is not mutated
    const ticket = (cost: number): RivalCandidate => ({ type: 'travel', description: 'Travel', data: { region: 'NSW', cost }, score: 500, plan: AI_TUNING_LAB_DEFAULT_PLAN });
    const sale: RivalCandidate = { type: 'sell', description: 'Sell Coal', data: { resource: 'Coal', price: 120 }, score: 120, plan: AI_TUNING_LAB_DEFAULT_PLAN };
    const input = { actor: { ...stuck.rival, money: 450 }, gameState: stuck.gameState, settings: stuck.settings, difficultyKey: 'medium', ownerKey: RIVAL_OWNER_KEY };
    const handMade = [ticket(100), ticket(151), sale];
    const withSale = refineRivalCandidates(handMade, input), withoutSale = refineRivalCandidates([ticket(100), ticket(151)], input);
    const saleCounts = json(travel(withSale)) === json(['NSW:100']) && withSale.some(c => c.type === 'sell') && travel(withoutSale).length === 2 && handMade.length === 3;
    return (RIVAL_TRAVEL_RESERVE === 300 && oldUnchanged && staysPut && richKeeps && movesOn && saleCounts)
      || json({ oldUnchanged, staysPut, richKeeps, movesOn, saleCounts, listed: travel(listed), old: travel(listedOld), stuck: travel(stuckList), withSale: travel(withSale) });
  });

  // ---- R2: the rival's daily actions are visible -----------------------------------------------------------------------------------
  check('v99mf_r44_actions_row_says_whose', "Simple settings: the row is \"Your actions per day\" and says the rival has its own number; the pinned Simple key list is unchanged, and the rival's number is a companion the Simple view may write", () => {
    const row = SIMPLE_SETTINGS.find(d => d.key === 'playerActionsPerDay');
    return (row !== undefined && row.label === 'Your actions per day' && /rival/i.test(row.help) && row.kind === 'range' && row.min === 1 && row.max === 10
      && !SIMPLE_SETTINGS_KEYS.includes('aiActionsPerDay') && SIMPLE_SETTINGS_KEYS.filter(key => key === 'playerActionsPerDay').length === 1
      && isSimpleCompanionSettingKey('aiActionsPerDay') && !isSimpleCompanionSettingKey('playerActionsPerDay') && !isSimpleCompanionSettingKey('totalDays') && !isSimpleCompanionSettingKey(undefined)
      && createDefaultGameSettings().aiActionsPerDay === 3 && createDefaultGameSettings().playerActionsPerDay === 3) || json(row || null);
  });
  check('v99mf_r45_actions_note', "The two daily budgets are stated side by side — \"Even\" when they match, \"Uneven: you get 6 a day, the rival 3\" when they do not — and the rival's budget on screen is its daily number plus ONE per override (V9.8 showed a whole extra day per override)", () => {
    const even = rivalActionsNote({ playerActionsPerDay: 3, aiActionsPerDay: 3 }), uneven = rivalActionsNote({ playerActionsPerDay: 6, aiActionsPerDay: 3 }), junk = rivalActionsNote({ playerActionsPerDay: 'x', aiActionsPerDay: 0 }), none = rivalActionsNote(null);
    const shown = [rivalActionBudgetShown(3, 0), rivalActionBudgetShown(3, 1), rivalActionBudgetShown(3, 2), rivalActionBudgetShown(5, 3), rivalActionBudgetShown(undefined, undefined), rivalActionBudgetShown(3, -2), rivalActionBudgetShown(3.9, 1.9)];
    return (even.even && even.text === 'Even: you and the rival both get 3 a day.' && !uneven.even && uneven.text === 'Uneven: you get 6 a day, the rival 3.' && uneven.you === 6 && uneven.rival === 3
      && junk.you === 3 && junk.rival === 3 && none.even && json(shown) === json([3, 4, 5, 8, 0, 3, 4])) || json({ even, uneven, junk, shown });
  });
  check('v99mf_r46_rival_actions_row', "Under \"Your actions per day\" the Simple view shows the rival's actions per day with its own slider; \"Same as mine\" appears only while the two differ and sets the rival's number to the player's", () => {
    type Node = { type?: unknown; props?: Record<string, unknown> };
    const flat = (node: unknown): Node[] => {
      if (Array.isArray(node)) return node.flatMap(flat);
      if (!node || typeof node !== 'object') return [];
      const element = node as Node;
      return [element, ...flat(element.props ? element.props.children : null)];
    };
    const text = (node: unknown): string => (Array.isArray(node) ? node.map(text).join('') : node && typeof node === 'object' ? text((node as Node).props ? (node as Node).props?.children : '') : typeof node === 'string' || typeof node === 'number' ? String(node) : '');
    const render = (playerActionsPerDay: number, aiActionsPerDay: number) => {
      const writes: Array<[string, unknown]> = [];
      const tree = V99RivalActionsRow({ settings: { ...createDefaultGameSettings(), playerActionsPerDay, aiActionsPerDay }, onChange: (key, value) => { writes.push([key, value]); }, isDark: true });
      const nodes = flat(tree);
      const slider = nodes.find(n => n.type === 'input');
      const button = nodes.find(n => n.type === 'button');
      return { writes, slider, button, words: text(tree), testId: (tree as Node).props?.['data-testid'] };
    };
    const uneven = render(6, 3), even = render(4, 4);
    (uneven.button?.props?.onClick as (() => void) | undefined)?.();
    (uneven.slider?.props?.onChange as ((e: { target: { value: string } }) => void) | undefined)?.({ target: { value: '7' } });
    return (uneven.testId === 'simple-setting-aiActionsPerDay' && uneven.words.includes("Rival's actions per day") && uneven.words.includes('Uneven: you get 6 a day, the rival 3.') && uneven.button !== undefined && text(uneven.button) === 'Same as mine'
      && uneven.slider?.props?.value === 3 && uneven.slider?.props?.min === 1 && uneven.slider?.props?.max === 10 && json(uneven.writes) === json([['aiActionsPerDay', 6], ['aiActionsPerDay', 7]])
      && even.button === undefined && even.words.includes('Even: you and the rival both get 4 a day.') && even.slider?.props?.value === 4) || json({ words: uneven.words, writes: uneven.writes, evenButton: even.button !== undefined, evenWords: even.words });
  });
}

