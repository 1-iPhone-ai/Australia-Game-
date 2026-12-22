// <imports> written by `npm run imports`: do not edit this block
import { AI_DIFFICULTY_PROFILES, GAME_VERSION, V99_CHANGELOG, VERSION_CONSTANTS } from '../../../src/game/data/regions-challenges-goods';
import { computeChallengeRewardCore, computeTravelCostCore } from '../../../src/game/data/types';
import { createDefaultGameSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { globalRngRegistry, sanitizeGameSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { type GameSettingsState, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { initialGameState } from '../../../src/game/rival/decision-systems';
import { AI_TUNING_LAB_DEFAULT_PLAN, type AIAction, chooseAction, createSeededRng, createTuningMatchState, defaultWeightsFromSpec } from '../../../src/game/advice/ask-the-game';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { REGION_MIN_CONTROL_STAKE } from '../../../src/game/assistants/command-center';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createGIConversationContext, understandGIQuery } from '../../../src/game/advice/game-intelligence-2';
import {
  createV95SaveFixture, prepareSaveLoadTransaction, V95_EXISTING_SUITES, V95_MATCH_SCOPED_SETTING_KEYS, V95_PROFILE_SCOPED_SETTING_KEYS,
  v95MigrateSaveForLoad, validateSaveDataCore,
} from '../../../src/game/saves/stability-and-release-checks';
import { applyFirstRunPatch, createFirstRunState, FIRST_RUN_ALL_CONCEPTS, type FirstRunSignals, sanitizeFirstRunState } from '../../../src/game/screens/first-run';
import { runSaveMigrationLadder } from '../../../src/game/data/foundations-v99';
import { type ClassicAiLiveHooks, RIVAL_OWNER_KEY, rivalLiveHooksFor } from '../../../src/game/rival/match-flow';
import { resolveToastLifetime } from '../../../src/game/screens/play-screen-v99';
import {
  isV100Match, isV100SettingKeyName, migrateSaveTo1000, pickV100RivalDecision, readRulesVersion, RULES_VERSION_MAX, sanitizeRulesVersion, V100_CHANGELOG,
  V100_CLASSIC_TOGGLE_ROWS, V100_FEATURE_TOGGLE_ROWS, V100_GAME_NAME, V100_RIVAL_BEST_MOVE_RATE, V100_RULES_VERSION, V100_SETTING_KEYS,
  V100_SETTINGS_HUB_SECTION_ID, V100_SETTINGS_HUB_SECTION_TITLE, v100CelebrateFirstRunGoal, v100ConfirmationChallengeName, v100DropStaleTurnFeedback,
  v100EffectiveRound, v100FirstRunAllUnlocked, v100FirstRunBlocksRecovery, v100FirstRunGoalMetLine, v100FirstRunGoalMetNotice, v100FirstRunPanelView,
  v100FirstRunStep, v100IsFocusQuestion, v100KeepsInHistory, v100RivalDifficulty, v100RivalPolicyActive, v100RivalRewardWithStreak, V100SettingsHubBody,
  v100StreakRewardShare, v100TeachingAfterCancel, v100ToastDismissMode, v100ToastLifetime, v100WelcomeCardDone,
} from '../../../src/game/data/foundations-v100';
import {
  buildRivalRaceCardView, createRivalRacesState, planRivalRace, RIVAL_RACE_CASH_BOOST, RIVAL_RACE_CHALLENGE_BOOST, RIVAL_RACE_DURATION_DAYS,
  RIVAL_RACE_FIRST_DAY, RIVAL_RACE_KINDS, RIVAL_RACE_NEW_GROUND_BOOST, RIVAL_RACE_PRIZE_MAX, RIVAL_RACE_PRIZE_MIN, RIVAL_RACE_RESULTS_CAP,
  RIVAL_RACE_SPRINT_BOOST, RIVAL_RACE_TRAVEL_BOOST, type RivalRace, RivalRaceCard, rivalRaceDebriefLine, rivalRaceDebtOf, rivalRaceEventMessage,
  rivalRaceHash, rivalRaceHowTo, type RivalRaceInputs, type RivalRaceKind, rivalRaceNetCash, rivalRaceProgress, type RivalRaceProgress,
  rivalRaceProgressText, rivalRaceRefine, rivalRacesActive, type RivalRaceSide, type RivalRacesState, sanitizeRivalRacesState, stepRivalRaces,
  v100RivalRaceChooserContext,
} from '../../../src/game/rules/rival-races';
import { GAME_VERSION_LABEL } from '../data/regions-challenges-goods';
import { createGIFixtureWorld } from '../advice/game-intelligence-2';
import { v99ElementText, v99FindElements } from '../saves/session-safety';
import { PINNED_BUILD, PINNED_BUILD_LABEL } from '../data/foundations-v111';
// </imports>
/** The two V10.0 suites, in section order. */
export const V100_SUITE_IDS: readonly string[] = ['v100fx', 'v100rr'];


export function runV100FoundationsSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const json = (v: unknown) => JSON.stringify(v);
  const clone = (v: SaveGameData): SaveGameData => JSON.parse(JSON.stringify(v));
  /** A save as an older release wrote it: today's shape stamped with an older version (and, optionally, extra match fields). */
  const stamped = (gameVersion: string, extra: Record<string, unknown> = {}): SaveGameData => {
    const f = clone(createV95SaveFixture());
    f.metadata = { ...f.metadata, gameVersion };
    f.gameState = { ...(f.gameState as unknown as Record<string, unknown>), ...extra } as unknown as SaveGameData['gameState'];
    return f;
  };
  const gsOf = (d: SaveGameData): Record<string, unknown> => d.gameState as unknown as Record<string, unknown>;
  /** A scripted rng: hands out `values` in order (then repeats the last) and counts the draws. */
  const scripted = (values: number[]) => { let i = 0; const rng = { draws: 0, next: () => { rng.draws += 1; const v = values[Math.min(i, values.length - 1)]; i += 1; return v; } }; return rng; };
  const ranked = [{ id: 'a', score: 9 }, { id: 'b', score: 7 }, { id: 'c', score: 5 }, { id: 'd', score: 3 }, { id: 'e', score: 1 }];
  const idOf = (x: { id: string } | null) => (x ? x.id : 'null');
  const sig = (o: Partial<FirstRunSignals> = {}): FirstRunSignals => ({ day: 1, money: 1000, inventoryCount: 0, challengesWon: 0, rivalAhead: false, diplomacyOffer: false, inShopRegion: false, ...o });

  // ---- Version and release notes -----------------------------------------------------------------------------------------
  check('v100fx_01_version', 'GAME_VERSION is the pinned build, the label follows it and a new save stamps it', () => // V11.1: one pin for the whole file
    (GAME_VERSION === PINNED_BUILD && GAME_VERSION_LABEL === PINNED_BUILD_LABEL && createV95SaveFixture().metadata.gameVersion === PINNED_BUILD && VERSION_CONSTANTS.SAVE_SCHEMA_VERSION === '7.1') || `${GAME_VERSION} / ${GAME_VERSION_LABEL}`);
  check('v100fx_02_whats_new', "What's New leads with V10.0, names the new switch as off by default, and keeps V9.9's entry written out", () =>
    (V100_CHANGELOG[0].startsWith('V10.0 - ') && V100_CHANGELOG.length >= 8 && V100_CHANGELOG.length <= 14 && new Set(V100_CHANGELOG).size === V100_CHANGELOG.length
      && V100_CHANGELOG.every(line => line.length >= 20 && line.length <= 240)
      && V100_CHANGELOG.some(line => line.includes('off by default') && line.includes('Rival Races'))
      && V100_CHANGELOG.some(line => line.includes('Classic rival (V9.9)'))
      && V99_CHANGELOG[0] === 'V9.9 - A more solid, more replayable game') || json(V100_CHANGELOG));

  // ---- The rules stamp and the save ladder -------------------------------------------------------------------------------
  check('v100fx_03_rules_stamp', 'Only a whole number from 1 to RULES_VERSION_MAX is a rules stamp; a V10.0 match is one stamped 1000 or later', () => {
    const table: Array<[unknown, number | null]> = [[1000, 1000], [1, 1], [0, null], [-3, null], [1000.5, null], ['1000', null], [null, null], [undefined, null], [RULES_VERSION_MAX + 1, null]];
    const wrong = table.filter(([raw, want]) => sanitizeRulesVersion(raw) !== want);
    return (wrong.length === 0 && isV100Match({ rulesVersion: V100_RULES_VERSION }) && isV100Match({ rulesVersion: 1200 }) && !isV100Match({ rulesVersion: 999 })
      && !isV100Match({}) && !isV100Match(null) && !isV100Match({ rulesVersion: '1000' }) && readRulesVersion({ rulesVersion: 1000 }) === 1000 && readRulesVersion('x') === null) || json(wrong);
  });
  check('v100fx_04_stamp_survives_a_save', 'A save keeps a valid rules stamp, drops a broken one, and a save without one stays without one', () => {
    const kept = gsOf(validateSaveDataCore(stamped(GAME_VERSION, { rulesVersion: V100_RULES_VERSION }))).rulesVersion;
    const broken = gsOf(validateSaveDataCore(stamped(GAME_VERSION, { rulesVersion: 'abc' }))).rulesVersion;
    const none = gsOf(validateSaveDataCore(stamped(GAME_VERSION)));
    return (kept === V100_RULES_VERSION && broken === undefined && !('rulesVersion' in none && none.rulesVersion !== undefined)) || json({ kept, broken, none: none.rulesVersion });
  });
  check('v100fx_05_rung_is_a_fixed_point', 'migrateSaveTo1000 returns the very same save, unchanged, when there is nothing to remove; the ladder too', () => {
    const input = validateSaveDataCore(stamped('9.6.0'));
    const before = json(input);
    const step = migrateSaveTo1000(input);
    const ladder = runSaveMigrationLadder(input, '9.9.0');
    const current = runSaveMigrationLadder(input, '10.0.0');
    return (step.data === input && !step.changed && ladder.data === input && !ladder.changed && current.data === input && json(input) === before) || 'the rung altered a clean save';
  });
  check('v100fx_06_rung_removes_a_stray_stamp', 'An older save carrying a rules stamp or a races record loses both, without mutating the input; a second run changes nothing', () => {
    const input = stamped('9.9.0', { rulesVersion: 1000, rivalRaces: createRivalRacesState() });
    const before = json(input);
    const once = migrateSaveTo1000(input);
    const twice = migrateSaveTo1000(once.data);
    const gs = gsOf(once.data);
    return (once.changed && !('rulesVersion' in gs) && !('rivalRaces' in gs) && json(input) === before && twice.data === once.data && !twice.changed && gs.day === gsOf(input).day) || json({ changed: once.changed, keys: Object.keys(gs).filter(k => k === 'rulesVersion' || k === 'rivalRaces') });
  });
  check('v100fx_07_old_save_plays_old_rules', 'A V9.8 (9.6.0) or V9.9 save loads through the transaction as an old match: no rules stamp, so none of the V10.0 rule changes apply to it', () => {
    // The transaction validates; the live load (applyLoadedState) then runs the migration ladder on its result, as here.
    const v98 = prepareSaveLoadTransaction(json(stamped('9.6.0', { rulesVersion: 1000 })));
    const v99 = prepareSaveLoadTransaction(json(stamped('9.9.0')));
    const loaded = (tx: ReturnType<typeof prepareSaveLoadTransaction>) => (tx.ok && tx.data !== null ? v95MigrateSaveForLoad(JSON.parse(json(tx.data))).data : null);
    const a = loaded(v98), b = loaded(v99);
    return (a !== null && b !== null && !isV100Match(a.gameState) && !isV100Match(b.gameState) && v98.report.fatalErrors.length === 0 && v99.report.migrationChangedData === false
      && v98.report.migrationIdempotent && a.metadata.gameVersion === GAME_VERSION) || json({ v98: v98.ok, v99: v99.ok, stampA: a ? readRulesVersion(a.gameState) : 'none', changed: v99.report.migrationChangedData });
  });
  check('v100fx_08_new_match_is_stamped', "initialGameState carries no stamp (a bare state is an old match); the new-match payload is stamped where V9.9 records the seed", () =>
    (!isV100Match(initialGameState) && readRulesVersion(initialGameState) === null && V100_RULES_VERSION === 1000) || 'initialGameState is stamped');

  // ---- Settings ---------------------------------------------------------------------------------------------------------
  check('v100fx_09_settings_default_off', 'Rival Races and the classic rival are off by default; only a real boolean switches either on', () => {
    const d = createDefaultGameSettings();
    const junk = sanitizeGameSettings({ ...d, rivalRacesEnabled: 'yes', classicRivalV99: 1 } as unknown as Partial<GameSettingsState>);
    const on = sanitizeGameSettings({ ...d, rivalRacesEnabled: true, classicRivalV99: true });
    return (DEFAULT_GAME_SETTINGS.rivalRacesEnabled === false && DEFAULT_GAME_SETTINGS.classicRivalV99 === false && junk.rivalRacesEnabled === false && junk.classicRivalV99 === false
      && on.rivalRacesEnabled === true && on.classicRivalV99 === true) || json({ junk: [junk.rivalRacesEnabled, junk.classicRivalV99], on: [on.rivalRacesEnabled, on.classicRivalV99] });
  });
  check('v100fx_10_settings_classified', 'Both V10.0 switches are match rules, listed in the registry with the hub labels, and found in the "New in V10.0" hub section only', () => {
    const rows = [...V100_FEATURE_TOGGLE_ROWS, ...V100_CLASSIC_TOGGLE_ROWS];
    const section = SETTINGS_HUB_SECTION_INDEX.filter(s => s.id === V100_SETTINGS_HUB_SECTION_ID);
    const bad = V100_SETTING_KEYS.filter(k => {
      const reg = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === k);
      const row = rows.find(r => r.key === k);
      return !reg || !row || reg.label !== row.label || reg.description !== row.description || !(V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes(k)
        || V95_PROFILE_SCOPED_SETTING_KEYS.includes(k) || SETTINGS_HUB_SECTION_INDEX.filter(s => (s.fieldKeys as readonly string[]).includes(k)).length !== 1;
    });
    return (bad.length === 0 && section.length === 1 && json(section[0].fieldKeys) === json(['rivalRacesEnabled', 'classicRivalV99']) && section[0].title === V100_SETTINGS_HUB_SECTION_TITLE) || json(bad);
  });
  check('v100fx_11_settings_ride_with_the_save', 'A save carries both switches (match rules): a loaded match keeps the choice it was played with', () => {
    const f = stamped(GAME_VERSION);
    f.gameSettings = { ...f.gameSettings, rivalRacesEnabled: true, classicRivalV99: true };
    const v = validateSaveDataCore(f).gameSettings;
    return (v.rivalRacesEnabled === true && v.classicRivalV99 === true) || json({ races: v.rivalRacesEnabled, classic: v.classicRivalV99 });
  });
  check('v100fx_12_key_names', 'isV100SettingKeyName accepts exactly the two V10.0 keys', () =>
    (V100_SETTING_KEYS.every(k => isV100SettingKeyName(k)) && !isV100SettingKeyName('turnDigestEnabled') && !isV100SettingKeyName(undefined) && !isV100SettingKeyName('totalDays')) || 'wrong');
  check('v100fx_13_hub_body', 'The hub body shows both switches OFF by default and a press writes that key', () => {
    const pressed: string[] = [];
    const tree = V100SettingsHubBody({ settings: {}, onToggle: k => { pressed.push(k); }, onClassName: 'on', offClassName: 'off' });
    const buttons = v99FindElements(tree, el => typeof el.props['data-testid'] === 'string' && String(el.props['data-testid']).startsWith('v100-setting-') && !String(el.props['data-testid']).startsWith('v100-setting-row-'));
    buttons.forEach(b => { const click = b.props.onClick; if (typeof click === 'function') (click as () => void)(); });
    return (buttons.length === 2 && buttons.every(b => v99ElementText(b) === 'OFF') && json(pressed) === json(['rivalRacesEnabled', 'classicRivalV99'])) || json({ n: buttons.length, pressed });
  });

  // ---- F1: a rival that plays -----------------------------------------------------------------------------------------------
  check('v100fx_14_best_move_rates', 'The V10.0 pick plays the best move at the rate the difficulty screen promises ("Decision" 40/70/90/95%) and the runner-up otherwise', () => {
    const pick = (d: string, roll: number) => idOf(pickV100RivalDecision(ranked, scripted([roll, 0]), d, false));
    const got = [pick('expert', 0.94), pick('expert', 0.96), pick('hard', 0.89), pick('hard', 0.91), pick('medium', 0.69), pick('medium', 0.71), pick('easy', 0.39), pick('easy', 0.41)];
    const screen = (['easy', 'medium', 'hard', 'expert'] as const).every(d => V100_RIVAL_BEST_MOVE_RATE[d] === Number(AI_DIFFICULTY_PROFILES[d].decisionQuality));
    return (json(got) === json(['a', 'b', 'a', 'b', 'a', 'b', 'a', 'b']) && screen) || json({ got, screen });
  });
  check('v100fx_15_easy_spreads_its_misses', "Easy's lesser move is one of its next three, chosen by a second draw", () => {
    const got = [0, 0.4, 0.99].map(second => idOf(pickV100RivalDecision(ranked, scripted([0.9, second]), 'easy', false)));
    return json(got) === json(['b', 'c', 'd']) || json(got);
  });
  check('v100fx_16_mistake_is_a_move', 'A mistake is a lesser move — never "thinking" — and a single option is still played', () => {
    const got = ['expert', 'hard', 'medium'].map(d => idOf(pickV100RivalDecision(ranked, scripted([0]), d, true)));
    const only = idOf(pickV100RivalDecision([{ id: 'solo', score: 1 }], scripted([0]), 'medium', true));
    return (json(got) === json(['b', 'b', 'b']) && only === 'solo' && pickV100RivalDecision([], scripted([0]), 'expert', false) === null) || json({ got, only });
  });
  check('v100fx_17_fixed_draw_count', 'The pick draws once (Easy: twice when it plays a lesser move) — never a variable number on the same path', () => {
    const a = scripted([0.1, 0.5]); pickV100RivalDecision(ranked, a, 'medium', false);
    const b = scripted([0.9, 0.5]); pickV100RivalDecision(ranked, b, 'medium', false);
    const c = scripted([0.9, 0.5]); pickV100RivalDecision(ranked, c, 'easy', false);
    const d = scripted([0.1, 0.5]); pickV100RivalDecision(ranked, d, 'easy', false);
    return (a.draws === 1 && b.draws === 1 && c.draws === 2 && d.draws === 1) || json([a.draws, b.draws, c.draws, d.draws]);
  });
  check('v100fx_18_policy_gate', 'The V10.0 rival plays only in a V10.0 match without the classic switch', () =>
    (v100RivalPolicyActive({ rulesVersion: 1000 }, {}) && !v100RivalPolicyActive({ rulesVersion: 1000 }, { classicRivalV99: true }) && !v100RivalPolicyActive({}, {})
      && !v100RivalPolicyActive({ matchSeed: 48213 }, {}) && v100RivalPolicyActive({ rulesVersion: 1000 }, null) && v100RivalDifficulty('HARD') === 'hard' && v100RivalDifficulty(undefined) === 'medium') || 'gate wrong');
  check('v100fx_19_chooser_unchanged_without_the_flag', "chooseAction without the V10.0 flag decides exactly as V9.9's did (same moves, same draws)", () => {
    const state = createTuningMatchState(4242, false);
    const weights = defaultWeightsFromSpec();
    const run = (live: ClassicAiLiveHooks | undefined) => { const rng = createSeededRng(99); const a = chooseAction(state, 'ai', weights, rng, { difficultyKey: 'medium', live }); return `${a?.type}:${json(a?.data)}:${rng.next()}`; };
    return (run(undefined) === run({}) && run({ isRejected: () => false }) === run(undefined)) || 'the chooser changed without the flag';
  });
  check('v100fx_20_v100_expert_plays_its_best', 'With the V10.0 flag an Expert rival plays the same (best) move for every pick draw under its rate, and never "thinks" on a mistake roll', () => {
    const state = createTuningMatchState(4242, false);
    const weights = defaultWeightsFromSpec();
    const at = (values: number[], live: ClassicAiLiveHooks) => chooseAction(state, 'ai', weights, scripted(values), { difficultyKey: 'expert', live });
    const x = at([0.5, 0.01], { v100Policy: true });
    const y = at([0.5, 0.9], { v100Policy: true });
    const mistake = at([0, 0.5], { v100Policy: true });
    const classicMistake = at([0, 0.5], {});
    return (x !== null && y !== null && x.type === y.type && json(x.data) === json(y.data) && mistake !== null && mistake.type !== 'think' && classicMistake?.type === 'think') || json({ x: x?.type, y: y?.type, mistake: mistake?.type, classic: classicMistake?.type });
  });
  check('v100fx_21_streak_share', "The rival's win-streak share follows STREAK_BONUSES: none below 5 wins, 10% at 5, 15% at 7, 25% from 10; Lucky Streak never stacks", () => {
    const got = [0, 2, 3, 4, 5, 6, 8, 9, 30].map(k => v100StreakRewardShare(k, false));
    return (json(got) === json([0, 0, 0, 0.1, 0.1, 0.15, 0.15, 0.25, 0.25]) && v100StreakRewardShare(9, true) === 0 && v100StreakRewardShare('x', false) === 0) || json(got);
  });
  check('v100fx_22_streak_is_the_players_rule', "For every streak the rival's share equals the share computeChallengeRewardCore pays the player", () => {
    const bad: number[] = [];
    for (let k = 0; k <= 14; k++) {
      const core = computeChallengeRewardCore({ wager: 1000, rewardMultiplier: 1, consecutiveWins: k });
      if (core.streakBonus !== v100StreakRewardShare(k, false)) bad.push(k);
    }
    return bad.length === 0 || `differs at ${bad.join(', ')}`;
  });
  check('v100fx_23_streak_reward', 'The streak share is applied in whole dollars and never lowers a payout', () =>
    (v100RivalRewardWithStreak(1000, 0.25) === 1250 && v100RivalRewardWithStreak(999, 0.1) === 1098 && v100RivalRewardWithStreak(500, 0) === 500 && v100RivalRewardWithStreak(-50, 0.25) === 0
      && v100RivalRewardWithStreak(Number.NaN, 0.1) === 0) || 'reward arithmetic wrong');

  // ---- F2: a world that moves ------------------------------------------------------------------------------------------------
  check('v100fx_24_round_follows_the_day', 'In a V10.0 one-on-one match the round the world reads is the day (it stayed 1); team mode and old matches keep roundNumber', () => {
    const got = [
      v100EffectiveRound({ rulesVersion: 1000, selectedMode: 'ai', roundNumber: 1, day: 6 }),
      v100EffectiveRound({ rulesVersion: 1000, selectedMode: 'grand_tour', roundNumber: 1, day: 9 }),
      v100EffectiveRound({ rulesVersion: 1000, selectedMode: 'single', roundNumber: 1, day: 4 }),
      v100EffectiveRound({ selectedMode: 'ai', roundNumber: 1, day: 6 }),
      v100EffectiveRound({ rulesVersion: 1000, selectedMode: 'team_human_ai_vs_ai_ai', roundNumber: 3, day: 6 }),
      v100EffectiveRound({ rulesVersion: 1000, selectedMode: 'ai', roundNumber: 9, day: 6 }),
      v100EffectiveRound(null), v100EffectiveRound({ rulesVersion: 1000, day: 'x', roundNumber: 'y' })
    ];
    return json(got) === json([6, 9, 4, 1, 3, 9, 1, 1]) || json(got);
  });

  // ---- F3: a first match that teaches -------------------------------------------------------------------------------------
  check('v100fx_25_early_goal_is_celebrated', 'Goal met on day 1 → celebrate (the tour carries on), then one new tool on day 2', () => {
    const st = createFirstRunState(0);
    const first = v100FirstRunStep(st, sig({ day: 1, money: 2600, challengesWon: 3 }));
    const after = v100CelebrateFirstRunGoal(st);
    const sameDay = v100FirstRunStep(after, sig({ day: 1, money: 2600, challengesWon: 3 }));
    const next = v100FirstRunStep(after, sig({ day: 2, money: 2600, challengesWon: 3 }));
    return (first.kind === 'celebrate' && after.active && after.outcome === 'goal_met' && sameDay.kind === 'none' && next.kind === 'unlock' && next.concept === 'trade') || json({ first, sameDay, next });
  });
  check('v100fx_26_celebrated_tour_finishes', 'Once every tool is on screen a celebrated tour finishes as goal met (and keeps doing so if cash later dips)', () => {
    const all = applyFirstRunPatch(v100CelebrateFirstRunGoal(createFirstRunState()), { kind: 'init', state: { ...v100CelebrateFirstRunGoal(createFirstRunState()), unlocked: [...FIRST_RUN_ALL_CONCEPTS] } });
    const step = v100FirstRunStep(all, sig({ day: 6, money: 400, challengesWon: 1 }));
    return (all !== null && v100FirstRunAllUnlocked(all) && step.kind === 'finish' && step.outcome === 'goal_met') || json(step);
  });
  check('v100fx_27_deadline_still_ends_it', 'A tour whose goal was never met still ends at the deadline; a skipped/finished tour does nothing', () => {
    const late = v100FirstRunStep(createFirstRunState(), sig({ day: 8, money: 1500, challengesWon: 2 }));
    const done = v100FirstRunStep({ ...createFirstRunState(), active: false }, sig({ day: 3 }));
    return (late.kind === 'finish' && late.outcome === 'deadline' && done.kind === 'none' && v100FirstRunStep(null, sig()).kind === 'none') || json({ late, done });
  });
  check('v100fx_28_celebration_survives_a_save', 'A celebrated tour keeps "goal met, still active" through the save sanitizer and the init patch', () => {
    const st = v100CelebrateFirstRunGoal(createFirstRunState(1));
    const viaSave = sanitizeFirstRunState(JSON.parse(json(st)));
    const viaPatch = applyFirstRunPatch(null, { kind: 'init', state: st });
    return (viaSave !== null && viaSave.active && viaSave.outcome === 'goal_met' && viaPatch !== null && viaPatch.outcome === 'goal_met' && viaPatch.startChallenges === 1) || json({ viaSave, viaPatch });
  });
  check('v100fx_29_panel_line', 'The tutorial panel says the goal is met (and names the next tool) only while a celebrated tour runs', () => {
    const plain = v100FirstRunPanelView(createFirstRunState(), sig());
    const met = v100FirstRunPanelView(v100CelebrateFirstRunGoal(createFirstRunState()), sig({ money: 2500, challengesWon: 3 }));
    const notice = v100FirstRunGoalMetNotice(1, 'Trade');
    return (!plain.goalMetLine && typeof met.goalMetLine === 'string' && met.goalMetLine.includes('Goal met') && met.goalMetLine.includes('Trade') && notice.includes('day 1') && notice.includes('Trade')
      && v100FirstRunGoalMetLine(null, null) === null) || json({ plain: plain.goalMetLine, met: met.goalMetLine });
  });

  // ---- F4: screens that tell the truth ----------------------------------------------------------------------------------------
  check('v100fx_30_cancel_clears_the_card', 'Cancelling a risky challenge removes "What you did" about it — and only about it', () => {
    const card = { whatHappened: 'Take Tour the Blue Mountains — wager $500', why: 'x' };
    const finale = { whatHappened: 'Take the finale: National Champion — wager $500', why: 'x' };
    const sale = { whatHappened: 'Sell Opals ($165)', why: 'x' };
    return (v100TeachingAfterCancel(card, 'Tour the Blue Mountains') === null && v100TeachingAfterCancel(finale, 'National Champion') === null
      && v100TeachingAfterCancel(card, 'Surf at Bondi Beach') === card && v100TeachingAfterCancel(sale, 'Tour the Blue Mountains') === sale
      && v100TeachingAfterCancel(card, null) === card && v100TeachingAfterCancel(null, 'x') === null) || 'wrong card handling';
  });
  check('v100fx_31_which_challenge_was_cancelled', "The cancelled question's challenge is read from the dialog's data; any other question names none", () =>
    (v100ConfirmationChallengeName({ type: 'challenge', data: { challenge: { name: 'Visit Uluru' }, wager: 500 } }) === 'Visit Uluru'
      && v100ConfirmationChallengeName({ type: 'emergencyLoan', data: { challenge: { name: 'x' } } }) === null && v100ConfirmationChallengeName({ type: 'challenge', data: null }) === null
      && v100ConfirmationChallengeName({ type: 'challenge', data: { challenge: { name: '' } } }) === null && v100ConfirmationChallengeName(null) === null) || 'wrong');
  check('v100fx_32_focus_questions', "Questions about the current focus or goal are recognised; cash questions are not", () => {
    const yes = ['why is goal: finish with the most money my focus?', 'what is my goal', "what's my current focus?", 'explain my current objective', 'why is that my focus'];
    // Questions that only MENTION the goal keep their own answers (found by the V10.0 review: these were swallowed).
    const no = ['why is my cash so low', 'what should i do next', 'why am i broke? my goal is money', 'what should i focus on to win',
      'which challenge should i take for my goal?', 'why am i losing money? my goal is cash', 'why is the rival ahead of me on my goal?', 'what should i do to reach my goal?'];
    const wrong = [...yes.filter(q => !v100IsFocusQuestion(q)), ...no.filter(q => v100IsFocusQuestion(q))];
    return wrong.length === 0 || json(wrong);
  });
  check('v100fx_33_focus_why_is_answered', 'The Current Focus "Why?" is routed to the objective (it was answered "Why your cash is tight"); a cash question still gets the cash diagnosis', () => {
    const w = createGIFixtureWorld().world;
    const focus = understandGIQuery('Why is Goal: Finish with the most money my focus?', w, createGIConversationContext());
    const cash = understandGIQuery('Why is my cash so low?', w, createGIConversationContext());
    return (focus.primary === 'objective_status' && cash.primary !== 'objective_status') || json({ focus: focus.primary, cash: cash.primary });
  });
  check('v100fx_40_first_run_resumable_after_goal', 'Autosave is held back during the guided first match only until its goal is met (then it no longer restarts by itself)', () =>
    (v100FirstRunBlocksRecovery(createFirstRunState()) && !v100FirstRunBlocksRecovery(v100CelebrateFirstRunGoal(createFirstRunState())) && !v100FirstRunBlocksRecovery(null)
      && !v100FirstRunBlocksRecovery({ ...createFirstRunState(), active: false })) || 'wrong');
  check('v100fx_41_rescore_runs_after_scoring', 'A post-scoring hook is weighed against final scores (its pick wins when it scores highest) and a candidate it adds is still filtered by isRejected', () => {
    const state = createTuningMatchState(4242, false);
    const weights = defaultWeightsFromSpec();
    const extra = { type: 'travel', description: 'Travel to Tasmania', data: { region: 'TAS', cost: 800 }, score: 1e9, plan: AI_TUNING_LAB_DEFAULT_PLAN } as unknown as AIAction & { score: number };
    const add: ClassicAiLiveHooks['rescore'] = list => [...list, extra];
    const chosen = chooseAction(state, 'ai', weights, scripted([0.5, 0.01]), { difficultyKey: 'expert', live: { rescore: add } });
    const refused = chooseAction(state, 'ai', weights, scripted([0.5, 0.01]), { difficultyKey: 'expert', live: { rescore: add, isRejected: c => c.type === 'travel' && (c.data as { region?: unknown } | null)?.region === 'TAS' } });
    return (chosen !== null && chosen.type === 'travel' && (chosen.data as { region?: unknown }).region === 'TAS' && refused !== null && !(refused.type === 'travel' && (refused.data as { region?: unknown }).region === 'TAS')) || json({ chosen: chosen?.type, refused: refused?.type });
  });
  check('v100fx_34_welcome_steps_aside', "The welcome card is done once the player has acted or day 1 is over — and only while it is still pending", () =>
    (!v100WelcomeCardDone({ welcome: 'pending', day: 1, actionsUsed: 0 }) && v100WelcomeCardDone({ welcome: 'pending', day: 1, actionsUsed: 1 }) && v100WelcomeCardDone({ welcome: 'pending', day: 2, actionsUsed: 0 })
      && !v100WelcomeCardDone({ welcome: 'started', day: 5, actionsUsed: 2 }) && !v100WelcomeCardDone({ welcome: 'basics', day: 3, actionsUsed: 0 }) && V100_GAME_NAME === 'Aussie Adventure') || 'wrong');

  // ---- F5: the rival's moves stay in History ------------------------------------------------------------------------------------
  check('v100fx_35_rival_moves_are_kept', "The rival's short-lived notices are kept in History; everything else is as before", () =>
    (v100KeepsInHistory({ type: 'ai', persistent: false }) && v100KeepsInHistory({ type: 'ai' }) && !v100KeepsInHistory({ type: 'ai', persistent: true })
      && !v100KeepsInHistory({ type: 'info', persistent: false }) && !v100KeepsInHistory(null)) || 'wrong');
  check('v100fx_36_toast_lifetime', 'A rival notice leaves the lane at the same time but is hidden, not deleted; Classic sticky toasts keep the V9.8 rule; others are unchanged', () => {
    const rival = { id: 'r', type: 'ai', persistent: false, message: 'Scientist AI completed Visit Uluru and won $1100!' };
    const info = { id: 'i', type: 'info', persistent: false, message: 'Market trend: stable' };
    const routine = { id: 'p', type: 'success', persistent: true, message: 'Saved' };
    const a = v100ToastLifetime(rival, 5, false), b = v100ToastLifetime(rival, 5, true), c = v100ToastLifetime(info, 5, false), d = v100ToastLifetime(routine, 5, false);
    return (a.mode === 'hide' && a.seconds === 5 && b.mode === 'delete' && json(c) === json(resolveToastLifetime(info, 5, false)) && json(d) === json(resolveToastLifetime(routine, 5, false))
      && v100ToastDismissMode(rival, false) === 'hide' && v100ToastDismissMode(rival, true) === 'delete' && v100ToastDismissMode(info, false) === 'delete') || json({ a, b, c, d });
  });

  check('v100fx_38_stale_turn_feedback', '"No actions left" leaves the feedback strip when the next turn begins; other feedback stays (same array when there is nothing to drop)', () => {
    const q = [{ id: 'a', kind: 'ap_exhausted' }, { id: 'b', kind: 'cash_change' }];
    const kept = [{ id: 'b', kind: 'cash_change' }];
    return (json(v100DropStaleTurnFeedback(q)) === json(kept) && v100DropStaleTurnFeedback(kept) === kept) || json(v100DropStaleTurnFeedback(q));
  });
  // ---- Registration ------------------------------------------------------------------------------------------------------------
  check('v100fx_37_suites_registered', 'Both V10.0 suites are registered once each in V95_EXISTING_SUITES, quick tier, in section order, after V9.9', () => {
    const ids = V95_EXISTING_SUITES.map(s => s.id);
    const mine = V95_EXISTING_SUITES.filter(s => V100_SUITE_IDS.includes(s.id));
    return (json(mine.map(s => s.id)) === json(V100_SUITE_IDS) && mine.every(s => s.tier === 'quick') && ids.indexOf('v100fx') > ids.indexOf('v99td')) || json(mine.map(s => s.id));
  });
  return results;
}


export function runV100RivalRacesSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const json = (v: unknown) => JSON.stringify(v);
  type Completion = { playerId: string; region: string; turn: number };
  const inputs = (o: Partial<RivalRaceInputs> = {}): RivalRaceInputs => ({
    day: 2, lastDay: 29, seed: 48213,
    player: { id: 'player', name: 'You', money: 3000, region: 'NSW', visited: ['NSW'] },
    rival: { id: 'ai', name: 'Scientist AI', money: 2000, region: 'QLD', visited: ['QLD'] },
    completions: [], deposits: {}, turnSide: 'player', ...o
  });
  const raceOf = (kind: RivalRaceKind, regionId: string | null, target: number, o: Partial<RivalRace> = {}): RivalRace => ({
    id: 'race_0', index: 0, kind, title: `First to test ${kind}`, regionId, target, prize: 800, openedDay: 2, closesDay: 4,
    baseline: { player: { challengesWon: 0, visited: ['NSW'], money: 3000 }, rival: { challengesWon: 0, visited: ['QLD'], money: 2000 } }, ...o
  });
  const withRace = (race: RivalRace): RivalRacesState => ({ ...createRivalRacesState(), active: race, nextIndex: 1 });

  check('v100rr_01_off_by_default', 'Rival Races is off by default and runs only in an AI Opponent match in play with the switch on', () =>
    (DEFAULT_GAME_SETTINGS.rivalRacesEnabled === false && !rivalRacesActive(DEFAULT_GAME_SETTINGS, { selectedMode: 'ai', gameMode: 'game' })
      && rivalRacesActive({ rivalRacesEnabled: true }, { selectedMode: 'ai', gameMode: 'game' }) && !rivalRacesActive({ rivalRacesEnabled: true }, { selectedMode: 'grand_tour', gameMode: 'game' })
      && !rivalRacesActive({ rivalRacesEnabled: true }, { selectedMode: 'ai', gameMode: 'menu' }) && !rivalRacesActive({ rivalRacesEnabled: 'true' }, { selectedMode: 'ai', gameMode: 'game' })) || 'gate wrong');
  check('v100rr_02_state_sanitizer', 'The races record is versioned; broken races are dropped, unknown results skipped and history bounded', () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ id: `race_${i}`, kind: 'cash_sprint', title: 't', winner: i % 2 ? 'player' : 'rival', prize: 500, day: i + 2 }));
    const st = sanitizeRivalRacesState({ version: 1, nextIndex: 3, nextOpenDay: 7, active: { kind: 'stake_region', regionId: 'XX' }, results: [...many, { kind: 'nope' }] });
    const kept = sanitizeRivalRacesState({ version: 1, nextIndex: 1, nextOpenDay: 2, active: raceOf('region_challenge', 'VIC', 1), results: [] });
    return (sanitizeRivalRacesState(null) === null && sanitizeRivalRacesState({ version: 2 }) === null && st !== null && st.active === null && st.results.length === RIVAL_RACE_RESULTS_CAP
      && st.nextIndex === 3 && kept !== null && kept.active !== null && kept.active.regionId === 'VIC' && json(createRivalRacesState()) === json({ version: 1, nextIndex: 0, nextOpenDay: RIVAL_RACE_FIRST_DAY, active: null, results: [] })) || json({ st, kept: kept?.active });
  });
  check('v100rr_03_hash', 'The race hash is deterministic, varies with the seed, the race number and the purpose, and stays in [0, 1)', () => {
    const a = rivalRaceHash(48213, 0, 'kind'), b = rivalRaceHash(48213, 0, 'kind'), c = rivalRaceHash(48213, 1, 'kind'), d = rivalRaceHash(7, 0, 'kind'), e = rivalRaceHash(48213, 0, 'region');
    const all = Array.from({ length: 200 }, (_, i) => rivalRaceHash(i, i % 7, 'kind'));
    return (a === b && a !== c && a !== d && a !== e && all.every(x => x >= 0 && x < 1)) || json({ a, c, d, e });
  });
  check('v100rr_04_plan_is_deterministic_and_varied', 'The same seed and race number plan the same race; across seeds every kind of race turns up', () => {
    const once = json(planRivalRace(0, inputs())), twice = json(planRivalRace(0, inputs()));
    const kinds = new Set(Array.from({ length: 60 }, (_, i) => planRivalRace(i % 5, inputs({ seed: 1000 + i }))?.kind));
    return (once === twice && RIVAL_RACE_KINDS.every(k => kinds.has(k))) || json(Array.from(kinds));
  });
  check('v100rr_05_regions_are_fair', 'A region race never names a region either side stands in, and a stake race only a region nobody controls', () => {
    const deposits = { VIC: { player: 400 }, SA: { ai: 500 } };
    const bad: string[] = [];
    for (let seed = 1; seed <= 80; seed++) {
      const r = planRivalRace(seed % 9, inputs({ seed, deposits }));
      if (!r) { bad.push(`null@${seed}`); continue; }
      if ((r.kind === 'region_challenge' || r.kind === 'stake_region') && (r.regionId === 'NSW' || r.regionId === 'QLD' || !r.regionId)) bad.push(`${r.kind}@${r.regionId}`);
      if (r.kind === 'stake_region' && (r.regionId === 'VIC' || r.regionId === 'SA')) bad.push(`held:${r.regionId}`);
    }
    return bad.length === 0 || bad.slice(0, 5).join(', ');
  });
  check('v100rr_06_never_past_the_last_day', 'A race closes by the last day played; with fewer than two days left none opens', () => {
    const late = planRivalRace(3, inputs({ day: 28, lastDay: 29 }));
    const none = planRivalRace(3, inputs({ day: 29, lastDay: 29 }));
    const normal = planRivalRace(0, inputs());
    return (late !== null && late.closesDay === 29 && none === null && normal !== null && normal.closesDay === normal.openedDay + RIVAL_RACE_DURATION_DAYS - 1) || json({ late: late?.closesDay, none, normal: normal?.closesDay });
  });
  check('v100rr_07_prizes_scale_and_stay_bounded', 'Prizes are whole fifties between the bounds and grow with the money in play', () => {
    const small = planRivalRace(2, inputs({ seed: 5 }))!;
    const rich = planRivalRace(2, inputs({ seed: 5, player: { ...inputs().player, money: 90000 }, rival: { ...inputs().rival, money: 60000 } }))!;
    const huge = planRivalRace(2, inputs({ seed: 5, player: { ...inputs().player, money: 1e9 } }))!;
    return (small.prize >= RIVAL_RACE_PRIZE_MIN && small.prize % 50 === 0 && rich.prize > small.prize && huge.prize <= RIVAL_RACE_PRIZE_MAX) || json({ small: small.prize, rich: rich.prize, huge: huge.prize });
  });
  check('v100rr_27_region_races_are_worth_the_trip', 'A region race always pays more than the cheaper trip there (and the stake, for a stake race)', () => {
    const bad: string[] = [];
    for (let seed = 1; seed <= 120; seed++) {
      const r = planRivalRace(seed % 7, inputs({ seed }));
      if (!r || !r.regionId) continue;
      const fare = Math.min(computeTravelCostCore({ from: 'NSW', to: r.regionId }), computeTravelCostCore({ from: 'QLD', to: r.regionId }));
      const cost = fare + (r.kind === 'stake_region' ? REGION_MIN_CONTROL_STAKE : 0);
      if (!(r.prize > cost) && r.prize < RIVAL_RACE_PRIZE_MAX) bad.push(`${r.kind}@${r.regionId}: prize ${r.prize} vs cost ${cost}`);
    }
    return bad.length === 0 || bad.slice(0, 4).join(' | ');
  });
  check('v100rr_28_cash_race_ignores_loans', 'A cash race measures cash net of loans: three emergency loans do not win it', () => {
    const race = planRivalRace(4, inputs({ seed: 3, player: { ...inputs().player, money: 3000, debt: 0 } }));
    const cash: RivalRace = race && race.kind === 'cash_sprint' ? race : raceOf('cash_sprint', null, 1500, { baseline: { player: { challengesWon: 0, visited: ['NSW'], money: 3000 }, rival: { challengesWon: 0, visited: ['QLD'], money: 2000 } } });
    const borrowed = rivalRaceProgress(cash, 'player', inputs({ player: { ...inputs().player, money: 4500, debt: 1500 } }));
    const earned = rivalRaceProgress(cash, 'player', inputs({ player: { ...inputs().player, money: 4600, debt: 0 } }));
    const debt = rivalRaceDebtOf({ loans: [{ amount: 500 }, { amount: 625 }], advancedLoans: [{ amount: 2000 }, { amount: 'x' }] });
    return (!borrowed.done && borrowed.value === 0 && earned.done && debt === 3125 && rivalRaceDebtOf(null) === 0 && rivalRaceNetCash({ money: 1000, debt: 1500 }) === -500) || json({ borrowed, earned, debt });
  });
  check('v100rr_29_nothing_counts_after_the_deadline', 'Progress first seen after the last day (overnight income) does not win a race: it closes unwon', () => {
    const st = withRace(raceOf('cash_sprint', null, 1000, { closesDay: 4 }));
    const out = stepRivalRaces(st, inputs({ day: 5, player: { ...inputs().player, money: 9000 } }));
    return (out.events[0]?.kind === 'closed' && out.state.results[0].winner === null && !out.events.some(e => e.kind === 'won')) || json(out.events.map(e => e.kind));
  });
  check('v100rr_30_no_stake_races_without_deposits', 'With region deposits refused (negotiation mode) no stake race is planned and the rival is offered no stake', () => {
    const planned = Array.from({ length: 80 }, (_, i) => planRivalRace(i % 5, inputs({ seed: 500 + i, staking: false }))?.kind);
    const race = raceOf('stake_region', 'TAS', 1);
    const list = [{ type: 'challenge', data: {}, score: 200 }];
    const out = rivalRaceRefine(list, { race, staking: false, ownerKey: 'ai', region: 'TAS', money: 9000, visited: [], deposits: {} });
    const ctx = v100RivalRaceChooserContext({ selectedMode: 'ai', gameMode: 'game', rivalRaces: withRace(race) }, { currentRegion: 'TAS', money: 9000 }, { rivalRacesEnabled: true, negotiationMode: true });
    return (!planned.includes('stake_region') && out === list && ctx !== null && ctx.staking === false) || json({ stake: planned.filter(k => k === 'stake_region').length, out: out.length });
  });
  check('v100rr_31_race_rides_the_rescore_hook', "In a V10.0 match with races on and a race open, the rival's race preference is installed after scoring (rescore), not before it", () => {
    const gs = { matchSeed: 48213, rulesVersion: V100_RULES_VERSION, selectedMode: 'ai', gameMode: 'game', rivalRaces: withRace(raceOf('stake_region', 'TAS', 1)), regionDeposits: {} };
    const settings = { ...createDefaultGameSettings(), rivalRacesEnabled: true };
    const on = rivalLiveHooksFor({ options: null, aiState: { id: 'ai', currentRegion: 'TAS', money: 5000, visitedRegions: [] }, gameState: gs, playerState: {}, settings, difficultyKey: 'hard' });
    const off = rivalLiveHooksFor({ options: null, aiState: { id: 'ai', currentRegion: 'TAS', money: 5000, visitedRegions: [] }, gameState: gs, playerState: {}, settings: { ...settings, rivalRacesEnabled: false }, difficultyKey: 'hard' });
    return (on !== undefined && typeof on.rescore === 'function' && on.v100Policy === true && off !== undefined && off.rescore === undefined) || json({ on: on ? Object.keys(on) : null, off: off ? Object.keys(off) : null });
  });
  check('v100rr_32_rival_contests_new_ground', 'On a new-ground race the best new place the prize can pay for (fare x places still needed) is lifted above every move; none qualifies = boosts only', () => {
    const race = raceOf('new_ground', null, 2, { prize: 900, baseline: { player: { challengesWon: 0, visited: ['VIC'], money: 3000 }, rival: { challengesWon: 0, visited: ['QLD', 'NSW'], money: 3000 } } });
    const list = [
      { type: 'challenge', data: {}, score: 500 },
      { type: 'travel', data: { region: 'VIC', cost: 200 }, score: 100 },
      { type: 'travel', data: { region: 'TAS', cost: 300 }, score: 120 },
      { type: 'travel', data: { region: 'NSW', cost: 50 }, score: 400 }
    ];
    // Nothing gained yet: two places still needed, so a trip qualifies when the prize beats twice its fare.
    const ctx = { race, ownerKey: 'ai', region: 'QLD', money: 3000, visited: ['QLD', 'NSW'], deposits: {} };
    const best = (out: Array<{ type: string; data: { region?: string }; score: number }>) => [...out].sort((a, b) => b.score - a.score)[0];
    const rich = rivalRaceRefine(list, ctx);
    const lean = rivalRaceRefine(list, { ...ctx, race: { ...race, prize: 500 } });
    const poor = rivalRaceRefine(list, { ...ctx, race: { ...race, prize: 300 } });
    // SA was gained since the race opened, so one place is still needed: TAS (300) fits a 500 prize again.
    const halfway = rivalRaceRefine(list, { ...ctx, race: { ...race, prize: 500 }, visited: ['QLD', 'NSW', 'SA'] });
    return (best(rich).data.region === 'TAS' && best(lean).data.region === 'VIC' && best(poor).type === 'challenge'
      && Math.abs(poor[1].score - 180) < 1e-9 && poor[3].score === 400 && best(halfway).data.region === 'TAS') || json({ rich: best(rich), lean: best(lean), poor: best(poor), halfway: best(halfway) });
  });
  check('v100rr_08_region_challenge_progress', 'A region race counts only wins in that region from the day it opened', () => {
    const race = raceOf('region_challenge', 'VIC', 1);
    const early: Completion[] = [{ playerId: 'ai', region: 'VIC', turn: 1 }];
    const elsewhere: Completion[] = [{ playerId: 'ai', region: 'SA', turn: 3 }];
    const won: Completion[] = [{ playerId: 'ai', region: 'VIC', turn: 3 }];
    const p = (c: Completion[], side: RivalRaceSide) => rivalRaceProgress(race, side, inputs({ completions: c })).done;
    return (!p(early, 'rival') && !p(elsewhere, 'rival') && p(won, 'rival') && !p(won, 'player')) || 'progress wrong';
  });
  check('v100rr_09_stake_and_new_ground_progress', 'A stake race is done by the controller; new ground counts regions beyond the opening list', () => {
    const stake = raceOf('stake_region', 'TAS', 1);
    const ground = raceOf('new_ground', null, 2);
    const held = rivalRaceProgress(stake, 'player', inputs({ deposits: { TAS: { player: 300 } } })).done;
    const tied = rivalRaceProgress(stake, 'player', inputs({ deposits: { TAS: { player: 300, ai: 300 } } })).done;
    const g1 = rivalRaceProgress(ground, 'rival', inputs({ rival: { ...inputs().rival, visited: ['QLD', 'NT'] } }));
    const g2 = rivalRaceProgress(ground, 'rival', inputs({ rival: { ...inputs().rival, visited: ['QLD', 'NT', 'WA'] } }));
    return (held && !tied && g1.value === 1 && !g1.done && g2.done) || json({ held, tied, g1, g2 });
  });
  check('v100rr_10_sprint_and_cash_progress', 'A sprint counts wins since it opened; a cash race measures cash gained since it opened', () => {
    const sprint = raceOf('challenge_sprint', null, 3);
    const cash = raceOf('cash_sprint', null, 1500);
    const wins: Completion[] = [{ playerId: 'player', region: 'NSW', turn: 1 }, { playerId: 'player', region: 'NSW', turn: 2 }, { playerId: 'player', region: 'VIC', turn: 3 }, { playerId: 'player', region: 'VIC', turn: 4 }];
    const s = rivalRaceProgress(sprint, 'player', inputs({ completions: wins }));
    const c1 = rivalRaceProgress(cash, 'player', inputs({ player: { ...inputs().player, money: 4400 } }));
    const c2 = rivalRaceProgress(cash, 'player', inputs({ player: { ...inputs().player, money: 4600 } }));
    const down = rivalRaceProgress(cash, 'player', inputs({ player: { ...inputs().player, money: 100 } }));
    return (s.value === 3 && s.done && c1.value === 1400 && !c1.done && c2.done && down.value === 0) || json({ s, c1, c2, down });
  });
  check('v100rr_11_first_race_opens_on_day_2', 'No race on day 1; on day 2 one opens (announced once)', () => {
    const d1 = stepRivalRaces(null, inputs({ day: 1 }));
    const d2 = stepRivalRaces(d1.state, inputs({ day: 2 }));
    const again = stepRivalRaces(d2.state, inputs({ day: 2 }));
    return (d1.events.length === 0 && d1.state.active === null && d2.events.length === 1 && d2.events[0].kind === 'opened' && d2.state.active !== null && d2.state.nextIndex === 1
      && again.events.length === 0 && again.state === d2.state) || json({ d1: d1.events, d2: d2.events, again: again.events });
  });
  check('v100rr_12_a_win_is_paid_once', 'A finished race names its winner once, records the result and schedules the next race for the next day', () => {
    const st = withRace(raceOf('region_challenge', 'VIC', 1));
    const won = stepRivalRaces(st, inputs({ day: 3, completions: [{ playerId: 'player', region: 'VIC', turn: 3 }] }));
    const after = stepRivalRaces(won.state, inputs({ day: 3, completions: [{ playerId: 'player', region: 'VIC', turn: 3 }] }));
    const ev = won.events[0];
    return (won.events.length === 1 && ev.kind === 'won' && ev.winner === 'player' && won.state.active === null && won.state.results.length === 1 && won.state.results[0].winner === 'player'
      && won.state.nextOpenDay === 4 && after.events.length === 0 && after.state === won.state) || json({ won: won.events, after: after.events });
  });
  check('v100rr_13_unwon_race_closes', 'A race nobody finished closes after its last day with no winner, and the next can open that day', () => {
    const st = withRace(raceOf('challenge_sprint', null, 3, { closesDay: 4 }));
    const out = stepRivalRaces(st, inputs({ day: 5 }));
    return (out.events[0]?.kind === 'closed' && out.state.results[0].winner === null && out.state.results[0].day === 4 && out.events.some(e => e.kind === 'opened') && out.state.active !== null) || json(out.events.map(e => e.kind));
  });
  check('v100rr_14_tie_goes_to_the_mover', 'If both sides finish in one evaluation the side whose turn it is takes it', () => {
    const st = withRace(raceOf('cash_sprint', null, 1000));
    const both = inputs({ day: 3, player: { ...inputs().player, money: 5000 }, rival: { ...inputs().rival, money: 4000 } });
    const a = stepRivalRaces(st, { ...both, turnSide: 'rival' }).events[0];
    const b = stepRivalRaces(st, { ...both, turnSide: 'player' }).events[0];
    return (a?.kind === 'won' && a.winner === 'rival' && b?.kind === 'won' && b.winner === 'player') || json({ a, b });
  });
  check('v100rr_15_messages', 'Every race event has a plain sentence with the race and the prize', () => {
    const race = raceOf('region_challenge', 'VIC', 1, { title: 'First to win a challenge in Victoria' });
    const names = { player: 'You', rival: 'Scientist AI' };
    const opened = rivalRaceEventMessage({ kind: 'opened', race }, names);
    const mine = rivalRaceEventMessage({ kind: 'won', race, winner: 'player' }, names);
    const theirs = rivalRaceEventMessage({ kind: 'won', race, winner: 'rival' }, names);
    const closed = rivalRaceEventMessage({ kind: 'closed', race }, names);
    return (opened.includes('Victoria') && opened.includes('$800') && opened.includes('day 4') && mine.startsWith('🏁 You won') && mine.includes('+$800') && theirs.includes('Scientist AI won')
      && closed.includes('Nobody')) || json({ opened, mine, theirs, closed });
  });
  check('v100rr_16_refine_without_a_race', "With no race open the rival's candidates come back untouched (same array)", () => {
    const list = [{ type: 'challenge', data: {}, score: 10 }, { type: 'travel', data: { region: 'VIC' }, score: 5 }];
    return rivalRaceRefine(list, { race: null, ownerKey: 'ai', region: 'QLD', money: 5000, visited: [], deposits: {} }) === list || 'changed';
  });
  check('v100rr_17_refine_region_race', 'On a region race the trip there scores higher, and so does a challenge once the rival is there', () => {
    const race = raceOf('region_challenge', 'VIC', 1);
    const list = [{ type: 'travel', data: { region: 'VIC' }, score: 100 }, { type: 'travel', data: { region: 'SA' }, score: 100 }, { type: 'challenge', data: {}, score: 100 }];
    const away = rivalRaceRefine(list, { race, ownerKey: 'ai', region: 'QLD', money: 5000, visited: ['QLD'], deposits: {} });
    const there = rivalRaceRefine(list, { race, ownerKey: 'ai', region: 'VIC', money: 5000, visited: ['QLD', 'VIC'], deposits: {} });
    return (away[0].score === 100 * RIVAL_RACE_TRAVEL_BOOST && away[1].score === 100 && away[2].score === 100 && there[2].score === 100 * RIVAL_RACE_CHALLENGE_BOOST) || json({ away: away.map(c => c.score), there: there.map(c => c.score) });
  });
  check('v100rr_25_worthwhile_trip_beats_the_best_move', 'When the prize is worth more than the fare (plus a stake), the trip to the race region becomes the rival\'s best move; when it is not, it is only doubled', () => {
    const list = [{ type: 'challenge', data: {}, score: 300 }, { type: 'travel', data: { region: 'TAS', cost: 400 }, score: 10 }];
    const ctx = { ownerKey: 'ai', region: 'VIC', money: 5000, visited: ['VIC'], deposits: {} };
    const worth = rivalRaceRefine(list, { ...ctx, race: raceOf('region_challenge', 'TAS', 1, { prize: 800 }) });
    const notWorth = rivalRaceRefine(list, { ...ctx, race: raceOf('region_challenge', 'TAS', 1, { prize: 300 }) });
    const stakeWorth = rivalRaceRefine(list, { ...ctx, race: raceOf('stake_region', 'TAS', 1, { prize: 800 }) });
    const stakeTooDear = rivalRaceRefine(list, { ...ctx, race: raceOf('stake_region', 'TAS', 1, { prize: 650 }) });
    return (worth[1].score > 300 && notWorth[1].score === 20 && stakeWorth[1].score > 300 && stakeTooDear[1].score === 20) || json({ worth: worth[1].score, notWorth: notWorth[1].score, stakeWorth: stakeWorth[1].score, stakeTooDear: stakeTooDear[1].score });
  });
  check('v100rr_26_debrief_line', 'The debrief sums the races up (who won how many, the prizes, the unclaimed ones) and says nothing when none finished', () => {
    const st: RivalRacesState = { ...createRivalRacesState(), results: [
      { id: 'race_0', kind: 'challenge_sprint', title: 't', winner: 'player', prize: 650, day: 4 },
      { id: 'race_1', kind: 'stake_region', title: 't', winner: 'rival', prize: 1750, day: 6 },
      { id: 'race_2', kind: 'cash_sprint', title: 't', winner: 'player', prize: 900, day: 9 },
      { id: 'race_3', kind: 'new_ground', title: 't', winner: null, prize: 500, day: 12 }
    ] };
    const line = rivalRaceDebriefLine(st, 'Scientist AI');
    return (line === 'Rival Races: you won 2 (+$1,550), Scientist AI won 1 (+$1,750), 1 went unclaimed.' && rivalRaceDebriefLine(createRivalRacesState(), 'X') === null && rivalRaceDebriefLine(undefined, 'X') === null) || String(line);
  });
  check('v100rr_18_refine_stake_race', 'On a stake race the rival standing there is offered the stake that takes control (keeping its safety buffer); not when it cannot afford it or already holds it', () => {
    const race = raceOf('stake_region', 'TAS', 1);
    const list = [{ type: 'challenge', data: {}, score: 200 }, { type: 'region_deposit', data: { region: 'TAS', amount: 200 }, score: 50 }];
    const rich = rivalRaceRefine(list, { race, ownerKey: 'ai', region: 'TAS', money: 5000, visited: [], deposits: { TAS: { player: 300 } } });
    const claim = rich.find(c => c.type === 'region_deposit');
    const poor = rivalRaceRefine(list, { race, ownerKey: 'ai', region: 'TAS', money: 700, visited: [], deposits: { TAS: { player: 300 } } });
    const holds = rivalRaceRefine(list, { race, ownerKey: 'ai', region: 'TAS', money: 5000, visited: [], deposits: { TAS: { ai: 400 } } });
    const amount = claim && typeof claim.data === 'object' && claim.data ? Number((claim.data as { amount?: unknown }).amount) : 0;
    return (claim !== undefined && amount === 301 && claim.score > 200 && rich.filter(c => c.type === 'region_deposit').length === 1 && poor === list && holds === list) || json({ claim, poor: poor.length, holds: holds === list });
  });
  check('v100rr_19_refine_other_races', 'New ground favours unvisited regions; a sprint favours challenges; a cash race favours challenges and sales', () => {
    const list = [{ type: 'travel', data: { region: 'WA' }, score: 10 }, { type: 'travel', data: { region: 'QLD' }, score: 10 }, { type: 'challenge', data: {}, score: 10 }, { type: 'sell', data: {}, score: 10 }];
    const ctx = { ownerKey: 'ai', region: 'QLD', money: 5000, visited: ['QLD'], deposits: {} };
    const ground = rivalRaceRefine(list, { ...ctx, race: raceOf('new_ground', null, 2) }).map(c => c.score);
    const sprint = rivalRaceRefine(list, { ...ctx, race: raceOf('challenge_sprint', null, 3) }).map(c => c.score);
    const cash = rivalRaceRefine(list, { ...ctx, race: raceOf('cash_sprint', null, 1500) }).map(c => c.score);
    return (json(ground) === json([10 * RIVAL_RACE_NEW_GROUND_BOOST, 10, 10, 10]) && json(sprint) === json([10, 10, 10 * RIVAL_RACE_SPRINT_BOOST, 10])
      && json(cash) === json([10, 10, 10 * RIVAL_RACE_CASH_BOOST, 10 * RIVAL_RACE_CASH_BOOST])) || json({ ground, sprint, cash });
  });
  check('v100rr_20_chooser_context_gate', "The rival's race context exists only with the switch on, in AI Opponent mode, while a race is open", () => {
    const gs = { selectedMode: 'ai', gameMode: 'game', rivalRaces: withRace(raceOf('stake_region', 'TAS', 1)), regionDeposits: { TAS: { player: 300 } } };
    const ai = { currentRegion: 'TAS', money: 4000, visitedRegions: ['QLD', 'TAS'] };
    const on = v100RivalRaceChooserContext(gs, ai, { rivalRacesEnabled: true });
    return (on !== null && on.ownerKey === RIVAL_OWNER_KEY && on.region === 'TAS' && on.money === 4000 && json(on.visited) === json(['QLD', 'TAS']) && on.deposits.TAS.player === 300
      && v100RivalRaceChooserContext(gs, ai, { rivalRacesEnabled: false }) === null && v100RivalRaceChooserContext({ ...gs, selectedMode: 'grand_tour' }, ai, { rivalRacesEnabled: true }) === null
      && v100RivalRaceChooserContext({ ...gs, rivalRaces: createRivalRacesState() }, ai, { rivalRacesEnabled: true }) === null) || json(on);
  });
  check('v100rr_21_card', 'The card shows the open race, both sides\' progress and the prize; between races one line; nothing once no race can open', () => {
    const st = withRace(raceOf('new_ground', null, 2, { title: 'First to set foot in 2 regions they have never visited' }));
    const view = buildRivalRaceCardView(st, inputs({ day: 3, rival: { ...inputs().rival, visited: ['QLD', 'NT'] } }));
    const card = RivalRaceCard({ view, theme: { card: 'c', border: 'b' } });
    const text = v99ElementText(card);
    const idleState: RivalRacesState = { ...createRivalRacesState(), nextOpenDay: 6, results: [{ id: 'race_0', kind: 'cash_sprint', title: 't', winner: 'player', prize: 900, day: 4 }] };
    const idle = v99ElementText(RivalRaceCard({ view: buildRivalRaceCardView(idleState, inputs({ day: 5 })), theme: { card: 'c', border: 'b' } }));
    const over = RivalRaceCard({ view: buildRivalRaceCardView({ ...createRivalRacesState(), nextOpenDay: 40 }, inputs({ day: 28 })), theme: { card: 'c', border: 'b' } });
    return (text.includes('Prize $800') && text.includes('never visited') && text.includes('You: 0/2') && text.includes('Scientist AI: 1/2') && idle.includes('you won $900') && idle.includes('day 6') && over === null) || json({ text, idle });
  });
  check('v100rr_33_card_says_how', "The card says how to take part in each kind of race, in the screen's own words", () => {
    const how = (kind: RivalRaceKind, region: string | null) => rivalRaceHowTo(raceOf(kind, region, 1));
    const lines = { rc: how('region_challenge', 'TAS'), st: how('stake_region', 'TAS'), ng: how('new_ground', null), cs: how('challenge_sprint', null), cash: how('cash_sprint', null) };
    const text = v99ElementText(RivalRaceCard({ view: buildRivalRaceCardView(withRace(raceOf('stake_region', 'TAS', 1)), inputs({ day: 3 })), theme: { card: 'c', border: 'b' } }));
    return (lines.rc.includes('travel to Tasmania') && lines.rc.includes('win any challenge') && lines.st.includes('Deposit Money') && lines.st.includes('Tasmania')
      && lines.ng.includes('not visited') && lines.cs.includes('Only wins count') && lines.cash.includes('loans are not counted')
      && new Set(Object.values(lines)).size === 5 && Object.values(lines).every(l => l.startsWith('How: ') && l.length < 120)
      && text.includes(lines.st)) || json({ lines, text });
  });
  check('v100rr_22_save_roundtrip', 'A save keeps the races record (sanitised); a broken one is dropped', () => {
    const f: SaveGameData = JSON.parse(json(createV95SaveFixture()));
    const st = withRace(raceOf('region_challenge', 'VIC', 1));
    (f.gameState as unknown as Record<string, unknown>).rivalRaces = st;
    const kept = (validateSaveDataCore(f).gameState as unknown as Record<string, unknown>).rivalRaces;
    (f.gameState as unknown as Record<string, unknown>).rivalRaces = { version: 7 };
    const dropped = (validateSaveDataCore(f).gameState as unknown as Record<string, unknown>).rivalRaces;
    return (json(kept) === json(sanitizeRivalRacesState(st)) && dropped === undefined) || json({ kept: Boolean(kept), dropped });
  });
  check('v100rr_23_no_dice_are_drawn', 'Planning and stepping races never draws from a gameplay RNG stream and never calls Math.random', () => {
    const before = json(globalRngRegistry.exportStreamStates());
    const original = Math.random;
    let calls = 0;
    Math.random = () => { calls += 1; return 0.5; };
    try {
      let st: RivalRacesState | null = null;
      for (let day = 1; day <= 12; day++) st = stepRivalRaces(st, inputs({ day, seed: 77 + day })).state;
    } finally { Math.random = original; }
    return (calls === 0 && json(globalRngRegistry.exportStreamStates()) === before) || `${calls} Math.random calls / streams moved`;
  });
  check('v100rr_24_progress_text', 'Progress reads naturally for every kind of race', () => {
    const p = (value: number, target: number): RivalRaceProgress => ({ value, target, done: value >= target });
    const got = [
      rivalRaceProgressText(raceOf('cash_sprint', null, 1500), p(600, 1500)),
      rivalRaceProgressText(raceOf('region_challenge', 'VIC', 1), p(0, 1)),
      rivalRaceProgressText(raceOf('stake_region', 'TAS', 1), p(1, 1)),
      rivalRaceProgressText(raceOf('challenge_sprint', null, 3), p(5, 3))
    ];
    return json(got) === json(['+$600 of $1,500', 'not yet', 'in control', '3/3']) || json(got);
  });
  return results;
}

