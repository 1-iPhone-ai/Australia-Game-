// <imports> written by `npm run imports`: do not edit this block
import { OVERRIDE_DAILY_CAP } from '../../../src/game/data/regions-challenges-goods';
import { type GameAction, reduceGameAction } from '../../../src/game/data/types';
import { gameStateReducer } from '../../../src/game/rules/actions-and-reducer';
import { initialGameState } from '../../../src/game/rival/decision-systems';
import { createTuningMatchState } from '../../../src/game/advice/ask-the-game';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { decideAiTurnWatchdog, V95_AI_TURN_WATCHDOG_MS } from '../../../src/game/saves/stability-and-release-checks';
import {
  claimSoloAiTurn, computeSoloAiTurnKey, createSoloAiClaimRegistry, createSoloAiTurnRuntime, finishSoloAiTurnClaim, isHumanLockedOutForSoloRival,
  releaseSoloAiTurnAfterFatal, runHumanVsAiTurnFlowStressTest, runSoloAiTurnLoop, soloAiActionSignature, soloAiBeginFinalize, type SoloAiLoopDeps,
  soloAiMaxAttempts, soloAiProgressFingerprint, V96_SOLO_AI_LIMITS, v96WithIsolatedGlobalsAsync,
} from '../../../src/game/rival/turn-controller';
// </imports>
type V96ScriptStep = { action: any; commits?: boolean; throws?: boolean; changesState?: boolean };


/** Scripted loop driver: decisions come from `script` (repeating the last entry), execution from the step. */
async function v96RunScripted(budget: number, script: Array<V96ScriptStep | 'end' | 'throw'>, extra: Partial<SoloAiLoopDeps> = {}) {
  const rt = createSoloAiTurnRuntime('test', budget, 0);
  let i = 0, clock = 0, state = 0;
  const executed: string[] = [];
  const reason = await runSoloAiTurnLoop({
    runtime: rt,
    now: () => ++clock,
    decide: (isRejected) => {
      const step = script[Math.min(i, script.length - 1)]; i += 1;
      if (step === 'end') return { type: 'end_turn' };
      if (step === 'throw') throw new Error('engine exploded');
      return step.action;
    },
    execute: async (a) => {
      const step = script[Math.min(i - 1, script.length - 1)] as V96ScriptStep;
      executed.push(a.type);
      if (step.throws) throw new Error('executor exploded');
      if (step.commits === false) return false;
      if (step.changesState !== false) state += 1;
      return true;
    },
    fingerprint: () => String(state),
    isStale: () => false,
    ownsTurn: () => true,
    isGameOver: () => false,
    ...extra
  });
  return { rt, reason, executed, decisions: i };
}


export async function runV96HumanVsAiFidelitySelfTests(): Promise<V9SelfTestResult[]> {
  const results: V9SelfTestResult[] = [];
  const check = async (id: string, name: string, fn: () => Promise<true | string> | true | string) => {
    try { const r = await fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const legal = (n: number) => ({ action: { type: 'travel', description: `Travel ${n}`, data: { region: ['VIC', 'QLD', 'SA', 'WA'][n % 4] } } });
  const invalid = (tag = 'x') => ({ action: { type: 'buy_equipment', description: 'Buy Advanced Equipment', data: { itemId: `SolarArray${tag}`, region: 'QLD' } }, commits: false });

  // Budget / multi-action
  await check('t07_three_actions', 'AI with budget 3 and three legal actions performs 3 actions, then stops', async () => {
    const x = await v96RunScripted(3, [legal(1), legal(2), legal(3), legal(4)]);
    return (x.rt.successfulActions === 3 && x.reason === 'budget_exhausted' && x.executed.length === 3) || `${x.rt.successfulActions} ${x.reason} ${x.executed.join(',')}`;
  });
  await check('t08_not_one_action', 'Regression: never stops after one action while budget and legal actions remain', async () => {
    const x = await v96RunScripted(3, [legal(1), legal(2), legal(3)]);
    return x.rt.successfulActions !== 1 || 'stopped after one action';
  });
  await check('t08b_canonical_three', 'Three canonical deposits through reduceGameAction each commit and count once', async () => {
    return v96WithIsolatedGlobalsAsync(async () => {
      let world = createTuningMatchState(96, false);
      const money0 = Number((world as any).actorsById.ai.money);
      const rt = createSoloAiTurnRuntime('canon', 3, 0);
      // V11.3: the play screen's rules hold here too: a stake is placed where the side stands, and the first one must take the region
      // ($300). The test used to put $10 into three regions from one place.
      const here = String((world as any).actorsById.ai.currentRegion), amounts = [300, 10, 10, 10];
      let n = 0;
      const reason = await runSoloAiTurnLoop({
        runtime: rt,
        decide: () => ({ type: 'region_deposit', description: `Stake ${amounts[n]} in ${here}`, data: { region: here, amount: amounts[n++] } }),
        execute: async (a) => { const res = reduceGameAction(world, { type: 'region_deposit', actorId: 'ai', targetRegion: a.data.region, investmentAmount: a.data.amount } as unknown as GameAction); if (res?.success && res.nextState) { world = res.nextState; return true; } return false; },
        fingerprint: () => soloAiProgressFingerprint((world as any).actorsById.ai, (world as any).gameState),
        isStale: () => false, ownsTurn: () => true, isGameOver: () => false
      });
      const money1 = Number((world as any).actorsById.ai.money);
      return (rt.successfulActions === 3 && reason === 'budget_exhausted' && money0 - money1 === 320) || `${rt.successfulActions} ${reason} Δ$${money0 - money1}`;
    });
  });
  await check('t01_one_action_budget', 'Budget 1 performs exactly one action', async () => { const x = await v96RunScripted(1, [legal(1), legal(2)]); return (x.rt.successfulActions === 1 && x.executed.length === 1) || `${x.rt.successfulActions}`; });
  await check('t09_zero_legal', 'No legal action: End Turn with 0 actions, turn completes', async () => { const x = await v96RunScripted(3, ['end']); return (x.rt.successfulActions === 0 && x.reason === 'end_turn_selected' && x.executed.length === 0) || `${x.reason}`; });
  await check('t09b_null_decision', 'A null decision is treated as "no legal action"', async () => {
    const rt = createSoloAiTurnRuntime('n', 3, 0);
    const reason = await runSoloAiTurnLoop({ runtime: rt, decide: () => null, execute: async () => true, fingerprint: () => '', isStale: () => false, ownsTurn: () => true, isGameOver: () => false });
    return reason === 'no_legal_action' || reason;
  });
  await check('t10_end_turn_not_executed', 'end_turn stops selection and is never executed as a gameplay action', async () => { const x = await v96RunScripted(3, [legal(1), 'end', legal(2)]); return (x.executed.join(',') === 'travel' && x.reason === 'end_turn_selected') || x.executed.join(','); });
  await check('t11_fail_then_success', 'Failed action → replan → legal action commits; success counted once', async () => {
    const x = await v96RunScripted(1, [invalid(), legal(1)]);
    return (x.rt.failedAttempts === 1 && x.rt.successfulActions === 1 && x.rt.consecutiveFailures === 0 && x.reason === 'budget_exhausted') || JSON.stringify([x.rt.failedAttempts, x.rt.successfulActions, x.reason]);
  });
  await check('t12_repeated_invalid', 'Repeating the same invalid action terminates (bounded rejection, no retry storm)', async () => {
    const x = await v96RunScripted(3, [invalid()]);
    return (x.rt.successfulActions === 0 && x.executed.length <= V96_SOLO_AI_LIMITS.MAX_SAME_SIGNATURE_FAILURES && x.rt.totalDecisionAttempts <= V96_SOLO_AI_LIMITS.MAX_CONSECUTIVE_FAILURES && x.reason === 'consecutive_failures') || JSON.stringify([x.executed.length, x.rt.totalDecisionAttempts, x.reason]);
  });
  await check('t12b_rejected_candidate_filtered', 'A rejected candidate is excluded from the next decision', async () => {
    const rt = createSoloAiTurnRuntime('f', 2, 0);
    const seen: string[] = [];
    let ok = 0;
    const reason = await runSoloAiTurnLoop({
      runtime: rt,
      decide: (isRejected) => { const bad = invalid().action; if (!isRejected(bad)) { seen.push('bad'); return bad; } seen.push('good'); return legal(ok).action; },
      execute: async (a) => (a.type === 'travel' ? (ok += 1, true) : false),
      fingerprint: () => String(ok), isStale: () => false, ownsTurn: () => true, isGameOver: () => false
    });
    return (seen.filter(s => s === 'bad').length === V96_SOLO_AI_LIMITS.MAX_SAME_SIGNATURE_FAILURES && rt.successfulActions === 2 && reason === 'budget_exhausted') || `${seen.join(',')} ${reason}`;
  });
  await check('t13_different_invalid', 'Different invalid actions still terminate (consecutive / total bounds)', async () => {
    let n = 0;
    const rt = createSoloAiTurnRuntime('d', 3, 0);
    const reason = await runSoloAiTurnLoop({ runtime: rt, decide: () => invalid(String(n++)).action, execute: async () => false, fingerprint: () => '', isStale: () => false, ownsTurn: () => true, isGameOver: () => false });
    return (reason === 'consecutive_failures' && rt.totalDecisionAttempts === V96_SOLO_AI_LIMITS.MAX_CONSECUTIVE_FAILURES) || `${reason} ${rt.totalDecisionAttempts}`;
  });
  await check('t13b_alternating_fail_success', 'Failures alternating with commits hit the total-attempt bound', async () => {
    let k = 0;
    const rt = createSoloAiTurnRuntime('a', 5, 0);
    const reason = await runSoloAiTurnLoop({ runtime: rt, decide: () => invalid(String(k)).action, execute: async () => (++k % 3 === 0), fingerprint: () => String(k), isStale: () => false, ownsTurn: () => true, isGameOver: () => false });
    return (rt.totalDecisionAttempts <= soloAiMaxAttempts(rt) && ['attempt_limit', 'budget_exhausted'].includes(reason)) || `${reason} ${rt.totalDecisionAttempts}`;
  });
  await check('t14_zero_ap_loop', 'A repeatable zero-AP action that changes nothing cannot loop forever', async () => {
    const x = await v96RunScripted(40, [{ action: { type: 'sell', data: { resource: 'Iron' } }, changesState: false }]);
    return (x.reason === 'no_progress' && x.executed.length <= V96_SOLO_AI_LIMITS.MAX_NO_PROGRESS_COMMITS + 1) || `${x.reason} ${x.executed.length}`;
  });
  await check('t15_no_progress', 'Commits without meaningful state change stop the turn', async () => {
    const x = await v96RunScripted(10, [{ action: { type: 'think_noop' }, changesState: false }]);
    return x.reason === 'no_progress' || x.reason;
  });
  await check('t16_override_canonical', 'Overrides add only the canonical +1 action each, capped at the daily limit', async () => {
    const x = await v96RunScripted(3, [legal(1)], { tryOverride: () => true });
    return (x.rt.overridesUsed === OVERRIDE_DAILY_CAP && x.rt.successfulActions === 3 + OVERRIDE_DAILY_CAP * V96_SOLO_AI_LIMITS.OVERRIDE_ACTIONS_GRANTED && x.reason === 'budget_exhausted') || JSON.stringify([x.rt.overridesUsed, x.rt.successfulActions, x.reason]);
  });
  await check('t17_max_settings', 'Maximum settings (12 actions + overrides) stay bounded', async () => {
    let n = 0;
    const x = await v96RunScripted(12, [{ action: { type: 'travel' } }], { tryOverride: () => true, fingerprint: () => String(++n) });
    return (x.rt.successfulActions === 12 + OVERRIDE_DAILY_CAP && x.reason === 'budget_exhausted') || `${x.rt.successfulActions} ${x.reason}`;
  });
  await check('t17b_absolute_ceiling', 'A broken configuration (budget 9999) hits the absolute safety ceiling', async () => {
    let n = 0;
    const x = await v96RunScripted(9999, [{ action: { type: 'travel' } }], { fingerprint: () => String(++n) });
    return (x.rt.successfulActions <= V96_SOLO_AI_LIMITS.MAX_ACTION_COMMITS_PER_TURN && ['safety_ceiling', 'budget_exhausted'].includes(x.reason)) || `${x.rt.successfulActions} ${x.reason}`;
  });
  await check('t18_decision_engine_throws', 'A decision engine that always throws ends the turn safely', async () => { const x = await v96RunScripted(3, ['throw']); return (x.reason === 'consecutive_failures' && x.executed.length === 0) || x.reason; });
  await check('t18b_fatal_retry_bounded', 'A turn whose loop throws is retried at most twice, then safely ended', () => {
    const reg = createSoloAiClaimRegistry();
    const v: string[] = [];
    for (let i = 0; i < 4; i++) { claimSoloAiTurn(reg, 'k'); v.push(releaseSoloAiTurnAfterFatal(reg, 'k')); }
    return v.join(',') === 'retry,retry,end_turn,end_turn' || v.join(',');
  });
  await check('t19_execution_throws', 'An executor that throws is bounded and never counted as success', async () => { const x = await v96RunScripted(3, [{ action: { type: 'travel' }, throws: true }]); return (x.rt.successfulActions === 0 && ['consecutive_failures'].includes(x.reason)) || x.reason; });
  await check('t20_watchdog', 'Watchdog recovers a real hang but never a pending approval', () =>
    (decideAiTurnWatchdog({ isThinking: true, hasPendingApprovals: false, msSinceLastAction: V95_AI_TURN_WATCHDOG_MS + 1 }) === 'recover'
      && decideAiTurnWatchdog({ isThinking: true, hasPendingApprovals: true, msSinceLastAction: 999999 }) === 'waiting_for_approval') || 'wrong watchdog decision');
  await check('t21_failures_not_progress', 'Failed attempts never refresh last-commit / last-progress timestamps', async () => {
    const x = await v96RunScripted(3, [invalid()]);
    return (x.rt.lastCommitAt === 0 && x.rt.lastProgressAt === 0 && x.rt.lastAttemptAt > 0) || JSON.stringify([x.rt.lastCommitAt, x.rt.lastProgressAt, x.rt.lastAttemptAt]);
  });
  await check('t22_double_scheduler', 'Scheduling the same AI turn twice starts one loop', () => {
    const reg = createSoloAiClaimRegistry(); const a = claimSoloAiTurn(reg, 'ai:e0:t2:d1'); const b = claimSoloAiTurn(reg, 'ai:e0:t2:d1');
    return (a && !b && reg.duplicateStarts === 1) || JSON.stringify([a, b]);
  });
  await check('t23_strictmode_concurrent', 'Two concurrent starts (StrictMode double effect) yield one executor', async () => {
    const reg = createSoloAiClaimRegistry(); let loops = 0;
    const start = async () => { if (!claimSoloAiTurn(reg, 'k')) return; loops += 1; await v96RunScripted(2, [legal(1), legal(2)]); finishSoloAiTurnClaim(reg, 'k'); };
    await Promise.all([start(), start()]);
    const relaunch = claimSoloAiTurn(reg, 'k');
    return (loops === 1 && !relaunch) || `${loops} loops, relaunch=${relaunch}`;
  });
  await check('t_finalize_once', 'AI turn end is issued exactly once', () => {
    const rt = createSoloAiTurnRuntime('f', 3, 0); const a = soloAiBeginFinalize(rt, 'budget_exhausted', 1); const b = soloAiBeginFinalize(rt, 'watchdog_recovery', 2);
    return (a && !b && rt.endReason === 'budget_exhausted' && rt.phase === 'ending' && rt.currentActionLabel === null) || JSON.stringify([a, b, rt.endReason]);
  });
  await check('t_turn_key', 'Turn key is deterministic and changes with turn, day and match epoch', () => {
    const a = computeSoloAiTurnKey({ turnCounter: 4, day: 2 }, 0);
    return (a === computeSoloAiTurnKey({ turnCounter: 4, day: 2 }, 0) && a !== computeSoloAiTurnKey({ turnCounter: 6, day: 3 }, 0) && a !== computeSoloAiTurnKey({ turnCounter: 4, day: 2 }, 1)) || a;
  });
  await check('t31_restart_stale', 'Restart / load mid-turn: the stale loop stops and commits nothing more', async () => {
    let stale = false;
    const x = await v96RunScripted(3, [legal(1), legal(2), legal(3)], { isStale: () => stale, settle: async () => { stale = true; } });
    return (x.reason === 'stale_session' && x.executed.length === 1) || `${x.reason} ${x.executed.length}`;
  });
  await check('t32_game_over_mid_turn', 'Game over after action 2: action 3 never executes', async () => {
    let commits = 0;
    const x = await v96RunScripted(3, [legal(1), legal(2), legal(3)], { isGameOver: () => commits >= 2, settle: async () => { commits += 1; } });
    return (x.reason === 'game_over' && x.executed.length === 2) || `${x.reason} ${x.executed.length}`;
  });
  await check('t_ownership_lost', 'If turn ownership moves mid-turn the loop stops immediately', async () => {
    let owns = true;
    const x = await v96RunScripted(3, [legal(1), legal(2)], { ownsTurn: () => owns, settle: async () => { owns = false; } });
    return (x.reason === 'ownership_lost' && x.executed.length === 1) || x.reason;
  });
  await check('t_phases', 'Phases go thinking → acting → (replanning) and never show a failed attempt as acting', async () => {
    const phases: string[] = [];
    await v96RunScripted(1, [invalid(), legal(1)], { onPhase: (p) => phases.push(p) });
    return (phases[0] === 'thinking' && phases.includes('acting') && phases.includes('replanning')) || phases.join(',');
  });
  await check('t_signature', 'Failure signatures include type, target and key parameters', () =>
    (soloAiActionSignature({ type: 'buy_equipment', data: { itemId: 'SolarArray', region: 'QLD' } }) !== soloAiActionSignature({ type: 'buy_equipment', data: { itemId: 'SolarArray', region: 'NSW' } })) || 'region ignored');
  await check('t27_human_lockout_rule', 'Human gameplay is locked only while the rival owns a solo turn', () => {
    let gs: any = { ...JSON.parse(JSON.stringify(initialGameState)), selectedMode: 'ai', gameMode: 'game', currentTurn: 'player', currentActorId: 'player', turnCounter: 1, day: 1 };
    const before = isHumanLockedOutForSoloRival(gs);
    gs = gameStateReducer(gs, { type: 'SET_TURN', payload: 'ai' });
    const during = isHumanLockedOutForSoloRival(gs); const aiActor = isHumanLockedOutForSoloRival(gs, 'ai');
    const team = isHumanLockedOutForSoloRival({ ...gs, selectedMode: 'team_human_ai_vs_ai_ai' });
    return (!before && during && !aiActor && !team) || JSON.stringify([before, during, aiActor, team]);
  });
  await check('t34_copilot_handoff', 'Co-Pilot claim is released for the rival turn and re-claimed on return (real reducer)', () => {
    let gs: any = { ...JSON.parse(JSON.stringify(initialGameState)), selectedMode: 'ai', gameMode: 'game', currentTurn: 'player', currentActorId: 'player', turnCounter: 1, day: 1,
      takeoverSession: { sessionToken: 't', status: 'active', targetActorId: 'player', executionGeneration: 1, claimHeld: true } };
    // With the Co-Pilot holding the human claim, only its executor may end the human turn (a plain SET_TURN is refused).
    const blocked = gameStateReducer(gs, { type: 'SET_TURN', payload: 'ai' });
    if (blocked.currentTurn !== 'player') return 'a non-executor SET_TURN moved a Co-Pilot-claimed turn';
    gs = gameStateReducer(gs, { type: 'SET_TURN', payload: { turn: 'ai', fromCoPilotExecutor: true } });
    if (gs.currentTurn !== 'ai' || gs.currentActorId !== 'ai') return `executor handoff failed: ${gs.currentTurn}/${gs.currentActorId}`;
    const waiting = gs.takeoverSession?.status;
    gs = gameStateReducer(gs, { type: 'SET_TURN', payload: 'player' });
    return (waiting === 'waiting_for_other_players' && gs.currentTurn === 'player' && gs.currentActorId === 'player' && gs.takeoverSession?.status !== 'waiting_for_other_players') || JSON.stringify([waiting, gs.takeoverSession?.status, gs.currentActorId]);
  });

  // End-to-end deterministic cycles with real reducer + canonical executor
  const s1 = await v96WithIsolatedGlobalsAsync(() => runHumanVsAiTurnFlowStressTest({ days: 30, seed: 9601 }));
  const s2 = await v96WithIsolatedGlobalsAsync(() => runHumanVsAiTurnFlowStressTest({ days: 30, seed: 9601 }));
  await check('t40_many_days', '30 Human ↔ AI cycles: no skip, double turn, hang, loop, ownership or AP drift', () =>
    (s1.daysCompleted === 30 && s1.aiTurnsStarted === 30 && s1.aiTurnsFinished === 30 && s1.ownershipViolations.length === 0) || `${s1.daysCompleted}d ${s1.ownershipViolations.slice(0, 3).join(' | ')}`);
  await check('t40b_deterministic', 'The multi-day cycle is deterministic for a seed', () => (s1.finalHash === s2.finalHash && s1.aiSuccessfulActions === s2.aiSuccessfulActions) || `${s1.finalHash} vs ${s2.finalHash}`);
  await check('t40c_ai_actually_plays', 'Across the run the rival really acts (multi-action turns occur)', () => (s1.aiSuccessfulActions >= 30 && s1.maxSuccessfulInTurn >= 2) || `${s1.aiSuccessfulActions} actions, max ${s1.maxSuccessfulInTurn}/turn`);
  await check('t24_one_day_per_cycle', 'Each completed Human + AI cycle advances the day exactly once', () => !s1.ownershipViolations.some(v => /expected \+1/.test(v)) || 'day drift');
  await check('t25_single_return', 'Control returns to the human exactly once per AI turn', () => (s1.duplicateEndsBlocked === s1.duplicateEndAttempts && s1.aiTurnsFinished === s1.daysCompleted) || 'duplicate return');
  await check('t22b_dup_starts_blocked', 'Every duplicate start in the run was blocked', () => (s1.duplicateStartsBlocked === s1.duplicateStartAttempts) || `${s1.duplicateStartsBlocked}/${s1.duplicateStartAttempts}`);
  await check('t39_turn_trace_order', 'Turn trace order: player end → AI start → actions → finalize → day → player', () => {
    const t = s1.trace.map(x => x.split(' ')[0]);
    const i1 = t.indexOf('#PLAYER_END_TURN'), i2 = t.indexOf('#AI_TURN_STARTED', i1), i3 = t.indexOf('#AI_TURN_FINALIZE', i2), i4 = t.indexOf('#DAY_ADVANCED', i3), i5 = t.indexOf('#TURN_OWNER', i4), i6 = t.indexOf('#PLAYER_TURN_ACTIVE', i5);
    const actionsInside = t.slice(i2, i3).every(k => k === '#AI_TURN_STARTED' || k === '#AI_ACTION_COMMITTED');
    return (i1 >= 0 && i1 < i2 && i2 < i3 && i3 < i4 && i4 < i5 && i5 < i6 && actionsInside) || t.slice(0, 14).join(' ');
  });
  const storm = await v96WithIsolatedGlobalsAsync(() => runHumanVsAiTurnFlowStressTest({ days: 10, seed: 9602, failEvery: 2 }));
  await check('t_failure_storm_stress', 'Failure-storm stress (every 2nd action fails) completes, bounded', () =>
    (storm.daysCompleted === 10 && storm.ownershipViolations.length === 0 && storm.maxAttemptsInTurn <= V96_SOLO_AI_LIMITS.MAX_DECISION_ATTEMPTS_PER_TURN) || `${storm.daysCompleted} ${storm.ownershipViolations.slice(0, 2).join('|')}`);
  const maxb = await v96WithIsolatedGlobalsAsync(() => runHumanVsAiTurnFlowStressTest({ days: 8, seed: 9603, aiBudget: 12, allowOverrides: true }));
  await check('t_max_budget_stress', 'Maximum-action stress (12 + overrides) completes within the effective budget', () =>
    (maxb.daysCompleted === 8 && maxb.ownershipViolations.length === 0 && maxb.maxSuccessfulInTurn <= 12 + OVERRIDE_DAILY_CAP) || `${maxb.daysCompleted} max ${maxb.maxSuccessfulInTurn} ${maxb.ownershipViolations.slice(0, 2).join('|')}`);
  return results;
}

