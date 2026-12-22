// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useState } from 'react';
import { type IntentNavAction } from '../data/types';
import { navAction } from '../assistants/guardian';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { type SettingsHubTabId } from '../assistants/strategy-planner';
import { withRenderCount } from '../core/state-slices';
import { finalDayCountdownText, matchLengthInDays } from '../rival/match-flow';
import { V100_GAME_NAME } from '../data/foundations-v100';
import { V101_SAFETY_NUDGE_COPY } from '../saves/first-run-and-save-safety';
import { v101ScrollBehavior } from './play-screen-v101';
// </imports>
// ============================================================================
// SECTION 20N: V9.2 GUIDED LEARNING — LEARN BY PLAYING • TEACH WHEN RELEVANT • NEVER OVERWHELM
// ============================================================================
// The game teaches itself through the real match. This layer owns ONLY learning progression, lesson timing,
// explanation depth and progressive disclosure. It never executes actions, never changes Co-Pilot authority,
// never changes difficulty or mechanics, and reads only what the player can already see (fog of war).
// Preference reuse: the existing Guidance preference (smartSettingsProfile.guidance) + onboarding toggle.

export type LearningMode = 'off' | 'minimal' | 'important_only' | 'guided' | 'teaching';
export type LearningConceptStatus = 'unseen' | 'introduced' | 'practiced' | 'understood' | 'mastered';
export type LearningCategory = 'basics' | 'economy' | 'regions' | 'strategy' | 'rivals' | 'contracts' | 'advanced';
export type LearningSurface = 'inline' | 'card' | 'coach' | 'after_action' | 'blocked';
export type LearningCoachTarget = 'focus' | 'recommended' | 'ap' | 'end_turn' | 'map' | 'useful' | null;

export interface LearningConceptState {
  status: LearningConceptStatus; firstRelevantTurn: number | null; firstSeenTurn: number | null; firstUsedTurn: number | null;
  successfulUses: number; mistakeCount: number; lastHintTurn: number | null; dismissed: boolean; masteryEvidence: string[]; helpLevel: number;
}

export interface PlayerLearningState {
  version: 1;
  welcome: 'pending' | 'started' | 'basics' | 'skipped';
  basicsStep: number | null;
  skipGuidance: boolean;
  concepts: Record<string, LearningConceptState>;
  activeLessonId: string | null;
  completedLessons: string[];
  dismissedClasses: LearningCategory[];
  recentHints: Array<{ id: string; turn: number; surface: LearningSurface }>;
  lastHintTurn: number | null;
  sessionHintsShown: number;
  totalHintsShown: number;
  matchesStarted: number;
  forcedLessonId: string | null;
  events: Array<{ turn: number; kind: string; conceptId: string | null; detail: string }>;
  revision: number;
}

export const LEARNING_LIMITS = { recentHints: 12, events: 30, evidence: 4, completed: 60, perTurn: 1, windowTurns: 4, perWindow: 3 };

export function createEmptyLearningState(): PlayerLearningState {
  return { version: 1, welcome: 'pending', basicsStep: null, skipGuidance: false, concepts: {}, activeLessonId: null, completedLessons: [], dismissedClasses: [], recentHints: [], lastHintTurn: null, sessionHintsShown: 0, totalHintsShown: 0, matchesStarted: 0, forcedLessonId: null, events: [], revision: 0 };
}

const LEARNING_STATUSES: LearningConceptStatus[] = ['unseen', 'introduced', 'practiced', 'understood', 'mastered'];
const LEARNING_CATEGORIES: LearningCategory[] = ['basics', 'economy', 'regions', 'strategy', 'rivals', 'contracts', 'advanced'];

export function newConceptState(): LearningConceptState {
  return { status: 'unseen', firstRelevantTurn: null, firstSeenTurn: null, firstUsedTurn: null, successfulUses: 0, mistakeCount: 0, lastHintTurn: null, dismissed: false, masteryEvidence: [], helpLevel: 0 };
}

/** Save/load + migration: bounded, typed, unknown concepts dropped. Never throws. */
export function sanitizeLearningState(raw: any): PlayerLearningState {
  const base = createEmptyLearningState();
  if (!raw || typeof raw !== 'object') return base;
  const num = (v: any) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const concepts: Record<string, LearningConceptState> = {};
  Object.entries(raw.concepts || {}).forEach(([id, c]: [string, any]) => {
    if (!LEARNING_CONCEPT_BY_ID[id] || !c || typeof c !== 'object') return;
    concepts[id] = {
      status: LEARNING_STATUSES.includes(c.status) ? c.status : 'unseen', firstRelevantTurn: num(c.firstRelevantTurn), firstSeenTurn: num(c.firstSeenTurn), firstUsedTurn: num(c.firstUsedTurn),
      successfulUses: Math.max(0, Math.min(99, num(c.successfulUses) || 0)), mistakeCount: Math.max(0, Math.min(99, num(c.mistakeCount) || 0)), lastHintTurn: num(c.lastHintTurn),
      dismissed: c.dismissed === true, masteryEvidence: Array.isArray(c.masteryEvidence) ? c.masteryEvidence.filter((x: any) => typeof x === 'string').slice(-LEARNING_LIMITS.evidence) : [], helpLevel: Math.max(0, Math.min(4, num(c.helpLevel) || 0))
    };
  });
  return {
    version: 1, welcome: ['pending', 'started', 'basics', 'skipped'].includes(raw.welcome) ? raw.welcome : 'pending', basicsStep: num(raw.basicsStep),
    skipGuidance: raw.skipGuidance === true, concepts, activeLessonId: typeof raw.activeLessonId === 'string' && LEARNING_CONCEPT_BY_ID[raw.activeLessonId] ? raw.activeLessonId : null,
    completedLessons: Array.isArray(raw.completedLessons) ? raw.completedLessons.filter((x: any) => typeof x === 'string').slice(-LEARNING_LIMITS.completed) : [],
    dismissedClasses: Array.isArray(raw.dismissedClasses) ? raw.dismissedClasses.filter((x: any) => LEARNING_CATEGORIES.includes(x)) : [],
    recentHints: Array.isArray(raw.recentHints) ? raw.recentHints.filter((h: any) => h && typeof h.id === 'string' && typeof h.turn === 'number').slice(-LEARNING_LIMITS.recentHints) : [],
    lastHintTurn: num(raw.lastHintTurn), sessionHintsShown: Math.max(0, num(raw.sessionHintsShown) || 0), totalHintsShown: Math.max(0, num(raw.totalHintsShown) || 0), matchesStarted: Math.max(0, num(raw.matchesStarted) || 0),
    // A pending "show again" request survives in-session updates; a new match (match_start) clears it.
    forcedLessonId: typeof raw.forcedLessonId === 'string' && LEARNING_CONCEPT_BY_ID[raw.forcedLessonId] ? raw.forcedLessonId : null, events: Array.isArray(raw.events) ? raw.events.filter((e: any) => e && typeof e.kind === 'string').slice(-LEARNING_LIMITS.events) : [], revision: Math.max(0, num(raw.revision) || 0)
  };
}

/** Effective learning mode from EXISTING preferences (no new tutorial sliders). */
export function resolveLearningMode(settings: any, learning: PlayerLearningState | null): LearningMode {
  if (settings?.playerIntentOnboardingEnabled === false || learning?.skipGuidance) return 'off';
  const g = settings?.smartSettingsProfile?.guidance;
  return g === 'minimal' ? 'minimal' : g === 'important_only' ? 'important_only' : g === 'teaching' ? 'teaching' : 'guided';
}

/** Proactive teaching level 0–4, reduced by presentation depth (Advanced/Expert see less, never nothing on request). */
export function resolveLearningLevel(mode: LearningMode, presentation: string): number {
  const base = mode === 'off' ? 0 : mode === 'minimal' ? 1 : mode === 'important_only' ? 2 : mode === 'guided' ? 3 : 4;
  if (presentation === 'expert') return Math.min(base, 1);
  if (presentation === 'advanced') return Math.min(base, 2);
  return base;
}

export const LEARNING_MODE_OPTIONS: Array<{ id: LearningMode; label: string; detail: string }> = [
  { id: 'off', label: 'Off', detail: 'No proactive tips. Help stays available on request.' },
  { id: 'minimal', label: 'Minimal', detail: 'Only when you cannot proceed.' },
  { id: 'important_only', label: 'Important tips', detail: 'Core mechanics the first time they matter.' },
  { id: 'guided', label: 'Learn as I play', detail: 'Contextual lessons, results after first use, tradeoffs.' },
  { id: 'teaching', label: 'Teaching', detail: 'Everything above plus how systems connect.' }
];

// ---- Learning context: a small read-only view of what the player can SEE right now -------------------------

export interface LearningContext {
  turn: number; day: number; totalDays: number; isHumanTurn: boolean; apFinite: boolean; apRemaining: number | null; apTotal: number;
  cash: number; netWorth: number; inventoryCount: number; inventoryValue: number;
  currentRegion: string; currentRegionName: string; standingHere: number | null; standingEnabled: boolean;
  myDepositHere: number; controllerHere: 'you' | 'rival' | 'none'; regionsControlled: number; rivalRegionsControlled: number; minStake: number;
  focusTitle: string; focusSource: string; recommendedLabel: string | null; recommendedIsTravel: boolean; usefulCount: number; recommendedCostShare: number;
  strategyPhases: string[]; strategyPhaseIndex: number; strategyActive: boolean;
  winLabel: string; winMetric: string; leading: boolean | null; daysLeft: number;
  rivalName: string; teamMode: boolean; teamMission: string | null; teamRole: string | null;
  contractsEnabled: boolean; contractAvailableTitle: string | null; contractActiveTitle: string | null;
  infrastructureEnabled: boolean; infrastructureHint: string | null; investmentsEnabled: boolean;
  loanCount: number; loansPossible: boolean; liquidityProblem: boolean;
  decisionActive: boolean; criticalActive: boolean; copilotControlling: boolean; playerBusy: boolean;
  worldChain: string | null; regionShift: string | null; stakeholder: string | null; diplomacyOpportunity: string | null;
  lostRegion: string | null; overrideOfAdvice: boolean; blocked: { kind: string; text: string } | null;
  /** V10.1 (SECTION 20BE): the "matches are not saved automatically" lesson is due (v101SafetyNudgeDue). */
  v101SafetyNudge?: boolean;
  /** V9.3 content (visible only): a waiting strategic decision, a live opportunity, a national/rare event. */
  contentDilemma?: string | null; contentOpportunity?: string | null; contentEvent?: string | null;
  /** V10.0 national networks (public): a visible bottleneck or critical dependency, as one sentence. */
  nationalConstraint?: string | null;
  /** V10.1 supply chains (public): a constrained industry, and a dominant single supplier, as one sentence each. */
  supplyConstraint?: string | null;
  supplyDependency?: string | null;
  /** V10.2 (public): a newly meaningful infrastructure network, and a critical single point, as one sentence each. */
  infraNetwork?: string | null;
  infraCriticalPoint?: string | null;
  /** V10.3: the first relevant national program (eligible / proposed), and committed capital at risk of suspension. */
  megaproject?: string | null;
  megaprojectSunk?: string | null;
  /** V10.4: the first clearly emerged national direction, and the leading strategic tension. */
  nationalDirection?: string | null;
  nationalTension?: string | null;
  /** V10.5: the first capability to emerge, and the first to become operational. */
  capabilityEmerging?: string | null;
  capabilityOperational?: string | null;
  /** V10.6: a critical dependency, a missing alternative, and a contained cascade. */
  systemicDependency?: string | null;
  systemicRedundancy?: string | null;
  systemicResilienceWorked?: string | null;
  /** V10.7: first national priority, a national-vs-personal tradeoff, and a rival contribution the player benefits from. */
  npFirst?: string | null;
  npSelfInterest?: string | null;
  npFreeRide?: string | null;
  /** V10.8: first multi-region location competition, first emerging/established cluster, and concentration vs diversification tradeoff. */
  egCompetition?: string | null;
  egCluster?: string | null;
  egConcentration?: string | null;
}

export interface LearningLesson { headline: string; lines: string[]; action?: { label: string; nav?: IntentNavAction | null; ask?: string | null } | null; asks?: string[]; target?: LearningCoachTarget; surface?: LearningSurface }

export interface LearningConceptDefinition {
  id: string; title: string; category: LearningCategory; tier: 'core' | 'secondary' | 'interaction';
  /** 1 = cannot proceed … 6 = optional tip (Part 98). */
  priority: number; minLevel: number; requires: string[]; directoryId: string; askPrompt: string; related: string[];
  relevant: (c: LearningContext) => string | null;
  lesson: (c: LearningContext) => LearningLesson;
}

const glMoney = (n: number) => `$${Math.round(n).toLocaleString('en-AU')}`;

/** Concept registry. Text is short, uses live values, teaches meaning + tradeoffs; the Mechanics Directory holds depth. */
export const LEARNING_CONCEPTS: LearningConceptDefinition[] = [
  { id: 'current_focus', title: 'Current Focus', category: 'basics', tier: 'core', priority: 3, minLevel: 1, requires: [], directoryId: 'focus', askPrompt: 'What should I focus on?', related: ['recommended_action', 'strategy'],
    relevant: c => (c.isHumanTurn ? 'always relevant on your turn; teaches what matters right now' : null),
    lesson: c => ({ headline: 'Current Focus', lines: [`“${c.focusTitle}” is the most important thing to work toward right now.`, 'You can always choose a different strategy.'], target: 'focus', surface: 'coach' }) },
  { id: 'recommended_action', title: 'Recommended Action', category: 'basics', tier: 'core', priority: 3, minLevel: 2, requires: ['current_focus'], directoryId: 'focus', askPrompt: 'Why is this the recommended action?', related: ['current_focus'],
    relevant: c => (c.isHumanTurn && c.recommendedLabel ? `a recommendation exists (${c.recommendedLabel})` : null),
    lesson: c => ({ headline: 'Recommended Action', lines: [`${c.recommendedLabel} is one useful move based on your current goal and position.`, "It's advice, not a requirement — Other Useful Options show different priorities."], target: 'recommended', surface: 'coach' }) },
  { id: 'action_points', title: 'Actions per turn', category: 'basics', tier: 'core', priority: 3, minLevel: 1, requires: [], directoryId: 'action_limits', askPrompt: 'How do Actions work?', related: ['end_turn'],
    relevant: c => (c.isHumanTurn && c.apFinite && c.apRemaining !== null && c.apRemaining < c.apTotal ? `you have used an action (${c.apRemaining}/${c.apTotal} left)` : null),
    lesson: c => ({ headline: 'Actions', lines: [`${c.apRemaining} / ${c.apTotal} remaining this turn.`, 'Most major moves use one Action. When you are out, end the turn — they refresh next turn.'], target: 'ap', surface: 'coach' }) },
  { id: 'end_turn', title: 'Ending your turn', category: 'basics', tier: 'core', priority: 1, minLevel: 1, requires: [], directoryId: 'action_limits', askPrompt: 'What happens when I end my turn?', related: ['action_points', 'rivals'],
    relevant: c => (c.isHumanTurn && c.apFinite && c.apRemaining === 0 ? 'no actions left — you cannot proceed without ending the turn' : null),
    lesson: () => ({ headline: 'End Turn', lines: ['You are out of Actions. End Turn passes play to your rival, and your Actions refresh when your turn returns.'], target: 'end_turn', surface: 'coach' }) },
  { id: 'travel', title: 'Travel', category: 'regions', tier: 'core', priority: 4, minLevel: 2, requires: [], directoryId: 'regions', askPrompt: 'Where should I travel?', related: ['regions'],
    relevant: c => (c.isHumanTurn && (c.recommendedIsTravel || c.turn >= 2) ? (c.recommendedIsTravel ? 'the recommended move is travel' : 'you have not travelled yet') : null),
    lesson: c => ({ headline: 'Travel', lines: [`You are in ${c.currentRegionName}. Travelling uses an Action and some cash, and each region has its own challenges, resources and opportunities.`, 'Each arrival collects one local resource - sell it for cash.' /* V10.1 (SECTION 20BE): the core loop, said once more where travel is taught */], action: { label: 'Open Map', nav: navAction('travel', 'Open Map') }, target: 'map', surface: 'card' }) },
  { id: 'challenges', title: 'Challenges', category: 'economy', tier: 'core', priority: 4, minLevel: 2, requires: [], directoryId: 'challenges', askPrompt: 'Which challenge should I try?', related: ['cash'],
    relevant: c => (c.isHumanTurn && c.cash > 0 ? `challenges are available in ${c.currentRegionName}` : null),
    lesson: c => ({ headline: 'Challenges', lines: [`${c.currentRegionName}'s challenges pay a multiple of your wager when you succeed — and cost the wager when you don't.`, 'Bigger wagers mean bigger swings.'], action: { label: 'Show region challenges', nav: navAction('challenges', 'Show challenges') }, surface: 'card' }) },
  { id: 'market', title: 'Resources & Market', category: 'economy', tier: 'core', priority: 4, minLevel: 2, requires: [], directoryId: 'resources', askPrompt: 'Should I sell my resources now?', related: ['cash'],
    relevant: c => (c.inventoryCount >= 3 ? `you hold ${c.inventoryCount} resources (~${glMoney(c.inventoryValue)})` : null),
    lesson: c => ({ headline: 'You have resources worth selling', lines: [`${c.inventoryCount} items, worth about ${glMoney(c.inventoryValue)} at today's prices. Prices move daily — selling now gives cash; holding may pay more or less.`], action: { label: 'Open Market', nav: navAction('market', 'Open Market') }, surface: 'inline' }) },
  { id: 'win_condition', title: 'How you win', category: 'basics', tier: 'core', priority: 3, minLevel: 1, requires: ['current_focus'], directoryId: 'win', askPrompt: 'How do I win this match?', related: ['cash_vs_networth'],
    relevant: c => (c.turn >= 2 ? `turn ${c.turn}: the win condition shapes every choice` : null),
    lesson: c => ({ headline: 'How you win', lines: [/* V10.0 (SECTION 20AY): the day the match really ends, in V9.9's own wording (it said "after 30 days" for a 29-day match) */ `This match is decided by ${c.winLabel} when day ${matchLengthInDays(c.totalDays)} ends (${c.daysLeft} days to play, today included).`, c.leading === null ? 'The header shows the standing.' : c.leading ? 'You are currently ahead.' : `${c.rivalName} is currently ahead — there is time to change that.`], surface: 'inline' }) },
  { id: 'ask_game', title: 'Ask the game', category: 'basics', tier: 'core', priority: 5, minLevel: 2, requires: ['current_focus'], directoryId: 'focus', askPrompt: 'How do I make money?', related: [],
    relevant: c => (c.turn >= 2 ? 'teach the universal help early' : null),
    lesson: () => ({ headline: 'You can ask the game', lines: ['Ask questions in plain language — the answers come from your live match.'], asks: ['What should I do?', 'How do I make money?', 'How do I control a region?'], surface: 'inline' }) },
  // V10.1 (SECTION 20BE): the one lesson about saving. Matches are not saved automatically; this appears once, from day 3 of a real match,
  // while Autosave & Resume is off. Its card (V101SafetyNudgeCard) has its own buttons; "Not now" / "Don't ask again" are kept in the browser.
  { id: 'save_safety' /* = V101_SAFETY_LESSON_ID (declared in SECTION 20BE, after this table is built) */, title: 'Keep your match safe', category: 'basics', tier: 'secondary', priority: 4, minLevel: 2, requires: [], directoryId: 'saving', askPrompt: 'How do I save my match?', related: [],
    relevant: c => (c.isHumanTurn && c.v101SafetyNudge === true ? 'matches are not saved automatically and Autosave & Resume is off' : null),
    lesson: () => ({ headline: V101_SAFETY_NUDGE_COPY.headline, lines: [V101_SAFETY_NUDGE_COPY.body], surface: 'card' }) },
  { id: 'cash_vs_networth', title: 'Cash vs Net Worth', category: 'economy', tier: 'core', priority: 5, minLevel: 3, requires: [], directoryId: 'win', askPrompt: 'What is the difference between cash and net worth?', related: ['win_condition'],
    relevant: c => (c.netWorth - c.cash >= 1000 ? `${glMoney(c.netWorth - c.cash)} of your value is held in assets` : null),
    lesson: c => ({ headline: 'Cash vs Net Worth', lines: [`Cash (${glMoney(c.cash)}) is money available now. Net Worth (${glMoney(c.netWorth)}) also counts what you own.`, c.winMetric === 'money' ? 'This match counts cash — assets only help once sold.' : 'Assets count toward this match, but you cannot spend them directly.'], surface: 'inline' }) },
  { id: 'standing', title: 'Regional standing', category: 'regions', tier: 'core', priority: 4, minLevel: 2, requires: [], directoryId: 'regions', askPrompt: 'How do I increase my standing?', related: ['regional_control', 'contracts'],
    relevant: c => (c.standingEnabled && c.standingHere !== null && c.standingHere !== 0 ? `your ${c.currentRegion} standing is ${c.standingHere}` : null),
    lesson: c => ({ headline: 'Regional Standing', lines: [`Your standing in ${c.currentRegionName} is ${c.standingHere}. Standing is your reputation there — it can unlock contracts and better terms.`, 'Standing is not control: control goes to the biggest regional stake.'], surface: 'card' }) },
  { id: 'regional_control', title: 'Region control', category: 'regions', tier: 'core', priority: 4, minLevel: 2, requires: ['travel'], directoryId: 'regions', askPrompt: `How do I control a region?`, related: ['standing'],
    relevant: c => (c.isHumanTurn && c.cash >= c.minStake && c.controllerHere !== 'you' ? `you can afford a ${glMoney(c.minStake)} stake in ${c.currentRegion}` : c.regionsControlled > 0 ? 'you control a region' : null),
    lesson: c => ({ headline: 'Region control', lines: [c.controllerHere === 'rival' ? `${c.rivalName} controls ${c.currentRegionName}. To take it you must out-stake them (at least ${glMoney(c.minStake)}).` : `Staking at least ${glMoney(c.minStake)} in ${c.currentRegionName} gives you control while your stake is the largest.`, 'The tradeoff: staked cash is tied up — it is no longer available for other moves.'], surface: 'card' }) },
  { id: 'contracts', title: 'Contracts', category: 'contracts', tier: 'core', priority: 4, minLevel: 2, requires: [], directoryId: 'contracts', askPrompt: 'Is this contract worth it?', related: ['standing'],
    relevant: c => (c.contractsEnabled && (c.contractAvailableTitle || c.contractActiveTitle) ? `contract "${c.contractActiveTitle || c.contractAvailableTitle}" is on offer` : null),
    lesson: c => ({ headline: 'Contracts', lines: [`${c.contractActiveTitle || c.contractAvailableTitle}: contracts give you a specific objective, requirements, a deadline and a reward.`, 'You do not need to accept every one — the reward has to be worth the capital, actions and travel.'], action: { label: 'Open Contracts', nav: navAction('contracts', 'Open Contracts') }, asks: ['Is this contract worth it?'], surface: 'card' }) },
  { id: 'strategy', title: 'Strategy vs Current Focus', category: 'strategy', tier: 'core', priority: 3, minLevel: 2, requires: ['current_focus'], directoryId: 'focus', askPrompt: 'How is my strategy going?', related: ['current_focus'],
    relevant: c => (c.strategyActive && c.strategyPhases.length > 1 ? `a multi-phase plan is active (${c.strategyPhases.length} phases)` : null),
    lesson: c => ({ headline: 'Strategy', lines: [c.strategyPhases.join(' → '), 'Your Strategy is the larger plan. Current Focus is the part you are working on now.'], target: 'focus', surface: 'coach' }) },
  { id: 'tradeoffs', title: 'There is not always one best move', category: 'strategy', tier: 'secondary', priority: 5, minLevel: 3, requires: ['recommended_action'], directoryId: 'focus', askPrompt: 'What are my best alternatives?', related: [],
    relevant: c => (c.isHumanTurn && c.usefulCount >= 2 && !c.decisionActive ? `${c.usefulCount + 1} viable options this turn` : null),
    lesson: () => ({ headline: "There isn't always one best move", lines: ['The Recommended Action and the Other Useful Options serve different priorities — cash now, position, or safety. Choose based on what matters more to you.'], target: 'useful', surface: 'coach' }) },
  { id: 'legal_vs_good', title: 'Legal vs recommended', category: 'strategy', tier: 'secondary', priority: 5, minLevel: 3, requires: ['recommended_action'], directoryId: 'focus', askPrompt: 'What does the Guardian protect me from?', related: [],
    relevant: c => (c.overrideOfAdvice ? 'you chose something other than the advice' : null),
    lesson: () => ({ headline: 'Your call', lines: ['The game allows many moves it would not recommend. Guardian only stops the serious mistakes you configured — the strategy stays yours.'], surface: 'inline' }) },
  { id: 'what_if', title: 'What If', category: 'strategy', tier: 'secondary', priority: 5, minLevel: 3, requires: ['recommended_action'], directoryId: 'focus', askPrompt: 'What if I do this?', related: [],
    relevant: c => (c.isHumanTurn && c.recommendedCostShare >= 0.3 ? `the recommended move costs ${Math.round(c.recommendedCostShare * 100)}% of your cash` : null),
    lesson: c => ({ headline: 'Not sure?', lines: ['Use What If? to preview likely effects without changing the live match.'], asks: [c.recommendedLabel ? `What if I ${c.recommendedLabel.charAt(0).toLowerCase()}${c.recommendedLabel.slice(1)}?` : 'What if I end my turn now?'], surface: 'inline' }) },
  { id: 'rivals', title: 'Your rival', category: 'rivals', tier: 'core', priority: 4, minLevel: 2, requires: [], directoryId: 'rivals', askPrompt: 'What is my rival doing?', related: ['world_reactions'],
    relevant: c => (!c.isHumanTurn ? `${c.rivalName} is taking a turn` : null),
    lesson: c => ({ headline: `It's ${c.rivalName}'s turn`, lines: ['Watch what changes in the world. You do not need to do anything until your turn returns.'], surface: 'inline' }) },
  { id: 'loans', title: 'Loans', category: 'economy', tier: 'secondary', priority: 2, minLevel: 2, requires: [], directoryId: 'loans', askPrompt: 'Should I take a loan?', related: ['cash_vs_networth'],
    relevant: c => (c.liquidityProblem && c.loansPossible ? `cash is low (${glMoney(c.cash)})` : c.loanCount > 0 ? 'you have an outstanding loan' : null),
    lesson: c => ({ headline: 'Loans', lines: [c.loanCount > 0 ? `You owe ${c.loanCount} loan(s). Each charges 25% of its principal per day until repaid.` : `Cash is low (${glMoney(c.cash)}). A loan gives $500 now but charges 25% interest per day until you repay it.`, 'Useful to bridge a gap — expensive to keep.'], surface: 'card' }) },
  { id: 'infrastructure', title: 'Infrastructure', category: 'advanced', tier: 'secondary', priority: 5, minLevel: 3, requires: ['cash_vs_networth'], directoryId: 'infrastructure', askPrompt: 'Is building infrastructure worth it?', related: ['regional_development'],
    relevant: c => (c.infrastructureEnabled && c.infrastructureHint ? c.infrastructureHint : null),
    lesson: c => ({ headline: 'New opportunity: infrastructure', lines: [c.infrastructureHint || '', 'Infrastructure uses capital now for longer-term regional benefits — it can take many turns to pay back.'], action: { label: 'View projects', nav: navAction('infrastructure', 'View projects') }, surface: 'card' }) },
  { id: 'world_reactions', title: 'The world reacts', category: 'rivals', tier: 'interaction', priority: 4, minLevel: 3, requires: [], directoryId: 'rivals', askPrompt: 'Why did that happen?', related: ['rivals'],
    relevant: c => (c.worldChain ? 'your action had a visible second-order effect' : null),
    lesson: c => ({ headline: 'Your decision had a knock-on effect', lines: [c.worldChain || '', 'Your actions can change what rivals and regions do next.'], asks: ['Why did that happen?'], surface: 'after_action' }) },
  { id: 'regional_development', title: 'Regions develop', category: 'regions', tier: 'interaction', priority: 5, minLevel: 3, requires: ['travel'], directoryId: 'regions', askPrompt: "What's happening in this region?", related: ['infrastructure'],
    relevant: c => (c.regionShift ? 'a region changed meaningfully' : null),
    lesson: c => ({ headline: 'Regions change over time', lines: [c.regionShift || '', 'Investment, infrastructure, contracts and events shape what a region is good at — and exposed to.'], surface: 'inline' }) },
  { id: 'national_networks', title: 'National networks', category: 'regions', tier: 'interaction', priority: 5, minLevel: 3, requires: ['travel'], directoryId: 'infrastructure', askPrompt: 'Where are the national bottlenecks?', related: ['infrastructure', 'regional_development'],
    relevant: c => (c.nationalConstraint ? 'a national network is constrained' : null),
    lesson: c => ({ headline: 'Regions share national networks', lines: [c.nationalConstraint || '', 'Freight, energy, water, trade and digital capacity flow between neighbours — a bottleneck in one region can hold others back, and infrastructure you fund may help rivals too.'], asks: ['Where are the national bottlenecks?'], surface: 'inline' }) },
  { id: 'supply_chains', title: 'Supply chains', category: 'regions', tier: 'interaction', priority: 5, minLevel: 3, requires: ['travel'], directoryId: 'regions', askPrompt: 'Why is this industry constrained?', related: ['national_networks'],
    relevant: c => (c.supplyConstraint ? 'an industry is short of inputs from other regions' : null),
    lesson: c => ({ headline: 'Supply chains', lines: ['Industries can depend on goods produced in other regions.', c.supplyConstraint || ''], asks: ['Why is this industry constrained?'], surface: 'inline' }) },
  { id: 'supply_dependency', title: 'Supply dependency', category: 'regions', tier: 'interaction', priority: 6, minLevel: 3, requires: ['supply_chains'], directoryId: 'regions', askPrompt: 'Is Australia too dependent on one region?', related: ['supply_chains'],
    relevant: c => (c.supplyDependency ? 'one supplier dominates an input' : null),
    lesson: c => ({ headline: 'Dependency', lines: [c.supplyDependency || '', 'That makes the buyer vulnerable to a disruption in the supplier — an alternative source reduces the risk.'], asks: ['Is Australia too dependent on one region?'], surface: 'inline' }) },
  { id: 'infra_networks', title: 'Infrastructure networks', category: 'advanced', tier: 'interaction', priority: 5, minLevel: 3, requires: ['travel'], directoryId: 'infrastructure', askPrompt: 'Which projects are part of this network?', related: ['infrastructure', 'national_networks'],
    relevant: c => (c.infraNetwork ? 'projects now work together as one network' : null),
    lesson: c => ({ headline: 'Infrastructure network', lines: [c.infraNetwork || '', 'Connecting infrastructure can create national benefits beyond one region — for rivals too.'], asks: ['Which projects are part of this network?'], surface: 'inline' }) },
  { id: 'infra_resilience', title: 'Network resilience', category: 'advanced', tier: 'interaction', priority: 6, minLevel: 3, requires: ['infra_networks'], directoryId: 'infrastructure', askPrompt: 'How can I make this network more resilient?', related: ['infra_networks'],
    relevant: c => (c.infraCriticalPoint ? 'a network has a single point of failure' : null),
    lesson: c => ({ headline: 'Network resilience', lines: [c.infraCriticalPoint || '', 'A second route costs capital but keeps the network working when one corridor fails.'], asks: ['How can I make this network more resilient?'], surface: 'inline' }) },
  { id: 'national_priorities', title: 'National priorities', category: 'advanced', tier: 'interaction', priority: 4, minLevel: 3, requires: ['travel'], directoryId: 'regions', askPrompt: "What is Australia's current national priority?", related: ['national_vs_personal'],
    relevant: c => (c.npFirst ? 'a national priority is active' : null),
    lesson: c => ({ headline: 'National priorities', lines: [c.npFirst || '', 'National Priorities show what Australia currently needs or can capitalize on.', 'They are not missions.', 'You can support them, ignore them, or pursue a strategy that conflicts with them.'], asks: ["What is Australia's current national priority?"], surface: 'inline' }) },
  { id: 'national_vs_personal', title: 'National vs personal interest', category: 'advanced', tier: 'interaction', priority: 6, minLevel: 3, requires: ['national_priorities'], directoryId: 'regions', askPrompt: 'Does this priority help my strategy?', related: ['priority_free_riding'],
    relevant: c => (c.npSelfInterest ? 'a national priority mostly helps someone else' : null),
    lesson: c => ({ headline: 'National vs personal interest', lines: [c.npSelfInterest || '', 'Solving a national problem can help every player, including your rivals.', 'Supporting a priority is not always the best competitive move.'], asks: ['Does this priority help my strategy?'], surface: 'inline' }) },
  { id: 'priority_free_riding', title: 'Letting others pay', category: 'advanced', tier: 'interaction', priority: 6, minLevel: 3, requires: ['national_priorities'], directoryId: 'regions', askPrompt: 'Who has contributed most?', related: ['national_vs_personal'],
    relevant: c => (c.npFreeRide ? 'a rival improved a national priority' : null),
    lesson: c => ({ headline: 'Free riding', lines: [c.npFreeRide || '', 'You benefit from the stronger national system too — without paying for it.'], asks: ['Who has contributed most?'], surface: 'inline' }) },
  { id: 'location_competition', title: 'Where you build matters', category: 'regions', tier: 'interaction', priority: 5, minLevel: 3, requires: ['travel'], directoryId: 'regions', askPrompt: 'Where should I build next?', related: ['economic_clusters', 'concentration_tradeoff'],
    relevant: c => (c.egCompetition ? 'multiple regions compete for the same investment' : null),
    lesson: c => ({ headline: 'Regions compete for investment', lines: [c.egCompetition || '', 'Where you build changes efficiency, network pressure, and regional roles — not every viable region offers the same tradeoff.'], asks: ['Where should I build next?'], surface: 'inline' }) },
  { id: 'economic_clusters', title: 'Economic clusters', category: 'regions', tier: 'interaction', priority: 5, minLevel: 3, requires: ['location_competition'], directoryId: 'regions', askPrompt: 'Which clusters have emerged?', related: ['location_competition', 'concentration_tradeoff'],
    relevant: c => (c.egCluster ? 'an economic cluster has emerged' : null),
    lesson: c => ({ headline: 'Clusters emerge from structure', lines: [c.egCluster || '', 'Related industry, infrastructure, and suppliers reinforce one another up to a bounded ceiling — never infinite scaling.'], asks: ['Which clusters have emerged?'], surface: 'inline' }) },
  { id: 'concentration_tradeoff', title: 'Concentration vs diversification', category: 'regions', tier: 'interaction', priority: 6, minLevel: 3, requires: ['location_competition'], directoryId: 'regions', askPrompt: 'Is Australia over-concentrated in one region?', related: ['economic_clusters', 'redundancy'],
    relevant: c => (c.egConcentration ? 'activity is heavily concentrated in one region' : null),
    lesson: c => ({ headline: 'Concentration vs diversification', lines: [c.egConcentration || '', 'Concentrating in a leading hub maximizes cluster synergy, while building a second center trades immediate efficiency for national resilience.'], asks: ['Is Australia over-concentrated in one region?'], surface: 'inline' }) },
  { id: 'systemic_dependency', title: 'Systemic dependency', category: 'advanced', tier: 'interaction', priority: 5, minLevel: 3, requires: ['travel'], directoryId: 'regions', askPrompt: 'What is my biggest systemic risk?', related: ['redundancy'],
    relevant: c => (c.systemicDependency ? 'a critical dependency exists' : null),
    lesson: c => ({ headline: 'Systemic dependency', lines: [c.systemicDependency || '', 'A region can be productive and still fragile if it depends on one critical supplier or route.'], asks: ['What is my biggest systemic risk?'], surface: 'inline' }) },
  { id: 'redundancy', title: 'Redundancy', category: 'advanced', tier: 'interaction', priority: 6, minLevel: 3, requires: ['systemic_dependency'], directoryId: 'regions', askPrompt: 'How can I reduce dependency?', related: ['systemic_dependency', 'resilience_worked'],
    relevant: c => (c.systemicRedundancy ? 'a critical dependency has no alternative' : null),
    lesson: c => ({ headline: 'Redundancy', lines: [c.systemicRedundancy || '', 'Building more capacity is not always enough.', 'An alternative supplier or route can reduce how far a failure spreads.'], asks: ['How can I reduce dependency?'], surface: 'inline' }) },
  { id: 'resilience_worked', title: 'Resilience worked', category: 'advanced', tier: 'interaction', priority: 4, minLevel: 3, requires: ['travel'], directoryId: 'regions', askPrompt: 'What stopped the cascade?', related: ['redundancy'],
    relevant: c => (c.systemicResilienceWorked ? 'a cascade was contained' : null),
    lesson: c => ({ headline: 'Resilience worked', lines: [c.systemicResilienceWorked || '', 'The disruption was contained because alternative capacity was available.', 'This is the value of redundancy.'], asks: ['What stopped the cascade?'], surface: 'inline' }) },
  { id: 'emerging_capabilities', title: 'Emerging capabilities', category: 'advanced', tier: 'interaction', priority: 5, minLevel: 3, requires: ['travel'], directoryId: 'regions', askPrompt: 'Which capability is closest to emerging?', related: ['national_direction'],
    relevant: c => (c.capabilityEmerging ? 'a new national capability is emerging' : null),
    lesson: c => ({ headline: 'Emerging capabilities', lines: [c.capabilityEmerging || '', 'Advanced capabilities appear when Australia develops the right combination of research, infrastructure, industry, and national networks.', 'There is no separate research tree.'], asks: ['Which capability is closest to emerging?'], surface: 'inline' }) },
  { id: 'capability_maturity', title: 'Capability maturity', category: 'advanced', tier: 'interaction', priority: 6, minLevel: 3, requires: ['emerging_capabilities'], directoryId: 'regions', askPrompt: 'Which regions are driving this capability?', related: ['emerging_capabilities'],
    relevant: c => (c.capabilityOperational ? 'a capability has become operational' : null),
    lesson: c => ({ headline: 'Capability maturity', lines: [c.capabilityOperational || '', 'Emerging means the foundations exist.', 'Operational means the capability can now materially affect the economy.', 'Scaling it requires broader adoption.'], asks: ['Which regions are driving this capability?'], surface: 'inline' }) },
  { id: 'national_direction', title: 'National direction', category: 'advanced', tier: 'interaction', priority: 5, minLevel: 3, requires: ['travel'], directoryId: 'regions', askPrompt: 'What kind of Australia am I building?', related: ['megaprojects'],
    relevant: c => (c.nationalDirection ? 'a national development direction has clearly emerged' : null),
    lesson: c => ({ headline: 'National direction', lines: [c.nationalDirection || '', 'This is descriptive, not a locked class.', 'Future decisions can strengthen it, diversify it, or change direction.'], asks: ['What kind of Australia am I building?'], surface: 'inline' }) },
  { id: 'strategic_tension', title: 'Strategic tension', category: 'advanced', tier: 'interaction', priority: 6, minLevel: 3, requires: ['national_direction'], directoryId: 'regions', askPrompt: 'What is my biggest national weakness?', related: ['national_direction'],
    relevant: c => (c.nationalTension ? 'your national model carries a real tradeoff' : null),
    lesson: c => ({ headline: 'Strategic tension', lines: [c.nationalTension || '', 'Specialization can increase strength while also increasing exposure.'], asks: ['What is my biggest national weakness?'], surface: 'inline' }) },
  { id: 'megaprojects', title: 'National megaprojects', category: 'advanced', tier: 'interaction', priority: 5, minLevel: 3, requires: ['travel'], directoryId: 'infrastructure', askPrompt: 'Can I afford the next stage?', related: ['infra_networks'],
    relevant: c => (c.megaproject ? 'a national program has become relevant' : null),
    lesson: c => ({ headline: 'National megaproject', lines: [c.megaproject || '', 'Megaprojects are multi-stage programs. You do not need to complete every stage immediately.', 'Completed stages can provide benefits before the full program finishes.'], asks: ['Can I afford the next stage?'], surface: 'inline' }) },
  { id: 'sunk_cost', title: 'Committed capital', category: 'advanced', tier: 'interaction', priority: 6, minLevel: 3, requires: ['megaprojects'], directoryId: 'infrastructure', askPrompt: 'What happens if I stop funding it?', related: ['megaprojects'],
    relevant: c => (c.megaprojectSunk ? 'a program you funded is paused' : null),
    lesson: c => ({ headline: 'Committed capital', lines: [c.megaprojectSunk || '', 'Money already spent on completed stages is not automatically refunded.', 'Completed infrastructure remains active.'], asks: ['What happens if I stop funding it?'], surface: 'inline' }) },
  { id: 'factions', title: 'Stakeholders', category: 'advanced', tier: 'secondary', priority: 5, minLevel: 3, requires: [], directoryId: 'factions', askPrompt: 'Who matters in this region?', related: ['contracts'],
    relevant: c => (c.stakeholder ? 'a regional group has asked for something' : null),
    lesson: c => ({ headline: 'Regional stakeholders', lines: [c.stakeholder || '', 'Groups support or oppose moves based on what they want for their region — helping one can worry another.'], asks: ['Who matters in this region?'], surface: 'card' }) },
  { id: 'diplomacy', title: 'Negotiation', category: 'rivals', tier: 'secondary', priority: 5, minLevel: 3, requires: ['rivals'], directoryId: 'rivals', askPrompt: 'What deal could I make with my rival?', related: ['rivals'],
    relevant: c => (c.diplomacyOpportunity ? 'a deal is possible' : null),
    lesson: c => ({ headline: `You can negotiate with ${c.rivalName}`, lines: [c.diplomacyOpportunity || '', `Deals can trade money, restraint or temporary safety. ${c.rivalName} judges a deal by what it actually gains and gives up.`], surface: 'card' }) },
  { id: 'team_mode', title: 'Your team', category: 'basics', tier: 'core', priority: 3, minLevel: 2, requires: [], directoryId: 'team', askPrompt: 'What is my teammate doing?', related: [],
    relevant: c => (c.teamMode && c.teamMission ? `team mission: ${c.teamMission}` : null),
    lesson: c => ({ headline: 'Playing as a team', lines: [`Shared goal: ${c.teamMission}.${c.teamRole ? ` Your role: ${c.teamRole}.` : ''}`, 'Your teammate plays their own turns toward the same goal.'], surface: 'inline' }) },
  { id: 'copilot', title: 'Co-Pilot control', category: 'advanced', tier: 'secondary', priority: 4, minLevel: 1, requires: [], directoryId: 'copilot', askPrompt: 'What is the Co-Pilot doing?', related: [],
    relevant: c => (c.copilotControlling ? 'the Co-Pilot is playing your turn' : null),
    lesson: () => ({ headline: 'The Co-Pilot is playing this turn', lines: ['It follows your plan and the same rules you do. Take Control at any time — nothing here changes who is in charge.'], asks: ['What is the Co-Pilot doing?'], surface: 'inline' }) },
  { id: 'setback', title: 'Setbacks', category: 'strategy', tier: 'secondary', priority: 2, minLevel: 2, requires: [], directoryId: 'regions', askPrompt: 'How can I recover?', related: ['regional_control'],
    relevant: c => (c.lostRegion ? `you lost ${c.lostRegion}` : null),
    lesson: c => ({ headline: `${c.lostRegion} was lost`, lines: [`${c.rivalName}'s stake there overtook yours. You can reinvest, build elsewhere, or change strategy — retaking it is not always best.`], asks: ['How can I recover?'], surface: 'card' }) },
  { id: 'endgame', title: 'Endgame', category: 'strategy', tier: 'core', priority: 3, minLevel: 2, requires: ['win_condition'], directoryId: 'win', askPrompt: 'Who is winning and why?', related: ['win_condition'],
    // V9.9 (SECTION 20AS): daysLeft counts today, so 1 is the final day — say so.
    relevant: c => (c.daysLeft <= 3 && c.daysLeft >= 0 ? finalDayCountdownText(c.daysLeft) : null),
    lesson: c => ({ headline: c.daysLeft <= 1 ? 'Final day' : `${c.daysLeft} days left, today included`, lines: [c.leading ? `You lead on ${c.winLabel}. Protect the lead — or push it further.` : `${c.rivalName} leads on ${c.winLabel}. Focus on moves that change the final count.`, 'Long-term investments rarely pay back this late.'], asks: ['Who is winning and why?'], surface: 'inline' }) },
  // ---- V9.3 content types: explained on first encounter only ----
  { id: 'dilemmas', title: 'Strategic decisions', category: 'strategy', tier: 'secondary', priority: 3, minLevel: 2, requires: [], directoryId: 'situations', askPrompt: 'Which option should I pick?', related: ['tradeoffs', 'factions'],
    relevant: c => (c.contentDilemma ? `a strategic decision is waiting: ${c.contentDilemma}` : null),
    lesson: c => ({ headline: 'A decision with no single right answer', lines: [`${c.contentDilemma || 'This situation'} has several valid responses.`, 'Different choices favour different priorities — cash now, control, stability or long-term growth. Pick the one that fits your plan.'], asks: ['Which option should I pick?'], surface: 'card' }) },
  { id: 'strategic_opportunity', title: 'Opportunities', category: 'strategy', tier: 'secondary', priority: 4, minLevel: 3, requires: [], directoryId: 'situations', askPrompt: 'Is this opportunity worth it?', related: ['strategy'],
    relevant: c => (c.contentOpportunity ? `a time-limited opportunity opened: ${c.contentOpportunity}` : null),
    lesson: c => ({ headline: 'Opportunities are windows, not orders', lines: [`${c.contentOpportunity || 'An opportunity'} points at actions you already have.`, 'Most windows close in a few turns. Track This makes it your focus; ignoring it is a valid choice.'], asks: ['Is this opportunity worth it?'], surface: 'card' }) },
  { id: 'world_events', title: 'National events', category: 'economy', tier: 'secondary', priority: 5, minLevel: 3, requires: [], directoryId: 'situations', askPrompt: 'How does this event change my plan?', related: ['market'],
    relevant: c => (c.contentEvent ? `a national event is changing conditions: ${c.contentEvent}` : null),
    lesson: c => ({ headline: 'The country changes under you', lines: [`${c.contentEvent || 'A national event'} temporarily changes prices, travel or challenges.`, 'Events do not pick winners — they shift which moves are worth making for a few days.'], asks: ['How does this event change my plan?'], surface: 'inline' }) }
];

export const LEARNING_CONCEPT_BY_ID: Record<string, LearningConceptDefinition> = Object.fromEntries(LEARNING_CONCEPTS.map(c => [c.id, c]));

// ---- Events → concept progress (mastery through evidence, never quizzes) -----------------------------------

export type LearningEventKind = 'shown' | 'dismiss' | 'dismiss_class' | 'used' | 'blocked' | 'ask' | 'match_start' | 'reset' | 'welcome' | 'basics_step' | 'force';

export function applyLearningEvent(stateIn: PlayerLearningState, ev: { kind: LearningEventKind; conceptId?: string | null; turn: number; detail?: string; category?: LearningCategory; welcome?: PlayerLearningState['welcome']; step?: number | null }): PlayerLearningState {
  const st: PlayerLearningState = { ...stateIn, concepts: { ...stateIn.concepts }, revision: stateIn.revision + 1 };
  const cid = ev.conceptId && LEARNING_CONCEPT_BY_ID[ev.conceptId] ? ev.conceptId : null;
  const cs = cid ? { ...(st.concepts[cid] || newConceptState()) } : null;
  const log = (detail: string) => { st.events = [...st.events, { turn: ev.turn, kind: ev.kind, conceptId: cid, detail }].slice(-LEARNING_LIMITS.events); };
  switch (ev.kind) {
    case 'shown':
      if (cs) { if (cs.status === 'unseen') cs.status = 'introduced'; cs.firstSeenTurn = cs.firstSeenTurn ?? ev.turn; cs.firstRelevantTurn = cs.firstRelevantTurn ?? ev.turn; cs.lastHintTurn = ev.turn; }
      st.recentHints = [...st.recentHints, { id: cid || 'help', turn: ev.turn, surface: 'card' as LearningSurface }].slice(-LEARNING_LIMITS.recentHints);
      st.lastHintTurn = ev.turn; st.sessionHintsShown += 1; st.totalHintsShown += 1; st.activeLessonId = cid;
      log(ev.detail || 'shown'); break;
    case 'dismiss':
      if (cs) { cs.dismissed = true; if (cs.status === 'unseen') cs.status = 'introduced'; }
      if (cid) st.completedLessons = Array.from(new Set([...st.completedLessons, cid])).slice(-LEARNING_LIMITS.completed);
      if (st.activeLessonId === cid) st.activeLessonId = null; if (st.forcedLessonId === cid) st.forcedLessonId = null;
      log('dismissed'); break;
    case 'dismiss_class':
      if (ev.category && !st.dismissedClasses.includes(ev.category)) st.dismissedClasses = [...st.dismissedClasses, ev.category];
      if (cs) cs.dismissed = true; st.activeLessonId = null; st.forcedLessonId = null; log(`class ${ev.category}`); break;
    case 'used':
      if (cs) {
        cs.firstUsedTurn = cs.firstUsedTurn ?? ev.turn; cs.successfulUses += 1;
        cs.masteryEvidence = [...cs.masteryEvidence, `${ev.detail || 'used'} (turn ${ev.turn})`].slice(-LEARNING_LIMITS.evidence);
        cs.status = cs.successfulUses >= 4 ? 'mastered' : cs.successfulUses >= 2 ? 'understood' : 'practiced';
      }
      log(ev.detail || 'used'); break;
    case 'blocked':
      if (cs) { cs.mistakeCount += 1; cs.helpLevel = Math.min(4, cs.helpLevel + 1); }
      log(ev.detail || 'blocked'); break;
    case 'ask': log(ev.detail || 'ask'); break;
    case 'match_start': st.matchesStarted += 1; st.sessionHintsShown = 0; st.activeLessonId = null; st.forcedLessonId = null; log('match start'); break;
    case 'reset': return { ...createEmptyLearningState(), welcome: 'started', matchesStarted: stateIn.matchesStarted, revision: stateIn.revision + 1, events: [{ turn: ev.turn, kind: 'reset', conceptId: null, detail: 'reset' }] };
    case 'welcome': st.welcome = ev.welcome || 'started'; st.skipGuidance = ev.welcome === 'skipped'; st.basicsStep = ev.welcome === 'basics' ? 0 : null; log(`welcome ${st.welcome}`); break;
    case 'basics_step': st.basicsStep = ev.step ?? null; if (ev.step === null) st.welcome = 'started'; log(`basics ${ev.step}`); break;
    case 'force': if (cid) { st.forcedLessonId = cid; if (cs) { cs.dismissed = false; } } log('show again'); break;
  }
  if (cid && cs) st.concepts[cid] = cs;
  return st;
}

// ---- Deriving learning events from real state changes (event-driven; tiny snapshot) ----------------------

export interface LearningSnapshot { turn: number; humanTurn: boolean; region: string; apUsed: number; inventory: number; cash: number; myDeposits: number; regionsControlled: number; contractsActive: number; contractsDone: number; loans: number; strategy: boolean; copilot: boolean; lostRegions: string[] }

export function deriveLearningUses(prev: LearningSnapshot | null, next: LearningSnapshot): Array<{ conceptId: string; detail: string }> {
  if (!prev) return [];
  const out: Array<{ conceptId: string; detail: string }> = [];
  if (prev.humanTurn && next.humanTurn && next.turn === prev.turn) {
    if (next.region !== prev.region) out.push({ conceptId: 'travel', detail: `travelled ${prev.region}→${next.region}` });
    if (next.apUsed > prev.apUsed) out.push({ conceptId: 'action_points', detail: `used ${next.apUsed - prev.apUsed} action(s)` });
    if (next.inventory < prev.inventory && next.cash > prev.cash) out.push({ conceptId: 'market', detail: `sold ${prev.inventory - next.inventory} item(s)` });
    if (next.myDeposits > prev.myDeposits) out.push({ conceptId: 'regional_control', detail: `staked $${next.myDeposits - prev.myDeposits}` });
    if (next.contractsActive > prev.contractsActive) out.push({ conceptId: 'contracts', detail: 'accepted a contract' });
    if (next.contractsDone > prev.contractsDone) out.push({ conceptId: 'contracts', detail: 'completed a contract' });
    if (next.loans !== prev.loans) out.push({ conceptId: 'loans', detail: next.loans > prev.loans ? 'took a loan' : 'repaid a loan' });
  }
  if (prev.humanTurn && !next.humanTurn) out.push({ conceptId: 'end_turn', detail: 'ended the turn' });
  if (!prev.strategy && next.strategy) out.push({ conceptId: 'strategy', detail: 'set a strategy' });
  return out;
}

// ---- The selector: 0 or 1 learning moment (Parts 22–25, 98–99) ------------------------------------------------

export interface LearningMoment { conceptId: string; title: string; category: LearningCategory; lesson: LearningLesson; reason: string; directoryId: string; askPrompt: string; forced: boolean }
export interface LearningSelection { moment: LearningMoment | null; level: number; mode: LearningMode; eligible: Array<{ id: string; reason: string }>; suppressed: Array<{ id: string; reason: string }>; budget: { thisTurn: number; window: number; max: number } }

export function selectNextLearningMoment(ctx: LearningContext, learning: PlayerLearningState, settings: any, presentation: string): LearningSelection {
  const mode = resolveLearningMode(settings, learning);
  const level = resolveLearningLevel(mode, presentation);
  const eligible: LearningSelection['eligible'] = []; const suppressed: LearningSelection['suppressed'] = [];
  const thisTurn = learning.recentHints.filter(h => h.turn === ctx.turn).length;
  const windowCount = learning.recentHints.filter(h => ctx.turn - h.turn < LEARNING_LIMITS.windowTurns).length;
  const budget = { thisTurn, window: windowCount, max: LEARNING_LIMITS.perTurn };
  const mk = (d: LearningConceptDefinition, reason: string, forced: boolean): LearningMoment => ({ conceptId: d.id, title: d.title, category: d.category, lesson: d.lesson(ctx), reason, directoryId: d.directoryId, askPrompt: d.askPrompt, forced });
  // "Show this lesson again" is an explicit request — always honoured, any mode.
  if (learning.forcedLessonId && LEARNING_CONCEPT_BY_ID[learning.forcedLessonId]) {
    const d = LEARNING_CONCEPT_BY_ID[learning.forcedLessonId];
    return { moment: mk(d, 'you asked to see this lesson again', true), level, mode, eligible: [{ id: d.id, reason: 'requested' }], suppressed, budget };
  }
  // V10.1 (SECTION 20BE): the "matches are not saved automatically" lesson is the one lesson that may take the place of a lesson still on screen: a
  // player who never presses "Got it" on Current Focus would otherwise never see it. It still waits for the welcome / tour, a decision, a busy window,
  // a guidance level of 2 or more and its own dismissal ("Not now" / "Don't ask again" are its own switches, so "Don't show tips like this" on another lesson does not silence it); it is never forced on anyone who turned guidance off.
  if (ctx.v101SafetyNudge === true && ctx.isHumanTurn && level >= 2 && learning.welcome !== 'pending' && learning.basicsStep === null && !ctx.decisionActive && !ctx.criticalActive && !ctx.playerBusy) {
    const safety = LEARNING_CONCEPT_BY_ID.save_safety;
    if (safety && !learning.concepts.save_safety?.dismissed) return { moment: mk(safety, 'matches are not saved automatically and Autosave & Resume is off', false), level, mode, eligible: [{ id: safety.id, reason: 'save lesson due' }], suppressed, budget };
  }
  // The lesson already on screen stays until dismissed or no longer relevant (no stacking, no flicker).
  const active = learning.activeLessonId ? LEARNING_CONCEPT_BY_ID[learning.activeLessonId] : null;
  if (active && level >= active.minLevel && !learning.concepts[active.id]?.dismissed) {
    const why = active.relevant(ctx);
    if (why && (learning.concepts[active.id]?.status || 'unseen') === 'introduced') return { moment: mk(active, why, false), level, mode, eligible: [{ id: active.id, reason: why }], suppressed, budget };
  }
  if (level === 0) return { moment: null, level, mode, eligible, suppressed: [{ id: '*', reason: mode === 'off' ? 'guided learning is off / skipped' : 'expert presentation' }], budget };
  if (learning.welcome === 'pending' || learning.basicsStep !== null) return { moment: null, level, mode, eligible, suppressed: [{ id: '*', reason: 'welcome / basics in progress' }], budget };
  const candidates = [...LEARNING_CONCEPTS].sort((a, b) => a.priority - b.priority || LEARNING_CONCEPTS.indexOf(a) - LEARNING_CONCEPTS.indexOf(b));
  for (const d of candidates) {
    const cs = learning.concepts[d.id];
    const status = cs?.status || 'unseen';
    if (status !== 'unseen') { suppressed.push({ id: d.id, reason: `already ${status}` }); continue; }
    if (cs?.dismissed) { suppressed.push({ id: d.id, reason: 'dismissed' }); continue; }
    if (learning.dismissedClasses.includes(d.category) && d.priority > 2) { suppressed.push({ id: d.id, reason: `tips like this turned off (${d.category})` }); continue; }
    if (d.minLevel > level) { suppressed.push({ id: d.id, reason: `needs guidance level ${d.minLevel} (current ${level})` }); continue; }
    const missing = d.requires.filter(r => (learning.concepts[r]?.status || 'unseen') === 'unseen');
    if (missing.length) { suppressed.push({ id: d.id, reason: `learn ${missing.join(', ')} first` }); continue; }
    const why = d.relevant(ctx);
    if (!why) { suppressed.push({ id: d.id, reason: 'not relevant right now' }); continue; }
    const critical = d.priority <= 2;
    if ((ctx.decisionActive || ctx.criticalActive) && !critical) { suppressed.push({ id: d.id, reason: 'a decision needs your attention first' }); continue; }
    if (ctx.playerBusy && !critical) { suppressed.push({ id: d.id, reason: 'you are in the middle of something' }); continue; }
    if (!critical && (thisTurn >= LEARNING_LIMITS.perTurn || windowCount >= LEARNING_LIMITS.perWindow)) { suppressed.push({ id: d.id, reason: `hint budget used (${thisTurn} this turn, ${windowCount} recently)` }); continue; }
    eligible.push({ id: d.id, reason: why });
  }
  const first = eligible[0] ? LEARNING_CONCEPT_BY_ID[eligible[0].id] : null;
  return { moment: first ? mk(first, eligible[0].reason, false) : null, level, mode, eligible, suppressed, budget };
}

// ---- Blocked-action help with escalation (Parts 26–28, 55–56) --------------------------------------------------

export interface BlockedActionHelp { kind: string; why: string; need: string | null; how: string[]; asks: string[]; nav: IntentNavAction | null; level: number; conceptId: string | null }

/** Turns a canonical blocker message into WHY / WHAT YOU NEED / HOW TO GET IT. Level escalates with repeats. */
export function buildBlockedActionHelp(kind: string, blocker: string, ctx: { cash: number; currentRegion: string; currentRegionName: string; loansPossible: boolean; inventoryCount: number }, helpLevel: number): BlockedActionHelp {
  const text = String(blocker || 'This action is not available right now.');
  const nums = (text.match(/\$?[\d,]+/g) || []).map(x => Number(x.replace(/[$,]/g, ''))).filter(n => Number.isFinite(n));
  let need: string | null = null; const how: string[] = []; const asks: string[] = []; let nav: IntentNavAction | null = null; let conceptId: string | null = null;
  if (/standing/i.test(text)) {
    conceptId = 'standing';
    const [req, have] = nums; need = req !== undefined ? `${req} standing (you have ${have ?? 0})` : 'more regional standing';
    how.push(`Complete ${ctx.currentRegionName} challenges`, 'Complete regional contracts');
    if (helpLevel >= 2) how.push('Standing is your reputation in a region — it grows as you do work there.');
    nav = navAction('challenges', `Show ${ctx.currentRegion} actions`); asks.push('How do I increase my standing?');
  } else if (/\$|cash|afford|money/i.test(text)) {
    conceptId = 'cash_vs_networth';
    const req = nums[0]; const short = req !== undefined ? Math.max(0, req - ctx.cash) : null;
    need = short !== null ? `$${short.toLocaleString('en-AU')} more (you have $${Math.round(ctx.cash).toLocaleString('en-AU')})` : 'more cash';
    if (ctx.inventoryCount > 0) how.push('Sell resources');
    how.push('Win a challenge', 'Complete a contract');
    if (ctx.loansPossible) how.push('Take a loan (costs interest daily)');
    nav = ctx.inventoryCount > 0 ? navAction('market', 'Open Market') : navAction('challenges', 'Show challenges'); asks.push('How do I make money?');
  } else if (/equipment/i.test(text)) {
    conceptId = 'contracts'; need = text.replace(/^.*equipment:\s*/i, '');
    how.push('Buy the equipment in the Shop'); nav = navAction('shop', 'Open Shop'); asks.push('Where do I get this equipment?');
  } else if (/action/i.test(text)) {
    conceptId = 'action_points'; need = 'an Action'; how.push('End your turn — Actions refresh next turn'); if (helpLevel >= 2) how.push('An Action Override buys one extra action for cash.');
    asks.push('How do Actions work?');
  } else if (/objective/i.test(text)) {
    conceptId = 'contracts'; need = 'every contract objective completed'; how.push('Use Deliver / Progress in the target region'); nav = navAction('contracts', 'Open Contracts'); asks.push('How do I complete this contract?');
  } else {
    how.push('Ask the game for the options available right now'); asks.push('Why is this blocked?');
  }
  if (helpLevel >= 3 && !asks.includes('Why is this blocked?')) asks.push('Why is this blocked?');
  return { kind, why: text, need, how: how.slice(0, helpLevel >= 1 ? 4 : 2), asks, nav: helpLevel >= 1 ? nav : nav, level: Math.min(4, helpLevel), conceptId };
}

/** One-line result after the FIRST use of a concept (after-action learning, real values). */
export function buildFirstUseConfirmation(conceptId: string, ctx: LearningContext, detail: string): LearningLesson | null {
  switch (conceptId) {
    case 'travel': return { headline: `You arrived in ${ctx.currentRegionName}`, lines: ['Being in a region unlocks its local challenges, resources and opportunities.', 'Arriving collects one local resource when your inventory has room - sell it for cash.' /* V10.1 (SECTION 20BE) */], surface: 'after_action' };
    case 'regional_control': return { headline: `You staked in ${ctx.currentRegionName}`, lines: [`Cash is now ${glMoney(ctx.cash)}. ${ctx.controllerHere === 'you' ? `You control ${ctx.currentRegionName} while your stake is the largest.` : 'Your stake is not yet the largest here.'}`, 'The tradeoff: that cash is tied up and not available for other moves.'], surface: 'after_action' };
    case 'market': return { headline: 'Sold', lines: [`${detail}. Cash is now ${glMoney(ctx.cash)}.`, 'Prices move daily — timing a sale is part of the game.'], surface: 'after_action' };
    case 'contracts': return { headline: /completed/.test(detail) ? 'Contract complete' : 'Contract accepted', lines: [/completed/.test(detail) ? `Reward credited — cash is now ${glMoney(ctx.cash)}.` : 'The deadline now counts down. Deliver what it needs in the target region.'], surface: 'after_action' };
    case 'loans': return { headline: /repaid/.test(detail) ? 'Loan repaid' : 'Loan taken', lines: [/repaid/.test(detail) ? 'Its daily interest stops.' : 'Interest is charged every day until you repay it.'], surface: 'after_action' };
    default: return null;
  }
}

// ---- Mechanics Directory: the canonical long-form reference (lessons deep-link here; no duplicate glossary) ----

export interface MechanicsDirectoryEntry { id: string; icon: string; title: string; body: string; settingsTab?: SettingsHubTabId; settingsLabel?: string }

export const MECHANICS_DIRECTORY_ENTRIES: MechanicsDirectoryEntry[] = [
  // V9.9 (SECTION 20AS): the last two sentences of this entry say when a match really ends.
  { id: 'win', icon: '🏁', title: 'Win Conditions', body: `The match ends after the configured number of days. The winner has the most cash (net of loans), the highest net worth, the most controlled regions, or the most challenge points — whichever the match uses. Cash is money available now; net worth also counts resources, investments and equipment. If the main measure ties exactly, the tie-breakers you set decide it; if every one ties, the win goes to you (there is no overtime and no draw). The last day you play is one short of the Game Length (day 29 of 30): the header shows FINAL DAY on it. A match can also end early: by bankruptcy (cash under $50 at three day-ends in a row; a team match started before V10.1 counted team cash after loans) or by the mercy rule (one side 5-to-1 ahead on the win condition for five days in a row; it is announced every day and does not apply in Single Player, Grand Tour or scenarios, or while Secret objectives & Final Stretch is on).`, settingsTab: 'economy', settingsLabel: 'Configure Win Condition' },
  { id: 'focus', icon: '🎯', title: 'Current Focus, Strategy & Recommendations', body: 'Your Strategy is the larger multi-turn plan; Current Focus is the part you are working on now. The Recommended Action is one useful move for that focus — advice, never a requirement. Other Useful Options serve different priorities, and Why? / What If? explain and preview them without changing the match.' },
  { id: 'action_limits', icon: '⏱️', title: 'Turns, Actions & Overrides', body: 'Each turn you get a set number of Actions; most major moves use one, selling and loans use none. End Turn passes play on and your Actions refresh next turn. An Action Override buys one extra action for cash; each further override the same day costs 1.5× more.', settingsTab: 'gameplay', settingsLabel: 'Configure Action Limits' },
  { id: 'regions', icon: '🗺️', title: 'Regions, Travel, Standing & Control', body: `Travel uses an Action and cash (neighbouring regions are cheaper) and collects a local resource. Standing is your reputation in a region — it unlocks contracts and better terms. Control is separate: the largest regional stake (at least $${REGION_MIN_CONTROL_STAKE}) controls a region, and a rival must out-stake you to take it. Staked cash is tied up; cashing out (if enabled) returns 50%.` },
  { id: 'challenges', icon: '🎰', title: 'Challenges & Wagers', body: 'Each region has challenges. Win and you receive your wager times the challenge multiplier, less when the odds favour you (full pay up to 50% odds, about half at 85%); lose and you lose the wager. You can retry until you succeed; each challenge pays out once per season (7 days). Double or Nothing, when it is switched on, is an even-odds gamble on your last reward.', settingsTab: 'gameplay', settingsLabel: 'Configure Challenges' },
  { id: 'resources', icon: '📦', title: 'Resources & Market', body: 'Travel collects regional resources. Selling uses the day\'s market price, which drifts and swings with market trends; buying from the Resource Market uses an Action and costs that price (never less than the base price) plus a tariff, usually 10%, and 1% more for every unit you buy. Resources count toward net worth while you hold them.' },
  { id: 'contracts', icon: '📜', title: 'Regional Contracts', body: 'A contract has requirements to accept (cash on hand, sometimes standing or equipment), objectives to deliver (resources in a region, capital, infrastructure or days of presence), a deadline that starts when you accept, and a reward. Deliver / Progress hands over what you have; the reward pays when every objective is complete.' },
  { id: 'infrastructure', icon: '🏗️', title: 'Infrastructure & Investments', body: 'Infrastructure and regional investments use capital now for benefits over many turns. They can shape how a region develops; late in a match they rarely pay back.' },
  { id: 'loans', icon: '🏦', title: 'Loans & Debt', body: 'An emergency loan gives $500 now and charges 25% of the principal per day until you repay it (repaying the same day still costs one day). Outstanding loans are subtracted from cash for a cash victory and from net worth.', settingsTab: 'economy', settingsLabel: 'Configure Loans' },
  { id: 'rivals', icon: '🤖', title: 'Rivals, Reactions & Negotiation', body: 'Rivals play by the same rules. Your moves can change what they do next — and regions and stakeholders react too. When negotiation is available you can trade money, restraint or temporary safety; a rival judges a deal by what it actually gains and gives up.' },
  { id: 'factions', icon: '🏛️', title: 'Regional Stakeholders', body: 'Influential groups in each region want different things. Supporting one can worry another; their requests are optional opportunities, not quests you must finish.' },
  { id: 'team', icon: '🤝', title: 'Team Mode', body: 'Teammates share a goal and play their own turns. Shared resources and team rules (governance) may require approval for some spending.', settingsTab: 'aiTeams', settingsLabel: 'Configure Team Brain' },
  { id: 'copilot', icon: '🧭', title: 'Co-Pilot, Guardian & Assistance', body: 'Guide mode explains and recommends; it never acts for you. The Co-Pilot only plays when you choose it, and you can Take Control at any time. Guardian stops only the serious mistakes you configured — many legal moves are still your call.', settingsTab: 'aiTeams', settingsLabel: 'Co-Pilot settings' },
  { id: 'situations', icon: '🗺', title: 'Situations: Decisions, Events & Opportunities', body: 'Each match draws a small, different set of situations from the world\'s actual condition: contract offers that expire, strategic decisions with several valid answers, national and rare events that shift prices or travel for a few days, multi-stage crises that reward preparation, and opportunities that point at actions you already have. Budgets and cooldowns keep them rare enough to matter.' },
  { id: 'adaptive', icon: '⚖️', title: 'Fairness & Adaptive AI', body: 'Under Strictly Equal and Smarter Decisions Only, the AI plays with exactly your numbers — harder AI plans better, it does not get richer. Catch-up effects apply only if you opt into adaptive handicaps.', settingsTab: 'aiTeams', settingsLabel: 'Configure Adaptive AI' },
  // V10.1 (SECTION 20BE): the one lesson about saving needed somewhere to point.
  { id: 'saving', icon: '💾', title: 'Saving & Autosave', body: 'Autosave & Resume keeps a copy of your match in this browser as you play and puts a "Resume match" card on the main menu (Settings, on by default); starting another match or loading a file replaces that copy, and the game asks first. To keep a match somewhere else, use Save / Load (a button on the PLAY screen, or Ctrl+S): it downloads a save file you can load later from the main menu. "Warn before closing the tab" is a separate switch.' },
];

export const MechanicsDirectoryEntries: React.FC<{ theme: any; focusId: string | null; onConfigure: (tab: SettingsHubTabId) => void; onAsk?: (q: string) => void }> = ({ theme, focusId, onConfigure }) => {
  useEffect(() => {
    if (!focusId || typeof document === 'undefined') return;
    const t = window.setTimeout(() => { const el = document.getElementById(`mech-${focusId}`); if (el) { el.scrollIntoView?.({ behavior: v101ScrollBehavior(), block: 'start' }); (el as HTMLElement).focus?.(); } }, 80); // V10.1 (SECTION 20BF): was 'smooth' even with Reduce Motion on
    return () => window.clearTimeout(t);
  }, [focusId]);
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="mechanics-directory">
      {MECHANICS_DIRECTORY_ENTRIES.map(e => (
        <section key={e.id} id={`mech-${e.id}`} tabIndex={-1} aria-current={focusId === e.id ? 'true' : undefined} aria-labelledby={`mech-h-${e.id}`} className={`p-4 rounded-lg border ${theme.border} space-y-2 ${focusId === e.id ? 'ring-2 ring-amber-400' : ''}`} data-testid={`mech-${e.id}`}>
          <h4 id={`mech-h-${e.id}`} className="font-bold text-sm">{e.icon} {e.title}</h4>
          <p className="text-xs opacity-80 leading-relaxed">{e.body}</p>
          {e.settingsTab && <button type="button" onClick={() => onConfigure(e.settingsTab!)} className={`text-xs ${theme.buttonSecondary} px-2 py-1 rounded`}>{e.settingsLabel || 'Configure'} →</button>}
        </section>
      ))}
    </div>
  );
};

// ---- PLAY surfaces ---------------------------------------------------------------------------------------------

const GuidedWelcomeCardView: React.FC<{ theme: any; onStart: () => void; onBasics: () => void; onSkip: () => void }> = ({ theme, onStart, onBasics, onSkip }) => (
  <section aria-labelledby="gl-welcome-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow}`} data-testid="gl-welcome">
    <h2 id="gl-welcome-h" className="text-lg font-extrabold">Welcome to {V100_GAME_NAME}</h2>{/* V10.0 (SECTION 20AY, F4): the game's own name (it said "Australia Game") */}
    <p className="text-sm opacity-90">Build your position across Australia, outplay your rivals, and complete the match objective. I'll explain mechanics when they become relevant.</p>
    <div className="flex flex-wrap gap-2 mt-3">
      <button type="button" className={`${theme.button} px-4 py-1.5 rounded-lg text-sm font-bold`} onClick={onStart} data-testid="gl-start">Start Playing</button>
      <button type="button" className={`${theme.buttonSecondary} px-3 py-1.5 rounded-lg text-sm`} onClick={onBasics} data-testid="gl-basics">Show Me the Basics</button>
      <button type="button" className="px-3 py-1.5 rounded-lg text-sm underline opacity-80" onClick={onSkip} data-testid="gl-skip">Skip Guidance</button>
    </div>
  </section>
);
/** V9.6 (SECTION 20AM): memoised — skips renders whose props did not change (counted by the render counter). */
export const GuidedWelcomeCard = React.memo(withRenderCount('GuidedWelcomeCard', GuidedWelcomeCardView));

export const GUIDED_BASICS_STEPS: Array<{ target: LearningCoachTarget; headline: string; line: string }> = [
  { target: 'focus', headline: '1 / 4 · Current Focus', line: 'What matters most right now. Your plan, in one line.' },
  { target: 'recommended', headline: '2 / 4 · Recommended Action', line: 'One useful move — advice, not an order. Other options sit below it.' },
  { target: 'map', headline: '3 / 4 · The map', line: 'Where you are and where you can travel. Each region has its own opportunities.' },
  { target: 'end_turn', headline: '4 / 4 · End Turn', line: 'When you are out of Actions, end the turn. They refresh on your next turn.' }
];

export interface LearningCardHandlers { onDismiss: () => void; onDismissClass?: () => void; onNav?: (nav: IntentNavAction) => void; onAsk: (q: string) => void; onLearnMore: (directoryId: string) => void }

/** A single lesson (inline hint, coach callout, card or after-action). Not modal; never traps focus. */
export const LearningCard: React.FC<{ theme: any; lesson: LearningLesson; directoryId?: string | null; title?: string; h: LearningCardHandlers; testId?: string; compact?: boolean }> = ({ theme, lesson, directoryId, h, testId = 'gl-lesson', compact }) => (
  <aside role="note" aria-label={`Guided learning: ${lesson.headline}`} className={`rounded-lg border-2 border-sky-500/60 ${theme.card} px-3 py-2 text-sm ${compact ? '' : 'mt-2'}`} data-testid={testId} data-surface={lesson.surface || 'card'}>
    <div className="flex items-start gap-2">
      <span aria-hidden="true">💡</span>
      <div className="flex-1 min-w-0">
        <div className="font-bold">{lesson.headline}</div>
        {lesson.lines.filter(Boolean).map((l, k) => <p key={k} className="text-xs opacity-90">{l}</p>)}
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-xs">
          {lesson.action?.nav && h.onNav && <button type="button" className={`${theme.buttonSecondary} px-2 py-0.5 rounded`} onClick={() => h.onNav!(lesson.action!.nav!)}>{lesson.action.label}</button>}
          {(lesson.asks || []).map(q => <button key={q} type="button" className="underline" onClick={() => h.onAsk(q)}>{q}</button>)}
          {directoryId && <button type="button" className="underline" onClick={() => h.onLearnMore(directoryId)} data-testid="gl-learn-more">Learn More</button>}
          <button type="button" className="underline opacity-80" onClick={h.onDismiss} data-testid="gl-dismiss">Got it</button>
          {h.onDismissClass && <button type="button" className="underline opacity-60" onClick={h.onDismissClass}>Don't show tips like this</button>}
        </div>
      </div>
    </div>
  </aside>
);

/** WHY BLOCKED / WHAT YOU NEED / HOW TO GET IT (Part 27). */
export const BlockedHelpCard: React.FC<{ theme: any; help: BlockedActionHelp; onNav: (nav: IntentNavAction) => void; onAsk: (q: string) => void; onDismiss: () => void; onLearnMore: (id: string) => void }> = ({ theme, help, onNav, onAsk, onDismiss, onLearnMore }) => (
  <aside role="status" aria-live="polite" className={`rounded-lg border-2 border-amber-500/70 ${theme.card} px-3 py-2 text-sm`} data-testid="gl-blocked-help" data-level={help.level}>
    <div className="font-bold">Not yet possible</div>
    <p className="text-xs"><span className="font-semibold">Why: </span>{help.why}</p>
    {help.need && <p className="text-xs"><span className="font-semibold">You need: </span>{help.need}</p>}
    {help.how.length > 0 && <div className="text-xs"><span className="font-semibold">How to get it:</span><ul className="list-disc pl-5">{help.how.map(x => <li key={x}>{x}</li>)}</ul></div>}
    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-xs">
      {help.nav && <button type="button" className={`${theme.buttonSecondary} px-2 py-0.5 rounded`} onClick={() => onNav(help.nav!)}>{help.nav.label}</button>}
      {help.asks.map(q => <button key={q} type="button" className="underline" onClick={() => onAsk(q)}>{q}</button>)}
      {help.conceptId && LEARNING_CONCEPT_BY_ID[help.conceptId] && <button type="button" className="underline" onClick={() => onLearnMore(LEARNING_CONCEPT_BY_ID[help.conceptId!].directoryId)}>Learn More</button>}
      <button type="button" className="underline opacity-80" onClick={onDismiss}>Dismiss</button>
    </div>
  </aside>
);

// ---- INTELLIGENCE: Learn centre ---------------------------------------------------------------------------------

const LEARN_CATEGORY_LABEL: Record<LearningCategory, string> = { basics: 'Basics', economy: 'Economy', regions: 'Regions', strategy: 'Strategy', rivals: 'Rivals', contracts: 'Contracts', advanced: 'Advanced Systems' };

export const GuidedLearnCenter: React.FC<{ theme: any; learning: PlayerLearningState; mode: LearningMode; onMode: (m: LearningMode) => void; onShowAgain: (id: string) => void; onLearnMore: (dir: string) => void; onAsk: (q: string) => void; onReset: () => void; available: (id: string) => boolean }> = ({ theme, learning, mode, onMode, onShowAgain, onLearnMore, onAsk, onReset, available }) => {
  const [open, setOpen] = useState<LearningCategory | null>(null);
  const cats = LEARNING_CATEGORIES.map(cat => {
    const list = LEARNING_CONCEPTS.filter(c => c.category === cat && available(c.id));
    return { cat, list, discovered: list.filter(c => (learning.concepts[c.id]?.status || 'unseen') !== 'unseen').length };
  }).filter(x => x.list.length);
  const modeIdx = LEARNING_MODE_OPTIONS.findIndex(o => o.id === mode);
  return (
    <section id="v9-intel-learn" aria-labelledby="gl-learn-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} space-y-3 text-sm`} data-testid="gl-learn-center">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="gl-learn-h" className="font-bold text-lg">🎓 Learn</h2>
        <span className="text-xs opacity-75">Guided Learning explains mechanics as they become relevant. Ask anything at any time.</span>
      </div>
      <div role="radiogroup" aria-label="Guided Learning" className="flex flex-wrap gap-1.5 text-xs" data-testid="gl-mode">
        {LEARNING_MODE_OPTIONS.map(o => <button key={o.id} type="button" role="radio" aria-checked={mode === o.id} title={o.detail} className={`px-2.5 py-1 rounded-full border ${mode === o.id ? theme.button : 'border-slate-500/50'}`} onClick={() => onMode(o.id)}>{o.label}</button>)}
        <button type="button" className="underline ml-2" disabled={modeIdx >= LEARNING_MODE_OPTIONS.length - 1} onClick={() => onMode(LEARNING_MODE_OPTIONS[Math.min(LEARNING_MODE_OPTIONS.length - 1, modeIdx + 1)].id)}>More help</button>
        <button type="button" className="underline" disabled={modeIdx <= 0} onClick={() => onMode(LEARNING_MODE_OPTIONS[Math.max(0, modeIdx - 1)].id)}>Less help</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {cats.map(({ cat, list, discovered }) => (
          <div key={cat} className={`rounded-lg border ${theme.border} p-2`}>
            <button type="button" className="w-full flex justify-between text-left" aria-expanded={open === cat} onClick={() => setOpen(o => (o === cat ? null : cat))}>
              <span className="font-semibold">{LEARN_CATEGORY_LABEL[cat]}</span><span className="text-xs opacity-75">{discovered} / {list.length} discovered</span>
            </button>
            {open === cat && (
              <ul className="mt-1 space-y-1 text-xs">
                {list.map(c => {
                  const st = learning.concepts[c.id]?.status || 'unseen';
                  return (
                    <li key={c.id} className="flex flex-wrap items-center gap-2">
                      <span className="flex-1 min-w-[8rem]">{c.title} <span className="opacity-60">· {st === 'unseen' ? 'not yet seen' : st}</span></span>
                      <button type="button" className="underline" onClick={() => onShowAgain(c.id)}>Show lesson</button>
                      <button type="button" className="underline" onClick={() => onLearnMore(c.directoryId)}>Learn More</button>
                      <button type="button" className="underline" onClick={() => onAsk(c.askPrompt)}>Ask</button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </div>
      <button type="button" className="text-xs underline opacity-80" onClick={onReset} data-testid="gl-reset">Reset Guided Learning</button>
    </section>
  );
};

// ---- LAB: Guided Learning Inspector -------------------------------------------------------------------------------

export const GuidedLearningInspector: React.FC<{ theme: any; learning: PlayerLearningState; selection: LearningSelection; ctx: LearningContext }> = ({ theme, learning, selection, ctx }) => {
  const [open, setOpen] = useState(false);
  const label = 'text-[11px] font-semibold uppercase tracking-wider opacity-70 mt-2';
  return (
    <section aria-labelledby="gli-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs`} data-testid="gl-lab-inspector">
      <div className="flex items-center gap-2">
        <h2 id="gli-h" className="font-bold text-sm">🎓 Guided Learning Inspector</h2>
        <span className="opacity-70">mode {selection.mode} · level {selection.level} · rev {learning.revision} · hints {learning.totalHintsShown}</span>
        <button type="button" className="ml-auto underline" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Hide' : 'Inspect'}</button>
      </div>
      {open && (
        <div className="space-y-1 mt-1">
          <div><b>Active lesson:</b> {selection.moment ? `${selection.moment.conceptId} — because ${selection.moment.reason}` : 'none'}</div>
          <div><b>Hint budget:</b> {selection.budget.thisTurn}/{LEARNING_LIMITS.perTurn} this turn · {selection.budget.window}/{LEARNING_LIMITS.perWindow} in the last {LEARNING_LIMITS.windowTurns} turns · welcome {learning.welcome}{learning.skipGuidance ? ' (skipped)' : ''}</div>
          <div className={label}>Eligible</div>
          <div>{selection.eligible.map(e => `${e.id}: ${e.reason}`).join(' | ') || 'none'}</div>
          <div className={label}>Suppressed</div>
          <ul>{selection.suppressed.slice(0, 40).map(s => <li key={s.id}>{s.id}: {s.reason}</li>)}</ul>
          <div className={label}>Concept states</div>
          <ul>{Object.entries(learning.concepts).map(([id, c]) => <li key={id}>{id}: {c.status} · uses {c.successfulUses} · mistakes {c.mistakeCount} · help L{c.helpLevel}{c.dismissed ? ' · dismissed' : ''}{c.masteryEvidence.length ? ` · evidence: ${c.masteryEvidence.join('; ')}` : ''}</li>)}</ul>
          <div className={label}>Dismissed classes</div><div>{learning.dismissedClasses.join(', ') || 'none'}</div>
          <div className={label}>Recent help events</div>
          <ul>{learning.events.slice(-12).map((e, k) => <li key={k}>t{e.turn} {e.kind}{e.conceptId ? ` ${e.conceptId}` : ''} — {e.detail}</li>)}</ul>
          <div className={label}>Context used</div>
          <div className="opacity-80">turn {ctx.turn} · AP {ctx.apRemaining ?? '∞'}/{ctx.apTotal} · cash ${Math.round(ctx.cash)} · inv {ctx.inventoryCount} · region {ctx.currentRegion} · focus “{ctx.focusTitle}” · busy {String(ctx.playerBusy)} · decision {String(ctx.decisionActive)}</div>
        </div>
      )}
    </section>
  );
};

// ---- V9.2 Guided Learning self-tests --------------------------------------------------------------------------


