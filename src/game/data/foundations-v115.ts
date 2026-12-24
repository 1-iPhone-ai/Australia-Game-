// <imports> written by `npm run imports`: do not edit this block
import { V115_CONTESTED_LABEL } from './default-settings';
import { type SaveGameData } from '../saves/save-load-replay';
import { type SaveMigrationStepResult } from './foundations-v99';
import { readRulesVersion } from './foundations-v100';
import { V111_CHANGELOG, V112_CHANGELOG } from './foundations-v111';
import { isKernelMatch, V113_CHANGELOG, V113_RULES_VERSION, v113RulesVersionForNewMatch, V114_CHANGELOG } from './foundations-v113';
import { V120_CONTESTED_RULES_VERSION } from './foundations-v120';
import { type KernelTalents, type KernelTerms, kernelTermsOf } from '../../kernel/state';
import { CONTEST_AUSTRALIA } from '../../kernel/contest';
import { kernelNewTalents, kernelNewTerms } from '../../kernel/terms';
// </imports>
// ============================================================================
// V11.5 CONTESTED AUSTRALIA: THE STAMPS, THE CHARACTERS' TEXTS, THE SAVE RUNG, WHAT'S NEW
// ============================================================================
// A one-player match started on V11.5 has four characters of equal weight and shows three days of weather and events
// ahead (1150). A match against one rival can be played by the contested rules instead (1200): one map for both sides.
// Matches that were already running keep the rules, the characters and the outlook they started with.
// ============================================================================

/** The rules a one-player match started on V11.5 plays by. */
export const V115_RULES_VERSION = 1150;
/** The contested rules (a trial the player chooses). */
export const CONTESTED_RULES_VERSION = 1200;

/** The stamp a new match gets. The contested rules are for an ordinary match against one rival; `classicOnly` = a match that is never contested (the guided first match, a campaign chapter). */
export function v115RulesVersionForNewMatch(settings: { classicRulesV100?: unknown; contestedRules?: unknown } | null | undefined, mode: unknown, classicOnly = false): number {
  if (settings?.contestedRules === true && mode === 'ai' && !classicOnly) return CONTESTED_RULES_VERSION;
  const stamp = v113RulesVersionForNewMatch(settings, mode);
  return stamp === V113_RULES_VERSION ? V115_RULES_VERSION : stamp;
}

/** What a new match keeps until it ends (undefined for a match on older rules). */
export function v115TermsForNewMatch(stamp: number, player: string, rival: string): KernelTerms | undefined {
  return stamp < V115_RULES_VERSION ? undefined : kernelNewTerms(player, rival, stamp >= CONTESTED_RULES_VERSION ? CONTEST_AUSTRALIA : null);
}

/** True for a match both sides play on one map: sites, regions and businesses are contested. */
export function isContestedMatch(gameState: unknown): boolean {
  return isKernelMatch(gameState) && kernelTermsOf(gameState).contest !== undefined;
}

/** Rung for saves older than 11.5.0: such a save cannot carry a newer stamp, terms or a board, so a stray one goes back to V11.3's rules. */
export function migrateSaveTo1150(data: SaveGameData): SaveMigrationStepResult {
  const gs = data && data.gameState && typeof data.gameState === 'object' ? data.gameState as unknown as Record<string, unknown> : null;
  const version = readRulesVersion(gs);
  if (!gs || ((version === null || version < V115_RULES_VERSION) && gs.matchTerms === undefined && gs.matchBoard === undefined)) return { data, changed: false };
  const { matchTerms: _terms, matchBoard: _board, ...rest } = gs;
  const stray = version !== null && version >= V115_RULES_VERSION;
  if (stray) delete rest.journal;
  return { data: { ...data, gameState: { ...rest, ...(stray ? { rulesVersion: V113_RULES_VERSION } : {}) } as unknown as SaveGameData['gameState'] }, changed: true };
}

// ---- The characters in words ------------------------------------------------------------------------------------------
type V115CharacterText = { readonly ability: string; readonly description: string; readonly perk: string; readonly special?: string };
/** What the setup and the older windows say about a character in a match since V11.5. The numbers are KERNEL_BALANCE's (terms.ts). */
const V115_CHARACTER_TEXTS: Readonly<Record<string, V115CharacterText>> = {
  Tourist: {
    ability: 'Second Chance', description: 'Once a day a failed challenge can be tried again', perk: 'The second try takes no action and has the same odds',
    special: 'Once per day, a failed challenge can be tried again at the same odds'
  },
  Businessman: { ability: 'Money Bonus', description: 'Starts with the most cash', perk: 'Earns 30% more from every win and every sale' },
  Explorer: { ability: 'Free First Trip', description: 'The first trip of the day takes no action, and every trip costs half', perk: 'Finds a second good on every trip' },
  Scientist: { ability: 'Sure Win', description: 'Once a day a challenge of difficulty 1 or 2 is certain', perk: 'Gains 15% more experience' }
};
/** What a contested match adds or changes. */
const V115_CONTESTED_TEXTS: Readonly<Record<string, Partial<V115CharacterText>>> = {
  Tourist: { perk: 'The second try takes no action, and its odds are 15 points better', special: 'Once per day, a failed challenge can be tried again, with odds 15 points better' },
  Businessman: { perk: 'Earns 60% more from every win and every sale. Backs regions for free and buys businesses at half price' },
  Scientist: { description: 'Once a day a challenge of difficulty 1 is certain', perk: 'Gains 10% more experience' }
};
/** A contested match since V12.0 has numbers of its own for three of them (terms.ts). */
const V120_CONTESTED_TEXTS: Readonly<Record<string, Partial<V115CharacterText>>> = {
  Businessman: { perk: 'Earns 65% more from every win and every sale. Backs regions for free and buys businesses at half price' },
  Explorer: { description: 'The first trip of the day takes no action, and every trip costs a quarter less', perk: 'Finds a second good on about every other trip' },
  Scientist: { perk: 'Gains 20% more experience' }
};

type V115Character = { readonly name: string; readonly talents?: KernelTalents; readonly ability: string; readonly description: string; readonly perk: string; readonly specialAbility: { readonly name: string; readonly description: string; readonly usesLeft: number } };
/** A character as a match describes it: with the stamp's own strengths (the match's `terms` when it has begun), or unchanged in a match on older rules and in a team. */
export function v115CharacterFor<T extends V115Character>(character: T, stamp: number | null | undefined, terms?: Partial<KernelTalents>): T {
  const text = typeof stamp === 'number' && stamp >= V115_RULES_VERSION ? V115_CHARACTER_TEXTS[character.name] : undefined;
  if (!text) return character;
  const contested = stamp! >= CONTESTED_RULES_VERSION, { special, ...words } = { ...text, ...(contested ? V115_CONTESTED_TEXTS[character.name] : {}), ...(stamp! >= V120_CONTESTED_RULES_VERSION ? V120_CONTESTED_TEXTS[character.name] : {}) };
  return { ...character, ...words, talents: { ...kernelNewTalents(character.name, contested), ...terms }, ...(special ? { specialAbility: { ...character.specialAbility, description: special } } : {}) };
}

/** Label of the Tourist's retry button in a match since V11.5. */
export const V115_RETRY_LABEL = 'Try once more (no action)';

/** The rule choice of the setup, in words. */
export const V115_RULE_CHOICES: readonly { readonly contested: boolean; readonly title: string; readonly text: string }[] = [
  { contested: false, title: 'Classic', text: 'You and the rival each have sites of your own and cannot take anything from each other. Whoever plays the better match wins.' },
  {
    contested: true, title: V115_CONTESTED_LABEL,
    text: 'One map for both of you. A site either of you wins is closed to both until the season turns. Wins and backing build influence, and a lead of 2 holds the region: it pays you every night. Every season brings a decision for both of you and higher stakes, so the last week can still turn the match. Played on the Atlas.'
  }
];

/** What's New: this release's entry. */
export const V115_CHANGELOG: readonly string[] = [
  'V11.5 - Contested Australia',
  'A new way to play, to try out: Contested Australia. You and the rival share one map, fight for its sites and hold regions that pay every night. Choose it beside Classic when you start a match against the AI.',
  'Once a season both sides of a contested match answer the same question: a harbour to repair, a film crew in town, a host for the national games. You see it coming, and every answer changes something.',
  'Four characters, four strengths of equal weight. The Tourist gets a second chance, the Businessman earns more, the Explorer travels for less, the Scientist has one sure win a day. (New one-player matches; matches you have already started stay as they are.)',
  'Three days ahead: you and the rival both see the weather and the regional events of the next three days.',
  'The win chance looks at how good your moves are, not at how lucky they were, and has its own measured numbers for every kind of match.',
  'The Co-Pilot starts and stops in its own window, so you can also let it play on the Atlas. In a contested match it plays the adviser\'s moves.',
  '"Play this seed again" keeps the rules of that match, and your best results are kept apart by rules.'
];
/** What's New since V11.1, newest first. */
export const V115_RELEASES: readonly (readonly [version: string, lines: readonly string[]])[] = [
  ['11.5.0', V115_CHANGELOG], ['11.4.0', V114_CHANGELOG], ['11.3.0', V113_CHANGELOG], ['11.2.0', V112_CHANGELOG], ['11.1.0', V111_CHANGELOG]
];
