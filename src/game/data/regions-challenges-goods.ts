// <imports> written by `npm run imports`: do not edit this block
import {
  type ActionPointActionId, type ActionPointCategory, type ActionPointCost, type CampaignChapter, type CareerAchievement, type CrisisChain,
  type EmergencyActionDefinition, type ExpeditionCampaign, type ExpeditionModeDefinition, type ExpeditionModeId, type ExpeditionRiskChoice,
  type ExpeditionRiskProfile, type ExpeditionTarget, type ExternalTerritoryData, type ExternalTerritoryTier, type ExternalTerritoryTierMeta,
  getTerritoryTierValues, type InfrastructureProject, type PresetScenario, process, type RegionalContract, type RelicRarity, type RelicRewardItem,
  type WinMetric,
} from './types';
import {
  type AiEvaluationFactorSetting, type AiPersonalityV63, computeActorChallengeScore, computeTeamChallengeScore, type TeamAiRole, type TeamBrainModeV63,
  type TeamModeAiSystemProfile, type WinMetricProfile,
} from '../core/helpers';
import { type DontAskAgainPrefs } from '../saves/save-load-replay';
import { type ActorState } from '../rules/actions-and-reducer';
import { calculateActorOutstandingDebt } from '../rules/economy-and-teams';
import { type CommandCenterRecommendation, computeCanonicalStateHash, computeTakeoverFingerprint } from '../rival/decision-systems';
import { type PersonalRecord } from '../advice/ask-the-game';
import { type EconomyReserveStrength } from '../assistants/strategy-planner';
import { v101AfterNextPaint } from '../core/engine-integrity';
// </imports>
// ============================================================================
// SECTION 2: GAME DATA AND CONSTANTS
// ============================================================================
// DIAG2: In-Memory Ring Buffer & Telemetry Sink for Sandbox Observation
export interface Diag2EventRecord {
  seq: number;
  timestamp: number;
  name: string;
  payload: Record<string, any>;
  formatted: string;
  isDup: boolean;
}

export const DIAG2_BUFFER_CAPACITY = 40;
export const DIAG2_EVENT_BUFFER: Diag2EventRecord[] = [];
export let diag2SequenceCounter = 0;
export let diag2TotalEventsRecorded = 0;
export let diag2MountCounter = 0;
export function diag2CountMount(): void { diag2MountCounter++; }
export let diag2FirstGate1BlockSnapshot: Diag2EventRecord[] | null = null;
let diag2LastEventSig = '';

export const diag2Listeners = new Set<() => void>();

export function notifyDiag2Listeners() {
  for (const listener of diag2Listeners) {
    try {
      listener();
    } catch {
      // safe no-op
    }
  }
}

let copilotWaitingShellRuntimeEnabled = false;
export function setCoPilotWaitingShellRuntimeEnabled(enabled: boolean): void {
  copilotWaitingShellRuntimeEnabled = Boolean(enabled);
  if (!copilotWaitingShellRuntimeEnabled) {
    setCoPilotWaitingShell(false);
  }
}

export function setCoPilotWaitingShell(visible: boolean, actorLabel?: string): void {
  try {
    if (typeof document === 'undefined') return;
    if (visible && !copilotWaitingShellRuntimeEnabled) return;
    let el = document.getElementById('copilot-waiting-shell');
    if (!visible) {
      el?.remove();
      return;
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'copilot-waiting-shell';
      el.setAttribute('data-testid', 'copilot-waiting-shell');
      el.setAttribute(
        'style',
        'position:fixed;inset:0;z-index:2147483645;background:#0f172a;color:#e2e8f0;padding:32px;font-family:ui-sans-serif,system-ui,sans-serif'
      );
      document.body.appendChild(el);
    }
    const nameRaw = actorLabel && String(actorLabel).trim() ? String(actorLabel) : 'Another player';
    const name = nameRaw.replace(/</g, '&lt;');
    el.innerHTML = `<div style="max-width:560px"><div style="font-size:20px;font-weight:800;color:#93c5fd">Co-Pilot is waiting for other players</div><p style="margin-top:12px;color:#cbd5e1;line-height:1.5">${name} is taking their turn. Yours starts by itself afterwards.</p></div>`;
  } catch {
    // shell must never throw
  }
}

/** Full-screen "waiting for other players" overlay. Off by default — the HUD stays visible. */
export function isCoPilotWaitingShellEnabled(settings?: any): boolean {
  const cp = settings?.coPilotSettings || settings;
  return cp?.showWaitingForOtherPlayersShell === true;
}

let diag2RuntimeEnabled = false;
export function setDiag2RuntimeEnabled(enabled: boolean): void {
  diag2RuntimeEnabled = Boolean(enabled);
}

let copilotStartPhaseOverlayEnabled = false;
export function setCoPilotStartPhaseOverlayEnabled(enabled: boolean): void {
  copilotStartPhaseOverlayEnabled = Boolean(enabled);
  if (!copilotStartPhaseOverlayEnabled && typeof document !== 'undefined') {
    document.getElementById('copilot-start-phase')?.remove();
  }
}

export function setCoPilotStartPhase(phase: string): void {
  try {
    let prevRunTail = '';
    if (typeof window !== 'undefined') {
      (window as any).__copilotStartPhase = phase;
      // Resume-hang diagnostics: persist the phase sequence in sessionStorage so it survives a
      // main-thread hang + Ctrl+Shift+R. On the first call of a page load, the previous run's log
      // is moved to copilotPhaseLogPrev and its tail is painted under the live label.
      try {
        const w = window as any;
        const ss = window.sessionStorage;
        if (!Array.isArray(w.__copilotPhaseLog)) {
          w.__copilotPhaseLog = [];
          const prev = ss?.getItem('copilotPhaseLog') || '';
          if (prev) ss?.setItem('copilotPhaseLogPrev', prev);
          w.__copilotPhaseLogPrev = prev;
        }
        const log: string[] = w.__copilotPhaseLog;
        const now = typeof performance !== 'undefined' && typeof performance.now === 'function' ? Math.round(performance.now()) : Date.now();
        log.push(`${now}:${phase}`);
        if (log.length > 80) log.splice(0, log.length - 80);
        ss?.setItem('copilotPhaseLog', log.join('\n'));
        const prevLog = String(w.__copilotPhaseLogPrev || '');
        if (prevLog) prevRunTail = prevLog.split('\n').slice(-6).join(' > ');
      } catch {
        // storage may be unavailable; overlay still paints
      }
    }
    if (typeof document === 'undefined' || !copilotStartPhaseOverlayEnabled) return;
    let el = document.getElementById('copilot-start-phase');
    if (!el) {
      el = document.createElement('div');
      el.id = 'copilot-start-phase';
      el.setAttribute(
        'data-testid',
        'copilot-start-phase'
      );
      el.setAttribute(
        'style',
        'position:fixed;left:8px;top:8px;z-index:2147483646;background:#0f172a;color:#7dd3fc;padding:8px 12px;font:12px/1.4 ui-monospace,monospace;border:1px solid #38bdf8;pointer-events:none;max-width:90vw'
      );
      document.body.appendChild(el);
    }
    el.textContent = prevRunTail
      ? `[Co-Pilot Start] ${phase}\n[prev run tail] ${prevRunTail}`
      : `[Co-Pilot Start] ${phase}`;
    if (prevRunTail) el.style.whiteSpace = 'pre-wrap';
  } catch {
    // overlay must never throw
  }
}

export function afterNextPaint(fn: () => void): void {
  // V10.1 (SECTION 20BK): a tab in the background never gets animation frames, so team AI turns and the Co-Pilot hand-off that wait here froze there.
  // The work now runs once: after the paint when the page can paint, from a short timer when it is hidden, and from a safety timer when frames stop.
  v101AfterNextPaint(fn, {
    raf: typeof requestAnimationFrame === 'function' ? (cb: () => void) => requestAnimationFrame(cb) : null,
    later: (cb: () => void, ms: number) => setTimeout(cb, ms),
    hidden: typeof document !== 'undefined' && document.visibilityState === 'hidden'
  });
}

export const COPILOT_MAX_BLOCKED_CONTINUES = 2;

export function shouldHoldAfterBlockedContinue(blockedContinueCount: number): boolean {
  return blockedContinueCount >= COPILOT_MAX_BLOCKED_CONTINUES;
}

export function hashCoPilotLiveState(stateObj: any): string {
  try {
    if (typeof computeTakeoverFingerprint === 'function') {
      return computeTakeoverFingerprint(stateObj);
    }
  } catch {
    // fall through
  }
  try {
    return typeof computeCanonicalStateHash === 'function' ? computeCanonicalStateHash(stateObj) : '';
  } catch {
    return '00000000';
  }
}

export function formatDiagField(v: any): string {
  if (v === undefined) return 'und';
  if (v === null) return 'null';
  if (v === true) return 'T';
  if (v === false) return 'F';
  return String(v);
}

export function formatDiag2CompactLine(seq: number, name: string, p: Record<string, any>, isDup: boolean): string {
  const dupPrefix = isDup ? '⟳DUP ' : '';
  const seqStr = `#${seq.toString().padStart(2, '0')}`;
  
  if (name === 'SET_TURN') {
    return `${seqStr} ${dupPrefix}SET_TURN ${p.prevActorId}→${p.nextActorId} tc=${p.turnCounter} team=${p.isTeam ? 'T' : 'F'} pay=${p.payloadNextTurn}`;
  }
  if (name === 'SET_CURRENT_ACTOR') {
    return `${seqStr} ${dupPrefix}SET_CURRENT_ACTOR ${p.prevActorId}→${p.nextActorId} tc=${p.turnCounter} team=${p.isTeam ? 'T' : 'F'}`;
  }
  if (name === 'ADVANCE_ACTOR_TURN') {
    return `${seqStr} ${dupPrefix}ADVANCE_ACTOR_TURN ${p.prevActorId}→${p.nextActorId} tc=${p.turnCounter}→${p.nextTurnCounter} team=${p.isTeam ? 'T' : 'F'}`;
  }
  if (name === 'SET_TURN_COUNTER') {
    return `${seqStr} ${dupPrefix}SET_TURN_COUNTER tc ${p.prevTurnCounter}→${p.nextTurnCounter} actor=${p.currentActorId} team=${p.isTeam ? 'T' : 'F'}`;
  }
  if (name === 'RESET_GAME') {
    return `${seqStr} ${dupPrefix}RESET_GAME actor ${p.prevActorId}→${p.nextActorId} tc ${p.prevTurnCounter}→${p.nextTurnCounter}`;
  }
  if (name === 'LOAD_STATE_ACTOR') {
    return `${seqStr} ${dupPrefix}LOAD_STATE_ACTOR ${p.prevActorId}→${p.nextActorId} tc=${p.turnCounter} payTc=${p.payloadTurnCounter} team=${p.isTeam ? 'T' : 'F'}`;
  }
  if (name === 'LOAD_STATE_TC') {
    return `${seqStr} ${dupPrefix}LOAD_STATE_TC tc ${p.prevTurnCounter}→${p.nextTurnCounter} actor=${p.currentActorId} payActor=${p.payloadActorId} team=${p.isTeam ? 'T' : 'F'}`;
  }
  if (name === 'COPILOT_COMMIT_ACTOR') {
    return `${seqStr} ${dupPrefix}COPILOT_COMMIT_ACTOR ${p.prevActorId}→${p.nextActorId} tc=${p.turnCounter} team=${p.isTeam ? 'T' : 'F'}`;
  }
  if (name === 'COPILOT_COMMIT_TC') {
    return `${seqStr} ${dupPrefix}COPILOT_COMMIT_TC tc ${p.prevTurnCounter}→${p.nextTurnCounter} actor=${p.currentActorId} team=${p.isTeam ? 'T' : 'F'}`;
  }
  // DIAG3: Extended commit boundary formatting
  if (name === 'COMMIT_PRE') {
    const plStr = p.livePlayerExists ? `pl[k=${formatDiagField(p.livePlayerKind)} ai=${formatDiagField(p.livePlayerIsAi)} hu=${formatDiagField(p.livePlayerIsHuman)}]` : 'pl[NONE]';
    const payAbpStr = p.payAbpExists ? `payAbp[k=${formatDiagField(p.payAbpKind)} ai=${formatDiagField(p.payAbpIsAi)} hu=${formatDiagField(p.payAbpIsHuman)}]` : 'payAbp[NONE]';
    return `${seqStr} ${dupPrefix}COMMIT_PRE live[act=${p.liveStateCurrentActorId} tc=${p.liveStateTurnCounter} ${plStr}] pay[act=${p.payloadCurrentActorId} tc=${p.payloadTurnCounter} ${payAbpStr} hasAb=${p.hasPayloadActorsById ? 'T' : 'F'} hasPl=${p.hasPayloadPlayer ? 'T' : 'F'}] actType=${p.actionType}`;
  }
  if (name === 'COMMIT_POST') {
    const plStr = p.postPlayerExists ? `postPl[k=${formatDiagField(p.postPlayerKind)} ai=${formatDiagField(p.postPlayerIsAi)} hu=${formatDiagField(p.postPlayerIsHuman)}]` : 'postPl[NONE]';
    const payAbpStr = p.payAbpExists ? `payAbp[k=${formatDiagField(p.payAbpKind)} ai=${formatDiagField(p.payAbpIsAi)} hu=${formatDiagField(p.payAbpIsHuman)}]` : 'payAbp[NONE]';
    return `${seqStr} ${dupPrefix}COMMIT_POST live[act=${p.liveStateCurrentActorId} tc=${p.liveStateTurnCounter} ${plStr}] pay[act=${p.payloadCurrentActorId} tc=${p.payloadTurnCounter} ${payAbpStr} hasAb=${p.hasPayloadActorsById ? 'T' : 'F'} hasPl=${p.hasPayloadPlayer ? 'T' : 'F'}] actType=${p.actionType}`;
  }
  // DIAG3: Gate 1 actor resolution formatting
  if (name === 'ACTOR-RESOLVE') {
    const abpStr = p.abpExists
      ? `abp[k=${formatDiagField(p.abpKind)} ai=${formatDiagField(p.abpIsAi)} hu=${formatDiagField(p.abpIsHuman)} tid=${formatDiagField(p.abpTeamId)}]`
      : 'abp[NONE]';
    const pStr = p.pExists
      ? `p[k=${formatDiagField(p.pKind)} ai=${formatDiagField(p.pIsAi)} hu=${formatDiagField(p.pIsHuman)}]`
      : 'p[NONE]';
    const keysStr = Array.isArray(p.actorKeys) ? p.actorKeys.slice(0, 4).join(',') : '';
    return `${seqStr} ${dupPrefix}ACTOR-RESOLVE keys=[${keysStr}] ${abpStr} ${pStr} isHu=${p.isHuman ? 'T' : 'F'} huId=${formatDiagField(p.humanPlayerId)}`;
  }
  if (name === 'GATE1-TICK') {
    return `${seqStr} ${dupPrefix}GATE1-TICK can=${p.canCoPilotActNow ? 'T' : 'F'} act=${p.currentActorId} turn=${p.currentTurn} tc=${p.turnCounter} team=${p.isTeam ? 'T' : 'F'} sess=${formatDiagField(p.sessionStatus)} ap=${formatDiagField(p.apRemaining)} used=${formatDiagField(p.actionsUsedThisTurn)} stop=${p.manualStopLatched ? 'T' : 'F'} int=${p.isInterruptedByPlayer ? 'T' : 'F'} resumable=${p.autoResumable ? 'T' : 'F'}`;
  }
  if (name === 'GATE1-WAIT') {
    return `${seqStr} ${dupPrefix}GATE1-WAIT can=F act=${p.currentActorId} tc=${p.turnCounter} team=${p.isTeam ? 'T' : 'F'} sess=${formatDiagField(p.sessionStatus)} rsn=${p.reason || 'other_actor'}`;
  }
  if (name === 'GATE1-BLOCK') {
    return `${seqStr} ${dupPrefix}GATE1-BLOCK can=F act=${p.currentActorId} tc=${p.turnCounter} team=${p.isTeam ? 'T' : 'F'} mode=${p.selectedMode || p.gameMode} sess=${formatDiagField(p.sessionStatus)} why=${p.reason || 'unexpected'}`;
  }
  if (name === 'GATE2-OWNERSHIP') {
    return `${seqStr} ${dupPrefix}GATE2-OWNERSHIP can=${p.canCoPilotActNow ? 'T' : 'F'} act=${p.currentActorId} tc=${p.turnCounter} mode=${p.selectedMode}`;
  }
  if (name === 'GATE3-ENDTURN') {
    return `${seqStr} ${dupPrefix}GATE3-ENDTURN can=${p.canCoPilotActNow ? 'T' : 'F'} act=${p.currentActorId} tc=${p.turnCounter} mode=${p.selectedMode}`;
  }
  if (name === 'ADVANCE_ENTRY') {
    return `${seqStr} ${dupPrefix}ADVANCE_ENTRY act=${p.currentActorId} idx=${p.currentIndex}→${p.nextIndex} next=${p.nextActorId} tc=${p.currentTurnCounter}`;
  }
  if (name === 'ADVANCE_EXIT') {
    return `${seqStr} ${dupPrefix}ADVANCE_EXIT next=${p.nextActorId} nextTc=${p.nextTurnCounter} disp[tc=${p.reachedDispatchTurnCounter ? 'T' : 'F'} rnd=${p.reachedDispatchRoundNumber ? 'T' : 'F'} act=${p.reachedDispatchCurrentActor ? 'T' : 'F'} turn=${p.reachedDispatchTurn ? 'T' : 'F'}]`;
  }
  // CPFIX5: Session status transition compact formatting
  if (name === 'SESSION-STATUS') {
    const prev = formatDiagField(p.prevStatus);
    const next = formatDiagField(p.nextStatus);
    const writer = p.writer || 'unknown';
    const act = formatDiagField(p.currentActorId);
    const tc = formatDiagField(p.turnCounter);
    const rsn = p.reason ? ` rsn=${p.reason}` : '';
    const tok = p.sessionToken ? ` tok=..${String(p.sessionToken).slice(-4)}` : '';
    return `${seqStr} ${dupPrefix}SESSION-STATUS ${prev}→${next} w=${writer} act=${act} tc=${tc}${rsn}${tok}`;
  }
  // CPFIX6: AP-CHECK probe compact formatting
  if (name === 'AP-CHECK') {
    const actUsedStr = p.actionsUsedType === 'undefined' ? 'und' : String(p.actionsUsedThisTurn);
    const ovrStr = p.overrideType === 'undefined' ? 'und' : String(p.overrideActionsGranted);
    const apPtsStr = p.actionPointsType === 'undefined' ? 'und' : `${p.actionPoints}(${p.actionPointsType})`;
    const limStr = p.actionLimitsEnabled === false ? 'lim=F' : `lim=T max=${formatDiagField(p.playerActionsPerDay)}`;
    return `${seqStr} ${dupPrefix}AP-CHECK ap=${p.ap} used=${actUsedStr} ovr=${ovrStr} apPts=${apPtsStr} ${limStr} act=${formatDiagField(p.currentActorId)} tc=${formatDiagField(p.turnCounter)} src=${p.resolvedFrom}`;
  }
  if (name === 'APP_MOUNT') {
    return `${seqStr} ${dupPrefix}APP_MOUNT count=${p.mountCount} isStrictModeDoubleMount=${p.isStrictModeDoubleMount ? 'T' : 'F'}`;
  }
  // CPFIX7: CANDIDATE-REJECT probe compact formatting
  if (name === 'CANDIDATE-REJECT') {
    const attStr = p.attempt !== undefined ? ` att=${p.attempt}/${p.maxAttempts || 5}` : '';
    const chkStr = p.failedCheck ? ` chk=${p.failedCheck}` : '';
    return `${seqStr} ${dupPrefix}CANDIDATE-REJECT actType=${p.actionType || p.type}${attStr}${chkStr} rsn=${p.reason || 'unknown'}`;
  }
  if (name === 'COPILOT_LOOP_BEGIN') {
    return `${seqStr} ${dupPrefix}COPILOT_LOOP_BEGIN act=${formatDiagField(p.currentActorId)} tc=${formatDiagField(p.turnCounter)} sess=${formatDiagField(p.sessionStatus)} ap=${formatDiagField(p.ap)} gen=${formatDiagField(p.executionGeneration)}`;
  }
  if (name === 'COPILOT_ACTION_SELECTED') {
    return `${seqStr} ${dupPrefix}COPILOT_ACTION_SELECTED type=${p.actionType || p.type} att=${formatDiagField(p.attempt)}/${formatDiagField(p.maxAttempts)}`;
  }
  if (name === 'COPILOT_ACTION_COMMITTED') {
    return `${seqStr} ${dupPrefix}COPILOT_ACTION_COMMITTED type=${p.actionType || p.type} apLeft=${formatDiagField(p.apRemaining)} turnActs=${formatDiagField(p.actionsThisHumanTurn)} total=${formatDiagField(p.actionsExecutedCount)}`;
  }
  if (name === 'COPILOT_REPLAN') {
    return `${seqStr} ${dupPrefix}COPILOT_REPLAN reason=${p.reason || 'continue'} ap=${formatDiagField(p.ap)} turnActs=${formatDiagField(p.actionsThisHumanTurn)}`;
  }
  if (name === 'COPILOT_END_TURN_REQUEST') {
    return `${seqStr} ${dupPrefix}COPILOT_END_TURN_REQUEST rsn=${p.reason || 'unknown'} act=${formatDiagField(p.currentActorId)} tc=${formatDiagField(p.turnCounter)} once=${p.alreadyIssued ? 'dup' : 'ok'}`;
  }
  if (name === 'COPILOT_CANCELLED_STALE_EXECUTION') {
    return `${seqStr} ${dupPrefix}COPILOT_CANCELLED_STALE_EXECUTION rsn=${p.reason || 'stale'} gen=${formatDiagField(p.executionGeneration)} tok=${p.sessionToken ? '..' + String(p.sessionToken).slice(-4) : 'none'}`;
  }
  if (name === 'COPILOT_RESUME') {
    return `${seqStr} ${dupPrefix}COPILOT_RESUME act=${formatDiagField(p.currentActorId)} tc=${formatDiagField(p.turnCounter)} days=${formatDiagField(p.currentTurnCount)} w=${p.writer || 'unknown'} tok=${p.sessionToken ? '..' + String(p.sessionToken).slice(-4) : 'none'}`;
  }
  if (name === 'COPILOT_CLAIM') {
    return `${seqStr} ${dupPrefix}COPILOT_CLAIM key=${formatDiagField(p.claimedTurnKey)} epoch=${formatDiagField(p.epoch)} w=${p.writer || 'unknown'} act=${formatDiagField(p.currentActorId)}`;
  }
  if (name === 'COPILOT_CLAIM_RELEASE') {
    return `${seqStr} ${dupPrefix}COPILOT_CLAIM_RELEASE key=${formatDiagField(p.claimedTurnKey)} epoch=${formatDiagField(p.epoch)} w=${p.writer || 'unknown'}`;
  }
  if (name === 'COPILOT_CLAIM_BLOCK_ADVANCE') {
    return `${seqStr} ${dupPrefix}COPILOT_CLAIM_BLOCK_ADVANCE act=${formatDiagField(p.currentActorId)} tc=${formatDiagField(p.turnCounter)} key=${formatDiagField(p.claimedTurnKey)}`;
  }
  if (name === 'COPILOT_CLAIM_RESET_AP') {
    return `${seqStr} ${dupPrefix}COPILOT_CLAIM_RESET_AP prevUsed=${formatDiagField(p.prevUsed)} w=${p.writer || 'unknown'}`;
  }
  if (name === 'COPILOT_NO_LEGAL_ACTION') {
    return `${seqStr} ${dupPrefix}COPILOT_NO_LEGAL_ACTION rsn=${p.reason || 'none'} attempts=${formatDiagField(p.attempts)}`;
  }
  return `${seqStr} ${dupPrefix}${name} ${JSON.stringify(p)}`;
}

export function recordDiag2Event(name: string, payload: Record<string, any>) {
  if (!diag2RuntimeEnabled) return;
  diag2SequenceCounter++;
  diag2TotalEventsRecorded++;
  const seq = diag2SequenceCounter;
  
  // Duplicate check with previous event
  let payloadSig = '';
  try {
    payloadSig = JSON.stringify(payload);
  } catch {
    payloadSig = '[unserializable]';
  }
  const sig = `${name}:${payloadSig}`;
  const isDup = sig === diag2LastEventSig;
  diag2LastEventSig = sig;

  const formatted = formatDiag2CompactLine(seq, name, payload, isDup);
  const rec: Diag2EventRecord = {
    seq,
    timestamp: Date.now(),
    name,
    payload,
    formatted,
    isDup
  };

  DIAG2_EVENT_BUFFER.unshift(rec); // Newest at index 0
  if (DIAG2_EVENT_BUFFER.length > DIAG2_BUFFER_CAPACITY) {
    DIAG2_EVENT_BUFFER.pop(); // Drop oldest
  }

  // Latch overlay only on unexpected GATE1-BLOCK (human turn should have been executable).
  // Rival-turn waits use GATE1-WAIT and must not freeze [GATE1-BLOCKED] for the rest of the match.
  if (name === 'GATE1-BLOCK' && payload?.unexpected !== false && !diag2FirstGate1BlockSnapshot) {
    diag2FirstGate1BlockSnapshot = [...DIAG2_EVENT_BUFFER];
  }

  // Keep console.log alongside
  if (typeof console !== 'undefined' && console.log) {
    console.log(`[DIAG2] ${formatted}`, payload);
  }

  notifyDiag2Listeners();
}

export var GRAND_TOUR_FINAL_REGION: "ACT" = "ACT";

export const DEFAULT_ACTION_POINT_COSTS: Record<ActionPointActionId, ActionPointCost> = {
  travel: 1,
  challenges: 1,
  gather: 1,
  explore: 1,
  support_ally: 1,
  end_turn: 0,
  sell_resources: 0,
  buy_resources: 0,
  resource_market: 0,
  investments: 1,
  emergency_loan: 0,
  regional_deposit: 1,
  equipment_purchase: 1,
  infrastructure_project: 1,
  contract_accept: 0,
  contract_objective: 1,
  attack: 1,
  sabotage: 1,
  regional_competition: 1,
  rival_interaction: 1,
  negotiation: 1,
  hostile_action: 1,
  support_teammate: 1,
  shared_treasury_request: 0,
  team_funding: 1,
  team_command: 1,
  governance_proposal: 0,
  governance_approval: 0,
  strategic_directive: 1,
  expedition_begin: 1,
  expedition_advance: 1,
  expedition_choice: 1,
  expedition_equipment: 0,
  expedition_retreat: 0,
  expedition_objective: 1,
  relic_ability: 1,
  automation_action: 1,
  copilot_action: 1,
  scenario_action: 1,
  career_action: 1,
  event_choice_action: 1,
};

export const ACTION_POINT_CATEGORIES: Array<{
  id: ActionPointCategory;
  title: string;
  actions: Array<{ id: ActionPointActionId; label: string; description: string; defaultCost: ActionPointCost }>;
}> = [
  {
    id: 'core',
    title: 'Core Actions',
    actions: [
      { id: 'travel', label: 'Travel', description: 'Move to adjacent region or territory', defaultCost: 1 },
      { id: 'challenges', label: 'Attempt Challenge', description: 'Participate in a regional mini-game or challenge', defaultCost: 1 },
      { id: 'gather', label: 'Gather Resource', description: 'The cost of Work for Wages (the game has no separate gather action)', defaultCost: 1 }, // V10.1 (SECTION 20BH): said "extract resources", an action the game does not have; Work for Wages is what pays this cost
      { id: 'explore', label: 'Explore / Discover', description: 'Not used in this version (the game has no explore action); kept so saved settings still load', defaultCost: 1 }, // V10.1 (SECTION 20BH): honest text, the id stays
      { id: 'support_ally', label: 'Support Ally', description: 'Send aid or assistance to an ally', defaultCost: 1 },
      { id: 'end_turn', label: 'End Turn', description: 'Finish current turn (always free)', defaultCost: 0 }
    ]
  },
  {
    id: 'economy',
    title: 'Economy Actions',
    actions: [
      { id: 'sell_resources', label: 'Sell Resources', description: 'Sell collected items on the local market', defaultCost: 0 },
      { id: 'buy_resources', label: 'Buy Resources', description: 'Purchase items on the Commodity Market (a Resource Market purchase you make by hand always uses at least 1 action)', defaultCost: 0 }, // V9.9 (SECTION 20AU): the text now says what the game charges
      { id: 'resource_market', label: 'Resource Market Transaction', description: 'Trade bulk commodities', defaultCost: 0 },
      { id: 'investments', label: 'Investment Project', description: 'Start a yield-generating investment', defaultCost: 1 },
      { id: 'emergency_loan', label: 'Emergency Loan', description: 'Borrow emergency funds', defaultCost: 0 },
      { id: 'regional_deposit', label: 'Regional Control Deposit', description: 'Deposit funds to boost regional influence', defaultCost: 1 },
      { id: 'equipment_purchase', label: 'Equipment Purchase', description: 'Buy specialized gear from shop', defaultCost: 1 },
      { id: 'infrastructure_project', label: 'Infrastructure Project', description: 'Build regional upgrades', defaultCost: 1 },
      { id: 'contract_accept', label: 'Accept Contract', description: 'Sign a commercial or trade contract', defaultCost: 0 },
      { id: 'contract_objective', label: 'Complete Contract Objective', description: 'Fulfill contract requirements', defaultCost: 1 }
    ]
  },
  {
    id: 'competitive',
    title: 'Competitive Actions',
    actions: [
      { id: 'attack', label: 'Attack Opponent', description: 'Launch a direct attack or contest', defaultCost: 1 },
      { id: 'sabotage', label: 'Sabotage', description: 'Disrupt rival economic or travel operations', defaultCost: 1 },
      { id: 'regional_competition', label: 'Regional Competition', description: 'Compete for majority control', defaultCost: 1 },
      { id: 'rival_interaction', label: 'Rival Interaction', description: 'Engage with rival faction', defaultCost: 1 },
      { id: 'negotiation', label: 'Negotiation', description: 'Initiate formal treaty or pact negotiations', defaultCost: 1 },
      { id: 'hostile_action', label: 'Hostile Takeover / Action', description: 'Execute high-conflict operation', defaultCost: 1 }
    ]
  },
  {
    id: 'team',
    title: 'Team & Governance Actions',
    actions: [
      { id: 'support_teammate', label: 'Support Teammate', description: 'Transfer resources or boost teammate', defaultCost: 1 },
      { id: 'shared_treasury_request', label: 'Treasury Request', description: 'Request team funds', defaultCost: 0 },
      { id: 'team_funding', label: 'Team Funding Contribution', description: 'Deposit into team treasury', defaultCost: 1 },
      { id: 'team_command', label: 'Team Command Authority', description: 'Issue team-wide operational order', defaultCost: 1 },
      { id: 'governance_proposal', label: 'Governance Proposal', description: 'Propose team rule change', defaultCost: 0 },
      { id: 'governance_approval', label: 'Governance Vote / Approval', description: 'Vote on pending team proposal', defaultCost: 0 },
      { id: 'strategic_directive', label: 'Strategic Directive', description: 'Issue high-level directive', defaultCost: 1 }
    ]
  },
  {
    id: 'expedition',
    title: 'Expedition Actions',
    actions: [
      { id: 'expedition_begin', label: 'Begin Expedition', description: 'Launch a multi-turn territory journey', defaultCost: 1 },
      { id: 'expedition_advance', label: 'Advance Expedition Leg', description: 'Progress along expedition route', defaultCost: 1 },
      { id: 'expedition_choice', label: 'Expedition Event Choice', description: 'Make tactical decision during journey', defaultCost: 1 },
      { id: 'expedition_equipment', label: 'Use Expedition Gear', description: 'Deploy survival or specialized gear', defaultCost: 0 },
      { id: 'expedition_retreat', label: 'Emergency Expedition Retreat', description: 'Abort expedition and return safely', defaultCost: 0 },
      { id: 'expedition_objective', label: 'Complete Expedition Goal', description: 'Secure territory objective', defaultCost: 1 }
    ]
  },
  {
    id: 'special',
    title: 'Special & Specialization Actions',
    actions: [
      { id: 'relic_ability', label: 'Relic / Ability Activation', description: 'Trigger active character ability', defaultCost: 1 },
      { id: 'automation_action', label: 'Auto Mode Executed Action', description: 'Action performed under Auto Mode', defaultCost: 1 },
      { id: 'copilot_action', label: 'Co-Pilot Recommended Action', description: 'Action executed via Co-Pilot', defaultCost: 1 },
      { id: 'scenario_action', label: 'Scenario Event Action', description: 'Execute scenario milestone', defaultCost: 1 },
      { id: 'career_action', label: 'Career Milestone Action', description: 'Claim career perk or action', defaultCost: 1 },
      { id: 'event_choice_action', label: 'Full Event Choice Action', description: 'Resolve major story/random event', defaultCost: 1 }
    ]
  }
];

export const REGIONS: Record<string, any> = {
  QLD: { 
    name: "Queensland", 
    color: "#f4a261", 
    challenges: [
      {name: "Surf at Gold Coast", difficulty: 1, reward: 1.8, type: "physical"}, 
      {name: "Feed kangaroos", difficulty: 1, reward: 1.5, type: "wildlife"}, 
      {name: "Tour Great Barrier Reef", difficulty: 2, reward: 2.5, type: "educational"},
      {name: "Explore Daintree Rainforest", difficulty: 3, reward: 3.0, type: "physical"}
    ], 
    position: {x: 80, y: 35},
    description: "Known for its beautiful beaches and the Great Barrier Reef.",
    funFact: "Queensland is home to the world's largest sand island, Fraser Island."
  },
  NSW: { 
    name: "New South Wales", 
    color: "#e76f51", 
    challenges: [
      {name: "Visit Sydney Opera House", difficulty: 1, reward: 1.5, type: "educational"}, 
      {name: "Make a rock carving", difficulty: 2, reward: 2.0, type: "social"}, 
      {name: "Tour the Blue Mountains", difficulty: 2, reward: 2.2, type: "physical"},
      {name: "Surf at Bondi Beach", difficulty: 1, reward: 1.6, type: "physical"}
    ], 
    position: {x: 80, y: 65},
    description: "Home to Sydney, Australia's most populous city.",
    funFact: "The Sydney Harbour Bridge is nicknamed 'The Coathanger' due to its arch-based design."
  },
  VIC: { 
    name: "Victoria", 
    color: "#264653", 
    challenges: [
      {name: "Tour Great Ocean Road", difficulty: 2, reward: 2.0, type: "educational"}, 
      {name: "Visit Melbourne Museum", difficulty: 1, reward: 1.5, type: "educational"}, 
      {name: "Wine tasting tour", difficulty: 1, reward: 1.7, type: "social"},
      {name: "Explore Grampians National Park", difficulty: 3, reward: 2.8, type: "physical"}
    ], 
    position: {x: 65, y: 85},
    description: "Known for Melbourne, coffee culture and the Great Ocean Road.",
    funFact: "Melbourne has the largest tram system outside of Europe."
  },
  TAS: { 
    name: "Tasmania", 
    color: "#2a9d8f", 
    challenges: [
      {name: "Hike Cradle Mountain", difficulty: 3, reward: 2.7, type: "physical"}, 
      {name: "Visit Port Arthur", difficulty: 1, reward: 1.5, type: "educational"}, 
      {name: "Spot Tasmanian Devils", difficulty: 2, reward: 2.2, type: "wildlife"},
      {name: "Tour MONA Art Museum", difficulty: 1, reward: 1.6, type: "educational"}
    ], 
    position: {x: 75, y: 100},
    description: "An island state with pristine wilderness and unique wildlife.",
    funFact: "Tasmania has the cleanest air in the world, as measured at Cape Grim."
  },
  SA: { 
    name: "South Australia", 
    color: "#e9c46a", 
    challenges: [
      {name: "Wine tour in Barossa Valley", difficulty: 1, reward: 1.7, type: "social"}, 
      {name: "Explore Adelaide Central Market", difficulty: 1, reward: 1.4, type: "social"}, 
      {name: "Visit Kangaroo Island", difficulty: 2, reward: 2.1, type: "wildlife"},
      {name: "Dive with Great White Sharks", difficulty: 3, reward: 3.2, type: "wildlife"}
    ], 
    position: {x: 45, y: 75},
    description: "Famous for its wine regions and festivals.",
    funFact: "South Australia is home to the world's largest collection of opals."
  },
  WA: { 
    name: "Western Australia", 
    color: "#f4a261", 
    challenges: [
      {name: "Explore Pinnacles Desert", difficulty: 2, reward: 2.0, type: "physical"}, 
      {name: "Swim with whale sharks", difficulty: 3, reward: 3.0, type: "wildlife"}, 
      {name: "Tour Margaret River", difficulty: 1, reward: 1.6, type: "educational"},
      {name: "Visit the pink Lake Hillier", difficulty: 2, reward: 2.3, type: "educational"}
    ], 
    position: {x: 15, y: 55},
    description: "The largest state, known for vast deserts and beautiful coastline.",
    funFact: "Western Australia is so large that if it were a country, it would be the 10th largest in the world."
  },
  NT: { 
    name: "Northern Territory", 
    color: "#e76f51", 
    challenges: [
      {name: "Visit Uluru", difficulty: 2, reward: 2.2, type: "educational"}, 
      {name: "Crocodile spotting", difficulty: 2, reward: 2.0, type: "wildlife"}, 
      {name: "Explore Kakadu National Park", difficulty: 2, reward: 2.1, type: "physical"},
      {name: "Swim at Florence Falls", difficulty: 1, reward: 1.7, type: "physical"}
    ], 
    position: {x: 45, y: 35},
    description: "Home to iconic landmarks like Uluru and tropical national parks.",
    funFact: "Uluru is estimated to be around 600 million years old."
  },
  ACT: { 
    name: "Australian Capital Territory", 
    color: "#264653", 
    challenges: [
      {name: "Tour Parliament House", difficulty: 1, reward: 1.4, type: "educational"}, 
      {name: "Visit Australian War Memorial", difficulty: 1, reward: 1.5, type: "educational"}, 
      {name: "Explore Tidbinbilla Nature Reserve", difficulty: 2, reward: 1.9, type: "wildlife"},
      {name: "Hot air ballooning over Canberra", difficulty: 2, reward: 2.1, type: "social"}
    ], 
    position: {x: 75, y: 70},
    description: "Australia's capital territory, home to Canberra.",
    funFact: "Canberra was created as a compromise when Sydney and Melbourne both wanted to be the capital city."
  },
};

// Phase 10: External Territories & Expedition Data Structures
export const PRESET_REGIONAL_CONTRACTS: RegionalContract[] = [
  {
    id: 'ag_logistics_nsw',
    title: 'Agricultural Logistics Supply Network',
    description: 'Deliver grain and food supplies across NSW regional centers.',
    contractType: 'agricultural_logistics',
    issuingRegionId: 'NSW',
    issuingFaction: 'NSW Farmers Co-Op',
    issuingFactionId: 'nsw_farmers_coop',
    requirements: { requiredMoney: 15000, minRegionalStanding: 20, requiredEquipment: ['Heavy Transport Truck'], maxDurationTurns: 10 },
    rewards: { money: 35000, regionalStandingBoost: 15, devPoints: 150 },
    objectives: [{ id: 'obj_grain_1', type: 'deliver_resource', description: 'Deliver 50 units of Wheat to NSW distribution center', targetRegion: 'NSW', targetItem: 'Wheat', targetValue: 50, currentProgress: 0, completed: false, isMandatory: true }],
    status: 'available',
    durationTurns: 10,
    turnsRemaining: 10
  },
  {
    id: 'green_energy_sa',
    title: 'Renewable Energy Grid Expansion',
    description: 'Construct solar substation infrastructure step in South Australia.',
    contractType: 'renewable_energy_grid',
    issuingRegionId: 'SA',
    issuingFaction: 'SA Clean Energy Council',
    issuingFactionId: 'sa_clean_energy_council',
    requirements: { requiredMoney: 30000, minRegionalDevLevel: 1, requiredEquipment: ['Solar Array Kit'], maxDurationTurns: 12 },
    rewards: { money: 65000, regionalStandingBoost: 20, devPoints: 250, regionalEconomicMultiplierBonus: 0.08 },
    objectives: [{ id: 'obj_solar_1', type: 'build_infrastructure', description: 'Build Solar Substation infrastructure step in SA', targetRegion: 'SA', targetValue: 1, currentProgress: 0, completed: false, isMandatory: true }],
    status: 'available',
    durationTurns: 12,
    turnsRemaining: 12
  },
  {
    id: 'mining_tech_wa',
    title: 'Pilbara Automated Mining Technology',
    description: 'Invest into automated haulage equipment and survey Pilbara basin.',
    contractType: 'mining_tech_initiative',
    issuingRegionId: 'WA',
    issuingFaction: 'Pilbara Mining Consortium',
    issuingFactionId: 'pilbara_mining_consortium',
    requirements: { requiredMoney: 50000, minRegionalStanding: 40, minRegionalDevLevel: 2, maxDurationTurns: 15 },
    rewards: { money: 110000, regionalStandingBoost: 25, unlockedItemIds: ['Autonomous Mining Rig'] },
    objectives: [{ id: 'obj_mine_1', type: 'invest_capital', description: 'Invest $40,000 into automated haulage equipment', targetRegion: 'WA', targetValue: 40000, currentProgress: 0, completed: false, isMandatory: true }],
    status: 'available',
    durationTurns: 15,
    turnsRemaining: 15
  },
  {
    id: 'maritime_hub_qld',
    title: 'Maritime Freight Export Hub',
    description: 'Transport export resources through Brisbane Port.',
    contractType: 'maritime_export_hub',
    issuingRegionId: 'QLD',
    issuingFaction: 'Queensland Port Authority',
    issuingFactionId: 'qld_port_authority',
    requirements: { requiredMoney: 40000, minRegionalStanding: 30, requiredEquipment: ['Cargo Vessel License'], maxDurationTurns: 10 },
    rewards: { money: 85000, regionalStandingBoost: 18, devPoints: 200 },
    objectives: [{ id: 'obj_port_1', type: 'deliver_resource', description: 'Transport 100 units of Coal & Agricultural exports through Brisbane Port', targetRegion: 'QLD', targetValue: 100, currentProgress: 0, completed: false, isMandatory: true }],
    status: 'available',
    durationTurns: 10,
    turnsRemaining: 10
  },
  {
    id: 'eco_trail_tas',
    title: 'Tasmanian Eco-Tourism Network',
    description: 'Maintain presence in Hobart & Wilderness sites for 5 consecutive turns.',
    contractType: 'eco_tourism_network',
    issuingRegionId: 'TAS',
    issuingFaction: 'Tasmanian Wilderness Trust',
    issuingFactionId: 'tas_wilderness_trust',
    requirements: { requiredMoney: 10000, minRegionalStanding: 15, maxDurationTurns: 8 },
    rewards: { money: 28000, regionalStandingBoost: 22 },
    objectives: [{ id: 'obj_eco_1', type: 'maintain_presence', description: 'Maintain presence in TAS for 5 turns', targetRegion: 'TAS', targetValue: 5, currentProgress: 0, completed: false, isMandatory: true }],
    status: 'available',
    durationTurns: 8,
    turnsRemaining: 8
  },
  {
    id: 'ai_center_act',
    title: 'Canberra AI Research Initiative',
    description: 'Establish AI Computing Node in ACT and complete research cycle.',
    contractType: 'ai_research_center',
    issuingRegionId: 'ACT',
    issuingFaction: 'CSIRO AI Directorate',
    issuingFactionId: 'csiro_ai_directorate',
    requirements: { requiredMoney: 60000, minRegionalStanding: 50, minRegionalDevLevel: 3, maxDurationTurns: 15 },
    rewards: { money: 140000, regionalStandingBoost: 30, devPoints: 350, victoryPoints: 50 },
    objectives: [{ id: 'obj_ai_1', type: 'invest_capital', description: 'Establish AI Computing Node in ACT', targetRegion: 'ACT', targetValue: 60000, currentProgress: 0, completed: false, isMandatory: true }],
    status: 'available',
    durationTurns: 15,
    turnsRemaining: 15
  }
];

export function getBuiltinRegionalContracts(): Record<string, RegionalContract> {
  const map: Record<string, RegionalContract> = {};
  for (const c of PRESET_REGIONAL_CONTRACTS) {
    map[c.id] = JSON.parse(JSON.stringify(c));
  }
  return map;
}

export const PRESET_INFRASTRUCTURE_PROJECTS: InfrastructureProject[] = [
  {
    id: 'infra_hsr_nsw_vic',
    projectType: 'high_speed_rail',
    title: 'Sydney-Melbourne High-Speed Rail Corridor',
    description: 'Reduces inter-state travel cost between NSW & VIC by 50%, boosts regional trade income by +15%.',
    regionId: 'NSW',
    stateCode: 'NSW',
    requiredDevTier: 2,
    totalCost: 150000,
    laborTurnsRequired: 4,
    currentLaborTurnsCompleted: 0,
    totalInvestedMoney: 0,
    status: 'unlocked',
    assignedWorkers: [],
    providedBonuses: [{ type: 'travel_cost_reduction', magnitude: 0.5, targetScope: 'state' }, { type: 'income_boost', magnitude: 0.15, targetScope: 'region' }],
    maintenanceCostPerTurn: 2000
  },
  {
    id: 'infra_inland_rail_qld',
    projectType: 'inland_rail_hub',
    title: 'Inland Rail Freight Hub',
    description: 'Resource delivery yields increased by +25% across QLD & NSW.',
    regionId: 'QLD',
    stateCode: 'QLD',
    requiredDevTier: 1,
    totalCost: 85000,
    laborTurnsRequired: 3,
    currentLaborTurnsCompleted: 0,
    totalInvestedMoney: 0,
    status: 'unlocked',
    assignedWorkers: [],
    providedBonuses: [{ type: 'resource_yield', magnitude: 0.25, targetScope: 'state' }],
    maintenanceCostPerTurn: 1000
  },
  {
    id: 'infra_desal_sa',
    projectType: 'desalination_plant',
    title: 'Adelaide Sea-Water Desalination Plant',
    description: 'Safeguards agricultural production against climate events; +10% steady income in SA.',
    regionId: 'SA',
    stateCode: 'SA',
    requiredDevTier: 1,
    totalCost: 70000,
    laborTurnsRequired: 2,
    currentLaborTurnsCompleted: 0,
    totalInvestedMoney: 0,
    status: 'unlocked',
    assignedWorkers: [],
    providedBonuses: [{ type: 'income_boost', magnitude: 0.10, targetScope: 'region' }],
    maintenanceCostPerTurn: 800
  },
  {
    id: 'infra_hydrogen_wa',
    projectType: 'green_hydrogen_terminal',
    title: 'Pilbara Green Hydrogen Export Terminal',
    description: 'Grants $12,000 passive revenue per turn; boosts WA regional standing decay protection.',
    regionId: 'WA',
    stateCode: 'WA',
    requiredDevTier: 3,
    totalCost: 220000,
    laborTurnsRequired: 5,
    currentLaborTurnsCompleted: 0,
    totalInvestedMoney: 0,
    status: 'unlocked',
    assignedWorkers: [],
    providedBonuses: [{ type: 'income_boost', magnitude: 0.12, targetScope: 'region' }], // V9.3 audit: was 12000 — every consumer adds income_boost as a multiplier
    maintenanceCostPerTurn: 2500
  },
  {
    id: 'infra_subsea_nt',
    projectType: 'subsea_cable_hub',
    title: 'Darwin Northern Territory Subsea Cable Hub',
    description: 'Tech & AI action costs reduced by 20% nationwide; +15 Standing in NT.',
    regionId: 'NT',
    stateCode: 'NT',
    requiredDevTier: 2,
    totalCost: 95000,
    laborTurnsRequired: 3,
    currentLaborTurnsCompleted: 0,
    totalInvestedMoney: 0,
    status: 'unlocked',
    assignedWorkers: [],
    providedBonuses: [{ type: 'trade_discount', magnitude: 0.20, targetScope: 'national' }],
    maintenanceCostPerTurn: 1200
  },
  {
    id: 'infra_wind_tas',
    projectType: 'offshore_wind_farm',
    title: 'Bass Strait Offshore Wind Farm',
    description: 'Clean power grid reduces maintenance costs for all TAS investments by 30%.',
    regionId: 'TAS',
    stateCode: 'TAS',
    requiredDevTier: 1,
    totalCost: 60000,
    laborTurnsRequired: 2,
    currentLaborTurnsCompleted: 0,
    totalInvestedMoney: 0,
    status: 'unlocked',
    assignedWorkers: [],
    providedBonuses: [{ type: 'trade_discount', magnitude: 0.30, targetScope: 'region' }],
    maintenanceCostPerTurn: 600
  },
  {
    id: 'infra_snowy_nsw',
    projectType: 'hydro_expansion',
    title: 'Snowy Hydro 2.0 Energy Storage Expansion',
    description: 'Increases national energy buffer; provides +1 extra action point per 3 turns to owner.',
    regionId: 'NSW',
    stateCode: 'NSW',
    requiredDevTier: 2,
    totalCost: 130000,
    laborTurnsRequired: 4,
    currentLaborTurnsCompleted: 0,
    totalInvestedMoney: 0,
    status: 'unlocked',
    assignedWorkers: [],
    providedBonuses: [{ type: 'income_boost', magnitude: 0.15, targetScope: 'national' }],
    maintenanceCostPerTurn: 1500
  },
  {
    id: 'infra_tech_park_act',
    projectType: 'tech_innovation_park',
    title: 'Canberra Tech & Innovation Park',
    description: 'Generates +10 Victory Points per turn; boosts contract payout multiplier by +20%.',
    regionId: 'ACT',
    stateCode: 'ACT',
    requiredDevTier: 3,
    totalCost: 180000,
    laborTurnsRequired: 4,
    currentLaborTurnsCompleted: 0,
    totalInvestedMoney: 0,
    status: 'unlocked',
    assignedWorkers: [],
    providedBonuses: [{ type: 'standing_multiplier', magnitude: 0.20, targetScope: 'national' }],
    maintenanceCostPerTurn: 2000
  }
];

export function getBuiltinInfrastructureProjects(): Record<string, InfrastructureProject> {
  const map: Record<string, InfrastructureProject> = {};
  for (const p of PRESET_INFRASTRUCTURE_PROJECTS) {
    map[p.id] = JSON.parse(JSON.stringify(p));
  }
  return map;
}

export const EXPEDITION_RISK_PROFILES: Record<ExpeditionRiskChoice, ExpeditionRiskProfile> = {
  cautious: {
    choice: 'cautious',
    label: 'Cautious',
    dangerThresholdModifier: -0.15,
    rewardMultiplier: 0.75,
    supplyBurnMultiplier: 0.80,
    hazardSeverityMultiplier: 0.50
  },
  balanced: {
    choice: 'balanced',
    label: 'Balanced',
    dangerThresholdModifier: 0.00,
    rewardMultiplier: 1.00,
    supplyBurnMultiplier: 1.00,
    hazardSeverityMultiplier: 1.00
  },
  aggressive: {
    choice: 'aggressive',
    label: 'Aggressive',
    dangerThresholdModifier: 0.15,
    rewardMultiplier: 1.50,
    supplyBurnMultiplier: 1.30,
    hazardSeverityMultiplier: 1.60
  },
  extreme: {
    choice: 'extreme',
    label: 'Extreme',
    dangerThresholdModifier: 0.30,
    rewardMultiplier: 2.25,
    supplyBurnMultiplier: 1.75,
    hazardSeverityMultiplier: 2.50
  }
};

export const EXPEDITION_MODE_REGISTRY: Record<ExpeditionModeId, ExpeditionModeDefinition> = {
  standalone_solo: {
    id: 'standalone_solo',
    name: 'Standalone Solo Expedition',
    description: 'Standalone expedition campaign from Main Menu, 1 human actor, no AI match rival.',
    isStandalone: true,
    hasAiRival: false,
    consumesMatchDays: false,
    bypassMatchDayLimits: true,
  },
  standalone_rival: {
    id: 'standalone_rival',
    name: 'Standalone Rival Expedition',
    description: 'Standalone expedition campaign from Main Menu, 1 human actor + AI rival competing on expedition legs.',
    isStandalone: true,
    hasAiRival: true,
    consumesMatchDays: false,
    bypassMatchDayLimits: true,
  },
  mid_match_solo: {
    id: 'mid_match_solo',
    name: 'Mid-Match Solo Expedition',
    description: 'Expedition launched inside active single player match, consuming match days.',
    isStandalone: false,
    hasAiRival: false,
    consumesMatchDays: true,
    bypassMatchDayLimits: false,
  },
  mid_match_rival: {
    id: 'mid_match_rival',
    name: 'Mid-Match Rival Expedition',
    description: 'Expedition launched inside active AI or team rivalry match, consuming match days alongside rival AI turns.',
    isStandalone: false,
    hasAiRival: true,
    consumesMatchDays: true,
    bypassMatchDayLimits: false,
  },
};

export const PRESET_RELIC_ITEMS: RelicRewardItem[] = [
  {
    id: 'relic_abyssal_core',
    name: 'Abyssal Hydrate Core',
    rarity: 'epic',
    description: 'Harvested from hydrothermal vents.',
    slot: 'artifact',
    passiveEffects: [{ statKey: 'income_multiplier', modifierValue: 0.25 }],
    activeAbility: {
      id: 'abyssal_grant',
      name: 'Energy Grant',
      description: 'Instant cash energy grant.',
      cooldownTurns: 5,
      currentCooldown: 0,
      effectPayload: { instantMoney: 20000 }
    },
    consumedOnUse: false,
    valueInMarket: 45000
  },
  {
    id: 'relic_ancient_ice_scroll',
    name: 'Ancient Ice Core Blueprint',
    rarity: 'legendary',
    description: 'Prehistoric climate analysis techniques.',
    slot: 'blueprint',
    passiveEffects: [{ statKey: 'travel_cost_discount', modifierValue: 0.20 }],
    activeAbility: {
      id: 'ice_dev_boost',
      name: 'Dev Acceleration',
      description: 'Grants instant dev points.',
      cooldownTurns: 8,
      currentCooldown: 0,
      effectPayload: { regionalDevPoints: 100 }
    },
    consumedOnUse: false,
    valueInMarket: 75000
  },
  {
    id: 'relic_colonial_astrolabe',
    name: 'Colonial Astrolabe',
    rarity: 'rare',
    description: 'Precision navigational instrument from 1788.',
    slot: 'tool',
    passiveEffects: [
      { statKey: 'standing_gain_multiplier', modifierValue: 0.15 },
      { statKey: 'travel_cost_discount', modifierValue: 0.30 }
    ],
    consumedOnUse: false,
    valueInMarket: 30000
  },
  {
    id: 'relic_phosphate_crystal',
    name: 'Christmas Phosphate Crystal',
    rarity: 'uncommon',
    description: 'Pure concentrated mineral crystal.',
    slot: 'accessory',
    passiveEffects: [{ statKey: 'income_multiplier', modifierValue: 0.10 }],
    consumedOnUse: false,
    valueInMarket: 15000
  },
  {
    id: 'relic_volcanic_basalt_lens',
    name: 'Volcanic Basalt Lens',
    rarity: 'rare',
    description: 'Focuses high thermal energy.',
    slot: 'tool',
    passiveEffects: [{ statKey: 'expedition_success_rate', modifierValue: 0.30 }],
    consumedOnUse: false,
    valueInMarket: 28000
  },
  {
    id: 'relic_nautical_chronometer',
    name: 'Nautical Chronometer',
    rarity: 'uncommon',
    description: 'Accurate marine timekeeping device.',
    slot: 'accessory',
    passiveEffects: [{ statKey: 'expedition_success_rate', modifierValue: 0.20 }],
    consumedOnUse: false,
    valueInMarket: 18000
  },
  {
    id: 'relic_pioneer_compass',
    name: 'Pioneer Magnetic Compass',
    rarity: 'common',
    description: 'Standard magnetic field compass.',
    slot: 'accessory',
    passiveEffects: [{ statKey: 'travel_cost_discount', modifierValue: 0.05 }],
    consumedOnUse: false,
    valueInMarket: 5000
  },
  {
    id: 'relic_southern_cross_sextant',
    name: 'Southern Cross Brass Sextant',
    rarity: 'epic',
    description: 'Celestial navigation artifact.',
    slot: 'artifact',
    passiveEffects: [{ statKey: 'standing_gain_multiplier', modifierValue: 0.20 }],
    activeAbility: {
      id: 'reveal_survey',
      name: 'Celestial Survey',
      description: 'Boosts regional standing.',
      cooldownTurns: 4,
      currentCooldown: 0,
      effectPayload: { standingBoost: 15 }
    },
    consumedOnUse: false,
    valueInMarket: 50000
  }
];

export const PRESET_EXPEDITION_TARGETS: ExpeditionTarget[] = [
  {
    id: 'site_antarctic_vault',
    name: 'Antarctic Ice Core Vault',
    externalTerritoryId: 'AAT',
    expeditionType: 'antarctic_ice_vault',
    description: 'Sub-zero ice vault containing ancient climate data relics and rare minerals.',
    requiredEquipment: ['Thermal Survival Gear', 'Ice Core Drilling Rig'],
    minStanding: 50,
    dangerRating: 5,
    baseDurationTurns: 4,
    potentialRelics: [PRESET_RELIC_ITEMS[2], PRESET_RELIC_ITEMS[0], PRESET_RELIC_ITEMS[1]],
    potentialResources: { minerals: 50 },
    unlockedStatus: true
  },
  {
    id: 'site_norfolk_wreck',
    name: 'Norfolk Island Maritime Shipwreck',
    externalTerritoryId: 'NOR',
    expeditionType: 'maritime_shipwreck',
    description: 'Sunken 18th-century vessel near Kingston reef.',
    requiredEquipment: ['Diving Gear', 'Sonar Scanner'],
    minStanding: 20,
    dangerRating: 2,
    baseDurationTurns: 2,
    potentialRelics: [PRESET_RELIC_ITEMS[6], PRESET_RELIC_ITEMS[5], PRESET_RELIC_ITEMS[2]],
    potentialResources: { doubloons: 10 },
    unlockedStatus: true
  },
  {
    id: 'site_cocos_trench',
    name: 'Cocos Keeling Deepsea Trench',
    externalTerritoryId: 'CCK',
    expeditionType: 'deepsea_trench',
    description: 'Hydrothermal vent zone in the Indian Ocean floor.',
    requiredEquipment: ['Deepsea Submersible', 'Pressure Hull Reinforcement'],
    minStanding: 35,
    dangerRating: 4,
    baseDurationTurns: 3,
    potentialRelics: [PRESET_RELIC_ITEMS[4], PRESET_RELIC_ITEMS[0], PRESET_RELIC_ITEMS[1]],
    potentialResources: { rare_earths: 30 },
    unlockedStatus: true
  },
  {
    id: 'site_christmas_caves',
    name: 'Christmas Island Phosphate Caves',
    externalTerritoryId: 'CHR',
    expeditionType: 'cave_exploration',
    description: 'Deep limestone caves filled with bio-luminescent flora.',
    requiredEquipment: ['Spelunking Kit', 'High-Lumen Torch'],
    minStanding: 25,
    dangerRating: 3,
    baseDurationTurns: 2,
    potentialRelics: [PRESET_RELIC_ITEMS[6], PRESET_RELIC_ITEMS[3]],
    potentialResources: { phosphate: 40 },
    unlockedStatus: true
  },
  {
    id: 'site_lord_howe_ridge',
    name: 'Lord Howe Volcanic Ridge',
    externalTerritoryId: 'LHI',
    expeditionType: 'volcanic_ridge',
    description: 'Submerged volcanic ridge with thermal crystal formations.',
    requiredEquipment: ['Geological Sampler', 'Heat Shielding Suit'],
    minStanding: 30,
    dangerRating: 3,
    baseDurationTurns: 3,
    potentialRelics: [PRESET_RELIC_ITEMS[5], PRESET_RELIC_ITEMS[4], PRESET_RELIC_ITEMS[0]],
    potentialResources: { crystals: 25 },
    unlockedStatus: true
  },
  {
    id: 'site_coral_sea_atoll',
    name: 'Coral Sea Outer Atoll Survey',
    externalTerritoryId: 'CSI',
    expeditionType: 'outer_atoll_survey',
    description: 'Uncharted reef atolls in the Coral Sea.',
    requiredEquipment: ['Navigation Chart', 'Light Patrol Boat'],
    minStanding: 10,
    dangerRating: 1,
    baseDurationTurns: 1,
    potentialRelics: [PRESET_RELIC_ITEMS[6], PRESET_RELIC_ITEMS[5], PRESET_RELIC_ITEMS[7]],
    potentialResources: { survey_maps: 15 },
    unlockedStatus: true
  }
];

export function getBuiltinExpeditionTargets(): Record<string, ExpeditionTarget> {
  const map: Record<string, ExpeditionTarget> = {};
  for (const t of PRESET_EXPEDITION_TARGETS) {
    map[t.id] = JSON.parse(JSON.stringify(t));
  }
  return map;
}

export const PRIMARY_3LEG_EXPEDITION_CAMPAIGN: ExpeditionCampaign = {
  id: 'campaign_subantarctic_vault',
  title: 'The Sub-Antarctic Abyssal Vault Expedition',
  description: 'A 3-leg oceanic and polar campaign from Hobart across the Roaring Forties to the Kerguelen Trench and Mawson Deep Ice Vault.',
  requiredTier: 3,
  startingTerritoryId: 'TAS',
  completionReward: {
    bonusMoney: 50000,
    bonusStanding: 40,
    rewardRelicId: 'relic_abyssal_core'
  },
  legs: [
    {
      legNumber: 1,
      title: 'Leg 1: The Roaring Forties Crossing',
      description: 'Navigate treacherous sub-Antarctic seas from Hobart to Heard Island.',
      destinationTerritoryId: 'HMI',
      baseDangerRating: 3,
      distanceTurns: 3,
      beats: [
        {
          id: 'beat_l1_depart',
          campaignId: 'campaign_subantarctic_vault',
          legNumber: 1,
          triggerType: 'depart',
          title: 'Departure into the Roaring Forties',
          narrativeText: 'As your vessel clears Storm Bay, gale-force westerly winds hit the bow. Your navigator urges a decision on sailing strategy.',
          choices: [
            {
              id: 'choice_l1_depart_cautious',
              title: 'Rig Storm Canvas & Conserve Fuel',
              description: 'Reduce engine speed and sail cautiously around storm fronts.',
              requirements: [],
              outcome: {
                suppliesDelta: 10,
                hazardRiskDelta: -0.10,
                logMessage: 'Rigged storm canvas. Conserved 10 supplies and reduced transit hazard risk.'
              },
              riskChoiceOverride: 'cautious'
            },
            {
              id: 'choice_l1_depart_aggressive',
              title: 'Full Throttle Through the Gale',
              description: 'Push diesel turbines to outrun the approaching atmospheric depression.',
              requirements: [
                { type: 'min_cash', value: 2000, description: 'Requires $2,000 for emergency engine overcharge.' }
              ],
              outcome: {
                moneyDelta: -2000,
                suppliesDelta: -15,
                hazardRiskDelta: 0.15,
                logMessage: 'Pushed engines through storm. Burned $2,000 extra fuel and 15 supplies.'
              },
              riskChoiceOverride: 'aggressive'
            }
          ]
        },
        {
          id: 'beat_l1_hazard',
          campaignId: 'campaign_subantarctic_vault',
          legNumber: 1,
          triggerType: 'hazard',
          triggerCondition: { hazardRatingMin: 3 },
          title: 'Iceberg Drift & Radar Ghost',
          narrativeText: 'Dense sea fog rolls over giant tabular icebergs drifting north. Sonar detects an unidentified thermal signature embedded in an ice shelf.',
          choices: [
            {
              id: 'choice_l1_hazard_equipment',
              title: 'Deploy Sub-Antarctic Thermal Drills',
              description: 'Extract samples from the iceberg anomaly using specialized equipment.',
              requirements: [
                { type: 'required_equipment', targetKey: 'Sub-Antarctic Gear', value: 'Sub-Antarctic Gear', description: 'Requires Sub-Antarctic Gear.' }
              ],
              outcome: {
                moneyDelta: 8000,
                suppliesDelta: -5,
                logMessage: 'Used Sub-Antarctic Gear to mine iceberg thermal core. Gained $8,000 in rare mineral samples.'
              }
            },
            {
              id: 'choice_l1_hazard_bypass',
              title: 'Evade Ice Shelf & Stay Course',
              description: 'Avoid collision danger and maintain target heading.',
              requirements: [],
              outcome: {
                suppliesDelta: 0,
                logMessage: 'Navigated safely around iceberg field without incident.'
              }
            }
          ]
        },
        {
          id: 'beat_l1_arrive',
          campaignId: 'campaign_subantarctic_vault',
          legNumber: 1,
          triggerType: 'arrive',
          title: 'Arrival at Heard Island Base',
          narrativeText: 'Anchor dropped at Atlas Cove. Local research station officers welcome your expedition team.',
          choices: [
            {
              id: 'choice_l1_arrive_depot',
              title: 'Establish Fuel & Supply Depot',
              description: 'Invest capital to build a permanent forward supply cache.',
              requirements: [
                { type: 'min_cash', value: 5000, description: 'Requires $5,000 capital investment.' }
              ],
              outcome: {
                moneyDelta: -5000,
                standingDelta: 15,
                suppliesDelta: 25,
                nextLegNumber: 2,
                setFlag: 'heard_depot_built',
                logMessage: 'Built supply depot at Heard Island. Gained +15 Standing, +25 Supplies, unlocked Leg 2.'
              }
            },
            {
              id: 'choice_l1_arrive_direct',
              title: 'Refuel & Push Immediately to Trench',
              description: 'Proceed directly into Leg 2 without delays.',
              requirements: [],
              outcome: {
                standingDelta: 5,
                nextLegNumber: 2,
                logMessage: 'Refueled at Heard Island. Gained +5 Standing and advanced to Leg 2.'
              }
            }
          ]
        }
      ]
    },
    {
      legNumber: 2,
      title: 'Leg 2: The Kerguelen Abyssal Descent',
      description: 'Descend 6,000 meters into the sub-oceanic Kerguelen Trench.',
      destinationTerritoryId: 'CSI',
      baseDangerRating: 5,
      distanceTurns: 4,
      beats: [
        {
          id: 'beat_l2_depart',
          campaignId: 'campaign_subantarctic_vault',
          legNumber: 2,
          triggerType: 'depart',
          title: 'Submersible Dive Calibration',
          narrativeText: 'The deep-sea submersible hangs over the abyssal drop-off. Hull pressure sensors require pre-dive tuning.',
          choices: [
            {
              id: 'choice_l2_depart_calibrate',
              title: 'Perform Deep Hull Pressure Check',
              description: 'Calibrate pressure seals thoroughly before descent.',
              requirements: [
                { type: 'required_equipment', targetKey: 'Expedition Vessel', value: 'Expedition Vessel', description: 'Requires Expedition Vessel.' }
              ],
              outcome: {
                hazardRiskDelta: -0.15,
                suppliesDelta: -5,
                logMessage: 'Calibrated hull pressure seals. Reduced trench descent risk.'
              }
            },
            {
              id: 'choice_l2_depart_rapid',
              title: 'Rapid Dive Deployment',
              description: 'Descend rapidly to save expedition operational time.',
              requirements: [],
              outcome: {
                hazardRiskDelta: 0.20,
                logMessage: 'Initiated rapid dive. Increased trench hazard severity.'
              },
              riskChoiceOverride: 'extreme'
            }
          ]
        },
        {
          id: 'beat_l2_day',
          campaignId: 'campaign_subantarctic_vault',
          legNumber: 2,
          triggerType: 'day',
          triggerCondition: { turnNumber: 2 },
          title: 'Hydrothermal Plume Anomaly',
          narrativeText: 'Submersible sonar picks up extreme heat plumes and magnetic pulses coming from an unmapped cavern fissure.',
          choices: [
            {
              id: 'choice_l2_day_sample',
              title: 'Harvest Hydrothermal Vents',
              description: 'Collect rare mineralized polymetallic crusts.',
              requirements: [
                { type: 'min_supplies', value: 30, description: 'Requires at least 30 supplies.' }
              ],
              outcome: {
                moneyDelta: 15000,
                suppliesDelta: -10,
                acquiredRelicId: 'relic_abyssal_core',
                logMessage: 'Harvested hydrothermal vent plume. Yielded $15,000 and Abyssal Hydrate Core relic.'
              }
            },
            {
              id: 'choice_l2_day_scan',
              title: 'Acoustic Scanning Only',
              description: 'Record sonar telemetry from a safe distance.',
              requirements: [],
              outcome: {
                moneyDelta: 5000,
                standingDelta: 5,
                logMessage: 'Recorded sonar telemetry. Gained $5,000 data yield and +5 Standing.'
              }
            }
          ]
        },
        {
          id: 'beat_l2_arrive',
          campaignId: 'campaign_subantarctic_vault',
          legNumber: 2,
          triggerType: 'arrive',
          title: 'Sub-Oceanic Vault Gate Acoustic Lock',
          narrativeText: 'At 6,200 meters depth, your submersible encounters a monolithic basalt structure with an encrypted sonar lock.',
          choices: [
            {
              id: 'choice_l2_arrive_key',
              title: 'Transmit Decryption Pulse',
              description: 'Use regional standing credentials to access vault telemetric key.',
              requirements: [
                { type: 'min_standing', targetKey: 'CSI', value: 25, description: 'Requires Standing >= 25 in Coral Sea / Offshore Territories.' }
              ],
              outcome: {
                nextLegNumber: 3,
                standingDelta: 10,
                setFlag: 'vault_key_unlocked',
                logMessage: 'Decrypted basalt gate lock. Unlocked Leg 3 and gained +10 Standing.'
              }
            },
            {
              id: 'choice_l2_arrive_drill',
              title: 'Force Acoustic Thermal Drill',
              description: 'Overload sonic drills to crack the basalt seal.',
              requirements: [
                { type: 'min_supplies', value: 40, description: 'Requires at least 40 supplies.' }
              ],
              outcome: {
                suppliesDelta: -25,
                nextLegNumber: 3,
                logMessage: 'Forced seal breach with acoustic drills. Consumed 25 supplies, unlocked Leg 3.'
              }
            }
          ]
        }
      ]
    },
    {
      legNumber: 3,
      title: 'Leg 3: Mawson Sub-Glacial Vault Core',
      description: 'Penetrate the deep sub-glacial caverns of the Antarctic Ice Sheet.',
      destinationTerritoryId: 'AAT',
      baseDangerRating: 8,
      distanceTurns: 5,
      beats: [
        {
          id: 'beat_l3_depart',
          campaignId: 'campaign_subantarctic_vault',
          legNumber: 3,
          triggerType: 'depart',
          title: 'The Great Ice Wall Climb',
          narrativeText: 'Your heavy snow-crawlers stand before the 200-meter vertical Antarctic ice shelf ramp.',
          choices: [
            {
              id: 'choice_l3_depart_gear',
              title: 'Deploy Heavy Ice Winches',
              description: 'Rig high-capacity ice winches for crawler ascent.',
              requirements: [
                { type: 'required_equipment', targetKey: 'Sub-Antarctic Gear', value: 'Sub-Antarctic Gear', description: 'Requires Sub-Antarctic Gear.' }
              ],
              outcome: {
                suppliesDelta: -10,
                hazardRiskDelta: -0.20,
                logMessage: 'Ascended ice shelf safely using Sub-Antarctic winches.'
              }
            },
            {
              id: 'choice_l3_depart_cautious',
              title: 'Manual Crevasse Scouting',
              description: 'Scout a bypass route around vertical ice faces.',
              requirements: [],
              outcome: {
                suppliesDelta: -15,
                logMessage: 'Scouted crevasse bypass. Consumed 15 supplies.'
              },
              riskChoiceOverride: 'cautious'
            }
          ]
        },
        {
          id: 'beat_l3_hazard',
          campaignId: 'campaign_subantarctic_vault',
          legNumber: 3,
          triggerType: 'hazard',
          triggerCondition: { hazardRatingMin: 6 },
          title: 'Polar Whiteout & Magnetic Storm',
          narrativeText: 'Temperatures plummet to -65°C as a polar vortex disables GPS navigation.',
          choices: [
            {
              id: 'choice_l3_hazard_shelter',
              title: 'Hunker Down in Ice Trench',
              description: 'Wait out the storm in thermal shelters.',
              requirements: [
                { type: 'min_supplies', value: 20, description: 'Requires at least 20 supplies.' }
              ],
              outcome: {
                suppliesDelta: -10,
                logMessage: 'Rode out polar whiteout in thermal shelters.'
              }
            },
            {
              id: 'choice_l3_hazard_relic',
              title: 'Activate Abyssal Core Beacon',
              description: 'Channel relic energy to guide navigation crawlers through whiteout.',
              requirements: [
                { type: 'required_relic', targetKey: 'relic_abyssal_core', value: 'relic_abyssal_core', description: 'Requires Abyssal Hydrate Core relic.' }
              ],
              outcome: {
                moneyDelta: 20000,
                standingDelta: 10,
                logMessage: 'Used Abyssal Hydrate Core beacon to navigate whiteout. Earned $20,000 data yield and +10 Standing.'
              }
            }
          ]
        },
        {
          id: 'beat_l3_arrive',
          campaignId: 'campaign_subantarctic_vault',
          legNumber: 3,
          triggerType: 'arrive',
          title: 'Vault Core Breakthrough',
          narrativeText: 'Your team enters the primordial sub-glacial vault chamber. Ancient geothermal reserves and rare mineral vaults lie intact before you.',
          choices: [
            {
              id: 'choice_l3_arrive_claim',
              title: 'Claim Vault Geothermal Heritage',
              description: 'Establish sovereign Commonwealth research claim over the vault.',
              requirements: [
                { type: 'min_standing', targetKey: 'AAT', value: 30, description: 'Requires Standing >= 30 in Australian Antarctic Territory.' }
              ],
              outcome: {
                moneyDelta: 50000,
                standingDelta: 30,
                acquiredRelicId: 'relic_abyssal_core',
                setFlag: 'campaign_completed_sovereign',
                logMessage: 'Claimed Sub-Glacial Vault Heritage! Received $50,000, +30 Standing, and completed Campaign!'
              }
            },
            {
              id: 'choice_l3_arrive_commercial',
              title: 'Extract Core Relics & Hydrocarbon Data',
              description: 'Monetize vault resource maps with private energy consortiums.',
              requirements: [],
              outcome: {
                moneyDelta: 75000,
                standingDelta: 10,
                setFlag: 'campaign_completed_commercial',
                logMessage: 'Monetized Vault hydrocarbon telemetry! Received $75,000, +10 Standing, and completed Campaign!'
              }
            }
          ]
        }
      ]
    }
  ]
};

export function getBuiltinExpeditionCampaigns(): Record<string, ExpeditionCampaign> {
  return {
    [PRIMARY_3LEG_EXPEDITION_CAMPAIGN.id]: JSON.parse(JSON.stringify(PRIMARY_3LEG_EXPEDITION_CAMPAIGN))
  };
}

export const EXTERNAL_TERRITORY_TIER_DEFS: Record<ExternalTerritoryTier, ExternalTerritoryTierMeta> = {
  1: {
    tier: 1,
    name: "Tier 1 Offshore",
    description: "Accessible island territories with modest travel costs and boosted yields.",
    baseCostMultiplier: 1.5,
    baseYieldMultiplier: 1.5,
    defaultMultiTurnTurns: 1,
    requiredEquipmentType: "Island Charter Pass"
  },
  2: {
    tier: 2,
    name: "Tier 2 Remote Reserve",
    description: "Offshore marine & atoll reserves requiring specialized marine vessels and expedition permits.",
    baseCostMultiplier: 2.5,
    baseYieldMultiplier: 2.5,
    defaultMultiTurnTurns: 2,
    requiredEquipmentType: "Oceanic Vessel"
  },
  3: {
    tier: 3,
    name: "Tier 3 Antarctic Frontier",
    description: "Extreme polar & sub-Antarctic wilderness requiring icebreakers, polar gear, and multi-turn transit.",
    baseCostMultiplier: 4.0,
    baseYieldMultiplier: 5.0,
    defaultMultiTurnTurns: 3,
    requiredEquipmentType: "Polar Icebreaker Pass"
  }
};

export const EXTERNAL_TERRITORIES: Record<string, ExternalTerritoryData> = {
  LHI: {
    id: "LHI",
    code: "LHI",
    name: "Lord Howe Island",
    ...getTerritoryTierValues(1)!,
    color: "#059669",
    position: { x: 90, y: 65 },
    travelCost: 2200,
    unlockConditions: { minLevel: 3, minCash: 2200, minStanding: 0, requiredEquipment: ["Island Charter Pass"] },
    resources: ["Thermal Crystals", "Submerged Basalt", "Marine Flora"],
    challenges: [
      { name: "Explore Mount Gower Ridge", difficulty: 2, reward: 2.2, type: "physical" },
      { name: "Survey Balls Pyramid Waters", difficulty: 2, reward: 2.0, type: "educational" }
    ],
    description: "UNESCO World Heritage-listed volcanic island in the Tasman Sea with unique endemic ecosystems.",
    funFact: "Lord Howe Island limits visitors to only 400 at any one time to preserve its natural state.",
    isExternalTerritory: true
  },
  NOR: {
    id: "NOR",
    code: "NOR",
    name: "Norfolk Island",
    ...getTerritoryTierValues(1)!,
    color: "#006644",
    position: { x: 95, y: 55 },
    travelCost: 2000,
    unlockConditions: { minLevel: 3, minCash: 2000, minStanding: 0, requiredEquipment: ["Island Charter Pass"] },
    resources: ["Norfolk Pine", "Island Coffee", "Deep Sea Fish"],
    challenges: [
      { name: "Explore Kingston & Arthur's Vale", difficulty: 2, reward: 2.2, type: "educational" },
      { name: "Dive Emily Bay Lagoon", difficulty: 2, reward: 2.0, type: "physical" },
      { name: "Sample Norfolk Island Pine Honey", difficulty: 1, reward: 1.6, type: "social" }
    ],
    description: "Subtropical island territory in the Tasman Sea known for its tall pine trees and historic penal settlement.",
    funFact: "Norfolk Island has its own language, Norfuk, a blend of 18th-century English and Tahitian.",
    isExternalTerritory: true
  },
  CHR: {
    id: "CHR",
    code: "CHR",
    name: "Christmas Island",
    ...getTerritoryTierValues(1)!,
    costMultiplier: 1.6,
    yieldMultiplier: 1.6,
    color: "#d97706",
    position: { x: 5, y: 15 },
    travelCost: 2500,
    unlockConditions: { minLevel: 3, minCash: 2500, minStanding: 0, requiredEquipment: ["Island Flight Permit"] },
    resources: ["Phosphate Ore", "Red Crab Silk", "Tropical Bio-Tech"],
    challenges: [
      { name: "Witness Annual Red Crab Migration", difficulty: 2, reward: 2.5, type: "wildlife" },
      { name: "Explore Dales Waterfalls", difficulty: 2, reward: 2.1, type: "physical" }
    ],
    description: "Indian Ocean island famous for its endemic red crab migrations and marine reserves.",
    funFact: "Over 40 million red crabs migrate from the forest to the coast to spawn every year.",
    isExternalTerritory: true
  },
  CCK: {
    id: "CCK",
    code: "CCK",
    name: "Cocos (Keeling) Islands",
    ...getTerritoryTierValues(1)!,
    costMultiplier: 1.7,
    yieldMultiplier: 1.7,
    color: "#06b6d4",
    position: { x: 2, y: 25 },
    travelCost: 3000,
    unlockConditions: { minLevel: 4, minCash: 3000, minStanding: 0, requiredEquipment: ["Atoll Charter Pass"] },
    resources: ["Coconut Oil", "Lagoon Pearls", "Solar Power Grid"],
    challenges: [
      { name: "Kitesurf Direction Island Lagoon", difficulty: 2, reward: 2.4, type: "physical" },
      { name: "Snorkel Home Island Reef", difficulty: 1, reward: 1.8, type: "wildlife" }
    ],
    description: "Remote Australian coral atolls in the Indian Ocean with pristine waters.",
    funFact: "Cocos consists of two atolls and 27 coral islands, of which only two are inhabited.",
    isExternalTerritory: true
  },
  CSI: {
    id: "CSI",
    code: "CSI",
    name: "Coral Sea Islands",
    ...getTerritoryTierValues(2)!,
    color: "#264653",
    position: { x: 92, y: 25 },
    travelCost: 5000,
    unlockConditions: { minLevel: 5, minCash: 5000, minStanding: 10, requiredEquipment: ["Oceanic Vessel", "Marine Survey Kit"] },
    resources: ["Deep Sea Minerals", "Unspoiled Coral", "Offshore Wind Data"],
    challenges: [
      { name: "Survey Herald Cays Seabird Colony", difficulty: 3, reward: 3.5, type: "wildlife" },
      { name: "Map Lihou Reef Marine Reserve", difficulty: 3, reward: 3.2, type: "educational" }
    ],
    description: "Vast marine territory northeast of Queensland comprising uninhabited coral cays and turtle sanctuaries.",
    funFact: "The territory covers over 780,000 square kilometers of ocean, but less than 3 square kilometers of dry land.",
    isExternalTerritory: true
  },
  ACI: {
    id: "ACI",
    code: "ACI",
    name: "Ashmore and Cartier Islands",
    ...getTerritoryTierValues(2)!,
    costMultiplier: 2.8,
    yieldMultiplier: 2.8,
    color: "#10b981",
    position: { x: 20, y: 10 },
    travelCost: 6000,
    unlockConditions: { minLevel: 6, minCash: 6000, minStanding: 15, requiredEquipment: ["Oceanic Vessel", "Patrol Vessel"] },
    resources: ["Timor Sea Energy", "Rare Marine Flora", "Hydrocarbon Reserves"],
    challenges: [
      { name: "Monitor Ashmore Reef Turtle Nesting", difficulty: 3, reward: 3.8, type: "wildlife" },
      { name: "Conduct Water Quality Oceanography", difficulty: 3, reward: 3.4, type: "educational" }
    ],
    description: "Biodiverse, uninhabited tropical marine reserves situated off Australia's northwest in the Timor Sea.",
    funFact: "Ashmore Reef has the highest diversity of marine species in Western Australia.",
    isExternalTerritory: true
  },
  AAT: {
    id: "AAT",
    code: "AAT",
    name: "Australian Antarctic Territory",
    ...getTerritoryTierValues(3)!,
    color: "#38bdf8",
    position: { x: 45, y: 110 },
    travelCost: 15000,
    unlockConditions: { minLevel: 8, minCash: 15000, minStanding: 25, requiredEquipment: ["Polar Icebreaker Pass", "Icebreaker Pass", "Polar Survival Kit"] },
    resources: ["Sub-Ice Core Minerals", "Polar Ice Data", "Extreme Climate Research"],
    challenges: [
      { name: "Trek Ice Sheet to Mawson Station", difficulty: 4, reward: 5.0, type: "physical" },
      { name: "Study Emperor Penguin Colony", difficulty: 3, reward: 4.2, type: "wildlife" },
      { name: "Drill Deep Glacial Ice Core", difficulty: 4, reward: 5.5, type: "educational" }
    ],
    description: "Vast frozen continent claimed by Australia, hosting scientific research outposts.",
    funFact: "Covers nearly 5.9 million square kilometers, making up 42% of Antarctica.",
    isExternalTerritory: true
  },
  HMI: {
    id: "HMI",
    code: "HMI",
    name: "Heard Island and McDonald Islands",
    ...getTerritoryTierValues(3)!,
    costMultiplier: 3.5,
    yieldMultiplier: 4.5,
    color: "#64748b",
    position: { x: 15, y: 105 },
    travelCost: 12000,
    unlockConditions: { minLevel: 7, minCash: 12000, minStanding: 20, requiredEquipment: ["Sub-Antarctic Gear", "Expedition Vessel"] },
    resources: ["Volcanic Basalt", "Sub-Antarctic Krill", "Southern Ocean Geothermal"],
    challenges: [
      { name: "Ascend Volcanic Big Ben Peak", difficulty: 4, reward: 4.8, type: "physical" },
      { name: "Observe Macaroni Penguin Rookery", difficulty: 3, reward: 4.0, type: "wildlife" }
    ],
    description: "Remote, stormy sub-Antarctic volcanic wilderness featuring active glaciers and Mawson Peak.",
    funFact: "Mawson Peak on Heard Island is an active volcano and Australia's highest mountain outside the AAT at 2,745m.",
    isExternalTerritory: true
  }
};

// Adjacent regions for travel logic
export const ADJACENT_REGIONS = {
  QLD: ["NSW", "NT"],
  NSW: ["QLD", "VIC", "SA", "ACT"],
  VIC: ["NSW", "SA"],
  TAS: [], // Island
  SA: ["NSW", "VIC", "NT", "WA"],
  WA: ["NT", "SA"],
  NT: ["QLD", "SA", "WA"],
  ACT: ["NSW"],
};

export const TOTAL_REGION_COUNT = Object.keys(REGIONS).length;
export const REGION_CONTROL_MAJORITY = Math.floor(TOTAL_REGION_COUNT / 2) + 1;

export const RELIC_RARITY_WEIGHTS: Record<RelicRarity, number> = {
  common: 100,
  uncommon: 50,
  rare: 25,
  epic: 15,
  legendary: 5
};

export const REGIONAL_RESOURCES: Record<string, string[]> = {
  QLD: ["Coral", "Tropical Fruit", "Sugar Cane"],
  NSW: ["Opals", "Wine", "Coal"],
  VIC: ["Dairy", "Wool", "Wheat"],
  TAS: ["Timber", "Seafood", "Hydropower"],
  SA: ["Uranium", "Opals", "Wine"],
  WA: ["Iron Ore", "Gold", "Natural Gas"],
  NT: ["Crocodile Leather", "Aboriginal Art", "Uranium"],
  ACT: ["Government Grants", "Research Funds", "Education"],
  NOR: ["Norfolk Pine", "Island Coffee", "Deep Sea Fish"],
  CHR: ["Phosphate Ore", "Red Crab Silk", "Tropical Bio-Tech"],
  CCK: ["Coconut Oil", "Lagoon Pearls", "Solar Power Grid"],
  CSI: ["Deep Sea Minerals", "Unspoiled Coral", "Offshore Wind Data"],
  ACI: ["Timor Sea Energy", "Rare Marine Flora", "Hydrocarbon Reserves"],
  AAT: ["Sub-Ice Core Minerals", "Polar Ice Data", "Extreme Climate Research"],
  HMI: ["Volcanic Basalt", "Sub-Antarctic Krill", "Southern Ocean Geothermal"]
};

// Resource categories for AI strategy
export const RESOURCE_CATEGORIES: Record<string, string> = {
  "Coral": "luxury",
  "Tropical Fruit": "food",
  "Sugar Cane": "agricultural",
  "Opals": "luxury", 
  "Wine": "luxury",
  "Coal": "industrial",
  "Dairy": "food",
  "Wool": "agricultural",
  "Wheat": "agricultural",
  "Timber": "industrial",
  "Seafood": "food",
  "Hydropower": "energy",
  "Uranium": "energy",
  "Iron Ore": "industrial",
  "Gold": "luxury",
  "Natural Gas": "energy",
  "Crocodile Leather": "luxury",
  "Aboriginal Art": "luxury",
  "Government Grants": "financial",
  "Research Funds": "financial",
  "Education": "service",
  "Norfolk Pine": "industrial",
  "Island Coffee": "food",
  "Deep Sea Fish": "food",
  "Phosphate Ore": "industrial",
  "Red Crab Silk": "luxury",
  "Tropical Bio-Tech": "service",
  "Coconut Oil": "agricultural",
  "Lagoon Pearls": "luxury",
  "Solar Power Grid": "energy",
  "Deep Sea Minerals": "industrial",
  "Unspoiled Coral": "luxury",
  "Offshore Wind Data": "energy",
  "Timor Sea Energy": "energy",
  "Rare Marine Flora": "luxury",
  "Hydrocarbon Reserves": "energy",
  "Sub-Ice Core Minerals": "industrial",
  "Polar Ice Data": "financial",
  "Extreme Climate Research": "service",
  "Volcanic Basalt": "industrial",
  "Sub-Antarctic Krill": "food",
  "Southern Ocean Geothermal": "energy"
};

export const RESOURCE_MARKET_PRICES_BY_CATEGORY: Record<string, number> = {
  luxury: 150,
  industrial: 120,
  energy: 120,
  food: 100,
  agricultural: 100,
  financial: 130,
  service: 130
} as const;

export const BASE_MARKET_RESOURCES = [
  "Coral",
  "Tropical Fruit",
  "Sugar Cane",
  "Opals",
  "Wine",
  "Coal",
  "Dairy",
  "Wool",
  "Wheat",
  "Timber",
  "Seafood",
  "Hydropower",
  "Uranium",
  "Iron Ore",
  "Gold",
  "Natural Gas",
  "Crocodile Leather",
  "Aboriginal Art",
  "Government Grants",
  "Research Funds",
  "Education"
].sort();

/** REPLAY CONTRACT: Draw count and iteration ordering in computeDailyMarketUpdate are locked. Any changes break replay compatibility. */
export const RESOURCE_MARKET_RESOURCES = Object.keys(RESOURCE_CATEGORIES).sort();

// Regional investments for passive income (disabled by default in settings)
export const REGIONAL_INVESTMENTS: Record<string, { name: string; cost: number; dailyIncome: number }> = {
  QLD: { name: "Surf School", cost: 2500, dailyIncome: 130 },
  NSW: { name: "Harbor Apartments", cost: 3200, dailyIncome: 170 },
  VIC: { name: "Laneway Cafe", cost: 2800, dailyIncome: 150 },
  TAS: { name: "Eco Lodge", cost: 2300, dailyIncome: 120 },
  SA: { name: "Winery", cost: 2600, dailyIncome: 140 },
  WA: { name: "Mining Outpost", cost: 3400, dailyIncome: 190 },
  NT: { name: "Outback Station", cost: 2200, dailyIncome: 115 },
  ACT: { name: "Research Lab", cost: 3000, dailyIncome: 160 }
};

// Crafting system recipes
export const CRAFTING_RECIPES = [
  // Luxury Items (High Value)
  {
    id: "opal_jewelry",
    name: "Opal Jewelry",
    inputs: { "Opals": 2, "Gold": 1 },
    output: "Opal Jewelry",
    baseValue: 800,
    craftTime: 1,
    category: "luxury",
    description: "Stunning handcrafted Australian jewelry"
  },
  {
    id: "croc_bag",
    name: "Designer Crocodile Bag",
    inputs: { "Crocodile Leather": 2, "Aboriginal Art": 1 },
    output: "Designer Bag",
    baseValue: 950,
    craftTime: 1,
    category: "luxury",
    description: "Luxury designer bag with indigenous artwork"
  },

  // Food/Tourism Items (Medium Value)
  {
    id: "gourmet_box",
    name: "Gourmet Gift Box",
    inputs: { "Wine": 2, "Seafood": 1, "Dairy": 1 },
    output: "Gourmet Box",
    baseValue: 600,
    craftTime: 1,
    category: "food",
    description: "Premium Australian food collection"
  },
  {
    id: "tourist_package",
    name: "Tourist Experience Package",
    inputs: { "Coral": 1, "Tropical Fruit": 2 },
    output: "Tourist Package",
    baseValue: 450,
    craftTime: 1,
    category: "tourism",
    description: "Curated tourist experience bundle"
  },

  // Industrial Items (Processing)
  {
    id: "steel_ingots",
    name: "Steel Ingots",
    inputs: { "Iron Ore": 3, "Coal": 2 },
    output: "Steel",
    baseValue: 700,
    craftTime: 1,
    category: "industrial",
    description: "High-quality processed steel"
  },
  {
    id: "furniture",
    name: "Premium Furniture",
    inputs: { "Timber": 3, "Wool": 1 },
    output: "Furniture Set",
    baseValue: 550,
    craftTime: 1,
    category: "goods",
    description: "Handcrafted Australian furniture"
  },

  // Energy Products
  {
    id: "energy_cell",
    name: "Hydroelectric Battery",
    inputs: { "Uranium": 1, "Hydropower": 2, "Natural Gas": 1 },
    output: "Energy Cell",
    baseValue: 1100,
    craftTime: 2,
    category: "energy",
    description: "Advanced energy storage system"
  },

  // Equipment & Expedition Gear Recipes (AUDIT-BUG-004)
  {
    id: "craft_thermal_survival_gear",
    name: "Thermal Survival Gear",
    inputs: { "Wool": 3, "Coal": 2 },
    output: "Thermal Survival Gear",
    baseValue: 4500,
    craftTime: 1,
    category: "equipment",
    description: "Craft extreme weather insulation gear from processed wool and thermal insulation."
  },
  {
    id: "craft_ice_core_drilling_rig",
    name: "Ice Core Drilling Rig",
    inputs: { "Steel": 3, "Energy Cell": 1 },
    output: "Ice Core Drilling Rig",
    baseValue: 8500,
    craftTime: 2,
    category: "machinery",
    description: "Assemble a heavy ice core drilling rig using structural steel and energy cells."
  },
  {
    id: "craft_diving_gear",
    name: "Diving Gear",
    inputs: { "Natural Gas": 2, "Crocodile Leather": 1 },
    output: "Diving Gear",
    baseValue: 3200,
    craftTime: 1,
    category: "equipment",
    description: "Craft high-pressure diving gear for aquatic exploration."
  },
  {
    id: "craft_solar_array_kit",
    name: "Solar Array Kit",
    inputs: { "Steel": 2, "Energy Cell": 1 },
    output: "Solar Array Kit",
    baseValue: 5500,
    craftTime: 1,
    category: "energy",
    description: "Construct modular solar arrays for renewable energy deployment."
  },
  {
    id: "craft_sonar_scanner",
    name: "Sonar Scanner",
    inputs: { "Energy Cell": 1, "Opals": 1 },
    output: "Sonar Scanner",
    baseValue: 4200,
    craftTime: 1,
    category: "tech",
    description: "Assemble precise acoustic sonar equipment."
  },
  {
    id: "craft_heavy_transport_rig",
    name: "Heavy Transport Rig",
    inputs: { "Steel": 4, "Coal": 2 },
    output: "Heavy Transport Rig",
    baseValue: 7500,
    craftTime: 2,
    category: "vehicle",
    description: "Manufacture a heavy transport rig built for rugged Australian highways."
  },
  {
    id: "craft_cargo_vessel_license",
    name: "Cargo Vessel License",
    inputs: { "Tourist Package": 2, "Gourmet Box": 2 },
    output: "Cargo Vessel License",
    baseValue: 12000,
    craftTime: 2,
    category: "license",
    description: "Fulfill maritime regulatory requirements to acquire a cargo vessel license."
  },
  {
    id: "craft_deepsea_submersible",
    name: "Deepsea Submersible",
    inputs: { "Steel": 5, "Energy Cell": 2 },
    output: "Deepsea Submersible",
    baseValue: 16000,
    craftTime: 3,
    category: "vessel",
    description: "Build a titanium-reinforced deep ocean exploration vessel."
  },
  {
    id: "craft_pressure_hull_reinforcement",
    name: "Pressure Hull Reinforcement",
    inputs: { "Steel": 4, "Iron Ore": 3 },
    output: "Pressure Hull Reinforcement",
    baseValue: 6800,
    craftTime: 1,
    category: "armor",
    description: "Forge heavy-gauge alloy plates to reinforce pressure hulls."
  },
  {
    id: "craft_spelunking_kit",
    name: "Spelunking Kit",
    inputs: { "Timber": 2, "Wool": 2 },
    output: "Spelunking Kit",
    baseValue: 2800,
    craftTime: 1,
    category: "equipment",
    description: "Assemble specialized climbing gear and cave navigation rigging."
  },
  {
    id: "craft_high_lumen_torch",
    name: "High-Lumen Torch",
    inputs: { "Natural Gas": 1, "Iron Ore": 2 },
    output: "High-Lumen Torch",
    baseValue: 1900,
    craftTime: 1,
    category: "tool",
    description: "Build ultra-bright portable illumination equipment."
  },
  {
    id: "craft_geological_sampler",
    name: "Geological Sampler",
    inputs: { "Opals": 1, "Iron Ore": 3 },
    output: "Geological Sampler",
    baseValue: 3900,
    craftTime: 1,
    category: "science",
    description: "Craft high-precision geological sampling tools for core analysis."
  },
  {
    id: "craft_heat_shielding_suit",
    name: "Heat Shielding Suit",
    inputs: { "Wool": 2, "Gold": 1 },
    output: "Heat Shielding Suit",
    baseValue: 4800,
    craftTime: 1,
    category: "protection",
    description: "Weave gold-foil thermal shielding into heavy insulation suits."
  },
  {
    id: "craft_navigation_chart",
    name: "Navigation Chart",
    inputs: { "Aboriginal Art": 1, "Timber": 2 },
    output: "Navigation Chart",
    baseValue: 2200,
    craftTime: 1,
    category: "chart",
    description: "Draft detailed coastal navigation charts using regional survey data."
  },
  {
    id: "craft_light_patrol_boat",
    name: "Light Patrol Boat",
    inputs: { "Timber": 3, "Steel": 1 },
    output: "Light Patrol Boat",
    baseValue: 5800,
    craftTime: 1,
    category: "vessel",
    description: "Construct a fast light patrol boat for coastal and riverine transit."
  }
];

export const EQUIPMENT_SHOP_REGIONS = ["NSW", "VIC"];

export const SHOP_ITEMS = [
  {
    id: "hiking_boots",
    name: "Hiking Boots",
    description: "Reduce travel costs by 20%",
    cost: 1600,
    effects: { travelDiscount: 0.2 },
    tags: ["travel"]
  },
  {
    id: "smart_watch",
    name: "Smart Watch",
    description: "Gain 20% more XP from challenges",
    cost: 1800,
    effects: { xpBonus: 0.2 },
    tags: ["xp"]
  },
  {
    id: "surfboard",
    name: "Surfboard",
    description: "+12% success chance on physical challenges",
    cost: 1500,
    effects: { challengeBonus: { physical: 0.12 } },
    tags: ["challenge"]
  },
  {
    id: "outback_map",
    name: "Outback Map",
    description: "Reduce travel costs by 15%",
    cost: 1400,
    effects: { travelDiscount: 0.15 },
    tags: ["travel"]
  },
  {
    id: "field_journal",
    name: "Field Journal",
    description: "Gain 15% more XP from challenges",
    cost: 1700,
    effects: { xpBonus: 0.15 },
    tags: ["xp"]
  },
  {
    id: "wildlife_lens",
    name: "Wildlife Lens",
    description: "+14% success chance on wildlife challenges",
    cost: 1500,
    effects: { challengeBonus: { wildlife: 0.14 } },
    tags: ["challenge"]
  },
  {
    id: "diplomats_badge",
    name: "Diplomat's Badge",
    description: "+12% success chance on social challenges",
    cost: 1450,
    effects: { challengeBonus: { social: 0.12 } },
    tags: ["challenge"]
  },
  {
    id: "study_atlas",
    name: "Study Atlas",
    description: "+12% success chance on educational challenges",
    cost: 1450,
    effects: { challengeBonus: { educational: 0.12 } },
    tags: ["challenge"]
  },
  // Equipment & Expedition Gear Items (AUDIT-BUG-004)
  {
    id: "Thermal Survival Gear",
    name: "Thermal Survival Gear",
    description: "Extreme weather insulation and life support for polar and Antarctic expeditions.",
    cost: 4500,
    effects: { travelDiscount: 0.1, challengeBonus: { physical: 0.15 } },
    tags: ["expedition", "survival", "TAS", "VIC"]
  },
  {
    id: "Ice Core Drilling Rig",
    name: "Ice Core Drilling Rig",
    description: "Heavy machinery engineered for deep ice extraction in sub-zero environments.",
    cost: 8500,
    effects: { resourceYieldBonus: 0.2 },
    tags: ["expedition", "drilling", "TAS"]
  },
  {
    id: "Diving Gear",
    name: "Diving Gear",
    description: "Subsurface scuba rebreathers and thermal wetsuits for marine exploration.",
    cost: 3200,
    effects: { challengeBonus: { wildlife: 0.15 } },
    tags: ["expedition", "marine", "QLD", "NSW"]
  },
  {
    id: "Solar Array Kit",
    name: "Solar Array Kit",
    description: "Modular photovoltaic panels providing sustainable regional power and efficiency.",
    cost: 5500,
    effects: { dailyIncomeBonus: 100 },
    tags: ["energy", "outback", "SA", "NT", "WA"]
  },
  {
    id: "Sonar Scanner",
    name: "Sonar Scanner",
    description: "High-frequency acoustic mapping gear for deep marine and underwater surveys.",
    cost: 4200,
    effects: { discoveryChanceBonus: 0.15 },
    tags: ["marine", "scanner", "QLD", "WA"]
  },
  {
    id: "Heavy Transport Rig",
    name: "Heavy Transport Rig",
    description: "Heavy-duty multi-axle freight rig for transporting bulk regional cargo.",
    cost: 7500,
    effects: { travelDiscount: 0.25 },
    tags: ["transport", "vehicle", "NSW", "VIC", "WA"]
  },
  {
    id: "Cargo Vessel License",
    name: "Cargo Vessel License",
    description: "Official maritime permit enabling commercial bulk freight across ocean routes.",
    cost: 12000,
    effects: { tradeMarginBonus: 0.15 },
    tags: ["maritime", "license", "NSW", "QLD", "WA"]
  },
  {
    id: "Deepsea Submersible",
    name: "Deepsea Submersible",
    description: "Trench-rated manned submersible built for extreme deepwater exploration.",
    cost: 16000,
    effects: { challengeBonus: { wildlife: 0.25 } },
    tags: ["maritime", "deepsea", "QLD", "WA"]
  },
  {
    id: "Pressure Hull Reinforcement",
    name: "Pressure Hull Reinforcement",
    description: "High-tensile alloy cladding for submersible hulls exposed to extreme depths.",
    cost: 6800,
    effects: { hazardDamageReduction: 0.3 },
    tags: ["maritime", "armor", "NSW", "VIC"]
  },
  {
    id: "Spelunking Kit",
    name: "Spelunking Kit",
    description: "Rappelling lines, harnesses, and structural pitons for subterranean cave navigation.",
    cost: 2800,
    effects: { challengeBonus: { physical: 0.15 } },
    tags: ["cave", "exploration", "SA", "NT"]
  },
  {
    id: "High-Lumen Torch",
    name: "High-Lumen Torch",
    description: "Military-grade halogen floodlight for pitch-black caverns and night operations.",
    cost: 1900,
    effects: { challengeBonus: { educational: 0.1 } },
    tags: ["cave", "tool", "NSW", "QLD"]
  },
  {
    id: "Geological Sampler",
    name: "Geological Sampler",
    description: "Precision diamond-tipped core drill for analyzing subterranean mineral deposits.",
    cost: 3900,
    effects: { challengeBonus: { educational: 0.18 } },
    tags: ["science", "mining", "WA", "SA"]
  },
  {
    id: "Heat Shielding Suit",
    name: "Heat Shielding Suit",
    description: "Reflective aluminized suit protecting against intense geothermal heat and lava fields.",
    cost: 4800,
    effects: { hazardDamageReduction: 0.25 },
    tags: ["protection", "geothermal", "NT", "WA"]
  },
  {
    id: "Navigation Chart",
    name: "Navigation Chart",
    description: "Detailed hydrographic maps covering treacherous coastal shoals and reefs.",
    cost: 2200,
    effects: { travelDiscount: 0.15 },
    tags: ["maritime", "chart", "QLD", "NSW", "NT"]
  },
  {
    id: "Light Patrol Boat",
    name: "Light Patrol Boat",
    description: "Agile twin-engine motorized skiff for shallow coastal water operations.",
    cost: 5800,
    effects: { travelDiscount: 0.2 },
    tags: ["maritime", "vessel", "QLD", "NT", "NSW"]
  }
];

export const SABOTAGE_ACTIONS = [
  {
    id: "customs_hold",
    name: "Customs Hold",
    description: "Freeze opponent travel for 1 day",
    cost: 900,
    duration: 1,
    aiWeight: 130
  },
  {
    id: "border_lockdown",
    name: "Border Lockdown",
    description: "Freeze opponent travel for 2 days",
    cost: 1400,
    duration: 2,
    aiWeight: 150
  },
  {
    id: "rumors",
    name: "Rumors",
    description: "Opponent sells for 20% less for 1 day",
    cost: 700,
    duration: 1,
    aiWeight: 105
  },
  {
    id: "market_panic",
    name: "Market Panic",
    description: "Opponent sells for 35% less for 1 day",
    cost: 1200,
    duration: 1,
    aiWeight: 120
  },
  {
    id: "challenge_jitters",
    name: "Challenge Jitters",
    description: "Opponent has -12% success chance for 2 days",
    cost: 1100,
    duration: 2,
    aiWeight: 125
  },
  {
    id: "gear_jam",
    name: "Gear Jam",
    description: "Disable opponent equipment bonuses for 2 days",
    cost: 1000,
    duration: 2,
    aiWeight: 115
  }
];

// V6.7 Phase 3c: Emergency Actions. Team-wide, named responses distinct from every existing
// per-actor emergency mechanism (Phase 2a's emergency_only override policy, individual-AI
// emergency loan/liquidation flows). Structural template = SABOTAGE_ACTIONS above, extended with
// the spec's activation-condition/cooldown/use-limit/min-decision-score fields.
export const EMERGENCY_ACTIONS: EmergencyActionDefinition[] = [
  {
    id: 'emergency_funding',
    name: 'Emergency Funding',
    description: "Richest teammate wires emergency cash to the teammate at risk of going broke.",
    activationConditions: ['financial_crisis'],
    cost: 0,
    cooldownMultiplier: 1.0,
    minimumDecisionScore: 40,
    explanation: '{team} activated Emergency Funding because {actor} was at immediate risk of running out of cash.'
  },
  {
    id: 'rapid_redeployment',
    name: 'Rapid Redeployment',
    description: "Instantly relocates an idle teammate toward a region the team is losing control of, refunding the travel cost.",
    activationConditions: ['region_control_loss'],
    cost: 150,
    cooldownMultiplier: 0.66,
    minimumDecisionScore: 35,
    explanation: '{team} activated Rapid Redeployment because it was at immediate risk of losing regional control.'
  },
  {
    id: 'resource_consolidation',
    name: 'Resource Consolidation',
    description: "Gathers scattered plan-required resources from teammates onto the actor who needs them.",
    activationConditions: ['financial_crisis', 'region_control_loss'],
    cost: 0,
    cooldownMultiplier: 1.0,
    minimumDecisionScore: 30,
    explanation: '{team} activated Resource Consolidation to gather scattered resources for {actor}.'
  },
  {
    id: 'team_recovery',
    name: 'Team Recovery',
    description: "Broad, team-wide version of Emergency Funding: liquidates underused inventory across every underfunded teammate.",
    activationConditions: ['financial_crisis'],
    cost: 0,
    cooldownMultiplier: 1.5,
    minimumDecisionScore: 55,
    explanation: '{team} activated Team Recovery because multiple teammates were financially underwater.'
  },
  {
    id: 'last_push',
    name: 'Last Push',
    description: "Grants a bonus action to the team's strongest actor to close out the match.",
    activationConditions: ['endgame_threat'],
    cost: 0,
    cooldownMultiplier: 2.0,
    minimumDecisionScore: 60,
    explanation: '{team} activated Last Push, granting {actor} a bonus action to close the gap.'
  },
  {
    id: 'defensive_deposit',
    name: 'Defensive Deposit',
    description: "Shores up a contested region the team currently controls with an emergency deposit.",
    activationConditions: ['region_control_loss'],
    cost: 200,
    cooldownMultiplier: 0.75,
    minimumDecisionScore: 35,
    explanation: "{team} activated Defensive Deposit to protect {actor}'s hold on a contested region."
  },
  {
    id: 'emergency_action_transfer',
    name: 'Emergency Action Transfer',
    description: "Forces an urgent one-time bonus-action credit to a struggling teammate, bypassing normal Action Lending limits.",
    activationConditions: ['financial_crisis', 'endgame_threat'],
    cost: 0,
    cooldownMultiplier: 1.5,
    minimumDecisionScore: 45,
    explanation: '{team} activated Emergency Action Transfer, sending {actor} an urgent bonus action.'
  }
];

export const AI_SAFETY_BUFFER = 600;
export const SABOTAGE_RUMORS_MULTIPLIER = 0.8;
export const SABOTAGE_MARKET_PANIC_MULTIPLIER = 0.65;
export const SABOTAGE_CHALLENGE_PENALTY = 0.12;
export const SABOTAGE_ICON = "!";

export const SABOTAGE_DEBUFF_TYPES = ['customs_hold', 'border_lockdown', 'market_panic', 'rumors', 'challenge_jitters', 'gear_jam'];

export const VAULT_BASE_MILESTONES = [2000, 5000, 10000, 20000, 40000];
export const ECONOMY_RESERVE_STRENGTH_MULTIPLIER: Record<EconomyReserveStrength, number> = {
  low: 0.75,
  balanced: 1.0,
  high: 1.35
};

// The cash amount that must remain spendable for an actor's current phase — the one reserve
// calculation both spending approval and dynamic wager sizing consult.
export const WEATHER_EFFECTS: Record<string, any> = {
  "Sunny": {
    challengeModifier: { physical: 0.05, wildlife: 0.05, social: 0.1, educational: 0 },
    travelCostModifier: 1.0,
    resourceBonus: 0,
    description: "Perfect weather for outdoor activities"
  },
  "Cloudy": {
    challengeModifier: { physical: 0, wildlife: 0, social: 0, educational: 0.05 },
    travelCostModifier: 1.0,
    resourceBonus: 0,
    description: "Mild conditions, good for indoor activities"
  },
  "Rainy": {
    challengeModifier: { physical: -0.1, wildlife: -0.05, social: -0.05, educational: 0.1 },
    travelCostModifier: 1.15,
    resourceBonus: 0.1,
    description: "Slippery conditions, but great for museums"
  },
  "Stormy": {
    challengeModifier: { physical: -0.2, wildlife: -0.15, social: -0.1, educational: 0.05 },
    travelCostModifier: 1.3,
    resourceBonus: 0.15,
    description: "Dangerous conditions, higher travel costs"
  }
};

// Season effects on gameplay
export const SEASON_EFFECTS: Record<string, any> = {
  "Summer": {
    challengeModifier: { physical: 0.1, wildlife: 0.05, social: 0.1, educational: -0.05 },
    travelCostModifier: 1.1,
    resourcePriceModifier: { food: 0.9, luxury: 1.1 },
    bonusResourceChance: 0.1,
    description: "Hot weather, beach activities thrive"
  },
  "Autumn": {
    challengeModifier: { physical: 0, wildlife: 0, social: 0.05, educational: 0.05 },
    travelCostModifier: 1.0,
    resourcePriceModifier: { agricultural: 1.2, food: 1.1 },
    bonusResourceChance: 0.15,
    description: "Harvest season, stable conditions"
  },
  "Winter": {
    challengeModifier: { physical: -0.1, wildlife: -0.1, social: 0, educational: 0.1 },
    travelCostModifier: 1.2,
    resourcePriceModifier: { energy: 1.3, industrial: 1.1 },
    bonusResourceChance: 0.05,
    description: "Cold weather, some regions harder to reach"
  },
  "Spring": {
    challengeModifier: { physical: 0.05, wildlife: 0.15, social: 0.05, educational: 0 },
    travelCostModifier: 0.9,
    resourcePriceModifier: { luxury: 0.95, agricultural: 0.9 },
    bonusResourceChance: 0.25,
    description: "Wildlife active, bonus resources more common"
  }
};

// Dynamic regional events
export const REGIONAL_EVENTS = [
  { id: "mining_boom", name: "Mining Boom", region: "WA", duration: 3, effect: { resourcePrice: { "Gold": 1.5, "Iron Ore": 1.3 } }, description: "Gold rush in Western Australia!" },
  { id: "coral_bleaching", name: "Coral Bleaching", region: "QLD", duration: 2, effect: { resourcePrice: { "Coral": 1.8 }, resourceRarity: { "Coral": 0.5 } }, description: "Coral becomes rare but valuable" },
  { id: "wine_festival", name: "Wine Festival", region: "VIC", duration: 2, effect: { challengeBonus: { social: 0.15 }, resourcePrice: { "Wine": 1.4 } }, description: "Festival in Victoria boosts social events" },
  { id: "tech_conference", name: "Tech Conference", region: "ACT", duration: 2, effect: { challengeBonus: { educational: 0.2 }, resourcePrice: { "Research Funds": 1.5 } }, description: "Educational challenges easier in Canberra" },
  { id: "outback_drought", name: "Outback Drought", region: "NT", duration: 3, effect: { travelCost: 1.4, resourcePrice: { "Aboriginal Art": 1.6 } }, description: "Harsh conditions in the outback" },
  { id: "seafood_boom", name: "Seafood Boom", region: "TAS", duration: 2, effect: { resourcePrice: { "Seafood": 1.5, "Timber": 1.2 } }, description: "Tasmania's seafood in high demand" },
  { id: "tourism_surge", name: "Tourism Surge", region: "NSW", duration: 2, effect: { challengeBonus: { physical: 0.1, social: 0.1 } }, description: "Sydney sees tourist influx" },
  { id: "energy_crisis", name: "Energy Crisis", region: "SA", duration: 3, effect: { resourcePrice: { "Uranium": 1.7, "Natural Gas": 1.4 } }, description: "Energy resources in high demand" }
];

// AI mood states based on performance
export const AI_MOOD_STATES = {
  confident: { emoji: "😎", tauntChance: 0.4, riskModifier: 1.2, messages: ["I'm crushing it!", "Can't stop me now!", "Too easy!"] },
  neutral: { emoji: "🤖", tauntChance: 0.1, riskModifier: 1.0, messages: ["Calculating...", "Interesting move.", "Noted."] },
  desperate: { emoji: "😰", tauntChance: 0.05, riskModifier: 0.7, messages: ["Need to catch up!", "This isn't over!", "Time to take risks..."] },
  aggressive: { emoji: "😤", tauntChance: 0.3, riskModifier: 1.4, messages: ["Watch this!", "All in!", "No holding back!"] }
};

// Challenge streak bonus tiers (universal for all characters)
export const STREAK_BONUSES = {
  3: { xpBonus: 0.05, rewardBonus: 0, label: "Hot Streak", emoji: "🔥" },
  5: { xpBonus: 0.1, rewardBonus: 0.1, label: "On Fire", emoji: "🔥🔥" },
  7: { xpBonus: 0.15, rewardBonus: 0.15, label: "Unstoppable", emoji: "🔥🔥🔥" },
  10: { xpBonus: 0.2, rewardBonus: 0.25, label: "Legendary", emoji: "⭐🔥⭐" }
};

// Enhanced Characters with mastery progression
export const CHARACTERS = [
  {
    name: "Tourist",
    ability: "Challenge Bonus",
    description: "Gets a 20% bonus on challenge winnings",
    startingMoney: 1000,
    avatar: "🧳",
    perk: "Has a 10% higher chance of succeeding at challenges",
    startingStats: { strength: 3, charisma: 5, luck: 4, intelligence: 3 },
    specialAbility: {
      name: "Tourist Luck",
      description: "Once per day, can retry a failed challenge with a 20% higher success chance",
      usesLeft: 1
    },
    aiStrategy: "challenge-focused",
    craftingBonus: {
      description: "Crafts tourism items instantly (no action cost)",
      effect: { categorySpeedBonus: { tourism: 1.0 } }
    },
    masteryTree: {
      "Lucky Streak": { unlockLevel: 3, effect: "Consecutive challenge wins grant +10% bonus each" },
      "Globe Trotter": { unlockLevel: 5, effect: "Travel costs reduced by additional 15%" },
      "Challenge Master": { unlockLevel: 7, effect: "Can attempt any challenge twice per turn" }
    }
  },
  {
    name: "Businessman",
    ability: "Money Bonus",
    description: "Starts with extra money",
    startingMoney: 1500,
    avatar: "💼",
    perk: "Earns 10% more from all money sources",
    startingStats: { strength: 2, charisma: 4, luck: 3, intelligence: 6 },
    specialAbility: {
      name: "Market Insight",
      description: "Can see resource price trends once per day",
      usesLeft: 1
    },
    aiStrategy: "money-focused",
    craftingBonus: {
      description: "Crafted items sell for +20% more",
      effect: { sellBonus: 0.20 }
    },
    masteryTree: {
      "Investment Genius": { unlockLevel: 3, effect: "Resources sold for 15% more" },
      "Negotiator": { unlockLevel: 5, effect: "All costs reduced by 20%" },
      "Mogul": { unlockLevel: 7, effect: "Gain passive income of $100 per turn" }
    }
  },
  {
    name: "Explorer",
    ability: "Travel Discount",
    description: "Pays 25% less for travel",
    startingMoney: 1200,
    avatar: "🗺️",
    perk: "Discovers bonus resources more often",
    startingStats: { strength: 5, charisma: 3, luck: 5, intelligence: 2 },
    specialAbility: {
      name: "Scout Ahead",
      description: "Reveals adjacent regions' resources before traveling",
      usesLeft: 2
    },
    aiStrategy: "exploration-focused",
    craftingBonus: {
      description: "Chance to get bonus materials when crafting",
      effect: { bonusMaterialChance: 0.25 }
    },
    masteryTree: {
      "Treasure Hunter": { unlockLevel: 3, effect: "Find rare resources 25% more often" },
      "Fast Travel": { unlockLevel: 5, effect: "Can travel to any region for flat $300" },
      "Pathfinder": { unlockLevel: 7, effect: "Travel costs nothing to adjacent regions" }
    }
  },
  {
    name: "Scientist",
    ability: "Learning Bonus",
    description: "Gains experience faster",
    startingMoney: 1100,
    avatar: "🔬",
    perk: "Gets detailed information about challenge success rates",
    startingStats: { strength: 2, charisma: 2, luck: 2, intelligence: 9 },
    specialAbility: {
      name: "Calculate Odds",
      description: "Guarantee success on next challenge under difficulty 2",
      usesLeft: 1
    },
    aiStrategy: "balanced",
    craftingBonus: {
      description: "Higher success rate and quality when crafting",
      effect: { successBonus: 0.15, qualityBonus: 0.10 }
    },
    masteryTree: {
      "Quick Study": { unlockLevel: 3, effect: "Gain 50% more XP from all sources" },
      "Efficiency Expert": { unlockLevel: 5, effect: "Actions have a 30% chance to not consume time" },
      "Mastermind": { unlockLevel: 7, effect: "All stats increased by 2 permanently" }
    }
  },
];

// Registered Active Mastery Consumer Map outside CHARACTERS definition (Requirement 2.3)
const ACTIVE_MASTERY_CONSUMERS: Record<string, string> = {
  "Lucky Streak": "Win streak multiplier boost in takeChallenge, takeChallengeForActor & challenge completion",
  "Globe Trotter": "Travel cost discount in calculateActorTravelCost & calculateTravelCost",
  "Challenge Master": "First challenge per turn free in takeChallenge, performAiTurn & executeTeamAiAction",
  "Investment Genius": "Resource sell price multiplier boost in calculateSalePrice, calculateAiSalePrice & sellActorResource",
  "Negotiator": "Travel cost 20% discount in calculateActorTravelCost & calculateAiTravelCost",
  "Mogul": "Daily passive income +$100 in advanceDay turn transition tick for active actors",
  "Treasure Hunter": "Rare resource discovery yield boost in handleTravelToRegion, travelActor & AI travel routines",
  "Fast Travel": "Flat travel cost cap in calculateActorTravelCost & calculateTravelCost",
  "Pathfinder": "Free travel to adjacent regions in calculateActorTravelCost & calculateTravelCost",
  "Quick Study": "XP gain 50% boost in level up routines and XP calculations",
  "Efficiency Expert": "30% chance for 0-cost instant action in incrementAction, performAiTurn & executeTeamAiAction",
  "Mastermind": "All stats +2 permanent stat boost in getActorStats"
};

// Dev Assertion: Extract all mastery keys from CHARACTERS and assert presence in consumer map
if (typeof process !== 'undefined' && process?.env?.NODE_ENV !== 'production') {
  const allMasteryKeys = CHARACTERS.flatMap(c => Object.keys(c.masteryTree || {}));
  console.assert(allMasteryKeys.length === 12, `Expected 12 masteries in CHARACTERS, found ${allMasteryKeys.length}`);
  allMasteryKeys.forEach(key => {
    console.assert(
      Boolean(ACTIVE_MASTERY_CONSUMERS[key]),
      `Dev Assertion Error: Mastery "${key}" is missing from registered active consumer map!`
    );
  });
}

// AI Difficulty Profiles
export const AI_DIFFICULTY_PROFILES: Record<string, any> = {
  easy: {
    name: "Easy",
    description: "Makes random decisions, often inefficient",
    decisionQuality: 0.4,
    riskTolerance: 0.3,
    planningDepth: 1,
    mistakeChance: 0.3,
    thinkingTimeMin: 500,
    thinkingTimeMax: 1000
  },
  medium: {
    name: "Medium",
    description: "Makes decent strategic decisions",
    decisionQuality: 0.7,
    riskTolerance: 0.5,
    planningDepth: 2,
    mistakeChance: 0.15,
    thinkingTimeMin: 800,
    thinkingTimeMax: 1500
  },
  hard: {
    name: "Hard",
    description: "Highly strategic and optimized gameplay",
    decisionQuality: 0.9,
    riskTolerance: 0.6,
    planningDepth: 3,
    mistakeChance: 0.05,
    thinkingTimeMin: 1000,
    thinkingTimeMax: 2000
  },
  expert: {
    name: "Expert",
    description: "Nearly perfect decision-making",
    decisionQuality: 0.95,
    riskTolerance: 0.7,
    planningDepth: 4,
    mistakeChance: 0.02,
    thinkingTimeMin: 1200,
    thinkingTimeMax: 2500
  }
};

// Notification types and their styling
export const NOTIFICATION_TYPES = {
  money: { icon: '💰', color: '#10b981', label: 'Money' },
  challenge: { icon: '🎯', color: '#f59e0b', label: 'Challenge' },
  travel: { icon: '✈️', color: '#3b82f6', label: 'Travel' },
  resource: { icon: '📦', color: '#8b5cf6', label: 'Resource' },
  event: { icon: '⚡', color: '#ef4444', label: 'Event' },
  success: { icon: '✅', color: '#10b981', label: 'Success' },
  warning: { icon: '⚠️', color: '#f59e0b', label: 'Warning' },
  error: { icon: '❌', color: '#ef4444', label: 'Error' },
  info: { icon: 'ℹ️', color: '#3b82f6', label: 'Info' },
  levelup: { icon: '⭐', color: '#fbbf24', label: 'Level Up' },
  market: { icon: '📈', color: '#06b6d4', label: 'Market' },
  ai: { icon: '🤖', color: '#ec4899', label: 'AI Action' },
};

// Keyboard shortcuts configuration
export const KEYBOARD_SHORTCUTS = {
  ' ': { action: 'endTurn', label: 'End Turn', description: 'End your turn' },
  'c': { action: 'openChallenges', label: 'Challenges', description: 'Open challenges modal' },
  'r': { action: 'openResources', label: 'Sell Market', description: 'Open resource selling market' },
  'w': { action: 'openWorkshop', label: 'Workshop', description: 'Open crafting workshop' },
  'm': { action: 'openResourceMarket', label: 'Resource Market', description: 'Open resource buying market' },
  'g': { action: 'openMap', label: 'Map', description: 'Toggle map view' },
  't': { action: 'openTravel', label: 'Travel', description: 'Open travel modal' },
  'n': { action: 'openNegotiations', label: 'Negotiations', description: 'Open negotiation center' },
  'h': { action: 'openNotifications', label: 'Notifications', description: 'Open notification history' },
  'p': { action: 'openProgress', label: 'Progress', description: 'Open progress dashboard' },
  'ctrl+shift+c': { action: 'clearNotifications', label: 'Clear Notifications', description: 'Clear all notifications' },
  '?': { action: 'toggleHelp', label: 'Help', description: 'Toggle keyboard shortcuts help' },
  'escape': { action: 'closeModal', label: 'Close', description: 'Close any open modal' },
};

export const VERSION_CONSTANTS = {
  // V9.9 (SECTION 20AQ): bumped from 9.6.0 (V9.6–V9.8 all stamped 9.6.0). The schema versions below are unchanged.
  // V10.0 (SECTION 20AY): bumped from 9.9.0. The schema versions stay; V10.0 adds only optional save fields.
  // V10.1 (SECTION 20BA): bumped from 10.0.0. The schema versions stay; V10.1 adds only optional save fields.
  // V11.0 (SECTION 20BL): bumped from 10.1.0. The schema versions stay; V11.0 adds one profile setting and no save fields (the rules stamp stays 1010).
  // V11.2 (SECTION 20BX): bumped from 11.1.0. Nothing in a match or a save changes: V11.2 is the same game, built from many files.
  // V11.3 (SECTION 20BY): bumped from 11.2.0. New one-player matches are played by the shared rulebook (rules stamp 1130); running matches and team matches go on as they were.
  // V11.4: bumped from 11.3.0. The rules of a match and its save are those of V11.3; new are the forecast, the plan comparison and questions in the player's own words.
  // V11.5: bumped from 11.4.0. New one-player matches have balanced characters (1150) or the contested rules (1200).
  // V12.0: bumped from 11.5.0, once for all its betas (BUILD_STAGE). New one-player matches have a rival that plans (1160, contested 1210).
  GAME_VERSION: "12.0.0",
  SCHEMA_VERSION: "7.1",
  SAVE_SCHEMA_VERSION: "7.1",
  SETTINGS_SCHEMA_VERSION: "7.1",
  REPLAY_SCHEMA_VERSION: "4.0",
  RNG_SCHEMA_VERSION: "1.0",
  CHECKPOINT_SCHEMA_VERSION: "1.0",
  LEDGER_SCHEMA_VERSION: "1.0",
  DIAGNOSTIC_SCHEMA_VERSION: "1.0",
  BALANCE_LAB_SCHEMA_VERSION: "1.0",
  ACTION_PIPELINE_SCHEMA_VERSION: "1.0"
} as const;

export const GAME_VERSION = VERSION_CONSTANTS.GAME_VERSION;
/** What follows the version where the player reads it, while V12.0 is still being finished. */
export const BUILD_STAGE: string = "";
/** V9.9 (SECTION 20AQ): the short label shown to the player ("V9.9"), derived from GAME_VERSION so the two cannot drift. */

/**
 * Compares two SemVer strings (e.g., "7.0.0", "6.9", "6.7.0").
 * Returns: -1 if v1 < v2, 0 if v1 === v2, 1 if v1 > v2.
 */
export const V620_CHANGELOG = [
  "V6.2.0 - UX Assist + Team Intelligence",
  "Optional simplified action bar",
  "Disabled action feedback",
  "Interactive map upgrades",
  "Win-condition progress coach",
  "Settings presets",
  "Grouped inventory cards",
  "Team Mode AI system profiles"
];
export const V67_CHANGELOG = [
  "V6.7.0 - Competitive AI Settings + Theme in Settings",
  "Team Mode Competitive AI master toggle (settings only — no AI behavior change yet)",
  "Team Mode difficulty presets: Classic V6.6, Supportive, Competitive, Ruthless, Simulation, Extreme",
  "Friendly teammate AI and enemy team AI presets",
  "Theme (Dark/Light/System) moved from the start screen into Settings → Interface",
  "New System theme option that follows your OS/browser preference live"
];
export const V69_CHANGELOG = [
  "V6.9 - Teammate Action Sequences, Approval, and Requirements",
  "Action Requirements: hard/soft permission gates for AI teammate actions, with nested condition groups",
  "AI Action Approval: review, edit, or reject a teammate's proposed action before it executes",
  "Teammate Action Sequences: build ordered, adaptive, or prioritized action plans for your AI teammate",
  "Sequences support wager/spending limits, conditions, fallback behavior, and repeats",
  "Sequence Interrupts and phase-based automatic sequence switching",
  "10 named sequence templates, plus manual live controls (pause/skip/cancel/yield)",
  "All new systems are off by default and Team Mode-only",
  "V6.9.1 bugfix round: fixed Edit & Approve/Approve Lower Wager silently applying $0, duplicate/double-click approval resolution, and stuck or orphaned approval dialogs"
];
export const V610_CHANGELOG = [
  "V6.10 - Team Treasury",
  "A shared per-team cash pool, kept fully separate from any actor's personal money",
  "Manual and automatic contributions, with per-actor daily caps and a minimum-cash-remaining floor",
  "Funding requests — emergency cash, funding for a specific action, or a custom amount — with human or AI approval and partial approval",
  "Detects and explains when the Team Economy Governor is restricting an actor's spending",
  "Bounded, temporary Governor exceptions for actors stuck under sustained restriction",
  "Treasury contribution/withdrawal available as steps inside Teammate Action Sequences",
  "Optional: count the shared Treasury balance toward your team's win-condition total",
  "Off by default and Team Mode-only"
];
export const V611_CHANGELOG = [
  "V6.11 - Advanced Team AI Upgrade",
  "Ratcheting Cash Vault: protects an AI actor's savings from ever being voluntarily spent, with automatic milestone-based locking",
  "Team Economy Governor: phase-aware financial discipline (Survival/Accumulation/Compounding/Endgame) with bankroll-aware wagering",
  "Teammate Performance Sync 2.0: biases decisions using actual realized outcomes and recent per-actor category expertise, not just heuristics",
  "Guaranteed Recovery Protocol: a deterministic fallback (sell, ask for support, or a safe challenge) for an actor stuck without a good option",
  "Parallel Planning: batches every AI actor's first decision of a round for better team coordination, always re-validated against live state",
  "Off by default and Team Mode-only"
];
export const V612_CHANGELOG = [
  "V6.12 - Team AI Overseer System",
  "Strategic Command AI: team-level directives that bias — never bypass — which already-legal action an actor picks",
  "4 authority modes per module: Shadow (log only), Advisory (manual apply), Approval (review queue), Autonomous (applies immediately)",
  "Adaptive Team AI Overseer: temporarily adjusts how permissively a team's AI behaves based on comeback/lead detection",
  "Shared status card and a full Overseer Dashboard, with user-settable locks and a Safe Mode",
  "Off by default and Team Mode-only"
];
export const V613_CHANGELOG = [
  "V6.13 - AI Operations Auditor",
  "A separate system that watches the AI turn engine for operational bugs and stuck states — never strategic decisions",
  "Never replaces or bypasses Strategic Command AI, the Adaptive Overseer, the Economy Governor, Treasury, Overrides, Sequences, Requirements, or Approval",
  "16+ detection rules covering stuck turns, orphaned approvals/tokens, stuck sequences, unresolved Treasury requests, retry storms, and more",
  "Per-team modes: Monitor Only, Recommend Recovery, Recovery Approval, and Bounded Automatic Recovery, each with its own dedicated Safe Mode",
  "Compact status card plus a full 10-tab Auditor Dashboard for reviewing and acting on incidents",
  "Off by default and Team Mode-only"
];
// V9.9 (SECTION 20AQ): the V9.9 release's entry. V10.0 (SECTION 20AY): V100_CHANGELOG now leads "What's New" and this
// entry follows it, so its label is written out (it used to follow GAME_VERSION_LABEL, which now reads V10.0).
export const V99_CHANGELOG = [
  'V9.9 - A more solid, more replayable game',
  "Every match is a different match: new weather, markets, dice and rival play each time (World RNG: Deterministic still replays one seed)",
  "The Recommended Action's Do It does exactly what its card says, and the advice now recommends challenges with the real odds, wager and payout",
  "Honest endings: a FINAL DAY chip, a mercy rule that is announced, and a debrief built from what happened",
  "A rival worth playing: it no longer bankrupts itself, it contests regions and the Grand Tour, and it can never leave the match stuck on its turn",
  "Rival speed: Normal, Fast or Instant - the rival makes the same moves at every speed",
  "Your display, sound and accessibility choices stay saved on this device (match rules start fresh); Settings is on the main menu; Leave match asks first",
  "Play screen: the turn pill and Quick Actions sit in one row under the header, and routine notifications leave by themselves",
  "Rules that match the screen: crafted goods have a real price, crafting, buying and staking use an action, and the price shown is the price paid",
  "Retro and Light are far easier to read (end screen, decisions, standings); money is written one way in every browser language",
  "Saves: loading replaces the match cleanly, a save asked for in the rival's turn waits for it, V9.8 saves keep loading, and a display error offers a way back",
  "New and off by default (Settings, New in V9.9): Autosave & Resume, Match Journal & Daily Seed (with Rematch), Turn Digest, a warning before closing the tab",
  "Prefer the old look? Classic sticky toasts and Classic play-screen layout bring back V9.8's"
];

export const ACTION_GROUPS = {
  primary: ["challenges", "travel", "market", "endTurn"],
  secondary: ["workshop", "resourceMarket", "contracts", "investments", "shop", "progress"],
  advanced: ["loans", "sabotage", "negotiations", "governance", "teamAiSettings", "automation", "replay", "settings", "help", "history"]
} as const;

export const TEAM_MODE_AI_SYSTEM_PROFILE_OPTIONS: TeamModeAiSystemProfile[] = [
  'classic',
  'cooperative',
  'competitive',
  'role_based',
  'support_heavy',
  'region_control',
  'economy_engine',
  'chaos_team'
];

export const TEAM_MODE_AI_PROFILE_LABELS: Record<TeamModeAiSystemProfile, string> = {
  classic: 'Classic',
  cooperative: 'Cooperative',
  competitive: 'Competitive',
  role_based: 'Role Based',
  support_heavy: 'Support Heavy',
  region_control: 'Region Control',
  economy_engine: 'Economy Engine',
  chaos_team: 'Chaos Team'
};

export const TEAM_AI_ROLE_LABELS: Record<TeamAiRole, string> = {
  earner: 'Earner',
  explorer: 'Explorer',
  crafter: 'Crafter',
  support: 'Support',
  controller: 'Controller',
  saboteur: 'Saboteur',
  recovery: 'Recovery'
};

export const TEAM_BRAIN_MODE_OPTIONS_V63: TeamBrainModeV63[] = [
  'classic',
  'classic_plus',
  'smart_team',
  'competitive_team',
  'expert_team'
];

export const TEAM_BRAIN_MODE_LABELS_V63: Record<TeamBrainModeV63, string> = {
  classic: 'Classic V6.2 Team AI',
  classic_plus: 'Classic + Light Team Improvements',
  smart_team: 'Smart Team AI',
  competitive_team: 'Competitive AI Team',
  expert_team: 'Expert Team Strategy'
};

export const TEAM_BRAIN_MODE_DESCRIPTIONS_V63: Record<TeamBrainModeV63, string> = {
  classic: 'Uses the original V6.2 Team Mode AI with no Team Brain overlay.',
  classic_plus: 'Adds light cash safety, travel discipline, and basic team awareness.',
  smart_team: 'Improves teammate support, shared goals, recovery behavior, and resource choices.',
  competitive_team: 'Makes the opposing AI Team more aggressive, reactive, and money-focused.',
  expert_team: 'Uses full Team Brain strategy modes, personalities, comeback logic, support logic, and explanations.'
};

export const AI_PERSONALITY_PROFILES_V63: Record<AiPersonalityV63, {
  risk: number;
  money: number;
  support: number;
  challenge: number;
  resource: number;
  sabotage: number;
  travel: number;
  invest: number;
  control: number;
}> = {
  balanced: {
    risk: 1.0,
    money: 1.0,
    support: 1.0,
    challenge: 1.0,
    resource: 1.0,
    sabotage: 1.0,
    travel: 1.0,
    invest: 1.0,
    control: 1.0
  },
  aggressive: {
    risk: 1.35,
    money: 1.05,
    support: 0.75,
    challenge: 1.25,
    resource: 1.0,
    sabotage: 1.2,
    travel: 1.05,
    invest: 0.9,
    control: 1.15
  },
  saver: {
    risk: 0.65,
    money: 1.2,
    support: 0.9,
    challenge: 0.8,
    resource: 1.05,
    sabotage: 0.6,
    travel: 0.65,
    invest: 0.85,
    control: 0.8
  },
  investor: {
    risk: 0.95,
    money: 1.0,
    support: 0.8,
    challenge: 0.85,
    resource: 1.05,
    sabotage: 0.6,
    travel: 0.85,
    invest: 1.45,
    control: 0.9
  },
  resource_trader: {
    risk: 0.9,
    money: 1.15,
    support: 0.85,
    challenge: 0.75,
    resource: 1.45,
    sabotage: 0.65,
    travel: 1.05,
    invest: 0.85,
    control: 0.85
  },
  challenge_hunter: {
    risk: 1.15,
    money: 1.05,
    support: 0.8,
    challenge: 1.5,
    resource: 0.85,
    sabotage: 0.75,
    travel: 1.05,
    invest: 0.75,
    control: 0.9
  },
  saboteur: {
    risk: 1.15,
    money: 0.9,
    support: 0.6,
    challenge: 0.9,
    resource: 0.75,
    sabotage: 1.65,
    travel: 0.95,
    invest: 0.65,
    control: 1.0
  },
  support_teammate: {
    risk: 0.85,
    money: 0.95,
    support: 1.75,
    challenge: 0.85,
    resource: 1.05,
    sabotage: 0.45,
    travel: 1.0,
    invest: 0.75,
    control: 0.85
  }
};

export const UX_ASSIST_SETTING_KEYS = [
  'simplifiedActionBarEnabled',
  'disabledActionFeedbackEnabled',
  'interactiveMapEnabled',
  'winConditionCoachEnabled',
  'settingsPresetsEnabled',
  'groupedInventoryCardsEnabled'
] as const;
export const MINIMUM_WAGER = 50; // Minimum wager required for challenges
export const MAX_INVENTORY = 50; // Maximum inventory capacity for players and AI
export const OVERRIDE_DAILY_CAP = 3;
export const OVERRIDE_BASE_COST = 500;
export const OVERRIDE_FATIGUE_DECAY = 0.5;
export const BANKRUPTCY_THRESHOLD = 50;
export const BANKRUPTCY_STREAK_DAYS = 3;
export const LOAN_AMOUNT = 500;
export const LOAN_INTEREST_RATE = 0.25;
export const MAX_ACTIVE_LOANS = 3;
export const AI_STIPEND_AMOUNT = 200;
export const AI_STIPEND_COOLDOWN = 2;
export const COMEBACK_EVENT_CHANCE = 0.35;
export const AI_RNG_MODULUS = 2147483647;
export const AI_SPECIAL_ABILITY_EFFECTS = {
  touristLuckBonus: 0.2,
  calculateOddsMaxDifficulty: 2,
  marketInsightMultiplier: 1.0,
  scoutAheadTravelMultiplier: 0.6
};

export const LOAN_TIERS = [
  {
    id: "quick_cash",
    name: "Quick Cash",
    amount: 300,
    baseInterestRate: 0.30,
    term: 3,
    levelRequired: 1,
    description: "Fast cash for immediate needs"
  },
  {
    id: "standard",
    name: "Standard Loan",
    amount: 500,
    baseInterestRate: 0.25,
    term: 5,
    levelRequired: 1,
    description: "Balanced loan option"
  },
  {
    id: "business",
    name: "Business Loan",
    amount: 1000,
    baseInterestRate: 0.20,
    term: 7,
    levelRequired: 5,
    description: "Larger loan for business expansion"
  },
  {
    id: "investment",
    name: "Investment Loan",
    amount: 2000,
    baseInterestRate: 0.15,
    term: 10,
    levelRequired: 10,
    description: "Premium loan with best rates"
  }
];

// Credit score ranges and their multipliers
export const CREDIT_SCORE_RANGES = [
  { min: 80, max: 100, label: "Excellent", multiplier: 0.8, color: "#10b981" },
  { min: 60, max: 79, label: "Good", multiplier: 0.9, color: "#3b82f6" },
  { min: 40, max: 59, label: "Fair", multiplier: 1.0, color: "#f59e0b" },
  { min: 20, max: 39, label: "Poor", multiplier: 1.2, color: "#ef4444" },
  { min: 0, max: 19, label: "Bad", multiplier: 1.5, color: "#991b1b" }
];

// =========================================
// ADAPTIVE AI CONSTANTS
// =========================================

// Adaptive AI phase thresholds
export const ADAPTIVE_AI_THRESHOLDS = {
  phase1_aggressive: {
    netWorthRatio: 0.50, // AI net worth < 50% of player
    levelDifference: 3,
    challengeDifference: 5
  },
  phase2_desperate: {
    netWorthRatio: 0.33, // AI net worth < 33% of player
    levelDifference: 5,
    challengeDifference: 10
  },
  phase3_allIn: {
    netWorthRatio: 0.25, // AI net worth < 25% of player
    levelDifference: 7,
    challengeDifference: 15
  }
};

// Adaptive AI phase modifiers
export const ADAPTIVE_AI_MODIFIERS = {
  normal: {
    riskTolerance: 1.0,
    challengeWagerMultiplier: 1.0,
    travelAggression: 1.0,
    sabotageChance: 0,
    specialAbilityPriority: 1.0,
    craftingFocus: 1.0
  },
  phase1_aggressive: {
    riskTolerance: 1.4,
    challengeWagerMultiplier: 1.5,
    travelAggression: 1.3,
    sabotageChance: 0.4,
    specialAbilityPriority: 1.2,
    craftingFocus: 1.1
  },
  phase2_desperate: {
    riskTolerance: 1.8,
    challengeWagerMultiplier: 2.0,
    travelAggression: 1.5,
    sabotageChance: 0.6,
    specialAbilityPriority: 1.5,
    craftingFocus: 2.0,
    investmentBlocking: true
  },
  phase3_allIn: {
    riskTolerance: 2.5,
    challengeWagerMultiplier: 2.5,
    travelAggression: 2.0,
    sabotageChance: 0.8,
    specialAbilityPriority: 2.0,
    craftingFocus: 2.5,
    highRiskLoans: true,
    mirrorPlayerStrategy: true,
    blockPlayerRegions: true
  }
};

// =========================================
// TYPE DEFINITIONS FOR NEW FEATURES
// =========================================

// Extended loan type
export const PRESET_GAME_SCENARIOS: PresetScenario[] = [
  {
    id: 'outback_siege',
    title: 'Outback Siege',
    description: 'Deep outback survival with scarce resources and relentless hostile expansion. Hold the central territories against all odds.',
    category: 'challenge',
    difficulty: 'Hard',
    forcedSeed: 10842,
    startingMoney: 2500,
    startingRegions: ['NT', 'SA'],
    badgeId: 'badge_outback_siege',
    unlockedByDefault: true,
    author: 'System',
    forcedSettings: {
      deterministicRngActive: true,
      aiDeterministic: true,
      aiDeterministicSeed: 10842,
      worldRngMode: 'deterministic',
      worldRngSeed: 10842,
      aiFairnessLevel: 0.90,
      sabotageEnabled: true,
      actionPointConsumptionSettings: {
    costScope: 'shared',
    actionCosts: { ...DEFAULT_ACTION_POINT_COSTS },
    aiActionCosts: { ...DEFAULT_ACTION_POINT_COSTS },
    activePresetId: 'default'
  },
  actionLimitsEnabled: true,
      scenarioEngineV73Enabled: true
    },
    objectives: [
      { id: 'os_obj_1', label: 'Hold Central Heartland', description: 'Control at least 3 regions in Australia', targetType: 'regions', targetValue: 3, isPrimary: true },
      { id: 'os_obj_2', label: 'Siege Endurance', description: 'Survive the siege for 15 days', targetType: 'daysPassed', targetValue: 15, isPrimary: true },
      { id: 'os_obj_3', label: 'War Chest', description: 'Accumulate $15,000 in cash reserves', targetType: 'money', targetValue: 15000, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Travel', 'Regional control', 'Survival under pressure']
  },
  {
    id: 'mining_tycoon',
    title: 'Mining Tycoon',
    description: 'Harness Western Australia mineral wealth to build an industrial financial superpower.',
    category: 'beginner',
    difficulty: 'Easy',
    forcedSeed: 44921,
    startingMoney: 10000,
    startingRegions: ['WA'],
    badgeId: 'badge_mining_tycoon',
    unlockedByDefault: true,
    author: 'System',
    forcedSettings: {
      deterministicRngActive: true,
      aiDeterministic: true,
      aiDeterministicSeed: 44921,
      worldRngMode: 'deterministic',
      worldRngSeed: 44921,
      investmentsEnabled: true,
      equipmentShopEnabled: true,
      scenarioEngineV73Enabled: true
    },
    objectives: [
      { id: 'mt_obj_1', label: 'Mining Revenue', description: 'Accumulate $50,000 in personal liquid cash reserves', targetType: 'money', targetValue: 50000, isPrimary: true },
      { id: 'mt_obj_2', label: 'Industrial Empire', description: 'Achieve a total net worth of $100,000', targetType: 'netWorth', targetValue: 100000, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Resources', 'Markets', 'Investments', 'Net Worth']
  },
  {
    id: 'diplomatic_blitz',
    title: 'Diplomatic Blitz',
    description: 'Capitalize on ACT and NSW parliamentary influence to forge supreme regional standing across Australia.',
    category: 'challenge',
    difficulty: 'Medium',
    forcedSeed: 77203,
    startingMoney: 5000,
    startingRegions: ['ACT', 'NSW'],
    badgeId: 'badge_diplomatic_blitz',
    unlockedByDefault: true,
    author: 'System',
    forcedSettings: {
      deterministicRngActive: true,
      aiDeterministic: true,
      aiDeterministicSeed: 77203,
      worldRngMode: 'deterministic',
      worldRngSeed: 77203,
      regionalStandingEnabled: true,
      governanceControlSurfaceEnabled: true,
      scenarioEngineV73Enabled: true
    },
    objectives: [
      // V9.9 (SECTION 20AS): 80 could never be reached (the largest standing reward in play is +10 and standing decays).
      { id: 'db_obj_1', label: 'Diplomatic Goodwill', description: 'Reach a standing of 10 or more in any region (complete a regional contract or back a regional decision)', targetType: 'regionalStanding', targetValue: 10, isPrimary: true },
      { id: 'db_obj_2', label: 'Mission Specialist', description: 'Successfully resolve 5 regional challenges', targetType: 'challenges', targetValue: 5, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Standing', 'Governance', 'Regional influence']
  },
  {
    id: 'hyper_inflation_survival',
    title: 'Hyper-Inflation Survival',
    description: 'Severe economic turbulence grips Victoria: shop and investment prices run 25% higher for you and the rival. Outsmart market volatility and retain wealth amidst chaos.', // V10.1 (SECTION 20BD): the rule is real now (a Classic-rules match plays without it)
    category: 'expert',
    difficulty: 'Expert',
    forcedSeed: 99105,
    startingMoney: 15000,
    startingRegions: ['VIC'],
    badgeId: 'badge_hyper_inflation_survival',
    unlockedByDefault: true,
    author: 'System',
    forcedSettings: {
      deterministicRngActive: true,
      aiDeterministic: true,
      aiDeterministicSeed: 99105,
      worldRngMode: 'deterministic',
      worldRngSeed: 99105,
      investmentsEnabled: true,
      aiUsesMarketModifiers: true,
      scenarioEngineV73Enabled: true
    },
    objectives: [
      { id: 'hi_obj_1', label: 'Capital Preservation', description: 'Maintain a net worth of at least $75,000', targetType: 'netWorth', targetValue: 75000, isPrimary: true },
      { id: 'hi_obj_2', label: 'Financial Fortitude', description: 'Survive the economic storm for 20 days', targetType: 'daysPassed', targetValue: 20, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Market volatility', 'Cash preservation', 'Adaptive strategy']
  },
  {
    id: 'coastal_supremacy',
    title: 'Coastal Supremacy',
    description: 'Unite the eastern seaboard of Australia under one banner against an aggressive coastal expansion team.',
    category: 'challenge',
    difficulty: 'Medium',
    forcedSeed: 33147,
    startingMoney: 4000,
    startingRegions: ['NSW', 'QLD'],
    badgeId: 'badge_coastal_supremacy',
    unlockedByDefault: true,
    author: 'System',
    forcedSettings: {
      deterministicRngActive: true,
      aiDeterministic: true,
      aiDeterministicSeed: 33147,
      worldRngMode: 'deterministic',
      worldRngSeed: 33147,
      equipmentShopEnabled: true,
      actionLimitsEnabled: true,
      scenarioEngineV73Enabled: true
    },
    objectives: [
      { id: 'cs_obj_1', label: 'Eastern Seaboard', description: 'Control at least 4 eastern coastal states', targetType: 'regions', targetValue: 4, isPrimary: true },
      // V9.9 (SECTION 20AS): 60 could never be reached; see db_obj_1.
      { id: 'cs_obj_2', label: 'Regional Influence', description: 'Reach a standing of 10 or more in any region', targetType: 'regionalStanding', targetValue: 10, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Travel', 'Regional control', 'Competitive strategy']
  },
  {
    id: 'red_dust_harvest',
    title: 'Red Dust Harvest',
    description: 'Prospecting in harsh red dust country: you start owing two loans, and settling that debt is an objective while you secure remote mineral deposits.', // V10.1 (SECTION 20BD): the loans are real now (a Classic-rules match starts without them)
    category: 'challenge',
    difficulty: 'Hard',
    forcedSeed: 55412,
    startingMoney: 3500,
    startingRegions: ['SA', 'WA'],
    badgeId: 'badge_red_dust_harvest',
    unlockedByDefault: true,
    author: 'System',
    forcedSettings: {
      deterministicRngActive: true,
      aiDeterministic: true,
      aiDeterministicSeed: 55412,
      worldRngMode: 'deterministic',
      worldRngSeed: 55412,
      advancedLoansEnabled: true,
      scenarioEngineV73Enabled: true
    },
    objectives: [
      { id: 'rdh_obj_1', label: 'Rare Mineral Monopoly', description: 'Control at least 3 mining regions', targetType: 'regions_controlled', targetValue: 3, isPrimary: true },
      { id: 'rdh_obj_2', label: 'Debt Settlement', description: 'Clear all starting debt obligations', targetType: 'debt_cleared', targetValue: 1, isPrimary: true },
      { id: 'rdh_obj_3', label: 'Hinterland Endurance', description: 'Survive for 12 days in the red dust', targetType: 'turns_survived', targetValue: 12, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Loans', 'Mining regions', 'Debt recovery']
  },
  {
    id: 'pacific_gateway_siege',
    title: 'Pacific Gateway Siege',
    description: 'Defend northern and eastern seaboard ports against hostile trade blockades while maintaining public order.',
    category: 'expert',
    difficulty: 'Expert',
    forcedSeed: 88194,
    startingMoney: 6000,
    startingRegions: ['QLD', 'NT'],
    badgeId: 'badge_pacific_gateway_siege',
    unlockedByDefault: true,
    author: 'System',
    forcedSettings: {
      deterministicRngActive: true,
      aiDeterministic: true,
      aiDeterministicSeed: 88194,
      worldRngMode: 'deterministic',
      worldRngSeed: 88194,
      dynamicCrisisChainsEnabled: true,
      publicStabilityEnabled: true,
      scenarioEngineV73Enabled: true
    },
    objectives: [
      { id: 'pgs_obj_1', label: 'Pacific Fortress', description: 'Control QLD and maintain dominance', targetType: 'specific_region_controlled', targetValue: 1, targetRegionId: 'QLD', isPrimary: true },
      { id: 'pgs_obj_2', label: 'Civil Order', description: 'Maintain public stability above 70', targetType: 'public_stability', targetValue: 70, isPrimary: true },
      { id: 'pgs_obj_3', label: 'Rival Neutralization', description: 'Eliminate at least 1 rival AI', targetType: 'ai_eliminated', targetValue: 1, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Public stability', 'Crisis chains', 'Coastal defense']
  },
  {
    id: 'renewable_energy_revolution',
    title: 'Renewable Energy Revolution',
    description: 'Spearhead Australia clean transition through clean tech investments and parliamentary consensus.',
    category: 'experimental',
    difficulty: 'Medium',
    forcedSeed: 66321,
    startingMoney: 8000,
    startingRegions: ['TAS', 'VIC'],
    badgeId: 'badge_renewable_energy_revolution',
    unlockedByDefault: true,
    author: 'System',
    forcedSettings: {
      deterministicRngActive: true,
      aiDeterministic: true,
      aiDeterministicSeed: 66321,
      worldRngMode: 'deterministic',
      worldRngSeed: 66321,
      governanceControlSurfaceEnabled: true,
      investmentsEnabled: true,
      negotiationMode: true, // V12.0: without it no proposal can be made, and "Governance Accord" could never be reached
      scenarioEngineV73Enabled: true
    },
    objectives: [
      { id: 'rer_obj_1', label: 'Clean Grid Transition', description: 'Complete 4 clean energy investments', targetType: 'investments_count', targetValue: 4, isPrimary: true },
      // V9.9 (SECTION 20AS): proposals count once the rival accepts them; 75 standing could never be reached (see db_obj_1).
      { id: 'rer_obj_2', label: 'Governance Accord', description: 'Get 3 proposals accepted in the Negotiation Center', targetType: 'governance_proposals_passed', targetValue: 3, isPrimary: true },
      { id: 'rer_obj_3', label: 'Standing Prestige', description: 'Reach a standing of 10 or more in any region', targetType: 'standing_threshold', targetValue: 10, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Investments', 'Governance', 'Clean-energy strategy']
  },
  // ---- V9.3 scenario expansion: each changes starting state, incentives, conditions and system emphasis ----
  {
    id: 'v93_commodity_boom',
    title: 'Commodity Boom',
    description: 'WA and QLD resource economies are running hot. Markets are volatile and mining stakeholders are powerful — ride the boom, but the bust may follow.',
    category: 'challenge', difficulty: 'Medium', complexity: 'Intermediate',
    forcedSeed: 31337, startingMoney: 1500, startingRegions: ['WA'],
    startingItems: [{ itemId: 'Iron Ore', quantity: 3 }],
    badgeId: 'badge_v93_commodity_boom', unlockedByDefault: true, author: 'System',
    forcedSettings: { deterministicRngActive: true, aiDeterministic: true, aiDeterministicSeed: 31337, worldRngMode: 'deterministic', worldRngSeed: 31337, regionalContractsEnabled: true, dynamicCrisisChainsEnabled: true, scenarioEngineV73Enabled: true, v93RegionalOpening: 'commodity_boom', v93ContentThemes: ['mining', 'trade', 'logistics'], v93CrisisIntensity: 'normal', v93ContractAbundance: 'normal', v93StartingPackage: 'resource_heavy' },
    objectives: [
      { id: 'cb_obj_1', label: 'Boom Fortune', description: 'Reach $25,000 net worth', targetType: 'netWorth', targetValue: 25000, isPrimary: true },
      { id: 'cb_obj_2', label: 'Resource Heartland', description: 'Control Western Australia', targetType: 'specific_region_controlled', targetValue: 1, targetRegionId: 'WA', isPrimary: false }
    ],
    modifiers: [],
    youWillLearn: ['Markets', 'Commodity exposure', 'Contracts', 'Diversification']
  },
  {
    id: 'v93_great_drought',
    title: 'Great Drought',
    description: 'Water is scarce across South Australia and inland NSW. Agriculture is under pressure, stability and infrastructure decide who comes out ahead.',
    category: 'challenge', difficulty: 'Hard', complexity: 'Advanced',
    forcedSeed: 40404, startingMoney: 1200, startingRegions: ['SA'],
    badgeId: 'badge_v93_great_drought', unlockedByDefault: true, author: 'System',
    forcedSettings: { deterministicRngActive: true, aiDeterministic: true, aiDeterministicSeed: 40404, worldRngMode: 'deterministic', worldRngSeed: 40404, regionalContractsEnabled: true, dynamicCrisisChainsEnabled: true, scenarioEngineV73Enabled: true, v93RegionalOpening: 'great_drought', v93ContentThemes: ['water', 'agriculture', 'renewables'], v93CrisisIntensity: 'high', v93ContractAbundance: 'normal', v93StartingPackage: 'development_base' },
    objectives: [
      { id: 'gd_obj_1', label: 'Weather the Drought', description: 'Reach $15,000 net worth', targetType: 'netWorth', targetValue: 15000, isPrimary: true },
      { id: 'gd_obj_2', label: 'Hold the South', description: 'Control South Australia', targetType: 'specific_region_controlled', targetValue: 1, targetRegionId: 'SA', isPrimary: false }
    ],
    modifiers: [],
    youWillLearn: ['Crisis chains', 'Infrastructure', 'Regional stability', 'Stakeholder tradeoffs']
  },
  {
    id: 'v93_technology_race',
    title: 'Technology Race',
    description: 'Victoria has technology momentum, the ACT has research opportunity and NSW has the capital. Your rival will race for Melbourne — find another path or fight for it.',
    category: 'challenge', difficulty: 'Medium', complexity: 'Intermediate',
    forcedSeed: 1024, startingMoney: 1400, startingRegions: ['NSW'],
    badgeId: 'badge_v93_technology_race', unlockedByDefault: true, author: 'System',
    forcedSettings: { deterministicRngActive: true, aiDeterministic: true, aiDeterministicSeed: 1024, worldRngMode: 'deterministic', worldRngSeed: 1024, regionalContractsEnabled: true, scenarioEngineV73Enabled: true, v93RegionalOpening: 'technology_race', v93ContentThemes: ['technology', 'research', 'finance'], v93CrisisIntensity: 'low', v93ContractAbundance: 'normal', v93StartingPackage: 'liquidity_rich' },
    objectives: [
      { id: 'tr_obj_1', label: 'Research Leader', description: 'Reach $20,000 net worth', targetType: 'netWorth', targetValue: 20000, isPrimary: true },
      { id: 'tr_obj_2', label: 'Institutional Trust', description: 'Control the ACT', targetType: 'specific_region_controlled', targetValue: 1, targetRegionId: 'ACT', isPrimary: false }
    ],
    modifiers: [],
    youWillLearn: ['Faction contracts', 'Standing', 'Rival strongholds', 'Alternative strategies']
  },
  {
    id: 'v93_cash_crisis',
    title: 'Cash Crisis',
    description: 'You start with capital but carry real debt. Interest is ticking; contracts and careful asset allocation matter more than raw expansion.',
    category: 'expert', difficulty: 'Hard', complexity: 'Advanced',
    forcedSeed: 5150, startingMoney: 900, startingRegions: ['VIC'],
    startingLoans: [{ id: 'v93_cash_crisis_loan_1', amount: 500, interestRate: 0.25, termDays: 10 }, { id: 'v93_cash_crisis_loan_2', amount: 500, interestRate: 0.25, termDays: 12 }],
    badgeId: 'badge_v93_cash_crisis', unlockedByDefault: true, author: 'System',
    forcedSettings: { deterministicRngActive: true, aiDeterministic: true, aiDeterministicSeed: 5150, worldRngMode: 'deterministic', worldRngSeed: 5150, regionalContractsEnabled: true, scenarioEngineV73Enabled: true, v93RegionalOpening: 'balanced', v93ContentThemes: ['finance'], v93CrisisIntensity: 'normal', v93ContractAbundance: 'abundant', v93StartingPackage: 'standard' },
    objectives: [
      { id: 'cc_obj_1', label: 'Debt Free', description: 'Clear all debt', targetType: 'debt_cleared', targetValue: 1, isPrimary: true },
      { id: 'cc_obj_2', label: 'Solvent Growth', description: 'Reach $12,000 net worth', targetType: 'netWorth', targetValue: 12000, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Loans', 'Liquidity', 'Rapid contracts', 'Cash vs net worth']
  },
  {
    id: 'v93_regional_cold_war',
    title: 'Regional Cold War',
    description: 'Rival competition is intense and direct aggression is expensive. Diplomacy, stakeholders and timing decide the map.',
    category: 'challenge', difficulty: 'Hard', complexity: 'Advanced',
    forcedSeed: 1947, startingMoney: 1500, startingRegions: ['QLD'],
    badgeId: 'badge_v93_regional_cold_war', unlockedByDefault: true, author: 'System',
    forcedSettings: { deterministicRngActive: true, aiDeterministic: true, aiDeterministicSeed: 1947, worldRngMode: 'deterministic', worldRngSeed: 1947, regionalContractsEnabled: true, sabotageEnabled: false, scenarioEngineV73Enabled: true, v93RegionalOpening: 'balanced', v93ContentThemes: ['governance', 'finance'], v93CrisisIntensity: 'low', v93ContractAbundance: 'scarce', v93StartingPackage: 'regional_power' },
    objectives: [
      { id: 'rcw_obj_1', label: 'Map Control', description: 'Control 4 regions', targetType: 'regions', targetValue: 4, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Diplomacy', 'Regional control', 'Stakeholders', 'Rival pressure']
  },
  {
    id: 'v93_infrastructure_australia',
    title: 'Infrastructure Australia',
    description: 'A long match with high capital. Regional development is central: competing projects, faction stances and development paths shape every region.',
    category: 'experimental', difficulty: 'Medium', complexity: 'Expert',
    forcedSeed: 2032, startingMoney: 3000, startingRegions: ['ACT'],
    badgeId: 'badge_v93_infrastructure_australia', unlockedByDefault: true, author: 'System',
    forcedSettings: { deterministicRngActive: true, aiDeterministic: true, aiDeterministicSeed: 2032, worldRngMode: 'deterministic', worldRngSeed: 2032, totalDays: 45, regionalContractsEnabled: true, dynamicCrisisChainsEnabled: true, scenarioEngineV73Enabled: true, v93RegionalOpening: 'east_coast_growth', v93ContentThemes: ['governance', 'logistics', 'energy'], v93CrisisIntensity: 'normal', v93ContractAbundance: 'normal', v93RareEventFrequency: 'high', v93StartingPackage: 'development_base' },
    objectives: [
      { id: 'ia_obj_1', label: 'Nation Builder', description: 'Reach $40,000 net worth', targetType: 'netWorth', targetValue: 40000, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Infrastructure paths', 'Competing projects', 'Long-term investment', 'Factions']
  },
  {
    id: 'v93_export_economy',
    title: 'Export Economy',
    description: 'Ports, trade, resources and logistics. Export windows open and close — freight capacity is the bottleneck everyone fights over.',
    category: 'beginner', difficulty: 'Easy', complexity: 'Beginner',
    forcedSeed: 777, startingMoney: 2000, startingRegions: ['QLD'],
    badgeId: 'badge_v93_export_economy', unlockedByDefault: true, author: 'System',
    forcedSettings: { deterministicRngActive: true, aiDeterministic: true, aiDeterministicSeed: 777, worldRngMode: 'deterministic', worldRngSeed: 777, regionalContractsEnabled: true, scenarioEngineV73Enabled: true, v93RegionalOpening: 'resource_cycle', v93ContentThemes: ['trade', 'logistics'], v93CrisisIntensity: 'low', v93ContractAbundance: 'abundant', v93StartingPackage: 'standard' },
    objectives: [
      { id: 'ee_obj_1', label: 'Trading House', description: 'Accumulate $10,000 cash', targetType: 'money', targetValue: 10000, isPrimary: true }
    ],
    modifiers: [],
    youWillLearn: ['Contracts', 'Markets', 'Travel', 'Trade windows']
  },
  {
    id: 'v93_recovery',
    title: 'Recovery',
    description: 'Several regions start weakened. Infrastructure repair and stabilization matter; cheap stakes reward the patient.',
    category: 'challenge', difficulty: 'Medium', complexity: 'Intermediate',
    forcedSeed: 2011, startingMoney: 1800, startingRegions: ['NSW'],
    badgeId: 'badge_v93_recovery', unlockedByDefault: true, author: 'System',
    forcedSettings: { deterministicRngActive: true, aiDeterministic: true, aiDeterministicSeed: 2011, worldRngMode: 'deterministic', worldRngSeed: 2011, regionalContractsEnabled: true, dynamicCrisisChainsEnabled: true, scenarioEngineV73Enabled: true, v93RegionalOpening: 'recovery', v93ContentThemes: ['governance', 'logistics'], v93CrisisIntensity: 'normal', v93ContractAbundance: 'normal', v93StartingPackage: 'standard' },
    objectives: [
      { id: 'rec_obj_1', label: 'Rebuilder', description: 'Reach $18,000 net worth', targetType: 'netWorth', targetValue: 18000, isPrimary: true },
      { id: 'rec_obj_2', label: 'Stabilise the North', description: 'Control Queensland', targetType: 'specific_region_controlled', targetValue: 1, targetRegionId: 'QLD', isPrimary: false }
    ],
    modifiers: [],
    youWillLearn: ['Recovery', 'Crisis response', 'Opportunities', 'Stability']
  }
];

export const PRESET_CAMPAIGN_CHAPTERS: CampaignChapter[] = [
  {
    id: 'ch_1_outback_awakening',
    chapterNumber: 1,
    title: 'The Outback Awakening',
    subtitle: 'Red Center Discovery',
    description: 'Establish regional dominance in central hinterlands.',
    narrativeIntro: 'Mysterious mineral deposits are discovered in the Red Center. Rival mining conglomerates begin mobilization.',
    narrativeOutro: 'Your initial foothold in the outback is secure, but distant storm clouds brew over Western shipping lines.',
    scenarioConfig: PRESET_GAME_SCENARIOS[0],
    chapterObjectives: [
      { id: 'ch1_obj_1', description: 'Achieve $15,000 net worth', targetType: 'netWorth', targetValue: 15000, isMandatory: true, progress: 0, completed: false },
      { id: 'ch1_obj_2', description: 'Control 3 regions', targetType: 'regions', targetValue: 3, isMandatory: true, progress: 0, completed: false }
    ],
    storyDecisions: [
      {
        id: 'dec_ch1_pioneer',
        chapterId: 'ch_1_outback_awakening',
        title: 'The Pioneer Accord',
        prompt: 'Partner with local miners or Wall Street investors for regional expansion?',
        choices: [
          {
            id: 'c_local',
            label: 'Local Partnership',
            description: 'Partner with local mining co-ops (+Standing, +$2,000)',
            consequences: { moneyDelta: 2000, standingDelta: { NT: 15, SA: 15 }, setVariables: { pioneer_choice: 'local' } }
          },
          {
            id: 'c_wallst',
            label: 'Wall Street Backing',
            description: 'Secure Wall Street capital infusion (+$6,000, -Standing)',
            consequences: { moneyDelta: 6000, standingDelta: { NT: -10, SA: -10 }, setVariables: { pioneer_choice: 'wall_street' } }
          }
        ],
        resolved: false
      }
    ],
    unlockRequirements: {},
    rewardsOnCompletion: [
      { id: 'rew_ch1_cash', type: 'money', label: 'Outback Expedition Grant', description: '$5,000 completion reward', value: 5000 },
      { id: 'rew_ch1_unlock', type: 'unlock_chapter', label: 'Unlock Chapter 2', description: 'Unlocks The Resource Wars', value: 'ch_2_resource_wars' }
    ]
  },
  {
    id: 'ch_2_resource_wars',
    chapterNumber: 2,
    title: 'The Resource Wars',
    subtitle: 'Western Seaboard Industrialization',
    description: 'Build an industrial empire amidst trade embargoes.',
    narrativeIntro: 'Supply chain demands skyrocket across Western Australia. Rival AIs deploy aggressive trade embargoes and price gouging.',
    narrativeOutro: 'Industrial hegemony achieved, but political deadlock in Canberra threatens national stability.',
    scenarioConfig: PRESET_GAME_SCENARIOS[1],
    chapterObjectives: [
      { id: 'ch2_obj_1', description: 'Accumulate $50,000 cash', targetType: 'money', targetValue: 50000, isMandatory: true, progress: 0, completed: false },
      { id: 'ch2_obj_2', description: 'Control 5 regions', targetType: 'regions', targetValue: 5, isMandatory: true, progress: 0, completed: false }
    ],
    storyDecisions: [
      {
        id: 'dec_ch2_port',
        chapterId: 'ch_2_resource_wars',
        title: 'Port Infrastructure Contract',
        prompt: 'Invest heavily in shipping port automation or strengthen ties with regional labor unions?',
        choices: [
          {
            id: 'c_automation',
            label: 'Automated Shipping Hub',
            description: 'Automate port operations (-$5,000, +Public Stability)',
            consequences: { moneyDelta: -5000, stabilityDelta: 10, setVariables: { port_choice: 'automation' } }
          },
          {
            id: 'c_union',
            label: 'Union Partnership',
            description: 'Forge union wage contracts (+Standing in WA/QLD)',
            consequences: { moneyDelta: -2000, standingDelta: { WA: 20, QLD: 20 }, setVariables: { port_choice: 'union' } }
          }
        ],
        resolved: false
      },
      {
        id: 'dec_ch2_local_miners',
        chapterId: 'ch_2_resource_wars',
        title: 'The Co-ops Call In Their Favour',
        prompt: 'The local mining co-ops you backed in the outback want you to champion them in the Resource Wars.',
        trigger: { variableKey: 'pioneer_choice', variableValue: 'local' },
        choices: [
          { id: 'c_champion', label: 'Champion the co-ops', description: 'Costs capital now; standing across the west (+Standing WA/NT, −$1,000)', consequences: { moneyDelta: -1000, standingDelta: { WA: 10, NT: 10 }, setVariables: { miner_alliance: 'strong' } } },
          { id: 'c_distance', label: 'Keep your distance', description: 'Keep the cash; the co-ops cool on you (+$1,500, −Standing WA)', consequences: { moneyDelta: 1500, standingDelta: { WA: -5 }, setVariables: { miner_alliance: 'weak' } } }
        ],
        resolved: false
      },
      {
        id: 'dec_ch2_investor_terms',
        chapterId: 'ch_2_resource_wars',
        title: 'Your Investors Want Returns',
        prompt: 'The Wall Street backers from the outback expect a dividend before you expand further.',
        trigger: { variableKey: 'pioneer_choice', variableValue: 'wall_street' },
        choices: [
          { id: 'c_dividend', label: 'Pay the dividend', description: 'Keeps investors loyal; drains cash (−$3,000, +Stability)', consequences: { moneyDelta: -3000, stabilityDelta: 5, setVariables: { investor_trust: 'high' } } },
          { id: 'c_reinvest', label: 'Reinvest everything', description: 'Keep capital working; investors grow restless (−Stability)', consequences: { stabilityDelta: -5, setVariables: { investor_trust: 'low' } } }
        ],
        resolved: false
      }
    ],
    unlockRequirements: { previousChapterId: 'ch_1_outback_awakening' },
    rewardsOnCompletion: [
      { id: 'rew_ch2_cash', type: 'money', label: 'Industrial Dividend', description: '$10,000 completion reward', value: 10000 },
      { id: 'rew_ch2_unlock', type: 'unlock_chapter', label: 'Unlock Chapter 3', description: 'Unlocks The Diplomatic Standoff', value: 'ch_3_diplomatic_standoff' }
    ]
  },
  {
    id: 'ch_3_diplomatic_standoff',
    chapterNumber: 3,
    title: 'The Diplomatic Standoff',
    subtitle: 'Parliamentary Power Struggles',
    description: 'Gain federal parliamentary dominance.',
    narrativeIntro: 'Tensions peak in Canberra as states clash over water rights and taxation policy.',
    narrativeOutro: 'Federal consensus is forged, yet environmental disasters and cyber threat networks loom on the horizon.',
    scenarioConfig: PRESET_GAME_SCENARIOS[2],
    chapterObjectives: [
      { id: 'ch3_obj_1', description: 'Reach 80 standing in ACT/NSW', targetType: 'regionalStanding', targetValue: 80, isMandatory: true, progress: 0, completed: false },
      { id: 'ch3_obj_2', description: 'Pass 3 governance proposals', targetType: 'governance_proposals_passed', targetValue: 3, isMandatory: true, progress: 0, completed: false }
    ],
    storyDecisions: [
      {
        id: 'dec_ch3_lobby',
        chapterId: 'ch_3_diplomatic_standoff',
        title: 'Canberra Lobbying Strategy',
        prompt: 'Compromise on state tariffs or execute executive override?',
        choices: [
          {
            id: 'c_compromise',
            label: 'Interstate Tariff Compromise',
            description: 'Build bi-partisan consensus (+25 Standing all states, -$3,000)',
            consequences: { moneyDelta: -3000, standingDelta: { ACT: 25, NSW: 25, VIC: 25, QLD: 25 }, setVariables: { lobby_choice: 'compromise' } }
          },
          {
            id: 'c_override',
            label: 'Executive Override',
            description: 'Enforce federal tariffs by decree (+$8,000, -Stability)',
            consequences: { moneyDelta: 8000, stabilityDelta: -15, setVariables: { lobby_choice: 'override' } }
          }
        ],
        resolved: false
      },
      {
        id: 'dec_ch3_automation_protest',
        chapterId: 'ch_3_diplomatic_standoff',
        title: 'The Automation Protests',
        prompt: 'The port automation you funded has cost jobs. Protesters are outside Parliament.',
        trigger: { variableKey: 'port_choice', variableValue: 'automation' },
        choices: [
          { id: 'c_retrain', label: 'Fund retraining', description: 'Rebuilds trust; costs capital (−$2,000, +Stability)', consequences: { moneyDelta: -2000, stabilityDelta: 8, setVariables: { labour_trust: 'rebuilt', energy_path: 'industrial' } } },
          { id: 'c_hold_line', label: 'Hold the line', description: 'Protect margins; unrest grows (+$2,000, −Stability)', consequences: { moneyDelta: 2000, stabilityDelta: -10, setVariables: { labour_trust: 'broken', energy_path: 'industrial' } } }
        ],
        resolved: false
      },
      {
        id: 'dec_ch3_green_compact',
        chapterId: 'ch_3_diplomatic_standoff',
        title: 'A Green Jobs Compact',
        prompt: 'The unions you backed offer a compact: renewable jobs in exchange for your support.',
        trigger: { variableKey: 'port_choice', variableValue: 'union' },
        choices: [
          { id: 'c_green', label: 'Sign the green compact', description: 'Commits you to the energy transition (−$2,000, +Standing SA/TAS)', consequences: { moneyDelta: -2000, standingDelta: { SA: 15, TAS: 10 }, setVariables: { energy_path: 'green' } } },
          { id: 'c_industrial', label: 'Prioritise heavy industry', description: 'Faster returns; the transition waits (+$1,500)', consequences: { moneyDelta: 1500, setVariables: { energy_path: 'industrial' } } }
        ],
        resolved: false
      }
    ],
    unlockRequirements: { previousChapterId: 'ch_2_resource_wars' },
    rewardsOnCompletion: [
      { id: 'rew_ch3_cash', type: 'money', label: 'Federal Treasury Grant', description: '$15,000 completion reward', value: 15000 },
      { id: 'rew_ch3_unlock', type: 'unlock_chapter', label: 'Unlock Chapter 4', description: 'Unlocks The Great Crisis', value: 'ch_4_great_crisis' }
    ]
  },
  {
    id: 'ch_4_great_crisis',
    chapterNumber: 4,
    title: 'The Great Crisis',
    subtitle: 'Continental Gridlock & Drought',
    description: 'Resolve national crisis chains and maintain civil stability.',
    narrativeIntro: 'Unprecedented drought and cyber-attacks paralyze continental supply chains.',
    narrativeOutro: 'The crisis is averted through decisive crisis management. The final unification of the Commonwealth is within reach.',
    scenarioConfig: PRESET_GAME_SCENARIOS[6],
    chapterObjectives: [
      { id: 'ch4_obj_1', description: 'Resolve 2 national crisis chains', targetType: 'crisis_resolved', targetValue: 2, isMandatory: true, progress: 0, completed: false },
      { id: 'ch4_obj_2', description: 'Maintain public stability above 60', targetType: 'public_stability', targetValue: 60, isMandatory: true, progress: 0, completed: false }
    ],
    storyDecisions: [
      {
        id: 'dec_ch4_relief',
        chapterId: 'ch_4_great_crisis',
        title: 'Emergency Federal Relief Fund',
        prompt: 'Bail out state banks or fund national grid emergency repairs?',
        choices: [
          {
            id: 'c_banks',
            label: 'State Bank Bailout',
            description: 'Bail out financial institutions (-$10,000, +20 Stability)',
            consequences: { moneyDelta: -10000, stabilityDelta: 20, setVariables: { relief_choice: 'banks' } }
          },
          {
            id: 'c_grid',
            label: 'Grid Infrastructure Repair',
            description: 'Repair power & telecom grid (-$8,000, Crisis mitigation boost)',
            consequences: { moneyDelta: -8000, stabilityDelta: 15, setVariables: { relief_choice: 'grid' } }
          }
        ],
        resolved: false
      },
      {
        id: 'dec_ch4_green_dividend',
        chapterId: 'ch_4_great_crisis',
        title: 'The Renewable Grid Holds',
        prompt: 'Your green compact is paying off: the renewable grid is holding during the crisis. Expand it or bank the savings?',
        trigger: { variableKey: 'energy_path', variableValue: 'green' },
        choices: [
          { id: 'c_expand_grid', label: 'Expand the grid', description: 'Resilience for the south (−$4,000, +Stability, +Standing SA)', consequences: { moneyDelta: -4000, stabilityDelta: 10, standingDelta: { SA: 10 }, setVariables: { grid_legacy: 'expanded' } } },
          { id: 'c_bank_savings', label: 'Bank the savings', description: 'Cash for the crisis (+$3,000)', consequences: { moneyDelta: 3000, setVariables: { grid_legacy: 'banked' } } }
        ],
        resolved: false
      },
      {
        id: 'dec_ch4_industrial_backlash',
        chapterId: 'ch_4_great_crisis',
        title: 'Industrial Backlash',
        prompt: 'Heavy industry is straining power and water during the crisis. Offset the impact or push through?',
        trigger: { variableKey: 'energy_path', variableValue: 'industrial' },
        choices: [
          { id: 'c_offset', label: 'Fund offsets', description: 'Calms communities (−$3,000, +Stability)', consequences: { moneyDelta: -3000, stabilityDelta: 10, setVariables: { grid_legacy: 'offset' } } },
          { id: 'c_push', label: 'Push through', description: 'Keep production running (+$2,000, −Stability)', consequences: { moneyDelta: 2000, stabilityDelta: -10, setVariables: { grid_legacy: 'pushed' } } }
        ],
        resolved: false
      }
    ],
    unlockRequirements: { previousChapterId: 'ch_3_diplomatic_standoff' },
    rewardsOnCompletion: [
      { id: 'rew_ch4_cash', type: 'money', label: 'Sovereign Emergency Fund', description: '$25,000 completion reward', value: 25000 },
      { id: 'rew_ch4_unlock', type: 'unlock_chapter', label: 'Unlock Chapter 5', description: 'Unlocks Dawn of a New Federation', value: 'ch_5_dawn_of_new_federation' }
    ]
  },
  {
    id: 'ch_5_dawn_of_new_federation',
    chapterNumber: 5,
    title: 'Dawn of a New Federation',
    subtitle: 'Sovereign Unification',
    description: 'Unite Australia under a resilient national framework.',
    narrativeIntro: 'The ultimate test of political and economic leadership. Unite Australia under a resilient national framework.',
    narrativeOutro: 'A new era dawns for the Commonwealth of Australia. Victory is absolute.',
    scenarioConfig: PRESET_GAME_SCENARIOS[7],
    chapterObjectives: [
      { id: 'ch5_obj_1', description: 'Reach $150,000 net worth', targetType: 'netWorth', targetValue: 150000, isMandatory: true, progress: 0, completed: false },
      { id: 'ch5_obj_2', description: 'Control 7 Australian regions', targetType: 'regions', targetValue: 7, isMandatory: true, progress: 0, completed: false }
    ],
    storyDecisions: [
      {
        id: 'dec_ch5_treaty',
        chapterId: 'ch_5_dawn_of_new_federation',
        title: 'The New Federation Treaty',
        prompt: 'Centralized Federal Commonwealth vs Decentralized Sovereign States?',
        choices: [
          {
            id: 'c_centralized',
            label: 'Centralized Commonwealth',
            description: 'Unite all administrative powers (+30 Standing, +$20,000)',
            consequences: { moneyDelta: 20000, standingDelta: { NSW: 30, VIC: 30, QLD: 30, WA: 30 }, setVariables: { treaty_choice: 'centralized' } }
          },
          {
            id: 'c_decentralized',
            label: 'Decentralized Sovereign Accord',
            description: 'Grant maximum regional autonomy (+25 Regional Stability)',
            consequences: { stabilityDelta: 25, setVariables: { treaty_choice: 'decentralized' } }
          }
        ],
        resolved: false
      },
      {
        id: 'dec_ch5_grid_legacy',
        chapterId: 'ch_5_dawn_of_new_federation',
        title: 'The Grid Repairs Pay Off',
        prompt: 'The national grid you repaired during the Great Crisis is now the backbone of the new federation.',
        trigger: { variableKey: 'relief_choice', variableValue: 'grid' },
        choices: [
          { id: 'c_national_grid', label: 'Make it a national asset', description: 'Stability and standing everywhere (−$5,000, +Stability)', consequences: { moneyDelta: -5000, stabilityDelta: 15, setVariables: { federation_grid: 'national' } } },
          { id: 'c_privatise', label: 'Privatise it', description: 'A large one-off windfall (+$8,000, −Stability)', consequences: { moneyDelta: 8000, stabilityDelta: -10, setVariables: { federation_grid: 'private' } } }
        ],
        resolved: false
      }
    ],
    unlockRequirements: { previousChapterId: 'ch_4_great_crisis' },
    rewardsOnCompletion: [
      { id: 'rew_ch5_badge', type: 'item', label: 'Federation Victory Medal', description: 'Grand Campaign Victory Badge', value: 1 },
      { id: 'rew_ch5_cash', type: 'money', label: 'Commonwealth Sovereign Wealth Fund', description: '$50,000 final reward', value: 50000 }
    ]
  }
];

export const PRESET_CRISIS_CHAINS: CrisisChain[] = [
  {
    id: 'crisis_murray_darling_drought',
    title: 'The Great Murray-Darling Drought',
    description: 'Severe drought threatens agricultural production and interstate water supply.',
    category: 'environmental',
    status: 'inactive',
    currentStageIndex: 0,
    activeStageId: null,
    cooldownTurns: 10,
    affectedRegions: ['VIC', 'NSW', 'SA'],
    triggerConditions: [{ minDay: 3, randomChancePerTurn: 0.15 }],
    stages: [
      {
        id: 'drought_stg_1',
        stageNumber: 1,
        title: 'Water Scarcity Warning',
        description: 'Agricultural costs surge as water reserves plummet.',
        durationTurns: 5,
        remainingTurns: 5,
        stageEffects: [{ id: 'fx_drought_1', description: 'Agricultural prices +50%', targetDomain: 'economy', modifierKey: 'priceMultiplier', value: 1.5, affectedRegions: ['VIC', 'NSW', 'SA'] }],
        choices: [
          {
            id: 'choice_desal',
            label: 'Fund Reservoir Desalination',
            description: 'Deploy emergency desalination units ($5,000, 80% success)',
            costMoney: 5000,
            costActions: 1,
            stabilityDelta: 15,
            successProbability: 0.80,
            successConsequences: { stabilityGain: 15, resolvedStage: true },
            failureConsequences: { stabilityLoss: 10, escalateCrisis: true }
          },
          {
            id: 'choice_ration',
            label: 'Implement Water Rationing',
            description: 'Enforce strict urban & rural rationing (Free, 50% success)',
            costMoney: 0,
            costActions: 1,
            stabilityDelta: 5,
            successProbability: 0.50,
            successConsequences: { stabilityGain: 5, resolvedStage: true },
            failureConsequences: { stabilityLoss: 15, escalateCrisis: true }
          }
        ],
        nextStageOnSuccess: undefined,
        nextStageOnFailure: 'drought_stg_2'
      },
      {
        id: 'drought_stg_2',
        stageNumber: 2,
        title: 'Basin Reservoir Collapse',
        description: 'Basin reservoirs dry completely. Trade in southern states halts.',
        durationTurns: 5,
        remainingTurns: 5,
        stageEffects: [{ id: 'fx_drought_2', description: 'Trade costs doubled', targetDomain: 'trade', modifierKey: 'tradeCostMultiplier', value: 2.0, affectedRegions: ['VIC', 'NSW', 'SA'] }],
        choices: [
          {
            id: 'choice_pipeline',
            label: 'Emergency Interstate Pipeline',
            description: 'Construct fast-track water pipeline ($12,000, 85% success)',
            costMoney: 12000,
            costActions: 2,
            stabilityDelta: 25,
            successProbability: 0.85,
            successConsequences: { stabilityGain: 25, resolvedStage: true },
            failureConsequences: { stabilityLoss: 20, escalateCrisis: true }
          },
          {
            id: 'choice_drought_dec',
            label: 'State Drought Declaration',
            description: 'Declare regional emergency ($2,000, 40% success)',
            costMoney: 2000,
            costActions: 1,
            stabilityDelta: 10,
            successProbability: 0.40,
            successConsequences: { stabilityGain: 10, resolvedStage: true },
            failureConsequences: { stabilityLoss: 25, escalateCrisis: true }
          }
        ],
        nextStageOnSuccess: undefined,
        nextStageOnFailure: 'drought_stg_3'
      },
      {
        id: 'drought_stg_3',
        stageNumber: 3,
        title: 'Continental Agricultural Crisis',
        description: 'Food prices triple and widespread unrest grips regional centers.',
        durationTurns: 5,
        remainingTurns: 5,
        stageEffects: [{ id: 'fx_drought_3', description: 'National stability -10/turn', targetDomain: 'stability', modifierKey: 'stabilityDeltaPerTurn', value: -10 }],
        choices: [
          {
            id: 'choice_fed_relief',
            label: 'Federal Emergency Relief Package',
            description: 'Comprehensive agricultural bailout ($25,000, 95% success)',
            costMoney: 25000,
            costActions: 2,
            stabilityDelta: 40,
            successProbability: 0.95,
            successConsequences: { stabilityGain: 40, resolvedStage: true },
            failureConsequences: { stabilityLoss: 30 }
          },
          {
            id: 'choice_abandon_irr',
            label: 'Abandon Rural Irrigation',
            description: 'Shut down inland irrigation completely (Free, 20% success)',
            costMoney: 0,
            costActions: 1,
            stabilityDelta: 5,
            successProbability: 0.20,
            successConsequences: { stabilityGain: 5, resolvedStage: true },
            failureConsequences: { stabilityLoss: 50 }
          }
        ]
      }
    ]
  },
  {
    id: 'crisis_supply_chain_collapse',
    title: 'The Continental Supply Chain Collapse',
    description: 'Major port bottlenecks and freight shutdowns paralyze commercial logistics.',
    category: 'infrastructure',
    status: 'inactive',
    currentStageIndex: 0,
    activeStageId: null,
    cooldownTurns: 12,
    affectedRegions: ['WA', 'QLD', 'NSW', 'VIC'],
    triggerConditions: [{ minDay: 5, randomChancePerTurn: 0.12 }],
    stages: [
      {
        id: 'supply_stg_1',
        stageNumber: 1,
        title: 'Port Freight Bottleneck',
        description: 'Shipping ports lock up with container backlog.',
        durationTurns: 4,
        remainingTurns: 4,
        stageEffects: [{ id: 'fx_supply_1', description: 'Travel cost +50%', targetDomain: 'travel', modifierKey: 'travelCostMultiplier', value: 1.5 }],
        choices: [
          {
            id: 'choice_subsidize_docks',
            label: 'Subsidize Dockworkers Union',
            description: 'Fund overtime shifts ($4,000, 75% success)',
            costMoney: 4000,
            costActions: 1,
            stabilityDelta: 10,
            successProbability: 0.75,
            successConsequences: { stabilityGain: 10, resolvedStage: true },
            failureConsequences: { stabilityLoss: 10, escalateCrisis: true }
          },
          {
            id: 'choice_air_freight',
            label: 'Reroute Cargo via Air Freight',
            description: 'Deploy emergency air cargo ($8,000, 90% success)',
            costMoney: 8000,
            costActions: 1,
            stabilityDelta: 20,
            successProbability: 0.90,
            successConsequences: { stabilityGain: 20, resolvedStage: true },
            failureConsequences: { stabilityLoss: 5, escalateCrisis: true }
          }
        ],
        nextStageOnFailure: 'supply_stg_2'
      },
      {
        id: 'supply_stg_2',
        stageNumber: 2,
        title: 'Rail & Highway Gridlock',
        description: 'Freight trains and trucking corridors freeze across the continent.',
        durationTurns: 4,
        remainingTurns: 4,
        stageEffects: [{ id: 'fx_supply_2', description: 'Sabotage cost +80%', targetDomain: 'sabotage', modifierKey: 'sabotageCostMultiplier', value: 1.8 }],
        choices: [
          {
            id: 'choice_transport_reserve',
            label: 'Deploy National Transport Reserve',
            description: 'Mobilize military transport trucks ($10,000, 80% success)',
            costMoney: 10000,
            costActions: 2,
            stabilityDelta: 25,
            successProbability: 0.80,
            successConsequences: { stabilityGain: 25, resolvedStage: true },
            failureConsequences: { stabilityLoss: 15, escalateCrisis: true }
          },
          {
            id: 'choice_priority_tariffs',
            label: 'Impose Freight Priority Tariffs',
            description: 'Prioritize essential goods ($3,000, 60% success)',
            costMoney: 3000,
            costActions: 1,
            stabilityDelta: 10,
            successProbability: 0.60,
            successConsequences: { stabilityGain: 10, resolvedStage: true },
            failureConsequences: { stabilityLoss: 20, escalateCrisis: true }
          }
        ],
        nextStageOnFailure: 'supply_stg_3'
      },
      {
        id: 'supply_stg_3',
        stageNumber: 3,
        title: 'Total Logistics Freeze',
        description: 'All national trade corridors shut down indefinitely.',
        durationTurns: 4,
        remainingTurns: 4,
        stageEffects: [{ id: 'fx_supply_3', description: 'Market prices x2.5', targetDomain: 'economy', modifierKey: 'priceMultiplier', value: 2.5 }],
        choices: [
          {
            id: 'choice_sovereign_bailout',
            label: 'Sovereign Supply Chain Bailout',
            description: 'Full sovereign bailout of national freight infrastructure ($20,000, 90% success)',
            costMoney: 20000,
            costActions: 2,
            stabilityDelta: 35,
            successProbability: 0.90,
            successConsequences: { stabilityGain: 35, resolvedStage: true },
            failureConsequences: { stabilityLoss: 25 }
          }
        ]
      }
    ]
  },
  {
    id: 'crisis_cyber_grid_blackout',
    title: 'The Cyber-Grid Blackout',
    description: 'Coordinated cyber-attacks hit power stations and telecommunication backbones.',
    category: 'technological',
    status: 'inactive',
    currentStageIndex: 0,
    activeStageId: null,
    cooldownTurns: 15,
    affectedRegions: ['NSW', 'VIC', 'ACT'],
    triggerConditions: [{ minDay: 7, randomChancePerTurn: 0.10 }],
    stages: [
      {
        id: 'cyber_stg_1',
        stageNumber: 1,
        title: 'Telecom Anomaly',
        description: 'Intermittent network failures disrupt banking transactions.',
        durationTurns: 3,
        remainingTurns: 3,
        stageEffects: [{ id: 'fx_cyber_1', description: 'Transaction fee +30%', targetDomain: 'governance', modifierKey: 'transactionFeeMultiplier', value: 1.3 }],
        choices: [
          {
            id: 'choice_cyber_taskforce',
            label: 'Deploy Cybersecurity Taskforce',
            description: 'Contract elite defense cyber team ($3,500, 85% success)',
            costMoney: 3500,
            costActions: 1,
            stabilityDelta: 15,
            successProbability: 0.85,
            successConsequences: { stabilityGain: 15, resolvedStage: true },
            failureConsequences: { stabilityLoss: 10, escalateCrisis: true }
          },
          {
            id: 'choice_isolate_subnets',
            label: 'Isolate Financial Subnets',
            description: 'Sever public internet access to financial nodes ($2,000, 60% success)',
            costMoney: 2000,
            costActions: 1,
            stabilityDelta: 10,
            successProbability: 0.60,
            successConsequences: { stabilityGain: 10, resolvedStage: true },
            failureConsequences: { stabilityLoss: 15, escalateCrisis: true }
          }
        ],
        nextStageOnFailure: 'cyber_stg_2'
      },
      {
        id: 'cyber_stg_2',
        stageNumber: 2,
        title: 'Power Grid Cyber-Attack',
        description: 'Major power blackouts strike Eastern cities.',
        durationTurns: 3,
        remainingTurns: 3,
        stageEffects: [{ id: 'fx_cyber_2', description: 'Investment lockout active', targetDomain: 'economy', modifierKey: 'investmentLockout', value: 1 }],
        choices: [
          {
            id: 'choice_grid_reset',
            label: 'Emergency Grid Reset',
            description: 'Reboot power stations with analog backups ($9,000, 75% success)',
            costMoney: 9000,
            costActions: 2,
            stabilityDelta: 25,
            successProbability: 0.75,
            successConsequences: { stabilityGain: 25, resolvedStage: true },
            failureConsequences: { stabilityLoss: 20, escalateCrisis: true }
          },
          {
            id: 'choice_manual_override',
            label: 'Manual Substation Override',
            description: 'Dispatch engineers for manual substation overrides ($4,000, 70% success)',
            costMoney: 4000,
            costActions: 2,
            stabilityDelta: 20,
            successProbability: 0.70,
            successConsequences: { stabilityGain: 20, resolvedStage: true },
            failureConsequences: { stabilityLoss: 25, escalateCrisis: true }
          }
        ],
        nextStageOnFailure: 'cyber_stg_3'
      },
      {
        id: 'cyber_stg_3',
        stageNumber: 3,
        title: 'Financial Ransomware Emergency',
        description: 'Central bank clearance systems held hostage by foreign hacker collective.',
        durationTurns: 3,
        remainingTurns: 3,
        stageEffects: [{ id: 'fx_cyber_3', description: 'Stability -15/turn', targetDomain: 'stability', modifierKey: 'stabilityDeltaPerTurn', value: -15 }],
        choices: [
          {
            id: 'choice_pay_ransom',
            label: 'Pay Ransom via Federal Treasury',
            description: 'Pay ransom to restore financial systems ($18,000, 95% success)',
            costMoney: 18000,
            costActions: 1,
            stabilityDelta: 30,
            successProbability: 0.95,
            successConsequences: { stabilityGain: 30, resolvedStage: true },
            failureConsequences: { stabilityLoss: 30 }
          },
          {
            id: 'choice_counter_hack',
            label: 'Counter-Hack Network Operation',
            description: 'Launch aggressive offensive cyber operation ($12,000, 50% success)',
            costMoney: 12000,
            costActions: 2,
            stabilityDelta: 50,
            successProbability: 0.50,
            successConsequences: { stabilityGain: 50, resolvedStage: true },
            failureConsequences: { stabilityLoss: 40 }
          }
        ]
      }
    ]
  },
  {
    id: 'crisis_housing_banking_contagion',
    title: 'The Housing & Banking Contagion',
    description: 'Skyrocketing defaults and credit downgrades trigger systemic financial instability.',
    category: 'political',
    status: 'inactive',
    currentStageIndex: 0,
    activeStageId: null,
    cooldownTurns: 20,
    affectedRegions: ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'],
    triggerConditions: [{ minDay: 10, randomChancePerTurn: 0.08 }],
    stages: [
      {
        id: 'bank_stg_1',
        stageNumber: 1,
        title: 'Credit Rating Downgrade',
        description: 'Major Australian bank credit ratings drop. Interest rates climb.',
        durationTurns: 4,
        remainingTurns: 4,
        stageEffects: [{ id: 'fx_bank_1', description: 'Interest rate +3%', targetDomain: 'economy', modifierKey: 'interestRateIncrease', value: 0.03 }],
        choices: [
          {
            id: 'choice_inject_liquidity',
            label: 'Inject Liquidity into State Banks',
            description: 'Fund central bank liquidity buffer ($6,000, 80% success)',
            costMoney: 6000,
            costActions: 1,
            stabilityDelta: 15,
            successProbability: 0.80,
            successConsequences: { stabilityGain: 15, resolvedStage: true },
            failureConsequences: { stabilityLoss: 10, escalateCrisis: true }
          },
          {
            id: 'choice_govt_guarantee',
            label: 'Issue Government Guarantees',
            description: 'Guarantee retail bank deposits ($2,000, 65% success)',
            costMoney: 2000,
            costActions: 1,
            stabilityDelta: 10,
            successProbability: 0.65,
            successConsequences: { stabilityGain: 10, resolvedStage: true },
            failureConsequences: { stabilityLoss: 15, escalateCrisis: true }
          }
        ],
        nextStageOnFailure: 'bank_stg_2'
      },
      {
        id: 'bank_stg_2',
        stageNumber: 2,
        title: 'Mortgage Default Cascade',
        description: 'Property values plummet causing widespread defaults.',
        durationTurns: 4,
        remainingTurns: 4,
        stageEffects: [{ id: 'fx_bank_2', description: 'Net worth -20%', targetDomain: 'economy', modifierKey: 'netWorthMultiplier', value: 0.80 }],
        choices: [
          {
            id: 'choice_debt_relief',
            label: 'Homeowner Debt Relief Scheme',
            description: 'Provide mortgage relief funds ($14,000, 85% success)',
            costMoney: 14000,
            costActions: 2,
            stabilityDelta: 30,
            successProbability: 0.85,
            successConsequences: { stabilityGain: 30, resolvedStage: true },
            failureConsequences: { stabilityLoss: 20, escalateCrisis: true }
          },
          {
            id: 'choice_enforce_foreclosure',
            label: 'Enforce Foreclosures',
            description: 'Allow commercial banks to foreclose (Free, 40% success)',
            costMoney: 0,
            costActions: 1,
            stabilityDelta: 5,
            successProbability: 0.40,
            successConsequences: { stabilityGain: 5, resolvedStage: true },
            failureConsequences: { stabilityLoss: 30, escalateCrisis: true }
          }
        ],
        nextStageOnFailure: 'bank_stg_3'
      },
      {
        id: 'bank_stg_3',
        stageNumber: 3,
        title: 'Sovereign Financial Meltdown',
        description: 'Risk of total banking systemic collapse.',
        durationTurns: 4,
        remainingTurns: 4,
        stageEffects: [{ id: 'fx_bank_3', description: 'Stability -20/turn', targetDomain: 'stability', modifierKey: 'stabilityDeltaPerTurn', value: -20 }],
        choices: [
          {
            id: 'choice_rba_emergency',
            label: 'Reserve Bank Emergency Purchase',
            description: 'Reserve bank buys non-performing assets ($30,000, 95% success)',
            costMoney: 30000,
            costActions: 2,
            stabilityDelta: 50,
            successProbability: 0.95,
            successConsequences: { stabilityGain: 50, resolvedStage: true },
            failureConsequences: { stabilityLoss: 40 }
          }
        ]
      }
    ]
  }
];

export const GRAND_TOUR_FINAL_CHALLENGE = { name: 'National Champion', difficulty: 4, reward: 4, type: 'finale' };

export const ALL_CHALLENGE_DIFFICULTIES: Record<string, number> = (() => {
  const map: Record<string, number> = {};
  Object.values(REGIONS).forEach((region: any) => {
    (region.challenges || []).forEach((c: any) => {
      if (c && c.name && typeof c.difficulty === 'number') {
        map[c.name] = c.difficulty;
      }
    });
  });
  if (GRAND_TOUR_FINAL_CHALLENGE?.name && typeof GRAND_TOUR_FINAL_CHALLENGE.difficulty === 'number') {
    map[GRAND_TOUR_FINAL_CHALLENGE.name] = GRAND_TOUR_FINAL_CHALLENGE.difficulty;
  }
  return map;
})();

export const WIN_METRIC_PROFILES: Record<WinMetric, WinMetricProfile> = {
  money: {
    id: 'money',
    goalKind: 'money',
    preferredRole: 'earner',
    favouredActions: ['sell', 'challenge', 'craft', 'cashout_region'],
    endgameBonusActions: ['sell', 'cashout_region', 'challenge'],
    focusDomain: 'economy',
    roleDistribution: { earner: 0.5, crafter: 0.2, support: 0.1, controller: 0.1, explorer: 0.1, saboteur: 0.0, recovery: 0.0 },
    favouredDirectives: ['fund_request', 'request_help', 'market_buy'],
    treasuryAdvancesMetric: true,
    standingImportance: 0.8,
    phaseEmphasis: { early: 1.0, mid: 1.2, late: 1.5 },
    riskPosture: { varianceAppetite: 0.8, lossAversion: 1.3 },
    label: 'Most Money',
    shortLabel: 'Money',
    icon: '💰',
    description: 'Money mode: the most cash wins, after the loans still owed are taken off.',
    formatValue: (val) => `$${Math.round(val).toLocaleString('en-AU')}`,
    formatCoachValue: (val) => `$${Math.round(val).toLocaleString('en-AU')}`,
    getDisplayLabel: (opts) => `${opts?.sideLabel ? opts.sideLabel + ' ' : ''}${opts?.isTeam ? 'Cash' : 'Money'}`,
    getGoalText: (teamMode) => teamMode ? 'Goal: Finish with the most team cash' : 'Goal: Finish with the most money',
    getValue: ({ side, teamMode, player, aiPlayer, computeTeamMoney, vaultExclusionActive, treasuryInclusionActive, getTeamActors, teamsById }) => {
      if (teamMode) {
        const teamId = side === 'player' ? 'team_player' : 'team_opponent';
        const protectedDeduction = vaultExclusionActive ? getTeamActors(teamId).reduce((sum, a) => sum + (a.protectedCash || 0), 0) : 0;
        const treasuryInclusion = treasuryInclusionActive ? (teamsById[teamId]?.treasury?.balance || 0) : 0;
        // V9.1: borrowed cash is not a cash lead — outstanding loans are netted out (otherwise three
        // emergency loans on the final day added $1,500 of "cash" for 0 AP with no interest ever charged).
        const teamDebt = getTeamActors(teamId).reduce((sum, a) => sum + calculateActorOutstandingDebt(a), 0);
        return Math.max(0, computeTeamMoney(teamId) - protectedDeduction + treasuryInclusion - teamDebt);
      }
      const soloActor = side === 'player' ? player : aiPlayer;
      const soloProtectedDeduction = vaultExclusionActive ? ((soloActor as ActorState)?.protectedCash || 0) : 0;
      return Math.max(0, (soloActor?.money || 0) - soloProtectedDeduction - calculateActorOutstandingDebt(soloActor));
    },
    lowCashThreshold: 650,
    aiActionScoreBaseline: 80,
    aiActionPriority: 3,
    weights: {
      economyDomain: 1.25,
      regionControlDomain: 0.85,
      investmentsDomain: 1.0,
      craftingScoreMultiplier: 1.1,
      craftingAssetBonus: false,
      survivalCashBonus: 1.35,
      spendingFocusName: 'cash focus'
    },
    opponentThreatWeights: {
      moneyThreatWeight: 1.4,
      regionThreatWeight: 0.8,
      challengeThreatWeight: 0.7,
      netWorthThreatWeight: 1.1
    },
    negotiation: {
      acceptThreshold: 0.8,
      needsRegionAcceptBonus: 0.0,
      maxPendingProposals: 1,
      baseCashMultiplier: 0.35,
      tradeCancelRatio: 1.25
    },
    describeBehavior: (decisionType) => {
      if (['sell', 'challenge', 'cashout_region'].includes(String(decisionType || ''))) {
        return 'Immediate cash conversion improved this action.';
      }
      return 'Short-horizon cash gain and liquidity shaped this decision.';
    },
    getCoachRecommendation: (delta, context) => {
      if (!context) {
        return delta >= 0
          ? 'Protect your cash lead by selling high-value resources and avoiding risky wagers.'
          : 'Sell high-value resources, complete medium challenges, and avoid unnecessary travel.';
      }
      const { playerMoney, opponentMoney, playerNetWorth, opponentNetWorth, playerRegions, opponentRegions, selectedMode } = context;
      const modeName = selectedMode ? ` in ${selectedMode}` : '';
      if (delta >= 0) {
        let text = `Protect your cash lead ($${Math.round(playerMoney).toLocaleString('en-AU')} vs $${Math.round(opponentMoney).toLocaleString('en-AU')}${modeName}).`;
        if (playerNetWorth > playerMoney * 1.25) {
          text += ` Liquidate excess assets (Net Worth: $${Math.round(playerNetWorth).toLocaleString('en-AU')}) into cash.`;
        } else if (opponentRegions > playerRegions) {
          text += ` Watch opponent territory (${opponentRegions} vs ${playerRegions} regions) to protect income.`;
        } else {
          text += ' Avoid risky wagers and maintain liquidity.';
        }
        return text;
      } else {
        const gap = Math.round(Math.abs(playerMoney - opponentMoney)).toLocaleString('en-AU');
        let text = `Close the $${gap} cash gap ($${Math.round(playerMoney).toLocaleString('en-AU')} vs $${Math.round(opponentMoney).toLocaleString('en-AU')}${modeName}).`;
        if (playerNetWorth > opponentNetWorth) {
          text += ` Convert your net worth lead ($${Math.round(playerNetWorth).toLocaleString('en-AU')} vs $${Math.round(opponentNetWorth).toLocaleString('en-AU')}) into cash.`;
        } else if (playerRegions < opponentRegions) {
          text += ` Expand region control (${playerRegions} vs ${opponentRegions} regions) for cash flow.`;
        } else {
          text += ' Sell high-value resources and avoid unnecessary travel.';
        }
        return text;
      }
    }
  },

  netWorth: {
    id: 'netWorth',
    goalKind: 'net_worth',
    preferredRole: 'crafter',
    favouredActions: ['craft', 'invest', 'buy_equipment', 'challenge'],
    endgameBonusActions: ['craft', 'invest', 'buy_equipment'],
    focusDomain: 'investments',
    roleDistribution: { crafter: 0.4, earner: 0.3, explorer: 0.15, support: 0.1, controller: 0.05, saboteur: 0.0, recovery: 0.0 },
    favouredDirectives: ['combo_setup', 'resource_pool', 'fund_request'],
    treasuryAdvancesMetric: true,
    standingImportance: 1.0,
    phaseEmphasis: { early: 1.2, mid: 1.3, late: 1.1 },
    riskPosture: { varianceAppetite: 1.1, lossAversion: 1.0 },
    label: 'Highest Net Worth',
    shortLabel: 'Net Worth',
    icon: '💎',
    description: 'Net worth mode: winner is based on total net worth including cash, inventory value, investments, and equipment.',
    formatValue: (val) => `$${Math.round(val).toLocaleString('en-AU')}`,
    formatCoachValue: (val) => `$${Math.round(val).toLocaleString('en-AU')}`,
    getDisplayLabel: (opts) => `${opts?.sideLabel ? opts.sideLabel + ' ' : ''}Net Worth`,
    getGoalText: (teamMode) => teamMode ? 'Goal: Finish with the highest team net worth' : 'Goal: Finish with the highest net worth',
    getValue: ({ side, teamMode, player, aiPlayer, computeTeamNetWorth, computeNetWorth, vaultExclusionActive, treasuryInclusionActive, getTeamActors, teamsById }) => {
      if (teamMode) {
        const teamId = side === 'player' ? 'team_player' : 'team_opponent';
        const protectedDeduction = vaultExclusionActive ? getTeamActors(teamId).reduce((sum, a) => sum + (a.protectedCash || 0), 0) : 0;
        const treasuryInclusion = treasuryInclusionActive ? (teamsById[teamId]?.treasury?.balance || 0) : 0;
        return Math.max(0, computeTeamNetWorth(teamId) - protectedDeduction + treasuryInclusion);
      }
      const soloActor = side === 'player' ? player : aiPlayer;
      const soloProtectedDeduction = vaultExclusionActive ? ((soloActor as ActorState)?.protectedCash || 0) : 0;
      return Math.max(0, computeNetWorth(soloActor) - soloProtectedDeduction);
    },
    lowCashThreshold: 725,
    aiActionScoreBaseline: 120,
    aiActionPriority: 4,
    weights: {
      economyDomain: 1.12,
      regionControlDomain: 0.85,
      investmentsDomain: 1.35,
      craftingScoreMultiplier: 1.24,
      craftingAssetBonus: true,
      survivalCashBonus: 1.35,
      spendingFocusName: 'net worth focus'
    },
    opponentThreatWeights: {
      moneyThreatWeight: 1.0,
      regionThreatWeight: 0.8,
      challengeThreatWeight: 0.7,
      netWorthThreatWeight: 1.5
    },
    negotiation: {
      acceptThreshold: 0.68,
      needsRegionAcceptBonus: 0.0,
      maxPendingProposals: 2,
      baseCashMultiplier: 0.45,
      tradeCancelRatio: 1.45
    },
    describeBehavior: (decisionType) => {
      if (['invest', 'craft', 'buy_market', 'buy_equipment'].includes(String(decisionType || ''))) {
        return 'Asset growth and value retention raised this action.';
      }
      return 'Total net worth growth and value preservation shaped this decision.';
    },
    getCoachRecommendation: (delta, context) => {
      if (!context) {
        return delta >= 0
          ? 'Protect net worth with profitable crafts, selective investments, and fewer low-value travel moves.'
          : 'Build net worth through high-margin crafts, investments, and resource sales above base price.';
      }
      const { playerMoney, opponentMoney, playerNetWorth, opponentNetWorth, playerRegions, opponentRegions, selectedMode } = context;
      const modeName = selectedMode ? ` [${selectedMode}]` : '';
      if (delta >= 0) {
        let text = `Protect your net worth lead ($${Math.round(playerNetWorth).toLocaleString('en-AU')} vs $${Math.round(opponentNetWorth).toLocaleString('en-AU')}${modeName}).`;
        if (playerMoney > playerNetWorth * 0.3) {
          text += ` Reinvest liquid cash ($${Math.round(playerMoney).toLocaleString('en-AU')} vs $${Math.round(opponentMoney).toLocaleString('en-AU')}) into high-margin assets.`;
        } else if (playerRegions < opponentRegions) {
          text += ` Expand region control (${playerRegions} vs ${opponentRegions} regions) to secure territory value.`;
        } else {
          text += ' Focus on profitable crafts and value-preserving investments.';
        }
        return text;
      } else {
        let text = `Build net worth ($${Math.round(playerNetWorth).toLocaleString('en-AU')} vs $${Math.round(opponentNetWorth).toLocaleString('en-AU')}${modeName}).`;
        if (playerMoney < 400 && playerMoney < opponentMoney) {
          text += ` Boost liquidity ($${Math.round(playerMoney).toLocaleString('en-AU')} vs $${Math.round(opponentMoney).toLocaleString('en-AU')}) to fund asset crafting.`;
        } else if (opponentRegions > playerRegions) {
          text += ` Contest opponent regions (${playerRegions} vs ${opponentRegions} regions) for asset growth.`;
        } else {
          text += ' Target high-margin crafting recipes and assets above base price.';
        }
        return text;
      }
    }
  },

  regions: {
    id: 'regions',
    goalKind: 'regions',
    preferredRole: 'controller',
    favouredActions: ['region_deposit', 'travel', 'cashout_region', 'sabotage'],
    endgameBonusActions: ['region_deposit', 'travel', 'cashout_region'],
    focusDomain: 'region_control',
    roleDistribution: { controller: 0.55, explorer: 0.2, earner: 0.15, support: 0.1, crafter: 0.0, saboteur: 0.0, recovery: 0.0 },
    favouredDirectives: ['reserve_region', 'request_cover', 'focus_target'],
    treasuryAdvancesMetric: false,
    standingImportance: 1.5,
    phaseEmphasis: { early: 0.9, mid: 1.2, late: 1.6 },
    riskPosture: { varianceAppetite: 1.4, lossAversion: 0.7 },
    label: 'Most Controlled Regions',
    shortLabel: 'Regions',
    icon: '🗺️',
    description: `Region mode: winner is based on controlled regions. Majority target is ${REGION_CONTROL_MAJORITY}/${TOTAL_REGION_COUNT}.`,
    formatValue: (val) => `${Math.round(val).toLocaleString('en-AU')}`,
    formatCoachValue: (val) => `${val} regions`,
    getDisplayLabel: (opts) => `${opts?.sideLabel ? opts.sideLabel + ' ' : ''}Regions`,
    getGoalText: () => `Goal: Control majority (${REGION_CONTROL_MAJORITY}/${TOTAL_REGION_COUNT})`,
    getValue: ({ side, playerControlledRegions, aiControlledRegions }) => {
      return side === 'player' ? playerControlledRegions : aiControlledRegions;
    },
    lowCashThreshold: 900,
    aiActionScoreBaseline: 220,
    aiActionPriority: 5,
    weights: {
      economyDomain: 1.0,
      regionControlDomain: 1.45,
      investmentsDomain: 1.0,
      craftingScoreMultiplier: 0.92,
      craftingAssetBonus: false,
      survivalCashBonus: 1.35,
      spendingFocusName: 'region control focus'
    },
    opponentThreatWeights: {
      moneyThreatWeight: 0.8,
      regionThreatWeight: 1.6,
      challengeThreatWeight: 0.6,
      netWorthThreatWeight: 0.9
    },
    negotiation: {
      acceptThreshold: 0.55,
      needsRegionAcceptBonus: 0.08,
      maxPendingProposals: 2,
      baseCashMultiplier: 0.55,
      tradeCancelRatio: 2.0
    },
    describeBehavior: (decisionType) => {
      if (decisionType === 'region_deposit' || decisionType === 'travel' || decisionType === 'cashout_region') {
        return 'Region majority pressure changed this ranking.';
      }
      return 'Region control, denial, and defense are weighted more heavily.';
    },
    getCoachRecommendation: (delta, context) => {
      if (!context) {
        return delta >= 0
          ? 'Protect controlled regions, reinforce close deposits, and avoid cashing out key positions.'
          : 'Focus on adjacent region control, defend your strongest region, and block the leader.';
      }
      const { playerMoney, opponentMoney, playerNetWorth, opponentNetWorth, playerRegions, opponentRegions, selectedMode } = context;
      const modeName = selectedMode ? ` (${selectedMode})` : '';
      if (delta >= 0) {
        let text = `Protect controlled regions (${playerRegions} vs ${opponentRegions} regions${modeName}).`;
        if (playerMoney < 500) {
          text += ` Build cash reserves ($${Math.round(playerMoney).toLocaleString('en-AU')} vs $${Math.round(opponentMoney).toLocaleString('en-AU')}) to defend deposits.`;
        } else if (playerNetWorth > opponentNetWorth) {
          text += ` Leverage your net worth ($${Math.round(playerNetWorth).toLocaleString('en-AU')} vs $${Math.round(opponentNetWorth).toLocaleString('en-AU')}) to lock in territory.`;
        } else {
          text += ' Reinforce close deposits and avoid cashing out key positions.';
        }
        return text;
      } else {
        let text = `Focus on region control (${playerRegions} vs ${opponentRegions} regions${modeName}).`;
        if (playerMoney < opponentMoney) {
          text += ` Raise cash ($${Math.round(playerMoney).toLocaleString('en-AU')} vs $${Math.round(opponentMoney).toLocaleString('en-AU')}) for travel and region claims.`;
        } else if (playerNetWorth < opponentNetWorth) {
          text += ` Improve net worth ($${Math.round(playerNetWorth).toLocaleString('en-AU')} vs $${Math.round(opponentNetWorth).toLocaleString('en-AU')}) to support expansion.`;
        } else {
          text += ' Defend your strongest region and block rival expansion.';
        }
        return text;
      }
    }
  },

  challenges: {
    id: 'challenges',
    goalKind: 'challenges',
    preferredRole: 'explorer',
    favouredActions: ['challenge', 'travel', 'buy_equipment'],
    endgameBonusActions: ['challenge', 'travel'],
    focusDomain: 'challenges',
    roleDistribution: { explorer: 0.4, earner: 0.25, crafter: 0.2, support: 0.15, controller: 0.0, saboteur: 0.0, recovery: 0.0 },
    favouredDirectives: ['focus_target', 'request_help', 'combo_setup'],
    treasuryAdvancesMetric: false,
    standingImportance: 1.2,
    phaseEmphasis: { early: 1.1, mid: 1.3, late: 1.4 },
    riskPosture: { varianceAppetite: 1.2, lossAversion: 0.9 },
    label: 'Most Challenge Points',
    shortLabel: 'Challenges',
    icon: '🎯',
    description: 'Challenge mode: winner is based on accumulated challenge difficulty points.',
    formatValue: (val) => `${Math.round(val).toLocaleString('en-AU')} pts`,
    formatCoachValue: (val) => `${Math.round(val).toLocaleString('en-AU')} pts`,
    getDisplayLabel: (opts) => `${opts?.sideLabel ? opts.sideLabel + ' ' : ''}Challenges`,
    getGoalText: (teamMode) => teamMode ? 'Goal: Accumulate the highest team challenge points' : 'Goal: Accumulate the highest challenge points',
    getValue: ({ side, teamMode, player, aiPlayer, getTeamActors, v101Points }) => {
      if (teamMode) {
        const teamId = side === 'player' ? 'team_player' : 'team_opponent';
        const teamActors = getTeamActors ? getTeamActors(teamId) : [];
        return computeTeamChallengeScore(teamId, teamActors, v101Points === true); // V10.1 (SECTION 20BJ): the HUD counts what the final score counts
      }
      const soloActor = side === 'player' ? player : aiPlayer;
      return computeActorChallengeScore(soloActor, v101Points === true);
    },
    lowCashThreshold: 700,
    aiActionScoreBaseline: 150,
    aiActionPriority: 4,
    weights: {
      economyDomain: 1.0,
      regionControlDomain: 1.0,
      investmentsDomain: 1.0,
      craftingScoreMultiplier: 1.1,
      craftingAssetBonus: false,
      survivalCashBonus: 1.35,
      spendingFocusName: 'challenge focus'
    },
    opponentThreatWeights: {
      moneyThreatWeight: 0.8,
      regionThreatWeight: 0.9,
      challengeThreatWeight: 1.6,
      netWorthThreatWeight: 0.9
    },
    negotiation: {
      acceptThreshold: 0.7,
      needsRegionAcceptBonus: 0.0,
      maxPendingProposals: 2,
      baseCashMultiplier: 0.4,
      tradeCancelRatio: 1.35
    },
    describeBehavior: (decisionType) => {
      if (decisionType === 'challenge' || decisionType === 'travel') {
        return 'Regional challenge completion and difficulty targeting shaped this move.';
      }
      return 'Challenge completion rate and difficulty-weighted score are prioritized.';
    },
    getCoachRecommendation: (delta, context) => {
      if (!context) {
        return delta >= 0
          ? 'Protect your challenge score lead by pursuing high-difficulty challenges and preparing inventory/equipment.'
          : 'Focus on traveling to regions with uncompleted challenges, gear up, and take on high-point wagers.';
      }
      const { playerMoney, opponentMoney, playerNetWorth, opponentNetWorth, playerRegions, opponentRegions, selectedMode } = context;
      const modeName = selectedMode ? ` [${selectedMode}]` : '';
      if (delta >= 0) {
        let text = `Protect your challenge score lead${modeName}.`;
        if (playerRegions < opponentRegions) {
          text += ` Expand region presence (${playerRegions} vs ${opponentRegions} regions) for more challenge hubs.`;
        } else if (playerMoney < 500) {
          text += ` Save cash ($${Math.round(playerMoney).toLocaleString('en-AU')} vs $${Math.round(opponentMoney).toLocaleString('en-AU')}) for challenge gear.`;
        } else if (playerNetWorth > opponentNetWorth) {
          text += ` Utilize high net worth ($${Math.round(playerNetWorth).toLocaleString('en-AU')} vs $${Math.round(opponentNetWorth).toLocaleString('en-AU')}) gear for high wagers.`;
        } else {
          text += ' Pursue high-difficulty challenges and prepare inventory.';
        }
        return text;
      } else {
        let text = `Travel to uncompleted challenge hubs${modeName}.`;
        if (opponentRegions > playerRegions) {
          text += ` Gain territory access (${playerRegions} vs ${opponentRegions} regions) to reach top challenges.`;
        } else if (playerMoney < opponentMoney) {
          text += ` Build cash ($${Math.round(playerMoney).toLocaleString('en-AU')} vs $${Math.round(opponentMoney).toLocaleString('en-AU')}) for travel and challenge prep.`;
        } else if (playerNetWorth < opponentNetWorth) {
          text += ` Raise net worth ($${Math.round(playerNetWorth).toLocaleString('en-AU')} vs $${Math.round(opponentNetWorth).toLocaleString('en-AU')}) to pass gear checks.`;
        } else {
          text += ' Gear up and take on high-point wagers.';
        }
        return text;
      }
    }
  }
};

export const DEFAULT_WIN_CONDITION_TIEBREAKERS: WinMetric[] = ['netWorth', 'money', 'regions', 'challenges'];

// ==========================================
// Phase 4 Remediation: Game Phase & Risk Posture Helpers
// ==========================================

export const DEFAULT_PERSONAL_RECORDS: PersonalRecord = {
  highestChallenge: 0,
  mostExpensiveResourceSold: { resource: '', price: 0 },
  consecutiveWins: 0,
  maxMoney: 1000,
  fastestChallengeWin: Infinity,
  totalEarned: 0
};

export const DEFAULT_DONT_ASK: DontAskAgainPrefs = {
  travel: false,
  sell: false,
  challenge: false,
  endDay: false
};


export const DEFAULT_AI_EVALUATION_FACTORS_V63: AiEvaluationFactorSetting[] = [
  {
    id: 'profit',
    label: 'Profit',
    enabled: true,
    weight: 1.0,
    appliesTo: ['standard', 'team'],
    description: 'How much AI values immediate money gain.',
    higherEffect: 'AI focuses more on making money now.',
    lowerEffect: 'AI may choose setup, travel, support, or long-term actions instead.'
  },
  {
    id: 'risk',
    label: 'Risk Penalty',
    enabled: true,
    weight: 1.0,
    appliesTo: ['standard', 'team'],
    description: 'How much AI avoids risky actions.',
    higherEffect: 'AI avoids risky challenges and expensive gambles.',
    lowerEffect: 'AI takes bigger chances for higher rewards.'
  },
  {
    id: 'cash_safety',
    label: 'Cash Safety',
    enabled: true,
    weight: 1.0,
    appliesTo: ['standard', 'team'],
    description: 'How much AI protects minimum cash.',
    higherEffect: 'AI saves more money and avoids expensive actions.',
    lowerEffect: 'AI spends more freely and may run low on cash.'
  },
  {
    id: 'travel',
    label: 'Travel Value',
    enabled: true,
    weight: 1.0,
    appliesTo: ['standard', 'team'],
    description: 'How much AI values moving to better regions.',
    higherEffect: 'AI travels more often to chase opportunities.',
    lowerEffect: 'AI stays in place more often and saves travel costs.'
  },
  {
    id: 'challenge',
    label: 'Challenge Value',
    enabled: true,
    weight: 1.0,
    appliesTo: ['standard', 'team'],
    description: 'How much AI values challenges and challenge rewards.',
    higherEffect: 'AI prioritizes challenges more often.',
    lowerEffect: 'AI may focus more on selling, crafting, travel, or saving.'
  },
  {
    id: 'resource',
    label: 'Resource Trading',
    enabled: true,
    weight: 1.0,
    appliesTo: ['standard', 'team'],
    description: 'How much AI values buying, selling, and crafting resources.',
    higherEffect: 'AI uses resources, markets, and crafting more often.',
    lowerEffect: 'AI focuses less on resource strategy.'
  },
  {
    id: 'support',
    label: 'Team Support',
    enabled: true,
    weight: 1.0,
    appliesTo: ['team'],
    description: 'How much AI teammates help each other.',
    higherEffect: 'AI teammates give cash, resources, and help more often.',
    lowerEffect: 'AI teammates act more independently.'
  },
  {
    id: 'coordination',
    label: 'Team Coordination',
    enabled: true,
    weight: 1.0,
    appliesTo: ['team'],
    description: 'How strongly AI follows shared team strategy.',
    higherEffect: 'AI follows team goals more closely.',
    lowerEffect: 'AI acts more like an independent player.'
  },
  {
    id: 'shared_cash',
    label: 'Shared Cash Balance',
    enabled: true,
    weight: 1.0,
    appliesTo: ['team'],
    description: 'How much AI protects the team cash balance.',
    higherEffect: 'AI avoids moves that weaken team cash too much.',
    lowerEffect: 'AI may spend or transfer cash more aggressively.'
  },
  {
    id: 'role_obedience',
    label: 'Role Obedience',
    enabled: true,
    weight: 1.0,
    appliesTo: ['team'],
    description: 'How strongly AI follows its assigned team role.',
    higherEffect: 'AI behaves more consistently with its role.',
    lowerEffect: 'AI is more flexible and opportunistic.'
  },
  {
    id: 'comeback',
    label: 'Comeback Logic',
    enabled: true,
    weight: 1.0,
    appliesTo: ['standard', 'team'],
    description: 'How much AI changes behavior when behind.',
    higherEffect: 'AI takes stronger comeback actions when losing.',
    lowerEffect: 'AI behaves more steadily even when behind.'
  },
  {
    id: 'sabotage',
    label: 'Sabotage',
    enabled: true,
    weight: 1.0,
    appliesTo: ['standard', 'team'],
    description: 'How much AI values slowing opponents.',
    higherEffect: 'AI uses sabotage more aggressively.',
    lowerEffect: 'AI focuses less on attacking opponents.'
  },
  {
    id: 'long_term',
    label: 'Long-Term Planning',
    enabled: true,
    weight: 1.0,
    appliesTo: ['standard', 'team'],
    description: 'How much AI values investments and future payoff.',
    higherEffect: 'AI favors investments and setup actions.',
    lowerEffect: 'AI focuses more on immediate money and short-term actions.'
  },
  {
    id: 'region_control',
    label: 'Region Control',
    enabled: true,
    weight: 1.0,
    appliesTo: ['standard', 'team'],
    description: 'How much AI values controlling regions.',
    higherEffect: 'AI prioritizes region deposits and control plays.',
    lowerEffect: 'AI focuses less on region control.'
  }
];

export const DEFAULT_SAFE_PLACEHOLDER_RECOMMENDATION: CommandCenterRecommendation = {
  id: 'rec_placeholder_safe',
  title: 'Maintain Operations & Monitor Market Conditions',
  category: 'economy',
  description: 'Current metrics are stable. Continue monitoring regional market opportunities and managing risk exposure.',
  expectedImpact: 'Preserves liquidity and maintains steady operational state.',
  confidence: 0,
  priority: 1,
  counterfactualDelta: 0
};

export const DEFAULT_CAREER_ACHIEVEMENTS: Record<string, CareerAchievement> = {
  // Category 1: Conquest
  ach_outback_dominator: {
    id: 'ach_outback_dominator',
    title: 'Outback Dominator',
    description: 'Conquer and maintain control over at least 5 Australian regions in a single match.',
    category: 'Conquest',
    xpReward: 500,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '👑',
    secret: false,
    progress: { current: 0, target: 5 },
  },
  ach_uncontested_ruler: {
    id: 'ach_uncontested_ruler',
    title: 'Uncontested Ruler',
    description: 'Hold majority regional control across Australia for 10 consecutive turns.',
    category: 'Conquest',
    xpReward: 750,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '⚔️',
    secret: false,
    progress: { current: 0, target: 10 },
  },
  ach_expansionist_supreme: {
    id: 'ach_expansionist_supreme',
    title: 'Expansionist Supreme',
    description: 'Conquer all 7 primary Australian states and territories simultaneously.',
    category: 'Conquest',
    xpReward: 1200,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '🌏',
    secret: true,
    progress: { current: 0, target: 7 },
  },

  // Category 2: Economy
  ach_tycoon_north: {
    id: 'ach_tycoon_north',
    title: 'Tycoon of the North',
    description: 'Accumulate a treasury balance exceeding 100,000 Gold.',
    category: 'Economy',
    xpReward: 400,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '💰',
    secret: false,
    progress: { current: 0, target: 100000 },
  },
  ach_barter_mogul: {
    id: 'ach_barter_mogul',
    title: 'Resource Barter Mogul',
    description: 'Complete 20 profitable market resource trades in a single match.',
    category: 'Economy',
    xpReward: 600,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '📈',
    secret: false,
    progress: { current: 0, target: 20 },
  },
  ach_treasury_citadel: {
    id: 'ach_treasury_citadel',
    title: 'Treasury Citadel',
    description: 'Maintain a net income surplus of +5,000 Gold/turn for 5 consecutive turns.',
    category: 'Economy',
    xpReward: 800,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '🏛️',
    secret: false,
    progress: { current: 0, target: 5 },
  },

  // Category 3: Governance
  ach_consensus_architect: {
    id: 'ach_consensus_architect',
    title: 'Consensus Architect',
    description: 'Pass 10 Team Governance proposals with 100% unanimous team agreement.',
    category: 'Governance',
    xpReward: 500,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '📜',
    secret: false,
    progress: { current: 0, target: 10 },
  },
  ach_master_arbitrator: {
    id: 'ach_master_arbitrator',
    title: 'Master Arbitrator',
    description: 'Successfully resolve 3 high-stakes teammate proposal deadlocks via Overseer Arbitration.',
    category: 'Governance',
    xpReward: 700,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '⚖️',
    secret: false,
    progress: { current: 0, target: 3 },
  },
  ach_iron_overseer: {
    id: 'ach_iron_overseer',
    title: 'Iron Overseer',
    description: 'Maintain Leader Governance authority for 20 turns without a single proposal veto.',
    category: 'Governance',
    xpReward: 900,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '🛡️',
    secret: true,
    progress: { current: 0, target: 20 },
  },

  // Category 4: Expeditions
  ach_relic_hunter: {
    id: 'ach_relic_hunter',
    title: 'Relic Hunter',
    description: 'Discover and equip 3 Rare or Artifact-grade relics simultaneously.',
    category: 'Expeditions',
    xpReward: 500,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '🔍',
    secret: false,
    progress: { current: 0, target: 3 },
  },
  ach_outback_scout: {
    id: 'ach_outback_scout',
    title: 'Deep Outback Scout',
    description: 'Successfully complete 5 expedition missions without incurring a single hazard injury.',
    category: 'Expeditions',
    xpReward: 650,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '🤠',
    secret: false,
    progress: { current: 0, target: 5 },
  },
  ach_legendary_archaeologist: {
    id: 'ach_legendary_archaeologist',
    title: 'Legendary Archaeologist',
    description: 'Unearth the legendary Ancient Outback Monolith artifact.',
    category: 'Expeditions',
    xpReward: 1000,
    unlocked: false,
    unlockedAtTurn: null,
    unlockedAtTimestamp: null,
    icon: '🗿',
    secret: true,
    progress: { current: 0, target: 1 },
  },
};


