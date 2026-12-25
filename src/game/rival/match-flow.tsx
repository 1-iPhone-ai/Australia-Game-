// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import {
  AI_DIFFICULTY_PROFILES, AI_SAFETY_BUFFER, BANKRUPTCY_STREAK_DAYS, BANKRUPTCY_THRESHOLD, GRAND_TOUR_FINAL_CHALLENGE, MINIMUM_WAGER,
  REGION_CONTROL_MAJORITY, REGIONS, WIN_METRIC_PROFILES,
} from '../data/regions-challenges-goods';
import {
  type BlunderAnalytics, canonicalStateFromLiveRuntime, type DebriefAnalyticsReport, type DebriefAssemblyParams, type GovernanceComplianceAnalytics,
  isTravelBlocked, type OpponentReadAnalytics, type RegionalStandingAnalytics, type SwingPointAnalytics,
} from '../data/types';
import { DEFAULT_GAME_SETTINGS } from '../data/default-settings';
import { drawGameplayRandom, GameplayRngRegistry, WIN_METRIC_LABELS, type WinMetricProfile } from '../core/helpers';
import { type GameSettingsState } from '../saves/save-load-replay';
import { isCompetitiveModeSelection, isTeamModeSelection, TEAM_OPPONENT_ID, TEAM_PLAYER_ID } from '../rules/actions-and-reducer';
import { calculateActorOutstandingDebt } from '../rules/economy-and-teams';
import {
  AI_TUNING_LAB_DEFAULT_PLAN, type AIAction, type ClassicAiRuntimeContext, classicSuccessChance, classicTravelCost, enumerateLegalActions, scoreCandidate,
  weightsToGameSettings,
} from '../advice/ask-the-game';
import { getRegionControlSnapshot, getRequiredDepositToControl, sanitizeRegionDeposits } from '../assistants/command-center';
import { type ContentTheme } from '../rules/scenarios-and-dilemmas';
import { soloAiActionSignature, type SoloAiClaimRegistry, type SoloAiTurnRuntime, V96_SOLO_AI_LIMITS } from './turn-controller';
import { isChallengeBoardActive } from '../rules/challenge-expansion';
import { matchShapeHash } from '../rules/match-shape';
import { FIRST_RUN_GOAL, type FirstRunOutcome } from '../screens/first-run';
import { normalizeCampaignSeed } from '../saves/campaign';
import { fmtMoney, RIVAL_TURN_PACE_DESCRIPTION, RIVAL_TURN_PACE_OPTIONS, RIVAL_TURN_PACES, type RivalTurnPace, v99ReadJson, type V99StorageLike, v99WriteJson } from '../data/foundations-v99';
import { v99GrandTourView, v99IsRecord } from '../advice/trustworthy-advice';
import { v100RivalPolicyActive } from '../data/foundations-v100';
import { rivalRaceDebriefLine, rivalRaceRefine, v100RivalRaceChooserContext } from '../rules/rival-races';
import { v101RivalBoardChallenges, v101RivalFinalDayCandidates, v101RivalLadderRescore, v101RivalRollOdds, v101RivalRulesActive, v101RivalTravelCost } from './parity-and-recap';
import { v101BankruptcyCashAfterLoans } from '../rules/match-rules-and-endings';
import { type V101DailyChallengeRecord } from '../rules/content-and-daily';
import { isKernelMatch } from '../data/foundations-v113';
import { KernelQuotes } from '../play/kernel-quotes';
// </imports>
// ============================================================================
// SECTION 20AS: V9.9 MATCH FLOW — SEEDS, HONEST ENDINGS, THE RIVAL'S TURN
// ----------------------------------------------------------------------------
// Fixes to how a match starts, runs and ends: every new match gets its own seed (so matches differ) while a given
// seed still replays exactly, endings report what really happened, and the rival's turn is shown at the pace the
// player chose (rivalTurnPace — presentation only, never what the rival does). Helpers the fixes call live here; the
// fixes themselves are made in place and marked `// V9.9 (SECTION 20AS): …`.
// Suite v99mf (runV99MatchFlowSelfTests).
// ============================================================================

// ---- B1: every match is a different match ---------------------------------------------------------------------------
// A match runs on ONE seed, resolved once when it starts (resolveMatchSeed), given to the RNG registry before
// anything is drawn for the match, and recorded on the match as the optional gameState.matchSeed:
//   • an explicit seed (a scenario's authored seed, a campaign chapter's seed, a "play this seed again") wins;
//   • World RNG Mode "Deterministic" uses the configured seed exactly as V9.8 did (replays and pinned runs rely on it);
//   • World RNG Mode "Random" (the default) derives a new seed for every match from the configured world seed and a
//     per-browser match serial — the construction campaignSeedForSerial uses. No clock and no Math.random: the seed
//     is a hash of stored values, so the match stays fully seeded (saves, replays and "same seed" stay reproducible).
// Everything that used to hash settings.worldRngSeed for match content (regional opening, challenge boards, the
// match-shape deal, Co-Pilot approach candidates, outcome projection, the replay header) reads the match's seed
// through resolveEffectiveMatchSeed; a save without matchSeed (V9.8 and older) resolves to the value it always used.
// Persistence: gameState.matchSeed is optional (missing = legacy); the serial lives in localStorage under
// MATCH_SERIAL_STORAGE_KEY as { version: 1, serial } and falls back to an in-memory counter when storage is blocked.

/** Largest seed the seed inputs accept and the largest a derived match seed can be. */
export const MATCH_SEED_MAX = 2147483646;
/** V9.8's fallback when no seed is configured at all. */
export const MATCH_SEED_LEGACY_DEFAULT = 1337;
export const MATCH_SERIAL_STORAGE_KEY = 'aussie-adventure.v99.match-serial';
export const MATCH_SERIAL_MAX = 1e9;

/** Where a match's seed came from: given explicitly, the configured seed, or derived for this match. */
export type MatchSeedSource = 'explicit' | 'configured' | 'derived';
export interface MatchSeedResolution { seed: number; source: MatchSeedSource }
/** The three settings a match seed depends on. GameSettingsState satisfies it. */
export type MatchSeedSettingsView = Partial<Pick<GameSettingsState, 'worldRngMode' | 'worldRngSeed' | 'aiDeterministicSeed'>>;
/**
 * Optional fourth argument of initializeGameMode. `seed` starts the match on exactly that seed (a scenario's authored
 * seed, a campaign chapter's seed, "play this seed again"); `settings` are the settings the new match starts with when
 * they are not the live ones yet (a scenario applies its settings in the same tick it starts the match).
 */
export interface MatchStartOverrides { /** V12.0: who plays, as chosen at the setup (numbers of CHARACTERS); without a rival the match draws one. */ character?: number; rival?: number | null; seed?: number | null; settings?: GameSettingsState; dailyChallenge?: V101DailyChallengeRecord; /** V11.5: by the contested rules or never by them (a campaign chapter), whatever is chosen at the setup */ contested?: boolean } // V10.1 (SECTION 20BJ): dailyChallenge = the fixed-rules Daily the match is started as
/** The versioned record behind MATCH_SERIAL_STORAGE_KEY. */
export interface MatchSerialRecord { version: 1; serial: number }

/** A usable seed (a whole number of at least 1), or null. */
export function sanitizeMatchSeed(raw: unknown): number | null {
  return typeof raw === 'number' && Number.isSafeInteger(raw) && raw >= 1 ? raw : null;
}

/** The seed the match in `gameState` runs on, or null for a match started before V9.9 (no seed was recorded). */
export function readMatchSeed(gameState: unknown): number | null {
  if (!gameState || typeof gameState !== 'object') return null;
  return sanitizeMatchSeed((gameState as { matchSeed?: unknown }).matchSeed);
}

/**
 * The seed match content derives from: the match's own seed, or — for a match without one — `legacySeed`, the
 * expression that call site used in V9.8, so an old save keeps the boards and plans it already has.
 */
export function resolveEffectiveMatchSeed(gameState: unknown, legacySeed: number): number {
  return readMatchSeed(gameState) ?? legacySeed;
}

/** The configured seed, exactly as V9.8 chose it for every match. */
export function configuredMatchSeed(settings: MatchSeedSettingsView | null | undefined): number {
  return Number(settings?.worldRngSeed) || Number(settings?.aiDeterministicSeed) || MATCH_SEED_LEGACY_DEFAULT;
}

/** The seed of this browser's n-th match under a world seed: different for every serial, reproducible, 1..MATCH_SEED_MAX. */
export function deriveMatchSeed(worldSeed: number, serial: number): number {
  const world = sanitizeMatchSeed(Math.floor(Number(worldSeed))) ?? MATCH_SEED_LEGACY_DEFAULT;
  const n = Number.isFinite(serial) ? Math.max(1, Math.min(MATCH_SERIAL_MAX, Math.floor(serial))) : 1;
  // A private registry (the live game's streams are never touched), like campaignDrawFor.
  const registry = new GameplayRngRegistry(matchShapeHash(`match:${world}:${n}`) || 1);
  return Math.min(MATCH_SEED_MAX, Math.floor(registry.draw('TeamDraft') * MATCH_SEED_MAX) + 1);
}

/**
 * Which seed a new match runs on. An explicit seed wins; Deterministic mode (and `fixed`, the guided first match,
 * which stays the designed one) uses the configured seed; otherwise the seed is derived from the match serial.
 */
export function resolveMatchSeed(settings: MatchSeedSettingsView | null | undefined, serial: number, explicitSeed?: number | null, fixed: boolean = false): MatchSeedResolution {
  const explicit = sanitizeMatchSeed(explicitSeed);
  if (explicit !== null) return { seed: explicit, source: 'explicit' };
  if (fixed || settings?.worldRngMode === 'deterministic') return { seed: configuredMatchSeed(settings), source: 'configured' };
  return { seed: deriveMatchSeed(configuredMatchSeed(settings), serial), source: 'derived' };
}

/** How many matches this browser has been dealt a derived seed for. Missing, blocked or corrupt storage reads as 0. */
export function readMatchSerial(storage: V99StorageLike | null): number {
  const raw = v99ReadJson(storage, MATCH_SERIAL_STORAGE_KEY);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return 0;
  const record = raw as { version?: unknown; serial?: unknown };
  if (record.version !== 1 || typeof record.serial !== 'number' || !Number.isFinite(record.serial)) return 0;
  return Math.max(0, Math.min(MATCH_SERIAL_MAX, Math.floor(record.serial)));
}

/** Stores the serial. False (never throws) when storage is blocked or full. */
export function writeMatchSerial(storage: V99StorageLike | null, serial: number): boolean {
  const record: MatchSerialRecord = { version: 1, serial: Math.max(0, Math.min(MATCH_SERIAL_MAX, Math.floor(Number(serial) || 0))) };
  return v99WriteJson(storage, MATCH_SERIAL_STORAGE_KEY, record);
}

/**
 * The next match serial: one more than the larger of what the browser stored and what this session already used
 * (`sessionSerial` — so matches still differ within a session when storage is blocked). `persist: false` only reads.
 */
export function allocateMatchSerial(storage: V99StorageLike | null, sessionSerial: number, persist: boolean = true): { serial: number; persisted: boolean } {
  const session = Number.isFinite(sessionSerial) ? Math.max(0, Math.floor(sessionSerial)) : 0;
  const serial = Math.min(MATCH_SERIAL_MAX, Math.max(readMatchSerial(storage), session) + 1);
  return { serial, persisted: persist ? writeMatchSerial(storage, serial) : false };
}

/** What initializeGameMode needs to seed a match: the seed, where it came from, and the serial it consumed (if any). */
export interface MatchSeedPlan extends MatchSeedResolution { serial: number | null; persisted: boolean }

/**
 * Resolves the seed of a match that is about to start. Only a derived seed consumes a match serial, so scenarios,
 * campaign chapters, Deterministic mode and explicit seeds leave the counter alone.
 */
export function planMatchSeed(input: { settings: MatchSeedSettingsView | null | undefined; explicitSeed?: number | null; fixed?: boolean; storage: V99StorageLike | null; sessionSerial: number; persist?: boolean; avoidSeed?: number | null }): MatchSeedPlan {
  const preview = resolveMatchSeed(input.settings, 1, input.explicitSeed, input.fixed === true);
  if (preview.source !== 'derived') return { ...preview, serial: null, persisted: false };
  let allocated = allocateMatchSerial(input.storage, input.sessionSerial, input.persist !== false);
  // W4A (F4-04): `avoidSeed` is the seed of the match just played or loaded — on a device whose counter has not passed
  // it yet (a loaded save on a new profile) the next serial is taken, so a rematch is never the same match again.
  if (matchSerialAvoidingSeed(input.settings, allocated.serial, input.avoidSeed) !== allocated.serial) allocated = allocateMatchSerial(input.storage, allocated.serial, input.persist !== false);
  return { ...resolveMatchSeed(input.settings, allocated.serial, null, false), serial: allocated.serial, persisted: allocated.persisted };
}

/** The seed of one chapter of a campaign: every chapter differs, and a campaign seed always replays the same chapters. */
export function campaignChapterSeed(campaignSeed: number, chapterIndex: number): number {
  const chapter = Number.isFinite(chapterIndex) ? Math.max(0, Math.floor(chapterIndex)) : 0;
  const registry = new GameplayRngRegistry(matchShapeHash(`campaign:${normalizeCampaignSeed(campaignSeed)}:chapter:${chapter}`) || 1);
  return Math.min(MATCH_SEED_MAX, Math.floor(registry.draw('Campaign') * MATCH_SEED_MAX) + 1);
}

/**
 * Picks `count` distinct character indexes for the rival side from the match's TeamDraft stream (the caller seeds the
 * match first, so a seed always meets the same rivals). Excluded indexes are skipped; when fewer than `count` remain,
 * the rest are drawn with repeats. Pure apart from the draws it makes.
 */
export function drawMatchCharacterIndexes(count: number, excludedIndexes: readonly number[], characterCount: number): number[] {
  const available: number[] = [];
  for (let index = 0; index < characterCount; index++) { if (!excludedIndexes.includes(index)) available.push(index); }
  const selected: number[] = [];
  while (selected.length < count && available.length > 0) {
    const nextIndex = Math.floor(drawGameplayRandom('TeamDraft') * available.length);
    selected.push(available.splice(nextIndex, 1)[0]);
  }
  while (selected.length < count && characterCount > 0) {
    selected.push(Math.floor(drawGameplayRandom('TeamDraft') * characterCount));
  }
  return selected;
}

/**
 * Key of the "build this match's content" pass. It includes the match epoch, so every new match — also the second
 * one with the same mode and seed — gets its regional opening, starting package and content state again, while a
 * re-run inside one match is still recognised.
 */
export function contentInitKey(epoch: number, seed: number, day: unknown, mode: unknown): string {
  return `${epoch}|${seed}|${String(day)}|${String(mode)}`;
}

/** The seed line of the match standing panel. Nothing is shown for a match without a recorded seed (older saves). */
export const V99MatchSeedLine: React.FC<{ seed: number | null }> = ({ seed }) => {
  if (seed === null) return null;
  return (
    <div className="text-[11px] opacity-60 mt-1" data-testid="v99-match-seed" title="Every match runs on its own seed. The same seed deals the same weather, markets, events and rival.">
      Match seed {seed}
    </div>
  );
};

// ---- B2: endings that are true ----------------------------------------------------------------------------------------
// A match ends at ONE place per cause (advanceDay's end checks, the Grand Tour finale, the scenario check) and each of
// them now records WHY on the optional gameState.matchEnd ({ cause, winner, day }). Everything that reports the
// result — the end screen, the debrief, the Game Over toast, persistent AI memory, the campaign chapter result —
// resolves it through resolveMatchEndOutcome, so a bankrupt player is never shown a victory and an early ending says
// that it was one. A save without matchEnd (made before V9.9) resolves exactly as V9.8 did.
//   • The day limit: the rule is unchanged (the match ends when day totalDays would begin, so the last day played is
//     totalDays − 1). What changed is that every surface says so: isFinalPlayableDay drives a FINAL DAY chip, the End
//     Turn label, the "days to play" lines, the Final Stretch chip and two day-start notices.
//   • The mercy rule (evaluateMercyRule) only runs where there is a real opponent and the win condition it measures:
//     not in Single Player (no rival), not in Grand Tour (stamps decide), not in a scenario (objectives decide), and
//     not while Secret objectives & Final Stretch is on (that flag owns the comeback). It is announced on every day of
//     its five-day count, in both directions.
//   • The debrief (buildMatchDebriefReport) is computed from what the match recorded — the daily net-worth history,
//     the challenge log, the standing map, the end record — and says "not enough data" instead of inventing numbers.
//   • Scenario objectives read fields live play writes (resolveScenarioStanding, isScenarioRegionControlled,
//     countScenarioProposalsPassed); completions are kept per browser under SCENARIO_RECORD_STORAGE_KEY.
// Determinism: nothing here draws from an RNG stream or reads a clock.

// ---- The last day ------------------------------------------------------------------------------------------------------
/** True on the last day that is actually played: ending this day ends the match (day totalDays is never played). */
export function isFinalPlayableDay(day: number, totalDays: number): boolean {
  const d = Number(day), t = Number(totalDays);
  return Number.isFinite(d) && Number.isFinite(t) && t >= 2 && d >= t - 1;
}

/** Days still to be played, today included (0 once the match is over). */
export function playableDaysLeft(day: number, totalDays: number): number {
  const d = Number(day), t = Number(totalDays);
  if (!Number.isFinite(d) || !Number.isFinite(t)) return 0;
  return Math.max(0, Math.floor(t - d));
}

/** How many days a match of this length really has (the day counter stops one short of totalDays). */
export function matchLengthInDays(totalDays: number): number {
  const t = Number(totalDays);
  return Number.isFinite(t) ? Math.max(1, Math.floor(t) - 1) : 1;
}

/**
 * V9.9 (W3F1): day-ends still to come before the one that ends the match (0 on the final day). One arithmetic for the
 * advice (v99PlayableDaysAfterToday calls this) and for the match flow (matchLengthInDays is the last day played).
 */
export function playableDaysAfterToday(day: number, totalDays: number): number {
  const d = Number(day), t = Number(totalDays);
  if (!Number.isFinite(d) || !Number.isFinite(t) || Math.floor(t) < 2) return 0;
  return Math.max(0, matchLengthInDays(t) - Math.floor(d));
}

/** "N days to play, today included" — or the final-day sentence. For panels that state the time left. */
export function describeDaysToPlay(day: number, totalDays: number): string {
  if (isFinalPlayableDay(day, totalDays)) return 'Final day — the match ends when this day ends';
  const left = playableDaysLeft(day, totalDays);
  return `${left} days to play, today included`;
}

/** The same fact for lines that already hold `totalDays - day` (which counts today). */
export function finalDayCountdownText(daysLeftIncludingToday: number): string {
  const left = Math.floor(Number(daysLeftIncludingToday) || 0);
  return left <= 1 ? 'this is the final day' : `${left} days left including today`;
}

/** "Match ends …" for the next-deadline read-out; `daysLeftIncludingToday` is `totalDays - day`. */
export function matchEndsInText(daysLeftIncludingToday: number): string {
  const left = Math.floor(Number(daysLeftIncludingToday) || 0);
  return left <= 1 ? 'Match ends when this day ends' : `Match ends in ${left} days (today included)`;
}

/** The Final Stretch chip; `daysLeft` is the HUD view's `totalDays - day`. */
export function finalStretchChipText(daysLeft: number): string {
  const left = Math.floor(Number(daysLeft) || 0);
  return left <= 1 ? '🏁 Final Stretch · FINAL DAY' : `🏁 Final Stretch · ${left} days to play, today included`;
}

/** The End Turn label: on the final day the button says what it will do. */
export function endTurnButtonLabel(day: number, totalDays: number, base: string = 'End Turn'): string {
  return isFinalPlayableDay(day, totalDays) ? `${base} — finish match` : base;
}

/** V9.9 (W3F1): what an End Turn control adds on the final day (tooltips, the advice card); null on every other day. */
export function endTurnFinishesMatchNote(day: number, totalDays: number): string | null {
  return isFinalPlayableDay(day, totalDays) ? 'this is the final day — ending your turn finishes the match' : null;
}

/**
 * V9.9 (W3F1): the advice card's End Turn on the final day says what the click does, like the header button. Any other
 * day, or a card that is not End Turn, comes back unchanged.
 */
export function finalDayEndTurnCard<T extends { label: string; why: string; doLabel?: string }>(card: T, day: number, totalDays: number): T {
  const note = endTurnFinishesMatchNote(day, totalDays);
  if (!note) return card;
  return { ...card, label: endTurnButtonLabel(day, totalDays, card.label), why: `${card.why ? `${card.why}; ` : ''}${note}`, doLabel: 'Finish match' };
}

/** V9.9 (W3F1): "Decide by day N", never past the last day that is played (then: "Decide by day 9 — the final day"). */
export function decisionDeadlineText(expiresDay: number, lastDay?: number | null): string {
  const d = Number(expiresDay), last = Number(lastDay);
  if (!Number.isFinite(last) || last < 1 || !Number.isFinite(d) || d < last) return `Decide by day ${expiresDay}`;
  return `Decide by day ${Math.floor(last)} — the final day`;
}

/** The day-start notice that the end is near: three days out and on the final day. Null on every other day. */
export function finalDayNotice(newDay: number, totalDays: number): { message: string; type: 'warning' | 'info' } | null {
  const d = Number(newDay), t = Number(totalDays);
  if (!Number.isFinite(d) || !Number.isFinite(t) || t < 2 || d >= t) return null;
  if (d === t - 1) return { message: `🏁 Final day! The match ends when this day ends — sell, repay and make your last moves now.`, type: 'warning' };
  if (d === t - 3 && t >= 6) return { message: `⏳ Three days to play, today included: the match ends when day ${t - 1} ends.`, type: 'info' };
  return null;
}

/** The FINAL DAY chip beside the day label. */
export const V99FinalDayChip: React.FC<{ show: boolean }> = ({ show }) => {
  if (!show) return null;
  return (
    <span className="px-2 py-0.5 rounded-full bg-amber-500 text-black text-xs font-extrabold" role="status" data-testid="v99-final-day" title="This is the last day of the match. Ending this turn ends the match.">
      🏁 FINAL DAY
    </span>
  );
};

// ---- How the match ended (one source of truth) --------------------------------------------------------------------------
export type MatchEndCause = 'day_limit' | 'player_bankrupt' | 'rival_bankrupt' | 'mercy_player' | 'mercy_rival' | 'scenario' | 'grand_tour_finale';
export type MatchEndWinner = 'player' | 'opponent';
/**
 * Why and when a match ended. `day` is the last day that was played. `winner` is set when the cause itself decides
 * the match (bankruptcy, mercy rule, the finale, a scenario); null means the standings decide (the day limit).
 */
export interface MatchEndRecord { cause: MatchEndCause; winner: MatchEndWinner | null; day: number }

export const MATCH_END_CAUSES: readonly MatchEndCause[] = ['day_limit', 'player_bankrupt', 'rival_bankrupt', 'mercy_player', 'mercy_rival', 'scenario', 'grand_tour_finale'];

export function buildMatchEndRecord(cause: MatchEndCause, winner: MatchEndWinner | null, lastDayPlayed: number): MatchEndRecord {
  const day = Number.isFinite(lastDayPlayed) ? Math.max(1, Math.floor(lastDayPlayed)) : 1;
  return { cause, winner: cause === 'day_limit' ? null : winner, day };
}

/** A well-formed end record, or null (missing, damaged, unknown cause). */
export function sanitizeMatchEndRecord(raw: unknown): MatchEndRecord | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as { cause?: unknown; winner?: unknown; day?: unknown };
  const cause = MATCH_END_CAUSES.find(c => c === r.cause);
  if (!cause) return null;
  if (typeof r.day !== 'number' || !Number.isFinite(r.day) || r.day < 1) return null;
  const winner: MatchEndWinner | null = r.winner === 'player' || r.winner === 'opponent' ? r.winner : null;
  if (cause !== 'day_limit' && cause !== 'scenario' && winner === null) return null;
  return buildMatchEndRecord(cause, winner, r.day);
}

/** The end record of the match in `gameState`, or null (a live match, or a match that ended before V9.9). */
export function readMatchEnd(gameState: unknown): MatchEndRecord | null {
  if (!gameState || typeof gameState !== 'object') return null;
  return sanitizeMatchEndRecord((gameState as { matchEnd?: unknown }).matchEnd);
}

/** Names the end sentence needs. `playerSide` / `rivalSide` are as the end screen shows them ("You", a team name, the rival's name). */
export interface MatchEndNames {
  rivalSide: string; metricLabel: string; regionsGoal: boolean; teamMode: boolean;
  /** V10.1 (SECTION 20BD): a team match that tests cash AFTER loans (started before V10.1) says so in the bankruptcy line. */
  cashAfterLoans?: boolean;
  /** V9.9 (W3F1): set only where the human watches (the all-AI team match): the first team's name, used instead of "you" / "your team". */
  playerSide?: string | null;
}

/** V9.9 (W3F1): the all-AI team match — the human only watches, so no side is "you". */
export function isSpectatorMatch(selectedMode: unknown): boolean {
  return selectedMode === 'team_ai_vs_ai';
}

/** V9.9 (W3F1): the name that stands in for "you" where the human watches (null in every mode the player plays in). */
export function spectatorSideName(selectedMode: unknown, playerTeamName: unknown): string | null {
  return isSpectatorMatch(selectedMode) ? (String(playerTeamName || '').trim() || 'The first team') : null;
}

/** One plain sentence: when the match ended and why. */
export function describeMatchEnd(record: MatchEndRecord, names: MatchEndNames): string {
  const you = names.playerSide || (names.teamMode ? 'your team' : 'you'); // V9.9 (W3F1): the watched team's name for a spectator
  const rival = names.rivalSide || 'the rival';
  const metric = (names.metricLabel || 'the win condition').toLowerCase();
  const broke = `${names.cashAfterLoans === true ? 'cash after loans' : 'cash'} under $${BANKRUPTCY_THRESHOLD} at ${BANKRUPTCY_STREAK_DAYS} day-ends in a row`; // V10.1 (SECTION 20BD): older team matches count cash minus loans, and say so
  switch (record.cause) {
    case 'day_limit': return `The match ran its full length: ${record.day} days played.`;
    case 'player_bankrupt': return `Ended early on day ${record.day}: ${you} went bankrupt (${broke}).`;
    case 'rival_bankrupt': return `Ended early on day ${record.day}: ${rival} went bankrupt (${broke}).`;
    case 'mercy_player': return `Ended early on day ${record.day} by the mercy rule: ${you} ${names.regionsGoal ? 'held a decisive majority of regions' : `led ${rival} ${MERCY_RATIO}-to-1 on ${metric}`} for ${MERCY_STREAK_DAYS} days in a row.`;
    case 'mercy_rival': return `Ended early on day ${record.day} by the mercy rule: ${rival} ${names.regionsGoal ? 'held a decisive majority of regions' : `led ${you} ${MERCY_RATIO}-to-1 on ${metric}`} for ${MERCY_STREAK_DAYS} days in a row.`;
    case 'scenario': return record.winner === 'player' ? `Ended on day ${record.day}: the scenario objectives were completed.` : `Ended on day ${record.day}: the scenario was lost.`;
    case 'grand_tour_finale': return `Ended on day ${record.day}: ${record.winner === 'player' ? you : rival} completed the National Champion finale.`;
  }
}

/** What the metric comparison says (the shape evaluateWinConditionOutcome has always returned). */
export interface MetricOutcomeLike { playerWon: boolean; reason: string; playerValue: number; aiValue: number; decidingMetric: string }
/** The result every surface shows: the metric comparison, corrected by how the match actually ended. */
export interface ResolvedMatchOutcome extends MetricOutcomeLike {
  /** How the match ended; null for a live match or a pre-V9.9 save. */
  endCause: MatchEndCause | null;
  /** True when the match stopped before its day limit (bankruptcy, mercy rule, finale, scenario). */
  endedEarly: boolean;
  /** "Ended early on day 12: you went bankrupt (…)." — null when no end was recorded. */
  endLine: string | null;
  /** True in Single Player: there is no opponent to show. */
  solo: boolean;
}

/**
 * The one answer to "who won and why". Without a record the metric comparison stands untouched (live matches, old
 * saves). A day-limit ending keeps the comparison and adds the end sentence. A cause that decides the match
 * (bankruptcy, mercy rule, finale, scenario) sets the winner — whatever the metric says — and becomes the reason.
 */
export function resolveMatchEndOutcome(record: MatchEndRecord | null, metric: MetricOutcomeLike, names: MatchEndNames & { solo: boolean }): ResolvedMatchOutcome {
  const base: MetricOutcomeLike = { playerWon: Boolean(metric.playerWon), reason: String(metric.reason || ''), playerValue: Number(metric.playerValue) || 0, aiValue: Number(metric.aiValue) || 0, decidingMetric: String(metric.decidingMetric || '') };
  if (!record) return { ...base, endCause: null, endedEarly: false, endLine: null, solo: names.solo };
  const endLine = describeMatchEnd(record, names);
  if (record.cause === 'day_limit' || record.winner === null) return { ...base, endCause: record.cause, endedEarly: false, endLine, solo: names.solo };
  return { ...base, playerWon: record.winner === 'player', reason: endLine, endCause: record.cause, endedEarly: true, endLine, solo: names.solo };
}

/** V9.9 (W3F1): the standings a day-limit ending is decided on, with the values already formatted as the end screen shows them. */
export interface MatchOverStanding { playerWon: boolean; metricLabel: string; tieBreak: boolean; playerValue: string; rivalValue: string }

/**
 * V9.9 (W3F1): the Game Over notification. It used to be V9.8's text ("Game Over! AI finished ahead on most money
 * ($5,439 vs $1,000 against You)", "Mercy rule: AI dominated … for 5 days straight"), which the end screen now shows
 * beside the new end line — with another day and without the rival's name. It is built from the end record and the
 * same names as that line: the end sentence first, then who finished ahead (a day-limit ending) or who won.
 * `detail` replaces the standings sentence (the Grand Tour tie-break). The caller stamps it with `record.day`.
 */
export function matchOverNotice(input: { record: MatchEndRecord; names: MatchEndNames; solo?: boolean; standing?: MatchOverStanding | null; detail?: string | null }): { message: string; type: 'success' | 'ai' | 'error' | 'info' } {
  const { record, names } = input;
  const spectator = Boolean(names.playerSide);
  const you = names.playerSide || (names.teamMode ? 'Your team' : 'You');
  const rival = names.rivalSide || 'The rival';
  const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const endLine = describeMatchEnd(record, names);
  const decided = record.cause !== 'day_limit' && record.winner !== null;
  let result = '';
  let playerWon: boolean | null = null;
  if (input.solo) {
    result = record.cause === 'player_bankrupt' ? 'The run is over.' : '';
    playerWon = record.cause === 'player_bankrupt' ? false : null;
  } else if (decided) {
    playerWon = record.winner === 'player';
    result = record.cause === 'scenario' ? '' : playerWon ? (spectator ? `${you} wins.` : names.teamMode ? 'Your team wins!' : 'You win!') : `${cap(rival)} wins.`;
  } else if (typeof input.detail === 'string' && input.detail) {
    result = input.detail;
    playerWon = input.standing ? input.standing.playerWon : null;
  } else if (input.standing) {
    const st = input.standing;
    playerWon = st.playerWon;
    const verb = st.tieBreak ? 'won the tie-break' : 'finished ahead';
    const metric = (st.metricLabel || 'the win condition').toLowerCase();
    const mine = spectator ? `${you}'s` : names.teamMode ? "your team's" : 'your';
    result = st.playerWon
      ? `${you} ${verb} on ${metric}: ${st.playerValue} against ${rival}'s ${st.rivalValue}.`
      : `${cap(rival)} ${verb} on ${metric}: ${st.rivalValue} against ${mine} ${st.playerValue}.`;
  }
  const type: 'success' | 'ai' | 'error' | 'info' = record.cause === 'player_bankrupt' && !spectator ? 'error'
    : playerWon === null || spectator ? (input.solo && playerWon === null ? 'success' : 'info')
      : playerWon ? 'success' : 'ai';
  return { message: `Match over. ${endLine}${result ? ` ${result}` : ''}`, type };
}

/** What Grand Tour is scored on (its outcome carries the stamp counts under the 'regions' key). */
export const GRAND_TOUR_METRIC_LABEL = 'Passport stamps';
/** The two labels the result screen shows: what the match was played for, and what the quoted scores measure. */
export function matchMetricWording(selectedMode: unknown, decidingMetric: unknown, winCondition: unknown): { winLabel: string; metricLabel: string } {
  if (selectedMode === 'grand_tour') return { winLabel: 'Grand Tour', metricLabel: GRAND_TOUR_METRIC_LABEL };
  const labels = WIN_METRIC_LABELS as Record<string, string>;
  const win = String(winCondition || ''), deciding = String(decidingMetric || win);
  return { winLabel: labels[win] || win || 'Score', metricLabel: labels[deciding] || deciding || 'Score' };
}

/** The money a side is credited with on the "Most Money" condition: cash net of protected cash and outstanding loans. */
export function soloMoneyMetricValue(actor: { money?: unknown; protectedCash?: unknown; loans?: unknown; advancedLoans?: unknown } | null | undefined, vaultExclusionActive: boolean): number {
  const money = Number(actor?.money) || 0;
  const protectedCash = vaultExclusionActive ? (Number(actor?.protectedCash) || 0) : 0;
  return Math.max(0, money - protectedCash - calculateActorOutstandingDebt(actor));
}

// ---- The mercy rule ----------------------------------------------------------------------------------------------------
export const MERCY_STREAK_DAYS = 5;
export const MERCY_RATIO = 5;
export type MercySuspension = 'no_rival' | 'grand_tour' | 'scenario' | 'match_shape' | 'contested';
export interface MercyTracker { player: number; ai: number }
export interface MercyRuleInput {
  selectedMode: unknown;
  /** A scenario is being played (its own objectives decide the match). */
  scenarioActive: boolean;
  /** Secret objectives & Final Stretch is on (that flag owns the comeback and the finale). */
  matchShapeEnabled: boolean;
  /** V11.5: a match under the contested rules is played to the last day. */
  contested?: boolean;
  /** True when the win condition counts regions (then the rule is "majority and four ahead", not a ratio). */
  regionsGoal: boolean;
  playerValue: number; rivalValue: number;
  playerRegions: number; rivalRegions: number;
  tracker: Partial<MercyTracker> | null | undefined;
  /**
   * True on a money or net-worth goal. There a side at $0 or below (cash net of loans) is behind any side that holds at
   * least MERCY_RATIO dollars — the count no longer stops because the trailing side got poorer. Count goals (challenges)
   * keep V9.8's zero guard, which protects day 1 (1 challenge against 0 is not a rout). Missing = false = V9.8 arithmetic.
   */
  currencyGoal?: boolean;
}
export interface MercyRuleResult { suspended: MercySuspension | null; tracker: MercyTracker; ended: 'player' | 'rival' | null }

/** Why the mercy rule does not run in this match, or null when it does. */
export function mercyRuleSuspension(input: Pick<MercyRuleInput, 'selectedMode' | 'scenarioActive' | 'matchShapeEnabled' | 'contested'>): MercySuspension | null {
  if (input.contested) return 'contested';
  if (input.selectedMode === 'single') return 'no_rival';
  if (input.selectedMode === 'grand_tour') return 'grand_tour';
  if (input.selectedMode === 'scenario' || input.scenarioActive) return 'scenario';
  if (input.matchShapeEnabled) return 'match_shape';
  return null;
}

/**
 * One day of the mercy rule. Where it runs the arithmetic is V9.8's: a side that leads 5-to-1 on the win metric (or,
 * on a regions goal, holds a majority and four more than the other) adds a day to its streak, anything else resets
 * it, and five days in a row end the match. Where it is suspended both streaks stay at 0 and nothing ends.
 */
export function evaluateMercyRule(input: MercyRuleInput): MercyRuleResult {
  const suspended = mercyRuleSuspension(input);
  if (suspended) return { suspended, tracker: { player: 0, ai: 0 }, ended: null };
  const prevPlayer = Math.max(0, Math.floor(Number(input.tracker?.player) || 0));
  const prevAi = Math.max(0, Math.floor(Number(input.tracker?.ai) || 0));
  const pv = Number(input.playerValue) || 0, rv = Number(input.rivalValue) || 0;
  const pr = Number(input.playerRegions) || 0, rr = Number(input.rivalRegions) || 0;
  // On a currency goal the trailing side is measured from at least $1, so "5-to-1" still means something at $0 and below;
  // for values of $1 and more this is exactly the ratio test.
  const ratioLead = (lead: number, trail: number): boolean => input.currencyGoal === true
    ? (lead > 0 && lead >= MERCY_RATIO * Math.max(trail, 1))
    : (trail > 0 && lead / trail >= MERCY_RATIO);
  const playerDominates = input.regionsGoal ? pr >= Math.max(REGION_CONTROL_MAJORITY, rr + 4) : ratioLead(pv, rv);
  const rivalDominates = input.regionsGoal ? rr >= Math.max(REGION_CONTROL_MAJORITY, pr + 4) : ratioLead(rv, pv);
  const tracker: MercyTracker = { player: playerDominates ? prevPlayer + 1 : 0, ai: rivalDominates ? prevAi + 1 : 0 };
  const ended: MercyRuleResult['ended'] = tracker.player >= MERCY_STREAK_DAYS ? 'player' : tracker.ai >= MERCY_STREAK_DAYS ? 'rival' : null;
  return { suspended: null, tracker, ended };
}

/** V9.9 (W3F1): where in the match the mercy rule is being looked at. Without it nothing is known about the day limit (V9.8 wording). */
export interface MercyTiming { day: number; totalDays: number }

/**
 * V9.9 (W3F1): true while a streak that stands at `count` days can still reach MERCY_STREAK_DAYS before the day limit
 * ends the match anyway. The count grows by one per day-end and the last day-end of a match is the day limit itself,
 * so (5 − count) more day-ends must fit into playableDaysAfterToday. A countdown that cannot complete is not announced:
 * on day 9 of 10 the screen used to say "close the gap or the match ends in 4 more days".
 */
export function mercyStreakCanComplete(count: number, timing?: MercyTiming | null): boolean {
  if (!timing) return true;
  const day = Number(timing.day), total = Number(timing.totalDays);
  if (!Number.isFinite(day) || !Number.isFinite(total) || Math.floor(total) < 2) return true;
  return MERCY_STREAK_DAYS - Math.floor(Number(count) || 0) <= playableDaysAfterToday(day, total);
}

/**
 * V9.9 (W3F1): at the day-end that also reaches the day limit, the limit ends the match (its full length was played and
 * the standings decide — the side that leads 5-to-1 wins either way); the mercy rule only ever ends a match EARLY.
 * This is the same boundary as mercyStreakCanComplete, so a countdown is announced exactly when it can end the match.
 */
export function mercyEndingApplies(ended: MercyRuleResult['ended'], newDay: number, totalDays: number): MercyRuleResult['ended'] {
  const d = Number(newDay), t = Number(totalDays);
  return ended !== null && Number.isFinite(d) && Number.isFinite(t) && Math.floor(t) >= 2 && d >= t ? null : ended;
}

/**
 * The daily announcement while a mercy streak is running (days 1–4 of 5). Null when there is nothing to announce.
 * V9.9 (W3F1): `timing` — a streak that cannot complete before the day limit is not announced.
 */
export function mercyCountdownNotice(tracker: Partial<MercyTracker> | null | undefined, names: MatchEndNames, timing?: MercyTiming | null): { message: string; type: 'warning' | 'info' } | null {
  const ai = Math.floor(Number(tracker?.ai) || 0), player = Math.floor(Number(tracker?.player) || 0);
  const you = names.playerSide || (names.teamMode ? 'your team' : 'you');
  const rival = names.rivalSide || 'the rival';
  const metric = (names.metricLabel || 'the win condition').toLowerCase();
  const left = (n: number) => { const d = MERCY_STREAK_DAYS - n; return `${d} more day${d === 1 ? '' : 's'}`; };
  if (ai >= 1 && ai < MERCY_STREAK_DAYS && mercyStreakCanComplete(ai, timing)) {
    const lead = names.regionsGoal ? `${rival} has held a decisive majority of regions` : `${rival} has led ${you} ${MERCY_RATIO}-to-1 on ${metric}`;
    return { message: `⚠️ Mercy rule: ${lead} for ${ai} of ${MERCY_STREAK_DAYS} days. ${names.playerSide ? `If it holds, the match ends in ${left(ai)}.` : `Close the gap or the match ends in ${left(ai)}.`}`, type: names.playerSide ? 'info' : 'warning' };
  }
  if (player >= 1 && player < MERCY_STREAK_DAYS && mercyStreakCanComplete(player, timing)) {
    const have = names.playerSide ? 'has' : 'have';
    const lead = names.regionsGoal ? `${you} ${have} held a decisive majority of regions` : `${you} ${have} led ${rival} ${MERCY_RATIO}-to-1 on ${metric}`;
    return { message: `Mercy rule: ${lead} for ${player} of ${MERCY_STREAK_DAYS} days. If it holds, the match ends ${names.playerSide ? '' : 'as a win '}in ${left(player)}.`, type: 'info' };
  }
  return null;
}

/**
 * Said once when a running mercy count stops without ending the match (the gap closed), so an announced countdown never
 * just disappears. `previous` is the tracker before the day, `result` what evaluateMercyRule returned for it.
 */
export function mercyResetNotice(previous: Partial<MercyTracker> | null | undefined, result: MercyRuleResult, names: MatchEndNames, /** V9.9 (W3F1): the day that is BEGINNING — a count that was never announced (it could not complete) is not reported as reset either. */ timing?: MercyTiming | null): { message: string; type: 'info' } | null {
  if (result.suspended !== null || result.ended !== null) return null;
  const yesterday: MercyTiming | null = timing ? { day: Number(timing.day) - 1, totalDays: timing.totalDays } : null;
  const was = (v: unknown): boolean => { const n = Math.floor(Number(v) || 0); return n >= 1 && n < MERCY_STREAK_DAYS && mercyStreakCanComplete(n, yesterday); };
  const you = names.playerSide || (names.teamMode ? 'your team' : 'you');
  const rival = names.rivalSide || 'the rival';
  const metric = (names.metricLabel || 'the win condition').toLowerCase();
  const single = names.teamMode || Boolean(names.playerSide); // "your team leads" / "Azure Team leads" — "you lead"
  if (was(previous?.ai) && result.tracker.ai === 0) {
    const lead = names.regionsGoal ? 'holds a decisive majority of regions' : `leads ${you} ${MERCY_RATIO}-to-1 on ${metric}`;
    return { message: `Mercy rule: the count against ${you} is back to 0 — ${rival} no longer ${lead}.`, type: 'info' };
  }
  if (was(previous?.player) && result.tracker.player === 0) {
    const lead = names.regionsGoal ? `${single ? 'holds' : 'hold'} a decisive majority of regions` : `${single ? 'leads' : 'lead'} ${rival} ${MERCY_RATIO}-to-1 on ${metric}`;
    return { message: `Mercy rule: ${names.playerSide ? `${names.playerSide}'s` : 'your'} count is back to 0 — ${you} no longer ${lead}. The match plays on.`, type: 'info' };
  }
  return null;
}

/**
 * The header's red chip while the rival's mercy streak is running. Null otherwise. `regionsGoal`: the win condition counts regions.
 * V9.9 (W3F1): `timing` — null as well once the streak can no longer complete before the day limit (the Current Focus
 * keeps the match goal on the final days instead of "…or the match ends in 4 more days").
 */
export function mercyHeaderWarning(tracker: Partial<MercyTracker> | null | undefined, gameMode: unknown, regionsGoal: boolean = false, timing?: MercyTiming | null): { label: string; detail: string } | null {
  const ai = Math.floor(Number(tracker?.ai) || 0);
  if (gameMode !== 'game' || ai < 1 || ai >= MERCY_STREAK_DAYS || !mercyStreakCanComplete(ai, timing)) return null;
  const d = MERCY_STREAK_DAYS - ai;
  const lead = regionsGoal ? 'The rival has held a decisive majority of regions' : `The rival has led ${MERCY_RATIO}-to-1`;
  return { label: `Mercy rule: ${ai} of ${MERCY_STREAK_DAYS} days`, detail: `${lead} for ${ai} day${ai === 1 ? '' : 's'}. Close the gap or the match ends in ${d} more day${d === 1 ? '' : 's'}.` };
}

/**
 * V9.9 (W3F1): the header's quiet chip while the PLAYER's own mercy streak is running. The daily notice is an 'info'
 * toast, and on a day with three other day-start toasts the lane never showed it — a leading player first heard of
 * the count when it reset. Null when no streak runs, when the rival's streak holds the red chip's place, or when the
 * streak can no longer complete before the day limit. `playerSide`: the watched team in the all-AI match.
 */
export function mercyLeadChip(tracker: Partial<MercyTracker> | null | undefined, gameMode: unknown, opts?: { regionsGoal?: boolean; teamMode?: boolean; playerSide?: string | null; timing?: MercyTiming | null }): { label: string; detail: string } | null {
  const player = Math.floor(Number(tracker?.player) || 0);
  if (gameMode !== 'game' || player < 1 || player >= MERCY_STREAK_DAYS || !mercyStreakCanComplete(player, opts?.timing)) return null;
  const d = MERCY_STREAK_DAYS - player;
  const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`;
  const who = opts?.playerSide ? `${opts.playerSide} has` : opts?.teamMode ? 'Your team has' : 'You have';
  const lead = opts?.regionsGoal ? `${who} held a decisive majority of regions` : `${who} led ${MERCY_RATIO}-to-1`;
  return {
    label: opts?.playerSide ? `Mercy rule: ${opts.playerSide} ${player} of ${MERCY_STREAK_DAYS} days` : `Mercy rule: ${player} of ${MERCY_STREAK_DAYS} days your way — win in ${d} more`,
    detail: `${lead} for ${days(player)}. If it holds, the match ends ${opts?.playerSide ? '' : 'as a win '}in ${d} more day${d === 1 ? '' : 's'}.`
  };
}

/** Share of the mercy count the rival has reached (0..1) — what the "rival near victory" warning reports. Null where no rival can win by it. */
export function rivalMercyProgress(tracker: Partial<MercyTracker> | null | undefined, selectedMode: unknown): number | null {
  if (selectedMode === 'single') return null;
  return Math.max(0, Math.min(1, (Math.floor(Number(tracker?.ai) || 0)) / MERCY_STREAK_DAYS));
}

// ---- The tutorial's last word ------------------------------------------------------------------------------------------
/** The toast that ends the guided first match: says honestly whether the goal was met; only a met goal is a "success". */
export function firstRunFinishNotice(outcome: FirstRunOutcome, progress: { money: number; challengesWon: number }, teamsLine: string, toolsLine: string = 'Every tool is on screen now and the match carries on.'): { message: string; type: 'success' | 'info' } {
  const toolsTail = toolsLine.charAt(0).toLowerCase() + toolsLine.slice(1); // mid-sentence form
  if (outcome === 'goal_met') return { message: `🎓 Goal met — tutorial complete! ${toolsLine}${teamsLine}`, type: 'success' };
  if (outcome === 'deadline') {
    const money = Math.max(0, Math.round(Number(progress.money) || 0)), won = Math.max(0, Math.floor(Number(progress.challengesWon) || 0));
    return { message: `🎓 Day ${FIRST_RUN_GOAL.byDay} is done — not this time: ${fmtMoney(money)} of ${fmtMoney(FIRST_RUN_GOAL.money)} and ${won} of ${FIRST_RUN_GOAL.challenges} challenges. The tutorial is over all the same: ${toolsTail}${teamsLine}`, type: 'info' };
  }
  return { message: '🎓 Tutorial skipped — the full game is open. Settings → Guided first match brings it back on the next launch.', type: 'info' };
}

// ---- Scenario objectives that live play can complete -------------------------------------------------------------------
/** Proposal statuses that mean "this proposal went through". ('passed' never existed in play; kept for old custom data.) */
export const SCENARIO_PASSED_PROPOSAL_STATUSES: readonly string[] = ['accepted', 'completed', 'passed'];

/** How many proposals went through (accepted or completed). */
export function countScenarioProposalsPassed(proposals: unknown): number {
  if (!Array.isArray(proposals)) return 0;
  return proposals.filter(p => Boolean(p) && typeof p === 'object' && SCENARIO_PASSED_PROPOSAL_STATUSES.includes(String((p as { status?: unknown }).status))).length;
}

/**
 * The player's standing as scenario objectives measure it: the best (or, with 'avg', the average) standing over
 * the eight regions, read from the canonical map play writes (gameState.standingPerActor). `player.regionalStanding`
 * — the field these objectives used to read, which live play never creates — is only a fallback for hand-built states.
 */
export function resolveScenarioStanding(gameState: unknown, player: unknown, mode: 'max' | 'avg'): number {
  const actorId = String((player as { id?: unknown } | null | undefined)?.id || 'player');
  const map = gameState && typeof gameState === 'object' ? (gameState as { standingPerActor?: unknown }).standingPerActor : null;
  const canonical = map && typeof map === 'object' ? (map as Record<string, unknown>)[actorId] : null;
  const legacy = (player as { regionalStanding?: unknown } | null | undefined)?.regionalStanding;
  const source = canonical && typeof canonical === 'object' ? canonical : (legacy && typeof legacy === 'object' ? legacy : null);
  if (!source) return 0;
  const values = Object.values(source as Record<string, unknown>).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  if (values.length === 0) return 0;
  if (mode === 'avg') return values.reduce((a, b) => a + b, 0) / values.length;
  return Math.max(0, ...values);
}

/** True when the player (or the player's team) is the controller of that region — wherever the player is standing. */
export function isScenarioRegionControlled(gameState: unknown, player: unknown, regionId: string): boolean {
  const deposits = sanitizeRegionDeposits(gameState && typeof gameState === 'object' ? (gameState as { regionDeposits?: unknown }).regionDeposits : null);
  const controllerId = getRegionControlSnapshot(deposits[regionId] || {}).controllerId;
  if (!controllerId) return false;
  const p = (player || {}) as { id?: unknown; teamId?: unknown };
  return controllerId === String(p.id || 'player') || (typeof p.teamId === 'string' && controllerId === p.teamId);
}

/** National stability as scenario objectives read it: the real value (0 is 0), 100 only when the system has no state yet. */
export function resolveScenarioStability(gameState: unknown): number {
  const state = gameState && typeof gameState === 'object' ? (gameState as { publicStabilityState?: { nationalStability?: unknown } | null }).publicStabilityState : null;
  const value = state?.nationalStability;
  return typeof value === 'number' && Number.isFinite(value) ? value : 100;
}

export const SCENARIO_RECORD_STORAGE_KEY = 'aussie-adventure.v99.scenario-records';
export const SCENARIO_RECORD_MAX_ENTRIES = 200;
/** One scenario's record on this device. */
export interface ScenarioRecordEntry { completions: number; bestDay: number }
export interface ScenarioRecordStore { version: 1; scenarios: Record<string, ScenarioRecordEntry> }

export function sanitizeScenarioRecordStore(raw: unknown): ScenarioRecordStore {
  const empty: ScenarioRecordStore = { version: 1, scenarios: {} };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty;
  const r = raw as { version?: unknown; scenarios?: unknown };
  if (r.version !== 1 || !r.scenarios || typeof r.scenarios !== 'object' || Array.isArray(r.scenarios)) return empty;
  const scenarios: Record<string, ScenarioRecordEntry> = {};
  Object.entries(r.scenarios as Record<string, unknown>).slice(0, SCENARIO_RECORD_MAX_ENTRIES).forEach(([id, value]) => {
    if (!id || !value || typeof value !== 'object') return;
    const e = value as { completions?: unknown; bestDay?: unknown };
    const completions = typeof e.completions === 'number' && Number.isFinite(e.completions) ? Math.max(0, Math.floor(e.completions)) : 0;
    const bestDay = typeof e.bestDay === 'number' && Number.isFinite(e.bestDay) ? Math.max(1, Math.floor(e.bestDay)) : 0;
    if (completions > 0 && bestDay > 0) scenarios[id] = { completions, bestDay };
  });
  return { version: 1, scenarios };
}

export function readScenarioRecords(storage: V99StorageLike | null): ScenarioRecordStore {
  return sanitizeScenarioRecordStore(v99ReadJson(storage, SCENARIO_RECORD_STORAGE_KEY));
}

/** Adds one completion of `scenarioId` on `day`. Pure: returns the next store and what the end screen should say. */
export function applyScenarioCompletion(store: ScenarioRecordStore, scenarioId: string, day: number): { store: ScenarioRecordStore; entry: ScenarioRecordEntry; firstCompletion: boolean; newBest: boolean } {
  const clean = sanitizeScenarioRecordStore(store);
  const d = Number.isFinite(day) ? Math.max(1, Math.floor(day)) : 1;
  const prev = clean.scenarios[scenarioId] || null;
  const entry: ScenarioRecordEntry = { completions: (prev ? prev.completions : 0) + 1, bestDay: prev ? Math.min(prev.bestDay, d) : d };
  return { store: { version: 1, scenarios: { ...clean.scenarios, [scenarioId]: entry } }, entry, firstCompletion: !prev, newBest: Boolean(prev) && d < (prev ? prev.bestDay : d) };
}

/** Records a scenario victory in browser storage. Never throws; `saved` is false when storage is blocked. */
export function recordScenarioCompletion(storage: V99StorageLike | null, scenarioId: string, day: number): { entry: ScenarioRecordEntry; firstCompletion: boolean; newBest: boolean; saved: boolean } {
  const next = applyScenarioCompletion(readScenarioRecords(storage), scenarioId, day);
  return { entry: next.entry, firstCompletion: next.firstCompletion, newBest: next.newBest, saved: v99WriteJson(storage, SCENARIO_RECORD_STORAGE_KEY, next.store) };
}

/** The scenario end screen's acknowledgement line. Null when the scenario was not won and never has been. */
export function describeScenarioRecord(entry: ScenarioRecordEntry | null, isVictory: boolean, completedOnDay: number, justRecorded: { firstCompletion: boolean; newBest: boolean } | null): string | null {
  if (!entry) return isVictory ? `Completed on day ${completedOnDay}.` : null;
  const times = `${entry.completions} time${entry.completions === 1 ? '' : 's'}`;
  if (!isVictory) return `You have completed this scenario ${times} before — best: day ${entry.bestDay}.`;
  if (justRecorded?.firstCompletion) return `First completion! Finished on day ${completedOnDay}. This device now remembers it.`;
  if (justRecorded?.newBest) return `New best: day ${entry.bestDay}. Completed ${times} on this device.`;
  return `Completed ${times} on this device — best: day ${entry.bestDay}.`;
}

// ---- The debrief, computed from what the match recorded ----------------------------------------------------------------
export interface MatchHistoryPoint { day: number; playerWorth: number; aiWorth: number }

/** The recorded net-worth history as clean, day-ordered points (one per day; a later record of a day replaces an earlier one). */
export function sanitizeMatchHistory(raw: unknown): MatchHistoryPoint[] {
  if (!Array.isArray(raw)) return [];
  const byDay = new Map<number, MatchHistoryPoint>();
  raw.forEach(entry => {
    if (!entry || typeof entry !== 'object') return;
    const e = entry as { day?: unknown; playerWorth?: unknown; aiWorth?: unknown };
    if (typeof e.day !== 'number' || !Number.isFinite(e.day) || typeof e.playerWorth !== 'number' || !Number.isFinite(e.playerWorth)) return;
    const aiWorth = typeof e.aiWorth === 'number' && Number.isFinite(e.aiWorth) ? e.aiWorth : 0;
    byDay.set(Math.floor(e.day), { day: Math.floor(e.day), playerWorth: e.playerWorth, aiWorth });
  });
  return Array.from(byDay.values()).sort((a, b) => a.day - b.day);
}

export interface MatchRecapInput {
  history: readonly MatchHistoryPoint[];
  /** The challenge log (wins), as gameState.challengeCompletions holds it. */
  completions: ReadonlyArray<{ playerId?: unknown; turn?: unknown }>;
  playerIds: readonly string[];
  rivalIds: readonly string[];
  /** False in Single Player: nothing about a rival is computed or said. */
  hasRival: boolean;
  rivalName: string;
}
export interface MatchDayChange { day: number; playerDelta: number; rivalDelta: number; gapDelta: number; playerBefore: number }
export interface MatchRecap {
  daysRecorded: number;
  /** Day-to-day changes (one fewer than the recorded days). */
  changes: MatchDayChange[];
  daysLed: number; daysTrailed: number;
  leadChanges: number; lastLeadChangeDay: number | null;
  /** Days on which the player's net worth grew, out of `changes.length`. */
  growthDays: number;
  bestDay: MatchDayChange | null; worstDay: MatchDayChange | null;
  /** Net worth at the first and last recorded day. */
  playerFirst: number | null; playerLast: number | null; rivalFirst: number | null; rivalLast: number | null;
  playerChallengeWins: number; rivalChallengeWins: number;
  /** The up-to-three biggest moves of the gap (of the player's own net worth in Single Player), in day order. */
  swings: MatchDayChange[];
}

/** What the match recorded, reduced to the facts the debrief states. Pure; an empty history gives an empty recap. */
export function buildMatchRecap(input: MatchRecapInput): MatchRecap {
  const history = sanitizeMatchHistory(input.history);
  const changes: MatchDayChange[] = [];
  for (let i = 1; i < history.length; i++) {
    const prev = history[i - 1], cur = history[i];
    const playerDelta = Math.round(cur.playerWorth - prev.playerWorth), rivalDelta = input.hasRival ? Math.round(cur.aiWorth - prev.aiWorth) : 0;
    changes.push({ day: cur.day, playerDelta, rivalDelta, gapDelta: playerDelta - rivalDelta, playerBefore: Math.round(prev.playerWorth) });
  }
  let daysLed = 0, daysTrailed = 0, leadChanges = 0, lastSign = 0;
  let lastLeadChangeDay: number | null = null;
  if (input.hasRival) {
    history.forEach(p => {
      const sign = p.playerWorth > p.aiWorth ? 1 : p.playerWorth < p.aiWorth ? -1 : 0;
      if (sign > 0) daysLed += 1; else if (sign < 0) daysTrailed += 1;
      if (sign !== 0) { if (lastSign !== 0 && sign !== lastSign) { leadChanges += 1; lastLeadChangeDay = p.day; } lastSign = sign; }
    });
  }
  const best = changes.reduce<MatchDayChange | null>((acc, c) => (c.playerDelta > 0 && (!acc || c.playerDelta > acc.playerDelta) ? c : acc), null);
  const worst = changes.reduce<MatchDayChange | null>((acc, c) => (c.playerDelta < 0 && (!acc || c.playerDelta < acc.playerDelta) ? c : acc), null);
  const size = (c: MatchDayChange) => Math.abs(input.hasRival ? c.gapDelta : c.playerDelta);
  const swings = changes.filter(c => size(c) > 0).slice().sort((a, b) => size(b) - size(a) || a.day - b.day).slice(0, 3).sort((a, b) => a.day - b.day);
  const wins = (ids: readonly string[]) => (Array.isArray(input.completions) ? input.completions : []).filter(c => Boolean(c) && ids.includes(String(c.playerId))).length;
  const first = history[0] || null, last = history[history.length - 1] || null;
  return {
    daysRecorded: history.length, changes, daysLed, daysTrailed, leadChanges, lastLeadChangeDay,
    growthDays: changes.filter(c => c.playerDelta > 0).length, bestDay: best, worstDay: worst,
    playerFirst: first ? Math.round(first.playerWorth) : null, playerLast: last ? Math.round(last.playerWorth) : null,
    rivalFirst: first && input.hasRival ? Math.round(first.aiWorth) : null, rivalLast: last && input.hasRival ? Math.round(last.aiWorth) : null,
    playerChallengeWins: wins(input.playerIds), rivalChallengeWins: input.hasRival ? wins(input.rivalIds) : 0, swings
  };
}

export type MatchGrade = 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
/**
 * The overall grade, from the result itself: who won, by how much, how the match ended and how steadily the player's
 * net worth grew. A bankruptcy is an F, a mercy-rule loss is never above D, a narrow win is a B and only a clear win
 * reaches A or S. A Single Player run is graded on how far net worth grew over the recorded days.
 */
export function gradeMatchResult(input: { won: boolean; hasRival: boolean; playerValue: number; rivalValue: number; cause: MatchEndCause | null; growthShare: number | null; growthMultiple: number | null }): MatchGrade {
  if (input.cause === 'player_bankrupt') return 'F';
  const clamp01 = (n: number) => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));
  const steadiness = input.growthShare === null ? 0.5 : clamp01(input.growthShare);
  if (!input.hasRival) {
    const m = input.growthMultiple;
    if (m === null || !Number.isFinite(m)) return 'C';
    return m >= 10 ? 'S' : m >= 5 ? 'A' : m >= 2 ? 'B' : m >= 1 ? 'C' : 'D';
  }
  const pv = Math.max(0, Number(input.playerValue) || 0), rv = Math.max(0, Number(input.rivalValue) || 0);
  if (input.won) {
    const ratio = rv > 0 ? pv / rv : (pv > 0 ? 3 : 1);
    const score = 70 + 20 * clamp01(ratio - 1) + 10 * steadiness;
    return score >= 92 ? 'S' : score >= 80 ? 'A' : 'B';
  }
  const ratio = pv > 0 ? rv / pv : (rv > 0 ? 3 : 1);
  const score = 55 - 25 * clamp01((ratio - 1) / 2) + 10 * steadiness;
  const grade: MatchGrade = score >= 50 ? 'C' : score >= 35 ? 'D' : 'F';
  return input.cause === 'mercy_rival' && grade === 'C' ? 'D' : grade;
}

/** Which parts of the debrief rest on recorded data. A card whose flag is false says so instead of showing numbers. */
export interface DebriefDataAvailability { history: boolean; swingPoints: boolean; growth: boolean; opponent: boolean; governance: boolean; standing: boolean }
/** Facts the debrief screen shows beside the classic report (all computed; see buildMatchDebriefReport). */
export interface DebriefFacts {
  data: DebriefDataAvailability;
  /** "Ended early on day 12: …" or the full-length sentence; null without an end record. */
  endLine: string | null;
  /** Plain statements of what happened, in the order they are shown. */
  lines: string[];
  /** One concrete suggestion computed from the match; null when nothing specific can be said. */
  nextTime: string | null;
  growthDays: number; changeDays: number;
  daysLed: number; daysRecorded: number;
  /** Why a card has no data ("No rival in Single Player", …), keyed like `data`. */
  notes: Partial<Record<keyof DebriefDataAvailability, string>>;
  /** V9.9 (W3F1): how the end screen names the two sides (team names in team modes) and whether the human only watched. */
  sides?: MatchSideLabels;
  /** V9.9 (W3F1): challenges won by the player's side — the one count every end-screen surface shows. */
  playerChallengeWins?: number;
}

/**
 * V9.9 (W3F1): the two sides of a result as the end screen names them. Team totals used to be credited to "You" and to
 * one rival actor ("▲ You $10,196 vs ◆ Scientist AI $76" for Tester's Team against Rose Team), and the all-AI match
 * ended with VICTORY / "You" for a spectator.
 */
export interface MatchSideLabels {
  /** "You", or the player's team name in a team mode. */
  you: string;
  /** The rival's name, or the rival team's name in a team mode. */
  rival: string;
  /** "you" / "your team" / the watched team's name — for use inside a sentence. */
  youInText: string;
  teamMode: boolean;
  /** The human only watched (the all-AI team match): no side is "you", nobody is congratulated. */
  spectator: boolean;
}

export function matchSideLabels(selectedMode: unknown, playerTeamName: unknown, rivalTeamName: unknown, rivalName: unknown): MatchSideLabels {
  const teamMode = isTeamModeSelection(typeof selectedMode === 'string' ? selectedMode : null);
  const spectatorName = spectatorSideName(selectedMode, playerTeamName);
  const team = String(playerTeamName || '').trim() || 'Your Team';
  return {
    you: spectatorName || (teamMode ? team : 'You'),
    rival: teamMode ? (String(rivalTeamName || '').trim() || 'AI Team') : (String(rivalName || '').trim() || 'Rival'),
    youInText: spectatorName || (teamMode ? 'your team' : 'you'),
    teamMode, spectator: spectatorName !== null
  };
}

/**
 * V9.9 (W3F1): the "Challenges Won" row of the stats block. In a team mode the debrief counts the TEAM's wins, so the
 * row says whose figure it is; the different challenges those wins cover follow in brackets when they differ.
 */
export function challengeStatRow(figures: { won: number; different: number }, sides: MatchSideLabels | null | undefined, actorName: string): { label: string; value: string } {
  const label = sides && sides.spectator ? `${actorName}'s challenges won:` : sides && sides.teamMode ? 'Your own challenges won:' : 'Challenges Won:';
  return { label, value: figures.different > 0 && figures.different < figures.won ? `${figures.won} (${figures.different} different)` : String(figures.won) };
}

/** V9.9 (W3F1): the headline of a result the human only watched ("AZURE TEAM WON"); null when the player played. */
export function spectatorHeadline(sides: MatchSideLabels | null | undefined, playerSideWon: boolean): string | null {
  return sides && sides.spectator ? `${(playerSideWon ? sides.you : sides.rival).toUpperCase()} WON` : null;
}

/**
 * V9.9 (W3F1): the two challenge figures of the stats rows. The debrief said "Challenges won: you 23" while Full Stats
 * said "Challenges Won: 16" one click away: the row counted the different challenges ever mastered and called them wins.
 * `won` is the debrief's own count (the match's challenge log, the same ids); without a log (a save from before the
 * log existed) it is the actor's own completed list. `different` is how many distinct challenges those wins cover.
 */
export function challengeStatFigures(gameState: unknown, actor: unknown, actorIds: readonly string[]): { won: number; different: number } {
  const gs = (gameState && typeof gameState === 'object' ? gameState : {}) as { challengeCompletions?: unknown };
  const a = (actor && typeof actor === 'object' ? actor : {}) as { challengesCompleted?: unknown; challengeMastery?: unknown };
  const completed: unknown[] = Array.isArray(a.challengesCompleted) ? a.challengesCompleted : [];
  const mastery = a.challengeMastery && typeof a.challengeMastery === 'object' ? Object.keys(a.challengeMastery as Record<string, unknown>).length : 0;
  const log: unknown[] | null = Array.isArray(gs.challengeCompletions) ? gs.challengeCompletions : null;
  const logged = log ? log.filter(c => Boolean(c) && actorIds.includes(String((c as { playerId?: unknown }).playerId))).length : 0;
  const won = logged > 0 ? logged : completed.length;
  const distinct = new Set(completed.map(c => String(c))).size;
  return { won, different: Math.min(won, mastery > 0 ? mastery : distinct) };
}

/** Turns actually played, for "Match completed in N turns". */
export function matchTurnsPlayed(record: MatchEndRecord | null, day: number, totalDays: number): number {
  if (record) return Math.max(1, record.day);
  const d = Number.isFinite(day) ? Math.floor(day) : 1, t = Number.isFinite(totalDays) ? Math.floor(totalDays) : 0;
  // No record (a match that ended before V9.9): at or past the day limit the last day played was totalDays − 1.
  return Math.max(1, t >= 2 && d >= t ? t - 1 : d);
}

/** The one "next time" suggestion, picked from what the match recorded. */
export function pickNextTimeLine(input: { won: boolean; hasRival: boolean; cause: MatchEndCause | null; recap: MatchRecap; rivalName: string; metricLabel: string }): string | null {
  const { recap } = input;
  const rival = input.rivalName || 'the rival';
  if (input.cause === 'player_bankrupt') return `Keep at least $${BANKRUPTCY_THRESHOLD} in cash when you end a day: ${BANKRUPTCY_STREAK_DAYS} day-ends under it end the match. Sell an item or take a loan before ending the turn.`;
  if (input.cause === 'mercy_rival') return `Stay within ${MERCY_RATIO}-to-1 of ${rival} on ${(input.metricLabel || 'the win condition').toLowerCase()}: the mercy rule ends the match after ${MERCY_STREAK_DAYS} days beyond that.`;
  if (input.won) return null;
  if (recap.daysRecorded >= 2 && recap.playerChallengeWins === 0) return 'You won no challenges this match. They are the quickest income — try one on day 1.';
  if (input.hasRival && recap.rivalChallengeWins >= 3 && recap.rivalChallengeWins >= recap.playerChallengeWins * 1.5) return `${rival} won ${recap.rivalChallengeWins} challenges to your ${recap.playerChallengeWins}. More attempts per day closes most of that gap.`;
  if (recap.changes.length >= 2 && recap.growthDays * 2 < recap.changes.length) return `Your net worth grew on only ${recap.growthDays} of ${recap.changes.length} days. A day without income is the costliest kind.`;
  if (recap.worstDay && recap.worstDay.playerBefore > 0 && -recap.worstDay.playerDelta >= recap.worstDay.playerBefore * 0.25) return `Day ${recap.worstDay.day} cost you ${fmtMoney(-recap.worstDay.playerDelta)} of net worth in one go. Smaller wagers on low odds would have kept you in reach.`;
  if (input.hasRival && recap.lastLeadChangeDay !== null) return `${rival} took the lead for good on day ${recap.lastLeadChangeDay}. Look at what changed around that day.`;
  return null;
}

const DEBRIEF_SETBACK_SHARE = 0.05;

/**
 * The post-match report, computed from recorded facts only. It keeps the DebriefAnalyticsReport shape; every number
 * in it comes from the match (net-worth history, challenge log, standing map, end record, the activity ledger when it
 * was on) and `facts.data` says which cards have data at all. Pure and deterministic for a given input
 * (`generatedAt` is passed in or left empty).
 */
export function buildMatchDebriefReport(params: DebriefAssemblyParams): DebriefAnalyticsReport {
  const gs = (params.gameState && typeof params.gameState === 'object' ? params.gameState : {}) as Record<string, unknown>;
  const settings = params.gameSettings;
  const outcome = params.outcome;
  const selectedMode = gs.selectedMode;
  const teamMode = isTeamModeSelection(typeof selectedMode === 'string' ? selectedMode : null);
  const hasRival = selectedMode !== 'single';
  const record = sanitizeMatchEndRecord(params.matchEnd !== undefined ? params.matchEnd : gs.matchEnd);
  const playerWon = outcome ? Boolean(outcome.playerWon) : true;
  const metricKey = String(outcome?.decidingMetric || settings?.winCondition || 'money');
  // Grand Tour is decided on passport stamps (its outcome reports them under the 'regions' key).
  const grandTour = selectedMode === 'grand_tour';
  const metricLabel = grandTour ? GRAND_TOUR_METRIC_LABEL : ((WIN_METRIC_LABELS as Record<string, string>)[metricKey] || 'Score');
  const oppName = String(params.aiPlayer?.name || params.teamsById?.[TEAM_OPPONENT_ID]?.name || 'Rival AI');
  const rivalSide = teamMode ? String(params.teamsById?.[TEAM_OPPONENT_ID]?.name || oppName) : oppName;
  // V9.9 (W3F1): the sides as the end screen names them; in the all-AI match the human watched, so no side is "you".
  const sides = matchSideLabels(selectedMode, params.teamsById?.[TEAM_PLAYER_ID]?.name, rivalSide, oppName);
  const watched = sides.spectator ? sides.you : null;
  const day = Number(gs.day) || 1, totalDays = Number(settings?.totalDays) || 0;
  const totalTurns = matchTurnsPlayed(record, day, totalDays);
  const fmtValue = (v: number) => metricKey === 'money' || metricKey === 'netWorth' ? fmtMoney(v) : String(Math.round(v));

  const teams = (params.teamsById || {}) as Record<string, { actorIds?: unknown } | undefined>;
  const ids = (teamId: string, fallback: string): string[] => { const a = teams[teamId]?.actorIds; return Array.isArray(a) && a.length > 0 ? a.map(String) : [fallback]; };
  const recap = buildMatchRecap({
    history: sanitizeMatchHistory(gs.netWorthHistory),
    completions: Array.isArray(gs.challengeCompletions) ? (gs.challengeCompletions as Array<{ playerId?: unknown; turn?: unknown }>) : [],
    playerIds: teamMode ? ids(TEAM_PLAYER_ID, 'player') : [String(params.player?.id || 'player')],
    rivalIds: teamMode ? ids(TEAM_OPPONENT_ID, 'ai') : [String(params.aiPlayer?.id || 'ai')],
    hasRival, rivalName: rivalSide
  });
  const changeDays = recap.changes.length;
  const growthShare = changeDays > 0 ? recap.growthDays / changeDays : null;
  const growthMultiple = recap.playerFirst !== null && recap.playerLast !== null && recap.playerFirst > 0 ? recap.playerLast / recap.playerFirst : null;

  // 1. Swing points: the days the gap really moved most.
  const impactOf = (amount: number, before: number): SwingPointAnalytics['impact'] => { const share = Math.abs(amount) / Math.max(1, Math.abs(before)); return share >= 0.25 ? 'critical' : share >= 0.1 ? 'high' : share >= 0.03 ? 'medium' : 'low'; };
  const signed = (n: number) => `${n >= 0 ? '+' : '-'}${fmtMoney(Math.abs(n))}`;
  const swingPoints: SwingPointAnalytics[] = recap.swings.map(c => {
    const amount = hasRival ? c.gapDelta : c.playerDelta;
    return {
      turn: c.day,
      description: hasRival
        ? describeSwing({ amount, playerDelta: c.playerDelta, rivalDelta: c.rivalDelta, rivalSide, watched: watched || null, teamMode }) // V9.9 (W3F1): a team's net worth is the team's; W4A (f1-07): who gained on whom
        : `Your net worth ${amount >= 0 ? 'rose' : 'fell'} by ${fmtMoney(Math.abs(amount))}.`,
      netWorthDelta: amount, impact: impactOf(amount, c.playerBefore), pivotalAction: amount >= 0 ? 'Gained ground' : 'Lost ground'
    };
  });

  // 2. Setbacks: days the player's net worth fell by 5% or more.
  const setbacks = recap.changes.filter(c => c.playerDelta < 0 && -c.playerDelta >= Math.max(50, c.playerBefore * DEBRIEF_SETBACK_SHARE));
  const severityOf = (c: MatchDayChange): 'minor' | 'major' | 'critical' => { const share = -c.playerDelta / Math.max(1, c.playerBefore); return share >= 0.25 ? 'critical' : share >= 0.1 ? 'major' : 'minor'; };
  const blunders: BlunderAnalytics = {
    totalBlunders: setbacks.length,
    blunderEvents: setbacks.slice().sort((a, b) => a.playerDelta - b.playerDelta || a.day - b.day).slice(0, 5).map(c => ({
      turn: c.day,
      description: `Net worth fell ${fmtMoney(-c.playerDelta)} (from ${fmtMoney(c.playerBefore)} to ${fmtMoney(c.playerBefore + c.playerDelta)}).`,
      costEstimate: -c.playerDelta,
      recommendation: hasRival ? `${rivalSide}'s net worth changed by ${signed(c.rivalDelta)} the same day.` : 'A lost wager, a purchase or a trip are the usual causes.'
    })),
    tacticalEfficiencyScore: growthShare === null ? 0 : Math.round(growthShare * 100),
    severityBreakdown: { minor: setbacks.filter(c => severityOf(c) === 'minor').length, major: setbacks.filter(c => severityOf(c) === 'major').length, critical: setbacks.filter(c => severityOf(c) === 'critical').length }
  };

  // 3. The rival: who it was and what it did.
  const difficulty = typeof gs.aiDifficulty === 'string' && gs.aiDifficulty ? gs.aiDifficulty : '';
  const characterName = String(params.aiPlayer?.character?.name || '');
  const predictedStrategy = teamMode
    ? `${settings?.enemyTeamAiPreset || 'Adaptive'} (${settings?.teamModeAiSystemProfile || 'Balanced'})`
    : [difficulty ? `${difficulty.charAt(0).toUpperCase()}${difficulty.slice(1)} difficulty` : '', characterName].filter(Boolean).join(' · ') || 'Rival AI';
  const pv = Number(outcome?.playerValue) || 0, rv = Number(outcome?.aiValue) || 0;
  const threatLevel: OpponentReadAnalytics['perceivedThreatLevel'] = !hasRival ? 'low' : rv >= pv * 2 && rv > 0 ? 'extreme' : rv > pv ? 'high' : rv * 2 >= pv && rv > 0 ? 'moderate' : 'low';
  const rivalFacts: string[] = [];
  if (hasRival) {
    rivalFacts.push(`Won ${recap.rivalChallengeWins} challenge${recap.rivalChallengeWins === 1 ? '' : 's'} (${sides.youInText}: ${recap.playerChallengeWins}).`); // V9.9 (W3F1): a team's count is named as the team's
    if (recap.rivalFirst !== null && recap.rivalLast !== null && recap.daysRecorded >= 2) rivalFacts.push(`Net worth went from ${fmtMoney(recap.rivalFirst)} to ${fmtMoney(recap.rivalLast)} over ${recap.daysRecorded} recorded days.`);
    const rivalBest = recap.changes.reduce<MatchDayChange | null>((acc, c) => (c.rivalDelta > 0 && (!acc || c.rivalDelta > acc.rivalDelta) ? c : acc), null);
    if (rivalBest) rivalFacts.push(`Best day: day ${rivalBest.day} (${signed(rivalBest.rivalDelta)}).`);
  }
  const opponentRead: OpponentReadAnalytics = {
    opponentName: hasRival ? (teamMode ? rivalSide : oppName) : 'No rival', // V9.9 (W3F1): the dossier's figures are the rival TEAM's in a team mode
    predictedStrategy: hasRival ? predictedStrategy : 'Solo run',
    readAccuracy: hasRival && recap.daysRecorded > 0 ? Math.round((recap.daysLed / recap.daysRecorded) * 100) : 0,
    perceivedThreatLevel: threatLevel,
    keyAdaptations: rivalFacts
  };

  // 4. Team governance: counted from the activity ledger (0 when nothing was recorded).
  const logs: unknown[] = Array.isArray(params.eventLogs) && params.eventLogs.length > 0 ? params.eventLogs : (Array.isArray((gs.gameActivityLedger as { events?: unknown } | undefined)?.events) ? ((gs.gameActivityLedger as { events: unknown[] }).events) : []);
  const textOf = (e: unknown): string => { const o = (e || {}) as { summary?: unknown; title?: unknown; description?: unknown; eventType?: unknown }; return `${String(o.summary || o.title || o.description || '')} ${String(o.eventType || '')}`.toLowerCase(); };
  const categoryOf = (e: unknown): string => String(((e || {}) as { category?: unknown }).category || '').toLowerCase();
  const auditorIncidents = logs.filter(e => categoryOf(e) === 'auditor' || textOf(e).includes('auditor')).length;
  const vetoCount = logs.filter(e => textOf(e).includes('veto') || textOf(e).includes('override')).length;
  const directiveCount = logs.filter(e => categoryOf(e).includes('directive') || textOf(e).includes('directive')).length;
  const complianceScore = Math.max(50, Math.min(100, 100 - (auditorIncidents * 15) - (vetoCount * 5)));
  const governanceCompliance: GovernanceComplianceAnalytics = {
    governanceMode: String(settings?.teamGovernanceMode || 'Leader Decides'), complianceScore, totalDirectivesIssued: directiveCount, vetoesOrOverrides: vetoCount, auditorIncidents,
    status: complianceScore >= 95 ? 'exemplary' : complianceScore >= 80 ? 'compliant' : complianceScore >= 65 ? 'warning' : 'breached'
  };

  // 5. Regional standing: the canonical standing map, when the match moved it at all.
  const standingEntries = Object.entries(params.regionalStandingData || {}).filter((e): e is [string, number] => typeof e[1] === 'number' && Number.isFinite(e[1]));
  const standingMoved = standingEntries.some(([, v]) => v !== 0);
  const standings = standingEntries.map(([, v]) => v);
  const avgStanding = standings.length > 0 ? Math.round(standings.reduce((a, b) => a + b, 0) / standings.length) : 0;
  const regionName = (code: string) => String(REGIONS[code]?.name || code);
  const topEntry = standingEntries.reduce<[string, number] | null>((acc, e) => (!acc || e[1] > acc[1] ? e : acc), null);
  const lowEntry = standingEntries.reduce<[string, number] | null>((acc, e) => (!acc || e[1] < acc[1] ? e : acc), null);
  const regionalStanding: RegionalStandingAnalytics = {
    averageStanding: avgStanding,
    topRegion: standingMoved && topEntry ? regionName(topEntry[0]) : '—',
    lowestRegion: standingMoved && lowEntry ? regionName(lowEntry[0]) : '—',
    tierDistribution: { Honored: standings.filter(v => v >= 75).length, Friendly: standings.filter(v => v >= 25 && v < 75).length, Neutral: standings.filter(v => v >= -25 && v < 25).length, Hostile: standings.filter(v => v < -25).length },
    standingTrend: avgStanding > 20 ? 'improving' : avgStanding < 0 ? 'declining' : 'stable'
  };

  // What happened, in plain statements.
  const names: MatchEndNames = { rivalSide, metricLabel, regionsGoal: metricKey === 'regions' && !grandTour, teamMode, cashAfterLoans: v101BankruptcyCashAfterLoans(gs, teamMode), playerSide: watched }; // V10.1 (SECTION 20BD): an older team match says "cash after loans"
  const endLine = record ? describeMatchEnd(record, names) : null;
  const lines: string[] = [];
  if (endLine) lines.push(endLine);
  const decidedByCause = record !== null && record.cause !== 'day_limit' && record.winner !== null;
  const who = watched || (teamMode ? 'your team' : 'you'), Who = watched || (teamMode ? 'Your team' : 'You'), whose = watched ? `${watched}'s` : teamMode ? "your team's" : 'your', Whose = watched ? `${watched}'s` : teamMode ? "Your team's" : 'Your';
  if (outcome) {
    lines.push(!hasRival ? `You finished the run on ${fmtValue(pv)} (${metricLabel.toLowerCase()}).`
      : decidedByCause ? `Scores when it ended (${metricLabel.toLowerCase()}): ${who} ${fmtValue(pv)}, ${rivalSide} ${fmtValue(rv)}.`
        : grandTour && pv === rv ? `Passport stamps were level at ${fmtValue(pv)} each; the tie-breakers gave it to ${playerWon ? who : rivalSide}.`
        : playerWon ? `${Who} won: ${fmtValue(pv)} against ${rivalSide}'s ${fmtValue(rv)} on ${metricLabel.toLowerCase()}.` : `${rivalSide} won: ${fmtValue(rv)} against ${whose} ${fmtValue(pv)} on ${metricLabel.toLowerCase()}.`);
  }
  if (recap.daysRecorded >= 2) {
    if (hasRival) lines.push(`${Who} ${teamMode ? 'was' : 'were'} ahead on net worth at the end of ${recap.daysLed} of ${recap.daysRecorded} recorded days${recap.leadChanges > 0 && recap.lastLeadChangeDay !== null ? `; the lead changed ${recap.leadChanges} time${recap.leadChanges === 1 ? '' : 's'}, last on day ${recap.lastLeadChangeDay}` : '; the lead never changed hands'}.`);
    lines.push(`${Whose} net worth grew on ${recap.growthDays} of ${changeDays} days${recap.bestDay ? `; best day: day ${recap.bestDay.day} (${signed(recap.bestDay.playerDelta)})` : ''}${recap.worstDay ? `; worst: day ${recap.worstDay.day} (${signed(recap.worstDay.playerDelta)})` : ''}.`);
  } else {
    lines.push('The match was too short to record a day-by-day history, so there are no turning points to show.');
  }
  lines.push(hasRival ? `Challenges won: ${who} ${recap.playerChallengeWins}, ${rivalSide} ${recap.rivalChallengeWins}.` : `Challenges won: ${recap.playerChallengeWins}.`);
  // V10.0 (SECTION 20AZ): the match's Rival Races, when any ran (no line otherwise).
  const v100RaceLine = rivalRaceDebriefLine(gs.rivalRaces, rivalSide);
  if (v100RaceLine) lines.push(v100RaceLine);

  const data: DebriefDataAvailability = {
    history: recap.daysRecorded >= 2, swingPoints: swingPoints.length > 0, growth: changeDays > 0,
    opponent: hasRival, governance: teamMode && logs.length > 0, standing: standingMoved
  };
  const notes: DebriefFacts['notes'] = {};
  if (!data.swingPoints) notes.swingPoints = data.history ? 'Net worth did not move on any recorded day.' : 'Not enough recorded days for turning points.';
  if (!data.growth) notes.growth = 'Not enough recorded days to review.';
  if (!data.opponent) notes.opponent = 'No rival in Single Player — this was a solo run.';
  if (!data.governance) notes.governance = teamMode ? 'No governance events were recorded (the Game Activity Ledger was off).' : 'Team governance was not part of this match.';
  if (!data.standing) notes.standing = 'Regional standing did not move this match.';

  const cause = record ? record.cause : null;
  const facts: DebriefFacts = {
    data, endLine, lines,
    nextTime: watched ? null : pickNextTimeLine({ won: playerWon, hasRival, cause, recap, rivalName: rivalSide, metricLabel }), // V9.9 (W3F1): no advice "to you" about a match that was only watched
    growthDays: recap.growthDays, changeDays, daysLed: recap.daysLed, daysRecorded: recap.daysRecorded, notes,
    sides, playerChallengeWins: recap.playerChallengeWins
  };

  return {
    generatedAt: typeof params.generatedAt === 'string' ? params.generatedAt : '',
    playerWon, totalTurns,
    overallGrade: gradeMatchResult({ won: playerWon, hasRival, playerValue: pv, rivalValue: rv, cause, growthShare, growthMultiple }),
    summary: lines.join(' '),
    swingPoints, blunders, opponentRead, governanceCompliance, regionalStanding, facts
  };
}

// ---- The end screen's buttons ------------------------------------------------------------------------------------------
export interface EndScreenActions {
  /** "Rematch": same mode, character and difficulty, on a new seed. */
  rematch: boolean;
  /** 'ready' when THIS match was recorded; 'no_recording' when it was not. */
  replay: 'ready' | 'no_recording';
  /** Offer "Record my next match" (only when there is no recording and recording is off). */
  offerRecording: boolean;
  /** This match was not recorded, but a replay of an earlier match is still loaded: offer it under its own name. */
  openEarlier?: boolean;
  /** W4A (f2-03): nothing to offer or promise under the disabled Watch Replay (journal off and recording off). */
  plainReplayNote?: boolean;
}

/** Which actions the end screen offers. Scenarios keep their own "Restart Scenario"; a campaign chapter continues from the menu. */
// W4A (final review, f2-03): Rematch and "Record my next match" are new end-screen features, so they belong to the
// off-by-default Match Journal (`journalEnabled` = matchJournalEnabled === true). Without it the end screen has V9.8's
// buttons; Watch Replay still says when nothing was recorded (that is a fix).
export function endScreenActions(input: { selectedMode: unknown; hasReplay: boolean; recordingEnabled: boolean; campaignChapter: boolean; scenario: boolean; earlierReplay?: boolean; journalEnabled?: boolean }): EndScreenActions {
  const mode = input.selectedMode;
  const playable = mode === 'single' || mode === 'ai' || mode === 'grand_tour' || mode === 'team_human_ai_vs_ai_ai' || mode === 'team_ai_vs_ai';
  const extras = input.journalEnabled === true;
  return {
    rematch: extras && playable && !input.scenario && !input.campaignChapter,
    replay: input.hasReplay ? 'ready' : 'no_recording',
    offerRecording: extras && !input.hasReplay && !input.recordingEnabled,
    openEarlier: !input.hasReplay && input.earlierReplay === true,
    ...(!extras && !input.hasReplay && !input.recordingEnabled ? { plainReplayNote: true } : {})
  };
}

/** The end screen's replay and rematch buttons. `layout` only changes the classes (the debrief's action bar or the plain end card). */
export const V99EndScreenActions: React.FC<{
  actions: EndScreenActions; onRematch: () => void; onWatchReplay: () => void; onRecordNext: () => void; layout: 'bar' | 'stack'; onOpenEarlierReplay?: () => void; onBackToMap?: () => void;
}> = ({ actions, onRematch, onWatchReplay, onRecordNext, layout, onOpenEarlierReplay, onBackToMap }) => {
  const size = layout === 'bar' ? 'px-6 py-3 w-full sm:w-auto' : 'w-full py-3', main = `${size} rounded-lg font-bold bg-emerald-600 hover:bg-emerald-500 text-white`;
  return (
    <>
      {onBackToMap && <button type="button" onClick={onBackToMap} className={main} data-testid="atlas-back-to-map">Back to the map</button>}
      {actions.rematch && (
        <button type="button" onClick={onRematch} className={main} data-testid="v99-rematch" title="Same mode, character and difficulty — on a new seed.">
          🔁 Rematch
        </button>
      )}
      {actions.replay === 'ready' ? (
        <button type="button" onClick={onWatchReplay} className={`${size} rounded-lg font-bold bg-sky-700 hover:bg-sky-600 text-white`} data-testid="v99-watch-replay">
          Watch Replay
        </button>
      ) : (
        <span className={`${layout === 'bar' ? 'w-full sm:w-auto' : 'w-full'} flex flex-col items-center gap-1 text-center`} data-testid="v99-no-replay">
          <button type="button" disabled aria-disabled="true" className={`${size} rounded-lg font-bold bg-slate-700 text-slate-400 cursor-not-allowed`} data-testid="v99-watch-replay">
            Watch Replay
          </button>
          <span className="text-[11px] opacity-75">This match was not recorded.</span>
          {actions.offerRecording
            ? <button type="button" onClick={onRecordNext} className="text-[11px] underline" data-testid="v99-record-next">Record my next match</button>
            : actions.plainReplayNote === true ? null : <span className="text-[11px] opacity-75" data-testid="v99-recording-on">Record Replays is on — your next match will be recorded.</span>}
          {actions.openEarlier === true && onOpenEarlierReplay && <button type="button" onClick={onOpenEarlierReplay} className="text-[11px] underline" data-testid="v99-open-earlier-replay">Open the replay of an earlier match</button>}
        </span>
      )}
    </>
  );
};

// V10.1 (SECTION 20BI): ---- W4A (final review, F4-01): a match from an older save keeps the V9.8 rival, failed moves included --------------------------
// R1's "a failed move is not proposed again" was applied to every live rival, so a V9.8 save diverged from V9.8 at the
// rival's first refused move (V9.8 proposes it once more, then re-decides). Like R2 it now applies to matches started
// on V9.9 only (rivalLiveHooksFor returns no hooks without a match seed, and the turn loop's guard is asked here).
/** Whether the retry guard blocks this candidate: never in a match without a seed (a V9.8 save or replay). */
export function rivalRetryBlocks(guard: RivalRetryGuard, gameState: unknown, candidate: unknown): boolean {
  return rivalDisciplineActive(gameState) && guard.blocks(candidate);
}

// V10.1 (SECTION 20BI): ---- W4A (final review, F4-04): a new match never repeats the seed of the match before it ---------------------------------------
/** The serial after `serial` when the seed it derives is the one to avoid (the match just played or loaded); otherwise `serial`. */
export function matchSerialAvoidingSeed(settings: MatchSeedSettingsView | null | undefined, serial: number, avoidSeed: number | null | undefined): number {
  return typeof avoidSeed === 'number' && deriveMatchSeed(configuredMatchSeed(settings), serial) === avoidSeed ? Math.min(MATCH_SERIAL_MAX, serial + 1) : serial;
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f1-02): the tutorial's last word stays until it is dismissed -------------------------------------------
/** True for the three sentences firstRunFinishNotice builds (goal met, missed, skipped). */
export function isFirstRunFinishNotice(message: unknown): boolean {
  return /^🎓 (?:Goal met — tutorial complete!|Day \d+ is done — not this time:|Tutorial skipped — the full game is open\.)/.test(String(message || ''));
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f3-02): a "survive N days" scenario gets the days it needs ---------------------------------------------
/** The longest "days passed" target among a scenario's objectives (0 when it has none). */
export function scenarioLongestDayTarget(scenario: { objectives?: unknown } | null | undefined): number {
  const objectives: unknown[] = scenario && Array.isArray(scenario.objectives) ? scenario.objectives : [];
  return objectives.reduce<number>((max, o) => {
    if (!v99IsRecord(o) || (o.targetType !== 'daysPassed' && o.targetType !== 'turns_survived')) return max;
    const target = Number(o.targetValue);
    return Number.isFinite(target) ? Math.max(max, Math.floor(target)) : max;
  }, 0);
}
/**
 * The match length a scenario is launched with: the chosen one, raised to what its longest "survive N days" objective
 * needs (day N must be played, and the last day played is totalDays − 1). Outback Siege (15 days) on a 10-day game
 * length could not be won from turn 1. A scenario without such an objective keeps the chosen length.
 */
export function scenarioTotalDays(scenario: { objectives?: unknown } | null | undefined, chosenTotalDays: unknown): number {
  const chosen = Number(chosenTotalDays);
  const base = Number.isFinite(chosen) && chosen >= 2 ? Math.floor(chosen) : Number(DEFAULT_GAME_SETTINGS.totalDays) || 30;
  const target = scenarioLongestDayTarget(scenario);
  return target > 0 ? Math.max(base, target + 1) : base;
}

// V10.1 (SECTION 20BI): ---- W4A (final review, f1-07): a swing is told as who gained on whom -----------------------------------------------------------
/** "You gained $1,800 on Scientist AI in net worth (you +$1,800, them +$0)." / "Scientist AI gained $1,800 on you …" — never "you lost" when nothing was lost. */
export function describeSwing(input: { amount: number; playerDelta: number; rivalDelta: number; rivalSide: string; watched: string | null; teamMode: boolean }): string {
  const signed = (n: number) => `${n >= 0 ? '+' : '-'}${fmtMoney(Math.abs(n))}`;
  const us = input.watched || (input.teamMode ? 'Your team' : 'You');
  const usObject = input.watched || (input.teamMode ? 'your team' : 'you');
  const usShort = input.watched ? `${input.watched} ` : input.teamMode ? 'your team ' : 'you ';
  const themShort = input.watched ? `${input.rivalSide} ` : 'them ';
  const lead = input.amount >= 0 ? `${us} gained ${fmtMoney(Math.abs(input.amount))} on ${input.rivalSide}` : `${input.rivalSide} gained ${fmtMoney(Math.abs(input.amount))} on ${usObject}`;
  return `${lead} in net worth (${usShort}${signed(input.playerDelta)}, ${themShort}${signed(input.rivalDelta)}).`;
}
/** The hero's sub-line: the win condition, and what decided the match when that was something else (a tie-break). One label is printed once. */
export function describeDecidedBy(winLabel: string, metricLabel: string): string {
  return winLabel === metricLabel ? `Match decided by ${metricLabel}` : `${winLabel} · decided by ${metricLabel}`;
}

// ---- R1: the rival's turn — never stuck, never slow unless you want it (Track R) -------------------------------------
// Three repairs to the solo rival's turn (performAiTurn, finalizeSoloAiTurn, the scheduler effect and its watchdogs).
//
// PACE (gameSettings.rivalTurnPace, profile-scoped, default 'normal'). V9.8 slept 7–12 s in every rival turn: 1 s
// before it starts, a drawn "thinking" time before every decision, 0.8 s after every action and 0.7 s before the turn
// is handed back. 'normal' keeps those timers to the millisecond; 'fast' sleeps 35 % of each; 'instant' does not
// sleep. The rival does the SAME THING at every pace:
//   • the thinking-time draw is made at every pace (rivalThinkTimeMs), so the AIReasoning stream never shifts;
//   • V9.8 relied on the length of its sleeps for the match to settle between two rival decisions (after an action
//     the World Reaction / Living Regions / Background AI pass commits through a chain of renders and effects, and
//     the callbacks the turn uses are refreshed by effects). 'fast' and 'instant' do not guess a shorter time: they
//     WAIT FOR THAT SETTLING (awaitRivalTurnSettle — no render and no pending effect over consecutive checks), so a
//     decision is never taken on a state 'normal' would not have seen.
// The player changes the pace from the turn pill (V99RivalPaceControl) or from Settings › ✨ New in V9.9; both write
// through trackedSetGameSettings. A change made while the rival plays applies at once (createRivalTurnSleeper.wake).
//
// RECOVERY. One exception anywhere in the rival's end-of-turn processing used to leave the match on "AI's turn" for
// good (the retry relied on a flag that was already false, and the watchdog only looked at that flag):
//   • finalizeSoloAiTurn runs every fallible step on its own (runGuardedSteps) and ALWAYS hands the turn back;
//   • a failed turn is recovered by what it had reached (decideSoloFatalRecovery): hand back when finalisation had
//     begun, finalise when actions were already committed (never play the turn twice), otherwise retry on a timer
//     that is armed directly, and end the turn safely after V96_SOLO_AI_LIMITS.MAX_FATAL_RECOVERIES_PER_TURN;
//   • a second watchdog (decideRivalStallRecovery) looks at the turn itself, not at the thinking flag: if the rival
//     owns the turn and nothing has moved for V99_RIVAL_STALL_MS, the turn is started again once, then handed back.
// The day advances at most once per rival turn in every one of these paths.
//
// NO RETRY OF A FAILED MOVE. The turn loop's "this already failed" filter is now given to the chooser
// (ClassicAiLiveHooks.isRejected — only the live rival passes hooks; the AI Tuning Lab and every other caller of
// chooseAction pass none and are unchanged), and a move that has just failed is not proposed again until something
// changed (createRivalRetryGuard). Sabotage that is already active on the player is not proposed at all.
// W4A (F4-01): like R2, this applies to matches started on V9.9 only (rivalRetryBlocks / rivalLiveHooksFor): a match
// from a V9.8 save keeps V9.8's sequence at a refused move (proposed once more, then re-decided), move for move.
// Nothing here is saved, and nothing here draws randomness.

export type RivalTurnWaitKind = 'schedule' | 'think' | 'settle' | 'finalize';
/** What one wait of the rival's turn does: sleep `sleepMs`, then (when `settle`) wait until the match has settled. */
export interface RivalTurnWaitPlan { sleepMs: number; settle: boolean }
/** V9.8's fixed waits: before the turn starts, after each committed action, before the turn is handed back. */
export const RIVAL_TURN_BASE_WAIT_MS: Readonly<Record<Exclude<RivalTurnWaitKind, 'think'>, number>> = { schedule: 1000, settle: 800, finalize: 700 };
/** 'fast' sleeps this share of every V9.8 wait. */
export const RIVAL_TURN_FAST_FACTOR = 0.35;

/**
 * The wait for one step of the rival's turn at a pace. 'normal' = exactly the V9.8 timer and nothing else. The other
 * paces sleep less (or not at all) and then wait for the match to settle, which is what the long timer was for.
 */
export function rivalTurnWaitPlan(kind: RivalTurnWaitKind, baseMs: number, pace: RivalTurnPace): RivalTurnWaitPlan {
  const base = Number.isFinite(baseMs) && baseMs > 0 ? baseMs : 0;
  if (pace === 'fast') return { sleepMs: Math.round(base * RIVAL_TURN_FAST_FACTOR), settle: kind !== 'schedule' };
  if (pace === 'instant') return { sleepMs: 0, settle: kind !== 'schedule' };
  return { sleepMs: base, settle: false };
}

/**
 * The "thinking" time before a rival decision — V9.8's expression, with its ONE draw. It is called at every pace, so
 * the rival's random sequence (and with it every later decision and roll) is the same whatever the pace.
 */
export function rivalThinkTimeMs(profile: { thinkingTimeMin: number; thinkingTimeMax: number }, draw: () => number): number {
  return profile.thinkingTimeMin + draw() * (profile.thinkingTimeMax - profile.thinkingTimeMin);
}

/** What the settle check reads from the play component: renders so far, and the render whose effects have run. */
export interface RivalSettleProbe { renders: number; flushed: number }
export interface RivalSettleState { firstRenders: number; lastRenders: number; quiet: number }
export const RIVAL_SETTLE_LIMITS = {
  /** Pause between two checks: long enough that whatever a step still has to draw or to work out comes first (V12.0: 4 ms, before 16; a turn has a dozen of these waits). */
  GAP_MS: 4,
  /** Checks in a row that must find nothing moving. */
  QUIET_CHECKS: 2,
  /** A screen that re-renders without end must not hold the rival's turn: stop after this many renders… */
  MAX_RENDERS: 12,
  /** …or after this long (a settling chain is two or three renders, however slow the device). */
  CAP_MS: 6000,
  /** In a background tab this many checks go without a timer (see rivalSettleTick); later ones use it again. */
  HIDDEN_FAST_CHECKS: 24
} as const;
export function createRivalSettleState(probe: RivalSettleProbe): RivalSettleState { return { firstRenders: probe.renders, lastRenders: probe.renders, quiet: 0 }; }
/**
 * One settle check. The match has settled when, `QUIET_CHECKS` times in a row, the play component did not render
 * since the previous check AND the effects of its last render have run (the chain "action → render → effect →
 * dispatch → render …" always has one of the two pending while it is running).
 */
export function rivalSettleStep(state: RivalSettleState, probe: RivalSettleProbe, elapsedMs: number): { state: RivalSettleState; done: 'quiet' | 'cap' | null } {
  const still = probe.renders === state.lastRenders && probe.flushed === probe.renders;
  const next: RivalSettleState = { firstRenders: state.firstRenders, lastRenders: probe.renders, quiet: still ? state.quiet + 1 : 0 };
  if (next.quiet >= RIVAL_SETTLE_LIMITS.QUIET_CHECKS) return { state: next, done: 'quiet' };
  if (!(elapsedMs < RIVAL_SETTLE_LIMITS.CAP_MS) || probe.renders - state.firstRenders >= RIVAL_SETTLE_LIMITS.MAX_RENDERS) return { state: next, done: 'cap' };
  return { state: next, done: null };
}
/** Resolves once the match has settled (or the cap is reached). `tick` is the pause between checks. */
export async function awaitRivalTurnSettle(deps: { read: () => RivalSettleProbe; tick: (ms: number, check: number) => Promise<void>; now: () => number }): Promise<'quiet' | 'cap'> {
  const startedAt = deps.now();
  let state = createRivalSettleState(deps.read());
  for (let check = 0; ; check++) {
    await deps.tick(RIVAL_SETTLE_LIMITS.GAP_MS, check);
    const step = rivalSettleStep(state, deps.read(), deps.now() - startedAt);
    if (step.done) return step.done;
    state = step.state;
  }
}
/** True while the page is in a background tab (browsers then slow every timer down to one per second or less). */
export function rivalTurnPageHidden(doc: { visibilityState?: string } | null | undefined = typeof document !== 'undefined' ? document : null): boolean {
  return Boolean(doc) && doc?.visibilityState === 'hidden';
}
/** True when a settle check goes without its timer: a background tab, for the first HIDDEN_FAST_CHECKS checks of a wait. */
export function rivalSettleTickSkipsTimer(pageHidden: boolean, check: number): boolean {
  return pageHidden && typeof MessageChannel !== 'undefined' && check < RIVAL_SETTLE_LIMITS.HIDDEN_FAST_CHECKS;
}
/**
 * The live pause between settle checks: a timer, then one hop through the message queue React schedules its work on
 * (whatever React had already queued runs before the check). In a background tab the timer is left out for the first
 * checks — it would be throttled to a second or more per check, and 'instant' would be slower than 'normal' there;
 * the hop is not throttled. (`check` = how many checks this wait has already made.)
 */
export function rivalSettleTick(ms: number, check: number = 0): Promise<void> {
  return new Promise<void>(resolve => {
    const hop = () => {
      if (typeof MessageChannel === 'undefined') { resolve(); return; }
      try {
        const channel = new MessageChannel();
        channel.port1.onmessage = () => { channel.port1.close(); resolve(); };
        channel.port2.postMessage(null);
      } catch { resolve(); }
    };
    if (rivalSettleTickSkipsTimer(rivalTurnPageHidden(), check)) hop(); else setTimeout(hop, ms);
  });
}

/** Sleeps that can be cut short (the player picked a faster pace while the rival was waiting). */
export interface RivalTurnSleeper { sleep: (ms: number) => Promise<void>; wake: () => number; pending: () => number }
export interface RivalTurnTimers { set: (fn: () => void, ms: number) => unknown; clear: (handle: unknown) => void }
export function createRivalTurnSleeper(timers?: RivalTurnTimers): RivalTurnSleeper {
  const clock: RivalTurnTimers = timers || {
    set: (fn, ms) => setTimeout(fn, ms),
    clear: handle => clearTimeout(handle as ReturnType<typeof setTimeout>)
  };
  const waiting = new Map<number, { handle: unknown; resolve: () => void }>();
  let nextId = 0;
  return {
    sleep: ms => new Promise<void>(resolve => {
      const id = ++nextId;
      const handle = clock.set(() => { waiting.delete(id); resolve(); }, ms);
      waiting.set(id, { handle, resolve });
    }),
    wake: () => {
      const entries = Array.from(waiting.values());
      waiting.clear();
      entries.forEach(entry => { clock.clear(entry.handle); entry.resolve(); });
      return entries.length;
    },
    pending: () => waiting.size
  };
}

export interface RivalTurnWaitControl { pace: () => RivalTurnPace; sleep: (ms: number) => Promise<void>; settle: () => Promise<unknown> }
/**
 * One wait of the rival's turn. At 'normal' this is a single V9.8 timer. A pace picked while the timer runs wakes it
 * (see createRivalTurnSleeper) and the wait then finishes like a faster pace would: by waiting for the match to settle.
 */
export async function rivalTurnWait(kind: RivalTurnWaitKind, baseMs: number, control: RivalTurnWaitControl): Promise<void> {
  const plan = rivalTurnWaitPlan(kind, baseMs, control.pace());
  if (plan.sleepMs > 0) await control.sleep(plan.sleepMs);
  if (rivalWaitSettlesAfterSleep(kind, plan, control.pace())) await control.settle();
}
/**
 * Whether a wait goes on to wait for the match to settle once its sleep is over. Never at 'normal' (the V9.8 timer is
 * the whole wait) unless the player picked a faster pace while that timer ran (`paceNow`), and never before the turn starts.
 */
export function rivalWaitSettlesAfterSleep(kind: RivalTurnWaitKind, plan: RivalTurnWaitPlan, paceNow: RivalTurnPace): boolean {
  return kind !== 'schedule' && (plan.settle || paceNow !== 'normal');
}

/** True when a pace change must cut the sleeps that are running (the new pace waits less than the old one). */
export function rivalPaceChangeWakesSleeps(previous: RivalTurnPace, next: RivalTurnPace): boolean {
  return RIVAL_TURN_PACES.indexOf(next) > RIVAL_TURN_PACES.indexOf(previous);
}

// ---- R1: the pace control on the turn pill ----------------------------------------------------------------------------
export const RIVAL_PACE_CONTROL_LABEL = 'Rival turn speed';
/**
 * Where the pace control is drawn: with the turn pill of a solo rival match while the rival plays, and — once the
 * player has picked another pace than Normal — on their own turn too (an Instant rival turn is over in a moment, so
 * the control would never stay on screen long enough to change it back). Never on the status-only copy of the pill.
 */
export function rivalPaceControlShown(input: { soloRival: boolean; isPlayerTurn: boolean; overBoard: boolean; pace: RivalTurnPace; classicLayout?: boolean }): boolean {
  // W4A (f2-01 / f1-08): the classic layout is V9.8's pill — no control on it (the pace is in Settings, New in V9.9).
  if (!input.soloRival || input.overBoard || input.classicLayout === true) return false;
  return !input.isPlayerTurn || input.pace !== 'normal';
}
/**
 * Scenario Mode: a rival plays there at the chosen pace, but V9.8 draws no turn pill in that mode, so the control had
 * nowhere to sit and the pace could only be changed in Settings. There the docked turn row carries the control on its
 * own, under the same rule as beside the pill. (The classic layout has no turn row; it keeps V9.8's screen.)
 */
export function rivalPaceControlAloneShown(input: { docked: boolean; overBoard: boolean; soloRival: boolean; isPlayerTurn: boolean; pace: RivalTurnPace }): boolean {
  return input.docked && rivalPaceControlShown({ soloRival: input.soloRival, isPlayerTurn: input.isPlayerTurn, overBoard: input.overBoard, pace: input.pace });
}
/**
 * The pill's status line while the rival plays. At 'instant' the per-action labels would change several times within
 * a second (a flicker nobody can read), so the line stays on one label; every action is still in the notifications.
 */
export const RIVAL_INSTANT_STATUS = 'Playing its turn…';
export function rivalTurnStatusLine(pace: RivalTurnPace, summary: string | null): string | null {
  return pace === 'instant' && summary ? RIVAL_INSTANT_STATUS : summary;
}
/**
 * True when each step of the rival's turn (thinking / replanning / ending) is pushed to the screen. Not at 'instant':
 * the pill shows one steady line there, and every push re-renders the whole play screen — which the turn would then
 * have to wait for. The action itself, the notifications and the hand-back are shown at every pace.
 */
export function rivalTurnStepsShown(pace: RivalTurnPace): boolean {
  return pace !== 'instant';
}
/**
 * True when the floating copy of the turn pill (V99TurnPillOverBoard) is left out: at 'instant' the rival's turn is
 * over before the copy could be read, and it only flashed over the board.
 */
export function rivalPillCopySuppressed(pace: RivalTurnPace, soloRival: boolean): boolean {
  return soloRival && pace === 'instant';
}

/**
 * "Rival speed: Normal / Fast / Instant" beside the turn pill. Stateless; `onChange` writes the setting. `compact`
 * (the player's own turn, where the row also holds the quick actions) shortens the caption.
 */
export const V99RivalPaceControl: React.FC<{
  pace: RivalTurnPace; onChange: (pace: RivalTurnPace) => void; activeClassName: string; idleClassName: string; frameClassName: string; compact?: boolean;
}> = ({ pace, onChange, activeClassName, idleClassName, frameClassName, compact }) => (
  <div role="group" aria-label={RIVAL_PACE_CONTROL_LABEL} title={RIVAL_TURN_PACE_DESCRIPTION} data-testid="v99-rival-pace" data-pace={pace}
    className={`pointer-events-auto inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-xs ${frameClassName}`}>
    <span className="px-1 opacity-75 whitespace-nowrap" aria-hidden="true">{compact ? '⏩ Rival' : '⏩ Rival speed'}</span>
    {RIVAL_TURN_PACE_OPTIONS.map(option => (
      <button
        key={option.id}
        type="button"
        onClick={() => { if (option.id !== pace) onChange(option.id); }}
        aria-pressed={option.id === pace}
        aria-label={`${RIVAL_PACE_CONTROL_LABEL}: ${option.label}`}
        title={option.hint}
        data-testid={`v99-rival-pace-${option.id}`}
        className={`rounded-full px-2 py-0.5 min-h-[28px] sm:min-h-0 font-semibold ${option.id === pace ? activeClassName : `${idleClassName} opacity-80`}`}
      >
        {/* the tick marks the choice in every theme (in the retro theme the two button colours are close) */}
        {option.id === pace ? `✓ ${option.label}` : option.label}
      </button>
    ))}
  </div>
);

// ---- R1: the turn always comes back -------------------------------------------------------------------------------------
export interface GuardedStep { id: string; run: () => void }
/**
 * Runs every step, in order, whatever the earlier ones did: a step that throws is reported and the rest still run.
 * Returns the ids of the steps that failed. (The rival's end of turn: one failing subsystem must not keep the turn.)
 */
export function runGuardedSteps(steps: readonly GuardedStep[], onFail?: (id: string, error: unknown) => void): string[] {
  const failed: string[] = [];
  steps.forEach(step => {
    try { step.run(); }
    catch (error) {
      failed.push(step.id);
      try { onFail?.(step.id, error); } catch { /* reporting must never stop the hand-back */ }
    }
  });
  return failed;
}

export const RIVAL_TURN_STEP_ADVANCE_DAY = 'advance_day';
/** Closing the day at the end of a rival turn: at most once per turn, whichever path (normal end or a recovery) gets there first. */
export interface RivalDayCloser { tried: () => boolean; mark: () => void; advance: () => void }
/** What the rival's end of turn does, as plain callbacks (finalizeSoloAiTurn supplies the live ones, the self-tests reducer-backed ones). */
export interface RivalEndOfTurnDeps { notify: () => void; ledger: () => void; turnTransition: () => void; thinkingOff: () => void; day: RivalDayCloser }
/**
 * The rival's end-of-turn steps in V9.6's order: the notification, the ledger entry, the turn-transition systems, the
 * thinking flag, the day (once). finalizeSoloAiTurn runs exactly this list through runGuardedSteps, then the hand-back.
 */
export function buildRivalEndOfTurnSteps(deps: RivalEndOfTurnDeps): GuardedStep[] {
  return [
    { id: 'end_notification', run: () => deps.notify() },
    { id: 'ledger', run: () => deps.ledger() },
    { id: 'turn_transition', run: () => deps.turnTransition() },
    { id: 'ai_thinking_off', run: () => deps.thinkingOff() },
    { id: RIVAL_TURN_STEP_ADVANCE_DAY, run: () => { if (deps.day.tried()) return; deps.day.mark(); deps.day.advance(); } }
  ];
}
export interface RivalHandBackDeps {
  thinkingOff: () => void; day: RivalDayCloser; resetPlayerActions: () => void; turnToPlayer: () => void; clearAction: () => void; releaseClaim: () => void; idle: () => void;
}
/**
 * The hand-back itself: the player's actions come back, the turn goes to the player, the rival's action label and
 * claim are cleared. `forced` (a recovery, not the normal end) first drops the thinking flag and closes the day if
 * this turn never tried to. v99HandBackSoloAiTurn runs exactly this list through runGuardedSteps.
 */
export function buildRivalHandBackSteps(deps: RivalHandBackDeps, options: { forced: boolean }): GuardedStep[] {
  const steps: GuardedStep[] = [];
  if (options.forced) {
    steps.push({ id: 'ai_thinking_off', run: () => deps.thinkingOff() });
    if (!deps.day.tried()) steps.push({ id: RIVAL_TURN_STEP_ADVANCE_DAY, run: () => { deps.day.mark(); deps.day.advance(); } });
  }
  steps.push(
    { id: 'reset_player_actions', run: () => deps.resetPlayerActions() },
    { id: 'turn_to_player', run: () => deps.turnToPlayer() },
    { id: 'clear_ai_action', run: () => deps.clearAction() },
    { id: 'release_claim', run: () => deps.releaseClaim() },
    { id: 'idle', run: () => deps.idle() }
  );
  return steps;
}
/** True when this rival turn was already closed in the claim registry (a recovery handed it back): it must not be ended again. */
export function rivalTurnAlreadyHandedBack(claims: SoloAiClaimRegistry, turnKey: string): boolean {
  return claims.finished.includes(turnKey);
}
/**
 * What the player is told when the rival's turn had to be recovered. `dayAdvanced` false = the day could not be
 * closed. The wording keeps clear of the routine turn lines ("…'s turn begins", "Your turn ended", "… ended their
 * turn"): the toast lane collapses a line that shares most of its words with one already shown (v9DedupeNotifications),
 * and at a fast pace those lines are still on screen when this one is raised.
 */
export function rivalTurnRecoveryNotice(dayAdvanced: boolean): string {
  const base = "⚠️ A problem interrupted the rival's move. The game recovered and handed play back to you";
  return dayAdvanced ? `${base}.` : `${base} — the day may not have advanced.`;
}

export type SoloFatalRecovery = 'abandon' | 'force_hand_back' | 'end_turn' | 'finalize' | 'retry';
/**
 * What to do with a rival turn whose loop threw.
 *   abandon          the live turn is no longer this one (match replaced, game over, turn already moved): touch nothing;
 *   force_hand_back  finalisation had begun — it can not be entered twice, so only the hand-back is run;
 *   end_turn         retried too often: end it safely;
 *   finalize         actions were already committed: finish the turn (a retry would play the whole turn again);
 *   retry            nothing happened yet: start the same turn again.
 */
export function decideSoloFatalRecovery(input: { sameTurn: boolean; endIssued: boolean; successfulActions: number; verdict: 'retry' | 'end_turn' }): SoloFatalRecovery {
  if (!input.sameTurn) return 'abandon';
  if (input.endIssued) return 'force_hand_back';
  if (input.verdict === 'end_turn') return 'end_turn';
  if (input.successfulActions > 0) return 'finalize';
  return 'retry';
}

/** The rival owns the turn and nothing has moved for this long → the turn is recovered. */
export const V99_RIVAL_STALL_MS = 20000;
/** …and for at least this many watchdog ticks (a tab that slept, or timers that were throttled, are not a stall). */
export const V99_RIVAL_STALL_MIN_TICKS = 5;
export interface RivalStallClock { marker: string; since: number; ticks: number }
/** Everything that moves while a rival turn is alive, as one string: any change restarts the stall clock. */
export function rivalTurnProgressMarker(input: { turnKey: string; runtime: SoloAiTurnRuntime | null; claimActive: boolean; turnFinished: boolean; lastAttemptAt: number; lastCommitAt: number }): string {
  const rt = input.runtime;
  return [input.turnKey, input.claimActive ? 'claimed' : 'free', input.turnFinished ? 'finished' : 'open', input.lastAttemptAt, input.lastCommitAt,
    rt ? [rt.phase, rt.totalDecisionAttempts, rt.successfulActions, rt.failedAttempts, rt.overridesUsed, rt.endIssued ? 'end' : 'run', rt.seq].join('/') : 'no-runtime'].join('|');
}
export function advanceRivalStallClock(previous: RivalStallClock | null, marker: string, now: number): RivalStallClock {
  if (!previous || previous.marker !== marker) return { marker, since: now, ticks: 0 };
  return { marker, since: previous.since, ticks: previous.ticks + 1 };
}
export interface RivalStallInput {
  rivalOwnsTurn: boolean; hasPendingApprovals: boolean; msStalled: number; ticksStalled: number;
  /** A turn loop holds this turn (its own watchdog, decideAiTurnWatchdog, covers a loop that hangs). */
  claimActive: boolean;
  /** This turn was already closed in the claim registry, yet the rival still owns it. */
  turnFinished: boolean;
  /** Finalisation of this turn began (and the turn never came back). */
  endIssued: boolean;
  relaunchTried: boolean;
}
/**
 * The second watchdog. It does not look at the "thinking" flag (which is false for most of a rival turn): only at who
 * owns the turn and whether anything moved. A player deciding on an approval is never a stall.
 */
export function decideRivalStallRecovery(input: RivalStallInput): 'none' | 'relaunch' | 'force_hand_back' {
  if (!input.rivalOwnsTurn || input.hasPendingApprovals) return 'none';
  if (!(input.msStalled >= V99_RIVAL_STALL_MS) || !(input.ticksStalled >= V99_RIVAL_STALL_MIN_TICKS)) return 'none';
  if (input.endIssued || input.turnFinished) return 'force_hand_back';
  if (input.claimActive) return 'none';
  return input.relaunchTried ? 'force_hand_back' : 'relaunch';
}

// ---- R1: a move that failed is not proposed again -----------------------------------------------------------------------
/**
 * Hooks only the LIVE rival passes to the chooser (chooseAction's options.live). Without hooks — the AI Tuning Lab,
 * the reference bots, team AI — the chooser does exactly what it always did.
 */
export interface ClassicAiLiveHooks {
  /** True for a candidate that must not be proposed now (it already failed this turn, or the game will refuse it). */
  isRejected?: (candidate: AIAction & { score: number }) => boolean;
  /** R2: reshapes what the chooser enumerated before anything is filtered or ranked (refineRivalCandidates). */
  refine?: (candidates: Array<AIAction & { score: number }>) => Array<AIAction & { score: number }>;
  /** R2: the mistake roll is drawn as always but cannot turn this decision into "thinking" (a paid-for action). */
  suppressMistake?: boolean;
  /**
   * V10.0 (SECTION 20AY, F1): a match started on V10.0 (classic rival off). The rival plays its best move at its
   * difficulty's rate (pickV100RivalDecision) and a mistake is a lesser move, never a wasted "thinking" action.
   */
  v100Policy?: boolean;
  /**
   * V10.0 (SECTION 20AZ): reshapes the candidates AFTER scoring, the strategy overlays and memory influence — right before
   * they are ranked — so a preference stated here (an open Rival Race) is weighed against the final scores. A candidate
   * it adds is still checked against isRejected. No hook = the ranking is exactly V9.9's.
   */
  rescore?: (candidates: Array<AIAction & { score: number }>) => Array<AIAction & { score: number }>;
  /**
   * V10.1 (SECTION 20BC): a match started on V10.1 (classic rules off). The pick corrects the best-move rate for the
   * mistake share and always draws the same number of values; travelCost / challengesFor give the chooser the player's
   * own fare function and the challenge board. No hook = V10.0's chooser exactly.
   */
  v101Rules?: boolean;
  travelCost?: (fromRegion: string, toRegion: string, actor: unknown) => number;
  challengesFor?: (actor: unknown) => unknown[] | null;
  /** V10.1 (SECTION 20BC): the odds the rival's roll uses (v101RivalRollOdds); without it the chooser reads classicSuccessChance. */
  challengeChance?: (challenge: unknown, actor: unknown) => number;
  /** V10.1 (SECTION 20BC): told the final ranked list (best first) right before the pick, for Rival Recap. Reading it draws nothing and changes nothing. */
  onRanked?: (ranked: Array<AIAction & { score: number }>) => void;
}
/** The candidates the chooser may still propose. No hook = the list itself (same array, same order). */
export function classicAiProposable<T extends AIAction & { score: number }>(candidates: T[], live: ClassicAiLiveHooks | null | undefined): T[] {
  const refined = live?.refine ? (live.refine(candidates) as T[]) : candidates;
  const isRejected = live?.isRejected;
  if (!isRejected) return refined;
  return refined.filter(candidate => !isRejected(candidate));
}

/**
 * Remembers what failed since the rival's last committed action. Until something commits the state has not changed,
 * so the same move would fail the same way: it is not proposed again. After a commit it may be tried once more (the
 * turn runtime rejects it for good at V96_SOLO_AI_LIMITS.MAX_SAME_SIGNATURE_FAILURES).
 */
export interface RivalRetryGuard { note: (action: unknown, committed: boolean) => void; blocks: (action: unknown) => boolean; failedSinceCommit: () => string[] }
export function createRivalRetryGuard(): RivalRetryGuard {
  const failed = new Set<string>();
  return {
    note: (action, committed) => { if (committed) failed.clear(); else failed.add(soloAiActionSignature(action)); },
    blocks: action => failed.has(soloAiActionSignature(action)),
    failedSinceCommit: () => Array.from(failed)
  };
}

/** A candidate the game is certain to refuse now, whatever the rival does: sabotage that is already active on its target. */
export function rivalCandidateKnownRefused(candidate: { type?: unknown; data?: unknown } | null | undefined, context: { sabotageEnabled: boolean; opponentDebuffs: unknown }): boolean {
  if (!candidate || candidate.type !== 'sabotage' || !context.sabotageEnabled) return false;
  const data = candidate.data;
  const sabotageId = data && typeof data === 'object' ? (data as { sabotageId?: unknown }).sabotageId : undefined;
  if (typeof sabotageId !== 'string' || !Array.isArray(context.opponentDebuffs)) return false;
  return context.opponentDebuffs.some((debuff: unknown) => Boolean(debuff) && typeof debuff === 'object'
    && (debuff as { type?: unknown }).type === sabotageId && Number((debuff as { remainingDays?: unknown }).remainingDays) > 0);
}

/** The hooks makeAiDecision gives the chooser for one live rival decision. */
export function buildRivalLiveHooks(isRejected: (candidate: AIAction & { score: number }) => boolean, context: { sabotageEnabled: boolean; opponentDebuffs: unknown; discipline?: RivalDisciplineInput | null; paidSlot?: boolean; onRuleError?: (error: unknown) => void }): ClassicAiLiveHooks {
  const hooks: ClassicAiLiveHooks = { isRejected: candidate => rivalCandidateKnownRefused(candidate, context) || isRejected(candidate) };
  // R2: only a match started on V9.9 gets the rules below (context.discipline is null for every other match).
  const discipline = context.discipline;
  if (discipline) {
    // A failure inside the new rules must not cost the rival its turn (makeAiDecision answers a throw with "end turn"):
    // that decision is then taken from the list as the chooser enumerated it — the V9.8 list.
    hooks.refine = candidates => {
      try { return refineRivalCandidates(candidates, discipline); }
      catch (error) { try { context.onRuleError?.(error); } catch { /* reporting must not break the decision either */ } return candidates; }
    };
    if (context.paidSlot === true) hooks.suppressMistake = true;
  }
  return hooks;
}

// ---- R2: a rival that does not defeat itself (Track R) ----------------------------------------------------------------
// The live rival is the classic chooser (chooseAction). Four of its habits made matches worse than they should be:
//   • OVERRIDES. As soon as it was behind — by any amount — it paid $500 / $750 / $1,125 for one extra action each,
//     with no look at what an action is worth (a full-stake challenge is worth $200–450 early on). It went broke in
//     exactly the matches that should have been close, and on Easy/Medium it then spent the bought action "thinking".
//     Now: only when paying leaves a reserve and the action it would really take is expected to bring in more than
//     the price (shouldRivalBuyOverride, rivalExpectedActionGain), and a paid-for action is never "thinking".
//   • WAGERS. It wagered min(cash, $500): everything it had once below $500, and $500 on one-in-three shots because
//     their prize is large — the Expert rival, which goes for the largest expected prize, lost its bankroll fastest.
//     Now: a share of its cash, at most 40 % and no more than the odds justify (rivalStakeShare), up to the same $500.
//   • REGIONS. Under "Most regions" it only ever offered a deposit of at most $200, and control needs $300, so the
//     game refused every deposit and the rival never held a region. It also proposed cashing out stakes it did not
//     control (always refused). Now: on a regions goal it offers the real price of control where it stands (keeping
//     its $600 buffer) and then moves on to regions it could claim; on other goals the dead deposit is simply gone.
//   • GRAND TOUR. It did not know about passport stamps and could not attempt the National Champion finale, so the
//     race could only be won by the player. Now: it goes for the missing stamp where it stands, travels on to regions
//     without one, heads for the finale's region once every stamp is held, and attempts the finale there.
// All four are repaired through the chooser's LIVE HOOKS (ClassicAiLiveHooks.refine / suppressMistake). Only the live
// solo rival passes hooks; the AI Tuning Lab, the reference bots and team AI call the chooser without them and are
// byte-identical to V9.8 (enumerateLegalActions itself is untouched).
//
// WHICH MATCHES. These rules change what the rival does, so they apply only to matches STARTED on V9.9. The marker
// is the match seed (gameState.matchSeed, Wave 1): every match started on V9.9 records one, a save or replay
// checkpoint from V9.8 or older has none, the field is already sanitised on load and reset by a new match — so no
// new save field is needed. No seed = the V9.8 rival, move for move (rivalDisciplineActive).
//
// Randomness: nothing here draws. The override roll is still drawn before the value check, the mistake roll is
// still drawn on a paid-for action (it is ignored, not skipped), and the value preview enumerates without the RNG.

export type RivalCandidate = AIAction & { score: number };

/** True for a match started on V9.9 (it carries a match seed). Older saves and replay checkpoints keep the V9.8 rival. */
export function rivalDisciplineActive(gameState: unknown): boolean {
  return readMatchSeed(gameState) !== null;
}

/** The chooser's wager cap (V9.8's value, also the player's default cap). */
export const RIVAL_WAGER_CAP = 500;
/** The largest share of its cash the rival puts on one challenge, however good the odds. */
export const RIVAL_WAGER_CASH_SHARE = 0.4;
/**
 * The share of its cash the odds of a challenge justify staking: the growth-optimal ("Kelly") share of a bet that pays
 * `reward` times the stake and otherwise loses the stake — chance − (1 − chance) / reward — never above
 * RIVAL_WAGER_CASH_SHARE. A long shot is worth a small stake however large its prize: V9.8's Expert rival, which
 * prefers the largest expected prize, put $500 on one-in-three shots and lost its bankroll in a few days. Without
 * odds the share is RIVAL_WAGER_CASH_SHARE.
 */
export function rivalStakeShare(successChance?: number, reward?: number): number {
  if (typeof successChance !== 'number' || !Number.isFinite(successChance) || typeof reward !== 'number' || !(reward > 0)) return RIVAL_WAGER_CASH_SHARE;
  const chance = Math.min(1, Math.max(0, successChance));
  return Math.min(RIVAL_WAGER_CASH_SHARE, Math.max(0, chance - (1 - chance) / reward));
}
/**
 * The rival's stake on a challenge: that share of its cash, at most V9.8's $500 and never under the minimum wager.
 * A rival with a healthy bankroll stakes $500 as before (from $1,250 up on good odds, later on long shots); a poor
 * one never stakes its last dollars while it has more than the minimum.
 */
export function rivalWagerFor(cash: number, successChance?: number, reward?: number): number {
  const money = Number.isFinite(cash) ? cash : 0;
  return Math.min(RIVAL_WAGER_CAP, Math.max(MINIMUM_WAGER, Math.floor(money * rivalStakeShare(successChance, reward))));
}

/** Cash the rival keeps after buying an extra action: two full stakes (and never less than its safety buffer). */
export const RIVAL_OVERRIDE_RESERVE = Math.max(AI_SAFETY_BUFFER, 2 * RIVAL_WAGER_CAP);
/** On a goal that is not counted in dollars an extra action may cost at most this share of the rival's cash. */
export const RIVAL_OVERRIDE_GOAL_CASH_SHARE = 0.15;
export interface RivalOverrideInput {
  /** Price of the next extra action. */
  cost: number;
  cash: number;
  /** What one more action is expected to bring in, in dollars (rivalExpectedActionGain). */
  expectedActionGain: number;
  /** WinMetricProfile.goalKind of the match: 'money' | 'net_worth' | 'regions' | 'challenges'. */
  goalKind: string;
  /** An action that advances a non-dollar goal is available now (rivalHasGoalAction). */
  goalAction: boolean;
}
/**
 * Whether an extra action is worth its price. Never when paying would leave less than the reserve. On a money or
 * net-worth goal only when the action is expected to earn more than it costs; on a regions or challenges goal when
 * there is a goal action to spend it on and the price is a small share of the rival's cash.
 */
export function shouldRivalBuyOverride(input: RivalOverrideInput): boolean {
  const cost = Number(input.cost), cash = Number(input.cash), gain = Number(input.expectedActionGain);
  if (!Number.isFinite(cost) || !Number.isFinite(cash) || cost <= 0) return false;
  if (cash - cost < RIVAL_OVERRIDE_RESERVE) return false;
  if (input.goalKind === 'regions' || input.goalKind === 'challenges') return input.goalAction === true && cost <= cash * RIVAL_OVERRIDE_GOAL_CASH_SHARE;
  return Number.isFinite(gain) && gain > cost;
}

/** The dollars one candidate is expected to bring in at once: a challenge's expected value at its stake, a sale's price; 0 otherwise. */
export function rivalCandidateCashValue(candidate: { type?: unknown; data?: unknown } | null | undefined): number {
  if (!candidate) return 0;
  const data = v99IsRecord(candidate.data) ? candidate.data : {};
  if (candidate.type === 'challenge') {
    const wager = Math.max(0, Number(data.wager) || 0);
    const reward = rivalChallengeReward(data);
    const chance = Math.min(1, Math.max(0, Number(data.successChance) || 0));
    return wager * (reward * chance - (1 - chance));
  }
  if (candidate.type === 'sell') return Math.max(0, Number(data.price) || 0);
  return 0;
}
/**
 * How the chooser picks among its ranked moves (pickClassicDecision): the share of decisions that go to its best move,
 * its second, its third… Expert takes the best nine times in ten; Medium and Easy pick evenly among their best three / four.
 */
export const RIVAL_PICK_SHARES: Readonly<Record<string, readonly number[]>> = { expert: [0.9, 0.1], hard: [0.74, 0.26], medium: [1 / 3, 1 / 3, 1 / 3], easy: [0.25, 0.25, 0.25, 0.25] };
/**
 * What one more action is expected to bring in, in dollars: the cash value of the moves the rival would really pick,
 * weighted by how often it picks each (`ranked` = its candidates, best first). Not the value of its single best
 * move — a Medium rival takes that one only a third of the time. Never negative.
 */
export function rivalExpectedActionGain(ranked: ReadonlyArray<{ type?: unknown; data?: unknown }>, difficultyKey: string): number {
  const shares = (RIVAL_PICK_SHARES[difficultyKey] || RIVAL_PICK_SHARES.expert).slice(0, ranked.length);
  // With fewer moves than shares the chooser spreads the same way over the moves there are (its last share falls on its last move).
  const total = shares.reduce((sum, share) => sum + share, 0);
  if (!(total > 0)) return 0;
  return Math.max(0, shares.reduce((sum, share, i) => sum + (share / total) * rivalCandidateCashValue(ranked[i]), 0));
}
/** Whether one more action could advance a goal that is not counted in dollars: a claim on a regions goal, a challenge on a challenges goal. */
export function rivalHasGoalAction(candidates: ReadonlyArray<{ type?: unknown }>, goalKind: string): boolean {
  if (goalKind === 'regions') return candidates.some(candidate => candidate.type === 'region_deposit');
  if (goalKind === 'challenges') return candidates.some(candidate => candidate.type === 'challenge');
  return false;
}
/** WinMetricProfile.goalKind for a win condition ('money' when it is unknown). */
export function rivalGoalKind(winCondition: unknown): string {
  const profile = typeof winCondition === 'string' ? (WIN_METRIC_PROFILES as Record<string, WinMetricProfile | undefined>)[winCondition] : undefined;
  return String((profile || WIN_METRIC_PROFILES.money).goalKind || 'money');
}

/** Added to the score of a journey to a region the rival could then claim (regions goal). */
export const RIVAL_CLAIM_TRAVEL_BONUS = 150;
/** Added to the score of a journey to a region whose passport stamp the rival lacks (Grand Tour). */
export const RIVAL_STAMP_TRAVEL_BONUS = 150;
/** Added, times the chance of success, to a challenge that would earn a missing passport stamp (Grand Tour). */
export const RIVAL_STAMP_CHALLENGE_BONUS = 300;
/**
 * V9.9 (SECTION 20AS, W4B): what a journey must leave in the rival's pocket while it could still earn where it stands
 * (an open challenge or something to sell). Stakes shrink with the rival's cash and challenge scores shrink with the
 * stake, so for a nearly broke rival a journey outranked every challenge and it paid its last dollars for a ticket.
 */
export const RIVAL_TRAVEL_RESERVE = 300;

/** What refineRivalCandidates reads for one live rival decision. */
export interface RivalDisciplineInput {
  /** The rival as the chooser sees it (money, currentRegion, completedThisSeason, debuffs, stats, level…). */
  actor: unknown;
  /** The live game state (selectedMode, regionDeposits, grandTourState). */
  gameState: unknown;
  settings: { winCondition?: unknown; negotiationMode?: unknown; sabotageEnabled?: unknown; totalDays?: unknown };
  difficultyKey: string;
  /** The rival's key in regionDeposits and in the Grand Tour progress (RIVAL_OWNER_KEY for the live rival). */
  ownerKey: string;
  /** V10.1 (SECTION 20BC): a match started on V10.1 (classic rules off): journeys are priced by `travelCost` and the final day has its own rule. Missing = V10.0. */
  v101?: boolean;
  travelCost?: (fromRegion: string, toRegion: string, actor: unknown) => number;
  /** V11.3: the odds the roll will use, in a match on the shared rulebook. Missing = v101RivalRollOdds. */
  challengeChance?: (challenge: unknown) => number;
}
/** The solo rival's key in regionDeposits and in the Grand Tour progress — the one executeAiAction validates and books with. */
export const RIVAL_OWNER_KEY = 'ai';

interface RivalRegionInfo { name?: string; challenges?: Array<{ name: string; difficulty: number; reward: number; type: string }> }
export function rivalRegionInfo(code: string): RivalRegionInfo | undefined {
  return (REGIONS as unknown as Record<string, RivalRegionInfo | undefined>)[code];
}
/** A challenge's prize multiple as the chooser reads it (enumerateLegalActions: `challenge.reward || 2`). */
function rivalChallengeReward(data: Record<string, unknown>): number {
  return (v99IsRecord(data.challenge) ? Number(data.challenge.reward) : 0) || 2;
}
/**
 * A challenge candidate at the rival's stake for its odds (rivalWagerFor); its score scales with the stake exactly as
 * the chooser's own formula does (expected value is linear in the stake) — so a long shot at a small stake also ranks lower.
 */
function rivalWithWagerFloor(candidate: RivalCandidate, money: number): RivalCandidate {
  if (candidate.type !== 'challenge' || !v99IsRecord(candidate.data)) return candidate;
  const wager = Number(candidate.data.wager);
  const next = rivalWagerFor(money, Number(candidate.data.successChance), rivalChallengeReward(candidate.data));
  if (!(wager > 0) || next === wager) return candidate;
  return { ...candidate, data: { ...candidate.data, wager: next }, score: (Number(candidate.score) || 0) * (next / wager) };
}

/**
 * The live rival's candidates, after the chooser enumerated them and before anything is ranked:
 *   1. challenges are staked with rivalWagerFor (never the last dollars);
 *   2. the deposit the game always refused is dropped. On a regions goal it is replaced by the real price of
 *      control where the rival stands (when it keeps its safety buffer); with nothing to claim there, journeys to
 *      regions it could claim are favoured; a held region is never cashed out. On other goals a cash-out is only
 *      proposed for a region the rival controls (the game refuses any other);
 *   3. in Grand Tour the rival collects stamps (a challenge where the stamp is missing, journeys to regions without
 *      one), goes to the finale's region once every stamp is held, and attempts the finale there.
 *   4. a journey that would leave less than RIVAL_TRAVEL_RESERVE is dropped while a challenge or a sale is open here.
 * The input list is never mutated. Pure; draws nothing.
 */
export function refineRivalCandidates(candidates: RivalCandidate[], input: RivalDisciplineInput): RivalCandidate[] {
  const actor = v99IsRecord(input.actor) ? input.actor : {};
  const gs = v99IsRecord(input.gameState) ? input.gameState : {};
  const money = Number(actor.money) || 0;
  const region = String(actor.currentRegion || '');
  const mode = typeof gs.selectedMode === 'string' ? gs.selectedMode : '';
  const profile = AI_DIFFICULTY_PROFILES[input.difficultyKey] || AI_DIFFICULTY_PROFILES.expert;
  const quality = Number(profile.decisionQuality) || 0.95;
  const dataOf = (candidate: RivalCandidate): Record<string, unknown> => (v99IsRecord(candidate.data) ? candidate.data : {});
  const top = (list: RivalCandidate[]): number => list.reduce((best, candidate) => Math.max(best, Number(candidate.score) || 0), 0);
  const travelBlocked = input.settings.sabotageEnabled === true && Array.isArray(actor.debuffs) && isTravelBlocked(actor.debuffs as Array<{ type: string; remainingDays: number }>);
  // V10.1 (SECTION 20BC): the same fare function the chooser used (input.travelCost), so a journey added here costs what the player would pay.
  const travelCostTo = (code: string): number | null => (code === region || !rivalRegionInfo(code) || travelBlocked ? null : (input.travelCost ? input.travelCost(region, code, actor) : classicTravelCost(region, code, actor)));
  /** Adds `bonus` to journeys to `targets` (never below `floor`); a journey the chooser did not list is added when the rival can pay for it. */
  const favourTravel = (list: RivalCandidate[], targets: string[], bonus: number, floor: number): RivalCandidate[] => {
    const next = list.map(candidate => (candidate.type === 'travel' && targets.includes(String(dataOf(candidate).region || ''))
      ? { ...candidate, score: Math.max((Number(candidate.score) || 0) + bonus, floor) } : candidate));
    targets.forEach(code => {
      if (next.some(candidate => candidate.type === 'travel' && dataOf(candidate).region === code)) return;
      const cost = travelCostTo(code);
      if (cost === null || cost > money) return;
      next.push({ type: 'travel', description: `Travel to ${rivalRegionInfo(code)?.name || code}`, data: { region: code, cost }, score: Math.max(bonus, floor), plan: AI_TUNING_LAB_DEFAULT_PLAN });
    });
    return next;
  };

  // 1. stakes
  let out = candidates.map(candidate => rivalWithWagerFloor(candidate, money));

  // 2. region control
  const deposits = sanitizeRegionDeposits(gs.regionDeposits);
  const controller = (code: string): string | null => getRegionControlSnapshot(deposits[code] || {}).controllerId;
  const regionsGoal = rivalGoalKind(input.settings.winCondition) === 'regions' && mode !== 'grand_tour' && isCompetitiveModeSelection(mode) && input.settings.negotiationMode !== true;
  out = out.filter(candidate => candidate.type !== 'region_deposit');
  if (regionsGoal) {
    out = out.filter(candidate => candidate.type !== 'cashout_region');
    let claimHere = false;
    if (rivalRegionInfo(region) && controller(region) !== input.ownerKey) {
      const required = getRequiredDepositToControl(deposits, region, input.ownerKey);
      if (money - required >= AI_SAFETY_BUFFER) {
        claimHere = true;
        out.push({
          type: 'region_deposit', description: `Deposit ${fmtMoney(required)} in ${rivalRegionInfo(region)?.name || region}`,
          data: { region, amount: required, reason: 'to take control' },
          // Holding regions IS the goal: where the rival stands, the claim leads the list.
          score: Math.max(top(out), (required * 0.2 + 50) * quality), plan: AI_TUNING_LAB_DEFAULT_PLAN
        });
      }
    }
    // It moves on to a region it could claim only when there is nothing to claim where it stands (a rival that picks
    // among its best few moves would otherwise wander off, paying for journeys instead of regions).
    if (!claimHere) {
      const claimable = Object.keys(REGIONS).filter(code => {
        if (code === region || controller(code) === input.ownerKey) return false;
        const cost = travelCostTo(code);
        return cost !== null && money - cost - getRequiredDepositToControl(deposits, code, input.ownerKey) >= AI_SAFETY_BUFFER;
      });
      out = favourTravel(out, claimable, RIVAL_CLAIM_TRAVEL_BONUS * quality, 0);
    }
  } else {
    out = out.filter(candidate => candidate.type !== 'cashout_region' || controller(String(dataOf(candidate).region || '')) === input.ownerKey);
  }

  // 3. Grand Tour
  const tour = v99GrandTourView(gs, input.ownerKey);
  if (tour && !tour.finalCompleted) {
    if (tour.finalUnlocked) {
      if (region === tour.finalRegion) {
        if (money >= MINIMUM_WAGER && !out.some(candidate => candidate.type === 'challenge' && v99IsRecord(dataOf(candidate).challenge) && (dataOf(candidate).challenge as Record<string, unknown>).name === GRAND_TOUR_FINAL_CHALLENGE.name)) {
          const finaleChance = classicSuccessChance(GRAND_TOUR_FINAL_CHALLENGE, actor);
          out.push({
            type: 'challenge', description: `Attempt ${GRAND_TOUR_FINAL_CHALLENGE.name}`,
            data: { challenge: GRAND_TOUR_FINAL_CHALLENGE, wager: rivalWagerFor(money, finaleChance, GRAND_TOUR_FINAL_CHALLENGE.reward), successChance: finaleChance },
            score: Math.max(top(out) * 2, 1000 * quality), plan: AI_TUNING_LAB_DEFAULT_PLAN
          });
        }
      } else {
        out = favourTravel(out, [tour.finalRegion], 0, Math.max(top(out) * 2, 1000 * quality));
      }
    } else {
      const stampHere = tour.missing.includes(region);
      let attemptable = false;
      if (stampHere) {
        out = out.map(candidate => {
          if (candidate.type !== 'challenge') return candidate;
          attemptable = true;
          return { ...candidate, score: (Number(candidate.score) || 0) + RIVAL_STAMP_CHALLENGE_BONUS * quality * Math.min(1, Math.max(0, Number(dataOf(candidate).successChance) || 0)) };
        });
        if (!attemptable && money >= MINIMUM_WAGER) {
          // No challenge here has a positive expected value, but any win earns the stamp: the best odds at the minimum wager.
          const done = Array.isArray(actor.completedThisSeason) ? actor.completedThisSeason : [];
          const open = (rivalRegionInfo(region)?.challenges || []).filter(challenge => !done.includes(challenge.name))
            .map(challenge => ({ challenge, chance: classicSuccessChance(challenge, actor) })).sort((a, b) => b.chance - a.chance)[0];
          if (open) {
            attemptable = true;
            out.push({ type: 'challenge', description: `Attempt ${open.challenge.name}`, data: { challenge: open.challenge, wager: MINIMUM_WAGER, successChance: open.chance }, score: RIVAL_STAMP_CHALLENGE_BONUS * quality * open.chance, plan: AI_TUNING_LAB_DEFAULT_PLAN });
          }
        }
      }
      // Leave for the next missing stamp only when this region's stamp is held (or cannot be tried for now).
      if (!attemptable) out = favourTravel(out, tour.missing.filter(code => code !== region), RIVAL_STAMP_TRAVEL_BONUS * quality, 0);
    }
  }

  // 4. V9.9 (SECTION 20AS, W4B): the last dollars are not spent on a journey while there is something to do here. Last,
  // so the journeys the regions and Grand Tour rules added or favoured are covered too; with nothing to attempt or sell
  // here every journey stays (moving on is then the only way to earn).
  if (out.some(candidate => candidate.type === 'challenge' || candidate.type === 'sell')) {
    out = out.filter(candidate => candidate.type !== 'travel' || money - (Number(dataOf(candidate).cost) || 0) >= RIVAL_TRAVEL_RESERVE);
  }
  // 5. V10.1 (SECTION 20BC): the final day of a match started on V10.1 — nothing bought on the last day can pay back.
  if (input.v101 === true) out = v101RivalFinalDayCandidates(out, input);
  // 6. V10.1 (SECTION 20BC): the difficulty ladder (how well the rival reads its prizes and plans its journeys; V101_RIVAL_LADDER).
  if (input.v101 === true) out = v101RivalLadderRescore(out, input);
  return out;
}

/** What the turn loop tells the decision engine about the action it is about to choose. */
export interface RivalDecisionOptions {
  isRejected?: (candidate: RivalCandidate) => boolean;
  /** The action being chosen was bought with an Action Override (it is never spent "thinking"). */
  paidSlot?: boolean;
  /** V10.1 (SECTION 20BC): receives the final ranked list the chooser picks from (Rival Recap; absent = nothing is read). */
  onRanked?: (ranked: Array<AIAction & { score: number }>) => void;
}
/**
 * The live hooks for one rival decision (makeAiDecision passes them to chooseAction), in a match started on V9.9: the
 * turn loop's "already failed" filter and the R2 rules. Undefined for a match without a seed (W4A, F4-01): then the
 * chooser is exactly V9.8's, also after a refused move.
 */
export function rivalLiveHooksFor(input: { options: RivalDecisionOptions | null | undefined; aiState: unknown; gameState: unknown; playerState: unknown; settings: GameSettingsState; difficultyKey: string; onRuleError?: (error: unknown) => void; /** V11.3: what the match shape takes off the rival's fares (1 = nothing). */ fareBoost?: number; themes?: readonly ContentTheme[] | null }): ClassicAiLiveHooks | undefined {
  // V10.1 (SECTION 20BC): a match started on V10.1 (classic rules off) — the rival pays the player's fares and sees the player's challenge board.
  const v101 = v101RivalRulesActive(input.gameState, input.settings);
  // V11.3: in a match on the shared rulebook fares and odds are the rulebook's own numbers for this seat.
  const quotes = isKernelMatch(input.gameState) ? new KernelQuotes(() => ({ gameState: input.gameState, player: input.playerState, ai: input.aiState, settings: input.settings, boosts: [{ fare: 1, interest: 1 }, { fare: input.fareBoost ?? 1, interest: 1 }] })) : null;
  const v101TravelCost = v101 ? (from: string, to: string, actor: unknown): number => quotes?.fare(1, from, to) ?? v101RivalTravelCost(from, to, actor, input.gameState, input.settings) : undefined;
  const v113Chance = (challenge: unknown): number => quotes?.chance(1, challenge) ?? v101RivalRollOdds(challenge, input.aiState);
  const discipline: RivalDisciplineInput | null = rivalDisciplineActive(input.gameState)
    ? { actor: input.aiState, gameState: input.gameState, settings: input.settings, difficultyKey: input.difficultyKey, ownerKey: RIVAL_OWNER_KEY, ...(v101 ? { v101: true, travelCost: v101TravelCost, challengeChance: v113Chance } : {}) } : null;
  const isRejected = input.options?.isRejected;
  if (!discipline) return undefined; // W4A (F4-01): no match seed = V9.8's chooser, also after a refused move (it re-proposed it once, then re-decided)
  const hooks = buildRivalLiveHooks(isRejected || (() => false), {
    sabotageEnabled: input.settings.sabotageEnabled === true, opponentDebuffs: v99IsRecord(input.playerState) ? input.playerState.debuffs : undefined,
    discipline, paidSlot: input.options?.paidSlot === true, onRuleError: input.onRuleError
  });
  // V10.0 (SECTION 20AY, F1): a match started on V10.0 gets the V10.0 pick unless the classic (V9.9) rival was chosen.
  // (Its stakes stay the R2 rules' Kelly-sized ones: a smaller early stake was tried and slowed the rival's opening.)
  if (v100RivalPolicyActive(input.gameState, input.settings)) hooks.v100Policy = true;
  if (input.options?.onRanked) hooks.onRanked = input.options.onRanked; // V10.1 (SECTION 20BC): Rival Recap reads the final ranked list
  if (v101) {
    hooks.v101Rules = true;
    hooks.travelCost = v101TravelCost;
    hooks.challengeChance = v113Chance; // V10.1 (SECTION 20BC): ranked, staked and recapped at the odds the roll uses
    if (isChallengeBoardActive(input.settings)) hooks.challengesFor = actor => v101RivalBoardChallenges({ actor, gameState: input.gameState, settings: input.settings, themes: input.themes });
  }
  // V10.0 (SECTION 20AZ): while a Rival Race is open the rival favours the moves that advance it — weighed against the
  // FINAL scores (after scoring, overlays and memory), which is where its preference can actually win.
  const raceContext = v100RivalRaceChooserContext(input.gameState, input.aiState, input.settings);
  if (raceContext) {
    hooks.rescore = candidates => {
      try { return rivalRaceRefine(candidates, raceContext); }
      catch (error) { try { input.onRuleError?.(error); } catch { /* reporting must not break the decision */ } return candidates; }
    };
  }
  return hooks;
}
/** What the live game does with a failure inside the R2 rules: it is logged; the decision went on with the V9.8 list. */
export function reportRivalRuleError(error: unknown): void {
  console.error("[V9.9] the rival's new decision rules failed; this decision used the V9.8 list", error);
}

export interface RivalPreviewInput {
  gameState: unknown; player: unknown; aiPlayer: unknown; settings: GameSettingsState; weights: Record<string, number>;
  specialAbilityActive: boolean; isRejected?: (candidate: RivalCandidate) => boolean; fareBoost?: number;
  /** V10.1 (SECTION 20BC): the live content themes the challenge board is drawn with (the component's wp3LiveThemesRef). */
  themes?: readonly ContentTheme[] | null;
}
/** The live rival's difficulty key as makeAiDecision reads it. */
export function rivalDifficultyKey(gameState: unknown): string {
  return String((v99IsRecord(gameState) ? gameState.aiDifficulty : '') || 'medium').toLowerCase() || 'medium';
}
/**
 * What the live rival could do now — the chooser's own enumeration with the same live hooks, without picking and
 * WITHOUT a draw (enumerateLegalActions never reads the RNG; a self-test pins that). `ranked` true = scored and
 * sorted best first the way the chooser ranks them (scoreCandidate; the memory / overlay nudges are left out).
 */
export function previewRivalCandidates(input: RivalPreviewInput, ranked: boolean = false): RivalCandidate[] {
  const ai = v99IsRecord(input.aiPlayer) ? input.aiPlayer : {};
  const aiId = String(ai.id || 'ai');
  const difficultyKey = rivalDifficultyKey(input.gameState);
  const state = canonicalStateFromLiveRuntime({ gameState: input.gameState, player: input.player, aiPlayer: input.aiPlayer, gameSettings: input.settings, actorsById: { player: input.player, [aiId]: input.aiPlayer } });
  const live = rivalLiveHooksFor({ options: { isRejected: input.isRejected }, aiState: input.aiPlayer, gameState: input.gameState, playerState: input.player, settings: input.settings, difficultyKey, fareBoost: input.fareBoost, themes: input.themes });
  const ctx: ClassicAiRuntimeContext = { settings: weightsToGameSettings(input.settings, input.weights), weights: input.weights, rng: { next: () => 0 }, difficultyKey, specialAbilityActive: input.specialAbilityActive, travelCost: live?.travelCost, challengesFor: live?.challengesFor, challengeChance: live?.challengeChance }; // V10.1 (SECTION 20BC): the preview prices, lists and rates exactly as the chooser does
  const list = classicAiProposable(enumerateLegalActions(state, aiId, ctx), live);
  if (!ranked) return list;
  return list.map(candidate => scoreCandidate(state, candidate, input.weights, ctx).candidate).sort((a, b) => (b.score || 0) - (a.score || 0));
}
/**
 * The value check of the rival's Action Override (soloAiOverrideRef calls it after its own roll). A match started
 * before V9.9 always passes (V9.8 bought whenever the roll allowed). A failure to evaluate means "do not buy".
 */
export function rivalOverrideWorthBuying(input: RivalPreviewInput & { cost: number }): boolean {
  if (!rivalDisciplineActive(input.gameState)) return true;
  try {
    const candidates = previewRivalCandidates(input, true);
    const goalKind = rivalGoalKind(input.settings.winCondition);
    const cash = v99IsRecord(input.aiPlayer) ? Number(input.aiPlayer.money) || 0 : 0;
    return shouldRivalBuyOverride({ cost: input.cost, cash, expectedActionGain: rivalExpectedActionGain(candidates, rivalDifficultyKey(input.gameState)), goalKind, goalAction: rivalHasGoalAction(candidates, goalKind) });
  } catch {
    return false;
  }
}

// ---- R2: the rival's daily actions are visible -------------------------------------------------------------------------
// Simple settings' "Actions per day" only ever set the PLAYER's number; the rival's (aiActionsPerDay) stayed at its own
// value with nothing saying so. The row now says "Your actions per day", and the rival's number sits on the line
// under it with its own slider (the pinned Simple key list is unchanged: this is a companion of that row).

/** Keys the Simple view may write although they are not rows of SIMPLE_SETTINGS. */
export const SIMPLE_COMPANION_SETTING_KEYS: readonly string[] = ['aiActionsPerDay'];
export function isSimpleCompanionSettingKey(key: unknown): boolean {
  return typeof key === 'string' && SIMPLE_COMPANION_SETTING_KEYS.includes(key);
}
export interface RivalActionsNote { you: number; rival: number; even: boolean; text: string }
/** The two daily budgets side by side, and one sentence about them. */
export function rivalActionsNote(settings: { playerActionsPerDay?: unknown; aiActionsPerDay?: unknown } | null | undefined): RivalActionsNote {
  const whole = (value: unknown): number => { const n = Math.floor(Number(value)); return Number.isFinite(n) && n >= 1 ? n : 3; };
  const you = whole(settings?.playerActionsPerDay), rival = whole(settings?.aiActionsPerDay);
  const even = you === rival;
  return { you, rival, even, text: even ? `Even: you and the rival both get ${you} a day.` : `Uneven: you get ${you} a day, the rival ${rival}.` };
}
/** The rival's action budget for the day as shown on screen: its daily number plus ONE action per override bought (V9.6 rule). */
export function rivalActionBudgetShown(actionsPerDay: unknown, overridesUsedToday: unknown): number {
  const base = Math.max(0, Math.floor(Number(actionsPerDay) || 0));
  const extra = Math.max(0, Math.floor(Number(overridesUsedToday) || 0));
  return base + extra * V96_SOLO_AI_LIMITS.OVERRIDE_ACTIONS_GRANTED;
}
/** The rival's line under "Your actions per day" in the Simple settings view. */
export function V99RivalActionsRow({ settings, onChange, isDark }: { settings: GameSettingsState; onChange: (key: string, value: boolean | string | number) => void; isDark: boolean }) {
  const note = rivalActionsNote(settings);
  const id = 'simple-setting-aiActionsPerDay';
  return (
    <div className="w-full flex flex-wrap items-center justify-between gap-2 text-sm" data-testid={id}>
      <label htmlFor={id + '-input'} className="flex-1 min-w-[12rem]">
        <span className="font-medium">Rival's actions per day</span>
        <span className="block text-xs opacity-70">How many actions the rival gets each day. <span className={note.even ? '' : (isDark ? 'text-amber-300 font-semibold' : 'text-amber-700 font-semibold')} data-testid="simple-setting-actions-note">{note.text}</span></span>
      </label>
      <span className="flex items-center gap-2">
        {!note.even && <button type="button" onClick={() => onChange('aiActionsPerDay', note.you)} className={`px-2 py-1 rounded text-xs font-semibold ${isDark ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'}`} data-testid="simple-setting-actions-match">Same as mine</button>}
        <input id={id + '-input'} type="range" min={1} max={10} step={1} value={Math.min(10, note.rival)} onChange={e => onChange('aiActionsPerDay', Number(e.target.value))} aria-valuetext={String(note.rival)} />
        <span className="w-16 text-right text-xs">{note.rival}</span>
      </span>
    </div>
  );
}

// ---- Package W4B1 (leftovers 8 and 15) ---------------------------------------------------------------------------------
/**
 * Whether the player is the one who approves an AI's action: in a team mode only for the AI on the player's own team.
 * The approval gate asked for every team AI, so the rival team's AI waited for the human to approve its moves — and the
 * player's automatic approval rules ("reject loans", "reject sabotage") vetoed the rival's turn. Outside team modes the
 * answer is as before.
 */
export function approvalIsAskedOfThePlayer(teamMode: boolean, actorTeamId: unknown): boolean {
  return !teamMode || actorTeamId === TEAM_PLAYER_ID;
}

/**
 * The "Challenges Won" line of the Load Save preview: the same two figures as the end screen's stats row
 * (challengeStatFigures / challengeStatRow). It used to count the different challenges ever mastered and call them wins.
 */
export function savePreviewChallengeLine(data: { gameState?: unknown; player?: unknown } | null | undefined): string {
  const player = data && v99IsRecord(data.player) ? data.player : {};
  const row = challengeStatRow(challengeStatFigures(data ? data.gameState : null, player, [String(player.id || 'player')]), null, '');
  return `${row.label} ${row.value}`;
}


