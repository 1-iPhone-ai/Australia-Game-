// <imports> written by `npm run imports`: do not edit this block
import { type GameModeSelection } from './types';
import { type SaveGameData } from '../saves/save-load-replay';
import { isTeamModeSelection } from '../rules/actions-and-reducer';
import { type SaveMigrationStepResult } from './foundations-v99';
import { readRulesVersion } from './foundations-v100';
import { V111_RULES_VERSION, v111RulesVersionForNewMatch } from './foundations-v111';
// </imports>
// ============================================================================
// V11.3 ONE RULEBOOK: THE MATCH'S STAMP, THE SAVE RUNG, WHAT'S NEW
// ============================================================================
// A one-player match started on V11.3 plays every move of both sides through the shared rulebook (src/kernel): the
// player's buttons, the rival, the Co-Pilot, previews and replays use the same functions. A match that was already
// running, and every team match, goes on by the rules it started with.
// ============================================================================

/** The rules a one-player match started on V11.3 plays by. */
export const V113_RULES_VERSION = 1130;

/** The stamp a new match gets: the shared rulebook for one player, V11.1's rules for a team, V10.0's when the player chose the classic rules. */
export function v113RulesVersionForNewMatch(settings: { classicRulesV100?: unknown } | null | undefined, mode: unknown): number {
  const stamp = v111RulesVersionForNewMatch(settings);
  return stamp === V111_RULES_VERSION && !isTeamModeSelection(mode as GameModeSelection) ? V113_RULES_VERSION : stamp;
}

/** True for a match that is played by the shared rulebook. */
export function isKernelMatch(gameState: unknown): boolean {
  const version = readRulesVersion(gameState);
  return version !== null && version >= V113_RULES_VERSION && !isTeamModeSelection((gameState as { selectedMode?: GameModeSelection }).selectedMode);
}

/** Rung for saves older than 11.3.0: such a save cannot carry a V11.3 stamp or a journal, so a stray one is brought back to V11.1's. */
export function migrateSaveTo1130(data: SaveGameData): SaveMigrationStepResult {
  const gs = data && data.gameState && typeof data.gameState === 'object' ? data.gameState as unknown as Record<string, unknown> : null;
  const version = readRulesVersion(gs);
  if (!gs || version === null || version < V113_RULES_VERSION) return { data, changed: false };
  const { journal: _journal, ...rest } = gs;
  return { data: { ...data, gameState: { ...rest, rulesVersion: V111_RULES_VERSION } as unknown as SaveGameData['gameState'] }, changed: true };
}

/** What's New: the current release's entry. */
export const V113_CHANGELOG: readonly string[] = [
  'V11.3 - One rulebook',
  'You and the rival now play by exactly the same rules: the same odds, prices, fares and free moves. (New one-player matches.)',
  'A preview, the move itself and the message about it come from one calculation, so they always agree.',
  'One move, one message: what happened, what it paid and what it unlocked now stand in a single line.',
  'New: the Atlas, a first version of the new play screen with the map in the middle. Switch it on from the play page.',
  'The Atlas adviser plays for what your match counts: cash, net worth, regions or challenge points. It names the price and the odds before every move.',
  'Every match keeps a journal. On the Atlas you can look back at any earlier day, and the same seed always plays the same match.',
  'Autosave is on: your match is kept in this browser after every move, and Resume match on the main menu goes on where you were.',
  'The Replay Studio shows the real cash of every day again.'
];

export const V114_CHANGELOG: readonly string[] = [
  'V11.4 - Foresight',
  'A win chance: how likely you are to win if both of you play on as you have so far. It is worked out from what you can see, rolls no dice, and is the same on every screen.',
  'The Plan tab draws where your lead is heading until the last day, with the range that 8 in 10 matches end in.',
  'Which plan is best? Three ways to play on stand side by side, with the chance and the likely finish of each. When it is too close to call, it says so.',
  'Ask in your own words, typing errors included: "why am i behind", "what if i put $2,000 into victoria", "how do i get back into this".',
  'One adviser: the recommended action on the play page, the Co-Pilot windows and the Atlas give the same advice for the same reasons.',
  'The adviser pays back a loan in time, because it costs $125 every night.',
  'An out-of-date button plays nothing. If the position has changed since it was drawn, you are told.'
];
