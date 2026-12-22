// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type SaveGameData } from '../saves/save-load-replay';
import { SIMPLE_SETTINGS_KEYS } from '../screens/first-run';
import { type SaveMigrationStepResult } from './foundations-v99';
import { isSimpleCompanionSettingKey } from '../rival/match-flow';
import { isV99SettingKeyName } from '../saves/session-safety';
import { isV100SettingKeyName, readRulesVersion, sanitizeRulesVersion, V100_RULES_VERSION } from './foundations-v100';
// </imports>
// ============================================================================
// SECTION 20BA: V10.1 FOUNDATIONS — VERSION, RULES STAMP, SWITCHES, SAVE RUNG, SUITE LIST
// ----------------------------------------------------------------------------
// What a V10.1 lead-developer review of V10.0 found and fixed; the findings are written up in V10.1_DIAGNOSIS.md. Every
// rule change is tied to the MATCH, never to the build: a match started on V10.1 carries gameState.rulesVersion =
// V101_RULES_VERSION (1010; V10.0 stamped 1000, a match older than that has no stamp). A match keeps the rules it started
// with, move for move, in saves and replays. isV101Match(gameState) is the one gate every V10.1 rule change reads, and
// the switch classicRulesV100 (match rule, default off) stamps a new match with the V10.0 rules instead.
// New features: Rival Recap (SECTION 20BC) and the fixed-rules Daily Challenge (SECTION 20BJ) are OFF by default;
// text size is the existing accessibilitySettings.textScaleMultiplier, now wired (SECTION 20BF), 100% by default.
// Work-package sections follow in order: 20BB economy & challenge balance, 20BC rival parity & recap, 20BD match rules &
// endings, 20BE first run & save safety, 20BF play screen & accessibility, 20BG settings truth, 20BH advice you can
// trust, 20BI world layer honesty, 20BJ content & daily, 20BK engine integrity. Suite v101fx (runV101FoundationsSelfTests).
// ============================================================================

// ---- The match's rules stamp ------------------------------------------------------------------------------------------
/** The rules a match started on V10.1 plays by. Recorded as gameState.rulesVersion when a match starts. */
export const V101_RULES_VERSION = 1010;

/** True for a match started on V10.1 or later (rules stamp 1010 or more). A V10.0 match (1000) and an older one are not. */
export function isV101Match(gameState: unknown): boolean {
  const version = readRulesVersion(gameState);
  return version !== null && version >= V101_RULES_VERSION;
}

/** The stamp a new match gets: V10.1's, or V10.0's when the player chose the classic rules. */
export function v101RulesVersionForNewMatch(settings: { classicRulesV100?: unknown } | null | undefined): number {
  return settings?.classicRulesV100 === true ? V100_RULES_VERSION : V101_RULES_VERSION;
}

// ---- Save ladder rung ---------------------------------------------------------------------------------------------------
/** Optional match-state keys the V10.1 work packages add to gameState. A save written before V10.1 cannot carry them. */
export const V101_ADDED_STATE_KEYS: readonly string[] = [
  // <<V101-KEYS ECON>>
  'purchasePressure',
  //
  // <<V101-KEYS RIVAL>>
  'rivalRecap', // V10.1 (SECTION 20BC): the last few rival turns for Rival Recap (optional; absent when the feature never ran)
  // <<V101-KEYS CONTENT>>
  'dailyChallenge', // V10.1 (SECTION 20BJ): the fixed-rules Daily the match was started as
  //
  // <<V101-KEYS ENGINE>>
  //
];

/**
 * Rung for saves stamped older than 10.1.0. V10.1 adds only optional fields (match-state keys listed in
 * V101_ADDED_STATE_KEYS) and three switches the save sanitizer fills from the defaults (all off). A save written
 * before V10.1 cannot carry a V10.1 rules stamp or V10.1 state, so this rung removes them if it finds them (a
 * hand-edited or mixed file) and clamps a stamp of 1010 or more back to 1000: an old match never switches to V10.1
 * rules part-way. With nothing to change the very same object comes back, changed: false.
 */
export function migrateSaveTo1010(data: SaveGameData): SaveMigrationStepResult {
  const gs = data && data.gameState && typeof data.gameState === 'object' ? data.gameState as unknown as Record<string, unknown> : null;
  if (!gs) return { data, changed: false };
  const stamp = sanitizeRulesVersion(gs.rulesVersion);
  const clampStamp = stamp !== null && stamp >= V101_RULES_VERSION;
  const strays = V101_ADDED_STATE_KEYS.filter(key => Object.prototype.hasOwnProperty.call(gs, key));
  if (!clampStamp && strays.length === 0) return { data, changed: false };
  const rest: Record<string, unknown> = {};
  Object.keys(gs).forEach(key => { if (!strays.includes(key)) rest[key] = gs[key]; });
  if (clampStamp) rest.rulesVersion = V100_RULES_VERSION;
  return { data: { ...data, gameState: rest as unknown as SaveGameData['gameState'] }, changed: true };
}

// ---- Settings ---------------------------------------------------------------------------------------------------------------
//   rivalRecapEnabled       boolean, false  NEW feature (SECTION 20BC), profile setting: a card after the rival's turn
//   dailyFixedRulesEnabled  boolean, false  NEW feature (SECTION 20BJ), match rule: the Daily Seed match on pinned rules
//   classicRulesV100        boolean, false  match rule: a new match is stamped with the V10.0 rules
export type V101BooleanSettingKey = 'rivalRecapEnabled' | 'dailyFixedRulesEnabled' | 'classicRulesV100';
export const V101_SETTING_KEYS: readonly V101BooleanSettingKey[] = ['rivalRecapEnabled', 'dailyFixedRulesEnabled', 'classicRulesV100'];
export const V101_SETTINGS_HUB_SECTION_ID = 'gameplay.v101';
export const V101_SETTINGS_HUB_SECTION_TITLE = '✨ New in V10.1';

export interface V101ToggleRow { key: V101BooleanSettingKey; label: string; description: string }

/** V10.1 (SECTION 20BA, final verification): the Daily card lives in the Match Journal's menu card, which is off by default; with the Daily on and the Journal off the switch showed nothing, so it says so. */
export const V101_DAILY_NEEDS_JOURNAL_NOTE = 'Daily Challenge is on, but the Match Journal & Daily Seed is off, so there is no Daily card on the menu yet. Turn on Match Journal & Daily Seed (Settings, Gameplay) to see it.';

/** The new features. Off by default. */
export const V101_FEATURE_TOGGLE_ROWS: readonly V101ToggleRow[] = [
  { key: 'rivalRecapEnabled', label: 'Rival Recap', description: "After the rival's turn a card lists what it did and why, in plain words, with the cash each move made or lost. Nothing about how the rival plays changes." },
  { key: 'dailyFixedRulesEnabled', label: 'Daily Challenge (fixed rules)', description: "Today's Daily Seed match always runs on the same character, length, win goal and rival, so \"best today\" compares like with like. Needs the Match Journal." },
];

/** "Prefer the old way?" Off = the V10.1 rules; on = a new match plays by the V10.0 rules. */
export const V101_CLASSIC_TOGGLE_ROWS: readonly V101ToggleRow[] = [
  { key: 'classicRulesV100', label: 'Classic rules (V10.0)', description: "On = a new match plays by the V10.0 rules: the Resource Market, challenge payouts, the rival's costs and mid-match rule changes work as they did in V10.0. Matches started before V10.1 always keep their rules, and a match in progress keeps the rules it started with whatever you set here." },
];

/** True for the keys of the "New in V10.1" block (the Simple view's card may write exactly these). */
export function isV101SettingKeyName(key: unknown): boolean {
  return typeof key === 'string' && (V101_SETTING_KEYS as readonly string[]).includes(key);
}

/** V10.1 (SECTION 20BG, final verification): the keys the Simple settings view may write. Its handler listed the V9.9 and V10.0 cards' keys but not the V10.1 card's, so the three "New in V10.1" switches in the Simple view did nothing when pressed. One list, used by the handler and the tests. */
export function isSimpleViewWritableKey(key: unknown): boolean {
  return typeof key === 'string' && (SIMPLE_SETTINGS_KEYS.includes(key) || isSimpleCompanionSettingKey(key) || isV99SettingKeyName(key) || isV100SettingKeyName(key) || isV101SettingKeyName(key));
}

/** What the hub body needs from the settings: the three keys, nothing else. GameSettingsState satisfies it. */
export type V101SettingsView = { readonly [K in V101BooleanSettingKey | 'matchJournalEnabled']?: boolean };

/** Body of the "✨ New in V10.1" settings section (hub and Simple view). Stateless; the caller writes through its tracked setter. */
export function V101SettingsHubBody({ settings, onToggle, onClassName, offClassName }: { settings: V101SettingsView; onToggle: (key: V101BooleanSettingKey) => void; onClassName: string; offClassName: string }): React.ReactElement {
  const toggleRow = (row: V101ToggleRow) => {
    const on = settings[row.key] === true;
    return (
      <div key={row.key} className="flex items-center justify-between gap-3" data-testid={`v101-setting-row-${row.key}`}>
        <div>
          <div className="font-semibold">{row.label}</div>
          <div className="text-sm opacity-75">{row.description}</div>
        </div>
        <button
          type="button"
          id={`v101-setting-${row.key}`}
          data-testid={`v101-setting-${row.key}`}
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
    <div className="space-y-4" data-testid="v101-settings">
      <div className="text-sm opacity-75">Rival Recap and the fixed-rules Daily are off until you switch them on. Matches started on V10.1 play by the V10.1 rules; the classic switch below brings back the V10.0 rules.</div>
      {V101_FEATURE_TOGGLE_ROWS.map(toggleRow)}
      {settings.dailyFixedRulesEnabled === true && settings.matchJournalEnabled !== true && (
        <div className="text-sm font-semibold" role="note" data-testid="v101-daily-needs-journal">{V101_DAILY_NEEDS_JOURNAL_NOTE}</div>
      )}
      <div className="pt-3 border-t border-current border-opacity-10 space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wide opacity-75">Prefer the old way?</div>
        {V101_CLASSIC_TOGGLE_ROWS.map(toggleRow)}
      </div>
    </div>
  );
}

// ---- What's New ---------------------------------------------------------------------------------------------------------------
// V10.1: the current release's entry; it leads the "What's New" list (Settings → Interface, and the Simple view's card).
export const V101_CHANGELOG = [
  'V10.1 - A fairer fight, a safer match', // V11.0 (SECTION 20BL): written out — GAME_VERSION_LABEL now reads V11.0
  'Money you can trust: buying from the Resource Market now costs about what the same goods sell for, so buying and reselling in one region no longer prints cash. Bulk buys nudge the price up a little. (New matches.)',
  'Challenges are a decision, not a free button: odds top out at 85%, the pay trims as the odds climb, and each challenge you take tires you a little. Every challenge card now shows the win, the loss and the average in dollars. (New matches.)',
  'A rival that is what its label says: it pays the same fares and picks from the same challenge board as you, and selling no longer costs it an action. Harder rivals now plan their journeys and rank challenges by what a win really pays, so Medium, Hard and Expert play stronger than before. Turn on Rival Recap to see what it did on its turn, and why.',
  'Match rules stay put: while a match runs, the Victory Goal, Game Length and Difficulty are locked and any change waits for your next match. Team bankruptcy tests the cash its warnings name (a loan no longer counts against you), sabotage lasts what it says, replays are finalised and a Single Player run ends with a graded RUN COMPLETE. (New matches.)',
  'A safer first hour: the menu says plainly how a save works, the tutorial answers the Ask chips right on the Play screen, and starting from a Journal seed or loading asks before it replaces your autosaved match.',
  'The world tells the truth: infrastructure, contracts and faction advice only appear when those systems are switched on and are refused when they are off. Fund now lets you choose an amount instead of spending all your cash, faction rewards say what they really do, and the clock says day where the screen says Day.',
  'Advice you can trust: Ask the Game AI answers the question you asked from your real match, the Play card names one best move, and the Strategy Planner plans real actions (and no longer suggests gathering that does nothing).',
  'More to play for: with External Territories switched on, Lord Howe, Antarctica and the other territories have their own challenges; objectives can be completed, every challenge counts in Most challenge points, story choices keep their consequences, and the optional Daily Challenge (it needs the Match Journal) fixes the rules so scores compare from day to day.',
  'Easier to use: the Strategy Planner window opens and closes properly, the More menu stays on screen, keyboard shortcuts follow their buttons, Escape works from any field, the main windows are real dialogs, Light theme is readable, text size has A- and A+, and a plain banner appears if the game styles fail to load.',
  'Settings that do what they say: presets are always visible, Start Collapsed and Remember work, the Co-Pilot turn limit follows your actions per day, and applying a preset shows what will change and keeps your personal preferences.',
  'Under the hood: replays and the in-game self-test buttons no longer disturb a live match, a calm recovery banner offers a backup copy if something unexpected breaks, and watching AI vs AI no longer runs the player advisor.',
  'Want the old balance? Settings > New in V10.1 > Classic rules (V10.0) starts new matches by the V10.0 rules. Older saves always keep the rules they were started with.',
];

/** "✨ New in V10.1" in the Simple settings view: the same switches as the hub's section and the release notes. */
export function V101SimpleNewCard({ settings, onChange, boxClassName }: { settings: V101SettingsView; onChange: (key: string, value: boolean | string | number) => void; boxClassName: string }) {
  return (
    <section className={`border rounded-xl p-3 space-y-3 ${boxClassName}`} aria-label="New in V10.1" data-testid="v101-simple-new" tabIndex={-1}>
      <h4 className="font-semibold text-sm">{V101_SETTINGS_HUB_SECTION_TITLE}</h4>
      <V101SettingsHubBody settings={settings} onToggle={key => onChange(key, settings[key] !== true)} onClassName="bg-emerald-600 text-white" offClassName="bg-slate-500/30" />
      <details className="text-xs" data-testid="v101-simple-whats-new">
        <summary className="cursor-pointer font-semibold">What's new in V10.1</summary>{/* V11.0 (SECTION 20BL): written out — GAME_VERSION_LABEL now reads V11.0 */}
        <ul className="list-disc pl-5 mt-1 space-y-0.5 opacity-90">{V101_CHANGELOG.slice(1).map(line => <li key={line}>{line}</li>)}</ul>
      </details>
    </section>
  );
}

// ---- Self-tests (v101fx: SECTION 20BA; the other ten suites live in their own sections) -----------------------------------------

// ---- Real saves from older builds (fixtures for the "final save check" tests, v101fx_12 to v101fx_19) ---------------------------------
// V10.1 (SECTION 20BA): each was written by a real build of the game (V9.7, V9.8, V10.0 files), after a scripted match played through that build's

