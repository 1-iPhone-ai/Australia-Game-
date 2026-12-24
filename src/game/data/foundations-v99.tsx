// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { compareSemVer } from './types';
import { type SaveGameData } from '../saves/save-load-replay';
import { migrateSaveTo1000 } from './foundations-v100';
import { migrateSaveTo1010 } from './foundations-v101';
import { migrateSaveTo1100 } from './foundations-v110';
import { migrateSaveTo1110 } from './foundations-v111';
import { migrateSaveTo1130 } from './foundations-v113';
import { migrateSaveTo1150 } from './foundations-v115';
import { migrateSaveTo1200 } from './foundations-v120';
// </imports>
// ============================================================================
// SECTION 20AQ: V9.9 FOUNDATIONS — VERSION LADDER, SETTINGS, SHARED HELPERS
// ----------------------------------------------------------------------------
// The ground the V9.9 work packages (SECTIONS 20AR–20AX) stand on. Nothing here changes how a match plays.
//
// Version ladder: GAME_VERSION is 9.9.0 (SAVE_SCHEMA_VERSION stays 7.1). v95MigrateSaveForLoad is now an ordered
// ladder: the legacy V6.9→V7.0 step (unchanged), then runSaveMigrationLadder — one step per release, in order, each
// run only for saves stamped older than that release (migrateSaveTo990 is the first rung) — then the "carried keys"
// filter that keeps profile preferences out of a loaded save. Every rung is pure (no clock, no id counters, no RNG),
// idempotent, adds only what is absent, never writes a profile-scoped setting and returns { data, changed }.
// A new save field still needs "missing = default" in its sanitizer: replay branches and checkpoint loads carry the
// current stamp and skip the ladder. The "Made with vX; it will be upgraded" preview line and the "Save upgraded"
// toast are shown only when something beyond the version stamp changed (saveUpgradeNoticeDue), so a V9.6–V9.8 save
// (all stamped 9.6.0) loads silently. A save stamped older than 9.6.0 keeps both messages, exactly as V9.8 showed them.
//
// Settings (all seven PROFILE-scoped: never stored in or restored from a save; read flags with `=== true`):
//   matchRecoveryEnabled     boolean, false (true since V11.3)   NEW feature (SECTION 20AV): autosave to this browser + Resume match
//   matchJournalEnabled      boolean, false   NEW feature (SECTION 20AW): results history, personal bests, daily seed, Rematch, scenario ticks
//   turnDigestEnabled        boolean, false   NEW feature (SECTION 20AX): one "Since your last turn" card
//   warnBeforeUnloadEnabled  boolean, false   NEW (SECTION 20AT, W4A): the browser asks before a reload / closed tab mid-match
//   rivalTurnPace            RivalTurnPace, 'normal'   how fast the rival's turn is shown ('normal' = V9.8 timing)
//   classicStickyToasts      boolean, false   true = V9.8 toast behaviour (routine toasts stay until dismissed)
//   classicPlayScreenLayout  boolean, false   true = V9.8 play-screen layout (floating turn pill + quick-actions bar)
// This section only declares, sanitises, classifies and shows them (Settings → Gameplay → "✨ New in V9.9"); the
// owning packages wire the behaviour.
//
// Shared helpers: fmtMoney (one whole-dollar money format, identical on every machine), the V99StorageLike browser
// storage helpers (null when storage is blocked, never throw; tests pass createV99MemoryStorage) and
// v99StableStringify (key-order-independent JSON for comparisons).
// Suite v99fx (runV99FoundationsSelfTests).
// ============================================================================

// ---- Rival turn pace (enum setting) ---------------------------------------------------------------------------------
/** How quickly the rival's turn is shown. Presentation only — it never changes what the rival does. */
export type RivalTurnPace = 'normal' | 'fast' | 'instant';

export const RIVAL_TURN_PACES: readonly RivalTurnPace[] = ['normal', 'fast', 'instant'] as const;

/** 'normal' is the V9.8 timing; it is also what a missing or unknown value means. */
export const DEFAULT_RIVAL_TURN_PACE: RivalTurnPace = 'normal';

// Function declarations with literal comparisons: sanitizeGameSettings may run while the module is still loading.
export function isRivalTurnPace(value: unknown): value is RivalTurnPace {
  return value === 'normal' || value === 'fast' || value === 'instant';
}

/** Coerce an unknown value (settings blob, import, <select> value) to a pace, with an explicit fallback. */
export function coerceRivalTurnPace(value: unknown, fallback: RivalTurnPace): RivalTurnPace {
  return isRivalTurnPace(value) ? value : fallback;
}

// ---- The six V9.9 settings as the hub shows them --------------------------------------------------------------------
export type V99BooleanSettingKey = 'matchRecoveryEnabled' | 'matchJournalEnabled' | 'turnDigestEnabled' | 'warnBeforeUnloadEnabled' | 'classicStickyToasts' | 'classicPlayScreenLayout';
export type V99SettingKey = V99BooleanSettingKey | 'rivalTurnPace';

export const V99_SETTING_KEYS: readonly V99SettingKey[] = ['matchRecoveryEnabled', 'matchJournalEnabled', 'turnDigestEnabled', 'warnBeforeUnloadEnabled', 'rivalTurnPace', 'classicStickyToasts', 'classicPlayScreenLayout'];
export const V99_SETTINGS_HUB_SECTION_TITLE = '✨ New in V9.9';

export interface V99ToggleRow { key: V99BooleanSettingKey; label: string; description: string }

/** The three new features. All off by default. */
export const V99_FEATURE_TOGGLE_ROWS: readonly V99ToggleRow[] = [
  { key: 'matchRecoveryEnabled', label: 'Autosave & Resume', description: 'Keeps a recovery copy of the match in this browser at each turn and offers Resume match on the main menu.' },
  { key: 'matchJournalEnabled', label: 'Match Journal & Daily Seed', description: 'Remembers finished matches on this device (results, personal bests, scenario ticks), adds Rematch to the end screen, lets you replay a seed and offers a daily seed.' },
  { key: 'turnDigestEnabled', label: 'Turn Digest', description: 'One "Since your last turn" card summarising what the rival did and what changed, instead of a pile of toasts.' },
  // W4A (final review, f2-04): the "leave site?" question V9.9 first asked unconditionally.
  { key: 'warnBeforeUnloadEnabled', label: 'Warn before closing the tab mid-match', description: 'The browser asks before a reload or a closed tab throws away what you played since the last save. It stays quiet while Autosave & Resume holds a current copy.' },
];

/** The two "prefer the old way?" switches. Off = the V9.9 presentation; on = exactly what V9.8 showed. */
export const V99_CLASSIC_TOGGLE_ROWS: readonly V99ToggleRow[] = [
  { key: 'classicStickyToasts', label: 'Classic sticky toasts', description: 'On = routine notifications stay on screen until dismissed, as before V9.9.' },
  { key: 'classicPlayScreenLayout', label: 'Classic play-screen layout', description: 'On = the floating turn pill and floating quick-actions bar as before V9.9.' },
];

export const RIVAL_TURN_PACE_LABEL = 'Rival turn pace';
export const RIVAL_TURN_PACE_DESCRIPTION = "How quickly the rival's turn is shown. Normal is the original timing; Fast shortens the pauses; Instant skips them. Never changes what the rival does.";
export const RIVAL_TURN_PACE_OPTIONS: readonly { id: RivalTurnPace; label: string; hint: string }[] = [
  { id: 'normal', label: 'Normal', hint: 'the original timing' },
  { id: 'fast', label: 'Fast', hint: 'shorter pauses' },
  { id: 'instant', label: 'Instant', hint: 'no pauses' },
];

/** What the hub body needs from the settings: the six keys, nothing else. GameSettingsState satisfies it. */
export type V99SettingsView = { readonly [K in V99BooleanSettingKey]?: boolean } & { readonly rivalTurnPace?: RivalTurnPace };

/**
 * Body of the "✨ New in V9.9" settings section. Stateless: the hub passes the live settings and two writers that go
 * through trackedSetGameSettings, so every change lands in the activity ledger like any other setting.
 */
export const V99SettingsHubBody: React.FC<{
  settings: V99SettingsView;
  onToggle: (key: V99BooleanSettingKey) => void;
  onPaceChange: (pace: RivalTurnPace) => void;
  onClassName: string;
  offClassName: string;
  selectClassName: string;
}> = ({ settings, onToggle, onPaceChange, onClassName, offClassName, selectClassName }) => {
  const pace = coerceRivalTurnPace(settings.rivalTurnPace, DEFAULT_RIVAL_TURN_PACE);
  const toggleRow = (row: V99ToggleRow) => {
    const on = settings[row.key] === true;
    return (
      <div key={row.key} className="flex items-center justify-between gap-3" data-testid={`v99-setting-row-${row.key}`}>
        <div>
          <div className="font-semibold">{row.label}</div>
          <div className="text-sm opacity-75">{row.description}</div>
        </div>
        <button
          type="button"
          id={`v99-setting-${row.key}`}
          data-testid={`v99-setting-${row.key}`}
          aria-pressed={on}
          aria-label={`${row.label}: ${on ? 'on' : 'off'}`}
          onClick={() => onToggle(row.key)}
          className={`px-4 py-2 rounded font-semibold shrink-0 ${on ? onClassName : offClassName}`}
        >
          {on ? 'ON' : 'OFF'}
        </button>
      </div>
    );
  };
  return (
    <div className="space-y-4" data-testid="v99-settings">
      <div className="text-sm opacity-75">Optional additions. Each one is off until you switch it on, and switching it off again puts the game back exactly as it was.</div>
      {V99_FEATURE_TOGGLE_ROWS.map(toggleRow)}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3" data-testid="v99-setting-row-rivalTurnPace">
        <div className="min-w-0 flex-1">
          <label htmlFor="v99-setting-rivalTurnPace" className="font-semibold block">{RIVAL_TURN_PACE_LABEL}</label>
          <div className="text-sm opacity-75">{RIVAL_TURN_PACE_DESCRIPTION}</div>
        </div>
        <select
          id="v99-setting-rivalTurnPace"
          data-testid="v99-setting-rivalTurnPace"
          value={pace}
          onChange={e => onPaceChange(coerceRivalTurnPace(e.target.value, pace))}
          className={`${selectClassName} rounded px-3 py-2 text-sm w-full sm:w-auto shrink-0`}
        >
          {RIVAL_TURN_PACE_OPTIONS.map(o => <option key={o.id} value={o.id}>{o.label} — {o.hint}</option>)}
        </select>
      </div>
      <div className="pt-3 border-t border-current border-opacity-10 space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wide opacity-75" data-testid="v99-settings-classic-heading">Prefer the old way?</div>
        {V99_CLASSIC_TOGGLE_ROWS.map(toggleRow)}
      </div>
    </div>
  );
};

// ---- Shared helpers ---------------------------------------------------------------------------------------------------
/**
 * Whole-dollar money text, identical on every machine: fmtMoney(1234567) → '$1,234,567', fmtMoney(-1250) → '-$1,250'.
 * Rounds the magnitude to whole dollars (999.6 → '$1,000'); null, undefined, NaN and ±Infinity read as '$0'.
 * Grouping is done by hand (fixed en-US style) — never through the browser's locale.
 */
export function fmtMoney(n: number | null | undefined): string {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '$0';
  const magnitude = Math.round(Math.abs(n));
  if (magnitude === 0) return '$0';
  const digits = String(magnitude);
  const grouped = /^\d+$/.test(digits) ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : digits;
  return `${n < 0 ? '-' : ''}$${grouped}`;
}

/** JSON text with object keys in sorted order at every depth, so two values compare equal whatever order their keys were written in. */
export function v99StableStringify(value: unknown): string {
  const normalise = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(normalise);
    if (v && typeof v === 'object') {
      const source = v as { readonly [key: string]: unknown };
      const out: Record<string, unknown> = {};
      Object.keys(source).sort().forEach(k => { out[k] = normalise(source[k]); });
      return out;
    }
    return v;
  };
  const text = JSON.stringify(normalise(value));
  return typeof text === 'string' ? text : 'null';
}

/** The slice of the Web Storage API the V9.9 features use; tests pass createV99MemoryStorage instead of localStorage. */
export interface V99StorageLike { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }

/** This browser's localStorage, or null when storage is blocked or absent (private mode, sandboxed frame, no window). */
export function v99BrowserStorage(): V99StorageLike | null {
  try { return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null; } catch { return null; }
}

/** Reads and parses one key. Missing key, blocked storage, corrupt JSON or a throwing storage all read as null — the caller sanitises the shape. */
export function v99ReadJson(storage: V99StorageLike | null, key: string): unknown {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    if (typeof raw !== 'string' || raw === '') return null;
    const parsed: unknown = JSON.parse(raw);
    return parsed === undefined ? null : parsed;
  } catch { return null; }
}

/** Writes one key as JSON. Returns false (never throws) when storage is blocked, full, or the value cannot be serialised — the caller should act on false. */
export function v99WriteJson(storage: V99StorageLike | null, key: string, value: unknown): boolean {
  if (!storage) return false;
  try {
    const text = JSON.stringify(value);
    if (typeof text !== 'string') return false;
    storage.setItem(key, text);
    return true;
  } catch { return false; }
}

// ---- Save migration ladder --------------------------------------------------------------------------------------------
/** What one rung of the ladder returns. `changed` is true only when the step altered the save's content. */
export interface SaveMigrationStepResult { data: SaveGameData; changed: boolean }

/**
 * Rung for saves stamped older than 9.9.0 (every V9.6, V9.7 and V9.8 save: they are all stamped 9.6.0).
 * V9.9 added only optional fields (gameState.matchSeed, gameState.matchEnd, loans[].principal); an old save needs none
 * of them (missing = V9.8 behaviour), so this rung changes nothing: the save comes back untouched with changed: false.
 * A later release appends its own rung. Rules for a rung that does change a save: pure
 * (no Date.now, no id counters, no RNG — the load preview runs it on clones before anything is applied), idempotent,
 * add only what is absent (return a new object, never mutate the input), never write a profile-scoped setting, and
 * report changed: true only when the content really changed. The step runs after the legacy step, so it sees
 * gameSettings merged over the defaults; v95MigrateSaveForLoad afterwards keeps only the settings the save carried
 * plus the match-scoped ones — a new match-scoped setting must be in V95_MATCH_SCOPED_SETTING_KEYS to survive.
 * The upgrade messages do not rely on this flag: v95MigrateSaveForLoad compares the loaded result with the save it
 * was given, so a change the filter removes again is never announced.
 */
export function migrateSaveTo990(data: SaveGameData): SaveMigrationStepResult {
  return { data, changed: false };
}

/**
 * The per-release rungs, oldest first. A rung runs only for a save stamped older than its release, so a save climbs
 * from wherever it was written. A later release appends its rung below the last one.
 */
export function runSaveMigrationLadder(data: SaveGameData, sourceVersion: string): SaveMigrationStepResult {
  let current = data;
  let changed = false;
  if (compareSemVer(sourceVersion, '9.9.0') < 0) {
    const step = migrateSaveTo990(current);
    current = step.data;
    changed = changed || step.changed;
  }
  // V10.0 (SECTION 20AY): a save written before V10.0 keeps the rules it was started with (migrateSaveTo1000).
  if (compareSemVer(sourceVersion, '10.0.0') < 0) {
    const step = migrateSaveTo1000(current);
    current = step.data;
    changed = changed || step.changed;
  }
  // V10.1 (SECTION 20BA): a save written before V10.1 never carries V10.1 rules or state (migrateSaveTo1010).
  if (compareSemVer(sourceVersion, '10.1.0') < 0) {
    const step = migrateSaveTo1010(current);
    current = step.data;
    changed = changed || step.changed;
  }
  // V11.0 (SECTION 20BL): a save written before V11.0 needs nothing new (migrateSaveTo1100 changes nothing; its rules stamp is kept).
  if (compareSemVer(sourceVersion, '11.0.0') < 0) {
    const step = migrateSaveTo1100(current);
    current = step.data;
    changed = changed || step.changed;
  }
  // V11.1 (SECTION 20BX): a save written before V11.1 never carries V11.1 rules (migrateSaveTo1110).
  if (compareSemVer(sourceVersion, '11.1.0') < 0) {
    const step = migrateSaveTo1110(current);
    current = step.data;
    changed = changed || step.changed;
  }
  // V11.3: a save written before V11.3 never carries the shared rulebook's stamp (migrateSaveTo1130).
  if (compareSemVer(sourceVersion, '11.3.0') < 0) {
    const step = migrateSaveTo1130(current);
    current = step.data;
    changed = changed || step.changed;
  }
  // V11.5: a save written before V11.5 never carries its stamps, terms or board (migrateSaveTo1150).
  if (compareSemVer(sourceVersion, '11.5.0') < 0) {
    const step = migrateSaveTo1150(current);
    current = step.data;
    changed = changed || step.changed;
  }
  // V12.0: a save written before V12.0 never carries its stamps (migrateSaveTo1200).
  if (compareSemVer(sourceVersion, '12.0.0') < 0) {
    const step = migrateSaveTo1200(current);
    current = step.data;
    changed = changed || step.changed;
  }
  return { data: current, changed };
}

/** The metadata keys a migration re-stamps. A difference in these alone is not a change the player needs to hear about. */
export const SAVE_VERSION_STAMP_KEYS: readonly string[] = ['gameVersion', 'schemaVersion', 'saveSchemaVersion', 'versionConstants'];

/**
 * True when `after` differs from `before` in anything other than the version stamp. Settings are compared key by
 * key (the legacy step rewrites them in default order), everything else by value; untouched slices are the very same
 * object and cost nothing.
 */
export function saveMigrationChangedContent(before: SaveGameData, after: SaveGameData): boolean {
  if (before === after) return false;
  const record = (v: unknown): { readonly [key: string]: unknown } => (v && typeof v === 'object' && !Array.isArray(v) ? v as { readonly [key: string]: unknown } : {});
  const same = (x: unknown, y: unknown) => x === y || v99StableStringify(x) === v99StableStringify(y);
  const differs = (x: { readonly [key: string]: unknown }, y: { readonly [key: string]: unknown }, skip: readonly string[]) =>
    Array.from(new Set([...Object.keys(x), ...Object.keys(y)])).some(k => !skip.includes(k) && !same(x[k], y[k]));
  const b = record(before), a = record(after);
  if (differs(b, a, ['metadata', 'gameSettings'])) return true;
  if (differs(record(b.metadata), record(a.metadata), SAVE_VERSION_STAMP_KEYS)) return true;
  return differs(record(b.gameSettings), record(a.gameSettings), []);
}

/** Saves stamped older than this were always announced as upgraded (it was V9.8's current version) and still are. */
export const SAVE_UPGRADE_NOTICE_ALWAYS_BELOW = '9.6.0';

/**
 * Whether the upgrade line in the load preview and the "Save upgraded" toast are due. For a migrated save they are due
 * when the migration changed the save's content — or when the save is stamped older than 9.6.0: such a save is
 * brought up to date by the save sanitizer before the ladder runs (so `changed` is false for it), and V9.8 always told
 * the player. A 9.6.0-or-later save that needs no change loads silently. Without a source version only `changed` counts.
 */
export function saveUpgradeNoticeDue(migrated: boolean | undefined, changed: boolean | undefined, sourceVersion?: string | null): boolean {
  if (migrated !== true) return false;
  return changed === true || (typeof sourceVersion === 'string' && compareSemVer(sourceVersion, SAVE_UPGRADE_NOTICE_ALWAYS_BELOW) < 0);
}

// ---- Self-tests (v99fx) -----------------------------------------------------------------------------------------------


