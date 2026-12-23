// <imports> written by `npm run imports`: do not edit this block
import React, { useRef, useState } from 'react';
import { type AssistanceLevel, type ContextualRecommendation, type CurrentObjective, type IntentNavAction, type IntentNavTarget, type PlayerAttentionSnapshot } from '../data/types';
import { createDefaultSmartSettingsProfile } from '../data/default-settings';
import { type GameSettingsState } from '../saves/save-load-replay';
import { type resolveThemeStyles } from '../rules/actions-and-reducer';
import {
  ASK_GAME_INTENT_REGISTRY, type AskGameResponse, type CoPilotAuthorityMode, type CoPilotSettings, type CoPilotUiConceptualMode,
  mapConceptualModeToTechnicalSettings, mapTechnicalSettingsToConceptualMode,
} from '../rival/decision-systems';
import { type CoPilotTakeoverSession, deriveRelevantNavigationTarget, getCoPilotRuntimeDisplayState, navAction, sanitizeCoPilotSettings } from '../assistants/guardian';
import { isCoPilotAuthorityExecutable, isCoPilotManuallyStopped, resolveCanonicalCoPilotSettings } from '../assistants/co-pilot';
import { type SmartSettingsPlan } from '../assistants/strategy-planner';
import { applyHighRiskCoPilotSettingsPatch } from './settings-hub';
import {
  certaintyLabel, GI_STATE_BOUND_BUTTON_KINDS, type GIAnswerMeta, type GIAnswerSection, type GICertainty, type GIClaim, type GIDiagnostics,
  type GIFingerprintMap, isGIAnswerStale,
} from '../advice/game-intelligence-2';
import { type GI3ActionAlignment } from '../advice/game-intelligence-3';
import { type NationalPriorityActionAlignment } from '../world/national-priorities';
import { type economicGeographyActionAlignment } from '../world/economic-geography';
import { type stateCapacityActionAlignment } from '../world/state-capacity';
import { type publicFinanceActionAlignment } from '../world/public-finance';
import { type householdActionAlignment } from '../world/households';
import { withRenderCount } from '../core/state-slices';
import { v99FreeMovesBeforeEndTurn, v99IsRolledAction, v99TruthfulDebtCards, v99WhyDoItLine } from '../advice/trustworthy-advice';
import { v101ControlBarIsCompact } from '../saves/first-run-and-save-safety';
import { v110LabTotals } from './find-anything';
import { v111FreeMoneyBeforeEndTurn } from '../data/foundations-v111';
import { atlasMany } from '../play/atlas-quotes';
import { adviserMoveOf } from '../play/adviser-moves';
// </imports>
// ============================================================================
// SECTION 20B: V9 EXPERIENCE UNIFICATION
// ----------------------------------------------------------------------------
// PLAY / INTELLIGENCE / LAB, the Contextual Action System, Unified Game
// Intelligence and the single Human + AI Control Model.
//
// Everything in this section is an orchestration / presentation / authority-
// reading layer. It never re-implements legality, execution, planning or
// authority:
//   - who may act       -> canonical coPilotSettings via resolveCanonicalCoPilotSettings
//                          + mapTechnicalSettingsToConceptualMode + takeover sessions
//   - what is legal     -> Co-Pilot candidate generator / rankContextualRecommendations
//   - executing a move  -> the existing human "Do" path (executeIntentRecommendation)
//   - answering         -> Ask-the-Game engine (processAskGameQuery via useAskGameAIState)
//   - navigation        -> IntentNavAction / resolveIntentNavToUiPatch / navigateToSettings
// ============================================================================

export type ExperienceLayer = 'play' | 'intelligence' | 'lab';

export const EXPERIENCE_LAYERS: readonly ExperienceLayer[] = ['play', 'intelligence', 'lab'] as const;

export const EXPERIENCE_LAYER_META: Record<ExperienceLayer, { label: string; icon: string; description: string }> = {
  play: { label: 'PLAY', icon: '🎮', description: 'Play the match: objective, status and the actions that matter now.' },
  intelligence: { label: 'INTELLIGENCE', icon: '🧠', description: 'Understand, plan, ask questions and choose how much the AI helps.' },
  lab: { label: 'LAB', icon: '🧪', description: 'Advanced configuration: AI engines, team systems, automation, replay and diagnostics.' }
};

export function sanitizeExperienceLayer(value: unknown): ExperienceLayer {
  return value === 'intelligence' || value === 'lab' ? value : 'play';
}

// ----------------------------------------------------------------------------
// 1. ONE CONTROL MODEL FOR HUMAN + AI
// ----------------------------------------------------------------------------

export type PlayerControlMode = 'manual' | 'advisor' | 'assistant' | 'rescue' | 'autonomous';

export const PLAYER_CONTROL_MODES: readonly PlayerControlMode[] = ['manual', 'advisor', 'assistant', 'rescue', 'autonomous'] as const;

export interface PlayerControlModeMeta {
  label: string;
  icon: string;
  /** Canonical conceptual Co-Pilot mode (smartSettingsProfile.coPilotMode). */
  conceptual: CoPilotUiConceptualMode;
  /** Matching Game Assistant level so the Settings Hub stays in agreement. */
  assistanceLevel: AssistanceLevel;
  /** Relative authority, used only to decide whether a change needs explicit confirmation. */
  authorityRank: number;
  summary: string;
  whoActs: string;
  /** Moving INTO this mode is a meaningful authority increase and needs an explicit confirm. */
  requiresConfirmation: boolean;
}

export const PLAYER_CONTROL_MODE_META: Record<PlayerControlMode, PlayerControlModeMeta> = {
  manual: {
    label: 'Manual',
    icon: '👤',
    conceptual: 'off',
    assistanceLevel: 'off',
    authorityRank: 0,
    summary: 'You play every action. Player Co-Pilot assistance is off (rival and teammate AI are unaffected).',
    whoActs: 'You execute everything.',
    requiresConfirmation: false
  },
  advisor: {
    label: 'Advisor',
    icon: '💡',
    conceptual: 'advisor',
    assistanceLevel: 'guide',
    authorityRank: 1,
    summary: 'Co-Pilot recommends and explains. It never acts for you.',
    whoActs: 'You execute; the AI only advises.',
    requiresConfirmation: false
  },
  assistant: {
    label: 'Assistant',
    icon: '🤝',
    conceptual: 'active_assistant',
    assistanceLevel: 'assist',
    authorityRank: 2,
    summary: 'Co-Pilot can prepare moves for you, but asks for your approval before anything executes.',
    whoActs: 'Shared: the AI proposes, you approve.',
    requiresConfirmation: false
  },
  rescue: {
    label: 'Rescue',
    icon: '🛟',
    conceptual: 'takeover_requested',
    assistanceLevel: 'copilot',
    authorityRank: 3,
    summary: 'You play. Co-Pilot takes over a turn when you ask, or steps in on a genuine emergency, then hands control back.',
    whoActs: 'You — unless a rescue is running.',
    requiresConfirmation: true
  },
  autonomous: {
    label: 'Autonomous',
    icon: '🤖',
    conceptual: 'autonomous_takeover',
    assistanceLevel: 'autonomous',
    authorityRank: 4,
    summary: 'After you press Start, Co-Pilot plays your turns within your permissions until you take control.',
    whoActs: 'Co-Pilot, until you take control.',
    requiresConfirmation: true
  }
};

export function mapConceptualModeToPlayerControlMode(conceptual?: string | null): PlayerControlMode {
  switch (conceptual) {
    case 'advisor': return 'advisor';
    case 'active_assistant': return 'assistant';
    case 'takeover_requested': return 'rescue';
    case 'autonomous_takeover': return 'autonomous';
    default: return 'manual';
  }
}

/** Same resolution order the Co-Pilot bootstrap / runtime use: gameSettings first, then state. */
export function resolveHumanCoPilotSettings(gameSettings: any, gameState?: any): CoPilotSettings {
  return resolveCanonicalCoPilotSettings(
    gameSettings?.coPilotSettings || gameState?.coPilotSettings || gameState?.gameSettings?.coPilotSettings,
    gameState,
    gameSettings
  );
}

/**
 * The ONE canonical reading of the player-facing control mode. It is derived from the runtime
 * technical authority (the thing the executor actually checks), never from a separate UI flag.
 */
export function resolvePlayerControlMode(gameSettings: any, gameState?: any): PlayerControlMode {
  const cp = resolveHumanCoPilotSettings(gameSettings, gameState);
  return mapConceptualModeToPlayerControlMode(mapTechnicalSettingsToConceptualMode(cp.coPilotEnabled, cp.authorityMode));
}

export function isPlayerControlAuthorityIncrease(from: PlayerControlMode, to: PlayerControlMode): boolean {
  return (PLAYER_CONTROL_MODE_META[to]?.authorityRank ?? 0) > (PLAYER_CONTROL_MODE_META[from]?.authorityRank ?? 0);
}

/**
 * Writes a control mode through the canonical high-risk Co-Pilot patch (the same function the HUD
 * "Start Co-Pilot" button uses). Only Co-Pilot keys and the matching profile fields change —
 * Guardian, Auto Mode and every other custom setting are left exactly as the player set them.
 * Changing the mode never starts execution: Autonomous still needs an explicit Start.
 */
export function applyPlayerControlModeToSettings(prev: GameSettingsState, mode: PlayerControlMode): GameSettingsState {
  const meta = PLAYER_CONTROL_MODE_META[mode] || PLAYER_CONTROL_MODE_META.manual;
  const profile = prev.smartSettingsProfile || createDefaultSmartSettingsProfile();
  const plan = {
    planId: `v9_control_${mode}`,
    timestamp: 0,
    profile: {
      ...profile,
      coPilotMode: meta.conceptual,
      assistanceLevel: meta.assistanceLevel,
      enabled: mode === 'manual' ? profile.enabled : true
    },
    changes: [],
    conflicts: [],
    autoModeBoundaries: {},
    fairnessSummary: '',
    summary: `Control mode → ${meta.label}`
  } as unknown as SmartSettingsPlan;
  const patched = applyHighRiskCoPilotSettingsPatch(prev, plan);
  const mapped = mapConceptualModeToTechnicalSettings(meta.conceptual);
  const nextCoPilot = sanitizeCoPilotSettings(patched.coPilotSettings);
  nextCoPilot.coPilotEnabled = mapped.coPilotEnabled;
  nextCoPilot.authorityMode = mapped.authorityMode;
  const next: GameSettingsState = { ...patched, coPilotSettings: nextCoPilot };
  // resolveCanonicalCoPilotSettings treats a top-level coPilotEnabled === false as a hard disable,
  // so the legacy mirror keys must agree with the canonical nested settings whenever they exist.
  if (Object.prototype.hasOwnProperty.call(prev, 'coPilotEnabled') || Object.prototype.hasOwnProperty.call(prev, 'coPilotAuthorityMode')) {
    next.coPilotEnabled = mapped.coPilotEnabled;
    next.coPilotAuthorityMode = mapped.authorityMode;
  }
  return next;
}

export type PlayerControlPhase =
  | 'not_applicable'
  | 'manual'
  | 'advisor'
  | 'assistant_ready'
  | 'assistant_waiting_approval'
  | 'rescue_available'
  | 'rescue_active'
  | 'autonomous_ready'
  | 'autonomous_active'
  | 'planning'
  | 'executing'
  | 'waiting_other_actor'
  | 'paused'
  | 'stopped_manually'
  | 'objective_completed'
  | 'blocked'
  | 'session_ended'
  | 'session_failed';

export type PlayerControlOwner = 'human' | 'copilot' | 'shared' | 'other_actor' | 'ai_only';
export type PlayerControlTone = 'human' | 'shared' | 'copilot' | 'waiting' | 'warning' | 'neutral';

export interface PlayerControlState {
  mode: PlayerControlMode;
  modeLabel: string;
  modeIcon: string;
  /** Raw technical authority — shown only in LAB / diagnostics. */
  technicalAuthority: CoPilotAuthorityMode;
  phase: PlayerControlPhase;
  owner: PlayerControlOwner;
  tone: PlayerControlTone;
  icon: string;
  headline: string;
  detail: string;
  isHumanTurn: boolean;
  objective: string | null;
  actionProgress: { current: number; total: number } | null;
  currentActionLabel: string | null;
  sessionScopeLabel: string | null;
  canTakeControl: boolean;
  canStart: boolean;
  startLabel: string | null;
  canResume: boolean;
  /** True while Co-Pilot owns (or is holding) the human actor's turn. */
  copilotHoldsControl: boolean;
}

export interface PlayerControlStateInput {
  gameSettings: any;
  gameState: any;
  takeoverSession: CoPilotTakeoverSession | null | undefined;
  isHumanTurn: boolean;
  currentActorName?: string;
  pendingProposal?: boolean;
  manualOverride?: boolean;
  canStartAutonomous?: boolean;
  /** An explicit Start is in its paint chain (session not created yet) — it must be cancellable. */
  startPending?: boolean;
  apUsed?: number;
  apTotal?: number;
  isAiOnlyMatch?: boolean;
}

const V9_FINISHED_SESSION_STATUSES: readonly string[] = ['disabled', 'terminated', 'completed', 'failed'];

export function describeTakeoverScope(session: CoPilotTakeoverSession | null | undefined): string | null {
  if (!session) return null;
  const max = session.maxTurnsAllowed;
  if (session.scope === 'current_turn') return 'This turn only';
  if (session.scope === 'single_action') return 'One action';
  if (session.scope === 'continuous' || !max || max === Infinity || max >= 999) return 'Until you take control';
  return `${Math.max(0, max - (session.currentTurnCount || 0))} turn(s) left`;
}

/**
 * Single normalized selector for "who controls the human actor right now". Every V9 surface
 * (status bar, Intelligence control card, answers) reads this, so they cannot disagree.
 */
export function derivePlayerControlState(input: PlayerControlStateInput): PlayerControlState {
  const mode = resolvePlayerControlMode(input.gameSettings, input.gameState);
  const meta = PLAYER_CONTROL_MODE_META[mode];
  const cp = resolveHumanCoPilotSettings(input.gameSettings, input.gameState);
  const session = input.takeoverSession || null;
  const isHumanTurn = Boolean(input.isHumanTurn);
  const otherName = input.currentActorName || 'Another player';
  const executableMode = (mode === 'rescue' || mode === 'autonomous') && isCoPilotAuthorityExecutable(cp);
  const total = Math.max(0, Number(input.apTotal) || 0);
  const used = Math.max(0, Number(input.apUsed) || 0);
  const base: PlayerControlState = {
    mode,
    modeLabel: meta.label,
    modeIcon: meta.icon,
    technicalAuthority: cp.coPilotEnabled ? cp.authorityMode : 'off',
    phase: 'manual',
    owner: 'human',
    tone: 'human',
    icon: '🟢',
    headline: "YOU'RE PLAYING",
    detail: '',
    isHumanTurn,
    objective: null,
    actionProgress: null,
    currentActionLabel: null,
    sessionScopeLabel: null,
    canTakeControl: false,
    canStart: false,
    startLabel: null,
    canResume: false,
    copilotHoldsControl: false
  };

  if (input.isAiOnlyMatch) {
    return {
      ...base,
      phase: 'not_applicable',
      owner: 'ai_only',
      tone: 'neutral',
      icon: '🎥',
      headline: 'AI VS AI',
      detail: 'Every actor is AI-controlled, so the human control model does not apply to this match.'
    };
  }

  const manuallyStopped = Boolean(session && isCoPilotManuallyStopped(session));
  const finished = Boolean(session && V9_FINISHED_SESSION_STATUSES.includes(session.status));
  const live = Boolean(session && !manuallyStopped && !finished && session.status !== 'interrupted');
  const rescueSession = Boolean(session && (session.scope === 'current_turn' || cp.authorityMode === 'automatic_rescue'));

  if (live && session) {
    const display = getCoPilotRuntimeDisplayState(session, isHumanTurn, otherName);
    const common: PlayerControlState = {
      ...base,
      objective: session.activeObjective?.description || null,
      sessionScopeLabel: describeTakeoverScope(session),
      canTakeControl: true,
      copilotHoldsControl: true,
      actionProgress: total > 0 ? { current: Math.min(total, used + (isHumanTurn ? 1 : 0)), total } : null,
      currentActionLabel: display.currentActionName || null
    };
    if (!isHumanTurn) {
      return {
        ...common,
        phase: 'waiting_other_actor',
        owner: 'other_actor',
        tone: 'waiting',
        icon: '⏳',
        headline: 'CO-PILOT WAITING',
        detail: session.scope === 'current_turn' || session.scope === 'single_action'
          ? `${otherName} is taking their turn. The rescue turn is done — control returns to you when your turn starts.`
          : `${otherName} is taking their turn. Your Co-Pilot resumes automatically when control returns to you.`,
        actionProgress: null
      };
    }
    if (session.status === 'awaiting_approval') {
      return {
        ...common,
        phase: 'assistant_waiting_approval',
        owner: 'shared',
        tone: 'shared',
        icon: '✋',
        headline: 'SHARED CONTROL',
        detail: 'Co-Pilot is waiting for your approval before it acts.'
      };
    }
    if (session.status === 'blocked') {
      return {
        ...common,
        phase: 'blocked',
        owner: 'copilot',
        tone: 'warning',
        icon: '⚠️',
        headline: rescueSession ? 'CO-PILOT RESCUE' : 'CO-PILOT CONTROLLING',
        detail: session.lastActionError ? `Blocked: ${session.lastActionError}` : 'Co-Pilot has no permitted legal action right now.'
      };
    }
    // Phase is read from the session's own status: the runtime display folds 'active' into
    // 'executing', which would hide the difference between "in control" and "running an action".
    const st = session.status;
    const phase: PlayerControlPhase = (st === 'executing' || st === 'verifying' || st === 'ending_player_turn' || st === 'completing')
      ? 'executing'
      : (st === 'planning' || st === 'replanning' || st === 'resuming')
        ? 'planning'
        : (rescueSession ? 'rescue_active' : 'autonomous_active');
    return {
      ...common,
      phase,
      owner: 'copilot',
      tone: 'copilot',
      icon: rescueSession ? '🛟' : '🤖',
      headline: rescueSession ? 'CO-PILOT RESCUE' : 'CO-PILOT CONTROLLING',
      detail: display.phaseDescription || 'Co-Pilot is playing your turn.'
    };
  }

  if (input.startPending && !manuallyStopped && isHumanTurn) {
    return {
      ...base,
      phase: 'planning',
      owner: 'copilot',
      tone: 'copilot',
      icon: mode === 'rescue' ? '🛟' : '🤖',
      headline: 'CO-PILOT STARTING',
      detail: 'Co-Pilot is starting. Take Control cancels it before any action runs.',
      canTakeControl: true,
      copilotHoldsControl: true
    };
  }

  if (input.pendingProposal) {
    return {
      ...base,
      phase: 'assistant_waiting_approval',
      owner: 'shared',
      tone: 'shared',
      icon: '✋',
      headline: 'SHARED CONTROL',
      detail: 'Co-Pilot proposed a move and is waiting for your approval. Nothing runs until you decide.'
    };
  }

  const turnNote = isHumanTurn ? '' : ` ${otherName} is taking their turn.`;

  if (manuallyStopped || (input.manualOverride && (!session || finished))) {
    const canResume = executableMode && Boolean(session) && manuallyStopped;
    const startable = !canResume && isHumanTurn && (mode === 'rescue' || mode === 'autonomous');
    return {
      ...base,
      phase: 'stopped_manually',
      detail: `You took control. Co-Pilot will not act until you resume or start it again.${turnNote}`,
      canResume,
      canStart: startable,
      startLabel: startable ? (mode === 'rescue' ? 'Take Over This Turn' : 'Start Co-Pilot') : null
    };
  }

  if (session && session.status === 'interrupted') {
    return {
      ...base,
      phase: 'paused',
      detail: `Co-Pilot is paused and not executing. You are in control.${turnNote}`,
      canResume: executableMode
    };
  }

  let endPhase: PlayerControlPhase | null = null;
  let endNote: string | null = null;
  if (session && session.status === 'completed') {
    endPhase = session.returnReason === 'objective_completed' ? 'objective_completed' : 'session_ended';
    endNote = session.returnReason === 'objective_completed'
      ? `Co-Pilot objective complete${session.activeObjective?.description ? ` (${session.activeObjective.description})` : ''} — control returned to you.`
      : 'Co-Pilot session finished — control returned to you.';
  } else if (session && session.status === 'failed') {
    endPhase = 'session_failed';
    endNote = `Co-Pilot stopped safely (${session.lastActionError || 'an action failed validation'}). You are in control.`;
  } else if (session && session.status === 'terminated') {
    endPhase = 'session_ended';
    endNote = 'Co-Pilot session ended. You are in control.';
  }

  const withEnd = (state: PlayerControlState): PlayerControlState => (
    endPhase ? { ...state, phase: endPhase, detail: `${endNote}${turnNote}` } : { ...state, detail: `${state.detail}${turnNote}` }
  );

  switch (mode) {
    case 'advisor':
      return withEnd({ ...base, phase: 'advisor', detail: 'AI: Advisor — it recommends and explains; you make every move.' });
    case 'assistant':
      return withEnd({
        ...base,
        phase: 'assistant_ready',
        owner: 'shared',
        tone: 'shared',
        icon: '🟣',
        headline: 'SHARED CONTROL',
        detail: 'You play. Co-Pilot may propose moves and always asks before acting.'
      });
    case 'rescue':
      return withEnd({
        ...base,
        phase: 'rescue_available',
        detail: executableMode
          ? 'Rescue ready — Co-Pilot takes over only when you ask or a real emergency hits.'
          : 'Rescue selected, but its canonical rescue switch is off — review it in LAB → Co-Pilot.',
        canStart: isHumanTurn,
        startLabel: 'Take Over This Turn'
      });
    case 'autonomous':
      return withEnd({
        ...base,
        phase: 'autonomous_ready',
        detail: 'Autonomous is armed — Co-Pilot starts only when you press Start.',
        canStart: Boolean(input.canStartAutonomous ?? isHumanTurn),
        startLabel: 'Start Co-Pilot'
      });
    case 'manual':
    default:
      return withEnd({ ...base, phase: 'manual', detail: 'Manual — player Co-Pilot assistance is off.' });
  }
}

// ----------------------------------------------------------------------------
// 2. CONTEXTUAL ACTION SYSTEM
// ----------------------------------------------------------------------------

export type ContextualActionUrgency = 'critical' | 'high' | 'normal' | 'low';

export type ContextualActionExecution =
  | { kind: 'copilot_candidate'; candidate: any }
  | { kind: 'navigate'; nav: IntentNavAction }
  | { kind: 'end_turn' };

export interface ContextualActionScoreFactor {
  factor: string;
  points: number;
}

/** Canonical Contextual Action Candidate — a ranked, explainable pointer at a REAL game action. */
export interface ContextualActionCandidate {
  id: string;
  actionType: string;
  label: string;
  description: string;
  category: string;
  icon: string;
  navigation: IntentNavAction | null;
  /** Route into the canonical executor / navigator. Never a re-implementation of the effect. */
  execution: ContextualActionExecution | null;
  legal: boolean;
  blockReason: string | null;
  relevance: number;
  urgency: ContextualActionUrgency;
  benefit: string | null;
  risk: string | null;
  costEstimate: number | null;
  apCost: number | null;
  objectiveRelation: string | null;
  reasons: string[];
  evidence: string[];
  sourceSystem: string;
  confidence: number | null;
  requiresConfirmation: boolean;
  scoreBreakdown: ContextualActionScoreFactor[];
  /** GI3: alignment with the active strategy (metadata only — legality is decided before this). */
  strategyAlignment?: GI3ActionAlignment | null;
  /** V10.7: alignment with a live national priority (metadata only). */
  nationalPriorityAlignment?: NationalPriorityActionAlignment | null;
  /** V10.8: location & cluster fit (metadata only). */
  economicGeographyAlignment?: ReturnType<typeof economicGeographyActionAlignment> | null;
  /** V10.11: state capacity & coordination fit (metadata only — never legality). */
  stateCapacityAlignment?: ReturnType<typeof stateCapacityActionAlignment> | null;
  /** V10.12: public finance & fiscal headroom fit (metadata only — never legality). */
  publicFinanceAlignment?: ReturnType<typeof publicFinanceActionAlignment> | null;
  /** V10.13: household living standards, affordability & essential access fit (metadata only — never legality). */
  householdAlignment?: ReturnType<typeof householdActionAlignment> | null;
  /** Background AI: its own ranking of this canonical action and why (metadata only — never legality). */
  backgroundRank?: number | null;
  backgroundReason?: string | null;
  backgroundStrategicAlignment?: number | null;
  backgroundRisk?: number | null;
  /** V11.4: what the adviser would do now. It stands first, whatever the points of the others. */
  leads?: boolean;
}

export interface ContextualSurfaceInput {
  id: string;
  label: string;
  icon: string;
  target: IntentNavTarget;
  category: string;
  legal: boolean;
  blockReason?: string | null;
}

export interface ContextualActionInput {
  /** Output of the canonical rankContextualRecommendations (already legality-filtered). */
  rankedRecommendations: ContextualRecommendation[];
  /** Co-Pilot candidates the canonical validator rejected (isValid === false). */
  invalidCandidates?: any[];
  objective: CurrentObjective | null;
  attention: PlayerAttentionSnapshot | null;
  apRemaining: number;
  isHumanTurn: boolean;
  surfaces?: ContextualSurfaceInput[];
  /** V11.4: the list is the adviser's. When none of its moves leads, the adviser would end the day. */
  adviser?: boolean;
}

export interface ContextualActionSet {
  recommended: ContextualActionCandidate | null;
  useful: ContextualActionCandidate[];
  available: ContextualActionCandidate[];
  blocked: ContextualActionCandidate[];
  /** Every actionable candidate in rank order (recommended + useful + the rest). */
  ranked: ContextualActionCandidate[];
  /** Stable signature of the ranking — identical relevant state always yields the same value. */
  fingerprint: string;
}

const CONTEXTUAL_ACTION_ICONS: Record<string, string> = {
  travel: '✈️', challenge: '🎯', sell: '💰', market: '💰', buy: '🛍️', craft: '🔨', invest: '🏦', loan: '🏦',
  contract: '📜', infrastructure: '🏗️', expedition: '🧭', relic: '🗿', sabotage: '🕵️', deposit: '🏛️', region: '🏛️',
  equipment: '🛒', negotiat: '🤝', treasury: '🏦', governance: '🏛️', override: '➕', end_turn: '⏭️', rest: '😴', gather: '⛏️'
};

export function iconForContextualAction(actionType: string, category?: string): string {
  const blob = `${actionType || ''} ${category || ''}`.toLowerCase();
  for (const key of Object.keys(CONTEXTUAL_ACTION_ICONS)) {
    if (blob.includes(key)) return CONTEXTUAL_ACTION_ICONS[key];
  }
  return '▶️';
}

function contextualTokens(text: string): string[] {
  return String(text || '').toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length > 3);
}

/** Does this candidate directly address the current attention signal? (pure, explainable) */
export function contextualCandidateAddressesAttention(candidate: any, attention: PlayerAttentionSnapshot | null): boolean {
  if (!candidate || !attention || attention.state === 'good') return false;
  const label = String(attention.label || '').toLowerCase();
  const blob = `${candidate.actionType || ''} ${candidate.category || ''} ${candidate.title || ''}`.toLowerCase();
  const cashDelta = Number(candidate.expectedStateDelta?.cashDelta || 0);
  if (label.includes('bankrupt') || label.includes('liquidity') || label.includes('cash')) {
    // Borrowing adds debt, so it only counts as a fix for a genuine (critical) cash emergency.
    const borrowing = /loan|credit|borrow/.test(blob);
    if (v99IsRolledAction(candidate.actionType, candidate.parameters)) return false; // V9.9 (SECTION 20AR): a wager can lose — it is not a fix for tight cash
    return cashDelta > 0 && (!borrowing || attention.state === 'critical');
  }
  if (label.includes('contract')) return blob.includes('contract');
  if (label.includes('expedition')) return blob.includes('expedition') || blob.includes('supplies');
  if (label.includes('region')) return blob.includes('deposit') || blob.includes('region');
  if (label.includes('teammate')) return blob.includes('give') || blob.includes('treasury') || blob.includes('support');
  return false;
}

function describeContextualRisk(riskFactor: number): string | null {
  if (!Number.isFinite(riskFactor) || riskFactor <= 0) return null;
  if (riskFactor >= 60) return `High risk (${Math.round(riskFactor)}/100)`;
  if (riskFactor >= 30) return `Moderate risk (${Math.round(riskFactor)}/100)`;
  return `Low risk (${Math.round(riskFactor)}/100)`;
}

function compareContextualCandidates(a: ContextualActionCandidate, b: ContextualActionCandidate): number {
  if (b.relevance !== a.relevance) return b.relevance - a.relevance;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * Builds the ranked contextual action set. Pure and deterministic: no randomness, no Date.now,
 * ties broken by id. Ranking controls VISIBILITY and ORDER only — executing any candidate still
 * goes through the canonical executor, which re-validates legality, AP, cash reserves, spending
 * caps, Guardian and Co-Pilot permissions at execution time.
 */
export function buildContextualActionSet(input: ContextualActionInput): ContextualActionSet {
  const objective = input.objective || null;
  const attention = input.attention || null;
  const apRemaining = Math.max(0, Number(input.apRemaining) || 0);
  const attentionActive = Boolean(attention && attention.state !== 'good');
  const urgencyBoost = attention?.state === 'critical' ? 25 : attentionActive ? 10 : 0;
  const actionable: ContextualActionCandidate[] = [];
  const seenIds = new Set<string>();

  for (const rec of input.rankedRecommendations || []) {
    const c = rec?.candidate || {};
    const id = String(rec?.id || c.id || `${rec?.actionType}_${c.targetId || ''}`);
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);
    const told = adviserMoveOf(c), settled = typeof rec.settled === 'number' ? rec.settled : null; // V11.4: the adviser's own list needs no points
    const utility = Math.round(Number(c.utilityScore || 0));
    const alignment = Math.round(Number(rec.objectiveAlignment || 0));
    const riskPenalty = Math.round(Number(c.riskFactor || 0) * 0.15);
    const addressesAttention = contextualCandidateAddressesAttention(c, attention);
    const breakdown: ContextualActionScoreFactor[] = [{ factor: 'Co-Pilot strategic value', points: utility }];
    if (alignment) breakdown.push({ factor: objective ? `Advances goal: ${objective.title}` : 'Advances current goal', points: alignment });
    if (riskPenalty) breakdown.push({ factor: 'Risk', points: -riskPenalty });
    const strat = rec.strategyAlignment || null;
    const stratPoints = strat ? Math.round(strat.score * 0.6) : 0;
    if (strat && stratPoints) breakdown.push({ factor: stratPoints > 0 ? `Strategy fit (${strat.label}): ${strat.reason}` : `Strategy conflict: ${strat.reason}`, points: stratPoints });
    const npA = rec.nationalPriorityAlignment || null; const npPoints = npA ? Math.round(npA.score * 0.25) : 0;
    if (npA && npPoints) breakdown.push({ factor: npPoints > 0 ? `National priority: ${npA.reason}` : `National priority tension: ${npA.reason}`, points: npPoints });
    const egA = rec.economicGeographyAlignment || null; const egPoints = egA ? Math.round(egA.score * 0.25) : 0;
    if (egA && egPoints) breakdown.push({ factor: egPoints > 0 ? `Location fit: ${egA.reason}` : `Location constraint: ${egA.reason}`, points: egPoints });
    const scA = rec.stateCapacityAlignment || null; const scPoints = scA ? Math.round(scA.score * 0.25) : 0;
    if (scA && scPoints) breakdown.push({ factor: scPoints > 0 ? `Delivery fit: ${scA.reason}` : `Implementation load: ${scA.reason}`, points: scPoints });
    const pfA = rec.publicFinanceAlignment || null; const pfPoints = pfA ? Math.round(pfA.scoreDelta * 0.2) : 0;
    if (pfA && pfPoints) breakdown.push({ factor: pfPoints > 0 ? `Fiscal fit: ${pfA.reason}` : `Fiscal caution: ${pfA.reason}`, points: pfPoints });
    const hhA = rec.householdAlignment || null; const hhPoints = hhA ? Math.round(hhA.relevanceDelta * 0.25) : 0;
    if (hhA && hhPoints) breakdown.push({ factor: hhPoints > 0 ? `Household impact: ${hhA.reason}` : `Concentration strain: ${hhA.reason}`, points: hhPoints });
    if (addressesAttention && urgencyBoost) breakdown.push({ factor: `Addresses: ${attention?.label}`, points: urgencyBoost });
    const relevance = settled ?? breakdown.reduce((sum, f) => sum + f.points, 0);
    const cost = Number(rec.costEstimate || 0);
    const cashDelta = Number(c.expectedStateDelta?.cashDelta || 0);
    const reasons = [...(rec.whyPoints || [])];
    if (addressesAttention && attention) reasons.unshift(`addresses ${attention.label.toLowerCase()}: ${attention.detail}`);
    actionable.push({
      id,
      actionType: String(rec.actionType || c.actionType || 'action'),
      label: String(rec.title || c.title || 'Action'),
      description: String(c.description || c.expectedOutcome || ''),
      category: String(c.category || rec.actionType || 'action'),
      icon: iconForContextualAction(String(rec.actionType || ''), String(c.category || '')),
      navigation: deriveRelevantNavigationTarget(`${rec.actionType || ''} ${c.category || ''}`),
      execution: { kind: 'copilot_candidate', candidate: c },
      legal: true,
      blockReason: null,
      relevance,
      urgency: addressesAttention && attention?.state === 'critical' ? 'critical' : relevance >= 80 ? 'high' : 'normal',
      benefit: told ? null : cashDelta > 0 && !v99IsRolledAction(c.actionType, c.parameters) ? `Expected +$${Math.round(cashDelta).toLocaleString('en-AU')}` : (c.expectedOutcome || null), // V9.9 (SECTION 20AR): a wager shows its odds and stakes, not an average dressed as a result
      risk: told ? null : describeContextualRisk(Number(c.riskFactor || 0)),
      costEstimate: cost > 0 ? cost : 0,
      apCost: rec.actionType === 'action_override' && told ? null : Number(rec.apCost ?? c.apCost ?? 1),
      objectiveRelation: alignment > 0 && objective ? `Supports your goal: ${objective.title}` : null,
      reasons,
      evidence: told ? ['Worked out by the rules of the match for the position as it stands. No dice were rolled for it.'] : [
        `Co-Pilot candidate scoring — utility ${utility}, risk ${Math.round(Number(c.riskFactor || 0))}, reward ${Math.round(Number(c.rewardScore || 0))}`,
        `Passed the canonical legality filter: ${rec.apCost ?? 1} AP${cost > 0 ? `, $${cost.toLocaleString('en-AU')}` : ', no cash cost'} (you have ${apRemaining} AP)`
      ],
      sourceSystem: told ? 'Adviser' : 'Co-Pilot action candidates',
      confidence: told ? null : Number.isFinite(Number(c.rewardScore)) ? Math.max(0, Math.min(1, Number(c.rewardScore) / 100)) : null,
      requiresConfirmation: false,
      scoreBreakdown: told ? [] : breakdown,
      ...(told?.leads ? { leads: true } : {}),
      strategyAlignment: strat,
      nationalPriorityAlignment: npA,
      economicGeographyAlignment: egA,
      stateCapacityAlignment: scA,
      publicFinanceAlignment: pfA,
      householdAlignment: hhA
    });
  }
  v99TruthfulDebtCards(actionable); // V9.9 (SECTION 20AR, W3F1): a loan's card shows its terms, a repayment what it pays — never "Expected +$500"

  if (attentionActive && attention?.navigation) {
    const nav = attention.navigation;
    const id = `attention_${nav.target}`;
    if (!seenIds.has(id)) {
      seenIds.add(id);
      const points = attention.state === 'critical' ? 60 : 30;
      actionable.push({
        id,
        actionType: `open_${nav.target}`,
        label: nav.label,
        description: attention.detail,
        category: 'attention',
        icon: attention.state === 'critical' ? '⚠️' : '❗',
        navigation: nav,
        execution: { kind: 'navigate', nav },
        legal: true,
        blockReason: null,
        relevance: points,
        urgency: attention.state === 'critical' ? 'critical' : 'high',
        benefit: null,
        risk: null,
        costEstimate: null,
        apCost: 0,
        objectiveRelation: null,
        reasons: [`${attention.label}: ${attention.detail}`],
        evidence: [`Player attention monitor classified your position as "${attention.state.replace(/_/g, ' ')}" (${attention.label}).`],
        sourceSystem: 'Player attention monitor',
        confidence: null,
        requiresConfirmation: false,
        scoreBreakdown: [{ factor: `Attention: ${attention.label}`, points }]
      });
    }
  }

  const nextStep = objective?.recommendedNextStep || null;
  if (nextStep?.navigation) {
    const alreadyCovered = actionable.some(a => a.execution?.kind === 'copilot_candidate' && nextStep.actionType && a.actionType === nextStep.actionType);
    const id = `objective_${nextStep.id || nextStep.navigation.target}`;
    if (!alreadyCovered && !seenIds.has(id)) {
      seenIds.add(id);
      actionable.push({
        id,
        actionType: nextStep.actionType || `open_${nextStep.navigation.target}`,
        label: nextStep.label,
        description: nextStep.detail || `Next step toward ${objective?.title || 'your goal'}.`,
        category: 'objective',
        icon: '🎯',
        navigation: nextStep.navigation,
        execution: { kind: 'navigate', nav: nextStep.navigation },
        legal: true,
        blockReason: null,
        relevance: 35,
        urgency: 'normal',
        benefit: null,
        risk: null,
        costEstimate: null,
        apCost: null,
        objectiveRelation: objective ? `Next step toward ${objective.title}` : null,
        reasons: [`next step toward ${objective?.title || 'your current goal'}`],
        evidence: [`Current objective "${objective?.title}" — ${objective?.progress.completed}/${objective?.progress.total} requirements met.`],
        sourceSystem: 'Current objective',
        confidence: null,
        requiresConfirmation: false,
        scoreBreakdown: [{ factor: 'Next objective step', points: 35 }]
      });
    }
  }

  const executableCount = actionable.filter(a => a.execution?.kind === 'copilot_candidate').length;
  if (input.isHumanTurn && (apRemaining <= 0 || executableCount === 0)) {
    const noAp = apRemaining <= 0;
    actionable.push({
      id: 'end_turn',
      actionType: 'end_turn',
      label: 'End Turn',
      description: noAp ? 'You have no Action Points left this turn.' : 'No scored legal action is available right now.',
      category: 'turn',
      icon: '⏭️',
      navigation: null,
      execution: { kind: 'end_turn' },
      legal: true,
      blockReason: null,
      relevance: noAp ? 1000 : 5,
      urgency: noAp ? 'high' : 'low',
      benefit: null,
      risk: null,
      costEstimate: 0,
      apCost: 0,
      objectiveRelation: null,
      reasons: [noAp ? 'no Action Points left — ending your turn is the only move' : 'nothing legal scored well enough to recommend'],
      evidence: [`Action points remaining: ${apRemaining}.`],
      sourceSystem: 'Turn structure',
      confidence: null,
      requiresConfirmation: false,
      scoreBreakdown: [{ factor: noAp ? 'No Action Points left' : 'Fallback', points: noAp ? 1000 : 5 }],
      ...(input.adviser && !actionable.some(a => a.leads) ? { leads: true } : {})
    });
  }

  v99FreeMovesBeforeEndTurn(actionable); // V9.9 (SECTION 20AR, W4A — f3-01): the free retry leads; End Turn is "the only move" only when it is
  v111FreeMoneyBeforeEndTurn(actionable); // V11.1: goods are sold before the day ends
  actionable.sort((a, b) => Number(b.leads === true) - Number(a.leads === true) || compareContextualCandidates(a, b)); // V11.4: the adviser's move first
  const recommended = actionable[0] || null;
  const useful = actionable.slice(1, 4);

  // Blocked-but-important: canonical validator rejections that would beat what you can do now,
  // or that speak to your goal. The block itself is the useful information ("need $X more").
  const topUtility = input.adviser ? 100 : Number((input.rankedRecommendations?.[0]?.candidate as any)?.utilityScore || 0); // V11.4: nothing "scores higher" than the adviser's move; what speaks to your goal is still named
  const objTokens = new Set(contextualTokens(`${objective?.title || ''} ${objective?.recommendedNextStep?.label || ''}`));
  const blocked: ContextualActionCandidate[] = [];
  const invalid = [...(input.invalidCandidates || [])]
    .filter((c: any) => c && c.isValid === false && c.invalidationReason)
    .sort((a: any, b: any) => (Number(b.utilityScore || 0) - Number(a.utilityScore || 0)) || String(a.id || '').localeCompare(String(b.id || '')));
  for (const c of invalid) {
    if (blocked.length >= 2) break;
    const utility = Number(c.utilityScore || 0);
    const aligned = contextualTokens(`${c.title || ''} ${c.actionType || ''}`).some(t => objTokens.has(t));
    if (!(utility > topUtility || aligned)) continue;
    const id = `blocked_${c.id || c.actionType}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);
    const reason = String(c.invalidationReason);
    blocked.push({
      id,
      actionType: String(c.actionType || 'action'),
      label: String(c.title || c.actionType || 'Action'),
      description: String(c.description || ''),
      category: String(c.category || 'action'),
      icon: iconForContextualAction(String(c.actionType || ''), String(c.category || '')),
      navigation: deriveRelevantNavigationTarget(`${c.title || ''} ${c.actionType || ''} ${reason}`),
      execution: null,
      legal: false,
      blockReason: reason,
      relevance: Math.round(utility * 0.5),
      urgency: 'low',
      benefit: Number(c.expectedStateDelta?.cashDelta || 0) > 0 ? `Would be worth +$${Math.round(Number(c.expectedStateDelta.cashDelta)).toLocaleString('en-AU')}` : (c.expectedOutcome || null),
      risk: describeContextualRisk(Number(c.riskFactor || 0)),
      costEstimate: Number(c.costEstimate || 0) || null,
      apCost: Number(c.apCost ?? 1),
      objectiveRelation: aligned && objective ? `Related to your goal: ${objective.title}` : null,
      reasons: [utility > topUtility ? 'scores higher than anything you can do right now' : 'relates to your current goal'],
      evidence: [`Canonical action validation rejected it: ${reason}`, `Co-Pilot utility score ${Math.round(utility)}.`],
      sourceSystem: 'Co-Pilot action validation',
      confidence: null,
      requiresConfirmation: false,
      scoreBreakdown: [{ factor: 'Co-Pilot strategic value (blocked)', points: Math.round(utility * 0.5) }]
    });
  }

  const shownTargets = new Set(actionable.map(a => a.navigation?.target).filter(Boolean) as string[]);
  const attentionTarget = attention?.navigation?.target;
  const objectiveTarget = nextStep?.navigation?.target;
  const available = (input.surfaces || [])
    .filter(s => s && s.legal && !shownTargets.has(s.target))
    .map((s, index) => {
      const factors: ContextualActionScoreFactor[] = [{ factor: 'Available this turn', points: 5 }];
      if (attentionActive && s.target === attentionTarget) factors.push({ factor: 'Matches current attention', points: 20 });
      if (s.target === objectiveTarget) factors.push({ factor: 'Matches objective step', points: 15 });
      const relevance = factors.reduce((sum, f) => sum + f.points, 0);
      const nav = navAction(s.target, s.label);
      const candidate: ContextualActionCandidate = {
        id: `surface_${s.id}`,
        actionType: `open_${s.target}`,
        label: s.label,
        description: `Open ${s.label}.`,
        category: s.category,
        icon: s.icon,
        navigation: nav,
        execution: { kind: 'navigate', nav },
        legal: true,
        blockReason: null,
        relevance: relevance - index * 0.01,
        urgency: 'low',
        benefit: null,
        risk: null,
        costEstimate: null,
        apCost: null,
        objectiveRelation: s.target === objectiveTarget && objective ? `Where the next step for ${objective.title} happens` : null,
        reasons: factors.slice(1).map(f => f.factor.toLowerCase()),
        evidence: ['Legal to open now (action bar availability).'],
        sourceSystem: 'Action bar',
        confidence: null,
        requiresConfirmation: false,
        scoreBreakdown: factors
      };
      return candidate;
    })
    .sort(compareContextualCandidates)
    .slice(0, 5);

  const fingerprint = [...actionable, ...blocked].map(a => `${a.id}:${Math.round(a.relevance * 100) / 100}`).join('|');
  return { recommended, useful, available, blocked, ranked: actionable, fingerprint };
}

export function findContextualCandidate(set: ContextualActionSet | null | undefined, id: string | null | undefined): ContextualActionCandidate | null {
  if (!set || !id) return null;
  return [...set.ranked, ...set.blocked, ...set.available].find(c => c.id === id) || null;
}

// ----------------------------------------------------------------------------
// 3. UNIFIED GAME INTELLIGENCE
// ----------------------------------------------------------------------------

export type GameIntelligenceButtonKind =
  | 'team_apply'
  | 'gi3_activate'
  | 'gi3_cancel'
  | 'gi3_control'
  | 'gi3_dismiss'
  | 'gi3_continue_action'
  | 'bg_continue_action'
  | 'bg_dismiss'
  | 'bg_mode'
  | 'bg_analyze_settings'
  | 'si_apply'
  | 'si_ack'
  | 'si_open'
  | 'si_undo'
  | 'si_keep'
  | 'dn_send'
  | 'dn_modify'
  | 'dn_cancel'
  | 'dn_open'
  | 'dn_accept'
  | 'dn_reject'
  | 'dn_counter'
  | 'dn_why'
  | 'dn_extend'
  | 'dn_continue_break'
  | 'dn_view_deal'
  | 'team_cancel'
  | 'team_proposal_accept'
  | 'team_proposal_reject'
  | 'do'
  | 'open'
  | 'why'
  | 'alternatives'
  | 'set_mode'
  | 'take_over_turn'
  | 'take_control'
  | 'start_copilot'
  | 'resume_copilot'
  | 'ask'
  | 'deeplink'
  | 'play'
  | 'end_turn';

export interface GameIntelligenceButton {
  id: string;
  label: string;
  kind: GameIntelligenceButtonKind;
  candidateId?: string;
  nav?: IntentNavAction | null;
  mode?: PlayerControlMode;
  query?: string;
  deepLink?: any;
  /** V11.4: a move of the shared rulebook, and what it was when the answer was given. */
  play?: { readonly key: string; readonly deal: string };
  tone?: 'primary' | 'secondary' | 'danger';
}

export interface GameIntelligenceEvidence {
  source: string;
  detail: string;
}

export type GameIntelligenceAnswerKind = 'control' | 'next_step' | 'alternatives' | 'why' | 'activity' | 'ask_engine' | 'insufficient' | 'error';

export type GameIntelligenceImmediateCommand =
  | { kind: 'take_control' }
  | { kind: 'set_mode'; mode: PlayerControlMode };

export interface GameIntelligenceAnswer {
  id: string;
  query: string;
  kind: GameIntelligenceAnswerKind;
  title: string;
  lines: string[];
  evidence: GameIntelligenceEvidence[];
  buttons: GameIntelligenceButton[];
  sourceSystems: string[];
  /** False when the game did not have enough evidence to answer substantively. */
  grounded: boolean;
  /** Authority DECREASES only. Increases always come back as an explicit button. */
  immediate?: GameIntelligenceImmediateCommand | null;
  /** Game Intelligence 2.0: structured, verified claims grouped by answer section. */
  sections?: GIAnswerSection[];
  /** Game Intelligence 2.0: confidence, freshness and plan metadata. */
  gi?: GIAnswerMeta;
  clarification?: boolean;
}

export type GameIntelligenceRoute =
  | { kind: 'control'; command: 'take_control' }
  | { kind: 'control'; command: 'set_mode'; mode: PlayerControlMode }
  | { kind: 'control'; command: 'take_over_turn' }
  | { kind: 'control'; command: 'rescue_until_recovered' }
  | { kind: 'next_step'; focus: 'general' | 'win' | 'recovery' }
  | { kind: 'alternatives' }
  | { kind: 'activity' }
  | { kind: 'ask_engine' };

export function normalizeIntelligenceQuery(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/co-pilot/g, 'copilot')
    .replace(/co pilot/g, 'copilot')
    .replace(/[^a-z0-9$' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const INTEL_MODE_WORDS: Array<{ pattern: RegExp; mode: PlayerControlMode }> = [
  { pattern: /\bmanual\b/, mode: 'manual' },
  { pattern: /\badvis(or|er)\b/, mode: 'advisor' },
  { pattern: /\bassistant\b/, mode: 'assistant' },
  { pattern: /\brescue\b/, mode: 'rescue' },
  { pattern: /\b(autonomous|autopilot|auto pilot)\b/, mode: 'autonomous' }
];

function findIntelModeWord(q: string): PlayerControlMode | null {
  for (const entry of INTEL_MODE_WORDS) {
    if (entry.pattern.test(q)) return entry.mode;
  }
  return null;
}

/**
 * Deterministic request router. Control commands are matched strictly (explicit verb + mode or a
 * fixed phrase) so a loosely-worded question can never be read as "give the AI more authority".
 * Anything that is not a V9 orchestration request goes to the Ask-the-Game engine.
 */
export function classifyGameIntelligenceRequest(raw: string): GameIntelligenceRoute {
  const q = normalizeIntelligenceQuery(raw);
  if (!q) return { kind: 'ask_engine' };

  if (/^(stop|halt|pause)( it| now| please| copilot| the copilot| autopilot| autonomous| automation)?$/.test(q)
    || /^take (back )?control\b/.test(q)
    || /\b(give|hand) (me )?(my )?control back\b/.test(q)
    || /\bgive me back (my )?control\b/.test(q)
    || /\bstop (controlling|playing for) me\b/.test(q)
    || /\bstop the copilot\b/.test(q)
    || /^(i ?ll|i will|let me) (play|take it from here)\b/.test(q)) {
    return { kind: 'control', command: 'take_control' };
  }

  if (/\btake over (this|my|the current) turn\b/.test(q) || /\bplay (this|my) turn( for me)?\b/.test(q) || /^take this turn\b/.test(q)) {
    return { kind: 'control', command: 'take_over_turn' };
  }

  if (/\btake over until\b/.test(q) || /\b(recover|rescue) me\b/.test(q) || /\blet (the )?copilot (recover|rescue)\b/.test(q)) {
    return { kind: 'control', command: 'rescue_until_recovered' };
  }

  if (/\bask (me )?before acting\b/.test(q) || /\bhelp me but ask\b/.test(q)) {
    return { kind: 'control', command: 'set_mode', mode: 'assistant' };
  }
  if (/\b(just|only) advise( me)?\b/.test(q) || /\badvice only\b/.test(q)) {
    return { kind: 'control', command: 'set_mode', mode: 'advisor' };
  }
  if (/\b(turn off|disable) (the )?copilot\b/.test(q) || /\bcopilot off\b/.test(q)) {
    return { kind: 'control', command: 'set_mode', mode: 'manual' };
  }
  const modeWord = findIntelModeWord(q);
  if (modeWord) {
    const explicitVerb = /\b(switch|change|set|go|move|put|turn|enable|use|activate)\b/.test(q);
    const bareMode = /^(manual|advisor|adviser|assistant|rescue|autonomous|autopilot)( mode)?$/.test(q);
    if (explicitVerb || bareMode) return { kind: 'control', command: 'set_mode', mode: modeWord };
  }

  if (/\balternativ/.test(q) || /\bother options\b/.test(q) || /\bwhat else\b/.test(q) || /\bshow (me )?(the )?(best |other )?options\b/.test(q)) {
    return { kind: 'alternatives' };
  }

  if (/\bhelp me recover\b/.test(q) || /\brecover financially\b/.test(q) || /\bget out of debt\b/.test(q)) {
    return { kind: 'next_step', focus: 'recovery' };
  }
  if (/\bwhat should i (do|focus)\b/.test(q) || /\bnext (step|move|action)\b/.test(q) || /\bbest (move|action|play)s?\b/.test(q)
    || /^what now\b/.test(q) || /\bwhat matters\b/.test(q) || /\bhow (do|can) i win\b/.test(q) || /\bfocus on to win\b/.test(q)) {
    return { kind: 'next_step', focus: /\bwin\b/.test(q) ? 'win' : 'general' };
  }

  if (/\bcopilot\b.*\b(doing|done|did)\b/.test(q) || /\bwhat (is|has|did) (the )?copilot\b/.test(q) || /\brecent (ai |copilot )?activity\b/.test(q) || /\bwhy did (the )?copilot\b/.test(q)) {
    return { kind: 'activity' };
  }

  return { kind: 'ask_engine' };
}

let gameIntelligenceAnswerCounter = 0;
export function nextIntelligenceAnswerId(prefix: string): string {
  gameIntelligenceAnswerCounter += 1;
  return `gi_${prefix}_${gameIntelligenceAnswerCounter}`;
}

export function describeContextualCost(c: ContextualActionCandidate): string {
  const bits: string[] = [];
  if (typeof c.costEstimate === 'number' && c.costEstimate > 0) bits.push(`$${c.costEstimate.toLocaleString('en-AU')}`);
  if (typeof c.apCost === 'number' && c.apCost > 0) bits.push(c.sourceSystem === 'Adviser' ? atlasMany(c.apCost, 'action') : `${c.apCost} AP`);
  return bits.length ? bits.join(' • ') : 'No cost';
}

/** Buttons for one candidate, honouring legality, turn ownership and who currently controls the actor. */
export function buildContextualCandidateButtons(
  c: ContextualActionCandidate,
  control: PlayerControlState,
  options?: { includeWhy?: boolean; includeAlternatives?: boolean }
): GameIntelligenceButton[] {
  const buttons: GameIntelligenceButton[] = [];
  const humanCanAct = control.isHumanTurn && !control.copilotHoldsControl && control.owner !== 'ai_only';
  if (c.legal && c.execution?.kind === 'copilot_candidate' && humanCanAct) {
    buttons.push({ id: `do_${c.id}`, label: 'Do It', kind: 'do', candidateId: c.id, tone: 'primary' });
  } else if (c.legal && c.execution?.kind === 'end_turn' && humanCanAct) {
    buttons.push({ id: `end_${c.id}`, label: 'End Turn', kind: 'end_turn', candidateId: c.id, tone: 'primary' });
  }
  if (c.navigation) {
    buttons.push({ id: `open_${c.id}`, label: c.legal ? (c.execution?.kind === 'navigate' ? c.navigation.label : 'Open') : 'Show path to unlock', kind: 'open', nav: c.navigation, tone: 'secondary' });
  }
  if (options?.includeWhy !== false) {
    buttons.push({ id: `why_${c.id}`, label: c.legal ? 'Why?' : 'Blocked: Why?', kind: 'why', candidateId: c.id, tone: 'secondary' });
  }
  if (options?.includeAlternatives) {
    buttons.push({ id: `alt_${c.id}`, label: 'Show Alternatives', kind: 'alternatives', candidateId: c.id, tone: 'secondary' });
  }
  return buttons;
}

export function buildIntelligenceControlAnswer(
  route: Extract<GameIntelligenceRoute, { kind: 'control' }>,
  control: PlayerControlState,
  query: string
): GameIntelligenceAnswer {
  const evidence: GameIntelligenceEvidence[] = [
    { source: 'Control model', detail: `Current mode ${control.modeLabel}; ${control.headline.toLowerCase()} (${control.phase.replace(/_/g, ' ')}).` }
  ];
  const base = { id: nextIntelligenceAnswerId('control'), query, kind: 'control' as const, evidence, sourceSystems: ['Control model', 'Co-Pilot takeover sessions'], grounded: true };
  if (control.owner === 'ai_only') {
    return { ...base, title: 'Control model not applicable', lines: ['This is an AI vs AI match — there is no human actor for the Co-Pilot to assist or control.'], buttons: [] };
  }
  if (route.command === 'take_control') {
    if (control.canTakeControl) {
      return {
        ...base,
        title: 'Taking control',
        lines: ['Stopping Co-Pilot now. Anything it already committed stays; nothing further will execute until you choose to start or resume it.'],
        buttons: [],
        immediate: { kind: 'take_control' }
      };
    }
    const lower: GameIntelligenceButton[] = control.mode === 'manual' ? [] : [
      { id: 'mode_advisor', label: 'Switch to Advisor', kind: 'set_mode', mode: 'advisor', tone: 'secondary' },
      { id: 'mode_manual', label: 'Switch to Manual', kind: 'set_mode', mode: 'manual', tone: 'secondary' }
    ];
    return {
      ...base,
      title: 'You already have control',
      lines: [`Co-Pilot is not executing anything for you. Current mode: ${control.modeLabel} — ${PLAYER_CONTROL_MODE_META[control.mode].whoActs}`],
      buttons: lower
    };
  }
  if (route.command === 'set_mode') {
    const target = route.mode;
    const meta = PLAYER_CONTROL_MODE_META[target];
    if (target === control.mode) {
      return { ...base, title: `Already in ${meta.label}`, lines: [meta.summary], buttons: [] };
    }
    if (!isPlayerControlAuthorityIncrease(control.mode, target)) {
      return {
        ...base,
        title: `Switching to ${meta.label}`,
        lines: [
          meta.summary,
          control.copilotHoldsControl ? 'Co-Pilot is stopped first so no further action runs under the old mode.' : 'This lowers AI authority, so it applies immediately.'
        ],
        buttons: [],
        immediate: { kind: 'set_mode', mode: target }
      };
    }
    return {
      ...base,
      title: `Switch to ${meta.label}?`,
      lines: [
        meta.summary,
        target === 'autonomous' ? 'Selecting Autonomous does not start it — Co-Pilot only plays after you press Start.' : 'Nothing changes until you confirm below.',
        'All spending caps, reserves, Guardian protections and permissions still apply.'
      ],
      buttons: [{ id: `mode_${target}`, label: `Switch to ${meta.label}`, kind: 'set_mode', mode: target, tone: 'primary' }]
    };
  }
  // take_over_turn / rescue_until_recovered: always an explicit button — never automatic.
  if (!control.isHumanTurn) {
    return {
      ...base,
      title: 'Not your turn yet',
      lines: ['Co-Pilot can only take over while you own the turn. Ask again when your turn starts.'],
      buttons: []
    };
  }
  if (control.copilotHoldsControl) {
    return {
      ...base,
      title: 'Co-Pilot is already playing',
      lines: [control.detail],
      buttons: [{ id: 'take_control', label: 'Take Control', kind: 'take_control', tone: 'danger' }]
    };
  }
  const recovering = route.command === 'rescue_until_recovered';
  return {
    ...base,
    title: recovering ? 'Let Co-Pilot recover you?' : 'Let Co-Pilot take this turn?',
    lines: [
      'Co-Pilot will run a Rescue takeover for the current turn using its legal, permitted actions, then hand control back to you.',
      ...(control.mode !== 'rescue' ? [`Confirming also sets your control mode to Rescue (currently ${control.modeLabel}).`] : []),
      recovering
        ? 'Rescue sessions are scoped to one turn. While Rescue mode stays selected, Co-Pilot re-engages only when a genuine emergency (cash crisis or stranded expedition) is detected.'
        : 'Your spending caps, cash reserve, Guardian protections and Co-Pilot permissions all still apply.',
      'You can press Take Control at any time.'
    ],
    buttons: [{ id: 'take_over_turn', label: recovering ? 'Let Co-Pilot Recover Me' : 'Take Over This Turn', kind: 'take_over_turn', tone: 'primary' }]
  };
}

export function buildAlternativesIntelligenceAnswer(input: {
  query: string;
  actionSet: ContextualActionSet | null;
  control: PlayerControlState;
  excludeId?: string | null;
}): GameIntelligenceAnswer {
  const all = (input.actionSet?.ranked || []).filter(c => c.id !== input.excludeId);
  const picks = all.slice(0, 4), told = (input.actionSet?.ranked || []).some(c => c.sourceSystem === 'Adviser'); // V11.4: the adviser's list has an order, not points
  const lines = picks.length
    ? picks.map((c, i) => `${i + 1}. ${c.label} — ${told ? '' : `score ${Math.round(c.relevance)}; `}${c.reasons[0] || c.description || 'legal now'} (${describeContextualCost(c)})`)
    : ['No other ranked alternatives are available right now.'];
  const blocked = (input.actionSet?.blocked || []).filter(c => c.id !== input.excludeId).slice(0, 2);
  if (blocked.length) lines.push(...blocked.map(c => `Blocked: ${c.label} — ${c.blockReason}`));
  const buttons: GameIntelligenceButton[] = [];
  picks.slice(0, 3).forEach(c => {
    buildContextualCandidateButtons(c, input.control, { includeWhy: true }).forEach(b => {
      buttons.push({ ...b, label: `${b.label}: ${c.label}`.slice(0, 48) });
    });
  });
  return {
    id: nextIntelligenceAnswerId('alt'),
    query: input.query,
    kind: picks.length ? 'alternatives' : 'insufficient',
    title: 'Best alternatives',
    lines,
    evidence: picks.map(c => ({ source: c.sourceSystem, detail: told ? `${c.label}: ${c.evidence[0] || c.description}` : `${c.label}: ${c.scoreBreakdown.map(f => `${f.factor} ${f.points >= 0 ? '+' : ''}${Math.round(f.points)}`).join(', ')}` })),
    buttons,
    sourceSystems: ['Contextual Action System'],
    grounded: picks.length > 0
  };
}

export function buildWhyActionIntelligenceAnswer(input: {
  query: string;
  candidate: ContextualActionCandidate;
  actionSet: ContextualActionSet | null;
  control: PlayerControlState;
  /** V9.1: what doing this costs you right now (opportunity cost) — gameplay explanation, not telemetry. */
  tradeoffs?: string[];
  /** V11.4: the adviser's own reasons (adviserWhy). They take the place of the points. */
  facts?: readonly string[] | null;
}): GameIntelligenceAnswer {
  const c = input.candidate, facts = input.facts && input.facts.length ? input.facts : null;
  const lines: string[] = [];
  if (!c.legal) {
    lines.push(`Blocked: ${c.blockReason || 'the canonical validator rejected this action.'}`);
  }
  if (facts) lines.push(...facts);
  else if (c.reasons.length) lines.push(`Why it matters: ${c.reasons.join('; ')}.`);
  if (c.objectiveRelation) lines.push(c.objectiveRelation + '.');
  lines.push(`Cost: ${describeContextualCost(c)}.`);
  if (c.benefit) lines.push(`Expected benefit: ${c.benefit}.`);
  if (c.risk) lines.push(`Risk: ${c.risk}.`);
  const ranked = input.actionSet?.ranked || [];
  const idx = ranked.findIndex(r => r.id === c.id);
  if (facts) { /* the facts name the next best move */ }
  else if (c.legal && idx === 0 && ranked[1]) {
    lines.push(`It outranks ${ranked[1].label} (score ${Math.round(c.relevance)} vs ${Math.round(ranked[1].relevance)}).`);
  } else if (c.legal && idx > 0) {
    lines.push(`It ranks #${idx + 1}; ${ranked[0].label} currently scores higher (${Math.round(ranked[0].relevance)} vs ${Math.round(c.relevance)}).`);
  }
  if (c.legal && input.tradeoffs && input.tradeoffs.length) {
    lines.push(`What it costs you: ${input.tradeoffs.join(' ')}`);
  }
  if (c.execution?.kind === 'copilot_candidate') {
    lines.push(v99WhyDoItLine(c.execution.candidate as { actionType?: unknown; parameters?: unknown } | null)); // V9.9 (SECTION 20AR, W4B): the player's words (it described the engine's internals)
  }
  const evidence: GameIntelligenceEvidence[] = [
    ...c.evidence.map(detail => ({ source: c.sourceSystem, detail })),
    ...(facts ? [] : [{ source: 'Relevance score', detail: c.scoreBreakdown.map(f => `${f.factor} ${f.points >= 0 ? '+' : ''}${Math.round(f.points)}`).join(', ') || 'n/a' }])
  ];
  return {
    id: nextIntelligenceAnswerId('why'),
    query: input.query,
    kind: 'why',
    title: `${c.legal ? 'Why' : 'Why not'}: ${c.label}`,
    lines,
    evidence,
    buttons: buildContextualCandidateButtons(c, input.control, { includeWhy: false, includeAlternatives: true }),
    sourceSystems: [c.sourceSystem, 'Contextual Action System'],
    grounded: true
  };
}

export function buildActivityIntelligenceAnswer(input: {
  query: string;
  control: PlayerControlState;
  session: CoPilotTakeoverSession | null | undefined;
  ledgerEvents?: any[];
}): GameIntelligenceAnswer {
  const lines: string[] = [`${input.control.headline}: ${input.control.detail}`];
  const evidence: GameIntelligenceEvidence[] = [{ source: 'Control model', detail: `${input.control.modeLabel} / ${input.control.phase.replace(/_/g, ' ')}` }];
  const session = input.session;
  if (session) {
    const executed = (session.executedActionTypes || []).slice(-5);
    lines.push(`This Co-Pilot session: ${session.actionsExecutedCount || 0} action(s) executed${executed.length ? ` (latest: ${executed.join(', ')})` : ''}, $${Math.round(session.totalSpent || 0).toLocaleString('en-AU')} spent.`);
    if (session.activeObjective?.description) lines.push(`Objective: ${session.activeObjective.description}.`);
    if (session.returnReason) lines.push(`Control returned because: ${String(session.returnReason).replace(/_/g, ' ')}.`);
    if (session.lastActionError) lines.push(`Last error: ${session.lastActionError}.`);
    evidence.push({ source: 'Co-Pilot takeover session', detail: `status ${session.status}, scope ${session.scope}` });
  }
  const recent = (input.ledgerEvents || [])
    .filter((e: any) => /copilot|co-pilot|takeover/i.test(`${e?.eventType || ''} ${e?.summary || ''} ${e?.actionType || ''}`))
    .slice(-5)
    .reverse();
  if (recent.length) {
    lines.push('Recent Co-Pilot activity:');
    recent.forEach((e: any) => lines.push(`• Day ${e.day ?? '?'}: ${e.summary || e.eventType}`));
    evidence.push({ source: 'Game Activity Ledger', detail: `${recent.length} Co-Pilot event(s)` });
  }
  const grounded = Boolean(session || recent.length);
  if (!grounded) lines.push('No Co-Pilot activity has been recorded in this match yet.');
  const buttons: GameIntelligenceButton[] = [];
  if (input.control.canTakeControl) buttons.push({ id: 'take_control', label: 'Take Control', kind: 'take_control', tone: 'danger' });
  buttons.push({ id: 'open_ledger', label: 'Open Activity Ledger', kind: 'open', nav: navAction('ledger', 'Open Activity Ledger'), tone: 'secondary' });
  return {
    id: nextIntelligenceAnswerId('activity'),
    query: input.query,
    kind: grounded ? 'activity' : 'insufficient',
    title: 'Recent Co-Pilot activity',
    lines,
    evidence,
    buttons,
    sourceSystems: ['Co-Pilot takeover sessions', 'Game Activity Ledger'],
    grounded
  };
}

const ASK_DEEPLINK_LABELS: Record<string, string> = {
  economy: 'Open Market', map: 'Open Map', settings: 'Open Setting', contracts: 'Open Contracts', infrastructure: 'Open Infrastructure',
  expeditions: 'Open Expeditions', loans: 'Open Loans', player: 'Open Stats', workshop: 'Open Workshop', ledger: 'Open Activity Ledger', travel: 'Open Travel'
};

/** Wraps an Ask-the-Game engine response without adding or changing any of its claims. */
export function buildAskEngineIntelligenceAnswer(query: string, response: AskGameResponse | null | undefined): GameIntelligenceAnswer {
  if (!response) {
    return {
      id: nextIntelligenceAnswerId('ask'),
      query,
      kind: 'insufficient',
      title: 'No answer available',
      lines: ['The game does not currently have enough information to answer that.'],
      evidence: [],
      buttons: [],
      sourceSystems: ['Ask-the-Game'],
      grounded: false
    };
  }
  const confidence = Number(response.confidence ?? 0);
  const bundle = response.evidenceBundle;
  // Presentation only: markdown emphasis markers are stripped; the engine's wording is untouched.
  const lines = String(response.mainAnswer || '').split('\n').map(l => l.replace(/\*\*/g, '').trim()).filter(Boolean).slice(0, 14);
  if (confidence < 0.4) lines.unshift('Low confidence — the game may not have enough information to answer this precisely.');
  const evidence: GameIntelligenceEvidence[] = (bundle?.items || []).slice(0, 6).map(item => ({
    source: String(item.source || item.type || 'Ask-the-Game'),
    detail: String(item.label || item.type || '')
  }));
  (bundle?.toolResults || []).slice(0, 3).forEach((t: any) => {
    evidence.push({ source: `Tool: ${t?.toolName || t?.tool || 'grounded tool'}`, detail: t?.success === false ? `failed: ${t?.error || 'unavailable'}` : 'executed against live state' });
  });
  const buttons: GameIntelligenceButton[] = [];
  const tab = response.deepLink?.tab;
  if (tab && tab !== 'help' && tab !== 'intelligence') {
    buttons.push({ id: `deeplink_${tab}`, label: ASK_DEEPLINK_LABELS[tab] || `Open ${tab}`, kind: 'deeplink', deepLink: response.deepLink, tone: 'secondary' });
  }
  (response.suggestedFollowUps || []).slice(0, 3).forEach((f, i) => {
    buttons.push({ id: `ask_${i}`, label: f, kind: 'ask', query: f, tone: 'secondary' });
  });
  return {
    id: nextIntelligenceAnswerId('ask'),
    query,
    kind: 'ask_engine',
    title: ASK_GAME_INTENT_REGISTRY[response.intent]?.description || String(response.intent),
    lines: lines.length ? lines : ['The game does not currently have enough information to answer that.'],
    evidence,
    buttons,
    sourceSystems: ['Ask-the-Game', ...(response.communication ? ['AI Communication'] : [])],
    grounded: evidence.length > 0 && confidence >= 0.4 && !bundle?.fallbackUsed
  };
}

// ----------------------------------------------------------------------------
// 4. PRESENTATION COMPONENTS
// ----------------------------------------------------------------------------

export type V9Theme = ReturnType<typeof resolveThemeStyles>;

const V9_TONE_CLASSES: Record<PlayerControlTone, { badge: string; ring: string }> = {
  human: { badge: 'bg-emerald-600 text-white', ring: 'border-emerald-500/60' },
  shared: { badge: 'bg-purple-600 text-white', ring: 'border-purple-500/60' },
  copilot: { badge: 'bg-sky-600 text-white', ring: 'border-sky-500/70' },
  waiting: { badge: 'bg-indigo-600 text-white', ring: 'border-indigo-500/60' },
  warning: { badge: 'bg-amber-600 text-white', ring: 'border-amber-500/70' },
  neutral: { badge: 'bg-slate-600 text-white', ring: 'border-slate-500/60' }
};

export interface ExperienceLayerNavProps {
  active: ExperienceLayer;
  onChange: (layer: ExperienceLayer) => void;
  theme: V9Theme;
  badges?: Partial<Record<ExperienceLayer, string | number | null>>;
}

/** PLAY | INTELLIGENCE | LAB — an ARIA tablist with arrow / Home / End keyboard support. */
const ExperienceLayerNavView: React.FC<ExperienceLayerNavProps> = ({ active, onChange, theme, badges }) => {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const focusLayer = (layer: ExperienceLayer) => {
    onChange(layer);
    refs.current[layer]?.focus();
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const n = EXPERIENCE_LAYERS.length;
    if (e.key === 'ArrowRight') { e.preventDefault(); focusLayer(EXPERIENCE_LAYERS[(index + 1) % n]); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); focusLayer(EXPERIENCE_LAYERS[(index - 1 + n) % n]); }
    else if (e.key === 'Home') { e.preventDefault(); focusLayer(EXPERIENCE_LAYERS[0]); }
    else if (e.key === 'End') { e.preventDefault(); focusLayer(EXPERIENCE_LAYERS[n - 1]); }
  };
  return (
    <div role="tablist" aria-label="Game layers" className={`flex rounded-xl border ${theme.border} overflow-hidden`} data-testid="v9-layer-nav">
      {EXPERIENCE_LAYERS.map((layer, index) => {
        const meta = EXPERIENCE_LAYER_META[layer];
        const selected = layer === active;
        const badge = badges?.[layer];
        return (
          <button
            key={layer}
            ref={el => { refs.current[layer] = el; }}
            type="button"
            role="tab"
            id={`v9-layer-tab-${layer}`}
            aria-selected={selected}
            aria-controls={selected ? `v9-layer-panel-${layer}` : undefined}
            tabIndex={selected ? 0 : -1}
            title={meta.description}
            onClick={() => onChange(layer)}
            onKeyDown={e => onKeyDown(e, index)}
            className={`px-3 sm:px-4 py-2 text-xs sm:text-sm font-extrabold tracking-wider flex items-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              selected ? theme.button : `${theme.buttonGhost || ''} opacity-80 hover:opacity-100`
            }`}
          >
            <span aria-hidden="true">{meta.icon}</span>
            <span>{meta.label}</span>
            {badge ? <span className="ml-1 px-1.5 rounded-full bg-red-600 text-white text-[10px] font-bold">{badge}</span> : null}
          </button>
        );
      })}
    </div>
  );
};
/** V9.6 (SECTION 20AM): memoised — skips renders whose props did not change (counted by the render counter). */
export const ExperienceLayerNav = React.memo(withRenderCount('ExperienceLayerNav', ExperienceLayerNavView));

export interface PlayerControlStatusBarProps {
  control: PlayerControlState;
  theme: V9Theme;
  onTakeControl: () => void;
  onStart: () => void;
  onResume: () => void;
  onOpenControl?: () => void;
  onReviewApproval?: () => void;
  lastDeltas?: { cashDelta?: number; netWorthDelta?: number; apDelta?: number } | null;
  /** V10.1 (SECTION 20BE): during the guided first match a manual, human-controlled player sees only the one-line "You are playing" chip. */
  firstRunCompact?: boolean;
}

/** Hands the turns over to the Co-Pilot, or lets it go on (V11.5). It stands wherever its mode can be chosen, and is not there while neither is possible. */
export function CoPilotGo({ control, onStart, onResume }: { control: PlayerControlState; onStart: () => void; onResume: () => void }) {
  const resume = control.canResume; if (!resume && !(control.canStart && control.startLabel)) return null;
  return (
    <button type="button" onClick={resume ? onResume : onStart} data-testid={resume ? 'copilot-resume-button' : 'copilot-start-button'}
      className={`px-3 py-1.5 rounded-lg ${resume ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-sky-600 hover:bg-sky-500'} text-white text-xs font-bold`}>
      {resume ? '▶️ Resume Co-Pilot' : `▶ ${control.startLabel}`}
    </button>
  );
}

/** The persistent "who controls my player" indicator. Exactly one headline — never contradictory. */
const PlayerControlStatusBarView: React.FC<PlayerControlStatusBarProps> = ({ control, theme, onTakeControl, onStart, onResume, onOpenControl, onReviewApproval, lastDeltas, firstRunCompact }) => {
  const tone = V9_TONE_CLASSES[control.tone] || V9_TONE_CLASSES.neutral;
  // V10.1 (SECTION 20BE): the first screen is the tour's, not the Co-Pilot's. The full bar comes back the moment control is not plainly the player's.
  if (firstRunCompact === true && v101ControlBarIsCompact(control)) {
    return (
      <div role="status" aria-live="polite" data-testid="v9-control-status" data-control-phase={control.phase} data-first-run-compact="true" className={`${theme.card} border-2 ${tone.ring} rounded-xl px-3 py-2 flex items-center gap-2`}>
        <span className="text-lg leading-none" aria-hidden="true">{control.icon}</span>
        <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold tracking-wider ${tone.badge}`}>{control.headline}</span>
      </div>
    );
  }
  const facts: string[] = [];
  if (control.objective && control.copilotHoldsControl) facts.push(`Objective: ${control.objective}`);
  if (control.actionProgress && control.copilotHoldsControl) facts.push(`Action ${control.actionProgress.current} / ${control.actionProgress.total}`);
  if (control.currentActionLabel && control.phase === 'executing') facts.push(`Now: ${control.currentActionLabel}`);
  if (control.sessionScopeLabel && control.copilotHoldsControl) facts.push(control.sessionScopeLabel);
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="v9-control-status"
      data-control-phase={control.phase}
      className={`${theme.card} border-2 ${tone.ring} rounded-xl px-3 py-2 flex flex-col sm:flex-row sm:items-center gap-2`}
    >
      <div className="flex items-start gap-2 flex-1 min-w-0">
        <span className="text-lg leading-none mt-0.5" aria-hidden="true">{control.icon}</span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold tracking-wider ${tone.badge}`}>{control.headline}</span>
            {control.owner !== 'ai_only' && (
              <span className={`text-xs font-semibold ${theme.textMuted || 'opacity-75'}`}>
                AI: {control.modeIcon} {control.modeLabel}
              </span>
            )}
          </div>
          <div className="text-xs mt-0.5">{control.detail}</div>
          {facts.length > 0 && <div className={`text-[11px] mt-0.5 ${theme.textMuted || 'opacity-75'}`}>{facts.join(' • ')}</div>}
          {lastDeltas && control.copilotHoldsControl && (typeof lastDeltas.cashDelta === 'number') && (
            <div className="text-[11px] font-mono mt-0.5">
              Last action: {lastDeltas.cashDelta >= 0 ? `+$${lastDeltas.cashDelta}` : `-$${Math.abs(lastDeltas.cashDelta)}`}
              {typeof lastDeltas.apDelta === 'number' ? ` • AP ${lastDeltas.apDelta}` : ''}
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        {control.phase === 'assistant_waiting_approval' && onReviewApproval && (
          <button type="button" onClick={onReviewApproval} className={`${theme.button} px-3 py-1.5 rounded-lg text-xs font-bold`}>Review & Approve</button>
        )}
        {control.canTakeControl && (
          <button
            type="button"
            onClick={onTakeControl}
            data-testid="copilot-take-control-button"
            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold border border-red-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
          >
            🛑 Take Control
          </button>
        )}
        <CoPilotGo control={control} onStart={onStart} onResume={onResume} />
        {onOpenControl && control.owner !== 'ai_only' && (
          <button type="button" onClick={onOpenControl} className={`${theme.buttonSecondary} px-2.5 py-1.5 rounded-lg text-xs font-semibold`}>
            Change control
          </button>
        )}
      </div>
    </div>
  );
};
/** V9.6 (SECTION 20AM): memoised — skips renders whose props did not change (counted by the render counter). */
export const PlayerControlStatusBar = React.memo(withRenderCount('PlayerControlStatusBar', PlayerControlStatusBarView));

export interface PlayerControlModeSelectorProps {
  control: PlayerControlState;
  theme: V9Theme;
  onSelect: (mode: PlayerControlMode) => void;
  disabled?: boolean;
}

/** Five player-facing modes. Raising authority into Rescue / Autonomous needs an explicit confirm. */
export const PlayerControlModeSelector: React.FC<PlayerControlModeSelectorProps> = ({ control, theme, onSelect, disabled }) => {
  const [pending, setPending] = useState<PlayerControlMode | null>(null);
  const choose = (mode: PlayerControlMode) => {
    if (mode === control.mode) return;
    const meta = PLAYER_CONTROL_MODE_META[mode];
    if (meta.requiresConfirmation && isPlayerControlAuthorityIncrease(control.mode, mode)) {
      setPending(mode);
      return;
    }
    setPending(null);
    onSelect(mode);
  };
  return (
    <div className="space-y-2">
      <div role="radiogroup" aria-label="Human and AI control mode" className="flex flex-col gap-1.5">
        {PLAYER_CONTROL_MODES.map(mode => {
          const meta = PLAYER_CONTROL_MODE_META[mode];
          const selected = control.mode === mode;
          return (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => choose(mode)}
              data-testid={`v9-control-mode-${mode}`}
              className={`px-3 py-2 rounded-lg border text-left transition-colors flex flex-wrap items-baseline gap-x-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:opacity-50 ${
                selected ? `${theme.button} font-bold` : `${theme.border} ${theme.buttonGhost || ''}`
              }`}
            >
              <span className="text-sm font-bold">{meta.icon} {meta.label}</span>
              <span className="text-[11px] opacity-80">{meta.whoActs}</span>
            </button>
          );
        })}
      </div>
      {pending && (
        <div role="alertdialog" aria-label={`Confirm ${PLAYER_CONTROL_MODE_META[pending].label}`} className={`${theme.border} border-2 border-amber-500/60 rounded-lg p-3 text-sm space-y-2`}>
          <div className="font-bold">Give Co-Pilot more authority — switch to {PLAYER_CONTROL_MODE_META[pending].label}?</div>
          <div className="text-xs opacity-90">{PLAYER_CONTROL_MODE_META[pending].summary}</div>
          <div className="text-xs opacity-80">
            {pending === 'autonomous' ? 'Nothing starts yet: Co-Pilot plays only after you press Start. ' : ''}
            Spending caps, cash reserves, Guardian protections and permissions still apply. Take Control stops it instantly.
          </div>
          <div className="flex gap-2">
            <button type="button" className={`${theme.button} px-3 py-1.5 rounded-lg text-xs font-bold`} onClick={() => { const m = pending; setPending(null); onSelect(m); }}>
              Confirm {PLAYER_CONTROL_MODE_META[pending].label}
            </button>
            <button type="button" className={`${theme.buttonSecondary} px-3 py-1.5 rounded-lg text-xs font-semibold`} onClick={() => setPending(null)}>Cancel</button>
          </div>
        </div>
      )}
      <div className={`text-xs ${theme.textMuted || 'opacity-75'}`}>{PLAYER_CONTROL_MODE_META[control.mode].summary}</div>
    </div>
  );
};

export interface ContextualActionPanelProps {
  actionSet: ContextualActionSet;
  control: PlayerControlState;
  theme: V9Theme;
  onButton: (button: GameIntelligenceButton) => void;
  onShowAllActions: () => void;
}

/** PLAY's action hierarchy: Recommended → Useful Now → Available → More Actions. */
export const ContextualActionPanel: React.FC<ContextualActionPanelProps> = ({ actionSet, control, theme, onButton, onShowAllActions }) => {
  const rec = actionSet.recommended;
  const renderButtons = (c: ContextualActionCandidate, compact: boolean) => (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {buildContextualCandidateButtons(c, control, { includeWhy: true }).map(b => (
        <button
          key={b.id}
          type="button"
          onClick={() => onButton(b)}
          className={`${b.tone === 'primary' ? theme.button : theme.buttonSecondary} ${compact ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'} rounded-lg font-semibold`}
        >
          {b.label}
        </button>
      ))}
    </div>
  );
  const waitingNote = !control.isHumanTurn
    ? 'Waiting for your turn — actions unlock when control returns to you.'
    : control.copilotHoldsControl
      ? 'Co-Pilot is playing this turn. Take Control to act yourself.'
      : null;
  return (
    <section aria-label="Contextual actions" className={`${theme.card} ${theme.border} border rounded-xl p-3 space-y-3`} data-testid="v9-contextual-actions">
      {waitingNote && <div className={`text-xs ${theme.textMuted || 'opacity-75'}`}>{waitingNote}</div>}
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">Recommended</div>
        {rec ? (
          <div className={`mt-1 rounded-lg border-2 ${rec.urgency === 'critical' ? 'border-red-500/60' : 'border-emerald-500/50'} p-3`}>
            <div className="flex items-start gap-2">
              <span className="text-xl" aria-hidden="true">{rec.icon}</span>
              <div className="min-w-0">
                <div className="font-bold">{rec.label}</div>
                <div className="text-xs opacity-85">{rec.reasons[0] || rec.description}</div>
                <div className="text-[11px] opacity-70 mt-0.5">{describeContextualCost(rec)}{rec.risk ? ` • ${rec.risk}` : ''}</div>
                {rec.backgroundReason && <div className="text-[11px] opacity-80 mt-0.5" data-testid="bg-action-note">🧠 Background AI #{rec.backgroundRank}: {rec.backgroundReason}</div>}
              </div>
            </div>
            {renderButtons(rec, false)}
          </div>
        ) : (
          <div className="text-sm opacity-70 mt-1">No legal action to recommend right now.</div>
        )}
      </div>
      {actionSet.useful.length > 0 && (
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">Useful Now</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-1">
            {actionSet.useful.map(c => (
              <div key={c.id} className={`${theme.border} border rounded-lg p-2`}>
                <div className="text-sm font-semibold">{c.icon} {c.label}</div>
                <div className="text-[11px] opacity-80">{c.reasons[0] || c.description}</div>
                <div className="text-[10px] opacity-60">{describeContextualCost(c)}</div>
                {c.backgroundReason && <div className="text-[10px] opacity-75">🧠 #{c.backgroundRank}: {c.backgroundReason}</div>}
                {renderButtons(c, true)}
              </div>
            ))}
          </div>
        </div>
      )}
      {actionSet.blocked.length > 0 && (
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">Blocked, but worth knowing</div>
          <div className="flex flex-col gap-1.5 mt-1">
            {actionSet.blocked.map(c => (
              <div key={c.id} className={`${theme.border} border border-dashed rounded-lg px-2 py-1.5 flex flex-wrap items-center gap-2 text-xs`}>
                <span className="font-semibold">{c.icon} {c.label}</span>
                <span className="opacity-80">Blocked: {c.blockReason}</span>
                <span className="flex gap-1.5">
                  {buildContextualCandidateButtons(c, control, { includeWhy: true }).map(b => (
                    <button key={b.id} type="button" onClick={() => onButton(b)} className={`${theme.buttonSecondary} px-2 py-0.5 rounded text-[11px] font-semibold`}>{b.label}</button>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider opacity-70 mr-1">Available</span>
        {actionSet.available.map(c => (
          <button
            key={c.id}
            type="button"
            onClick={() => c.navigation && onButton({ id: `open_${c.id}`, label: c.label, kind: 'open', nav: c.navigation })}
            className={`${theme.buttonSecondary} px-2 py-1 rounded-lg text-xs font-semibold`}
          >
            {c.icon} {c.label}
          </button>
        ))}
        <button type="button" onClick={onShowAllActions} className={`${theme.buttonSecondary} px-2 py-1 rounded-lg text-xs font-bold`} data-testid="v9-all-actions">
          ☰ More Actions
        </button>
      </div>
    </section>
  );
};

export interface GameIntelligenceAnswerCardProps {
  answer: GameIntelligenceAnswer;
  theme: V9Theme;
  onButton: (button: GameIntelligenceButton) => void;
  /** Current world fingerprint (composite or per-domain); an answer built on an older relevant state is marked stale and loses Do It. */
  currentFingerprint?: string | GIFingerprintMap;
  onRefresh?: (query: string) => void;
}

const GI_CERTAINTY_BADGE: Partial<Record<GICertainty, string>> = {
  high: 'bg-sky-700 text-white',
  moderate: 'bg-amber-600 text-white',
  low: 'bg-red-700 text-white',
  projected: 'bg-indigo-600 text-white',
  unknown: 'bg-slate-600 text-white'
};

export const GameIntelligenceAnswerCard: React.FC<GameIntelligenceAnswerCardProps> = ({ answer, theme, onButton, currentFingerprint, onRefresh }) => {
  const [showEvidence, setShowEvidence] = useState(false);
  const stale = isGIAnswerStale(answer, currentFingerprint);
  const followUps = answer.buttons.filter(b => b.id.startsWith('fu_'));
  const actions = answer.buttons.filter(b => !b.id.startsWith('fu_') && !(stale && GI_STATE_BOUND_BUTTON_KINDS.includes(b.kind)));
  const claimBadge = (c: GIClaim): string | null => {
    if (c.kind === 'prediction') return 'Prediction';
    if (c.kind === 'projection') return c.certainty === 'projected' ? 'Projected' : `Projected · ${certaintyLabel(c.certainty).toLowerCase()}`;
    if (c.kind === 'inference' && c.certainty !== 'confirmed') return certaintyLabel(c.certainty);
    return null;
  };
  return (
    <article className={`${theme.card} ${/what[\s-]?if|simulat/i.test(`${answer.query} ${answer.title}`) ? 'border-2 border-dashed border-violet-400/80' : `${theme.border} border`} rounded-xl p-3 space-y-2 v94-enter`} aria-label={answer.title} data-testid="v9-intel-answer">
      {/what[\s-]?if|simulat/i.test(`${answer.query} ${answer.title}`) && <div className="text-[11px] font-extrabold tracking-wider text-violet-300" data-testid="v94-sim-banner">🧪 SIMULATION PREVIEW — nothing has changed in your game</div>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs opacity-70">You asked: “{answer.query}”</div>
        <div className="flex flex-wrap items-center gap-2 text-[10px] opacity-80">
          {answer.gi && <span className="px-1.5 py-0.5 rounded border border-current" title={`Confidence ${Math.round(answer.gi.confidence * 100)}%`}>{answer.gi.confidenceLabel}</span>}
          <span>Sources: {answer.sourceSystems.join(', ') || '—'}</span>
        </div>
      </div>
      <div className="font-bold">{answer.title}</div>
      {stale && (
        <div role="status" className="text-xs border border-amber-500/60 rounded-lg px-2 py-1 flex flex-wrap items-center gap-2">
          <span>The game state has changed since this answer — actions are hidden until it is refreshed.</span>
          {onRefresh && <button type="button" className="underline font-semibold" onClick={() => onRefresh(answer.query)}>Refresh answer</button>}
        </div>
      )}
      {answer.gi?.freshnessNote && !stale && <div className="text-xs opacity-80">{answer.gi.freshnessNote}</div>}
      {!answer.grounded && !answer.clarification && <div className="text-xs text-amber-500 font-semibold">Limited evidence — treat this as incomplete.</div>}
      {answer.sections && answer.sections.length > 0 ? (
        <div className="text-sm space-y-2 v94-stagger">
          {answer.sections.map(sec => (
            <section key={sec.id} aria-label={sec.heading || undefined}>
              {sec.heading && <div className="text-[11px] font-bold uppercase tracking-wider opacity-70">{sec.heading}</div>}
              <ul className="space-y-0.5">
                {sec.claims.map(c => {
                  const badge = claimBadge(c);
                  return (
                    <li key={c.id} className="flex flex-wrap items-baseline gap-x-2">
                      <span>{c.text}</span>
                      {badge && <span className={`text-[10px] px-1.5 rounded ${GI_CERTAINTY_BADGE[c.certainty] || 'bg-slate-600 text-white'}`}>{badge}</span>}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="text-sm space-y-1">
          {answer.lines.map((line, i) => <p key={i}>{line}</p>)}
        </div>
      )}
      {actions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {actions.map(b => (
            <button
              key={b.id}
              type="button"
              onClick={() => onButton(b)}
              className={`${b.tone === 'primary' ? theme.button : b.tone === 'danger' ? 'bg-red-600 hover:bg-red-500 text-white' : theme.buttonSecondary} px-3 py-1.5 rounded-lg text-xs font-semibold`}
            >
              {b.label}
            </button>
          ))}
        </div>
      )}
      {followUps.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] opacity-70">You could ask:</span>
          {followUps.map(b => (
            <button key={b.id} type="button" onClick={() => onButton(b)} className={`${theme.buttonSecondary} px-2 py-0.5 rounded-full text-[11px]`}>{b.label}</button>
          ))}
        </div>
      )}
      {answer.evidence.length > 0 && (
        <div>
          <button type="button" className="text-xs underline opacity-80" aria-expanded={showEvidence} onClick={() => setShowEvidence(v => !v)}>
            {showEvidence ? 'Hide evidence' : `Show evidence & numbers (${answer.evidence.length})`}
          </button>
          {showEvidence && (
            <ul className="mt-1 text-[11px] space-y-0.5 opacity-85">
              {answer.evidence.map((e, i) => <li key={i}><span className="font-semibold">{e.source}:</span> {e.detail}</li>)}
            </ul>
          )}
        </div>
      )}
    </article>
  );
};

export type LabGroupId = 'ai_engine' | 'team' | 'assistants' | 'automation' | 'rules' | 'memory' | 'replay_diag' | 'settings';

export const LAB_GROUP_META: Record<LabGroupId, { title: string; icon: string }> = {
  ai_engine: { title: 'AI Engine & Algorithms', icon: '⚙️' },
  team: { title: 'Team Systems', icon: '👥' },
  assistants: { title: 'Assistants (Advanced)', icon: '🛡️' },
  automation: { title: 'Automation & Approvals', icon: '🤖' },
  rules: { title: 'Rules & Simulation', icon: '📐' },
  memory: { title: 'AI Memory', icon: '🧠' },
  replay_diag: { title: 'Replay, Ledger & Diagnostics', icon: '🔬' },
  settings: { title: 'Settings', icon: '🗂️' }
};

export interface LabEntry {
  id: string;
  group: LabGroupId;
  title: string;
  description: string;
  onOpen: () => void;
  available?: boolean;
  unavailableReason?: string;
}

export interface LabWorkspaceProps {
  entries: LabEntry[];
  theme: V9Theme;
  technicalRows: Array<{ label: string; value: string }>;
  interfaceLevelLabel: string;
  onRunSelfTests: () => void;
  selfTestResults: V9SelfTestResult[] | null;
  /** Recent Game Intelligence plans (structured execution metadata only — no hidden AI state). */
  giDiagnostics?: GIDiagnostics[];
}

export const LabWorkspace: React.FC<LabWorkspaceProps> = ({ entries, theme, technicalRows, interfaceLevelLabel, onRunSelfTests, selfTestResults, giDiagnostics }) => {
  const [filter, setFilter] = useState('');
  const q = filter.trim().toLowerCase();
  const visible = q ? entries.filter(e => `${e.title} ${e.description} ${LAB_GROUP_META[e.group].title}`.toLowerCase().includes(q)) : entries;
  const groups = (Object.keys(LAB_GROUP_META) as LabGroupId[]).filter(g => visible.some(e => e.group === g));
  const v110Totals = v110LabTotals(selfTestResults || []); // V11.0 (SECTION 20BM, Q8): skipped rows are counted apart, never as passes
  return (
    <div className="space-y-4" data-testid="v9-lab">
      <div className={`${theme.card} ${theme.border} border rounded-xl p-4 space-y-2`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-bold text-lg">🧪 LAB</div>
            <div className={`text-xs ${theme.textMuted || 'opacity-75'}`}>
              Deep configuration for the systems under the game. You never need LAB to play — every system here keeps working with its current settings.
              Settings detail level: {interfaceLevelLabel}.
            </div>
          </div>
          <label className="text-xs flex items-center gap-2">
            <span className="sr-only">Filter LAB systems</span>
            <input
              type="search"
              value={filter}
              onChange={e => setFilter(e.target.value)}
              placeholder="Find a system…"
              className={`${theme.border} border rounded-lg px-2 py-1 text-sm bg-transparent`}
            />
          </label>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {groups.map(g => (
          <section key={g} aria-label={LAB_GROUP_META[g].title} className={`${theme.card} ${theme.border} border rounded-xl p-3`}>
            <h3 className="font-bold text-sm mb-2">{LAB_GROUP_META[g].icon} {LAB_GROUP_META[g].title}</h3>
            <div className="space-y-1.5">
              {visible.filter(e => e.group === g).map(e => (
                <button
                  key={e.id}
                  type="button"
                  onClick={e.onOpen}
                  disabled={e.available === false}
                  title={e.available === false ? e.unavailableReason : e.description}
                  className={`w-full text-left ${theme.border} border rounded-lg px-3 py-2 hover:opacity-100 opacity-90 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400`}
                >
                  <div className="text-sm font-semibold">{e.title}</div>
                  <div className="text-[11px] opacity-75">{e.available === false ? e.unavailableReason : e.description}</div>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <section aria-label="Game Intelligence inspector" className={`${theme.card} ${theme.border} border rounded-xl p-3`} data-testid="v9-gi-inspector">
        <h3 className="font-bold text-sm mb-1">🧠 Game Intelligence inspector</h3>
        <p className={`text-[11px] mb-2 ${theme.textMuted || 'opacity-75'}`}>How recent questions were understood, planned and verified. Execution metadata only.</p>
        {!giDiagnostics?.length ? (
          <div className="text-xs opacity-70">Ask something in INTELLIGENCE to see its plan here.</div>
        ) : (
          <div className="space-y-2">
            {giDiagnostics.slice().reverse().map(d => (
              <details key={`${d.queryId}_${d.planId}`} className={`${theme.border} border rounded-lg px-2 py-1 text-[11px]`}>
                <summary className="cursor-pointer font-semibold">“{d.normalizedQuery}” — {d.queryType} · {d.primary} · {Math.round(d.confidence * 100)}%</summary>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5 mt-1 font-mono">
                  <div><dt className="inline opacity-70">supporting: </dt><dd className="inline">{d.supporting.join(', ') || '—'}</dd></div>
                  <div><dt className="inline opacity-70">domains: </dt><dd className="inline">{d.domains.join(', ') || '—'}</dd></div>
                  <div><dt className="inline opacity-70">entities: </dt><dd className="inline">{d.entities.join(', ') || '—'}</dd></div>
                  <div><dt className="inline opacity-70">references: </dt><dd className="inline">{[...d.resolvedReferences, ...d.unresolvedReferences.map(r => `${r} (unresolved)`)].join(', ') || '—'}</dd></div>
                  <div><dt className="inline opacity-70">options: </dt><dd className="inline">{d.options.join(', ') || '—'}</dd></div>
                  <div><dt className="inline opacity-70">budget: </dt><dd className="inline">{d.steps.length}/{d.budget}{d.droppedSteps.length ? ` (dropped ${d.droppedSteps.join(', ')})` : ''}</dd></div>
                  <div><dt className="inline opacity-70">evidence: </dt><dd className="inline">{d.evidenceCount} facts · graph {d.graphNodes}/{d.graphEdges}</dd></div>
                  <div><dt className="inline opacity-70">freshness: </dt><dd className="inline">{d.freshness}{d.fallbackUsed ? ' · Ask-the-Game fallback' : ''}{d.clarification ? ' · clarification' : ''}</dd></div>
                  <div><dt className="inline opacity-70">verification: </dt><dd className="inline">{d.verification.passed ? `passed (${d.verification.checked} claims)` : `removed ${d.verification.removed.length}: ${d.verification.removed.map(r => r.reason).join('; ')}`}</dd></div>
                  <div><dt className="inline opacity-70">ask intent: </dt><dd className="inline">{d.askIntent}</dd></div>
                </dl>
                <ol className="mt-1 list-decimal ml-5 font-mono">
                  {d.steps.map(st => <li key={st.id}>{st.tool} — {st.status}{st.error ? ` (${st.error})` : ''}</li>)}
                </ol>
                {d.language && (
                  <details className="mt-1" data-testid="v9-gi-language">
                    <summary className="cursor-pointer opacity-80">Language understanding (GI 2.1)</summary>
                    <dl className="grid grid-cols-1 gap-y-0.5 mt-1 font-mono">
                      {([
                        ['normalized', d.language.normalizedQuery],
                        ['analysed as', d.language.effectiveQuery !== d.language.originalQuery ? d.language.effectiveQuery : ''],
                        ['typo fixes', d.language.corrections.join(', ')],
                        ['left as typed', d.language.uncorrected.join(', ')],
                        ['clauses', d.language.clauses.join(' | ')],
                        ['concepts', d.language.concepts.join(', ')],
                        ['actions', d.language.actions.join(', ')],
                        ['goals', d.language.goals.join(', ')],
                        ['problems', d.language.problems.join(', ')],
                        ['threats', d.language.threats.join(', ')],
                        ['constraints', d.language.constraints.join(', ')],
                        ['quantities', d.language.quantities.join(', ')],
                        ['time', d.language.time.join(', ')],
                        ['conditions', d.language.conditions.join(', ')],
                        ['references', d.language.references.join(', ')],
                        ['repair', d.language.repair || ''],
                        ['candidates', d.language.candidates.join(', ')],
                        ['capability scores', d.language.scores.join(', ')],
                        ['style', d.language.style === 'standard' ? '' : d.language.style],
                        ['confidence', `language ${Math.round(d.language.confidences.languageConfidence * 100)}% · entities ${Math.round(d.language.confidences.entityConfidence * 100)}% · references ${Math.round(d.language.confidences.referenceConfidence * 100)}% · frame ${Math.round(d.language.confidences.semanticFrameConfidence * 100)}%`],
                        ['freshness depends on', d.language.fingerprintDomains.join(', ')]
                      ] as Array<[string, string]>).filter(([, v]) => v).map(([k, v]) => (
                        <div key={k}><dt className="inline opacity-70">{k}: </dt><dd className="inline break-words">{v}</dd></div>
                      ))}
                    </dl>
                  </details>
                )}
              </details>
            ))}
          </div>
        )}
      </section>
      <section aria-label="Technical control state" className={`${theme.card} ${theme.border} border rounded-xl p-3`}>
        <h3 className="font-bold text-sm mb-2">🔧 Technical Co-Pilot state</h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs font-mono">
          {technicalRows.map(r => (
            <div key={r.label} className="flex justify-between gap-2"><dt className="opacity-70">{r.label}</dt><dd>{r.value}</dd></div>
          ))}
        </dl>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={onRunSelfTests} className={`${theme.buttonSecondary} px-3 py-1.5 rounded-lg text-xs font-semibold`} data-testid="v9-run-self-tests">
            Run V9 + Game Intelligence 2.1 self-tests
          </button>
          {selfTestResults && <span className="text-xs font-semibold" data-testid="v110-lab-totals">{v110Totals.passed}/{v110Totals.total} passed{v110Totals.skipped > 0 ? ` · ${v110Totals.skipped} skipped` : ''}{v110Totals.failed > 0 ? ` · ${v110Totals.failed} failed` : ''}</span>}{/* V11.0 (SECTION 20BM, Q8) */}
        </div>
        {selfTestResults && (
          <ul className="mt-2 text-[11px] space-y-0.5 max-h-64 overflow-y-auto">
            {selfTestResults.map(r => (
              <li key={r.id}>{r.skipped ? <span className="text-amber-500" aria-label="skipped">–</span> : <span className={r.passed ? 'text-emerald-500' : 'text-red-500'}>{r.passed ? '✓' : '✗'}</span>} {r.name}{r.passed ? '' : ` — ${r.skipped ? 'skipped: ' : ''}${r.detail}`}</li>/* V11.0 (SECTION 20BM, Q8): a skipped row shows as skipped */
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 5. V9 SELF-TESTS (pure; run from LAB → Technical Co-Pilot state)
// ----------------------------------------------------------------------------

export interface V9SelfTestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
  /** V11.0 (SECTION 20BM, Q8): true = the check did not run (detail says why). A skipped row is never a pass: passed is false and the LAB counts it as skipped. */
  skipped?: boolean;
}


