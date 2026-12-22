// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type ExperienceLayer, type PlayerControlState } from '../screens/play-experience';
import { v99ReadJson, type V99StorageLike, v99WriteJson } from '../data/foundations-v99';
// </imports>
// ============================================================================
// SECTION 20BE: V10.1 FIRST RUN & SAVE SAFETY — A FIRST MINUTE THAT TEACHES, A MATCH THAT IS NOT LOST SILENTLY
// ============================================================================
// <<V101-SLOT FIRST begin>>
// Work package FIRST (SECTION 20BE): a first minute that teaches, a match that is not lost silently.
//
// What a V10.1 review of the first run found, and what this section holds. Every fix here is TEXT, GATING or a question
// asked before something is replaced — none changes how a match plays — so they apply to every match, whatever its rules
// stamp (no isV101Match gate; a V10.0 or older match plays move for move as before). The in-place edits are marked
// `// V10.1 (SECTION 20BE): …`; the pure, testable parts live here.
//
//  1  Save safety. Autosave & Resume and the leave-site warning stay OFF by default. One Guided Learning lesson ("save_safety",
//     SECTION 20N's table) appears once, from day 3 of a real match, while Autosave is off and the guided first match is not
//     running; its primary button turns Autosave & Resume on through the Settings' own setter, "Not now" / "Don't ask again"
//     are kept in this browser (aussie.v101.safetyNudge). Starting a match, a scenario or loading a file while Autosave is on
//     and a readable autosaved match is stored now asks first (it used to delete that match 300 ms later). The Replay Studio
//     card says why it is empty and opens the Record Replays setting.
//  2  The first minute. While the guided first match is active the PLAY | INTELLIGENCE | LAB tab bar is not drawn (one tab is
//     not a tab bar), the page is on PLAY whatever was saved, and the Co-Pilot bar is the one-line "You're playing" chip.
//     The tour step is the one voice: the tip card, the content card and the welcome / unlock toasts wait while it speaks. The
//     tutorial's goal and the match's length are said once ("Reach $2,000 cash ... your warm-up · the match itself runs to
//     day 29"); the coach's "Skip the tour" is "Hide these tips" (it hides four tips; "Skip tutorial" ends the tutorial). The core
//     loop is said where the player is (Travel line, Travel window, the travel lesson); copy that was wrong is fixed.
//  3  Menu and Help. Every mode button says what it is (AI Opponent: "Start here"; Medium: "Good first choice"); Scenario cards
//     open with Enter / Space; Help opens with a five-line "How to play" and keeps the shortcuts below it; a blank or padded
//     name becomes "Player" everywhere.
// Deferred (see the report): persistence-learning-prefs-not-kept (profile allowlist, save scopes and a dozen pinned tests; the
// lesson keeps its own flag), firstrun-launch-gate-fragile, firstrun-tour-stalls-on-disabled-tools (V10.0 tour pacing).
// Suite v101fr (runV101FirstRunSelfTests).
// ============================================================================

// ---- Names ---------------------------------------------------------------------------------------------------------------
/** The longest name the menu's field takes. */
export const V101_PLAYER_NAME_MAX = 32;

/** A player name for the match: control characters and runs of spaces become one space, padding goes, 32 characters at most, "Player" when nothing is left. */
export function v101NormalizePlayerName(raw: unknown): string {
  const text = typeof raw === 'string' ? raw : typeof raw === 'number' && Number.isFinite(raw) ? String(raw) : '';
  const clean = text.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, V101_PLAYER_NAME_MAX).trim();
  return clean || 'Player';
}

// ---- Small honest lines -----------------------------------------------------------------------------------------------------
/** Under the Travel window's title: the core loop, said where the player chooses where to go. */
export const V101_TRAVEL_LOOP_LINE = 'Each arrival collects one local resource - sell it for cash.';
/** In the Region Control card while the guided first run hides the deposit controls (it used to tell the player to stake money). */
export const V101_REGION_CONTROL_FIRST_RUN_LINE = 'Deposits open up when the tutorial ends.';

/** The header's action count, said as what it is: "3 actions" → "3 actions left today". "Unlimited actions" and anything else stays. */
export function v101ApHeaderText(label: string): string {
  const m = /^(\d+) actions?$/.exec(String(label || ''));
  if (!m) return String(label || '');
  const n = Number(m[1]);
  return `${n} action${n === 1 ? '' : 's'} left today`;
}

/** The special-ability chip's tooltip: what the ability does and how many uses are left (the reason it is disabled, when it is, follows). */
export function v101AbilityChipTitle(ability: { name?: unknown; description?: unknown } | null | undefined, usesLeft: number, disabledReason?: string | null): string {
  const name = typeof ability?.name === 'string' && ability.name ? ability.name : 'Special ability';
  const what = typeof ability?.description === 'string' ? ability.description.trim().replace(/\.$/, '') : '';
  const uses = Math.max(0, Math.floor(Number(usesLeft) || 0));
  const head = `${name}${what ? `: ${what}` : ''}. ${uses} use${uses === 1 ? '' : 's'} left today.`;
  return disabledReason ? `${head} (${disabledReason})` : head;
}

// ---- The first minute: chrome and voices -------------------------------------------------------------------------------------------
/** What the page chrome shows while the guided first match is active (and what it shows otherwise: everything, as before). */
export interface V101FirstRunChrome { active: boolean; showLayerNav: boolean; compactControl: boolean; forcedLayer: ExperienceLayer | null }

export function v101FirstRunChrome(firstRun: { active?: boolean } | null | undefined): V101FirstRunChrome {
  const active = firstRun?.active === true;
  return { active, showLayerNav: !active, compactControl: active, forcedLayer: active ? 'play' : null };
}

/** The layer the page shows: PLAY while the guided first match is active (a saved or earlier INTELLIGENCE / LAB choice is put back to PLAY by the page; see v101RouteLayerRequest), else the chosen one. */
export function v101EffectiveExperienceLayer(layer: ExperienceLayer, firstRun: { active?: boolean } | null | undefined): ExperienceLayer {
  return v101FirstRunChrome(firstRun).forcedLayer ?? layer;
}

/**
 * Where a request for another layer goes. Outside the guided first match it goes where it asked. Inside it there are no tabs, so the page stays on PLAY and
 * an answer (an Ask button, a "why did this change") is shown inline on PLAY instead (inline = true): the click is never answered with nothing.
 */
export function v101RouteLayerRequest(requested: ExperienceLayer, firstRun: { active?: boolean } | null | undefined): { layer: ExperienceLayer; inline: boolean } {
  const forced = v101FirstRunChrome(firstRun).forcedLayer;
  return forced && requested !== forced ? { layer: forced, inline: true } : { layer: requested, inline: false };
}

/** The toast for a request to open a tab that is hidden during the guided first match (an "Open"/"View plan" button; a question is answered inline instead). */
export const V101_LAYER_HELD_LINE = 'That view opens when the tutorial ends. Use "Skip tutorial" to open it now.';

/** The inline answer shown on PLAY during the guided first match: the newest answer in the feed, unless the player closed it; null outside the first run. */
export function v101FirstRunInlineAnswer<T extends { id: string }>(firstRun: { active?: boolean } | null | undefined, feed: readonly T[] | null | undefined, closedId: string | null, busy: boolean): { answer: T | null; busy: boolean } | null {
  if (!v101FirstRunChrome(firstRun).active) return null;
  const newest = Array.isArray(feed) && feed.length > 0 ? feed[feed.length - 1] : null;
  const answer = newest && newest.id !== closedId ? newest : null;
  return answer || busy ? { answer, busy: busy === true } : null;
}

/** The small frame around the inline answer (hook-free; the answer card itself is passed in as children). */
export function V101FirstRunAnswer({ theme, busy, onClose, children }: { theme: { card: string; buttonSecondary: string }; busy: boolean; onClose: () => void; children?: React.ReactNode }): React.ReactElement {
  return (
    <aside role="region" aria-label="Your answer" aria-live="polite" className={`rounded-lg border-2 border-sky-500/60 ${theme.card} px-3 py-2 text-sm space-y-2`} data-testid="v101-first-run-answer">
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold">💬 Your answer</span>
        {children ? <button type="button" className={`${theme.buttonSecondary} px-2 py-0.5 rounded text-xs`} data-testid="v101-first-run-answer-close" onClick={onClose}>Close</button> : null}
      </div>
      {busy && <div className="text-xs opacity-80" data-testid="v101-first-run-answer-busy">Working it out…</div>}
      {children}
    </aside>
  );
}

/** True when the control bar may shrink to the "You're playing" chip: control is plainly the player's (manual, no Co-Pilot waiting or holding anything). */
export function v101ControlBarIsCompact(control: Pick<PlayerControlState, 'mode' | 'owner' | 'phase' | 'copilotHoldsControl' | 'canResume'>): boolean {
  return control.mode === 'manual' && control.owner === 'human' && control.phase === 'manual' && !control.copilotHoldsControl && !control.canResume;
}

/** Which hints wait while a tour step is on screen in the guided first match: one voice at a time (the tour step wins). */
export interface V101FirstRunVoices { oneVoice: boolean; holdTip: boolean; holdContent: boolean; holdToasts: boolean }

export function v101FirstRunVoices(firstRun: { active?: boolean } | null | undefined, tourStepShown: boolean): V101FirstRunVoices {
  const oneVoice = firstRun?.active === true && tourStepShown === true;
  return { oneVoice, holdTip: oneVoice, holdContent: oneVoice, holdToasts: oneVoice };
}

/** The welcome and "unlocked" announcements of the guided first run (the two kinds of toast the tour step speaks over). */
export function v101IsFirstRunAnnouncement(n: { message?: unknown } | null | undefined): boolean {
  return typeof n?.message === 'string' && /^(🎓|🆕)/.test(n.message);
}

// ---- Menu: what each mode is --------------------------------------------------------------------------------------------------------
export type V101MenuMode = 'single' | 'ai' | 'grand_tour' | 'team_human_ai_vs_ai_ai' | 'team_ai_vs_ai' | 'scenario';
/** One plain line per main-menu mode, and the one a newcomer should start with. */
export const V101_MODE_BLURBS: Readonly<Record<V101MenuMode, { hint: string; startHere: boolean }>> = {
  single: { hint: 'Play alone with no rival and chase your own best score. Starts at once.', startHere: false },
  ai: { hint: 'You against one AI rival. You pick how strong it is next - Medium is a good first choice.', startHere: true },
  grand_tour: { hint: 'Race one AI rival to collect a passport stamp from every state.', startHere: false },
  team_human_ai_vs_ai_ai: { hint: 'You and an AI ally against two AI rivals.', startHere: false },
  team_ai_vs_ai: { hint: 'Watch two AI teams play each other. You do not play.', startHere: false },
  scenario: { hint: 'A preset challenge with set objectives and a fixed seed.', startHere: false }
};
/** The rival strength the menu tags for a first match. */
export const V101_FIRST_MATCH_DIFFICULTY = 'medium';
export const V101_GOOD_FIRST_CHOICE_LABEL = 'Good first choice';

/** The line under a mode button (and its "Start here" tag). Hook-free. */
export function V101ModeBlurb({ mode }: { mode: V101MenuMode }): React.ReactElement {
  const blurb = V101_MODE_BLURBS[mode];
  return (
    <span className="block text-xs font-normal opacity-90 mt-1" data-testid={`mode-blurb-${mode}`}>
      {blurb.startHere && <span className="mr-2 px-2 py-0.5 rounded-full bg-white/25 font-bold uppercase tracking-wide" data-testid="v101-start-here">Start here</span>}
      {blurb.hint}
    </span>
  );
}

/** One line about the chosen character: what the card's bare ability name means, and its perk. */
export function v101CharacterLine(c: { name?: unknown; description?: unknown; perk?: unknown } | null | undefined): string {
  const part = (v: unknown) => (typeof v === 'string' ? v.trim().replace(/\.$/, '') : '');
  const bits = [part(c?.description), part(c?.perk)].filter(Boolean);
  return bits.length ? `${typeof c?.name === 'string' ? c.name : 'Your character'}: ${bits.join('. ')}.` : '';
}

/** True when a key press on a scenario card should launch it: Enter or Space, pressed on the card itself (not on a button inside it). */
export function v101IsCardActivation(key: string, targetIsCard: boolean): boolean {
  return targetIsCard && (key === 'Enter' || key === ' ' || key === 'Spacebar');
}

// ---- Help: how to play ----------------------------------------------------------------------------------------------------------------------
const V101_WIN_PHRASE: Readonly<Record<string, string>> = { money: 'the most cash', netWorth: 'the highest net worth', regions: 'the most regions', challenges: 'the most challenge points' };

/** The five lines at the top of Help. `winCondition` and `actionsPerDay` (null = no daily limit) come from the match's settings. */
export function v101HowToPlayLines(o: { winCondition?: unknown; actionsPerDay?: number | null; autosaveOn?: boolean }): string[] {
  const goal = V101_WIN_PHRASE[String(o.winCondition)] || V101_WIN_PHRASE.money;
  const perDay = typeof o.actionsPerDay === 'number' && o.actionsPerDay > 0 ? Math.floor(o.actionsPerDay) : null;
  return [
    'Travel collects one local resource when you arrive; Sell turns the resources you carry into cash.',
    'Challenges are wagers: win and you earn a multiple of your bet, lose and you lose it.',
    perDay !== null
      ? `Each day you get ${perDay} action${perDay === 1 ? '' : 's'} (the header shows what is left). When they are spent, press End Turn: they refresh next day.`
      : 'This match has no daily action limit. Press End Turn when you are done for the day.',
    `How you win: when the last day ends, the winner is whoever has ${goal}. The standing in the header shows who is ahead.`,
    o.autosaveOn === true
      ? 'Saving: Save / Load (on the PLAY screen) downloads a file. Autosave & Resume is on, so a copy is also kept in this browser.'
      : 'Saving: matches are not saved automatically. Save / Load (on the PLAY screen) downloads a file; turn on Autosave & Resume in Settings to keep a copy in this browser.'
  ];
}

/** The "How to play" section of the Help window (hook-free). */
export function V101HowToPlay({ lines, onOpenRules, themeBorder }: { lines: readonly string[]; onOpenRules?: () => void; themeBorder?: string }): React.ReactElement {
  return (
    <section className={`mb-5 rounded-lg border ${themeBorder || ''} p-3`} aria-labelledby="v101-how-to-play-h" data-testid="v101-how-to-play">
      <h4 id="v101-how-to-play-h" className="font-bold text-sm uppercase tracking-wide opacity-75 mb-2">How to play</h4>
      <ol className="list-decimal pl-5 space-y-1 text-sm">{lines.map(line => <li key={line}>{line}</li>)}</ol>
      {onOpenRules && <button type="button" onClick={onOpenRules} className="underline text-sm mt-2" data-testid="v101-open-rules">Open the full rules</button>}
    </section>
  );
}

// ---- Replay Studio: the empty card ----------------------------------------------------------------------------------------------------------
export const V101_REPLAY_OFF_NOTE = 'Record Replays is off, so no match is being recorded and there is nothing to watch yet. Turn it on in Settings, then play a match; or import a replay file.';

/** The Save / Load dialog's Replay Studio card needs a way to the Record Replays setting: it is off and there is nothing to open. */
export function v101ReplayStudioNeedsSetting(o: { recordingOn: boolean; hasRecording: boolean; hasLoadedReplay: boolean }): boolean {
  return !o.recordingOn && !o.hasRecording && !o.hasLoadedReplay;
}

// ---- Starting a match over an autosaved one --------------------------------------------------------------------------------------------------
export interface V101ReplaceGuard { needed: boolean; day: number | null; dayLabel: string; title: string; message: string; confirmText: string }

/** Whether starting a match (or loading a file) would replace a readable autosaved one, and the words to ask it in. `card` is the menu's Resume card (null when none is stored). */
export function v101ReplaceAutosaveGuard(input: { autosaveOn: boolean; card: { usable: boolean; headline?: string } | null | undefined }): V101ReplaceGuard {
  const needed = input.autosaveOn === true && input.card?.usable === true;
  const m = /^Day (\d+)/.exec(String(input.card?.headline || ''));
  const day = m ? Number(m[1]) : null;
  const dayLabel = day !== null ? `Day ${day}` : 'saved earlier';
  return {
    needed, day, dayLabel,
    title: 'Replace your autosaved match?',
    message: `This replaces your autosaved match (${dayLabel}) and it cannot be brought back. Cancel and choose "Resume match" to carry on with it instead.`,
    confirmText: 'Start new match'
  };
}

// ---- The "matches are not saved automatically" lesson -----------------------------------------------------------------------------------
export const V101_SAFETY_LESSON_ID = 'save_safety';
export const V101_SAFETY_STORAGE_KEY = 'aussie.v101.safetyNudge';
/** The lesson is first due on this day of a real match. */
export const V101_SAFETY_FIRST_DAY = 3;
/** After "Not now" the lesson comes back in a later visit this many times at most (it never comes back in the same match). */
export const V101_SAFETY_MAX_LATER = 2;
export const V101_SAFETY_NUDGE_COPY = {
  headline: 'Matches are not saved automatically',
  body: 'Turn on Autosave & Resume so a closed tab does not cost you this match.',
  enable: 'Turn on Autosave & Resume',
  notNow: 'Not now',
  never: "Don't ask again"
} as const;

export type V101SafetyStatus = 'none' | 'later' | 'never' | 'enabled';
export type V101SafetyAnswer = 'later' | 'never' | 'enabled';
export interface V101SafetyNudgeRecord { version: 1; status: V101SafetyStatus; later: number }

export function v101SanitizeSafetyNudge(raw: unknown): V101SafetyNudgeRecord {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
  const status: V101SafetyStatus = r.status === 'later' || r.status === 'never' || r.status === 'enabled' ? r.status : 'none';
  const later = typeof r.later === 'number' && Number.isFinite(r.later) ? Math.max(0, Math.min(99, Math.floor(r.later))) : 0;
  return { version: 1, status, later };
}
/** What this browser remembers about the lesson. Blocked or broken storage reads as "never asked". Never throws. */
export function v101ReadSafetyNudge(storage: V99StorageLike | null): V101SafetyNudgeRecord {
  return v101SanitizeSafetyNudge(v99ReadJson(storage, V101_SAFETY_STORAGE_KEY));
}
/** Remembers an answer. False when the browser would not store it (the answer then lasts until the page closes). Never throws. */
export function v101WriteSafetyNudge(storage: V99StorageLike | null, record: V101SafetyNudgeRecord): boolean {
  return v99WriteJson(storage, V101_SAFETY_STORAGE_KEY, v101SanitizeSafetyNudge(record));
}
export function v101NextSafetyRecord(record: V101SafetyNudgeRecord, answer: V101SafetyAnswer): V101SafetyNudgeRecord {
  const base = v101SanitizeSafetyNudge(record);
  if (answer === 'later') return { version: 1, status: 'later', later: Math.min(99, base.later + 1) };
  return { version: 1, status: answer, later: base.later };
}

/**
 * Whether the lesson is due: Autosave & Resume is off, it is day 3 or later, the guided first match is not running (it
 * holds autosave back and has a tour of its own), and this browser has not been told "don't ask again" or "turned on" —
 * after "Not now" it may come back in a later visit, twice at most.
 */
export function v101SafetyNudgeDue(i: { day: number; recoveryOn: boolean; firstRunBlocks: boolean; record: V101SafetyNudgeRecord }): boolean {
  if (i.recoveryOn || i.firstRunBlocks) return false;
  if (!(Number(i.day) >= V101_SAFETY_FIRST_DAY)) return false;
  const r = v101SanitizeSafetyNudge(i.record);
  return r.status === 'none' || (r.status === 'later' && r.later < V101_SAFETY_MAX_LATER);
}

/** The lesson's card: plain words and three buttons. Not modal, never traps focus. Hook-free. */
export function V101SafetyNudgeCard({ theme, onEnable, onNotNow, onNever }: { theme: { card: string; button: string; buttonSecondary: string }; onEnable: () => void; onNotNow: () => void; onNever: () => void }): React.ReactElement {
  return (
    <aside role="note" aria-label={`Guided learning: ${V101_SAFETY_NUDGE_COPY.headline}`} className={`rounded-lg border-2 border-sky-500/60 ${theme.card} px-3 py-2 text-sm mt-2`} data-testid="v101-safety-nudge" data-surface="card">
      <div className="flex items-start gap-2">
        <span aria-hidden="true">💾</span>
        <div className="flex-1 min-w-0">
          <div className="font-bold">{V101_SAFETY_NUDGE_COPY.headline}</div>
          <p className="text-xs opacity-90">{V101_SAFETY_NUDGE_COPY.body}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs">
            <button type="button" className={`${theme.button} text-white px-3 py-1 rounded font-semibold`} onClick={onEnable} data-testid="v101-safety-enable">{V101_SAFETY_NUDGE_COPY.enable}</button>
            <button type="button" className="underline opacity-80" onClick={onNotNow} data-testid="v101-safety-not-now">{V101_SAFETY_NUDGE_COPY.notNow}</button>
            <button type="button" className="underline opacity-60" onClick={onNever} data-testid="v101-safety-never">{V101_SAFETY_NUDGE_COPY.never}</button>
          </div>
        </div>
      </div>
    </aside>
  );
}

// ---- Self-tests (suite v101fr) ---------------------------------------------------------------------------------------------------------------------
// <<V101-SLOT FIRST end>>

