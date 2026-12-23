// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { LOAN_AMOUNT, LOAN_INTEREST_RATE } from '../data/regions-challenges-goods';
import { type GameSettingsState } from '../saves/save-load-replay';
import { type ContextualActionCandidate, type ContextualActionSet } from './play-experience';
import { v99FirstRunConceptAvailable, v99FirstRunSwitchedOffNote, v99StripLeadingLabel } from '../advice/trustworthy-advice';
import { V99RivalActionsRow } from '../rival/match-flow';
import { V99SimpleNewCard, V99SimpleNewJump } from '../saves/session-safety';
import { v99SimpleSettingsClasses } from './play-screen-v99';
import { V100SimpleNewCard } from '../data/foundations-v100';
import { V101SimpleNewCard } from '../data/foundations-v101';
import { v101LiveRuleLockReason, v101RuleLockHint } from '../rules/match-rules-and-endings';
import { v101CoPilotSimpleLine, v101SimpleModeChip } from './settings-truth';
// </imports>
// ============================================================================
// SECTION 20AN: V9.6 GUIDED FIRST RUN — THE FIRST TEN MINUTES
// ----------------------------------------------------------------------------
// First launch (no first-run record in this browser, guidedFirstRunEnabled on) skips the menu and starts a guided
// match: the Tourist, starting in NSW, against an Easy rival, with V9.2 Guided Learning's basics flow running and
// one goal — "Earn $2,000 and complete 3 challenges by day 7". Only travel, challenges and selling are on screen;
// trade → crafting → shop → loans → sabotage → AI diplomacy → teams unlock as they become relevant (each by a set
// day at the latest), never more than one new concept per turn, each with a one-line explanation. A big
// "Skip tutorial" button opens the full game at once. Finishing (goal met, or day 7 passed) or skipping writes the
// first-run record and switches guidedFirstRunEnabled off; switching it off in Settings disables it permanently.
// Saves are downloaded files here, so "no save" reads as "no save ever loaded in this browser" — loading one
// writes a 'returning' record.
// Settings: a Simple view of 22 everyday settings is the first page of Settings; "Show all settings" opens the
// full hub (Game Experience and Advanced views are unchanged).
// ============================================================================

export type FirstRunConcept = 'travel' | 'challenge' | 'sell' | 'trade' | 'crafting' | 'shop' | 'loans' | 'sabotage' | 'diplomacy' | 'teams';
export type FirstRunOutcome = 'goal_met' | 'deadline' | 'skipped';
export interface FirstRunState {
  version: 1;
  active: boolean;
  unlocked: FirstRunConcept[];
  unlockLog: Array<{ concept: FirstRunConcept; day: number }>;
  lastUnlockDay: number | null;
  startChallenges: number;
  outcome: FirstRunOutcome | null;
  finishedDay: number | null;
}
export interface FirstRunSignals { day: number; money: number; inventoryCount: number; challengesWon: number; rivalAhead: boolean; diplomacyOffer: boolean; inShopRegion: boolean }

export const FIRST_RUN_START_CONCEPTS: readonly FirstRunConcept[] = ['travel', 'challenge', 'sell'];
export const FIRST_RUN_UNLOCK_ORDER: readonly FirstRunConcept[] = ['trade', 'crafting', 'shop', 'loans', 'sabotage', 'diplomacy', 'teams'];
export const FIRST_RUN_ALL_CONCEPTS: readonly FirstRunConcept[] = [...FIRST_RUN_START_CONCEPTS, ...FIRST_RUN_UNLOCK_ORDER];
// V10.1 (SECTION 20BE): the goal is met by HOLDING $2,000 cash (money >= 2000, from a $1,000 start), not by earning $2,000: the words now say so.
export const FIRST_RUN_GOAL = { money: 2000, challenges: 3, byDay: 7, text: 'Reach $2,000 cash and win 3 challenges by day 7' } as const;
export const FIRST_RUN_CHARACTER_NAME = 'Tourist';
export const FIRST_RUN_START_REGION = 'NSW';
export const FIRST_RUN_DIFFICULTY = 'easy';
export const FIRST_RUN_LABELS: Readonly<Record<FirstRunConcept, string>> = {
  travel: 'Travel', challenge: 'Challenges', sell: 'Sell', trade: 'Trade', crafting: 'Crafting', shop: 'Shop', loans: 'Loans', sabotage: 'Sabotage', diplomacy: 'AI diplomacy', teams: 'Teams'
};
export const FIRST_RUN_EXPLANATIONS: Readonly<Record<FirstRunConcept, string>> = {
  // V10.1 (SECTION 20BE): the core loop, said where the player is: arriving collects one local resource, Sell turns it into cash (<= 140 characters, no newline).
  travel: 'Travel moves you to another state or territory (neighbours are cheapest). Each arrival collects one local resource to sell.',
  challenge: 'Challenges are wagers: win and you earn a multiple of your bet, lose and you lose it.',
  sell: 'Sell turns the resources you collect into cash at today’s prices.',
  trade: 'Trade: buy resources where they are cheap and sell where they are dear — the Resource Market shows today’s prices.',
  crafting: 'Crafting: the Workshop combines raw resources into goods worth more than their parts.',
  shop: 'Shop: equipment gives lasting bonuses to travel, challenges and experience (NSW and VIC have shops).',
  loans: `Loans: borrow $${LOAN_AMOUNT} now at ${Math.round(LOAN_INTEREST_RATE * 100)}% interest a day ($${Math.floor(LOAN_AMOUNT * LOAN_INTEREST_RATE)} a day) — repay quickly.`, // V10.1 (SECTION 20BE): the real rate
  sabotage: 'Sabotage costs cash and slows your rival down for a day or two; with regional standing on, it can fail.',
  diplomacy: 'AI diplomacy: your rival may offer deals — read every term before you answer.',
  teams: 'Teams: in Team mode you play beside an AI ally against a rival squad (open More → Leave match, then pick a Team mode).' // V10.1 (SECTION 20BE): there is no "New Game" button
};
/** When each locked concept becomes relevant — and the day it unlocks regardless, so the tour always finishes. */
const FIRST_RUN_RELEVANCE: Readonly<Record<FirstRunConcept, { when: (s: FirstRunSignals) => boolean; byDay: number }>> = {
  travel: { when: () => true, byDay: 1 }, challenge: { when: () => true, byDay: 1 }, sell: { when: () => true, byDay: 1 },
  trade: { when: s => s.inventoryCount >= 1, byDay: 2 },
  crafting: { when: s => s.inventoryCount >= 2, byDay: 3 },
  shop: { when: s => s.money >= 1200 || s.inShopRegion, byDay: 4 },
  loans: { when: s => s.money < 300, byDay: 5 },
  sabotage: { when: s => s.rivalAhead, byDay: 6 },
  diplomacy: { when: s => s.diplomacyOffer, byDay: 7 },
  teams: { when: s => s.day > FIRST_RUN_GOAL.byDay, byDay: 8 }
};

const frIsConcept = (v: unknown): v is FirstRunConcept => typeof v === 'string' && (FIRST_RUN_ALL_CONCEPTS as readonly string[]).includes(v);
const frIsOutcome = (v: unknown): v is FirstRunOutcome => v === 'goal_met' || v === 'deadline' || v === 'skipped';
const frInt = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : d);

export function createFirstRunState(startChallenges = 0): FirstRunState {
  return { version: 1, active: true, unlocked: [...FIRST_RUN_START_CONCEPTS], unlockLog: [], lastUnlockDay: null, startChallenges: Math.max(0, Math.floor(startChallenges)), outcome: null, finishedDay: null };
}
/** Saves: absent in V9.5 saves (→ null); malformed parts are dropped. */
export function sanitizeFirstRunState(raw: unknown): FirstRunState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (r.version !== 1) return null;
  const unlocked = Array.isArray(r.unlocked) ? r.unlocked.filter(frIsConcept) : [];
  FIRST_RUN_START_CONCEPTS.forEach(c => { if (!unlocked.includes(c)) unlocked.unshift(c); });
  const log = (Array.isArray(r.unlockLog) ? r.unlockLog : []).slice(0, 16).map(e => (e && typeof e === 'object' ? e as Record<string, unknown> : {}))
    .filter(e => frIsConcept(e.concept)).map(e => ({ concept: e.concept as FirstRunConcept, day: Math.max(0, frInt(e.day, 0)) }));
  return {
    version: 1, active: r.active === true, unlocked: FIRST_RUN_ALL_CONCEPTS.filter(c => unlocked.includes(c)), unlockLog: log,
    lastUnlockDay: typeof r.lastUnlockDay === 'number' && Number.isFinite(r.lastUnlockDay) ? Math.floor(r.lastUnlockDay) : null,
    startChallenges: Math.max(0, frInt(r.startChallenges, 0)), outcome: frIsOutcome(r.outcome) ? r.outcome : null,
    finishedDay: typeof r.finishedDay === 'number' && Number.isFinite(r.finishedDay) ? Math.floor(r.finishedDay) : null
  };
}
/** The next concept to unlock this turn, if any: strictly in order, at most one per day, only when relevant (or due). */
export function nextFirstRunUnlock(state: FirstRunState | null, s: FirstRunSignals): FirstRunConcept | null {
  if (!state || !state.active) return null;
  if (state.lastUnlockDay !== null && state.lastUnlockDay >= s.day) return null;
  const next = FIRST_RUN_UNLOCK_ORDER.find(c => !state.unlocked.includes(c));
  if (!next) return null;
  const rule = FIRST_RUN_RELEVANCE[next];
  return rule.when(s) || s.day >= rule.byDay ? next : null;
}
export function evaluateFirstRunGoal(state: FirstRunState | null, s: FirstRunSignals): FirstRunOutcome | null {
  if (!state || !state.active) return null;
  if (s.money >= FIRST_RUN_GOAL.money && s.challengesWon - state.startChallenges >= FIRST_RUN_GOAL.challenges) return 'goal_met';
  if (s.day > FIRST_RUN_GOAL.byDay) return 'deadline';
  return null;
}
export function applyFirstRunPatch(state: FirstRunState | null, patchRaw: unknown): FirstRunState | null {
  const p = patchRaw && typeof patchRaw === 'object' ? patchRaw as Record<string, unknown> : {};
  if (p.kind === 'clear') return null;
  if (p.kind === 'init') return sanitizeFirstRunState(p.state);
  if (!state) return null;
  const day = Math.max(0, frInt(p.day, 0));
  if (p.kind === 'unlock' && frIsConcept(p.concept) && state.active) {
    if (state.unlocked.includes(p.concept) || (state.lastUnlockDay !== null && state.lastUnlockDay >= day)) return state;
    const expected = FIRST_RUN_UNLOCK_ORDER.find(c => !state.unlocked.includes(c));
    if (expected !== p.concept) return state;   // order is enforced here as well
    return { ...state, unlocked: FIRST_RUN_ALL_CONCEPTS.filter(c => c === p.concept || state.unlocked.includes(c)), unlockLog: [...state.unlockLog, { concept: p.concept, day }].slice(-16), lastUnlockDay: day };
  }
  if (p.kind === 'finish' && frIsOutcome(p.outcome) && state.active) {
    return { ...state, active: false, outcome: p.outcome, finishedDay: day, unlocked: [...FIRST_RUN_ALL_CONCEPTS] };
  }
  return state;
}

// ---- What the first run shows -----------------------------------------------------------------------------------------------
export type FirstRunVisibility = FirstRunConcept | 'core' | 'advanced';
/** Classifies an action-bar id, quick-action id or contextual action type. 'core' is always shown; 'advanced' waits
 *  for the tutorial to end (contracts, investments, deposits, governance, automation, expeditions…). */
export function classifyFirstRunAction(idRaw: string): FirstRunVisibility {
  const id = String(idRaw || '').toLowerCase();
  // Checked in order: specific systems before the generic market/buy words.
  if (/end_?turn|endturn|^rest$|^progress$|^settings$|^help$|^history$|save|load|^diagnostics$/.test(id)) return 'core';
  if (/travel|^move/.test(id)) return 'travel';
  if (/challenge/.test(id)) return 'challenge';
  if (/craft|workshop/.test(id)) return 'crafting';   // before "shop" — "workshop" contains it
  if (/shop|equipment/.test(id)) return 'shop';
  if (/loan|credit|repay/.test(id)) return 'loans';
  if (/sabotag/.test(id)) return 'sabotage';
  if (/negotiat|diplomac|proposal|deal/.test(id)) return 'diplomacy';
  if (/team|ally|directive/.test(id)) return 'teams';
  if (/invest|contract|deposit|region|governance|infrastructure|expedition|relic|treasury|automation|replay|guardian|endgame|megaproject|policy/.test(id)) return 'advanced';
  if (/sell/.test(id) || id === 'market') return 'sell';
  if (/resource_?market|resourcemarket|buy|trade|market/.test(id)) return 'trade';
  return 'advanced';
}
export function isFirstRunVisible(state: FirstRunState | null, v: FirstRunVisibility): boolean {
  if (!state || !state.active) return true;
  if (v === 'core') return true;
  if (v === 'advanced') return false;
  return state.unlocked.includes(v);
}
export function isFirstRunActionVisible(state: FirstRunState | null, id: string): boolean {
  return isFirstRunVisible(state, classifyFirstRunAction(id));
}
/** The contextual action set restricted to what the first run shows (identity when no first run is active). */
export function filterActionSetForFirstRun<T extends ContextualActionSet | null>(set: T, state: FirstRunState | null): T {
  const src: ContextualActionSet | null = set;
  if (!src || !state || !state.active) return set;
  const keep = (c: ContextualActionCandidate) => isFirstRunActionVisible(state, c.actionType || c.category || c.id);
  const ranked = src.ranked.filter(keep);
  const out: ContextualActionSet = {
    recommended: src.recommended && keep(src.recommended) ? src.recommended : (ranked.find(c => c.legal) || ranked[0] || null),
    useful: src.useful.filter(keep), available: src.available.filter(keep), blocked: src.blocked.filter(keep), ranked,
    fingerprint: `${src.fingerprint}|fr:${state.unlocked.join(',')}`
  };
  return out as T;
}

// ---- Persistence: one small record per browser profile -----------------------------------------------------------------------
export const FIRST_RUN_STORAGE_KEY = 'aussie-adventure.v96.first-run';
export type FirstRunRecordStatus = 'completed' | 'skipped' | 'disabled' | 'returning';
export interface FirstRunRecord { version: 1; status: FirstRunRecordStatus; at: number }
export interface FirstRunStorage { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }
export function firstRunStorage(): FirstRunStorage | null {
  try { return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null; } catch { return null; }
}
export function readFirstRunRecord(storage: FirstRunStorage | null): FirstRunRecord | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(FIRST_RUN_STORAGE_KEY);
    if (!raw) return null;
    const r = JSON.parse(raw) as Record<string, unknown>;
    const status = r && (r.status === 'completed' || r.status === 'skipped' || r.status === 'disabled' || r.status === 'returning') ? r.status : null;
    return status ? { version: 1, status, at: frInt(r.at, 0) } : null;
  } catch { return null; }
}
export function writeFirstRunRecord(storage: FirstRunStorage | null, status: FirstRunRecordStatus, at: number): boolean {
  if (!storage) return false;
  try { storage.setItem(FIRST_RUN_STORAGE_KEY, JSON.stringify({ version: 1, status, at })); return true; } catch { return false; }
}
export function clearFirstRunRecord(storage: FirstRunStorage | null): boolean {
  if (!storage) return false;
  try { storage.removeItem(FIRST_RUN_STORAGE_KEY); return true; } catch { return false; }
}
/** First launch: the setting is on and this browser has no record of a finished, skipped or disabled tour, or a load. */
export function shouldStartFirstRun(settings: { guidedFirstRunEnabled?: boolean } | null | undefined, record: FirstRunRecord | null): boolean {
  return (settings?.guidedFirstRunEnabled ?? true) !== false && record === null;
}
export function firstRunCharacterIndex(characters: ReadonlyArray<{ name: string }>): number {
  const i = characters.findIndex(c => c.name === FIRST_RUN_CHARACTER_NAME);
  return i >= 0 ? i : 0;
}

// ---- The tutorial panel -------------------------------------------------------------------------------------------------------
export interface FirstRunView {
  goalText: string; money: number; moneyTarget: number; challenges: number; challengesTarget: number; day: number; byDay: number;
  unlocked: Array<{ concept: FirstRunConcept; label: string; isNew: boolean }>;
  latest: { label: string; text: string } | null;
  nextLabel: string | null;
  /** V9.9 (SECTION 20AR): tools that exist in the game but are switched off in this match (so they are not shown as unlocked). */
  note?: string | null;
  /** V10.0 (SECTION 20AY, F3): set once the goal is met while the tour carries on (v100FirstRunGoalMetLine). */
  goalMetLine?: string | null;
  /** V10.1 (SECTION 20BE): the last day the real match plays, so the warm-up's "day 7" is not read as the match length. */
  matchDays?: number | null;
}
// V9.9 (SECTION 20AR): `availability` names the concepts that are switched off in this match. They get no chip, are
// not the "new" concept and are not announced as next; one honest line lists them instead. Omitted = all available.
export function buildFirstRunView(state: FirstRunState, s: FirstRunSignals, availability?: Partial<Record<FirstRunConcept, boolean>> | null): FirstRunView {
  const shown = (c: FirstRunConcept) => v99FirstRunConceptAvailable(c, availability);
  const last = [...state.unlockLog].reverse().find(e => shown(e.concept)) || null;
  const next = FIRST_RUN_UNLOCK_ORDER.find(c => !state.unlocked.includes(c) && shown(c)) || null;
  return {
    goalText: FIRST_RUN_GOAL.text, money: Math.max(0, Math.round(s.money)), moneyTarget: FIRST_RUN_GOAL.money,
    challenges: Math.max(0, s.challengesWon - state.startChallenges), challengesTarget: FIRST_RUN_GOAL.challenges, day: s.day, byDay: FIRST_RUN_GOAL.byDay,
    unlocked: state.unlocked.filter(shown).map(c => ({ concept: c, label: FIRST_RUN_LABELS[c], isNew: Boolean(last && last.concept === c && last.day === s.day) })),
    latest: last ? { label: FIRST_RUN_LABELS[last.concept], text: v99StripLeadingLabel(FIRST_RUN_LABELS[last.concept], FIRST_RUN_EXPLANATIONS[last.concept]) } : { label: 'The basics', text: `${FIRST_RUN_EXPLANATIONS.travel} ${FIRST_RUN_EXPLANATIONS.challenge}` },
    nextLabel: next ? FIRST_RUN_LABELS[next] : null,
    note: v99FirstRunSwitchedOffNote(state.unlocked, availability)
  };
}
const frBar = (value: number, target: number) => Math.max(0, Math.min(100, Math.round((value / Math.max(1, target)) * 100)));
export const FirstRunPanel = React.memo(function FirstRunPanel({ view, onSkip, theme }: { view: FirstRunView; onSkip: () => void; theme: { card: string; border: string; shadow: string } }) {
  return (
    <section aria-labelledby="first-run-h" className={`${theme.card} ${theme.border} border-2 border-sky-500/60 rounded-xl px-4 py-3 ${theme.shadow} space-y-2`} data-testid="first-run-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="first-run-h" className="font-bold text-base">🎓 Your first match — {view.goalText}</h2>
          {view.goalMetLine
            ? <div className="text-xs font-semibold text-emerald-500" data-testid="first-run-goal-met">{view.goalMetLine}</div>
            : <div className="text-xs opacity-80">Day {view.day} of {view.byDay} of your warm-up{view.matchDays ? ` · the match runs ${view.matchDays + 1} days (the last day played is ${view.matchDays})` : ''} · new tools unlock as they become useful, one at a time. {/* V10.1 (SECTION 20BE): the header says "Day 1 / 30"; the panel now says both numbers (30 days, last day played 29) so they no longer contradict each other */}</div>}
        </div>
        <button type="button" onClick={onSkip} className="px-5 py-3 rounded-lg font-bold text-base bg-sky-600 hover:bg-sky-500 text-white shadow" data-testid="first-run-skip">Skip tutorial — open the full game</button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs" data-testid="first-run-goal">
        <div><div className="flex justify-between"><span>💰 Cash</span><span className="font-mono">${view.money.toLocaleString('en-AU')} / ${view.moneyTarget.toLocaleString('en-AU')}</span></div><div className="h-2 rounded bg-black/30 overflow-hidden" role="meter" aria-label="Cash towards the goal" aria-valuemin={0} aria-valuemax={view.moneyTarget} aria-valuenow={Math.min(view.money, view.moneyTarget)}><div className="h-2 bg-emerald-500" style={{ width: `${frBar(view.money, view.moneyTarget)}%` }} /></div></div>
        <div><div className="flex justify-between"><span>🎯 Challenges won</span><span className="font-mono">{view.challenges} / {view.challengesTarget}</span></div><div className="h-2 rounded bg-black/30 overflow-hidden" role="meter" aria-label="Challenges towards the goal" aria-valuemin={0} aria-valuemax={view.challengesTarget} aria-valuenow={Math.min(view.challenges, view.challengesTarget)}><div className="h-2 bg-sky-500" style={{ width: `${frBar(view.challenges, view.challengesTarget)}%` }} /></div></div>
      </div>
      <div className="flex flex-wrap items-center gap-1 text-xs" data-testid="first-run-unlocked">
        <span className="opacity-70 mr-1">On screen:</span>
        {view.unlocked.map(u => <span key={u.concept} className={`px-2 py-0.5 rounded-full ${u.isNew ? 'bg-amber-500/40 font-semibold' : 'bg-black/25'}`}>{u.isNew ? '🆕 ' : ''}{u.label}</span>)}
        {view.nextLabel && <span className="opacity-60 ml-1">· next: {view.nextLabel}</span>}
      </div>
      {view.latest && <div className="text-xs" data-testid="first-run-latest"><span className="font-semibold">{view.latest.label}:</span> {view.latest.text}</div>}
      {view.note && <div className="text-xs opacity-70" data-testid="first-run-note">{view.note}</div>}
    </section>
  );
});

// ---- Settings: the Simple view -------------------------------------------------------------------------------------------------
export interface SimpleSettingDescriptor {
  key: keyof GameSettingsState & string; group: 'Match' | 'Gameplay' | 'Rival' | 'Look & sound' | 'Help';
  label: string; help: string; kind: 'toggle' | 'select' | 'range';
  options?: ReadonlyArray<{ value: string; label: string }>; min?: number; max?: number; step?: number; unit?: 'days' | 'actions' | 'percent';
}
export const SIMPLE_SETTINGS: readonly SimpleSettingDescriptor[] = [
  { key: 'experienceMode', group: 'Match', label: 'Experience', help: 'Explorer: travel and challenges. Nation: the national economy. Full: everything.', kind: 'select', options: [{ value: 'explorer', label: 'Explorer' }, { value: 'nation', label: 'Nation' }, { value: 'full', label: 'Full' }] },
  { key: 'totalDays', group: 'Match', label: 'Game length', help: 'Days on the match calendar. The match ends when the day before the last one ends: 10 days = 9 days played.' /* V9.9 (SECTION 20AS, W4A — f3-03) */, kind: 'range', min: 10, max: 100, step: 5, unit: 'days' },
  { key: 'winCondition', group: 'Match', label: 'How to win', help: 'What decides the winner at the end.', kind: 'select', options: [{ value: 'money', label: 'Most money' }, { value: 'netWorth', label: 'Highest net worth' }, { value: 'regions', label: 'Most regions' }, { value: 'challenges', label: 'Most challenge points' }] },
  { key: 'actionLimitsEnabled', group: 'Match', label: 'Daily action limit', help: 'Each day you get a set number of actions.', kind: 'toggle' },
  { key: 'playerActionsPerDay', group: 'Match', label: 'Your actions per day', help: 'How many actions you get each day. The rival has its own number, on the line below.', kind: 'range', min: 1, max: 10, step: 1, unit: 'actions' }, // V9.9 (SECTION 20AS): this row only ever set the player's number
  { key: 'challengeApproachesEnabled', group: 'Gameplay', label: 'Challenge approaches', help: 'Pick how to tackle each challenge — bold, steady, clever or social.', kind: 'toggle' },
  { key: 'expandedChallengeContentEnabled', group: 'Gameplay', label: 'More challenges', help: '132 extra challenges across every region.', kind: 'toggle' },
  { key: 'dynamicWagerEnabled', group: 'Gameplay', label: 'Bigger wagers', help: 'Wager limits scale with the challenge.', kind: 'toggle' },
  { key: 'doubleOrNothingEnabled', group: 'Gameplay', label: 'Double or nothing', help: 'Risk a challenge win for twice the reward.', kind: 'toggle' },
  { key: 'equipmentShopEnabled', group: 'Gameplay', label: 'Equipment shop', help: 'Buy gear with lasting bonuses.', kind: 'toggle' },
  { key: 'sabotageEnabled', group: 'Gameplay', label: 'Sabotage', help: 'Slow the rival down (and expect the same).', kind: 'toggle' },
  { key: 'advancedLoansEnabled', group: 'Gameplay', label: 'Bank loans', help: 'Loan tiers with terms and credit scores.', kind: 'toggle' },
  { key: 'matchShapeEnabled', group: 'Gameplay', label: 'Secret objectives & Final Stretch', help: 'Hidden goals, an underdog boost and a high-stakes finale.', kind: 'toggle' },
  { key: 'opponentPersonalityEnabled', group: 'Rival', label: 'Rival personality', help: 'Your rival talks from what it remembers.', kind: 'toggle' },
  { key: 'adaptiveAiTauntsEnabled', group: 'Rival', label: 'Rival taunts', help: 'Occasional lines from the rival as the match swings.', kind: 'toggle' },
  { key: 'aiSpecialAbilitiesEnabled', group: 'Rival', label: 'Rival special abilities', help: 'In team matches the rivals can use their characters’ abilities. A single rival always does.', kind: 'toggle' },
  { key: 'visualMode', group: 'Look & sound', label: 'Look', help: 'Enhanced map and motion, or the classic look.', kind: 'select', options: [{ value: 'enhanced', label: 'Enhanced' }, { value: 'classic', label: 'Classic' }] },
  { key: 'reducedMotion', group: 'Look & sound', label: 'Reduce motion', help: 'Follow your system, or force motion on or off.', kind: 'select', options: [{ value: 'system', label: 'Follow system' }, { value: 'on', label: 'Reduce' }, { value: 'off', label: 'Full motion' }] },
  { key: 'soundEnabled', group: 'Look & sound', label: 'Sound', help: 'Short synthesised sound effects.', kind: 'toggle' },
  { key: 'soundVolume', group: 'Look & sound', label: 'Volume', help: 'Sound effect volume.', kind: 'range', min: 0, max: 1, step: 0.05, unit: 'percent' },
  { key: 'showDayTransition', group: 'Look & sound', label: 'Day summary screen', help: 'A summary between days.', kind: 'toggle' },
  { key: 'guidedFirstRunEnabled', group: 'Help', label: 'Guided first match', help: 'Start new players in the guided tutorial. Turning it off is permanent for this browser.', kind: 'toggle' }
];
export const SIMPLE_SETTINGS_KEYS: readonly string[] = SIMPLE_SETTINGS.map(d => d.key);
const simpleValueText = (d: SimpleSettingDescriptor, v: number) => (d.unit === 'percent' ? `${Math.round(v * 100)}%` : d.unit === 'days' ? `${v} days` : d.unit === 'actions' ? `${v}` : String(v));
export const SimpleSettingsPanel = React.memo(function SimpleSettingsPanel({ settings, onChange, onShowAll, isDark, isRetro = false, matchMode = null, matchIsV101 = null }: { settings: GameSettingsState; onChange: (key: string, value: boolean | string | number) => void; onShowAll: () => void; isDark: boolean; isRetro?: boolean; matchMode?: string | null; matchIsV101?: boolean | null }) {
  const groups = Array.from(new Set(SIMPLE_SETTINGS.map(d => d.group)));
  const values = settings as unknown as Record<string, unknown>;
  // V9.9 (SECTION 20AU): Retro (cream text) used the white Light boxes; it has its own surfaces now. Dark and Light are unchanged.
  const v99Simple = v99SimpleSettingsClasses(isDark, isRetro);
  const box = v99Simple.box;
  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 py-4 space-y-4" data-testid="simple-settings">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><h3 className="font-bold text-lg">Settings</h3><div className="text-xs opacity-75">The settings most players change. Every other setting is one click away.</div></div>
        <button type="button" onClick={onShowAll} className="px-4 py-2 rounded-lg font-semibold bg-sky-600 hover:bg-sky-500 text-white text-sm" data-testid="simple-settings-show-all">Show all settings</button>
      </div>
      <V99SimpleNewJump />{/* V9.9 (SECTION 20AT): the new switches are one click from the view Settings opens on */}
      {groups.map(g => (
        <section key={g} className={`border rounded-xl p-3 space-y-2 ${box}`} aria-label={g}>
          <h4 className="font-semibold text-sm">{g}</h4>
          {SIMPLE_SETTINGS.filter(d => d.group === g).map(d => {
            const v = values[d.key];
            const id = `simple-setting-${d.key}`;
            const v101Lock = v101LiveRuleLockReason(d.key); // V10.1 (SECTION 20BD): Game length and How to win are frozen while a V10.1 match runs
            return (
              <div key={d.key} className="flex flex-wrap items-center justify-between gap-2 text-sm" data-testid={id}>
                <label htmlFor={id + '-input'} className="flex-1 min-w-[12rem]"><span className="font-medium">{d.label}</span>{v101SimpleModeChip(d.key, matchMode)}<span className="block text-xs opacity-70">{d.help}</span>{d.key === 'playerActionsPerDay' && <span className="block text-xs opacity-70" data-testid="v101-copilot-cap-line">{v101CoPilotSimpleLine(settings, matchIsV101)}</span> /* V10.1 (SECTION 20BG): how the Co-Pilot's own cap relates to this number */}{v101Lock && <span className="block text-xs opacity-80" data-testid={`${id}-locked`}>🔒 {v101RuleLockHint(settings, d.key)}</span>}</label>
                {d.kind === 'toggle' && <input id={id + '-input'} type="checkbox" checked={v === true} onChange={e => onChange(d.key, e.target.checked)} />}
                {d.kind === 'select' && (
                  <select id={id + '-input'} value={typeof v === 'string' ? v : String(d.options?.[0]?.value || '')} onChange={e => onChange(d.key, e.target.value)} disabled={v101Lock !== null} className={`rounded px-2 py-1 text-sm ${v99Simple.select}`}>
                    {(d.options || []).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                )}
                {d.kind === 'range' && (
                  <span className="flex items-center gap-2">
                    <input id={id + '-input'} type="range" min={d.min} max={d.max} step={d.step} value={typeof v === 'number' ? v : Number(d.min || 0)} onChange={e => onChange(d.key, Number(e.target.value))} disabled={v101Lock !== null} aria-valuetext={simpleValueText(d, typeof v === 'number' ? v : Number(d.min || 0))} />
                    <span className="w-16 text-right text-xs">{simpleValueText(d, typeof v === 'number' ? v : Number(d.min || 0))}</span>
                  </span>
                )}
                {d.key === 'playerActionsPerDay' && <V99RivalActionsRow settings={settings} onChange={onChange} isDark={isDark} /> /* V9.9 (SECTION 20AS): the rival's own number, visible */}
              </div>
            );
          })}
        </section>
      ))}
      {/* V10.1 (SECTION 20BA): the V10.1 switches and release notes, ahead of V10.0's. */}
      <V101SimpleNewCard settings={settings} onChange={onChange} boxClassName={box} />
      {/* V10.0 (SECTION 20AY): the V10.0 switches and release notes, ahead of V9.9's. */}
      <V100SimpleNewCard settings={settings} onChange={onChange} boxClassName={box} />
      {/* V9.9 (SECTION 20AT, W4A — f1-03): the V9.9 switches and release notes, findable from the view Settings opens on. */}
      <V99SimpleNewCard settings={settings} onChange={onChange} boxClassName={box} selectClassName={v99Simple.select} />
    </div>
  );
});

// ---- Self-tests (fr01–fr36) ------------------------------------------------------------------------------------------------------

