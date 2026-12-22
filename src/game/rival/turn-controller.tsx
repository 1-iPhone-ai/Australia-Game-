// <imports> written by `npm run imports`: do not edit this block
import React, { useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import { OVERRIDE_DAILY_CAP } from '../data/regions-challenges-goods';
import { reduceGameAction } from '../data/types';
import { setRngMasterSeed } from '../core/helpers';
import { gameStateReducer } from '../rules/actions-and-reducer';
import { computeCanonicalStateHash, initialGameState } from './decision-systems';
import { chooseReferenceBotAction, createSeededRng, createSeedGenome, createTuningMatchState, mapAiActionToGameAction } from '../advice/ask-the-game';
import { type V9SelfTestResult } from '../screens/play-experience';
import { v101RestoreGlobals, v101SnapshotGlobals } from '../core/engine-integrity';
// </imports>
// ============================================================================
// SECTION 20R: V9.6 HUMAN VS AI FIDELITY — THINK → ACT → RE-EVALUATE → KNOW WHEN TO STOP → END TURN
// ============================================================================
// A small, pure, bounded controller for ONE solo rival-AI turn. It owns no game state: the component's
// existing canonical executor (executeAiAction), decision engine (resolveSoloAiDecisionViaEngine), turn
// transition, day advance and SET_TURN remain the only things that change the match. The controller only
// decides whether the loop may continue and records what happened (ephemeral, never persisted).

/** Solo modes whose rival AI takes its own turn through performAiTurn (team modes use their own engine). */
export const isSoloRivalModeSelection = (mode: unknown): boolean => mode === 'ai' || mode === 'grand_tour' || mode === 'scenario';

/** Named limits. A valid configuration never reaches the absolute ceilings; they are last-resort invariants. */
export const V96_SOLO_AI_LIMITS = {
  /** Same failure signature this many times in one turn → that candidate is rejected for the rest of the turn. */
  MAX_SAME_SIGNATURE_FAILURES: 2,
  /** Failed attempts in a row with no commit in between → the turn ends. */
  MAX_CONSECUTIVE_FAILURES: 4,
  /** Attempts allowed per unit of successful-action capacity (failures alternate / replans). */
  RETRY_MULTIPLIER: 3,
  /** Extra attempts on top of capacity × multiplier (lets a turn with budget 1 still recover twice). */
  ATTEMPT_MARGIN: 3,
  /** Commits in a row that leave the progress fingerprint unchanged → the turn ends (zero-AP / no-op loops). */
  MAX_NO_PROGRESS_COMMITS: 3,
  /** Absolute ceilings, far above any legal configuration (12 actions/day + 3 overrides). */
  MAX_ACTION_COMMITS_PER_TURN: 40,
  MAX_DECISION_ATTEMPTS_PER_TURN: 120,
  /** A turn whose loop throws is retried at most this many times before it is safely ended. */
  MAX_FATAL_RECOVERIES_PER_TURN: 2,
  /** Canonical override grant — identical to the human USE_ACTION_OVERRIDE default (+1 action). */
  OVERRIDE_ACTIONS_GRANTED: 1,
  /** Diagnostic timeline bound. */
  TIMELINE_CAP: 60
} as const;

export type SoloAiTurnPhase = 'idle' | 'thinking' | 'acting' | 'replanning' | 'ending' | 'finished';
export type SoloAiEndReason =
  | 'budget_exhausted' | 'end_turn_selected' | 'no_legal_action' | 'consecutive_failures' | 'attempt_limit'
  | 'safety_ceiling' | 'no_progress' | 'game_over' | 'ownership_lost' | 'stale_session' | 'fatal_error' | 'watchdog_recovery';

export interface SoloAiTimelineEntry { seq: number; kind: string; detail: string; at: number }

export interface SoloAiTurnRuntime {
  turnKey: string;
  phase: SoloAiTurnPhase;
  baseBudget: number;
  effectiveBudget: number;
  successfulActions: number;
  failedAttempts: number;
  consecutiveFailures: number;
  totalDecisionAttempts: number;
  overridesUsed: number;
  rejectedSignatures: Record<string, number>;
  noProgressCommits: number;
  lastFingerprint: string | null;
  currentActionLabel: string | null;
  lastFailureLabel: string | null;
  endReason: SoloAiEndReason | null;
  endIssued: boolean;
  startedAt: number;
  lastAttemptAt: number;
  lastCommitAt: number;
  lastProgressAt: number;
  committedTypes: string[];
  timeline: SoloAiTimelineEntry[];
  seq: number;
  /**
   * V10.1 (SECTION 20BC): commits that cost the rival no action (a sale, a waived challenge). The daily budget counts
   * successfulActions - freeCommits; missing (every match before V10.1) = 0, so the budget counts every commit as before.
   */
  freeCommits?: number;
}

export function createSoloAiTurnRuntime(turnKey: string, baseBudget: number, now: number): SoloAiTurnRuntime {
  const budget = Math.max(0, Math.min(V96_SOLO_AI_LIMITS.MAX_ACTION_COMMITS_PER_TURN, Math.floor(Number(baseBudget) || 0)));
  const rt: SoloAiTurnRuntime = {
    turnKey, phase: 'thinking', baseBudget: budget, effectiveBudget: budget,
    successfulActions: 0, failedAttempts: 0, consecutiveFailures: 0, totalDecisionAttempts: 0, overridesUsed: 0,
    rejectedSignatures: {}, noProgressCommits: 0, lastFingerprint: null, currentActionLabel: null, lastFailureLabel: null,
    endReason: null, endIssued: false, startedAt: now, lastAttemptAt: now, lastCommitAt: now, lastProgressAt: now,
    committedTypes: [], timeline: [], seq: 0
  };
  soloAiLog(rt, 'AI_TURN_STARTED', `budget=${budget}`, now);
  return rt;
}

export function soloAiLog(rt: SoloAiTurnRuntime, kind: string, detail: string, at: number): void {
  rt.seq += 1;
  rt.timeline.push({ seq: rt.seq, kind, detail, at });
  if (rt.timeline.length > V96_SOLO_AI_LIMITS.TIMELINE_CAP) rt.timeline.splice(0, rt.timeline.length - V96_SOLO_AI_LIMITS.TIMELINE_CAP);
}

/** Deterministic turn key from canonical state (+ the match epoch so a load/restart never reuses a claim). */
export function computeSoloAiTurnKey(gs: { turnCounter?: number; day?: number } | null | undefined, epoch = 0): string {
  return `ai:e${epoch}:t${Number(gs?.turnCounter) || 0}:d${Number(gs?.day) || 0}`;
}

export function soloAiMaxAttempts(rt: SoloAiTurnRuntime): number {
  return Math.min(V96_SOLO_AI_LIMITS.MAX_DECISION_ATTEMPTS_PER_TURN,
    (Math.max(1, rt.effectiveBudget) + (rt.freeCommits || 0)) * V96_SOLO_AI_LIMITS.RETRY_MULTIPLIER + V96_SOLO_AI_LIMITS.ATTEMPT_MARGIN); // V10.1 (SECTION 20BC): every free commit (a sale) earns its own retries; no free commits = V10.0's number
}

/** The decision signature used to suppress retry storms (type + target + important parameters). */
export function soloAiActionSignature(action: any): string {
  const d = action?.data || {};
  const parts = [action?.type, d.region, d.resource, d.itemId, d.recipeId, d.targetActorId, d.tierId, d.loanId, d.contractId, d.projectId,
    d.challenge?.name, typeof d.amount === 'number' ? Math.round(d.amount) : undefined, typeof d.wager === 'number' ? Math.round(d.wager) : undefined];
  return parts.map(p => (p === undefined || p === null ? '' : String(p))).join(':');
}

export function soloAiIsRejected(rt: SoloAiTurnRuntime, action: any): boolean {
  return (rt.rejectedSignatures[soloAiActionSignature(action)] || 0) >= V96_SOLO_AI_LIMITS.MAX_SAME_SIGNATURE_FAILURES;
}

/** Why the loop must stop before choosing another action (null = may continue). Checked before EVERY decision. */
export function soloAiStopReason(rt: SoloAiTurnRuntime, ctx: { stale?: boolean; ownershipLost?: boolean; gameOver?: boolean } = {}): SoloAiEndReason | null {
  if (ctx.stale) return 'stale_session';
  if (ctx.ownershipLost) return 'ownership_lost';
  if (ctx.gameOver) return 'game_over';
  if (rt.successfulActions >= V96_SOLO_AI_LIMITS.MAX_ACTION_COMMITS_PER_TURN) return 'safety_ceiling';
  if (rt.totalDecisionAttempts >= V96_SOLO_AI_LIMITS.MAX_DECISION_ATTEMPTS_PER_TURN) return 'safety_ceiling';
  if (rt.successfulActions - (rt.freeCommits || 0) >= rt.effectiveBudget) return 'budget_exhausted'; // V10.1 (SECTION 20BC): a free commit (a sale) does not use one of the day's actions
  if (rt.consecutiveFailures >= V96_SOLO_AI_LIMITS.MAX_CONSECUTIVE_FAILURES) return 'consecutive_failures';
  if (rt.noProgressCommits >= V96_SOLO_AI_LIMITS.MAX_NO_PROGRESS_COMMITS) return 'no_progress';
  if (rt.totalDecisionAttempts >= soloAiMaxAttempts(rt)) return 'attempt_limit';
  return null;
}

export function soloAiRecordDecision(rt: SoloAiTurnRuntime, action: any, now: number): void {
  rt.totalDecisionAttempts += 1;
  rt.lastAttemptAt = now;
  rt.phase = 'acting';
  rt.currentActionLabel = String(action?.description || action?.type || 'action');
  soloAiLog(rt, 'AI_ACTION_SELECTED', `${action?.type || '?'} (${rt.totalDecisionAttempts}/${soloAiMaxAttempts(rt)})`, now);
}

export function soloAiRecordFailure(rt: SoloAiTurnRuntime, action: any, reason: string, now: number): void {
  rt.failedAttempts += 1;
  rt.consecutiveFailures += 1;
  const sig = soloAiActionSignature(action);
  rt.rejectedSignatures[sig] = (rt.rejectedSignatures[sig] || 0) + 1;
  rt.lastFailureLabel = String(action?.description || action?.type || 'action');
  rt.currentActionLabel = null;
  rt.phase = 'replanning';
  soloAiLog(rt, 'AI_REPLAN', `${action?.type || '?'} failed (${reason}); consecutive=${rt.consecutiveFailures}`, now);
}

/** Counts a success only after the canonical executor committed it; tracks real progress via the fingerprint. */
export function soloAiRecordCommit(rt: SoloAiTurnRuntime, action: any, fingerprint: string, now: number, free?: boolean): void {
  rt.successfulActions += 1;
  if (free === true) rt.freeCommits = (rt.freeCommits || 0) + 1; // V10.1 (SECTION 20BC): said by the executor, only in a V10.1 match
  rt.consecutiveFailures = 0;
  rt.lastCommitAt = now;
  rt.committedTypes.push(String(action?.type || '?'));
  if (rt.committedTypes.length > V96_SOLO_AI_LIMITS.MAX_ACTION_COMMITS_PER_TURN) rt.committedTypes.shift();
  if (rt.lastFingerprint !== null && fingerprint === rt.lastFingerprint) rt.noProgressCommits += 1;
  else { rt.noProgressCommits = 0; rt.lastProgressAt = now; }
  rt.lastFingerprint = fingerprint;
  soloAiLog(rt, 'AI_ACTION_COMMITTED', `${action?.type || '?'} actions=${rt.successfulActions}/${rt.effectiveBudget}`, now);
}

/** Override capacity uses the canonical grant and the canonical daily cap — never a whole extra day of actions. */
export function soloAiGrantOverride(rt: SoloAiTurnRuntime, now: number): boolean {
  if (rt.overridesUsed >= OVERRIDE_DAILY_CAP) return false;
  rt.overridesUsed += 1;
  rt.effectiveBudget = Math.min(V96_SOLO_AI_LIMITS.MAX_ACTION_COMMITS_PER_TURN, rt.effectiveBudget + V96_SOLO_AI_LIMITS.OVERRIDE_ACTIONS_GRANTED);
  soloAiLog(rt, 'AI_OVERRIDE', `+${V96_SOLO_AI_LIMITS.OVERRIDE_ACTIONS_GRANTED} → budget ${rt.effectiveBudget}`, now);
  return true;
}

/** Exactly-once finalisation gate: returns false if this turn already issued its end. */
export function soloAiBeginFinalize(rt: SoloAiTurnRuntime, reason: SoloAiEndReason, now: number): boolean {
  if (rt.endIssued) { soloAiLog(rt, 'AI_DUPLICATE_END_BLOCKED', reason, now); return false; }
  rt.endIssued = true;
  rt.endReason = reason;
  rt.phase = 'ending';
  rt.currentActionLabel = null;
  soloAiLog(rt, 'AI_TURN_FINALIZING', `reason=${reason}`, now);
  return true;
}

/** Cheap progress fingerprint over everything an AI action can legitimately change. */
export function soloAiProgressFingerprint(ai: any, gs: any): string {
  const inv = Array.isArray(ai?.inventory) ? [...ai.inventory].sort().join(',') : '';
  const deposits = gs?.regionDeposits && typeof gs.regionDeposits === 'object'
    ? Object.entries(gs.regionDeposits).map(([r, o]: [string, any]) => `${r}=${Number(o?.ai) || 0}`).join(',') : '';
  const contracts = gs?.regionalContracts && typeof gs.regionalContracts === 'object'
    ? Object.values(gs.regionalContracts).filter((c: any) => c && String(c.assignedActorId) === String(ai?.id || 'ai')).map((c: any) => `${c.id}:${c.status}:${JSON.stringify(c.objectiveProgress ?? c.progress ?? '')}`).join('|') : '';
  return [Math.round(Number(ai?.money) || 0), Number(ai?.actionsUsedThisTurn) || 0, ai?.currentRegion || '', inv,
    (ai?.investments || []).join(','), (ai?.equipment || []).join(','), (ai?.advancedLoans || []).length, Number(ai?.xp) || 0,
    Number(ai?.level) || 0, deposits, contracts].join('#');
}

/** Single-flight claim registry (ephemeral). One loop per turn key, ever. */
export interface SoloAiClaimRegistry { active: string | null; finished: string[]; fatal: Record<string, number>; duplicateStarts: number }
export function createSoloAiClaimRegistry(): SoloAiClaimRegistry { return { active: null, finished: [], fatal: {}, duplicateStarts: 0 }; }
export function claimSoloAiTurn(reg: SoloAiClaimRegistry, turnKey: string): boolean {
  if (reg.active === turnKey || reg.finished.includes(turnKey)) { reg.duplicateStarts += 1; return false; }
  reg.active = turnKey;
  return true;
}
export function isSoloAiTurnClaimed(reg: SoloAiClaimRegistry, turnKey: string): boolean {
  return reg.active === turnKey || reg.finished.includes(turnKey);
}
export function finishSoloAiTurnClaim(reg: SoloAiClaimRegistry, turnKey: string): void {
  if (reg.active === turnKey) reg.active = null;
  if (!reg.finished.includes(turnKey)) reg.finished.push(turnKey);
  if (reg.finished.length > 50) reg.finished.splice(0, reg.finished.length - 50);
}
/** A thrown turn may be retried a bounded number of times; afterwards it must be safely ended. */
export function releaseSoloAiTurnAfterFatal(reg: SoloAiClaimRegistry, turnKey: string): 'retry' | 'end_turn' {
  reg.fatal[turnKey] = (reg.fatal[turnKey] || 0) + 1;
  if (reg.active === turnKey) reg.active = null;
  return reg.fatal[turnKey] > V96_SOLO_AI_LIMITS.MAX_FATAL_RECOVERIES_PER_TURN ? 'end_turn' : 'retry';
}

export interface SoloAiLoopDeps {
  runtime: SoloAiTurnRuntime;
  /** Fresh decision from the freshest authoritative state (the caller must read refs, not a turn-start closure). */
  decide: (rejected: (action: any) => boolean) => any;
  /** Canonical execution; resolves true only when the action committed. May throw. */
  execute: (action: any) => Promise<boolean>;
  fingerprint: () => string;
  isStale: () => boolean;
  ownsTurn: () => boolean;
  isGameOver: () => boolean;
  /** Offered once the ordinary budget is used up; returns true only if a canonical override was paid. */
  tryOverride?: () => boolean;
  think?: () => Promise<void>;
  settle?: () => Promise<void>;
  onPhase?: (phase: SoloAiTurnPhase, label: string | null) => void;
  now?: () => number;
  /** V10.1 (SECTION 20BC): true when the commit that just happened cost no action (the executor knows; missing = every commit costs one). */
  commitWasFree?: (action: unknown) => boolean;
}

/**
 * The one solo rival-AI action loop (used by the live game and by the self-tests / stress harness).
 * Every iteration: check stop conditions → think → decide from FRESH state → (end_turn? stop) → execute and
 * AWAIT → commit/failure bookkeeping → settle → loop. Terminates by construction: every iteration increments
 * totalDecisionAttempts, which is capped by soloAiMaxAttempts ≤ MAX_DECISION_ATTEMPTS_PER_TURN.
 */
export async function runSoloAiTurnLoop(deps: SoloAiLoopDeps): Promise<SoloAiEndReason> {
  const rt = deps.runtime;
  const now = deps.now || (() => Date.now());
  const phase = (p: SoloAiTurnPhase, label: string | null) => { rt.phase = p; deps.onPhase?.(p, label); };
  for (;;) {
    let stop = soloAiStopReason(rt, { stale: deps.isStale(), ownershipLost: !deps.ownsTurn(), gameOver: deps.isGameOver() });
    if (stop === 'budget_exhausted' && deps.tryOverride && deps.tryOverride()) {
      soloAiGrantOverride(rt, now());
      stop = soloAiStopReason(rt, { stale: deps.isStale(), ownershipLost: !deps.ownsTurn(), gameOver: deps.isGameOver() });
    }
    if (stop) return stop;
    phase(rt.consecutiveFailures > 0 ? 'replanning' : 'thinking', null);
    if (deps.think) await deps.think();
    if (deps.isStale()) return 'stale_session';
    if (!deps.ownsTurn()) return 'ownership_lost';
    if (deps.isGameOver()) return 'game_over';
    let decision: any = null;
    try { decision = deps.decide(a => soloAiIsRejected(rt, a)); }
    catch (err) {
      rt.totalDecisionAttempts += 1;
      soloAiRecordFailure(rt, { type: 'decision_error' }, err instanceof Error ? err.message : 'decision threw', now());
      continue;
    }
    if (!decision || decision.type === 'end_turn') {
      soloAiLog(rt, 'AI_END_TURN_SELECTED', rt.successfulActions === 0 ? 'no useful legal action' : `after ${rt.successfulActions} action(s)`, now());
      return rt.successfulActions === 0 && !decision ? 'no_legal_action' : 'end_turn_selected';
    }
    if (soloAiIsRejected(rt, decision)) {
      // The engine insisted on a candidate already rejected this turn: count it and move on (never retry it).
      soloAiRecordDecision(rt, decision, now());
      soloAiRecordFailure(rt, decision, 'rejected_this_turn', now());
      continue;
    }
    soloAiRecordDecision(rt, decision, now());
    phase('acting', rt.currentActionLabel);
    let ok = false;
    try { ok = await deps.execute(decision); }
    catch (err) { ok = false; soloAiLog(rt, 'AI_EXECUTION_ERROR', err instanceof Error ? err.message : String(err), now()); }
    if (deps.isStale()) return 'stale_session';
    if (!ok) { soloAiRecordFailure(rt, decision, 'not_committed', now()); phase('replanning', null); continue; }
    soloAiRecordCommit(rt, decision, deps.fingerprint(), now(), deps.commitWasFree ? deps.commitWasFree(decision) === true : undefined);
    if (deps.settle) await deps.settle();
  }
}


/** Async-safe isolation: restores the live RNG streams / flags / id counters only after the awaited work ends. */
export async function v96WithIsolatedGlobalsAsync<T>(fn: () => Promise<T>): Promise<T> {
  // V10.1 (SECTION 20BK): same complete snapshot as v95WithIsolatedGlobals (master seed, scope stack, incident log included).
  const snapshot = v101SnapshotGlobals();
  try { return await fn(); }
  finally { v101RestoreGlobals(snapshot); }
}

/** Pure human-lockout rule (the component guard uses exactly this): the rival owns the solo turn. */
export function isHumanLockedOutForSoloRival(gs: any, actorKind: 'human' | 'ai' | undefined = 'human'): boolean {
  return actorKind === 'human' && gs?.gameMode === 'game' && isSoloRivalModeSelection(gs?.selectedMode) && gs?.currentTurn === 'ai';
}

// ---- Human VS AI turn-flow stress harness (LAB / dev only, deterministic, bounded) -------------------------
export interface HumanVsAiStressReport {
  seed: number;
  daysRequested: number;
  daysCompleted: number;
  aiTurnsStarted: number;
  aiTurnsFinished: number;
  aiSuccessfulActions: number;
  aiFailedAttempts: number;
  aiEarlyEndTurns: number;
  watchdogRecoveries: number;
  duplicateStartAttempts: number;
  duplicateStartsBlocked: number;
  duplicateEndAttempts: number;
  duplicateEndsBlocked: number;
  maxAttemptsInTurn: number;
  maxSuccessfulInTurn: number;
  ownershipViolations: string[];
  humanActionsBlockedDuringAi: number;
  endReasons: Record<string, number>;
  finalHash: string;
  trace: string[];
}

/**
 * Plays `days` Human ↔ AI cycles with the REAL pieces: gameStateReducer for ownership (SET_TURN, SET_AI_THINKING,
 * NEXT_DAY), the reference bots + reduceGameAction for canonical actions, and runSoloAiTurnLoop for the rival
 * turn. Verifies invariants A–J on every cycle. Never touches the live match (callers isolate globals).
 */
export async function runHumanVsAiTurnFlowStressTest(opts: { days?: number; seed?: number; aiBudget?: number; humanBudget?: number; allowOverrides?: boolean; failEvery?: number } = {}): Promise<HumanVsAiStressReport> {
  const days = Math.max(1, Math.min(200, opts.days ?? 30));
  const seed = opts.seed ?? 9601;
  const aiBudget = opts.aiBudget ?? 3;
  const humanBudget = opts.humanBudget ?? 3;
  const r: HumanVsAiStressReport = {
    seed, daysRequested: days, daysCompleted: 0, aiTurnsStarted: 0, aiTurnsFinished: 0, aiSuccessfulActions: 0, aiFailedAttempts: 0,
    aiEarlyEndTurns: 0, watchdogRecoveries: 0, duplicateStartAttempts: 0, duplicateStartsBlocked: 0, duplicateEndAttempts: 0, duplicateEndsBlocked: 0,
    maxAttemptsInTurn: 0, maxSuccessfulInTurn: 0, ownershipViolations: [], humanActionsBlockedDuringAi: 0, endReasons: {}, finalHash: '', trace: []
  };
  const note = (s: string) => { if (r.trace.length < 400) r.trace.push(s); };
  setRngMasterSeed(seed, true);
  const rng = createSeededRng(seed);
  const genome = createSeedGenome();
  let world = createTuningMatchState(seed, false);
  let gs: any = { ...JSON.parse(JSON.stringify(initialGameState)), selectedMode: 'ai', gameMode: 'game', currentTurn: 'player', currentActorId: 'player', turnCounter: 1, day: 1 };
  const claims = createSoloAiClaimRegistry();
  const actor = (id: string) => (world as any).actorsById?.[id] || (id === 'player' ? (world as any).player : (world as any).aiPlayer);
  const resetAp = (id: string) => { const a = actor(id); if (a) a.actionsUsedThisTurn = 0; };
  let failCounter = 0;
  for (let d = 1; d <= days; d++) {
    const dayBefore = gs.day;
    // ---- Human turn
    if (gs.currentTurn !== 'player' || gs.currentActorId !== 'player') r.ownershipViolations.push(`day ${d}: human turn not owned by player (${gs.currentTurn}/${gs.currentActorId})`);
    note(`#PLAYER_TURN_ACTIVE d${gs.day}`);
    resetAp('player');
    for (let k = 0; k < humanBudget; k++) {
      const a = chooseReferenceBotAction('classic', world, 'player', genome.weights, rng, gs.turnCounter);
      if (!a || a.type === 'end_turn' || a.type === 'think') break;
      if (isHumanLockedOutForSoloRival(gs, 'human')) r.ownershipViolations.push(`day ${d}: human locked out on own turn`);
      const res = reduceGameAction(world, mapAiActionToGameAction('player', a, rng));
      if (res?.nextState) world = res.nextState;
    }
    // ---- Handoff
    note('#PLAYER_END_TURN');
    gs = gameStateReducer(gs, { type: 'SET_TURN', payload: 'ai' });
    if (gs.currentTurn !== 'ai' || gs.currentActorId !== 'ai') r.ownershipViolations.push(`day ${d}: SET_TURN ai left ${gs.currentTurn}/${gs.currentActorId}`);
    note('#TURN_OWNER player → ai');
    // Invariant B: a human gameplay action attempted now must be refused.
    if (isHumanLockedOutForSoloRival(gs, 'human')) r.humanActionsBlockedDuringAi += 1; else r.ownershipViolations.push(`day ${d}: human not locked out during AI turn`);
    // ---- Scheduler (duplicate schedule attempts must never start a second loop)
    const key = computeSoloAiTurnKey(gs, 0);
    const first = claimSoloAiTurn(claims, key);
    r.duplicateStartAttempts += 1;
    if (!claimSoloAiTurn(claims, key)) r.duplicateStartsBlocked += 1; else r.ownershipViolations.push(`day ${d}: second loop claimed ${key}`);
    if (!first) { r.ownershipViolations.push(`day ${d}: AI turn could not be claimed`); break; }
    r.aiTurnsStarted += 1;
    note(`#AI_SCHEDULED ${key}`);
    gs = gameStateReducer(gs, { type: 'SET_AI_THINKING', payload: true });
    resetAp('ai');
    const rt = createSoloAiTurnRuntime(key, aiBudget, d * 1000);
    note(`#AI_TURN_STARTED budget=${aiBudget}`);
    let clock = d * 1000;
    const reason = await runSoloAiTurnLoop({
      runtime: rt,
      now: () => ++clock,
      decide: (isRejected) => {
        const a = chooseReferenceBotAction('classic', world, 'ai', genome.weights, rng, gs.turnCounter);
        if (!a || a.type === 'think') return { type: 'end_turn' };
        return isRejected(a) ? { type: 'end_turn' } : a;
      },
      execute: async (a) => {
        if (gs.currentTurn !== 'ai') { r.ownershipViolations.push(`day ${d}: rival executed outside its turn`); return false; }
        if (opts.failEvery && (++failCounter % opts.failEvery === 0)) return false;
        const before = JSON.stringify([actor('ai')?.money, actor('ai')?.currentRegion, (actor('ai')?.inventory || []).length]);
        const res = reduceGameAction(world, mapAiActionToGameAction('ai', a, rng));
        if (!res?.nextState) return false;
        world = res.nextState;
        const after = JSON.stringify([actor('ai')?.money, actor('ai')?.currentRegion, (actor('ai')?.inventory || []).length]);
        note(`#AI_ACTION_COMMITTED ${a.type}`);
        return Boolean(res.success) || before !== after;
      },
      fingerprint: () => soloAiProgressFingerprint(actor('ai'), (world as any).gameState),
      isStale: () => false,
      ownsTurn: () => gs.currentTurn === 'ai',
      isGameOver: () => gs.gameMode !== 'game',
      tryOverride: opts.allowOverrides ? () => rt.overridesUsed < OVERRIDE_DAILY_CAP : undefined
    });
    r.aiSuccessfulActions += rt.successfulActions;
    r.aiFailedAttempts += rt.failedAttempts;
    r.maxAttemptsInTurn = Math.max(r.maxAttemptsInTurn, rt.totalDecisionAttempts);
    r.maxSuccessfulInTurn = Math.max(r.maxSuccessfulInTurn, rt.successfulActions);
    r.endReasons[reason] = (r.endReasons[reason] || 0) + 1;
    if (reason !== 'budget_exhausted') r.aiEarlyEndTurns += 1;
    if (rt.successfulActions > rt.effectiveBudget) r.ownershipViolations.push(`day ${d}: ${rt.successfulActions} actions > budget ${rt.effectiveBudget}`);
    if (rt.totalDecisionAttempts > V96_SOLO_AI_LIMITS.MAX_DECISION_ATTEMPTS_PER_TURN) r.ownershipViolations.push(`day ${d}: attempts over ceiling`);
    // ---- Exactly-once finalisation (a second end request must be refused)
    const ok1 = soloAiBeginFinalize(rt, reason, ++clock);
    r.duplicateEndAttempts += 1;
    if (!soloAiBeginFinalize(rt, reason, ++clock)) r.duplicateEndsBlocked += 1; else r.ownershipViolations.push(`day ${d}: second end accepted`);
    if (!ok1) { r.ownershipViolations.push(`day ${d}: finalize refused`); break; }
    note(`#AI_TURN_FINALIZE reason=${reason} actions=${rt.successfulActions}/${rt.effectiveBudget}`);
    gs = gameStateReducer(gs, { type: 'SET_AI_THINKING', payload: false });
    // Invariant (relaunch race): the scheduler must not re-claim this turn while currentTurn is still 'ai'.
    finishSoloAiTurnClaim(claims, key);
    if (claimSoloAiTurn(claims, computeSoloAiTurnKey(gs, 0))) r.ownershipViolations.push(`day ${d}: finished turn relaunched`);
    gs = gameStateReducer(gs, { type: 'NEXT_DAY' });
    note('#DAY_ADVANCED');
    gs = gameStateReducer(gs, { type: 'SET_TURN', payload: 'player' });
    note('#TURN_OWNER ai → player');
    resetAp('player');
    note('#PLAYER_AP_RESET');
    r.aiTurnsFinished += 1;
    if (gs.day !== dayBefore + 1) r.ownershipViolations.push(`day ${d}: day ${dayBefore} → ${gs.day} (expected +1)`);
    if (gs.currentTurn !== 'player' || gs.currentActorId !== 'player' || gs.isAiThinking) r.ownershipViolations.push(`day ${d}: control not returned (${gs.currentTurn}/${gs.currentActorId}/thinking=${gs.isAiThinking})`);
    if ((Number(actor('player')?.actionsUsedThisTurn) || 0) !== 0) r.ownershipViolations.push(`day ${d}: human AP not reset`);
    r.daysCompleted += 1;
  }
  r.finalHash = computeCanonicalStateHash({ w: world, day: gs.day, turn: gs.turnCounter });
  return r;
}

// ---- V9.6 self-tests --------------------------------------------------------------------------------------

/** LAB summary rows derived from the self-test results (Human VS AI Health). */
export const V96_HEALTH_ROWS: Array<{ label: string; ids: string[] }> = [
  { label: 'Turn Ownership', ids: ['t40_many_days', 't34_copilot_handoff', 't_ownership_lost'] },
  { label: 'AI Auto Start', ids: ['t22_double_scheduler', 't23_strictmode_concurrent', 't22b_dup_starts_blocked'] },
  { label: 'Multi-Action Execution', ids: ['t07_three_actions', 't08_not_one_action', 't08b_canonical_three', 't40c_ai_actually_plays'] },
  { label: 'End-Turn Recognition', ids: ['t09_zero_legal', 't10_end_turn_not_executed', 't_finalize_once'] },
  { label: 'Failure Bounds', ids: ['t11_fail_then_success', 't12_repeated_invalid', 't12b_rejected_candidate_filtered', 't13_different_invalid', 't18_decision_engine_throws', 't19_execution_throws', 't18b_fatal_retry_bounded'] },
  { label: 'Infinite Loop Protection', ids: ['t14_zero_ap_loop', 't15_no_progress', 't17_max_settings', 't17b_absolute_ceiling', 't_failure_storm_stress', 't_max_budget_stress'] },
  { label: 'Human Lockout', ids: ['t27_human_lockout_rule'] },
  { label: 'Player Return', ids: ['t24_one_day_per_cycle', 't25_single_return'] },
  { label: 'Watchdog & Recovery', ids: ['t20_watchdog', 't21_failures_not_progress', 't31_restart_stale', 't32_game_over_mid_turn'] },
  { label: 'Replay / Trace Ordering', ids: ['t39_turn_trace_order', 't40b_deterministic'] }
];


/** LAB › Human VS AI Turn Flow Inspector. Observes only — it never decides who owns the turn. */
export const HumanVsAiTurnFlowInspector: React.FC<{
  theme: any;
  live: { turnKey: string; currentTurn: string; currentActorId: string; isAiThinking: boolean; day: number; selectedMode: string };
  phase: SoloAiTurnPhase;
  runtime: SoloAiTurnRuntime | null;
  claims: SoloAiClaimRegistry;
  flow: SoloAiTimelineEntry[];
  sessionActive: boolean;
  aiActionsPerDay: number;
  lastAttemptAt: number;
  lastProgressAt: number;
  currentActionLabel: string | null;
}> = ({ theme, live, phase, runtime, claims, flow, sessionActive, aiActionsPerDay, lastAttemptAt, lastProgressAt, currentActionLabel }) => {
  const [open, setOpen] = useState(false);
  const [health, setHealth] = useState<V9SelfTestResult[] | null>(null);
  const [stress, setStress] = useState<HumanVsAiStressReport | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const ago = (t: number) => (t ? `${Math.max(0, Math.round((Date.now() - t) / 100) / 10)}s ago` : '—');
  const rt = runtime;
  const stale = Boolean(rt && live.currentTurn === 'ai' && !sessionActive && !rt.endIssued);
  const runHealth = async () => {
    if (busy) return; setBusy('health');
    try { setHealth(await v96WithIsolatedGlobalsAsync(() => gameSelfTests.runV96HumanVsAiFidelitySelfTests())); }
    catch (err) { console.error('[V9.6 health]', err); }
    finally { setBusy(null); }
  };
  const runStress = async () => {
    if (busy) return; setBusy('stress');
    try { setStress(await v96WithIsolatedGlobalsAsync(() => runHumanVsAiTurnFlowStressTest({ days: 50, seed: 9601 }))); }
    catch (err) { console.error('[V9.6 stress]', err); }
    finally { setBusy(null); }
  };
  const H = ({ children }: { children: React.ReactNode }) => <div className="font-bold uppercase tracking-wider opacity-70 mt-3">{children}</div>;
  const Row = ({ k, v }: { k: string; v: React.ReactNode }) => <div className="flex justify-between gap-2"><span className="opacity-70">{k}</span><span className="font-mono text-right break-all">{v}</span></div>;
  return (
    <section aria-labelledby="v96-tfi-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs`} data-testid="v96-turnflow-inspector">
      <div className="flex items-center justify-between"><h3 id="v96-tfi-h" className="font-bold text-sm">🔁 Human VS AI Turn Flow Inspector</h3><button type="button" className="underline" onClick={() => setOpen(o => !o)} data-testid="v96-turnflow-toggle">{open ? 'Hide' : 'Inspect'}</button></div>
      <div className="opacity-80">{live.currentTurn === 'ai' ? `🤖 AI'S TURN · ${phase}` : '👤 YOUR TURN'} · day {live.day} · {live.selectedMode}</div>
      {open && (
        <div className="space-y-0.5" data-testid="v96-turnflow-body">
          <H>Runtime</H>
          <Row k="Turn Key" v={rt?.turnKey || live.turnKey} />
          <Row k="Current Turn Owner" v={live.currentTurn} />
          <Row k="Current Actor" v={live.currentActorId} />
          <Row k="AI Runtime Phase" v={phase} />
          <Row k="AI Session Active" v={sessionActive ? 'yes' : 'no'} />
          <Row k="Base Action Budget" v={rt ? rt.baseBudget : aiActionsPerDay} />
          <Row k="Effective Action Budget" v={rt ? rt.effectiveBudget : '—'} />
          <Row k="Successful Actions" v={rt ? rt.successfulActions : '—'} />
          <Row k="Failed Attempts" v={rt ? rt.failedAttempts : '—'} />
          <Row k="Consecutive Failures" v={rt ? `${rt.consecutiveFailures}/${V96_SOLO_AI_LIMITS.MAX_CONSECUTIVE_FAILURES}` : '—'} />
          <Row k="Total Decision Attempts" v={rt ? `${rt.totalDecisionAttempts}/${soloAiMaxAttempts(rt)}` : '—'} />
          <Row k="Current Action" v={currentActionLabel || '—'} />
          <Row k="Rejected Signatures" v={rt && Object.keys(rt.rejectedSignatures).length ? Object.entries(rt.rejectedSignatures).map(([s, n]) => `${s.replace(/:+$/, '')}×${n}`).join(' · ') : 'none'} />
          <Row k="Override Count" v={rt ? rt.overridesUsed : '—'} />
          <Row k="Turn End Issued" v={rt ? (rt.endIssued ? `yes (${rt.endReason})` : 'no') : '—'} />
          <Row k="Last Attempt Time" v={ago(lastAttemptAt)} />
          <Row k="Last Committed Action Time" v={rt && rt.successfulActions ? ago(rt.lastCommitAt) : '—'} />
          <Row k="Last Progress Time (watchdog clock)" v={ago(lastProgressAt)} />
          <Row k="Scheduler Claimed" v={claims.active || 'none'} />
          <Row k="Duplicate Starts Blocked" v={claims.duplicateStarts} />
          <Row k="Session Stale?" v={stale ? 'YES' : 'no'} />
          <H>Turn timeline (bounded)</H>
          <div className="max-h-48 overflow-auto font-mono" data-testid="v96-turnflow-timeline">
            {flow.length ? flow.slice(-40).map(e => <div key={e.seq}>#{String(e.seq).padStart(2, '0')} {e.kind}{e.detail ? ` ${e.detail}` : ''}</div>) : <div className="opacity-60">No turn activity yet.</div>}
          </div>
          <H>Human VS AI Health</H>
          <div className="flex gap-2 flex-wrap">
            <button type="button" className={`${theme.buttonSecondary || ''} px-2 py-1 rounded border ${theme.border}`} onClick={() => { void runHealth(); }} disabled={Boolean(busy)} data-testid="v96-run-health">{busy === 'health' ? 'Running…' : 'Run Human VS AI Health'}</button>
            <button type="button" className={`${theme.buttonSecondary || ''} px-2 py-1 rounded border ${theme.border}`} onClick={() => { void runStress(); }} disabled={Boolean(busy)} data-testid="v96-run-stress">{busy === 'stress' ? 'Running…' : 'Run 50-day turn-flow stress'}</button>
          </div>
          {health && (
            <div data-testid="v96-health">
              {V96_HEALTH_ROWS.map(row => {
                const rows = health.filter(t => row.ids.includes(t.id));
                const pass = rows.length > 0 && rows.every(t => t.passed);
                return <div key={row.label} className="flex justify-between"><span>{row.label}</span><span className={pass ? 'text-emerald-400' : 'text-rose-400'}>{pass ? 'PASS' : `FAIL (${rows.filter(t => !t.passed).map(t => t.id).join(', ') || 'no tests'})`}</span></div>;
              })}
              <div className="opacity-70">{health.filter(t => t.passed).length}/{health.length} checks passed</div>
              {health.filter(t => !t.passed).map(t => <div key={t.id} className="text-rose-300">{t.id}: {t.detail}</div>)}
            </div>
          )}
          {stress && (
            <div data-testid="v96-stress">
              {stress.daysCompleted}/{stress.daysRequested} days · AI turns {stress.aiTurnsStarted} started / {stress.aiTurnsFinished} finished · {stress.aiSuccessfulActions} actions · {stress.aiFailedAttempts} failed · early End Turns {stress.aiEarlyEndTurns} · max {stress.maxSuccessfulInTurn} actions / {stress.maxAttemptsInTurn} attempts in one turn · duplicate starts blocked {stress.duplicateStartsBlocked}/{stress.duplicateStartAttempts} · duplicate ends blocked {stress.duplicateEndsBlocked}/{stress.duplicateEndAttempts} · ownership violations {stress.ownershipViolations.length}
              {stress.ownershipViolations.slice(0, 3).map((v, i) => <div key={i} className="text-rose-300">{v}</div>)}
            </div>
          )}
        </div>
      )}
    </section>
  );
};


