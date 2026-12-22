// <imports> written by `npm run imports`: do not edit this block
import { AI_DIFFICULTY_PROFILES, CHARACTERS, REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { gameStateReducer } from '../../../src/game/rules/actions-and-reducer';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { type ContextualActionCandidate, type ContextualActionSet, type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { createV95SaveFixture, V95_MATCH_SCOPED_SETTING_KEYS, V95_PROFILE_SCOPED_SETTING_KEYS, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import {
  applyFirstRunPatch, buildFirstRunView, classifyFirstRunAction, clearFirstRunRecord, createFirstRunState, evaluateFirstRunGoal,
  filterActionSetForFirstRun, FIRST_RUN_ALL_CONCEPTS, FIRST_RUN_DIFFICULTY, FIRST_RUN_EXPLANATIONS, FIRST_RUN_GOAL, FIRST_RUN_START_REGION,
  FIRST_RUN_STORAGE_KEY, FIRST_RUN_UNLOCK_ORDER, firstRunCharacterIndex, type FirstRunSignals, type FirstRunState, type FirstRunStorage,
  type FirstRunVisibility, isFirstRunActionVisible, isFirstRunVisible, nextFirstRunUnlock, readFirstRunRecord, sanitizeFirstRunState, shouldStartFirstRun,
  SIMPLE_SETTINGS, SIMPLE_SETTINGS_KEYS, writeFirstRunRecord,
} from '../../../src/game/screens/first-run';
// </imports>
export function runV96GuidedFirstRunSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const sig = (o: Partial<FirstRunSignals> = {}): FirstRunSignals => ({ day: 1, money: 1000, inventoryCount: 0, challengesWon: 0, rivalAhead: false, diplomacyOffer: false, inShopRegion: false, ...o });
  const memStore = (): FirstRunStorage & { data: Record<string, string> } => {
    const data: Record<string, string> = {};
    return { data, getItem: k => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = v; }, removeItem: k => { delete data[k]; } };
  };
  const walk = (signals: (day: number) => Partial<FirstRunSignals>, days = 9) => {
    let st: FirstRunState | null = createFirstRunState(0);
    const seq: string[] = [];
    for (let d = 1; d <= days; d++) {
      const s = sig({ day: d, ...signals(d) });
      const next = nextFirstRunUnlock(st, s);
      if (next) { st = applyFirstRunPatch(st, { kind: 'unlock', concept: next, day: d }); seq.push(`${d}:${next}`); }
    }
    return { st, seq };
  };

  check('fr01_order', 'Unlock order is trade → crafting → shop → loans → sabotage → AI diplomacy → teams', () =>
    JSON.stringify(FIRST_RUN_UNLOCK_ORDER) === '["trade","crafting","shop","loans","sabotage","diplomacy","teams"]' || JSON.stringify(FIRST_RUN_UNLOCK_ORDER));
  check('fr02_start_visible', 'A first run starts with only travel, challenges and selling', () => {
    const st = createFirstRunState(); return (JSON.stringify(st.unlocked) === '["travel","challenge","sell"]' && st.active) || JSON.stringify(st.unlocked);
  });
  check('fr03_in_order', 'A later concept that is already relevant still waits for the earlier ones', () => {
    const st = createFirstRunState();
    const n = nextFirstRunUnlock(st, sig({ day: 1, rivalAhead: true, money: 100 }));   // sabotage and loans relevant, trade not yet
    return n === null || `unlocked ${n}`;
  });
  check('fr04_one_per_turn', 'Never more than one new concept per turn', () => {
    let st = applyFirstRunPatch(createFirstRunState(), { kind: 'unlock', concept: 'trade', day: 2 });
    const again = nextFirstRunUnlock(st, sig({ day: 2, inventoryCount: 9 }));
    st = applyFirstRunPatch(st, { kind: 'unlock', concept: 'crafting', day: 2 });
    return (again === null && st !== null && !st.unlocked.includes('crafting')) || `${again} ${st?.unlocked.join(',')}`;
  });
  check('fr05_relevance', 'Trade unlocks as soon as you hold something to trade', () => nextFirstRunUnlock(createFirstRunState(), sig({ day: 1, inventoryCount: 1 })) === 'trade' || 'not unlocked');
  check('fr06_walk_due_days', 'With nothing relevant, every concept still unlocks in order, one per day, by day 8', () => {
    const { st, seq } = walk(() => ({}));
    return (JSON.stringify(seq) === '["2:trade","3:crafting","4:shop","5:loans","6:sabotage","7:diplomacy","8:teams"]' && st?.unlocked.length === 10) || JSON.stringify(seq);
  });
  check('fr07_walk_relevant', 'When things become relevant early they unlock early — still one per day and in order', () => {
    const { seq } = walk(d => ({ inventoryCount: 3, money: d === 3 ? 1500 : 100, rivalAhead: true, diplomacyOffer: true }));
    return JSON.stringify(seq) === '["1:trade","2:crafting","3:shop","4:loans","5:sabotage","6:diplomacy","8:teams"]' || JSON.stringify(seq);
  });
  check('fr08_patch_order', 'An out-of-order unlock patch is ignored', () => {
    const st = createFirstRunState(); return applyFirstRunPatch(st, { kind: 'unlock', concept: 'shop', day: 1 }) === st || 'accepted';
  });
  check('fr09_patch_same_day', 'A second unlock on the same day is ignored by the reducer too', () => {
    const a = applyFirstRunPatch(createFirstRunState(), { kind: 'unlock', concept: 'trade', day: 3 });
    const b = applyFirstRunPatch(a, { kind: 'unlock', concept: 'crafting', day: 3 });
    return (a === b) || 'accepted';
  });
  check('fr10_goal_met', 'Earn $2,000 and complete 3 challenges → the goal is met', () => evaluateFirstRunGoal(createFirstRunState(), sig({ day: 5, money: 2000, challengesWon: 3 })) === 'goal_met' || 'not met');
  check('fr11_deadline', 'Past day 7 without the goal → the tutorial ends on the deadline', () => {
    const st = createFirstRunState();
    return (evaluateFirstRunGoal(st, sig({ day: 7, money: 1900, challengesWon: 2 })) === null && evaluateFirstRunGoal(st, sig({ day: 8, money: 1900, challengesWon: 2 })) === 'deadline') || 'wrong';
  });
  check('fr12_counts_from_start', 'Challenges count from the start of the tutorial', () => evaluateFirstRunGoal(createFirstRunState(2), sig({ day: 3, money: 2500, challengesWon: 4 })) === null || 'counted earlier wins');
  check('fr13_finish', 'Finishing opens everything and records the outcome', () => {
    const st = applyFirstRunPatch(createFirstRunState(), { kind: 'finish', outcome: 'goal_met', day: 5 });
    return (st !== null && !st.active && st.outcome === 'goal_met' && st.finishedDay === 5 && st.unlocked.length === 10) || JSON.stringify(st);
  });
  check('fr14_skip_path', 'Skip: the tutorial ends at once and every action is visible', () => {
    const st = applyFirstRunPatch(createFirstRunState(), { kind: 'finish', outcome: 'skipped', day: 1 });
    return (st !== null && st.outcome === 'skipped' && ['contracts', 'investments', 'sabotage', 'teamAiSettings', 'resourceMarket'].every(id => isFirstRunActionVisible(st, id))) || 'still hidden';
  });
  check('fr15_visibility', 'While active: core shown, locked and advanced hidden; inactive: all shown', () => {
    const st = createFirstRunState();
    return (isFirstRunVisible(st, 'core') && isFirstRunVisible(st, 'travel') && !isFirstRunVisible(st, 'trade') && !isFirstRunVisible(st, 'advanced') && isFirstRunVisible(null, 'advanced')) || 'visibility';
  });
  check('fr16_action_bar_ids', 'Action-bar ids map onto the tutorial concepts', () => {
    const want: Record<string, FirstRunVisibility> = { challenges: 'challenge', travel: 'travel', market: 'sell', endTurn: 'core', workshop: 'crafting', resourceMarket: 'trade', contracts: 'advanced', investments: 'advanced', shop: 'shop', progress: 'core', loans: 'loans', sabotage: 'sabotage', negotiations: 'diplomacy', governance: 'advanced', teamAiSettings: 'teams', automation: 'advanced', replay: 'advanced', diagnostics: 'core', settings: 'core', help: 'core', history: 'core', saveLoad: 'core' };
    const bad = Object.entries(want).filter(([id, v]) => classifyFirstRunAction(id) !== v);
    return bad.length === 0 || bad.map(([id]) => `${id}→${classifyFirstRunAction(id)}`).join(', ');
  });
  check('fr17_quick_ids', 'Quick-action ids map onto the tutorial concepts', () => {
    const want: Record<string, FirstRunVisibility> = { challenges: 'challenge', travel: 'travel', sell_resources: 'sell', end_turn: 'core', resource_market: 'trade', shop: 'shop', emergency_loan: 'loans', repay_emergency_loan: 'loans', sabotage: 'sabotage', investments: 'advanced', guardian_safety: 'advanced', endgame_modes: 'advanced' };
    const bad = Object.entries(want).filter(([id, v]) => classifyFirstRunAction(id) !== v);
    return bad.length === 0 || bad.map(([id]) => `${id}→${classifyFirstRunAction(id)}`).join(', ');
  });
  check('fr18_action_types', 'Contextual action types map sensibly (buying gear is the shop, not trade)', () => {
    const want: Record<string, FirstRunVisibility> = { sell: 'sell', buy_market: 'trade', market_trade: 'trade', craft: 'crafting', buy_equipment: 'shop', take_loan: 'loans', buy_investment: 'advanced', region_deposit: 'advanced', accept_regional_contract: 'advanced', give_cash: 'advanced', end_turn: 'core', challenge: 'challenge' };
    const bad = Object.entries(want).filter(([id, v]) => classifyFirstRunAction(id) !== v);
    return bad.length === 0 || bad.map(([id]) => `${id}→${classifyFirstRunAction(id)}`).join(', ');
  });
  check('fr19_filter_set', 'The recommendation list keeps only what the tutorial shows (and is untouched otherwise)', () => {
    const mk = (id: string, actionType: string, legal = true) => ({ id, actionType, category: actionType, legal } as unknown as ContextualActionCandidate);
    const set: ContextualActionSet = { recommended: mk('a', 'buy_market'), useful: [mk('b', 'travel')], available: [mk('c', 'sabotage')], blocked: [], ranked: [mk('a', 'buy_market'), mk('b', 'travel'), mk('c', 'sabotage')], fingerprint: 'f' };
    const out = filterActionSetForFirstRun(set, createFirstRunState());
    return (out !== null && out.recommended?.id === 'b' && out.ranked.length === 1 && out.available.length === 0 && filterActionSetForFirstRun(set, null) === set) || JSON.stringify(out?.ranked.map(c => c.id));
  });
  check('fr20_record_roundtrip', 'The first-run record round-trips through storage', () => {
    const s = memStore(); writeFirstRunRecord(s, 'completed', 123);
    const r = readFirstRunRecord(s); return (r !== null && r.status === 'completed' && r.at === 123) || JSON.stringify(r);
  });
  check('fr21_completion_persists', 'After completion the next launch does not start the tutorial', () => {
    const s = memStore(); const first = shouldStartFirstRun({ guidedFirstRunEnabled: true }, readFirstRunRecord(s));
    writeFirstRunRecord(s, 'completed', 1);
    return (first && !shouldStartFirstRun({ guidedFirstRunEnabled: true }, readFirstRunRecord(s))) || 'still starts';
  });
  check('fr22_skip_persists', 'After a skip the next launch does not start the tutorial', () => {
    const s = memStore(); writeFirstRunRecord(s, 'skipped', 1); return !shouldStartFirstRun({ guidedFirstRunEnabled: true }, readFirstRunRecord(s)) || 'still starts';
  });
  check('fr23_disable_and_reenable', 'Disabling is permanent until switched back on, which clears the record', () => {
    const s = memStore(); writeFirstRunRecord(s, 'disabled', 1);
    const off = shouldStartFirstRun({ guidedFirstRunEnabled: true }, readFirstRunRecord(s));
    clearFirstRunRecord(s);
    return (!off && shouldStartFirstRun({ guidedFirstRunEnabled: true }, readFirstRunRecord(s))) || 'wrong';
  });
  check('fr24_setting_off', 'With the setting off the tutorial never starts', () => !shouldStartFirstRun({ guidedFirstRunEnabled: false }, null) || 'started');
  check('fr25_storage_errors', 'Storage that throws (private mode) is tolerated', () => {
    const bad: FirstRunStorage = { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); }, removeItem: () => { throw new Error('no'); } };
    return (readFirstRunRecord(bad) === null && writeFirstRunRecord(bad, 'completed', 1) === false && clearFirstRunRecord(bad) === false && readFirstRunRecord(null) === null) || 'threw';
  });
  check('fr26_bad_record', 'A malformed record is ignored', () => {
    const s = memStore(); s.setItem(FIRST_RUN_STORAGE_KEY, '{"status":"weird"}'); const a = readFirstRunRecord(s);
    s.setItem(FIRST_RUN_STORAGE_KEY, 'not json'); const b = readFirstRunRecord(s);
    return (a === null && b === null) || 'accepted';
  });
  check('fr27_sanitize', 'First-run state sanitizes (junk → null; unknown concepts dropped; start concepts kept)', () => {
    const st = createFirstRunState(1);
    const back = sanitizeFirstRunState(JSON.parse(JSON.stringify(st)));
    const fixed = sanitizeFirstRunState({ version: 1, active: true, unlocked: ['zzz', 'trade'], unlockLog: [{ concept: 'nope', day: 1 }] });
    return (JSON.stringify(back) === JSON.stringify(st) && sanitizeFirstRunState(null) === null && sanitizeFirstRunState({ version: 9 }) === null && fixed !== null && JSON.stringify(fixed.unlocked) === '["travel","challenge","sell","trade"]' && fixed.unlockLog.length === 0) || JSON.stringify(fixed);
  });
  check('fr28_save_path', 'First-run state survives validateSaveDataCore; V9.5 saves load without it', () => {
    const f = JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData;
    (f.gameState as unknown as Record<string, unknown>).firstRun = createFirstRunState(0);
    const v = validateSaveDataCore(f).gameState as unknown as Record<string, unknown>;
    const legacy = validateSaveDataCore(JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData).gameState as unknown as Record<string, unknown>;
    return (JSON.stringify(v.firstRun) === JSON.stringify(createFirstRunState(0)) && legacy.firstRun === undefined) || 'save path';
  });
  check('fr29_settings', 'guidedFirstRunEnabled defaults ON, is registered, profile-scoped (not restored from saves) and indexed', () =>
    (DEFAULT_GAME_SETTINGS.guidedFirstRunEnabled === true && SMART_CONTROLLABLE_SETTINGS_REGISTRY.some(s => s.key === 'guidedFirstRunEnabled')
      && (V95_PROFILE_SCOPED_SETTING_KEYS as readonly string[]).includes('guidedFirstRunEnabled') && !(V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('guidedFirstRunEnabled')
      && SETTINGS_HUB_SECTION_INDEX.some(s => (s.fieldKeys as readonly string[]).includes('guidedFirstRunEnabled'))) || 'settings wiring');
  check('fr30_simple_size', 'The Simple view shows about 20 settings, all real and unique', () => {
    const d = DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>;
    return (SIMPLE_SETTINGS_KEYS.length >= 18 && SIMPLE_SETTINGS_KEYS.length <= 24 && new Set(SIMPLE_SETTINGS_KEYS).size === SIMPLE_SETTINGS_KEYS.length && SIMPLE_SETTINGS_KEYS.every(k => k in d)) || `${SIMPLE_SETTINGS_KEYS.length}`;
  });
  check('fr31_simple_keys', 'The Simple view key list (pinned)', () => JSON.stringify(SIMPLE_SETTINGS_KEYS) === JSON.stringify([
    'experienceMode', 'totalDays', 'winCondition', 'actionLimitsEnabled', 'playerActionsPerDay', 'challengeApproachesEnabled', 'expandedChallengeContentEnabled', 'dynamicWagerEnabled',
    'doubleOrNothingEnabled', 'equipmentShopEnabled', 'sabotageEnabled', 'advancedLoansEnabled', 'matchShapeEnabled', 'opponentPersonalityEnabled', 'adaptiveAiTauntsEnabled',
    'aiSpecialAbilitiesEnabled', 'visualMode', 'reducedMotion', 'soundEnabled', 'soundVolume', 'showDayTransition', 'guidedFirstRunEnabled'
  ]) || JSON.stringify(SIMPLE_SETTINGS_KEYS));
  check('fr32_simple_controls', 'Every Simple control fits its default (toggles boolean, selects list the default, ranges contain it)', () => {
    const d = DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>;
    const bad = SIMPLE_SETTINGS.filter(x => {
      const v = d[x.key];
      if (x.kind === 'toggle') return typeof v !== 'boolean';
      if (x.kind === 'select') return !(x.options || []).some(o => o.value === v);
      return !(typeof v === 'number' && v >= Number(x.min) && v <= Number(x.max));
    });
    return bad.length === 0 || bad.map(b => b.key).join(',');
  });
  check('fr33_character_region', 'The first run uses the Tourist and starts in NSW', () => {
    const i = firstRunCharacterIndex(CHARACTERS);
    return (CHARACTERS[i].name === 'Tourist' && FIRST_RUN_START_REGION === 'NSW' && Boolean(REGIONS[FIRST_RUN_START_REGION]) && Boolean(AI_DIFFICULTY_PROFILES[FIRST_RUN_DIFFICULTY])) || 'setup';
  });
  check('fr34_view', 'The panel shows goal progress, the new concept of the day and what comes next', () => {
    const st = applyFirstRunPatch(createFirstRunState(1), { kind: 'unlock', concept: 'trade', day: 2 }) as FirstRunState;
    const v = buildFirstRunView(st, sig({ day: 2, money: 1300, challengesWon: 2 }));
    return (v.goalText === FIRST_RUN_GOAL.text && v.challenges === 1 && v.money === 1300 && v.unlocked.find(u => u.concept === 'trade')?.isNew === true && v.nextLabel === 'Crafting' && v.latest?.label === 'Trade') || JSON.stringify(v);
  });
  check('fr35_reducer', 'gameStateReducer applies V96_FIRST_RUN_PATCH and leaves the rest alone', () => {
    const s1 = gameStateReducer({ day: 2, money: 5 }, { type: 'V96_FIRST_RUN_PATCH', payload: { kind: 'init', state: createFirstRunState() } });
    const s2 = gameStateReducer(s1, { type: 'V96_FIRST_RUN_PATCH', payload: { kind: 'unlock', concept: 'trade', day: 2 } });
    const fr = sanitizeFirstRunState((s2 as { firstRun?: unknown }).firstRun);
    return (fr !== null && fr.unlocked.includes('trade') && (s2 as { day: number }).day === 2) || 'reducer';
  });
  check('fr36_explanations', 'Every concept has a one-line explanation', () => {
    const bad = FIRST_RUN_ALL_CONCEPTS.filter(c => { const t = FIRST_RUN_EXPLANATIONS[c]; return !t || /\n/.test(t) || t.length > 140; });
    return bad.length === 0 || bad.join(',');
  });
  return results;
}

