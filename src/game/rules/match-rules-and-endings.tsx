// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { BANKRUPTCY_THRESHOLD, LOAN_AMOUNT } from '../data/regions-challenges-goods';
import { type GameModeSelection } from '../data/types';
import { DEFAULT_GAME_SETTINGS } from '../data/default-settings';
import { WIN_METRIC_LABELS } from '../core/helpers';
import { type GameSettingsState } from '../saves/save-load-replay';
import { clampSettingNumber, isTeamModeSelection, normalizeWinMetric } from './actions-and-reducer';
import { type DeferredTransactionItem } from '../screens/automation-and-advanced';
import { settingsValuesEqual } from '../assistants/guardian';
import { fmtMoney } from '../data/foundations-v99';
import { matchLengthInDays } from '../rival/match-flow';
import { isV101Match, V101_RULES_VERSION, v101RulesVersionForNewMatch } from '../data/foundations-v101';
// </imports>
// ============================================================================
// SECTION 20BD: V10.1 MATCH RULES & ENDINGS — THE RULES A MATCH STARTS WITH ARE THE RULES IT ENDS WITH
// ============================================================================
// <<V101-SLOT RULES begin>>
// ---- Part 1: the rules a match starts with are the rules it ends with ----------------------------------------------------
// V10.0 let the human change Victory Goal and Game Length (and Difficulty) in the middle of a match from five different
// screens, while the rival could not: a player who led on Net Worth switched "How to win" to it on the last day. The
// settings system already calls winCondition and totalDays "next_match" settings and has a deferral list for them
// (deferredTransactions), but only the Smart Settings plan used it. In a V10.1 match, while it is running (gameMode "game"),
// ONE predicate (v101MatchRuleLocked) says which keys are locked, ONE guard at the settings write
// (dispatchGameSettingsChange -> v101GuardRuleEdits) holds an edit back and queues it as a next-match deferral, the
// difficulty reducer action asks the same predicate, and every control shows the same one-line reason. Before the match
// (menu), after it (end screen), in a V10.0-stamped or unstamped match and under the Classic rules everything stays editable.

/** The match rules a live V10.1 match freezes. The settings keys; Difficulty lives in the match state (gameState.aiDifficulty). */
export const V101_LOCKED_RULE_KEYS: readonly string[] = ['winCondition', 'totalDays', 'aiDifficulty'];
/** Locked keys that live in the settings object (the guard at the settings write handles these). */
export const V101_LOCKED_SETTING_KEYS: readonly string[] = ['winCondition', 'totalDays'];
/** One line for every locked control, hint and notice. */
export const V101_RULE_LOCK_REASON = 'Locked while a match is running. Changes apply to your next match.';
/** Id prefix of the next-match deferrals this lock writes (so they are told apart from Smart Settings deferrals). */
export const V101_RULE_DEFER_ID_PREFIX = 'v101_rule_';
/** Sources that start or restore a match (a loaded save, a scenario, a replay) and so may write the rules. Everything else is a player edit. */
// V10.1 (SECTION 20BD, final verification): + 'daily_start'. The fixed-rules Daily writes its pinned Game Length and Victory Goal in the same batch as the match start; the write guard
// runs inside the settings updater, after the reducer has made the new match a locked V10.1 match, so the pins were held back as "Waiting for your next match" and the Daily played
// on the player's own rules while its card promised 20 days and Most Controlled Regions.
export const V101_RULE_LOCK_EXEMPT_SOURCES: readonly string[] = ['save_loader', 'scenario_start', 'scenario_exit', 'save_file_migration', 'replay', 'daily_start'];

/** True while `key` is a rule the match in `gameState` has frozen: a V10.1 match that is running. A menu, the end screen, a V10.0 or unstamped match: false. */
export function v101MatchRuleLocked(gameState: unknown, key: string): boolean {
  if (!V101_LOCKED_RULE_KEYS.includes(key)) return false;
  if (!gameState || typeof gameState !== 'object') return false;
  return (gameState as { gameMode?: unknown }).gameMode === 'game' && isV101Match(gameState);
}

/**
 * V10.1 (SECTION 20BD): may the Victory Goal / Game Length choices held back during a match take effect now? Only once the player is
 * back on the menu or start screen. The end screen reads the live settings to name the winner, the deciding figure and the length, so
 * applying a queued goal there would show the finished match under rules it was not played by; the next match start applies them too.
 */
export function v101RuleEditsMayApply(gameState: unknown): boolean {
  if (!gameState || typeof gameState !== 'object') return false;
  const mode = (gameState as { gameMode?: unknown }).gameMode;
  return mode === 'menu' || mode === 'start_screen';
}

// The lock as the settings write sees it. The play screen sets it while rendering (derived only from the match state), so
// the write guard and the deep controls (which hold no match state) agree with the predicate above.
let v101LiveRuleLock = false;
/** Set by the play screen from v101MatchRuleLocked; tests set it directly. */
export function v101SetLiveRuleLock(active: boolean): void { v101LiveRuleLock = active === true; }
/** True while a V10.1 match is running, as the play screen last saw it. */
export function v101LiveRuleLockActive(): boolean { return v101LiveRuleLock; }
/** The lock reason for a settings key while the lock is on (for controls that hold no match state), else null. */
export function v101LiveRuleLockReason(key: string): string | null {
  return v101LiveRuleLock && V101_LOCKED_SETTING_KEYS.includes(key) ? V101_RULE_LOCK_REASON : null;
}

/** The next-match deferrals this lock holds in `settings`. */
export function v101PendingRuleEdits(settings: unknown): DeferredTransactionItem[] {
  const list = settings && typeof settings === 'object' ? (settings as { deferredTransactions?: unknown }).deferredTransactions : null;
  if (!Array.isArray(list)) return [];
  return list.filter((item): item is DeferredTransactionItem => !!item && typeof item === 'object' && typeof (item as { id?: unknown }).id === 'string'
    && ((item as { id: string }).id.startsWith(V101_RULE_DEFER_ID_PREFIX)) && V101_LOCKED_SETTING_KEYS.includes(String((item as { settingKey?: unknown }).settingKey)));
}

/** The value waiting for the next match for `key` (an edit made while the rules were locked), or undefined. */
export function v101PendingRuleValue(settings: unknown, key: string): unknown {
  const hit = v101PendingRuleEdits(settings).find(item => item.settingKey === key);
  return hit ? hit.value : undefined;
}

function v101CleanRuleValue(key: string, value: unknown): unknown {
  if (key === 'totalDays') return clampSettingNumber(value, DEFAULT_GAME_SETTINGS.totalDays, 10, 150);
  return normalizeWinMetric(value);
}

/**
 * The guard at the settings write. `prev` is the settings before an edit, `next` what the edit produced. Locked: the
 * locked keys that changed are put back to `prev`'s value and the edit waits in the next-match list (one entry per key;
 * putting the live value back drops it). Not locked: a waiting entry whose key the edit just changed is dropped (the
 * player's newer choice wins). Returns `next` itself when there is nothing to do; never mutates either argument.
 */
export function v101GuardRuleEdits(prev: GameSettingsState, next: GameSettingsState, locked: boolean): GameSettingsState {
  if (prev === next) return next;
  const nextRec = next as unknown as Record<string, unknown>;
  const prevRec = prev as unknown as Record<string, unknown>;
  const pending = v101PendingRuleEdits(next);
  const changed = V101_LOCKED_SETTING_KEYS.filter(key => !settingsValuesEqual(prevRec[key], nextRec[key]));
  if (changed.length === 0) return next;
  let list: unknown[] = Array.isArray(nextRec.deferredTransactions) ? (nextRec.deferredTransactions as unknown[]) : [];
  const out: Record<string, unknown> = { ...nextRec };
  for (const key of changed) {
    const id = `${V101_RULE_DEFER_ID_PREFIX}${key}`;
    list = list.filter(item => !(item && typeof item === 'object' && (item as { id?: unknown }).id === id));
    if (locked) {
      const wanted = v101CleanRuleValue(key, nextRec[key]);
      out[key] = prevRec[key];
      if (!settingsValuesEqual(wanted, prevRec[key])) {
        list = [...list, { id, settingKey: key, value: wanted, deferralScope: 'next_match', reason: 'Applies next match', timestamp: 0 } as DeferredTransactionItem];
      }
    }
  }
  if (!locked && pending.length === 0) return next;
  out.deferredTransactions = list;
  return out as unknown as GameSettingsState;
}

/** The write guard as the settings dispatcher calls it: an edit from an exempt source (a loaded save, a scenario, a replay) goes through; any other is checked against the lock. */
export function v101GuardSettingsWrite(prev: GameSettingsState, next: GameSettingsState, source: string): GameSettingsState {
  return V101_RULE_LOCK_EXEMPT_SOURCES.includes(source) ? next : v101GuardRuleEdits(prev, next, v101LiveRuleLockActive());
}

/** Applies next-match deferrals (`edits`, default: the ones `settings` holds) to `settings` and removes them from its list. The same object when there are none. */
export function v101ApplyRuleEdits(settings: GameSettingsState, edits?: readonly DeferredTransactionItem[]): GameSettingsState {
  const todo = edits ?? v101PendingRuleEdits(settings);
  const rec = settings as unknown as Record<string, unknown>;
  const ids = new Set(v101PendingRuleEdits(settings).map(item => item.id));
  if (todo.length === 0 && ids.size === 0) return settings;
  const out: Record<string, unknown> = { ...rec };
  for (const item of todo) {
    if (V101_LOCKED_SETTING_KEYS.includes(item.settingKey)) { out[item.settingKey] = v101CleanRuleValue(item.settingKey, item.value); ids.add(item.id); }
  }
  const list = Array.isArray(rec.deferredTransactions) ? (rec.deferredTransactions as unknown[]) : [];
  out.deferredTransactions = list.filter(item => !(item && typeof item === 'object' && ids.has(String((item as { id?: unknown }).id))));
  return out as unknown as GameSettingsState;
}

/** Drops this lock's waiting edits without applying them (a match started with explicit rules, e.g. a scenario, wins over them). */
export function v101DropRuleEdits(settings: GameSettingsState): GameSettingsState {
  const pending = v101PendingRuleEdits(settings);
  if (pending.length === 0) return settings;
  const ids = new Set(pending.map(item => item.id));
  const rec = settings as unknown as Record<string, unknown>;
  return { ...rec, deferredTransactions: (rec.deferredTransactions as unknown[]).filter(item => !(item && typeof item === 'object' && ids.has(String((item as { id?: unknown }).id)))) } as unknown as GameSettingsState;
}

/** What a locked Quick Setup line says under the control: the reason, plus the choice waiting for the next match if there is one. */
export function v101RuleLockHint(settings: unknown, key: string): string {
  const waiting = v101PendingRuleValue(settings, key);
  if (waiting === undefined) return V101_RULE_LOCK_REASON;
  const text = key === 'totalDays' ? `${String(waiting)} days` : (WIN_METRIC_LABELS[normalizeWinMetric(waiting)] || String(waiting));
  return `${V101_RULE_LOCK_REASON} Waiting for your next match: ${text}.`;
}

/** The small hint line under a locked control (renders nothing when the control is editable). */
export function V101RuleLockNote({ ruleKey, settings }: { ruleKey: string; settings: unknown }): React.ReactElement | null {
  if (!v101LiveRuleLockActive() || !V101_LOCKED_SETTING_KEYS.includes(ruleKey)) return null;
  return <div className="text-xs opacity-80 mt-1" data-testid={`v101-rule-lock-${ruleKey}`} role="note">🔒 {v101RuleLockHint(settings, ruleKey)}</div>;
}

/** True when `edits` would change a frozen settings rule (Victory Goal or Game Length) away from what `settings` holds. */
export function v101EditsTouchLockedRules(settings: unknown, edits: unknown): boolean {
  if (!settings || typeof settings !== 'object' || !edits || typeof edits !== 'object') return false;
  const live = settings as Record<string, unknown>;
  const wanted = edits as Record<string, unknown>;
  return V101_LOCKED_SETTING_KEYS.some(key => key in wanted && wanted[key] !== undefined && !settingsValuesEqual(live[key], v101CleanRuleValue(key, wanted[key])));
}

// ---- Part 2: the Game Length label says what happens ---------------------------------------------------------------------------
// A match ends when day totalDays would begin, so "30 days" is 29 played days. The label says both, for every match (the
// stored Game Length and the moment the match ends are unchanged, so old matches and saves play as before).
/** Quick Setup's slider label: "Game Length: 30 days (you play 29)". */
export function v101GameLengthLabel(totalDays: number): string {
  const n = Math.floor(Number(totalDays));
  return Number.isFinite(n) && n >= 2 ? `Game Length: ${n} days (you play ${matchLengthInDays(n)})` : `Game Length: ${String(totalDays)} days`;
}
/** The Core Gameplay slider's label: "Total Days: 30 (you play 29)". */
export function v101TotalDaysLabel(totalDays: number): string {
  const n = Math.floor(Number(totalDays));
  return Number.isFinite(n) && n >= 2 ? `Total Days: ${n} (you play ${matchLengthInDays(n)})` : `Total Days: ${String(totalDays)}`;
}

// ---- Part 3: a debuff of N days costs its target N of its OWN turns -------------------------------------------------------------
// One-on-one modes tick the human's debuffs once, at their End Turn, and the rival's once at the day rollover, so N days
// is N turns for both. Team modes ticked the human at End Turn AND every actor again at the rollover: the human acts first,
// so an opposing AI's sabotage (cast after the human moved) lost a day at the rollover before the human ever played under
// it; Rumors, Market Panic and Customs Hold (1 day) never bit and a 2-day debuff lasted one. In a V10.1 team match the
// rollover is the only tick, and a debuff cast on an actor that has ALREADY played this round (it sits earlier in the turn
// order than the caster) gets one extra day to cover the rollover that comes before its next turn.
/** Days a debuff cast on `targetId` by `casterId` is stored with. Unchanged outside a V10.1 team match. */
export function v101SabotageDuration(gameState: unknown, casterId: string, targetId: string, duration: number): number {
  const base = Number(duration);
  if (!gameState || typeof gameState !== 'object' || !isV101Match(gameState)) return base;
  const gs = gameState as { selectedMode?: unknown; turnOrder?: unknown };
  if (!isTeamModeSelection(gs.selectedMode as GameModeSelection)) return base;
  const order = Array.isArray(gs.turnOrder) ? gs.turnOrder : [];
  const caster = order.indexOf(casterId);
  const target = order.indexOf(targetId);
  return caster >= 0 && target >= 0 && target < caster ? base + 1 : base;
}

/** Does the human's End Turn tick their debuffs? Yes everywhere except a V10.1 team match, where the day rollover does it. */
export function v101HumanEndTurnTicksDebuffs(gameState: unknown, teamMode: boolean): boolean {
  return !(teamMode && isV101Match(gameState));
}

// ---- Part 4: a Single Player run is "RUN COMPLETE" with its grade, not a VICTORY ------------------------------------------------
// Single Player has no target and no rival, so its day-limit ending is always stored as playerWon: true (saves, the journal and
// the campaign read it that way and keep doing so). A grade-D run under a VICTORY banner told the player they had won
// something nobody defined. In a V10.1 match the banner says what happened and the grade sits right under it.
const V101_SOLO_GRADE_WORDS: Readonly<Record<string, string>> = {
  S: 'your starting cash grew tenfold or more',
  A: 'your starting cash grew at least fivefold',
  B: 'your starting cash at least doubled',
  C: 'you finished level with, or a little ahead of, where you started',
  D: 'you finished below where you started',
  F: 'you went bankrupt'
};

/** The headline and result line of a finished Single Player run in a V10.1 match; null for any other match or ending (the banner stays as it was). */
export function v101SoloRunResult(gameState: unknown, solo: boolean, endCause: string | null | undefined, grade: string | null | undefined): { headline: string; line: string } | null {
  if (!solo || !isV101Match(gameState)) return null;
  if (endCause && endCause !== 'day_limit') return null; // a bankruptcy keeps MATCH OVER
  const g = typeof grade === 'string' && V101_SOLO_GRADE_WORDS[grade] ? grade : null;
  return { headline: 'RUN COMPLETE', line: g ? `Run grade ${g}: ${V101_SOLO_GRADE_WORDS[g]}.` : 'Your run is finished. There is no rival and no target in Single Player: the grade below says how it went.' };
}

// ---- Part 5: the bankruptcy test counts what every message says -------------------------------------------------------------------
// One-on-one matches test the player's cash against $50. Team modes tested team cash MINUS every member's loans, while the
// warnings, the end line and the advice all said "cash under $50": a loan adds the same amount to cash and debt, so it could
// never cure the streak, and a team that held $300 with one $500 loan lost the match three day-ends later. In a V10.1 match
// the team streak counts the team's cash (the sum of what its members hold), like the one-on-one rule and every message.
// The team's net-of-loans figure stays what it was for the cash win metric and the loan-exploit guard (V9.1 C8).
// The safety net that sells a broke actor's stock reads the same cash (each actor's own money), so it raises exactly the number the test reads.
/** The team cash the bankruptcy streak is tested on: the team's gross cash in a V10.1 match, cash after loans in an older one. */
export function v101TeamBankruptcyCash(gameState: unknown, teamGrossCash: number, teamNetCash: number): number {
  return isV101Match(gameState) ? teamGrossCash : teamNetCash;
}

/** The streak after one day-end: one more when the tested team cash is under the threshold, else back to 0. advanceDay and the tests both call this. */
export function v101TeamBankruptcyStreak(gameState: unknown, teamGrossCash: number, teamNetCash: number, previousStreak: number): number {
  return v101TeamBankruptcyCash(gameState, teamGrossCash, teamNetCash) < BANKRUPTCY_THRESHOLD ? Math.max(0, Math.floor(Number(previousStreak) || 0)) + 1 : 0;
}

/** The two warnings before a team bankruptcy (streak 1 and 2), for either side. Older matches say what they test: cash after loans. */
export function v101TeamBankruptcyNotice(gameState: unknown, side: 'player' | 'rival', streak: 1 | 2, testedCash: number): string {
  if (isV101Match(gameState)) {
    if (side === 'player') return streak === 1 ? '⚠️ Team funds critically low. Three days under $50 triggers bankruptcy.' : '⚠️ One day until team bankruptcy! Improve cash above $50.';
    return streak === 1 ? '🤖 The opposing team is broke. Three days under $50 will end the game.' : '🤖 The opposing team has one day to avoid bankruptcy!';
  }
  const figure = fmtMoney(testedCash);
  if (side === 'player') return streak === 1 ? `⚠️ Team cash after loans is ${figure}. Three day-ends under $50 (cash minus loans) trigger bankruptcy.` : `⚠️ One day until team bankruptcy! Team cash after loans must be above $50 (it is ${figure}).`;
  return streak === 1 ? '🤖 The opposing team is broke once its loans are counted. Three day-ends under $50 will end the game.' : '🤖 The opposing team has one day to avoid bankruptcy!';
}

/** Does the end line say "cash" or "cash after loans"? After loans for a team match that is not a V10.1 match. */
export function v101BankruptcyCashAfterLoans(gameState: unknown, teamMode: boolean): boolean {
  return teamMode && !isV101Match(gameState);
}

// ---- Part 6: the two flagship scenarios do what they promise -------------------------------------------------------------------------
// Red Dust Harvest said "settling massive debt" and set the objective "Clear all starting debt obligations", but it defined no
// starting loans, so the objective was complete on day 1; Hyper-Inflation Survival promised "severe economic turbulence" and had
// no inflation rule at all. In a V10.1 match the first starts with two real loans (the same size as Cash Crisis's) and the
// objective counts loans and advanced loans; the second makes shop and investment prices 25% dearer for BOTH sides (the
// existing priceInflationPct every price already reads). Scenario records, ids and old saves are untouched.
export const V101_RED_DUST_STARTING_LOANS: ReadonlyArray<{ id: string; amount: number; accrued: number }> = [
  { id: 'v101_red_dust_loan_1', amount: LOAN_AMOUNT, accrued: 0 },
  { id: 'v101_red_dust_loan_2', amount: LOAN_AMOUNT, accrued: 0 }
];
export const V101_HYPER_INFLATION_PCT = 0.25;

/** Debts a scenario's player starts with on top of what the content layer deals: Red Dust's, in a V10.1 (not Classic) match. */
export function v101ScenarioStartingLoans(scenarioId: string, settings: { classicRulesV100?: unknown } | null | undefined): Array<{ id: string; amount: number; accrued: number }> {
  if (v101RulesVersionForNewMatch(settings) < V101_RULES_VERSION) return [];
  return scenarioId === 'red_dust_harvest' ? V101_RED_DUST_STARTING_LOANS.map(loan => ({ ...loan })) : [];
}

/** The price inflation (a fraction added to the cost multiplier of both sides) a scenario runs with: Hyper-Inflation's, in a V10.1 (not Classic) match. */
export function v101ScenarioInflationPct(scenarioId: string, settings: { classicRulesV100?: unknown } | null | undefined): number {
  if (v101RulesVersionForNewMatch(settings) < V101_RULES_VERSION) return 0;
  return scenarioId === 'hyper_inflation_survival' ? V101_HYPER_INFLATION_PCT : 0;
}

/** "Clear all debt": no simple loans, and, in a V10.1 match, no advanced loans either. */
export function v101DebtIsCleared(gameState: unknown, actor: { loans?: unknown; advancedLoans?: unknown } | null | undefined): boolean {
  const simple = Array.isArray(actor?.loans) ? (actor?.loans as unknown[]).length : 0;
  const advanced = Array.isArray(actor?.advancedLoans) ? (actor?.advancedLoans as unknown[]).length : 0;
  return simple === 0 && (!isV101Match(gameState) || advanced === 0);
}

// ---- Self-tests (v101ru) ----------------------------------------------------------------------------------------------------------
// <<V101-SLOT RULES end>>

