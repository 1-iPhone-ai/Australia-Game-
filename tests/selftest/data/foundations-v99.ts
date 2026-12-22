// <imports> written by `npm run imports`: do not edit this block
import { GAME_VERSION, V99_CHANGELOG, VERSION_CONSTANTS } from '../../../src/game/data/regions-challenges-goods';
import { createDefaultGameSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { sanitizeGameSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { type GameSettingsState, migrateV69ToV70SaveData, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import {
  createV95SaveFixture, prepareSaveLoadTransaction, V95_EXISTING_SUITES, V95_MATCH_SCOPED_SETTING_KEYS, V95_PROFILE_SCOPED_SETTING_KEYS,
  v95MigrateSaveForLoad, validateSaveDataCore,
} from '../../../src/game/saves/stability-and-release-checks';
import { SIMPLE_SETTINGS_KEYS } from '../../../src/game/screens/first-run';
import {
  coerceRivalTurnPace, DEFAULT_RIVAL_TURN_PACE, fmtMoney, isRivalTurnPace, migrateSaveTo990, RIVAL_TURN_PACE_DESCRIPTION, RIVAL_TURN_PACE_LABEL,
  RIVAL_TURN_PACE_OPTIONS, RIVAL_TURN_PACES, runSaveMigrationLadder, SAVE_UPGRADE_NOTICE_ALWAYS_BELOW, SAVE_VERSION_STAMP_KEYS,
  saveMigrationChangedContent, saveUpgradeNoticeDue, V99_CLASSIC_TOGGLE_ROWS, V99_FEATURE_TOGGLE_ROWS, V99_SETTING_KEYS, V99_SETTINGS_HUB_SECTION_TITLE,
  type V99BooleanSettingKey, v99BrowserStorage, v99ReadJson, v99StableStringify, type V99StorageLike, v99WriteJson,
} from '../../../src/game/data/foundations-v99';
import { GAME_VERSION_LABEL } from './regions-challenges-goods';
import { PINNED_BUILD, PINNED_BUILD_LABEL } from './foundations-v111';
// </imports>
export const V99_SETTINGS_HUB_SECTION_ID = 'gameplay.v99';


/** An in-memory storage for tests (and a safe stand-in when the browser has none). `data` exposes what was written. */
export function createV99MemoryStorage(initial: Record<string, string> = {}): V99StorageLike & { data: Record<string, string> } {
  const data: Record<string, string> = { ...initial };
  const has = (key: string) => Object.prototype.hasOwnProperty.call(data, key);
  return {
    data,
    getItem: key => (has(key) ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value); },
    removeItem: key => { delete data[key]; },
  };
}

/** The eight V9.9 suites, in section order. */
export const V99_SUITE_IDS: readonly string[] = ['v99fx', 'v99ad', 'v99mf', 'v99ss', 'v99ps', 'v99mr', 'v99mj', 'v99td'];


export function runV99FoundationsSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const json = (v: unknown) => JSON.stringify(v);
  const clone = (v: SaveGameData): SaveGameData => JSON.parse(JSON.stringify(v));
  /** A save as V9.6–V9.8 wrote it: today's shape, stamped 9.6.0, without the settings V9.9 introduced. */
  const stamped = (gameVersion: string): SaveGameData => {
    const f = clone(createV95SaveFixture());
    const settings: Record<string, unknown> = { ...(f.gameSettings as unknown as Record<string, unknown>) };
    V99_SETTING_KEYS.forEach(k => { delete settings[k]; });
    return { ...f, metadata: { ...f.metadata, gameVersion }, gameSettings: settings as unknown as GameSettingsState };
  };
  const settingsOf = (d: SaveGameData): Record<string, unknown> => d.gameSettings as unknown as Record<string, unknown>;
  const defaults = DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>;
  const registryEntry = (key: string) => SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === key);
  const booleanKeys: readonly V99BooleanSettingKey[] = [...V99_FEATURE_TOGGLE_ROWS, ...V99_CLASSIC_TOGGLE_ROWS].map(r => r.key);

  // ---- Version ----------------------------------------------------------------------------------------------------------
  // V10.0 (SECTION 20AY): pin moved with the version bump — the label still derives from GAME_VERSION.
  check('v99fx_01_version', 'GAME_VERSION is the pinned build, the label follows it and a new save stamps it', () => // V11.1: one pin for the whole file
    (GAME_VERSION === PINNED_BUILD && VERSION_CONSTANTS.GAME_VERSION === PINNED_BUILD && GAME_VERSION_LABEL === PINNED_BUILD_LABEL && createV95SaveFixture().metadata.gameVersion === PINNED_BUILD) || `${GAME_VERSION} / ${GAME_VERSION_LABEL}`);
  check('v99fx_02_schemas_unchanged', 'The bump leaves every schema version where it was', () =>
    (VERSION_CONSTANTS.SAVE_SCHEMA_VERSION === '7.1' && VERSION_CONSTANTS.SCHEMA_VERSION === '7.1' && VERSION_CONSTANTS.SETTINGS_SCHEMA_VERSION === '7.1' && VERSION_CONSTANTS.REPLAY_SCHEMA_VERSION === '4.0'
      && VERSION_CONSTANTS.RNG_SCHEMA_VERSION === '1.0' && VERSION_CONSTANTS.CHECKPOINT_SCHEMA_VERSION === '1.0') || json(VERSION_CONSTANTS));
  // V10.0 (SECTION 20AY): the V9.9 entry now follows V10.0's, so its label is written out ('V9.9 - ').
  check('v99fx_03_whats_new', "What's New keeps the V9.9 entry", () =>
    (V99_CHANGELOG.length >= 8 && V99_CHANGELOG.length <= 14 && V99_CHANGELOG[0].startsWith('V9.9 - ')
      && new Set(V99_CHANGELOG).size === V99_CHANGELOG.length && V99_CHANGELOG.every(line => typeof line === 'string' && line.length >= 20 && line.length <= 170)
      // the three new features are named and said to be off by default; both "classic" settings are named
      && V99_CHANGELOG.some(line => line.includes('off by default') && line.includes('Autosave & Resume') && line.includes('Match Journal') && line.includes('Turn Digest'))
      && V99_CHANGELOG.some(line => line.includes('Classic sticky toasts') && line.includes('Classic play-screen layout'))) || json(V99_CHANGELOG));

  // ---- Migration ladder -------------------------------------------------------------------------------------------------
  check('v99fx_04_old_save_loads_silently', 'A 9.6.0-stamped save loads through the transaction; only the stamp changes, so no upgrade message is due', () => {
    const tx = prepareSaveLoadTransaction(json(stamped('9.6.0')));
    const r = tx.report;
    return (tx.ok && tx.data !== null && r.sourceVersion === '9.6.0' && r.targetVersion === GAME_VERSION && r.migrationRequired && r.migrationIdempotent && r.migrationChangedData === false
      && !saveUpgradeNoticeDue(r.migrationRequired, r.migrationChangedData, r.sourceVersion) && r.fatalErrors.length === 0) || json({ ok: tx.ok, req: r.migrationRequired, idem: r.migrationIdempotent, changed: r.migrationChangedData, fatal: r.fatalErrors });
  });
  check('v99fx_05_only_metadata_differs', 'Migrating a validated 9.6.0 save changes nothing but the version stamp', () => {
    const clean = validateSaveDataCore(stamped('9.6.0'));
    const m = v95MigrateSaveForLoad(clone(clean));
    const strip = (d: SaveGameData) => { const meta: Record<string, unknown> = { ...d.metadata }; SAVE_VERSION_STAMP_KEYS.forEach(k => { delete meta[k]; }); return v99StableStringify({ ...d, metadata: meta }); };
    const again = v95MigrateSaveForLoad(clone(m.data));
    return (m.migrated && m.sourceVersion === '9.6.0' && m.changed === false && m.data.metadata.gameVersion === GAME_VERSION && strip(m.data) === strip(clean)
      && Object.keys(settingsOf(m.data)).length === Object.keys(settingsOf(clean)).length && !again.migrated && !again.changed) || json({ migrated: m.migrated, changed: m.changed, again: again.migrated });
  });
  check('v99fx_06_step_idempotent', 'migrateSaveTo990 is pure and idempotent: twice equals once, the input is not mutated, nothing is reported changed', () => {
    const input = validateSaveDataCore(stamped('9.6.0'));
    const before = json(input);
    const once = migrateSaveTo990(input);
    const twice = migrateSaveTo990(once.data);
    const ladder = runSaveMigrationLadder(input, '9.6.0');
    const skipped = runSaveMigrationLadder(input, '9.9.0');
    return (json(input) === before && json(once.data) === before && json(twice.data) === json(once.data) && !once.changed && !twice.changed
      && json(ladder.data) === before && !ladder.changed && skipped.data === input && !skipped.changed) || 'migrateSaveTo990 is not a fixed point';
  });
  check('v99fx_07_no_profile_keys_added', 'Loading an old save never brings a V9.9 setting with it (they are profile preferences)', () => {
    const clean = validateSaveDataCore(stamped('9.6.0'));
    const m = v95MigrateSaveForLoad(clone(clean));
    const withKeys = clone(createV95SaveFixture());
    const loaded = validateSaveDataCore(withKeys);
    const leaked = V99_SETTING_KEYS.filter(k => k in settingsOf(clean) || k in settingsOf(m.data) || k in settingsOf(loaded));
    return leaked.length === 0 || `in the loaded settings: ${leaked.join(', ')}`;
  });
  check('v99fx_08_current_and_newer', 'A current save needs no migration; a save from a NEWER version still loads, with the newer-version warning', () => {
    const current = prepareSaveLoadTransaction(json(createV95SaveFixture()));
    const newer = prepareSaveLoadTransaction(json(stamped('99.0.0')));
    const direct = v95MigrateSaveForLoad(validateSaveDataCore(stamped('99.0.0')));
    return (current.ok && !current.report.migrationRequired && current.report.migrationChangedData === false
      && newer.ok && !newer.report.migrationRequired && newer.report.migrationChangedData === false && newer.report.warnings.some(w => w.includes('newer version') && w.includes('99.0.0'))
      && !direct.migrated && !direct.changed && direct.data.metadata.gameVersion === '99.0.0') || json({ current: current.report.migrationRequired, newer: newer.ok, warnings: newer.report.warnings });
  });
  check('v99fx_09_very_old_save', 'A 6.9.0-stamped save still climbs the whole ladder and is stamped with the current version', () => {
    const tx = prepareSaveLoadTransaction(json(stamped('6.9.0')));
    const m = v95MigrateSaveForLoad(validateSaveDataCore(stamped('6.9.0')));
    return (tx.ok && tx.report.migrationRequired && tx.report.migrationIdempotent && m.migrated && m.sourceVersion === '6.9.0' && m.data.metadata.gameVersion === GAME_VERSION
      && m.data.metadata.saveSchemaVersion === VERSION_CONSTANTS.SAVE_SCHEMA_VERSION) || json({ ok: tx.ok, req: tx.report.migrationRequired, idem: tx.report.migrationIdempotent });
  });
  check('v99fx_10_change_detection', 'The upgrade notice follows real changes: the stamp and key order do not count, a changed or added value does', () => {
    const base = validateSaveDataCore(stamped('9.6.0'));
    const restamped: SaveGameData = { ...base, metadata: { ...base.metadata, gameVersion: '9.9.0', saveSchemaVersion: '7.1', versionConstants: VERSION_CONSTANTS } };
    const reordered: SaveGameData = { ...base, gameSettings: Object.fromEntries(Object.entries(settingsOf(base)).reverse()) as unknown as GameSettingsState };
    const described: SaveGameData = { ...base, metadata: { ...base.metadata, saveDescription: 'renamed' } };
    const moved: SaveGameData = { ...base, gameState: { ...base.gameState, day: base.gameState.day + 1 } };
    const tuned: SaveGameData = { ...base, gameSettings: { ...base.gameSettings, finalStretchPct: 33 } };
    const added: SaveGameData = { ...base, gameSettings: { ...base.gameSettings, v99fxProbe: 1 } as unknown as GameSettingsState };
    const flags = [base, restamped, reordered, described, moved, tuned, added].map(x => saveMigrationChangedContent(base, x));
    const notice = [saveUpgradeNoticeDue(true, true), saveUpgradeNoticeDue(true, false), saveUpgradeNoticeDue(false, true), saveUpgradeNoticeDue(undefined, undefined), saveUpgradeNoticeDue(true, undefined)];
    return (json(flags) === json([false, false, false, true, true, true, true]) && json(notice) === json([true, false, false, false, false])
      && v99StableStringify({ b: 1, a: [{ d: 1, c: 2 }] }) === '{"a":[{"c":2,"d":1}],"b":1}' && v99StableStringify(undefined) === 'null') || json({ flags, notice });
  });

  // ---- Settings ---------------------------------------------------------------------------------------------------------
  check('v99fx_11_settings_defaults', 'The features and the two classic switches default OFF, the autosave ON (since V11.3); the rival turn pace defaults to normal', () => {
    const fresh = createDefaultGameSettings() as unknown as Record<string, unknown>;
    const wrong = [...booleanKeys.filter(k => defaults[k] !== (k === 'matchRecoveryEnabled') || fresh[k] !== (k === 'matchRecoveryEnabled')), ...(defaults.rivalTurnPace === 'normal' && fresh.rivalTurnPace === 'normal' && DEFAULT_RIVAL_TURN_PACE === 'normal' ? [] : ['rivalTurnPace'])];
    return (wrong.length === 0 && V99_SETTING_KEYS.length === 7 && booleanKeys.length === 6) || `wrong default: ${wrong.join(', ')}`; // W4A: + warnBeforeUnloadEnabled
  });
  check('v99fx_12_settings_registry', 'Each of the six settings has a registry entry whose type, default, validator and wording match', () => {
    const rows = [...V99_FEATURE_TOGGLE_ROWS, ...V99_CLASSIC_TOGGLE_ROWS];
    const badBool = rows.filter(row => { const e = registryEntry(row.key); return !e || e.valueType !== 'boolean' || e.defaultValue !== (row.key === 'matchRecoveryEnabled' /* V11.3 */) || e.label !== row.label || e.description !== row.description || !e.validate || !e.validate(true) || !e.validate(false) || e.validate('yes') || e.validate(1) || e.affectsFairness !== false; }).map(r => r.key);
    const pace = registryEntry('rivalTurnPace');
    const paceOk = Boolean(pace && pace.valueType === 'string' && pace.defaultValue === 'normal' && json(pace.allowedValues) === json(RIVAL_TURN_PACES) && pace.label === RIVAL_TURN_PACE_LABEL && pace.description === RIVAL_TURN_PACE_DESCRIPTION
      && pace.validate && RIVAL_TURN_PACES.every(p => pace.validate ? pace.validate(p) : false) && !pace.validate('turbo') && !pace.validate(5) && pace.affectsFairness === false);
    const duplicated = V99_SETTING_KEYS.filter(k => SMART_CONTROLLABLE_SETTINGS_REGISTRY.filter(s => s.key === k).length !== 1);
    return (badBool.length === 0 && paceOk && duplicated.length === 0) || json({ badBool, paceOk, duplicated });
  });
  check('v99fx_13_settings_scope', 'All six are profile-scoped, none is match-scoped, and none is surfaced in the pinned Simple list', () => {
    const bad = V99_SETTING_KEYS.filter(k => !V95_PROFILE_SCOPED_SETTING_KEYS.includes(k) || (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes(k) || SIMPLE_SETTINGS_KEYS.includes(k));
    return bad.length === 0 || `wrong scope: ${bad.join(', ')}`;
  });
  check('v99fx_14_settings_hub_index', 'The hub index has one "New in V9.9" section on the Gameplay tab holding exactly the six keys, findable by player words', () => {
    const sections = SETTINGS_HUB_SECTION_INDEX.filter(s => s.id === V99_SETTINGS_HUB_SECTION_ID);
    const s = sections[0];
    if (sections.length !== 1 || !s) return `sections with the id: ${sections.length}`;
    const keywords = String(s.keywords || '');
    const missingWords = ['autosave', 'resume', 'recovery', 'journal', 'history', 'records', 'daily seed', 'digest', 'recap', 'speed', 'fast', 'skip rival', 'toasts', 'notifications', 'layout'].filter(w => !keywords.includes(w));
    const elsewhere = V99_SETTING_KEYS.filter(k => SETTINGS_HUB_SECTION_INDEX.some(x => x.id !== V99_SETTINGS_HUB_SECTION_ID && (x.fieldKeys as readonly string[]).includes(k)));
    return (s.tab === 'gameplay' && s.title === V99_SETTINGS_HUB_SECTION_TITLE && json(s.chips) === json(['Autosave on, the rest off by default']) && json(s.fieldKeys) === json(V99_SETTING_KEYS) && missingWords.length === 0 && elsewhere.length === 0)
      || json({ tab: s.tab, title: s.title, fieldKeys: s.fieldKeys, missingWords, elsewhere });
  });
  check('v99fx_15_settings_sanitiser', "The sanitiser keeps good values and rejects bad ones ('yes', 5, 'turbo') back to the defaults", () => {
    const allOn = sanitizeGameSettings({ matchRecoveryEnabled: true, matchJournalEnabled: true, turnDigestEnabled: true, warnBeforeUnloadEnabled: true, rivalTurnPace: 'instant', classicStickyToasts: true, classicPlayScreenLayout: true }) as unknown as Record<string, unknown>;
    const badValues: readonly unknown[] = ['yes', 5, 'turbo', null, 'true', 1, {}, []];
    const broken: string[] = [];
    badValues.forEach(bad => {
      const s = sanitizeGameSettings(Object.fromEntries(V99_SETTING_KEYS.map(k => [k, bad]))) as unknown as Record<string, unknown>;
      V99_SETTING_KEYS.forEach(k => { if (s[k] !== defaults[k]) broken.push(`${k}=${json(bad)}→${json(s[k])}`); });
    });
    const absent = sanitizeGameSettings({}) as unknown as Record<string, unknown>;
    const fastKept = sanitizeGameSettings({ rivalTurnPace: 'fast' }).rivalTurnPace === 'fast' && sanitizeGameSettings({ rivalTurnPace: 'normal' }).rivalTurnPace === 'normal';
    const explicitOff = sanitizeGameSettings({ matchRecoveryEnabled: false, classicStickyToasts: false }) as unknown as Record<string, unknown>;
    return (booleanKeys.every(k => allOn[k] === true) && allOn.rivalTurnPace === 'instant' && broken.length === 0 && V99_SETTING_KEYS.every(k => absent[k] === defaults[k]) && fastKept
      && explicitOff.matchRecoveryEnabled === false && explicitOff.classicStickyToasts === false) || `sanitiser: ${broken.slice(0, 6).join('; ') || 'good values not kept'}`;
  });
  check('v99fx_16_coerce_pace', 'coerceRivalTurnPace keeps the three paces and sends everything else to the fallback', () => {
    const unknowns: readonly unknown[] = ['turbo', 'FAST', '', 5, true, null, undefined, {}, ['fast']];
    return (RIVAL_TURN_PACES.every(p => isRivalTurnPace(p) && coerceRivalTurnPace(p, 'normal') === p) && unknowns.every(u => !isRivalTurnPace(u) && coerceRivalTurnPace(u, 'normal') === 'normal' && coerceRivalTurnPace(u, 'fast') === 'fast')
      && json(RIVAL_TURN_PACE_OPTIONS.map(o => o.id)) === json(RIVAL_TURN_PACES) && json(RIVAL_TURN_PACES) === json(['normal', 'fast', 'instant'])) || 'coercion wrong';
  });

  // ---- Shared helpers ---------------------------------------------------------------------------------------------------
  check('v99fx_17_fmt_money', 'fmtMoney: whole dollars, fixed thousands separators, a leading minus, and $0 for anything that is not a finite number', () => {
    const table: ReadonlyArray<readonly [number | null | undefined, string]> = [
      [0, '$0'], [1000, '$1,000'], [1234567, '$1,234,567'], [-1250, '-$1,250'], [999.6, '$1,000'], [NaN, '$0'], [undefined, '$0'], [Infinity, '$0'], [-Infinity, '$0'], [null, '$0'],
      [999, '$999'], [-999.6, '-$1,000'], [0.4, '$0'], [-0.4, '$0'], [-0, '$0'], [12, '$12'], [100000, '$100,000'], [1e9, '$1,000,000,000'], [2500.49, '$2,500'],
    ];
    const wrong = table.filter(([input, expected]) => fmtMoney(input) !== expected).map(([input, expected]) => `${String(input)}→${fmtMoney(input)} (want ${expected})`);
    return wrong.length === 0 || wrong.join('; ');
  });
  check('v99fx_18_storage_round_trip', 'The storage helpers round-trip JSON through an in-memory storage, and removeItem forgets', () => {
    const store = createV99MemoryStorage({ seeded: '"hello"' });
    const value = { version: 1, list: [1, 'two', null], nested: { ok: true } };
    const wrote = v99WriteJson(store, 'aussie-adventure.v99.test', value);
    const read = v99ReadJson(store, 'aussie-adventure.v99.test');
    const seeded = v99ReadJson(store, 'seeded');
    store.removeItem('aussie-adventure.v99.test');
    return (wrote && json(read) === json(value) && seeded === 'hello' && store.data.seeded === '"hello"' && v99ReadJson(store, 'aussie-adventure.v99.test') === null && store.getItem('never-written') === null
      && store.getItem('toString') === null && !('aussie-adventure.v99.test' in store.data)) || json({ wrote, read, seeded });
  });
  check('v99fx_19_storage_failures', 'Corrupt JSON reads as null; blocked, full or throwing storage reads as null and writes as false — nothing throws', () => {
    const corrupt = createV99MemoryStorage({ a: '{not json', b: '', c: 'undefined' });
    const full: V99StorageLike = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: () => undefined };
    const hostile: V99StorageLike = { getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('SecurityError'); }, removeItem: () => { throw new Error('SecurityError'); } };
    const circular: { self?: unknown } = {}; circular.self = circular;
    const store = createV99MemoryStorage();
    const outcomes = [v99ReadJson(corrupt, 'a'), v99ReadJson(corrupt, 'b'), v99ReadJson(corrupt, 'c'), v99ReadJson(corrupt, 'missing'), v99ReadJson(null, 'a'), v99ReadJson(hostile, 'a'),
      v99WriteJson(full, 'k', { a: 1 }), v99WriteJson(hostile, 'k', 1), v99WriteJson(null, 'k', 1), v99WriteJson(store, 'k', circular), v99WriteJson(store, 'k', undefined)];
    const browser = v99BrowserStorage();
    return (json(outcomes) === json([null, null, null, null, null, null, false, false, false, false, false]) && Object.keys(store.data).length === 0 && (browser === null || typeof browser.getItem === 'function')) || json(outcomes);
  });

  // ---- Suites -----------------------------------------------------------------------------------------------------------
  check('v99fx_20_suites_registered', 'All eight V9.9 suites are registered once each in V95_EXISTING_SUITES, quick tier, in section order', () => {
    const specs = V95_EXISTING_SUITES.filter(s => V99_SUITE_IDS.includes(s.id));
    const bad = specs.filter(s => s.tier !== 'quick' || s.section !== 'System Regression' || s.severity !== 'MAJOR' || !s.label.startsWith('V9.9 ')).map(s => s.id);
    return (json(specs.map(s => s.id)) === json(V99_SUITE_IDS) && bad.length === 0 && V99_SUITE_IDS.length === 8) || json({ registered: specs.map(s => s.id), bad });
  });

  // ---- Upgrade notice ---------------------------------------------------------------------------------------------------
  check('v99fx_21_notice_for_older_saves', 'A save older than the 9.6 line is still announced as upgraded; a 9.6–9.8 save that needs no change, a current and a newer save are not', () => {
    const due = (gameVersion: string) => {
      const tx = prepareSaveLoadTransaction(json(stamped(gameVersion)));
      const r = tx.report;
      return tx.ok && saveUpgradeNoticeDue(r.migrationRequired, r.migrationChangedData, r.sourceVersion);
    };
    const table = [due('6.9.0'), due('4.2.0'), due('9.5.9'), due('9.6.0'), due('9.8.0'), due(VERSION_CONSTANTS.GAME_VERSION), due('99.0.0')];
    const direct = [saveUpgradeNoticeDue(true, false, '6.9.0'), saveUpgradeNoticeDue(false, false, '6.9.0'), saveUpgradeNoticeDue(true, false, '9.6.0'), saveUpgradeNoticeDue(true, true, '9.6.0'), saveUpgradeNoticeDue(true, false, null)];
    return (SAVE_UPGRADE_NOTICE_ALWAYS_BELOW === '9.6.0' && json(table) === json([true, true, true, false, false, false, false]) && json(direct) === json([true, false, false, true, false])) || json({ table, direct });
  });
  check('v99fx_22_changed_is_what_is_loaded', '"Changed" is measured on the save that is loaded: settings a step adds and the carried-keys filter drops again do not count, a filled-in match setting does', () => {
    const clean = validateSaveDataCore(stamped('9.6.0'));
    const legacy = migrateV69ToV70SaveData(clone(clean));
    const m = v95MigrateSaveForLoad(clone(clean));
    const gapSettings: Record<string, unknown> = { ...settingsOf(clean) };
    delete gapSettings.finalStretchPct;
    const gap: SaveGameData = { ...clone(clean), gameSettings: gapSettings as unknown as GameSettingsState };
    const filled = v95MigrateSaveForLoad(gap);
    return ((V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('finalStretchPct') && saveMigrationChangedContent(clean, legacy) && m.changed === false && m.changed === saveMigrationChangedContent(clean, m.data)
      && filled.changed === true && settingsOf(filled.data).finalStretchPct === defaults.finalStretchPct && saveUpgradeNoticeDue(filled.migrated, filled.changed, filled.sourceVersion))
      || json({ legacy: saveMigrationChangedContent(clean, legacy), clean: m.changed, filled: filled.changed });
  });
  return results;
}

