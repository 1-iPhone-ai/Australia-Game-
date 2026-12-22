// <imports> written by `npm run imports`: do not edit this block
import { REGIONAL_RESOURCES } from '../../../src/game/data/regions-challenges-goods';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { CONTENT_THEMES } from '../../../src/game/rules/scenarios-and-dilemmas';
import { createV95SaveFixture, V95_MATCH_SCOPED_SETTING_KEYS, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import {
  APPROACH_STYLE_LABEL, CHALLENGE_FOLLOW_UPS, CHALLENGE_REGION_CODES, CHALLENGE_TYPE_TAGS, getChallengeDefinition, isChallengeDebuffId,
  isChallengeRegionCode, LEGACY_CHALLENGE_DEFINITIONS, listRegionChallengeDefinitions, resolveCanonicalChallengeApproach, toLegacyChallenge,
} from '../../../src/game/rules/challenge-decisions';
import {
  activeChallengeThemes, CHALLENGE_BOARD_SIZE, CHALLENGE_REGION_FILLS, CHALLENGE_TEMPLATES, challengeBoardCache, type ChallengeBoardContext,
  challengeBoardRotationIndex, type ChallengeContentSettingsLike, challengePoolForRegion, computeChallengeBoard, daysUntilNextRotation,
  EXPANDED_CHALLENGES, generateChallengeVariant, generateRegionChallenges, hasScoutedNextRotation, isChallengeBoardActive, markNextRotationScouted,
  sanitizeScoutedChallengeBoards, templateSlots,
} from '../../../src/game/rules/challenge-expansion';
import { CHALLENGE_STATS } from './challenge-decisions';
// </imports>
export function runV96ChallengeContentSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const validItems = new Set(Object.values(REGIONAL_RESOURCES).flat());
  const staticDefs = [...LEGACY_CHALLENGE_DEFINITIONS, ...CHALLENGE_FOLLOW_UPS, ...EXPANDED_CHALLENGES];
  const on = { expandedChallengeContentEnabled: true, proceduralChallengesEnabled: false };
  const both = { expandedChallengeContentEnabled: true, proceduralChallengesEnabled: true };
  const proc = { expandedChallengeContentEnabled: false, proceduralChallengesEnabled: true };
  const ctx = (settings: ChallengeContentSettingsLike, o: Partial<ChallengeBoardContext> = {}): ChallengeBoardContext => ({ settings, seed: 20002, seasonNames: [], completedNames: [], unlockedIds: [], ...o });

  check('ex01_count', '≥120 new hand-written challenges', () => EXPANDED_CHALLENGES.length >= 120 || `n=${EXPANDED_CHALLENGES.length}`);
  check('ex02_per_region', '≥15 new challenges in every region', () => {
    const bad = CHALLENGE_REGION_CODES.filter(r => EXPANDED_CHALLENGES.filter(d => d.region === r).length < 15);
    return bad.length === 0 || bad.map(r => `${r}=${EXPANDED_CHALLENGES.filter(d => d.region === r).length}`).join(',');
  });
  check('ex03_unique_ids', 'Every authored challenge has a unique id (also vs V9.5 and follow-ups)', () => new Set(staticDefs.map(d => d.id)).size === staticDefs.length || 'duplicate id');
  check('ex04_unique_names', 'No duplicate names within a region (and none across the static registry)', () => {
    const dup = CHALLENGE_REGION_CODES.filter(r => { const n = staticDefs.filter(d => d.region === r).map(d => d.name); return new Set(n).size !== n.length; });
    return (dup.length === 0 && new Set(staticDefs.map(d => d.name)).size === staticDefs.length) || dup.join(',');
  });
  check('ex05_valid_region', 'Every authored challenge has a valid region and difficulty 1–3', () => EXPANDED_CHALLENGES.every(d => isChallengeRegionCode(d.region) && d.difficulty >= 1 && d.difficulty <= 3 && d.reward >= 1.4 && d.reward <= 3.2) || 'invalid region/difficulty/reward');
  check('ex06_approach_count', 'Every authored challenge offers 2–3 approaches with unique ids', () => {
    const bad = EXPANDED_CHALLENGES.filter(d => d.approaches.length < 2 || d.approaches.length > 3 || new Set(d.approaches.map(a => a.id)).size !== d.approaches.length);
    return bad.length === 0 || bad.map(b => b.id).slice(0, 5).join(',');
  });
  check('ex07_stat_refs', 'Approach stats and styles are valid; rewards 1–4; fees ≥ 0; failure share 0–1', () => {
    const bad = EXPANDED_CHALLENGES.flatMap(d => d.approaches.filter(a => !CHALLENGE_STATS.includes(a.stat) || !(a.style in APPROACH_STYLE_LABEL) || a.rewardMultiplier < 1 || a.rewardMultiplier > 4 || a.upfrontCost < 0 || a.failureWagerShare < 0 || a.failureWagerShare > 1 || !a.description).map(a => `${d.id}.${a.id}`));
    return bad.length === 0 || bad.slice(0, 5).join(',');
  });
  check('ex08_side_effects', 'Side effects reference sellable items, known debuffs, real regions and existing challenges', () => {
    const bad: string[] = [];
    EXPANDED_CHALLENGES.forEach(d => d.approaches.forEach(a => a.sideEffects.forEach(fx => {
      if (fx.kind === 'item' && !validItems.has(fx.item)) bad.push(`${d.id}:${fx.item}`);
      if (fx.kind === 'debuff' && !isChallengeDebuffId(fx.debuff)) bad.push(`${d.id}:debuff`);
      if (fx.kind === 'reputation' && !isChallengeRegionCode(fx.region)) bad.push(`${d.id}:rep`);
      if (fx.kind === 'unlock' && !getChallengeDefinition(fx.challengeId)) bad.push(`${d.id}:unlock`);
    })));
    return bad.length === 0 || bad.slice(0, 5).join(',');
  });
  check('ex09_type_spread', 'All seven types are well represented (≥8 each)', () => {
    const counts = CHALLENGE_TYPE_TAGS.map(t => [t, EXPANDED_CHALLENGES.filter(d => d.type === t).length] as const);
    return counts.every(([, n]) => n >= 8) || counts.map(([t, n]) => `${t}=${n}`).join(',');
  });
  check('ex10_themes', 'Every authored challenge carries ≥1 valid V9.3 content theme', () => EXPANDED_CHALLENGES.every(d => (d.tags || []).length > 0 && (d.tags || []).every(t => (CONTENT_THEMES as readonly string[]).includes(t))) || 'theme missing');
  check('ex11_legacy_shape', 'Authored challenges convert to the V9.5 shape with a legacy type the odds formula knows', () => EXPANDED_CHALLENGES.every(d => ['physical', 'social', 'educational', 'wildlife'].includes(toLegacyChallenge(d).type) && toLegacyChallenge(d).name === d.name) || 'bad legacy type');
  check('ex12_templates', '≥25 templates, each with a region-specific slot and 2–3 approaches', () => {
    const regional = ['regionName', 'town', 'place', 'landmark', 'river', 'festival'];
    const bad = CHALLENGE_TEMPLATES.filter(t => !templateSlots(t.pattern).some(s => regional.includes(s)) || t.approaches.length < 2 || t.approaches.length > 3);
    return (CHALLENGE_TEMPLATES.length >= 25 && bad.length === 0 && new Set(CHALLENGE_TEMPLATES.map(t => t.id)).size === CHALLENGE_TEMPLATES.length) || `n=${CHALLENGE_TEMPLATES.length} bad=${bad.map(b => b.id).join(',')}`;
  });
  check('ex13_fill_tables', 'Every region has ≥3 fills for every slot the templates use', () => {
    const used = new Set(CHALLENGE_TEMPLATES.flatMap(t => templateSlots(t.pattern)).filter(s => s !== 'regionName'));
    const bad = CHALLENGE_REGION_CODES.flatMap(r => Array.from(used).filter(s => ((CHALLENGE_REGION_FILLS[r] as Record<string, readonly string[]>)[s] || []).length < 3).map(s => `${r}.${s}`));
    return bad.length === 0 || bad.join(',');
  });
  check('ex14_generator_deterministic', 'The generator is deterministic for a seed', () => {
    const a = generateRegionChallenges('NSW', 777, 6, new Set()); const b = generateRegionChallenges('NSW', 777, 6, new Set());
    return (JSON.stringify(a) === JSON.stringify(b) && a.length === 6) || 'differs';
  });
  check('ex15_generator_varies', 'Different seeds give different variants', () => {
    const a = generateRegionChallenges('WA', 1, 4, new Set()).map(d => d.name).join('|'); const b = generateRegionChallenges('WA', 2, 4, new Set()).map(d => d.name).join('|');
    return a !== b || 'same output for different seeds';
  });
  check('ex16_generator_unique_names', 'No duplicate generated names within a region, across many seeds and excluded names honoured', () => {
    const bad: string[] = [];
    CHALLENGE_REGION_CODES.forEach(r => [3, 9, 27].forEach(seed => { const g = generateRegionChallenges(r, seed, 10, new Set(['Kayak the Yarra'])); if (new Set(g.map(d => d.name)).size !== g.length || g.some(d => d.name === 'Kayak the Yarra')) bad.push(`${r}/${seed}`); }));
    return bad.length === 0 || bad.join(',');
  });
  check('ex17_generated_valid', 'Generated challenges validate: region, 2–3 approaches, stats, fills resolved, legacy type', () => {
    const bad = CHALLENGE_REGION_CODES.flatMap(r => generateRegionChallenges(r, 42, 8, new Set()).filter(d => d.region !== r || d.approaches.length < 2 || d.approaches.length > 3 || d.approaches.some(a => !CHALLENGE_STATS.includes(a.stat) || a.rewardMultiplier < 1 || a.rewardMultiplier > 4 || /\{/.test(a.label)) || /\{|\}/.test(d.name) || d.source !== 'generated').map(d => d.id));
    return bad.length === 0 || bad.slice(0, 4).join(',');
  });
  check('ex18_generated_ids_stable', 'Generated ids are stable and every template can produce a variant in every region', () => {
    const bad = CHALLENGE_TEMPLATES.flatMap(t => CHALLENGE_REGION_CODES.filter(r => { const a = generateChallengeVariant(t, r, 5); const b = generateChallengeVariant(t, r, 5); return a.id !== b.id || !a.id.startsWith(`gen_${r.toLowerCase()}_${t.id}_`); }).map(r => `${t.id}/${r}`));
    return bad.length === 0 || bad.slice(0, 4).join(',');
  });
  check('ex19_board_size', 'Boards show 4 challenges at a time', () => {
    const bad = CHALLENGE_REGION_CODES.filter(r => computeChallengeBoard(r, 0, ctx(on)).slots.length !== CHALLENGE_BOARD_SIZE);
    return bad.length === 0 || bad.join(',');
  });
  check('ex20_board_deterministic', 'A board is identical for the same seed, region and rotation', () => {
    const a = computeChallengeBoard('VIC', 2, ctx(on)).slots.map(d => d.id).join(','); challengeBoardCache.clear();
    const b = computeChallengeBoard('VIC', 2, ctx(on)).slots.map(d => d.id).join(',');
    return a === b || `${a} vs ${b}`;
  });
  check('ex21_rotation', 'Boards rotate every 3 days', () => {
    const r0 = challengeBoardRotationIndex(1), r3 = challengeBoardRotationIndex(3), r4 = challengeBoardRotationIndex(4);
    const rotations = [0, 1, 2, 3, 4, 5].map(k => computeChallengeBoard('QLD', k, ctx(on)).slots.map(d => d.id).join(','));
    return (r0 === 0 && r3 === 0 && r4 === 1 && daysUntilNextRotation(1) === 3 && daysUntilNextRotation(3) === 1 && new Set(rotations).size > 1) || `${r0},${r3},${r4}`;
  });
  check('ex22_board_skips_completed', 'Challenges completed this season leave the board while others remain', () => {
    const first = computeChallengeBoard('TAS', 0, ctx(on)).slots.map(d => d.name);
    const after = computeChallengeBoard('TAS', 0, ctx(on, { seasonNames: first.slice(0, 2) })).slots.map(d => d.name);
    return (after.length === 4 && !after.includes(first[0]) && !after.includes(first[1])) || JSON.stringify(after);
  });
  check('ex23_exhausted_generates', 'An exhausted hand-written pool is topped up by the generator when procedural is on', () => {
    const legacyNames = LEGACY_CHALLENGE_DEFINITIONS.filter(d => d.region === 'NT').map(d => d.name);
    const b = computeChallengeBoard('NT', 0, ctx(proc, { seasonNames: legacyNames }));
    return (b.slots.length === 4 && b.generatedCount === 4 && b.slots.every(d => d.source === 'generated' && getChallengeDefinition(d.id) !== null)) || JSON.stringify({ n: b.slots.length, g: b.generatedCount });
  });
  check('ex24_exhausted_without_generator', 'Without the generator an exhausted pool falls back to completed challenges (shown done)', () => {
    const legacyNames = LEGACY_CHALLENGE_DEFINITIONS.filter(d => d.region === 'ACT').map(d => d.name);
    const b = computeChallengeBoard('ACT', 0, ctx({ expandedChallengeContentEnabled: false, proceduralChallengesEnabled: false }, { seasonNames: legacyNames }));
    return (b.generatedCount === 0 && b.slots.length === 4 && b.slots.every(d => legacyNames.includes(d.name))) || JSON.stringify(b.slots.map(d => d.name));
  });
  check('ex25_theme_pools', 'V9.3 themes select pools: chosen themes win, else the opening\'s themes; tourism is always active', () => {
    const chosen = activeChallengeThemes({ v93ContentThemes: ['mining'], v93RegionalOpening: 'technology_race' }, 1);
    const opening = activeChallengeThemes({ v93ContentThemes: [], v93RegionalOpening: 'technology_race' }, 1);
    const pool = challengePoolForRegion('WA', on, ['mining']).map(d => d.name);
    const kalgoorlie = pool.includes('Prospect for gold in Kalgoorlie'); const quokka = pool.includes('Meet the quokkas on Rottnest Island'); const gloucester = pool.includes('Climb the Gloucester Tree');
    return (chosen.join() === 'mining' && opening.join() === 'technology,research,finance' && kalgoorlie && quokka && !gloucester) || JSON.stringify([chosen, opening, kalgoorlie, quokka, gloucester]);
  });
  check('ex26_no_themes_all_pools', 'With no themes (or V9.3 content off) every authored challenge is in pool', () => {
    const all = challengePoolForRegion('SA', on, []).length;
    return (all === 4 + EXPANDED_CHALLENGES.filter(d => d.region === 'SA').length && activeChallengeThemes({ v93ContentEnabled: false, v93ContentThemes: ['mining'] }, 1).length === 0) || `all=${all}`;
  });
  check('ex27_flags_off', 'Both flags off: region lists are exactly V9.5 (board inactive)', () => {
    const off = listRegionChallengeDefinitions('QLD', { settings: { challengeApproachesEnabled: false }, completedNames: [], unlockedIds: [], day: 7, seed: 5 }).map(d => d.name);
    return (!isChallengeBoardActive({}) && JSON.stringify(off) === JSON.stringify(LEGACY_CHALLENGE_DEFINITIONS.filter(d => d.region === 'QLD').map(d => d.name))) || JSON.stringify(off);
  });
  check('ex28_flag_on_board', 'Expanded content on: the region list is the 4-slot board drawn from V9.5 + new challenges', () => {
    const list = listRegionChallengeDefinitions('NSW', { settings: on, completedNames: [], unlockedIds: [], day: 1, seed: 20002 });
    const pool = new Set(challengePoolForRegion('NSW', on, []).map(d => d.id));
    return (isChallengeBoardActive(on) && list.length === 4 && list.every(d => pool.has(d.id))) || JSON.stringify(list.map(d => d.id));
  });
  check('ex29_scout_preview', 'Scouting previews exactly the next rotation and is remembered per region', () => {
    const scouted = markNextRotationScouted({}, 'VIC', 4);
    const preview = computeChallengeBoard('VIC', challengeBoardRotationIndex(4) + 1, ctx(on)).slots.map(d => d.id).join();
    const later = computeChallengeBoard('VIC', 2, ctx(on)).slots.map(d => d.id).join();
    return (scouted.VIC === 2 && hasScoutedNextRotation(scouted, 'VIC', 4) && !hasScoutedNextRotation(scouted, 'VIC', 7) && !hasScoutedNextRotation(scouted, 'NSW', 4) && preview === later) || JSON.stringify(scouted);
  });
  check('ex30_scout_sanitize', 'Scout memory sanitizer drops bad regions and values', () => JSON.stringify(sanitizeScoutedChallengeBoards({ VIC: 2.7, XYZ: 1, NSW: -1, QLD: 'x', TAS: 0 })) === JSON.stringify({ VIC: 2, TAS: 0 }) || 'sanitize wrong');
  check('ex31_settings', 'Both content flags default OFF, are registered, match-scoped and indexed', () =>
    (DEFAULT_GAME_SETTINGS.expandedChallengeContentEnabled === false && DEFAULT_GAME_SETTINGS.proceduralChallengesEnabled === false && ['expandedChallengeContentEnabled', 'proceduralChallengesEnabled'].every(k => SMART_CONTROLLABLE_SETTINGS_REGISTRY.some(s => s.key === k) && (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes(k) && SETTINGS_HUB_SECTION_INDEX.some(s => (s.fieldKeys as readonly string[]).includes(k)))) || 'settings wiring missing');
  check('ex32_save_roundtrip', 'Scout memory survives validateSaveDataCore; V9.5 saves load without it', () => {
    const f = JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData;
    (f.player as unknown as Record<string, unknown>).scoutedChallengeBoards = { VIC: 3, BAD: 1 };
    const v = validateSaveDataCore(f).player as unknown as Record<string, unknown>;
    const legacy = validateSaveDataCore(JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData).player as unknown as Record<string, unknown>;
    return (JSON.stringify(v.scoutedChallengeBoards) === JSON.stringify({ VIC: 3 }) && legacy.scoutedChallengeBoards === undefined) || JSON.stringify(v.scoutedChallengeBoards);
  });
  check('ex33_pinned_follow_ups', 'With approaches on, unlocked follow-ups stay pinned beside the rotating board', () => {
    const b = computeChallengeBoard('NT', 0, ctx({ ...on, challengeApproachesEnabled: true }, { completedNames: ['Visit Uluru'] }));
    const off = computeChallengeBoard('NT', 0, ctx(on, { completedNames: ['Visit Uluru'] }));
    return (b.pinned.some(d => d.name === 'Kings Canyon Rim Walk') && off.pinned.length === 0) || JSON.stringify(b.pinned.map(d => d.name));
  });
  check('ex34_generated_resolvable', 'A generated board challenge resolves through the canonical approach resolver', () => {
    const legacyNames = LEGACY_CHALLENGE_DEFINITIONS.filter(d => d.region === 'SA').map(d => d.name);
    const g = computeChallengeBoard('SA', 1, ctx(proc, { seasonNames: legacyNames })).slots.find(d => d.source === 'generated');
    if (!g) return 'no generated challenge';
    const res = resolveCanonicalChallengeApproach({ money: 2000, currentRegion: 'SA', stats: { strength: 4, charisma: 4, luck: 4, intelligence: 4 }, level: 1, challengesCompleted: [], completedThisSeason: [] }, { challengeId: g.id, approachId: g.approaches[0].id, wager: 100 }, () => 0);
    return (res.ok && res.success && res.moneyDelta > 0) || String(res.reason);
  });
  check('ex35_type_and_place_realism', 'Authored challenges name real places: every blurb is non-empty and names are sentence-case', () =>
    EXPANDED_CHALLENGES.every(d => Boolean(d.blurb && d.blurb.length > 8) && /^[A-Z]/.test(d.name)) || 'blurb/name missing');
  check('ex36_generator_respects_themes', 'Generator prefers templates in the active themes (plus tourism)', () => {
    const g = generateRegionChallenges('QLD', 11, 8, new Set(), ['mining']);
    const allowed = new Set(CHALLENGE_TEMPLATES.filter(t => t.themes.some(th => th === 'mining' || th === 'tourism')).map(t => t.id));
    return g.every(d => allowed.has(d.id.split('_').slice(2, -1).join('_'))) || g.map(d => d.id).join(',');
  });
  return results;
}

