// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { AI_DIFFICULTY_PROFILES, ALL_CHALLENGE_DIFFICULTIES, CHARACTERS, EXTERNAL_TERRITORIES, GAME_VERSION, REGIONS, WIN_METRIC_PROFILES } from '../../../src/game/data/regions-challenges-goods';
import { isExternalTerritory, type StoryChoiceConsequences } from '../../../src/game/data/types';
import { createDefaultGameSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { sanitizeGameSettings, UI_SURFACE_REGISTRY } from '../../../src/game/core/helpers';
import { type GameSettingsState, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { playerReducer } from '../../../src/game/rival/decision-systems';
import { GlobalUISurfaceManager } from '../../../src/game/screens/shared-parts';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createV95SaveFixture, prepareSaveLoadTransaction } from '../../../src/game/saves/stability-and-release-checks';
import { CHALLENGE_FOLLOW_UPS, getChallengeDefinitionByName, isChallengeTypeTag, registerChallengeDefinitions, toLegacyChallenge } from '../../../src/game/rules/challenge-decisions';
import {
  CHALLENGE_TEMPLATES, type ChallengeBoard, type ChallengeBoardContext, ChallengeBoardPanel, type ChallengeBoardPanelProps, type ChallengeTemplate,
  computeChallengeBoard, EXPANDED_CHALLENGES, generateChallengeVariant,
} from '../../../src/game/rules/challenge-expansion';
import {
  applyMatchShapePatch, createMatchShapeState, drawMatchObjectives, evaluateMatchObjective, MATCH_SHAPE_OBJECTIVE_BY_ID, type MatchObjectiveContext,
  type MatchObjectiveDefinition, matchObjectivePool, type MatchShapeFeatureFlags, type MatchShapeSettingsView, type MatchShapeState,
  resolveMatchShapeFeatures, V101_REBASED_OBJECTIVES, v101LevelObjectiveTarget, v101MasteryObjectiveTarget,
} from '../../../src/game/rules/match-shape';
import { type V99StorageLike } from '../../../src/game/data/foundations-v99';
import { v99ChallengePoints } from '../../../src/game/advice/trustworthy-advice';
import {
  buildMatchJournalDraft, buildMatchJournalMenuView, dailySeedForDateKey, emptyMatchJournal, formatMatchJournalScore, matchJournalDailyStart,
  matchJournalDailySummary, type MatchJournalDraft, type MatchJournalDraftInput, type MatchJournalMetric, type MatchJournalRecord,
  resolveMatchJournalStart, sanitizeMatchJournal, sanitizeMatchJournalEntry, shiftMatchJournalDateKey, upsertMatchJournalEntry,
} from '../../../src/game/screens/match-journal';
import { V100_RULES_VERSION } from '../../../src/game/data/foundations-v100';
import { isV101Match, migrateSaveTo1010, V101_ADDED_STATE_KEYS, V101_RULES_VERSION, v101RulesVersionForNewMatch } from '../../../src/game/data/foundations-v101';
import {
  challengePointsFor, clearV101DailyRestore, dailyRulesForDate, describeV101DailyRules, isV101DailyCode, readV101DailyChallenge, readV101DailyRestore,
  V101_CHALLENGE_HINT_STORAGE_KEY, V101_CHALLENGE_VARIETY_KEYS, V101_DAILY_ACTIONS, V101_DAILY_GOALS, V101_DAILY_LENGTHS, V101_DAILY_PINNED_KEYS,
  V101_DAILY_RESTORE_STORAGE_KEY, v101ActorChallengesAt, v101ChallengeHintDismissed, v101ChallengeTagOf, V101ChallengeVarietyHintView,
  v101ChallengeVarietyPatch, v101DailyChallengeRecordOf, v101DailyOwnValues, v101DailyPinnedSettings, type V101DailyRules, v101DailyStartFor,
  v101DismissChallengeHint, v101PlayRegionData, v101RegionDataFor, v101ShouldShowChallengeHint, v101StandingSummary, v101StoryChoiceEffects,
  writeV101DailyRestore,
} from '../../../src/game/rules/content-and-daily';
import { createV99MemoryStorage } from '../data/foundations-v99';
// </imports>
export function runV101ContentSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const json = (v: unknown) => JSON.stringify(v);
  const V101_STAMP = { rulesVersion: V101_RULES_VERSION };
  const V100_STAMP = { rulesVersion: V100_RULES_VERSION };
  /** V10.1 (SECTION 20BJ): The text of an element tree: function components are called with their props (the card views have no hooks). */
  const nodeText = (node: unknown): string => {
    if (node === null || node === undefined || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(nodeText).join('');
    if (!React.isValidElement(node)) return '';
    const el = node as React.ReactElement<{ children?: unknown }>;
    if (typeof el.type === 'function') { try { return nodeText((el.type as (p: unknown) => unknown)(el.props)); } catch { return ''; } }
    return nodeText(el.props.children);
  };
  const territoryIds = Object.keys(EXTERNAL_TERRITORIES);
  const settingsOn: GameSettingsState = { ...createDefaultGameSettings(), externalTerritoriesEnabled: true };
  const legacyD3 = Object.values(REGIONS).flatMap((r: { challenges?: Array<{ name: string; difficulty: number }> }) => r.challenges || []).find(c => c.difficulty === 3);
  const authoredD3 = EXPANDED_CHALLENGES.find(d => d.difficulty === 3);
  const challengeProfile = WIN_METRIC_PROFILES.challenges;
  const scoreOf = (names: string[], world: unknown): number => challengeProfile.getValue({
    side: 'player', teamMode: false, playerControlledRegions: 0, aiControlledRegions: 0, player: { id: 'player', challengesCompleted: names }, aiPlayer: null,
    computeTeamMoney: () => 0, computeTeamNetWorth: () => 0, computeNetWorth: () => 0, getTeamActors: () => [], teamsById: {}, vaultExclusionActive: false, treasuryInclusionActive: false, v101Points: isV101Match(world)
  });

  // ---- Territories -----------------------------------------------------------------------------------------------------------------
  check('v101ct_01_territory_lookup', 'Every external territory resolves to its own name, description and challenges, never to Queensland; the mainland keeps the very same record', () => {
    const wrong = territoryIds.filter(id => {
      const d = v101RegionDataFor(id, settingsOn);
      return d.name !== EXTERNAL_TERRITORIES[id].name || d.name === REGIONS.QLD.name || !Array.isArray(d.challenges) || d.challenges.length !== EXTERNAL_TERRITORIES[id].challenges.length || d.challenges.length === 0;
    });
    const total = territoryIds.reduce((n, id) => n + v101RegionDataFor(id, settingsOn).challenges.length, 0);
    return (wrong.length === 0 && territoryIds.length === 8 && total === 18 && v101RegionDataFor('QLD', settingsOn) === REGIONS.QLD && v101RegionDataFor('NSW') === REGIONS.NSW) || json({ wrong, total });
  });
  check('v101ct_02_territory_fallback_is_generic', 'An unknown region (or none) gets a generic record with no challenges, not Queensland; a territory is found even with the territory switch off', () => {
    const odd = [v101RegionDataFor('ZZZ', settingsOn), v101RegionDataFor(undefined, settingsOn), v101RegionDataFor('', null), v101RegionDataFor(42 as unknown)];
    const off = v101RegionDataFor('LHI', createDefaultGameSettings());
    return (odd.every(d => d.name !== REGIONS.QLD.name && d.challenges.length === 0) && odd[0].name === 'ZZZ' && odd[1].name === 'Unknown Region' && off.name === EXTERNAL_TERRITORIES.LHI.name) || json(odd.map(d => d.name));
  });
  check('v101ct_03_territory_board_is_bypassed', "The rotating board has no pool for a territory (so the play screen lists the territory's own challenges instead); every territory challenge has a known type and scores its own difficulty in a V10.1 match", () => {
    const board = computeChallengeBoard('LHI', 0, { settings: { expandedChallengeContentEnabled: true }, seed: 77, seasonNames: [], completedNames: [], unlockedIds: [] });
    const all = territoryIds.flatMap(id => EXTERNAL_TERRITORIES[id].challenges);
    const badType = all.filter(c => !isChallengeTypeTag(c.type)).map(c => c.name);
    const wrongPoints = all.filter(c => scoreOf([c.name], V101_STAMP) !== c.difficulty).map(c => c.name);
    const oldPoints = all.filter(c => scoreOf([c.name], V100_STAMP) !== 1).map(c => c.name);
    return (board.slots.length === 0 && isExternalTerritory('LHI') && isExternalTerritory('AAT') && !isExternalTerritory('QLD') && badType.length === 0 && wrongPoints.length === 0 && oldPoints.length === 0 && all.some(c => c.difficulty >= 4))
      || json({ slots: board.slots.length, badType, wrongPoints: wrongPoints.slice(0, 3), oldPoints: oldPoints.slice(0, 3) });
  });

  check('v101ct_28_old_matches_keep_the_old_territory_lists', 'A match without the V10.1 stamp (unstamped or V10.0) standing in a territory keeps the old behaviour (Queensland record on the play screen, no challenges for the quick action and automation); a V10.1 match gets the territory list', () => {
    const lhi = EXTERNAL_TERRITORIES.LHI.challenges.length;
    const stamps: unknown[] = [undefined, {}, V100_STAMP];
    const oldPlay = stamps.every(g => v101PlayRegionData(g, 'LHI', settingsOn) === REGIONS.QLD && v101PlayRegionData(g, 'NSW', settingsOn) === REGIONS.NSW);
    const oldActor = stamps.every(g => v101ActorChallengesAt(g, 'LHI', settingsOn).length === 0 && v101ActorChallengesAt(g, 'QLD', settingsOn) === REGIONS.QLD.challenges);
    const newPlay = v101PlayRegionData(V101_STAMP, 'LHI', settingsOn).challenges.length === lhi && v101PlayRegionData(V101_STAMP, 'LHI', settingsOn).name === EXTERNAL_TERRITORIES.LHI.name;
    const newActor = v101ActorChallengesAt(V101_STAMP, 'LHI', settingsOn).length === lhi && v101ActorChallengesAt(V101_STAMP, 'NSW', settingsOn) === REGIONS.NSW.challenges;
    return (lhi > 0 && oldPlay && oldActor && newPlay && newActor) || json({ lhi, oldPlay, oldActor, newPlay, newActor });
  });

  // ---- Points -----------------------------------------------------------------------------------------------------------------------
  check('v101ct_04_points_helper_table', 'challengePointsFor: legacy names pay their table value, authored and follow-up names their definition, a generated challenge its own difficulty once registered, an unknown name its fallback or 1', () => {
    if (!legacyD3 || !authoredD3) return 'fixtures missing';
    const variant = generateChallengeVariant(CHALLENGE_TEMPLATES.find(t => t.difficulty[0] !== t.difficulty[1]) as ChallengeTemplate, 'WA', 4242);
    const alreadyKnown = getChallengeDefinitionByName(variant.name) !== null; // another suite may have built this board already (the registry is shared)
    const before = challengePointsFor(variant.name);
    registerChallengeDefinitions([variant]);
    const got = {
      legacy: challengePointsFor(legacyD3.name), authored: challengePointsFor(authoredD3.name), followUp: challengePointsFor(CHALLENGE_FOLLOW_UPS[0].name), generated: challengePointsFor(variant.name),
      fallback: challengePointsFor('No Such Challenge', 2), none: challengePointsFor('No Such Challenge'), junk: challengePointsFor(undefined, 'x'), inherited: challengePointsFor('constructor'), bad: challengePointsFor('No Such Challenge', 0)
    };
    return (got.legacy === 3 && got.authored === 3 && got.followUp === CHALLENGE_FOLLOW_UPS[0].difficulty && got.generated === variant.difficulty && (alreadyKnown || before === 1) && got.fallback === 2 && got.none === 1 && got.junk === 1 && got.inherited === 1 && got.bad === 1) || json({ got, before, variant: variant.difficulty });
  });
  check('v101ct_05_every_authored_name_pays_its_difficulty', 'Every authored and follow-up challenge name resolves to its own difficulty through the helper (231 points owed by the authored set were credited as 147)', () => {
    const defs = [...EXPANDED_CHALLENGES, ...CHALLENGE_FOLLOW_UPS];
    const wrong = defs.filter(d => challengePointsFor(d.name) !== d.difficulty).map(d => d.name);
    const owed = defs.reduce((n, d) => n + d.difficulty, 0);
    const credited = defs.reduce((n, d) => n + (ALL_CHALLENGE_DIFFICULTIES[d.name] || 1), 0);
    return (wrong.length === 0 && owed > credited) || json({ wrong: wrong.slice(0, 5), owed, credited });
  });
  check('v101ct_06_score_follows_the_match_rules', 'Most challenge points: a V10.1 match scores authored and territory wins by difficulty; a V10.0 match and an unstamped one still score 1 for each (regression guard)', () => {
    if (!legacyD3 || !authoredD3) return 'fixtures missing';
    const names = [legacyD3.name, authoredD3.name, 'Drill Deep Glacial Ice Core'];
    const v101 = scoreOf(names, V101_STAMP), v100 = scoreOf(names, V100_STAMP), none = scoreOf(names, {}), nul = scoreOf(names, null);
    return (v101 === 3 + 3 + 4 && v100 === 3 + 1 + 1 && none === v100 && nul === v100 && scoreOf([], V101_STAMP) === 0) || json({ v101, v100, none, nul });
  });
  check('v101ct_07_advice_quotes_the_scoreboard', 'The advice quotes the points the scoreboard pays: V10.1 uses the helper (a registered name beats a stale difficulty), an older match keeps the old rule (table, else the difficulty shown)', () => {
    if (!authoredD3 || !legacyD3) return 'fixtures missing';
    const a = v99ChallengePoints({ name: authoredD3.name, difficulty: 1 }, V101_STAMP);
    const b = v99ChallengePoints({ name: authoredD3.name, difficulty: 1 }, V100_STAMP);
    const c = v99ChallengePoints({ name: 'no such challenge', difficulty: 2 }, V101_STAMP);
    const d = v99ChallengePoints({ name: 'no such challenge', difficulty: 2 });
    const e = v99ChallengePoints({ name: legacyD3.name, difficulty: 1 }, V101_STAMP);
    return (a === 3 && b === 1 && c === 2 && d === 2 && e === 3) || json([a, b, c, d, e]);
  });

  // ---- Objectives ---------------------------------------------------------------------------------------------------------------------
  const actors = [{ id: 'player', side: 'player' as const }, { id: 'ai', side: 'opponent' as const }];
  const shapeSettings: MatchShapeSettingsView = { matchShapeEnabled: true, expandedChallengeContentEnabled: true };
  const newShape = (v101: boolean, totalDays = 30, seed = 7) => createMatchShapeState({ mode: 'ai', seed, totalDays, settings: shapeSettings, actors, sideKeys: { player: 'player', opponent: 'ai' }, v101 }) as MatchShapeState;
  const ctxFor = (state: MatchShapeState, level = 1, masteryCount = 0, lengthFactor = 1): MatchObjectiveContext => ({
    actor: { id: 'player', side: 'player', money: 0, debt: 0, netWorth: 0, level, visitedRegions: [], inventory: [], equipmentCount: 0, masteryCount, consecutiveWins: 0, relics: 0 },
    sideKey: 'player', controllerByRegion: {}, investedBySide: 0, tally: state.tally.player, lengthFactor, ledAtStretchStart: false
  });
  const winPatch = (type: string, tag?: string) => ({ kind: 'attempt', actorId: 'player', region: 'QLD', challengeType: type, difficulty: 2, finale: false, success: true, ...(tag ? { challengeTag: tag } : {}) });
  check('v101ct_08_cultural_wins_count', 'Complete 3 cultural challenges: a V10.1 match records the tag beside the type, so three cultural wins complete it while educational_5, social_4 and physical_5 keep counting their legacy types', () => {
    const culturalDef = EXPANDED_CHALLENGES.find(d => d.type === 'cultural');
    const culinaryDef = EXPANDED_CHALLENGES.find(d => d.type === 'culinary');
    if (!culturalDef || !culinaryDef) return 'fixtures missing';
    const legacy = toLegacyChallenge(culturalDef);
    const tag = v101ChallengeTagOf(legacy);
    let st = newShape(true);
    for (let i = 0; i < 3; i++) st = applyMatchShapePatch(st, winPatch(legacy.type, tag)) as MatchShapeState;
    st = applyMatchShapePatch(st, winPatch(toLegacyChallenge(culinaryDef).type, v101ChallengeTagOf(toLegacyChallenge(culinaryDef)))) as MatchShapeState;
    const t = st.tally.player;
    const done = evaluateMatchObjective('cultural_3', ctxFor(st));
    return (tag === 'cultural' && t.byType.cultural === 3 && t.byType.educational === 3 && t.byType.culinary === 1 && t.byType.social === 1 && done.done && done.current === 3) || json({ tag, byType: t.byType, done });
  });
  check('v101ct_09_old_matches_record_no_tag', 'Without a tag in the patch (a match dealt before V10.1) a cultural win is still counted as educational only: cultural_3 stays at 0 as it did, and a legacy challenge has no tag beyond its own type', () => {
    let st = newShape(false);
    for (let i = 0; i < 3; i++) st = applyMatchShapePatch(st, winPatch('educational')) as MatchShapeState;
    const p = evaluateMatchObjective('cultural_3', ctxFor(st));
    const legacyOnly = v101ChallengeTagOf({ name: 'Visit Uluru' }); // a legacy challenge's tag is its own type: nothing extra is recorded
    const sameType = applyMatchShapePatch(newShape(true), winPatch('social', 'social')) as MatchShapeState;
    return (st.tally.player.byType.cultural === undefined && st.tally.player.byType.educational === 3 && !p.done && p.current === 0 && (legacyOnly === undefined || legacyOnly === 'educational') && Object.keys(sameType.tally.player.byType).join() === 'social') || json({ byType: st.tally.player.byType, p, legacyOnly });
  });
  check('v101ct_10_level_and_mastery_are_reachable', 'The re-based level and mastery objectives can be completed in the match length: 30 days asks for level 4 (600 XP, 15 wins of difficulty 2) and one perk, and the real XP reducer gets there; the V10.0 targets (2,800 XP) stay out of reach', () => {
    let xpPlayer: { xp: number; level: number; stats: Record<string, number>; equipment: unknown[]; character: { name: string }; masteryUnlocks: string[] } = { xp: 0, level: 1, stats: { strength: 1, charisma: 1, luck: 1, intelligence: 1 }, equipment: [], character: { name: 'Tourist' }, masteryUnlocks: [] };
    for (let i = 0; i < 15; i++) xpPlayer = playerReducer(xpPlayer, { type: 'GAIN_XP', payload: 2 * 20 });
    const perks = (level: number) => [3, 5, 7].filter(l => l <= level).length;
    const st = newShape(true);
    const lvl = V101_REBASED_OBJECTIVES.find(o => o.id === `level_up_${v101LevelObjectiveTarget(30)}`) as MatchObjectiveDefinition;
    const mastery = V101_REBASED_OBJECTIVES.find(o => o.id === `mastery_${v101MasteryObjectiveTarget(30)}`) as MatchObjectiveDefinition;
    const doneLevel = lvl.evaluate(ctxFor(st, xpPlayer.level, perks(xpPlayer.level)));
    const doneMastery = mastery.evaluate(ctxFor(st, xpPlayer.level, perks(xpPlayer.level)));
    const legacyLevel = evaluateMatchObjective('level_up', ctxFor(st, xpPlayer.level, perks(xpPlayer.level)));
    const coherent = [15, 30, 45, 60, 75, 90, 120].every(d => v101MasteryObjectiveTarget(d) <= perks(v101LevelObjectiveTarget(d)) && v101LevelObjectiveTarget(d) >= 3 && v101LevelObjectiveTarget(d) <= 8);
    const monotone = [10, 20, 30, 45, 60, 90].map(v101LevelObjectiveTarget).every((n, i, a) => i === 0 || n >= a[i - 1]);
    return (xpPlayer.level === 4 && v101LevelObjectiveTarget(30) === 4 && v101MasteryObjectiveTarget(30) === 1 && doneLevel.done && doneMastery.done && !legacyLevel.done && coherent && monotone) || json({ level: xpPlayer.level, doneLevel, doneMastery, coherent, monotone });
  });
  check('v101ct_11_deal_swaps_only_the_impossible_two', 'A V10.1 deal never hands out "Reach level 8" or "Unlock 3 mastery perks" (it draws the re-based tier instead, in the same place of the deck); a deal without the flag is exactly the old deck, and both are deterministic', () => {
    const flags: MatchShapeFeatureFlags = { relics: true, equipment: true, cultural: true };
    const poolOld = matchObjectivePool(flags, null), poolNew = matchObjectivePool(flags, { totalDays: 30 });
    const ids = (pool: readonly MatchObjectiveDefinition[]) => pool.map(o => o.id);
    let oldHasImpossible = 0; let newHasImpossible = 0; let unknownIds = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const o = drawMatchObjectives(seed, actors, flags), n = drawMatchObjectives(seed, actors, flags, { totalDays: 30 });
      if (o.some(s => s.objectiveId === 'level_up' || s.objectiveId === 'mastery')) oldHasImpossible += 1;
      if (n.some(s => s.objectiveId === 'level_up' || s.objectiveId === 'mastery')) newHasImpossible += 1;
      unknownIds += n.filter(s => !MATCH_SHAPE_OBJECTIVE_BY_ID[s.objectiveId]).length;
    }
    const same = json(drawMatchObjectives(9, actors, flags, { totalDays: 30 })) === json(drawMatchObjectives(9, actors, flags, { totalDays: 30 })) && json(drawMatchObjectives(9, actors, flags)) === json(drawMatchObjectives(9, actors, flags, null));
    const shapeNew = newShape(true), shapeOld = newShape(false);
    return (poolOld.length === poolNew.length && ids(poolOld).includes('level_up') && ids(poolOld).includes('mastery') && !ids(poolNew).includes('level_up') && !ids(poolNew).includes('mastery') && ids(poolNew).includes('level_up_4') && ids(poolNew).includes('mastery_1')
      && oldHasImpossible > 0 && newHasImpossible === 0 && unknownIds === 0 && same && shapeNew.objectives.length === 4 && shapeOld.objectives.length === 4 && json(shapeOld.objectives) === json(drawMatchObjectives(7, actors, resolveMatchShapeFeatures(shapeSettings))))
      || json({ oldHasImpossible, newHasImpossible, unknownIds, same, len: [poolOld.length, poolNew.length] });
  });

  // ---- Story decisions ----------------------------------------------------------------------------------------------------------------
  check('v101ct_12_story_consequences', 'A story choice that costs $5,000 and moves standing pays that in a V10.1 match (cash never below 0, standing on the map play reads); a V10.0 or unstamped match gets nothing from the helper', () => {
    const cons: StoryChoiceConsequences = { moneyDelta: -5000, standingDelta: { NT: 15, SA: -10 }, stabilityDelta: 4 };
    const world = (stamp: Record<string, unknown>) => ({ ...stamp, standingPerActor: { player: { NT: 10 } } });
    const on = v101StoryChoiceEffects(world(V101_STAMP), cons, 'player');
    const off = v101StoryChoiceEffects(world(V100_STAMP), cons, 'player');
    const bare = v101StoryChoiceEffects({}, cons, 'player');
    const poor = playerReducer({ money: 3000 }, { type: 'UPDATE_MONEY', payload: on.moneyDelta });
    const rich = playerReducer({ money: 3000 }, { type: 'UPDATE_MONEY', payload: v101StoryChoiceEffects(world(V101_STAMP), { moneyDelta: 8000 }, 'player').moneyDelta });
    const noStanding = v101StoryChoiceEffects(world(V101_STAMP), { moneyDelta: 100 }, 'player');
    return (on.moneyDelta === -5000 && on.standingPerActor?.player.NT === 25 && on.standingPerActor?.player.SA === -10 && poor.money === 0 && rich.money === 11000 && noStanding.standingPerActor === null
      && off.moneyDelta === 0 && off.standingPerActor === null && bare.moneyDelta === 0 && bare.standingPerActor === null && v101StoryChoiceEffects(null, cons, 'player').moneyDelta === 0) || json({ on, off, poor: poor.money, rich: rich.money });
  });
  check('v101ct_13_standing_badge_text', 'The popup says what a choice does to standing in plain words ("Standing: NT +15 · SA −10"); nothing to say gives null', () => {
    const t = v101StandingSummary({ NT: 15, SA: -10, WA: 0 });
    return (t === 'Standing: NT +15 · SA −10' && v101StandingSummary({}) === null && v101StandingSummary(undefined) === null && v101StandingSummary({ NT: Number.NaN }) === null) || String(t);
  });
  check('v101ct_14_story_popup_is_a_surface', 'The story popup is a registered blocking surface that Escape and the UI rescue can close (it was an unregistered full-screen lock)', () => {
    const def = UI_SURFACE_REGISTRY.narrative_decision_modal;
    const manager = new GlobalUISurfaceManager();
    manager.syncWithUIState({ showNarrativeDecision: true });
    const opened = manager.getState().activeBlockingModal;
    const escaped = manager.handleEscapeKey();
    const afterEscape = manager.getState().activeBlockingModal;
    manager.syncWithUIState({ showNarrativeDecision: true });
    manager.executeFullUiRescue();
    const afterRescue = manager.getState().activeBlockingModal;
    manager.closeAllSurfaces();
    return (Boolean(def) && def.isBlocking && def.allowEscapeClose !== false && opened === 'narrative_decision_modal' && escaped && afterEscape === null && afterRescue === null) || json({ opened, escaped, afterEscape, afterRescue });
  });

  // ---- The hint and the scouted preview ---------------------------------------------------------------------------------------------------
  check('v101ct_15_variety_hint', 'The "More challenge variety" hint shows while any of the three switches is off, hides once all are on or it was dismissed, and its button turns exactly the three existing switches on; the defaults stay off', () => {
    const d = createDefaultGameSettings();
    const allOn = { ...d, ...v101ChallengeVarietyPatch() };
    let enabled = 0, dismissed = 0;
    const text = nodeText(V101ChallengeVarietyHintView({ onEnable: () => { enabled += 1; }, onDismiss: () => { dismissed += 1; } }));
    const view = V101ChallengeVarietyHintView({ onEnable: () => { enabled += 1; }, onDismiss: () => { dismissed += 1; } });
    const buttons: Array<{ onClick?: () => void; 'data-testid'?: string }> = [];
    const walk = (n: unknown): void => { if (Array.isArray(n)) n.forEach(walk); else if (React.isValidElement(n)) { const p = (n as React.ReactElement<{ children?: unknown; onClick?: () => void; 'data-testid'?: string }>).props; if (n.type === 'button') buttons.push(p); walk(p.children); } };
    walk(view);
    buttons.forEach(b => b.onClick && b.onClick());
    return (V101_CHALLENGE_VARIETY_KEYS.every(k => d[k] === false && DEFAULT_GAME_SETTINGS[k] === false) && v101ShouldShowChallengeHint(d, false) && !v101ShouldShowChallengeHint(d, true) && !v101ShouldShowChallengeHint(allOn, false)
      && v101ShouldShowChallengeHint({ ...allOn, proceduralChallengesEnabled: false }, false) && json(v101ChallengeVarietyPatch()) === json({ challengeApproachesEnabled: true, expandedChallengeContentEnabled: true, proceduralChallengesEnabled: true })
      && text.includes('More challenge variety is available') && buttons.length === 2 && enabled === 1 && dismissed === 1) || json({ text, buttons: buttons.length, enabled, dismissed });
  });
  check('v101ct_16_hint_dismissal_is_remembered_safely', 'The dismissal is remembered under aussie.v101.challengeHint, survives a read-back, and a blocked or throwing storage never throws', () => {
    const mem = createV99MemoryStorage();
    const before = v101ChallengeHintDismissed(mem);
    const wrote = v101DismissChallengeHint(mem);
    const after = v101ChallengeHintDismissed(mem);
    const blocked: V99StorageLike = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); }, removeItem: () => { throw new Error('blocked'); } };
    return (V101_CHALLENGE_HINT_STORAGE_KEY === 'aussie.v101.challengeHint' && !before && wrote && after && Object.keys(mem.data).join() === V101_CHALLENGE_HINT_STORAGE_KEY && !v101ChallengeHintDismissed(null) && !v101ChallengeHintDismissed(blocked) && !v101DismissChallengeHint(blocked) && !v101DismissChallengeHint(null)) || json({ before, wrote, after });
  });
  check('v101ct_17_scouted_preview_says_it_may_change', 'The scouted next rotation says it may change when challenges are completed (the real panel); with no scouting there is no such line', () => {
    const ctx: ChallengeBoardContext = { settings: { expandedChallengeContentEnabled: true }, seed: 20002, seasonNames: [], completedNames: [], unlockedIds: [] };
    const board = computeChallengeBoard('VIC', 0, ctx), next = computeChallengeBoard('VIC', 1, ctx);
    const panel = (preview: ChallengeBoard | null) => nodeText((ChallengeBoardPanel as unknown as { type: (p: ChallengeBoardPanelProps) => React.ReactElement }).type({ board, day: 1, scoutedPreview: preview, canScout: true, scoutReason: null, theme: { buttonSecondary: '', border: '' }, onScout: () => undefined }));
    const scouted = panel(next), plain = panel(null);
    return (scouted.includes('Next rotation:') && scouted.includes(next.slots[0].name) && /may change/i.test(scouted) && !/may change/i.test(plain) && plain.includes('Scout next rotation')) || json({ scouted, plain });
  });

  // ---- The Daily Challenge with fixed rules ----------------------------------------------------------------------------------------------------
  const dates = Array.from({ length: 60 }, (_, i) => shiftMatchJournalDateKey('2026-11-01', i) as string);
  check('v101ct_18_daily_rules_are_a_pure_function_of_the_date', 'The same date gives the same rules, seed and code every time; the rules are valid (a real character, length, goal, rival, actions, stamp 1010) and the seed is the plain Daily Seed', () => {
    const a = dailyRulesForDate('2026-11-16'), b = dailyRulesForDate('2026-11-16');
    if (!a || !b) return 'no rules';
    const valid = dates.every(k => { const r = dailyRulesForDate(k) as V101DailyRules; return CHARACTERS.some(c => c.name === r.character) && V101_DAILY_LENGTHS.includes(r.totalDays) && V101_DAILY_GOALS.includes(r.winCondition) && Object.prototype.hasOwnProperty.call(AI_DIFFICULTY_PROFILES, r.difficulty) && V101_DAILY_ACTIONS.includes(r.actionsPerDay) && r.rulesVersion === 1010 && r.seed === dailySeedForDateKey(k) && isV101DailyCode(r.code) && r.code.startsWith(`AUS-${k.replace(/-/g, '')}-`); });
    return (json(a) === json(b) && valid && dailyRulesForDate('2026-02-30') === null && dailyRulesForDate('soon') === null && dailyRulesForDate(null) === null && dailyRulesForDate(20261116) === null) || json({ a, valid });
  });
  check('v101ct_19_daily_rules_differ_between_dates', 'Different dates give different rules over a fortnight and a month (not one fixed set), different codes every day, and every goal, length and rival turns up', () => {
    const rules = dates.map(k => dailyRulesForDate(k) as V101DailyRules);
    const distinct = (f: (r: V101DailyRules) => unknown) => new Set(rules.map(f)).size;
    return (new Set(rules.map(r => r.code)).size === dates.length && distinct(r => json([r.character, r.totalDays, r.winCondition, r.difficulty, r.actionsPerDay])) >= 40 && distinct(r => r.winCondition) === V101_DAILY_GOALS.length && distinct(r => r.totalDays) === V101_DAILY_LENGTHS.length && distinct(r => r.difficulty) >= 3 && distinct(r => r.character) >= Math.min(3, CHARACTERS.length)) || json({ codes: new Set(rules.map(r => r.code)).size, combos: distinct(r => json([r.character, r.totalDays, r.winCondition, r.difficulty, r.actionsPerDay])) });
  });
  check('v101ct_20_daily_pins_ignore_the_players_settings', "The pinned settings are the rules' own whatever the player has chosen: a player's classic switch, length, goal and content switches are overridden, the match is stamped 1010, and the pinned settings survive the settings sanitizer", () => {
    const rules = dailyRulesForDate('2026-11-16') as V101DailyRules;
    const own: GameSettingsState = { ...createDefaultGameSettings(), totalDays: 77, winCondition: rules.winCondition === 'money' ? 'regions' : 'money', playerActionsPerDay: 9, classicRulesV100: true, classicRivalV99: true, expandedChallengeContentEnabled: true, proceduralChallengesEnabled: true, challengeApproachesEnabled: true, dailyFixedRulesEnabled: true };
    const patch = v101DailyPinnedSettings(rules);
    const live = sanitizeGameSettings({ ...own, ...patch });
    return (live.totalDays === rules.totalDays && live.winCondition === rules.winCondition && live.playerActionsPerDay === rules.actionsPerDay && live.classicRulesV100 === false && live.classicRivalV99 === false
      && !live.expandedChallengeContentEnabled && !live.proceduralChallengesEnabled && !live.challengeApproachesEnabled && v101RulesVersionForNewMatch({ ...own, ...patch }) === 1010 && v101RulesVersionForNewMatch(own) === 1000
      && json(Object.keys(patch).sort()) === json([...V101_DAILY_PINNED_KEYS].sort()) && live.dailyFixedRulesEnabled === true) || json({ live: [live.totalDays, live.winCondition, live.playerActionsPerDay], rules });
  });
  check('v101ct_21_daily_card_line_and_start', 'The menu says "Daily rules: Tourist · 30 days · Most Money · Medium rival", the Daily button starts the pinned rules (that character, rival and seed), and the start only keeps rules that really are that date\'s', () => {
    const rules = dailyRulesForDate('2026-11-16') as V101DailyRules;
    const line = describeV101DailyRules({ character: 'Tourist', totalDays: 30, winCondition: 'money', difficulty: 'medium', actionsPerDay: 3 });
    const start = v101DailyStartFor(rules);
    const resolved = resolveMatchJournalStart(start);
    const forged = resolveMatchJournalStart({ ...start, dailyRules: { ...rules, code: 'AUS-20261116-ZZZZ' } });
    const wrongSeed = resolveMatchJournalStart({ ...start, seed: start.seed + 1 });
    const plain = resolveMatchJournalStart(matchJournalDailyStart('2026-11-16'));
    return (line === 'Daily rules: Tourist · 30 days · Most Money · Medium rival' && start.mode === 'ai' && start.seed === rules.seed && start.character === rules.character && resolved?.dailyRules?.code === rules.code && resolved.difficulty === rules.difficulty
      && forged?.dailyRules === undefined && wrongSeed?.dailyRules === undefined && plain?.dailyRules === undefined && plain?.difficulty === 'medium') || json({ line, resolved, forged: forged?.dailyRules });
  });

  // ---- Journal comparability and the saved record ------------------------------------------------------------------------------------------------
  const journalDraft = (o: Partial<MatchJournalDraft> = {}): MatchJournalDraft => ({
    mode: 'ai', experienceMode: 'explorer', difficulty: 'medium', character: 'Tourist', seed: 111, winMetric: 'money', playerScore: 1000, rivalScore: 800,
    outcome: 'win', endCause: 'day_limit', daysPlayed: 29, matchLength: 29, scenarioId: null, scenarioTitle: null, dailyKey: null, campaign: false, ...o
  });
  const fileAll = (drafts: MatchJournalDraft[]): MatchJournalRecord => drafts.reduce((record, d, i) => upsertMatchJournalEntry(record, d, 1000 + i, null).record, emptyMatchJournal());
  check('v101ct_22_best_today_compares_like_with_like', '"Best today" counts only runs on the same rules code: another day\'s rules, and a run without fixed rules, never beat it; with no code asked the summary is the V10.0 one (every run on the date)', () => {
    const day = '2026-11-16', seed = dailySeedForDateKey(day);
    const mine = (dailyRulesForDate(day) as V101DailyRules).code, otherCode = 'AUS-20261116-0000';
    const rec = fileAll([
      journalDraft({ dailyKey: day, seed, dailyCode: mine, playerScore: 5000 }), journalDraft({ dailyKey: day, seed, dailyCode: otherCode, playerScore: 9000 }),
      journalDraft({ dailyKey: day, seed, playerScore: 7000 }), journalDraft({ dailyKey: day, seed, dailyCode: mine, playerScore: 6200 })
    ]);
    const s = (code?: string | null) => matchJournalDailySummary(rec.entries, day, 'money', code);
    return (s(mine)?.runs === 2 && s(mine)?.best?.playerScore === 6200 && s(otherCode)?.best?.playerScore === 9000 && s(null)?.runs === 1 && s(null)?.best?.playerScore === 7000
      && s()?.runs === 4 && s()?.best?.playerScore === 9000 && matchJournalDailySummary(rec.entries, 'x', 'money', mine) === null) || json({ mine: s(mine), none: s(null), all: s() });
  });
  check('v101ct_23_menu_card_shows_the_rules_and_best', 'The journal card with the fixed-rules Daily shows the rules and the code on the Daily button and its status counts only that code; without the setting the card is the V10.0 card', () => {
    const day = '2026-11-16', rules = dailyRulesForDate(day) as V101DailyRules;
    const rec = fileAll([journalDraft({ dailyKey: day, seed: rules.seed, dailyCode: rules.code, winMetric: rules.winCondition, playerScore: 4200 }), journalDraft({ dailyKey: day, seed: rules.seed, winMetric: rules.winCondition, playerScore: 99999 })]);
    const input = { todayKey: day, winMetric: 'money' as MatchJournalMetric, scenarioCompletions: 0 };
    const pinned = buildMatchJournalMenuView(rec, { ...input, dailyRules: rules }), plain = buildMatchJournalMenuView(rec, input), tomorrow = buildMatchJournalMenuView(rec, { ...input, dailyRules: dailyRulesForDate('2026-11-17') });
    const text = pinned.daily ? `${pinned.daily.label} ${pinned.daily.status}` : '';
    return (pinned.daily?.pinned === true && pinned.daily.start.dailyRules?.code === rules.code && text.includes('Daily rules:') && text.includes(rules.code) && text.includes(formatMatchJournalScore(rules.winCondition, 4200)) && !text.includes('99,999')
      && plain.daily?.pinned === undefined && plain.daily?.start.dailyRules === undefined && plain.daily?.label.includes('seed #') && !plain.daily?.label.includes('AUS-') && tomorrow.daily?.pinned === undefined) || json({ text, plain: plain.daily?.label });
  });
  check('v101ct_24_journal_entry_records_the_code', 'A match started as the fixed-rules Daily is filed with its date and rules code, even against a Hard rival; an ordinary match is filed exactly as before (no code key); a bad code is dropped', () => {
    const rules = { ...(dailyRulesForDate('2026-11-16') as V101DailyRules), difficulty: 'hard' };
    const base: MatchJournalDraftInput = {
      selectedMode: 'ai', scenarioActive: false, scenarioId: null, scenarioVictory: null, experienceMode: 'explorer', difficulty: 'hard', characterName: rules.character, seed: rules.seed, winCondition: rules.winCondition,
      outcome: { playerWon: true, playerValue: 5000, aiValue: 3000, endCause: 'day_limit' }, matchEnd: null, day: 30, totalDays: 30, dailyCandidateKeys: ['2026-11-16'], campaignChapter: false
    };
    const daily = buildMatchJournalDraft({ ...base, dailyChallenge: v101DailyChallengeRecordOf(rules) }) as MatchJournalDraft;
    const ordinary = buildMatchJournalDraft(base) as MatchJournalDraft;
    const filed = upsertMatchJournalEntry(emptyMatchJournal(), daily, 5, null).record.entries[0];
    const bad = sanitizeMatchJournalEntry({ ...filed, dailyCode: 'AUS-nope' }), noKey = sanitizeMatchJournalEntry({ ...filed, dailyKey: null });
    return (daily.dailyKey === '2026-11-16' && daily.dailyCode === rules.code && ordinary.dailyKey === null && !('dailyCode' in ordinary) && filed.dailyCode === rules.code && bad !== null && !('dailyCode' in bad) && noKey !== null && !('dailyCode' in noKey)
      && json(sanitizeMatchJournal(JSON.parse(json(upsertMatchJournalEntry(emptyMatchJournal(), daily, 5, null).record))).entries[0]) === json(filed)) || json({ daily, ordinary, bad });
  });
  check('v101ct_25_daily_record_survives_a_save', 'A save carries the Daily the match was started as (gameState.dailyChallenge): it round-trips through the real loader, junk is dropped, the key is listed for the save rung, and a pre-V10.1 file that carries it is cleaned', () => {
    const rules = dailyRulesForDate('2026-11-16') as V101DailyRules;
    const record = v101DailyChallengeRecordOf(rules);
    const fixture = (extra: Record<string, unknown>, version: string = GAME_VERSION): SaveGameData => {
      const f: SaveGameData = JSON.parse(json(createV95SaveFixture()));
      f.metadata = { ...f.metadata, gameVersion: version };
      f.gameState = { ...(f.gameState as unknown as Record<string, unknown>), ...extra } as unknown as SaveGameData['gameState'];
      return f;
    };
    const load = (d: SaveGameData) => { const tx = prepareSaveLoadTransaction(json(d)); return tx.ok ? (tx.data as SaveGameData).gameState as unknown as Record<string, unknown> : null; };
    const good = load(fixture({ rulesVersion: 1010, dailyChallenge: record }));
    const junk = load(fixture({ rulesVersion: 1010, dailyChallenge: { ...record, code: 'AUS-20260101-ABCD', totalDays: 'x' } }));
    const none = load(fixture({ rulesVersion: 1010 }));
    const old = migrateSaveTo1010(fixture({ rulesVersion: 1000, dailyChallenge: record }, '10.0.0'));
    return (good !== null && json(good.dailyChallenge) === json(record) && junk !== null && junk.dailyChallenge === undefined && none !== null && none.dailyChallenge === undefined && V101_ADDED_STATE_KEYS.includes('dailyChallenge')
      && old.changed && !('dailyChallenge' in (old.data.gameState as unknown as Record<string, unknown>)) && json(readV101DailyChallenge({ dailyChallenge: record })) === json(record) && readV101DailyChallenge({ dailyChallenge: 'x' }) === null && readV101DailyChallenge(null) === null) || json({ good: good?.dailyChallenge, junk: junk?.dailyChallenge });
  });
  check('v101ct_26_own_rules_come_back', "The player's own values of the pinned keys are remembered (memory and storage) and read back; a blocked storage never throws; only pinned keys are ever read back", () => {
    const rules = dailyRulesForDate('2026-11-16') as V101DailyRules;
    const own: GameSettingsState = { ...createDefaultGameSettings(), totalDays: 45, winCondition: 'netWorth', playerActionsPerDay: 4, classicRulesV100: true };
    const patch = v101DailyPinnedSettings(rules);
    const values = v101DailyOwnValues(own, patch);
    const mem = createV99MemoryStorage();
    const wrote = writeV101DailyRestore(mem, values);
    const back = readV101DailyRestore(mem);
    const evil = createV99MemoryStorage({ [V101_DAILY_RESTORE_STORAGE_KEY]: json({ totalDays: 12, matchJournalEnabled: false, money: 5, classicRulesV100: true, winCondition: { a: 1 } }) });
    const filtered = readV101DailyRestore(evil);
    const blocked: V99StorageLike = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); }, removeItem: () => { throw new Error('x'); } };
    const cleared = clearV101DailyRestore(mem);
    return (values.totalDays === 45 && values.winCondition === 'netWorth' && values.classicRulesV100 === true && wrote && json(back) === json(values) && json(filtered) === json({ totalDays: 12, classicRulesV100: true })
      && cleared && readV101DailyRestore(mem) === null && readV101DailyRestore(blocked) === null && !writeV101DailyRestore(blocked, values) && !clearV101DailyRestore(blocked) && !clearV101DailyRestore(null)) || json({ values, back, filtered });
  });
  check('v101ct_27_defaults_and_switches_untouched', 'Nothing is on by default: the Daily switch and the three challenge-variety switches are off, and the classic switch still stamps a new match with the V10.0 rules', () => {
    const d = createDefaultGameSettings();
    return (d.dailyFixedRulesEnabled === false && DEFAULT_GAME_SETTINGS.dailyFixedRulesEnabled === false && V101_CHALLENGE_VARIETY_KEYS.every(k => d[k] === false) && v101RulesVersionForNewMatch({ classicRulesV100: true }) === 1000 && v101RulesVersionForNewMatch(d) === 1010) || 'a default changed';
  });
  return results;
}

