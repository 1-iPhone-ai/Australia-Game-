// <imports> written by `npm run imports`: do not edit this block
import { type SaveGameData } from '../saves/save-load-replay';
import { type SaveMigrationStepResult } from './foundations-v99';
import { readRulesVersion } from './foundations-v100';
import { CONTESTED_RULES_VERSION, V115_RELEASES, V115_RULES_VERSION, v115RulesVersionForNewMatch } from './foundations-v115';
// </imports>
// ============================================================================
// V12.0: THE STAMPS, THE CHARACTERS' TEXTS, THE SAVE RUNG, WHAT'S NEW
// ============================================================================
// The rulebook of a match started on V12.0 is V11.5's. What is new sits across the table: a rival that plans ahead,
// commits to a campaign, remembers how you travel and says what it is after (1160; on a contested map 1210, with
// steeper seasons and cheaper backing). A match that was already running keeps the rival it started with.
// ============================================================================

/** A match against one rival, started on V12.0. Matches without one, scenarios and the Grand Tour (its rival collects stamps) keep V11.5's stamp. */
export const V120_RULES_VERSION = 1160;
/** The same on a contested map. */
export const V120_CONTESTED_RULES_VERSION = 1210;

/** True when the rival of this match thinks for itself as V12.0's does: it plans, remembers and speaks from its own notes. */
export const v120PlanningRival = (version: number): boolean => version >= V120_CONTESTED_RULES_VERSION || (version >= V120_RULES_VERSION && version < CONTESTED_RULES_VERSION);

/** Where the rival begins: next door to the player, so that both can be seen on the map from the first morning. Up to V11.5 both began in the same region, and a match with an older stamp still does. */
export const v120RivalStart = (version: number, player: string): string => (!v120PlanningRival(version) ? 'QLD' : player === 'NSW' ? 'QLD' : 'NSW');

/** The stamp a new match gets. `classicOnly` = a match that is never contested (the guided first match, a campaign chapter). */
export function v120RulesVersionForNewMatch(settings: Parameters<typeof v115RulesVersionForNewMatch>[0], mode: unknown, classicOnly = false): number {
  const stamp = v115RulesVersionForNewMatch(settings, mode, classicOnly); if (mode !== 'ai') return stamp;
  return stamp === CONTESTED_RULES_VERSION ? V120_CONTESTED_RULES_VERSION : stamp === V115_RULES_VERSION ? V120_RULES_VERSION : stamp;
}

/** Rung for saves older than 12.0.0: such a save cannot carry V12.0's stamps, so a stray one goes back to V11.5's rules for the same kind of match. Its journal is played by the rival's moves it holds, so it stays. */
export function migrateSaveTo1200(data: SaveGameData): SaveMigrationStepResult {
  const gs = data && data.gameState && typeof data.gameState === 'object' ? data.gameState as unknown as Record<string, unknown> : null, version = readRulesVersion(gs);
  if (!gs || version === null || !v120PlanningRival(version)) return { data, changed: false };
  return { data: { ...data, gameState: { ...gs, rulesVersion: version >= V120_CONTESTED_RULES_VERSION ? CONTESTED_RULES_VERSION : V115_RULES_VERSION } as unknown as SaveGameData['gameState'] }, changed: true };
}

/** What each level can do, as the setup says it. Odds, prices, cash and dice are the same on every level, and the same as the player's. */
const V120_LEVELS: Readonly<Record<'classic' | 'contested', Readonly<Record<string, string>>>> = {
  classic: {
    easy: 'Makes sensible moves, but slips now and then.', medium: 'Plays well from day to day, without a longer plan.',
    hard: 'Weighs every move against the days that follow.', expert: 'Plans its whole journey through the season.'
  },
  contested: {
    easy: 'Sees only its next move, keeps out of your regions and often slips.', medium: 'Plans two days ahead. It tells you what it is after, and means it.',
    hard: 'Plans three days ahead, learns your habits and bluffs now and then.', expert: 'Plans up to four days ahead, forgets little and bluffs more often.'
  }
};
/** The same for a match with this stamp, or null when an older rival plays it. */
export const v120LevelText = (stamp: number, level: string): string | null => (v120PlanningRival(stamp) ? V120_LEVELS[stamp >= CONTESTED_RULES_VERSION ? 'contested' : 'classic'][level] ?? null : null);

/** What's New: this release's entry. */
export const V120_CHANGELOG: readonly string[] = [
  'V12.0 - A rival that plans',
  'The rival has a brain of its own in every new match of you against one AI. It plans several of its moves ahead, plays each kind of match for what counts there, and buys actions only when they pay.',
  'On a contested map it sets out for something every season, the east coast for example, or nightly income, and says so. The upper levels sometimes bluff: the Adviser shows what it said and what it has been seen doing since.',
  'It remembers. Hard and Expert notice when you always take the same road, and will be there first. You can tell the rival where you are going next, and it is up to you whether that is true.',
  'Easy, Medium, Hard and Expert now differ in how far the rival looks ahead, how well it reads you and how much it remembers. Rules, dice and cash are the same for both of you.',
  'Contested Australia, second trial: backing a region is cheaper early on, and the last week pays much more, so more matches are still open near the end.',
  'Matches you have already started keep their rival and their rules.'
];
/** What's New since V11.1, newest first. */
export const V120_RELEASES: readonly (readonly [version: string, lines: readonly string[]])[] = [['12.0.0', V120_CHANGELOG], ...V115_RELEASES];
