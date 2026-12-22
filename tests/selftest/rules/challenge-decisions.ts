// <imports> written by `npm run imports`: do not edit this block
import { applyCommittedActionToAiMemories, createFreshAiMemories } from '../../../src/game/rival/memory';
import { REGIONAL_RESOURCES } from '../../../src/game/data/regions-challenges-goods';
import {
  type ActionTransitionResult, type CanonicalGameState, computeChallengeRewardCore, computeChallengeSuccessChanceCore, type GameAction,
  getActionPointCost, normalizeActionPointId, reduceGameAction,
} from '../../../src/game/data/types';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { initialPlayerState } from '../../../src/game/rules/actions-and-reducer';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createV95SaveFixture, V95_MATCH_SCOPED_SETTING_KEYS, v95WithIsolatedGlobals, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import {
  allRegisteredChallengeDefinitions, applyApproachRelationshipDeltas, applyApproachResolutionToActor, applyReputationDeltas, applyReputationToShopPrice,
  APPROACH_STYLE_LABEL, type ApproachActorLike, approachDebuffPenalty, approachMemoryActionType, type ApproachPlanContext, buildAllApproachPlans,
  buildChallengeAdvisorAnswer, buildChallengeApproachPlan, buildCoPilotApproachCandidates, chainsForChallenge, CHALLENGE_CHAIN_BY_ID, CHALLENGE_CHAINS,
  CHALLENGE_FOLLOW_UPS, CHALLENGE_REGION_CODES, type ChallengeApproachPlan, type ChallengeApproachStyle, type ChallengeStat, chooseAiApproach,
  computeApproachOdds, computeChainProgress, deriveApproachRiskAppetite, detectChallengeAdvisorQuery, getActorRegionalReputation, getChallengeDefinition,
  getChallengeDefinitionByName, isChallengeDebuffId, isChallengeDefinitionVisible, isChallengeRegionCode, LEGACY_CHALLENGE_APPROACHES,
  LEGACY_CHALLENGE_DEFINITIONS, legacyStatForType, listRegionChallengeDefinitions, newlyCompletedChains, readLegacyRegionChallenges, reputationOddsBonus,
  reputationPriceMultiplier, resolveApproachSideEffects, resolveCanonicalChallengeApproach, sanitizeRegionalReputation, scaleAdverseEventMultiplier,
  scaleFavourableEventMultiplier, toChallengeDefinition, toLegacyChallenge,
} from '../../../src/game/rules/challenge-decisions';
// </imports>
export const CHALLENGE_STATS: readonly ChallengeStat[] = ['strength', 'charisma', 'luck', 'intelligence'];

export function runV96ChallengeDecisionSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const stats3 = { strength: 3, charisma: 3, luck: 3, intelligence: 3 };
  const legacyAll = CHALLENGE_REGION_CODES.flatMap(code => readLegacyRegionChallenges(code).map(c => ({ code, c })));
  const validItems = new Set(Object.values(REGIONAL_RESOURCES).flat());
  const blue = getChallengeDefinitionByName('Tour the Blue Mountains');
  const ctx = (o: Partial<ApproachPlanContext> = {}): ApproachPlanContext => ({ stats: stats3, characterName: null, level: 1, situational: 0, eventBonus: 0, reputation: 50, debuffs: [], wager: 200, ...o });

  check('cd01_legacy_registry', '32 legacy challenges converted with 2–3 approaches and unique ids', () => {
    const ids = new Set(LEGACY_CHALLENGE_DEFINITIONS.map(d => d.id));
    const bad = LEGACY_CHALLENGE_DEFINITIONS.filter(d => d.approaches.length < 2 || d.approaches.length > 3);
    return (LEGACY_CHALLENGE_DEFINITIONS.length === 32 && ids.size === 32 && bad.length === 0) || `n=${LEGACY_CHALLENGE_DEFINITIONS.length} ids=${ids.size} bad=${bad.map(d => d.id).join(',')}`;
  });
  check('cd02_converter_roundtrip', 'toLegacyChallenge(toChallengeDefinition(x)) keeps name, difficulty, reward and type for all 32', () => {
    const bad = legacyAll.filter(({ code, c }) => { const l = toLegacyChallenge(toChallengeDefinition(code, c)); return l.name !== c.name || l.difficulty !== c.difficulty || l.reward !== c.reward || l.type !== c.type; });
    return bad.length === 0 || bad.map(b => b.c.name).join(', ');
  });
  check('cd03_all_authored', 'Every V9.5 challenge has hand-written approaches (none synthesized)', () => {
    const missing = legacyAll.filter(({ c }) => !LEGACY_CHALLENGE_APPROACHES[c.name]);
    const extra = Object.keys(LEGACY_CHALLENGE_APPROACHES).filter(n => !legacyAll.some(x => x.c.name === n));
    return (missing.length === 0 && extra.length === 0) || `missing=${missing.map(m => m.c.name).join(',')} extra=${extra.join(',')}`;
  });
  const allDefs = allRegisteredChallengeDefinitions();
  check('cd04_approach_fields_valid', 'Approach stats, styles, rewards, fees and failure shares are valid; ids unique per challenge', () => {
    const bad: string[] = [];
    allDefs.forEach(d => {
      const ids = new Set(d.approaches.map(a => a.id));
      if (ids.size !== d.approaches.length) bad.push(`${d.id}:dup`);
      d.approaches.forEach(a => {
        if (!CHALLENGE_STATS.includes(a.stat) || !(a.style in APPROACH_STYLE_LABEL) || !(a.rewardMultiplier >= 1 && a.rewardMultiplier <= 4) || !(a.failureWagerShare >= 0 && a.failureWagerShare <= 1) || a.upfrontCost < 0 || Math.abs(a.difficultyShift) > 1 || !a.label || !a.description) bad.push(`${d.id}.${a.id}`);
      });
    });
    return bad.length === 0 || bad.slice(0, 6).join(', ');
  });
  check('cd05_side_effect_refs', 'Side effects reference real regions, sellable items, known debuffs and existing unlock targets', () => {
    const bad: string[] = [];
    allDefs.forEach(d => d.approaches.forEach(a => a.sideEffects.forEach(fx => {
      if (fx.kind === 'reputation' && !isChallengeRegionCode(fx.region)) bad.push(`${d.id}.${a.id}:region`);
      if (fx.kind === 'item' && !validItems.has(fx.item)) bad.push(`${d.id}.${a.id}:item ${fx.item}`);
      if (fx.kind === 'debuff' && (!isChallengeDebuffId(fx.debuff) || fx.days < 1)) bad.push(`${d.id}.${a.id}:debuff`);
      if (fx.kind === 'unlock' && !getChallengeDefinition(fx.challengeId)) bad.push(`${d.id}.${a.id}:unlock ${fx.challengeId}`);
    })));
    return bad.length === 0 || bad.slice(0, 6).join(', ');
  });
  check('cd06_follow_ups', 'Follow-ups are hidden, unique, in valid regions and either chain steps or unlock targets', () => {
    const unlockTargets = new Set(allDefs.flatMap(d => d.approaches.flatMap(a => a.sideEffects.filter(fx => fx.kind === 'unlock').map(fx => fx.kind === 'unlock' ? fx.challengeId : ''))));
    const bad = CHALLENGE_FOLLOW_UPS.filter(d => !d.hiddenUntilUnlocked || !isChallengeRegionCode(d.region) || (!chainsForChallenge(d.id).length && !unlockTargets.has(d.id)));
    const names = new Set(allDefs.map(d => d.name));
    return (bad.length === 0 && names.size === allDefs.length && CHALLENGE_FOLLOW_UPS.length >= 12) || `bad=${bad.map(b => b.id).join(',')} names=${names.size}/${allDefs.length}`;
  });
  check('cd07_chains', '≥8 chains, every step exists, step 1 is a V9.5 challenge, ≥4 cross regions', () => {
    const legacyIds = new Set(LEGACY_CHALLENGE_DEFINITIONS.map(d => d.id));
    const bad = CHALLENGE_CHAINS.filter(c => c.steps.length < 2 || !legacyIds.has(c.steps[0]) || c.steps.some(s => !getChallengeDefinition(s)));
    const cross = CHALLENGE_CHAINS.filter(c => new Set(c.steps.map(s => getChallengeDefinition(s)?.region)).size > 1).length;
    return (CHALLENGE_CHAINS.length >= 8 && bad.length === 0 && cross >= 4) || `chains=${CHALLENGE_CHAINS.length} bad=${bad.map(b => b.id).join(',')} cross=${cross}`;
  });
  check('cd08_odds_parity', 'Neutral approach odds equal computeChallengeSuccessChanceCore for every V9.5 challenge and several stat lines', () => {
    const profiles = [stats3, { strength: 5, charisma: 2, luck: 4, intelligence: 6 }, { strength: 9, charisma: 9, luck: 9, intelligence: 9 }];
    const bad: string[] = [];
    legacyAll.forEach(({ c }) => profiles.forEach((st, pi) => [0, 3].forEach(level => ['Tourist', 'Explorer'].forEach(ch => {
      const core = computeChallengeSuccessChanceCore({ difficulty: c.difficulty, type: c.type, stats: st, characterName: ch, level, weatherEffect: 0.05, eventBonus: 0.1 });
      const mine = computeApproachOdds({ difficulty: c.difficulty, stat: legacyStatForType(c.type), stats: st, characterName: ch, level, situational: 0.15, eventBonus: 0.1, reputation: 50 }).final;
      if (Math.abs(core - mine) > 1e-9) bad.push(`${c.name}/p${pi}/l${level}/${ch}`);
    }))));
    return bad.length === 0 || bad.slice(0, 4).join(', ');
  });
  check('cd09_stat_drives_odds', 'A higher approach stat raises the odds', () => {
    const lo = computeApproachOdds({ difficulty: 2, stat: 'strength', stats: { ...stats3, strength: 2 } }).final;
    const hi = computeApproachOdds({ difficulty: 2, stat: 'strength', stats: { ...stats3, strength: 8 } }).final;
    return hi > lo || `${lo} vs ${hi}`;
  });
  check('cd10_difficulty_shift', 'A harder approach (positive shift) lowers the odds; an easier one raises them', () => {
    const base = computeApproachOdds({ difficulty: 2, stat: 'luck', stats: stats3 }).final;
    const hard = computeApproachOdds({ difficulty: 2, stat: 'luck', stats: stats3, difficultyShift: 0.5 }).final;
    const easy = computeApproachOdds({ difficulty: 2, stat: 'luck', stats: stats3, difficultyShift: -0.5 }).final;
    return (hard < base && easy > base) || `${hard} ${base} ${easy}`;
  });
  check('cd11_reputation_odds', 'Reputation moves odds by at most ±10% (0 → −10%, 50 → 0, 100 → +10%)', () =>
    (Math.abs(reputationOddsBonus(0) + 0.1) < 1e-9 && reputationOddsBonus(50) === 0 && Math.abs(reputationOddsBonus(100) - 0.1) < 1e-9 && reputationOddsBonus(250) === reputationOddsBonus(100)) || 'bonus wrong');
  check('cd12_clamps', 'Odds clamp to [10%, cap] with the cap honoured', () => {
    const floor = computeApproachOdds({ difficulty: 3, stat: 'charisma', stats: { ...stats3, charisma: 1 }, difficultyShift: 1, reputation: 0, debuffs: [{ type: 'exhaustion', remainingDays: 1 }, { type: 'bad_press', remainingDays: 1 }] });
    const ceil = computeApproachOdds({ difficulty: 1, stat: 'charisma', stats: { ...stats3, charisma: 20 }, level: 10, cap: 0.98 });
    return (floor.final === 0.1 && floor.clamped === 'floor' && ceil.final === 0.98 && ceil.clamped === 'ceiling') || `${floor.final} ${ceil.final}`;
  });
  check('cd13_debuffs', 'Injury hits only Strength, bad press only Charisma, exhaustion everything', () => {
    const d = (type: string) => [{ type, remainingDays: 2 }];
    return (approachDebuffPenalty(d('injury'), 'strength') === 0.1 && approachDebuffPenalty(d('injury'), 'luck') === 0 && approachDebuffPenalty(d('bad_press'), 'charisma') === 0.08 && approachDebuffPenalty(d('bad_press'), 'strength') === 0 && approachDebuffPenalty(d('exhaustion'), 'intelligence') === 0.05 && approachDebuffPenalty([{ type: 'injury', remainingDays: 0 }], 'strength') === 0) || 'penalties wrong';
  });
  check('cd14_why_lines', '"Why these odds" lists base, stat and difficulty, plus reputation and conditions when they apply', () => {
    const b = computeApproachOdds({ difficulty: 2, stat: 'intelligence', stats: stats3, reputation: 80, debuffs: [{ type: 'exhaustion', remainingDays: 1 }] });
    return (b.lines[0].startsWith('Base') && b.lines.some(l => l.includes('Intelligence')) && b.lines.some(l => l.startsWith('Difficulty')) && b.lines.some(l => l.includes('reputation')) && b.lines.some(l => l.startsWith('Conditions'))) || b.lines.join(' | ');
  });
  check('cd15_plan_money', 'Plan money: payout floor(w×m), loss round(w×share), EV and volatility consistent', () => {
    if (!blue) return 'Blue Mountains missing';
    const guide = blue.approaches.find(a => a.id === 'guide');
    if (!guide) return 'guide missing';
    const plan = buildChallengeApproachPlan(blue, guide, ctx({ wager: 250 }));
    const ev = plan.successChance * plan.basePayout - (1 - plan.successChance) * plan.failureLoss - plan.upfrontCost;
    return (plan.basePayout === Math.floor(250 * guide.rewardMultiplier) && plan.failureLoss === Math.round(250 * guide.failureWagerShare) && Math.abs(plan.expectedValue - ev) < 1e-9 && plan.volatility > 0 && plan.upfrontCost === 100) || JSON.stringify([plan.basePayout, plan.failureLoss, plan.expectedValue]);
  });
  check('cd16_side_effect_triggers', 'Success effects fire on success only, failure effects on failure only', () => {
    if (!blue) return 'missing';
    const hike = buildChallengeApproachPlan(blue, blue.approaches[0], ctx());
    const s = resolveApproachSideEffects(hike, true); const f = resolveApproachSideEffects(hike, false);
    return (s.debuffs.length === 0 && f.debuffs.length === 1 && f.debuffs[0].debuff === 'injury' && f.debuffs[0].days === 2) || JSON.stringify([s.debuffs, f.debuffs]);
  });
  check('cd17_base_reputation', 'Every success adds +2 reputation in the challenge region; failures add none by default', () => {
    if (!blue) return 'missing';
    const plan = buildChallengeApproachPlan(blue, blue.approaches[2], ctx());
    const s = resolveApproachSideEffects(plan, true); const f = resolveApproachSideEffects(plan, false);
    return (s.reputation.NSW === 6 && f.reputation.NSW === undefined) || JSON.stringify([s.reputation, f.reputation]);
  });
  check('cd18_apply_reputation', 'applyReputationDeltas defaults to 50 and clamps to 0–100', () => {
    const r = applyReputationDeltas({ NSW: 98, QLD: 3 }, { NSW: 9, QLD: -10, VIC: 4 });
    return (r.NSW === 100 && r.QLD === 0 && r.VIC === 54) || JSON.stringify(r);
  });
  check('cd19_sanitize_reputation', 'sanitizeRegionalReputation drops unknown regions and non-numbers', () => {
    const r = sanitizeRegionalReputation({ NSW: 70.4, XYZ: 5, QLD: 'high', TAS: 140, VIC: Number.NaN });
    return (JSON.stringify(r) === JSON.stringify({ NSW: 70, TAS: 100 }) && JSON.stringify(sanitizeRegionalReputation(null)) === '{}') || JSON.stringify(r);
  });
  check('cd20_shop_prices', 'Shop multiplier 0.9 at 100, 1.0 at 50, 1.1 at 0; unchanged while approaches are off', () => {
    const a = { regionalReputation: { NSW: 100 } };
    return (Math.abs(reputationPriceMultiplier(100) - 0.9) < 1e-9 && reputationPriceMultiplier(50) === 1 && Math.abs(reputationPriceMultiplier(0) - 1.1) < 1e-9 && applyReputationToShopPrice(200, a, 'NSW', { challengeApproachesEnabled: false }) === 200 && applyReputationToShopPrice(200, a, 'NSW', { challengeApproachesEnabled: true }) === 180) || 'shop wrong';
  });
  check('cd21_event_scaling', 'Event scaling is exactly 1× at reputation 50; helpful effects grow and harmful ones shrink with reputation', () =>
    (Math.abs(scaleFavourableEventMultiplier(1.4, 50) - 1.4) < 1e-12 && Math.abs(scaleAdverseEventMultiplier(1.4, 50) - 1.4) < 1e-12 && scaleFavourableEventMultiplier(1.4, 100) > 1.4 && scaleAdverseEventMultiplier(1.4, 100) < 1.4 && scaleAdverseEventMultiplier(1.4, 0) > 1.4) || 'scaling wrong');
  check('cd22_chain_visibility', 'Hidden chain steps appear only after the steps before them are done', () => {
    const lady = getChallengeDefinition('qld_night_snorkel_at_lady_elliot_island');
    if (!lady) return 'missing';
    const before = isChallengeDefinitionVisible(lady, [], []);
    const after = isChallengeDefinitionVisible(lady, ['Tour Great Barrier Reef'], []);
    const prog = computeChainProgress(CHALLENGE_CHAIN_BY_ID.reef_to_rainforest, ['Explore Daintree Rainforest']);
    return (!before && after && prog.stepsDone === 0 && !prog.completed) || JSON.stringify([before, after, prog]);
  });
  check('cd23_chain_completion_once', 'newlyCompletedChains reports a chain exactly when its last step completes', () => {
    const steps = ['Visit Uluru', 'Kings Canyon Rim Walk'];
    const done = newlyCompletedChains(steps, [...steps, 'Cross the Lake Eyre salt flats']).map(c => c.id);
    const again = newlyCompletedChains([...steps, 'Cross the Lake Eyre salt flats'], [...steps, 'Cross the Lake Eyre salt flats', 'Visit Uluru']).map(c => c.id);
    return (done.join(',') === 'red_centre_odyssey' && again.length === 0) || JSON.stringify([done, again]);
  });
  check('cd24_unlock_effect', 'An unlock side effect makes its secret challenge visible', () => {
    const gc = getChallengeDefinition('nsw_walk_the_grand_canyon_track');
    if (!gc || !blue) return 'missing';
    const plan = buildChallengeApproachPlan(blue, blue.approaches[1], ctx());
    const patch = applyApproachResolutionToActor({ unlockedChallengeIds: [] }, resolveApproachSideEffects(plan, true));
    return (!isChallengeDefinitionVisible(gc, [], []) && isChallengeDefinitionVisible(gc, [], patch.unlockedChallengeIds)) || JSON.stringify(patch.unlockedChallengeIds);
  });
  check('cd25_region_list_flag', 'Region list: flag off = the V9.5 four (same names); on adds only visible follow-ups', () => {
    const off = listRegionChallengeDefinitions('NT', { settings: { challengeApproachesEnabled: false }, completedNames: ['Visit Uluru'], unlockedIds: [] }).map(d => d.name);
    const on = listRegionChallengeDefinitions('NT', { settings: { challengeApproachesEnabled: true }, completedNames: ['Visit Uluru'], unlockedIds: [] }).map(d => d.name);
    const legacy = readLegacyRegionChallenges('NT').map(c => c.name);
    return (JSON.stringify(off) === JSON.stringify(legacy) && on.length === 5 && on.includes('Kings Canyon Rim Walk') && !on.includes('Arnhem Land rock-art walk with a ranger')) || JSON.stringify([off, on]);
  });
  check('cd26_appetite', 'Risk appetite: aggressive > balanced > saver; money-focused lowers it; rivalry raises it; bounded ±1', () => {
    const ag = deriveApproachRiskAppetite({ personality: 'aggressive' }); const ba = deriveApproachRiskAppetite({ personality: 'balanced' }); const sa = deriveApproachRiskAppetite({ personality: 'saver' });
    const money = deriveApproachRiskAppetite({ aiStrategy: 'money-focused' }); const riv = deriveApproachRiskAppetite({ rivalry: 100 });
    const extreme = deriveApproachRiskAppetite({ personality: 'aggressive', mood: 'aggressive', rivalry: 100, wealthRatio: 0.5, aiStrategy: 'challenge-focused' });
    return (ag > ba && ba > sa && money < 0 && riv > 0 && extreme <= 1) || JSON.stringify([ag, ba, sa, money, riv, extreme]);
  });
  check('cd27_ai_style_choice', 'On the Blue Mountains an aggressive AI picks the high-variance hike, a saver the guide', () => {
    if (!blue) return 'missing';
    const plans = buildAllApproachPlans(blue, ctx({ stats: { strength: 5, charisma: 3, luck: 3, intelligence: 4 }, wager: 400 }));
    const bold = chooseAiApproach(plans, deriveApproachRiskAppetite({ personality: 'aggressive', mood: 'aggressive', rivalry: 80 }));
    const safe = chooseAiApproach(plans, deriveApproachRiskAppetite({ personality: 'saver', aiStrategy: 'money-focused' }));
    const maxVol = plans.reduce((a, b) => (b.volatility > a.volatility ? b : a));
    const minVol = plans.reduce((a, b) => (b.volatility < a.volatility ? b : a));
    return (bold?.plan.approachId === maxVol.approachId && safe?.plan.approachId === minVol.approachId && bold.plan.approachId !== safe.plan.approachId) || JSON.stringify([bold?.plan.approachId, safe?.plan.approachId, maxVol.approachId, minVol.approachId]);
  });
  check('cd28_ai_deterministic', 'The AI choice is identical across repeated calls and JSON clones', () => {
    if (!blue) return 'missing';
    const plans = buildAllApproachPlans(blue, ctx());
    const a = chooseAiApproach(plans, 0.3); const b = chooseAiApproach(JSON.parse(JSON.stringify(plans)) as ChallengeApproachPlan[], 0.3);
    return (a?.plan.approachId === b?.plan.approachId && JSON.stringify(a?.scores) === JSON.stringify(b?.scores)) || 'differs';
  });
  check('cd29_memory_beliefs', 'Approach choices feed AI belief models: bold→aggressive, steady→economic, social→cooperative', () => {
    const top = (style: ChallengeApproachStyle) => {
      let m = createFreshAiMemories(['ai']);
      for (let t = 1; t <= 6; t++) m = applyCommittedActionToAiMemories(m, { actionType: approachMemoryActionType(style), actorId: 'player', regionId: 'NSW', success: true, turn: t, summary: 's', stableKey: `k_${style}_${t}` }, [{ id: 'ai', kind: 'ai', isAi: true }]);
      const beliefs = m.ai.opponentModels.player.beliefs;
      return Object.values(beliefs).sort((x, y) => y.value - x.value || x.key.localeCompare(y.key))[0].key;
    };
    return (top('bold') === 'aggressive' && top('steady') === 'economic' && top('social') === 'cooperative' && top('clever') === 'economic') || [top('bold'), top('steady'), top('social'), top('clever')].join(',');
  });
  check('cd30_relationship_deltas', 'Relationship side effects change only AI observers, clamped 0–100', () => {
    const m = applyApproachRelationshipDeltas(createFreshAiMemories(['ai', 'ally_ai']), 'player', ['ai', 'player'], [{ field: 'respect', delta: 3 }, { field: 'rivalry', delta: 150 }], 4);
    const rel = m.ai.relationships.player;
    return (rel.respect === 53 && rel.rivalry === 100 && !m.ally_ai.relationships.player && !m.player) || JSON.stringify(rel);
  });
  const actor = (o: Partial<ApproachActorLike> = {}): ApproachActorLike => ({ money: 1000, stats: stats3, level: 1, character: { name: 'Explorer' }, currentRegion: 'NSW', challengesCompleted: [], completedThisSeason: [], challengeMastery: {}, consecutiveWins: 0, debuffs: [], inventory: [], masteryUnlocks: [], ...o });
  check('cd31_canonical_success_failure', 'Canonical resolve: success pays reward − fee; failure loses the share + fee', () => {
    const s = resolveCanonicalChallengeApproach(actor(), { challengeId: 'nsw_tour_the_blue_mountains', approachId: 'guide', wager: 200 }, () => 0);
    const f = resolveCanonicalChallengeApproach(actor(), { challengeId: 'nsw_tour_the_blue_mountains', approachId: 'guide', wager: 200 }, () => 0.999);
    const reward = computeChallengeRewardCore({ wager: 200, rewardMultiplier: 1.8, characterName: 'Explorer', masteryCount: 1 }).reward;
    return (s.ok && s.success && s.moneyDelta === reward - 100 && s.xpGain === 40 && f.ok && !f.success && f.moneyDelta === -(80 + 100) && f.resolution?.unlocks.length === 0 && s.resolution?.unlocks[0] === 'nsw_walk_the_grand_canyon_track') || JSON.stringify([s.moneyDelta, f.moneyDelta, reward]);
  });
  check('cd32_canonical_rejects', 'Canonical resolve rejects unknown ids, wrong region, locked follow-ups and short money — without drawing', () => {
    let draws = 0; const d = () => { draws += 1; return 0; };
    const r1 = resolveCanonicalChallengeApproach(actor(), { challengeId: 'nope', approachId: 'x' }, d);
    const r2 = resolveCanonicalChallengeApproach(actor(), { challengeId: 'nsw_tour_the_blue_mountains', approachId: 'zzz' }, d);
    const r3 = resolveCanonicalChallengeApproach(actor({ currentRegion: 'QLD' }), { challengeId: 'nsw_tour_the_blue_mountains', approachId: 'guide' }, d);
    const r4 = resolveCanonicalChallengeApproach(actor(), { challengeId: 'nsw_walk_the_grand_canyon_track', approachId: 'loop' }, d);
    const r5 = resolveCanonicalChallengeApproach(actor({ money: 60 }), { challengeId: 'nsw_tour_the_blue_mountains', approachId: 'guide', wager: 50 }, d);
    return (!r1.ok && !r2.ok && !r3.ok && !r4.ok && !r5.ok && draws === 0) || JSON.stringify([r1.reason, r2.reason, r3.reason, r4.reason, r5.reason, draws]);
  });
  check('cd33_reducer_gate', "reduceGameAction 'challenge_approach' runs only with the flag on", () => {
    const bundle = (on: boolean) => ({ gameState: { gameMode: 'game', selectedMode: 'ai', currentTurn: 'player', turnCounter: 3 }, player: { ...initialPlayerState, id: 'player', kind: 'human', money: 1000, currentRegion: 'NSW', actionsUsedThisTurn: 0 }, aiPlayer: { ...initialPlayerState, id: 'ai', kind: 'ai', isAi: true }, gameSettings: { ...DEFAULT_GAME_SETTINGS, experienceMode: 'full', challengeApproachesEnabled: on } });
    const act = { type: 'challenge_approach', actorId: 'player', parameters: { challengeId: 'nsw_tour_the_blue_mountains', approachId: 'guide', wager: 100 } };
    const off = v95WithIsolatedGlobals(() => reduceGameAction(bundle(false) as unknown as CanonicalGameState, act as unknown as GameAction));
    const on = v95WithIsolatedGlobals(() => reduceGameAction(bundle(true) as unknown as CanonicalGameState, act as unknown as GameAction));
    const money = (r: ActionTransitionResult) => Number((r.nextState as unknown as { player?: { money?: number } }).player?.money);
    return (!off.success && on.success && money(on) !== 1000) || JSON.stringify([off.success, on.success, money(on)]);
  });
  check('cd34_copilot_candidates', 'Co-Pilot proposes the best approach with odds and chain notes', () => {
    const cands = buildCoPilotApproachCandidates({ actor: actor({ currentRegion: 'NT', challengesCompleted: ['Visit Uluru'] }), world: { weather: 'Sunny', season: 'Summer', activeEvents: [] }, cash: 1000, reserve: 250, apRemaining: 3, makeId: (c, s) => `c${c}_${s}` });
    return (cands.length >= 1 && cands.length <= 2 && cands.every(c => c.actionType === 'challenge_approach' && /%\)$/.test(c.title) && typeof c.parameters?.approachId === 'string') && cands.some(c => /step/.test(c.description) || /Rim Walk|Uluru|Kakadu|Crocodile|Florence/.test(c.title))) || JSON.stringify(cands.map(c => c.title));
  });
  check('cd35_advisor_detector', 'Ask-the-Game detector maps approach, chain and reputation questions', () =>
    (detectChallengeAdvisorQuery('What is the best approach for the Blue Mountains?') === 'approach' && detectChallengeAdvisorQuery('which challenge should I do') === 'approach' && detectChallengeAdvisorQuery('what challenge chains are there') === 'chains' && detectChallengeAdvisorQuery('how is my reputation in NSW?') === 'reputation' && detectChallengeAdvisorQuery('sell my wool') === null) || 'detector wrong');
  check('cd36_advisor_answers', 'Advisor answers name best approaches, chain progress and all eight regions', () => {
    const a = buildChallengeAdvisorAnswer('best approach', 'approach', { actor: actor(), region: 'NSW', wager: 200 });
    const c = buildChallengeAdvisorAnswer('chains', 'chains', { actor: actor({ challengesCompleted: ['Visit Uluru'] }), region: 'NT', wager: 200 });
    const r = buildChallengeAdvisorAnswer('reputation', 'reputation', { actor: actor({ regionalReputation: { NSW: 90 } }), region: 'NSW', wager: 200 });
    return (a.lines.some(l => l.startsWith('Tour the Blue Mountains: best is')) && c.lines.some(l => l.includes('Red Centre Odyssey: 1/3')) && r.lines.filter(l => /^[A-Z]{2,3}: \d+\/100/.test(l)).length === 8 && r.lines[0].startsWith('NSW: 90/100') && a.grounded) || JSON.stringify([a.lines[0], c.lines[2], r.lines[0]]);
  });
  check('cd37_settings', 'challengeApproachesEnabled defaults OFF, is registered, match-scoped and indexed', () =>
    (DEFAULT_GAME_SETTINGS.challengeApproachesEnabled === false && SMART_CONTROLLABLE_SETTINGS_REGISTRY.some(s => s.key === 'challengeApproachesEnabled') && (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('challengeApproachesEnabled') && SETTINGS_HUB_SECTION_INDEX.some(s => (s.fieldKeys as readonly string[]).includes('challengeApproachesEnabled'))) || 'settings wiring missing');
  check('cd38_save_roundtrip', 'Reputation and unlocks survive validateSaveDataCore; bad values are sanitized; V9.5 saves load without them', () => {
    const f = JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData;
    const p = f.player as unknown as Record<string, unknown>;
    p.regionalReputation = { NSW: 77, XYZ: 3, QLD: 400 }; p.unlockedChallengeIds = ['nsw_walk_the_grand_canyon_track', 7, 'nsw_walk_the_grand_canyon_track'];
    const v = validateSaveDataCore(f).player as unknown as Record<string, unknown>;
    const legacy = validateSaveDataCore(JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData).player as unknown as Record<string, unknown>;
    return (JSON.stringify(v.regionalReputation) === JSON.stringify({ NSW: 77, QLD: 100 }) && JSON.stringify(v.unlockedChallengeIds) === JSON.stringify(['nsw_walk_the_grand_canyon_track']) && legacy.regionalReputation === undefined && getActorRegionalReputation(legacy, 'NSW') === 50) || JSON.stringify([v.regionalReputation, v.unlockedChallengeIds, legacy.regionalReputation]);
  });
  check('cd39_ap_cost', "'challenge_approach' costs the same action points as a challenge", () => {
    const s = { ...DEFAULT_GAME_SETTINGS, actionLimitsEnabled: true };
    return (normalizeActionPointId('challenge_approach') === 'challenges' && getActionPointCost('challenge_approach', s) === getActionPointCost('challenge', s)) || 'ap differs';
  });
  check('cd40_plans_order', 'buildAllApproachPlans keeps the authored order, labels and stats', () => {
    if (!blue) return 'missing';
    const plans = buildAllApproachPlans(blue, ctx());
    return (plans.map(p => p.approachId).join(',') === 'hike,guide,tourgroup' && plans[0].stat === 'strength' && plans[1].stat === 'intelligence' && plans[2].stat === 'charisma') || plans.map(p => p.approachId).join(',');
  });
  return results;
}

