// <imports> written by `npm run imports`: do not edit this block
import React, { useMemo, useState } from 'react';
import { AI_DIFFICULTY_PROFILES, CHARACTERS } from '../data/regions-challenges-goods';
import { type GameModeSelection, type WinMetric } from '../data/types';
import { V115_CONTESTED_LABEL } from '../data/default-settings';
import { GameplayRngRegistry, WIN_METRIC_LABELS, WIN_METRIC_OPTIONS } from '../core/helpers';
import { EXPERIENCE_MODES, type ExperienceMode } from '../advice/experience-modes';
import { matchShapeHash } from '../rules/match-shape';
import { fmtMoney, v99ReadJson, type V99StorageLike, v99WriteJson } from '../data/foundations-v99';
import {
  GRAND_TOUR_METRIC_LABEL, MATCH_END_CAUSES, MATCH_SEED_MAX, type MatchEndCause, type MatchEndRecord, matchLengthInDays, matchTurnsPlayed,
  readScenarioRecords, recordScenarioCompletion, sanitizeMatchSeed, SCENARIO_RECORD_STORAGE_KEY, type ScenarioRecordEntry,
} from '../rival/match-flow';
import { sanitizeRulesVersion } from '../data/foundations-v100';
import { dailyRulesForDate, describeV101DailyRules, isV101DailyCode, type V101DailyChallengeRecord, type V101DailyRules, v101DailyStartFor } from '../rules/content-and-daily';
import { CONTESTED_RULES_VERSION, V115_RULES_VERSION } from '../data/foundations-v115';
import { V120_CONTESTED_RULES_VERSION, V120_RULES_VERSION } from '../data/foundations-v120';
// </imports>
// ============================================================================
// SECTION 20AW: V9.9 MATCH JOURNAL & DAILY SEED (new feature, off by default)
// ----------------------------------------------------------------------------
// A journal of finished matches kept on this device (results, personal bests), a way to replay a match's seed, and
// a daily seed that is the same for everyone on a given day.
// Gating: matchJournalEnabled (default OFF, profile-scoped; read with `=== true`). Off: nothing is recorded and no
// journal or daily-seed UI is shown. Recording a result never changes the match it describes.
// Suite v99mj (runV99MatchJournalSelfTests).
// ============================================================================

// ---- What the journal holds ---------------------------------------------------------------------------------------------
// One entry per FINISHED match (the end screen was reached: day limit, bankruptcy, mercy rule, finale, scenario
// result). A match that was left ("Leave match") never reaches the end screen and is not recorded. The entry is
// built from the one source of truth the end screen shows (evaluateWinConditionOutcome + readMatchEnd, SECTION 20AS).
// Persistence: its own localStorage key, a versioned record { version: 1, nextId, entries } read through a tolerant
// sanitizer; every helper takes the storage as a parameter. Nothing here is part of a save file.
// Determinism: nothing draws from the live RNG. The daily seed is a hash of a date key through a private
// GameplayRngRegistry (the construction deriveMatchSeed uses); the clock is read only by the UI layer, which passes
// the date key and the display timestamp in.
// Bests, record and streaks are DERIVED from the entries (never stored), so they cannot disagree with the list; the
// cap therefore drops the oldest entry that holds no personal best and no daily best first.
// Wiring in SECTION 21 (each marked `// V9.9 (SECTION 20AW): …`): one block after the scenario-records effect (the
// journal state, the filing effect built on fileFinishedMatch, the seed start `wpMjStart`, "Clear journal"), the card
// at the very end of renderMenu, and one block on each end screen (under the outcome). Nothing was added to a save,
// to the settings registries or to the match-scoped ref list (the journal's refs are keyed on the match epoch).

export const MATCH_JOURNAL_STORAGE_KEY = 'aussie-adventure.v99.match-journal';
export const MATCH_JOURNAL_VERSION = 1;
export const MATCH_JOURNAL_MAX_ENTRIES = 100;
/** Entries kept from a journal written by a newer version of the game (it is shown, never rewritten). */
const MATCH_JOURNAL_FOREIGN_READ_LIMIT = 500;

export const MATCH_JOURNAL_MODES: readonly GameModeSelection[] = ['single', 'ai', 'grand_tour', 'team_human_ai_vs_ai_ai', 'team_ai_vs_ai', 'scenario'];
/** 'completed': a Single Player run that reached its end (there is no rival to beat). 'watched': an AI-vs-AI simulation. */
export type MatchJournalOutcome = 'win' | 'loss' | 'completed' | 'watched';
export const MATCH_JOURNAL_OUTCOMES: readonly MatchJournalOutcome[] = ['win', 'loss', 'completed', 'watched'];
/** What the two scores measure: the match's win condition, or passport stamps in Grand Tour. */
export type MatchJournalMetric = WinMetric | 'stamps';
export const MATCH_JOURNAL_METRICS: readonly MatchJournalMetric[] = ['money', 'netWorth', 'regions', 'challenges', 'stamps'];

export interface MatchJournalEntry {
  /** Unique within the journal; ids only grow. */
  id: number;
  /** When the match ended (ms since 1970, from the UI layer). Display only — nothing is computed from it. */
  at: number | null;
  mode: GameModeSelection;
  experienceMode: ExperienceMode | null;
  /** The rival's difficulty key ('' in Single Player). */
  difficulty: string;
  /** The player's character, by name. */
  character: string;
  /** The seed the match ran on; null for a match started before V9.9 (no "play this seed again"). */
  seed: number | null;
  winMetric: MatchJournalMetric;
  playerScore: number;
  /** Null in Single Player. */
  rivalScore: number | null;
  outcome: MatchJournalOutcome;
  /** How the match ended (SECTION 20AS's record); null when none was recorded. */
  endCause: MatchEndCause | null;
  daysPlayed: number;
  /** The match length that was configured, in days played (matchLengthInDays); 0 when unknown. */
  matchLength: number;
  scenarioId: string | null;
  /** The scenario's title when the match was filed (so the list can name it even if the scenario is later removed). */
  scenarioTitle: string | null;
  /** The date key this match was the daily seed of, or null. */
  dailyKey: string | null;
  /** V10.1 (SECTION 20BJ): the Daily Challenge's shareable rules code (AUS-YYYYMMDD-XXXX) when the match ran on the fixed daily rules; absent otherwise (and in every older entry). */
  dailyCode?: string;
  /** True for a chapter of The Long Rivalry. */
  campaign: boolean;
  /** V10.1 (SECTION 20BD): the player's actions per day when the match was filed; absent in an entry filed before V10.1 (its own bucket for bests). */
  actionsPerDay?: number;
  /** V11.5: the stamp of the rules the match was played by; absent in an entry filed before V11.5. */
  rules?: number;
  /** V12.0: the rival's character, by name, so that the match can be dealt again exactly; absent without a rival of one's own and in older entries. */
  rival?: string;
  /** V12.0: a finished match that was taken up again on the morning of this day. Its first ending has been counted already, so it stands in the list but in no record and no best. */
  playedOn?: number;
}
/** An entry before it is filed: everything but the id and the display timestamp. */
export type MatchJournalDraft = Omit<MatchJournalEntry, 'id' | 'at'>;
/** The record behind MATCH_JOURNAL_STORAGE_KEY. Entries are stored oldest first. */
export interface MatchJournalRecord { version: number; nextId: number; entries: MatchJournalEntry[] }

export function emptyMatchJournal(): MatchJournalRecord {
  return { version: MATCH_JOURNAL_VERSION, nextId: 1, entries: [] };
}

/** True when the journal was written by a newer version of the game: this build shows it and leaves it alone. */
export function matchJournalIsReadOnly(record: MatchJournalRecord): boolean {
  return record.version > MATCH_JOURNAL_VERSION;
}

// ---- Date keys and the daily seed ------------------------------------------------------------------------------------------
const MATCH_JOURNAL_DAY_MS = 86400000;
/** The whole-day count of a calendar date (pure arithmetic on the given numbers; no clock). */
function matchJournalDayNumber(year: number, month: number, day: number): number {
  return Math.round(Date.UTC(year, month - 1, day) / MATCH_JOURNAL_DAY_MS);
}
function matchJournalDateParts(key: string): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return null;
  const year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
  if (year < 1970 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const back = new Date(Date.UTC(year, month - 1, day));
  return back.getUTCFullYear() === year && back.getUTCMonth() === month - 1 && back.getUTCDate() === day ? { year, month, day } : null;
}
/** 'YYYY-MM-DD' for a real calendar date. */
export function matchJournalDateKey(year: number, month: number, day: number): string | null {
  if (![year, month, day].every(n => Number.isInteger(n))) return null;
  const pad = (n: number, width: number) => String(n).padStart(width, '0');
  const key = `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
  return matchJournalDateParts(key) ? key : null;
}
export function isMatchJournalDateKey(value: unknown): value is string {
  return typeof value === 'string' && matchJournalDateParts(value) !== null;
}
/** The date key of a Date, in the player's own calendar (the day changes at their midnight). The caller supplies the Date. */
export function matchJournalDateKeyOf(date: Date | null | undefined): string | null {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) return null;
  return matchJournalDateKey(date.getFullYear(), date.getMonth() + 1, date.getDate());
}
/** The date key `deltaDays` after (or before) `key`; null for a malformed key. */
export function shiftMatchJournalDateKey(key: string, deltaDays: number): string | null {
  const parts = matchJournalDateParts(key);
  if (!parts || !Number.isFinite(deltaDays)) return null;
  const shifted = new Date((matchJournalDayNumber(parts.year, parts.month, parts.day) + Math.trunc(deltaDays)) * MATCH_JOURNAL_DAY_MS);
  return matchJournalDateKey(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, shifted.getUTCDate());
}
/** `key` and the days before it, newest first (the days a daily match that just ended may have been started on). */
export function recentMatchJournalDateKeys(key: string | null, count: number = 3): string[] {
  const out: string[] = [];
  if (!isMatchJournalDateKey(key)) return out;
  for (let i = 0; i < Math.max(1, Math.floor(count)); i++) { const k = shiftMatchJournalDateKey(key, -i); if (k) out.push(k); }
  return out;
}

/** The daily match is always this mode and this rival, so one day's scores can be compared. */
export const MATCH_JOURNAL_DAILY_MODE: GameModeSelection = 'ai';
export const MATCH_JOURNAL_DAILY_DIFFICULTY = 'medium';

/**
 * The seed of the daily match for a date key: the same for every player and every launch on that date, different from
 * day to day, 1..MATCH_SEED_MAX. A hash of the key through a private registry — no clock, no Math.random, and the live
 * game's streams are never touched. Null for anything that is not a real 'YYYY-MM-DD' date.
 */
export function dailySeedForDateKey(dateKey: unknown): number | null {
  if (!isMatchJournalDateKey(dateKey)) return null;
  const registry = new GameplayRngRegistry(matchShapeHash(`daily:${dateKey}`) || 1);
  return Math.min(MATCH_SEED_MAX, Math.floor(registry.draw('TeamDraft') * MATCH_SEED_MAX) + 1);
}

/** The date (among `candidateKeys`) whose daily match this was: the daily mode and rival, on that date's seed. Null otherwise. */
export function resolveMatchJournalDailyKey(match: { seed: number | null; mode: unknown; difficulty: unknown }, candidateKeys: readonly string[]): string | null {
  if (match.seed === null || match.mode !== MATCH_JOURNAL_DAILY_MODE || match.difficulty !== MATCH_JOURNAL_DAILY_DIFFICULTY) return null;
  return candidateKeys.find(key => dailySeedForDateKey(key) === match.seed) ?? null;
}

/** A seed typed by the player ("12345", "#12345", "1,234,567"): a whole number 1..MATCH_SEED_MAX, or null. */
export function parseMatchJournalSeedInput(text: unknown): number | null {
  if (typeof text !== 'string' && typeof text !== 'number') return null;
  const digits = String(text).trim().replace(/^#/, '').replace(/[,_\s]/g, '');
  if (!/^\d{1,10}$/.test(digits)) return null;
  const seed = sanitizeMatchSeed(Number(digits));
  return seed !== null && seed <= MATCH_SEED_MAX ? seed : null;
}

// ---- Reading and writing -----------------------------------------------------------------------------------------------
const matchJournalText = (value: unknown, max: number): string => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const matchJournalFinite = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null);

/** A well-formed entry, or null. Damaged optional fields fall back to "unknown"; a damaged core (id, mode, outcome, score, metric) drops the entry. */
export function sanitizeMatchJournalEntry(raw: unknown): MatchJournalEntry | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as { readonly [key: string]: unknown };
  const id = typeof r.id === 'number' && Number.isSafeInteger(r.id) && r.id >= 1 ? r.id : null;
  const mode = MATCH_JOURNAL_MODES.find(m => m === r.mode);
  const outcome = MATCH_JOURNAL_OUTCOMES.find(o => o === r.outcome);
  const winMetric = MATCH_JOURNAL_METRICS.find(m => m === r.winMetric);
  const playerScore = matchJournalFinite(r.playerScore);
  if (id === null || !mode || !outcome || !winMetric || playerScore === null) return null;
  const at = matchJournalFinite(r.at);
  const daysPlayed = matchJournalFinite(r.daysPlayed);
  const matchLength = matchJournalFinite(r.matchLength);
  const actionsPerDay = matchJournalFinite(r.actionsPerDay); // V10.1 (SECTION 20BD)
  const rules = sanitizeRulesVersion(r.rules);
  const scenarioId = matchJournalText(r.scenarioId, 80);
  return {
    ...matchJournalRival(r.rival),
    id,
    at: at !== null && at >= 0 ? Math.floor(at) : null,
    mode,
    experienceMode: EXPERIENCE_MODES.find(m => m === r.experienceMode) ?? null,
    difficulty: mode === 'single' ? '' : matchJournalText(r.difficulty, 24),
    character: matchJournalText(r.character, 40),
    seed: sanitizeMatchSeed(r.seed),
    winMetric,
    playerScore,
    rivalScore: mode === 'single' ? null : matchJournalFinite(r.rivalScore),
    outcome,
    endCause: MATCH_END_CAUSES.find(c => c === r.endCause) ?? null,
    daysPlayed: daysPlayed !== null ? Math.max(1, Math.floor(daysPlayed)) : 1,
    matchLength: matchLength !== null ? Math.max(0, Math.floor(matchLength)) : 0,
    scenarioId: scenarioId || null,
    scenarioTitle: (scenarioId && matchJournalText(r.scenarioTitle, 80)) || null,
    dailyKey: isMatchJournalDateKey(r.dailyKey) ? r.dailyKey : null,
    ...(isV101DailyCode(r.dailyCode) && isMatchJournalDateKey(r.dailyKey) ? { dailyCode: r.dailyCode } : {}), // V10.1 (SECTION 20BJ): optional; only kept with a real date key
    campaign: r.campaign === true,
    ...(actionsPerDay !== null && actionsPerDay >= 1 ? { actionsPerDay: Math.min(50, Math.floor(actionsPerDay)) } : {}),
    ...(rules !== null ? { rules } : {}),
    ...matchPlayedOn(r.playedOn)
  };
}
/** The day on whose morning a finished match was taken up again: kept with the match and with its entry in the list. */
export const matchPlayedOn = (day: unknown): { playedOn?: number } => (typeof day === 'number' && Number.isInteger(day) && day >= 1 ? { playedOn: day } : {});

/** A well-formed journal from anything: garbage reads as an empty journal, damaged entries are dropped, the cap holds. */
export function sanitizeMatchJournal(raw: unknown): MatchJournalRecord {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return emptyMatchJournal();
  const r = raw as { version?: unknown; nextId?: unknown; entries?: unknown };
  if (typeof r.version !== 'number' || !Number.isSafeInteger(r.version) || r.version < 1) return emptyMatchJournal();
  const seen = new Set<number>();
  const entries: MatchJournalEntry[] = [];
  (Array.isArray(r.entries) ? r.entries : []).forEach(value => {
    const entry = sanitizeMatchJournalEntry(value);
    if (!entry || seen.has(entry.id)) return;
    seen.add(entry.id);
    entries.push(entry);
  });
  const foreign = r.version > MATCH_JOURNAL_VERSION;
  const kept = foreign ? entries.slice(-MATCH_JOURNAL_FOREIGN_READ_LIMIT) : trimMatchJournalEntries(entries, MATCH_JOURNAL_MAX_ENTRIES);
  const highest = entries.reduce((max, e) => Math.max(max, e.id), 0);
  const storedNext = typeof r.nextId === 'number' && Number.isSafeInteger(r.nextId) && r.nextId >= 1 ? r.nextId : 1;
  return { version: r.version, nextId: Math.max(storedNext, highest + 1), entries: kept };
}

/** This device's journal. Missing, blocked or corrupt storage reads as an empty journal. */
export function readMatchJournal(storage: V99StorageLike | null): MatchJournalRecord {
  return sanitizeMatchJournal(v99ReadJson(storage, MATCH_JOURNAL_STORAGE_KEY));
}

/** Stores the journal. False (never throws) when storage is blocked or full, or when the journal belongs to a newer version. */
export function writeMatchJournal(storage: V99StorageLike | null, record: MatchJournalRecord): boolean {
  if (matchJournalIsReadOnly(record)) return false;
  return v99WriteJson(storage, MATCH_JOURNAL_STORAGE_KEY, record);
}

/** Removes the journal from this device (the player asked for it). False when storage is blocked. */
export function clearMatchJournal(storage: V99StorageLike | null): boolean {
  if (!storage) return false;
  // W4A (final review, f2-05): the scenario ticks are part of the journal and go with it.
  try { storage.removeItem(MATCH_JOURNAL_STORAGE_KEY); storage.removeItem(SCENARIO_RECORD_STORAGE_KEY); return true; } catch { return false; }
}

// ---- Bests, the cap, filing an entry --------------------------------------------------------------------------------------
/**
 * What a score is comparable with: the same mode, rival difficulty, character, win metric and match length, and since V11.5 the same rules. Null for
 * results that hold no personal best: a simulation the player only watched, and scenarios (their records are the
 * scenario records of SECTION 20AS).
 */
export function matchJournalBestKey(entry: Pick<MatchJournalEntry, 'mode' | 'difficulty' | 'character' | 'winMetric' | 'matchLength' | 'outcome' | 'playedOn'> & { actionsPerDay?: number; rules?: number }): string | null {
  if (entry.playedOn !== undefined || entry.outcome === 'watched' || entry.mode === 'scenario' || entry.mode === 'team_ai_vs_ai') return null;
  // V10.1 (SECTION 20BD): a 2-action match and a 10-action match are not comparable; an entry filed before V10.1 has no figure and keeps its own bucket.
  const actions = typeof entry.actionsPerDay === 'number' && entry.actionsPerDay >= 1 ? [`a${entry.actionsPerDay}`] : [];
  const rules = (entry.rules ?? 0) >= V115_RULES_VERSION ? [`r${entry.rules}`] : []; // the characters were balanced anew, and a contested match pays more
  return [entry.mode, entry.mode === 'single' ? '' : entry.difficulty, entry.character, entry.winMetric, entry.matchLength, ...actions, ...rules].join('|');
}

export interface MatchJournalBest { key: string; best: MatchJournalEntry; plays: number; lastId: number }

/** The personal best of every setup that has one: the highest score (the earliest match keeps a tie). Most recently played setup first. */
export function matchJournalBests(entries: readonly MatchJournalEntry[]): MatchJournalBest[] {
  const byKey = new Map<string, MatchJournalBest>();
  entries.forEach(entry => {
    const key = matchJournalBestKey(entry);
    if (key === null) return;
    const held = byKey.get(key);
    if (!held) { byKey.set(key, { key, best: entry, plays: 1, lastId: entry.id }); return; }
    const better = entry.playerScore > held.best.playerScore || (entry.playerScore === held.best.playerScore && entry.id < held.best.id);
    byKey.set(key, { key, best: better ? entry : held.best, plays: held.plays + 1, lastId: Math.max(held.lastId, entry.id) });
  });
  return [...byKey.values()].sort((a, b) => b.lastId - a.lastId);
}

/** The best run of each day's daily match, per win metric (the earliest run keeps a tie). */
function matchJournalDailyBestIds(entries: readonly MatchJournalEntry[]): number[] {
  const best = new Map<string, MatchJournalEntry>();
  entries.forEach(entry => {
    if (entry.dailyKey === null || entry.playedOn !== undefined) return;
    const key = `${entry.dailyKey}|${entry.winMetric}`;
    const held = best.get(key);
    if (!held || entry.playerScore > held.playerScore || (entry.playerScore === held.playerScore && entry.id < held.id)) best.set(key, entry);
  });
  return [...best.values()].map(e => e.id);
}

/**
 * Keeps at most `cap` entries. The oldest entry that holds neither a personal best nor a daily best goes first, so a
 * best is not forgotten because the list filled up; only when every entry holds one does the oldest go. The newest
 * entry always stays.
 */
export function trimMatchJournalEntries(entries: readonly MatchJournalEntry[], cap: number = MATCH_JOURNAL_MAX_ENTRIES): MatchJournalEntry[] {
  const limit = Math.max(1, Math.floor(Number.isFinite(cap) ? cap : MATCH_JOURNAL_MAX_ENTRIES));
  if (entries.length <= limit) return entries.slice();
  const keep = new Set<number>([...matchJournalBests(entries).map(b => b.best.id), ...matchJournalDailyBestIds(entries), entries[entries.length - 1].id]);
  let overflow = entries.length - limit;
  const out = entries.filter(entry => { if (overflow > 0 && !keep.has(entry.id)) { overflow -= 1; return false; } return true; });
  return overflow > 0 ? out.slice(overflow) : out;
}

export interface MatchJournalFiling { record: MatchJournalRecord; id: number | null; added: boolean }

/**
 * Files a finished match. `id` null adds a new entry (and applies the cap); an id the journal holds replaces that
 * entry's facts and keeps its id and timestamp — the end screen's result is filed once and corrected in place, never
 * filed twice. Pure. A read-only journal and a malformed draft come back unchanged with id null.
 */
export function upsertMatchJournalEntry(record: MatchJournalRecord, draft: MatchJournalDraft, at: number | null, id: number | null): MatchJournalFiling {
  if (matchJournalIsReadOnly(record)) return { record, id: null, added: false };
  const existing = id !== null ? record.entries.find(e => e.id === id) ?? null : null;
  const entry = sanitizeMatchJournalEntry({ ...draft, id: existing ? existing.id : record.nextId, at: existing ? existing.at : at });
  if (!entry) return { record, id: null, added: false };
  if (existing) return { record: { ...record, entries: record.entries.map(e => (e.id === entry.id ? entry : e)) }, id: entry.id, added: false };
  return { record: { version: record.version, nextId: record.nextId + 1, entries: trimMatchJournalEntries([...record.entries, entry], MATCH_JOURNAL_MAX_ENTRIES) }, id: entry.id, added: true };
}

/**
 * Files a finished match in this device's journal (read, upsert, write). Never throws. `saved` is false when storage
 * is blocked or full — the returned record still holds the entry, so the session can go on showing it; the caller
 * passes that record back as `unsavedSession` next time, so the session's journal keeps growing without storage.
 */
export function recordMatchInJournal(storage: V99StorageLike | null, draft: MatchJournalDraft, at: number | null, id: number | null, unsavedSession: MatchJournalRecord | null = null): MatchJournalFiling & { saved: boolean } {
  const filing = upsertMatchJournalEntry(unsavedSession ?? readMatchJournal(storage), draft, at, id);
  return { ...filing, saved: filing.id !== null && writeMatchJournal(storage, filing.record) };
}

// ---- Building an entry from a finished match -----------------------------------------------------------------------------
export interface MatchJournalDraftInput {
  selectedMode: unknown;
  /** A scenario is being played (selectedMode 'scenario', or scenario rules are active). */
  scenarioActive: boolean;
  scenarioId: unknown;
  scenarioTitle?: unknown;
  /** The scenario's own verdict, as its end screen shows it; null when no scenario is active. */
  scenarioVictory: boolean | null;
  experienceMode: unknown;
  difficulty: unknown;
  characterName: unknown;
  seed: number | null;
  winCondition: unknown;
  /** evaluateWinConditionOutcome() — the result every end screen shows. */
  outcome: { playerWon: boolean; playerValue: number; aiValue: number; endCause: MatchEndCause | null };
  matchEnd: MatchEndRecord | null;
  day: number;
  totalDays: number;
  /** Today's date key and the days just before it (from the UI layer), newest first. */
  dailyCandidateKeys: readonly string[];
  campaignChapter: boolean;
  /** V10.1 (SECTION 20BJ): the Daily Challenge this match was started as (gameState.dailyChallenge), or null/absent. */
  dailyChallenge?: V101DailyChallengeRecord | null;
  /** V10.1 (SECTION 20BD): the player's actions per day (optional; the bests are kept apart by it). */
  actionsPerDay?: number | null;
  /** V11.5: the match's rules stamp (the bests are kept apart by it too). */
  rules?: unknown;
  /** V12.0: the rival's character. */
  rivalName?: unknown;
  /** V12.0: see MatchJournalEntry.playedOn. */
  playedOn?: unknown;
}
const matchJournalRival = (name: unknown): { rival?: string } => { const rival = matchJournalText(name, 40); return rival === '' ? {} : { rival }; };

/** The journal entry of a finished match, without id and timestamp. Null when the mode is unknown. */
export function buildMatchJournalDraft(input: MatchJournalDraftInput): MatchJournalDraft | null {
  const mode: GameModeSelection | undefined = input.scenarioActive ? 'scenario' : MATCH_JOURNAL_MODES.find(m => m === input.selectedMode);
  if (!mode) return null;
  const solo = mode === 'single';
  const won = mode === 'scenario' && input.scenarioVictory !== null ? input.scenarioVictory : Boolean(input.outcome.playerWon);
  const outcome: MatchJournalOutcome = mode === 'team_ai_vs_ai' ? 'watched' : solo && won ? 'completed' : won ? 'win' : 'loss';
  const winMetric: MatchJournalMetric = mode === 'grand_tour' ? 'stamps' : (WIN_METRIC_OPTIONS.find(m => m === input.winCondition) ?? 'money');
  const difficulty = solo ? '' : matchJournalText(input.difficulty, 24);
  const seed = sanitizeMatchSeed(input.seed);
  const scenarioId = mode === 'scenario' ? matchJournalText(input.scenarioId, 80) : '', rules = sanitizeRulesVersion(input.rules);
  return {
    mode,
    experienceMode: EXPERIENCE_MODES.find(m => m === input.experienceMode) ?? null,
    difficulty,
    character: matchJournalText(input.characterName, 40),
    seed,
    winMetric,
    playerScore: Number(input.outcome.playerValue) || 0,
    rivalScore: solo ? null : (Number(input.outcome.aiValue) || 0),
    outcome,
    endCause: MATCH_END_CAUSES.find(c => c === input.outcome.endCause) ?? null,
    daysPlayed: matchTurnsPlayed(input.matchEnd, input.day, input.totalDays),
    matchLength: Number.isFinite(Number(input.totalDays)) && Number(input.totalDays) >= 2 ? matchLengthInDays(input.totalDays) : 0,
    scenarioId: scenarioId || null,
    scenarioTitle: (scenarioId && matchJournalText(input.scenarioTitle, 80)) || null,
    // V10.1 (SECTION 20BJ): a match started as the fixed-rules Daily files under its own date and rules code (its rival is not always Medium, so the seed test below cannot name it).
    dailyKey: input.dailyChallenge ? input.dailyChallenge.dateKey : resolveMatchJournalDailyKey({ seed, mode, difficulty }, input.dailyCandidateKeys),
    ...(input.dailyChallenge ? { dailyCode: input.dailyChallenge.code } : {}),
    campaign: input.campaignChapter === true,
    ...(typeof input.actionsPerDay === 'number' && Number.isFinite(input.actionsPerDay) && input.actionsPerDay >= 1 ? { actionsPerDay: Math.min(50, Math.floor(input.actionsPerDay)) } : {}),
    ...(rules !== null ? { rules } : {}),
    ...(mode === 'ai' || mode === 'grand_tour' ? matchJournalRival(input.rivalName) : {}),
    ...matchPlayedOn(input.playedOn)
  };
}

// ---- Derived views -------------------------------------------------------------------------------------------------------
/** Counts in the win–loss record: a win or a loss against a rival (Single Player runs and watched simulations do not). */
export function matchJournalCountsInRecord(entry: Pick<MatchJournalEntry, 'mode' | 'outcome' | 'playedOn'>): boolean {
  return (entry.outcome === 'win' || entry.outcome === 'loss') && entry.mode !== 'single' && entry.playedOn === undefined;
}

export interface MatchJournalStreak { kind: 'win' | 'loss' | null; length: number }
export interface MatchJournalSummary {
  /** Every finished match in the journal. */
  matches: number;
  wins: number; losses: number;
  soloRuns: number; watched: number;
  /** The run of equal results the record ends on. */
  streak: MatchJournalStreak;
  longestWinStreak: number;
  /** Newest first. */
  lastFive: MatchJournalEntry[];
  bests: MatchJournalBest[];
  /** The newest match whose seed can be played again from the menu. */
  lastReplayable: MatchJournalEntry | null;
}

export function summariseMatchJournal(record: MatchJournalRecord): MatchJournalSummary {
  const entries = record.entries;
  const rated = entries.filter(matchJournalCountsInRecord);
  const wins = rated.filter(e => e.outcome === 'win').length;
  let streak: MatchJournalStreak = { kind: null, length: 0 };
  for (let i = rated.length - 1; i >= 0; i--) {
    const kind = rated[i].outcome === 'win' ? 'win' : 'loss';
    if (streak.kind === null) streak = { kind, length: 1 };
    else if (streak.kind === kind) streak = { kind, length: streak.length + 1 };
    else break;
  }
  let longestWinStreak = 0, run = 0;
  rated.forEach(e => { run = e.outcome === 'win' ? run + 1 : 0; longestWinStreak = Math.max(longestWinStreak, run); });
  const newestFirst = entries.slice().reverse();
  return {
    matches: entries.length, wins, losses: rated.length - wins,
    soloRuns: entries.filter(e => e.mode === 'single').length, watched: entries.filter(e => e.outcome === 'watched').length,
    streak, longestWinStreak,
    lastFive: newestFirst.slice(0, 5),
    bests: matchJournalBests(entries),
    lastReplayable: newestFirst.find(e => matchJournalReplayStart(e) !== null) ?? null
  };
}

export type MatchJournalStandingKind = 'none' | 'first' | 'new_best' | 'equals_best' | 'short';
export interface MatchJournalStanding {
  kind: MatchJournalStandingKind;
  score: number;
  /** The best of the OTHER results for this setup (the best to beat); 0 when there is none. */
  best: number;
  /** How far the score is from that best: positive when short of it, negative when it beat it. */
  shortBy: number;
  /** 1 = the best result for this setup. */
  rank: number;
  /** Results for this setup, this one included. */
  of: number;
}

/** Where one entry stands among the results it is comparable with (matchJournalBestKey). */
export function matchJournalStanding(entries: readonly MatchJournalEntry[], entryId: number | null): MatchJournalStanding {
  const none: MatchJournalStanding = { kind: 'none', score: 0, best: 0, shortBy: 0, rank: 0, of: 0 };
  const entry = entryId === null ? null : entries.find(e => e.id === entryId) ?? null;
  const key = entry ? matchJournalBestKey(entry) : null;
  if (!entry || key === null) return none;
  const others = entries.filter(e => e.id !== entry.id && matchJournalBestKey(e) === key);
  if (others.length === 0) return { kind: 'first', score: entry.playerScore, best: 0, shortBy: 0, rank: 1, of: 1 };
  const best = others.reduce((max, e) => Math.max(max, e.playerScore), -Infinity);
  const rank = 1 + others.filter(e => e.playerScore > entry.playerScore).length;
  const kind: MatchJournalStandingKind = entry.playerScore > best ? 'new_best' : entry.playerScore === best ? 'equals_best' : 'short';
  return { kind, score: entry.playerScore, best, shortBy: best - entry.playerScore, rank, of: others.length + 1 };
}

export interface MatchJournalDailySummary { dateKey: string; seed: number; runs: number; best: MatchJournalEntry | null }

/** The daily match of `dateKey`: its seed, how often it was played, and the best run on `winMetric`. Null for a malformed key. */
// V10.1 (SECTION 20BJ): `code` (the Daily Challenge's rules code) compares like with like: a string counts only the runs played on those rules, null only the runs played without fixed
// rules (the daily seed alone). Left out (undefined) it is the V10.0 summary: every run on that date.
export function matchJournalDailySummary(entries: readonly MatchJournalEntry[], dateKey: unknown, winMetric: MatchJournalMetric, code?: string | null): MatchJournalDailySummary | null {
  const seed = dailySeedForDateKey(dateKey);
  if (seed === null || !isMatchJournalDateKey(dateKey)) return null;
  const runs = entries.filter(e => e.dailyKey === dateKey && e.playedOn === undefined && (code === undefined || (code === null ? e.dailyCode === undefined : e.dailyCode === code)));
  const best = runs.filter(e => e.winMetric === winMetric).reduce<MatchJournalEntry | null>((held, e) => (!held || e.playerScore > held.playerScore ? e : held), null);
  return { dateKey, seed, runs: runs.length, best };
}

// ---- Starting a match from the journal ------------------------------------------------------------------------------------
/** A match the journal can start: a mode, a rival, an exact seed, and (for "play it again") the character it was played with. */
export interface MatchJournalStart { mode: GameModeSelection; difficulty: string; seed: number; character: string | null; dailyRules?: V101DailyRules; contested?: true; asChosen?: true; /** V12.0: the rival's character. */ rival?: string } // V10.1 (SECTION 20BJ): dailyRules = the fixed-rules Daily (the match runs on those rules)
/** (V11.5: contested = it was a contested match; asChosen = by the rules chosen at the setup. Neither = Classic, which today's match is for everybody.) */
/** The modes a seed can be started in from the journal (a scenario starts from Scenario Mode, on its authored seed). */
export const MATCH_JOURNAL_START_MODES: readonly GameModeSelection[] = ['single', 'ai', 'grand_tour', 'team_human_ai_vs_ai_ai', 'team_ai_vs_ai'];

/** "Play this seed again" for an entry: the same mode, rival, character and seed. Null without a seed and for scenarios. */
export function matchJournalReplayStart(entry: Pick<MatchJournalEntry, 'mode' | 'difficulty' | 'seed' | 'character' | 'rules' | 'rival'>): MatchJournalStart | null {
  if (entry.seed === null || !MATCH_JOURNAL_START_MODES.includes(entry.mode)) return null;
  return { mode: entry.mode, difficulty: entry.difficulty || 'medium', seed: entry.seed, character: entry.character || null, ...((entry.rules ?? 0) >= CONTESTED_RULES_VERSION ? { contested: true as const } : {}), ...(entry.rival ? { rival: entry.rival } : {}) };
}

/** Today's daily match as a start: the daily mode and rival on the date's seed, with whichever character is selected. */
export function matchJournalDailyStart(dateKey: unknown): MatchJournalStart | null {
  const seed = dailySeedForDateKey(dateKey);
  return seed === null ? null : { mode: MATCH_JOURNAL_DAILY_MODE, difficulty: MATCH_JOURNAL_DAILY_DIFFICULTY, seed, character: null };
}

/** What initializeGameMode is called with for a start: a known mode and difficulty, a valid seed, and the character's index (null = keep the selected one). */
export function resolveMatchJournalStart(start: MatchJournalStart | null | undefined, characterNames: readonly string[] = CHARACTERS.map(c => c.name), difficultyKeys: readonly string[] = Object.keys(AI_DIFFICULTY_PROFILES)): { mode: GameModeSelection; difficulty: string; seed: number; characterIndex: number | null; dailyRules?: V101DailyRules; contested?: true; asChosen?: true; rival?: number } | null {
  if (!start) return null;
  const mode = MATCH_JOURNAL_START_MODES.find(m => m === start.mode);
  const seed = sanitizeMatchSeed(start.seed);
  if (!mode || seed === null) return null;
  const index = start.character ? characterNames.indexOf(start.character) : -1;
  // V10.1 (SECTION 20BJ): the fixed-rules Daily carries its rules; they are re-derived from the date, so only a real daily start (this date's seed, mode and rules) keeps them.
  const daily = start.dailyRules ? dailyRulesForDate(start.dailyRules.dateKey) : null;
  if (daily && daily.seed === seed && daily.code === start.dailyRules?.code && mode === 'ai') {
    return { mode, difficulty: daily.difficulty, seed, characterIndex: characterNames.indexOf(daily.character) >= 0 ? characterNames.indexOf(daily.character) : null, dailyRules: daily };
  }
  return { mode, difficulty: difficultyKeys.includes(start.difficulty) ? start.difficulty : 'medium', seed, characterIndex: index >= 0 ? index : null, ...(start.contested && mode === 'ai' ? { contested: true as const } : start.asChosen ? { asChosen: true as const } : {}), ...(start.rival && characterNames.includes(start.rival) ? { rival: characterNames.indexOf(start.rival) } : {}) };
}

// ---- Wording -------------------------------------------------------------------------------------------------------------
const MATCH_JOURNAL_MODE_LABELS: Record<GameModeSelection, string> = {
  single: 'Single Player', ai: 'AI Opponent', grand_tour: 'Grand Tour', team_human_ai_vs_ai_ai: 'Team (you + AI)', team_ai_vs_ai: 'AI Simulation', scenario: 'Scenario'
};
export function matchJournalModeLabel(mode: GameModeSelection): string { return MATCH_JOURNAL_MODE_LABELS[mode] || String(mode); }
export function matchJournalMetricLabel(metric: MatchJournalMetric): string {
  return metric === 'stamps' ? GRAND_TOUR_METRIC_LABEL : (WIN_METRIC_LABELS[metric] || String(metric));
}
export function matchJournalDifficultyLabel(difficulty: string): string {
  const profile = Object.prototype.hasOwnProperty.call(AI_DIFFICULTY_PROFILES, difficulty) ? (AI_DIFFICULTY_PROFILES[difficulty] as { name?: unknown } | undefined) : undefined;
  return typeof profile?.name === 'string' && profile.name ? profile.name : difficulty;
}
/** A score in the journal's own fixed format (the same on every machine). */
export function formatMatchJournalScore(metric: MatchJournalMetric, value: number): string {
  const n = Number.isFinite(value) ? Math.round(value) : 0;
  if (metric === 'money' || metric === 'netWorth') return fmtMoney(n);
  if (metric === 'challenges') return `${n} pts`;
  return `${n} ${metric === 'stamps' ? 'stamp' : 'region'}${n === 1 ? '' : 's'}`;
}
const MATCH_JOURNAL_OUTCOME_LABELS: Record<MatchJournalOutcome, string> = { win: 'Won', loss: 'Lost', completed: 'Completed', watched: 'Watched' };
export function matchJournalOutcomeLabel(outcome: MatchJournalOutcome): string { return MATCH_JOURNAL_OUTCOME_LABELS[outcome]; }
/** How the match ended, in a few words ('' when nothing was recorded). */
export function matchJournalEndCauseLabel(cause: MatchEndCause | null): string {
  switch (cause) {
    case 'day_limit': return 'full length';
    case 'player_bankrupt': return 'you went bankrupt';
    case 'rival_bankrupt': return 'rival went bankrupt';
    case 'mercy_player': return 'mercy rule (your lead)';
    case 'mercy_rival': return "mercy rule (rival's lead)";
    case 'scenario': return 'scenario result';
    case 'grand_tour_finale': return 'finale completed';
    default: return '';
  }
}
/** The rules a match was played by, where they are not the ones every older match had. */
const matchJournalRulesLabel = (rules: number): string => (rules >= V120_CONTESTED_RULES_VERSION ? V115_CONTESTED_LABEL : rules >= CONTESTED_RULES_VERSION ? `${V115_CONTESTED_LABEL} (V11.5)` : rules >= V120_RULES_VERSION ? 'V12.0 rival' : rules >= V115_RULES_VERSION ? 'V11.5 rules' : '');
/** "AI Opponent · Medium · Tourist · Most Money · 29-day match" — what a personal best is a best OF. */
export function matchJournalSetupLabel(entry: Pick<MatchJournalEntry, 'mode' | 'difficulty' | 'character' | 'winMetric' | 'matchLength' | 'rules'>): string {
  const rules = entry.rules ?? 0;
  return [
    matchJournalModeLabel(entry.mode), rules >= CONTESTED_RULES_VERSION ? matchJournalRulesLabel(rules) : '',
    entry.mode === 'single' || !entry.difficulty ? '' : matchJournalDifficultyLabel(entry.difficulty),
    entry.character,
    matchJournalMetricLabel(entry.winMetric),
    entry.matchLength > 0 ? `${entry.matchLength}-day match` : '', rules < CONTESTED_RULES_VERSION ? matchJournalRulesLabel(rules) : ''
  ].filter(Boolean).join(' · ');
}
/** "$5,200 vs $3,100" (or the score alone when there was no rival). */
export function matchJournalScoreLine(entry: Pick<MatchJournalEntry, 'winMetric' | 'playerScore' | 'rivalScore'>): string {
  const you = formatMatchJournalScore(entry.winMetric, entry.playerScore);
  return entry.rivalScore === null ? you : `${you} vs ${formatMatchJournalScore(entry.winMetric, entry.rivalScore)}`;
}
/** "3 wins · 2 losses" plus the streak, or what the journal holds when no match against a rival is in it yet. */
export function describeMatchJournalRecord(summary: MatchJournalSummary): string {
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const extras = [summary.soloRuns > 0 ? plural(summary.soloRuns, 'solo run', 'solo runs') : '', summary.watched > 0 ? plural(summary.watched, 'simulation watched', 'simulations watched') : ''].filter(Boolean);
  if (summary.wins + summary.losses === 0) return extras.length > 0 ? extras.join(' · ') : 'No finished matches yet';
  const streak = summary.streak.kind !== null && summary.streak.length >= 2 ? `${summary.streak.length} ${summary.streak.kind === 'win' ? 'wins' : 'losses'} in a row` : '';
  return [`${plural(summary.wins, 'win', 'wins')} · ${plural(summary.losses, 'loss', 'losses')}`, streak, ...extras].filter(Boolean).join(' · ');
}
const matchJournalOrdinal = (n: number): string => {
  const tens = n % 100, ones = n % 10;
  return `${n}${tens >= 11 && tens <= 13 ? 'th' : ones === 1 ? 'st' : ones === 2 ? 'nd' : ones === 3 ? 'rd' : 'th'}`;
};
/** The end screen's sentence about a just-finished match; null when it holds no comparable score. */
export function describeMatchJournalStanding(standing: MatchJournalStanding, metric: MatchJournalMetric): string | null {
  const score = formatMatchJournalScore(metric, standing.score), best = formatMatchJournalScore(metric, standing.best);
  switch (standing.kind) {
    case 'first': return `First result for this setup — ${score} is now the score to beat.`;
    case 'new_best': return `New personal best! ${score} beats your previous best of ${best} by ${formatMatchJournalScore(metric, -standing.shortBy)}.`;
    case 'equals_best': return `You matched your personal best of ${best}.`;
    case 'short': return `${formatMatchJournalScore(metric, standing.shortBy)} short of your personal best of ${best} — your ${matchJournalOrdinal(standing.rank)} best of ${standing.of} results for this setup.`;
    default: return null;
  }
}
/** The date an entry was filed, as a date key in the player's calendar ('today' on `todayKey`); '' when unknown. */
export function matchJournalEntryDateLabel(entry: Pick<MatchJournalEntry, 'at'>, todayKey: string | null): string {
  const key = entry.at === null ? null : matchJournalDateKeyOf(new Date(entry.at));
  return key === null ? '' : key === todayKey ? 'today' : key;
}

// ---- The main-menu card -----------------------------------------------------------------------------------------------
export interface MatchJournalMenuRow { id: number; outcome: MatchJournalOutcome; outcomeLabel: string; title: string; scoreLine: string; detail: string; seed: number | null }
export interface MatchJournalMenuBestRow { key: string; label: string; score: string; plays: number }
export interface MatchJournalMenuView {
  empty: boolean;
  readOnly: boolean;
  recordLine: string;
  rows: MatchJournalMenuRow[];
  bests: MatchJournalMenuBestRow[];
  /** "Play again with the last seed": the start and the line that says what it starts. Null when no entry has a seed. */
  replay: { start: MatchJournalStart; label: string } | null;
  /** The daily match. Null when the UI layer passed no usable date key. */
  daily: { start: MatchJournalStart; dateKey: string; label: string; status: string; pinned?: boolean } | null;
  scenarioLine: string | null;
}

/** Everything the menu card shows, from the journal and what the UI layer knows (today's key, the win condition, scenario records). */
export function buildMatchJournalMenuView(record: MatchJournalRecord, input: { todayKey: string | null; winMetric: MatchJournalMetric; scenarioCompletions: number; dailyRules?: V101DailyRules | null }): MatchJournalMenuView {
  const summary = summariseMatchJournal(record);
  const rows: MatchJournalMenuRow[] = summary.lastFive.map(e => ({
    id: e.id,
    outcome: e.outcome,
    outcomeLabel: matchJournalOutcomeLabel(e.outcome),
    title: [e.mode === 'scenario' && (e.scenarioTitle || e.scenarioId) ? `${matchJournalModeLabel(e.mode)}: ${e.scenarioTitle || e.scenarioId}` : matchJournalModeLabel(e.mode), e.mode === 'single' || !e.difficulty ? '' : matchJournalDifficultyLabel(e.difficulty), e.character, e.dailyKey ? `daily ${e.dailyKey}` : '', e.campaign ? 'campaign chapter' : ''].filter(Boolean).join(' · '),
    scoreLine: matchJournalRowScoreLine(e), // W4A (f3-07): a scenario row says whether its objectives were met
    detail: [`${e.daysPlayed} day${e.daysPlayed === 1 ? '' : 's'}`, matchJournalEndCauseLabel(e.endCause), matchJournalEntryDateLabel(e, input.todayKey), e.seed !== null ? `seed #${e.seed}` : ''].filter(Boolean).join(' · '),
    seed: e.seed
  }));
  const bests: MatchJournalMenuBestRow[] = summary.bests.map(b => ({ key: b.key, label: matchJournalSetupLabel(b.best), score: formatMatchJournalScore(b.best.winMetric, b.best.playerScore), plays: b.plays }));
  const replayStart = summary.lastReplayable ? matchJournalReplayStart(summary.lastReplayable) : null;
  // V10.1 (SECTION 20BJ): with the fixed-rules Daily on (input.dailyRules), today's daily is the pinned rules: its start carries them and its best counts only runs on the same rules code.
  const pinned = input.dailyRules && input.dailyRules.dateKey === input.todayKey ? input.dailyRules : null;
  const dailySummary = pinned ? matchJournalDailySummary(record.entries, input.todayKey, pinned.winCondition, pinned.code) : matchJournalDailySummary(record.entries, input.todayKey, input.winMetric);
  const dailyStart = pinned ? v101DailyStartFor(pinned) : matchJournalDailyStart(input.todayKey);
  const completions = Number.isFinite(input.scenarioCompletions) ? Math.max(0, Math.floor(input.scenarioCompletions)) : 0;
  return {
    empty: record.entries.length === 0,
    readOnly: matchJournalIsReadOnly(record),
    recordLine: describeMatchJournalRecord(summary),
    rows,
    bests,
    replay: replayStart && summary.lastReplayable
      ? { start: replayStart, label: `${[matchJournalModeLabel(replayStart.mode), replayStart.mode === 'single' ? '' : matchJournalDifficultyLabel(replayStart.difficulty), replayStart.character ? `as ${replayStart.character}` : ''].filter(Boolean).join(' · ')} · seed #${replayStart.seed}` }
      : null,
    daily: dailySummary && dailyStart
      ? {
        start: dailyStart, dateKey: dailySummary.dateKey,
        label: pinned ? `${describeV101DailyRules(pinned)} · ${pinned.code}` : `${matchJournalModeLabel(dailyStart.mode)} · ${matchJournalDifficultyLabel(dailyStart.difficulty)} · seed #${dailyStart.seed}`,
        ...(pinned ? { pinned: true } : {}), // V10.1 (SECTION 20BJ)
        status: dailySummary.runs === 0 ? 'Not played yet today.'
          : dailySummary.best ? `Your best today: ${formatMatchJournalScore(dailySummary.best.winMetric, dailySummary.best.playerScore)} (${dailySummary.runs} run${dailySummary.runs === 1 ? '' : 's'}).`
            : `Played ${dailySummary.runs} time${dailySummary.runs === 1 ? '' : 's'} today on another win condition.`
      }
      : null,
    scenarioLine: completions > 0 ? `Scenarios completed on this device: ${completions} (best days are shown in Scenario Mode).` : null
  };
}

export interface MatchJournalMenuCardViewProps {
  view: MatchJournalMenuView;
  isDark: boolean;
  /** The character the menu has selected (a typed seed and the daily match are played with it). */
  selectedCharacter: string;
  seedText: string;
  seedMode: GameModeSelection;
  seedDifficulty: string;
  difficultyKeys: readonly string[];
  showAllBests: boolean;
  onSeedText: (text: string) => void;
  onSeedMode: (mode: GameModeSelection) => void;
  onSeedDifficulty: (difficulty: string) => void;
  onToggleBests: () => void;
  onStart: (start: MatchJournalStart) => void;
  onClear: () => void;
}

/** The card itself (no hooks, so a test can call it). V99MatchJournalMenuCard below holds its small form state. */
export const V99MatchJournalMenuCardView: React.FC<MatchJournalMenuCardViewProps> = ({ view, isDark, selectedCharacter, seedText, seedMode, seedDifficulty, difficultyKeys, showAllBests, onSeedText, onSeedMode, onSeedDifficulty, onToggleBests, onStart, onClear }) => {
  const typedSeed = parseMatchJournalSeedInput(seedText);
  const seedInvalid = seedText.trim() !== '' && typedSeed === null;
  const startTypedSeed = () => { if (typedSeed !== null) onStart({ mode: seedMode, difficulty: seedDifficulty, seed: typedSeed, character: null, asChosen: true }); };
  const panel = isDark ? 'bg-gray-800/80 border border-gray-700 text-gray-200' : 'bg-white/90 border border-gray-200 text-gray-700';
  const field = isDark ? 'bg-gray-900 border border-gray-600 text-gray-100' : 'bg-white border border-gray-300 text-gray-800';
  const startButton = 'w-full text-left rounded-lg px-3 py-2 font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed';
  const chip = matchJournalChipClasses(isDark); // W4A (f1-11): pills that read on Light too
  const bests = showAllBests ? view.bests : view.bests.slice(0, 3);
  return (
    <div data-testid="v99-journal-card" className={`mt-6 rounded-xl p-4 text-left text-sm space-y-3 ${panel}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold">📓 Match Journal</span>
        <span className="text-xs opacity-80" data-testid="v99-journal-record">{view.recordLine}</span>
      </div>
      {view.readOnly && <div className="text-xs opacity-80" data-testid="v99-journal-readonly">This journal was written by a newer version of the game. It is shown here and left unchanged: new results are not added.</div>}
      {view.empty
        ? <div className="text-xs opacity-80" data-testid="v99-journal-empty">Finish a match and its result appears here: your record, your best scores, and the seed to play it again.</div>
        : (
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">Last results</div>
            <ul className="space-y-1" data-testid="v99-journal-results">
              {view.rows.map(row => (
                <li key={row.id} className="flex items-start gap-2 text-xs" data-testid="v99-journal-row">
                  <span className={`shrink-0 text-[11px] px-2 py-0.5 rounded-full font-semibold ${chip[row.outcome]}`}>{row.outcomeLabel}</span>
                  <span className="flex-1">
                    <span className="font-semibold">{row.scoreLine}</span> <span className="opacity-80">— {row.title}</span>
                    <span className="block opacity-60">{row.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      {view.bests.length > 0 && (
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">Personal bests</div>
          <ul className="space-y-1" data-testid="v99-journal-bests">
            {bests.map(best => (
              <li key={best.key} className="flex items-start justify-between gap-2 text-xs" data-testid="v99-journal-best">
                <span className="opacity-80">{best.label}{best.plays > 1 ? ` (best of ${best.plays})` : ''}</span>
                <span className="font-semibold shrink-0">{best.score}</span>
              </li>
            ))}
          </ul>
          {view.bests.length > 3 && <button type="button" onClick={onToggleBests} className="text-[11px] underline mt-1" data-testid="v99-journal-bests-toggle">{showAllBests ? 'Show fewer' : `Show all ${view.bests.length}`}</button>}
        </div>
      )}
      {view.scenarioLine && <div className="text-xs opacity-80" data-testid="v99-journal-scenarios">{view.scenarioLine}</div>}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider opacity-70">Play a seed</div>
        <button type="button" disabled={!view.replay} onClick={() => { if (view.replay) onStart(view.replay.start); }} className={`${startButton} bg-emerald-600 hover:bg-emerald-500`} data-testid="v99-journal-replay-last"
          title="The same mode, rival, character and seed as your last match. Your current settings apply.">
          🔁 Play again with the last seed
          {view.replay && <span className="block text-[11px] font-normal opacity-90">{view.replay.label}</span>}
        </button>
        {/* W4A (f1-11): why it is disabled, outside the dimmed button (it was white at 45% on green) */}
        {!view.replay && <div className="text-[11px] opacity-80" data-testid="v99-journal-replay-none">No finished match with a seed yet.</div>}
        <button type="button" disabled={!view.daily} onClick={() => { if (view.daily) onStart(view.daily.start); }} className={`${startButton} bg-sky-700 hover:bg-sky-600`} data-testid="v99-journal-daily"
          title={view.daily?.pinned ? 'The same rules and seed for everyone who plays that day: the character, length, win goal and rival are fixed, not your own settings. Your own settings and character come back afterwards.' : 'One match per day, the same for everyone who plays that day. Played with the character selected above and your current settings.'}>
          📅 Daily seed{view.daily ? ` — ${view.daily.dateKey}` : ''}
          <span className="block text-[11px] font-normal opacity-90" data-testid="v99-journal-daily-status">{view.daily ? `${view.daily.label}${selectedCharacter && !view.daily.pinned ? ` · as ${selectedCharacter}` : ''} · ${view.daily.status}` : 'Not available.'}</span>
        </button>
        <div className="flex flex-wrap items-center gap-2" data-testid="v99-journal-seed-form">
          <label className="text-xs font-semibold" htmlFor="v99-journal-seed-input">Enter a seed</label>
          <input id="v99-journal-seed-input" type="text" inputMode="numeric" value={seedText} onChange={e => onSeedText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') startTypedSeed(); }} placeholder="e.g. 123456" aria-invalid={seedInvalid}
            className={`w-28 px-2 py-1 rounded text-xs ${field}`} data-testid="v99-journal-seed-input" />
          <select value={seedMode} onChange={e => { const mode = MATCH_JOURNAL_START_MODES.find(m => m === e.target.value); if (mode) onSeedMode(mode); }} aria-label="Mode for the seed" className={`px-2 py-1 rounded text-xs ${field}`} data-testid="v99-journal-seed-mode">
            {MATCH_JOURNAL_START_MODES.map(mode => <option key={mode} value={mode}>{matchJournalModeLabel(mode)}</option>)}
          </select>
          {seedMode !== 'single' && (
            <select value={seedDifficulty} onChange={e => onSeedDifficulty(e.target.value)} aria-label="Rival difficulty for the seed" className={`px-2 py-1 rounded text-xs ${field}`} data-testid="v99-journal-seed-difficulty">
              {difficultyKeys.map(key => <option key={key} value={key}>{matchJournalDifficultyLabel(key)}</option>)}
            </select>
          )}
          <button type="button" disabled={typedSeed === null} onClick={startTypedSeed}
            className="px-3 py-1 rounded text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50 disabled:cursor-not-allowed" data-testid="v99-journal-seed-start">
            Start
          </button>
          {seedInvalid && <span className="text-[11px] text-rose-400" role="alert" data-testid="v99-journal-seed-error">A seed is a whole number from 1 to {MATCH_SEED_MAX}.</span>}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] opacity-70">
        <span>Kept on this device only. Turn it off in Settings → New in V9.9.</span>
        {!view.empty && <button type="button" onClick={onClear} className="underline" data-testid="v99-journal-clear">Clear journal</button>}
      </div>
    </div>
  );
};

const MATCH_JOURNAL_DIFFICULTY_KEYS: readonly string[] = Object.keys(AI_DIFFICULTY_PROFILES);

/** The main-menu card: the journal's record, last results and bests, and the three seed starts. */
export const V99MatchJournalMenuCard: React.FC<{
  record: MatchJournalRecord; isDark: boolean; todayKey: string | null; winMetric: MatchJournalMetric; scenarioCompletions: number; selectedCharacter: string;
  onStart: (start: MatchJournalStart) => void; onClear: () => void;
  dailyRules?: V101DailyRules | null; // V10.1 (SECTION 20BJ): the fixed-rules Daily for today (only when dailyFixedRulesEnabled is on)
}> = ({ record, isDark, todayKey, winMetric, scenarioCompletions, selectedCharacter, onStart, onClear, dailyRules }) => {
  const [seedText, setSeedText] = useState('');
  const [seedMode, setSeedMode] = useState<GameModeSelection>('ai');
  const [seedDifficulty, setSeedDifficulty] = useState('medium');
  const [showAllBests, setShowAllBests] = useState(false);
  const view = useMemo(() => buildMatchJournalMenuView(record, { todayKey, winMetric, scenarioCompletions, dailyRules }), [record, todayKey, winMetric, scenarioCompletions, dailyRules]);
  return (
    <V99MatchJournalMenuCardView view={view} isDark={isDark} selectedCharacter={selectedCharacter} seedText={seedText} seedMode={seedMode} seedDifficulty={seedDifficulty} difficultyKeys={MATCH_JOURNAL_DIFFICULTY_KEYS}
      showAllBests={showAllBests} onSeedText={setSeedText} onSeedMode={setSeedMode} onSeedDifficulty={setSeedDifficulty} onToggleBests={() => setShowAllBests(v => !v)} onStart={onStart} onClear={onClear} />
  );
};

// ---- The end screen's block --------------------------------------------------------------------------------------------
export interface MatchJournalEndView {
  /** "New personal best! …" / "$1,200 short of …"; null when this result holds no comparable score. */
  standingLine: string | null;
  newBest: boolean;
  setupLine: string | null;
  recordLine: string;
  dailyLine: string | null;
  /** "Play this seed again" for this match; null without a seed and for scenarios. */
  replay: MatchJournalStart | null;
}

/** What the end screen says about the entry that was just filed. Null when the journal does not hold it. */
export function buildMatchJournalEndView(record: MatchJournalRecord | null, entryId: number | null): MatchJournalEndView | null {
  const entry = record && entryId !== null ? record.entries.find(e => e.id === entryId) ?? null : null;
  if (!record || !entry) return null;
  const standing = matchJournalStanding(record.entries, entry.id);
  const daily = entry.dailyKey ? matchJournalDailySummary(record.entries, entry.dailyKey, entry.winMetric, entry.dailyCode ?? null) : null; // V10.1 (SECTION 20BJ): like with like (the same rules code; entries without one only against entries without one)
  return {
    standingLine: describeMatchJournalStanding(standing, entry.winMetric),
    newBest: standing.kind === 'new_best',
    setupLine: standing.kind === 'none' ? null : matchJournalSetupLabel(entry),
    recordLine: describeMatchJournalRecord(summariseMatchJournal(record)),
    dailyLine: daily && daily.best
      ? `${entry.dailyCode ? `Daily ${entry.dailyCode}` : `Daily seed ${daily.dateKey}`}: ${daily.best.id === entry.id ? (daily.runs > 1 ? 'your best run of the day' : 'your first run of the day') : `your best today is ${formatMatchJournalScore(daily.best.winMetric, daily.best.playerScore)}`} (${daily.runs} run${daily.runs === 1 ? '' : 's'}).`
      : null,
    replay: matchJournalReplayStart(entry)
  };
}

/**
 * The end screen's journal block: where this match ranks, the record, and "Play this seed again". Renders nothing
 * until the match is in the journal. `canReplaySeed` follows the end screen's Rematch (hidden for scenarios and
 * campaign chapters).
 */
export const V99MatchJournalEndBlock: React.FC<{ view: MatchJournalEndView | null; saved: boolean; canReplaySeed: boolean; onReplaySeed: (start: MatchJournalStart) => void; className?: string }> = ({ view, saved, canReplaySeed, onReplaySeed, className }) => {
  if (!view) return null;
  const replay = canReplaySeed ? view.replay : null;
  return (
    <div className={`p-3 rounded-xl bg-black/20 border border-amber-700/40 text-xs leading-relaxed text-left space-y-1 ${className || ''}`} data-testid="v99-journal-end">
      <div><span className="font-bold">📓 Match Journal: </span>
        {view.standingLine
          ? <span className={view.newBest ? 'font-bold' : ''} data-testid="v99-journal-standing">{view.newBest ? '🏅 ' : ''}{view.standingLine}</span>
          : <span data-testid="v99-journal-standing">This result is in your journal.</span>}
      </div>
      {view.setupLine && <div className="opacity-70" data-testid="v99-journal-setup">{view.setupLine}</div>}
      <div className="opacity-80" data-testid="v99-journal-end-record">Your record: {view.recordLine}</div>
      {view.dailyLine && <div className="opacity-80" data-testid="v99-journal-end-daily">{view.dailyLine}</div>}
      {!saved && <div className="text-rose-400" data-testid="v99-journal-unsaved">This result could not be stored on this device (storage is blocked or full), so it will be gone after a reload.</div>}
      {replay && (
        <button type="button" onClick={() => onReplaySeed(replay)} className="mt-1 px-3 py-1 rounded text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white" data-testid="v99-journal-replay-seed"
          title="The same mode, rival, character and seed — the same match from the first turn. Your current settings apply.">
          🎲 Play this seed again (#{replay.seed})
        </button>
      )}
    </div>
  );
};

/** What the journal effect remembers about the match it filed: which match (epoch), which entry, and the facts it wrote. */
export interface MatchJournalFiledMark { epoch: number; id: number; text: string; saved: boolean }

/**
 * Whether the journal effect must file now. A match is filed once per match epoch, and only a match that was seen
 * live in this epoch (so a save that opens on its end screen files nothing); the same entry is rewritten only when
 * the facts the end screen shows have changed.
 */
export function matchJournalFilingDue(input: { enabled: boolean; gameMode: unknown; epoch: number; liveEpoch: number; draftText: string; filed: MatchJournalFiledMark | null }): 'no' | 'add' | 'update' {
  if (!input.enabled || input.gameMode !== 'end' || input.draftText === '' || input.liveEpoch !== input.epoch) return 'no';
  if (!input.filed || input.filed.epoch !== input.epoch) return 'add';
  return input.filed.text === input.draftText ? 'no' : 'update';
}

export interface MatchJournalFilingInput {
  enabled: boolean;
  gameMode: unknown;
  epoch: number;
  liveEpoch: number;
  draft: MatchJournalDraft | null;
  filed: MatchJournalFiledMark | null;
  /** The journal the session shows (used as the base when the last filing could not be stored). */
  sessionJournal: MatchJournalRecord | null;
  /** Asked for only when something is filed: while the journal is off, storage and the clock are never touched. */
  storage: () => V99StorageLike | null;
  now: () => number;
}

/** One pass of the journal effect: files (or corrects) the finished match when that is due. Null when nothing was done. */
export function fileFinishedMatch(input: MatchJournalFilingInput): { mark: MatchJournalFiledMark; record: MatchJournalRecord } | null {
  const draftText = input.draft ? JSON.stringify(input.draft) : '';
  const due = matchJournalFilingDue({ enabled: input.enabled, gameMode: input.gameMode, epoch: input.epoch, liveEpoch: input.liveEpoch, draftText, filed: input.filed });
  if (due === 'no' || !input.draft) return null;
  const before = input.filed;
  const filing = recordMatchInJournal(input.storage(), input.draft, input.now(), due === 'update' && before ? before.id : null, before && !before.saved ? input.sessionJournal : null);
  if (filing.id === null) return null;
  return { mark: { epoch: input.epoch, id: filing.id, text: draftText, saved: filing.saved }, record: filing.record };
}

/** The end screen's view of the match the effect filed — null while the journal is off or this match is not filed (yet). */
export function matchJournalEndViewFor(enabled: boolean, journal: MatchJournalRecord | null, filed: MatchJournalFiledMark | null, epoch: number): { view: MatchJournalEndView | null; saved: boolean } {
  const mark = enabled && filed && filed.epoch === epoch ? filed : null;
  return { view: mark ? buildMatchJournalEndView(journal, mark.id) : null, saved: mark ? mark.saved : true };
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f2-05): scenario ticks are part of the journal -------------------------------------------------------
// V9.9 first wrote a completion record for every scenario victory, journal or not. They now belong to this feature:
// nothing is written, read or badged unless matchJournalEnabled === true, and the journal's Clear removes them too.
/** The scenario records the scenario list and the scenario end screen may show: none while the journal is off. */
export function scenarioRecordsForJournal(storage: V99StorageLike | null, settings: { matchJournalEnabled?: unknown } | null | undefined): Record<string, ScenarioRecordEntry> {
  return settings?.matchJournalEnabled === true ? readScenarioRecords(storage).scenarios : {};
}
/** Records a scenario victory — only with the journal on (null = nothing was written or read). */
export function recordScenarioCompletionForJournal(storage: V99StorageLike | null, settings: { matchJournalEnabled?: unknown } | null | undefined, scenarioId: string, day: number): ReturnType<typeof recordScenarioCompletion> | null {
  return settings?.matchJournalEnabled === true ? recordScenarioCompletion(storage, scenarioId, day) : null;
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f3-07 / f1-11): the journal row of a scenario, and colours that read -----------------------------------
/** The bold part of a journal row. A scenario is decided by its objectives, not by the money scores ("Lost $17,251 vs $1,948" read like an error). */
export function matchJournalRowScoreLine(entry: Pick<MatchJournalEntry, 'winMetric' | 'playerScore' | 'rivalScore' | 'scenarioId' | 'outcome' | 'daysPlayed'>): string {
  if (!entry.scenarioId) return matchJournalScoreLine(entry);
  return entry.outcome === 'win' ? `Objectives met on day ${entry.daysPlayed}` : `Objectives not met (${entry.daysPlayed} day${entry.daysPlayed === 1 ? '' : 's'})`;
}
/** The outcome pills of the journal card: the pale-on-tint pills on the dark themes, solid tints with dark text on Light (the Light "Lost" pill was 2.1:1). */
export function matchJournalChipClasses(isDark: boolean): Record<MatchJournalOutcome, string> {
  return isDark
    ? { win: 'bg-emerald-500/20 text-emerald-400', loss: 'bg-rose-500/20 text-rose-400', completed: 'bg-sky-500/20 text-sky-400', watched: 'bg-gray-500/20 text-gray-400' }
    : { win: 'bg-emerald-100 text-emerald-800', loss: 'bg-rose-100 text-rose-800', completed: 'bg-sky-100 text-sky-800', watched: 'bg-gray-200 text-gray-700' };
}


