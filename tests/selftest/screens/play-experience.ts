// <imports> written by `npm run imports`: do not edit this block
import { type CurrentObjective, type PlayerAttentionSnapshot } from '../../../src/game/data/types';
import { createDefaultGameSettings } from '../../../src/game/data/default-settings';
import { type GameSettingsState } from '../../../src/game/saves/save-load-replay';
import { type CoPilotTakeoverSession, type CoPilotTakeoverStatus, navAction, rankContextualRecommendations } from '../../../src/game/assistants/guardian';
import { isCoPilotAuthorityExecutable } from '../../../src/game/assistants/co-pilot';
import {
  applyPlayerControlModeToSettings, buildAlternativesIntelligenceAnswer, buildAskEngineIntelligenceAnswer, buildContextualActionSet,
  buildContextualCandidateButtons, buildIntelligenceControlAnswer, buildWhyActionIntelligenceAnswer, classifyGameIntelligenceRequest,
  type ContextualActionInput, type ContextualActionSet, derivePlayerControlState, describeContextualCost, type GameIntelligenceAnswer,
  type GameIntelligenceButton, type GameIntelligenceEvidence, isPlayerControlAuthorityIncrease, nextIntelligenceAnswerId, PLAYER_CONTROL_MODE_META,
  PLAYER_CONTROL_MODES, type PlayerControlMode, type PlayerControlState, type PlayerControlStateInput, resolveHumanCoPilotSettings,
  resolvePlayerControlMode, sanitizeExperienceLayer, type V9SelfTestResult,
} from '../../../src/game/screens/play-experience';
// </imports>

export function buildNextStepIntelligenceAnswer(input: {
  query: string;
  focus: 'general' | 'win' | 'recovery';
  actionSet: ContextualActionSet | null;
  objective: CurrentObjective | null;
  attention: PlayerAttentionSnapshot | null;
  control: PlayerControlState;
  winLines?: string[];
  cash?: number | null;
}): GameIntelligenceAnswer {
  const lines: string[] = [];
  const evidence: GameIntelligenceEvidence[] = [];
  const buttons: GameIntelligenceButton[] = [];
  const set = input.actionSet;
  const rec = set?.recommended || null;
  if (input.focus === 'win' && input.winLines?.length) {
    lines.push(...input.winLines);
    evidence.push({ source: 'Win condition progress', detail: input.winLines.join(' ') });
  }
  if (input.objective) {
    lines.push(`Current goal: ${input.objective.title} (${input.objective.progress.completed}/${input.objective.progress.total} requirements met).`);
    evidence.push({ source: 'Current objective', detail: `${input.objective.title} — ${input.objective.description}` });
    const missing = input.objective.requirements.filter(r => !r.satisfied).slice(0, 2);
    if (missing.length) lines.push(`Still missing: ${missing.map(r => r.label).join('; ')}.`);
  }
  if (input.attention && input.attention.state !== 'good') {
    lines.push(`Needs attention — ${input.attention.label}: ${input.attention.detail}`);
    evidence.push({ source: 'Player attention monitor', detail: `${input.attention.state.replace(/_/g, ' ')}: ${input.attention.label}` });
  }
  if (input.focus === 'recovery' && typeof input.cash === 'number') {
    lines.push(`Cash on hand: $${Math.round(input.cash).toLocaleString('en-AU')}.`);
    evidence.push({ source: 'Player state', detail: `Cash $${Math.round(input.cash).toLocaleString('en-AU')}` });
  }
  if (rec) {
    lines.push(`Recommended: ${rec.label} — ${rec.reasons[0] || rec.description || 'highest-ranked legal action'}. Cost: ${describeContextualCost(rec)}.`);
    evidence.push({ source: rec.sourceSystem, detail: rec.scoreBreakdown.map(f => `${f.factor} ${f.points >= 0 ? '+' : ''}${Math.round(f.points)}`).join(', ') });
    buttons.push(...buildContextualCandidateButtons(rec, input.control, { includeWhy: true, includeAlternatives: true }));
  } else {
    lines.push('The game has no scored legal action for you right now. You can open More Actions or end your turn.');
  }
  if (input.focus === 'recovery' && input.control.owner !== 'ai_only' && !input.control.copilotHoldsControl && input.control.isHumanTurn) {
    buttons.push({ id: 'recover_me', label: 'Let Co-Pilot Recover Me', kind: 'take_over_turn', tone: 'secondary' });
  }
  if (!input.control.isHumanTurn) lines.push('It is not your turn — actions unlock when your turn starts.');
  const grounded = Boolean(rec || input.objective);
  return {
    id: nextIntelligenceAnswerId('next'),
    query: input.query,
    kind: grounded ? 'next_step' : 'insufficient',
    title: input.focus === 'win' ? 'What to focus on to win' : input.focus === 'recovery' ? 'Recovering your finances' : 'What to do next',
    lines,
    evidence,
    buttons,
    sourceSystems: ['Contextual Action System', 'Current objective', 'Player attention monitor'],
    grounded
  };
}


function v9TestSettings(mode: PlayerControlMode): GameSettingsState {
  return applyPlayerControlModeToSettings(createDefaultGameSettings(), mode);
}


export function v9TestSession(overrides: Partial<CoPilotTakeoverSession>): CoPilotTakeoverSession {
  return {
    id: 'v9_test_session',
    targetActorId: 'player',
    scope: 'continuous',
    activeObjective: { id: 'o', actorId: 'player', type: 'rebuild_team_economy', description: 'Secure regional control', priority: 'high', targetMetrics: {}, maxTurns: 10, maxSpendAllowed: 1000, allowedActionCategories: [], status: 'active', progressPercentage: 0, targetTurn: 10, createdTurn: 1 } as any,
    activePlan: { id: 'p', title: 'Plan', multiTurnPlanSequence: [] } as any,
    startTurn: 1,
    currentTurnCount: 0,
    maxTurnsAllowed: 999,
    totalSpent: 0,
    maxSpendAllowed: 1000,
    actionsExecutedCount: 0,
    maxActionsAllowed: 99,
    status: 'active',
    sessionToken: 'tok',
    ...overrides
  } as CoPilotTakeoverSession;
}


export function runV9ExperienceSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => boolean | string) => {
    try {
      const out = fn();
      results.push({ id, name, passed: out === true, detail: out === true ? 'ok' : String(out || 'failed') });
    } catch (e) {
      results.push({ id, name, passed: false, detail: e instanceof Error ? e.message : String(e) });
    }
  };
  const state = { gameMode: 'game', turnCounter: 3, day: 2, currentActorId: 'player', humanPlayerId: 'player' };

  // --- Control model: mapping and canonical settings
  check('ctl_roundtrip', 'Every player mode round-trips through the canonical technical authority', () => {
    for (const mode of PLAYER_CONTROL_MODES) {
      const s = v9TestSettings(mode);
      const back = resolvePlayerControlMode(s, state);
      if (back !== mode) return `${mode} resolved as ${back}`;
      if (s.smartSettingsProfile?.coPilotMode !== PLAYER_CONTROL_MODE_META[mode].conceptual) return `${mode}: profile coPilotMode drifted`;
    }
    return true;
  });
  check('ctl_manual_not_exec', 'Manual: Co-Pilot authority is not executable', () => !isCoPilotAuthorityExecutable(resolveHumanCoPilotSettings(v9TestSettings('manual'), state)) || 'manual executable');
  check('ctl_advisor_not_exec', 'Advisor: Co-Pilot can recommend but cannot execute', () => {
    const cp = resolveHumanCoPilotSettings(v9TestSettings('advisor'), state);
    return (cp.coPilotEnabled && cp.authorityMode === 'recommendations' && !isCoPilotAuthorityExecutable(cp)) || `authority ${cp.authorityMode}`;
  });
  check('ctl_assistant_ask', 'Assistant maps to ask-before-acting (approval required)', () => resolveHumanCoPilotSettings(v9TestSettings('assistant'), state).authorityMode === 'ask_before_acting' || 'wrong authority');
  check('ctl_rescue_exec', 'Rescue maps to automatic_rescue with its canonical switch enabled', () => {
    const cp = resolveHumanCoPilotSettings(v9TestSettings('rescue'), state);
    return (cp.authorityMode === 'automatic_rescue' && isCoPilotAuthorityExecutable(cp)) || 'rescue not executable';
  });
  check('ctl_preserves_custom', 'Changing mode never overwrites Guardian / Auto Mode settings', () => {
    const base = createDefaultGameSettings();
    const custom = { ...base, guardianAiSettings: { ...base.guardianAiSettings, enabled: !base.guardianAiSettings?.enabled }, autoModeSettings: { ...base.autoModeSettings, v9Marker: 7 } as any } as GameSettingsState;
    const next = applyPlayerControlModeToSettings(custom, 'autonomous');
    return (next.guardianAiSettings === custom.guardianAiSettings && next.autoModeSettings === custom.autoModeSettings) || 'custom settings changed';
  });
  check('ctl_increase_detect', 'Authority increases are detected (confirmation required)', () => (
    isPlayerControlAuthorityIncrease('advisor', 'autonomous') && isPlayerControlAuthorityIncrease('manual', 'rescue') && !isPlayerControlAuthorityIncrease('autonomous', 'advisor')
  ) || 'rank order wrong');

  // --- Control state selector
  const derive = (mode: PlayerControlMode, session: CoPilotTakeoverSession | null, extra?: Partial<PlayerControlStateInput>) => derivePlayerControlState({
    gameSettings: v9TestSettings(mode), gameState: state, takeoverSession: session, isHumanTurn: true, currentActorName: 'Riley', apUsed: 1, apTotal: 4, ...extra
  });
  check('state_manual', "Manual with no session: YOU'RE PLAYING, no Take Control", () => {
    const s = derive('manual', null);
    return (s.phase === 'manual' && s.owner === 'human' && !s.canTakeControl && !s.copilotHoldsControl) || s.phase;
  });
  check('state_autonomous_ready', 'Autonomous selected but not started: ready + Start, not controlling', () => {
    const s = derive('autonomous', null, { canStartAutonomous: true });
    return (s.phase === 'autonomous_ready' && s.canStart && !s.copilotHoldsControl && s.headline === "YOU'RE PLAYING") || s.phase;
  });
  check('state_autonomous_active', 'Autonomous live session: CO-PILOT CONTROLLING with Take Control and action progress', () => {
    const s = derive('autonomous', v9TestSession({ status: 'active' }));
    return (s.owner === 'copilot' && s.headline === 'CO-PILOT CONTROLLING' && s.canTakeControl && s.actionProgress?.current === 2 && s.actionProgress.total === 4 && s.objective === 'Secure regional control') || `${s.phase}/${s.headline}`;
  });
  check('state_planning_executing', 'Planning and executing session phases are distinguished', () => {
    const p = derive('autonomous', v9TestSession({ status: 'planning' }));
    const e = derive('autonomous', v9TestSession({ status: 'executing' }));
    return (p.phase === 'planning' && e.phase === 'executing') || `${p.phase}/${e.phase}`;
  });
  check('state_waiting', 'Rival turn with live session: waiting state, not frozen, no duplicate start', () => {
    const s = derive('autonomous', v9TestSession({ status: 'waiting_for_other_players' }), { isHumanTurn: false });
    return (s.phase === 'waiting_other_actor' && s.detail.includes('Riley') && !s.canStart) || s.phase;
  });
  check('state_rescue_active', 'Rescue session shows CO-PILOT RESCUE', () => {
    const s = derive('rescue', v9TestSession({ status: 'active', scope: 'current_turn' }));
    return (s.headline === 'CO-PILOT RESCUE' && s.phase === 'rescue_active') || `${s.phase}/${s.headline}`;
  });
  check('state_rescue_available', 'Rescue without session: available, human playing, explicit start only', () => {
    const s = derive('rescue', null);
    return (s.phase === 'rescue_available' && s.owner === 'human' && s.canStart && !s.copilotHoldsControl) || s.phase;
  });
  check('state_stopped', 'After Take Control (latched session): stopped manually, resumable, not controlling', () => {
    const s = derive('autonomous', v9TestSession({ status: 'interrupted', manualStopLatched: true, sessionToken: undefined }));
    return (s.phase === 'stopped_manually' && s.canResume && !s.canTakeControl && !s.copilotHoldsControl) || s.phase;
  });
  check('state_paused', 'Non-manual interrupt shows paused (not controlling)', () => {
    const s = derive('autonomous', v9TestSession({ status: 'interrupted' }));
    return (s.phase === 'paused' && !s.copilotHoldsControl) || s.phase;
  });
  check('state_completed', 'Objective completed returns control to the human', () => {
    const s = derive('rescue', v9TestSession({ status: 'completed', returnReason: 'objective_completed' }));
    return (s.phase === 'objective_completed' && s.owner === 'human' && !s.canTakeControl) || s.phase;
  });
  check('state_failed_ended', 'Failed and terminated sessions are reported without claiming control', () => {
    const f = derive('autonomous', v9TestSession({ status: 'failed', lastActionError: 'x' }));
    const t = derive('autonomous', v9TestSession({ status: 'terminated' }));
    return (f.phase === 'session_failed' && t.phase === 'session_ended' && !f.copilotHoldsControl && !t.copilotHoldsControl) || `${f.phase}/${t.phase}`;
  });
  check('state_starting', 'A Start still in flight is shown as starting and can be cancelled', () => {
    const s = derive('autonomous', null, { startPending: true });
    return (s.headline === 'CO-PILOT STARTING' && s.canTakeControl && s.copilotHoldsControl) || s.phase;
  });
  check('state_blocked', 'Blocked session is surfaced as blocked', () => derive('autonomous', v9TestSession({ status: 'blocked', lastActionError: 'No cash' })).phase === 'blocked' || 'not blocked');
  check('state_approval', 'Assistant proposal pending shows waiting for approval', () => {
    const s = derive('assistant', null, { pendingProposal: true });
    return (s.phase === 'assistant_waiting_approval' && s.owner === 'shared') || s.phase;
  });
  check('state_ai_only', 'AI-vs-AI match reports the control model as not applicable', () => derive('autonomous', null, { isAiOnlyMatch: true }).phase === 'not_applicable' || 'applied');
  check('state_no_contradiction', 'No state claims both human playing and Co-Pilot controlling', () => {
    const statuses: CoPilotTakeoverStatus[] = ['active', 'planning', 'executing', 'waiting_for_other_players', 'paused', 'interrupted', 'completed', 'failed', 'terminated', 'awaiting_approval', 'blocked', 'resuming', 'ending_player_turn'];
    for (const mode of PLAYER_CONTROL_MODES) {
      for (const status of statuses) {
        for (const turn of [true, false]) {
          const s = derive(mode, v9TestSession({ status }), { isHumanTurn: turn });
          if (s.headline === "YOU'RE PLAYING" && s.copilotHoldsControl) return `${mode}/${status}/${turn}`;
          if (s.copilotHoldsControl && !s.canTakeControl) return `no Take Control for ${mode}/${status}`;
        }
      }
    }
    return true;
  });

  // --- Contextual actions
  const cand = (id: string, utility: number, extra?: any) => ({ id, title: `Action ${id}`, actionType: extra?.actionType || 'sell', category: 'economy', apCost: 1, costEstimate: 0, utilityScore: utility, riskFactor: 10, rewardScore: 50, isValid: true, expectedStateDelta: { cashDelta: 100, apDelta: -1 }, ...extra });
  const objective: CurrentObjective = { id: 'obj', sourceType: 'manual', sourceId: 'obj', title: 'Grow cash', description: '', priority: 1, progress: { completed: 0, total: 1 }, requirements: [], blockers: [], recommendedNextStep: null, completionState: 'active' };
  const rank = (cands: any[]) => rankContextualRecommendations(cands, objective, { apRemaining: 3, cash: 1000, limit: 12 });
  const setFrom = (cands: any[], extra?: Partial<ContextualActionInput>) => buildContextualActionSet({
    rankedRecommendations: rank(cands), invalidCandidates: cands.filter(c => c.isValid === false), objective, attention: { state: 'good', label: 'Stable', detail: '' }, apRemaining: 3, isHumanTurn: true, ...extra
  });
  check('ctx_real_only', 'Only real (canonically legal) candidates become executable actions', () => {
    const set = setFrom([cand('a', 50), cand('b', 70, { isValid: false, invalidationReason: 'Need $500 more' })]);
    const execIds = set.ranked.filter(c => c.execution?.kind === 'copilot_candidate').map(c => c.id);
    return (execIds.length === 1 && execIds[0] === 'a') || execIds.join(',');
  });
  check('ctx_blocked_marked', 'Blocked candidates are marked with the validator reason and never executable', () => {
    const set = setFrom([cand('a', 50), cand('b', 70, { isValid: false, invalidationReason: 'Need $500 more' })]);
    const b = set.blocked[0];
    return (Boolean(b) && !b.legal && b.execution === null && b.blockReason === 'Need $500 more') || 'blocked not surfaced';
  });
  check('ctx_deterministic', 'Ranking is deterministic for identical state', () => {
    const cands = [cand('x', 40), cand('y', 40), cand('z', 60, { actionType: 'travel' })];
    return setFrom(cands).fingerprint === setFrom(cands.slice().reverse()).fingerprint || 'fingerprint differs';
  });
  check('ctx_no_ap_end_turn', 'With 0 AP the recommendation is End Turn', () => setFrom([cand('a', 50)], { rankedRecommendations: [], apRemaining: 0 }).recommended?.id === 'end_turn' || 'not end turn');
  check('ctx_attention', 'A cash crisis boosts cash-raising actions and surfaces the attention route', () => {
    const set = setFrom([cand('sellit', 40), cand('travelit', 45, { actionType: 'travel', expectedStateDelta: { cashDelta: -50, apDelta: -1 } })], {
      attention: { state: 'critical', label: 'Bankruptcy danger', detail: 'Cash is $50.', navigation: navAction('market', 'Show cash actions') }
    });
    const sell = set.ranked.find(c => c.id === 'sellit');
    return (Boolean(sell) && sell!.scoreBreakdown.some(f => f.factor.startsWith('Addresses')) && set.ranked.some(c => c.id === 'attention_market')) || 'no attention boost';
  });
  check('ctx_all_actions_reachable', 'Available surfaces are exposed so the full feature set stays reachable', () => {
    const set = setFrom([cand('a', 50)], { surfaces: [{ id: 'shop', label: 'Shop', icon: '🛒', target: 'shop', category: 'tools', legal: true }, { id: 'sab', label: 'Sabotage', icon: 'x', target: 'sabotage', category: 'c', legal: false }] });
    return (set.available.length === 1 && set.available[0].navigation?.target === 'shop') || 'surfaces wrong';
  });
  check('ctx_buttons_respect_control', 'Do It is withheld while Co-Pilot controls the turn or on another actor’s turn', () => {
    const set = setFrom([cand('a', 50)]);
    const c = set.recommended!;
    const human = derive('advisor', null);
    const copilot = derive('autonomous', v9TestSession({ status: 'active' }));
    const rival = derive('advisor', null, { isHumanTurn: false });
    const hasDo = (s: PlayerControlState) => buildContextualCandidateButtons(c, s).some(b => b.kind === 'do');
    return (hasDo(human) && !hasDo(copilot) && !hasDo(rival)) || 'Do It gating wrong';
  });

  // --- Game Intelligence routing
  const route = (q: string) => classifyGameIntelligenceRequest(q);
  check('gi_stop', '"Stop" / "Give me control back" route to Take Control', () => {
    const a = route('Stop'); const b = route('Give me control back'); const c = route('Stop controlling me');
    return (a.kind === 'control' && (a as any).command === 'take_control' && (b as any).command === 'take_control' && (c as any).command === 'take_control') || JSON.stringify([a, b, c]);
  });
  check('gi_modes', 'Explicit mode commands route to the canonical control model', () => {
    const a = route('Switch to Advisor') as any; const b = route('Help me but ask before acting') as any; const c = route('Go autonomous') as any;
    return (a.mode === 'advisor' && b.mode === 'assistant' && c.mode === 'autonomous') || JSON.stringify([a, b, c]);
  });
  check('gi_no_loose_autonomy', 'Questions that merely mention autonomy do not change control', () => {
    const a = route('What does autonomous mode do?'); const b = route('Why did the AI choose that?'); const c = route('Is rescue good for me?');
    return (a.kind !== 'control' && b.kind !== 'control' && c.kind !== 'control') || JSON.stringify([a, b, c]);
  });
  check('gi_takeover_turn', '"Take over this turn" requires an explicit button (no immediate start)', () => {
    const r = route('Take over this turn');
    if (r.kind !== 'control') return 'not control';
    const ans = buildIntelligenceControlAnswer(r as any, derive('advisor', null), 'Take over this turn');
    return (!ans.immediate && ans.buttons.some(b => b.kind === 'take_over_turn')) || 'immediate start';
  });
  check('gi_increase_needs_click', 'Authority increases are never applied immediately', () => {
    const ans = buildIntelligenceControlAnswer({ kind: 'control', command: 'set_mode', mode: 'autonomous' }, derive('advisor', null), 'go autonomous');
    return (!ans.immediate && ans.buttons[0]?.kind === 'set_mode') || 'applied without confirmation';
  });
  check('gi_decrease_immediate', 'Authority decreases apply immediately', () => {
    const ans = buildIntelligenceControlAnswer({ kind: 'control', command: 'set_mode', mode: 'advisor' }, derive('autonomous', null), 'switch to advisor');
    return (ans.immediate?.kind === 'set_mode') || 'not immediate';
  });
  check('gi_next_alt_why', 'Next step / alternatives / why answers are built from real candidates', () => {
    const set = setFrom([cand('a', 60), cand('b', 50), cand('c', 40, { actionType: 'travel' })]);
    const ctl = derive('advisor', null);
    const next = buildNextStepIntelligenceAnswer({ query: 'q', focus: 'general', actionSet: set, objective, attention: null, control: ctl });
    const alt = buildAlternativesIntelligenceAnswer({ query: 'q', actionSet: set, control: ctl, excludeId: set.recommended?.id });
    const why = buildWhyActionIntelligenceAnswer({ query: 'q', candidate: set.recommended!, actionSet: set, control: ctl });
    const realIds = new Set(set.ranked.map(c => c.id));
    const buttonsReal = [...next.buttons, ...alt.buttons, ...why.buttons].every(b => !b.candidateId || realIds.has(b.candidateId));
    return (next.grounded && alt.grounded && why.lines.some(l => l.includes('outranks')) && buttonsReal) || 'answers not grounded';
  });
  check('gi_insufficient', 'With no evidence Game Intelligence says so instead of inventing an answer', () => {
    const ans = buildNextStepIntelligenceAnswer({ query: 'q', focus: 'general', actionSet: null, objective: null, attention: null, control: derive('manual', null) });
    const ask = buildAskEngineIntelligenceAnswer('q', null);
    return (!ans.grounded && ans.kind === 'insufficient' && !ask.grounded) || 'fabricated';
  });
  check('layer_sanitize', 'Layer navigation state sanitizes to PLAY by default', () => (
    sanitizeExperienceLayer(undefined) === 'play' && sanitizeExperienceLayer('lab') === 'lab' && sanitizeExperienceLayer('bogus') === 'play'
  ) || 'bad sanitize');
  return results;
}

