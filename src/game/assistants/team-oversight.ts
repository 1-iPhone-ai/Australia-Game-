// <imports> written by `npm run imports`: do not edit this block
import { CRAFTING_RECIPES, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import {
  type AutomationPreference, computeDynamicReserve, computeEconomicPhase, getRegionData, getResourceMarketPrice, type GovernanceLogEntry,
  type GovernanceProposalResolution, type GovernanceWeightSettings,
} from '../data/types';
import { createDefaultTeamAutoModePolicy, DEFAULT_GAME_SETTINGS, sanitizeTeamAutoModePolicy } from '../data/default-settings';
import {
  type ActorAiPlan, type DecisionScoreStage, globalDeterministicCounters, nextBranchId, nextDecisionId, type RecordedRandomDraw,
  type TeamReservationTargetKind, type TeamState,
} from '../core/helpers';
import { type GameSettingsState, isHumanActor } from '../saves/save-load-replay';
import { type ActorState, TEAM_RESERVATION_TARGET_KINDS } from '../rules/actions-and-reducer';
import { getActorSpendableCash, isEndgamePeriod } from '../rules/economy-and-teams';
import {
  APPROVAL_MAX_REVISED_PROPOSALS, canonicalizeAutoBalanceState, type ExtendedActorState, type ExtendedGameState, type GameState,
  getRejectedProposalSignatures, type GuardianEvaluationContext, normalizeAutoModeIntensity, sanitizeAutoModeGlobalSettings, type TeamGovernanceMode,
  type TeamGovernanceOverrideMode,
} from '../rival/decision-systems';
import { type AIAction, evaluateGuardianRiskPipeline, type ScoredTeamAiDecision } from '../advice/ask-the-game';
import { normalizePermissionMode } from './command-center';
import {
  ACTION_REQUIREMENT_COMPARATORS, ACTION_REQUIREMENT_FAILURE_BEHAVIORS, ACTION_REQUIREMENT_KINDS, ACTION_REQUIREMENT_MAX_GROUP_DEPTH,
  ACTION_REQUIREMENT_SCOPE_KINDS, type ActionRequirement, type ActionRequirementFailureBehavior, type ActionRequirementKind, type ActionRequirementScope,
  type ActionRequirementScopeKind, type AdaptiveStrategyMode, type AiOperationsAuditorMode, type AiOperationsCategoryAuthority,
  type AiOperationsDetectionRule, type AiOperationsEvent, type AiOperationsIncident, type AiOperationsIncidentCategory, type AiOperationsIncidentStatus,
  type AiOperationsRecoveryAction, type AiOperationsSourceSystem, detectActionBudgetMismatch, detectAiTurnLifecycleStall, detectOrphanedActionToken,
  detectOrphanedApprovalRequest, detectPartialExecutionWithinTurn, detectRepeatedGovernorDeadlock, detectRepeatedRejectedProposals,
  detectSequenceHealthDegraded, detectTreasuryRequestUnresolved, detectUnusedOverrideGrant, type EconomicPhase, type PolicyOverlay, type RequirementGroup,
  type SequenceStepFallbackAction, type SmartSettingsProfile, type TeamDirective, type TeamModeActionCategory, type TeamOverseerState,
} from './strategy-planner';
// </imports>
// ============================================================================
// SECTION 18: TEAM OVERSIGHT, APPROVALS, SEQUENCES, AND AUTO MODE
// ============================================================================
export const createDefaultTeamOverseerState = (): TeamOverseerState => ({
  strategicDirectives: [],
  directiveHistory: [],
  policyOverlays: [],
  overlayHistory: [],
  currentAdaptiveStrategyMode: 'stable',
  strategyModeSinceDay: 0,
  safeModeActive: false,
  safeModeReason: '',
  lastEvaluationDay: 0,
  lastEvaluationTurn: 0,
  minorChangesThisTurn: 0,
  majorChangesToday: 0,
  lastChangeDay: 0,
  lockedOverlaySettingKeys: [],
  lockedDirectiveActorIds: [],
  paused: false
});
// Team AI Overseer System Phase O10 (GD8): structural/referential validation only — never semantic
// (an objective string's content, an allowedActionCategories set's internal consistency, etc. are
// never re-derived). A well-formed directive/overlay saved by this build always has every one of
// these fields at the right type and a still-valid settingKey, so this never rejects a currently-
// valid save; it only ever drops entries that were already malformed or reference since-removed data.
const detectActorTurnOrderOverlap: AiOperationsDetectionRule = (team, day, _turn) => {
  const openActorIds = new Set<string>();
  const openStartByActor = new Map<string, AiOperationsEvent & { type: 'AI_TURN_STARTED' }>();
  for (const event of team.auditor.eventLog) {
    if (!event.actorId) continue;
    if (event.type === 'AI_TURN_STARTED') {
      if (openActorIds.size > 0 && !openActorIds.has(event.actorId)) {
        const otherActorId = [...openActorIds][0];
        const otherStarted = openStartByActor.get(otherActorId);
        return {
          type: 'ai_actor_turn_order_overlap',
          category: 'parallel_execution',
          severity: 'major',
          teamId: team.id,
          actorId: event.actorId,
          day,
          turn: _turn,
          expectedWorkflowState: 'exactly one actor on this team has an open turn at any moment',
          actualWorkflowState: `actor ${event.actorId} started a turn while actor ${otherActorId} still had an open turn from day ${otherStarted?.day ?? 'unknown'}`,
          evidence: otherStarted ? [otherStarted, event] : [event],
          likelyCause: 'Two actors on the same team appear to have been mid-turn at the same time, violating the single-actor-at-a-time turn invariant.',
          confidence: 0.5,
          userSummary: 'Two teammates appear to have had overlapping turns.',
          technicalDetails: `Actor ${event.actorId} emitted AI_TURN_STARTED on day ${event.day} while actor ${otherActorId}'s turn (started day ${otherStarted?.day ?? 'unknown'}) had not yet emitted AI_TURN_FINISHED.`,
          recoveryOptions: [],
          authorityRequired: 'locked',
          safeModeTriggered: false,
          dedupSignature: `ai_actor_turn_order_overlap:${[event.actorId, otherActorId].sort().join(':')}`
        };
      }
      openActorIds.add(event.actorId);
      openStartByActor.set(event.actorId, event);
    } else if (event.type === 'AI_TURN_FINISHED') {
      openActorIds.delete(event.actorId);
      openStartByActor.delete(event.actorId);
    }
  }
  return null;
};

// AI Operations Auditor Phase AA9: Rule 12 — an actor finished 3+ consecutive turns with
// actionsUsedThisTurn === 0. Deliberately does NOT classify this as a bug: per the roadmap's own
// "never override intentional waiting" requirement, this rule only fires when it can find no
// corroborating explanation already surfaced elsewhere (no GOVERNOR_RESTRICTION_CLASSIFIED at
// 'severely_restricted'/'governor_deadlock' and no orphaned-approval/Treasury-request signal for
// this actor in the same window, both already covered by their own dedicated rules) — in which
// case the honest classification is "insufficient evidence to distinguish a bug from intentional
// strategic waiting," not a claim that something is actually wrong. Low confidence, informational
// severity, by design. Monitor-only: never touches decision-making.
const AA9_NO_PROGRESS_STREAK_THRESHOLD = 3;
const detectNoProgressInconclusive: AiOperationsDetectionRule = (team, day, _turn) => {
  const streakByActor = new Map<string, (AiOperationsEvent & { type: 'AI_TURN_FINISHED' })[]>();
  const hasCorroboratingSignalByActor = new Map<string, boolean>();
  for (const event of team.auditor.eventLog) {
    if (!event.actorId) continue;
    if (event.type === 'GOVERNOR_RESTRICTION_CLASSIFIED' && (event.level === 'severely_restricted' || event.level === 'governor_deadlock')) {
      hasCorroboratingSignalByActor.set(event.actorId, true);
    }
    if (event.type === 'AI_APPROVAL_REQUEST_CREATED' || event.type === 'AI_APPROVAL_REQUEST_DISPLAYED' || event.type === 'TREASURY_FUNDING_REQUEST_RESOLVED') {
      hasCorroboratingSignalByActor.set(event.actorId, true);
    }
    if (event.type !== 'AI_TURN_FINISHED') continue;
    if (event.actionsUsedThisTurn === 0) {
      const streak = streakByActor.get(event.actorId) || [];
      streak.push(event);
      streakByActor.set(event.actorId, streak);
    } else {
      streakByActor.delete(event.actorId);
      hasCorroboratingSignalByActor.delete(event.actorId);
    }
  }
  for (const [actorId, streak] of streakByActor) {
    if (streak.length >= AA9_NO_PROGRESS_STREAK_THRESHOLD && !hasCorroboratingSignalByActor.get(actorId)) {
      return {
        type: 'ai_no_progress_inconclusive',
        category: 'state_invariant',
        severity: 'informational',
        teamId: team.id,
        actorId,
        day,
        turn: _turn,
        expectedWorkflowState: 'actionsUsedThisTurn > 0 at least occasionally, OR a corroborating restriction/approval/funding signal explaining the pause',
        actualWorkflowState: `${streak.length} consecutive turns with actionsUsedThisTurn === 0 and no corroborating signal observed`,
        evidence: streak.slice(-3),
        likelyCause: 'Unknown — could be a genuine stall, or could be the AI deliberately choosing to wait (e.g. no action currently clears its own scoring bar). This event log alone cannot distinguish the two.',
        confidence: 0.25,
        userSummary: 'A teammate has taken no actions for several turns in a row, for an unclear reason.',
        technicalDetails: `Actor ${actorId} has ${streak.length} consecutive AI_TURN_FINISHED{actionsUsedThisTurn:0} events with no corroborating GOVERNOR_RESTRICTION_CLASSIFIED/approval/Treasury-request event observed in the same window.`,
        recoveryOptions: [],
        authorityRequired: 'monitor',
        safeModeTriggered: false,
        dedupSignature: `ai_no_progress_inconclusive:${actorId}`
      };
    }
  }
  return null;
};

// AI Operations Auditor Phase AA9: Rule 13 — 2+ OVERSEER_DIRECTIVE_ISSUED events for the same
// actor on the same day — overlapping/conflicting Strategic Command guidance, since no directive
// resolution/expiry event exists (per AA4's own ground truth, only ISSUED was ever wired), a
// same-day re-issue is the only observable signal that a prior directive may not have had a chance
// to run before being replaced. Monitor-only: never touches directive state.
const detectOverseerDirectiveConflict: AiOperationsDetectionRule = (team, day, _turn) => {
  const issuedTodayByActor = new Map<string, (AiOperationsEvent & { type: 'OVERSEER_DIRECTIVE_ISSUED' })[]>();
  for (const event of team.auditor.eventLog) {
    if (event.type !== 'OVERSEER_DIRECTIVE_ISSUED' || !event.actorId || event.day !== day) continue;
    const issued = issuedTodayByActor.get(event.actorId) || [];
    issued.push(event);
    issuedTodayByActor.set(event.actorId, issued);
  }
  for (const [actorId, issued] of issuedTodayByActor) {
    if (issued.length >= 2) {
      return {
        type: 'ai_overseer_directive_conflict',
        category: 'overseer',
        severity: 'informational',
        teamId: team.id,
        actorId,
        relatedDirectiveId: issued[issued.length - 1].directiveId,
        day,
        turn: _turn,
        expectedWorkflowState: 'at most one Strategic Command directive issued per actor per day',
        actualWorkflowState: `${issued.length} directives issued for this actor on day ${day}`,
        evidence: issued.slice(-3),
        likelyCause: 'A new directive was generated for this actor before the previous one’s day-based expiry, replacing it.',
        confidence: 0.35,
        userSummary: 'A teammate received more than one Strategic Command directive on the same day.',
        technicalDetails: `Actor ${actorId} received ${issued.length} OVERSEER_DIRECTIVE_ISSUED events on day ${day}: ${issued.map(e => e.directiveId).join(', ')}.`,
        recoveryOptions: [],
        authorityRequired: 'monitor',
        safeModeTriggered: false,
        dedupSignature: `ai_overseer_directive_conflict:${actorId}:${day}`
      };
    }
  }
  return null;
};

// AI Operations Auditor Phase AA10: Rule 14 — a LOAD_COMPLETED event exists with no later
// AI_TURN_STARTED/AI_TURN_FINISHED for any actor on this team, and at least a full day has passed
// since the load. Honest limitation, stated plainly: this is a low-confidence, informational-only
// signal — it could just as easily mean this team's turn simply hasn't come up yet as it could mean
// something is genuinely stuck post-load, and the event log alone cannot distinguish the two.
// Nothing in the codebase currently emits SAVE_COMPLETED/LOAD_COMPLETED (both events carry zero
// payload fields, by design, per AA1's own declared-but-unwired scaffolding) — this rule is wired
// and will fire the moment a future phase adds real save/load emission, but is provably a no-op
// today, mirroring AA5's own placeholder-rule precedent. Monitor-only: never touches save/load.
const detectPostLoadInactivity: AiOperationsDetectionRule = (team, day, _turn) => {
  let lastLoad: (AiOperationsEvent & { type: 'LOAD_COMPLETED' }) | null = null;
  let sawTurnActivitySinceLoad = false;
  for (const event of team.auditor.eventLog) {
    if (event.type === 'LOAD_COMPLETED') {
      lastLoad = event;
      sawTurnActivitySinceLoad = false;
      continue;
    }
    if (lastLoad && (event.type === 'AI_TURN_STARTED' || event.type === 'AI_TURN_FINISHED') && team.actorIds.includes(event.actorId || '')) {
      sawTurnActivitySinceLoad = true;
    }
  }
  if (lastLoad && !sawTurnActivitySinceLoad && lastLoad.day < day) {
    return {
      type: 'ai_post_load_inactivity',
      category: 'save_load',
      severity: 'informational',
      teamId: team.id,
      actorId: null,
      day,
      turn: _turn,
      expectedWorkflowState: 'normal turn activity resumes for this team within the day the game was loaded',
      actualWorkflowState: `no AI_TURN_STARTED/AI_TURN_FINISHED observed for any actor on this team since the load on day ${lastLoad.day}`,
      evidence: [lastLoad],
      likelyCause: 'Unknown — could indicate stalled state after a load, or could simply mean this team\'s turn has not come up yet. This event log alone cannot distinguish the two.',
      confidence: 0.2,
      userSummary: 'No teammate on this team has taken a turn since the game was loaded.',
      technicalDetails: `Team ${team.id} last loaded on day ${lastLoad.day}; no AI_TURN_STARTED/AI_TURN_FINISHED for any of its actors (${team.actorIds.join(', ')}) has been observed since.`,
      recoveryOptions: [],
      authorityRequired: 'monitor',
      safeModeTriggered: false,
      dedupSignature: `ai_post_load_inactivity:${team.id}:${lastLoad.day}`
    };
  }
  return null;
};

export function calculateDirectivesUsedThisTurn(log: any[], currentDay: number, settings?: GameSettingsState): number {
  if (!Array.isArray(log)) return 0;
  const escalationCost = settings?.directiveEscalationCost ?? 1;
  let count = 0;
  for (const entry of log) {
    if (!entry) continue;
    const entryDay = entry.day ?? entry.turn ?? entry.createdDay;
    if (entryDay === currentDay && (entry.action === 'ai_directive' || entry.type === 'ai_directive' || entry.type === 'OVERSEER_DIRECTIVE_ISSUED' || entry.actionType === 'ai_directive')) {
      const isEscalated = Boolean(entry.isEscalated || entry.directiveStrength === 'priority' || entry.strength === 'priority');
      count += 1 + (isEscalated ? escalationCost : 0);
    }
  }
  return count;
}

// AI Operations Auditor Phase AA10: Rule 15 — surfaces any UI_STATE_DESYNC_OBSERVED event as an
// incident. Honest limitation: nothing in the codebase currently emits this event (declared in AA1
// as scaffolding, never wired by any phase) — this rule is wired and will surface a real desync
// report the moment a future phase adds a producer, but is provably a no-op today. Monitor-only:
// never touches UI/render state.
const detectUiStateDesyncObserved: AiOperationsDetectionRule = (team, day, _turn) => {
  for (const event of team.auditor.eventLog) {
    if (event.type === 'UI_STATE_DESYNC_OBSERVED') {
      return {
        type: 'ai_ui_state_desync_observed',
        category: 'ui_synchronization',
        severity: 'warning',
        teamId: team.id,
        actorId: event.actorId,
        day,
        turn: _turn,
        expectedWorkflowState: 'displayed UI state matches underlying game state',
        actualWorkflowState: event.description,
        evidence: [event],
        likelyCause: 'A UI-facing value was observed to disagree with the underlying game state it is meant to reflect.',
        confidence: 0.5,
        userSummary: 'Something displayed on screen may not match the game\'s actual state.',
        technicalDetails: `UI_STATE_DESYNC_OBSERVED on day ${event.day}: ${event.description}`,
        recoveryOptions: [],
        authorityRequired: 'monitor',
        safeModeTriggered: false,
        dedupSignature: `ai_ui_state_desync_observed:${event.id}`
      };
    }
  }
  return null;
};

// AI Operations Auditor Phase AA10: Rule 16 — 5+ SEQUENCE_STEP_RETRY_INCREMENTED events across the
// whole team within the current day — a systemic retry-storm signal, distinct from AA8's
// per-step "reached 'stuck'" rule (this fires on the volume of retries building up, even for steps
// that haven't reached SEQUENCE_STEP_MAX_RETRIES individually, and even across multiple different
// steps/actors). Monitor-only: never touches sequence retry counters.
const AA10_RETRY_STORM_THRESHOLD = 5;
const detectSequenceRetryStorm: AiOperationsDetectionRule = (team, day, _turn) => {
  const todaysRetries = team.auditor.eventLog.filter(e => e.type === 'SEQUENCE_STEP_RETRY_INCREMENTED' && e.day === day) as (AiOperationsEvent & { type: 'SEQUENCE_STEP_RETRY_INCREMENTED' })[];
  if (todaysRetries.length >= AA10_RETRY_STORM_THRESHOLD) {
    return {
      type: 'ai_sequence_retry_storm',
      category: 'sequence',
      severity: 'warning',
      teamId: team.id,
      actorId: null,
      day,
      turn: _turn,
      expectedWorkflowState: 'sequence steps retry occasionally, not repeatedly across the whole team in a single day',
      actualWorkflowState: `${todaysRetries.length} SEQUENCE_STEP_RETRY_INCREMENTED events observed today`,
      evidence: todaysRetries.slice(-5),
      likelyCause: 'Multiple sequence steps (possibly across different actors) are repeatedly failing their eligibility/candidate check and retrying, rather than completing or falling back.',
      confidence: 0.45,
      userSummary: 'This team\'s teammate sequences are retrying unusually often today.',
      technicalDetails: `Team ${team.id} recorded ${todaysRetries.length} SEQUENCE_STEP_RETRY_INCREMENTED events on day ${day} across steps: ${[...new Set(todaysRetries.map(e => e.stepId))].join(', ')}.`,
      recoveryOptions: [],
      authorityRequired: 'monitor',
      safeModeTriggered: false,
      dedupSignature: `ai_sequence_retry_storm:${team.id}:${day}`
    };
  }
  return null;
};

export const AUDITOR_DETECTION_RULES: AiOperationsDetectionRule[] = [
  (_team, _day, _turn) => null,
  detectAiTurnLifecycleStall,
  detectOrphanedApprovalRequest,
  detectRepeatedRejectedProposals,
  detectActionBudgetMismatch,
  detectOrphanedActionToken,
  detectUnusedOverrideGrant,
  detectSequenceHealthDegraded,
  detectTreasuryRequestUnresolved,
  detectRepeatedGovernorDeadlock,
  detectPartialExecutionWithinTurn,
  detectActorTurnOrderOverlap,
  detectNoProgressInconclusive,
  detectOverseerDirectiveConflict,
  detectPostLoadInactivity,
  detectUiStateDesyncObserved,
  detectSequenceRetryStorm
];

// AI Operations Auditor Phase AA5: statuses that move an incident from the live `incidents` array
// to `incidentHistory` on transition, mirroring directiveHistory/overlayHistory's own
// move-to-history-on-terminal-status convention.
export const AUDITOR_TERMINAL_INCIDENT_STATUSES: AiOperationsIncidentStatus[] = ['resolved', 'resolved_with_warning', 'unresolved', 'ignored', 'suppressed'];

// AI Operations Auditor Phase AA10: the first phase where a team's mode being 'recommend' or
// higher (vs. 'monitor') actually changes behavior — it populates recoveryOptions with real,
// levels-0-2-only AiOperationsRecoveryAction objects (UI-sync / workflow-resume / safe-fallback),
// presented for the player to read but never auto-applied by this phase (applying one is AA11's
// approval-flow job, AA12's automatic-recovery job). Deliberately narrow: only 5 of the ~19
// incident types detected so far get real recovery options this phase — the ones where a genuinely
// safe, deterministic, levels-0-2 suggestion exists. Every other incident type's recoveryOptions
// stays [] regardless of mode, a stated scope limitation rather than a fabricated suggestion.
export const buildRecoveryOptionsForIncident = (incidentType: string, mode: AiOperationsAuditorMode): AiOperationsRecoveryAction[] => {
  if (mode === 'off' || mode === 'monitor') return [];
  switch (incidentType) {
    case 'ai_turn_lifecycle_stall':
      return [
        { id: `aarec_${incidentType}_L0`, level: 0, description: 'Refresh the turn indicator/HUD status for this actor.', risk: 'low', confidence: 0.6, deterministic: true, idempotent: true },
        { id: `aarec_${incidentType}_L1`, level: 1, description: 'Re-check whether this actor\'s turn can now finish, and resume it if so.', risk: 'low', confidence: 0.4, deterministic: false, idempotent: true }
      ];
    case 'ai_approval_request_orphaned':
      return [
        { id: `aarec_${incidentType}_L0`, level: 0, description: 'Refresh the approval queue display.', risk: 'low', confidence: 0.6, deterministic: true, idempotent: true },
        { id: `aarec_${incidentType}_L1`, level: 1, description: 'Re-display this approval request so it can be resolved.', risk: 'low', confidence: 0.45, deterministic: false, idempotent: false }
      ];
    case 'ai_sequence_step_stuck':
      return [
        { id: `aarec_${incidentType}_L2`, level: 2, description: 'Treat the stuck step as skipped and let the sequence continue.', risk: 'medium', confidence: 0.4, deterministic: true, idempotent: false }
      ];
    case 'ai_action_token_orphaned':
      return [
        { id: `aarec_${incidentType}_L2`, level: 2, description: 'Invalidate the orphaned token so it stops blocking future redemption checks.', risk: 'low', confidence: 0.5, deterministic: true, idempotent: true }
      ];
    case 'ai_sequence_retry_storm':
      return [
        { id: `aarec_${incidentType}_L2`, level: 2, description: 'Cap further retries for today\'s affected steps rather than letting them keep thrashing.', risk: 'medium', confidence: 0.35, deterministic: true, idempotent: false }
      ];
    default:
      return [];
  }
};

// AI Operations Auditor Phase AA12: the full safeguard gate for Bounded Automatic Recovery —
// every one of these must hold before an incident's recovery is ever applied without a human in
// the loop: (1) the team's own mode is 'automatic'; (2) the incident's CATEGORY authority is also
// 'automatic' (never inferred from the team mode alone — categoryAuthority defaults 'locked'/
// 'monitor' per AA1's factory and has no Settings Hub control yet, so enabling the master toggle
// or picking 'automatic' team mode alone can never auto-unlock any category); (3) the specific
// recovery action is BOTH deterministic and idempotent (never a "maybe" action); (4) its confidence
// clears the configured floor; (5) today's automatic-recovery count is still under the configured
// per-day cap. In practice, of AA10's own recovery-option table, only 'ai_action_token_orphaned'
// currently satisfies (3) — every other covered type's own recovery option is either
// non-deterministic or non-idempotent by AA10's own honest design, so this gate structurally
// excludes them regardless of category authority.
export const canApplyAutomaticRecovery = (
  incident: AiOperationsIncident,
  recovery: AiOperationsRecoveryAction,
  team: TeamState,
  modeForTeam: AiOperationsAuditorMode,
  settings: GameSettingsState
): boolean => {
  if (modeForTeam !== 'automatic') return false;
  // AI Operations Auditor Phase AA13: stop-automatic-recovery effect — once this team's Auditor
  // Safe Mode is active, automatic recovery is fully suspended (approval-mode/monitor-mode
  // incident detection and display are completely unaffected) until an explicit
  // resumeAuditorFromSafeMode call, never a daily re-check.
  if (team.auditor.safeModeActive) return false;
  // Post-ship review fix: 'escalated' means a prior automatic-recovery attempt already ran and
  // failed verification for this exact incident (see the call site that sets it). It's not a
  // terminal status (AUDITOR_TERMINAL_INCIDENT_STATUSES doesn't include it, by design — an
  // escalated incident stays visible/actionable), but automatic recovery must still never
  // re-attempt it — otherwise a chronically-failing incident gets silently re-attempted once per
  // day forever, contradicting the "attempted at most once, never looped" design.
  if (incident.status === 'escalated') return false;
  if (team.auditor.categoryAuthority[incident.category] !== 'automatic') return false;
  if (!recovery.deterministic || !recovery.idempotent) return false;
  if (recovery.confidence < settings.teamAiAuditorAutomaticRecoveryMinConfidence) return false;
  const todayCount = team.auditor.automaticRecoveryCountDay === incident.day ? team.auditor.automaticRecoveryCountToday : 0;
  if (todayCount >= settings.teamAiAuditorAutomaticRecoveryMaxPerDay) return false;
  return true;
};

// AI Operations Auditor Phase AA14: the compact status card's 11 distinct states. Safe Mode and
// "escalated, needs review" are checked first regardless of mode (a live safety condition
// overrides an otherwise-idle summary). Each state pairs a short text label with its own icon —
// never a color-only signal, per the roadmap's own explicit accessibility requirement.
export const computeAuditorStatusCardState = (team: TeamState, modeForTeam: AiOperationsAuditorMode): { icon: string; label: string } => {
  const { auditor } = team;
  if (auditor.safeModeActive) return { icon: '🛑', label: 'Safe Mode active — automatic recovery suspended' };
  const escalatedCount = auditor.incidents.filter(i => i.status === 'escalated').length;
  if (escalatedCount > 0) return { icon: '⚠️', label: `${escalatedCount} incident(s) escalated — needs review` };
  if (modeForTeam === 'off') return { icon: '⏸️', label: 'Off' };
  if (modeForTeam === 'monitor') {
    return auditor.incidents.length > 0
      ? { icon: '👁️', label: `Monitoring — ${auditor.incidents.length} incident(s) detected` }
      : { icon: '👁️', label: 'Monitoring — no incidents detected' };
  }
  if (modeForTeam === 'recommend') {
    const actionableCount = auditor.incidents.filter(i => i.recoveryOptions.length > 0).length;
    return actionableCount > 0
      ? { icon: '💡', label: `Recommending — ${actionableCount} recovery suggestion(s)` }
      : { icon: '💡', label: 'Recommending — no actionable incidents' };
  }
  if (modeForTeam === 'approval') {
    return auditor.incidents.some(i => i.status === 'recovery_proposed')
      ? { icon: '❓', label: 'Awaiting approval — a recovery request is pending' }
      : { icon: '❓', label: 'Approval mode — no pending requests' };
  }
  // 'automatic'
  return auditor.automaticRecoveryCountToday > 0
    ? { icon: '⚙️', label: `Automatic — ${auditor.automaticRecoveryCountToday} recovery applied today` }
    : { icon: '⚙️', label: 'Automatic — idle' };
};

// Dashboard tab scaffolding, mirroring OverseerDashboardTabId's naming convention — used starting AA15.
export type AuditorDashboardTabId =
  | 'overview' | 'activeIncidents' | 'turnPipeline' | 'actionAccounting' | 'approvalHealth'
  | 'sequenceHealth' | 'treasuryHealth' | 'overseerHealth' | 'incidentTimeline' | 'settings';
// AI Operations Auditor Phase AA15: tab order/labels for the Auditor Dashboard modal, mirroring
// OVERSEER_DASHBOARD_TAB_ORDER/_LABELS's own const-pair convention exactly.
export const AUDITOR_DASHBOARD_TAB_ORDER: AuditorDashboardTabId[] = ['overview', 'activeIncidents', 'turnPipeline', 'actionAccounting', 'approvalHealth', 'sequenceHealth', 'treasuryHealth', 'overseerHealth', 'incidentTimeline', 'settings'];
export const AUDITOR_DASHBOARD_TAB_LABELS: Record<AuditorDashboardTabId, string> = {
  overview: 'Overview',
  activeIncidents: 'Active Incidents',
  turnPipeline: 'Turn Pipeline',
  actionAccounting: 'Action Accounting',
  approvalHealth: 'Approval Health',
  sequenceHealth: 'Sequence Health',
  treasuryHealth: 'Treasury Health',
  overseerHealth: 'Overseer Health',
  incidentTimeline: 'Incident Timeline',
  settings: 'Settings'
};

// RP4: tab order/labels for the Replay Dashboard (renderReplayViewer upgraded from a flat viewer
// into a tabbed dashboard), mirroring AUDITOR_DASHBOARD_TAB_ORDER/_LABELS's own const-pair convention.
export type ReplayDashboardTabId = 'watch' | 'timeline' | 'decisions' | 'compare' | 'branches' | 'integrity' | 'developer';
export const REPLAY_DASHBOARD_TAB_ORDER: ReplayDashboardTabId[] = ['watch', 'timeline', 'decisions', 'compare', 'branches', 'integrity', 'developer'];
export const REPLAY_DASHBOARD_TAB_LABELS: Record<ReplayDashboardTabId, string> = {
  watch: 'Watch',
  timeline: 'Timeline',
  decisions: 'Decisions',
  compare: 'Compare',
  branches: 'Branches',
  integrity: 'Integrity',
  developer: 'Developer'
};

// AI Operations Auditor Phase AA15: source-system groupings for the 6 shared event-log-filtering
// tabs (turnPipeline/actionAccounting/approvalHealth/sequenceHealth/treasuryHealth/overseerHealth) —
// each tab is the SAME generic renderer parameterized by which AiOperationsSourceSystem values it
// filters eventLog to, per the AA15 plan's "reuse over invention" principle (one shared helper
// across 6 tabs, not 6 bespoke renderers).
export const AUDITOR_DASHBOARD_TAB_SOURCE_SYSTEMS: Partial<Record<AuditorDashboardTabId, AiOperationsSourceSystem[]>> = {
  turnPipeline: ['turn_engine', 'approval_queue'],
  actionAccounting: ['action_tokens', 'action_overrides'],
  approvalHealth: ['approval_queue'],
  sequenceHealth: ['sequences'],
  treasuryHealth: ['treasury'],
  overseerHealth: ['adaptive_overseer', 'strategic_command', 'economy_governor']
};

// AI Operations Auditor Phase AA16 (final phase): AI+AI independence audit, mirroring Team AI
// Overseer System Phase O10's own independence-audit comment above TeamOverseerState. Directly read
// the full body of runAuditorDetectionPass, every function in AUDITOR_DETECTION_RULES
// (detectAiTurnLifecycleStall, detectOrphanedApprovalRequest, detectRepeatedRejectedProposals,
// detectActionBudgetMismatch, detectOrphanedActionToken, detectUnusedOverrideGrant,
// detectSequenceHealthDegraded, detectTreasuryRequestUnresolved, detectRepeatedGovernorDeadlock,
// detectPartialExecutionWithinTurn, detectActorTurnOrderOverlap, detectNoProgressInconclusive,
// detectOverseerDirectiveConflict, detectPostLoadInactivity, detectUiStateDesyncObserved,
// detectSequenceRetryStorm), upsertAiOperationsIncident, resolveAiOperationsIncident, and
// appendAiOperationsEvent. Conclusion: no code path anywhere reads or is influenced by another
// team's AiOperationsAuditorState — every one of these functions resolves strictly via its own
// teamId/team.id parameter, with zero reads of teamsByIdRef.current[otherTeamId] anywhere in the
// Auditor's own code. detectActorTurnOrderOverlap's own pre-existing comment (AA9) already states
// it can only ever detect same-team actor-turn overlaps, since a true cross-team overlap is
// structurally undetectable from a single team's log — a stated scope boundary, not a leak. This is
// a documentation/audit deliverable, not a fix — no leak was found, so none is "fixed."
//
// Per-team Auditor state — genuinely separate from TeamOverseerState (never folded into it), so
// the Auditor's inertness can be proven independently of the Overseer's own state.
export interface AiOperationsAuditorState {
  mode: AiOperationsAuditorMode;
  incidents: AiOperationsIncident[];
  incidentHistory: AiOperationsIncident[];
  eventLog: AiOperationsEvent[];
  categoryAuthority: Record<AiOperationsIncidentCategory, AiOperationsCategoryAuthority>;
  metrics: {
    totalIncidentsDetected: number;
    totalRecoveriesAttempted: number;
    totalRecoveriesSucceeded: number;
    totalRecoveriesFailed: number;
  };
  cooldowns: Record<string, number>;
  safeModeActive: boolean;
  safeModeReason: string;
  lastEvaluationDay: number;
  lastEvaluationTurn: number;
  proposalSignatureCounts: Record<string, number>;
  // AI Operations Auditor Phase AA12: automatic-recovery daily-limit counter — reset whenever
  // automaticRecoveryCountDay no longer matches the current day, mirroring
  // TeamComboTrackingState.comboCountToday/comboCountDay's exact daily-reset shape.
  automaticRecoveryCountToday: number;
  automaticRecoveryCountDay: number;
}

export const createDefaultAiOperationsAuditorState = (): AiOperationsAuditorState => ({
  mode: 'off',
  incidents: [],
  incidentHistory: [],
  eventLog: [],
  categoryAuthority: {
    // Read-only/observation-only categories default to 'monitor' (harmless); everything that
    // touches budgets/tokens/overrides/treasury/governor/execution/state-invariants/recovery
    // itself defaults 'locked' — per the spec's own "default every category to Locked or
    // Monitor-only" instruction. Enabling the master toggle never changes any of these.
    turn_lifecycle: 'monitor', approval_flow: 'monitor', action_proposal: 'monitor',
    action_execution: 'locked', action_budget: 'locked', action_token: 'locked',
    override: 'locked', sequence: 'locked', treasury: 'locked', economy_governor: 'locked',
    overseer: 'monitor', save_load: 'monitor', parallel_execution: 'monitor',
    state_invariant: 'locked', performance: 'monitor', ui_synchronization: 'monitor',
    recovery_failure: 'locked'
  },
  metrics: { totalIncidentsDetected: 0, totalRecoveriesAttempted: 0, totalRecoveriesSucceeded: 0, totalRecoveriesFailed: 0 },
  cooldowns: {},
  safeModeActive: false,
  safeModeReason: '',
  lastEvaluationDay: 0,
  lastEvaluationTurn: 0,
  proposalSignatureCounts: {},
  automaticRecoveryCountToday: 0,
  automaticRecoveryCountDay: 0
});

// Deliberately more conservative than every other sanitizer in this file: only `mode` is trusted
// from a persisted save (validated against the closed union); every other field always resets to
// its default regardless of what's stored, since AA1 has no code path that could have produced a
// legitimate non-default value yet, and the spec requires the Auditor to "never replay old
// recoveries, revalidate/expire stale incidents rather than trusting them." Later phases may
// selectively loosen specific fields once real incident-revalidation logic exists to make
// trusting them safe — a deliberate one-way ratchet in the opposite direction of this file's
// usual "trust unless malformed" sanitizers, justified by how much riskier stale Auditor
// recovery/incident state would be to silently trust than stale gameplay state.
export const sanitizeAiOperationsAuditorState = (value: unknown): AiOperationsAuditorState => {
  const defaults = createDefaultAiOperationsAuditorState();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<AiOperationsAuditorState>;
  return {
    mode: (['off', 'monitor', 'recommend', 'approval', 'automatic'] as AiOperationsAuditorMode[]).includes(source.mode as AiOperationsAuditorMode)
      ? (source.mode as AiOperationsAuditorMode)
      : defaults.mode,
    incidents: [],
    incidentHistory: [],
    eventLog: [],
    categoryAuthority: defaults.categoryAuthority,
    metrics: defaults.metrics,
    cooldowns: {},
    safeModeActive: false,
    safeModeReason: '',
    lastEvaluationDay: 0,
    lastEvaluationTurn: 0,
    proposalSignatureCounts: {},
    automaticRecoveryCountToday: 0,
    automaticRecoveryCountDay: 0
  };
};

// Team AI Overseer System Phase O2: pure diagnostic — reads only existing state (win-metric gap,
// Governor-restricted actor count, endgame timing) and picks which AdaptiveStrategyMode currently
// applies. Coordination Repair's real signal doesn't exist until Strategic Command ships (O5+); the
// caller always passes hasCoordinationConflict=false until then — a stated, honest gap rather than
// a faked signal, matching this file's own convention of disclosing structural limits inline.
export const computeAdaptiveStrategyModeSignal = (params: {
  teamMetricValue: number;
  opponentMetricValue: number;
  restrictedActorCount: number;
  hasCoordinationConflict: boolean;
  endgameActive: boolean;
  currentMode: AdaptiveStrategyMode;
  settings: GameSettingsState;
}): { candidateMode: AdaptiveStrategyMode; confidence: number; evidence: string[] } => {
  const { teamMetricValue, opponentMetricValue, restrictedActorCount, hasCoordinationConflict, endgameActive, currentMode, settings } = params;
  const referenceValue = Math.max(teamMetricValue, opponentMetricValue, 1);
  const percentBehind = teamMetricValue < opponentMetricValue ? ((opponentMetricValue - teamMetricValue) / referenceValue) * 100 : 0;
  const percentAhead = teamMetricValue > opponentMetricValue ? ((teamMetricValue - opponentMetricValue) / referenceValue) * 100 : 0;

  if (restrictedActorCount > 0) {
    return {
      candidateMode: 'recovery',
      confidence: Math.min(0.95, 0.6 + restrictedActorCount * 0.1),
      evidence: [`${restrictedActorCount} teammate(s) at or above the Governor-restricted-turns threshold.`]
    };
  }

  const comebackThreshold = currentMode === 'comeback' ? settings.teamAiAdaptiveOverseerComebackExitPercent : settings.teamAiAdaptiveOverseerComebackEnterPercent;
  if (percentBehind >= comebackThreshold) {
    if (settings.overseerWinConditionCounterStrategyEnabled) {
      const winCond = settings.winCondition || 'money';
      const counterMode: AdaptiveStrategyMode = winCond === 'money'
        ? 'counter_money_leader'
        : winCond === 'regions'
          ? 'counter_region_leader'
          : winCond === 'challenges'
            ? 'counter_challenge_leader'
            : 'counter_net_worth_leader';
      return {
        candidateMode: counterMode,
        confidence: Math.min(0.95, 0.5 + (percentBehind / Math.max(1, comebackThreshold)) * 0.25),
        evidence: [`Team is ${percentBehind.toFixed(1)}% behind on ${winCond} win condition. Overseer counter-strategy engaged.`]
      };
    }
    return {
      candidateMode: 'comeback',
      confidence: Math.min(0.95, 0.5 + (percentBehind / Math.max(1, comebackThreshold)) * 0.25),
      evidence: [`Team is ${percentBehind.toFixed(1)}% behind the opponent on the active win-condition metric.`]
    };
  }

  const protectLeadThreshold = currentMode === 'protect_lead' ? settings.teamAiAdaptiveOverseerProtectLeadExitPercent : settings.teamAiAdaptiveOverseerProtectLeadEnterPercent;
  if (percentAhead >= protectLeadThreshold) {
    return {
      candidateMode: 'protect_lead',
      confidence: Math.min(0.95, 0.5 + (percentAhead / Math.max(1, protectLeadThreshold)) * 0.25),
      evidence: [`Team is ${percentAhead.toFixed(1)}% ahead of the opponent on the active win-condition metric.`]
    };
  }

  if (endgameActive) {
    return {
      candidateMode: 'endgame_push',
      confidence: 0.7,
      evidence: ['The match has entered its endgame window.']
    };
  }

  if (hasCoordinationConflict) {
    return {
      candidateMode: 'coordination_repair',
      confidence: 0.6,
      evidence: ['Repeated coordination conflicts detected between teammates.']
    };
  }

  return { candidateMode: 'stable', confidence: 0.5, evidence: ['No strategy-mode trigger currently active.'] };
};
// Team AI Overseer System Phase O2: applies Part 11's stability rules — a non-Recovery mode change
// must wait teamAiAdaptiveOverseerMinimumStrategyDurationDays since the last change; Recovery is
// the spec's stated emergency exception and can pre-empt immediately.
export const resolveAdaptiveStrategyModeTransition = (
  candidateMode: AdaptiveStrategyMode,
  currentMode: AdaptiveStrategyMode,
  strategyModeSinceDay: number,
  currentDay: number,
  minimumDurationDays: number
): boolean => {
  if (candidateMode === currentMode) return false;
  if (candidateMode === 'recovery') return true;
  return (currentDay - strategyModeSinceDay) >= minimumDurationDays;
};

// Team AI Overseer System Phase O4: lightweight outcome review, called from every path that
// ends a PolicyOverlay's active life (daily no-candidate revert, manual Revert Now, Dismiss).
// Reuses the overlay's own startMetricValue (captured once at creation time) rather than
// re-deriving a baseline — pure, no closures, matching this file's module-level-helper convention.
export const computeOverlayOutcomeNote = (overlay: PolicyOverlay, currentMetricValue: number): string => {
  if (typeof overlay.startMetricValue !== 'number' || !isFinite(overlay.startMetricValue)) {
    return 'Outcome unavailable (no baseline metric was recorded when this overlay began).';
  }
  const delta = currentMetricValue - overlay.startMetricValue;
  const direction = delta > 0 ? 'increased' : delta < 0 ? 'decreased' : 'stayed the same';
  return `Team's win-condition metric ${direction} from $${Math.round(overlay.startMetricValue)} to $${Math.round(currentMetricValue)} while this was active.`;
};

// Team AI Overseer System Phase O9 (GD5): a pure filtered/merged view over TeamOverseerState's own
// arrays — no new AI subsystem, just .filter()+.concat()+.sort(), reusing the exact same
// approvalStatus/status values O3/O5/O6 already produce.
export const getOverseerPendingRecommendations = (overseer: TeamOverseerState): Array<{ kind: 'overlay' | 'directive'; item: PolicyOverlay | TeamDirective }> => {
  const pendingOverlays = (overseer.policyOverlays || [])
    .filter(o => o.approvalStatus === 'pending')
    .map(o => ({ kind: 'overlay' as const, item: o, day: o.startDay }));
  const pendingDirectives = (overseer.strategicDirectives || [])
    .filter(d => d.status === 'proposed' || d.status === 'awaiting_approval')
    .map(d => ({ kind: 'directive' as const, item: d, day: d.createdDay }));
  return [...pendingOverlays, ...pendingDirectives]
    .sort((a, b) => b.day - a.day)
    .map(({ kind, item }) => ({ kind, item }));
};

// Team AI Overseer System Phase O9: Performance tab filter — only ever shows the already-shipped
// Strategic Command DecisionScoreStage tag (Phase O6, id 'strategic_command_directive_v67'), plus a
// best-effort text match for Adaptive Overseer's economyReserveStrength overlay (which changes a
// SETTING rather than emitting its own scoring stage, so no exact id tag exists for it yet).
export const filterOverseerScoreStages = (stages: DecisionScoreStage[] | undefined): DecisionScoreStage[] => {
  if (!Array.isArray(stages)) return [];
  return stages.filter(stage =>
    stage.id === 'strategic_command_directive_v67' ||
    stage.label === 'Strategic Command' ||
    /economyReserveStrength|reserve strength/i.test(stage.reason || '')
  );
};

const sanitizeActionRequirement = (value: unknown): ActionRequirement | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<ActionRequirement>;
  if (typeof source.id !== 'string' || typeof source.label !== 'string') return null;
  if (!ACTION_REQUIREMENT_KINDS.includes(source.kind as ActionRequirementKind)) return null;
  if (!ACTION_REQUIREMENT_COMPARATORS.includes(source.comparator as ActionRequirement['comparator'])) return null;
  if (!ACTION_REQUIREMENT_FAILURE_BEHAVIORS.includes(source.failureBehavior as ActionRequirementFailureBehavior)) return null;
  const scopeSource = (source.scope && typeof source.scope === 'object') ? source.scope as Partial<ActionRequirementScope> : {};
  const scopeKind = ACTION_REQUIREMENT_SCOPE_KINDS.includes(scopeSource.kind as ActionRequirementScopeKind) ? scopeSource.kind as ActionRequirementScopeKind : 'all_teammates';
  const value_ = (typeof source.value === 'number' && isFinite(source.value)) || typeof source.value === 'string'
    ? source.value
    : (Array.isArray(source.value) ? source.value.filter(v => typeof v === 'string') : 0);
  return {
    id: source.id,
    enabled: Boolean(source.enabled),
    strictness: source.strictness === 'soft' ? 'soft' : 'hard',
    scope: {
      kind: scopeKind,
      actorId: typeof scopeSource.actorId === 'string' ? scopeSource.actorId : undefined,
      teamId: typeof scopeSource.teamId === 'string' ? scopeSource.teamId : undefined,
      actionType: typeof scopeSource.actionType === 'string' ? scopeSource.actionType as TeamModeActionCategory : undefined,
      region: typeof scopeSource.region === 'string' ? scopeSource.region : undefined,
      phase: typeof scopeSource.phase === 'string' ? scopeSource.phase as EconomicPhase : undefined,
      sequenceId: typeof scopeSource.sequenceId === 'string' ? scopeSource.sequenceId : undefined,
      stepId: typeof scopeSource.stepId === 'string' ? scopeSource.stepId : undefined,
      compareActorId: typeof scopeSource.compareActorId === 'string' ? scopeSource.compareActorId : undefined
    },
    kind: source.kind as ActionRequirementKind,
    comparator: source.comparator as ActionRequirement['comparator'],
    value: value_,
    failureBehavior: source.failureBehavior as ActionRequirementFailureBehavior,
    label: source.label
  };
};

// Recursively sanitizes a RequirementGroup, dropping malformed items and truncating anything past
// the hard depth limit (never throws on a corrupted/deeper-than-allowed saved structure).
const sanitizeRequirementGroup = (value: unknown, depth: number = 1): RequirementGroup | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<RequirementGroup>;
  if (typeof source.id !== 'string') return null;
  const mode = source.mode === 'any_may_pass' ? 'any_may_pass' : 'all_must_pass';
  const items = Array.isArray(source.items)
    ? source.items.reduce<(ActionRequirement | RequirementGroup)[]>((acc, item) => {
        if (!item || typeof item !== 'object') return acc;
        const isNestedGroup = Array.isArray((item as Partial<RequirementGroup>).items);
        if (isNestedGroup) {
          if (depth >= ACTION_REQUIREMENT_MAX_GROUP_DEPTH) return acc; // drop anything past the depth cap
          const nested = sanitizeRequirementGroup(item, depth + 1);
          if (nested) acc.push(nested);
        } else {
          const requirement = sanitizeActionRequirement(item);
          if (requirement) acc.push(requirement);
        }
        return acc;
      }, [])
    : [];
  return { id: source.id, mode, items };
};

export const sanitizeRequirementGroups = (value: unknown): RequirementGroup[] => {
  if (!Array.isArray(value)) return [];
  return value.map(entry => sanitizeRequirementGroup(entry)).filter((g): g is RequirementGroup => Boolean(g));
};

// V6.9 Phase F4: extracted from evaluateActionRequirements's own internals (pure refactor, zero
// behavior change to that call site) so Sequence step conditions (GD3) can reuse the exact same
// group/requirement tree-walk — the scope-match/leaf-value logic stays with each caller via
// `evalLeaf`, this function only owns the all/any + strictness-filter + depth traversal semantics.
// Recursively evaluates a group/requirement node, considering only leaves whose strictness matches
// `strictnessFilter` — leaves of the other strictness (or scope mismatch, reported by `evalLeaf`
// returning applicable:false) are skipped (neither pass nor fail), so a mixed-strictness group tree
// can be evaluated twice (once per strictness) without cross-contaminating hard/soft results.
let hasWarnedRequirementDepthCap = false;
export const evaluateRequirementGroupTree = (
  node: ActionRequirement | RequirementGroup,
  strictnessFilter: 'hard' | 'soft',
  evalLeaf: (req: ActionRequirement) => { applicable: boolean; passed: boolean },
  depth: number = 0
): { applicable: boolean; passed: boolean; failing: ActionRequirement[] } => {
  // Bugfix (post-F5 review, GD3): the UI and sanitizer both cap nesting at
  // ACTION_REQUIREMENT_MAX_GROUP_DEPTH, but the evaluator itself had no defensive backstop of its
  // own — a save file bypassing those two layers (e.g. direct storage tampering) would recurse
  // unbounded instead of the documented fail-closed(hard)/fail-open(soft) behavior.
  if (depth > ACTION_REQUIREMENT_MAX_GROUP_DEPTH) {
    if (!hasWarnedRequirementDepthCap) {
      console.warn('Action Requirements: a group exceeded the maximum nesting depth and was treated as fail-closed (hard) / fail-open (soft).');
      hasWarnedRequirementDepthCap = true;
    }
    return strictnessFilter === 'hard'
      ? { applicable: true, passed: false, failing: [] }
      : { applicable: false, passed: true, failing: [] };
  }
  const isGroup = Array.isArray((node as RequirementGroup).items);
  if (!isGroup) {
    const req = node as ActionRequirement;
    const reqStrictness: 'hard' | 'soft' = req.strictness === 'soft' ? 'soft' : 'hard';
    if (!req.enabled || reqStrictness !== strictnessFilter) {
      return { applicable: false, passed: true, failing: [] };
    }
    const { applicable, passed } = evalLeaf(req);
    if (!applicable) return { applicable: false, passed: true, failing: [] };
    return { applicable: true, passed, failing: passed ? [] : [req] };
  }
  const group = node as RequirementGroup;
  const results = group.items.map(item => evaluateRequirementGroupTree(item, strictnessFilter, evalLeaf, depth + 1));
  const applicableResults = results.filter(r => r.applicable);
  if (applicableResults.length === 0) return { applicable: false, passed: true, failing: [] };
  const failing = applicableResults.reduce<ActionRequirement[]>((acc, r) => acc.concat(r.failing), []);
  const passed = group.mode === 'any_may_pass'
    ? applicableResults.some(r => r.passed)
    : applicableResults.every(r => r.passed);
  return { applicable: true, passed, failing: passed ? [] : failing };
};

// Bugfix (post-F5 review, informational only — see the plan's Item 2 for why this is a UI warning
// rather than an evaluator redesign): an any_may_pass group's hard-pass and soft-pass are evaluated
// independently (GD7's deliberate non-cross-contamination design), so a group mixing hard and soft
// direct children can't express "hard OR soft" the way "ANY may pass" reads at a glance — a failing
// hard child still hard-rejects regardless of a passing soft sibling. This never changes evaluation
// behavior; it only flags the combination so the player understands what will actually happen.
export const hasMixedStrictnessAnyGroup = (group: RequirementGroup): boolean => {
  if (group.mode !== 'any_may_pass') return false;
  const leafItems = group.items.filter(item => !Array.isArray((item as RequirementGroup).items)) as ActionRequirement[];
  const hasHard = leafItems.some(r => r.strictness !== 'soft');
  const hasSoft = leafItems.some(r => r.strictness === 'soft');
  return hasHard && hasSoft;
};

const ACTION_REQUIREMENT_MAX_RETRIES = 3;
// Shared, pure dispatch used identically by both execution chokepoints (performTeamAiTurn's main
// loop and runApprovedOverrideBonusActions) so their Requirements-rejection handling never drifts.
// 'retry_next_turn'/'reject'/'allow_normal_ai'/'pause_or_cancel' all resolve to 'end_turn' this
// phase (see ActionRequirementFailureBehavior's doc comment for why they currently collapse).
export const resolveRequirementFailureAction = (
  behavior: ActionRequirementFailureBehavior,
  retryCount: number
): 'end_turn' | 'retry' | 'fallback' => {
  switch (behavior) {
    case 'retry_next_action':
      return retryCount < ACTION_REQUIREMENT_MAX_RETRIES ? 'retry' : 'end_turn';
    case 'use_fallback_action':
      return 'fallback';
    case 'retry_next_turn':
    case 'reject':
    case 'allow_normal_ai':
    case 'pause_or_cancel':
    default:
      return 'end_turn';
  }
};

// V6.9 Phase F3: AI Action Approval — an optional, off-by-default gate that pauses an AI
// teammate's proposed action for player review (approve/reject/edit) before it executes, layered
// as a THIRD condition alongside (never replacing) token revalidation and Action Requirements at
// both existing execution chokepoints.
export type ApprovalMode = 'approve_every_action' | 'approve_selected_types' | 'approve_high_risk' | 'approve_sequence_actions_only' | 'mixed';
export interface ApprovalHighRiskThresholds {
  wagerMin: number;
  costMin: number;
  percentCashAtRiskMin: number;
}
export interface ApprovalTeammateOverride {
  actorId: string;
  mode: ApprovalMode;
  selectedTypes?: TeamModeActionCategory[];
  highRiskThresholds?: ApprovalHighRiskThresholds;
}
export interface ApprovalPolicy {
  mode: ApprovalMode;
  selectedTypes: TeamModeActionCategory[];
  highRiskThresholds: ApprovalHighRiskThresholds;
  teammateOverrides: ApprovalTeammateOverride[];
}
// Reuses ActionRequirementFailureBehavior/SequenceStepFallbackAction's overlapping vocabulary
// ('use_fallback_action'→'use_fallback', 'retry_next_turn', 'allow_normal_ai') plus F3-specific
// values; 'pause_sequence'/'cancel_sequence' are sequence-only, inert, never offered in the picker.
export type ApprovalRejectionOutcome = 'propose_again' | 'use_fallback' | 'skip' | 'allow_normal_ai' | 'wait_next_action' | 'wait_next_turn' | 'end_turn' | 'pause_sequence' | 'cancel_sequence';
// Full control vocabulary modeled now; only 9 are rendered as buttons this phase (see the Settings
// Hub/approval card) — 'skip_step'/'return_to_normal_ai'/'pause_sequence'/'cancel_sequence' are
// sequence-only and inert until Phase F4/F5, kept only for save-format/schema stability.
export type ApprovalControlAction = 'approve' | 'reject' | 'edit_and_approve' | 'approve_lower_wager' | 'approve_once' | 'always_approve_similar' | 'reject_once' | 'always_reject_similar' | 'use_fallback' | 'skip_step' | 'return_to_normal_ai' | 'pause_sequence' | 'cancel_sequence';
// Team Treasury Phase T2 (GD2): distinct control vocabulary for a treasury_withdrawal request —
// replaces (never appears alongside) the 9 ordinary ApprovalControlAction buttons for this one
// request kind, matching the spec's "distinguish a funding request from an action-execution
// request" requirement.
export type TreasuryApprovalControlAction = 'approve_full' | 'approve_minimum' | 'approve_partial' | 'edit_amount' | 'reject' | 'ask_cheaper' | 'emergency_only';
// Team Treasury Phase T4 (GD6): distinct control vocabulary for a governor_exception request —
// replaces (never appears alongside) the ordinary 9 ApprovalControlAction buttons or the Treasury
// 7-button row for this one request kind, mirroring T2's own requestKind-gated button-row precedent.
export type GovernorExceptionControlAction = 'approve_once' | 'approve_lower' | 'use_treasury' | 'approve_current_turn' | 'lower_reserve' | 'reject_strict' | 'reject_end_turn';
interface AutomaticApprovalRuleThreshold {
  enabled: boolean;
  threshold: number;
}
export interface AutomaticApprovalRules {
  autoApproveWagerBelow: AutomaticApprovalRuleThreshold;
  autoApproveLeavesMinReserve: { enabled: boolean };
  autoApproveSuccessProbabilityAbove: AutomaticApprovalRuleThreshold;
  autoApproveTravelCostBelow: AutomaticApprovalRuleThreshold;
  autoApproveSupportBelow: AutomaticApprovalRuleThreshold;
  autoRejectLoans: { enabled: boolean };
  autoRejectSabotage: { enabled: boolean };
  autoRejectRecoverySpending: { enabled: boolean };
}
// V6.9.1 bugfix: explicit lifecycle for an ApprovalRequest, replacing purely-inferred-from-array-
// membership status. Enables idempotent resolution (resolveApprovalRequest no-ops once resolved/
// cancelled) and lets the approval queue processor know exactly which request is currently on screen.
export type ApprovalRequestStatus = 'pending' | 'displayed' | 'resolved' | 'cancelled';

export interface ApprovalRequest {
  id: string;
  actorId: string;
  teamId: string;
  decision: any;
  actionSummary: string;
  targetLabel: string;
  cost: number | null;
  wager: number | null;
  percentCashAtRisk: number | null;
  expectedReward: number | null;
  successProbability: number | null;
  minCashRemaining: number | null;
  vaultEffect: string;
  governorRuling: string;
  requirementsSummary: string;
  aiExplanation: string;
  fallbackAvailable: boolean;
  actionsRemaining: number;
  categoryBucket: TeamModeActionCategory;
  createdAtTurn: number;
  // V6.9 Phase F5 (GD6): set only when the wrapped decision came from findExecutableSequenceStepDecision.
  // Gives the approval card's 4 sequence-only controls (below) a real referent, and gives
  // 'approve_sequence_actions_only' mode a real signal to discriminate on.
  sequenceId?: string;
  sequenceStepId?: string;
  metadata?: { sequenceId?: string; stepId?: string; [key: string]: any };
  // V6.9.1 bugfix: explicit lifecycle status, see ApprovalRequestStatus above.
  status: ApprovalRequestStatus;
  // Team Treasury Phase T2/T4: discriminates an ordinary action-execution request from a Treasury
  // funding-request/withdrawal request, or (T4) a Governor exception proposal, all reusing this
  // same queue/dialog machinery (GD1/GD2) — never a second approval engine. Defaults 'ai_action'
  // at every existing construction site.
  requestKind: 'ai_action' | 'treasury_withdrawal' | 'governor_exception' | 'overseer_adaptive_policy' | 'overseer_directive' | 'operations_recovery' | 'human_automation' | 'governance_proposal';
  treasuryRequestId?: string;
  // Team Treasury Phase T4: set only when requestKind === 'governor_exception'.
  governorExceptionId?: string;
  // Team AI Overseer System Phase O3: set only when requestKind === 'overseer_adaptive_policy'.
  overseerOverlayId?: string;
  // Team AI Overseer System Phase O6: set only when requestKind === 'overseer_directive'.
  overseerDirectiveId?: string;
  // AI Operations Auditor Phase AA11: set only when requestKind === 'operations_recovery'. Both
  // reference the incident/recovery-action this request is asking the player to approve/reject —
  // structurally distinct from every other requestKind (this is the Auditor asking permission to
  // touch OTHER systems' state on the player's behalf, never an ordinary gameplay-action proposal).
  auditorIncidentId?: string;
  auditorRecoveryActionId?: string;
  // Human Player Automation Phase HA2: set only when requestKind === 'human_automation' — the
  // automation this request is asking the player to confirm ('confirm_before_running' mode only).
  humanAutomationId?: string;
  // Phase 8: Governance Control Surface (Task 8.3)
  governanceProposalId?: string;
}

// V6.9.1 bugfix: one authoritative, ref-backed source for an actor's in-progress turn state,
// surviving the approval-pause `return` that would otherwise discard performTeamAiTurn's local
// variables. Deliberately does NOT duplicate actionsCompleted — every comparison reads
// actor.actionsUsedThisTurn fresh, since that field is already the single durable source the HUD
// itself uses and is incremented exactly once per successful execution regardless of which of the
// three turn-driving functions performs it.
export interface ActiveAiTurnSession {
  actorId: string;
  teamId: string;
  totalActionBudget: number;
  pendingTokenQueue: string[];
  currentProposal?: ScoredTeamAiDecision | null;
  currentApprovalRequestId?: string | null;
  currentProposalTokenId?: string;
  currentSequenceId?: string | null;
  currentSequenceStepId?: string | null;
  currentOnRejection?: ApprovalRejectionOutcome;
  isPausedForApproval: boolean;
  isProcessing: boolean;
  isFinished: boolean;
}

export const APPROVAL_MODES: ApprovalMode[] = ['approve_every_action', 'approve_selected_types', 'approve_high_risk', 'approve_sequence_actions_only', 'mixed'];
export const APPROVAL_REJECTION_OUTCOMES: ApprovalRejectionOutcome[] = ['propose_again', 'use_fallback', 'skip', 'allow_normal_ai', 'wait_next_action', 'wait_next_turn', 'end_turn', 'pause_sequence', 'cancel_sequence'];
export const sanitizeApprovalHighRiskThresholds = (value: unknown): ApprovalHighRiskThresholds => {
  const source = (value && typeof value === 'object') ? value as Partial<ApprovalHighRiskThresholds> : {};
  return {
    wagerMin: typeof source.wagerMin === 'number' && isFinite(source.wagerMin) ? Math.max(0, source.wagerMin) : 200,
    costMin: typeof source.costMin === 'number' && isFinite(source.costMin) ? Math.max(0, source.costMin) : 300,
    percentCashAtRiskMin: typeof source.percentCashAtRiskMin === 'number' && isFinite(source.percentCashAtRiskMin) ? Math.max(0, Math.min(1, source.percentCashAtRiskMin)) : 0.25
  };
};

const sanitizeApprovalTeammateOverride = (value: unknown): ApprovalTeammateOverride | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<ApprovalTeammateOverride>;
  if (typeof source.actorId !== 'string') return null;
  if (!APPROVAL_MODES.includes(source.mode as ApprovalMode)) return null;
  return {
    actorId: source.actorId,
    mode: source.mode as ApprovalMode,
    selectedTypes: Array.isArray(source.selectedTypes) ? source.selectedTypes.filter(t => typeof t === 'string') as TeamModeActionCategory[] : undefined,
    highRiskThresholds: source.highRiskThresholds ? sanitizeApprovalHighRiskThresholds(source.highRiskThresholds) : undefined
  };
};

export const sanitizeApprovalTeammateOverrides = (value: unknown): ApprovalTeammateOverride[] => {
  if (!Array.isArray(value)) return [];
  return value.map(entry => sanitizeApprovalTeammateOverride(entry)).filter((o): o is ApprovalTeammateOverride => Boolean(o));
};

const sanitizeAutomaticApprovalRuleThreshold = (value: unknown, defaultThreshold: number): AutomaticApprovalRuleThreshold => {
  const source = (value && typeof value === 'object') ? value as Partial<AutomaticApprovalRuleThreshold> : {};
  return {
    enabled: Boolean(source.enabled),
    threshold: typeof source.threshold === 'number' && isFinite(source.threshold) ? Math.max(0, source.threshold) : defaultThreshold
  };
};

export const sanitizeAutomaticApprovalRules = (value: unknown): AutomaticApprovalRules => {
  const source = (value && typeof value === 'object') ? value as Partial<AutomaticApprovalRules> : {};
  return {
    autoApproveWagerBelow: sanitizeAutomaticApprovalRuleThreshold(source.autoApproveWagerBelow, 0),
    autoApproveLeavesMinReserve: { enabled: Boolean(source.autoApproveLeavesMinReserve?.enabled) },
    autoApproveSuccessProbabilityAbove: sanitizeAutomaticApprovalRuleThreshold(source.autoApproveSuccessProbabilityAbove, 0.9),
    autoApproveTravelCostBelow: sanitizeAutomaticApprovalRuleThreshold(source.autoApproveTravelCostBelow, 0),
    autoApproveSupportBelow: sanitizeAutomaticApprovalRuleThreshold(source.autoApproveSupportBelow, 0),
    autoRejectLoans: { enabled: Boolean(source.autoRejectLoans?.enabled) },
    autoRejectSabotage: { enabled: Boolean(source.autoRejectSabotage?.enabled) },
    autoRejectRecoverySpending: { enabled: Boolean(source.autoRejectRecoverySpending?.enabled) }
  };
};

// V6.9 Phase F3: trigger evaluator for whether a decision needs player approval — no-op (false)
// whenever the master toggles are off, matching every prior gate's off-switch idiom. Plain
// module-level pure function, structurally typed (mirrors evaluateEconomySpendingApproval's own
// convention) so it's callable regardless of where ActorState/ScoredTeamAiDecision are declared.
export const needsApproval = (
  actor: { id: string },
  decision: { type: string; data?: any },
  policy: ApprovalPolicy,
  settings: GameSettingsState,
  context?: { cost?: number; wager?: number; percentCashAtRisk?: number; isSequenceSourced?: boolean }
): boolean => {
  if (!settings.teamCompetitiveAiEnabled || !settings.aiActionApprovalEnabled) return false;
  const override = policy.teammateOverrides.find(o => o.actorId === actor.id);
  if (policy.mode === 'mixed') {
    if (override) {
      return needsApproval(actor, decision, {
        mode: override.mode,
        selectedTypes: override.selectedTypes || policy.selectedTypes,
        highRiskThresholds: override.highRiskThresholds || policy.highRiskThresholds,
        teammateOverrides: []
      }, settings, context);
    }
    // No override for this teammate under Mixed mode — default to the safest behavior
    // (approve every action) rather than silently meaning "never approve anything."
    return true;
  }
  switch (policy.mode) {
    case 'approve_every_action':
      return true;
    case 'approve_selected_types':
      return policy.selectedTypes.includes(decision.type as TeamModeActionCategory);
    case 'approve_high_risk': {
      const { wagerMin, costMin, percentCashAtRiskMin } = policy.highRiskThresholds;
      if (context?.wager !== undefined && context.wager >= wagerMin) return true;
      if (context?.cost !== undefined && context.cost >= costMin) return true;
      if (context?.percentCashAtRisk !== undefined && context.percentCashAtRisk >= percentCashAtRiskMin) return true;
      return false;
    }
    case 'approve_sequence_actions_only':
      // V6.9 Phase F5: real as of this phase — approval is required only for sequence-sourced
      // decisions (context.isSequenceSourced, threaded in from the chokepoint that already knows
      // whether the decision came from findExecutableSequenceStepDecision); every other decision
      // proceeds without approval.
      return context?.isSequenceSourced === true;
    default:
      return true;
  }
};

// V6.9 Phase F3: automatic approval/rejection rules — gated by their OWN separate opt-in
// (aiActionApprovalAutoRulesEnabled), never activated merely by enabling Approval itself or
// Advanced Settings. Auto-reject rules are checked first (always win over an auto-approve rule if
// both would somehow match, matching the spec's stated conservatism). Never shown in the visible
// queue — an auto-resolved decision is only ever logged via a trace note, never blocked/consumed.
export const resolveAutomaticApprovalRules = (
  actor: { money: number; protectedCash?: number; inEconomicRecovery?: boolean },
  decision: { type: string; data?: any },
  settings: GameSettingsState,
  currentDay: number,
  context?: { cost?: number; wager?: number; successProbability?: number; travelCost?: number; requestKind?: 'ai_action' | 'treasury_withdrawal' }
): { outcome: 'approve' | 'reject' | 'none'; reason: string } => {
  if (!settings.teamCompetitiveAiEnabled || !settings.aiActionApprovalEnabled || !settings.aiActionApprovalAutoRulesEnabled) {
    return { outcome: 'none', reason: 'Automatic Approval Rules is off.' };
  }
  // Team Treasury Phase T2 (GD3): a Treasury withdrawal request must NEVER be auto-approved/
  // auto-rejected by an ordinary-action rule (e.g. "always approve challenges" must not imply
  // "always approve every Treasury withdrawal used for a challenge") — always routed through the
  // normal ApprovalPolicy check instead.
  if (context?.requestKind === 'treasury_withdrawal') {
    return { outcome: 'none', reason: 'Automatic Approval Rules never apply to Treasury funding requests.' };
  }
  const rules = settings.aiActionApprovalAutoRules;
  if (rules.autoRejectLoans.enabled && (decision.type === 'take_advanced_loan' || decision.type === 'loan')) {
    return { outcome: 'reject', reason: 'Auto-reject rule: loans.' };
  }
  if (rules.autoRejectSabotage.enabled && decision.type === 'sabotage') {
    return { outcome: 'reject', reason: 'Auto-reject rule: sabotage.' };
  }
  if (rules.autoRejectRecoverySpending.enabled && actor.inEconomicRecovery && (decision.type === 'invest' || decision.type === 'buy_equipment')) {
    return { outcome: 'reject', reason: 'Auto-reject rule: recovery-phase spending.' };
  }
  if (rules.autoApproveWagerBelow.enabled && context?.wager !== undefined && context.wager < rules.autoApproveWagerBelow.threshold) {
    return { outcome: 'approve', reason: 'Auto-approve rule: wager below threshold.' };
  }
  if (rules.autoApproveLeavesMinReserve.enabled) {
    const spendableCash = getActorSpendableCash(actor, settings.teamCashVaultEnabled);
    const endgameActive = isEndgamePeriod(currentDay, settings.totalDays, settings.teamAiEndgameStartPercent);
    const phase = computeEconomicPhase(actor, spendableCash, settings, endgameActive);
    const reserve = computeDynamicReserve(phase, spendableCash, settings);
    const cost = context?.cost ?? context?.wager ?? 0;
    if ((spendableCash - cost) >= reserve) {
      return { outcome: 'approve', reason: 'Auto-approve rule: leaves minimum reserve.' };
    }
  }
  if (rules.autoApproveSupportBelow.enabled && (decision.type === 'give_cash' || decision.type === 'give_resource') && context?.cost !== undefined && context.cost < rules.autoApproveSupportBelow.threshold) {
    return { outcome: 'approve', reason: 'Auto-approve rule: small support transfer.' };
  }
  return { outcome: 'none', reason: 'Default manual approval requirement.' };
}

// Milestone 4: AI Learning, Opponent Models, Plan Stability & Governance Types & Helpers
// TeamGovernanceMode type derived directly from TEAM_GOVERNANCE_MODES above
export interface OpponentModel {
  opponentId: string;
  totalActionsObserved: number;
  aggressiveness: number;
  expansionRate: number;
  sabotagePropensity: number;
  investmentBias?: number;
  actionCategoryCounts: Record<string, number>;
  lastObservedDay: number;
}

export interface CounterfactualEvaluation {
  candidateType: string;
  rawScore: number;
  counterfactualUtilityDelta: number;
}

export interface AiTacticalIntelligenceParams {
  lookaheadDepth: number;
  candidateEvaluationWidth: number;
  planningBreadth?: string | any;
  useCounterfactuals?: boolean;
  useOpponentModeling?: boolean;
}

export interface AiEconomicCheatBonuses {
  bonusStartingCash: number;
  yieldBoostMultiplier: number;
  costDiscountMultiplier: number;
  extraActionPointsPerTurn: number;
}

interface AiTacticalIntelligenceBoost {
  bonusStartingCash: number;
  costDiscountMultiplier: number;
  extraActionPointsPerTurn: number;
  candidateEvaluationWidth?: number;
}
export const getAiCalibrationMultiplier = (actor: any, category: string): number => {
  if (!actor || !actor.actionCalibrationMultipliers) return 1.0;
  const raw = actor.actionCalibrationMultipliers[category];
  if (typeof raw !== 'number' || !isFinite(raw)) return 1.0;
  return Math.max(0.85, Math.min(1.15, raw));
};

export const calculateCalibratedUtility = (rawScore: number, actor: any, category: string): number => {
  const mult = getAiCalibrationMultiplier(actor, category);
  return rawScore * mult;
};

export const updatePostActionCalibration = (
  actor: any,
  category: string,
  success: boolean,
  context?: { predictedUtility?: number; actualDelta?: number }
): void => {
  if (!actor) return;
  if (!actor.actionCalibrationMultipliers) {
    actor.actionCalibrationMultipliers = {};
  }
  const current = getAiCalibrationMultiplier(actor, category);
  let adjustment = 0;
  if (success) {
    adjustment = 0.01;
  } else {
    adjustment = -0.015;
  }
  actor.actionCalibrationMultipliers[category] = Math.max(0.85, Math.min(1.15, current + adjustment));
};

const recordObservedOpponentAction = (
  observerActor: any,
  opponentId: string,
  actionType: string,
  day: number,
  settings: any
): Record<string, OpponentModel> => {
  const existingModels = observerActor?.opponentModels || {};
  const skipInfo = getPersistentOpponentModelSkipReason(settings);
  if (skipInfo.skipped) return existingModels;

  const currentModel: OpponentModel = existingModels[opponentId] || {
    opponentId,
    totalActionsObserved: 0,
    aggressiveness: 0.2,
    expansionRate: 0.2,
    sabotagePropensity: 0.1,
    investmentBias: 0.3,
    actionCategoryCounts: {},
    lastObservedDay: day
  };

  const daysElapsed = Math.max(0, day - (currentModel.lastObservedDay ?? day));
  const decayRate = typeof settings.opponentModelDecayRate === 'number' ? settings.opponentModelDecayRate : 0.05;
  const decayFactor = daysElapsed > 0 && decayRate > 0 ? Math.pow(1 - decayRate, daysElapsed) : 1;

  const decayedTotal = currentModel.totalActionsObserved * decayFactor;
  const decayedCounts: Record<string, number> = {};
  for (const [k, v] of Object.entries(currentModel.actionCategoryCounts || {})) {
    decayedCounts[k] = (v as number) * decayFactor;
  }

  const total = decayedTotal + 1;
  const counts = { ...decayedCounts, [actionType]: (decayedCounts[actionType] || 0) + 1 };
  
  const aggressiveCount = (counts['challenge'] || 0) + (counts['sabotage'] || 0);
  const expansionCount = (counts['travel'] || 0) + (counts['region_deposit'] || 0);
  const sabotageCount = (counts['sabotage'] || 0);
  const investmentCount = (counts['invest'] || 0) + (counts['buy_equipment'] || 0) + (counts['buy_market'] || 0);

  const updatedModel: OpponentModel = {
    opponentId,
    totalActionsObserved: total,
    aggressiveness: Math.min(1.0, aggressiveCount / total),
    expansionRate: Math.min(1.0, expansionCount / total),
    sabotagePropensity: Math.min(1.0, sabotageCount / total),
    investmentBias: Math.min(1.0, investmentCount / total),
    actionCategoryCounts: counts,
    lastObservedDay: day
  };

  return { ...existingModels, [opponentId]: updatedModel };
};

export const getPersistentOpponentModelSkipReason = (settings?: GameSettingsState): { skipped: boolean; reason?: string } => {
  if (!settings || !settings.enablePersistentOpponentModels) {
    return { skipped: true, reason: 'Persistent opponent models disabled (enablePersistentOpponentModels setting is false)' };
  }
  return { skipped: false };
};

export const updateOpponentModel = recordObservedOpponentAction;

export const getOpponentTendencyBonus = (
  observerActor: any,
  candidateAction: any,
  settings: any
): number => {
  const weight = typeof settings?.opponentModelWeight === 'number'
    ? settings.opponentModelWeight
    : 15;

  if (weight <= 0) return 0;

  const weightMultiplier = weight / 15;
  const models: Record<string, OpponentModel> = observerActor?.opponentModels || {};
  let totalBonus = 0;

  const targetId = candidateAction?.data?.targetActorId || candidateAction?.targetActorId;
  const relevantModels = targetId && models[targetId] ? [models[targetId]] : Object.values(models);

  for (const model of relevantModels) {
    if (!model || model.totalActionsObserved < 2) continue;

    // Aggressive opponent: bonus to counter/defend/challenge
    if (model.aggressiveness > 0.4 && (candidateAction.type === 'challenge' || candidateAction.type === 'sabotage' || candidateAction.type === 'buy_equipment')) {
      totalBonus += Math.round(model.aggressiveness * 15);
    }
    // High sabotage propensity: bonus to protective investments or counter-sabotage
    if (model.sabotagePropensity > 0.25 && (candidateAction.type === 'invest' || candidateAction.type === 'buy_equipment')) {
      totalBonus += Math.round(model.sabotagePropensity * 20);
    }
    // High expansion rate: bonus to travel / region_deposit to compete for regions
    if (model.expansionRate > 0.4 && (candidateAction.type === 'travel' || candidateAction.type === 'region_deposit')) {
      totalBonus += Math.round(model.expansionRate * 12);
    }
    // High investment bias: bonus to invest / cashout / economic competition
    if ((model.investmentBias ?? 0) > 0.4 && (candidateAction.type === 'invest' || candidateAction.type === 'buy_market')) {
      totalBonus += Math.round((model.investmentBias ?? 0) * 10);
    }
  }

  return Math.round(totalBonus * weightMultiplier);
};

export const computeCounterfactualEvaluations = (
  chosen: any,
  candidates: any[]
): CounterfactualEvaluation[] => {
  if (!chosen || !Array.isArray(candidates)) return [];
  const chosenScore = chosen.score || 0;
  const nonChosen = candidates.filter(c => c !== chosen && c.type !== chosen.type).slice(0, 3);
  return nonChosen.map(c => ({
    candidateType: c.type,
    rawScore: c.score || 0,
    counterfactualUtilityDelta: (c.score || 0) - chosenScore
  }));
};

export const getTeamGovernanceMode = (
  teamId: string,
  settings?: GameSettingsState
): TeamGovernanceOverrideMode | TeamGovernanceMode => {
  if (!settings) return 'LEADER_DECIDES';
  const overrides = settings.teamGovernanceModeOverrides;
  if (overrides && typeof overrides === 'object' && teamId in overrides && overrides[teamId]) {
    return overrides[teamId] as unknown as "CONSENSUS_REQUIREMENT" | "LEADER_DECIDES" | "OVERSEER_ARBITRATION" | "WEIGHTED_VOTE" | "directive_only" | "full_control" | "monitor_only" | "recommendation_only";
  }
  const normalizedSlot = teamId.toLowerCase().includes('player') ? 'team_player' : teamId.toLowerCase().includes('ai') ? 'team_ai' : teamId;
  if (overrides && normalizedSlot in overrides && overrides[normalizedSlot]) {
    return overrides[normalizedSlot] as unknown as "CONSENSUS_REQUIREMENT" | "LEADER_DECIDES" | "OVERSEER_ARBITRATION" | "WEIGHTED_VOTE" | "directive_only" | "full_control" | "monitor_only" | "recommendation_only";
  }
  return (settings.teamGovernanceMode as TeamGovernanceOverrideMode | TeamGovernanceMode) || 'LEADER_DECIDES';
};

export const normalizeSignaturePayload = (obj: any): string => {
  if (obj === null || obj === undefined) return '';
  if (typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) {
    return '[' + obj.map(normalizeSignaturePayload).join(',') + ']';
  }
  const keys = Object.keys(obj).sort();
  return '{' + keys.map(k => `${JSON.stringify(k)}:${normalizeSignaturePayload(obj[k])}`).join(',') + '}';
};

export const getDecisionSignature = (decision: any): string => {
  if (!decision) return 'null';
  if (typeof decision === 'string') return decision;
  if (decision.signature && typeof decision.signature === 'string') return decision.signature;
  const typeStr = decision.type || decision.actionType || 'unknown';
  const dataPayload = decision.data ? normalizeSignaturePayload(decision.data) : (decision.payload ? normalizeSignaturePayload(decision.payload) : '');
  return `${typeStr}:${dataPayload}`;
};

export const recordGovernanceLogEntry = (
  gameState: any,
  entry: GovernanceLogEntry
): void => {
  if (!gameState) return;
  if (!gameState.governanceLog) gameState.governanceLog = [];
  gameState.governanceLog.push(entry);
  if (gameState.governanceLog.length > 50) {
    gameState.governanceLog = gameState.governanceLog.slice(-50);
  }
};

export const evaluateGovernanceProposal = (
  proposal: any,
  proposingActor: any,
  members: any[],
  mode: TeamGovernanceMode | TeamGovernanceOverrideMode = 'LEADER_DECIDES',
  settings?: Partial<GameSettingsState>,
  humanVetoInput?: { vetoed: boolean; vetoedBy?: string },
  gameState?: any
): GovernanceProposalResolution => {
  const safeMembers = Array.isArray(members) ? members.filter(m => Boolean(m && typeof m === 'object')) : [];
  if (!proposal) {
    return {
      approved: false,
      status: 'rejected',
      mode,
      reason: 'Invalid proposal object.',
      voteBreakdown: {},
      voteWeights: {},
      forWeight: 0,
      totalWeight: 0,
      approvalRatio: 0
    };
  }
  if (!proposingActor || safeMembers.length === 0) {
    return {
      approved: false,
      status: 'rejected',
      mode,
      reason: 'Invalid proposing actor or empty team member list.',
      voteBreakdown: {},
      voteWeights: {},
      forWeight: 0,
      totalWeight: 0,
      approvalRatio: 0
    };
  }

  // 1. Human Veto Check (Phase 8 Task 8.3 & 8.5)
  const isVetoed = Boolean(humanVetoInput?.vetoed || proposal?.humanVetoApplied);
  if (isVetoed) {
    const vetoedBy = humanVetoInput?.vetoedBy || proposal?.vetoedBy || 'Human Veto';
    return {
      approved: false,
      status: 'vetoed',
      mode,
      reason: `Proposal vetoed by ${vetoedBy}.`,
      voteBreakdown: {},
      voteWeights: {},
      forWeight: 0,
      totalWeight: 0,
      approvalRatio: 0,
      vetoedBy
    };
  }

  // 2. Extract Tunable Governance Weights (Phase 8 Task 8.2)
  const defaultWeights = DEFAULT_GAME_SETTINGS.governanceWeightSettings || { leaderWeight: 2, consensusWeight: 0.5, riskWeight: 1.0, economicWeight: 1.0, memberWeight: 1 };
  const weights: GovernanceWeightSettings = {
    leaderWeight: settings?.governanceWeightSettings?.leaderWeight ?? settings?.governanceLeaderVoteWeight ?? DEFAULT_GAME_SETTINGS.governanceLeaderVoteWeight ?? 2,
    consensusWeight: settings?.governanceWeightSettings?.consensusWeight ?? settings?.governanceVoteThreshold ?? DEFAULT_GAME_SETTINGS.governanceVoteThreshold ?? 0.5,
    riskWeight: settings?.governanceWeightSettings?.riskWeight ?? defaultWeights.riskWeight ?? 1.0,
    economicWeight: settings?.governanceWeightSettings?.economicWeight ?? defaultWeights.economicWeight ?? 1.0,
    memberWeight: settings?.governanceWeightSettings?.memberWeight ?? settings?.governanceMemberVoteWeight ?? DEFAULT_GAME_SETTINGS.governanceMemberVoteWeight ?? 1
  };
  const consensusRequirementThreshold = settings?.governanceConsensusThreshold ?? DEFAULT_GAME_SETTINGS.governanceConsensusThreshold ?? 1.0;

  // Helper for computing leader standing bonus
  const getLeaderStandingBonus = (leaderId: string): number => {
    if (!gameState || !gameState.standingPerActor || !leaderId) return 0;
    const s = gameState.standingPerActor[leaderId];
    let standingValue = 0;
    if (typeof s === 'number') {
      standingValue = s;
    } else if (typeof s === 'object' && s !== null) {
      const regionKey = proposal?.data?.region;
      if (regionKey && typeof s[regionKey] === 'number') {
        standingValue = s[regionKey];
      } else {
        const vals = Object.values(s).filter((v): v is number => typeof v === 'number');
        if (vals.length > 0) standingValue = Math.max(...vals);
      }
    }
    return standingValue > 0 ? Math.floor(standingValue / 25) : 0;
  };

  // 3. Member Vote Evaluation Helper with Tunable Weight Scaling
  const evaluateMemberVote = (member: any): { vote: boolean; score: number; reason: string } => {
    let score = 0;
    const role = member?.role || 'member';
    const riskTolerance = member?.riskTolerance ?? (role === 'aggressor' ? 0.8 : role === 'defender' ? 0.3 : 0.5);

    if (proposal?.type === 'challenge' || proposal?.type === 'sabotage') {
      score += (riskTolerance - 0.5) * 20 * weights.riskWeight;
    } else if (proposal?.type === 'invest' || proposal?.type === 'buy_equipment') {
      if (role === 'defender' || role === 'investor') {
        score += 10 * weights.economicWeight;
      }
    }

    if (proposal?.data?.region && member?.currentRegion === proposal.data.region) {
      score += 8;
    }

    const threshold = role === 'leader' ? 8 : role === 'defender' ? 5 : 0;
    const vote = score >= threshold;
    const reason = vote
      ? `Agreed (score ${score.toFixed(1)} >= ${threshold})`
      : `Disagreed (score ${score.toFixed(1)} < ${threshold})`;

    return { vote, score, reason };
  };

  const voteBreakdown: Record<string, boolean> = {};
  const voteWeights: Record<string, number> = {};

  // 4. Resolution Logic per Team Governance Mode
  switch (mode) {
    case 'LEADER_DECIDES': {
      const leader = safeMembers.find(m => m.role === 'leader') || safeMembers.find(m => m.id === proposingActor.id) || safeMembers[0] || proposingActor;
      const leaderWeight = weights.leaderWeight + getLeaderStandingBonus(leader.id);
      const leaderEval = evaluateMemberVote(leader);

      voteBreakdown[leader.id] = leaderEval.vote;
      voteWeights[leader.id] = leaderWeight;

      const approved = leaderEval.vote;
      const forWeight = approved ? leaderWeight : 0;
      const approvalRatio = approved ? 1.0 : 0.0;

      return {
        approved,
        status: approved ? 'approved' : 'rejected',
        mode,
        reason: approved
          ? `Leader (${leader.displayName || leader.name || leader.id}) approved decision.`
          : `Leader (${leader.displayName || leader.name || leader.id}) rejected decision (${leaderEval.reason}).`,
        voteBreakdown,
        voteWeights,
        forWeight,
        totalWeight: leaderWeight,
        approvalRatio
      };
    }

    case 'WEIGHTED_VOTE': {
      let positiveWeight = 0;
      let totalWeight = 0;

      safeMembers.forEach(member => {
        const evalRes = evaluateMemberVote(member);
        voteBreakdown[member.id] = evalRes.vote;
        const w = (member.role === 'leader' ? weights.leaderWeight + getLeaderStandingBonus(member.id) : weights.memberWeight);
        voteWeights[member.id] = w;
        totalWeight += w;
        if (evalRes.vote) positiveWeight += w;
      });

      const approvalRatio = positiveWeight / Math.max(1, totalWeight);
      const approved = approvalRatio >= weights.consensusWeight;
      return {
        approved,
        status: approved ? 'approved' : 'rejected',
        mode,
        reason: approved
          ? `Weighted vote passed (${positiveWeight.toFixed(1)}/${totalWeight.toFixed(1)}, ratio ${approvalRatio.toFixed(2)} >= threshold ${weights.consensusWeight.toFixed(2)}).`
          : `Weighted vote failed (${positiveWeight.toFixed(1)}/${totalWeight.toFixed(1)}, ratio ${approvalRatio.toFixed(2)} < threshold ${weights.consensusWeight.toFixed(2)}).`,
        voteBreakdown,
        voteWeights,
        forWeight: positiveWeight,
        totalWeight,
        approvalRatio
      };
    }

    case 'CONSENSUS_REQUIREMENT': {
      let positiveCount = 0;

      safeMembers.forEach(member => {
        const evalRes = evaluateMemberVote(member);
        voteBreakdown[member.id] = evalRes.vote;
        voteWeights[member.id] = weights.memberWeight;
        if (evalRes.vote) positiveCount++;
      });

      const approvalRatio = positiveCount / Math.max(1, safeMembers.length);
      const approved = approvalRatio >= consensusRequirementThreshold;
      return {
        approved,
        status: approved ? 'approved' : 'rejected',
        mode,
        reason: approved
          ? `Consensus achieved across team members (${positiveCount}/${safeMembers.length}, ${(approvalRatio * 100).toFixed(0)}% >= ${(consensusRequirementThreshold * 100).toFixed(0)}%).`
          : `Consensus failed — insufficient member approval (${positiveCount}/${safeMembers.length}, ${(approvalRatio * 100).toFixed(0)}% < ${(consensusRequirementThreshold * 100).toFixed(0)}%).`,
        voteBreakdown,
        voteWeights,
        forWeight: positiveCount * weights.memberWeight,
        totalWeight: safeMembers.length * weights.memberWeight,
        approvalRatio
      };
    }

    case 'OVERSEER_ARBITRATION':
    default: {
      safeMembers.forEach(member => {
        const evalRes = evaluateMemberVote(member);
        voteBreakdown[member.id] = evalRes.vote;
        voteWeights[member.id] = weights.memberWeight;
      });

      return {
        approved: true,
        status: 'approved',
        mode,
        reason: 'Overseer arbitration mode active — proposal passed oversight check.',
        voteBreakdown,
        voteWeights,
        forWeight: safeMembers.length * weights.memberWeight,
        totalWeight: safeMembers.length * weights.memberWeight,
        approvalRatio: 1.0
      };
    }
  }
};

export const evaluateTeamGovernanceApproval = (
  decision: any,
  teamState: any,
  leaderActorId: string,
  settings: any,
  gameState?: any
): { approved: boolean; mode: TeamGovernanceMode; votes: Record<string, boolean>; reason: string; resolution?: GovernanceProposalResolution } => {
  if (settings && settings.governanceControlSurfaceEnabled === false && !settings.teamGovernanceEnabled) {
    const mode = (settings?.teamGovernanceMode || 'LEADER_DECIDES') as TeamGovernanceMode;
    const disabledResolution: GovernanceProposalResolution = {
      approved: true,
      status: 'approved',
      mode,
      reason: 'Governance disabled via control surface settings.',
      voteBreakdown: {},
      voteWeights: {},
      forWeight: 0,
      totalWeight: 0,
      approvalRatio: 1.0
    };
    return {
      approved: true,
      mode,
      votes: {},
      reason: 'Governance disabled via control surface settings.',
      resolution: disabledResolution
    };
  }

  const effectiveMode = getTeamGovernanceMode(teamState?.id || decision?.teamId || 'default', settings);
  const mode: TeamGovernanceMode = (['LEADER_DECIDES', 'WEIGHTED_VOTE', 'CONSENSUS_REQUIREMENT', 'OVERSEER_ARBITRATION'].includes(effectiveMode) ? effectiveMode : settings?.teamGovernanceMode || 'LEADER_DECIDES') as TeamGovernanceMode;
  
  const actualLeaderId = teamState?.leaderId || leaderActorId || decision?.actorId;
  const memberIds: string[] = teamState?.actorIds && teamState.actorIds.length > 0 ? teamState.actorIds : [decision?.actorId || actualLeaderId];
  
  const members = memberIds.map(id => ({
    id,
    role: id === actualLeaderId ? 'leader' : (teamState?.members?.find((m: any) => m.id === id)?.role || 'member'),
    currentRegion: decision?.data?.region
  }));

  const proposingActorId = decision?.actorId || actualLeaderId;
  const proposingActor = members.find(m => m.id === proposingActorId) || { id: proposingActorId, role: proposingActorId === actualLeaderId ? 'leader' : 'member' };

  const proposal = {
    id: decision?.id || nextDecisionId(globalDeterministicCounters, 'prop'),
    type: decision?.type || 'action',
    actorId: decision?.actorId || proposingActor.id || leaderActorId,
    teamId: teamState?.id || decision?.teamId,
    data: decision?.data
  };

  const resolution = evaluateGovernanceProposal(proposal, proposingActor, members, mode, settings, undefined, gameState);

  return {
    approved: resolution.approved,
    mode: resolution.mode as TeamGovernanceMode,
    votes: resolution.voteBreakdown,
    reason: resolution.reason,
    resolution
  };
};

export const evaluatePlanSwitchingCost = (
  newPlanUtility: number,
  currentPlanUtility: number,
  switchingCostSetting?: number
): { shouldSwitch: boolean; utilityDelta: number; threshold: number } => {
  const threshold = switchingCostSetting ?? 15.0;
  const utilityDelta = newPlanUtility - currentPlanUtility;
  const shouldSwitch = currentPlanUtility <= 0 || utilityDelta >= threshold;
  return { shouldSwitch, utilityDelta, threshold };
};

export const getEffectiveTacticalIntelligence = (
  actor: any,
  globalSettings?: GameSettingsState
): AiTacticalIntelligenceBoost => {
  const baseDepth = globalSettings?.teamAiTacticalLookaheadDepth ?? 2;
  const baseWidth = globalSettings?.teamAiCandidateEvaluationWidth ?? 5;
  const bonusCash = (actor?.level || 1) * 25;
  const discount = Math.max(0.7, 1.0 - ((actor?.level || 1) * 0.02));
  const extraAp = (actor?.level || 1) >= 5 ? 1 : 0;
  return {
    bonusStartingCash: bonusCash,
    costDiscountMultiplier: discount,
    extraActionPointsPerTurn: extraAp
  };
};

const getAiEconomicCheatBonuses = (
  settings: any,
  aiDifficulty: string
): AiEconomicCheatBonuses => {
  if (!settings?.aiAffectsEconomy) {
    return { bonusStartingCash: 0, yieldBoostMultiplier: 1.0, costDiscountMultiplier: 1.0, extraActionPointsPerTurn: 0 };
  }
  const custom = settings?.aiEconomicCheats;
  const diffMultiplier = aiDifficulty === 'expert' ? 1.25 : aiDifficulty === 'hard' ? 1.15 : aiDifficulty === 'medium' ? 1.05 : 1.0;
  return {
    bonusStartingCash: custom?.bonusStartingCash ?? (aiDifficulty === 'expert' ? 500 : aiDifficulty === 'hard' ? 250 : 0),
    yieldBoostMultiplier: custom?.yieldBoostMultiplier ?? diffMultiplier,
    costDiscountMultiplier: custom?.costDiscountMultiplier ?? (aiDifficulty === 'expert' ? 0.9 : 1.0),
    extraActionPointsPerTurn: custom?.extraActionPointsPerTurn ?? 0
  };
};
export const getEffectiveEconomicCheats = getAiEconomicCheatBonuses;

// V6.9 Phase F3: rejection-outcome dispatch, mirroring resolveRequirementFailureAction's exact
// shape and reusing the same overlapping vocabulary. 'skip'/'wait_next_action' collapse to the
// same 'retry' behavior pre-sequences (no step position or alternate decision source exists yet
// to distinguish them), matching F2's own stated collapsing convention.
export const resolveApprovalRejectionOutcome = (
  outcome: ApprovalRejectionOutcome,
  revisionCount: number
): 'end_turn' | 'retry' | 'fallback' => {
  switch (outcome) {
    case 'propose_again':
      return revisionCount < APPROVAL_MAX_REVISED_PROPOSALS ? 'retry' : 'end_turn';
    case 'use_fallback':
      return 'fallback';
    case 'skip':
    case 'wait_next_action':
      return 'retry';
    case 'wait_next_turn':
    case 'end_turn':
    case 'allow_normal_ai':
    case 'pause_sequence':
    case 'cancel_sequence':
    default:
      return 'end_turn';
  }
};

// V6.9 Phase F4: Teammate Action Sequences (core) — a player-authored ordered/prioritized action
// plan per teammate. Storage lives on TeamState.sequences (the authored library), not
// GameSettingsState, matching where activeTeamPlan/teamPlanHistory already live. No ActorState
// field is added — all progress (active step, repeat counters) is carried on the
// TeammateSequence/SequenceStep records themselves, mirroring TeamPlanStep.status's own precedent.
export type SequenceMode = 'strict' | 'adaptive' | 'priority';
// 'whole_team' is declared now for schema stability but is NEVER selectable in the F4 Settings Hub
// UI and structurally cannot be looked up (assignedActorId always null for it) — Phase F5's job.
type SequenceScope = 'one_actor' | 'whole_team';
export type SupportKind = 'give_cash' | 'give_resource';
export type LoanStepAction = 'take' | 'repay' | 'refinance';
export interface SequenceWagerRule {
  mode: 'fixed' | 'percentage_of_cash' | 'target_profit' | 'ai_selected_within_limits';
  fixedAmount?: number;
  percentage?: number;
  targetProfit?: number;
  minWager?: number;
  maxWager?: number;
}
interface SequenceSpendingRule {
  costCapAbsolute?: number;
  costCapPercentage?: number;
  minExpectedReturn?: number;
  maxTravelCost?: number;
  maxEquipmentCost?: number;
  maxInvestmentCost?: number;
  maxPaybackPeriod?: number;
  allowRecoverySpending: boolean;
}
export interface SequenceStep {
  id: string;
  order: number;
  priorityRank: number;
  actionCategory: TeamModeActionCategory;
  supportKind?: SupportKind;
  loanStepAction?: LoanStepAction;
  targetKind?: TeamReservationTargetKind;
  targetId?: string;
  targetTeammateId?: string;
  wagerRule?: SequenceWagerRule;
  spendingRule?: SequenceSpendingRule;
  conditionGroup: RequirementGroup | null;
  fallbackBehavior: SequenceStepFallbackAction;
  fallbackJumpToStepId?: string;
  status: 'pending' | 'in_progress' | 'done' | 'skipped' | 'failed';
  stepRepeatCount: number;
}
type SequenceRepeatScope = 'full_sequence' | 'single_step' | 'step_range';
type SequenceRepeatUntil = 'fixed_count' | 'cash_target' | 'net_worth_target' | 'inventory_target' | 'condition_false' | 'phase_change';
interface SequenceRepeatRule {
  enabled: boolean;
  scope: SequenceRepeatScope;
  stepRangeStartId?: string;
  stepRangeEndId?: string;
  until: SequenceRepeatUntil;
  fixedCount?: number;
  cashTarget?: number;
  netWorthTarget?: number;
  inventoryTarget?: { resource: string; amount: number };
  conditionGroup?: RequirementGroup | null;
  targetPhase?: EconomicPhase;
  maxRepeats: number;
}
// V6.9 Phase F5: reuses EMERGENCY_ACTIONS's condition-tag/cooldown/threshold gating shape (GD2),
// with the tag/score-threshold both replaced by Sequences' own existing boolean RequirementGroup
// evaluator — one condition vocabulary across the whole feature, not a parallel scoring system.
interface SequenceInterrupt {
  id: string;
  label: string;
  enabled: boolean;
  triggerConditionGroup: RequirementGroup | null;
  cooldownDays: number;
  lastTriggeredDay: number;
  action: 'pause_sequence' | 'cancel_sequence' | 'jump_to_step' | 'allow_normal_ai_once';
  jumpToStepId?: string;
}
export interface TeammateSequence {
  id: string;
  name: string;
  mode: SequenceMode;
  scope: SequenceScope;
  assignedActorId: string | null;
  active: boolean;
  createdByPlayer: boolean;
  steps: SequenceStep[];
  repeatRule: SequenceRepeatRule;
  interrupts: SequenceInterrupt[];
  activeStepId: string | null;
  sequenceRepeatCount: number;
  createdDay: number;
}
// V6.9 Phase F5: binds an actor's active sequence to the game's existing EconomicPhase (Phase C),
// reusing computeEconomicPhase/activateSequenceForActor verbatim — no new phase-detection or
// switching mutation logic, just a daily comparison + a minimum-commitment cooldown on top.
export interface PhaseSequenceAssignment {
  actorId: string;
  bindings: Partial<Record<EconomicPhase, string>>;
  minimumCommitmentDays: number;
  lastSwitchDay: number;
  enabled: boolean;
}

const SEQUENCE_MODES: SequenceMode[] = ['strict', 'adaptive', 'priority'];
const SEQUENCE_STEP_FALLBACK_ACTIONS: SequenceStepFallbackAction[] = ['retry_next_action', 'retry_next_turn', 'skip_step', 'jump_to_step', 'use_fallback_action', 'allow_normal_ai', 'pause_sequence', 'end_turn', 'cancel_sequence'];
export const SEQUENCE_STEP_MAX_RETRIES = 3;
export const SEQUENCE_MAX_JUMP_HOPS = 5;
export const SEQUENCE_MAX_REPEATS = 20;

export const createNewSequenceStep = (): SequenceStep => ({
  id: nextBranchId(globalDeterministicCounters, 'seqstep'),
  order: 0,
  priorityRank: 0,
  actionCategory: 'challenge',
  conditionGroup: null,
  fallbackBehavior: 'use_fallback_action',
  status: 'pending',
  stepRepeatCount: 0
});

export const createNewTeammateSequence = (): TeammateSequence => ({
  id: nextBranchId(globalDeterministicCounters, 'seq'),
  name: 'New Sequence',
  mode: 'adaptive',
  scope: 'one_actor',
  assignedActorId: null,
  active: false,
  createdByPlayer: true,
  steps: [],
  repeatRule: { enabled: false, scope: 'full_sequence', until: 'fixed_count', fixedCount: 1, maxRepeats: 1 },
  interrupts: [],
  activeStepId: null,
  sequenceRepeatCount: 0,
  createdDay: 0
});

export const sanitizeSequenceSpendingRule = (value: unknown): SequenceSpendingRule | undefined => {
  if (!value || typeof value !== 'object') return undefined;
  const src = value as Record<string, any>;
  const parseNum = (v: any, min = 0, max = Infinity) => typeof v === 'number' && isFinite(v) ? Math.max(min, Math.min(max, v)) : undefined;
  return {
    allowRecoverySpending: Boolean(src.allowRecoverySpending),
    costCapAbsolute: parseNum(src.costCapAbsolute, 0),
    costCapPercentage: parseNum(src.costCapPercentage, 0, 100),
    minExpectedReturn: parseNum(src.minExpectedReturn, 0),
    maxTravelCost: parseNum(src.maxTravelCost, 0),
    maxEquipmentCost: parseNum(src.maxEquipmentCost, 0),
    maxInvestmentCost: parseNum(src.maxInvestmentCost, 0),
    maxPaybackPeriod: parseNum(src.maxPaybackPeriod, 0)
  };
};

export const sanitizeSequenceStep = (value: unknown): SequenceStep | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<SequenceStep>;
  if (typeof source.id !== 'string') return null;
  const statuses = ['pending', 'in_progress', 'done', 'skipped', 'failed'];
  return {
    id: source.id,
    order: typeof source.order === 'number' && isFinite(source.order) ? source.order : 0,
    priorityRank: typeof source.priorityRank === 'number' && isFinite(source.priorityRank) ? source.priorityRank : 0,
    actionCategory: typeof source.actionCategory === 'string' ? source.actionCategory as TeamModeActionCategory : 'wait',
    supportKind: (source.supportKind === 'give_cash' || source.supportKind === 'give_resource') ? source.supportKind : undefined,
    loanStepAction: (source.loanStepAction === 'take' || source.loanStepAction === 'repay' || source.loanStepAction === 'refinance') ? source.loanStepAction : undefined,
    targetKind: TEAM_RESERVATION_TARGET_KINDS.includes(source.targetKind as TeamReservationTargetKind) ? source.targetKind as TeamReservationTargetKind : undefined,
    targetId: typeof source.targetId === 'string' ? source.targetId : undefined,
    targetTeammateId: typeof source.targetTeammateId === 'string' ? source.targetTeammateId : undefined,
    wagerRule: (source.wagerRule && typeof source.wagerRule === 'object') ? source.wagerRule as SequenceWagerRule : undefined,
    spendingRule: sanitizeSequenceSpendingRule(source.spendingRule),
    conditionGroup: source.conditionGroup ? sanitizeRequirementGroup(source.conditionGroup) : null,
    fallbackBehavior: SEQUENCE_STEP_FALLBACK_ACTIONS.includes(source.fallbackBehavior as SequenceStepFallbackAction) ? source.fallbackBehavior as SequenceStepFallbackAction : 'use_fallback_action',
    fallbackJumpToStepId: typeof source.fallbackJumpToStepId === 'string' ? source.fallbackJumpToStepId : undefined,
    status: statuses.includes(source.status as string) ? source.status as SequenceStep['status'] : 'pending',
    stepRepeatCount: typeof source.stepRepeatCount === 'number' && isFinite(source.stepRepeatCount) ? Math.max(0, source.stepRepeatCount) : 0
  };
};

const SEQUENCE_INTERRUPT_ACTIONS: SequenceInterrupt['action'][] = ['pause_sequence', 'cancel_sequence', 'jump_to_step', 'allow_normal_ai_once'];

const sanitizeSequenceInterrupt = (value: unknown): SequenceInterrupt | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<SequenceInterrupt>;
  if (typeof source.id !== 'string') return null;
  return {
    id: source.id,
    label: typeof source.label === 'string' ? source.label : 'Interrupt',
    enabled: Boolean(source.enabled),
    triggerConditionGroup: source.triggerConditionGroup ? sanitizeRequirementGroup(source.triggerConditionGroup) : null,
    cooldownDays: typeof source.cooldownDays === 'number' && isFinite(source.cooldownDays) ? Math.max(0, source.cooldownDays) : 3,
    lastTriggeredDay: typeof source.lastTriggeredDay === 'number' && isFinite(source.lastTriggeredDay) ? source.lastTriggeredDay : -1,
    action: SEQUENCE_INTERRUPT_ACTIONS.includes(source.action as SequenceInterrupt['action']) ? source.action as SequenceInterrupt['action'] : 'pause_sequence',
    jumpToStepId: typeof source.jumpToStepId === 'string' ? source.jumpToStepId : undefined
  };
};

const sanitizeTeammateSequence = (value: unknown): TeammateSequence | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<TeammateSequence>;
  if (typeof source.id !== 'string' || typeof source.name !== 'string') return null;
  const steps = Array.isArray(source.steps)
    ? source.steps.map(s => sanitizeSequenceStep(s)).filter((s): s is SequenceStep => Boolean(s))
    : [];
  const interrupts = Array.isArray(source.interrupts)
    ? source.interrupts.map(i => sanitizeSequenceInterrupt(i)).filter((i): i is SequenceInterrupt => Boolean(i))
    : [];
  const repeatRuleSource = (source.repeatRule && typeof source.repeatRule === 'object') ? source.repeatRule as Partial<SequenceRepeatRule> : {};
  return {
    id: source.id,
    name: source.name,
    mode: SEQUENCE_MODES.includes(source.mode as SequenceMode) ? source.mode as SequenceMode : 'adaptive',
    scope: source.scope === 'whole_team' ? 'whole_team' : 'one_actor',
    assignedActorId: typeof source.assignedActorId === 'string' ? source.assignedActorId : null,
    active: Boolean(source.active),
    createdByPlayer: source.createdByPlayer !== false,
    steps,
    repeatRule: {
      enabled: Boolean(repeatRuleSource.enabled),
      scope: (['full_sequence', 'single_step', 'step_range'].includes(repeatRuleSource.scope as string)) ? repeatRuleSource.scope as SequenceRepeatScope : 'full_sequence',
      stepRangeStartId: typeof repeatRuleSource.stepRangeStartId === 'string' ? repeatRuleSource.stepRangeStartId : undefined,
      stepRangeEndId: typeof repeatRuleSource.stepRangeEndId === 'string' ? repeatRuleSource.stepRangeEndId : undefined,
      until: (['fixed_count', 'cash_target', 'net_worth_target', 'inventory_target', 'condition_false', 'phase_change'].includes(repeatRuleSource.until as string)) ? repeatRuleSource.until as SequenceRepeatUntil : 'fixed_count',
      fixedCount: typeof repeatRuleSource.fixedCount === 'number' ? repeatRuleSource.fixedCount : undefined,
      cashTarget: typeof repeatRuleSource.cashTarget === 'number' ? repeatRuleSource.cashTarget : undefined,
      netWorthTarget: typeof repeatRuleSource.netWorthTarget === 'number' ? repeatRuleSource.netWorthTarget : undefined,
      inventoryTarget: (repeatRuleSource.inventoryTarget && typeof repeatRuleSource.inventoryTarget === 'object') ? repeatRuleSource.inventoryTarget : undefined,
      conditionGroup: repeatRuleSource.conditionGroup ? sanitizeRequirementGroup(repeatRuleSource.conditionGroup) : null,
      targetPhase: typeof repeatRuleSource.targetPhase === 'string' ? repeatRuleSource.targetPhase as EconomicPhase : undefined,
      maxRepeats: Math.min(SEQUENCE_MAX_REPEATS, typeof repeatRuleSource.maxRepeats === 'number' && isFinite(repeatRuleSource.maxRepeats) ? Math.max(1, repeatRuleSource.maxRepeats) : 1)
    },
    interrupts,
    activeStepId: typeof source.activeStepId === 'string' ? source.activeStepId : null,
    sequenceRepeatCount: typeof source.sequenceRepeatCount === 'number' && isFinite(source.sequenceRepeatCount) ? Math.max(0, source.sequenceRepeatCount) : 0,
    createdDay: typeof source.createdDay === 'number' && isFinite(source.createdDay) ? Math.max(0, source.createdDay) : 0
  };
};

export const sanitizeTeammateSequences = (value: unknown): TeammateSequence[] => {
  if (!Array.isArray(value)) return [];
  return value.map(entry => sanitizeTeammateSequence(entry)).filter((s): s is TeammateSequence => Boolean(s));
};

// Human Player Automation and Action Rules System, Phase HA1: pure schema/scaffolding, matching this
// project's own established "types + inert toggle first, real wiring later" discipline for the first
// phase of every major track (AA1/O1/AB1/F1/GL1). No automation ever executes and none can even be
// created this phase (no CRUD UI exists yet) — HA2 wires real trigger detection + the mandatory
// evaluateActionRequirements/needsApproval gate-call chokepoint + the *ForActor execution dispatch;
// HA3 builds the Automation Dashboard/10 templates/Test-Against-Current-State mode. Deliberately
// separate storage from TeammateSequence (this is for the human player specifically, in every game
// mode, never Team-Mode-AI-scoped) — reuses RequirementGroup/SequenceWagerRule/SequenceSpendingRule/
// SequenceStepFallbackAction/TeamModeActionCategory directly rather than inventing parallel types.
export type HumanAutomationTriggerType =
  | 'turn_start' | 'day_start'
  | 'cash_below_threshold' | 'cash_above_threshold'
  | 'resource_quantity_at_least' | 'resource_quantity_at_most'
  | 'arrived_in_region' | 'challenge_available_in_region'
  | 'recipe_craftable' | 'market_price_at_or_below' | 'market_price_at_or_above'
  | 'manual_test_only'
  | 'day_number_at_or_above' | 'turn_number_at_or_above' | 'challenge_completed' | 'level_at_or_above'
  | 'opponent_aggressiveness_at_or_above' | 'opponent_expansion_at_or_above' | 'opponent_sabotage_risk_at_or_above';
export interface HumanAutomationTrigger {
  type: HumanAutomationTriggerType;
  region?: string;
  resource?: string;
  thresholdAmount?: number;
  recipeId?: string;
}
// Deliberately distinct from OverseerAuthorityMode — this gates whether an already-conditions-satisfied
// automation actually executes without a popup, not whether an AI recommendation is shown at all.
export type HumanAutomationAuthorityMode = 'confirm_before_running' | 'notify_after_running' | 'silent_autorun' | 'disabled';
interface HumanAutomationExecutionLimits {
  maxRunsPerDay: number;
  maxRunsTotal: number | null;
  cooldownTurns: number;
}
interface HumanAutomationSafetyLimits {
  maxCostPerRun: number | null;
  minCashRemainingAfterRun: number | null;
  stopIfNoStateChangeCount: number;
}
interface HumanAutomationExecutionStats {
  totalRuns: number;
  totalSuccesses: number;
  totalSkipped: number;
  totalFailed: number;
  lastRunDay: number | null;
  lastRunTurn: number | null;
  lastResultSummary: string;
  // HA2 additions: per-day run counting (maxRunsPerDay enforcement) and a consecutive-no-change
  // counter (stopIfNoStateChangeCount enforcement) — both additive to the HA1 schema.
  runsToday: number;
  runsTodayDay: number;
  consecutiveNoChangeCount: number;
}
export interface HumanAutomationRunLogEntry {
  id: string;
  timestamp: number;
  day: number;
  turn: number;
  ruleId: string;
  ruleName: string;
  triggerType: HumanAutomationTriggerType;
  actionType: TeamModeActionCategory;
  status: 'success' | 'failed' | 'skipped';
  resultMessage: string;
  error?: string;
}
export interface HumanAutomation {
  id: string;
  name: string;
  enabled: boolean;
  trigger: HumanAutomationTrigger;
  conditions: RequirementGroup | null;
  action: TeamModeActionCategory;
  actionParameters: {
    region?: string;
    resource?: string;
    recipeId?: string;
    challengeId?: string;
    itemId?: string;
    amount?: number;
    wagerRule?: SequenceWagerRule;
    spendingRule?: SequenceSpendingRule;
    sequenceId?: string;
  };
  priority: number;
  authorityMode: HumanAutomationAuthorityMode;
  executionLimits: HumanAutomationExecutionLimits;
  safetyLimits: HumanAutomationSafetyLimits;
  fallbackBehavior: SequenceStepFallbackAction | 'disable_automation';
  createdDay: number;
  createdByPlayer: boolean;
  lastEditedDay: number;
  executionStats: HumanAutomationExecutionStats;
  activeFromDay?: number;
  activeUntilDay?: number;
  runHistory?: HumanAutomationRunLogEntry[];
}

export const HUMAN_AUTOMATION_TRIGGER_TYPES: HumanAutomationTriggerType[] = [
  'turn_start', 'day_start', 'cash_below_threshold', 'cash_above_threshold',
  'resource_quantity_at_least', 'resource_quantity_at_most', 'arrived_in_region',
  'challenge_available_in_region', 'recipe_craftable', 'market_price_at_or_below',
  'market_price_at_or_above', 'manual_test_only',
  'day_number_at_or_above', 'turn_number_at_or_above', 'challenge_completed', 'level_at_or_above',
  'opponent_aggressiveness_at_or_above', 'opponent_expansion_at_or_above', 'opponent_sabotage_risk_at_or_above'
];
export const HUMAN_AUTOMATION_AUTHORITY_MODES: HumanAutomationAuthorityMode[] = ['confirm_before_running', 'notify_after_running', 'silent_autorun', 'disabled'];
const HUMAN_AUTOMATION_MAX_COUNT = 20;

export const getHumanAutomationMaxSlots = (actorLevel: number, settings: GameSettingsState): number =>
  settings.automationSlotProgressionEnabled ? Math.min(20, Math.max(4, 4 + (actorLevel - 1))) : HUMAN_AUTOMATION_MAX_COUNT;

// Extended HA actions including Part C missing actions & sequence launch
export const HUMAN_AUTOMATION_ACTIONS: TeamModeActionCategory[] = ['travel', 'challenge', 'sell', 'craft', 'buy_market', 'region_deposit', 'invest', 'buy_equipment', 'end_turn', 'wait', 'cashout_region', 'loan', 'launch_sequence' as TeamModeActionCategory];

export const createNewHumanAutomation = (createdDay: number): HumanAutomation => ({
  id: nextBranchId(globalDeterministicCounters, 'ha'),
  name: 'New Automation',
  enabled: false,
  trigger: { type: 'manual_test_only' },
  conditions: null,
  action: 'sell',
  actionParameters: {},
  priority: 0,
  authorityMode: 'confirm_before_running',
  executionLimits: { maxRunsPerDay: 1, maxRunsTotal: null, cooldownTurns: 0 },
  safetyLimits: { maxCostPerRun: null, minCashRemainingAfterRun: null, stopIfNoStateChangeCount: 3 },
  fallbackBehavior: 'skip_step',
  createdDay,
  createdByPlayer: true,
  lastEditedDay: createdDay,
  executionStats: { totalRuns: 0, totalSuccesses: 0, totalSkipped: 0, totalFailed: 0, lastRunDay: null, lastRunTurn: null, lastResultSummary: '', runsToday: 0, runsTodayDay: -1, consecutiveNoChangeCount: 0 },
  activeFromDay: 0,
  activeUntilDay: 999,
  runHistory: []
});

// HA3: 10 named starting templates, mirroring SEQUENCE_TEMPLATES/instantiateSequenceTemplate's
// exact "id-keyed const map + instantiate function, never self-activating" precedent (F5). All
// built entirely from HA2's supported action set (travel/challenge/sell/craft/buy_market/
// region_deposit/invest/buy_equipment) — the original spec's team/support-shaped template names
// (Emergency Loan, Automatic Treasury Contribution, Support Low-Cash Teammate, End Turn When No
// Useful Actions Remain) are explicitly out of scope, since HA2 deliberately excluded those action
// categories as not meaningful for a standalone human automation. Stated here, not silently dropped.
export interface HumanAutomationTemplateDefinition {
  label: string;
  description: string;
  trigger: HumanAutomationTrigger;
  action: TeamModeActionCategory;
  actionParameters: HumanAutomation['actionParameters'];
}
export const HUMAN_AUTOMATION_TEMPLATES: Record<string, HumanAutomationTemplateDefinition> = {
  auto_challenge_on_arrival: {
    label: 'Auto Challenge on Arrival',
    description: 'Takes an uncompleted challenge whenever you arrive in a region that has one.',
    trigger: { type: 'arrived_in_region' },
    action: 'challenge',
    actionParameters: { wagerRule: { mode: 'percentage_of_cash', percentage: 0.1, minWager: MINIMUM_WAGER } }
  },
  auto_sell_at_target_price: {
    label: 'Auto Sell at Target Price',
    description: 'Sells a chosen resource once its market price reaches your target.',
    trigger: { type: 'market_price_at_or_above', thresholdAmount: 200 },
    action: 'sell',
    actionParameters: {}
  },
  auto_craft_when_ready: {
    label: 'Auto Craft When Ready',
    description: 'Crafts a chosen recipe as soon as you have all the required ingredients.',
    trigger: { type: 'recipe_craftable' },
    action: 'craft',
    actionParameters: {}
  },
  maintain_cash_reserve: {
    label: 'Maintain Cash Reserve',
    description: 'Sells a chosen resource whenever your cash drops below a threshold, to rebuild a reserve.',
    trigger: { type: 'cash_below_threshold', thresholdAmount: 200 },
    action: 'sell',
    actionParameters: {}
  },
  buy_equipment_when_affordable: {
    label: 'Buy Equipment When Affordable',
    description: 'Buys a chosen piece of equipment once you have enough spare cash.',
    trigger: { type: 'cash_above_threshold', thresholdAmount: 1000 },
    action: 'buy_equipment',
    actionParameters: {}
  },
  invest_surplus_cash: {
    label: 'Invest Surplus Cash',
    description: 'Invests in a chosen region once your cash is comfortably above a threshold.',
    trigger: { type: 'cash_above_threshold', thresholdAmount: 1500 },
    action: 'invest',
    actionParameters: {}
  },
  stock_up_when_cheap: {
    label: 'Stock Up When Cheap',
    description: 'Buys a chosen resource from the market whenever its price drops to or below your target.',
    trigger: { type: 'market_price_at_or_below', thresholdAmount: 50 },
    action: 'buy_market',
    actionParameters: { amount: 200 }
  },
  daily_challenge_routine: {
    label: 'Daily Challenge Routine',
    description: 'Takes an uncompleted challenge in your current region once per day.',
    trigger: { type: 'day_start' },
    action: 'challenge',
    actionParameters: { wagerRule: { mode: 'percentage_of_cash', percentage: 0.08, minWager: MINIMUM_WAGER } }
  },
  deposit_surplus_in_region: {
    label: 'Deposit Surplus in Region',
    description: 'Deposits a fixed amount into a chosen region once your cash is above a threshold.',
    trigger: { type: 'cash_above_threshold', thresholdAmount: 2000 },
    action: 'region_deposit',
    actionParameters: { amount: 200 }
  },
  collect_before_traveling: {
    label: 'Collect Before Traveling',
    description: 'Sells a chosen resource once you have accumulated enough of it, before it weighs down a trip.',
    trigger: { type: 'resource_quantity_at_least', thresholdAmount: 5 },
    action: 'sell',
    actionParameters: {}
  }
};

export const instantiateHumanAutomationTemplate = (templateId: string, createdDay: number): HumanAutomation | null => {
  const template = HUMAN_AUTOMATION_TEMPLATES[templateId];
  if (!template) return null;
  return {
    ...createNewHumanAutomation(createdDay),
    name: template.label,
    createdByPlayer: false,
    trigger: { ...template.trigger },
    action: template.action,
    actionParameters: { ...template.actionParameters }
  };
};

export const sanitizeHumanAutomationRunLogEntry = (entry: unknown): HumanAutomationRunLogEntry | null => {
  if (!entry || typeof entry !== 'object') return null;
  const e = entry as Partial<HumanAutomationRunLogEntry>;
  if (typeof e.id !== 'string' || typeof e.ruleId !== 'string') return null;
  return {
    id: e.id,
    timestamp: typeof e.timestamp === 'number' && isFinite(e.timestamp) ? e.timestamp : Date.now(),
    day: typeof e.day === 'number' && isFinite(e.day) ? e.day : 0,
    turn: typeof e.turn === 'number' && isFinite(e.turn) ? e.turn : 0,
    ruleId: e.ruleId,
    ruleName: typeof e.ruleName === 'string' ? e.ruleName : 'Automation',
    triggerType: (typeof e.triggerType === 'string' && HUMAN_AUTOMATION_TRIGGER_TYPES.includes(e.triggerType as HumanAutomationTriggerType)) ? e.triggerType as HumanAutomationTriggerType : 'turn_start',
    actionType: typeof e.actionType === 'string' ? e.actionType as TeamModeActionCategory : 'wait',
    status: (e.status === 'success' || e.status === 'failed' || e.status === 'skipped') ? e.status : 'failed',
    resultMessage: typeof e.resultMessage === 'string' ? e.resultMessage : '',
    error: typeof e.error === 'string' ? e.error : undefined
  };
};

export const sanitizeHumanAutomation = (value: unknown): HumanAutomation | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<HumanAutomation>;
  if (typeof source.id !== 'string' || typeof source.name !== 'string') return null;
  const triggerSource = (source.trigger && typeof source.trigger === 'object') ? source.trigger as Partial<HumanAutomationTrigger> : {};
  const limitsSource = (source.executionLimits && typeof source.executionLimits === 'object') ? source.executionLimits as Partial<HumanAutomationExecutionLimits> : {};
  const safetySource = (source.safetyLimits && typeof source.safetyLimits === 'object') ? source.safetyLimits as Partial<HumanAutomationSafetyLimits> : {};
  const statsSource = (source.executionStats && typeof source.executionStats === 'object') ? source.executionStats as Partial<HumanAutomationExecutionStats> : {};
  const paramsSource = (source.actionParameters && typeof source.actionParameters === 'object') ? source.actionParameters as Partial<HumanAutomation['actionParameters']> : {};
  const rawHistory = Array.isArray(source.runHistory) ? source.runHistory : [];
  const runHistory = rawHistory.map(entry => sanitizeHumanAutomationRunLogEntry(entry)).filter((e): e is HumanAutomationRunLogEntry => Boolean(e)).slice(0, 50);
  return {
    id: source.id,
    name: source.name,
    enabled: Boolean(source.enabled),
    trigger: {
      type: HUMAN_AUTOMATION_TRIGGER_TYPES.includes(triggerSource.type as HumanAutomationTriggerType) ? triggerSource.type as HumanAutomationTriggerType : 'manual_test_only',
      region: typeof triggerSource.region === 'string' ? triggerSource.region : undefined,
      resource: typeof triggerSource.resource === 'string' ? triggerSource.resource : undefined,
      thresholdAmount: typeof triggerSource.thresholdAmount === 'number' && isFinite(triggerSource.thresholdAmount) ? triggerSource.thresholdAmount : undefined,
      recipeId: typeof triggerSource.recipeId === 'string' ? triggerSource.recipeId : undefined
    },
    conditions: source.conditions ? sanitizeRequirementGroup(source.conditions) : null,
    action: typeof source.action === 'string' ? source.action as TeamModeActionCategory : 'wait',
    actionParameters: {
      region: typeof paramsSource.region === 'string' ? paramsSource.region : undefined,
      resource: typeof paramsSource.resource === 'string' ? paramsSource.resource : undefined,
      recipeId: typeof paramsSource.recipeId === 'string' ? paramsSource.recipeId : undefined,
      challengeId: typeof paramsSource.challengeId === 'string' ? paramsSource.challengeId : undefined,
      itemId: typeof paramsSource.itemId === 'string' ? paramsSource.itemId : undefined,
      amount: typeof paramsSource.amount === 'number' && isFinite(paramsSource.amount) ? Math.max(0, paramsSource.amount) : undefined,
      wagerRule: (paramsSource.wagerRule && typeof paramsSource.wagerRule === 'object') ? paramsSource.wagerRule as SequenceWagerRule : undefined,
      spendingRule: (paramsSource.spendingRule && typeof paramsSource.spendingRule === 'object') ? { allowRecoverySpending: false, ...(paramsSource.spendingRule as object) } as SequenceSpendingRule : undefined,
      sequenceId: typeof paramsSource.sequenceId === 'string' ? paramsSource.sequenceId : undefined
    },
    priority: typeof source.priority === 'number' && isFinite(source.priority) ? source.priority : 0,
    authorityMode: HUMAN_AUTOMATION_AUTHORITY_MODES.includes(source.authorityMode as HumanAutomationAuthorityMode) ? source.authorityMode as HumanAutomationAuthorityMode : 'confirm_before_running',
    executionLimits: {
      maxRunsPerDay: typeof limitsSource.maxRunsPerDay === 'number' && isFinite(limitsSource.maxRunsPerDay) ? Math.max(0, limitsSource.maxRunsPerDay) : 1,
      maxRunsTotal: typeof limitsSource.maxRunsTotal === 'number' && isFinite(limitsSource.maxRunsTotal) ? Math.max(0, limitsSource.maxRunsTotal) : null,
      cooldownTurns: typeof limitsSource.cooldownTurns === 'number' && isFinite(limitsSource.cooldownTurns) ? Math.max(0, limitsSource.cooldownTurns) : 0
    },
    safetyLimits: {
      maxCostPerRun: typeof safetySource.maxCostPerRun === 'number' && isFinite(safetySource.maxCostPerRun) ? Math.max(0, safetySource.maxCostPerRun) : null,
      minCashRemainingAfterRun: typeof safetySource.minCashRemainingAfterRun === 'number' && isFinite(safetySource.minCashRemainingAfterRun) ? Math.max(0, safetySource.minCashRemainingAfterRun) : null,
      stopIfNoStateChangeCount: typeof safetySource.stopIfNoStateChangeCount === 'number' && isFinite(safetySource.stopIfNoStateChangeCount) ? Math.max(0, safetySource.stopIfNoStateChangeCount) : 3
    },
    fallbackBehavior: (source.fallbackBehavior === 'disable_automation' || SEQUENCE_STEP_FALLBACK_ACTIONS.includes(source.fallbackBehavior as SequenceStepFallbackAction)) ? source.fallbackBehavior as SequenceStepFallbackAction | 'disable_automation' : 'skip_step',
    createdDay: typeof source.createdDay === 'number' && isFinite(source.createdDay) ? Math.max(0, source.createdDay) : 0,
    createdByPlayer: source.createdByPlayer !== false,
    lastEditedDay: typeof source.lastEditedDay === 'number' && isFinite(source.lastEditedDay) ? Math.max(0, source.lastEditedDay) : 0,
    executionStats: {
      totalRuns: typeof statsSource.totalRuns === 'number' && isFinite(statsSource.totalRuns) ? Math.max(0, statsSource.totalRuns) : 0,
      totalSuccesses: typeof statsSource.totalSuccesses === 'number' && isFinite(statsSource.totalSuccesses) ? Math.max(0, statsSource.totalSuccesses) : 0,
      totalSkipped: typeof statsSource.totalSkipped === 'number' && isFinite(statsSource.totalSkipped) ? Math.max(0, statsSource.totalSkipped) : 0,
      totalFailed: typeof statsSource.totalFailed === 'number' && isFinite(statsSource.totalFailed) ? Math.max(0, statsSource.totalFailed) : 0,
      lastRunDay: typeof statsSource.lastRunDay === 'number' && isFinite(statsSource.lastRunDay) ? statsSource.lastRunDay : null,
      lastRunTurn: typeof statsSource.lastRunTurn === 'number' && isFinite(statsSource.lastRunTurn) ? statsSource.lastRunTurn : null,
      lastResultSummary: typeof statsSource.lastResultSummary === 'string' ? statsSource.lastResultSummary : '',
      runsToday: typeof statsSource.runsToday === 'number' && isFinite(statsSource.runsToday) ? Math.max(0, statsSource.runsToday) : 0,
      runsTodayDay: typeof statsSource.runsTodayDay === 'number' && isFinite(statsSource.runsTodayDay) ? statsSource.runsTodayDay : -1,
      consecutiveNoChangeCount: typeof statsSource.consecutiveNoChangeCount === 'number' && isFinite(statsSource.consecutiveNoChangeCount) ? Math.max(0, statsSource.consecutiveNoChangeCount) : 0
    },
    activeFromDay: typeof source.activeFromDay === 'number' && isFinite(source.activeFromDay) ? Math.max(0, source.activeFromDay) : 0,
    activeUntilDay: typeof source.activeUntilDay === 'number' && isFinite(source.activeUntilDay) ? Math.max(0, source.activeUntilDay) : 999,
    runHistory
  };
};

export const sanitizeHumanAutomations = (value: unknown): HumanAutomation[] => {
  if (!Array.isArray(value)) return [];
  return value.map(entry => sanitizeHumanAutomation(entry)).filter((a): a is HumanAutomation => Boolean(a)).slice(0, HUMAN_AUTOMATION_MAX_COUNT);
};

// HA2: pure, module-level trigger/eligibility/decision helpers — explicit params, no closures,
// matching this file's own established convention for this class of logic.
export const evaluateHumanAutomationTrigger = (
  trigger: HumanAutomationTrigger,
  actor: { money: number; inventory: string[]; currentRegion: string; completedThisSeason?: string[]; level?: number; opponentModels?: Record<string, OpponentModel> },
  resourcePrices: Record<string, number>,
  isNewDayForActor: boolean,
  currentDay: number = 0,
  currentTurn: number = 0,
  extendedTriggersEnabled: boolean = true
): boolean => {
  switch (trigger.type) {
    case 'turn_start': return true;
    case 'day_start': return isNewDayForActor;
    case 'cash_below_threshold': return actor.money < (trigger.thresholdAmount ?? 0);
    case 'cash_above_threshold': return actor.money > (trigger.thresholdAmount ?? 0);
    case 'resource_quantity_at_least': return (actor.inventory as string[]).filter(r => r === trigger.resource).length >= (trigger.thresholdAmount ?? 0);
    case 'resource_quantity_at_most': return (actor.inventory as string[]).filter(r => r === trigger.resource).length <= (trigger.thresholdAmount ?? 0);
    case 'arrived_in_region': return Boolean(trigger.region) && actor.currentRegion === trigger.region;
    case 'challenge_available_in_region': {
      const region = trigger.region || actor.currentRegion;
      const regionChallenges = getRegionData(region)?.challenges || [];
      const completed = actor.completedThisSeason || [];
      return regionChallenges.some((c: any) => !completed.includes(c.name));
    }
    case 'recipe_craftable': {
      const recipe = CRAFTING_RECIPES.find(r => r.id === trigger.recipeId);
      if (!recipe) return false;
      return Object.entries(recipe.inputs).every(([resource, qty]) => (actor.inventory as string[]).filter(r => r === resource).length >= (qty as number));
    }
    case 'market_price_at_or_below': {
      const price = resourcePrices[trigger.resource || ''] ?? getResourceMarketPrice(trigger.resource || '');
      return price <= (trigger.thresholdAmount ?? Infinity);
    }
    case 'market_price_at_or_above': {
      const price = resourcePrices[trigger.resource || ''] ?? getResourceMarketPrice(trigger.resource || '');
      return price >= (trigger.thresholdAmount ?? -Infinity);
    }
    case 'day_number_at_or_above':
      return extendedTriggersEnabled ? currentDay >= (trigger.thresholdAmount ?? 0) : false;
    case 'turn_number_at_or_above':
      return extendedTriggersEnabled ? currentTurn >= (trigger.thresholdAmount ?? 0) : false;
    case 'challenge_completed':
      return extendedTriggersEnabled ? (actor.completedThisSeason || []).length >= (trigger.thresholdAmount ?? 1) : false;
    case 'level_at_or_above':
      return extendedTriggersEnabled ? (actor.level ?? 1) >= (trigger.thresholdAmount ?? 1) : false;
    case 'opponent_aggressiveness_at_or_above': {
      if (!extendedTriggersEnabled) return false;
      const models = Object.values(actor.opponentModels || {});
      if (models.length === 0) return false;
      const raw = trigger.thresholdAmount ?? 0;
      const threshold = raw > 1 ? raw / 100 : raw;
      return models.some(m => (m.aggressiveness ?? 0) >= threshold);
    }
    case 'opponent_expansion_at_or_above': {
      if (!extendedTriggersEnabled) return false;
      const models = Object.values(actor.opponentModels || {});
      if (models.length === 0) return false;
      const raw = trigger.thresholdAmount ?? 0;
      const threshold = raw > 1 ? raw / 100 : raw;
      return models.some(m => (m.expansionRate ?? 0) >= threshold);
    }
    case 'opponent_sabotage_risk_at_or_above': {
      if (!extendedTriggersEnabled) return false;
      const models = Object.values(actor.opponentModels || {});
      if (models.length === 0) return false;
      const raw = trigger.thresholdAmount ?? 0;
      const threshold = raw > 1 ? raw / 100 : raw;
      return models.some(m => (m.sabotagePropensity ?? 0) >= threshold);
    }
    case 'manual_test_only':
    default:
      return false;
  }
};

const resolveHumanAutomationWager = (rule: SequenceWagerRule | undefined, spendableCash: number): number => {
  let raw: number;
  switch (rule?.mode) {
    case 'fixed': raw = rule.fixedAmount ?? MINIMUM_WAGER; break;
    case 'percentage_of_cash': raw = spendableCash * (rule.percentage ?? 0.1); break;
    case 'target_profit': raw = rule.targetProfit ?? MINIMUM_WAGER; break;
    default: raw = MINIMUM_WAGER;
  }
  return Math.max(rule?.minWager ?? MINIMUM_WAGER, Math.min(rule?.maxWager ?? spendableCash, raw, spendableCash));
};

const resolveHumanAutomationAmount = (rule: SequenceSpendingRule | undefined, spendableCash: number, fallback: number): number => {
  const raw = rule?.costCapAbsolute ?? (rule?.costCapPercentage ? spendableCash * rule.costCapPercentage : fallback);
  return Math.max(0, Math.min(raw, spendableCash));
};

export const buildHumanAutomationDecision = (
  automation: HumanAutomation,
  actor: { id: string; money: number; inventory: string[]; currentRegion: string; completedThisSeason?: string[] },
  spendableCash: number,
  resourcePrices: Record<string, number>,
  settings?: GameSettingsState
): { action: AIAction; resolvedCost: number } | null => {
  const params = automation.actionParameters;
  switch (automation.action) {
    case 'travel':
      if (!params.region) return null;
      return { action: { type: 'travel', description: `Automation: travel to ${params.region}`, data: { region: params.region } }, resolvedCost: 0 };
    case 'challenge': {
      const region = params.region || actor.currentRegion;
      const regionChallenges = getRegionData(region)?.challenges || [];
      const completed = actor.completedThisSeason || [];
      const uncompleted = regionChallenges.filter((c: any) => !completed.includes(c.name));
      const challenge = params.challengeId ? (uncompleted.find((c: any) => c.name === params.challengeId) || uncompleted[0]) : uncompleted[0];
      if (!challenge) return null;
      const wager = resolveHumanAutomationWager(params.wagerRule, spendableCash);
      return { action: { type: 'challenge', description: `Automation: take ${challenge.name}`, data: { challenge, wager } }, resolvedCost: wager };
    }
    case 'sell':
      if (!params.resource) return null;
      return { action: { type: 'sell', description: `Automation: sell ${params.resource}`, data: { resource: params.resource } }, resolvedCost: 0 };
    case 'craft':
      if (!params.recipeId) return null;
      return { action: { type: 'craft', description: `Automation: craft ${params.recipeId}`, data: { recipeId: params.recipeId } }, resolvedCost: 0 };
    case 'buy_market': {
      if (!params.resource) return null;
      const price = resourcePrices[params.resource] ?? getResourceMarketPrice(params.resource);
      const budget = resolveHumanAutomationAmount(params.spendingRule, spendableCash, params.amount ?? price);
      const quantity = Math.max(1, Math.floor(budget / Math.max(1, price)));
      return { action: { type: 'buy_market', description: `Automation: buy ${quantity}x ${params.resource}`, data: { purchases: [{ resource: params.resource, quantity }] } }, resolvedCost: quantity * price };
    }
    case 'region_deposit': {
      const region = params.region || actor.currentRegion;
      const amount = resolveHumanAutomationAmount(params.spendingRule, spendableCash, params.amount ?? 100);
      if (amount <= 0) return null;
      return { action: { type: 'region_deposit', description: `Automation: deposit $${amount} in ${region}`, data: { region, amount, reason: 'Human automation' } }, resolvedCost: amount };
    }
    case 'invest':
      if (!params.region) return null;
      return { action: { type: 'invest', description: `Automation: invest in ${params.region}`, data: { region: params.region } }, resolvedCost: 0 };
    case 'buy_equipment':
      if (!params.itemId) return null;
      return { action: { type: 'buy_equipment', description: `Automation: buy equipment ${params.itemId}`, data: { itemId: params.itemId } }, resolvedCost: 0 };
    case 'end_turn':
      if (settings && !settings.automationExtendedActionsEnabled) return null;
      return { action: { type: 'end_turn', description: 'Automation: end turn', data: {} }, resolvedCost: 0 };
    case 'wait':
      if (settings && !settings.automationExtendedActionsEnabled) return null;
      return { action: { type: 'wait', description: 'Automation: wait', data: {} }, resolvedCost: 0 };
    case 'cashout_region': {
      if (settings && !settings.automationExtendedActionsEnabled) return null;
      const region = params.region || actor.currentRegion;
      return { action: { type: 'cashout_region', description: `Automation: cashout region ${region}`, data: { region } }, resolvedCost: 0 };
    }
    case 'loan': {
      if (settings && !settings.automationExtendedActionsEnabled) return null;
      const amount = params.amount ?? 500;
      return { action: { type: 'loan', description: `Automation: take loan ($${amount})`, data: { tierId: 'tier_1', amount } }, resolvedCost: 0 };
    }
    case 'launch_sequence' as TeamModeActionCategory: {
      if (settings && !settings.automationSequenceLaunchEnabled) return null;
      if (!params.sequenceId) return null;
      return { action: { type: 'launch_sequence' as unknown as AIAction["type"], description: `Automation: launch sequence ${params.sequenceId}`, data: { sequenceId: params.sequenceId } }, resolvedCost: 0 };
    }
    default:
      return null;
  }
};

export const evaluateHumanAutomationExecutionEligibility = (automation: HumanAutomation, currentDay: number, turnCounter: number): { eligible: boolean; reason: string } => {
  if (!automation.enabled || automation.authorityMode === 'disabled') return { eligible: false, reason: 'Automation is disabled.' };
  if (currentDay < (automation.activeFromDay ?? 0) || currentDay > (automation.activeUntilDay ?? 999)) {
    return { eligible: false, reason: `Outside active days schedule (${automation.activeFromDay ?? 0}-${automation.activeUntilDay ?? 999}).` };
  }
  const stats = automation.executionStats;
  const limits = automation.executionLimits;
  if (limits.maxRunsTotal !== null && stats.totalRuns >= limits.maxRunsTotal) return { eligible: false, reason: 'Max total runs reached.' };
  const runsToday = stats.runsTodayDay === currentDay ? stats.runsToday : 0;
  if (runsToday >= limits.maxRunsPerDay) return { eligible: false, reason: 'Max runs per day reached.' };
  if (limits.cooldownTurns > 0 && stats.lastRunTurn !== null && (turnCounter - stats.lastRunTurn) < limits.cooldownTurns) return { eligible: false, reason: 'Cooldown active.' };
  if (stats.consecutiveNoChangeCount >= automation.safetyLimits.stopIfNoStateChangeCount) return { eligible: false, reason: 'Auto-suspended: repeated no-op runs.' };
  return { eligible: true, reason: '' };
};

export const checkHumanAutomationSafetyLimits = (
  automation: HumanAutomation,
  actorMoney: number,
  resolvedCost: number,
  options?: { gameState?: Record<string, unknown>; settings?: GameSettingsState; actionType?: string; actionPayload?: Record<string, unknown> }
): { ok: boolean; reason: string } => {
  const safety = automation.safetyLimits;
  if (safety.maxCostPerRun !== null && resolvedCost > safety.maxCostPerRun) return { ok: false, reason: 'Exceeds configured max cost per run.' };
  if (safety.minCashRemainingAfterRun !== null && (actorMoney - resolvedCost) < safety.minCashRemainingAfterRun) return { ok: false, reason: 'Would drop below the configured minimum cash reserve.' };

  // Guardian AI Interception (Req #33)
  const guardianSettings = options?.settings?.guardianAiSettings || (options?.gameState as any)?.settings?.guardianAiSettings;
  if (guardianSettings && guardianSettings.enabled && guardianSettings.protectionLevel !== 'off' && options?.actionType) {
    const evalCtx: GuardianEvaluationContext = {
      gameState: options.gameState || {},
      settings: guardianSettings,
      actorId: String((automation as unknown as Record<string, unknown>).actorId || 'player'),
      actionType: options.actionType,
      actionPayload: options.actionPayload || {},
      source: 'human_automation',
      day: Number(options.gameState?.day || 1),
      turn: Number(options.gameState?.turn || 1),
      currentActionTokens: 3,
      currentCash: actorMoney,
      activeContracts: [],
      activeExpeditions: [],
      activePlans: [],
      isReplay: false,
    };
    const evalRes = evaluateGuardianRiskPipeline(evalCtx);
    if (evalRes.confirmationRequired || evalRes.highestSeverity === 'critical' || evalRes.highestSeverity === 'serious') {
      return { ok: false, reason: `Guardian AI Interception: High risk (${evalRes.highestSeverity}) detected for automation action '${options.actionType}'. Human confirmation required.` };
    }
  }

  return { ok: true, reason: '' };
};

interface HumanAutomationConflict {
  ruleId: string;
  type: 'priority_collision' | 'trigger_overlap' | 'action_overlap';
  message: string;
}

export const detectHumanAutomationConflicts = (
  automations: HumanAutomation[],
  settings: GameSettingsState
): Record<string, HumanAutomationConflict[]> => {
  const conflicts: Record<string, HumanAutomationConflict[]> = {};
  if (!settings.automationConflictWarningsEnabled) return conflicts;

  const activeRules = automations.filter(a => a.enabled && a.authorityMode !== 'disabled');

  for (let i = 0; i < activeRules.length; i++) {
    for (let j = i + 1; j < activeRules.length; j++) {
      const a = activeRules[i];
      const b = activeRules[j];

      if (a.priority === b.priority) {
        const msg1 = `Priority collision: Rule "${b.name}" shares priority level ${a.priority}.`;
        (conflicts[a.id] = conflicts[a.id] || []).push({ ruleId: a.id, type: 'priority_collision', message: msg1 });
        const msg2 = `Priority collision: Rule "${a.name}" shares priority level ${b.priority}.`;
        (conflicts[b.id] = conflicts[b.id] || []).push({ ruleId: b.id, type: 'priority_collision', message: msg2 });
      }

      if (a.trigger.type === b.trigger.type) {
        const msg1 = `Trigger overlap: Rule "${b.name}" uses same trigger (${a.trigger.type}).`;
        (conflicts[a.id] = conflicts[a.id] || []).push({ ruleId: a.id, type: 'trigger_overlap', message: msg1 });
        const msg2 = `Trigger overlap: Rule "${a.name}" uses same trigger (${b.trigger.type}).`;
        (conflicts[b.id] = conflicts[b.id] || []).push({ ruleId: b.id, type: 'trigger_overlap', message: msg2 });
      } else if (a.action === b.action) {
        const msg1 = `Action overlap: Rule "${b.name}" uses same action (${a.action}).`;
        (conflicts[a.id] = conflicts[a.id] || []).push({ ruleId: a.id, type: 'action_overlap', message: msg1 });
        const msg2 = `Action overlap: Rule "${a.name}" uses same action (${b.action}).`;
        (conflicts[b.id] = conflicts[b.id] || []).push({ ruleId: b.id, type: 'action_overlap', message: msg2 });
      }
    }
  }

  return conflicts;
};

interface HumanAutomationExportEnvelope {
  version: string;
  system: 'HumanAutomation';
  timestamp: number;
  gameVersion: string;
  rulesCount: number;
  automations: HumanAutomation[];
}

export const exportHumanAutomationsJSON = (automations: HumanAutomation[]): string => {
  const envelope: HumanAutomationExportEnvelope = {
    version: '1.0.0',
    system: 'HumanAutomation',
    timestamp: Date.now(),
    gameVersion: 'V7.0',
    rulesCount: automations.length,
    automations
  };
  return JSON.stringify(envelope, null, 2);
};

export const importHumanAutomationsJSON = (jsonString: string): { success: boolean; automations?: HumanAutomation[]; error?: string } => {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      return { success: false, error: 'Invalid JSON format' };
    }
    if (parsed.system !== 'HumanAutomation') {
      return { success: false, error: 'Invalid system header (expected HumanAutomation)' };
    }
    if (!Array.isArray(parsed.automations)) {
      return { success: false, error: 'Missing or invalid automations array in envelope' };
    }
    const sanitized = sanitizeHumanAutomations(parsed.automations);
    return { success: true, automations: sanitized };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to parse JSON' };
  }
};

export const ECONOMIC_PHASES: EconomicPhase[] = ['survival', 'accumulation', 'compounding', 'endgame'];

const sanitizePhaseSequenceAssignment = (value: unknown): PhaseSequenceAssignment | null => {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<PhaseSequenceAssignment>;
  if (typeof source.actorId !== 'string') return null;
  const rawBindings = (source.bindings && typeof source.bindings === 'object') ? source.bindings as Partial<Record<string, unknown>> : {};
  const bindings: Partial<Record<EconomicPhase, string>> = {};
  ECONOMIC_PHASES.forEach(phase => {
    if (typeof rawBindings[phase] === 'string') bindings[phase] = rawBindings[phase] as string;
  });
  return {
    actorId: source.actorId,
    bindings,
    minimumCommitmentDays: typeof source.minimumCommitmentDays === 'number' && isFinite(source.minimumCommitmentDays) ? Math.max(0, source.minimumCommitmentDays) : 3,
    lastSwitchDay: typeof source.lastSwitchDay === 'number' && isFinite(source.lastSwitchDay) ? source.lastSwitchDay : -1,
    enabled: Boolean(source.enabled)
  };
};

export const sanitizePhaseSequenceAssignments = (value: unknown): PhaseSequenceAssignment[] => {
  if (!Array.isArray(value)) return [];
  return value.map(entry => sanitizePhaseSequenceAssignment(entry)).filter((a): a is PhaseSequenceAssignment => Boolean(a));
};

// V6.9 Phase F4: maps a SequenceStep's category (+ support/loan sub-selector) onto the real
// AIAction['type'] it must produce to reuse the unmodified executeTeamAiAction chokepoint. 'wait'
// has no execution path of its own (confirmed: executeTeamAiAction's switch has no case for it) —
// it aliases 'end_turn', a genuine, stated capability gap rather than an invented primitive.
export const mapSequenceStepToActionType = (step: SequenceStep): AIAction['type'] => {
  if (step.actionCategory === 'support') return step.supportKind === 'give_resource' ? 'give_resource' : 'give_cash';
  if (step.actionCategory === 'loan') {
    if (step.loanStepAction === 'repay') return 'repay_advanced_loan';
    if (step.loanStepAction === 'refinance') return 'refinance_advanced_loan';
    return 'take_advanced_loan';
  }
  if (step.actionCategory === 'wait') return 'end_turn';
  return step.actionCategory as AIAction['type'];
};

// V6.9 Phase F4: matches a step against the actor's currently-ranked candidates and clamps
// wager/cost per the step's own wagerRule/spendingRule (GD4) — construct-time clamps, never a new
// gate, so the already-existing Cash Vault/Economy Governor/Requirements/Approval checks downstream
// see only the final, already-legal number. Returns null when no currently-valid candidate exists
// (target gone, spending cap exceeded, recovery-spending blocked) — the caller routes to fallback.
export const resolveSequenceStepCandidate = (
  step: SequenceStep,
  candidates: ScoredTeamAiDecision[],
  actor: ActorState,
  mode: SequenceMode,
  settings: GameSettingsState
): ScoredTeamAiDecision | null => {
  const mappedType = mapSequenceStepToActionType(step);
  if (mappedType === 'end_turn') {
    return { type: 'end_turn', description: step.actionCategory === 'wait' ? 'Sequence: wait (ends turn)' : 'Sequence: end turn', data: {}, score: 0, plan: {} as ActorAiPlan };
  }
  const persistentRejectedSigs = typeof getRejectedProposalSignatures === 'function' ? getRejectedProposalSignatures(actor.id, settings.totalDays) : new Set<string>();
  const unrejectedCandidates = candidates.filter(c => {
    const sig = typeof getDecisionSignature === 'function' ? getDecisionSignature(c) : ((c as any).signature || (c as any).id || JSON.stringify(c));
    return !persistentRejectedSigs.has(sig);
  });
  const sameType = unrejectedCandidates.filter(c => c.type === mappedType);
  const targetMatches = (c: ScoredTeamAiDecision): boolean => {
    if (!step.targetId) return true;
    if (step.targetKind === 'region') return c.data?.region === step.targetId;
    if (step.targetKind === 'resource') return (c.data?.purchases?.[0]?.resource === step.targetId) || c.data?.resource === step.targetId;
    if (step.targetKind === 'challenge') return c.data?.challenge?.name === step.targetId;
    if (step.targetKind === 'contract') return c.data?.contractId === step.targetId || c.data?.contract?.id === step.targetId;
    if (step.targetKind === 'expedition') return c.data?.expeditionId === step.targetId || c.data?.expedition?.id === step.targetId;
    if (step.targetKind === 'project') return c.data?.projectId === step.targetId || c.data?.project?.id === step.targetId;
    if (step.targetKind === 'crisis') return c.data?.crisisId === step.targetId || c.data?.crisis?.id === step.targetId;
    if (step.targetKind === 'relic') return c.data?.relicId === step.targetId || c.data?.relic?.id === step.targetId;
    return true;
  };
  const matched = mode === 'strict'
    ? sameType.find(targetMatches)
    : (sameType.find(targetMatches) || sameType[0]);
  if (!matched) return null;

  let finalDecision = matched;
  if (step.wagerRule && mappedType === 'challenge') {
    const spendable = getActorSpendableCash(actor, settings.teamCashVaultEnabled);
    const rule = step.wagerRule;
    const rawAmount = rule.mode === 'fixed' ? (rule.fixedAmount ?? spendable)
      : rule.mode === 'percentage_of_cash' ? spendable * (rule.percentage ?? 0)
      : rule.mode === 'target_profit' ? (matched.plan?.expectedValue ?? spendable)
      : (matched.data?.wager ?? spendable);
    // Bugfix (post-F5 review): applying Math.max(minWager, ...) last let a misconfigured
    // minWager > maxWager (or minWager > spendable) override both the rule's own maximum and the
    // actor's actual spendable cash. spendable is a hard ceiling and must win regardless of rule
    // configuration — clamp to the rule's [min,max] band first, then cap by spendable last.
    const withinRuleBand = Math.max(rule.minWager ?? MINIMUM_WAGER, Math.min(rule.maxWager ?? spendable, rawAmount));
    const clamped = Math.min(withinRuleBand, spendable);
    finalDecision = { ...matched, data: { ...matched.data, wager: clamped } };
  }
  if (step.spendingRule) {
    const spendable = getActorSpendableCash(actor, settings.teamCashVaultEnabled);
    if (!step.spendingRule.allowRecoverySpending && actor.inEconomicRecovery) return null;
    const actionCost = finalDecision.data?.cost ?? finalDecision.data?.purchases?.[0]?.cost ?? finalDecision.data?.amount ?? finalDecision.data?.travelCost ?? finalDecision.data?.investmentAmount ?? finalDecision.data?.wager;
    if (typeof actionCost === 'number') {
      const pctRatio = (step.spendingRule.costCapPercentage !== undefined)
        ? (step.spendingRule.costCapPercentage > 1 ? step.spendingRule.costCapPercentage / 100 : step.spendingRule.costCapPercentage)
        : undefined;
      const pctCap = pctRatio !== undefined ? spendable * pctRatio : Infinity;
      const overallCap = Math.min(
        step.spendingRule.costCapAbsolute ?? Infinity,
        pctCap,
        spendable
      );
      if (actionCost > overallCap) return null;

      if (step.actionCategory === 'travel' && step.spendingRule.maxTravelCost !== undefined && actionCost > step.spendingRule.maxTravelCost) {
        return null;
      }
      if ((step.actionCategory === 'buy_equipment' || step.actionCategory === 'buy_market') && step.spendingRule.maxEquipmentCost !== undefined && actionCost > step.spendingRule.maxEquipmentCost) {
        return null;
      }
      if ((step.actionCategory === 'invest' || step.actionCategory === 'region_deposit') && step.spendingRule.maxInvestmentCost !== undefined && actionCost > step.spendingRule.maxInvestmentCost) {
        return null;
      }
    }
  }
  return finalDecision;
};

// V6.9 Phase F5 (GD4): 10 named, non-player-authored sequence templates, mirroring
// SETTINGS_PRESETS's id-keyed-map-plus-instantiate-function shape. Never self-assigning —
// instantiateSequenceTemplate below always produces an inactive, unassigned TeammateSequence
// the player can then review/edit/activate like any player-authored one.
type SequenceTemplateStep = Omit<SequenceStep, 'id' | 'status' | 'stepRepeatCount'>;
const templateStep = (overrides: Partial<SequenceTemplateStep> & Pick<SequenceTemplateStep, 'actionCategory'>): SequenceTemplateStep => ({
  order: 0,
  priorityRank: 0,
  conditionGroup: null,
  fallbackBehavior: 'use_fallback_action',
  ...overrides
});
export interface SequenceTemplateDefinition {
  label: string;
  description: string;
  mode: SequenceMode;
  steps: SequenceTemplateStep[];
  repeatRule: SequenceRepeatRule;
}
export const SEQUENCE_TEMPLATES: Record<string, SequenceTemplateDefinition> = {
  cash_builder: {
    label: 'Cash Builder',
    description: 'Sells surplus resources, then buys cheap market goods to resell later. Adaptive mode, repeats.',
    mode: 'adaptive',
    steps: [templateStep({ order: 0, actionCategory: 'sell' }), templateStep({ order: 1, actionCategory: 'buy_market' })],
    repeatRule: { enabled: true, scope: 'full_sequence', until: 'fixed_count', fixedCount: 10, maxRepeats: 10 }
  },
  challenge_specialist: {
    label: 'Challenge Specialist',
    description: 'Takes challenges aggressively, wagering a fifth of spendable cash each time. Priority mode.',
    mode: 'priority',
    steps: [templateStep({ order: 0, priorityRank: 10, actionCategory: 'challenge', wagerRule: { mode: 'percentage_of_cash', percentage: 0.2 }, fallbackBehavior: 'retry_next_action' })],
    repeatRule: { enabled: true, scope: 'full_sequence', until: 'fixed_count', fixedCount: 20, maxRepeats: 20 }
  },
  safe_challenge_grinder: {
    label: 'Safe Challenge Grinder',
    description: 'Takes challenges with a small, fixed, tightly bounded wager. Adaptive mode, repeats.',
    mode: 'adaptive',
    steps: [templateStep({ order: 0, actionCategory: 'challenge', wagerRule: { mode: 'fixed', fixedAmount: 50, minWager: 20, maxWager: 100 } })],
    repeatRule: { enabled: true, scope: 'full_sequence', until: 'fixed_count', fixedCount: 20, maxRepeats: 20 }
  },
  resource_collector: {
    label: 'Resource Collector',
    description: 'Buys market resources, then crafts with them. Adaptive mode, repeats.',
    mode: 'adaptive',
    steps: [templateStep({ order: 0, actionCategory: 'buy_market' }), templateStep({ order: 1, actionCategory: 'craft' })],
    repeatRule: { enabled: true, scope: 'full_sequence', until: 'fixed_count', fixedCount: 10, maxRepeats: 10 }
  },
  crafting_chain: {
    label: 'Crafting Chain',
    description: 'Buys ingredients, crafts, then sells the result, strictly in order. Repeats.',
    mode: 'strict',
    steps: [templateStep({ order: 0, actionCategory: 'buy_market' }), templateStep({ order: 1, actionCategory: 'craft' }), templateStep({ order: 2, actionCategory: 'sell' })],
    repeatRule: { enabled: true, scope: 'full_sequence', until: 'fixed_count', fixedCount: 10, maxRepeats: 10 }
  },
  regional_controller: {
    label: 'Regional Controller',
    description: 'Travels toward contested regions and deposits to secure control. Priority mode.',
    mode: 'priority',
    steps: [templateStep({ order: 0, priorityRank: 10, actionCategory: 'travel' }), templateStep({ order: 1, priorityRank: 5, actionCategory: 'region_deposit' })],
    repeatRule: { enabled: true, scope: 'full_sequence', until: 'fixed_count', fixedCount: 15, maxRepeats: 15 }
  },
  investment_builder: {
    label: 'Investment Builder',
    description: 'Invests a bounded share of spendable cash repeatedly. Adaptive mode.',
    mode: 'adaptive',
    steps: [templateStep({ order: 0, actionCategory: 'invest', spendingRule: { costCapPercentage: 0.3, allowRecoverySpending: false } })],
    repeatRule: { enabled: true, scope: 'full_sequence', until: 'fixed_count', fixedCount: 15, maxRepeats: 15 }
  },
  team_support: {
    label: 'Team Support',
    description: 'Sends cash support to the teammate within a bounded share of spendable cash. Adaptive mode.',
    mode: 'adaptive',
    steps: [templateStep({ order: 0, actionCategory: 'support', supportKind: 'give_cash', spendingRule: { costCapPercentage: 0.15, allowRecoverySpending: false } })],
    repeatRule: { enabled: true, scope: 'full_sequence', until: 'fixed_count', fixedCount: 10, maxRepeats: 10 }
  },
  conservative_recovery: {
    label: 'Conservative Recovery',
    description: 'Sells inventory, then takes a small, tightly-capped challenge wager to rebuild cash. Strict order, repeats.',
    mode: 'strict',
    steps: [templateStep({ order: 0, actionCategory: 'sell' }), templateStep({ order: 1, actionCategory: 'challenge', wagerRule: { mode: 'percentage_of_cash', percentage: 0.05, minWager: 10 } })],
    repeatRule: { enabled: true, scope: 'full_sequence', until: 'fixed_count', fixedCount: 20, maxRepeats: 20 }
  },
  endgame_push: {
    label: 'Endgame Push',
    description: 'Cashes out controlled regions, sells remaining inventory, then wagers aggressively on challenges. Priority mode.',
    mode: 'priority',
    steps: [
      templateStep({ order: 0, priorityRank: 10, actionCategory: 'cashout_region' }),
      templateStep({ order: 1, priorityRank: 8, actionCategory: 'sell' }),
      templateStep({ order: 2, priorityRank: 5, actionCategory: 'challenge', wagerRule: { mode: 'percentage_of_cash', percentage: 0.4 } })
    ],
    repeatRule: { enabled: true, scope: 'full_sequence', until: 'fixed_count', fixedCount: 20, maxRepeats: 20 }
  }
};

export const instantiateSequenceTemplate = (templateId: string): TeammateSequence | null => {
  const template = SEQUENCE_TEMPLATES[templateId];
  if (!template) return null;
  return {
    id: nextBranchId(globalDeterministicCounters, 'seq'),
    name: template.label,
    mode: template.mode,
    scope: 'one_actor',
    assignedActorId: null,
    active: false,
    createdByPlayer: false,
    steps: template.steps.map(s => ({
      ...s,
      id: nextBranchId(globalDeterministicCounters, 'seqstep'),
      status: 'pending' as const,
      stepRepeatCount: 0
    })),
    repeatRule: { ...template.repeatRule },
    interrupts: [],
    activeStepId: null,
    sequenceRepeatCount: 0,
    createdDay: 0
  };
};

// V6.9 Phase F5 (GD7): pre-activation validation — block-on-errors/warn-on-warnings. Pure, no
// hooks needed. Errors block activation outright (surfaced inline, the ACTIVATE control stays
// disabled); warnings never block, only inform the player before they choose to activate anyway.
export const validateSequenceForActivation = (sequence: TeammateSequence): { errors: string[]; warnings: string[] } => {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (sequence.steps.length === 0) {
    errors.push('Sequence has no steps.');
    return { errors, warnings };
  }
  const stepIds = new Set(sequence.steps.map(s => s.id));
  sequence.steps.forEach(step => {
    if (step.fallbackBehavior === 'jump_to_step' && (!step.fallbackJumpToStepId || !stepIds.has(step.fallbackJumpToStepId))) {
      errors.push(`A step's jump-to-step fallback points to a step that no longer exists.`);
    }
    if (step.wagerRule?.minWager !== undefined && step.wagerRule?.maxWager !== undefined && step.wagerRule.minWager > step.wagerRule.maxWager) {
      errors.push(`A step's wager rule has a minimum wager greater than its maximum.`);
    }
    if (sequence.mode === 'strict' && !step.targetId && step.actionCategory !== 'wait' && step.actionCategory !== 'end_turn') {
      warnings.push(`A Strict-mode step has no target configured — it will only match a candidate with no specific target.`);
    }
  });
  sequence.interrupts.forEach(interrupt => {
    if (interrupt.action === 'jump_to_step' && (!interrupt.jumpToStepId || !stepIds.has(interrupt.jumpToStepId))) {
      errors.push(`An interrupt's jump-to-step action points to a step that no longer exists.`);
    }
  });
  if (sequence.repeatRule.enabled && sequence.repeatRule.scope === 'step_range') {
    if (!sequence.repeatRule.stepRangeStartId || !stepIds.has(sequence.repeatRule.stepRangeStartId)) {
      errors.push('The repeat rule\'s step-range start references a step that doesn\'t exist.');
    }
    if (!sequence.repeatRule.stepRangeEndId || !stepIds.has(sequence.repeatRule.stepRangeEndId)) {
      errors.push('The repeat rule\'s step-range end references a step that doesn\'t exist.');
    }
  }
  if (sequence.mode === 'priority') {
    const ranks = sequence.steps.map(s => s.priorityRank);
    if (new Set(ranks).size !== ranks.length) {
      warnings.push('Two or more steps share the same priority rank — ties are broken by list order, not explicitly.');
    }
  }
  const checkGroupForDanglingStepRefs = (group: RequirementGroup | null | undefined) => {
    if (!group) return;
    const walk = (node: ActionRequirement | RequirementGroup) => {
      if (Array.isArray((node as RequirementGroup).items)) {
        (node as RequirementGroup).items.forEach(walk);
        return;
      }
      const req = node as ActionRequirement;
      if (req.kind === 'prior_step_success_required' && req.scope.kind === 'one_step' && req.scope.stepId && !stepIds.has(req.scope.stepId)) {
        warnings.push('A condition references a step id that no longer exists — it will auto-pass rather than gate anything.');
      }
    };
    walk(group);
  };
  sequence.interrupts.forEach(i => checkGroupForDanglingStepRefs(i.triggerConditionGroup));
  return { errors, warnings };
};

// AUTO MODE: ADAPTIVE MATCH MANAGER (CORE DATA TYPES & CREATOR FUNCTIONS)

export type AutoModeIntensity =
  | 'gentle'
  | 'balanced'
  | 'responsive'
  | 'director'
  | 'subtle'
  | 'standard'
  | 'aggressive'
  | 'dynamic';

export type AutoModePermission =
  | 'locked'
  | 'observe'
  | 'recommend'
  | 'assist_only'
  | 'challenge_only'
  | 'full_adaptive'
  | 'disabled'
  | 'recommend_only'
  | 'auto_apply_non_intrusive'
  | 'full_auto'
  | 'proposal_only'
  | 'emergency_only'
  | 'read_only'
  | 'simulation_only';

export type AutonomyLevel =
  | 'off'
  | 'observe'
  | 'recommend'
  | 'assist'
  | 'supervised_auto'
  | 'full_auto';

export type AutoModePrimaryGoalId =
  | 'balanced_strategy'
  | 'maximize_wealth'
  | 'regional_control'
  | 'complete_challenges'
  | 'infrastructure_growth'
  | 'expeditions'
  | 'aggressive_competition'
  | 'economic_recovery'
  | 'fastest_path_to_victory'
  | 'custom';

export interface AutoModeGoalDefinition {
  id: AutoModePrimaryGoalId;
  label: string;
  description: string;
  icon: string;
  categoryWeights?: Record<string, number>;
  apPriorityOrder?: string[];
  minCashFloor?: number;
  utilityBonus?: number;
}

export const AUTO_MODE_PRIMARY_GOALS: Record<AutoModePrimaryGoalId, AutoModeGoalDefinition> = {
  balanced_strategy: {
    id: 'balanced_strategy',
    label: 'Balanced Strategy',
    description: 'Equally balances income, growth, regional presence, and safety.',
    icon: '⚖️',
    categoryWeights: { economy: 1.0, expansion: 1.0, challenge: 1.0, defense: 1.0 },
    apPriorityOrder: ['complete_challenge', 'invest', 'region_deposit', 'buy_equipment', 'travel'],
    minCashFloor: 500,
    utilityBonus: 20
  },
  maximize_wealth: {
    id: 'maximize_wealth',
    label: 'Maximize Wealth',
    description: 'Prioritizes net worth accumulation, cash reserves, and yield.',
    icon: '💰',
    categoryWeights: { economy: 1.5, expansion: 0.8, challenge: 0.9, defense: 0.8 },
    apPriorityOrder: ['invest', 'sell', 'buy_market', 'buy_equipment', 'give_cash'],
    minCashFloor: 650,
    utilityBonus: 30
  },
  regional_control: {
    id: 'regional_control',
    label: 'Regional Control',
    description: 'Focuses on regional dominance, reputation, and territory claims.',
    icon: '🏛️',
    categoryWeights: { expansion: 1.5, economy: 0.9, challenge: 0.8, defense: 1.0 },
    apPriorityOrder: ['travel', 'region_deposit', 'claim_region', 'build_infrastructure'],
    minCashFloor: 500,
    utilityBonus: 30
  },
  complete_challenges: {
    id: 'complete_challenges',
    label: 'Complete Challenges',
    description: 'Rushes challenge completions and contract rewards.',
    icon: '🎯',
    categoryWeights: { challenge: 1.6, economy: 1.0, expansion: 0.7, defense: 0.7 },
    apPriorityOrder: ['complete_challenge', 'claim_contract', 'craft', 'turn_in_challenge'],
    minCashFloor: 500,
    utilityBonus: 30
  },
  infrastructure_growth: {
    id: 'infrastructure_growth',
    label: 'Infrastructure Growth',
    description: 'Invests heavily in long-term infrastructure and expansion.',
    icon: '🏗️',
    categoryWeights: { expansion: 1.4, economy: 1.2, challenge: 0.7, defense: 0.8 },
    apPriorityOrder: ['build_infrastructure', 'upgrade_tile', 'invest', 'buy_equipment'],
    minCashFloor: 550,
    utilityBonus: 30
  },
  expeditions: {
    id: 'expeditions',
    label: 'Expeditions & Relics',
    description: 'Prioritizes offshore expedition transit and relic acquisition.',
    icon: '⛵',
    categoryWeights: { expedition: 1.6, economy: 0.8, expansion: 0.8, defense: 0.8 },
    apPriorityOrder: ['start_expedition', 'advance_expedition', 'expedition_transit', 'acquire_relic', 'travel'],
    minCashFloor: 600,
    utilityBonus: 30
  },
  aggressive_competition: {
    id: 'aggressive_competition',
    label: 'Aggressive Competition',
    description: 'Focuses on pressuring rivals, sabotage, and disruption.',
    icon: '⚔️',
    categoryWeights: { defense: 1.5, expansion: 1.1, economy: 0.8, challenge: 0.7 },
    apPriorityOrder: ['sabotage', 'disrupt_rival', 'challenge_rival', 'compete_market'],
    minCashFloor: 500,
    utilityBonus: 30
  },
  economic_recovery: {
    id: 'economic_recovery',
    label: 'Economic Recovery',
    description: 'Defensive mode focusing on debt repayment and cash floors.',
    icon: '📈',
    categoryWeights: { recovery: 1.8, economy: 1.3, expansion: 0.4, challenge: 0.5 },
    apPriorityOrder: ['pay_debt', 'sell', 'emergency_cash', 'save_cash'],
    minCashFloor: 850,
    utilityBonus: 30
  },
  fastest_path_to_victory: {
    id: 'fastest_path_to_victory',
    label: 'Fastest Path to Victory',
    description: 'Optimizes direct progress toward active match win conditions.',
    icon: '🚀',
    categoryWeights: { challenge: 1.5, expansion: 1.3, economy: 1.2, defense: 0.9 },
    apPriorityOrder: ['score_victory', 'complete_challenge', 'claim_region', 'acquire_relic', 'invest'],
    minCashFloor: 500,
    utilityBonus: 35
  },
  custom: {
    id: 'custom',
    label: 'Custom Goal',
    description: 'Custom player-configured priority weights and constraints.',
    icon: '⚙️',
    categoryWeights: { economy: 1.0, expansion: 1.0, challenge: 1.0, defense: 1.0 },
    apPriorityOrder: ['complete_challenge', 'invest', 'travel', 'region_deposit'],
    minCashFloor: 500,
    utilityBonus: 20
  }
};

export interface AutoModePlanStep {
  stepId: string;
  sequenceOrder: number;
  title: string;
  category: string;
  actionType: string;
  payload?: any;
  targetId?: string | number;
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'blocked';
  apCost: number;
  estimatedCost?: number;
  estimatedCashCost?: number;
  prerequisites?: string[];
  targetTurnOffset: number;
  expectedImpact?: string;
  outcomeMetrics?: {
    expectedNetWorthChange?: number;
    expectedApRemaining?: number;
    expectedCashRemaining?: number;
    [key: string]: any;
  };
  guardianValidation?: {
    approved: boolean;
    riskScore: number;
    riskReason?: string;
  };
}

export interface AutoModePlan {
  planId: string;
  primaryGoal: AutoModePrimaryGoalId;
  goalLabel?: string;
  generatedTurn: number;
  horizonTurns: number;
  status: 'active' | 'replanning' | 'completed' | 'failed' | 'invalidated';
  steps: AutoModePlanStep[];
  currentStepIndex: number;
  totalSteps: number;
  totalApCost: number;
  totalCashCost: number;
  estimatedNetWorthDelta: number;
  cashReserveFloor: number;
  guardianApprovalState?: {
    approved: boolean;
    riskScore: number;
    warnings: string[];
  };
  rationale: string;
  confidenceScore?: number;
  invalidatedReason?: string;
  lastEvaluationTurn?: number;
}

export interface GenerateAutoModePlanOptions {
  primaryGoal?: AutoModePrimaryGoalId;
  horizonTurns?: number;
  customGoalWeights?: Record<string, number>;
  cashReserveFloor?: number;
  forcedTurn?: number;
}

/**
 * 6-Phase Pipeline Multi-Step Plan Generator
 */
export function generateAutoModePlan(
  gameState: any,
  actorId?: string | number,
  options?: GenerateAutoModePlanOptions
): AutoModePlan {
  // Phase 1: State Diagnosis
  const players = gameState?.players || gameState?.actorProfiles || [];
  const actor = (actorId !== undefined && players.length > 0)
    ? (players.find((p: any) => String(p.id) === String(actorId)) || players[0])
    : (players[0] || { id: actorId || 'player_1', name: 'Player 1', cash: 1000, ap: 4, netWorth: 1000 });

  const currentTurn = options?.forcedTurn ?? gameState?.currentTurn ?? gameState?.turn ?? 1;
  const primaryGoalId = options?.primaryGoal || (gameState?.gameSettings?.autoModeSettings as any)?.primaryGoal || 'balanced_strategy';
  const goalDef = AUTO_MODE_PRIMARY_GOALS[primaryGoalId as AutoModePrimaryGoalId] || AUTO_MODE_PRIMARY_GOALS.balanced_strategy;

  const cashReserveFloor = options?.cashReserveFloor ?? goalDef.minCashFloor ?? 500;
  const horizonTurns = Math.min(3, Math.max(1, options?.horizonTurns ?? 2));

  const actorCash = typeof actor.cash === 'number' ? actor.cash : 1000;
  const actorAp = typeof actor.ap === 'number' ? actor.ap : (typeof actor.actionPoints === 'number' ? actor.actionPoints : 4);

  // Phase 2: Candidate Action Graphing & Multi-Turn AP/Cash Allocation (Phase 3)
  const steps: AutoModePlanStep[] = [];
  let remainingCash = actorCash;
  let remainingAp = actorAp;

  // Candidate generation template based on primaryGoalId
  if (primaryGoalId === 'economic_recovery' || actorCash < cashReserveFloor + 150) {
    steps.push({
      stepId: 'step_1',
      sequenceOrder: 1,
      title: 'Repay Outstanding Loans',
      category: 'recovery',
      actionType: 'pay_debt',
      status: 'pending',
      apCost: 1,
      estimatedCost: 100,
      estimatedCashCost: 100,
      targetTurnOffset: 0,
      expectedImpact: 'Reduces interest penalty and restores credit rating',
      outcomeMetrics: { expectedNetWorthChange: 50, expectedApRemaining: remainingAp - 1, expectedCashRemaining: remainingCash - 100 }
    });
    steps.push({
      stepId: 'step_2',
      sequenceOrder: 2,
      title: 'Consolidate Cash Reserves',
      category: 'economy',
      actionType: 'save_cash',
      prerequisites: ['step_1'],
      status: 'pending',
      apCost: 1,
      estimatedCost: 0,
      estimatedCashCost: 0,
      targetTurnOffset: 0,
      expectedImpact: 'Rebuilds cash buffer above liquidity floor',
      outcomeMetrics: { expectedNetWorthChange: 100, expectedApRemaining: remainingAp - 2, expectedCashRemaining: remainingCash - 100 }
    });
  } else if (primaryGoalId === 'complete_challenges') {
    steps.push({
      stepId: 'step_1',
      sequenceOrder: 1,
      title: 'Complete Active Challenge',
      category: 'challenge',
      actionType: 'complete_challenge',
      status: 'pending',
      apCost: 1,
      estimatedCost: 50,
      estimatedCashCost: 50,
      targetTurnOffset: 0,
      expectedImpact: 'Earns challenge victory points and bonus payout',
      outcomeMetrics: { expectedNetWorthChange: 250, expectedApRemaining: remainingAp - 1, expectedCashRemaining: remainingCash - 50 }
    });
    steps.push({
      stepId: 'step_2',
      sequenceOrder: 2,
      title: 'Claim Regional Contract Reward',
      category: 'challenge',
      actionType: 'claim_contract',
      prerequisites: ['step_1'],
      status: 'pending',
      apCost: 1,
      estimatedCost: 0,
      estimatedCashCost: 0,
      targetTurnOffset: 0,
      expectedImpact: 'Collects contract completion yield',
      outcomeMetrics: { expectedNetWorthChange: 150, expectedApRemaining: remainingAp - 2, expectedCashRemaining: remainingCash - 50 }
    });
    if (horizonTurns >= 2) {
      steps.push({
        stepId: 'step_3',
        sequenceOrder: 3,
        title: 'Turn In Secondary Challenge',
        category: 'challenge',
        actionType: 'turn_in_challenge',
        prerequisites: ['step_2'],
        status: 'pending',
        apCost: 1,
        estimatedCost: 0,
        estimatedCashCost: 0,
        targetTurnOffset: 1,
        expectedImpact: 'Unlocks next tier challenge contracts',
        outcomeMetrics: { expectedNetWorthChange: 200, expectedApRemaining: 3, expectedCashRemaining: remainingCash - 50 }
      });
    }
  } else if (primaryGoalId === 'regional_control') {
    steps.push({
      stepId: 'step_1',
      sequenceOrder: 1,
      title: 'Travel to Target Hub',
      category: 'expansion',
      actionType: 'travel',
      status: 'pending',
      apCost: 1,
      estimatedCost: 100,
      estimatedCashCost: 100,
      targetTurnOffset: 0,
      expectedImpact: 'Positions actor in key growth region',
      outcomeMetrics: { expectedNetWorthChange: 0, expectedApRemaining: remainingAp - 1, expectedCashRemaining: remainingCash - 100 }
    });
    steps.push({
      stepId: 'step_2',
      sequenceOrder: 2,
      title: 'Deposit Regional Presence',
      category: 'expansion',
      actionType: 'region_deposit',
      prerequisites: ['step_1'],
      status: 'pending',
      apCost: 1,
      estimatedCost: 150,
      estimatedCashCost: 150,
      targetTurnOffset: 0,
      expectedImpact: 'Establishes regional dominance footprint',
      outcomeMetrics: { expectedNetWorthChange: 150, expectedApRemaining: remainingAp - 2, expectedCashRemaining: remainingCash - 250 }
    });
    if (horizonTurns >= 2) {
      steps.push({
        stepId: 'step_3',
        sequenceOrder: 3,
        title: 'Claim Territory License',
        category: 'expansion',
        actionType: 'claim_region',
        prerequisites: ['step_2'],
        status: 'pending',
        apCost: 1,
        estimatedCost: 200,
        estimatedCashCost: 200,
        targetTurnOffset: 1,
        expectedImpact: 'Secures exclusive regional revenue multiplier',
        outcomeMetrics: { expectedNetWorthChange: 300, expectedApRemaining: 3, expectedCashRemaining: remainingCash - 450 }
      });
    }
  } else if (primaryGoalId === 'infrastructure_growth') {
    steps.push({
      stepId: 'step_1',
      sequenceOrder: 1,
      title: 'Build Long-Term Infrastructure',
      category: 'expansion',
      actionType: 'build_infrastructure',
      status: 'pending',
      apCost: 2,
      estimatedCost: 250,
      estimatedCashCost: 250,
      targetTurnOffset: 0,
      expectedImpact: 'Constructs permanent regional facility',
      outcomeMetrics: { expectedNetWorthChange: 300, expectedApRemaining: remainingAp - 2, expectedCashRemaining: remainingCash - 250 }
    });
    steps.push({
      stepId: 'step_2',
      sequenceOrder: 2,
      title: 'Upgrade Infrastructure Tile',
      category: 'expansion',
      actionType: 'upgrade_tile',
      prerequisites: ['step_1'],
      status: 'pending',
      apCost: 1,
      estimatedCost: 150,
      estimatedCashCost: 150,
      targetTurnOffset: 1,
      expectedImpact: 'Increases per-turn yield by +25%',
      outcomeMetrics: { expectedNetWorthChange: 200, expectedApRemaining: 3, expectedCashRemaining: remainingCash - 400 }
    });
  } else if (primaryGoalId === 'expeditions') {
    steps.push({
      stepId: 'step_1',
      sequenceOrder: 1,
      title: 'Launch Offshore Expedition',
      category: 'expedition',
      actionType: 'start_expedition',
      status: 'pending',
      apCost: 1,
      estimatedCost: 200,
      estimatedCashCost: 200,
      targetTurnOffset: 0,
      expectedImpact: 'Initiates offshore exploration transit',
      outcomeMetrics: { expectedNetWorthChange: 100, expectedApRemaining: remainingAp - 1, expectedCashRemaining: remainingCash - 200 }
    });
    steps.push({
      stepId: 'step_2',
      sequenceOrder: 2,
      title: 'Advance Expedition Transit',
      category: 'expedition',
      actionType: 'advance_expedition',
      prerequisites: ['step_1'],
      status: 'pending',
      apCost: 1,
      estimatedCost: 0,
      estimatedCashCost: 0,
      targetTurnOffset: 0,
      expectedImpact: 'Reaches expedition milestone destination',
      outcomeMetrics: { expectedNetWorthChange: 200, expectedApRemaining: remainingAp - 2, expectedCashRemaining: remainingCash - 200 }
    });
    if (horizonTurns >= 2) {
      steps.push({
        stepId: 'step_3',
        sequenceOrder: 3,
        title: 'Acquire Subantarctic Relic',
        category: 'expedition',
        actionType: 'acquire_relic',
        prerequisites: ['step_2'],
        status: 'pending',
        apCost: 1,
        estimatedCost: 100,
        estimatedCashCost: 100,
        targetTurnOffset: 1,
        expectedImpact: 'Secures high-value relic artifact',
        outcomeMetrics: { expectedNetWorthChange: 400, expectedApRemaining: 3, expectedCashRemaining: remainingCash - 300 }
      });
    }
  } else if (primaryGoalId === 'maximize_wealth') {
    steps.push({
      stepId: 'step_1',
      sequenceOrder: 1,
      title: 'Invest in High-Yield Asset',
      category: 'economy',
      actionType: 'invest',
      status: 'pending',
      apCost: 1,
      estimatedCost: 200,
      estimatedCashCost: 200,
      targetTurnOffset: 0,
      expectedImpact: 'Increases net worth and passive dividend yield',
      outcomeMetrics: { expectedNetWorthChange: 350, expectedApRemaining: remainingAp - 1, expectedCashRemaining: remainingCash - 200 }
    });
    steps.push({
      stepId: 'step_2',
      sequenceOrder: 2,
      title: 'Acquire Capital Equipment',
      category: 'economy',
      actionType: 'buy_equipment',
      status: 'pending',
      apCost: 1,
      estimatedCost: 150,
      estimatedCashCost: 150,
      targetTurnOffset: 0,
      expectedImpact: 'Improves per-action efficiency bonus',
      outcomeMetrics: { expectedNetWorthChange: 200, expectedApRemaining: remainingAp - 2, expectedCashRemaining: remainingCash - 350 }
    });
    if (horizonTurns >= 2) {
      steps.push({
        stepId: 'step_3',
        sequenceOrder: 3,
        title: 'Purchase Market Commodities',
        category: 'economy',
        actionType: 'buy_market',
        prerequisites: ['step_2'],
        status: 'pending',
        apCost: 1,
        estimatedCost: 100,
        estimatedCashCost: 100,
        targetTurnOffset: 1,
        expectedImpact: 'Accumulates resalable market inventory',
        outcomeMetrics: { expectedNetWorthChange: 150, expectedApRemaining: 3, expectedCashRemaining: remainingCash - 450 }
      });
    }
  } else if (primaryGoalId === 'aggressive_competition') {
    steps.push({
      stepId: 'step_1',
      sequenceOrder: 1,
      title: 'Disrupt Rival Expansion',
      category: 'defense',
      actionType: 'disrupt_rival',
      status: 'pending',
      apCost: 1,
      estimatedCost: 100,
      estimatedCashCost: 100,
      targetTurnOffset: 0,
      expectedImpact: 'Slows down rival lead development',
      outcomeMetrics: { expectedNetWorthChange: 0, expectedApRemaining: remainingAp - 1, expectedCashRemaining: remainingCash - 100 }
    });
    steps.push({
      stepId: 'step_2',
      sequenceOrder: 2,
      title: 'Execute Tactical Sabotage',
      category: 'defense',
      actionType: 'sabotage',
      prerequisites: ['step_1'],
      status: 'pending',
      apCost: 1,
      estimatedCost: 150,
      estimatedCashCost: 150,
      targetTurnOffset: 0,
      expectedImpact: 'Imposes AP penalty on leading competitor',
      outcomeMetrics: { expectedNetWorthChange: 50, expectedApRemaining: remainingAp - 2, expectedCashRemaining: remainingCash - 250 }
    });
  } else if (primaryGoalId === 'fastest_path_to_victory') {
    steps.push({
      stepId: 'step_1',
      sequenceOrder: 1,
      title: 'Score Match Victory Progress',
      category: 'challenge',
      actionType: 'score_victory',
      status: 'pending',
      apCost: 1,
      estimatedCost: 100,
      estimatedCashCost: 100,
      targetTurnOffset: 0,
      expectedImpact: 'Advances directly toward active win condition',
      outcomeMetrics: { expectedNetWorthChange: 300, expectedApRemaining: remainingAp - 1, expectedCashRemaining: remainingCash - 100 }
    });
    steps.push({
      stepId: 'step_2',
      sequenceOrder: 2,
      title: 'Rush Milestone Challenge',
      category: 'challenge',
      actionType: 'complete_challenge',
      prerequisites: ['step_1'],
      status: 'pending',
      apCost: 1,
      estimatedCost: 50,
      estimatedCashCost: 50,
      targetTurnOffset: 0,
      expectedImpact: 'Triggers victory condition multiplier',
      outcomeMetrics: { expectedNetWorthChange: 200, expectedApRemaining: remainingAp - 2, expectedCashRemaining: remainingCash - 150 }
    });
  } else {
    // Default Balanced Strategy / Custom
    steps.push({
      stepId: 'step_1',
      sequenceOrder: 1,
      title: 'Invest in Core Operations',
      category: 'economy',
      actionType: 'invest',
      status: 'pending',
      apCost: 1,
      estimatedCost: 100,
      estimatedCashCost: 100,
      targetTurnOffset: 0,
      expectedImpact: 'Establishes baseline income growth',
      outcomeMetrics: { expectedNetWorthChange: 150, expectedApRemaining: remainingAp - 1, expectedCashRemaining: remainingCash - 100 }
    });
    steps.push({
      stepId: 'step_2',
      sequenceOrder: 2,
      title: 'Expand Regional Presence',
      category: 'expansion',
      actionType: 'region_deposit',
      prerequisites: ['step_1'],
      status: 'pending',
      apCost: 1,
      estimatedCost: 100,
      estimatedCashCost: 100,
      targetTurnOffset: 0,
      expectedImpact: 'Secures territory presence bonus',
      outcomeMetrics: { expectedNetWorthChange: 150, expectedApRemaining: remainingAp - 2, expectedCashRemaining: remainingCash - 200 }
    });
    if (horizonTurns >= 2) {
      steps.push({
        stepId: 'step_3',
        sequenceOrder: 3,
        title: 'Complete Available Challenge',
        category: 'challenge',
        actionType: 'complete_challenge',
        prerequisites: ['step_2'],
        status: 'pending',
        apCost: 1,
        estimatedCost: 50,
        estimatedCashCost: 50,
        targetTurnOffset: 1,
        expectedImpact: 'Fulfills challenge reward condition',
        outcomeMetrics: { expectedNetWorthChange: 200, expectedApRemaining: 3, expectedCashRemaining: remainingCash - 250 }
      });
    }
  }

  // Calculate plan totals
  const totalApCost = steps.reduce((sum, s) => sum + s.apCost, 0);
  const totalCashCost = steps.reduce((sum, s) => sum + (s.estimatedCashCost || s.estimatedCost || 0), 0);
  const estimatedNetWorthDelta = steps.reduce((sum, s) => sum + (s.outcomeMetrics?.expectedNetWorthChange || 0), 0);

  // Phase 4: Guardian Risk Interception
  let riskScore = 10;
  const warnings: string[] = [];

  if (totalCashCost > actorCash * 0.5) {
    riskScore += 25;
    warnings.push('Plan cash expenditure exceeds 50% of available liquid capital');
  }

  if (actorCash - totalCashCost < cashReserveFloor) {
    riskScore += 35;
    warnings.push(`Projected cash reserve ($${actorCash - totalCashCost}) drops below floor ($${cashReserveFloor})`);
  }

  const hasAggressive = steps.some(s => s.category === 'defense' || s.actionType === 'sabotage');
  if (hasAggressive) {
    riskScore += 15;
    warnings.push('Plan includes aggressive rival disruption actions');
  }

  const isApproved = riskScore < 70;
  steps.forEach(s => {
    s.guardianValidation = {
      approved: isApproved,
      riskScore,
      riskReason: warnings.length > 0 ? warnings.join('; ') : undefined
    };
  });

  // Phase 5: Confidence Scoring
  const confidenceScore = Math.max(10, Math.min(99, Math.round(90 - riskScore * 0.3 + (actorCash >= cashReserveFloor + 300 ? 5 : -10))));

  // Phase 6: Telemetry & Live Plan Binding
  const rationale = `Pursuing ${goalDef.label}: Generated ${steps.length}-step plan over ${horizonTurns} turn(s) targeting +$${estimatedNetWorthDelta} net worth delta.`;

  return {
    planId: `plan_${actor.id || 'p1'}_t${currentTurn}_${Date.now()}`,
    primaryGoal: primaryGoalId,
    goalLabel: goalDef.label,
    generatedTurn: currentTurn,
    horizonTurns,
    status: 'active',
    steps,
    currentStepIndex: 0,
    totalSteps: steps.length,
    totalApCost,
    totalCashCost,
    estimatedNetWorthDelta,
    cashReserveFloor,
    guardianApprovalState: {
      approved: isApproved,
      riskScore,
      warnings
    },
    rationale,
    confidenceScore,
    lastEvaluationTurn: currentTurn
  };
}

export interface ResolvedAutonomyAuthority {
  level: AutonomyLevel;
  levelNumeric: 0 | 1 | 2 | 3 | 4 | 5;
  masterEnabled: boolean;

  canMonitor: boolean;
  canRecommend: boolean;
  canQueueProposals: boolean;
  canAutoExecuteRoutine: boolean;
  canAutoExecuteAutonomous: boolean;
  requiresConfirmationForMajor: boolean;

  effectivePermissionMode: AutoModePermission;
  sourceConflictResolved: boolean;
  conflictDetails: string[];
}

export function mapLegacyPermissionToAutonomyLevel(permission: string | undefined | null): AutonomyLevel {
  if (!permission) return 'recommend';
  const p = permission.toLowerCase().trim();
  switch (p) {
    case 'disabled':
    case 'locked':
    case 'off':
    case 'manual':
      return 'off';

    case 'observe':
    case 'read_only':
    case 'simulation_only':
      return 'observe';

    case 'recommend':
    case 'recommend_only':
    case 'proposal_only':
    case 'recommendations':
      return 'recommend';

    case 'assist_only':
    case 'challenge_only':
    case 'assisted':
      return 'assist';

    case 'emergency_only':
    case 'auto_execute_bounded':
    case 'supervised_auto':
    case 'mostly_automatic':
    case 'auto_apply_non_intrusive':
      return 'supervised_auto';

    case 'full_auto':
    case 'full_adaptive':
    case 'auto_execute_full':
      return 'full_auto';

    default:
      return 'recommend';
  }
}

export function mapAutonomyLevelToPermission(level: AutonomyLevel): {
  permissionMode: AutoModePermission;
  automation: AutomationPreference;
  autoModeEnabled: boolean;
} {
  switch (level) {
    case 'off':
      return { permissionMode: 'disabled', automation: 'manual', autoModeEnabled: false };
    case 'observe':
      return { permissionMode: 'observe', automation: 'recommendations', autoModeEnabled: true };
    case 'recommend':
      return { permissionMode: 'recommend_only', automation: 'recommendations', autoModeEnabled: true };
    case 'assist':
      return { permissionMode: 'assist_only', automation: 'assisted', autoModeEnabled: true };
    case 'supervised_auto':
      return { permissionMode: 'auto_apply_non_intrusive', automation: 'mostly_automatic', autoModeEnabled: true };
    case 'full_auto':
      return { permissionMode: 'full_adaptive', automation: 'mostly_automatic', autoModeEnabled: true };
    default:
      return { permissionMode: 'recommend_only', automation: 'recommendations', autoModeEnabled: true };
  }
}

export function resolveEffectiveAutonomyAuthority(
  globalSettingsOrState?: any,
  profile?: SmartSettingsProfile,
  actorId?: string | number,
  teamId?: string
): ResolvedAutonomyAuthority {
  const conflictDetails: string[] = [];
  let sourceConflictResolved = false;

  const gsObj = globalSettingsOrState as any;
  const autoSettings: AutoModeGlobalSettings | undefined =
    gsObj?.autoModeSettings ??
    gsObj?.gameSettings?.autoModeSettings ??
    (gsObj?.autoModeEnabled !== undefined || gsObj?.permissionMode !== undefined ? gsObj : undefined);

  // 1. Master toggle evaluation
  const isMasterEnabled = autoSettings
    ? (autoSettings.autoModeEnabled !== false && autoSettings.enabled !== false)
    : (profile?.autoModeEnabled !== undefined ? profile.autoModeEnabled : profile?.automation !== 'manual');

  // Tier 2: Global Master Toggle OFF -> force 'off'
  if (!isMasterEnabled) {
    return {
      level: 'off',
      levelNumeric: 0,
      masterEnabled: false,
      canMonitor: false,
      canRecommend: false,
      canQueueProposals: false,
      canAutoExecuteRoutine: false,
      canAutoExecuteAutonomous: false,
      requiresConfirmationForMajor: true,
      effectivePermissionMode: 'disabled',
      sourceConflictResolved: false,
      conflictDetails: ['Master Auto Mode toggle is OFF']
    };
  }

  // Raw permissions from sources
  const rawGlobalPerm = autoSettings?.permissionMode ?? autoSettings?.permission;
  const rawProfileAuto = profile?.autoModePermissionMode ?? profile?.automation;

  let globalLevel: AutonomyLevel;
  if (rawGlobalPerm) {
    globalLevel = mapLegacyPermissionToAutonomyLevel(rawGlobalPerm);
  } else if (rawProfileAuto) {
    globalLevel = mapLegacyPermissionToAutonomyLevel(rawProfileAuto);
  } else {
    globalLevel = 'recommend';
  }

  if (rawGlobalPerm && rawProfileAuto) {
    const levelFromGlobal = mapLegacyPermissionToAutonomyLevel(rawGlobalPerm);
    const levelFromProfile = mapLegacyPermissionToAutonomyLevel(rawProfileAuto);
    const isLegacyMatch =
      (rawGlobalPerm === 'full_adaptive' && rawProfileAuto === 'mostly_automatic') ||
      (rawGlobalPerm === 'auto_apply_non_intrusive' && rawProfileAuto === 'mostly_automatic') ||
      (rawGlobalPerm === 'recommend_only' && rawProfileAuto === 'recommendations') ||
      (rawGlobalPerm === 'assist_only' && rawProfileAuto === 'assisted') ||
      (rawGlobalPerm === 'disabled' && rawProfileAuto === 'manual');

    if (levelFromProfile !== levelFromGlobal && !isLegacyMatch) {
      conflictDetails.push(`Global permissionMode (${rawGlobalPerm}) differs from profile automation (${rawProfileAuto})`);
      sourceConflictResolved = true;
    }
  }

  // Tier 3: Policy Overrides (Actor / Team)
  let actorPolicy: ActorAutoModePolicy | undefined;
  let teamPolicy: TeamAutoModePolicy | undefined;

  if (actorId && gsObj) {
    const aid = String(actorId);
    actorPolicy = gsObj.actorsById?.[aid]?.autoModePolicy ??
      autoSettings?.actorPolicies?.[aid] ??
      gsObj.actorPolicies?.[aid];
  }
  if (teamId && gsObj) {
    teamPolicy = gsObj.teamsById?.[teamId]?.autoModePolicy ??
      autoSettings?.teamPolicies?.[teamId] ??
      gsObj.teamPolicies?.[teamId];
  }

  let chosenLevel: AutonomyLevel = globalLevel;

  if (actorPolicy?.overrideGlobalSettings && (actorPolicy.permissionMode || actorPolicy.permission)) {
    chosenLevel = mapLegacyPermissionToAutonomyLevel(actorPolicy.permissionMode || actorPolicy.permission);
  } else if (teamPolicy?.overrideGlobalSettings && (teamPolicy.permissionMode || teamPolicy.permission)) {
    chosenLevel = mapLegacyPermissionToAutonomyLevel(teamPolicy.permissionMode || teamPolicy.permission);
  } else {
    // Tier 4: Strictest Wins Default
    const levels: AutonomyLevel[] = [globalLevel];
    if (teamPolicy?.enabled === false) levels.push('off');
    else if (teamPolicy?.permissionMode || teamPolicy?.permission) {
      levels.push(mapLegacyPermissionToAutonomyLevel(teamPolicy.permissionMode || teamPolicy.permission));
    }

    if (actorPolicy?.enabled === false) levels.push('off');
    else if (actorPolicy?.permissionMode || actorPolicy?.permission) {
      levels.push(mapLegacyPermissionToAutonomyLevel(actorPolicy.permissionMode || actorPolicy.permission));
    }

    const levelRankMap: Record<AutonomyLevel, number> = {
      'off': 0,
      'observe': 1,
      'recommend': 2,
      'assist': 3,
      'supervised_auto': 4,
      'full_auto': 5
    };

    levels.sort((a, b) => levelRankMap[a] - levelRankMap[b]);
    chosenLevel = levels[0];
  }

  // Tier 1: Guardian & Auditor Safeguards
  if (gsObj?.teamAiAuditorSafeModeEnabled) {
    const rankMap: Record<AutonomyLevel, number> = { 'off': 0, 'observe': 1, 'recommend': 2, 'assist': 3, 'supervised_auto': 4, 'full_auto': 5 };
    if (rankMap[chosenLevel] > 2) {
      chosenLevel = 'recommend';
      conflictDetails.push('Auditor Safe Mode active: Autonomy capped at Recommend');
      sourceConflictResolved = true;
    }
  }

  const levelRankMap: Record<AutonomyLevel, 0 | 1 | 2 | 3 | 4 | 5> = {
    'off': 0,
    'observe': 1,
    'recommend': 2,
    'assist': 3,
    'supervised_auto': 4,
    'full_auto': 5
  };

  const levelNumeric = levelRankMap[chosenLevel];
  const mappedPerm = mapAutonomyLevelToPermission(chosenLevel);

  return {
    level: chosenLevel,
    levelNumeric,
    masterEnabled: isMasterEnabled,
    canMonitor: levelNumeric >= 1,
    canRecommend: levelNumeric >= 2,
    canQueueProposals: levelNumeric >= 2,
    canAutoExecuteRoutine: levelNumeric >= 3,
    canAutoExecuteAutonomous: levelNumeric >= 4,
    requiresConfirmationForMajor: levelNumeric < 5,
    effectivePermissionMode: mappedPerm.permissionMode,
    sourceConflictResolved,
    conflictDetails
  };
}


export type AutoModeTransparency =
  | 'minimal'
  | 'standard'
  | 'detailed'
  | 'developer'
  | 'silent'
  | 'ledger_only'
  | 'toast_notifications'
  | 'modal_approvals'
  | 'full_diagnostics';

export type AutoModeEvaluationBoundary =
  | 'actor_turn_completed'
  | 'team_round_completed'
  | 'day_completed'
  | 'major_event_completed'
  | 'manual'
  | 'turn_completed'
  | 'phase_transition'
  | 'manual_trigger'
  | 'director_event';

export interface AutoModeEvaluationContext {
  boundaryType: AutoModeEvaluationBoundary;
  actorId?: string | number;
  teamId?: string | number;
  currentDay?: number;
  currentTurn?: number | string;
  triggerReason?: string;
  options?: Record<string, any>;
  forceEvaluation?: boolean;
}

export type AutoModePerformanceState = 'struggling' |
  'critical_behind'
  | 'far_behind'
  | 'slightly_behind'
  | 'balanced'
  | 'slightly_ahead'
  | 'far_ahead'
  | 'dominant';

export type AutoModeCategory =
  | 'coordination'
  | 'economic'
  | 'progression'
  | 'regional'
  | 'infrastructure'
  | 'expedition'
  | 'equipment'
  | 'risk_management'
  | 'cost_reduction'
  | 'reward_boost'
  | 'dice_favorability'
  | 'income_subsidy'
  | 'tax_relief'
  | 'ai_aggression'
  | 'price_inflation'
  | 'handicap_penalty'
  | 'economy_stimulus'
  | 'opportunity'
  | 'action_boost'
  | 'strategy_shift'
  | 'pricing'
  | 'capacity'
  | 'route_expansion'
  | 'borrowing'
  | 'debt_repayment'
  | 'marketing'
  | 'alliance'
  | 'subsidy'
  | 'dividend'
  | 'research'
  | 'governance'
  | 'emergency';

export type AutoModeCategoryToggles = {
  [key: string]: boolean | undefined;
  economic: boolean;
  progression: boolean;
  regional: boolean;
  infrastructure: boolean;
  expedition: boolean;
  equipment: boolean;
  risk_management: boolean;
  cost_reduction?: boolean;
  reward_boost?: boolean;
  dice_favorability?: boolean;
  income_subsidy?: boolean;
  tax_relief?: boolean;
  ai_aggression?: boolean;
  price_inflation?: boolean;
  handicap_penalty?: boolean;
};

export type AutoModeNumericalLimits = {
  maxChallengeSuccessBonus?: number;
  maxTravelDiscount?: number;
  maxResourceYieldBonus?: number;
  maxContractRewardBonus?: number;
  maxTemporaryCashGrant?: number;
  maxActionPointGrant?: number;
  maxDurationTurns?: number;
  // Compatibility fields (all percentage values represent internal decimal scale, e.g. 0.35 = 35%)
  maxStatModifierPct: number;
  maxResourceMultiplier: number;
  maxCostReductionPct: number;
  maxRewardBoostPct?: number;
  maxIncomeSubsidyPct?: number;
  maxTaxReliefPct?: number;
  maxSanctionReliefPct?: number;
  maxPriceInflationPct?: number;
  maxHandicapPenaltyPct?: number;
  maxCooldownReductionTurns: number;
  maxAutoActionsPerTurn: number;
  maxCashGrantDollars?: number;
  maxResourceGrantUnits?: number;
};

export type ActorAutoModePolicy = {
  teamId?: string;
  actorId?: string | number;
  actorName?: string;
  enabled?: boolean;
  permission?: AutoModePermission;
  permissionMode?: AutoModePermission;

  allowStrategyChanges?: boolean;
  allowEconomyChanges?: boolean;
  allowActionManagementChanges?: boolean;
  allowOpportunityGeneration?: boolean;
  allowNumericalModifiers?: boolean;
  allowAutomaticActionExecution?: boolean;

  allowCashGrants?: boolean;
  allowTaxRelief?: boolean;
  allowTariffProtection?: boolean;
  allowInfrastructureSubsidy?: boolean;
  allowSanctionRelief?: boolean;
  allowResourceGrant?: boolean;

  maximumAdjustmentStrength?: number;
  lockedSettingKeys?: string[];
  lockedAdjustmentKeys?: string[];
  userOverriddenKeys?: string[];
  allowedSettingKeys?: string[];

  overrideGlobalSettings?: boolean;
  intensity?: AutoModeIntensity;
  disabledCategories?: AutoModeCategory[];
  categoryToggles?: AutoModeCategoryToggles;
  allowedAdjustmentCategories?: AutoModeCategory[];
  maxAppliedPackagesCount?: number;
  numericalLimits?: AutoModeNumericalLimits;
};

export type TeamAutoModePolicy = {
  teamId: string;
  teamName?: string;
  enabled?: boolean;
  permission?: AutoModePermission;
  permissionMode?: AutoModePermission;

  memberPolicies?: Record<string, ActorAutoModePolicy>;
  allowTeamWideAdjustments?: boolean;
  allowGovernanceAdjustments?: boolean;
  allowTreasuryAdjustments?: boolean;
  allowActionAllocationAdjustments?: boolean;

  allowStrategyChanges?: boolean;
  allowEconomyChanges?: boolean;
  allowActionManagementChanges?: boolean;
  allowOpportunityGeneration?: boolean;
  allowNumericalModifiers?: boolean;
  allowAutomaticActionExecution?: boolean;
  maxAppliedPackagesCount?: number;

  allowCashGrants?: boolean;
  allowTaxRelief?: boolean;
  allowTariffProtection?: boolean;
  allowInfrastructureSubsidy?: boolean;
  allowSanctionRelief?: boolean;
  allowResourceGrant?: boolean;

  overrideGlobalSettings?: boolean;
  intensity?: AutoModeIntensity;
  disabledCategories?: AutoModeCategory[];
  categoryToggles?: AutoModeCategoryToggles;
  allowedAdjustmentCategories?: AutoModeCategory[];
  lockedSettingKeys?: string[];
  lockedAdjustmentKeys?: string[];
  numericalLimits?: AutoModeNumericalLimits;
};

export type AutoModeHysteresisThresholds = {
  strugglingMax: number;
  criticalBehindMax: number;
  farBehindMax: number;
  slightlyBehindMax: number;
  balancedMax: number;
  slightlyAheadMax: number;
  farAheadMax: number;
  dominantMin: number;
  [key: string]: number | undefined;
};

export type AutoModeGlobalSettings = {
  _fromSanitize?: boolean;
  autoModeEnabled: boolean;
  primaryGoal?: AutoModePrimaryGoalId;
  intensity: AutoModeIntensity;
  permissionMode: AutoModePermission;
  transparencyMode: AutoModeTransparency;

  observationWindowTurns: number;
  adjustmentCooldownTurns: number;
  minimumConfidenceThreshold: number;
  maxChangesPerEvaluation: number;

  // Legacy property aliases (kept optional for backward compatibility)
  enabled?: boolean;
  permission?: AutoModePermission;
  transparency?: AutoModeTransparency;
  observationWindow?: number;
  cooldownTurns?: number;
  minimumConfidence?: number;
  minConfidenceThreshold?: number;
  maximumChangesPerEvaluation?: number;

  allowStrategyChanges: boolean;
  allowEconomyChanges: boolean;
  allowActionManagementChanges: boolean;
  allowOpportunityGeneration: boolean;
  allowNumericalModifiers: boolean;
  allowDifficultyAdjustments: boolean;
  allowHumanAutopilot: boolean;

  allowCashGrants?: boolean;
  allowTaxRelief?: boolean;
  allowTariffProtection?: boolean;
  allowInfrastructureSubsidy?: boolean;
  allowSanctionRelief?: boolean;
  allowResourceGrant?: boolean;

  requireApprovalForHumanChanges: boolean;
  requireApprovalForNumericalModifiers: boolean;
  preserveReplayDeterminism: boolean;
  autoModeAllowedInAlgorithmComparison?: boolean;
  autoModeOnboardingComplete?: boolean;
  appliedPresetId?: AutoModePresetId;

  lockedSettingKeys?: string[];
  lockedAdjustmentKeys?: string[];
  userOverriddenKeys?: string[];
  maxGrantLimit?: number;
  maxCashCap?: number;
  recommendationNotificationLevel?: AutoModeRecommendationNotificationLevel;
  categoryToggles: AutoModeCategoryToggles;
  numericalLimits: AutoModeNumericalLimits;
  actorPolicies: Record<string | number, ActorAutoModePolicy>;
  teamPolicies: Record<string, TeamAutoModePolicy>;
  absoluteCriticalThreshold?: number;
  persistenceThreshold?: number;
  hysteresisThresholds?: AutoModeHysteresisThresholds;
};

export type CompetitivePositionComponents = {
  economy: number;
  progression: number;
  objectives: number;
  regionalControl: number;
  infrastructure: number;
  contracts: number;
  expeditionProgress: number;
  equipmentReadiness: number;
  resourceReadiness: number;
  actionEfficiency: number;
  teamContribution: number;
  momentum: number;
  debtPressure: number;
  riskExposure: number;
  estimatedWinProbability: number;
  // Compatibility alias fields for legacy callers & test harnesses
  recentMomentum?: number;
  expeditions?: number;
  equipment?: number;
  debt?: number;
  risk?: number;
  economicPower?: number;
  territoryControl?: number;
  militaryDominance?: number;
  techDevelopment?: number;
};

export type CompetitivePositionScore = {
  actorId: string | number;
  teamId?: string;
  components: CompetitivePositionComponents;
  rawScore: number;
  normalizedScore: number;
  overallScore: number;
  expectedScoreForGameStage: number;
  relativeScore: number;
  confidence: number;
  sampleTurns: number;
  excludedFeatures: string[];
  activeWeights: Record<string, number>;
  timestamp?: number;
};

export type AutoModePerformanceHistory = {
  timestamps?: number[];
  actorId: string | number;
  classifications: AutoModePerformanceState[];
  scores: number[];
  confidenceValues: number[];
  persistentTurnsInState: number;
  lastStableState: AutoModePerformanceState;
  lastEvaluationTurn: number;
};

export type AutoModeObservationWindow = {
  history?: number[];
  averageScore?: number;
  trend?: string;
  teamId?: string;
  turnsObserved: number;
  scoreHistory: number[];
  performanceStateHistory: AutoModePerformanceState[];
  appliedPackagesHistory: string[];
  currentState?: AutoModePerformanceState;
  consecutiveStateTurns?: number;
  cooldownTurnsRemaining?: number;
  confidence?: number;
  lastEvaluatedTurn?: number;
};

export type EffectiveActorPolicy = {
  maximumAdjustmentStrength?: number;
  actorId: number | string;
  intensity: AutoModeIntensity;
  permissionMode: AutoModePermission;
  transparencyMode: AutoModeTransparency;
  disabledCategories: AutoModeCategory[];
  categoryToggles: AutoModeCategoryToggles;
  lockedAdjustmentKeys: string[];
  numericalLimits: AutoModeNumericalLimits;
  maxAppliedPackagesCount: number;
  overrideGlobalSettings: boolean;
  allowAutoInterventions?: boolean;
  allowDirectInterventions?: boolean;
  allowIndirectInterventions?: boolean;
  allowCatchup?: boolean;
  allowHandicap?: boolean;
  allowStrategyChanges?: boolean;
  allowEconomyChanges?: boolean;
  allowActionManagementChanges?: boolean;
  allowOpportunityGeneration?: boolean;
  allowNumericalModifiers?: boolean;
  allowAutomaticActionExecution?: boolean;

  allowCashGrants?: boolean;
  allowTaxRelief?: boolean;
  allowTariffProtection?: boolean;
  allowInfrastructureSubsidy?: boolean;
  allowSanctionRelief?: boolean;
  allowResourceGrant?: boolean;
  requireApprovalForNumericalModifiers?: boolean;
  requireApprovalForHumanChanges?: boolean;
};

export type AutoModeReversibilityState = 'active' | 'expired' | 'rolled_back' | 'rejected' | 'superseded';

export type AutoModeActorOverlay = {
  riskToleranceDelta?: number;
  aggressionDelta?: number;
  defensivePriorityDelta?: number;
  contractPriorityDelta?: number;
  infrastructurePriorityDelta?: number;
  expeditionPriorityDelta?: number;
  sabotagePriorityDelta?: number;
  recoveryPriorityDelta?: number;
  teamSupportDelta?: number;
  endgameUrgencyDelta?: number;
  planningDepthDelta?: number;
  replanFrequencyDelta?: number;
  candidateCountDelta?: number;
  economyReserveBias?: 'low' | 'balanced' | 'high';
  loanWillingnessDelta?: number;
  explanationLevel?: AutoModeTransparency;
  sourcePackageId?: string;
  packageId?: string;
};

export type AutoModeTeamOverlay = {
  actionAllocationBias?: number;
  treasuryContributionBias?: number;
  supportPriorityDelta?: number;
  sequencePlanningBias?: number;
  parallelPlanningBias?: number;
  sourcePackageId?: string;
};

export type AutoModePayloadChanges = {
  explanations?: string[];
  objectiveWeights?: Record<string, number>;
  aiStrategyPreset?: string;
  aiFactorWeights?: Record<string, number>;
  yieldMultipliers?: Record<string, number>;
  actionBudgetDelta?: number;
  teammateLiquidityTransfer?: { fromActorId?: string | number; toActorId?: string | number; amount?: number } | number;
  luckMitigationMinFloor?: number;
  directCashInjection?: number;
  costReductionPct?: number;
  incomeSubsidyPct?: number;
  taxReliefPct?: number;
  priceInflationPct?: number;
  handicapPenaltyPct?: number;
  rewardBoostPct?: number;
  diceFavorabilityBonus?: number;
  cooldownReductionTurns?: number;
  isReversibleLoan?: boolean;
  teamMemberAllocations?: Record<string, number>;
  autoModeOverlay?: AutoModeActorOverlay;
  autoModeTeamOverlay?: AutoModeTeamOverlay;
  requestDirectorOpportunity?: boolean;
};

export type AutoModeExecutionType = 'SETTING_CHANGE' | 'GAME_ACTION';

export type AutoModeAdjustmentPackage = {
  id?: string;
  packageId: string;
  targetActorId: string | number;
  category: AutoModeCategory;
  performanceState: AutoModePerformanceState;
  priorityRank: number;
  rank?: number;
  packageName: string;
  description: string;
  payloadChanges: AutoModePayloadChanges;
  payload?: AutoModePayloadChanges;
  isReversibleLoan?: boolean;
  durationTurns: number;
  isReversible: boolean;
  reversibilityState: AutoModeReversibilityState;
  createdAtTurn: number;
  executionType?: AutoModeExecutionType;
};

export type AutoModeAdjustmentRecord = {
  createdAtTurn?: number;
  payloadChanges?: AutoModePayloadChanges;
  performanceState?: AutoModePerformanceState;
  sourceProposalId?: string;
  id: string;
  recordId?: string;
  priorityRank?: number;
  packageId: string;
  packageName?: string;
  category: AutoModeCategory;
  adjustmentType?: string;
  magnitude?: number;
  durationTurns?: number;
  reason?: string;
  targetActorId: number | string;
  actorId?: number | string;
  targetTeamId?: string;
  appliedTurn?: number;
  expiresTurn?: number;
  isReversible?: boolean;
  status?: 'active' | 'expired' | 'rolled_back' | 'rejected' | 'superseded';
  modifiers?: Record<string, unknown>;
  description?: string;
  previousValueSnapshot: Record<string, unknown>;
  remainingDurationTurns?: number;
  reversibilityState?: AutoModeReversibilityState;
};

// --- Auto Mode Proposal Lifecycle Types ---
// Extended status supports full lifecycle: pending → surfaced → dismissed/snoozed/approved/rejected/superseded/expired
export type AutoModeProposalStatus = 'pending' | 'surfaced' | 'approved' | 'rejected' | 'auto_applied' | 'expired' | 'dismissed' | 'snoozed' | 'superseded';

// Recommendation severity determines notification behavior (inbox vs interrupt)
export type AutoModeRecommendationSeverity = 'info' | 'suggestion' | 'important' | 'critical';

// Player-facing notification preference controlling how Auto Mode recommendations are surfaced
export type AutoModeRecommendationNotificationLevel = 'critical_only' | 'important_and_critical' | 'all' | 'off';

export type AutoModeProposal = {
  id: string;
  priorityRank?: number;
  actorId?: number | string;
  targetActorId?: number | string;
  targetTeam?: string;
  targetTeamId?: string;
  performanceState: AutoModePerformanceState;
  category: AutoModeCategory;
  packageId?: string;
  title: string;
  description: string;
  rationale: string;
  proposedPackage: AutoModeAdjustmentPackage;
  previousValues: Record<string, unknown>;
  timestamp?: number;
  proposedTurn: number;
  changesSummary?: string[];
  status: AutoModeProposalStatus;
  payload?: Record<string, unknown>;
  // --- Proposal Lifecycle Metadata (all optional for backward compatibility) ---
  /** Stable semantic identity for deduplication: derived from actorId + category + recommendation family.
   *  Does NOT include timestamps, turn numbers, or temporary IDs. */
  fingerprint?: string;
  /** Notification severity level: determines inbox vs interrupt behavior */
  severity?: AutoModeRecommendationSeverity;
  /** Turn when this proposal was last re-evaluated for staleness */
  lastEvaluatedTurn?: number;
  /** Turn after which this proposal auto-expires if not acted upon */
  expiresTurn?: number;
  /** Performance state at time of proposal creation, for staleness detection */
  performanceStateAtCreation?: AutoModePerformanceState;
  /** ID of the proposal that superseded this one */
  supersededBy?: string;
  /** Turn until which this proposal is snoozed/dismissed (will not resurface before this turn) */
  dismissedUntilTurn?: number;
  /** Grouping key for consolidating related proposals into a single plan */
  consolidationGroup?: string;
  /** If this proposal was escalated from a previously dismissed one, reference the original */
  escalatedFrom?: string;
  /** True if this proposal represents a consolidated high-level plan grouping multiple micro-adjustments */
  isConsolidatedPlan?: boolean;
  /** List of individual micro-adjustment packages included in this consolidated plan */
  microAdjustments?: AutoModeAdjustmentPackage[];
  /** Subcategory/family identifier for recommendation grouping */
  family?: string;
  /** Alias for proposedPackage */
  actionPackage?: AutoModeAdjustmentPackage;
  /** Alias for proposedTurn */
  turnCreated?: number;
  /** Alias for expiresTurn */
  turnExpires?: number;
  /** Alias for dismissedUntilTurn */
  snoozeUntilTurn?: number;
};

export type AutoModeDirectorRequest = {
  id: string;
  requester: 'adaptive_match_manager';
  actorId?: string | number;
  teamId?: string;
  requestType:
    | 'recovery_opportunity'
    | 'competitive_pressure'
    | 'new_contract'
    | 'market_opportunity'
    | 'narrative_guidance'
    | 'endgame_pressure';
  reason: string;
  urgency: number;
  maximumImpact: number;
  createdTurn: number;
};

export type AutoModeReplayEvent = {
  id?: string;
  activityLedgerId?: string;
  decisionOutcome?: string;
  appliedPackages?: string[];
  eventId?: string;
  turn: number;
  day: number;
  actorScores?: Record<string, CompetitivePositionScore>;
  teamScores?: Record<string, CompetitivePositionScore>;
  classifications?: Record<string, AutoModePerformanceState>;
  eligibleActors?: string[];
  candidateAdjustments?: AutoModeAdjustmentPackage[];
  selectedAdjustments?: AutoModeAdjustmentPackage[];
  settingsBefore?: Record<string, unknown>;
  settingsAfter?: Record<string, unknown>;
  boundaryType?: string;
  evaluations?: unknown[];
  timestamp?: number;
  rngDraws?: RecordedRandomDraw[];
  stateHashBefore: string;
  stateHashAfter: string;
};

export type AutoModeAdjustmentOutcome = {
  adjustmentId: string;
  evaluationTurn: number;
  scoreBefore: number;
  scoreAfter: number;
  winProbabilityBefore: number;
  winProbabilityAfter: number;
  expectedImpactMet: boolean;
  sideEffects: string[];
  recommendation:
    | 'keep'
    | 'expire'
    | 'reverse'
    | 'escalate'
    | 'deescalate'
    | 'replace';
};

export type AutoModeRuntimeState = {
  remainingDurationTurns?: number;
  activePlan?: AutoModePlan;
  activePackages: AutoModeAdjustmentRecord[];
  proposalQueue: AutoModeProposal[];
  pendingProposals: AutoModeProposal[];
  proposalHistory: AutoModeProposal[];
  actorObservationWindows: Record<string | number, AutoModeObservationWindow>;
  teamObservationWindows: Record<string, AutoModeObservationWindow>;
  observationWindow?: AutoModeObservationWindow;
  actorPerformanceStates: Record<string | number, AutoModePerformanceState>;
  teamPerformanceStates: Record<string, AutoModePerformanceState>;
  actorLastEvaluationTurn: Record<string | number, number>;
  teamLastEvaluationTurn: Record<string, number>;
  actorLastEvaluationKey?: Record<string | number, string>;
  evaluatedTurnKeys?: Record<string, boolean>;
  ledgerLog: string[];
  directorRequests?: AutoModeDirectorRequest[];
  adjustmentOutcomes?: AutoModeAdjustmentOutcome[];
  replayEvents?: AutoModeReplayEvent[];
  performanceHistory?: Record<string | number, AutoModePerformanceHistory>;
  appliedPackageHistory?: AutoModeAdjustmentRecord[];
  rollbackHistory?: AutoModeAdjustmentRecord[];
  systemAuditTrail?: string[];
  decisionTrail?: string[];
  activePolicySnapshot?: Record<string, EffectiveActorPolicy>;
  turnStepStats?: {
    totalEvaluations: number;
    packagesApplied: number;
    packagesRolledBack: number;
    proposalsGenerated: number;
    lastEvaluationTurn: number;
  };
  packageStatusHistory?: Array<{
    packageId: string;
    status: string;
    timestamp: number;
    turn: number;
    reason?: string;
  }>;
  lastTickedTurnKey?: Record<string | number, string> | string;
  boundaryLastEvaluatedKey?: Record<string, string>;
  recordedChaosDivergence?: boolean;
  actorOverlays?: Record<string, AutoModeActorOverlay>;
  teamOverlays?: Record<string, AutoModeTeamOverlay>;
  pendingMatchReplayEvents?: AutoModeReplayEvent[];
};

export type AutoModeStageName =
  | 'Detection'
  | 'Evidence'
  | 'Planning'
  | 'PolicyValidation'
  | 'GameLegality'
  | 'GuardianValidation'
  | 'Approval'
  | 'PreSnapshot'
  | 'Execute'
  | 'Verify'
  | 'Log';

export interface AutoModeExecutionResult {
  success: boolean;
  status: 'SUCCESS' | 'FAILED' | 'ROLLED_BACK' | 'PROPOSED' | 'SKIPPED';
  packageId?: string;
  actorId: string;
  stageHistory: Array<{
    stage: AutoModeStageName;
    passed: boolean;
    timestamp: number;
    details?: string;
  }>;
  preStateHash?: string;
  postStateHash?: string;
  verifiedDeltas?: Record<string, number | boolean | string>;
  error?: string;
  record?: AutoModeAdjustmentRecord;
  updatedState: ExtendedGameState;
  executionType?: AutoModeExecutionType;
}

export function createDefaultAutoModeCategoryToggles(): AutoModeCategoryToggles {
  return {
    economic: true,
    progression: true,
    regional: true,
    infrastructure: true,
    expedition: true,
    equipment: true,
    risk_management: true,
    cost_reduction: true,
    reward_boost: true,
    dice_favorability: true,
    income_subsidy: true,
    tax_relief: true,
    ai_aggression: true,
    price_inflation: true,
    handicap_penalty: true
  };
}

export function createDefaultAutoModeNumericalLimits(): AutoModeNumericalLimits {
  return {
    maxChallengeSuccessBonus: 0.05,
    maxTravelDiscount: 0.10,
    maxResourceYieldBonus: 0.10,
    maxContractRewardBonus: 0.10,
    maxTemporaryCashGrant: 0,
    maxActionPointGrant: 0,
    maxDurationTurns: 3,

    maxStatModifierPct: 0.35,
    maxResourceMultiplier: 1.50,
    maxCostReductionPct: 0.35,
    maxIncomeSubsidyPct: 0.35,
    maxTaxReliefPct: 0.35,
    maxPriceInflationPct: 0.35,
    maxHandicapPenaltyPct: 0.35,
    maxCooldownReductionTurns: 3,
    maxAutoActionsPerTurn: 2
  };
}

export function createDefaultActorAutoModePolicy(targetActorId: string | number, targetName: string = ''): ActorAutoModePolicy {
  return {
    actorId: targetActorId,
    actorName: targetName || `Actor ${targetActorId}`,
    enabled: true,
    permission: 'full_adaptive',
    permissionMode: 'full_adaptive',

    allowStrategyChanges: true,
    allowEconomyChanges: true,
    allowActionManagementChanges: true,
    allowOpportunityGeneration: true,
    allowNumericalModifiers: false,
    allowAutomaticActionExecution: false,

    maximumAdjustmentStrength: 1.0,
    lockedSettingKeys: [],
    lockedAdjustmentKeys: [],
    allowedSettingKeys: undefined,

    overrideGlobalSettings: false,
    intensity: 'balanced',
    disabledCategories: [],
    maxAppliedPackagesCount: 3
  };
}

export function sanitizeActorAutoModePolicy(input: unknown): ActorAutoModePolicy {
  const validPermissions: AutoModePermission[] = ['locked', 'observe', 'recommend', 'assist_only', 'challenge_only', 'full_adaptive', 'disabled', 'recommend_only', 'auto_apply_non_intrusive', 'full_auto'];
  const validCategories: AutoModeCategory[] = [
    'pricing', 'capacity', 'route_expansion', 'borrowing', 'debt_repayment',
    'marketing', 'alliance', 'tax_relief', 'subsidy', 'dividend',
    'research', 'economic', 'governance', 'infrastructure', 'emergency',
    'progression', 'regional', 'expedition', 'equipment', 'risk_management',
    'cost_reduction', 'reward_boost', 'dice_favorability', 'income_subsidy',
    'ai_aggression', 'price_inflation', 'handicap_penalty', 'economy_stimulus',
    'opportunity', 'action_boost', 'strategy_shift'
  ];
  const validIntensities: AutoModeIntensity[] = ['gentle', 'balanced', 'responsive', 'director', 'subtle', 'standard', 'aggressive', 'dynamic'];

  if (!input || typeof input !== 'object') {
    return createDefaultActorAutoModePolicy('default');
  }
  const src = input as Record<string, unknown>;
  const actorId = (typeof src.actorId === 'string' || typeof src.actorId === 'number') ? src.actorId : 'default';

  const disabledCategories = Array.isArray(src.disabledCategories)
    ? (src.disabledCategories.filter((cat): cat is AutoModeCategory => typeof cat === 'string' && (validCategories as string[]).includes(cat)))
    : [];

  const allowedAdjustmentCategories = Array.isArray(src.allowedAdjustmentCategories)
    ? (src.allowedAdjustmentCategories.filter((cat): cat is AutoModeCategory => typeof cat === 'string' && (validCategories as string[]).includes(cat)))
    : undefined;

  const permissionRaw = normalizePermissionMode(
    typeof src.permissionMode === 'string' && (validPermissions as string[]).includes(src.permissionMode)
      ? src.permissionMode
      : (typeof src.permission === 'string' && (validPermissions as string[]).includes(src.permission)
        ? src.permission
        : 'full_adaptive')
  );

  const intensityRaw = normalizeAutoModeIntensity(
    typeof src.intensity === 'string' && (validIntensities as string[]).includes(src.intensity)
      ? src.intensity
      : 'balanced'
  );

  return {
    ...src,
    actorId,
    actorName: typeof src.actorName === 'string' ? src.actorName : undefined,
    enabled: typeof src.enabled === 'boolean' ? src.enabled : true,
    permission: permissionRaw,
    permissionMode: permissionRaw,
    disabledCategories,
    ...(allowedAdjustmentCategories !== undefined ? { allowedAdjustmentCategories } : {}),
    intensity: intensityRaw,
  } as ActorAutoModePolicy;
}

export function createDefaultAutoModeRuntimeState(): AutoModeRuntimeState {
  return {
    activePackages: [],
    proposalQueue: [],
    pendingProposals: [],
    proposalHistory: [],
    actorObservationWindows: {},
    teamObservationWindows: {},
    actorPerformanceStates: {},
    teamPerformanceStates: {},
    actorLastEvaluationTurn: {},
    teamLastEvaluationTurn: {},
    actorLastEvaluationKey: {},
    evaluatedTurnKeys: {},
    ledgerLog: [],
    directorRequests: [],
    adjustmentOutcomes: [],
    replayEvents: [],
    performanceHistory: {},
    appliedPackageHistory: [],
    rollbackHistory: [],
    systemAuditTrail: [],
    decisionTrail: [],
    activePolicySnapshot: {},
    turnStepStats: {
      totalEvaluations: 0,
      packagesApplied: 0,
      packagesRolledBack: 0,
      proposalsGenerated: 0,
      lastEvaluationTurn: 0
    },
    packageStatusHistory: [],
    lastTickedTurnKey: {},
    recordedChaosDivergence: false,
    actorOverlays: {},
    teamOverlays: {},
    pendingMatchReplayEvents: []
  };
}

export function getAutoModeIntensityStrength(intensity: AutoModeIntensity | undefined): number {
  const canon = normalizeAutoModeIntensity(intensity);
  if (canon === 'gentle') return 0.45;
  if (canon === 'responsive') return 1.0;
  if (canon === 'director') return 1.2;
  return 0.7;
}

export function resolveLiveAutoModeActorIds(gameState: GameState | ExtendedGameState | null | undefined): string[] {
  const gs = gameState as ExtendedGameState | undefined;
  const ids: string[] = [];
  const seen = new Set<string>();
  const pushId = (raw: string | number | undefined | null) => {
    if (raw === undefined || raw === null) return;
    const id = String(raw);
    if (!id || seen.has(id) || id === 'team_0' || id === 'undefined') return;
    seen.add(id);
    ids.push(id);
  };
  if (gs?.actorsById) {
    const preferred = ['player', 'ai', 'ally_ai', 'enemy_ai_2'];
    for (const key of preferred) {
      if (gs.actorsById[key]) pushId(gs.actorsById[key].id ?? key);
    }
    for (const [key, actor] of Object.entries(gs.actorsById)) {
      if (!actor) continue;
      pushId(actor.id ?? key);
    }
  }
  if (gs?.player) pushId(gs.player.id ?? 'player');
  if (gs?.aiPlayer) pushId(gs.aiPlayer.id ?? 'ai');
  return ids.length > 0 ? ids : [];
}

export function isAutoModeHumanActor(
  gameState: GameState | ExtendedGameState | null | undefined,
  actorId: string | number,
  actor?: ActorState | ExtendedActorState | null
): boolean {
  const id = String(actorId);
  if (actor && (actor.kind === 'ai' || actor.isAi === true) && actor.kind !== 'human' && actor.isHuman !== true) {
    if (id !== '0' && id !== 'player') return false;
  }
  try {
    if (typeof isHumanActor === 'function') {
      const asActor = isHumanActor(actor || actorId);
      if (asActor === true) return true;
      const asId = isHumanActor(actorId, gameState);
      if (asId === true) return true;
    }
  } catch {
    // fall through to id heuristics
  }
  if (actor?.kind === 'human' || actor?.isHuman === true) return true;
  return id === '0' || id === 'player' || id === 'human';
}

export function shouldAutoApplyAutoModeForActor(
  isHuman: boolean,
  permission: AutoModePermission | string | undefined,
  allowHumanAutopilot: boolean,
  actorPolicy?: ActorAutoModePolicy | EffectiveActorPolicy | null
): boolean {
  const perm = normalizePermissionMode(permission);
  if (perm === 'locked' || perm === 'observe' || perm === 'recommend') return false;
  if (isHuman) {
    return allowHumanAutopilot === true && actorPolicy?.allowAutomaticActionExecution === true && perm === 'full_adaptive';
  }
  if (perm === 'challenge_only') return true;
  if (perm === 'assist_only') return true;
  return perm === 'full_adaptive';
}

export function isAutoModeAlgorithmComparisonLocked(
  gameState: GameState | ExtendedGameState | null | undefined,
  settings: GameSettingsState | null | undefined
): boolean {
  const allowed = settings?.autoModeSettings?.autoModeAllowedInAlgorithmComparison === true;
  if (allowed) return false;
  const gs = gameState as ExtendedGameState | undefined;
  return Boolean(
    (gs as { algorithmComparisonActive?: boolean } | undefined)?.algorithmComparisonActive ||
    (settings as { algorithmComparisonActive?: boolean } | undefined)?.algorithmComparisonActive ||
    (settings as { balanceLabHeadlessSimulation?: boolean } | undefined)?.balanceLabHeadlessSimulation
  );
}

export function mergeAutoModeOverlays(base: AutoModeActorOverlay | undefined, next: AutoModeActorOverlay | undefined): AutoModeActorOverlay {
  const a = base || {};
  const b = next || {};
  const add = (x?: number, y?: number) => ((x || 0) + (y || 0)) || undefined;
  return {
    riskToleranceDelta: add(a.riskToleranceDelta, b.riskToleranceDelta),
    aggressionDelta: add(a.aggressionDelta, b.aggressionDelta),
    defensivePriorityDelta: add(a.defensivePriorityDelta, b.defensivePriorityDelta),
    contractPriorityDelta: add(a.contractPriorityDelta, b.contractPriorityDelta),
    infrastructurePriorityDelta: add(a.infrastructurePriorityDelta, b.infrastructurePriorityDelta),
    expeditionPriorityDelta: add(a.expeditionPriorityDelta, b.expeditionPriorityDelta),
    sabotagePriorityDelta: add(a.sabotagePriorityDelta, b.sabotagePriorityDelta),
    recoveryPriorityDelta: add(a.recoveryPriorityDelta, b.recoveryPriorityDelta),
    teamSupportDelta: add(a.teamSupportDelta, b.teamSupportDelta),
    endgameUrgencyDelta: add(a.endgameUrgencyDelta, b.endgameUrgencyDelta),
    planningDepthDelta: add(a.planningDepthDelta, b.planningDepthDelta),
    replanFrequencyDelta: add(a.replanFrequencyDelta, b.replanFrequencyDelta),
    candidateCountDelta: add(a.candidateCountDelta, b.candidateCountDelta),
    economyReserveBias: b.economyReserveBias || a.economyReserveBias,
    loanWillingnessDelta: add(a.loanWillingnessDelta, b.loanWillingnessDelta),
    explanationLevel: b.explanationLevel || a.explanationLevel,
    sourcePackageId: b.sourcePackageId || b.packageId || a.sourcePackageId,
    packageId: b.packageId || a.packageId
  };
}

export function getCappedAutoModePlanningDepth(baseDepth: number, overlay?: AutoModeActorOverlay | null): number {
  const delta = overlay?.planningDepthDelta || 0;
  return Math.max(1, Math.min(5, (baseDepth || 2) + delta));
}

export function buildNamedAutoModePackages(
  actorId: string | number,
  performanceState: AutoModePerformanceState | string,
  intensity: AutoModeIntensity | undefined,
  currentTurn: number,
  allowNumerical: boolean,
  allowOpportunity: boolean,
  isHuman: boolean
): AutoModeAdjustmentPackage[] {
  const state = canonicalizeAutoBalanceState(performanceState);
  const strength = getAutoModeIntensityStrength(intensity);
  const packages: AutoModeAdjustmentPackage[] = [];
  const make = (
    idSuffix: string,
    category: AutoModeCategory,
    priorityRank: number,
    packageName: string,
    description: string,
    overlay: AutoModeActorOverlay,
    extra?: AutoModePayloadChanges,
    durationTurns = 4
  ): AutoModeAdjustmentPackage => ({
    packageId: `pkg-${actorId}-${state}-${idSuffix}`,
    targetActorId: actorId,
    category,
    performanceState: state,
    priorityRank,
    packageName,
    description,
    payloadChanges: {
      explanations: extra?.explanations || [description],
      autoModeOverlay: { ...overlay, sourcePackageId: `pkg-${actorId}-${state}-${idSuffix}`, packageId: `pkg-${actorId}-${state}-${idSuffix}` },
      ...(extra || {})
    },
    durationTurns,
    isReversible: true,
    reversibilityState: 'active',
    createdAtTurn: currentTurn,
    executionType: 'SETTING_CHANGE'
  });

  if (isHuman && (state === 'slightly_behind' || state === 'far_behind' || state === 'critical_behind' || state === 'balanced')) {
    packages.push(make(
      'learning',
      'progression',
      1,
      'Learning Assistance',
      'Show clearer recommendations and explain likely consequences without hidden bonuses.',
      { explanationLevel: 'detailed', recoveryPriorityDelta: 0.1 * strength },
      { explanations: ['Increase explanation detail and highlight safer next actions.'] }
    ));
  }

  if (state === 'slightly_behind') {
    packages.push(make(
      'competitive',
      'strategy_shift',
      2,
      'Competitive Package',
      'Improve objective efficiency and moderately increase strategic focus.',
      {
        aggressionDelta: 0.12 * strength,
        contractPriorityDelta: 0.16 * strength,
        candidateCountDelta: Math.round(1 * strength),
        planningDepthDelta: strength >= 1 ? 1 : 0
      },
      { explanations: ['Increase contract and objective efficiency without numerical bonuses.'] }
    ));
  }

  if (state === 'far_behind') {
    packages.push(make(
      'recovery',
      'risk_management',
      2,
      'Recovery Package',
      'Protect cash, prioritize reliable income, and reduce reckless expedition risk.',
      {
        recoveryPriorityDelta: 0.28 * strength,
        contractPriorityDelta: 0.22 * strength,
        expeditionPriorityDelta: -0.18 * strength,
        sabotagePriorityDelta: -0.2 * strength,
        riskToleranceDelta: -0.12 * strength,
        economyReserveBias: 'high',
        replanFrequencyDelta: 1,
        teamSupportDelta: 0.18 * strength
      },
      {
        explanations: ['Protect reserves, prioritize contracts, and lower expedition risk.'],
        autoModeTeamOverlay: {
          supportPriorityDelta: 0.18 * strength,
          treasuryContributionBias: 0.12 * strength,
          sequencePlanningBias: 0.1 * strength,
          sourcePackageId: `pkg-${actorId}-${state}-recovery`
        }
      }
    ));
  }

  if (state === 'critical_behind') {
    packages.push(make(
      'critical-recovery',
      'emergency',
      1,
      'Critical Recovery Package',
      'Activate emergency planning, request team support, and consider a fair recovery opportunity.',
      {
        recoveryPriorityDelta: 0.4 * strength,
        teamSupportDelta: 0.3 * strength,
        contractPriorityDelta: 0.2 * strength,
        expeditionPriorityDelta: -0.25 * strength,
        sabotagePriorityDelta: -0.3 * strength,
        economyReserveBias: 'high',
        loanWillingnessDelta: 0.15 * strength,
        replanFrequencyDelta: 2,
        explanationLevel: 'detailed'
      },
      {
        explanations: ['Emergency recovery planning. No guaranteed success or free resources.'],
        requestDirectorOpportunity: allowOpportunity,
        autoModeTeamOverlay: {
          supportPriorityDelta: 0.3 * strength,
          treasuryContributionBias: 0.18 * strength,
          sequencePlanningBias: 0.16 * strength,
          sourcePackageId: `pkg-${actorId}-${state}-critical-recovery`
        }
      }
    ));
    if (allowNumerical) {
      packages.push(make(
        'critical-numerical',
        'income_subsidy',
        11,
        'Temporary Bounded Assistance',
        'Last-resort temporary assistance within numerical caps. No free money by default.',
        { recoveryPriorityDelta: 0.05 },
        {
          explanations: ['Optional bounded numerical assistance. Displayed in Auto Mode activity.'],
          costReductionPct: 0.05,
          incomeSubsidyPct: 0.05
        },
        3
      ));
    }
  }

  if (state === 'slightly_ahead') {
    packages.push(make(
      'lead-protect',
      'risk_management',
      3,
      'Lead Protection Package',
      'Protect active contracts and infrastructure while avoiding unnecessary risk.',
      {
        defensivePriorityDelta: 0.16 * strength,
        infrastructurePriorityDelta: 0.12 * strength,
        sabotagePriorityDelta: -0.08 * strength,
        riskToleranceDelta: -0.08 * strength
      },
      { explanations: ['Maintain the lead with lower-risk, long-term actions.'] }
    ));
  }

  if (state === 'far_ahead' || state === 'dominant') {
    packages.push(make(
      'dominance-restraint',
      'ai_aggression',
      3,
      'Dominance Restraint Package',
      'Reduce piled-on sabotage and favor long-term goals while keeping the actor intelligent.',
      {
        sabotagePriorityDelta: -0.28 * strength,
        aggressionDelta: -0.1 * strength,
        infrastructurePriorityDelta: 0.18 * strength,
        contractPriorityDelta: 0.08 * strength,
        expeditionPriorityDelta: -0.05 * strength,
        endgameUrgencyDelta: 0.08 * strength
      },
      { explanations: ['Restrain oppressive targeting without making the actor incompetent.'] }
    ));
  }

  if (state === 'slightly_ahead' || state === 'far_ahead' || state === 'dominant' || state === 'slightly_behind') {
    packages.push(make(
      'endgame',
      'progression',
      4,
      'Endgame Pressure Package',
      'Prioritize viable victory paths and reduce low-value exploration.',
      {
        endgameUrgencyDelta: 0.22 * strength,
        candidateCountDelta: 1,
        planningDepthDelta: 1
      },
      { explanations: ['Increase objective urgency using projected-outcome data.'] }
    ));
  }

  return packages.sort((a, b) => a.priorityRank - b.priorityRank);
}

export function applyAutoModePresetConfiguration(
  current: AutoModeGlobalSettings,
  presetId: AutoModePresetId
): AutoModeGlobalSettings {
  const preset = AUTO_MODE_PRESETS[presetId];
  const next = sanitizeAutoModeGlobalSettings({
    ...current,
    ...(preset ? {
      intensity: preset.intensity,
      permissionMode: preset.permissionMode,
      permission: preset.permissionMode,
      numericalLimits: { ...createDefaultAutoModeNumericalLimits(), ...preset.numericalLimits },
      categoryToggles: { ...createDefaultAutoModeCategoryToggles(), ...preset.categoryToggles }
    } : {})
  });
  const actorPolicies: Record<string, ActorAutoModePolicy> = { ...(next.actorPolicies || {}) };
  const teamPolicies: Record<string, TeamAutoModePolicy> = { ...(next.teamPolicies || {}) };
  const setActor = (id: string, permission: AutoModePermission, extra?: Partial<ActorAutoModePolicy>) => {
    actorPolicies[id] = sanitizeActorAutoModePolicy({
      ...(actorPolicies[id] || createDefaultActorAutoModePolicy(id)),
      actorId: id,
      enabled: permission !== 'locked',
      permission,
      permissionMode: permission,
      ...extra
    });
  };

  if (presetId === 'off') {
    next.autoModeEnabled = false;
    next.enabled = false;
    next.permissionMode = 'locked';
    next.permission = 'locked';
  } else {
    next.autoModeEnabled = true;
    next.enabled = true;
  }

  if (presetId === 'recommendations_only') {
    next.allowNumericalModifiers = false;
    next.requireApprovalForHumanChanges = true;
    setActor('player', 'recommend');
    setActor('ally_ai', 'recommend');
    setActor('ai', 'recommend');
    setActor('enemy_ai_2', 'recommend');
  } else if (presetId === 'help_me_learn') {
    next.allowNumericalModifiers = false;
    next.requireApprovalForHumanChanges = true;
    next.transparencyMode = 'detailed';
    setActor('player', 'recommend', { allowAutomaticActionExecution: false });
    setActor('ally_ai', 'full_adaptive');
    setActor('ai', 'observe');
    setActor('enemy_ai_2', 'observe');
  } else if (presetId === 'balanced_match') {
    next.allowNumericalModifiers = false;
    setActor('player', 'recommend');
    setActor('ally_ai', 'full_adaptive');
    setActor('ai', 'full_adaptive');
    setActor('enemy_ai_2', 'full_adaptive');
  } else if (presetId === 'competitive_ai') {
    next.allowNumericalModifiers = false;
    setActor('player', 'recommend');
    setActor('ally_ai', 'assist_only');
    setActor('ai', 'challenge_only');
    setActor('enemy_ai_2', 'challenge_only');
  } else if (presetId === 'casual') {
    next.requireApprovalForHumanChanges = true;
    setActor('player', 'assist_only', { allowAutomaticActionExecution: false });
    setActor('ally_ai', 'full_adaptive');
    setActor('ai', 'observe');
    setActor('enemy_ai_2', 'observe');
  } else if (presetId === 'director_experience') {
    next.allowOpportunityGeneration = true;
    setActor('player', 'recommend');
    setActor('ally_ai', 'full_adaptive');
    setActor('ai', 'full_adaptive');
    setActor('enemy_ai_2', 'full_adaptive');
  } else if (presetId === 'developer_audit') {
    next.transparencyMode = 'developer';
    next.transparency = 'developer';
    next.preserveReplayDeterminism = true;
    next.allowNumericalModifiers = false;
    setActor('player', 'observe');
    setActor('ally_ai', 'observe');
    setActor('ai', 'observe');
    setActor('enemy_ai_2', 'observe');
  }

  teamPolicies.team_player = sanitizeTeamAutoModePolicy({
    ...(teamPolicies.team_player || createDefaultTeamAutoModePolicy('team_player')),
    teamId: 'team_player',
    enabled: presetId !== 'off',
    permission: next.permissionMode,
    permissionMode: next.permissionMode,
    memberPolicies: {
      player: actorPolicies.player,
      ally_ai: actorPolicies.ally_ai
    }
  });
  teamPolicies.team_opponent = sanitizeTeamAutoModePolicy({
    ...(teamPolicies.team_opponent || createDefaultTeamAutoModePolicy('team_opponent')),
    teamId: 'team_opponent',
    enabled: presetId !== 'off',
    permission: next.permissionMode,
    permissionMode: next.permissionMode,
    memberPolicies: {
      ai: actorPolicies.ai,
      enemy_ai_2: actorPolicies.enemy_ai_2
    }
  });
  next.actorPolicies = actorPolicies;
  next.teamPolicies = teamPolicies;
  next.appliedPresetId = presetId;
  return sanitizeAutoModeGlobalSettings(next);
}

export type AutoModePresetId =
  | 'off'
  | 'recommendations_only'
  | 'help_me_learn'
  | 'balanced_match'
  | 'competitive_ai'
  | 'casual'
  | 'director_experience'
  | 'developer_audit'
  | 'strict_fair_play'
  | 'balanced_assistance'
  | 'dynamic_challenge'
  | 'custom';

export const AUTO_MODE_PRESETS: Record<AutoModePresetId, {
  name: string;
  description: string;
  intensity: AutoModeIntensity;
  permissionMode: AutoModePermission;
  numericalLimits: AutoModeNumericalLimits;
  categoryToggles: AutoModeCategoryToggles;
}> = {
  custom: {
    name: 'Custom',
    description: 'Custom user-defined configuration.',
    intensity: 'balanced',
    permissionMode: 'recommend',
    numericalLimits: createDefaultAutoModeNumericalLimits(),
    categoryToggles: createDefaultAutoModeCategoryToggles()
  },
  strict_fair_play: {
    name: 'Strict Fair Play',
    description: 'Subtle assistance with recommendation prompts only.',
    intensity: 'gentle',
    permissionMode: 'recommend',
    numericalLimits: {
      maxStatModifierPct: 0.15,
      maxResourceMultiplier: 1.2,
      maxCostReductionPct: 0.20,
      maxCooldownReductionTurns: 2,
      maxAutoActionsPerTurn: 1
    },
    categoryToggles: createDefaultAutoModeCategoryToggles()
  },
  balanced_assistance: {
    name: 'Balanced Assistance',
    description: 'Standard catch-up assistance for struggling players and AI.',
    intensity: 'balanced',
    permissionMode: 'full_adaptive',
    numericalLimits: {
      maxStatModifierPct: 0.25,
      maxResourceMultiplier: 1.50,
      maxCostReductionPct: 0.35,
      maxCooldownReductionTurns: 3,
      maxAutoActionsPerTurn: 2
    },
    categoryToggles: createDefaultAutoModeCategoryToggles()
  },
  dynamic_challenge: {
    name: 'Dynamic Challenge',
    description: 'Aggressive dynamic rubber-banding and high numerical caps.',
    intensity: 'responsive',
    permissionMode: 'full_adaptive',
    numericalLimits: {
      maxStatModifierPct: 0.40,
      maxResourceMultiplier: 2.00,
      maxCostReductionPct: 0.50,
      maxCooldownReductionTurns: 5,
      maxAutoActionsPerTurn: 3
    },
    categoryToggles: createDefaultAutoModeCategoryToggles()
  },
  off: {
    name: 'Off',
    description: 'Auto Mode monitoring and adjustments disabled.',
    intensity: 'balanced',
    permissionMode: 'locked',
    numericalLimits: createDefaultAutoModeNumericalLimits(),
    categoryToggles: createDefaultAutoModeCategoryToggles()
  },
  recommendations_only: {
    name: 'Recommendations Only',
    description: 'Monitors performance and generates proposals without auto-applying.',
    intensity: 'balanced',
    permissionMode: 'recommend',
    numericalLimits: createDefaultAutoModeNumericalLimits(),
    categoryToggles: createDefaultAutoModeCategoryToggles()
  },
  help_me_learn: {
    name: 'Help Me Learn',
    description: 'Provides explanations and recommendations for human player while friendly AI adapts.',
    intensity: 'gentle',
    permissionMode: 'recommend',
    numericalLimits: createDefaultAutoModeNumericalLimits(),
    categoryToggles: createDefaultAutoModeCategoryToggles()
  },
  balanced_match: {
    name: 'Balanced Match',
    description: 'Symmetric AI adaptation to keep matches competitive.',
    intensity: 'balanced',
    permissionMode: 'full_adaptive',
    numericalLimits: createDefaultAutoModeNumericalLimits(),
    categoryToggles: createDefaultAutoModeCategoryToggles()
  },
  competitive_ai: {
    name: 'Competitive AI',
    description: 'Opponent AI adapts dynamically when behind without heavy lead restraint.',
    intensity: 'responsive',
    permissionMode: 'full_adaptive',
    numericalLimits: {
      ...createDefaultAutoModeNumericalLimits(),
      maxResourceMultiplier: 1.25,
      maxStatModifierPct: 0.15
    },
    categoryToggles: createDefaultAutoModeCategoryToggles()
  },
  casual: {
    name: 'Casual',
    description: 'Strong assistance for human player & team with limited opponent aggression.',
    intensity: 'gentle',
    permissionMode: 'assist_only',
    numericalLimits: createDefaultAutoModeNumericalLimits(),
    categoryToggles: createDefaultAutoModeCategoryToggles()
  },
  director_experience: {
    name: 'Director Experience',
    description: 'Dynamic pacing and game director opportunity requests for narrative balance.',
    intensity: 'director',
    permissionMode: 'full_adaptive',
    numericalLimits: {
      ...createDefaultAutoModeNumericalLimits(),
      maxResourceMultiplier: 1.5,
      maxStatModifierPct: 0.25
    },
    categoryToggles: createDefaultAutoModeCategoryToggles()
  },
  developer_audit: {
    name: 'Developer Audit',
    description: 'Maximum transparency, full diagnostics, deterministic evaluation logging.',
    intensity: 'balanced',
    permissionMode: 'observe',
    numericalLimits: createDefaultAutoModeNumericalLimits(),
    categoryToggles: createDefaultAutoModeCategoryToggles()
  }
};


