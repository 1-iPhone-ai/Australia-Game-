// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { STREAK_BONUSES } from './regions-challenges-goods';
import { type SaveGameData } from '../saves/save-load-replay';
import { isTeamModeSelection } from '../rules/actions-and-reducer';
import {
  buildFirstRunView, evaluateFirstRunGoal, FIRST_RUN_UNLOCK_ORDER, type FirstRunConcept, type FirstRunOutcome, type FirstRunSignals, type FirstRunState,
  type FirstRunView, nextFirstRunUnlock,
} from '../screens/first-run';
import { type SaveMigrationStepResult } from './foundations-v99';
import { v99TeachingChallengeName } from '../advice/trustworthy-advice';
import { resolveToastLifetime, v99ToastDismissMode, type V99ToastLifetime, type V99ToastLike } from '../screens/play-screen-v99';
import { v101RivalBestMoveRate } from '../rival/parity-and-recap';
// </imports>
// ============================================================================
// SECTION 20AY: V10.0 FOUNDATIONS & FIXES — A RIVAL THAT PLAYS, A WORLD THAT MOVES, SCREENS THAT TELL THE TRUTH
// ----------------------------------------------------------------------------
// What a V10.0 lead-developer review of V9.9 found and fixed. Every rule change is tied to the MATCH, never to the
// build: a match started on V10.0 carries gameState.rulesVersion = V100_RULES_VERSION (optional field; missing = a
// match started before V10.0, which keeps playing by the rules it started with, move for move — saves and replays
// included). Helpers live here; the fixes are made in place and marked `// V10.0 (SECTION 20AY): …`.
//
// F1 A rival that plays. pickClassicDecision made Medium choose at random among its top THREE options on every
//    action (Easy four; Hard took its best only 74% of the time, Expert 90%), and a "mistake" spent a whole action on
//    "Contemplating strategy…". A player who only pressed the Recommended Action's "Do It" beat Medium 4:1 and Expert
//    2.5:1 with the lead never changing hands. In a V10.0 match the rival plays its best move at the rate the difficulty
//    screen promises (V100_RIVAL_BEST_MOVE_RATE = the profiles' "Decision" 40/70/90/95%, else the runner-up), a mistake
//    is a lesser move instead of a wasted one, a won challenge pays the rival the same win-streak bonus it always paid
//    the player (STREAK_BONUSES). Its stakes stay the R2 rules' Kelly-sized ones.
//    Setting: classicRivalV99 (match rule, default off) = the rival exactly as V9.9 played it.
// F2 A world that moves. gameState.roundNumber only advances when Team mode's turn order wraps; in AI Opponent, Grand
//    Tour, Scenario and Single Player it stayed 1 all match, so every round-timed system — Living Regions, Regional
//    Factions, World Reaction windows ("Window: until day 2" on day 6), diplomacy deal deadlines, the after-action
//    chain — believed time never passed. In a V10.0 one-on-one match the round those systems read is the day
//    (v100EffectiveRound). Team mode is unchanged (its rounds always advanced).
// F3 A first match that teaches. The guided first match's goal is met on day 1 with three "Do It" presses; the tour
//    then ended and every tool appeared at once. In a V10.0 match an early goal is celebrated and the tour carries on —
//    one new tool a day, as designed — until every tool is on screen (or the player skips).
// F4 Screens that tell the truth: a cancelled risky challenge no longer leaves "What you did: Take …" behind; the
//    Current Focus "Why?" answers the question asked (it answered "Why your cash is tight" whenever the goal mentioned
//    money); the welcome card has the game's name and steps aside once the player has started playing (while it was
//    up every other guided hint was held back).
// F5 The rival's moves stay in History: its challenge results, trips and sales were short-lived notices deleted after
//    five seconds, so History showed "turn begins / ended their turn" and nothing between. They now leave the toast
//    lane exactly as before but stay in History.
// Nothing here draws from a gameplay RNG stream or reads a clock, except pickV100RivalDecision, which draws from the
// rng the rival chooser hands it (its own seeded stream); one value, or on Easy's lesser move two (V10.1 matches: two on
// every path, SECTION 20BC).
// Suite v100fx (runV100FoundationsSelfTests).
// ============================================================================

// ---- The match's rules stamp ------------------------------------------------------------------------------------------
/** The rules a match started on V10.0 plays by. Recorded as gameState.rulesVersion when a match starts. */
export const V100_RULES_VERSION = 1000;
/** Largest rules version a save may carry (anything else is not a stamp). */
export const RULES_VERSION_MAX = 1000000;

/** A usable rules stamp (a whole number from 1 to RULES_VERSION_MAX), or null. */
export function sanitizeRulesVersion(raw: unknown): number | null {
  return typeof raw === 'number' && Number.isSafeInteger(raw) && raw >= 1 && raw <= RULES_VERSION_MAX ? raw : null;
}

/** The rules stamp of the match in `gameState`, or null for a match started before V10.0. */
export function readRulesVersion(gameState: unknown): number | null {
  if (!gameState || typeof gameState !== 'object') return null;
  return sanitizeRulesVersion((gameState as { rulesVersion?: unknown }).rulesVersion);
}

/** True for a match started on V10.0 or later. */
export function isV100Match(gameState: unknown): boolean {
  const version = readRulesVersion(gameState);
  return version !== null && version >= V100_RULES_VERSION;
}

// ---- F1: a rival that plays -------------------------------------------------------------------------------------------
export type V100RivalDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

/**
 * How often the rival plays the move it rates best — exactly the "Decision" figure the difficulty screen shows
 * (AI_DIFFICULTY_PROFILES[…].decisionQuality: 40 / 70 / 90 / 95%). The rest of the time it plays its runner-up (Easy:
 * one of the next three). V9.9's pick did not match the screen: Medium chose at random among its top three every time.
 */
export const V100_RIVAL_BEST_MOVE_RATE: Readonly<Record<V100RivalDifficulty, number>> = { easy: 0.4, medium: 0.7, hard: 0.9, expert: 0.95 };

/** A difficulty key as the rival reads it; anything unknown is Medium (makeAiDecision's own fallback). */
export function v100RivalDifficulty(key: unknown): V100RivalDifficulty {
  const k = String(key || '').toLowerCase();
  return k === 'easy' || k === 'hard' || k === 'expert' ? k : 'medium';
}

/** The V10.0 rival policy is on in a V10.0 match unless the player chose the classic (V9.9) rival. */
export function v100RivalPolicyActive(gameState: unknown, settings: { classicRivalV99?: unknown } | null | undefined): boolean {
  return isV100Match(gameState) && settings?.classicRivalV99 !== true;
}

/**
 * The V10.0 pick from a list ranked best first. One draw decides best vs runner-up (Easy draws once more to choose
 * among its next three); a mistake that hit means a lesser move — the runner-up, or for Easy one of the next three —
 * never an action spent on "thinking". V10.0 matches: Easy draws one value for its best move and two for a lesser one
 * (Medium, Hard and Expert one), as they always did. V10.1 (SECTION 20BC): with the `v101` argument it draws exactly
 * two values on every path (the contract this comment used to claim) and the best-move rate is the one the difficulty
 * screen prints (v101RivalBestMoveRate: the mistake share is taken out of it, not multiplied into it).
 */
export function pickV100RivalDecision<T>(ranked: readonly T[], rng: { next: () => number }, difficultyKey: unknown, mistake: boolean, v101?: { mistakeChance: number; lesserPool?: number }): T | null {
  if (!ranked.length) return null;
  const difficulty = v100RivalDifficulty(difficultyKey);
  const roll = rng.next();
  // V10.1 (SECTION 20BC): the second value is drawn on every path (Easy used to draw it only for a lesser move, which
  // moved the rival's stream by the outcome of the pick), and the rate is corrected for the mistake share.
  const second = v101 ? rng.next() : null;
  const lesser = (): T => {
    if (ranked.length === 1) return ranked[0];
    // V10.1 (SECTION 20BC): a V10.1 match names how many next-best moves a slip may land on (V101_RIVAL_LADDER); V10.0: Easy three, the rest one.
    const wanted = v101 && typeof v101.lesserPool === 'number' ? Math.max(1, Math.floor(v101.lesserPool)) : difficulty === 'easy' ? 3 : 1;
    if (wanted <= 1) return ranked[1];
    const pool = Math.min(wanted, ranked.length - 1);
    return ranked[1 + Math.min(pool - 1, Math.floor((second !== null ? second : rng.next()) * pool))];
  };
  if (mistake) return lesser();
  const rate = v101 ? v101RivalBestMoveRate(difficulty, v101.mistakeChance) : V100_RIVAL_BEST_MOVE_RATE[difficulty];
  return roll < rate ? ranked[0] : lesser();
}

/** The win-streak share STREAK_BONUSES pays on a win that brings the streak to consecutiveWinsBefore + 1 (0 = none). */
export function v100StreakRewardShare(consecutiveWinsBefore: unknown, hasLuckyStreak: boolean): number {
  // computeChallengeRewardCore's rule: Lucky Streak and the streak tiers do not stack.
  if (hasLuckyStreak) return 0;
  const streak = Math.max(0, Math.floor(Number(consecutiveWinsBefore) || 0)) + 1;
  const table: Readonly<Record<number, { rewardBonus: number }>> = STREAK_BONUSES;
  const tiers = Object.keys(table).map(Number).sort((a, b) => b - a);
  for (const tier of tiers) if (streak >= tier) return Number(table[tier].rewardBonus) || 0;
  return 0;
}

/** A rival challenge payout with the streak share applied (whole dollars, never below the payout it was given). */
export function v100RivalRewardWithStreak(reward: number, share: number): number {
  const base = Math.max(0, Math.floor(Number(reward) || 0));
  return share > 0 ? Math.max(base, Math.floor(base * (1 + share))) : base;
}

// ---- F2: a world that moves -------------------------------------------------------------------------------------------
/**
 * The round the round-timed systems read (World Reaction, diplomacy, Living Regions, Regional Factions, guided
 * learning, the after-action chain). Team mode and every match started before V10.0: gameState.roundNumber, exactly
 * as before. A V10.0 one-on-one match: the day (roundNumber never advances there).
 */
export function v100EffectiveRound(gameState: unknown): number {
  const gs = gameState && typeof gameState === 'object' ? gameState as { roundNumber?: unknown; day?: unknown; selectedMode?: unknown } : {};
  const round = Math.max(1, Math.floor(Number(gs.roundNumber) || 1));
  if (!isV100Match(gameState)) return round;
  const mode = typeof gs.selectedMode === 'string' ? gs.selectedMode : null;
  if (isTeamModeSelection(mode)) return round;
  const day = Math.max(1, Math.floor(Number(gs.day) || 1));
  return Math.max(round, day);
}

// ---- F3: a first match that teaches -----------------------------------------------------------------------------------
export type V100FirstRunStep =
  | { kind: 'none' }
  | { kind: 'celebrate' }
  | { kind: 'unlock'; concept: FirstRunConcept }
  | { kind: 'finish'; outcome: FirstRunOutcome };

/** True once every concept of the unlock order is on screen. */
export function v100FirstRunAllUnlocked(state: FirstRunState): boolean {
  return FIRST_RUN_UNLOCK_ORDER.every(c => state.unlocked.includes(c));
}

/**
 * What the guided first match does next in a V10.0 match. An early goal is celebrated once (state.outcome becomes
 * 'goal_met' while the tour stays active) and the tour goes on unlocking one concept a day; it finishes when every
 * concept is on screen. A missed deadline (no goal by day 8) finishes it as before.
 */
export function v100FirstRunStep(state: FirstRunState | null, signals: FirstRunSignals): V100FirstRunStep {
  if (!state || !state.active) return { kind: 'none' };
  const celebrated = state.outcome === 'goal_met';
  const allUnlocked = v100FirstRunAllUnlocked(state);
  if (celebrated) {
    if (allUnlocked) return { kind: 'finish', outcome: 'goal_met' };
  } else {
    const goal = evaluateFirstRunGoal(state, signals);
    if (goal === 'deadline') return { kind: 'finish', outcome: 'deadline' };
    if (goal === 'goal_met') return allUnlocked ? { kind: 'finish', outcome: 'goal_met' } : { kind: 'celebrate' };
  }
  const next = nextFirstRunUnlock(state, signals);
  return next ? { kind: 'unlock', concept: next } : { kind: 'none' };
}

/** The first-run state with the goal recorded as met while the tour carries on (applied through the 'init' patch). */
export function v100CelebrateFirstRunGoal(state: FirstRunState): FirstRunState {
  return { ...state, outcome: 'goal_met' };
}

/**
 * Whether the guided first match still keeps Autosave & Resume from writing a copy. It did for the whole tour because
 * the tour restarted by itself at every launch; once the goal is met the first run is recorded as completed (so it no
 * longer restarts) and the match can be resumed like any other.
 */
export function v100FirstRunBlocksRecovery(state: FirstRunState | null | undefined): boolean {
  return Boolean(state && state.active) && state!.outcome !== 'goal_met';
}

/** The notice raised when the goal is met before the tour is over. */
export function v100FirstRunGoalMetNotice(day: number, nextLabel: string | null): string {
  const next = nextLabel ? ` (next: ${nextLabel})` : '';
  return `🎓 Goal met on day ${Math.max(1, Math.floor(Number(day) || 1))} — well played! The tour carries on with one new tool a day${next}. "Skip tutorial" opens everything now.`;
}

/** The tutorial panel's second line once the goal is met while the tour carries on (null before the goal is met). */
export function v100FirstRunGoalMetLine(state: FirstRunState | null, nextLabel: string | null): string | null {
  if (!state || !state.active || state.outcome !== 'goal_met') return null;
  return nextLabel ? `✓ Goal met — the tour carries on: one new tool a day (next: ${nextLabel}).` : '✓ Goal met — every tool is on screen; the tour ends with this day.';
}

/** The tutorial panel's view: buildFirstRunView plus the goal-met line (only ever set in a V10.0 match, where the tour can outlive the goal). */
export function v100FirstRunPanelView(state: FirstRunState, signals: FirstRunSignals, availability?: Partial<Record<FirstRunConcept, boolean>> | null, matchDays?: number | null): FirstRunView {
  const view: FirstRunView = { ...buildFirstRunView(state, signals, availability), matchDays: typeof matchDays === 'number' && matchDays > 0 ? matchDays : null }; // V10.1 (SECTION 20BE): the real match length rides along
  const line = v100FirstRunGoalMetLine(state, view.nextLabel);
  return line ? { ...view, goalMetLine: line } : view;
}

// ---- F4: screens that tell the truth ----------------------------------------------------------------------------------
/**
 * The teaching card after a challenge's confirmation was closed WITHOUT taking it: a card about that challenge goes
 * (it said "What you did" about a move that was never made); any other card stays.
 */
export function v100TeachingAfterCancel<T extends { whatHappened?: unknown }>(teaching: T | null | undefined, cancelledChallengeName: string | null | undefined): T | null {
  if (!teaching) return null;
  if (!cancelledChallengeName) return teaching;
  return v99TeachingChallengeName(teaching.whatHappened) === cancelledChallengeName ? null : teaching;
}

/** The challenge a closed confirmation was about, when it was a challenge's "Risky Challenge" question. */
export function v100ConfirmationChallengeName(dialog: { type?: unknown; data?: unknown } | null | undefined): string | null {
  if (!dialog || dialog.type !== 'challenge' || !dialog.data || typeof dialog.data !== 'object') return null;
  const challenge = (dialog.data as { challenge?: unknown }).challenge;
  const name = challenge && typeof challenge === 'object' ? (challenge as { name?: unknown }).name : null;
  return typeof name === 'string' && name ? name : null;
}

/**
 * "Why is <goal> my focus?" (the Current Focus card's own Why?) and "why is that my goal / what is my objective" ask
 * about the current objective. The question router read "why … my … money" as a cash diagnosis and answered "Why
 * your cash is tight" whenever the goal mentioned money.
 */
export function v100IsFocusQuestion(normalized: unknown): boolean {
  const q = String(normalized || '').toLowerCase().trim().replace(/[?.!\s]+$/, '');
  // "What is my goal?" / "Explain my current objective" — the question is the objective itself.
  if (/^(what('s| is) my|explain my) (current )?(focus|goal|objective)$/.test(q)) return true;
  // "Why is <something> my focus/goal?" — but not a question that only mentions the goal ("why is the rival ahead of me on my goal").
  const m = /^why is (.{1,90}?) (?:still )?my (current )?(focus|goal|objective)$/.exec(q);
  if (!m) return false;
  return !/\b(rival|opponent|ahead|behind|losing|winning|beating|me|i)\b/.test(m[1]);
}

/** The game's name, as the main menu writes it. */
export const V100_GAME_NAME = 'Aussie Adventure';

/**
 * The guided-learning welcome card has done its job once the player has started playing — an action taken, or the
 * first day over. It stayed until clicked (seen on day 6), and while it was up every other guided hint was held back.
 */
export function v100WelcomeCardDone(input: { welcome: unknown; day: unknown; actionsUsed: unknown }): boolean {
  if (input.welcome !== 'pending') return false;
  return (Math.floor(Number(input.day) || 1) > 1) || (Math.floor(Number(input.actionsUsed) || 0) > 0);
}

// ---- F5: the rival's moves stay in History ------------------------------------------------------------------------------
/**
 * Notifications the History keeps after their toast leaves although they are not "persistent": the rival's moves
 * ('ai' notices — challenge results, trips, sales, purchases). A persistent notice is already kept.
 */
export function v100KeepsInHistory(n: { type?: unknown; persistent?: unknown } | null | undefined): boolean {
  if (!n) return false;
  return n.persistent !== true && n.type === 'ai';
}

/**
 * The toast lifetime with F5 applied: a kept notice leaves the lane at the same moment, hidden instead of deleted.
 * Classic sticky toasts (the V9.8 presentation) keep V9.8's rule exactly: there a short-lived notice is deleted.
 */
export function v100ToastLifetime(n: V99ToastLike | null | undefined, dismissSeconds: number | null | undefined, classicSticky: boolean): V99ToastLifetime {
  const base = resolveToastLifetime(n, dismissSeconds, classicSticky);
  return !classicSticky && base.mode === 'delete' && v100KeepsInHistory(n) ? { mode: 'hide', seconds: base.seconds } : base;
}

/** What a toast's ✕ does with F5 applied: a kept notice is hidden (it stays in History), as a persistent one is. */
export function v100ToastDismissMode(n: V99ToastLike | null | undefined, classicSticky: boolean): 'delete' | 'hide' {
  const base = v99ToastDismissMode(n, classicSticky);
  return base === 'delete' && !classicSticky && v100KeepsInHistory(n) ? 'hide' : base;
}

/** Feedback that only describes the turn it was raised in ("No actions left · End your turn when you are ready"). */
export const V100_TURN_BOUND_FEEDBACK_KINDS: readonly string[] = ['ap_exhausted'];
/** The feedback queue once a new turn has begun: turn-bound items go (the same array comes back when none is queued). */
export function v100DropStaleTurnFeedback<T extends { kind?: unknown }>(queue: T[]): T[] {
  return queue.some(e => V100_TURN_BOUND_FEEDBACK_KINDS.includes(String(e.kind))) ? queue.filter(e => !V100_TURN_BOUND_FEEDBACK_KINDS.includes(String(e.kind))) : queue;
}

// ---- Save ladder rung ---------------------------------------------------------------------------------------------------
/**
 * Rung for saves stamped older than 10.0.0. V10.0 adds only optional fields (gameState.rulesVersion and
 * gameState.rivalRaces; missing = the match plays as it did) and two match rules that the save sanitizer fills from
 * the defaults (classicRivalV99, rivalRacesEnabled — both off). A save written before V10.0 cannot carry a rules
 * stamp or a Rival Races record, so this rung removes them if it finds them (a hand-edited or mixed file): an old
 * match never switches to V10.0 rules part-way. With nothing to remove the very same object comes back, changed: false.
 */
export function migrateSaveTo1000(data: SaveGameData): SaveMigrationStepResult {
  const gs = data && data.gameState && typeof data.gameState === 'object' ? data.gameState as unknown as Record<string, unknown> : null;
  if (!gs || (!Object.prototype.hasOwnProperty.call(gs, 'rulesVersion') && !Object.prototype.hasOwnProperty.call(gs, 'rivalRaces'))) return { data, changed: false };
  const rest: Record<string, unknown> = {};
  Object.keys(gs).forEach(key => { if (key !== 'rulesVersion' && key !== 'rivalRaces') rest[key] = gs[key]; });
  return { data: { ...data, gameState: rest as unknown as SaveGameData['gameState'] }, changed: true };
}

// ---- Settings ---------------------------------------------------------------------------------------------------------------
// Both are MATCH rules (V95_MATCH_SCOPED_SETTING_KEYS): a save carries them and a load restores them. Read with `=== true`.
//   rivalRacesEnabled  boolean, false   NEW feature (SECTION 20AZ): head-to-head races against the rival
//   classicRivalV99    boolean, false   true = the rival plays exactly as V9.9 did in a V10.0 match (F1 off)
export type V100BooleanSettingKey = 'rivalRacesEnabled' | 'classicRivalV99';
export const V100_SETTING_KEYS: readonly V100BooleanSettingKey[] = ['rivalRacesEnabled', 'classicRivalV99'];
export const V100_SETTINGS_HUB_SECTION_ID = 'gameplay.v100';
export const V100_SETTINGS_HUB_SECTION_TITLE = '✨ New in V10.0';

export interface V100ToggleRow { key: V100BooleanSettingKey; label: string; description: string }

/** The new feature. Off by default. */
export const V100_FEATURE_TOGGLE_ROWS: readonly V100ToggleRow[] = [
  { key: 'rivalRacesEnabled', label: 'Rival Races', description: 'Every few days a public race opens — first to win a challenge in a named state, take control of a region, set foot somewhere new, win a run of challenges or earn a sum. The winner takes the prize, and the rival races too. AI Opponent mode.' },
];

/** "Prefer the old way?" Off = the V10.0 rival; on = the rival exactly as V9.9 played it. */
export const V100_CLASSIC_TOGGLE_ROWS: readonly V100ToggleRow[] = [
  { key: 'classicRivalV99', label: 'Classic rival (V9.9)', description: 'On = the rival plays as it did in V9.9: it often picks one of its lesser moves at random, a mistake costs it a whole action, and it gets no win-streak bonus. Matches started before V10.0 always keep that rival.' },
];

/** True for the keys of the "New in V10.0" block (the Simple view's card may write exactly these). */
export function isV100SettingKeyName(key: unknown): boolean {
  return typeof key === 'string' && (V100_SETTING_KEYS as readonly string[]).includes(key);
}

/** What the hub body needs from the settings: the two keys, nothing else. GameSettingsState satisfies it. */
export type V100SettingsView = { readonly [K in V100BooleanSettingKey]?: boolean };

/** Body of the "✨ New in V10.0" settings section (hub and Simple view). Stateless; the caller writes through its tracked setter. */
export function V100SettingsHubBody({ settings, onToggle, onClassName, offClassName }: { settings: V100SettingsView; onToggle: (key: V100BooleanSettingKey) => void; onClassName: string; offClassName: string }): React.ReactElement {
  const toggleRow = (row: V100ToggleRow) => {
    const on = settings[row.key] === true;
    return (
      <div key={row.key} className="flex items-center justify-between gap-3" data-testid={`v100-setting-row-${row.key}`}>
        <div>
          <div className="font-semibold">{row.label}</div>
          <div className="text-sm opacity-75">{row.description}</div>
        </div>
        <button
          type="button"
          id={`v100-setting-${row.key}`}
          data-testid={`v100-setting-${row.key}`}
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
    <div className="space-y-4" data-testid="v100-settings">
      <div className="text-sm opacity-75">Rival Races is off until you switch it on. The rival plays better in every match started on V10.0; the classic switch below brings back the V9.9 rival.</div>
      {V100_FEATURE_TOGGLE_ROWS.map(toggleRow)}
      <div className="pt-3 border-t border-current border-opacity-10 space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wide opacity-75">Prefer the old way?</div>
        {V100_CLASSIC_TOGGLE_ROWS.map(toggleRow)}
      </div>
    </div>
  );
}

// ---- What's New ---------------------------------------------------------------------------------------------------------------
// V10.0: the current release's entry; it leads the "What's New" list (Settings → Interface, and the Simple view's card).
export const V100_CHANGELOG = [
  'V10.0 - A rival worth beating, a world that moves', // V10.1 (SECTION 20BA): written out — GAME_VERSION_LABEL now reads V10.1
  'The rival plays to win in matches started on V10.0: it makes its best move as often as the difficulty screen says, a slip is a weaker move instead of a wasted action, and it earns the win-streak bonus you do',
  'Living regions and stakeholders now change day by day in one-on-one matches started on V10.0 (AI Opponent, Grand Tour, Scenario, Single Player) - they stood still outside Team mode',
  'Opportunity windows show their real closing day, and AI diplomacy deals can expire again in one-on-one matches',
  'Your first match keeps teaching after an early win: one new tool a day instead of everything at once',
  'History keeps the rival\'s moves (its challenges, trips and sales) instead of only "turn begins" and "ended their turn"',
  'Honest screens: cancelling a risky challenge no longer leaves "What you did" behind, and the focus card\'s Why? answers the question you asked',
  'The welcome card uses the game\'s name and steps aside once you start playing, so the guided hints it was holding back can appear',
  'Small fixes: "How you win" names the day the match really ends, "No actions left" clears when your next turn starts, and key caps are hidden on phone screens',
  'New and off by default (Settings, New in V10.0): Rival Races - head-to-head races for a prize, each card says how to take part, and the rival races too',
  'Prefer the old rival? Classic rival (V9.9) brings it back; matches started before V10.0 keep it automatically',
];

/** "✨ New in V10.0" in the Simple settings view: the same switches as the hub's section and the release notes. */
export function V100SimpleNewCard({ settings, onChange, boxClassName }: { settings: V100SettingsView; onChange: (key: string, value: boolean | string | number) => void; boxClassName: string }) {
  return (
    <section className={`border rounded-xl p-3 space-y-3 ${boxClassName}`} aria-label="New in V10.0" data-testid="v100-simple-new" tabIndex={-1}>
      <h4 className="font-semibold text-sm">{V100_SETTINGS_HUB_SECTION_TITLE}</h4>
      <V100SettingsHubBody settings={settings} onToggle={key => onChange(key, settings[key] !== true)} onClassName="bg-emerald-600 text-white" offClassName="bg-slate-500/30" />
      <details className="text-xs" data-testid="v100-simple-whats-new">
        <summary className="cursor-pointer font-semibold">What's new in V10.0</summary>{/* V10.1 (SECTION 20BA): written out — GAME_VERSION_LABEL now reads V10.1 */}
        <ul className="list-disc pl-5 mt-1 space-y-0.5 opacity-90">{V100_CHANGELOG.slice(1).map(line => <li key={line}>{line}</li>)}</ul>
      </details>
    </section>
  );
}

