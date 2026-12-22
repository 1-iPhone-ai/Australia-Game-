// <imports> written by `npm run imports`: do not edit this block
import { GAME_VERSION, VERSION_CONSTANTS } from '../../../src/game/data/regions-challenges-goods';
import { createDefaultGameSettings, createDefaultGuardianAiSettings, DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { sanitizeGameSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { applyLoadedState, type GameSettingsState, type SaveGameData } from '../../../src/game/saves/save-load-replay';
import { type GuardianEvaluationContext } from '../../../src/game/rival/decision-systems';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import {
  evaluateEconomicGeographyGuardian, evaluateHouseholdsGuardianContext, evaluateNationalPriorityGuardian, evaluatePublicFinanceGuardianContext,
  evaluateStateCapacityGuardian, evaluateSystemicRiskGuardian,
} from '../../../src/game/advice/game-intelligence-3';
import { createV95SaveFixture, V95_MATCH_SCOPED_SETTING_KEYS, v95MigrateSaveForLoad, validateSaveDataCore } from '../../../src/game/saves/stability-and-release-checks';
import { computeNationalSystems } from '../../../src/game/world/national-systems';
import { applyMegaprojectCommand, buildMegaprojectWorld, type MegaprojectActorContext, type MegaprojectCommand } from '../../../src/game/world/megaprojects';
import { computeNationalStateCapacity } from '../../../src/game/world/state-capacity';
import { buildHouseholdEconomyInputs } from '../../../src/game/world/households';
import {
  applyExperienceModeToWorldEvents, coerceExperienceMode, EXPERIENCE_MODE_OPTION_BY_ID, EXPERIENCE_MODE_OPTIONS, EXPERIENCE_MODES,
  EXPERIENCE_SYSTEM_BY_ID, EXPERIENCE_SYSTEM_REGISTRY, experienceEmphasis, type ExperienceMode, experienceModeChangeConfirmation, experienceModeLabel,
  type ExperienceSettingsLike, type ExperienceSystemId, isExperienceMode, isNationalSystemSource, isSystemVisible, nationalEventFlag,
  nationalHudPlacement, nationalLayerShown, nationalSystemsConfigurable, normalizeLoadedExperienceMode, pickExperienceObjective, resolveExperienceMode,
  shouldConfirmExperienceModeChange,
} from '../../../src/game/advice/experience-modes';
import { createNationalSystemsFixtureInputs } from '../world/national-systems';
import { PINNED_BUILD } from '../data/foundations-v111';
// </imports>

/** Default for brand-new matches. Old saves resolve to 'full' (see resolveExperienceMode). */
export const DEFAULT_EXPERIENCE_MODE: ExperienceMode = 'explorer';


export const EXPERIENCE_SYSTEM_IDS: readonly ExperienceSystemId[] = EXPERIENCE_SYSTEM_REGISTRY.map(d => d.id);

export const NATIONAL_SYSTEM_IDS: readonly ExperienceSystemId[] = EXPERIENCE_SYSTEM_REGISTRY.filter(d => d.family === 'national').map(d => d.id);

export const EXPLORER_SYSTEM_IDS: readonly ExperienceSystemId[] = EXPERIENCE_SYSTEM_REGISTRY.filter(d => d.family === 'explorer').map(d => d.id);


/** Visibility matrix: every registered system × every mode under default flags. Used by tests and the inspector. */
export function experienceVisibilityMatrix(base: ExperienceSettingsLike = DEFAULT_GAME_SETTINGS): Record<ExperienceMode, Record<ExperienceSystemId, boolean>> {
  const bag: { readonly [key: string]: unknown } = base && typeof base === 'object' ? base : {};
  const out = {} as Record<ExperienceMode, Record<ExperienceSystemId, boolean>>;
  EXPERIENCE_MODES.forEach(mode => {
    const settings: { [key: string]: unknown } = { ...bag, experienceMode: mode };
    const row = {} as Record<ExperienceSystemId, boolean>;
    EXPERIENCE_SYSTEM_IDS.forEach(id => { row[id] = isSystemVisible(id, settings); });
    out[mode] = row;
  });
  return out;
}

export function runV96ExperienceModesSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const withMode = (mode: ExperienceMode, extra: Partial<GameSettingsState> = {}): GameSettingsState => ({ ...createDefaultGameSettings(), ...extra, experienceMode: mode });
  const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

  // ---- Defaults, types, registry ----
  check('em01_default_explorer', 'DEFAULT_GAME_SETTINGS.experienceMode is explorer and valid', () =>
    (DEFAULT_GAME_SETTINGS.experienceMode === 'explorer' && isExperienceMode(DEFAULT_GAME_SETTINGS.experienceMode) && DEFAULT_EXPERIENCE_MODE === 'explorer') || `got ${String(DEFAULT_GAME_SETTINGS.experienceMode)}`);
  check('em02_fresh_settings', 'createDefaultGameSettings() carries the explorer default', () =>
    createDefaultGameSettings().experienceMode === 'explorer' || 'missing');
  check('em03_three_modes', 'Exactly three modes with unique id/label/icon, a description paragraph and an includes list', () => {
    const uniq = (xs: string[]) => new Set(xs).size === xs.length;
    return (EXPERIENCE_MODES.length === 3 && EXPERIENCE_MODE_OPTIONS.length === 3 && uniq(EXPERIENCE_MODE_OPTIONS.map(o => o.id)) && uniq(EXPERIENCE_MODE_OPTIONS.map(o => o.label)) && uniq(EXPERIENCE_MODE_OPTIONS.map(o => o.icon))
      && EXPERIENCE_MODE_OPTIONS.every(o => o.description.trim().length > 0 && o.tagline.trim().length > 0 && o.includes.length > 0 && EXPERIENCE_MODES.includes(o.id))) || 'option copy incomplete';
  });
  check('em04_registry_entry', 'SMART_CONTROLLABLE_SETTINGS_REGISTRY describes experienceMode with the three allowed values', () => {
    const reg = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === 'experienceMode');
    if (!reg) return 'no registry entry';
    const allowed = (reg.allowedValues || []).map(String).sort().join(',');
    const validate = reg.validate;
    return (reg.valueType === 'string' && allowed === 'explorer,full,nation' && reg.defaultValue === 'explorer' && typeof validate === 'function' && validate('nation') === true && validate('bogus') === false) || `entry mismatch: ${allowed}`;
  });
  check('em05_match_scoped', 'experienceMode is a match-scoped key and indexed in the settings hub', () =>
    ((V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('experienceMode') && SETTINGS_HUB_SECTION_INDEX.some(s => (s.fieldKeys as readonly string[]).includes('experienceMode'))) || 'not classified/indexed');
  check('em06_system_registry', '24 systems: 10 explorer + 14 national, unique ids, national flags exist in DEFAULT', () => {
    const ids = new Set(EXPERIENCE_SYSTEM_IDS);
    const flagsOk = EXPERIENCE_SYSTEM_REGISTRY.every(d => d.settingKey === null || typeof (DEFAULT_GAME_SETTINGS as { readonly [key: string]: unknown })[d.settingKey] === 'boolean');
    return (EXPERIENCE_SYSTEM_IDS.length === 24 && ids.size === 24 && EXPLORER_SYSTEM_IDS.length === 10 && NATIONAL_SYSTEM_IDS.length === 14 && flagsOk) || `ids=${EXPERIENCE_SYSTEM_IDS.length} explorer=${EXPLORER_SYSTEM_IDS.length} national=${NATIONAL_SYSTEM_IDS.length} flagsOk=${flagsOk}`;
  });

  // ---- Resolution / coercion ----
  check('em07_resolve_missing_is_full', 'A settings object without the key resolves to full (legacy = everything on)', () =>
    (resolveExperienceMode({}) === 'full' && resolveExperienceMode(null) === 'full' && resolveExperienceMode(undefined) === 'full' && resolveExperienceMode({ nationalSystemsEnabled: true }) === 'full') || 'legacy resolution wrong');
  check('em08_resolve_invalid_is_full', 'Invalid values resolve to full; valid values pass through', () =>
    (resolveExperienceMode({ experienceMode: 'bogus' }) === 'full' && resolveExperienceMode({ experienceMode: 42 }) === 'full' && resolveExperienceMode({ experienceMode: 'nation' }) === 'nation' && resolveExperienceMode({ experienceMode: 'explorer' }) === 'explorer') || 'coercion wrong');
  check('em09_coerce_fallback', 'coerceExperienceMode honours the explicit fallback', () =>
    (coerceExperienceMode(undefined, 'nation') === 'nation' && coerceExperienceMode('full', 'nation') === 'full' && coerceExperienceMode('', 'explorer') === 'explorer') || 'fallback ignored');

  // ---- Visibility matrix ----
  const matrix = experienceVisibilityMatrix();
  check('em10_matrix_explorer_hides_national', 'Explorer: every national system hidden, every explorer system visible', () => {
    const row = matrix.explorer;
    const bad = EXPERIENCE_SYSTEM_IDS.filter(id => row[id] !== (EXPERIENCE_SYSTEM_BY_ID[id].family === 'explorer'));
    return bad.length === 0 || `wrong: ${bad.join(',')}`;
  });
  check('em11_matrix_nation_all_visible', 'Nation: all 24 systems visible under default flags', () => {
    const bad = EXPERIENCE_SYSTEM_IDS.filter(id => !matrix.nation[id]);
    return bad.length === 0 || `hidden: ${bad.join(',')}`;
  });
  check('em12_matrix_full_all_visible', 'Full: all 24 systems visible under default flags', () => {
    const bad = EXPERIENCE_SYSTEM_IDS.filter(id => !matrix.full[id]);
    return bad.length === 0 || `hidden: ${bad.join(',')}`;
  });
  check('em13_matrix_shape', 'Matrix has 3 rows × 24 columns of booleans', () =>
    (EXPERIENCE_MODES.every(m => Object.keys(matrix[m]).length === 24 && Object.values(matrix[m]).every(v => typeof v === 'boolean'))) || 'shape wrong');
  check('em14_legacy_settings_visible', 'An empty settings bag (pre-V9.6 fixture) sees every system', () => {
    const bad = EXPERIENCE_SYSTEM_IDS.filter(id => !isSystemVisible(id, {}));
    return bad.length === 0 || `hidden: ${bad.join(',')}`;
  });
  check('em15_master_flag_respected', 'nationalSystemsEnabled=false hides every national system in nation and full, never explorer systems', () => {
    const modes: ExperienceMode[] = ['nation', 'full'];
    const bad = modes.flatMap(m => EXPERIENCE_SYSTEM_IDS.filter(id => isSystemVisible(id, withMode(m, { nationalSystemsEnabled: false })) !== (EXPERIENCE_SYSTEM_BY_ID[id].family === 'explorer')));
    return bad.length === 0 || `wrong: ${bad.join(',')}`;
  });
  check('em16_own_flag_respected', 'Each per-system flag hides exactly its own system in full mode (master flag excluded — it hides all national systems)', () => {
    const flagged = EXPERIENCE_SYSTEM_REGISTRY.filter(d => d.settingKey !== null && d.id !== 'nationalSystems');
    const bad: string[] = [];
    flagged.forEach(d => {
      const s = withMode('full', { [d.settingKey as string]: false } as Partial<GameSettingsState>);
      if (isSystemVisible(d.id, s)) bad.push(`${d.id}:still visible`);
      EXPERIENCE_SYSTEM_IDS.filter(o => o !== d.id).forEach(o => { if (!isSystemVisible(o, s)) bad.push(`${d.id} hid ${o}`); });
    });
    return bad.length === 0 || bad.slice(0, 5).join('; ');
  });
  check('em17_full_equals_legacy_expression', 'In full mode the gate equals the V9.5 expression for the 12 flagged sub-systems and the master flag', () => {
    const flagged = EXPERIENCE_SYSTEM_REGISTRY.filter(d => d.settingKey !== null && d.family === 'national' && d.id !== 'nationalSystems');
    const combos: Array<[boolean, boolean]> = [[true, true], [true, false], [false, true], [false, false]];
    const bad: string[] = [];
    flagged.forEach(d => combos.forEach(([ns, own]) => {
      const s = withMode('full', { nationalSystemsEnabled: ns, [d.settingKey as string]: own } as Partial<GameSettingsState>);
      const legacy = own !== false && ns !== false;
      if (isSystemVisible(d.id, s) !== legacy) bad.push(`${d.id}[${ns},${own}]`);
    }));
    const masterOk = [true, false].every(ns => isSystemVisible('nationalSystems', withMode('full', { nationalSystemsEnabled: ns })) === ns);
    return (bad.length === 0 && masterOk) || `${bad.join(',')} masterOk=${masterOk}`;
  });
  check('em18_unknown_system', 'An unknown system id is never visible', () =>
    isSystemVisible('notASystem' as ExperienceSystemId, withMode('full')) === false || 'unknown id visible');
  check('em19_capital_allocation', 'capitalAllocation (no own flag) follows the mode and master flag only', () =>
    (!isSystemVisible('capitalAllocation', withMode('explorer')) && isSystemVisible('capitalAllocation', withMode('nation')) && !isSystemVisible('capitalAllocation', withMode('full', { nationalSystemsEnabled: false }))) || 'wrong');

  // ---- Processing skipped in explorer (the gate the ticks, reducer, guardians and builders use) ----
  check('em20_household_inputs_explorer_disabled', 'buildHouseholdEconomyInputs: enabled=false in explorer, true in nation/full and for legacy bags', () => {
    const base = { turn: 3, gameState: {} };
    const ex = buildHouseholdEconomyInputs({ ...base, gameSettings: withMode('explorer') }).enabled;
    const na = buildHouseholdEconomyInputs({ ...base, gameSettings: withMode('nation') }).enabled;
    const fu = buildHouseholdEconomyInputs({ ...base, gameSettings: withMode('full') }).enabled;
    const legacy = buildHouseholdEconomyInputs({ ...base }).enabled;
    return (ex === false && na === true && fu === true && legacy === true) || `ex=${ex} na=${na} fu=${fu} legacy=${legacy}`;
  });
  check('em21_megaproject_command_explorer_refused', 'applyMegaprojectCommand refuses with the "off in Settings" reason in explorer and not in nation/full (the reducer builds its world through the same gate)', () => {
    const world = (mode: ExperienceMode) => buildMegaprojectWorld({ turn: 3, totalDays: 30, enabled: isSystemVisible('megaprojects', withMode(mode)), infrastructureEnabled: true, gameOver: false, projects: [], regionalDevLevels: {}, national: null, industries: null, networks: null, factions: null, flags: {} });
    const actor: MegaprojectActorContext = { id: 'player', kind: 'human', teamId: null, money: 50000, currentRegion: 'NSW', apRemaining: 3, apCost: 1, turnOwner: true };
    const cmd: MegaprojectCommand = { op: 'propose', kind: 'national_high_speed_rail' };
    const ex = applyMegaprojectCommand(null, cmd, actor, world('explorer'));
    const offReason = /off in Settings/i;
    const others = (['nation', 'full'] as ExperienceMode[]).map(m => applyMegaprojectCommand(null, cmd, actor, world(m)));
    return (!ex.ok && offReason.test(String(ex.reason || '')) && others.every(r => !offReason.test(String(r.reason || '')))) || `ex=${ex.ok}/${String(ex.reason)} others=${others.map(r => `${r.ok}/${String(r.reason)}`).join('|')}`;
  });
  check('em22_guardian_explorer_silent', 'National Guardian evaluators return nothing in explorer mode', () => {
    const ctx = (mode: ExperienceMode): GuardianEvaluationContext => ({
      gameState: { gameSettings: withMode(mode), player: { id: 'player', money: 50000, loans: [{ amount: 30000, principal: 10000 }] }, systemicRiskState: null, stateCapacityState: null, publicFinanceState: null, householdEconomyState: null },
      settings: createDefaultGuardianAiSettings(), actorId: 'player', actionType: 'invest', actionPayload: { cost: 45000, regionId: 'NSW' }, source: 'human_direct',
      day: 5, turn: 9, currentActionTokens: 3, currentCash: 50000, activeContracts: [], activeExpeditions: [], activePlans: [], isReplay: false
    });
    const evaluators = [evaluateSystemicRiskGuardian, evaluateNationalPriorityGuardian, evaluateEconomicGeographyGuardian, evaluateStateCapacityGuardian, evaluatePublicFinanceGuardianContext, evaluateHouseholdsGuardianContext];
    const counts = (mode: ExperienceMode) => evaluators.map(ev => ev(ctx(mode)).length);
    const ex = counts('explorer'); const fu = counts('full'); const na = counts('nation');
    // Positive control: the systemic-liquidity evaluator must warn in full/nation for this thin-buffer spend, so a deleted gate is caught.
    const thin = (mode: ExperienceMode) => evaluateSystemicRiskGuardian({ ...ctx(mode), currentCash: 10000, actionPayload: { cost: 9800 } }).length;
    return (ex.every(n => n === 0) && thin('full') >= 1 && thin('nation') === thin('full') && thin('explorer') === 0 && JSON.stringify(fu) === JSON.stringify(na)) || `explorer=${ex.join(',')} full=${fu.join(',')} nation=${na.join(',')} thin=${thin('full')}/${thin('explorer')}`;
  });
  check('em23_hud_placement', 'National HUD strips: hidden in explorer, above the decision card in nation, below in full and for legacy bags', () =>
    (nationalHudPlacement(withMode('explorer')) === 'hidden' && nationalHudPlacement(withMode('nation')) === 'above' && nationalHudPlacement(withMode('full')) === 'below' && nationalHudPlacement({}) === 'below' && pickExperienceObjective('g', 'n', {}) === 'g') || 'placement wrong');
  check('em23b_layer_shown', 'nationalLayerShown (inspectors, map programs, debrief): false only in explorer', () =>
    (!nationalLayerShown(withMode('explorer')) && nationalLayerShown(withMode('nation')) && nationalLayerShown(withMode('full')) && nationalLayerShown({}) && nationalLayerShown(null)) || 'layer gate wrong');
  check('em23c_registry_consistency', 'Settings registry, DEFAULT, type default and match-scoped list agree on experienceMode', () => {
    const reg = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === 'experienceMode');
    return (Boolean(reg) && reg?.defaultValue === DEFAULT_GAME_SETTINGS.experienceMode && (reg?.allowedValues || []).length === EXPERIENCE_MODES.length && EXPERIENCE_MODES.every(m => (reg?.allowedValues || []).includes(m)) && (V95_MATCH_SCOPED_SETTING_KEYS as readonly string[]).includes('experienceMode')) || 'inconsistent';
  });
  check('em24_objective_pick', 'Objective: nation prefers national focus, others prefer the generic objective, both fall back', () =>
    (pickExperienceObjective('g', 'n', withMode('nation')) === 'n' && pickExperienceObjective('g', null, withMode('nation')) === 'g' && pickExperienceObjective('g', 'n', withMode('full')) === 'g' && pickExperienceObjective(null, 'n', withMode('explorer')) === 'n' && pickExperienceObjective<string>(null, null, withMode('full')) === null) || 'pick wrong');
  check('em25_world_events_by_source', 'Event feed: explorer drops national-SYSTEM events (by sourceSystem) but keeps market/stability events; nation and full keep all', () => {
    const ev = [
      { id: 'market', sourceSystem: 'world_reaction', subjectType: 'market' },
      { id: 'region', sourceSystem: 'living_regions', subjectType: 'region' },
      { id: 'freight', sourceSystem: 'national_systems', subjectType: 'region' },
      { id: 'fiscal', sourceSystem: 'public_finance', subjectType: 'nation' },
      { id: 'faction', sourceSystem: 'factions', subjectType: 'faction' }
    ];
    const ids = (mode: ExperienceMode) => applyExperienceModeToWorldEvents(ev, withMode(mode)).map(e => e.id).join(',');
    return (ids('explorer') === 'market,region,faction' && ids('nation') === 'market,region,freight,fiscal,faction' && ids('full') === ids('nation') && applyExperienceModeToWorldEvents(ev, {}).length === 5) || `ex=${ids('explorer')} na=${ids('nation')}`;
  });
  check('em25b_national_event_flag', 'national flag: nation/market subjects always; national-system sources only in Nation mode', () => {
    const f = (s: unknown, src: unknown, mode: ExperienceMode) => nationalEventFlag(s, src, withMode(mode));
    return (f('market', 'world_reaction', 'explorer') && f('nation', 'world_reaction', 'full') && f('region', 'industries', 'nation') && !f('region', 'industries', 'full') && !f('region', 'industries', 'explorer') && !f('region', 'living_regions', 'nation') && !nationalEventFlag('region', 'industries', {})) || 'flag wrong';
  });
  check('em25c_source_set', 'NATIONAL_SOURCE_SYSTEMS names every national producer and no explorer-layer source', () =>
    (['national_systems', 'industries', 'infrastructure_networks', 'megaprojects', 'national_development', 'innovation', 'systemic_risk', 'national_priorities', 'economic_geography', 'state_capacity', 'public_finance', 'households', 'regional_workforce'].every(s => isNationalSystemSource(s))
      && ['living_regions', 'factions', 'world_reaction', 'diplomacy', '', 42, null].every(s => !isNationalSystemSource(s))) || 'set wrong');
  check('em26_emphasis', 'experienceEmphasis maps explorer→explorer, nation→nation, full→balanced, legacy→balanced', () =>
    (experienceEmphasis(withMode('explorer')) === 'explorer' && experienceEmphasis(withMode('nation')) === 'nation' && experienceEmphasis(withMode('full')) === 'balanced' && experienceEmphasis({}) === 'balanced') || 'emphasis wrong');
  check('em27_configurable', 'National checkboxes are configurable outside explorer only', () =>
    (!nationalSystemsConfigurable(withMode('explorer')) && nationalSystemsConfigurable(withMode('nation')) && nationalSystemsConfigurable(withMode('full')) && nationalSystemsConfigurable({})) || 'configurable wrong');
  check('em28_confirmation_copy', 'Mid-match confirmation copy names both modes and the effect', () => {
    const toEx = experienceModeChangeConfirmation('full', 'explorer');
    const fromEx = experienceModeChangeConfirmation('explorer', 'nation');
    const swap = experienceModeChangeConfirmation('nation', 'full');
    return (toEx.title.includes('Explorer') && /stop processing/.test(toEx.message) && /resume/.test(fromEx.message) && /Only the ordering/.test(swap.message) && toEx.confirmText === 'Switch to Explorer') || 'copy wrong';
  });

  // ---- Saves round-trip across modes, legacy migration ----
  const fixture = (): SaveGameData => clone(createV95SaveFixture());
  check('em29_save_roundtrip_each_mode', 'validateSaveDataCore preserves experienceMode for explorer, nation and full', () => {
    const bad = EXPERIENCE_MODES.filter(m => { const f = fixture(); f.gameSettings = { ...f.gameSettings, experienceMode: m }; return validateSaveDataCore(f).gameSettings.experienceMode !== m; });
    return bad.length === 0 || `lost: ${bad.join(',')}`;
  });
  check('em30_save_legacy_missing_is_full', 'A save without experienceMode (V9.5) loads as full, not the explorer default', () => {
    const f = fixture();
    const settings = { ...f.gameSettings } as { [key: string]: unknown };
    delete settings.experienceMode;
    f.gameSettings = settings as unknown as GameSettingsState;
    const v = validateSaveDataCore(f).gameSettings.experienceMode;
    return v === 'full' || `got ${String(v)}`;
  });
  check('em31_save_invalid_is_full', 'A save with an invalid experienceMode loads as full', () => {
    const f = fixture();
    f.gameSettings = { ...f.gameSettings, experienceMode: 'turbo' as unknown as ExperienceMode };
    const v = validateSaveDataCore(f).gameSettings.experienceMode;
    return v === 'full' || `got ${String(v)}`;
  });
  check('em32_save_roundtrip_idempotent', 'Validating twice yields identical settings for every mode', () => {
    const bad = EXPERIENCE_MODES.filter(m => { const f = fixture(); f.gameSettings = { ...f.gameSettings, experienceMode: m }; const once = validateSaveDataCore(f); const twice = validateSaveDataCore(clone(once)); return JSON.stringify(once.gameSettings) !== JSON.stringify(twice.gameSettings); });
    return bad.length === 0 || `unstable: ${bad.join(',')}`;
  });
  check('em33_migration_950_to_full', 'A 9.5.0 save migrates (flag set) and keeps full mode; a current save does not migrate', () => {
    const old = fixture();
    old.metadata = { ...old.metadata, gameVersion: '9.5.0' };
    const settings = { ...old.gameSettings } as { [key: string]: unknown };
    delete settings.experienceMode;
    old.gameSettings = settings as unknown as GameSettingsState;
    const clean = validateSaveDataCore(old);
    const m1 = v95MigrateSaveForLoad(clone(clean));
    const m2 = v95MigrateSaveForLoad(clone(m1.data));
    const current = v95MigrateSaveForLoad(fixture());
    return (m1.migrated && m1.sourceVersion === '9.5.0' && m1.data.gameSettings.experienceMode === 'full' && !m2.migrated && m1.data.metadata.gameVersion === VERSION_CONSTANTS.GAME_VERSION && !current.migrated) || `m1=${m1.migrated}/${String(m1.data.gameSettings.experienceMode)} m2=${m2.migrated} current=${current.migrated}`;
  });
  // V9.9 (SECTION 20AQ): pin moved with the version bump (was 9.6.0).
  check('em34_version_bumped', 'GAME_VERSION is the pinned build and new saves stamp it', () => // V11.1: one pin for the whole file (PINNED_BUILD, SECTION 20BX)
    (GAME_VERSION === PINNED_BUILD && createV95SaveFixture().metadata.gameVersion === PINNED_BUILD) || `GAME_VERSION=${GAME_VERSION}`);
  check('em35_sanitize_game_settings', 'sanitizeGameSettings: valid kept, missing → full, invalid → full, DEFAULT → explorer', () =>
    (sanitizeGameSettings({ experienceMode: 'nation' }).experienceMode === 'nation' && sanitizeGameSettings({}).experienceMode === 'full' && sanitizeGameSettings({ experienceMode: 'x' }).experienceMode === 'full' && sanitizeGameSettings(DEFAULT_GAME_SETTINGS).experienceMode === 'explorer') || 'sanitize wrong');
  check('em36_confirmation_rule', 'Mode switch: same mode → noop; start screen / game over → apply at once; live match → confirm', () =>
    (shouldConfirmExperienceModeChange('explorer', 'explorer', 'game') === 'noop' && shouldConfirmExperienceModeChange('explorer', 'nation', 'menu') === 'apply' && shouldConfirmExperienceModeChange('nation', 'full', 'end') === 'apply' && shouldConfirmExperienceModeChange('full', 'explorer', 'game') === 'confirm') || 'rule wrong');
  check('em36b_loaded_settings_normalized', 'normalizeLoadedExperienceMode: missing → full, invalid → full, valid kept, other keys untouched', () => {
    const legacy = normalizeLoadedExperienceMode({ totalDays: 30 } as { totalDays: number; experienceMode?: unknown });
    const bad = normalizeLoadedExperienceMode({ experienceMode: 'turbo' });
    const ok = normalizeLoadedExperienceMode({ experienceMode: 'nation' });
    return (legacy.experienceMode === 'full' && legacy.totalDays === 30 && bad.experienceMode === 'full' && ok.experienceMode === 'nation') || 'normalize wrong';
  });
  check('em36c_pure_loader_legacy_full', 'applyLoadedState (smart-settings loader): a save without the key hydrates to full, with the key keeps it', () => {
    const base = { gameSettings: { ...createDefaultGameSettings() } as { [key: string]: unknown } };
    delete base.gameSettings.experienceMode;
    const legacy = applyLoadedState(base).gameSettings.experienceMode;
    const kept = applyLoadedState({ gameSettings: withMode('nation') }).gameSettings.experienceMode;
    return (legacy === 'full' && kept === 'nation') || `legacy=${String(legacy)} kept=${String(kept)}`;
  });
  check('em37_matrix_deterministic', 'The visibility matrix is identical across repeated calls and JSON clones', () => {
    const a = JSON.stringify(experienceVisibilityMatrix());
    const b = JSON.stringify(experienceVisibilityMatrix(clone(DEFAULT_GAME_SETTINGS)));
    return a === b || 'matrix differs';
  });
  check('em38_labels', 'Every mode has a label helper that includes its icon and name', () =>
    EXPERIENCE_MODES.every(m => experienceModeLabel(m).includes(EXPERIENCE_MODE_OPTION_BY_ID[m].label) && experienceModeLabel(m).includes(EXPERIENCE_MODE_OPTION_BY_ID[m].icon)) || 'label wrong');
  check('em39_day1_state_capacity_no_crash', 'Nation/Full day 1: state capacity accepts a national summary whose strongest/weakest system is null (regression: white screen on match start)', () => {
    const ns = computeNationalSystems(createNationalSystemsFixtureInputs({ turn: 1 }), null, { emit: false }).state;
    ns.national.strongestSystem = null;
    ns.national.weakestSystem = null;
    const res = computeNationalStateCapacity({ turn: 1, viewerId: 'player', programs: [], crises: [], stakeholders: [], nationalSystems: ns }, null);
    return (Boolean(res.state) && Boolean(res.persisted)) || 'no state';
  });

  return results;
}

