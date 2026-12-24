// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type RngScopeDomain, type RngStreamState } from '../../../src/game/data/types';
import { createDefaultAutoModeGlobalSettings, createDefaultGameSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { GameplayRngRegistry, sanitizeGameSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { type GameSettingsState, isHumanActor, isHumanPlayerTurn, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { type ActorState, gameStateReducer, initialPlayerState } from '../../../src/game/rules/actions-and-reducer';
import { initialGameState, playerReducer, sanitizeAutoModeGlobalSettings } from '../../../src/game/rival/decision-systems';
import { buildSettingsHubSearchIndex, inspectSettingsDependencies, REPLAY_SAFE_DEFAULT_SETTINGS } from '../../../src/game/assistants/guardian';
import { exportSettingsToJson, importSettingsFromJson } from '../../../src/game/screens/settings-hub';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { v9DedupeNotifications } from '../../../src/game/advice/cohesion';
import { applyLearningEvent, createEmptyLearningState, deriveLearningUses, type LearningSnapshot, sanitizeLearningState } from '../../../src/game/screens/guided-learning';
import {
  createV95SaveFixture, prepareSaveLoadTransaction, V95_EXISTING_SUITES, V95_MATCH_SCOPED_SETTING_KEYS, V95_PROFILE_SCOPED_SETTING_KEYS,
  validateSaveDataCore,
} from '../../../src/game/saves/stability-and-release-checks';
import { createSoloAiTurnRuntime, soloAiRecordCommit, soloAiStopReason } from '../../../src/game/rival/turn-controller';
import { isReducedMotionPreference, isVisualMode } from '../../../src/game/screens/map-motion-sound';
import { SIMPLE_SETTINGS, SIMPLE_SETTINGS_KEYS } from '../../../src/game/screens/first-run';
import {
  attachCampaignToSave, buildCampaignMenuView, CAMPAIGN_CHAPTER_COUNT, CAMPAIGN_TITLE, campaignMenuEntries, type CampaignSlotRecord, type CampaignState,
  extractCampaignFromSave, sanitizeCampaignState,
} from '../../../src/game/saves/campaign';
import { isRivalTurnPace, V99_SETTING_KEYS, type V99StorageLike } from '../../../src/game/data/foundations-v99';
import { readMatchSeed, readScenarioRecords, recordScenarioCompletion } from '../../../src/game/rival/match-flow';
import {
  applyStoredProfileSettings, APPROVAL_NEEDS_ANSWER_NOTE, arrivedOnMenuFromMatch, automationTurnKeyAfterLoad, bootProfileSettings, buildSaveFileName,
  CAMPAIGN_NOT_STORED_MESSAGE, classifyUploadedText, cleanGameStateLoadActions, cleanLoadedMatchState, cleanPlayerLoadActions, closedMatchDialogsPatch,
  compareCampaignProgress, confirmationNeedsAnAnswer, DEFAULT_PROFILE_THEME, describeLeaveMatch, describeLegacyRivalRepair, describeLoadedCampaign,
  describeLoadFailure, describeObjectListRepairs, describeRepairedSettings, describeSaveDone, describeSaveRepairs, describeScenarioListRecord,
  describeSettingsChangedCount, describeSettingsInspector, endScreenQuietToastIds, finalizeLoadedGameState, hasStraySoloActorMap,
  identityAfterLoadedMatch, isAutoSaveDescription, isLiveToast, isMatchClosingNotice, isProfileTheme, isStaleConfirmation, isToastShown,
  isV99SettingKeyName, keepCarriedCampaign, keepUnlistedEntries, leakedStateKeysIn, learningSnapshotKey, learningSnapshotsComparable,
  leavingRestoresPreScenarioRules, loadedMatchScreen, loadedRivalTurnProgress, loadFailureMessage, matchHasUnsavedProgress, matchProgressMarker,
  matchScopedUiPatch, matchWasReplaced, menuDialogFlagPatch, type MenuIdentity, menuIdentityIsAChoice, nextApprovalRequestToShow,
  persistProfileSettingsIfChanged, pickProfileSettings, planSaveRequest, PROFILE_SETTINGS_STORAGE_KEY, profileSettingsExplicitKeys,
  profileSettingsRecordText, profileSettingsTouched, progressMarkerTurnPart, readProfileSettings, rememberEmergencySave, rememberIdentityBeforeLoad,
  rememberRulesBeforeLoad, replayStudioDrawnAtTopLevel, restoredActorIdentity, restoreRngRegistryForLoad, resumeLoadedRivalTurn, rootErrorActions,
  rulesAfterLoadedMatch, rulesToRestoreAfterScenario, sanitizeLoadedObjectList, sanitizeSettingsPatch, SAVE_AFTER_RIVAL_TURN_MESSAGE,
  SAVE_THEN_LEAVE_WAITING_MESSAGE, SAVED_AND_LEFT_MESSAGE, saveTimingForTurn, SETTINGS_MENU_NOTE, SETTINGS_SAVED_NOTE, SETTINGS_STATE_KEYS,
  settingsAfterLeavingFirstRun, settingsChangedFromDefaults, settingValueFitsDefault, settledProgressBaseline, shouldAdoptStoredCampaign,
  shouldLeaveAfterDeferredSave, shouldStartRecordingAfterLoad, stampLoadNotifications, stampOpeningNotifications, strayStateKeyCount,
  stripLeakedStateKeys, stripPersistedProfileSettings, tagRestoredNotifications, takePendingRecovery, teamAiTurnIsStale, teamAiTurnMayFinish,
  teamSystemsRunOnScreen, unloadGuardPlan, V120_DEVICE_KEPT_KEYS, V99_CORE_SETTING_RANGES, V99_DEVICE_KEPT_SAVE_SCOPED_KEYS, V99_LEAKED_STATE_KEYS,
  V99_MATCH_DIALOG_FLAGS, V99_MATCH_ONLY_DIALOG_FLAGS, V99_OBJECT_LIST_STATE_KEYS, V99_PERSISTED_PROFILE_SETTING_KEYS, V99_PROFILE_KEYS_NOT_PERSISTED,
  V99_SIMPLE_NEW_CARD_SELECTOR, type V99DialogTheme, type V99EmergencyHolder, v99EnforceSettingTypes, V99LeaveMatchDialog, V99LeaveMatchEntry,
  v99RegistrySearchTab, V99RootErrorBoundary, V99RootErrorScreen, V99ScenarioCompletedBadge, V99SimpleNewCard, V99SimpleNewJump, v99UsableCustomPresets,
  withoutMatchScopedUi, writeProfileSettings,
} from '../../../src/game/saves/session-safety';
import { GAME_SCENARIOS } from '../data/regions-challenges-goods';
import { createCampaignFixture } from './campaign';
import { createV99MemoryStorage } from '../data/foundations-v99';
// </imports>

/** Walks a React element tree (plain elements and hook-free function components) and returns the elements that match. Used by the self-tests. */
export function v99FindElements(node: React.ReactNode, matches: (element: React.ReactElement<Record<string, unknown>>) => boolean, depth = 0): React.ReactElement<Record<string, unknown>>[] {
  if (depth > 40 || node === null || node === undefined || typeof node === 'boolean' || typeof node === 'string' || typeof node === 'number') return [];
  if (Array.isArray(node)) return node.flatMap(child => v99FindElements(child as React.ReactNode, matches, depth + 1));
  if (!React.isValidElement(node)) return [];
  const element = node as React.ReactElement<Record<string, unknown>>;
  const found = matches(element) ? [element] : [];
  return [...found, ...v99FindElements(element.props.children as React.ReactNode, matches, depth + 1)];
}


/** The visible text of a React element tree (see v99FindElements). */
export function v99ElementText(node: React.ReactNode, depth = 0): string {
  if (depth > 40 || node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(child => v99ElementText(child as React.ReactNode, depth + 1)).join('');
  if (!React.isValidElement(node)) return '';
  return v99ElementText((node as React.ReactElement<Record<string, unknown>>).props.children as React.ReactNode, depth + 1);
}


export function runV99SessionSafetySelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  check('v99ss_00_registered', 'Suite v99ss is registered in V95_EXISTING_SUITES', () => V95_EXISTING_SUITES.some(s => s.id === 'v99ss') || 'v99ss is not registered');
  const json = (v: unknown) => JSON.stringify(v);
  const bag = (s: unknown): Record<string, unknown> => s as Record<string, unknown>;
  const defaults = bag(DEFAULT_GAME_SETTINGS);
  const fresh = (): GameSettingsState => createDefaultGameSettings();
  const withSettings = (patch: Record<string, unknown>): GameSettingsState => ({ ...fresh(), ...(patch as Partial<GameSettingsState>) });
  const emptySlot: CampaignSlotRecord = { version: 1, serial: 0, campaign: null };
  const campaignSlot = (): CampaignSlotRecord => ({ version: 1, serial: 1, campaign: createCampaignFixture('mid_chapter_4') });
  const storeWith = (record: unknown) => createV99MemoryStorage({ [PROFILE_SETTINGS_STORAGE_KEY]: typeof record === 'string' ? record : JSON.stringify(record) });
  const persisted = V99_PERSISTED_PROFILE_SETTING_KEYS;
  const changedKeys = (s: GameSettingsState, base: GameSettingsState) => Object.keys(defaults).filter(k => json(bag(s)[k]) !== json(bag(base)[k]));

  // ---- Profile settings store (c2-01) ----------------------------------------------------------------------------------
  check('v99ss_01_allowlist', 'The stored keys are profile-scoped preferences only: no match-scoped key, none of the six state/rule keys, every key has a default', () => {
    const notProfile = persisted.filter(k => !V95_PROFILE_SCOPED_SETTING_KEYS.includes(k) && !V99_DEVICE_KEPT_SAVE_SCOPED_KEYS.includes(k) && !V120_DEVICE_KEPT_KEYS.includes(k)); // W3S: showDayTransition is kept on the device too; V12.0: so are the player's own choices of the settings window
    const matchScoped = persisted.filter(k => (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes(k) && !V120_DEVICE_KEPT_KEYS.includes(k)); // V12.0's keys change what the rival says and how the next match of the day is dealt, never a running match
    const excluded = V99_PROFILE_KEYS_NOT_PERSISTED.filter(k => persisted.includes(k) || !V95_PROFILE_SCOPED_SETTING_KEYS.includes(k));
    const noDefault = persisted.filter(k => !(k in defaults));
    const wanted = ['soundEnabled', 'soundVolume', 'reducedMotion', 'visualMode', 'accessibilitySettings', 'rivalryCampaignEnabled', ...V99_SETTING_KEYS].filter(k => !persisted.includes(k));
    const rules = ['totalDays', 'winCondition', 'experienceMode', 'playerActionsPerDay', 'sabotageEnabled', 'guidedFirstRunEnabled', 'aiDifficulty', 'infrastructureEnabled', 'aiPersistentMemoryEnabled'].filter(k => persisted.includes(k));
    return (notProfile.length === 0 && matchScoped.length === 0 && excluded.length === 0 && noDefault.length === 0 && wanted.length === 0 && rules.length === 0
      && persisted.length === V95_PROFILE_SCOPED_SETTING_KEYS.length - V99_PROFILE_KEYS_NOT_PERSISTED.length + V99_DEVICE_KEPT_SAVE_SCOPED_KEYS.length + V120_DEVICE_KEPT_KEYS.length) || json({ notProfile, matchScoped, excluded, noDefault, wanted, rules });
  });
  check('v99ss_02_no_record_is_base', 'With nothing stored the session starts from the very object it was given (the defaults), and nothing is written', () => {
    const base = fresh();
    const store = createV99MemoryStorage();
    const boot = bootProfileSettings(base, store, emptySlot);
    const blocked = bootProfileSettings(base, null, emptySlot);
    const after = persistProfileSettingsIfChanged(store, boot.settings, boot.persistedText, emptySlot);
    return (boot.settings === base && blocked.settings === base && boot.persistedText === null && !boot.adoptedCampaign && after === null && Object.keys(store.data).length === 0
      && json(boot.settings) === json(fresh()) && applyStoredProfileSettings(base, null) === base && applyStoredProfileSettings(base, { version: 1, settings: {} }) === base) || 'a profile without a record does not start from the untouched defaults';
  });
  check('v99ss_03_round_trip', 'Sound, volume, reduced motion, look, accessibility and the campaign switch survive write → read → apply; nothing else moves', () => {
    const base = fresh();
    const custom = withSettings({ soundEnabled: false, soundVolume: 0.25, reducedMotion: 'on', visualMode: 'classic', rivalryCampaignEnabled: true, accessibilitySettings: { ...base.accessibilitySettings, textScaleMultiplier: 1.25 } });
    const store = createV99MemoryStorage();
    const wrote = writeProfileSettings(store, custom);
    const boot = bootProfileSettings(fresh(), store, emptySlot);
    const moved = changedKeys(boot.settings, base).sort();
    const s = boot.settings;
    return (wrote && s.soundEnabled === false && s.soundVolume === 0.25 && s.reducedMotion === 'on' && s.visualMode === 'classic' && s.rivalryCampaignEnabled === true
      && s.accessibilitySettings?.textScaleMultiplier === 1.25 && json(moved) === json(['accessibilitySettings', 'reducedMotion', 'rivalryCampaignEnabled', 'soundEnabled', 'soundVolume', 'visualMode']))
      || json({ wrote, moved });
  });
  check('v99ss_04_sparse_record', 'The record holds only what differs from the defaults — never a match rule — and is removed when nothing differs', () => {
    const store = createV99MemoryStorage();
    writeProfileSettings(store, withSettings({ soundEnabled: false, totalDays: 60, winCondition: 'regions', experienceMode: 'full', sabotageEnabled: true, guidedFirstRunEnabled: false, aiDifficulty: 'hard', infrastructureEnabled: !defaults.infrastructureEnabled }));
    const text = store.data[PROFILE_SETTINGS_STORAGE_KEY];
    const stored = bag(bag(JSON.parse(text)).settings);
    writeProfileSettings(store, fresh());
    return (text === '{"version":1,"settings":{"soundEnabled":false}}' && json(Object.keys(stored)) === json(['soundEnabled']) && !(PROFILE_SETTINGS_STORAGE_KEY in store.data)
      && profileSettingsRecordText(fresh()) === null && json(pickProfileSettings(fresh())) === '{}') || `stored: ${text}`;
  });
  check('v99ss_05_malformed_record', 'Malformed JSON, another version, an array, null or a record without a settings object all read as "no record"', () => {
    const records: readonly unknown[] = ['{not json', '', 'null', '[1,2,3]', '"text"', '42', { version: 2, settings: { soundEnabled: false } }, { version: '1', settings: { soundEnabled: false } }, { settings: { soundEnabled: false } },
      { version: 1 }, { version: 1, settings: null }, { version: 1, settings: [1] }, { version: 1, settings: 'x' }];
    const base = fresh();
    const bad = records.filter(r => readProfileSettings(storeWith(r)) !== null || bootProfileSettings(base, storeWith(r), emptySlot).settings !== base);
    const throwing: V99StorageLike = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('SecurityError'); }, removeItem: () => { throw new Error('SecurityError'); } };
    return (bad.length === 0 && readProfileSettings(null) === null && readProfileSettings(throwing) === null && bootProfileSettings(base, throwing, emptySlot).settings === base && writeProfileSettings(throwing, withSettings({ soundEnabled: false })) === false
      && writeProfileSettings(null, base) === false) || `accepted: ${json(bad)}`;
  });
  check('v99ss_06_hostile_values', 'A record full of wrong-typed values produces defaults — every stored key comes back well-formed and nothing throws', () => {
    const hostile: Record<string, unknown> = {};
    persisted.forEach((k, i) => { hostile[k] = [null, 'WRONG', 12345, [1], { a: 1 }, 1e9, -1, true][i % 8]; });
    const base = fresh();
    const boot = bootProfileSettings(base, storeWith({ version: 1, settings: hostile }), emptySlot);
    const s = bag(boot.settings);
    const misfits = persisted.filter(k => !settingValueFitsDefault(k, s[k], defaults[k]));
    const again = bag(sanitizeGameSettings(boot.settings));
    const unstable = persisted.filter(k => json(again[k]) !== json(s[k]));
    const leaked = Object.keys(s).filter(k => !(k in bag(base)));
    return (misfits.length === 0 && unstable.length === 0 && leaked.length === 0 && isVisualMode(s.visualMode) && isReducedMotionPreference(s.reducedMotion) && isRivalTurnPace(s.rivalTurnPace)
      && typeof s.soundVolume === 'number' && s.soundVolume >= 0 && s.soundVolume <= 1) || json({ misfits, unstable, leaked });
  });
  check('v99ss_07_match_rules_not_restored', 'A record that smuggles match rules or the tutorial switch does not change them; unknown names are ignored', () => {
    const base = fresh();
    const smuggled = { totalDays: 99, winCondition: 'regions', experienceMode: 'full', guidedFirstRunEnabled: !base.guidedFirstRunEnabled, aiDifficulty: 'expert', infrastructureEnabled: !base.infrastructureEnabled, sabotageEnabled: true,
      aiPersistentMemoryEnabled: !base.aiPersistentMemoryEnabled, deferredTransactions: [{ id: 'x' }], v93RecentRare: ['x'], notASetting: 1, soundEnabled: false };
    const boot = bootProfileSettings(base, storeWith({ version: 1, settings: smuggled, extra: { totalDays: 5 } }), emptySlot);
    const moved = changedKeys(boot.settings, base);
    const record = readProfileSettings(storeWith({ version: 1, settings: smuggled }));
    return (json(moved) === json(['soundEnabled']) && !('notASetting' in bag(boot.settings)) && record !== null && json(Object.keys(record.settings)) === json(['soundEnabled'])) || `moved: ${moved.join(', ')}`;
  });
  check('v99ss_08_merge_before_sanitise', 'Stored keys are sanitised over the defaults: the experience mode stays as given and no other settings object is rebuilt', () => {
    const base = fresh();
    const boot = bootProfileSettings(base, storeWith({ version: 1, settings: { soundEnabled: false } }), emptySlot);
    const s = boot.settings;
    const sameRefs = ['autoModeSettings', 'smartSettingsProfile', 'coPilotSettings', 'strategyPlannerSettings', 'accessibilitySettings', 'dockSettings'].filter(k => bag(s)[k] !== bag(base)[k]);
    return (s !== base && s.experienceMode === base.experienceMode && base.experienceMode === 'explorer' && sameRefs.length === 0 && s.soundEnabled === false) || json({ mode: s.experienceMode, rebuilt: sameRefs });
  });
  check('v99ss_09_stable_text', 'What is stored is stable: reading it back and storing again gives the same text, so a session that changes nothing writes nothing', () => {
    const custom = withSettings({ soundEnabled: false, reducedMotion: 'off', visualMode: 'classic', turnDigestEnabled: true, rivalTurnPace: 'instant', showGuardianFloatingButton: !defaults.showGuardianFloatingButton,
      dockSettings: { ...fresh().dockSettings, enabled: true } });
    let writes = 0;
    const inner = createV99MemoryStorage();
    const counting: V99StorageLike = { getItem: k => inner.getItem(k), setItem: (k, v) => { writes += 1; inner.setItem(k, v); }, removeItem: k => { writes += 1; inner.removeItem(k); } };
    writeProfileSettings(counting, custom);
    const first = inner.data[PROFILE_SETTINGS_STORAGE_KEY];
    const boot = bootProfileSettings(fresh(), counting, emptySlot);
    const before = writes;
    const after = persistProfileSettingsIfChanged(counting, boot.settings, boot.persistedText, emptySlot);
    return (boot.persistedText === first && after === first && writes === before && profileSettingsRecordText(boot.settings) === first && inner.data[PROFILE_SETTINGS_STORAGE_KEY] === first) || json({ first, persisted: boot.persistedText, writes: writes - before });
  });
  check('v99ss_10_persist_on_change', 'A changed preference is written at once; a changed match rule is not; a failed write is retried at the next change', () => {
    const store = createV99MemoryStorage();
    const a = persistProfileSettingsIfChanged(store, withSettings({ soundEnabled: false }), null, emptySlot);
    const b = persistProfileSettingsIfChanged(store, withSettings({ soundEnabled: false, totalDays: 75, winCondition: 'challenges' }), a, emptySlot);
    const c = persistProfileSettingsIfChanged(store, withSettings({ soundEnabled: false, classicStickyToasts: true }), b, emptySlot);
    const full: V99StorageLike = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: () => undefined };
    const failed = persistProfileSettingsIfChanged(full, withSettings({ soundEnabled: false }), null, emptySlot);
    const blocked = persistProfileSettingsIfChanged(null, withSettings({ soundEnabled: false }), null, emptySlot);
    const back = persistProfileSettingsIfChanged(store, fresh(), c, emptySlot);
    return (a === '{"version":1,"settings":{"soundEnabled":false}}' && b === a && c !== null && c !== a && c.includes('"classicStickyToasts":true') && !c.includes('totalDays') && failed === null && blocked === null
      && back === null && !(PROFILE_SETTINGS_STORAGE_KEY in store.data)) || json({ a, b, c, failed, blocked, back });
  });
  check('v99ss_11_touched_check', 'The cheap "did a stored preference change" check sees only stored keys', () => {
    const base = fresh();
    const rule: GameSettingsState = { ...base, totalDays: 45 };
    const learning: GameSettingsState = { ...base, guidedLearning: { seen: 1 } };
    const sound: GameSettingsState = { ...base, soundEnabled: false };
    return (profileSettingsTouched(null, base) && !profileSettingsTouched(base, base) && !profileSettingsTouched(base, rule) && !profileSettingsTouched(base, learning) && profileSettingsTouched(base, sound)) || 'touched check wrong';
  });
  check('v99ss_12_v99_settings_persist', 'Each of the six V9.9 settings comes back after a reload', () => {
    const custom = withSettings({ matchRecoveryEnabled: true, matchJournalEnabled: true, turnDigestEnabled: true, rivalTurnPace: 'fast', classicStickyToasts: true, classicPlayScreenLayout: true });
    const store = createV99MemoryStorage();
    writeProfileSettings(store, custom);
    const s = bag(bootProfileSettings(fresh(), store, emptySlot).settings);
    const lost = V99_SETTING_KEYS.filter(k => s[k] !== bag(custom)[k]);
    return lost.length === 0 || `lost: ${lost.join(', ')}`;
  });

  // ---- Campaign switch (c2-02) -----------------------------------------------------------------------------------------
  check('v99ss_13_adopt_truth_table', 'A stored campaign is adopted only when the profile says nothing about the campaign switch', () => {
    const table = [shouldAdoptStoredCampaign(false, campaignSlot()), shouldAdoptStoredCampaign(true, campaignSlot()), shouldAdoptStoredCampaign(false, emptySlot), shouldAdoptStoredCampaign(true, emptySlot)];
    return (json(table) === json([true, false, false, false]) && json(profileSettingsExplicitKeys(campaignSlot())) === json(['rivalryCampaignEnabled']) && profileSettingsExplicitKeys(emptySlot).length === 0) || json(table);
  });
  check('v99ss_14_v98_campaign_comes_back', 'A V9.8 profile (campaign stored, switch never kept) starts with the switch on, the menu offers Continue, and the switch is then stored', () => {
    const slot = campaignSlot();
    const store = createV99MemoryStorage();
    const boot = bootProfileSettings(fresh(), store, slot);
    const view = buildCampaignMenuView({ rivalryCampaignEnabled: boot.settings.rivalryCampaignEnabled }, slot.campaign);
    const off = buildCampaignMenuView({ rivalryCampaignEnabled: fresh().rivalryCampaignEnabled }, slot.campaign);
    const text = persistProfileSettingsIfChanged(store, boot.settings, boot.persistedText, slot);
    const moved = changedKeys(boot.settings, fresh());
    return (boot.adoptedCampaign && boot.settings.rivalryCampaignEnabled === true && view.entries.includes('continue') && off.entries.length === 0 && json(moved) === json(['rivalryCampaignEnabled'])
      && text === '{"version":1,"settings":{"rivalryCampaignEnabled":true}}' && store.data[PROFILE_SETTINGS_STORAGE_KEY] === text && campaignMenuEntries({ rivalryCampaignEnabled: false }).length === 0) || json({ adopted: boot.adoptedCampaign, entries: view.entries, text });
  });
  check('v99ss_15_explicit_off_respected', 'Switching the campaign off while one is stored is remembered as "off": the next visit does not switch it back on', () => {
    const slot = campaignSlot();
    const store = createV99MemoryStorage();
    const text = persistProfileSettingsIfChanged(store, withSettings({ rivalryCampaignEnabled: false }), '{"version":1,"settings":{"rivalryCampaignEnabled":true}}', slot);
    const boot = bootProfileSettings(fresh(), store, slot);
    const quiet = persistProfileSettingsIfChanged(store, boot.settings, boot.persistedText, slot);
    const onAgain = bootProfileSettings(fresh(), storeWith({ version: 1, settings: { rivalryCampaignEnabled: true } }), slot);
    const garbageFlag = bootProfileSettings(fresh(), storeWith({ version: 1, settings: { rivalryCampaignEnabled: 'yes' } }), slot);
    return (text === '{"version":1,"settings":{"rivalryCampaignEnabled":false}}' && !boot.adoptedCampaign && boot.settings.rivalryCampaignEnabled === false && quiet === text && onAgain.settings.rivalryCampaignEnabled === true && !onAgain.adoptedCampaign
      && garbageFlag.settings.rivalryCampaignEnabled === false && profileSettingsRecordText(fresh(), profileSettingsExplicitKeys(emptySlot)) === null) || json({ text, adopted: boot.adoptedCampaign, flag: boot.settings.rivalryCampaignEnabled });
  });

  // ---- A loaded match never brings preferences (b1-02 write rule) -------------------------------------------------------
  check('v99ss_16_load_keeps_preferences', 'A loaded save carries no stored preference; a raw settings block (replay branch) has them stripped; match rules pass through', () => {
    const validated = validateSaveDataCore(JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData);
    // W3S: the device-kept presentation switch (showDayTransition) is still written into a save; the apply step strips it.
    const carried = persisted.filter(k => k in bag(validated.gameSettings) && !V99_DEVICE_KEPT_SAVE_SCOPED_KEYS.includes(k) && !V120_DEVICE_KEPT_KEYS.includes(k));
    const deviceKeptInSave = [...V99_DEVICE_KEPT_SAVE_SCOPED_KEYS, ...V120_DEVICE_KEPT_KEYS].filter(k => k in bag(validated.gameSettings)).length;
    const raw = withSettings({ soundEnabled: false, visualMode: 'classic', totalDays: 45, infrastructureEnabled: !defaults.infrastructureEnabled });
    const stripped = bag(stripPersistedProfileSettings(raw));
    const left = persisted.filter(k => k in stripped);
    return (carried.length === 0 && Object.keys(bag(stripPersistedProfileSettings(validated.gameSettings))).length === Object.keys(bag(validated.gameSettings)).length - deviceKeptInSave && left.length === 0 && stripped.totalDays === 45 && stripped.infrastructureEnabled === raw.infrastructureEnabled
      && Object.keys(stripped).length === Object.keys(bag(raw)).length - persisted.length && raw.soundEnabled === false) || json({ carried, left });
  });
  check('v99ss_17_scenarios_force_no_preference', 'No scenario forces a stored preference, and every forced value is of its setting\'s kind', () => {
    const bad: string[] = [];
    GAME_SCENARIOS.forEach(sc => {
      const forced: Record<string, unknown> = { ...bag((sc as { customSettings?: unknown }).customSettings || {}), ...bag(sc.forcedSettings || {}) };
      Object.keys(forced).forEach(k => {
        if (persisted.includes(k)) bad.push(`${sc.id}: forces preference ${k}`);
        if (k in defaults && !settingValueFitsDefault(k, forced[k], defaults[k])) bad.push(`${sc.id}: ${k} is of the wrong kind`);
      });
    });
    return (bad.length === 0 && GAME_SCENARIOS.length > 0) || bad.slice(0, 4).join('; ');
  });

  // ---- Settings type pass (c2-03) --------------------------------------------------------------------------------------
  check('v99ss_18_type_pass_fixed_point', 'The type pass is a fixed point on well-formed settings: defaults in → the same values (same references) out, and sanitising twice equals once', () => {
    const base = fresh();
    const copy: GameSettingsState = { ...base };
    const out = v99EnforceSettingTypes(copy, fresh());
    const movedRefs = Object.keys(defaults).filter(k => bag(out)[k] !== bag(base)[k]);
    const once = sanitizeGameSettings(base);
    const twice = sanitizeGameSettings(once);
    const misfits = Object.keys(defaults).filter(k => !settingValueFitsDefault(k, bag(once)[k], defaults[k]) || !settingValueFitsDefault(k, defaults[k], defaults[k]));
    return (out === copy && movedRefs.length === 0 && json(twice) === json(once) && misfits.length === 0) || json({ movedRefs: movedRefs.slice(0, 5), misfits: misfits.slice(0, 5), stable: json(twice) === json(once) });
  });
  check('v99ss_19_valid_values_pass_through', 'Well-formed values are returned as given — the very same objects and arrays, no clamping, unknown and private keys kept', () => {
    const list = ['ai'];
    const matrix = { ...fresh().actionPointConsumptionSettings };
    const input = { totalDays: 7, playerActionsPerDay: 40, worldRngSeed: 123456, winCondition: 'not-a-metric', adaptiveAiAffectedModes: list, actionPointConsumptionSettings: matrix, aiDifficulty: 'hard', opponentGenomeId: 'genome-1',
      guidedLearning: { lessons: {} }, legacyAlias: 5, _private: 'kept' };
    const s = bag(sanitizeGameSettings(input));
    return (s.totalDays === 7 && s.playerActionsPerDay === 40 && s.worldRngSeed === 123456 && s.winCondition === 'not-a-metric' && s.adaptiveAiAffectedModes === list && s.actionPointConsumptionSettings === matrix && s.aiDifficulty === 'hard'
      && s.opponentGenomeId === 'genome-1' && json(s.guidedLearning) === '{"lessons":{}}' && s.legacyAlias === 5 && s._private === 'kept') || json({ totalDays: s.totalDays, pa: s.playerActionsPerDay, wc: s.winCondition });
  });
  check('v99ss_20_wrong_type_sweep', 'Feeding every setting a value of the wrong kind leaves no survivor (only the genome id, which takes any text)', () => {
    const wrong: Record<string, unknown> = {};
    Object.keys(defaults).forEach(k => { wrong[k] = typeof defaults[k] === 'string' ? 12345 : 'WRONG_TYPE'; });
    const s = bag(sanitizeGameSettings(wrong));
    const survivors = Object.keys(wrong).filter(k => s[k] === wrong[k]);
    const misfits = Object.keys(defaults).filter(k => !settingValueFitsDefault(k, s[k], defaults[k]));
    return (json(survivors) === json(['opponentGenomeId']) && misfits.length === 0) || json({ survivors: survivors.slice(0, 8), misfits: misfits.slice(0, 8) });
  });
  check('v99ss_21_bad_numbers', 'The "Day 3 / NaN" case: text, null, NaN and Infinity in number settings, a number in a text setting and null objects all read as the defaults', () => {
    const s = bag(sanitizeGameSettings({ totalDays: 'abc', playerActionsPerDay: null, aiActionsPerDay: NaN, aiDeterministicSeed: Infinity, overrideCost: -Infinity, winCondition: 42, adaptiveAiAffectedModes: 'x', actionPointConsumptionSettings: null,
      actionLimitsEnabled: 'yes', sabotageEnabled: 1, worldRngSeed: '1337', aiDifficulty: 7, totalDaysTypo: 'kept' }));
    const keys = ['totalDays', 'playerActionsPerDay', 'aiActionsPerDay', 'aiDeterministicSeed', 'overrideCost', 'winCondition', 'adaptiveAiAffectedModes', 'actionPointConsumptionSettings', 'actionLimitsEnabled', 'sabotageEnabled', 'worldRngSeed', 'aiDifficulty'];
    const wrong = keys.filter(k => json(s[k]) !== json(defaults[k]));
    return (wrong.length === 0 && Number.isFinite(Number(s.totalDays)) && s.totalDaysTypo === 'kept') || `not reset: ${wrong.join(', ')}`;
  });
  check('v99ss_22_null_defaults', 'The two settings whose default is null take null or their own kind and nothing else', () => {
    const fits = (k: string, v: unknown) => settingValueFitsDefault(k, v, defaults[k]);
    const table = [fits('opponentGenomeId', null), fits('opponentGenomeId', 'g1'), fits('opponentGenomeId', 5), fits('opponentGenomeId', {}), fits('guidedLearning', null), fits('guidedLearning', { a: 1 }), fits('guidedLearning', 'x'), fits('guidedLearning', [1]),
      fits('soundEnabled', undefined), settingValueFitsDefault('noDefault', 'anything', undefined)];
    const s = bag(sanitizeGameSettings({ opponentGenomeId: 5, guidedLearning: 'x' }));
    return (defaults.opponentGenomeId === null && defaults.guidedLearning === null && json(table) === json([true, true, false, false, true, true, false, false, false, true]) && s.opponentGenomeId === null && s.guidedLearning === null) || json(table);
  });
  check('v99ss_23_saved_settings_unchanged', 'A validated save\'s settings are already well-formed: the type pass changes none of them, so loads and replays read as before', () => {
    const validated = validateSaveDataCore(JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData);
    const gs = bag(validated.gameSettings);
    const misfits = Object.keys(gs).filter(k => k in defaults && !settingValueFitsDefault(k, gs[k], defaults[k]));
    const out = bag(sanitizeGameSettings(validated.gameSettings));
    const movedRefs = Object.keys(gs).filter(k => k in defaults && typeof gs[k] !== 'object' && out[k] !== gs[k] && k !== 'experienceMode');
    return (misfits.length === 0 && movedRefs.length === 0) || json({ misfits: misfits.slice(0, 6), movedRefs: movedRefs.slice(0, 6) });
  });
  check('v99ss_24_patch_boundary', 'An imported / stored / typed patch: wrong-kind and off-list values are left out, core numbers are brought into range, valid values pass untouched', () => {
    const a = sanitizeSettingsPatch({ totalDays: 'abc', playerActionsPerDay: null, aiActionsPerDay: 'x', soundEnabled: false, bogus: 1 });
    const b = sanitizeSettingsPatch({ totalDays: -5, overrideCost: 99999, maxActionsPerTurn: 0, aiMaxActionsPerTurn: 50, winCondition: 'bananas', visualMode: 'classic', experienceMode: 'x', reducedMotion: 'maybe', rivalTurnPace: 'turbo' });
    const c = sanitizeSettingsPatch({ totalDays: 9999, winCondition: 'regions', playerActionsPerDay: 5, experienceMode: 'nation', bogus: 1, _private: 2 }, { keepUnknownKeys: true });
    const junk: readonly unknown[] = [null, undefined, 'text', 5, [1, 2]];
    const ranges = Object.keys(V99_CORE_SETTING_RANGES).filter(k => { const r = V99_CORE_SETTING_RANGES[k]; const d = defaults[k]; return typeof d !== 'number' || d < r[0] || d > r[1]; });
    return (json(a) === json({ settings: { soundEnabled: false }, repaired: ['totalDays', 'playerActionsPerDay', 'aiActionsPerDay'] })
      && json(b) === json({ settings: { totalDays: 10, overrideCost: 5000, maxActionsPerTurn: 1, aiMaxActionsPerTurn: 12, visualMode: 'classic' }, repaired: ['totalDays', 'overrideCost', 'maxActionsPerTurn', 'aiMaxActionsPerTurn', 'winCondition', 'experienceMode', 'reducedMotion', 'rivalTurnPace'] })
      && json(c) === json({ settings: { totalDays: 150, winCondition: 'regions', playerActionsPerDay: 5, experienceMode: 'nation', bogus: 1, _private: 2 }, repaired: ['totalDays'] })
      && junk.every(j => json(sanitizeSettingsPatch(j)) === json({ settings: {}, repaired: [] })) && ranges.length === 0) || json({ a, b, c, ranges });
  });
  check('v99ss_25_import_checked', 'Importing the bad file applies none of its values and says so; the game\'s own export re-imports with nothing repaired', () => {
    const bad = importSettingsFromJson(JSON.stringify({ settings: { totalDays: 'abc', playerActionsPerDay: null, aiActionsPerDay: 'x' } }));
    const base = fresh();
    const good = importSettingsFromJson(exportSettingsToJson(base));
    const goodSettings = bag(good.settings || {});
    const moved = Object.keys(defaults).filter(k => k !== 'autoModeSettings' && json(goodSettings[k]) !== json(bag(base)[k]));
    const old = importSettingsFromJson(JSON.stringify({ version: '7.0', settings: { totalDays: 30 } }));
    return (bad.success && json(bad.settings) === json({ autoModeEnabled: false }) && bad.diffCount === 3 && json(bad.repaired) === json(['totalDays', 'playerActionsPerDay', 'aiActionsPerDay'])
      && good.success && json(good.repaired) === '[]' && moved.length === 0 && old.success && old.settings?.totalDays === 30 && old.settings?.autoModeEnabled === false && json(old.repaired) === '[]'
      && describeRepairedSettings([]) === '' && describeRepairedSettings(['totalDays']) === '1 value was not valid and was left out or brought into range: totalDays.'
      && describeRepairedSettings(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']).endsWith('a, b, c, d, e, f and 2 more.')) || json({ bad, moved: moved.slice(0, 5), repaired: good.repaired });
  });
  check('v99ss_26_stored_presets_filtered', 'Only stored entries that really are presets are listed', () => {
    const ok = { id: 'custom_preset_1', name: 'Mine', settings: { totalDays: 20 } };
    const entries: readonly unknown[] = [ok, null, 'x', 5, [], { id: 1, name: 'n', settings: {} }, { id: 'a', settings: {} }, { id: 'a', name: 'n', settings: null }, { id: 'a', name: 'n', settings: [1] }];
    const kept = v99UsableCustomPresets(entries);
    return (kept.length === 1 && kept[0] === ok && v99UsableCustomPresets([]).length === 0) || `kept ${kept.length}`;
  });

  // ---- Truthful hub read-outs (c2-09) ----------------------------------------------------------------------------------
  check('v99ss_27_changed_count', 'An untouched returning profile shows 0 settings changed (tutorial state and learning progress are not choices); a real change counts once', () => {
    const returning = withSettings({ guidedFirstRunEnabled: false, guidedLearning: { lessons: { travel: 1 } }, v93RecentRare: ['x'], deferredTransactions: [{ id: 't' }], playerIntentOnboardingDismissed: ['a'] });
    const changed = settingsChangedFromDefaults(withSettings({ guidedFirstRunEnabled: false, soundEnabled: false, totalDays: 45 }));
    const missing = SETTINGS_STATE_KEYS.filter(k => !(k in defaults));
    return (settingsChangedFromDefaults(fresh()).length === 0 && settingsChangedFromDefaults(returning).length === 0 && json(changed.slice().sort()) === json(['soundEnabled', 'totalDays']) && missing.length === 0) || json({ returning: settingsChangedFromDefaults(returning), changed, missing });
  });
  check('v99ss_29_theme_kept', 'The theme chosen on the menu or in the hub comes back; the default theme and unknown themes are never stored', () => {
    const store = createV99MemoryStorage();
    const a = persistProfileSettingsIfChanged(store, fresh(), null, emptySlot, 'light');
    const boot = bootProfileSettings(fresh(), store, emptySlot);
    const quiet = persistProfileSettingsIfChanged(store, boot.settings, boot.persistedText, emptySlot, boot.theme);
    const withSound = persistProfileSettingsIfChanged(store, withSettings({ soundEnabled: false }), quiet, emptySlot, 'retro');
    const both = bootProfileSettings(fresh(), store, emptySlot);
    const backToDark = persistProfileSettingsIfChanged(store, fresh(), withSound, emptySlot, 'dark');
    const themes = ['dark', 'light', 'retro', 'system', 'neon', '', 5, null, undefined].map(t => isProfileTheme(t));
    const garbage = bootProfileSettings(fresh(), storeWith({ version: 1, settings: {}, theme: 'neon' }), emptySlot);
    const base = fresh();
    const themeOnly = bootProfileSettings(base, storeWith({ version: 1, settings: {}, theme: 'system' }), emptySlot);
    return (a === '{"version":1,"settings":{},"theme":"light"}' && boot.theme === 'light' && json(boot.settings) === json(fresh()) && quiet === a
      && withSound === '{"version":1,"settings":{"soundEnabled":false},"theme":"retro"}' && both.theme === 'retro' && both.settings.soundEnabled === false && backToDark === null && !(PROFILE_SETTINGS_STORAGE_KEY in store.data)
      && json(themes) === json([true, true, true, true, false, false, false, false, false]) && garbage.theme === null && themeOnly.theme === 'system' && themeOnly.settings === base
      && bootProfileSettings(fresh(), createV99MemoryStorage(), emptySlot).theme === null && profileSettingsRecordText(fresh(), [], 'neon') === null && DEFAULT_PROFILE_THEME === 'dark') || json({ a, quiet, withSound, backToDark, themes });
  });
  check('v99ss_30_menu_dialog_flags', 'On the main menu a link to a match-only dialog lowers its flag (it cannot spring open at the next match) and keeps the hub open', () => {
    const none = menuDialogFlagPatch({ showSettings: true, showLiveControlCenter: false }, true);
    const lcc = menuDialogFlagPatch({ showSettings: false, showLiveControlCenter: true }, true);
    const ledger = menuDialogFlagPatch({ showSettings: true, showGameActivityLedgerDashboard: true, showHumanAutomationDashboard: true }, true);
    const stale = menuDialogFlagPatch({ showSettings: false, showLiveControlCenter: true }, false);
    return (none === null && json(lcc) === json({ showLiveControlCenter: false, showSettings: true }) && json(ledger) === json({ showHumanAutomationDashboard: false, showGameActivityLedgerDashboard: false })
      && json(stale) === json({ showLiveControlCenter: false }) && V99_MATCH_ONLY_DIALOG_FLAGS.length === 3 && SETTINGS_MENU_NOTE.includes('during a match')) || json({ none, lcc, ledger, stale });
  });
  check('v99ss_31_scenario_exit_keeps_preferences', 'Leaving a scenario brings the rules back but not the preferences as they were before it: a preference changed during the scenario stays', () => {
    const before = withSettings({ totalDays: 40, soundEnabled: true, scenarioModeEnabled: false });
    const during: GameSettingsState = { ...before, totalDays: 12, scenarioModeEnabled: true, soundEnabled: false, visualMode: 'classic' };
    const after: GameSettingsState = { ...during, ...stripPersistedProfileSettings(before) };
    return (after.totalDays === 40 && after.scenarioModeEnabled === false && after.soundEnabled === false && after.visualMode === 'classic' && CAMPAIGN_NOT_STORED_MESSAGE.includes('would not store the campaign')) || json({ days: after.totalDays, sound: after.soundEnabled });
  });
  check('v99ss_32_inspector_readout', 'The inspector read-out states what was measured: problems and conflicts found, and replay safety with the keys that break it', () => {
    const report = inspectSettingsDependencies(fresh());
    const lines = describeSettingsInspector(report);
    const safe = describeSettingsInspector(inspectSettingsDependencies({ ...fresh(), ...REPLAY_SAFE_DEFAULT_SETTINGS }));
    const idle = describeSettingsInspector({ violations: [], conflicts: [], totalSettingsChecked: 0, replayInvalidation: { preservesReplayCompatibility: true, invalidatingKeys: [] } });
    const text = lines.join(' | ');
    return (lines.length === 4 && lines[0] === `Settings: ${Object.keys(fresh()).length}` && lines[1] === `Dependency problems: ${report.violations.length}` && lines[2] === `Conflicts: ${report.conflicts.length}`
      && lines[3].startsWith('Replay-safe: no (') && lines[3].includes(String(report.replayInvalidation.invalidatingKeys[0].key)) && !text.includes('Active') && !text.includes('Inert') && !text.includes('Modified Defaults')
      && safe[safe.length - 1] === 'Replay-safe: yes' && json(idle) === json(['Dependency problems: 0', 'Conflicts: 0', 'Replay-safe: yes'])) || text;
  });
  check('v99ss_28_readout_wording', 'The hub says what is true: changes apply immediately, preferences are saved on this device, and the count line is plain information', () => {
    return (SETTINGS_SAVED_NOTE.includes('apply immediately') && SETTINGS_SAVED_NOTE.includes('saved on this device') && SETTINGS_SAVED_NOTE.includes('match rules') && SETTINGS_SAVED_NOTE.includes('theme') && SETTINGS_SAVED_NOTE.length < 160
      && describeSettingsChangedCount(1) === '1 setting differs from the defaults' && describeSettingsChangedCount(8) === '8 settings differ from the defaults' && !describeSettingsChangedCount(2).includes('modified')) || 'wording';
  });
  // ==== Package C2 — leave, come back, never go blank ====================================================================
  const v95Fixture = (): SaveGameData => JSON.parse(JSON.stringify(createV95SaveFixture())) as SaveGameData;
  const rec = (v: unknown): Record<string, unknown> => v as Record<string, unknown>;
  const dialogTheme: V99DialogTheme = { card: 'card', border: 'border', text: 'text', button: 'button', buttonSecondary: 'secondary', shadow: 'shadow' };
  const byTestId = (tree: React.ReactNode, id: string) => v99FindElements(tree, el => el.props['data-testid'] === id);
  const press = (tree: React.ReactNode, id: string): boolean => {
    const found = byTestId(tree, id);
    if (found.length !== 1 || typeof found[0].props.onClick !== 'function') return false;
    (found[0].props.onClick as (event: { stopPropagation: () => void }) => void)({ stopPropagation: () => {} });
    return true;
  };
  /** A match state that carries everything a V9.8 "Do It" leaked into it, plus optional slices of a running match. */
  const pollutedGameState = (): Record<string, unknown> => {
    const base = rec(v95Fixture().gameState);
    const leaked: Record<string, unknown> = {};
    V99_LEAKED_STATE_KEYS.forEach(key => { leaked[key] = key === 'gameState' ? { ...base, day: 1 } : key === 'teamsById' ? { team_player: { id: 'team_player' } } : { stale: key }; });
    return { ...base, ...leaked };
  };

  // ---- Leaving a match (a2-03, c3-10, a2-01) --------------------------------------------------------------------------
  check('v99ss_33_leave_prompt', 'The "Leave match" question says what is lost and what can be kept — also for a tutorial, a campaign chapter and the rival\'s turn', () => {
    const plain = describeLeaveMatch({ day: 6, totalDays: 30, unsavedProgress: true, rivalTurn: false, firstRunActive: false, campaignChapter: null });
    const saved = describeLeaveMatch({ day: 1, totalDays: 30, unsavedProgress: false, rivalTurn: false, firstRunActive: false, campaignChapter: null });
    const all = describeLeaveMatch({ day: 4, totalDays: 10, unsavedProgress: true, rivalTurn: true, firstRunActive: true, campaignChapter: 2 });
    const text = all.lines.join(' ');
    return (plain.title === 'Leave this match?' && plain.lines.length === 2 && plain.lines[0].includes('day 6 of 30') && plain.lines[1].includes('lost unless you save first')
      && saved.lines[1].includes('Nothing has been played') && !saved.lines.join(' ').includes('lost') && plain.lines[1].includes('Everything you played') && all.lines.length === 5 && text.includes('chapter 2 of your campaign') && text.includes('Continue Campaign') && text.includes('guided first match')
      && text.includes('rest of that turn') && plain.saveLabel.includes('Save, then leave') && plain.leaveLabel === 'Leave without saving' && plain.stayLabel === 'Keep playing') || json({ plain, all });
  });
  check('v99ss_34_leave_dialog_buttons', 'The question has three working buttons — save and leave, leave, stay — and a click beside it only closes it', () => {
    const calls: string[] = [];
    const tree = V99LeaveMatchDialog({ prompt: describeLeaveMatch({ day: 3, totalDays: 30, unsavedProgress: true, rivalTurn: false, firstRunActive: false, campaignChapter: null }), theme: dialogTheme, zIndex: 900,
      onSaveAndLeave: () => calls.push('save'), onLeave: () => calls.push('leave'), onStay: () => calls.push('stay') });
    const pressed = [press(tree, 'v99-leave-save'), press(tree, 'v99-leave-confirm'), press(tree, 'v99-leave-stay'), press(tree, 'v99-leave-dialog')];
    const dialog = v99FindElements(tree, el => el.props.role === 'dialog');
    const text = v99ElementText(tree);
    return (pressed.every(Boolean) && json(calls) === json(['save', 'leave', 'stay', 'stay']) && dialog.length === 1 && dialog[0].props['aria-modal'] === 'true' && typeof dialog[0].props.onClick === 'function'
      && text.includes('Leave this match?') && text.includes('day 3 of 30') && byTestId(tree, 'v99-leave-dialog')[0].props.style !== undefined) || json({ pressed, calls });
  });
  check('v99ss_35_leave_entry', 'The "Leave match" entry is a button that opens the question (it never leaves by itself)', () => {
    let opened = 0;
    const entry = V99LeaveMatchEntry({ className: 'x', onOpen: () => { opened += 1; } });
    const other = V99LeaveMatchEntry({ className: 'x', onOpen: () => {}, testId: 'v99-leave-match-saveload' });
    const ok = press(entry, 'v99-leave-match');
    return (ok && opened === 1 && v99ElementText(entry).includes('Leave match') && byTestId(other, 'v99-leave-match-saveload').length === 1 && rec(entry.props).type === 'button') || `opened=${opened}`;
  });
  check('v99ss_36_menu_closes_match_dialogs', 'Returning to the menu lowers every match dialog that was open — and nothing else (the map preference stays)', () => {
    const ui = { showSaveLoadModal: true, simplifiedMoreOpen: true, showTravelModal: true, showSettings: false, showMap: true, quickActionsOpen: true, showIntentAllActions: true, theme: 'dark' };
    const patch = closedMatchDialogsPatch(ui);
    const nothing = closedMatchDialogsPatch({ showMap: true, showHelp: false });
    return (json(patch) === json({ showTravelModal: false, showSaveLoadModal: false, simplifiedMoreOpen: false }) && Object.keys(nothing).length === 0
      && !V99_MATCH_DIALOG_FLAGS.includes('showMap') && V99_MATCH_DIALOG_FLAGS.includes('showCampaignSelect') && new Set(V99_MATCH_DIALOG_FLAGS).size === V99_MATCH_DIALOG_FLAGS.length) || json(patch);
  });
  check('v99ss_37_menu_state_after_leaving', 'Leaving mid-match leaves the same match state as the end screen\'s "Return to Menu": menu, day 1, no rival thinking, no takeover', () => {
    const mid = { ...rec(v95Fixture().gameState), gameMode: 'game', day: 7, turnCounter: 12, currentTurn: 'ai', isAiThinking: true, takeoverSession: { status: 'active' } };
    const afterLeave = gameStateReducer(gameStateReducer(mid, { type: 'RESET_GAME' }), { type: 'SET_GAME_MODE', payload: 'menu' });
    const afterEnd = gameStateReducer(gameStateReducer({ ...mid, gameMode: 'end', currentTurn: 'player', isAiThinking: false }, { type: 'RESET_GAME' }), { type: 'SET_GAME_MODE', payload: 'menu' });
    return (afterLeave.gameMode === 'menu' && afterLeave.day === 1 && afterLeave.turnCounter === initialGameState.turnCounter && afterLeave.isAiThinking === false && afterLeave.currentTurn === 'player'
      && afterLeave.takeoverSession === null && json(afterLeave) === json(afterEnd)) || json({ mode: afterLeave.gameMode, day: afterLeave.day, thinking: afterLeave.isAiThinking });
  });
  check('v99ss_38_unsaved_progress', 'Play counts as unsaved only during a match and once something was played since the last save, load or match start — a finished turn, an action used or cash moved inside the turn', () => {
    const start = matchProgressMarker({ turnCounter: 0, day: 1 }, { actionsUsedThisTurn: 0, money: 1000 });
    const later = matchProgressMarker({ turnCounter: 3, day: 2 }, { actionsUsedThisTurn: 0, money: 1000 });
    const acted = matchProgressMarker({ turnCounter: 0, day: 1 }, { actionsUsedThisTurn: 2, money: 1396 });
    const traded = matchProgressMarker({ turnCounter: 0, day: 1 }, { actionsUsedThisTurn: 0, money: 940 });
    return (start === '0:1:0:1000' && later === '3:2:0:1000' && acted === '0:1:2:1396' && matchProgressMarker({}) === '0:0:0:0' && matchProgressMarker({ turnCounter: 1, day: 1 }, null) === '1:1:0:0'
      && !matchHasUnsavedProgress('game', start, start) && matchHasUnsavedProgress('game', later, start) && matchHasUnsavedProgress('game', acted, start) && matchHasUnsavedProgress('game', traded, start)
      && !matchHasUnsavedProgress('game', acted, acted) && !matchHasUnsavedProgress('menu', later, start) && !matchHasUnsavedProgress('end', later, start) && !matchHasUnsavedProgress('game', later, null)
      && !matchHasUnsavedProgress('game', later, later)) || `${start} ${later} ${acted}`;
  });
  check('v99ss_65_baseline_settles', 'A match that is still being set up moves the "unsaved" baseline inside its first turn; the player\'s first input, or a finished turn, ends that', () => {
    const first = matchProgressMarker({ turnCounter: 0, day: 1 }, { actionsUsedThisTurn: 0, money: 1000 });
    const staked = matchProgressMarker({ turnCounter: 0, day: 1 }, { actionsUsedThisTurn: 0, money: 800 });
    const nextTurn = matchProgressMarker({ turnCounter: 1, day: 1 }, { actionsUsedThisTurn: 0, money: 800 });
    return (settledProgressBaseline(first, staked, true) === staked && settledProgressBaseline(first, staked, false) === first && settledProgressBaseline(first, nextTurn, true) === first
      && settledProgressBaseline(null, staked, true) === null && settledProgressBaseline(first, first, true) === first && progressMarkerTurnPart(staked) === '0:1' && progressMarkerTurnPart(nextTurn) === '1:1'
      && !matchHasUnsavedProgress('game', staked, settledProgressBaseline(first, staked, true)) && matchHasUnsavedProgress('game', staked, settledProgressBaseline(first, staked, false))) || `${first} ${staked}`;
  });
  check('v99ss_66_leave_scenario_restores_rules', 'Leaving a scenario hands the player\'s own rules back (as its end screen does); leaving a normal match changes no rule', () => {
    return (leavingRestoresPreScenarioRules('scenario', false) && leavingRestoresPreScenarioRules('ai', true) && leavingRestoresPreScenarioRules('scenario', true)
      && !leavingRestoresPreScenarioRules('ai', false) && !leavingRestoresPreScenarioRules('team_human_ai_vs_ai_ai', undefined) && !leavingRestoresPreScenarioRules(undefined, 'yes')) || 'wrong decision';
  });
  check('v99ss_68_menu_lane_starts_empty', 'The menu\'s message lane starts empty when a match or its end screen is left — not on the first launch, not when a match starts or ends', () => {
    return (arrivedOnMenuFromMatch('game', 'menu') && arrivedOnMenuFromMatch('end', 'menu') && !arrivedOnMenuFromMatch('menu', 'menu') && !arrivedOnMenuFromMatch('menu', 'game')
      && !arrivedOnMenuFromMatch('game', 'end') && !arrivedOnMenuFromMatch(undefined, 'menu') && !arrivedOnMenuFromMatch('start_screen', 'menu')) || 'wrong decision';
  });
  check('v99ss_67_team_turn_stops_with_its_match', 'A team AI turn stops once its match was left, restarted or replaced; a turn is only closed while a match is on screen; the team strategy layer does not run on the menu', () => {
    return (!teamAiTurnIsStale(4, 4) && teamAiTurnIsStale(4, 5) && teamAiTurnIsStale(5, 4) && teamAiTurnMayFinish('game') && !teamAiTurnMayFinish('menu') && !teamAiTurnMayFinish('end')
      && !teamAiTurnMayFinish(undefined) && teamSystemsRunOnScreen('game') && teamSystemsRunOnScreen('end') && !teamSystemsRunOnScreen('menu')) || 'wrong decision';
  });
  check('v99ss_39_stale_confirmation', 'A confirmation raised on one screen is stale on another (menu → match, match → end screen); on its own screen it stays', () => {
    return (isStaleConfirmation('menu', 'game') && isStaleConfirmation('game', 'end') && isStaleConfirmation('game', 'menu') && !isStaleConfirmation('game', 'game') && !isStaleConfirmation('menu', 'menu') && !isStaleConfirmation(null, 'game')) || 'stale rule';
  });

  // ---- Saving and the rival's turn (a3-09, b1-07) ----------------------------------------------------------------------
  check('v99ss_40_save_timing', 'A save waits for the rival only in solo-rival modes while the rival is moving; everywhere else it is immediate', () => {
    const t = (selectedMode: string, currentTurn: string, isAiThinking = false, gameMode = 'game') => saveTimingForTurn({ gameMode, selectedMode, currentTurn, isAiThinking });
    return (t('ai', 'ai') === 'after_rival_turn' && t('grand_tour', 'ai') === 'after_rival_turn' && t('scenario', 'player', true) === 'after_rival_turn' && t('ai', 'player') === 'now'
      && t('single', 'ai') === 'now' && t('team_human_ai_vs_ai_ai', 'ai', true) === 'now' && t('ai', 'ai', true, 'end') === 'now' && SAVE_AFTER_RIVAL_TURN_MESSAGE.includes('rival finishes')) || 'timing';
  });
  check('v99ss_41_rival_turn_resumes', 'A save made mid rival turn resumes with the actions that were left: 1 of 3 used → two more; 3 of 3 → none (it used to be a second full turn)', () => {
    const fresh = () => createSoloAiTurnRuntime('k', 3, 0);
    const one = fresh(); const oneAdjusted = resumeLoadedRivalTurn(one, { epoch: 5, actionsUsed: 1 }, 5, 0);
    const beforeCommit = soloAiStopReason(one);
    soloAiRecordCommit(one, { type: 'sell' }, 'a', 1); const afterFirst = soloAiStopReason(one);
    soloAiRecordCommit(one, { type: 'travel' }, 'b', 2); const afterSecond = soloAiStopReason(one);
    const all = fresh(); resumeLoadedRivalTurn(all, { epoch: 5, actionsUsed: 3 }, 5, 0);
    const over = fresh(); resumeLoadedRivalTurn(over, { epoch: 5, actionsUsed: 9 }, 5, 0);
    return (oneAdjusted && beforeCommit === null && afterFirst === null && afterSecond === 'budget_exhausted' && soloAiStopReason(all) === 'budget_exhausted' && all.successfulActions === 3
      && over.successfulActions === 3 && soloAiStopReason(over) === 'budget_exhausted' && soloAiStopReason(fresh()) === null) || json({ beforeCommit, afterFirst, afterSecond, all: all.successfulActions });
  });
  check('v99ss_42_rival_turn_normal_play', 'Outside a mid-turn load the rival\'s turn is exactly as before: no pending progress, another match\'s progress or zero used leave the runtime untouched', () => {
    const baseline = json(createSoloAiTurnRuntime('k', 3, 0));
    const untouched = [null, { epoch: 4, actionsUsed: 2 }, { epoch: 5, actionsUsed: 0 }].map(pending => { const rt = createSoloAiTurnRuntime('k', 3, 0); const adjusted = resumeLoadedRivalTurn(rt, pending, 5, 0); return !adjusted && json(rt) === baseline; });
    const mid = loadedRivalTurnProgress({ selectedMode: 'ai', currentTurn: 'ai', gameMode: 'game' }, { actionsUsedThisTurn: 2 }, 7);
    const none = [
      loadedRivalTurnProgress({ selectedMode: 'ai', currentTurn: 'player', gameMode: 'game' }, { actionsUsedThisTurn: 0 }, 7),
      loadedRivalTurnProgress({ selectedMode: 'team_ai_vs_ai', currentTurn: 'ai', gameMode: 'game' }, { actionsUsedThisTurn: 2 }, 7),
      loadedRivalTurnProgress({ selectedMode: 'ai', currentTurn: 'ai', gameMode: 'end' }, { actionsUsedThisTurn: 2 }, 7)
    ];
    const odd = loadedRivalTurnProgress({ selectedMode: 'grand_tour', currentTurn: 'ai', gameMode: 'game' }, { actionsUsedThisTurn: 'x' }, 7);
    return (untouched.every(Boolean) && json(mid) === json({ epoch: 7, actionsUsed: 2 }) && none.every(n => n === null) && json(odd) === json({ epoch: 7, actionsUsed: 0 })) || json({ untouched, mid, none, odd });
  });

  // ---- A load that says what went wrong (a3-04, b1-06, a3-13) ----------------------------------------------------------
  check('v99ss_43_wrong_file_named', 'A picked file that is not a save is named for what it is (replay, settings, tuning archive, empty), and a reason is never blank', () => {
    const save = JSON.stringify(v95Fixture());
    const kinds = [classifyUploadedText(''), classifyUploadedText('   '), classifyUploadedText('{"metadata": {'), classifyUploadedText('[1,2]'),
      classifyUploadedText(JSON.stringify({ schemaVersion: 3, matchId: 'replay-1', events: [], initialConfig: {}, checkpoints: [] })),
      classifyUploadedText(JSON.stringify({ genomes: [], generations: [] })),
      classifyUploadedText(JSON.stringify({ settings: { soundEnabled: false, totalDays: 30, winCondition: 'money' } })),
      classifyUploadedText(JSON.stringify({ soundEnabled: false, totalDays: 30, winCondition: 'money' })),
      classifyUploadedText(save), classifyUploadedText('{}'), classifyUploadedText(JSON.stringify({ player: {}, events: [], matchId: 'x' }))];
    const replay = describeLoadFailure(JSON.stringify({ matchId: 'r', events: [] }), ['Save file missing timestamp.']);
    const truncated = prepareSaveLoadTransaction(save.slice(0, Math.floor(save.length / 2)));
    const reasons = [describeLoadFailure('', []), describeLoadFailure('{}', []), describeLoadFailure('{}', ['Save file missing timestamp']), describeLoadFailure(save.slice(0, 100), truncated.report.fatalErrors)];
    return (json(kinds) === json(['empty', 'empty', 'not_json', 'not_object', 'replay', 'tuning_archive', 'settings_export', 'settings_export', 'save_like', 'save_like', 'save_like'])
      && replay.includes('replay file') && replay.includes('Replay Studio') && reasons[0] === 'The file is empty.' && reasons[1] === 'It failed validation.' && reasons[2] === 'Save file missing timestamp.'
      && reasons[3].includes('not a readable save') && reasons.every(r => r.trim().length > 0)
      && loadFailureMessage('X.', true) === "This file can't be loaded — X. Your current match was not changed." && loadFailureMessage('X.', false) === "This file can't be loaded — X.") || json({ kinds, reasons });
  });
  check('v99ss_44_save_file_name', 'The save\'s file name carries the description the player typed (never the automatic one) and no "$"', () => {
    const data = v95Fixture();
    const named = buildSaveFileName({ ...data, metadata: { ...data.metadata, saveDescription: 'Before the big gamble!! (day 6)' } });
    const auto = buildSaveFileName({ ...data, metadata: { ...data.metadata, saveDescription: `Manual Save Day ${data.gameState.day}` } });
    const blank = buildSaveFileName({ ...data, metadata: { ...data.metadata, saveDescription: '' } });
    const shape = /^AussieAdventure_Day\d+_[A-Za-z0-9]+_Lv\d+_Cash\d+_\d{8}_\d{4}\.json$/;
    return (named.includes('_Before-the-big-gamble-da_') && !named.includes('$') && shape.test(auto) && auto === blank && /^[A-Za-z0-9_.-]+$/.test(named)
      && isAutoSaveDescription('Manual Save Day 1') && isAutoSaveDescription('Manual Save Day 150') && !isAutoSaveDescription('My run') && !isAutoSaveDescription('') && !isAutoSaveDescription('Manual Save Day x') && !isAutoSaveDescription(7)) || json({ named, auto });
  });

  // ---- Leaked second game state (a3-10) -----------------------------------------------------------------------------
  check('v99ss_45_leaked_keys_stripped', 'The keys a V9.8 "Do It" leaked into the match state are left out; a clean state is returned as it is; a team match keeps its teamsById', () => {
    const polluted = pollutedGameState();
    const clean = rec(v95Fixture().gameState);
    const stripped = stripLeakedStateKeys(polluted);
    const team = stripLeakedStateKeys({ ...polluted, selectedMode: 'team_human_ai_vs_ai_ai' });
    const cleanCopy = { ...clean };
    return (leakedStateKeysIn(polluted).length === V99_LEAKED_STATE_KEYS.length && leakedStateKeysIn(stripped).length === 0 && json(Object.keys(stripped).sort()) === json(Object.keys(clean).sort())
      && stripLeakedStateKeys(cleanCopy) === cleanCopy && stripLeakedStateKeys(stripped) === stripped && 'teamsById' in team && !('gameState' in team) && leakedStateKeysIn(null).length === 0
      && !V99_LEAKED_STATE_KEYS.includes('actorsById') && !V99_LEAKED_STATE_KEYS.includes('careerProfile') && json(stripped).length < json(polluted).length / 1.5) || json({ leaked: leakedStateKeysIn(polluted), left: leakedStateKeysIn(stripped) });
  });
  check('v99ss_46_polluted_save_loads_clean', 'A polluted V9.8 save loads as a healthy save without the leaked keys and with the same player, day and cash', () => {
    const save = v95Fixture();
    const polluted = { ...save, gameState: pollutedGameState() };
    const tx = prepareSaveLoadTransaction(json(polluted));
    const plain = prepareSaveLoadTransaction(json(save));
    const loaded = tx.data;
    return (tx.ok && loaded !== null && tx.report.integrityStatus === 'intact' && tx.report.fieldsDropped.length === 0 && tx.report.strayStateKeysRemoved === V99_LEAKED_STATE_KEYS.length
      && leakedStateKeysIn(loaded.gameState).length === 0 && loaded.gameState.day === save.gameState.day && loaded.player.money === save.player.money && loaded.player.currentRegion === save.player.currentRegion
      && json(loaded.gameState) === json(plain.data?.gameState) && plain.report.strayStateKeysRemoved === undefined && plain.report.integrityStatus === 'intact') || json({ status: tx.report.integrityStatus, dropped: tx.report.fieldsDropped.slice(0, 4), stray: tx.report.strayStateKeysRemoved });
  });
  check('v99ss_47_solo_turn_owner_after_load', 'After loading a polluted solo save the rival\'s turn belongs to the rival again (the leaked teamsById made the game treat it as a team match)', () => {
    const base = { ...rec(validateSaveDataCore(v95Fixture()).gameState), selectedMode: 'ai', currentTurn: 'player', currentActorId: 'player', takeoverSession: null };
    const withLeak = gameStateReducer({ ...base, teamsById: { team_player: { id: 'team_player' } } }, { type: 'SET_TURN', payload: 'ai' });
    const loaded = validateSaveDataCore(JSON.parse(json({ ...v95Fixture(), gameState: { ...pollutedGameState(), selectedMode: 'ai', currentTurn: 'player', currentActorId: 'player', takeoverSession: null } })) as SaveGameData);
    const afterLoad = gameStateReducer(loaded.gameState, { type: 'SET_TURN', payload: 'ai' });
    return (afterLoad.currentTurn === 'ai' && afterLoad.currentActorId === 'ai' && withLeak.currentTurn === 'ai' && withLeak.currentActorId === 'player') || json({ loaded: [afterLoad.currentTurn, afterLoad.currentActorId], leak: [withLeak.currentTurn, withLeak.currentActorId] });
  });

  // ---- A save that passes the check must be playable (b1-05, a3-14) -----------------------------------------------------
  check('v99ss_48_object_lists_repaired', 'Entries that are not objects are removed from active events and the two history lists; the save check names the repair', () => {
    const save = v95Fixture();
    const bad = rec(JSON.parse(json(save)));
    rec(bad.gameState).activeEvents = [null, {}, 'x', 7, { id: 'e1', region: 'QLD', remainingDays: 2 }];
    rec(bad.gameState).netWorthHistory = { a: 1 };
    rec(bad.gameState).priceHistory = [{ day: 1, prices: {} }, null];
    const tx = prepareSaveLoadTransaction(json(bad));
    const gs = rec(tx.data?.gameState);
    const events = gs.activeEvents as unknown[];
    let reducerOk = true;
    try { gameStateReducer(gameStateReducer(gs, { type: 'ADD_NET_WORTH_HISTORY', payload: { day: 2, playerWorth: 1, aiWorth: 1 } }), { type: 'ADD_PRICE_HISTORY', payload: { day: 2, prices: {} } }); } catch { reducerOk = false; }
    const lines = describeObjectListRepairs(bad.gameState);
    return (tx.ok && events.length === 2 && rec(events[1]).region === 'QLD' && json(gs.netWorthHistory) === '[]' && (gs.priceHistory as unknown[]).length === 1 && reducerOk
      && tx.report.integrityStatus === 'repaired' && lines.length === 3 && lines.every(line => tx.report.fieldsRepaired.includes(line)) && lines[0] === 'gameState.activeEvents: 3 unusable entries removed'
      && lines[2] === 'gameState.netWorthHistory: not a list → empty list' && describeObjectListRepairs(save.gameState).length === 0 && json(sanitizeLoadedObjectList('x')) === '[]') || json({ lines, status: tx.report.integrityStatus, events: events.length });
  });
  check('v99ss_49_healthy_save_unchanged', 'A well-formed save is untouched by the new checks: same lists, same screen, still "intact", validating twice gives the same result', () => {
    const save = v95Fixture();
    const once = validateSaveDataCore(JSON.parse(json(save)) as SaveGameData);
    const twice = validateSaveDataCore(JSON.parse(json(once)) as SaveGameData);
    const tx = prepareSaveLoadTransaction(json(save));
    const sameLists = V99_OBJECT_LIST_STATE_KEYS.every(key => json(rec(once.gameState)[key]) === json(rec(save.gameState)[key] ?? []));
    const state = { gameMode: 'game', day: 3, extra: 1 };
    return (json(once) === json(twice) && sameLists && once.gameState.gameMode === save.gameState.gameMode && tx.report.integrityStatus === 'intact' && tx.report.fieldsRepaired.length === 0
      && finalizeLoadedGameState(state, 30) === state && leakedStateKeysIn(once.gameState).length === 0) || json({ sameLists, status: tx.report.integrityStatus, repaired: tx.report.fieldsRepaired.slice(0, 3) });
  });
  check('v99ss_50_loaded_screen', 'A stored "menu" screen loads as the match; a live match far past its last day opens on its result screen; last-day and finished saves stay as they are', () => {
    const rules = [loadedMatchScreen('menu', 5, 30), loadedMatchScreen('game', 30, 30), loadedMatchScreen('game', 31, 30), loadedMatchScreen('game', 32, 30), loadedMatchScreen('game', 999, 30), loadedMatchScreen('end', 31, 30), loadedMatchScreen('end', 3, 30), loadedMatchScreen('game', 5, 'x'), loadedMatchScreen(undefined, 5, 30)];
    const withMode = (gameMode: string, day: number) => { const f = rec(JSON.parse(json(v95Fixture()))); rec(f.gameState).gameMode = gameMode; rec(f.gameState).day = day; return prepareSaveLoadTransaction(json(f)); };
    const total = Number(validateSaveDataCore(v95Fixture()).gameSettings.totalDays);
    const menu = withMode('menu', 2); const past = withMode('game', total + 50); const ended = withMode('end', total + 1); const lastDay = withMode('game', total);
    return (json(rules) === json(['game', 'game', 'game', 'end', 'end', 'end', 'end', 'game', 'game']) && menu.data?.gameState.gameMode === 'game' && menu.report.fieldsRepaired.some(r => r.startsWith('gameState.gameMode'))
      && past.ok && past.data?.gameState.gameMode === 'end' && past.data?.gameState.day === total + 50 && ended.data?.gameState.gameMode === 'end' && lastDay.data?.gameState.gameMode === 'game' && lastDay.report.integrityStatus === 'intact') || json({ rules, menu: menu.data?.gameState.gameMode, past: past.data?.gameState.gameMode });
  });
  check('v99ss_51_loan_principal_kept', 'A loan keeps its original amount through a load; a loan without one gains no key', () => {
    const f = rec(JSON.parse(json(v95Fixture())));
    rec(f.aiPlayer).loans = [{ id: 'l1', amount: 500, accrued: 250, principal: 500 }, { id: 'l2', amount: 300, accrued: 0 }, { id: 'l3', amount: 100, accrued: 0, principal: -5 }, { id: 'l4', amount: 100, accrued: 0, principal: 'x' }];
    const loans = (rec(validateSaveDataCore(f as unknown as SaveGameData).aiPlayer).loans as Record<string, unknown>[]);
    return (loans.length === 4 && loans[0].principal === 500 && !('principal' in loans[1]) && !('principal' in loans[2]) && !('principal' in loans[3]) && loans[0].accrued === 250) || json(loans);
  });

  // ---- Nothing of the running match survives a load (b1-03, b1-08, b1-10, a3-11) -----------------------------------------
  check('v99ss_52_load_replaces_match_state', 'A load replaces the match state: nothing the save does not carry survives from the match that was running (tutorial, secret objectives, caches, leaked keys)', () => {
    const payload = { ...initialGameState, ...rec(validateSaveDataCore(v95Fixture()).gameState) };
    const leftovers: Record<string, unknown> = { firstRun: { active: true }, matchShape: { secret: 'from match A' }, opponentDialogue: { lines: ['x'] }, economicGeographyState: { a: 1 }, stateCapacityState: { a: 1 },
      publicFinanceState: { a: 1 }, householdEconomyState: { a: 1 }, debriefAnalytics: { a: 1 }, regionalDevLevels: { QLD: 3 }, activeDynamicEvent: { id: 'dyn' }, rejectedProposalSignatures: { ai: ['s'] },
      approvalRevisionCountMap: { r: 2 }, careerProfile: { totalXP: 9 }, someFutureV99Slice: { kept: false } };
    const absent = Object.keys(leftovers).filter(key => !(key in payload));
    const live = { ...pollutedGameState(), ...leftovers, isAiThinking: true, day: 22 };
    const oldWay = gameStateReducer(live, { type: 'LOAD_STATE', payload });
    const actions = cleanGameStateLoadActions(payload);
    const next = actions.reduce((state, action) => gameStateReducer(state, action), live as Record<string, unknown>);
    const survivors = absent.filter(key => next[key] !== undefined);
    const leakedLeft = leakedStateKeysIn(next);
    const lostFromSave = Object.keys(payload).filter(key => key !== 'isAiThinking' && json(next[key]) !== json(rec(payload)[key]));
    const foreign = Object.keys(next).filter(key => !(key in payload) && !['takeoverSession', 'coPilotSettings'].includes(key));
    return (absent.length >= 8 && json(actions.map(a => a.type)) === json(['RESET_GAME', 'LOAD_STATE']) && survivors.length === 0 && leakedLeft.length === 0 && lostFromSave.length === 0 && foreign.length === 0
      && next.isAiThinking === false && next.day === rec(payload).day && absent.every(key => oldWay[key] !== undefined)) || json({ survivors, leakedLeft, lostFromSave: lostFromSave.slice(0, 5), foreign: foreign.slice(0, 5), absent: absent.length });
  });
  check('v99ss_53_load_replaces_player_state', 'The player\'s own state is replaced too: reputation, unlocked challenges, scouting and granted overrides of the previous match do not leak into a save without them', () => {
    const saved = rec(validateSaveDataCore(v95Fixture()).player);
    const leftovers: Record<string, unknown> = { regionalReputation: { QLD: 90 }, unlockedChallengeIds: ['c1'], scoutedChallengeBoards: { QLD: 3 }, overrideActionsGranted: 2, someFutureActorField: 1 };
    const absent = Object.keys(leftovers).filter(key => !(key in saved));
    const live = { ...initialPlayerState, ...leftovers, money: 99999, name: 'Previous' };
    const oldWay = playerReducer(live, { type: 'LOAD_STATE', payload: saved });
    const actions = cleanPlayerLoadActions(saved as { name?: unknown; character?: { name?: unknown } | null });
    const next = actions.reduce((state, action) => playerReducer(state, action), live as Record<string, unknown>);
    const survivors = absent.filter(key => next[key] !== undefined);
    const lost = Object.keys(saved).filter(key => json(next[key]) !== json(saved[key]));
    const unknownCharacter = cleanPlayerLoadActions({ name: '', character: { name: 'Nobody' } })[0];
    return (absent.length >= 4 && json(actions.map(a => a.type)) === json(['RESET_PLAYER', 'LOAD_STATE']) && survivors.length === 0 && lost.length === 0 && next.money === saved.money && next.name === saved.name
      && absent.every(key => oldWay[key] !== undefined) && unknownCharacter.type === 'RESET_PLAYER' && unknownCharacter.payload.characterIndex === 0 && unknownCharacter.payload.name === 'Player') || json({ survivors, lost: lost.slice(0, 5), absent });
  });
  check('v99ss_54_restored_notifications', 'Notifications that come out of a save are history, not fresh toasts; the load\'s own messages carry the loaded day', () => {
    const saved = [{ id: 'n1', day: 3, message: 'old error', metadata: { ledger: 'x' } }, { id: 'n2', day: 6, message: 'rival moved' }];
    const restored = tagRestoredNotifications(saved);
    const withLoadMessages = [...restored, { id: 'n3', day: 1, message: 'Loaded save from Day 6' }, { id: 'n4', day: 999, message: 'Save upgraded' }];
    const stamped = stampLoadNotifications(withLoadMessages, 6);
    return (restored.length === 2 && restored.every(n => !isLiveToast(n)) && rec(restored[0].metadata).ledger === 'x' && isLiveToast(saved[0]) && saved[1].message === 'rival moved' && !('metadata' in saved[1])
      && json(stamped.map(n => n.day)) === json([3, 6, 6, 6]) && stamped[0] === restored[0] && isLiveToast(stamped[2]) && tagRestoredNotifications(null).length === 0 && tagRestoredNotifications(undefined).length === 0
      && json(stampLoadNotifications(withLoadMessages, Number.NaN).map(n => n.day)) === json([3, 6, 1, 999])) || json(stamped);
  });
  check('v99ss_63_end_screen_toasts', 'On the end screen the toast lane shows the message that closed the match and later ones — the match\'s routine messages stay in the history', () => {
    const list = [{ id: 'weather', day: 9 }, { id: 'restored', day: 2, metadata: { restoredFromSave: true } }, { id: 'market', day: 9 }, { id: 'game-over', day: 9 }];
    const quiet = new Set(endScreenQuietToastIds(list));
    const later = { id: 'no-replay', day: 9 };
    const shown = [...list, later].filter(n => isToastShown(n, quiet)).map(n => n.id);
    const inMatch = list.filter(n => isToastShown(n, null)).map(n => n.id);
    return (json([...quiet]) === json(['weather', 'market']) && json(shown) === json(['game-over', 'no-replay']) && json(inMatch) === json(['weather', 'market', 'game-over'])
      && endScreenQuietToastIds([]).length === 0 && endScreenQuietToastIds([{ id: 'only' }]).length === 0) || json({ quiet: [...quiet], shown, inMatch });
  });
  check('v99ss_64_auto_mode_switches_kept', 'Auto Mode category switches and limits beyond the sanitizer\'s own list survive a load (a category switched off stays off); nothing is invented', () => {
    const defaults = rec(createDefaultAutoModeGlobalSettings());
    const custom = { ...defaults, categoryToggles: { ...rec(defaults.categoryToggles), reward_boost: false, economic: false, notABoolean: 'x' }, numericalLimits: { ...rec(defaults.numericalLimits), maxTaxReliefPct: 0.2, bad: Number.NaN } };
    const clean = rec(sanitizeAutoModeGlobalSettings(custom));
    const toggles = rec(clean.categoryToggles); const limits = rec(clean.numericalLimits);
    const again = rec(sanitizeAutoModeGlobalSettings(JSON.parse(json(clean))));
    const sparse = rec(rec(sanitizeAutoModeGlobalSettings({ categoryToggles: { economic: false } })).categoryToggles);
    const target: Record<string, unknown> = { a: true };
    keepUnlistedEntries(target, { a: false, b: false, c: 1, d: 'x' }, 'boolean');
    const lostToggles = Object.keys(rec(defaults.categoryToggles)).filter(key => !(key in toggles));
    const lostLimits = Object.keys(rec(defaults.numericalLimits)).filter(key => !(key in limits));
    return (toggles.reward_boost === false && toggles.economic === false && !('notABoolean' in toggles) && limits.maxTaxReliefPct === 0.2 && !('bad' in limits) && lostToggles.length === 0 && lostLimits.length === 0
      && json(again.categoryToggles) === json(clean.categoryToggles) && json(again.numericalLimits) === json(clean.numericalLimits) && Object.keys(sparse).length === 7 && sparse.economic === false
      && json(target) === json({ a: true, b: false })) || json({ lostToggles, lostLimits, toggles });
  });
  check('v99ss_55_load_ref_rules', 'After a load the automation marker is the loaded turn\'s own key on the player\'s turn (it does not run twice), and recording restarts only when the loaded match has it on', () => {
    return (automationTurnKeyAfterLoad({ currentActorId: 'player', turnCounter: 14 }) === 'player:14' && automationTurnKeyAfterLoad({ currentActorId: 'ai', turnCounter: 14 }) === ''
      && automationTurnKeyAfterLoad({ currentActorId: 'player' }) === 'player:0' && shouldStartRecordingAfterLoad({ aiReplayRecordingEnabled: true }) && !shouldStartRecordingAfterLoad({ aiReplayRecordingEnabled: false })
      && !shouldStartRecordingAfterLoad({}) && !shouldStartRecordingAfterLoad(null) && !shouldStartRecordingAfterLoad({ aiReplayRecordingEnabled: 'yes' })) || 'rules';
  });
  check('v99ss_56_save_repairs_listed', 'The load preview names what the save check replaced (first five, then a count)', () => {
    const few = describeSaveRepairs({ fieldsRepaired: ['player.money: null → 1000', 'player.currentRegion: "XX" → "QLD"'], fieldsDropped: ['gameState.odd'] });
    const many = describeSaveRepairs({ fieldsRepaired: ['a', 'b', 'c', 'd'], fieldsDropped: ['e', 'f', 'g'] });
    return (few.length === 3 && few[0] === 'player.money: null → 1000' && few[2] === 'gameState.odd: not used by this version' && many.length === 6 && many[5] === '… and 2 more'
      && describeSaveRepairs({ fieldsRepaired: [], fieldsDropped: [] }).length === 0) || json({ few, many });
  });

  // ---- A load and the campaign (a3-07, c2-02) ----------------------------------------------------------------------------
  check('v99ss_57_campaign_compared', 'The campaign in a save is compared with the one stored in this browser: same, older, newer, a different campaign, or nothing to compare', () => {
    const stored = createCampaignFixture('mid_chapter_4');
    const behind: CampaignState = { ...stored, chapterIndex: Math.max(0, stored.chapterIndex - 1) };
    const earlierStatus: CampaignState = { ...stored, chapterStatus: 'briefing' };
    const ahead: CampaignState = { ...stored, chapterIndex: stored.chapterIndex + 1 };
    const other: CampaignState = { ...stored, campaignId: `${stored.campaignId}-other` };
    const results = [compareCampaignProgress(stored, stored), compareCampaignProgress(stored, behind), compareCampaignProgress(stored, ahead), compareCampaignProgress(stored, other), compareCampaignProgress(null, stored), compareCampaignProgress(stored, null)];
    const statusOrder = stored.chapterStatus === 'briefing' ? 'same' : 'older';
    return (json(results) === json(['same', 'older', 'newer', 'different', 'none', 'none']) && compareCampaignProgress(stored, earlierStatus) === statusOrder) || json(results);
  });
  check('v99ss_58_campaign_in_preview', 'The load preview says what campaign the file carries, warns before a further-along or different stored campaign is replaced, and offers campaign mode when it is off', () => {
    const stored = createCampaignFixture('mid_chapter_4');
    const behind: CampaignState = { ...stored, chapterIndex: Math.max(0, stored.chapterIndex - 1) };
    const other: CampaignState = { ...stored, campaignId: 'cmp-other' };
    const same = describeLoadedCampaign(stored, stored, true);
    const older = describeLoadedCampaign(behind, stored, true);
    const different = describeLoadedCampaign(other, stored, true);
    const noneStored = describeLoadedCampaign(stored, null, true);
    const off = describeLoadedCampaign(stored, stored, false);
    return (same.summary.includes(CAMPAIGN_TITLE) && same.summary.includes(`chapter ${stored.chapterIndex + 1} of ${CAMPAIGN_CHAPTER_COUNT}`) && same.summary.includes(stored.rivalProfile.name) && same.warning === null && !same.offerCampaignMode
      && older.warning !== null && older.warning.includes('back') && older.warning.includes(`chapter ${stored.chapterIndex + 1} of`) && different.warning !== null && different.warning.includes('replaces')
      && noneStored.warning === null && off.offerCampaignMode && off.warning !== null && off.warning.includes('Campaign mode is off')) || json({ same, older, different, off });
  });
  check('v99ss_59_campaign_kept_with_mode_off', 'With campaign mode off, the campaign a loaded file carried goes back into saves of that match untouched; the campaign layer itself still writes none', () => {
    const campaign = createCampaignFixture('mid_chapter_4');
    const plain = v95Fixture();
    const attachedOff = attachCampaignToSave(plain, campaign, { rivalryCampaignEnabled: false });
    const kept = keepCarriedCampaign(attachedOff, { epoch: 4, campaign }, 4, { rivalryCampaignEnabled: false });
    const otherMatch = keepCarriedCampaign(attachedOff, { epoch: 3, campaign }, 4, { rivalryCampaignEnabled: false });
    const nothingCarried = keepCarriedCampaign(attachedOff, null, 4, { rivalryCampaignEnabled: false });
    const modeOn = keepCarriedCampaign(attachedOff, { epoch: 4, campaign }, 4, { rivalryCampaignEnabled: true });
    const already = attachCampaignToSave(plain, campaign, { rivalryCampaignEnabled: true });
    const roundTrip = prepareSaveLoadTransaction(json(kept));
    return (!('campaign' in attachedOff) && json(kept.campaign) === json(campaign) && kept.campaign !== campaign && otherMatch === attachedOff && nothingCarried === attachedOff && modeOn === attachedOff
      && keepCarriedCampaign(already, { epoch: 4, campaign: { ...campaign, chapterIndex: 0 } }, 4, { rivalryCampaignEnabled: false }) === already
      && roundTrip.ok && json(roundTrip.data?.campaign) === json(sanitizeCampaignState(campaign)) && extractCampaignFromSave(kept, { rivalryCampaignEnabled: false }) === null) || 'carried campaign';
  });

  // ---- Root error recovery (c4-05, b1-05) --------------------------------------------------------------------------------
  check('v99ss_60_error_screen_actions', 'The error screen offers: try again (twice in a row at most), download a save and back to menu when a match was kept, and always a reload', () => {
    return (json(rootErrorActions(true, 0)) === json(['retry', 'download', 'menu', 'reload']) && json(rootErrorActions(true, 1)) === json(['retry', 'download', 'menu', 'reload'])
      && json(rootErrorActions(true, 2)) === json(['download', 'menu', 'reload']) && json(rootErrorActions(false, 0)) === json(['retry', 'reload']) && json(rootErrorActions(false, 2)) === json(['menu', 'reload'])) || 'actions';
  });
  check('v99ss_61_error_screen_buttons', 'The error screen says the match is kept (player and day), shows the error for a bug report, and every button reports its action', () => {
    const calls: string[] = [];
    const save = v95Fixture();
    const holder: V99EmergencyHolder = { current: null };
    rememberEmergencySave(holder, save);
    const withMatch = V99RootErrorScreen({ message: 'Cannot read properties of null (reading region)', details: 'at renderGame', snapshot: holder.current, retries: 0, downloaded: true, onAction: action => calls.push(action) });
    const noMatch = V99RootErrorScreen({ message: 'boom', details: '', snapshot: null, retries: 1, downloaded: false, onAction: () => {} });
    const pressed = (['retry', 'download', 'menu', 'reload'] as const).map(action => press(withMatch, `v99-root-${action}`));
    const text = v99ElementText(withMatch);
    const noMatchText = v99ElementText(noMatch);
    return (pressed.every(Boolean) && json(calls) === json(['retry', 'download', 'menu', 'reload']) && rec(withMatch.props).role === 'alert' && text.includes('Something went wrong') && text.includes(`day ${save.gameState.day}`)
      && text.includes(String(save.player.name)) && text.includes('Cannot read properties of null') && text.includes('at renderGame') && text.includes('Save downloaded') && text.includes('Download a save of this match')
      && byTestId(noMatch, 'v99-root-download').length === 0 && byTestId(noMatch, 'v99-root-menu').length === 0 && byTestId(noMatch, 'v99-root-retry').length === 1 && noMatchText.includes('No match was running')
      && noMatchText.includes('did not get past the error') && !noMatchText.includes('Save downloaded')) || json({ pressed, calls });
  });
  check('v99ss_62_error_boundary_state', 'The boundary turns any thrown value into the error screen state; the kept save is remembered per match and a pending recovery is taken exactly once', () => {
    const fromError = V99RootErrorBoundary.getDerivedStateFromError(new Error('render failed'));
    const fromText = V99RootErrorBoundary.getDerivedStateFromError('plain text');
    const holder: V99EmergencyHolder = { current: null };
    const save = v95Fixture();
    rememberEmergencySave(holder, save);
    const kept = holder.current;
    rememberEmergencySave(holder, null);
    const pending: { current: SaveGameData | null } = { current: save };
    const first = takePendingRecovery(pending);
    const second = takePendingRecovery(pending);
    const reopen = first ? prepareSaveLoadTransaction(json(first)) : null;
    return (fromError.error instanceof Error && fromError.error.message === 'render failed' && fromText.error instanceof Error && fromText.error.message === 'plain text' && fromError.downloaded === false
      && kept !== null && kept.data === save && kept.day === save.gameState.day && kept.playerName === save.player.name && holder.current === null && first === save && second === null && pending.current === null
      && reopen !== null && reopen.ok && reopen.data?.gameState.day === save.gameState.day) || 'boundary state';
  });

  // ---- Wave 3 (track W3S): a new match starts clean; a loaded match is the match that was saved ------------------------
  const w3Own = (): GameSettingsState => withSettings({ totalDays: 50, sabotageEnabled: false, aiFairnessLevel: 0.75, worldRngMode: 'random', worldRngSeed: 1337, aiDeterministic: false, scenarioModeEnabled: false, soundEnabled: true });
  const w3ScenarioFile = (): GameSettingsState => withSettings({ totalDays: 30, sabotageEnabled: true, aiFairnessLevel: 0.9, worldRngMode: 'deterministic', worldRngSeed: 10842, aiDeterministic: true, aiDeterministicSeed: 10842, scenarioModeEnabled: true, selectedScenarioId: 'export_economy', soundEnabled: false });
  const w3AfterLoad = (own: GameSettingsState, file: GameSettingsState): GameSettingsState => ({ ...own, ...stripPersistedProfileSettings(file) });
  const w3RuleKeys = ['totalDays', 'sabotageEnabled', 'aiFairnessLevel', 'worldRngMode', 'worldRngSeed', 'aiDeterministic', 'scenarioModeEnabled'];
  check('v99ss_w01_scenario_save_hands_rules_back', 'Q2-F1: leaving a scenario that came in with a loaded save gives the player\'s own rules back (seed mode, seed, sabotage, fairness) — preferences are not part of it', () => {
    const own = w3Own();
    const before = rememberRulesBeforeLoad(null, own, null, w3ScenarioFile());
    const restore = rulesToRestoreAfterScenario(null, before);
    if (!restore) return 'nothing to restore';
    const menu = { ...w3AfterLoad(own, w3ScenarioFile()), ...stripPersistedProfileSettings(restore) };
    const wrong = w3RuleKeys.filter(k => json(bag(menu)[k]) !== json(bag(own)[k]));
    return (wrong.length === 0 && menu.worldRngMode === 'random' && menu.worldRngSeed === 1337 && !('soundEnabled' in bag(before.own)) && !('soundEnabled' in before.loaded)
      && before.loaded.worldRngSeed === 10842 && rulesToRestoreAfterScenario(null, null) === null) || json({ wrong });
  });
  check('v99ss_w02_loaded_length_not_on_menu', 'Q2-F1: after a loaded 10-day match the menu shows the player\'s own game length again; every rule the file brought in is the player\'s own', () => {
    const own = w3Own();
    const file = withSettings({ totalDays: 10, winCondition: 'regions', playerActionsPerDay: 5, soundVolume: 0.1 });
    const before = rememberRulesBeforeLoad(null, own, null, file);
    const during = w3AfterLoad(own, file);
    const menu = rulesAfterLoadedMatch(during, before);
    const moved = changedKeys(menu, own);
    return (during.totalDays === 10 && menu.totalDays === 50 && menu.winCondition === own.winCondition && menu.playerActionsPerDay === own.playerActionsPerDay && moved.length === 0 && menu !== during) || json({ moved, totalDays: menu.totalDays });
  });
  check('v99ss_w03_change_on_purpose_stays', 'Q2-F1: a rule changed during the loaded match stays changed on the menu (as after any match); a preference changed there is never taken back', () => {
    const own = w3Own();
    const before = rememberRulesBeforeLoad(null, own, null, withSettings({ totalDays: 10, sabotageEnabled: true }));
    const during = { ...w3AfterLoad(own, withSettings({ totalDays: 10, sabotageEnabled: true })), totalDays: 20, soundEnabled: false, reducedMotion: 'on' } as GameSettingsState;
    const menu = rulesAfterLoadedMatch(during, before);
    return (menu.totalDays === 20 && menu.sabotageEnabled === false && menu.soundEnabled === false && menu.reducedMotion === 'on') || json({ totalDays: menu.totalDays, sabotage: menu.sabotageEnabled, sound: menu.soundEnabled });
  });
  check('v99ss_w04_no_load_nothing_moves', 'Without a load — or after loading a file with the player\'s own rules — returning to the menu leaves the settings object untouched', () => {
    const own = w3Own();
    const sameRules = rememberRulesBeforeLoad(null, own, null, { ...own });
    const during = w3AfterLoad(own, own);
    return (rulesAfterLoadedMatch(own, null) === own && rulesAfterLoadedMatch(during, sameRules) === during && json(rememberRulesBeforeLoad(null, own, null, 'not settings').loaded) === '{}'
      && rulesAfterLoadedMatch(own, rememberRulesBeforeLoad(null, own, null, null)) === own) || 'settings moved without a reason';
  });
  check('v99ss_w05_second_load_and_session_scenario', 'A second load keeps the first record of the player\'s rules; a scenario started in this session contributes its snapshot, not its own rules', () => {
    const own = w3Own();
    const first = rememberRulesBeforeLoad(null, own, null, withSettings({ totalDays: 10 }));
    const second = rememberRulesBeforeLoad(first, w3AfterLoad(own, withSettings({ totalDays: 10 })), null, withSettings({ totalDays: 15, sabotageEnabled: true }));
    const inScenario = rememberRulesBeforeLoad(null, w3AfterLoad(own, w3ScenarioFile()), own, withSettings({ totalDays: 10 }));
    const snapshot = withSettings({ totalDays: 77 });
    return (second.own === first.own && second.own.totalDays === 50 && second.loaded.totalDays === 15 && second.loaded.sabotageEnabled === true && inScenario.own.totalDays === 50 && inScenario.own.worldRngSeed === 1337
      && rulesToRestoreAfterScenario(snapshot, first) === snapshot && rulesToRestoreAfterScenario(null, first) === first.own) || json({ second: second.own.totalDays, scenario: inScenario.own.worldRngSeed });
  });
  check('v99ss_w06_save_never_mid_turn_by_accident', 'Q2-F2: while the solo rival moves a save — also "Save, then leave" — waits for the turn; only a second request writes a mid-turn file; on the player\'s turn every save is immediate', () => {
    const plans = [planSaveRequest('after_rival_turn', { alreadyWaiting: false }), planSaveRequest('after_rival_turn', { alreadyWaiting: true }), planSaveRequest('after_rival_turn', { now: true, alreadyWaiting: false }),
      planSaveRequest('now', { alreadyWaiting: false }), planSaveRequest('now', { alreadyWaiting: true }), planSaveRequest('now', { now: true, alreadyWaiting: false })];
    const leave = [shouldLeaveAfterDeferredSave(true, 'saved', 'game'), shouldLeaveAfterDeferredSave(true, 'failed', 'game'), shouldLeaveAfterDeferredSave(true, 'saved', 'end'), shouldLeaveAfterDeferredSave(false, 'saved', 'game'), shouldLeaveAfterDeferredSave(undefined, 'saved', 'game')];
    const whileLeaveWaits = [planSaveRequest('after_rival_turn', { alreadyWaiting: true, waitingThenLeave: true }), planSaveRequest('after_rival_turn', { now: true, alreadyWaiting: true, waitingThenLeave: true }), planSaveRequest('now', { alreadyWaiting: true, waitingThenLeave: true })];
    return (json(plans) === json(['wait_for_turn', 'save_mid_turn', 'save_mid_turn', 'save_now', 'save_now', 'save_now']) && json(leave) === json([true, false, false, false, false])
      && json(whileLeaveWaits) === json(['wait_for_turn', 'save_mid_turn', 'save_now'])) || json({ plans, leave, whileLeaveWaits });
  });
  check('v99ss_w07_save_wording_is_honest', 'Q2-F2: the waiting message, the mid-turn message and the leave question say what happens; an ordinary save reads as before', () => {
    const mid = describeSaveDone('save_mid_turn', 4, 'Matilda');
    const rival = describeLeaveMatch({ day: 4, totalDays: 30, unsavedProgress: true, rivalTurn: true, firstRunActive: false, campaignChapter: null });
    const mine = describeLeaveMatch({ day: 4, totalDays: 30, unsavedProgress: true, rivalTurn: false, firstRunActive: false, campaignChapter: null });
    const lane = v9DedupeNotifications([{ message: SAVE_AFTER_RIVAL_TURN_MESSAGE }, { message: describeSaveDone('save_now', 4, 'Matilda') }, { message: mid }], ['your turn ended', 'scientist ai s turn begins', 'your turn'], () => false);
    return (describeSaveDone('save_now', 6, 'Matilda') === 'Game saved! Day 6, Matilda' && describeSaveDone('wait_for_turn', 6, 'Matilda') === 'Game saved! Day 6, Matilda' && mid.includes('Mid-turn file') && mid.includes('may choose other moves') && mid.includes('Day 4, Matilda') && lane.length === 3
      && SAVE_AFTER_RIVAL_TURN_MESSAGE.includes('rival finishes') && SAVE_AFTER_RIVAL_TURN_MESSAGE.includes('mid-turn file') && SAVE_THEN_LEAVE_WAITING_MESSAGE.includes('then leaving') && SAVED_AND_LEFT_MESSAGE.includes('Match saved')
      && rival.lines.length === 3 && rival.lines[2].includes('waits for the rest of that turn') && rival.saveLabel.includes('after the rival\'s turn') && mine.saveLabel === '💾 Save, then leave' && mine.lines.length === 2) || json({ mid, rival });
  });
  check('v99ss_w08_match_scoped_ui_cleared', 'F3 / q3-01: the "What happened" card, a pending Double or Nothing, the selected region and the open goal panels do not survive into the next match; preferences and other windows are not touched', () => {
    const stale = { intentTeaching: { whatHappened: 'Take Tour Great Ocean Road — wager $500', why: 'pays ×2' }, intentAdjustment: { reason: 'x' }, selectedInteractiveRegion: 'VIC', showDoubleOrNothing: true, showIntentPath: true, showIntentGoalPlanner: true,
      showGuardianWarningModal: true, activeGuardianWarningModalConfig: { id: 'w' }, showMap: true, theme: 'light', showSettings: true, playerName: 'Nia', wagerAmount: 250 };
    const cleaned = withoutMatchScopedUi(stale);
    const clean = { intentTeaching: null, intentAdjustment: null, selectedInteractiveRegion: null, showDoubleOrNothing: false, showMap: true, theme: 'dark' };
    const kept = ['showMap', 'theme', 'showSettings', 'playerName', 'wagerAmount'].every(k => bag(cleaned)[k] === bag(stale)[k]);
    return (cleaned.intentTeaching === null && cleaned.intentAdjustment === null && cleaned.selectedInteractiveRegion === null && cleaned.showDoubleOrNothing === false && cleaned.showIntentPath === false && cleaned.showIntentGoalPlanner === false
      && cleaned.showGuardianWarningModal === false && cleaned.activeGuardianWarningModalConfig === null && kept && json(matchScopedUiPatch(clean)) === '{}' && withoutMatchScopedUi(clean) === clean && json(matchScopedUiPatch({})) === '{}'
      && Object.keys(matchScopedUiPatch(stale)).length === 8) || json(matchScopedUiPatch(stale));
  });
  check('v99ss_w09_match_replaced_once', 'The clean-up runs when the match epoch moved (new match, rematch, restart, leave, load) and not again for the same match', () => {
    return (matchWasReplaced(3, 4) && matchWasReplaced(3, 5) && !matchWasReplaced(4, 4) && !matchWasReplaced(0, 0)) || 'epoch rule';
  });
  check('v99ss_w10_opening_messages_own_day', 'q3-07: the opening messages of a restarted scenario carry day 1, not the finished match\'s last day; restored messages keep theirs; nothing to change returns the same list', () => {
    const list = [{ id: 'a', day: 7, message: 'Scenario Started' }, { id: 'b', day: 7, message: 'Press ? for keyboard shortcuts' }, { id: 'c', day: 1, message: 'later' }, { id: 'd', day: 5, message: 'old', metadata: { restoredFromSave: true } }];
    const stamped = stampOpeningNotifications(list, 1);
    const right = [{ id: 'a', day: 1 }, { id: 'c', day: 1 }];
    const loadedDay = stampOpeningNotifications([{ id: 'l', day: 1, message: 'Resumed' }], 6);
    return (json(stamped.map(n => n.day)) === json([1, 1, 1, 5]) && list[0].day === 7 && stampOpeningNotifications(right, 1) === right && stampOpeningNotifications(list, Number.NaN) === list && loadedDay[0].day === 6
      && stampOpeningNotifications([], 3).length === 0) || json(stamped.map(n => n.day));
  });
  check('v99ss_w11_first_run_tour_ends_with_leave', 'q3-04: leaving the guided first match ends its tour as well as the tutorial; what was learned stays; settings that have neither are returned as they are', () => {
    const touring = applyLearningEvent(applyLearningEvent(createEmptyLearningState(), { kind: 'welcome', welcome: 'basics', turn: 0 }), { kind: 'used', conceptId: 'travel', turn: 1 });
    const inFirstRun = withSettings({ guidedFirstRunEnabled: true, guidedLearning: touring });
    const left = settingsAfterLeavingFirstRun(inFirstRun);
    const learning = sanitizeLearningState(left.guidedLearning);
    const done = withSettings({ guidedFirstRunEnabled: false });
    const usesKept = json(learning.concepts) === json(sanitizeLearningState(touring).concepts);
    return (touring.basicsStep === 0 && left.guidedFirstRunEnabled === false && learning.basicsStep === null && learning.welcome === 'started' && usesKept && settingsAfterLeavingFirstRun(done) === done
      && settingsAfterLeavingFirstRun(left) === left) || json({ step: learning.basicsStep, welcome: learning.welcome, usesKept });
  });
  check('v99ss_w12_approval_needs_an_answer', 'q3-03: a team approval request cannot be closed by Escape or a click beside it — every other confirmation still can', () => {
    const closable = ['travel', 'sell', 'challenge', 'endDay', 'teamAiOverrideRequest', 'persistentAbandon', 'campaignNew', null, undefined].filter(t => confirmationNeedsAnAnswer(t));
    return (confirmationNeedsAnAnswer('aiActionApprovalRequest') && closable.length === 0 && APPROVAL_NEEDS_ANSWER_NOTE.includes('waits for your answer')) || json(closable);
  });
  check('v99ss_w13_displayed_request_gets_its_dialog_back', 'q3-03: a request marked as displayed with no dialog open is shown again during a match — never a "displayed" request without a dialog; pending ones go first; nothing reopens outside a match', () => {
    const displayed = { id: 'approval_ai_1', status: 'displayed' };
    const pending = { id: 'approval_ai_2', status: 'pending' };
    const resolved = { id: 'approval_ai_0', status: 'resolved' };
    return (nextApprovalRequestToShow([displayed], false, 'game') === displayed && nextApprovalRequestToShow([displayed, pending], false, 'game') === pending && nextApprovalRequestToShow([displayed, pending], true, 'game') === null
      && nextApprovalRequestToShow([displayed], false, 'end') === null && nextApprovalRequestToShow([displayed], false, 'menu') === null && nextApprovalRequestToShow([pending], false, 'end') === pending
      && nextApprovalRequestToShow([resolved], false, 'game') === null && nextApprovalRequestToShow([], false, 'game') === null) || 'approval queue';
  });
  const w3Draws = (registry: GameplayRngRegistry, domains: readonly RngScopeDomain[], n: number): number[] => domains.flatMap(domain => Array.from({ length: n }, () => registry.draw(domain)));
  const w3Domains: RngScopeDomain[] = ['World', 'Challenges', 'AIReasoning', 'RandomEvents'];
  const w3Flags = (registry: GameplayRngRegistry): string => `${registry.masterSeed}/${String(registry.isDeterministic)}/${registry.auditPolicy}`;
  check('v99ss_w14_loaded_match_continues_its_draws', 'b5-08: a loaded V9.9 match continues every saved stream exactly where the original stood, and a stream the file does not carry starts from the match\'s own seed — not from what the tab had left', () => {
    const original = new GameplayRngRegistry(999);
    w3Draws(original, w3Domains, 5);
    const saved = original.exportStreamStates();
    const partial: Record<string, RngStreamState> = { ...saved };
    delete partial.Challenges; delete partial.challenges;
    // The tab's registry as a session leaves it: another seed, further along, and switched to "not deterministic".
    const leftover = () => { const r = new GameplayRngRegistry(555); w3Draws(r, w3Domains, 9); r.isDeterministic = false; r.setAuditPolicy('monitor'); return r; };
    const tab = leftover();
    const twin = leftover();
    restoreRngRegistryForLoad(tab, 999, partial);
    const freshChallenges = new GameplayRngRegistry(999).streams.Challenges;
    const carried: RngScopeDomain[] = ['World', 'AIReasoning', 'RandomEvents'];
    const challengesClean = tab.streams.Challenges.drawCount === 0 && tab.streams.Challenges.streamSeed === freshChallenges.streamSeed;
    const sameLine = json(w3Draws(tab, carried, 3)) === json(w3Draws(original, carried, 3));
    twin.importStreamStates(partial); // the V9.8 load: positions only
    return (w3Flags(tab) === '999/true/strict' && challengesClean && sameLine && w3Flags(twin) === '555/false/monitor' && twin.streams.Challenges.drawCount === 9) || json({ flags: w3Flags(tab), challengesClean, sameLine });
  });
  check('v99ss_w15_old_save_rng_unchanged', 'b5-08: a save without a match seed (pre-V9.9) is imported exactly as before — positions only, the registry\'s seed and flags are left alone', () => {
    const original = new GameplayRngRegistry(1337);
    w3Draws(original, w3Domains, 4);
    const saved = original.exportStreamStates();
    const make = () => { const r = new GameplayRngRegistry(555); w3Draws(r, w3Domains, 2); r.isDeterministic = false; r.setAuditPolicy('monitor'); return r; };
    const viaHelper = make(); restoreRngRegistryForLoad(viaHelper, null, saved);
    const asBefore = make(); asBefore.importStreamStates(saved);
    const fixtureSeed = readMatchSeed(v95Fixture().gameState);
    const untouched = w3Flags(viaHelper) === '555/false/monitor' && json(viaHelper.exportStreamStates()) === json(asBefore.exportStreamStates()) && json(viaHelper.exportStreamStates().World) === json(saved.World);
    // A deterministic tab (the usual case since V9.9 seeds every match): the old save continues its own line of draws.
    const seeded = new GameplayRngRegistry(555); w3Draws(seeded, w3Domains, 2);
    restoreRngRegistryForLoad(seeded, null, saved);
    return (untouched && seeded.masterSeed === 555 && json(w3Draws(seeded, w3Domains, 3)) === json(w3Draws(original, w3Domains, 3)) && fixtureSeed === null) || json({ flags: w3Flags(viaHelper), fixtureSeed });
  });
  check('v99ss_w16_scenario_completion_tick', 'The scenario picker shows what this device remembers: a tick with the best day (and the count after the first time); nothing for a scenario never completed', () => {
    const store = createV99MemoryStorage();
    recordScenarioCompletion(store, 'export_economy', 12);
    recordScenarioCompletion(store, 'export_economy', 9);
    recordScenarioCompletion(store, 'outback_siege', 20);
    const records = readScenarioRecords(store).scenarios;
    const badge = V99ScenarioCompletedBadge({ entry: records.export_economy });
    return (describeScenarioListRecord(records.export_economy) === '✓ Completed 2 times — best: day 9' && describeScenarioListRecord(records.outback_siege) === '✓ Completed — best: day 20' && describeScenarioListRecord(records.never) === null
      && describeScenarioListRecord(null) === null && V99ScenarioCompletedBadge({ entry: undefined }) === null && badge !== null && v99ElementText(badge).includes('best: day 9') && byTestId(badge, 'v99-scenario-completed').length === 1) || json(records);
  });
  const w3StrayActors = (): Record<string, unknown> => ({ 0: { id: 'player', kind: 'human', money: 1460, currentRegion: 'NSW' }, player: { id: 'player', kind: 'human', money: 1460, currentRegion: 'NSW' }, ai: { id: 'ai', kind: 'human', isHuman: true, money: 5715, currentRegion: 'ACT' } });
  check('v99ss_w17_stray_solo_actor_copies_removed', 'A polluted V9.8 solo save loads without the stale copies of the player and the rival in its match state, still as a healthy save; a team save keeps its actor and team maps', () => {
    const save = v95Fixture();
    const solo = { ...save, gameState: { ...pollutedGameState(), selectedMode: 'ai', actorsById: w3StrayActors() } };
    const team = { ...save, gameState: { ...rec(save.gameState), selectedMode: 'team_human_ai_vs_ai_ai', actorsById: w3StrayActors(), teamsById: { team_player: { id: 'team_player', name: 'Blue', actorIds: ['player'] } } } };
    const txSolo = prepareSaveLoadTransaction(json(solo));
    const txTeam = prepareSaveLoadTransaction(json(team));
    const loadedSolo = rec(txSolo.data?.gameState);
    const loadedTeam = rec(txTeam.data?.gameState);
    const cleanState = rec(save.gameState);
    return (txSolo.ok && txTeam.ok && json(loadedSolo.actorsById) === '{}' && txSolo.report.integrityStatus === 'intact' && txSolo.report.strayStateKeysRemoved === V99_LEAKED_STATE_KEYS.length + 1
      && Object.keys(rec(loadedTeam.actorsById)).length === 3 && 'teamsById' in loadedTeam && hasStraySoloActorMap(solo.gameState) && !hasStraySoloActorMap(team.gameState) && !hasStraySoloActorMap(cleanState)
      && cleanLoadedMatchState(cleanState) === cleanState && strayStateKeyCount(cleanState) === 0 && loadedSolo.day === save.gameState.day) || json({ solo: txSolo.report.integrityStatus, stray: txSolo.report.strayStateKeysRemoved, actors: loadedSolo.actorsById });
  });
  check('v99ss_w18_rival_turn_is_the_rivals_after_polluted_load', 'After a polluted solo save is loaded the rival\'s turn is not shown as YOUR TURN — even when the stale actor copies claim the rival is human', () => {
    const save = v95Fixture();
    const raw = { ...pollutedGameState(), selectedMode: 'ai', currentTurn: 'ai', currentActorId: 'ai', isAiTurn: undefined, takeoverSession: null, actorsById: w3StrayActors() };
    const tx = prepareSaveLoadTransaction(json({ ...save, gameState: raw }));
    const loaded = tx.data ? rec(tx.data.gameState) : null;
    if (!loaded) return 'the polluted save did not load';
    const rivalTurn = gameStateReducer(gameStateReducer(loaded, { type: 'SET_TURN', payload: 'player' }), { type: 'SET_TURN', payload: 'ai' });
    return (isHumanPlayerTurn(raw) === true && isHumanPlayerTurn(loaded) === false && isHumanPlayerTurn(rivalTurn) === false && rivalTurn.currentActorId === 'ai' && isHumanActor('ai', loaded) === false && isHumanActor('player', loaded) === true)
      || json({ raw: isHumanPlayerTurn(raw), loaded: isHumanPlayerTurn(loaded), after: [rivalTurn.currentTurn, rivalTurn.currentActorId] });
  });
  check('v99ss_w19_day_summary_kept_on_device', 'Q2-F3: "Day summary screen" is saved on this device with the other Look & sound switches; a loaded save never replaces the device\'s value; the default is not written', () => {
    const store = createV99MemoryStorage();
    writeProfileSettings(store, withSettings({ showDayTransition: true }));
    const text = store.data[PROFILE_SETTINGS_STORAGE_KEY];
    const boot = bootProfileSettings(fresh(), store, emptySlot);
    const oldSave = stripPersistedProfileSettings(withSettings({ showDayTransition: false, totalDays: 10 }));
    const device = withSettings({ showDayTransition: true });
    const afterLoad = { ...device, ...oldSave };
    writeProfileSettings(store, fresh());
    return (text === '{"version":1,"settings":{"showDayTransition":true}}' && boot.settings.showDayTransition === true && !('showDayTransition' in bag(oldSave)) && afterLoad.showDayTransition === true && afterLoad.totalDays === 10
      && !(PROFILE_SETTINGS_STORAGE_KEY in store.data) && persisted.includes('showDayTransition') && !V95_PROFILE_SCOPED_SETTING_KEYS.includes('showDayTransition') && json(V99_DEVICE_KEPT_SAVE_SCOPED_KEYS) === json(['showDayTransition'])
      && SIMPLE_SETTINGS.some(row => row.key === 'showDayTransition' && row.group === 'Look & sound') && SIMPLE_SETTINGS.filter(row => row.group === 'Look & sound').every(row => persisted.includes(row.key))
      && profileSettingsTouched(fresh(), device)) || `stored: ${text}`;
  });
  check('v99ss_w21_replay_studio_outside_a_match', 'The Replay Studio is drawn on the main menu and on the end screens by the top level, and by the match screen during a match (never twice)', () => {
    return (replayStudioDrawnAtTopLevel('menu') && replayStudioDrawnAtTopLevel('end') && replayStudioDrawnAtTopLevel('start_screen') && !replayStudioDrawnAtTopLevel('game')) || 'replay studio mount';
  });
  check('v99ss_w20_day_summary_in_a_save_still_validates', 'Q2-F3 (old save direction): a save that carries showDayTransition still validates and keeps the key in its own settings — only the apply step leaves it to the device', () => {
    const save = v95Fixture();
    const withKey = { ...save, gameSettings: { ...save.gameSettings, showDayTransition: true } };
    const tx = prepareSaveLoadTransaction(json(withKey));
    const plain = prepareSaveLoadTransaction(json(save));
    return (tx.ok && tx.data !== null && tx.data.gameSettings.showDayTransition === true && tx.report.integrityStatus === plain.report.integrityStatus && !('showDayTransition' in bag(stripPersistedProfileSettings(tx.data.gameSettings)))) || json({ ok: tx.ok, status: tx.report.integrityStatus });
  });

  // ---- Package W4B1 (leftover 7) ---------------------------------------------------------------------------------------
  check('v99ss_x01_menu_identity_after_a_loaded_match', "After a loaded match the main menu shows the player's own name and character again; the file's stay when the menu was untouched before the load (opening that file was the choice) or when they were changed after it; a second load keeps the first record", () => {
    const mine: MenuIdentity = { playerName: 'Quinn', selectedCharacter: 2 }, file: MenuIdentity = { playerName: 'Tester', selectedCharacter: 4 }, blank: MenuIdentity = { playerName: '', selectedCharacter: 0 };
    const before = rememberIdentityBeforeLoad(null, mine, file);
    const again = rememberIdentityBeforeLoad(before, file, { playerName: 'Other', selectedCharacter: 1 });
    const untouched = rememberIdentityBeforeLoad(null, blank, file);
    const got = [
      identityAfterLoadedMatch(file, before), identityAfterLoadedMatch({ playerName: 'Renamed', selectedCharacter: 4 }, before), identityAfterLoadedMatch({ playerName: 'Tester', selectedCharacter: 5 }, before),
      identityAfterLoadedMatch({ playerName: 'Other', selectedCharacter: 1 }, again), identityAfterLoadedMatch(file, untouched), identityAfterLoadedMatch(file, rememberIdentityBeforeLoad(null, { playerName: '   ', selectedCharacter: 3 }, file)),
      identityAfterLoadedMatch(file, rememberIdentityBeforeLoad(null, { playerName: 'Quinn', selectedCharacter: 0 }, file))
    ].map(i => `${i.playerName}/${i.selectedCharacter}`);
    const want = ['Quinn/2', 'Renamed/4', 'Tester/5', 'Quinn/2', 'Tester/4', '   /3', 'Quinn/0'];
    const same = identityAfterLoadedMatch(file, null) === file && identityAfterLoadedMatch(mine, rememberIdentityBeforeLoad(null, mine, mine)) === mine;
    const choice = [menuIdentityIsAChoice(blank), menuIdentityIsAChoice({ playerName: ' ', selectedCharacter: 0 }), menuIdentityIsAChoice({ playerName: 'Q', selectedCharacter: 0 }), menuIdentityIsAChoice({ playerName: '', selectedCharacter: 1 })];
    return (json(got) === json(want) && same && choice.join() === 'false,false,true,true' && before.own !== mine && json(again.own) === json(mine)) || json({ got, same, choice });
  });

  // ---- Package W4B1 (leftover 9) ---------------------------------------------------------------------------------------
  check('v99ss_x02_first_look_at_a_match_is_not_a_move', "Guided Learning compares two snapshots only when both were taken in the same live match: a match that starts, loads or resumes in another region did not \"travel\" there (no \"You arrived in …\" tip, no travel booked as used)", () => {
    const menu = learningSnapshotKey(false, 4), first = learningSnapshotKey(true, 4), loaded = learningSnapshotKey(true, 5);
    const got = [learningSnapshotsComparable(menu, first), learningSnapshotsComparable(first, first), learningSnapshotsComparable(first, loaded), learningSnapshotsComparable(first, menu), learningSnapshotsComparable(null, null), learningSnapshotsComparable(loaded, loaded)];
    // what the comparison would have "seen" at a match start in Queensland after a menu snapshot in New South Wales
    const snap = (region: string): LearningSnapshot => ({ turn: 1, humanTurn: true, region, apUsed: 0, inventory: 0, cash: 1000, myDeposits: 0, regionsControlled: 0, contractsActive: 0, contractsDone: 0, loans: 0, strategy: false, copilot: false, lostRegions: [] });
    const bogus = deriveLearningUses(snap('NSW'), snap('QLD')).map(u => u.conceptId);
    return (menu === null && first === '4' && got.join() === 'false,true,false,false,false,true' && bogus.includes('travel')) || json({ got, bogus });
  });
  // ---- W4A (final review) ----------------------------------------------------------------------------------------------
  check('v99ss_z01_unload_warning_is_a_setting', "f2-04: the browser's leave-site question is off by default; on = asked; the autosave's last copy is stored either way", () => {
    const plans = [unloadGuardPlan(false, { warnBeforeUnloadEnabled: true, matchRecoveryEnabled: true }), unloadGuardPlan(true, {}), unloadGuardPlan(true, null), unloadGuardPlan(true, { warnBeforeUnloadEnabled: 'yes' }),
      unloadGuardPlan(true, { matchRecoveryEnabled: true }), unloadGuardPlan(true, { warnBeforeUnloadEnabled: true }), unloadGuardPlan(true, { warnBeforeUnloadEnabled: true, matchRecoveryEnabled: true })];
    const reg = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === 'warnBeforeUnloadEnabled');
    return (plans.join() === 'none,none,none,none,flush_only,flush_then_warn,flush_then_warn' && DEFAULT_GAME_SETTINGS.warnBeforeUnloadEnabled === false && Boolean(reg) && reg?.defaultValue === false
      && V95_PROFILE_SCOPED_SETTING_KEYS.includes('warnBeforeUnloadEnabled') && V99_PERSISTED_PROFILE_SETTING_KEYS.includes('warnBeforeUnloadEnabled') && !(V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('warnBeforeUnloadEnabled')
      && sanitizeGameSettings({ warnBeforeUnloadEnabled: 'yes' }).warnBeforeUnloadEnabled === false && sanitizeGameSettings({ warnBeforeUnloadEnabled: true }).warnBeforeUnloadEnabled === true) || json(plans);
  });
  check('v99ss_z02_v99_settings_can_be_found', 'f1-03: the Simple view has a "New in V9.9" card with every V9.9 switch and the release notes; a search result for a V9.9 key opens the Gameplay tab', () => {
    const written: Array<[string, boolean | string | number]> = [];
    const card = V99SimpleNewCard({ settings: { matchJournalEnabled: true }, onChange: (k, v) => { written.push([k, v]); }, boxClassName: 'box', selectClassName: 'sel' });
    const body = card ? byTestId(card, 'v99-simple-new')[0] : null;
    const tabs = V99_SETTING_KEYS.map(k => v99RegistrySearchTab(k));
    const index = buildSettingsHubSearchIndex();
    const wrongTab = V99_SETTING_KEYS.filter(k => index.some(e => e.key === k && e.tab !== 'gameplay'));
    const jump = byTestId(V99SimpleNewJump(), 'v99-simple-new-jump');
    return (Boolean(body) && body?.props.tabIndex === -1 && jump.length === 1 && V99_SIMPLE_NEW_CARD_SELECTOR.includes('v99-simple-new') && tabs.every(t => t === 'gameplay') && v99RegistrySearchTab('aiDifficulty') === 'aiTeams' && wrongTab.length === 0
      && V99_SETTING_KEYS.every(k => isV99SettingKeyName(k)) && !isV99SettingKeyName('totalDays') && !isV99SettingKeyName(undefined) && V99_SETTING_KEYS.every(k => !SIMPLE_SETTINGS_KEYS.includes(k))) || json({ tabs, wrongTab, written });
  });
  check('v99ss_z03_finale_notice_stays_on_the_end_screen', 'F4-03: the notice that closed the match stays in the end screen\'s lane even when a later one (a new record) followed it', () => {
    const list = [{ id: 'weather', message: 'Weather: sunny' }, { id: 'finale', message: 'You won the Grand Tour Rival Race by completing the National Champion finale.' }, { id: 'record', message: 'New record! Highest challenge reward: $2,400' }];
    const usual = [{ id: 'market', message: 'Market trend: stable' }, { id: 'over', message: 'Match over. The match ran its full length: 9 days played.' }];
    const older = [{ id: 'over1', message: 'Match over. Old.' }, { id: 'x', message: 'x' }, { id: 'over2', message: 'Match over. New.' }, { id: 'y', message: 'y' }];
    return (json(endScreenQuietToastIds(list)) === json(['weather']) && json(endScreenQuietToastIds(usual)) === json(['market']) && json(endScreenQuietToastIds(older)) === json(['over1', 'x'])
      && isMatchClosingNotice('Scientist AI won the Grand Tour Rival Race by completing the National Champion finale.') && !isMatchClosingNotice('You unlocked the ACT National Champion finale.')) || json(endScreenQuietToastIds(list));
  });
  check('v99ss_z04_old_save_keeps_its_rival', 'F4-02: a save whose aiPlayer has no kind loads with an AI rival (id "ai") and says so in the repair list; a save that states its actors is untouched', () => {
    const got = [restoredActorIdentity({}, 'AI Opponent'), restoredActorIdentity(null, 'AI Opponent'), restoredActorIdentity({ kind: 'human', id: 'p2' }, 'AI Opponent'), restoredActorIdentity({ kind: 'ai', id: 'ai' }, 'AI Opponent'), restoredActorIdentity({}, 'Player'), restoredActorIdentity({ id: 'player', kind: 'human' }, 'Player')];
    const fixture = JSON.parse(JSON.stringify(createV95SaveFixture())) as Record<string, Record<string, unknown>>;
    const stated = prepareSaveLoadTransaction(JSON.stringify(fixture));
    delete fixture.aiPlayer.kind; delete fixture.aiPlayer.id; delete fixture.aiPlayer.isHuman;
    const legacy = prepareSaveLoadTransaction(JSON.stringify(fixture));
    const rival = legacy.data ? (legacy.data.aiPlayer as unknown as { kind?: unknown; id?: unknown; isHuman?: unknown }) : null;
    return (json(got) === json([{ id: 'ai', kind: 'ai', isHuman: false }, { id: 'ai', kind: 'ai', isHuman: false }, { id: 'p2', kind: 'human', isHuman: true }, { id: 'ai', kind: 'ai', isHuman: false }, { id: 'player', kind: 'human', isHuman: true }, { id: 'player', kind: 'human', isHuman: true }])
      && legacy.ok && rival !== null && rival.kind === 'ai' && rival.id === 'ai' && rival.isHuman === false && isHumanActor(rival as unknown as ActorState) === false && legacy.report.fieldsRepaired.some(l => l.startsWith('aiPlayer.kind'))
      && stated.ok && !stated.report.fieldsRepaired.some(l => l.startsWith('aiPlayer.kind')) && describeLegacyRivalRepair(null).length === 0) || json({ got, rival, repaired: legacy.report.fieldsRepaired });
  });
  return results;
}

