// <imports> written by `npm run imports`: do not edit this block
import React, { useState } from 'react';
import { AI_DIFFICULTY_PROFILES, ALL_CHALLENGE_DIFFICULTIES, CHARACTERS, EXTERNAL_TERRITORIES, REGIONS } from '../data/regions-challenges-goods';
import { getRegionData, type StoryChoiceConsequences, type WinMetric } from '../data/types';
import { WIN_METRIC_LABELS, WIN_METRIC_OPTIONS } from '../core/helpers';
import { type GameSettingsState } from '../saves/save-load-replay';
import { modifyActorRegionalStanding } from '../assistants/command-center';
import { getChallengeDefinitionByName, isChallengeTypeTag, type LegacyChallengeShape, resolveChallengeDefinition } from './challenge-decisions';
import { matchShapeHash } from './match-shape';
import { v99BrowserStorage, v99ReadJson, type V99StorageLike, v99WriteJson } from '../data/foundations-v99';
import { dailySeedForDateKey, isMatchJournalDateKey, MATCH_JOURNAL_DAILY_MODE, matchJournalDifficultyLabel, type MatchJournalStart } from '../screens/match-journal';
import { isV101Match, V101_RULES_VERSION } from '../data/foundations-v101';
// </imports>
// ============================================================================
// SECTION 20BJ: V10.1 CONTENT & DAILY — CHALLENGES THAT CAN BE MET, OBJECTIVES THAT CAN BE WON, A DAILY THAT COMPARES (new feature, off by default)
// ============================================================================
// <<V101-SLOT CONTENT begin>>
// ----------------------------------------------------------------------------------------------------------------------------
// What this section does (the findings are in V10.1_DIAGNOSIS.md, "Content that cannot be met"):
//  1. Territory challenges. A player standing in Lord Howe or Antarctica saw "Queensland" (the play screen fell back to
//     REGIONS.QLD) and none of the 18 territory challenges, the hardest content in the game. v101RegionDataFor is the
//     territory-aware lookup every such site now uses (every match: it is a bug fix). The rotating challenge board has no
//     territory pool, so a territory shows its own list instead of an empty board. The rival's challenge pool in a
//     territory is the same list (V10.1 matches: it used to end its turn there).
//  2. Points. "Most challenge points" credited 1 point for every authored, follow-up, generated and territory challenge (the
//     table was built once from the 32 legacy ones). challengePointsFor is the one helper; a V10.1 match scores and advises
//     with it (computeActorChallengeScore / v99ChallengePoints take the match's stamp); a match in progress keeps its points.
//  3. Secret objectives. "Complete 3 cultural challenges" counted a type nothing records (a cultural win is recorded as
//     "educational"); a V10.1 match records the challenge's tag next to its type and counts both. "Reach level 8" (2,800 XP)
//     and "Unlock 3 mastery perks" (level 7) could not be met in a 30-day match; a V10.1 match is dealt re-based versions
//     (level 4 and one perk at 30 days, more for longer matches).
//  4. Story decisions (Narrative Engine, off by default). The popup printed "-$5,000" and "+Standing" but applied only the
//     stability change. A V10.1 match pays and charges what the button says, and the popup is a registered surface.
//  5. A hint in the Challenges window that more challenge variety exists (off by default), dismissible; the scouted preview
//     says it may change.
//  6. NEW, OFF BY DEFAULT: the Daily Challenge with fixed rules (dailyFixedRulesEnabled, needs the Match Journal). The Daily
//     Seed pinned only mode, rival and seed, so "best today" compared different matches. With the switch on the Daily starts on
//     rules derived from the date alone (character, length, win goal, rival, actions per day, rules stamp 1010), shows them
//     on the menu card with a short code (AUS-YYYYMMDD-XXXX), files that code in the Match Journal, and compares only runs on
//     the same code. The rules are a pure function of the date string; the clock is read only by the UI that starts the match.
// Persisted match state: one optional key, gameState.dailyChallenge (listed in V101_ADDED_STATE_KEYS, sanitised on load).
// Persisted per-profile: "aussie.v101.challengeHint" (the hint was dismissed), "aussie.v101.dailyRestore" (the player's own
// rules while the Daily runs). Both are read and written through the game's guarded storage helpers.
// Nothing here draws from a gameplay RNG stream or reads a clock.
// ----------------------------------------------------------------------------------------------------------------------------

// ---- 1. Territory-aware region data -------------------------------------------------------------------------------------------
/**
 * V10.1 (SECTION 20BJ): The region record for a code, territories included: the mainland table first (the very same object as before), then the
 * territory table (Lord Howe, Antarctica...), then a generic stand-in with no challenges. It never answers Queensland for a
 * region that is not Queensland.
 */
export function v101RegionDataFor(code: unknown, settings?: GameSettingsState | null): (typeof REGIONS)[string] {
  const key = typeof code === 'string' ? code : '';
  if (key && Object.prototype.hasOwnProperty.call(REGIONS, key)) return REGIONS[key];
  const found = key ? getRegionData(key, settings ?? undefined) : undefined;
  if (found) return found;
  return { name: key || 'Unknown Region', description: '', funFact: '', challenges: [] };
}

/**
 * V10.1 (SECTION 20BJ): the region record the PLAY side (the human's challenge list, the challenge text lookup, the quick-action
 * count) uses. A V10.1 match (isV101Match) gets the territory-aware record; any other match (V10.0, unstamped, classic rules)
 * gets exactly what it always got: the mainland table, then Queensland, then a generic stand-in. This keeps an older match
 * playing move for move as before while it stands in Lord Howe or Antarctica.
 */
export function v101PlayRegionData(gameState: unknown, code: unknown, settings?: GameSettingsState | null): (typeof REGIONS)[string] {
  if (isV101Match(gameState)) return v101RegionDataFor(code, settings);
  const key = typeof code === 'string' ? code : '';
  const mainland = key && Object.prototype.hasOwnProperty.call(REGIONS, key) ? REGIONS[key] : undefined;
  return mainland || REGIONS['QLD'] || { name: key || 'Unknown Region', description: '', funFact: '', challenges: [] };
}

/**
 * V10.1 (SECTION 20BJ): the challenges an actor can take where it stands, for the automation, Co-Pilot and team-advice paths. A V10.1
 * match sees a territory's own list (the same list the human sees); an older match keeps `REGIONS[code]?.challenges || []`
 * (nothing in a territory).
 */
export function v101ActorChallengesAt(gameState: unknown, code: unknown, settings?: GameSettingsState | null): LegacyChallengeShape[] {
  if (isV101Match(gameState)) return v101RegionDataFor(code, settings).challenges || [];
  const key = typeof code === 'string' ? code : '';
  return (key && Object.prototype.hasOwnProperty.call(REGIONS, key) ? REGIONS[key]?.challenges : undefined) || [];
}

// ---- 2. Challenge points ---------------------------------------------------------------------------------------------------------
let v101TerritoryDifficulties: Map<string, number> | null = null;
function v101TerritoryChallengeDifficulty(name: string): number | null {
  if (!v101TerritoryDifficulties) {
    const map = new Map<string, number>();
    Object.values(EXTERNAL_TERRITORIES).forEach(territory => {
      (Array.isArray(territory.challenges) ? territory.challenges : []).forEach(c => {
        if (c && typeof c.name === 'string' && typeof c.difficulty === 'number' && !map.has(c.name)) map.set(c.name, c.difficulty);
      });
    });
    v101TerritoryDifficulties = map;
  }
  return v101TerritoryDifficulties.get(name) ?? null;
}

/**
 * V10.1 (SECTION 20BJ): What a won challenge adds to "Most challenge points": the points table (the 32 legacy challenges and the finale), else the
 * difficulty of the registered definition (authored, follow-up, generated), else a territory challenge's difficulty, else the
 * difficulty the caller holds, else 1. A generated challenge exists only in the lazy registry (it is registered when its board
 * is built), so a name the registry has never seen scores the caller's fallback or 1.
 */
export function challengePointsFor(name: unknown, fallbackDifficulty?: unknown): number {
  const whole = (v: unknown): number | null => { const n = Number(v); return Number.isFinite(n) && n >= 1 ? Math.floor(n) : null; };
  const key = typeof name === 'string' ? name : '';
  const listed = key && Object.prototype.hasOwnProperty.call(ALL_CHALLENGE_DIFFICULTIES, key) ? whole(ALL_CHALLENGE_DIFFICULTIES[key]) : null;
  if (listed !== null) return listed;
  const registered = key ? whole(getChallengeDefinitionByName(key)?.difficulty) : null;
  if (registered !== null) return registered;
  const territory = key ? v101TerritoryChallengeDifficulty(key) : null;
  if (territory !== null && whole(territory) !== null) return whole(territory) as number;
  return whole(fallbackDifficulty) ?? 1;
}

// ---- 3. Objectives: the content tag of a challenge --------------------------------------------------------------------------------
/**
 * V10.1 (SECTION 20BJ): The content tag of a challenge the play code holds ("cultural", "culinary", "adventure"), which the legacy shape hides behind
 * a legacy type. Read from the shape's own tag, else from the registered definition. Undefined when it has none.
 */
export function v101ChallengeTagOf(challenge: { tag?: unknown; challengeId?: unknown; name?: unknown } | null | undefined): string | undefined {
  if (!challenge) return undefined;
  if (isChallengeTypeTag(challenge.tag)) return challenge.tag;
  const def = resolveChallengeDefinition({ challengeId: challenge.challengeId, name: challenge.name });
  return def && isChallengeTypeTag(def.type) ? def.type : undefined;
}

// ---- 4. Story decisions ----------------------------------------------------------------------------------------------------------
/** V10.1 (SECTION 20BJ): "Standing: NT +15 · SA +15" for a story choice's standing change; null when it has none. */
export function v101StandingSummary(standingDelta: Record<string, number> | undefined | null): string | null {
  if (!standingDelta || typeof standingDelta !== 'object') return null;
  const parts = Object.entries(standingDelta).filter(([, d]) => typeof d === 'number' && Number.isFinite(d) && d !== 0).map(([region, d]) => `${region} ${d > 0 ? '+' : '−'}${Math.abs(Math.round(d))}`);
  return parts.length ? `Standing: ${parts.join(' · ')}` : null;
}

/**
 * V10.1 (SECTION 20BJ): What a story choice does to the player in this match. A V10.1 match pays and charges the money the button shows (a delta:
 * the player reducer keeps cash at 0 or more) and moves the standing map play reads (standingPerActor, -100..100). A match
 * started before V10.1 gets nothing from here (it played with the player part of the result thrown away).
 */
export function v101StoryChoiceEffects(gameState: unknown, consequences: StoryChoiceConsequences | undefined | null, actorId: string): { moneyDelta: number; standingPerActor: Record<string, Record<string, number>> | null } {
  const none = { moneyDelta: 0, standingPerActor: null };
  if (!isV101Match(gameState) || !consequences) return none;
  const money = typeof consequences.moneyDelta === 'number' && Number.isFinite(consequences.moneyDelta) ? Math.round(consequences.moneyDelta) : 0;
  const rawMap = (gameState as { standingPerActor?: unknown }).standingPerActor;
  let standing: Record<string, Record<string, number>> | null = null;
  const deltas = consequences.standingDelta && typeof consequences.standingDelta === 'object' ? Object.entries(consequences.standingDelta) : [];
  if (deltas.length > 0) {
    let map: Record<string, Record<string, number>> = rawMap && typeof rawMap === 'object' ? rawMap as Record<string, Record<string, number>> : {};
    deltas.forEach(([region, delta]) => { if (typeof delta === 'number' && Number.isFinite(delta) && delta !== 0 && region) map = modifyActorRegionalStanding(map, actorId, region, delta); });
    standing = map;
  }
  return { moneyDelta: money, standingPerActor: standing };
}

// ---- 5. The variety hint ---------------------------------------------------------------------------------------------------------
export const V101_CHALLENGE_HINT_STORAGE_KEY = 'aussie.v101.challengeHint';
export type V101ChallengeVarietyKey = 'challengeApproachesEnabled' | 'expandedChallengeContentEnabled' | 'proceduralChallengesEnabled';
export const V101_CHALLENGE_VARIETY_KEYS: readonly V101ChallengeVarietyKey[] = ['challengeApproachesEnabled', 'expandedChallengeContentEnabled', 'proceduralChallengesEnabled'];
/** V10.1 (SECTION 20BJ): The three existing switches the hint's button turns on. */
export function v101ChallengeVarietyPatch(): Record<V101ChallengeVarietyKey, true> {
  return { challengeApproachesEnabled: true, expandedChallengeContentEnabled: true, proceduralChallengesEnabled: true };
}
/** V10.1 (SECTION 20BJ): True when the hint is worth showing: at least one of the three switches is off and the player has not dismissed it. */
export function v101ShouldShowChallengeHint(settings: { readonly [K in V101ChallengeVarietyKey]?: boolean } | null | undefined, dismissed: boolean): boolean {
  return !dismissed && V101_CHALLENGE_VARIETY_KEYS.some(key => settings?.[key] !== true);
}
export function v101ChallengeHintDismissed(storage: V99StorageLike | null): boolean {
  const raw = v99ReadJson(storage, V101_CHALLENGE_HINT_STORAGE_KEY);
  return Boolean(raw && typeof raw === 'object' && (raw as { dismissed?: unknown }).dismissed === true);
}
/** V10.1 (SECTION 20BJ): Remembers the dismissal on this device. False (never throws) when storage is blocked. */
export function v101DismissChallengeHint(storage: V99StorageLike | null): boolean {
  return v99WriteJson(storage, V101_CHALLENGE_HINT_STORAGE_KEY, { dismissed: true });
}

export interface V101ChallengeVarietyHintViewProps { onEnable: () => void; onDismiss: () => void; className?: string }
/** V10.1 (SECTION 20BJ): The hint line itself (no hooks: a test can call it). */
export const V101ChallengeVarietyHintView: React.FC<V101ChallengeVarietyHintViewProps> = ({ onEnable, onDismiss, className }) => (
  <div className={`mt-3 shrink-0 flex flex-wrap items-center justify-between gap-2 text-xs border-t border-current border-opacity-10 pt-2 ${className || ''}`} data-testid="v101-challenge-hint">
    <span>💡 More challenge variety is available.</span>
    <span className="flex items-center gap-2">
      <button type="button" onClick={onEnable} className="px-2 py-1 rounded font-semibold bg-emerald-600 hover:bg-emerald-500 text-white" data-testid="v101-challenge-hint-enable" title="Turns on Challenge approaches, More challenges and Procedural challenges (you can turn them off again in Settings).">Turn it on</button>
      <button type="button" onClick={onDismiss} className="underline opacity-80" data-testid="v101-challenge-hint-dismiss">Not now</button>
    </span>
  </div>
);

/** V10.1 (SECTION 20BJ): The hint in the Challenges window's footer: shown while any of the three variety switches is off and it has not been dismissed. */
export const V101ChallengeVarietyHint: React.FC<{ settings: { readonly [K in V101ChallengeVarietyKey]?: boolean }; onEnable: () => void; className?: string }> = ({ settings, onEnable, className }) => {
  const [dismissed, setDismissed] = useState<boolean>(() => v101ChallengeHintDismissed(v99BrowserStorage()));
  if (!v101ShouldShowChallengeHint(settings, dismissed)) return null;
  return <V101ChallengeVarietyHintView onEnable={onEnable} onDismiss={() => { v101DismissChallengeHint(v99BrowserStorage()); setDismissed(true); }} className={className} />;
};

// ---- 6. The Daily Challenge with fixed rules -----------------------------------------------------------------------------------------
/** V10.1 (SECTION 20BJ): Game lengths a Daily may be pinned to (days; the match plays matchLengthInDays of them). */
export const V101_DAILY_LENGTHS: readonly number[] = [20, 30, 40];
/** V10.1 (SECTION 20BJ): Win goals a Daily may be pinned to: all four the game has. */
export const V101_DAILY_GOALS: readonly WinMetric[] = ['money', 'netWorth', 'regions', 'challenges'];
/** V10.1 (SECTION 20BJ): Rivals a Daily may be pinned to (Medium twice: it is the usual one). */
export const V101_DAILY_DIFFICULTIES: readonly string[] = ['easy', 'medium', 'medium', 'hard'];
/** V10.1 (SECTION 20BJ): Actions per day a Daily may be pinned to (3 is the game's own). */
export const V101_DAILY_ACTIONS: readonly number[] = [3, 3, 4, 5];

export interface V101DailyRules {
  dateKey: string;
  /** V10.1 (SECTION 20BJ): dailySeedForDateKey(dateKey): the same seed the plain Daily Seed uses. */
  seed: number;
  character: string;
  totalDays: number;
  winCondition: WinMetric;
  difficulty: string;
  actionsPerDay: number;
  /** V10.1 (SECTION 20BJ): Always V101_RULES_VERSION: the match is stamped 1010 whatever the classic switch says. */
  rulesVersion: number;
  /** V10.1 (SECTION 20BJ): AUS-YYYYMMDD-XXXX: a stable hash of the date and the rules above (no RNG). */
  code: string;
}

/** V10.1 (SECTION 20BJ): A 32-bit finaliser (murmur3's): the FNV hash alone leaves its low bits barely mixed, and a small modulus reads exactly those. */
function v101MixHash(h: number): number {
  let x = h >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b) >>> 0; x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35) >>> 0; x ^= x >>> 16;
  return x >>> 0;
}
/** V10.1 (SECTION 20BJ): True for a code of the form AUS-YYYYMMDD-XXXX (X: 0-9 or A-Z). */
export function isV101DailyCode(value: unknown): value is string {
  return typeof value === 'string' && /^AUS-\d{8}-[0-9A-Z]{4}$/.test(value);
}

/**
 * V10.1 (SECTION 20BJ): The fixed rules of the Daily Challenge for a date key: a pure function of the date (never of the player's settings, the
 * clock or an RNG stream). Two players on the same date get the same rules, the same seed and the same code. Null for a string
 * that is not a real 'YYYY-MM-DD' date.
 */
export function dailyRulesForDate(dateKey: unknown): V101DailyRules | null {
  const seed = dailySeedForDateKey(dateKey);
  if (seed === null || !isMatchJournalDateKey(dateKey)) return null;
  const pick = <T,>(list: readonly T[], salt: string): T => list[v101MixHash(matchShapeHash(`dailyrules:${dateKey}:${seed}:${salt}`)) % list.length];
  const character = pick(CHARACTERS.map(c => c.name), 'character');
  const totalDays = pick(V101_DAILY_LENGTHS, 'length');
  const winCondition = pick(V101_DAILY_GOALS, 'goal');
  const difficulty = pick(V101_DAILY_DIFFICULTIES, 'rival');
  const actionsPerDay = pick(V101_DAILY_ACTIONS, 'actions');
  const hash = v101MixHash(matchShapeHash(`${dateKey}|${character}|${totalDays}|${winCondition}|${difficulty}|${actionsPerDay}|${V101_RULES_VERSION}`)) % (36 ** 4);
  const code = `AUS-${String(dateKey).replace(/-/g, '')}-${hash.toString(36).toUpperCase().padStart(4, '0')}`;
  return { dateKey, seed, character, totalDays, winCondition, difficulty, actionsPerDay, rulesVersion: V101_RULES_VERSION, code };
}

/** V10.1 (SECTION 20BJ): "Daily rules: Tourist · 30 days · Most Money · Medium rival" (the card line; the code is added by the caller). */
export function describeV101DailyRules(rules: Pick<V101DailyRules, 'character' | 'totalDays' | 'winCondition' | 'difficulty'> & { actionsPerDay?: number }): string {
  const goal = WIN_METRIC_LABELS[rules.winCondition] || String(rules.winCondition);
  const actions = typeof rules.actionsPerDay === 'number' && rules.actionsPerDay !== 3 ? ` · ${rules.actionsPerDay} actions a day` : '';
  return `Daily rules: ${rules.character} · ${rules.totalDays} days · ${goal} · ${matchJournalDifficultyLabel(rules.difficulty)} rival${actions}`;
}

/** V10.1 (SECTION 20BJ): The start the menu's Daily button runs on the fixed rules. */
export function v101DailyStartFor(rules: V101DailyRules): MatchJournalStart {
  return { mode: MATCH_JOURNAL_DAILY_MODE, difficulty: rules.difficulty, seed: rules.seed, character: rules.character, dailyRules: rules };
}

/** V10.1 (SECTION 20BJ): What a match remembers about the Daily it was started as (gameState.dailyChallenge): enough to file the result and to show the rules. */
export interface V101DailyChallengeRecord { dateKey: string; code: string; character: string; totalDays: number; winCondition: WinMetric; difficulty: string; actionsPerDay: number }
export function v101DailyChallengeRecordOf(rules: V101DailyRules): V101DailyChallengeRecord {
  return { dateKey: rules.dateKey, code: rules.code, character: rules.character, totalDays: rules.totalDays, winCondition: rules.winCondition, difficulty: rules.difficulty, actionsPerDay: rules.actionsPerDay };
}
/** V10.1 (SECTION 20BJ): A well-formed Daily record from anything (a save, a hand-edited file), or null. Out-of-range numbers and unknown names are rejected, not repaired. */
export function sanitizeV101DailyChallenge(raw: unknown): V101DailyChallengeRecord | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as { readonly [key: string]: unknown };
  const winCondition = WIN_METRIC_OPTIONS.find(m => m === r.winCondition);
  const character = typeof r.character === 'string' ? CHARACTERS.find(c => c.name === r.character)?.name : undefined;
  const totalDays = typeof r.totalDays === 'number' && Number.isInteger(r.totalDays) && r.totalDays >= 2 && r.totalDays <= 365 ? r.totalDays : null;
  const actionsPerDay = typeof r.actionsPerDay === 'number' && Number.isInteger(r.actionsPerDay) && r.actionsPerDay >= 1 && r.actionsPerDay <= 20 ? r.actionsPerDay : null;
  const difficulty = typeof r.difficulty === 'string' && Object.prototype.hasOwnProperty.call(AI_DIFFICULTY_PROFILES, r.difficulty) ? r.difficulty : null;
  if (!isMatchJournalDateKey(r.dateKey) || !isV101DailyCode(r.code) || r.code.slice(4, 12) !== r.dateKey.replace(/-/g, '') || !winCondition || !character || totalDays === null || actionsPerDay === null || difficulty === null) return null;
  return { dateKey: r.dateKey, code: r.code, character, totalDays, winCondition, difficulty, actionsPerDay };
}
/** V10.1 (SECTION 20BJ): The Daily the match in `gameState` was started as, or null (an ordinary match, a pre-V10.1 save). */
export function readV101DailyChallenge(gameState: unknown): V101DailyChallengeRecord | null {
  return gameState && typeof gameState === 'object' ? sanitizeV101DailyChallenge((gameState as { dailyChallenge?: unknown }).dailyChallenge) : null;
}

/** V10.1 (SECTION 20BJ): The settings keys the Daily pins (and gives back afterwards). */
export const V101_DAILY_PINNED_KEYS: readonly string[] = ['totalDays', 'winCondition', 'playerActionsPerDay', 'actionLimitsEnabled', 'classicRulesV100', 'contestedRules', 'classicRivalV99', 'challengeApproachesEnabled', 'expandedChallengeContentEnabled', 'proceduralChallengesEnabled'];
/** V10.1 (SECTION 20BJ): The settings the Daily pins for its match (the classic switches off, so the match is stamped 1010; the content switches off, so the board is the same for everyone). */
export function v101DailyPinnedSettings(rules: V101DailyRules): Partial<GameSettingsState> {
  return {
    totalDays: rules.totalDays, winCondition: rules.winCondition, playerActionsPerDay: rules.actionsPerDay, actionLimitsEnabled: true,
    classicRulesV100: false, contestedRules: false, classicRivalV99: false,
    challengeApproachesEnabled: false, expandedChallengeContentEnabled: false, proceduralChallengesEnabled: false
  };
}
/** V10.1 (SECTION 20BJ): The player's own values of the keys a patch pins (what comes back when the Daily is over). */
export function v101DailyOwnValues(settings: GameSettingsState, patch: Partial<GameSettingsState>): Partial<GameSettingsState> {
  const out: Record<string, unknown> = {};
  (Object.keys(patch) as Array<keyof GameSettingsState>).forEach(key => { out[key] = settings[key]; });
  return out as Partial<GameSettingsState>;
}
export const V101_DAILY_RESTORE_STORAGE_KEY = 'aussie.v101.dailyRestore';
/** V10.1 (SECTION 20BJ): The pinned keys' own values remembered on this device, or null. Only keys the Daily pins are ever read back. */
export function readV101DailyRestore(storage: V99StorageLike | null): Partial<GameSettingsState> | null {
  const raw = v99ReadJson(storage, V101_DAILY_RESTORE_STORAGE_KEY);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const allowed: readonly string[] = V101_DAILY_PINNED_KEYS;
  const out: Record<string, unknown> = {};
  Object.entries(raw as Record<string, unknown>).forEach(([key, value]) => { if (allowed.includes(key) && (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'string')) out[key] = value; });
  return Object.keys(out).length > 0 ? out as Partial<GameSettingsState> : null;
}
export function writeV101DailyRestore(storage: V99StorageLike | null, values: Partial<GameSettingsState>): boolean { return v99WriteJson(storage, V101_DAILY_RESTORE_STORAGE_KEY, values); }
export function clearV101DailyRestore(storage: V99StorageLike | null): boolean {
  if (!storage) return false;
  try { storage.removeItem(V101_DAILY_RESTORE_STORAGE_KEY); return true; } catch { return false; }
}

// ---- Self-tests (v101ct: SECTION 20BJ) -------------------------------------------------------------------------------------------------
// <<V101-SLOT CONTENT end>>

