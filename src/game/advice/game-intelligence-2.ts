// <imports> written by `npm run imports`: do not edit this block
import { isMemoryAwareAskIntent } from '../rival/memory';
import { EXTERNAL_TERRITORIES, REGIONAL_RESOURCES, REGIONS } from '../data/regions-challenges-goods';
import { type CurrentObjective, type ExternalTerritoryData, getRemainingActionPoints, type IntentNavAction, isExternalTerritory, type PlayerAttentionSnapshot } from '../data/types';
import { globalRngRegistry } from '../core/helpers';
import { type AskGameIntent, type AskGameResponse, classifyAskGameIntent, parseAskGameNormalizedQuery } from '../rival/decision-systems';
import { type CoPilotTakeoverSession, navAction } from '../assistants/guardian';
import { executeCanonicalGameplayActionIntent } from '../assistants/command-center';
import {
  buildActivityIntelligenceAnswer, buildAlternativesIntelligenceAnswer, buildAskEngineIntelligenceAnswer, buildContextualCandidateButtons,
  buildIntelligenceControlAnswer, classifyGameIntelligenceRequest, type ContextualActionCandidate, type ContextualActionSet,
  contextualCandidateAddressesAttention, type GameIntelligenceAnswer, type GameIntelligenceAnswerKind, type GameIntelligenceButton,
  type GameIntelligenceButtonKind, type GameIntelligenceEvidence, type GameIntelligenceRoute, normalizeIntelligenceQuery, PLAYER_CONTROL_MODE_META,
  type PlayerControlMode, type PlayerControlState,
} from '../screens/play-experience';
import {
  buildTeamBlockerTree, buildTeamDebrief, evaluateTeamOperatingSystem, explainGovernorWithMission, flattenTeamBlockerTree, parseTeamCommandFromFrame,
  simulateTeamStrategyAlternative, TEAM_OS_AUTHORITY_META, type TeamCommandIntent, teamOsActiveTaskForActor, type TeamOSView, type TeamPlanHealth,
  type TeamResponsibility,
} from './team-intelligence';
import {
  compileGI3StrategyIntent, createEmptyGI3StrategyState, detectGI3StrategyIntent, evaluateGI3Strategy, type GI3Blocker, type GI3Control,
  gi3CoPilotContext, type GI3IntentKind, gi3Money, type GI3OnTrack, type GI3StrategyContract, type GI3StrategyGoal, type GI3StrategyState,
  sanitizeGI3StrategyState, simulateGI3Alternative,
} from './game-intelligence-3';
import { type BackgroundAIState, type BackgroundQueryTopic, composeBackgroundAIAnswer, detectBackgroundAIQuery } from './background-ai';
import {
  buildSettingsIntelligenceHealth, composeSettingsIntelligenceAnswer, computeSettingsIntelligenceHash, diagnoseSettingsSymptom,
  type SettingsIntelligenceWorldView, type SIIntent, understandSettingsIntent,
} from './settings-intelligence';
import {
  composeDiplomacyAnswer, deriveDiplomaticWindows, detectDiplomacyQuery, type DiplomacyWorldView, type DiplomaticDeal, type DNQuery,
  gi3DiplomaticWindowNotes, sanitizeDiplomaticDeal,
} from '../world/diplomacy';
import { composeWorldReactionAnswer, detectWorldReactionQuery, type SWRQuery, type WorldReactionWorldView } from '../world/world-reactions';
import { composeLivingRegionsAnswer, detectLivingRegionsQuery, type LivingRegionsWorldView, type LRQuery } from '../world/living-regions';
import { composeFactionAnswer, detectFactionQuery, type RegionalFactionsWorldView, type RFQuery } from '../world/factions';
import { type NationalSystemsWorldView } from '../world/national-systems';
import { v100IsFocusQuestion } from '../data/foundations-v100';
import { type V101WorldOff, v101WorldOffReason } from '../world/world-layer-honesty';
import {
  v111AvoidWords, v111NameList, type V111RegionRisk, v111RegionRiskNumbers, v111RegionRiskText, type V111RivalStakes, v111RuledOut, v111SoonAtRisk,
  v111WorldRegionRisk, v111WorldRegionRisks,
} from '../data/foundations-v111';
import { type KernelSource } from '../../kernel/state';
import { type KernelGlance, kernelTry } from '../play/kernel-reduce';
// </imports>
// ============================================================================
// SECTION 20C: GAME INTELLIGENCE 2.0
// ----------------------------------------------------------------------------
// Question → Normalize → Conversation context → Entities → Query understanding
// → Primary + supporting intents → Query plan → Evidence routing → Grounded tools
// → Evidence graph → Analysis (lookup / diagnosis / comparison / simulation /
// planning / prediction / conflicts) → Answer plan → Composition → Claim,
// permission and freshness verification → Answer + actions + follow-ups.
//
// Deterministic, browser-native and grounded. Everything the pipeline says comes
// from the authorized GIWorld snapshot (built from live state by the component),
// canonical validators, the Contextual Action System, the canonical reducer
// (rollback-safe, run on a clone) or the existing Ask-the-Game engine. Plans,
// graphs and claims are structured execution metadata — never shown as a
// reasoning trace (LAB exposes the metadata for debugging only).
// ============================================================================

// ----------------------------------------------------------------------------
// 1. AUTHORIZED WORLD SNAPSHOT
// ----------------------------------------------------------------------------

export type GICertainty = 'confirmed' | 'high' | 'moderate' | 'low' | 'projected' | 'unknown';
export type GIFactCertainty = 'confirmed' | 'observed' | 'calculated' | 'projected' | 'estimated' | 'inferred';

export interface GIRegionView {
  code: string;
  name: string;
  resources: string[];
  controllerId: string | null;
  controllerLabel: string;
  controlledByPlayer: boolean;
  controlledByRival: boolean;
  playerDeposit: number;
  rivalDeposit: number;
  /** Deposit the player needs to take control (0 when already controlling). */
  playerCostToControl: number | null;
  /** Deposit the rival side needs to take control from its current position. */
  rivalCostToControl: number | null;
  travelCost: number | null;
  isHere: boolean;
  adjacent: string[];
  devTier: number | null;
}

export interface GIProjectView {
  id: string;
  title: string;
  regionId: string;
  totalCost: number;
  invested: number;
  remaining: number;
  status: string;
  requiredDevTier: number | null;
  regionDevTier: number | null;
  maintenancePerTurn: number;
  description: string;
  /** Smallest funding step the Infrastructure screen offers. */
  fundingIncrement: number;
}

export interface GIContractView {
  id: string;
  title: string;
  regionId: string;
  status: string;
  requiredMoney: number | null;
  rewardMoney: number | null;
  turnsRemaining: number | null;
  blocker: string | null;
  assignedToPlayer: boolean;
}

export interface GIActorView {
  id: string;
  name: string;
  relation: 'self' | 'teammate' | 'rival';
  kind: 'human' | 'ai';
  money: number | null;
  location: string | null;
  regionsControlled: number | null;
  /** False when the settings (e.g. fog of war) hide this actor's details. */
  visible: boolean;
}

export interface GIObservedEvent {
  day: number | null;
  actorId: string | null;
  actorName: string;
  summary: string;
  kind: string;
}

export interface GISimSnapshot {
  cash: number;
  apRemaining: number | null;
  location: string;
  inventoryCount: number;
  deposits: Record<string, number>;
}

export interface GISimulationOutcome {
  ok: boolean;
  error?: string;
  /** deterministic: fully determined by rules; estimated: uses a price/amount assumption; uncertain: random outcome. */
  certainty: 'deterministic' | 'estimated' | 'uncertain';
  before: GISimSnapshot;
  after: GISimSnapshot;
  cashDelta: number;
  apDelta: number | null;
  locationChange: { from: string; to: string } | null;
  inventoryDelta: Record<string, number>;
  depositDelta: Record<string, number>;
  branches?: Array<{ label: string; cashDelta: number }>;
  notes: string[];
  /** True when the canonical reducer made no change (the action would not execute). */
  noEffect: boolean;
}

export interface GISimulationIntent {
  actionType: string;
  parameters?: Record<string, any>;
  targetId?: string;
  costEstimate?: number;
  randomOutcome?: boolean;
  /** Several canonical actions applied in order on the same clone (e.g. selling every resource). */
  chain?: GISimulationIntent[];
}

export interface GIWorld {
  /** Composite fingerprint of every tracked state domain. */
  fingerprint: string;
  /** Stable per-domain hashes (GI 2.1) — answers are invalidated only by the domains their plan read. */
  fingerprints?: GIFingerprintMap;
  day: number;
  totalDays: number;
  turn: number;
  isHumanTurn: boolean;
  currentActorName: string;
  isTeamMode: boolean;
  isAiOnly: boolean;
  negotiationMode: boolean;
  /** V11.1: where this match's rivals stake money (left out = worked out from the goal; 'cash' = the rule before 11.1, see v111WorldRegionRisk). */
  rivalStakes?: V111RivalStakes | 'cash';
  /** V11.1: the match began before 11.1, so whatever advice steers (a teammate on a strategy phase, the Co-Pilot's nudge) keeps the old alarm rule. */
  olderMatch?: boolean;
  /** The amount the region Deposit button currently uses (the player's own input). */
  defaultDepositAmount: number | null;
  player: {
    id: string;
    name: string;
    money: number;
    apRemaining: number | null;
    apUsed: number;
    apTotal: number | null;
    location: string;
    locationName: string;
    inventory: Record<string, number>;
    loans: Array<{ amount: number; rate: number | null; daysRemaining: number | null }>;
    debtTotal: number;
  };
  reserveFloor: number | null;
  reserveSource: string | null;
  win: {
    id: string;
    label: string;
    metricLabel: string;
    playerValue: number;
    opponentValue: number;
    lines: string[];
    regionsTarget: number | null;
    /** V11.4: holding a region brings nothing in this match (the shared rulebook, and the goal is not regions). */
    regionsIdle?: boolean;
    playerRegions: number;
    rivalRegions: number;
  } | null;
  objective: CurrentObjective | null;
  attention: PlayerAttentionSnapshot | null;
  actionSet: ContextualActionSet | null;
  control: PlayerControlState;
  regions: Record<string, GIRegionView>;
  market: Record<string, number>;
  projects: GIProjectView[];
  contracts: GIContractView[];
  actors: GIActorView[];
  observed: GIObservedEvent[];
  primaryRivalId: string | null;
  teammateIds: string[];
  settings: { fogOfWar: boolean; aiMemoryFullInspection: boolean; experienceLevel: string; /** V10.1 (SECTION 20BI): present in a V10.1 match; which world systems it switched off (Ask-AI then offers no fund / accept option for them). */ worldSwitchedOff?: V101WorldOff };
  /** The human's own Co-Pilot session and visible ledger events (for "what is Co-Pilot doing?"). */
  session?: CoPilotTakeoverSession | null;
  ledgerEvents?: any[];
  /** GI 2.1: focused read-only adapters over other canonical systems (never duplicated state). */
  systems?: GISystemsView;
  /** Team Intelligence 2.0: the Team Operating System view (Game Intelligence is its front door). */
  team?: TeamOSView | null;
  /** Game Intelligence 3.0: the player's persistent strategy (null when none). */
  gi3?: GI3StrategyState | null;
  /** Background AI (Parallel Intelligence System): its prepared, read-only analysis (null when off). */
  backgroundAI?: BackgroundAIState | null;
  /** Settings Intelligence 2.0: read-only view of the configuration plus its bounded state and evidence. */
  settingsIntel?: SettingsIntelligenceWorldView | null;
  /** Diplomacy & Negotiation 2.0: agreements, relationships and a player-perspective (fog-aware) deal world. */
  diplomacy?: DiplomacyWorldView | null;
  /** Strategic Consequence / World Reaction: the causal record, windows and conditions (viewer-filtered on use). */
  worldReaction?: WorldReactionWorldView | null;
  /** Living Regions 2.0 view (public regional condition; fog-aware presence). */
  livingRegions?: LivingRegionsWorldView | null;
  /** Regional Factions 2.0 view (fog-aware stakeholder state). */
  factions?: RegionalFactionsWorldView | null;
  /** V10.0 National Systems view (public interregional network state). */
  national?: NationalSystemsWorldView | null;
  tools: {
    simulate?: (intent: GISimulationIntent) => GISimulationOutcome;
    searchSettings?: (query: string) => any;
    validateAp?: (actionType: string) => { valid: boolean; reason?: string; apCost?: number };
  };
}

/** Compact, read-only summaries of other canonical systems for cross-system questions. */
export interface GISystemsView {
  team: {
    name: string;
    treasuryBalance: number | null;
    treasuryReserve: number | null;
    pendingFundingRequests: number;
    governanceMode: string | null;
    activePlan: { objective: string; status: string; type: string; reservedCash: number } | null;
    overseerMode: string | null;
    safeMode: boolean;
    governorEnabled: boolean;
  } | null;
  teammates: Array<{ id: string; name: string; inRecovery: boolean; protectedCash: number | null }>;
  guardian: { enabled: boolean; protectionLevel: string; responseMode: string } | null;
  autoMode: { enabled: boolean; permission: string | null } | null;
  coPilot: { enabled: boolean; authorityMode: string; minimumCashReserve: number | null; sessionStatus: string | null };
  pendingApprovals: number;
  expeditions: string[];
  scenarioObjectives: string[];
  memoryInspection: boolean;
}

/** Canonical rollback-safe simulation: the pure canonical reducer on a clone, with the global RNG restored. */
export function simulateGIActionOnClone(
  liveState: any,
  actorId: string,
  intent: GISimulationIntent,
  gameSettings: any
): GISimulationOutcome {
  const snap = (st: any): GISimSnapshot => {
    const actor = st?.actorsById?.[actorId] || (actorId === 'player' ? st?.player : null) || {};
    const inv = Array.isArray(actor.inventory) ? actor.inventory : [];
    const depositsSrc = st?.gameState?.regionDeposits || st?.regionDeposits || {};
    const deposits: Record<string, number> = {};
    Object.keys(depositsSrc || {}).forEach(code => {
      const v = Number(depositsSrc[code]?.[actorId] || 0);
      if (v) deposits[code] = v;
    });
    const ap = getRemainingActionPoints(actor, gameSettings);
    return {
      cash: Number(actor.money) || 0,
      apRemaining: Number.isFinite(ap) ? ap : null,
      location: String(actor.currentRegion || ''),
      inventoryCount: inv.length,
      deposits
    };
  };
  const countInv = (st: any): Record<string, number> => {
    const actor = st?.actorsById?.[actorId] || (actorId === 'player' ? st?.player : null) || {};
    const out: Record<string, number> = {};
    (Array.isArray(actor.inventory) ? actor.inventory : []).forEach((it: any) => {
      const k = typeof it === 'string' ? it : String(it?.name || it?.id || 'item');
      out[k] = (out[k] || 0) + 1;
    });
    return out;
  };
  const outcomeOf = (before: GISimSnapshot, after: GISimSnapshot, beforeInv: Record<string, number>, afterInv: Record<string, number>, lost: GISimSnapshot | null): GISimulationOutcome => {
    const changes = (a: Record<string, number>, b: Record<string, number>): Record<string, number> => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, (b[k] || 0) - (a[k] || 0)] as const).filter(([, d]) => d !== 0));
    const inventoryDelta = changes(beforeInv, afterInv), depositDelta = changes(before.deposits, after.deposits);
    const branches: GISimulationOutcome['branches'] = lost ? [{ label: 'If it succeeds', cashDelta: after.cash - before.cash }, { label: 'If it fails', cashDelta: lost.cash - before.cash }] : undefined;
    const noEffect = after.cash === before.cash && after.location === before.location
      && after.inventoryCount === before.inventoryCount && Object.keys(depositDelta).length === 0
      && (after.apRemaining === before.apRemaining);
    return {
      ok: !noEffect,
      error: noEffect ? 'The game rules would not carry out this action from the current state.' : undefined,
      certainty: intent.randomOutcome ? 'uncertain' : (/sell|buy/.test(intent.actionType) ? 'estimated' : 'deterministic'),
      before,
      after,
      cashDelta: after.cash - before.cash,
      apDelta: before.apRemaining !== null && after.apRemaining !== null ? after.apRemaining - before.apRemaining : null,
      locationChange: after.location !== before.location ? { from: before.location, to: after.location } : null,
      inventoryDelta,
      depositDelta,
      branches,
      notes: [],
      noEffect
    };
  };
  // V11.4: in a match on the shared rulebook the rules themselves answer, on their own small copy; the whole match need not be copied.
  const live: KernelSource = { gameState: liveState?.gameState, player: liveState?.player, ai: liveState?.aiPlayer, settings: gameSettings }, steps = intent.chain?.length ? intent.chain : [intent];
  const quick = kernelTry(live, actorId, steps, intent.randomOutcome ? true : null);
  if (quick) {
    const seen = (x: KernelGlance): GISimSnapshot => ({ cash: x.cash, apRemaining: Number.isFinite(x.actions) ? x.actions : null, location: x.region, inventoryCount: x.carried, deposits: { ...x.stakes } });
    const lost = intent.randomOutcome ? kernelTry(live, actorId, steps, false) : null;
    return outcomeOf(seen(quick.before), seen(quick.after), quick.before.goods, quick.after.goods, lost && seen(lost.after));
  }
  const before = snap(liveState);
  const beforeInv = countInv(liveState);
  const rngBackup = (() => {
    try { return JSON.stringify(globalRngRegistry.streams); } catch { return null; }
  })();
  const incidentCount = globalRngRegistry.incidentLog.length;
  const certified = globalRngRegistry.isReplayCertified;
  const runOnce = (params?: Record<string, any>): any => {
    let st: any = liveState;
    steps.forEach((step, i) => {
      st = executeCanonicalGameplayActionIntent(i === 0 ? st : { gameState: st.gameState || st, player: st.actorsById?.[actorId] || st.player, actorsById: st.actorsById, aiPlayer: st.aiPlayer, teamsById: st.teamsById }, {
        actionType: step.actionType,
        actorId,
        parameters: { ...(step.parameters || {}), ...(params || {}) },
        targetId: step.targetId,
        costEstimate: step.costEstimate
      });
    });
    return st;
  };
  const restoreRng = () => {
    try {
      if (rngBackup) {
        const parsed = JSON.parse(rngBackup);
        Object.keys(parsed).forEach(k => { (globalRngRegistry.streams as any)[k] = parsed[k]; });
      }
      globalRngRegistry.incidentLog.length = Math.min(globalRngRegistry.incidentLog.length, incidentCount);
      globalRngRegistry.isReplayCertified = certified;
    } catch { /* restoring is best-effort; the live state itself is never touched */ }
  };
  try {
    const afterState = runOnce(intent.randomOutcome ? { isWin: true } : undefined);
    return outcomeOf(before, snap(afterState), beforeInv, countInv(afterState), intent.randomOutcome ? snap(runOnce({ isWin: false })) : null);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      certainty: 'estimated',
      before,
      after: before,
      cashDelta: 0,
      apDelta: 0,
      locationChange: null,
      inventoryDelta: {},
      depositDelta: {},
      notes: [],
      noEffect: true
    };
  } finally {
    restoreRng();
  }
}

// ----------------------------------------------------------------------------
// 2. CONVERSATION WORKING CONTEXT (bounded, structured, sanitized)
// ----------------------------------------------------------------------------

export type GIEntityKind = 'region' | 'resource' | 'project' | 'contract' | 'actor' | 'action' | 'mode';

export interface GIEntityRef {
  kind: GIEntityKind;
  id: string;
  label: string;
  matched?: string;
  confidence: number;
  source: 'query' | 'context' | 'default';
}

export type GIQueryType =
  | 'factual' | 'explanation' | 'diagnosis' | 'recommendation' | 'comparison' | 'simulation' | 'planning'
  | 'status' | 'prediction' | 'rules' | 'settings' | 'control' | 'history' | 'affordability' | 'compound' | 'clarification';

export interface GIConversationContext {
  version: 1;
  exchanges: number;
  activeTopic: GIEntityRef | null;
  last: Partial<Record<GIEntityKind, GIEntityRef>>;
  lastComparison: GIEntityRef[];
  lastRecommendation: GIEntityRef | null;
  lastSimulation: GIEntityRef | null;
  lastDeficit: { amount: number; forLabel: string; forRef: GIEntityRef | null } | null;
  lastQueryType: GIQueryType | null;
  lastUnresolvedQuestion: string | null;
  recent: GIEntityRef[];
  pendingClarification: { originalQuery: string; options: GIEntityRef[] } | null;
  /** GI 2.1: the previous question (effective form) and its entities, for corrections and fragments. */
  lastQuery?: string | null;
  lastQueryEntities?: GIEntityRef[];
  lastHorizon?: { unit: 'action' | 'turn'; count: number } | null;
  /** GI 2.1: small topic stack so a detour ("what about NSW?") does not lose the earlier topic. */
  topicStack?: GITopicFrame[];
  /** Team Intelligence 2.0: bounded team references ("why did he stop?", "swap us", "make that $15K"). */
  lastTeamCommand?: TeamCommandIntent | null;
  lastTeamActorId?: string | null;
  lastTeamTaskId?: string | null;
  /** A previewed team strategy waiting for Apply (never applied without an explicit click). */
  pendingTeamDraft?: { kind: 'apply' | 'adopt'; command: TeamCommandIntent; summary: string } | null;
  /** GI3: a strategy preview / what-if waiting for Activate / Adopt (never applied automatically). */
  pendingGI3Draft?: { kind: 'activate' | 'adopt'; contract: GI3StrategyContract; changes: string[] } | null;
  /** Settings Intelligence: the recommendation last previewed (rebuilt from current settings at Apply time). */
  pendingSettingsRec?: { id: string; text: string; goal: string } | null;
  /** Diplomacy 2.0: the previewed (unsent) deal draft or the counter being modified, and the counterpart in focus. */
  pendingDeal?: DiplomaticDeal | null;
  diplomacyCounterpartId?: string | null;
  /** Which strategy layer the last strategic exchange touched (routes "make that…" repairs). */
  lastStrategyDomain?: 'gi3' | 'team' | null;
  /** GI3 references: last goal / field / change discussed ("drop the second goal", "why did that change?"). */
  lastStrategyGoalId?: string | null;
  lastStrategyField?: 'cash' | 'reserve' | 'region' | 'loan' | null;
  lastStrategyChange?: string | null;
}

export interface GITopicFrame {
  topic: GIEntityRef | null;
  parent: string | null;
  related: GIEntityRef[];
  /** The question that opened the topic (so "back to the rail" can re-ask it). */
  query: string;
}

export const GI_CONTEXT_RECENT_LIMIT = 8;
export const GI_TOPIC_STACK_LIMIT = 4;

export function createGIConversationContext(): GIConversationContext {
  return {
    version: 1,
    exchanges: 0,
    activeTopic: null,
    last: {},
    lastComparison: [],
    lastRecommendation: null,
    lastSimulation: null,
    lastDeficit: null,
    lastQueryType: null,
    lastUnresolvedQuestion: null,
    recent: [],
    pendingClarification: null,
    lastQuery: null,
    lastQueryEntities: [],
    lastHorizon: null,
    topicStack: [],
    lastTeamCommand: null,
    lastTeamActorId: null,
    lastTeamTaskId: null,
    pendingTeamDraft: null
  };
}

function sanitizeGIEntityRef(raw: any): GIEntityRef | null {
  if (!raw || typeof raw !== 'object') return null;
  const kinds: GIEntityKind[] = ['region', 'resource', 'project', 'contract', 'actor', 'action', 'mode'];
  if (!kinds.includes(raw.kind) || typeof raw.id !== 'string' || !raw.id) return null;
  return {
    kind: raw.kind,
    id: raw.id.slice(0, 80),
    label: String(raw.label || raw.id).slice(0, 120),
    confidence: Math.max(0, Math.min(1, Number(raw.confidence) || 0)),
    source: raw.source === 'query' || raw.source === 'default' ? raw.source : 'context'
  };
}

export function sanitizeGIConversationContext(raw: unknown): GIConversationContext {
  const base = createGIConversationContext();
  if (!raw || typeof raw !== 'object') return base;
  const src = raw as any;
  const last: Partial<Record<GIEntityKind, GIEntityRef>> = {};
  Object.keys(src.last || {}).forEach(k => {
    const ref = sanitizeGIEntityRef(src.last[k]);
    if (ref) last[ref.kind] = ref;
  });
  const list = (v: any) => (Array.isArray(v) ? v.map(sanitizeGIEntityRef).filter(Boolean) as GIEntityRef[] : []);
  return {
    ...base,
    exchanges: Math.max(0, Math.floor(Number(src.exchanges) || 0)),
    activeTopic: sanitizeGIEntityRef(src.activeTopic),
    last,
    lastComparison: list(src.lastComparison).slice(0, 4),
    lastRecommendation: sanitizeGIEntityRef(src.lastRecommendation),
    lastSimulation: sanitizeGIEntityRef(src.lastSimulation),
    lastDeficit: src.lastDeficit && Number.isFinite(Number(src.lastDeficit.amount))
      ? { amount: Number(src.lastDeficit.amount), forLabel: String(src.lastDeficit.forLabel || '').slice(0, 120), forRef: sanitizeGIEntityRef(src.lastDeficit.forRef) }
      : null,
    lastQueryType: typeof src.lastQueryType === 'string' ? src.lastQueryType : null,
    lastUnresolvedQuestion: typeof src.lastUnresolvedQuestion === 'string' ? src.lastUnresolvedQuestion.slice(0, 200) : null,
    recent: list(src.recent).slice(0, GI_CONTEXT_RECENT_LIMIT),
    pendingClarification: src.pendingClarification && typeof src.pendingClarification.originalQuery === 'string'
      ? { originalQuery: src.pendingClarification.originalQuery.slice(0, 300), options: list(src.pendingClarification.options).slice(0, 4) }
      : null,
    lastQuery: typeof src.lastQuery === 'string' ? src.lastQuery.slice(0, 300) : null,
    lastQueryEntities: list(src.lastQueryEntities).slice(0, 6),
    lastHorizon: src.lastHorizon && (src.lastHorizon.unit === 'action' || src.lastHorizon.unit === 'turn') && Number.isFinite(Number(src.lastHorizon.count))
      ? { unit: src.lastHorizon.unit, count: Math.max(1, Math.min(6, Math.floor(Number(src.lastHorizon.count)))) }
      : null,
    topicStack: Array.isArray(src.topicStack)
      ? src.topicStack.slice(0, GI_TOPIC_STACK_LIMIT).map((tf: any) => ({
        topic: sanitizeGIEntityRef(tf?.topic),
        parent: typeof tf?.parent === 'string' ? tf.parent.slice(0, 120) : null,
        related: list(tf?.related).slice(0, 4),
        query: typeof tf?.query === 'string' ? tf.query.slice(0, 300) : ''
      })).filter((tf: GITopicFrame) => tf.topic)
      : [],
    lastTeamCommand: sanitizeTeamCommandIntent(src.lastTeamCommand),
    lastTeamActorId: typeof src.lastTeamActorId === 'string' ? src.lastTeamActorId.slice(0, 80) : null,
    lastTeamTaskId: typeof src.lastTeamTaskId === 'string' ? src.lastTeamTaskId.slice(0, 80) : null,
    pendingTeamDraft: src.pendingTeamDraft && (src.pendingTeamDraft.kind === 'apply' || src.pendingTeamDraft.kind === 'adopt') && sanitizeTeamCommandIntent(src.pendingTeamDraft.command)
      ? { kind: src.pendingTeamDraft.kind, command: sanitizeTeamCommandIntent(src.pendingTeamDraft.command)!, summary: String(src.pendingTeamDraft.summary || '').slice(0, 300) }
      : null,
    pendingGI3Draft: (() => {
      const d: any = src.pendingGI3Draft;
      if (!d || (d.kind !== 'activate' && d.kind !== 'adopt')) return null;
      const contract = sanitizeGI3StrategyState({ active: d.contract }).active;
      return contract ? { kind: d.kind, contract, changes: Array.isArray(d.changes) ? d.changes.map(String).slice(0, 8) : [] } : null;
    })(),
    lastStrategyDomain: src.lastStrategyDomain === 'gi3' || src.lastStrategyDomain === 'team' ? src.lastStrategyDomain : null,
    lastStrategyGoalId: typeof src.lastStrategyGoalId === 'string' ? src.lastStrategyGoalId.slice(0, 80) : null,
    lastStrategyField: ['cash', 'reserve', 'region', 'loan'].includes(src.lastStrategyField as string) ? src.lastStrategyField! : null,
    lastStrategyChange: typeof src.lastStrategyChange === 'string' ? src.lastStrategyChange.slice(0, 200) : null,
    pendingSettingsRec: src.pendingSettingsRec && typeof src.pendingSettingsRec.id === 'string' ? { id: src.pendingSettingsRec.id.slice(0, 120), text: String(src.pendingSettingsRec.text || '').slice(0, 300), goal: String(src.pendingSettingsRec.goal || '').slice(0, 40) } : null,
    pendingDeal: src.pendingDeal ? sanitizeDiplomaticDeal(src.pendingDeal) : null,
    diplomacyCounterpartId: typeof src.diplomacyCounterpartId === 'string' ? src.diplomacyCounterpartId.slice(0, 60) : null
  };
}

export function sanitizeTeamCommandIntent(raw: any): TeamCommandIntent | null {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.responsibilities)) return null;
  const focusOk = ['region', 'economy', 'contracts', 'recovery', 'support', 'expansion'];
  return {
    responsibilities: raw.responsibilities.filter((r: any) => r && typeof r.actorId === 'string' && focusOk.includes(r.focus)).slice(0, 6).map((r: any) => ({ actorId: r.actorId.slice(0, 80), focus: r.focus, regionId: typeof r.regionId === 'string' ? r.regionId.slice(0, 8) : undefined, untilCash: typeof r.untilCash === 'number' ? r.untilCash : null })),
    reserveFloor: typeof raw.reserveFloor === 'number' && Number.isFinite(raw.reserveFloor) ? Math.max(0, raw.reserveFloor) : null,
    contingencies: Array.isArray(raw.contingencies) ? raw.contingencies.slice(0, 4).filter((c: any) => c && typeof c.trigger === 'string') : [],
    priorities: Array.isArray(raw.priorities) ? raw.priorities.filter((x: any) => ['contracts', 'expansion', 'defense', 'economy'].includes(x)).slice(0, 4) : [],
    deprioritizedRegions: Array.isArray(raw.deprioritizedRegions) ? raw.deprioritizedRegions.filter((x: any) => typeof x === 'string').slice(0, 6) : [],
    spendLocks: Array.isArray(raw.spendLocks) ? raw.spendLocks.filter((x: any) => typeof x === 'string').slice(0, 6) : [],
    missionHint: typeof raw.missionHint === 'string' ? raw.missionHint.slice(0, 120) : null,
    swap: Boolean(raw.swap),
    evidence: Array.isArray(raw.evidence) ? raw.evidence.slice(0, 6).map(String) : []
  };
}

/** Note an entity the player interacted with outside a question (e.g. a "Why?" click). */
export function noteGIContextEntity(ctx: GIConversationContext, ref: GIEntityRef): GIConversationContext {
  const clean = sanitizeGIEntityRef(ref);
  if (!clean) return ctx;
  return {
    ...ctx,
    activeTopic: clean,
    last: { ...ctx.last, [clean.kind]: clean },
    recent: [clean, ...ctx.recent.filter(r => !(r.kind === clean.kind && r.id === clean.id))].slice(0, GI_CONTEXT_RECENT_LIMIT)
  };
}

// ----------------------------------------------------------------------------
// 3. ENTITY RESOLUTION (grounded against the world snapshot)
// ----------------------------------------------------------------------------

const GI_REGION_ALIASES: Record<string, string> = {
  'queensland': 'QLD', 'qld': 'QLD', 'brisbane': 'QLD', 'gold coast': 'QLD',
  'new south wales': 'NSW', 'nsw': 'NSW', 'sydney': 'NSW',
  'victoria': 'VIC', 'vic': 'VIC', 'melbourne': 'VIC',
  'south australia': 'SA', 'adelaide': 'SA',
  'western australia': 'WA', 'perth': 'WA',
  'northern territory': 'NT', 'darwin': 'NT',
  'tasmania': 'TAS', 'tas': 'TAS', 'hobart': 'TAS',
  'australian capital territory': 'ACT', 'canberra': 'ACT'
};
/** Two-letter codes that are also English words only match when written in capitals. */
const GI_CASE_SENSITIVE_REGION_CODES = ['SA', 'WA', 'NT', 'ACT'];

const GI_RESOURCE_ALIASES: Record<string, string> = {
  'iron': 'Iron Ore', 'iron ore': 'Iron Ore', 'opal': 'Opals', 'gas': 'Natural Gas', 'crocodile': 'Crocodile Leather',
  'fruit': 'Tropical Fruit', 'sugar': 'Sugar Cane', 'fish': 'Seafood'
};

const GI_PROJECT_STOPWORDS = new Set(['project', 'the', 'and', 'of', 'a', 'an', 'hub', 'plant', 'farm', 'park', 'corridor', 'regional', 'terminal', 'expansion']);
const GI_TEXT_STOPWORDS = new Set(['the', 'and', 'for', 'with', 'from', 'into', 'this', 'that', 'what', 'will', 'your', 'have', 'should', 'would', 'could', 'about', 'there', 'their', 'them', 'they', 'then', 'than', 'when', 'where', 'which', 'while', 'over', 'next', 'turn', 'turns', 'money', 'cash']);

function giWords(text: string): string[] {
  return String(text || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter(Boolean);
}

export function giEscape(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Canonical combined location registry: mainland regions + configured external territories. */
export function getGIKnownLocationCodes(): Set<string> {
  return new Set([...Object.keys(REGIONS), ...Object.keys(EXTERNAL_TERRITORIES)]);
}

export function getGITerritory(code: string): ExternalTerritoryData | null {
  if (!code || REGIONS[code]) return null;
  return isExternalTerritory(code) ? (EXTERNAL_TERRITORIES[code] || EXTERNAL_TERRITORIES[code.trim().toUpperCase()] || null) : null;
}

export function getGILocationName(code: string): string {
  return REGIONS[code]?.name || getGITerritory(code)?.name || code;
}

/** Territory aliases derived from the registry (full names; distinctive first words; codes stay case-sensitive). */
function giTerritoryAliases(): Array<{ alias: string; code: string }> {
  const out: Array<{ alias: string; code: string }> = [];
  const generic = new Set(['lord', 'heard', 'australian', 'coral', 'the', 'christmas']);
  Object.keys(EXTERNAL_TERRITORIES).forEach(code => {
    const name = String(EXTERNAL_TERRITORIES[code]?.name || '').toLowerCase();
    if (!name) return;
    out.push({ alias: name, code });
    const first = name.split(/\s+/)[0];
    if (first && first.length > 4 && !generic.has(first)) out.push({ alias: first, code });
    if (/antarctic/.test(name)) { out.push({ alias: 'antarctica', code }); out.push({ alias: 'antarctic', code }); }
    if (/christmas/.test(name)) out.push({ alias: 'christmas island', code });
  });
  return out;
}

export function listGIKnownResources(world: GIWorld): string[] {
  const set = new Set<string>();
  Object.values(REGIONAL_RESOURCES).forEach(list => list.forEach(r => set.add(r)));
  Object.keys(world.market || {}).forEach(r => set.add(r));
  Object.keys(world.player.inventory || {}).forEach(r => set.add(r));
  return Array.from(set).sort();
}

export interface GIEntityResolution {
  entities: GIEntityRef[];
  /** Kinds with more than one equally plausible match, e.g. "rail" → two rail projects. */
  ambiguous: Array<{ kind: GIEntityKind; phrase: string; options: GIEntityRef[] }>;
}

export function resolveGIEntities(originalQuery: string, world: GIWorld): GIEntityResolution {
  const lower = ` ${String(originalQuery || '').toLowerCase().replace(/[^a-z0-9$\s'-]/g, ' ').replace(/\s+/g, ' ')} `;
  const entities: GIEntityRef[] = [];
  const ambiguous: GIEntityResolution['ambiguous'] = [];
  const push = (ref: GIEntityRef) => {
    if (!entities.some(e => e.kind === ref.kind && e.id === ref.id)) entities.push(ref);
  };

  // Regions: aliases, names, codes (ambiguous two-letter codes only in capitals).
  Object.keys(GI_REGION_ALIASES).sort((a, b) => b.length - a.length).forEach(alias => {
    const code = GI_REGION_ALIASES[alias];
    if (!REGIONS[code]) return;
    if (new RegExp(`\\b${giEscape(alias)}\\b`).test(lower)) push({ kind: 'region', id: code, label: REGIONS[code].name || code, matched: alias, confidence: 0.97, source: 'query' });
  });
  GI_CASE_SENSITIVE_REGION_CODES.forEach(code => {
    if (REGIONS[code] && new RegExp(`\\b${code}\\b`).test(originalQuery)) push({ kind: 'region', id: code, label: REGIONS[code].name || code, matched: code, confidence: 0.95, source: 'query' });
  });
  // External territories (canonical registry): names/aliases, and codes only when capitalised.
  giTerritoryAliases().sort((a, b) => b.alias.length - a.alias.length).forEach(({ alias, code }) => {
    if (new RegExp(`\\b${giEscape(alias)}\\b`).test(lower)) push({ kind: 'region', id: code, label: getGILocationName(code), matched: alias, confidence: 0.93, source: 'query' });
  });
  Object.keys(EXTERNAL_TERRITORIES).forEach(code => {
    if (new RegExp(`\\b${giEscape(code)}\\b`).test(originalQuery)) push({ kind: 'region', id: code, label: getGILocationName(code), matched: code, confidence: 0.93, source: 'query' });
  });

  // Resources: exact names, then aliases.
  const known = listGIKnownResources(world);
  known.slice().sort((a, b) => b.length - a.length).forEach(res => {
    const r = res.toLowerCase();
    const singular = r.endsWith('s') ? r.slice(0, -1) : r;
    if (new RegExp(`\\b(${giEscape(r)}|${giEscape(singular)})\\b`).test(lower)) push({ kind: 'resource', id: res, label: res, matched: r, confidence: 0.95, source: 'query' });
  });
  Object.keys(GI_RESOURCE_ALIASES).forEach(alias => {
    const res = GI_RESOURCE_ALIASES[alias];
    if (known.includes(res) && new RegExp(`\\b${giEscape(alias)}\\b`).test(lower) && !entities.some(e => e.kind === 'resource' && e.id === res)) {
      push({ kind: 'resource', id: res, label: res, matched: alias, confidence: 0.85, source: 'query' });
    }
  });

  // Infrastructure projects: distinctive title tokens + project-type words.
  const qWords = new Set(giWords(originalQuery));
  const regionTokens = new Set([...Object.keys(REGIONS).map(c => c.toLowerCase()), ...Object.keys(GI_REGION_ALIASES)]);
  const projectSignal = /\b(project|rail|railway|build|fund|funding|infrastructure|hub|plant|farm|cable|terminal|park|hydro|desal\w*|hydrogen|wind|corridor|hsr|high[\s-]?speed|construct|invest|mega|thing|tech|innovation|expansion)\b/.test(lower);
  const queryRegions = new Set(entities.filter(e => e.kind === 'region').map(e => e.id));
  const projectScores = (world.projects || []).map(p => {
    const tokens = Array.from(new Set(giWords(`${p.title} ${p.id.replace(/^infra_/, '').replace(/_/g, ' ')}`)))
      .filter(t => t.length > 2 && !GI_PROJECT_STOPWORDS.has(t) && !regionTokens.has(t));
    let score = tokens.filter(t => qWords.has(t)).length;
    if (/\bhsr\b|high[\s-]?speed/.test(lower) && /high[\s-]?speed/i.test(p.title)) score += 2;
    if (/\bsydney[\s-]+melbourne\b/.test(lower) && /sydney-melbourne/i.test(p.title)) score += 2;
    // Casual references ("the hydrogen thing in WA"): a matching region breaks ties between title hits.
    if (score > 0 && queryRegions.has(p.regionId)) score += 1;
    return { p, score };
  }).filter(x => x.score > 0 && (projectSignal || x.score >= 2)).sort((a, b) => b.score - a.score || a.p.id.localeCompare(b.p.id));
  if (projectScores.length) {
    const top = projectScores[0].score;
    const tied = projectScores.filter(x => x.score === top);
    if (tied.length === 1) {
      push({ kind: 'project', id: tied[0].p.id, label: tied[0].p.title, confidence: Math.min(0.95, 0.6 + 0.15 * top), source: 'query' });
    } else {
      ambiguous.push({ kind: 'project', phrase: 'project', options: tied.map(x => ({ kind: 'project' as const, id: x.p.id, label: x.p.title, confidence: 0.5, source: 'query' as const })) });
    }
  }

  // Contracts: id or two distinctive title tokens.
  (world.contracts || []).forEach(c => {
    const tokens = giWords(c.title).filter(t => t.length > 3 && !GI_TEXT_STOPWORDS.has(t) && t !== 'contract');
    const hits = tokens.filter(t => qWords.has(t)).length;
    if (lower.includes(c.id.toLowerCase()) || hits >= 2) push({ kind: 'contract', id: c.id, label: c.title, confidence: hits >= 2 ? 0.85 : 0.95, source: 'query' });
  });

  // Actors: names first, then roles.
  (world.actors || []).forEach(a => {
    if (a.relation === 'self') return;
    const nameWords = giWords(a.name).filter(w => w.length > 2 && w !== 'the');
    const firstWord = nameWords[0];
    if ((firstWord && firstWord !== 'ai' && qWords.has(firstWord)) || lower.includes(` ${a.name.toLowerCase()} `)) {
      push({ kind: 'actor', id: a.id, label: a.name, matched: firstWord, confidence: 0.95, source: 'query' });
    }
  });
  if (/\b(rival|opponent|enemy|the ai|computer)\b/.test(lower) && world.primaryRivalId && !entities.some(e => e.kind === 'actor' && e.id === world.primaryRivalId)) {
    const rival = world.actors.find(a => a.id === world.primaryRivalId);
    if (rival) push({ kind: 'actor', id: rival.id, label: rival.name, matched: 'rival', confidence: 0.85, source: 'query' });
  }
  if (/\b(teammate|partner|ally)\b/.test(lower) && world.teammateIds[0] && !entities.some(e => e.kind === 'actor' && world.teammateIds.includes(e.id))) {
    const mate = world.actors.find(a => a.id === world.teammateIds[0]);
    if (mate) push({ kind: 'actor', id: mate.id, label: mate.name, matched: 'teammate', confidence: 0.85, source: 'query' });
  }

  return { entities, ambiguous };
}

// ----------------------------------------------------------------------------
// 4. OPTIONS (actions the player is weighing), grounded in real rules
// ----------------------------------------------------------------------------

export type GIOptionKind = 'deposit' | 'travel' | 'sell' | 'sell_all' | 'buy' | 'loan' | 'work' | 'challenge' | 'fund_project' | 'accept_contract' | 'wait' | 'candidate' | 'region';

export interface GIOption {
  id: string;
  kind: GIOptionKind;
  label: string;
  regionId?: string;
  resource?: string;
  projectId?: string;
  contractId?: string;
  candidateId?: string;
  amount?: number;
  /** Canonical intent used for validation / simulation. Absent for 'wait' and bare 'region'. */
  intent?: GISimulationIntent;
  legal: boolean;
  blockReason: string | null;
  cashCost: number;
  apCost: number;
  prerequisite?: string | null;
  navigation?: IntentNavAction | null;
  /** GI 2.1: the parts of a combined option, in order. */
  combo?: GIOption[];
}

const GI_VERB_PATTERNS: Array<{ kind: GIOptionKind; re: RegExp }> = [
  { kind: 'deposit', re: /\b(defend|protect|reinforce|hold|deposit|secure)\b/ },
  { kind: 'travel', re: /\b(travel|go to|go into|move to|head to|head for|expand (to|into)|fly to|visit)\b/ },
  { kind: 'sell_all', re: /\bsell (all|everything)\b|\bliquidat/ },
  { kind: 'sell', re: /\bsell|selling\b/ },
  { kind: 'buy', re: /\b(buy|purchase)\b/ },
  { kind: 'loan', re: /\b(loan|borrow|credit)\b/ },
  { kind: 'work', re: /\bwork\b/ },
  { kind: 'challenge', re: /\bchallenge/ },
  { kind: 'fund_project', re: /\b(build|fund|invest in|construct)\b/ },
  { kind: 'accept_contract', re: /\baccept\b/ },
  { kind: 'wait', re: /\b(wait|do nothing|nothing|hold off|skip|don'?t do anything|do not do anything)\b/ }
];

/** Split "X or Y" / "X vs Y" into option clauses, preserving case (verb inherited from the first clause). */
export function splitGIOptionClauses(query: string): string[] {
  // Only the sentence that actually poses the choice is split; thousands separators are not commas.
  const cleaned = String(query || '').replace(/(\d),(\d{3})/g, '$1$2');
  const sentences = cleaned.split(/(?<=[.?!])\s+/).map(x => x.trim()).filter(Boolean);
  const choiceRe = /\b(or|vs\.?|versus|instead of|rather than|compared (to|with))\b/i;
  const sentence = [...sentences].reverse().find(x => choiceRe.test(x)) || '';
  // GI 2.1: in a long run-on message only the comma segment posing the choice (plus a short list
  // before it: "defend NSW, sell Iron Ore, or go to Victoria") is split into options.
  const segments = sentence.split(/,\s*/);
  const idx = segments.findIndex(seg => choiceRe.test(seg));
  let start = idx;
  while (start > 0 && segments[start - 1].trim().split(/\s+/).length <= 6 && !/\b(i am|i have|i want|i would|i've|i'm|so)\b/i.test(segments[start - 1])) start--;
  const choice = idx >= 0 ? segments.slice(start, idx + 1).join(', ') : sentence;
  const q = choice.replace(/[?!.]+/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/^(should i|do i|would it be better to|is it better to|which is better[:,]?|compare|is it smarter to)\s+/i, '');
  const parts = q.split(/\s+(?:or|vs\.?|versus|compared to|compared with|instead of|rather than)\s+|,\s*(?=\w)/i).map(s => s.trim()).filter(Boolean);
  return parts.length >= 2 ? parts.slice(0, 4) : [];
}

function giCandidateList(world: GIWorld): ContextualActionCandidate[] {
  const set = world.actionSet;
  return set ? [...set.ranked, ...set.blocked] : [];
}

function giApCost(world: GIWorld, actionType: string, fallback = 1): { ok: boolean; cost: number; reason?: string } {
  const v = world.tools.validateAp?.(actionType);
  if (v) return { ok: v.valid, cost: typeof v.apCost === 'number' ? v.apCost : fallback, reason: v.reason };
  const ap = world.player.apRemaining;
  return { ok: ap === null || ap >= fallback, cost: fallback, reason: ap !== null && ap < fallback ? `Needs ${fallback} AP (you have ${ap})` : undefined };
}

/** Build a grounded option for one clause. Legality mirrors the canonical UI / reducer rules. */
export function buildGIOption(kind: GIOptionKind, clause: string, world: GIWorld, ents: GIEntityRef[]): GIOption | null {
  const region = ents.find(e => e.kind === 'region');
  const resource = ents.find(e => e.kind === 'resource');
  const project = ents.find(e => e.kind === 'project');
  const contract = ents.find(e => e.kind === 'contract');
  const cash = world.player.money;
  const notTurn = world.isHumanTurn ? null : 'Not your turn';
  switch (kind) {
    case 'deposit': {
      if (!region) return null;
      const r = world.regions[region.id];
      if (!r) return null;
      const defending = r.controlledByPlayer;
      const amount = defending ? Math.max(0, Math.floor(world.defaultDepositAmount || 0)) : Math.max(0, r.playerCostToControl || 0);
      const ap = giApCost(world, 'region_deposit');
      let block: string | null = notTurn;
      let prerequisite: string | null = null;
      if (!block && world.negotiationMode) block = 'Negotiation mode is on — region control changes through proposals.';
      if (!block && !r.isHere) { block = `You must be in ${r.name} to deposit there.`; prerequisite = `Travel to ${r.name}${r.travelCost !== null ? ` ($${r.travelCost.toLocaleString('en-AU')})` : ''}`; }
      if (!block && !defending && cash < amount) block = `Taking control needs $${amount.toLocaleString('en-AU')} (you have $${cash.toLocaleString('en-AU')}).`;
      if (!block && defending && amount <= 0) block = 'Set a deposit amount in the region panel first.';
      if (!block && defending && cash < amount) block = `Your deposit amount is $${amount.toLocaleString('en-AU')} (you have $${cash.toLocaleString('en-AU')}).`;
      if (!block && !ap.ok) block = ap.reason || 'Not enough Action Points.';
      return {
        id: `opt_deposit_${r.code}`,
        kind,
        label: defending ? `Defend ${r.name}${amount > 0 ? ` (deposit $${amount.toLocaleString('en-AU')})` : ''}` : `Take control of ${r.name}`,
        regionId: r.code,
        amount,
        intent: amount > 0 ? { actionType: 'region_deposit', parameters: { region: r.code, regionCode: r.code, amount }, targetId: r.code, costEstimate: amount } : undefined,
        legal: !block,
        blockReason: block,
        cashCost: amount,
        apCost: ap.cost,
        prerequisite,
        navigation: navAction('map', 'Open Map')
      };
    }
    case 'travel': {
      if (!region) return null;
      const r = world.regions[region.id];
      if (!r) return null;
      const ap = giApCost(world, 'travel');
      const cost = r.travelCost ?? 0;
      let block: string | null = notTurn;
      if (!block && r.isHere) block = `You are already in ${r.name}.`;
      if (!block && cash < cost) block = `Travel costs $${cost.toLocaleString('en-AU')} (you have $${cash.toLocaleString('en-AU')}).`;
      if (!block && !ap.ok) block = ap.reason || 'Not enough Action Points.';
      return {
        id: `opt_travel_${r.code}`,
        kind,
        label: `Travel to ${r.name}`,
        regionId: r.code,
        intent: { actionType: 'travel', parameters: { region: r.code, destinationRegion: r.code, cost }, targetId: r.code, costEstimate: cost },
        legal: !block,
        blockReason: block,
        cashCost: cost,
        apCost: ap.cost,
        navigation: navAction('travel', 'Open Travel')
      };
    }
    case 'sell':
    case 'sell_all': {
      const inv = world.player.inventory;
      const all = kind === 'sell_all' || /\b(everything|all (my )?(resources|inventory|items))\b/.test(clause) || (!resource && /\b(resources|inventory|stuff|items|goods)\b/.test(clause));
      const targets = all ? Object.keys(inv) : (resource ? [resource.id] : []);
      if (!targets.length) return all ? { id: 'opt_sell_all', kind: 'sell_all', label: 'Sell everything', legal: false, blockReason: 'Your inventory is empty.', cashCost: 0, apCost: 1, navigation: navAction('market', 'Open Market') } : null;
      const qty = targets.reduce((s, t) => s + (inv[t] || 0), 0);
      const ap = giApCost(world, 'sell');
      let block: string | null = notTurn;
      if (!block && qty === 0) block = `You don't hold any ${targets.join(', ')}.`;
      if (!block && !ap.ok) block = ap.reason || 'Not enough Action Points.';
      const single = targets.length === 1 ? targets[0] : null;
      const sellIntent = (res: string): GISimulationIntent => ({
        actionType: 'sell',
        parameters: { item: res, resource: res, quantity: inv[res] || 0, ...(typeof world.market[res] === 'number' ? { unitPrice: world.market[res] } : {}) }
      });
      const heldTargets = targets.filter(t => (inv[t] || 0) > 0);
      return {
        id: all ? 'opt_sell_all' : `opt_sell_${single}`,
        kind: all ? 'sell_all' : 'sell',
        label: all ? 'Sell everything' : `Sell ${single}`,
        resource: single || undefined,
        amount: qty,
        intent: heldTargets.length === 1 ? sellIntent(heldTargets[0]) : heldTargets.length > 1 ? { actionType: 'sell', chain: heldTargets.map(sellIntent) } : undefined,
        legal: !block,
        blockReason: block,
        cashCost: 0,
        apCost: ap.cost,
        navigation: navAction('market', 'Open Market')
      };
    }
    case 'buy': {
      if (!resource) return null;
      const price = world.market[resource.id];
      const ap = giApCost(world, 'buy_market');
      let block: string | null = notTurn;
      if (!block && typeof price !== 'number') block = `No market price is available for ${resource.id}.`;
      if (!block && cash < price) block = `${resource.id} costs $${price.toLocaleString('en-AU')} (you have $${cash.toLocaleString('en-AU')}).`;
      if (!block && !ap.ok) block = ap.reason || 'Not enough Action Points.';
      return {
        id: `opt_buy_${resource.id}`,
        kind,
        label: `Buy ${resource.id}`,
        resource: resource.id,
        intent: typeof price === 'number' ? { actionType: 'buy_market', parameters: { item: resource.id, resource: resource.id, quantity: 1, unitPrice: price }, costEstimate: price } : undefined,
        legal: !block,
        blockReason: block,
        cashCost: typeof price === 'number' ? price : 0,
        apCost: ap.cost,
        navigation: navAction('resource_market', 'Open Resource Market')
      };
    }
    case 'fund_project': {
      if (!project) return null;
      const p = world.projects.find(x => x.id === project.id);
      if (!p) return null;
      const step = Math.min(p.fundingIncrement, Math.max(0, p.remaining));
      let block: string | null = notTurn;
      if (!block && (p.status === 'active' || p.remaining <= 0)) block = `${p.title} is already fully funded.`;
      if (!block && p.status === 'locked') block = `${p.title} is locked.`;
      if (!block && cash < step) block = `The smallest funding step is $${step.toLocaleString('en-AU')} (you have $${cash.toLocaleString('en-AU')}).`;
      if (world.settings?.worldSwitchedOff?.infra) block = v101WorldOffReason('infra'); // V10.1 (SECTION 20BI): not offered while the match has infrastructure switched off
      return {
        id: `opt_fund_${p.id}`,
        kind,
        label: `Fund ${p.title}`,
        projectId: p.id,
        amount: step,
        intent: step > 0 ? { actionType: 'invest_infrastructure_project', parameters: { projectId: p.id, amount: step, investmentAmount: step }, targetId: p.id, costEstimate: step } : undefined,
        legal: !block,
        blockReason: block,
        cashCost: step,
        apCost: 0,
        navigation: navAction('infrastructure', 'Open Infrastructure')
      };
    }
    case 'accept_contract': {
      if (!contract) return null;
      const c = world.contracts.find(x => x.id === contract.id);
      if (!c) return null;
      const block = (world.settings?.worldSwitchedOff?.contracts ? v101WorldOffReason('contracts') : null) || notTurn || c.blocker; // V10.1 (SECTION 20BI): not offered while the match has contracts switched off
      return {
        id: `opt_contract_${c.id}`,
        kind,
        label: `Accept ${c.title}`,
        contractId: c.id,
        legal: !block,
        blockReason: block,
        cashCost: c.requiredMoney || 0,
        apCost: 1,
        navigation: navAction('contracts', 'Open Contracts')
      };
    }
    case 'wait':
      return { id: 'opt_wait', kind, label: 'Wait / do nothing this turn', legal: true, blockReason: null, cashCost: 0, apCost: 0 };
    default: {
      // loan / work / challenge: only ever offered through the canonical candidate generator.
      const typeRe = kind === 'loan' ? /loan/ : kind === 'work' ? /^work$/ : /challenge/;
      const cand = giCandidateList(world).find(c => typeRe.test(c.actionType));
      if (!cand) return null;
      return {
        id: `opt_cand_${cand.id}`,
        kind: 'candidate',
        label: cand.label,
        candidateId: cand.id,
        intent: cand.execution?.kind === 'copilot_candidate'
          ? { actionType: cand.actionType, parameters: cand.execution.candidate?.parameters || {}, targetId: cand.execution.candidate?.targetId, costEstimate: cand.costEstimate || 0, randomOutcome: /challenge|double/.test(cand.actionType) }
          : undefined,
        legal: cand.legal && world.isHumanTurn,
        blockReason: cand.legal ? notTurn : cand.blockReason,
        cashCost: cand.costEstimate || 0,
        apCost: cand.apCost || 1,
        navigation: cand.navigation
      };
    }
  }
}

/** Two options taken in order as one choice ("sell Gold and defend NSW"); simulated as a chain. */
export function combineGIOptions(first: GIOption, second: GIOption): GIOption {
  const main = second.regionId ? second : first;
  const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
  // Cash raised by a sale can cover the next step, so only non-cash blockers carry over.
  const cashBlock = (o: GIOption) => Boolean(o.blockReason && /you have \$/.test(o.blockReason));
  const secondBlocked = !second.legal && !(first.kind === 'sell' || first.kind === 'sell_all' ? cashBlock(second) : false);
  return {
    ...main,
    id: `opt_combo_${first.id.replace(/^opt_/, '')}__${second.id.replace(/^opt_/, '')}`,
    label: `${first.label} and ${lower(second.label)}`,
    intent: { actionType: first.intent!.actionType, chain: [first.intent!, second.intent!] },
    legal: first.legal && !secondBlocked,
    blockReason: first.blockReason || (secondBlocked ? second.blockReason : null),
    cashCost: first.cashCost + second.cashCost,
    apCost: first.apCost + second.apCost,
    prerequisite: first.prerequisite || second.prerequisite || null,
    combo: [first, second]
  };
}

/** Rebuild an option the conversation already discussed (ids encode kind + target). */
export function rebuildGIOptionFromId(id: string, world: GIWorld): GIOption | null {
  const region = (code: string): GIEntityRef[] => (world.regions[code] ? [{ kind: 'region', id: code, label: world.regions[code].name, confidence: 1, source: 'context' }] : []);
  const res = (r: string): GIEntityRef[] => [{ kind: 'resource', id: r, label: r, confidence: 1, source: 'context' }];
  let m: RegExpMatchArray | null;
  if (id === 'opt_sell_all') return buildGIOption('sell_all', 'sell everything', world, []);
  if (id === 'opt_wait') return buildGIOption('wait', 'wait', world, []);
  if ((m = id.match(/^opt_deposit_(.+)$/))) return buildGIOption('deposit', 'defend', world, region(m[1]));
  if ((m = id.match(/^opt_travel_(.+)$/))) return buildGIOption('travel', 'travel', world, region(m[1]));
  if ((m = id.match(/^opt_sell_(.+)$/))) return buildGIOption('sell', 'sell', world, res(m[1]));
  if ((m = id.match(/^opt_buy_(.+)$/))) return buildGIOption('buy', 'buy', world, res(m[1]));
  if ((m = id.match(/^opt_fund_(.+)$/))) {
    const p = world.projects.find(x => x.id === m![1]);
    return p ? buildGIOption('fund_project', 'fund', world, [{ kind: 'project', id: p.id, label: p.title, confidence: 1, source: 'context' }]) : null;
  }
  if ((m = id.match(/^opt_cand_(.+)$/))) {
    const c = giCandidateList(world).find(x => x.id === m![1]);
    if (!c) return null;
    const kind: GIOptionKind = /loan/.test(c.actionType) ? 'loan' : /challenge/.test(c.actionType) ? 'challenge' : 'work';
    return buildGIOption(kind, c.actionType, world, []);
  }
  return null;
}

/** Resolve the options a question is weighing (explicit "X or Y", or a single action phrase). */
export function resolveGIOptions(query: string, world: GIWorld, contextEntities: GIEntityRef[]): GIOption[] {
  const clauses = splitGIOptionClauses(query);
  const list = clauses.length ? clauses : [String(query || '')];
  const options: GIOption[] = [];
  let inheritedVerb: GIOptionKind | null = null;
  for (const clause of list) {
    const { entities } = resolveGIEntities(clause, world);
    const ents = entities.length ? entities : (clauses.length ? [] : contextEntities);
    const lowerClause = clause.toLowerCase();
    const verb = GI_VERB_PATTERNS.find(v => v.re.test(lowerClause))?.kind || null;
    const kind = verb || inheritedVerb;
    if (verb && verb !== 'wait') inheritedVerb = verb;
    let opt: GIOption | null = null;
    if (kind) opt = buildGIOption(kind, lowerClause, world, ents);
    // GI 2.1: one option clause with two actions ("dump my gold and hold NSW") → one combined option.
    if (opt && clauses.length && /\band\b/.test(lowerClause)) {
      const combos = GI_VERB_PATTERNS.filter(v => ['sell', 'deposit', 'travel', 'buy'].includes(v.kind) && v.re.test(lowerClause))
        .map(v => ({ v, at: lowerClause.search(v.re) }))
        .filter(x => x.v.kind !== opt!.kind)
        .sort((a, b) => a.at - b.at);
      const other = combos[0] ? buildGIOption(combos[0].v.kind, lowerClause, world, ents) : null;
      if (other && other.intent && opt.intent) {
        const firstIsOther = combos[0].at < lowerClause.search(GI_VERB_PATTERNS.find(v => v.kind === opt!.kind)!.re);
        opt = combineGIOptions(firstIsOther ? other : opt, firstIsOther ? opt : other);
      }
    }
    if (!opt && clauses.length) {
      const region = ents.find(e => e.kind === 'region');
      const project = ents.find(e => e.kind === 'project');
      const resource = ents.find(e => e.kind === 'resource');
      if (project) opt = buildGIOption('fund_project', lowerClause, world, ents);
      else if (region) opt = { id: `opt_region_${region.id}`, kind: 'region', label: region.label, regionId: region.id, legal: true, blockReason: null, cashCost: 0, apCost: 0, navigation: navAction('map', 'Open Map') };
      else if (resource && inheritedVerb) opt = buildGIOption(inheritedVerb, lowerClause, world, ents);
    }
    if (opt && !options.some(o => o.id === opt!.id)) options.push(opt);
  }
  return options;
}

// ----------------------------------------------------------------------------
// 4B. GAME INTELLIGENCE 2.1 — NATURAL LANGUAGE UNDERSTANDING (meaning first)
// ----------------------------------------------------------------------------
// Raw language → normalizer → typo recovery → tokens → clauses → entities → verb families →
// semantic concepts → negation / modifiers → quantities → temporal / conditional → conversation
// repair + references → language semantic graph → capability scores → candidate interpretations
// → GISemanticFrame. The frame feeds the unchanged GI 2.0 planner (via GIQueryUnderstanding).
//
// Everything here is pure and deterministic: bounded static vocabularies, a per-world lexicon
// (memoised), small edit-distance candidate sets. No network, no randomness, no state mutation.
// Regex remains one signal among several (token sequences, token sets, concepts, entities, context).
// ----------------------------------------------------------------------------

export interface GIToken {
  /** Lower-case (possibly corrected) form used for matching. */
  t: string;
  /** Surface text shown back / used for case-sensitive codes. */
  raw: string;
  kind: 'word' | 'number' | 'money' | 'percent' | 'punct';
  /** Set when typo recovery replaced the original token. */
  correctedFrom?: string;
  /** Low-information conversational filler (never breaks a pattern). */
  filler?: boolean;
  /** Entity tag from the per-world lexicon. */
  entity?: GIEntityRef;
  /** Position in the token stream. */
  i: number;
}

export type GIClauseMarker = 'and' | 'but' | 'because' | 'so' | 'if' | 'unless' | 'otherwise' | 'then' | 'without' | 'though' | 'until' | 'once' | 'before' | 'after' | 'while' | 'or' | null;

export interface GIClause {
  index: number;
  text: string;
  tokens: GIToken[];
  marker: GIClauseMarker;
  form: 'question' | 'imperative' | 'statement' | 'fragment';
  /** Sentence number (punctuation-delimited) the clause belongs to. */
  sentence: number;
}

export type GIConceptId =
  | 'liquidity_low' | 'need_cash' | 'region_threat' | 'rival_advantage' | 'recommendation_request' | 'severity'
  | 'diagnosis_request' | 'protect_long_term' | 'urgency' | 'worth_question' | 'implicit_comparison' | 'explain_request'
  | 'continue_plan' | 'debt_existing' | 'afford_question' | 'wait_option' | 'status_request' | 'plan_request'
  | 'win_path' | 'rules_question' | 'history_request' | 'prediction_request' | 'teammate_question' | 'system_question'
  | 'style_concise' | 'style_detailed' | 'style_math' | 'style_direct' | 'style_expanded';

export interface GIConceptHit {
  id: GIConceptId;
  clause: number;
  weight: number;
  evidence: string;
  /** GI 2.1 robustness: the proposition's polarity; negated propositions never activate reasoning. */
  polarity?: GISemanticPolarity;
  negated?: boolean;
  /** Token span of the match inside its clause. */
  start?: number;
  end?: number;
  /** Who the proposition is about ('player', an actor id, 'other', or unspecified). */
  agentId?: string | null;
  actorId?: string;
  regionId?: string;
}

export type GIVerbFamily = 'sell' | 'travel' | 'defend' | 'borrow' | 'fund' | 'buy' | 'wait' | 'work' | 'leave' | 'take_control_region' | 'accept_contract' | 'challenge';

export interface GILanguageAction {
  family: GIVerbFamily;
  clause: number;
  /** Surface words that triggered the family. */
  surface: string;
  negated: boolean;
  regionId?: string;
  resource?: string;
  projectId?: string;
  amount?: GIQuantity | null;
  /** Order in a composed multi-action request ("… then …"). */
  step: number;
  contractId?: string;
  polarity?: GISemanticPolarity;
  /** Token span of the verb phrase in its clause. */
  startToken?: number;
  endToken?: number;
  /** Who performs it: 'player' by default, or a named actor ("have Riley defend VIC"). */
  agentId?: string;
  /** Nearest compatible entity candidates with binding scores (diagnostics). */
  candidates?: string[];
  /** How certain the action ↔ target binding is (separate from language confidence). */
  attachmentConfidence?: number;
  /** A per-step condition ("… then go Victoria if Riley backs off"). */
  condition?: GICondition['trigger'] | null;
}

export type GIConstraintPolicy = 'required' | 'preferred' | 'allowed' | 'avoid' | 'forbidden' | 'fallback_only' | 'minimum' | 'maximum' | 'before' | 'after' | 'until' | 'unless';

export interface GIConstraint {
  subject: 'loan' | 'sell' | 'travel' | 'leave' | 'fund' | 'spend' | 'cash_floor' | 'cash_ceiling' | 'deposit';
  target?: string;
  policy: GIConstraintPolicy;
  /** 1 = hard (forbidden / required), lower = softer preference. */
  strength: number;
  amount?: GIQuantity | null;
  clause: number;
  evidence: string;
}

export interface GIQuantity {
  raw: string;
  unit: '$' | '%' | 'regions' | 'turns' | 'actions' | 'units';
  /** Absolute value when known at parse time. */
  value: number | null;
  /** Fraction (0–1) of a live reference, resolved against current state at plan time — never frozen. */
  fraction?: number;
  relativeTo?: 'cash';
  approx: boolean;
  bound: 'exact' | 'min' | 'max';
  additional: boolean;
  role: 'target' | 'floor' | 'ceiling' | 'state' | 'horizon' | 'count' | 'amount';
  clause: number;
}

export interface GITemporalConstraint {
  kind: 'urgency' | 'horizon' | 'before' | 'after' | 'until' | 'long_term' | 'deadline';
  event?: 'rival_turn' | 'end_turn' | 'contract_expiry' | 'contract_payout' | 'cash_reached' | 'region_control' | 'end_of_game';
  unit?: 'action' | 'turn';
  count?: number;
  regionId?: string;
  amount?: number;
  evidence: string;
}

export interface GICondition {
  ifText: string;
  trigger: { actorId?: string; regionId?: string; event: 'rival_moves' | 'rival_attacks' | 'rival_retreats' | 'pressure_critical' | 'cash' | 'region_lost' | 'contract' | 'other'; amount?: number };
  then: GILanguageAction[];
  otherwise: GILanguageAction[];
  /** True when the then-part is an instruction (a conditional strategy), not a hypothetical question. */
  isStrategy: boolean;
}

export interface GIGoal {
  kind: 'cash_increase' | 'cash_reach' | 'regions_reach' | 'retain_region' | 'take_region' | 'prevent_loss' | 'win' | 'recover';
  amount?: GIQuantity | null;
  regionId?: string;
  count?: number;
  priority: 'normal' | 'high' | 'very_high';
  deadline?: 'end_of_game' | null;
  evidence: string;
}

export interface GIThreat {
  regionId: string | null;
  actorId: string | null;
  /** 'uncertain' for "Riley might attack NSW" (a possible, not an asserted, threat). */
  polarity?: GISemanticPolarity;
  /** True when the actor was inferred (e.g. "protect NSW" with only one rival). */
  inferredActor: boolean;
  urgency: 'immediate' | 'soon' | 'normal';
  evidence: string;
}

export interface GIProblem {
  kind: 'low_liquidity' | 'rival_advantage' | 'region_threat' | 'debt' | 'behind';
  evidence: string;
  /** Player claim ("only $700 left") — a hypothesis to verify against the game, never a fact. */
  claimedAmount?: number | null;
}

export type GIRepairOp = 'replace_entity' | 'replace_timeframe' | 'replace_horizon' | 'negate_option' | 'remove_constraint' | 'add_constraint' | 'change_goal' | 'cancel' | 'return_topic' | 'shift_focus' | 'continue';

export interface GIConversationRepair {
  op: GIRepairOp;
  detail: string;
  /** The previous question rewritten with the repair applied (re-run through the whole pipeline). */
  rewrittenQuery: string | null;
  horizon?: { unit: 'action' | 'turn'; count: number } | null;
}

export type GIResponseStyle = 'standard' | 'concise' | 'detailed' | 'math' | 'direct' | 'expanded';

export interface GILanguageGraph {
  nodes: Array<{ id: string; kind: 'player' | 'actor' | 'region' | 'resource' | 'project' | 'concept' | 'goal'; label: string }>;
  edges: Array<{ from: string; to: string; relation: 'threatens_control_of' | 'needs' | 'forbids' | 'avoids' | 'allows' | 'falls_back_on' | 'wants_to_prevent' | 'wants' | 'considers' | 'holds' | 'hypothesises' }>;
}

export interface GICandidateInterpretation {
  id: string;
  label: string;
  capability: GICapability;
  confidence: number;
  /** A rewritten, unambiguous question the player can pick. */
  query: string;
}

export interface GIConfidenceDimensions {
  /** GI 2.1 robustness: how certain the action ↔ entity bindings are (separate from wording). */
  attachmentConfidence?: number;
  languageConfidence: number;
  entityConfidence: number;
  referenceConfidence: number;
  semanticFrameConfidence: number;
  planConfidence?: number;
  evidenceConfidence?: number;
  finalAnswerConfidence?: number;
}

/** A bound relation between a subject and a thing it affects ("Riley → threatens → NSW"). */
export interface GILanguageRelation {
  subjectId: string;
  relation: 'threatens' | 'economy_task' | 'low_liquidity' | 'action';
  objectId?: string | null;
  family?: GIVerbFamily;
  polarity: GISemanticPolarity;
  negated: boolean;
  clause: number;
}

export interface GISemanticFrame {
  /** Every detected proposition with its polarity (negated ones stay available but never activate reasoning). */
  propositions: GIConceptHit[];
  /** Subject-bound relations — each actor is attached only to what it actually does. */
  relations: GILanguageRelation[];
  originalQuery: string;
  normalizedText: string;
  /** Typo-corrected, contraction-expanded text (original case kept for untouched tokens). */
  canonicalText: string;
  /** canonicalText with verb synonyms mapped to canonical verbs (used for option building only). */
  optionText: string;
  corrections: Array<{ from: string; to: string; distance: number }>;
  uncorrected: Array<{ token: string; candidates: string[] }>;
  clauses: GIClause[];
  concepts: GIConceptHit[];
  requestKinds: Array<'recommendation' | 'diagnosis' | 'severity' | 'comparison' | 'simulation' | 'plan' | 'status' | 'explanation' | 'affordability' | 'confirmation' | 'prediction' | 'history' | 'rules' | 'control'>;
  goals: GIGoal[];
  problems: GIProblem[];
  threats: GIThreat[];
  entities: GIEntityRef[];
  actions: GILanguageAction[];
  constraints: GIConstraint[];
  preferences: GIConstraint[];
  conditions: GICondition[];
  time: GITemporalConstraint[];
  quantities: GIQuantity[];
  comparisons: Array<{ kind: 'explicit' | 'implicit'; options: string[]; evidence: string }>;
  negations: Array<{ clause: number; scope: string }>;
  references: string[];
  hypotheses: Array<{ text: string; kind: 'causal' | 'correlation' | 'sequence' }>;
  conversationRepair: GIConversationRepair | null;
  /** GI 2.1 strategic reading per clause (consumed by the GI3 strategy compiler). */
  strategic?: GIStrategicReading[];
  style: GIResponseStyle;
  isQuestion: boolean;
  /** Fragment / statement with no explicit question ("only $700 left"). */
  implicit: boolean;
  capabilityScores: Partial<Record<GICapability, number>>;
  alternativeFrames: GICandidateInterpretation[];
  graph: GILanguageGraph;
  confidence: GIConfidenceDimensions;
}

// ---- Static language registries --------------------------------------------------------

/** Contractions, slang and shorthand → canonical words (applied on whole words, case-insensitive). */
const GI_SHORTHAND: Array<[RegExp, string]> = [
  [/[’‘]/g, "'"], [/[“”]/g, '"'],
  [/\s*(?:→|->|=>)\s*/g, ' going for '],
  [/\bw\/o\b/gi, 'without'], [/\bw\//gi, 'with '], [/\bb\/c\b/gi, 'because'], [/&/g, ' and '],
  [/\bi\s?'?m\b/gi, 'i am'], [/\bi\s?'?ve\b/gi, 'i have'], [/\bi'?d (rather|prefer|like|say|do|go)\b/gi, 'i would $1'], [/\bi'd\b/gi, 'i would'], [/\bi'll\b/gi, 'i will'],
  [/\b(do|does|did|is|are|was|were|have|has|had|should|would|could|must)n'?t\b/gi, '$1 not'],
  [/\bcan'?t\b/gi, 'can not'], [/\bcannot\b/gi, 'can not'], [/\bwon'?t\b/gi, 'will not'], [/\bain'?t\b/gi, 'is not'],
  [/\bwanna\b/gi, 'want to'], [/\bgonna\b/gi, 'going to'], [/\bgotta\b/gi, 'got to'], [/\bhafta\b/gi, 'have to'],
  [/\b(boutta|bouta|abt to|finna)\b/gi, 'about to'], [/\btryna\b/gi, 'trying to'], [/\bkinda\b/gi, 'kind of'], [/\bsorta\b/gi, 'sort of'],
  [/\blemme\b/gi, 'let me'], [/\bgimme\b/gi, 'give me'], [/\b(cuz|coz|cos|bc)\b/gi, 'because'], [/\btho\b/gi, 'though'],
  [/\brn\b/gi, 'right now'], [/\bpl[sz]\b/gi, 'please'], [/\bthx\b/gi, 'thanks'], [/\bu\b/gi, 'you'], [/\bur\b/gi, 'your'], [/\br\b/gi, 'are'],
[/\bsmth\b/gi, 'something'], [/\brly\b/gi, 'really'], [/\bprob\b/gi, 'probably'], [/\bnvm\b/gi, 'never mind'],
  [/\b(what|how|where|who|that|there|it|he|she)'?s\b/gi, (m: string) => `${m.replace(/'?s$/i, '')} is`] as any,
  [/\bwhats\b/gi, 'what is'], [/\bthats\b/gi, 'that is'], [/\btheres\b/gi, 'there is'],
  [/\b(they|you|we)'?re\b/gi, '$1 are'], [/\bthey'?ve\b/gi, 'they have'],
  [/\binfra\b/gi, 'infrastructure'], [/\bco[\s-]?pilot\b/gi, 'copilot'], [/\bauto[\s-]?pilot\b/gi, 'autopilot']
];

/** Conversational filler: low-information tokens that never break a phrase pattern. */
const GI_FILLER_WORDS = new Set(['bro', 'bruh', 'dude', 'man', 'mate', 'honestly', 'like', 'basically', 'maybe', 'kind', 'sort', 'of_filler', 'just', 'really', 'okay', 'ok', 'um', 'uh', 'uhh', 'umm', 'hmm', 'lol', 'lmao', 'please', 'literally', 'tbh', 'ngl', 'imo', 'yeah', 'yo', 'hey', 'well', 'anyway', 'anyways', 'even', 'actually', 'so', 'pretty', 'super', 'totally', 'seriously', 'genuinely', 'thanks', 'fr', 'lowkey', 'highkey', 'guess', 'think', 'reckon', 'probably', 'here', 'idk', 'dunno']);

/** Words never corrected by typo recovery (common English that sits close to game vocabulary). */
const GI_ENGLISH_LEXICON = new Set((('a an the and or but if so as at by for from in into of on onto to up down out off over under with without about above after again against all almost also always am any are around away back be because been before being below between both can could did do does doing done each else enough ever every few first for get gets getting give go goes going gone good got great had has have having he her here him his how i if in is it its just keep kept know last least leave left less let like little long look lot make many may me might mine more most much must my need never new next no nor not now of off ok okay old once one only or other our out over own part put quite rather really right said same say see she should show since so some something soon still stop such sure take taken tell than that the their them then there these they thing things think this those though through till time to too try turn turns two under until up upon us use used very want was way we well were what when where which while who whom whose why will win with would yes yet you your yours ' +
  'hold told sold cold bold fold gone done tone bone none home hole role whole goal coal load lead read real deal meal heal steal seal sell tell well fell bell cell shell spell yell sale self help held hell fill fall call wall tall ball mall hall cash case cast crash rash wash wish dish fish fail mail tail rain rail pain gain main wait want what went west best rest test next text lost cost most post host fund find fine mine line nine wine kind mind bind find wind band hand land sand stand plan plant play clay pay day way say stay may lay ray bay buy guy boy toy joy money honey funny sunny bunny above below broke broken spoke stroke smoke choke poke joke woke rival arrival trial trail train brain grain drain strain chain bank tank rank thank frank drink think thing things sing ring bring king wing ask task mask risk disk desk loan lean mean clean bean move more mode made make lake take sake cake wake fake bake came game name same flame frame blame claim chain plane lane sane cane vane region legion reason season teams team steam stream dream cream seem seen keen been green queen screen free tree three agree degree deep keep sleep steep sheep cheap chip ship shop stop top drop crop prop hop pop mop cop copy happy worth north south earth birth fourth forth victory story history plus minus bonus focus house horse course source force forces price prize pride ride side wide hide tide guide slide area idea ideas often after later early earlier soon sooner going doing being seeing saying playing paying losing using making taking having getting spending sending ending bending lending mending defending protecting selling buying travelling traveling borrowing building funding investing waiting working winning ' +
  'change changes changed changing handle handles handled handling doing done allowed allow focus focused focusing spend spends spent earn earns earned farm farms farming switch swap swapped reserve reserved untouched safe safely team teams plan plans planned planning fallback allocated allocation track tracking still whole else help helps helped helping come comes coming push pushes pushed pushing both each other others someone something anything nothing everything whatever wherever whenever myself yourself himself herself itself ourselves themselves able unable ready steady about around across along among behind beside between beyond during except inside outside toward towards within without upon until unless whether either neither since though although because therefore however otherwise instead actually basically probably maybe perhaps really truly quite rather very much many more most less least few several enough plenty whole half quarter double triple single first second third last next previous current recent latest early late soon later now then today tonight tomorrow yesterday week weeks month months year years turn turns round rounds day days game games match matches player players partner partners teammate teammates rival rivals enemy enemies opponent opponents leader leaders member members role roles task tasks job jobs goal goals mission missions objective objectives strategy strategies region regions state states money cash income profit profits loss losses cost costs price prices value values budget budgets fund funds treasury governor governance overseer auditor contract contracts project projects resource resources market markets deposit deposits travel trip trips move moves action actions step steps order orders choice choices option options chance chances risk risks threat threats pressure pressures problem problems issue issues reason reasons idea ideas answer answers question questions').split(/\s+/)));

/** Game vocabulary eligible as typo-recovery targets (static part; names are added per world). */
const GI_STATIC_VOCAB = ('should would could what where which afford defend protect travel borrow loan loans sell selling build fund invest deposit compare better worth money cash region regions control rival teammate opponent strategy economy recommend happen happens simulate infrastructure contract contracts project projects expedition expeditions market resource resources inventory reserve broke threat autonomous assistant advisor manual rescue copilot autopilot guardian treasury governor overseer governance memory ledger objective objectives victory winning losing afford affordable enough recover recovery defending protecting travelling borrowing funding investing waiting explain because instead without anything everything something mining hydrogen railway rail island islands territory territories deposit deposits challenge challenges equipment scenario campaign').split(/\s+/);

const GI_NUMBER_WORD_VALUES: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100
};

/** Canonical verb families (phrases are token sequences; the first word may be a regex-free alternation). */
const GI_VERB_FAMILY_PHRASES: Array<{ family: GIVerbFamily; phrases: string[] }> = [
  { family: 'sell', phrases: ['sell', 'selling', 'sold', 'dump', 'dumping', 'liquidate', 'liquidating', 'offload', 'offloading', 'unload', 'unloading', 'cash out', 'cash in', 'get rid of', 'convert to cash', 'flip my'] },
  { family: 'borrow', phrases: ['borrow', 'borrowing', 'take a loan', 'take out a loan', 'take another loan', 'take loans', 'loan', 'loans', 'debt', 'credit', 'financing', 'take out financing'] },
  { family: 'defend', phrases: ['defend', 'defending', 'defended', 'protect', 'protected', 'protecting', 'hold', 'holding', 'secure', 'save', 'keep', 'shore up', 'reinforce', 'stop them taking', 'stop them getting', 'deposit', 'put money into', 'put money in', 'put <money> into', 'put <money> in', 'drop <money> into', 'deposit <money> in'] },
  { family: 'travel', phrases: ['travel', 'travelling', 'traveling', 'go to', 'go into', 'go', 'going to', 'move to', 'head to', 'head over to', 'head for', 'head over', 'leave for', 'get to', 'make my way to', 'bounce to', 'fly to', 'visit', 'try', 'go after', 'expand to', 'expand into', 'push into', 'going', 'head', 'heading', 'bounce', 'fly', 'move', 'moving'] },
  { family: 'leave', phrases: ['leave', 'leaving', 'abandon', 'give up on', 'walk away from'] },
  { family: 'fund', phrases: ['build', 'building', 'construct', 'fund', 'funding', 'invest in', 'investing in', 'put money into', 'finish', 'finance', 'spend on', 'spending on', 'spending all that money on'] },
  { family: 'buy', phrases: ['buy', 'buying', 'purchase', 'pick up'] },
  { family: 'wait', phrases: ['wait', 'waiting', 'hold off', 'do nothing', 'skip'] },
  { family: 'work', phrases: ['work', 'working', 'wages'] },
  { family: 'challenge', phrases: ['challenge', 'challenges'] },
  { family: 'accept_contract', phrases: ['accept', 'take the contract', 'take that contract', 'sign'] }
];

/**
 * Semantic concept registry. Patterns are token sequences over the normalised stream:
 *  word | a|b|c alternatives | word? optional | <region> <actor> <rival> <resource> <project> <money> <num> slots | * (0–3 any tokens).
 * Filler tokens between elements are skipped for free; up to one other gap token is allowed.
 */
const GI_SEMANTIC_CONCEPTS: Array<{ id: GIConceptId; weight: number; patterns: string[] }> = [
  { id: 'liquidity_low', weight: 1, patterns: [
    'broke', 'skint', 'poor', 'strapped', 'nearly|almost|basically broke',
    'low|short|light|tight on|of cash|money|funds', 'out of cash|money|funds', 'running|run out of cash|money|funds', 'running low', 'running dry',
    'no|zero cash|money|funds', 'barely|hardly any cash|money|funds', 'barely|hardly have * money|cash|anything', 'not much cash|money|left', 'do not have much cash|money',
    'cash|money|funds is|are|looks low|gone|tight|cooked|dry|thin|short|basically|nearly|almost', 'low cash|money|funds', 'cooked on cash|money', 'cash|money problem|problems|issues|crunch',
    'only <money> left', 'only <money>', 'down to <money>', 'just <money> left', '<money> left', 'little cash|money', 'cash|money is * gone', 'can not afford anything'
  ] },
  { id: 'need_cash', weight: 0.9, patterns: [
    'building|making|earning|farming|generating|raising cash|money|income', 'focus * on * making|earning|farming|generating money|cash|income', 'make|earn|farm the? money|cash|income',
    'need|want|get|make|raise|find|earn more? cash|money|funds', 'need <money>', 'make|get|raise|earn me? another|more|extra? <money>', 'get me above|over|to <money>',
    'money|cash asap', 'how do|can i make|get|raise|earn * money|cash|<money>', 'fastest way to get|make|raise'
  ] },
  { id: 'region_threat', weight: 1, patterns: [
    '<actor> * take|taking|takes|took|flip|flipping|flips|grab|grabbing|steal|stealing|overtake|overtaking|contest|contesting|attack|attacking|attacks|threaten|threatening|threatens|catching|pushing|push|move|moves|moving|going|coming * <region>',
    '<actor> * putting|pouring|dumping money|cash into|in <region>', '<actor> keeps * putting money into <region>',
    '<actor> * almost|nearly * own|owns|got|has|have|control|controls|controlling|there|getting', '<actor> * close|closing * in <region>',
    '<region> * slipping|trouble|danger|contested|threatened|exposed|risk|attack|almost|nearly|flipping|going', '<region> is almost|nearly <actor>',
    'losing|lose|lost * <region>', 'about to lose', 'getting overtaken', 'overtaken', 'losing control', 'stop <actor> * taking|getting|flipping|grabbing',
    'stop them * taking|getting', '<actor> is catching * me', 'they|them|he|she * taking|flipping|stealing|grabbing|attacking|contesting <region>',
    '<actor> * pressuring|pressures|pressure|pushing|pushes|squeezing|targeting|targets * <region>', '<region> is * under pressure', 'pressure on <region>'
  ] },
  { id: 'rival_advantage', weight: 0.9, patterns: [
    '<actor> * cooking|beating|crushing|destroying|smashing|outpacing|winning|ahead', '<actor> is * pulling ahead', 'behind <actor>', 'losing to <actor>',
    '<actor> has * more regions|money|cash', '<actor> has <num> regions'
  ] },
  { id: 'recommendation_request', weight: 1, patterns: [
    'what * should * do', 'what should i', 'what now', 'now what', 'best move|play|option|action|choice', 'what is the play|move|call|plan',
    'what is my move|play|best', 'any ideas', 'help', 'help me', 'what would you do', 'what makes sense', 'makes the most sense', 'where do i go from here',
    'what can i do', 'what do i do', 'what to do', 'tell me what to do', 'recommend', 'recommendation', 'advice', 'suggest', 'suggestion', 'next move|step',
    'how do|can|should i stop|fix|recover|protect|save|defend|hold|keep|win|beat|handle|deal', 'what are my options', 'what are my choices', 'what is best', 'what is smartest', 'your call', 'what do you think', 'should i', 'do you think i should', 'is it smart to', 'is it better to'
  ] },
  { id: 'severity', weight: 1, patterns: [
    'am i screwed|cooked|done|finished|doomed|toast|dead|losing', 'how bad', 'can i still win', 'still win', 'recoverable', 'can i recover', 'clutch', 'how much trouble',
    'is it over', 'is this over', 'can i come back', 'am i in trouble', 'is it hopeless', 'any chance'
  ] },
  { id: 'diagnosis_request', weight: 1, patterns: [
    'what is killing|hurting|holding back * me', 'what is wrong', 'why am i losing|behind|broke|stuck', 'biggest problem|issue|threat|weakness', 'what am i doing wrong',
    'where am i going wrong', 'what went wrong', 'why is my', 'why do i keep', 'always running out', 'keep running out'
  ] },
  { id: 'protect_long_term', weight: 0.8, patterns: [
    'without screwing|hurting|ruining|wrecking|killing|damaging|breaking|risking|sacrificing * later|future|long|plan|myself|position|chances|strategy|goal',
    'long term', 'long run', 'for later', 'later on', 'not hurt|hurting my plan|future|position', 'safe for later', 'without going broke'
  ] },
  { id: 'urgency', weight: 0.6, patterns: ['right now', 'now', 'asap', 'as soon as possible', 'immediately', 'this turn', 'quick', 'quickly', 'fast', 'urgent', 'urgently', 'about to', 'soon', 'hurry'] },
  { id: 'worth_question', weight: 0.9, patterns: ['worth it', 'worth', 'even worth', 'worthwhile', 'pay off', 'pays off', 'good deal'] },
  { id: 'implicit_comparison', weight: 0.8, patterns: ['=better off', 'would * be smarter|better|wiser|safer', 'instead', '=rather than', '=or just', '=why not just', '=why not', '=smarter to', '=better to', 'versus', 'vs'] },
  { id: 'explain_request', weight: 0.7, patterns: ['why', 'explain', 'how come', 'what does * mean', 'reason'] },
  { id: 'continue_plan', weight: 0.9, patterns: ['and then', 'then what', 'what next', 'after that', 'what after', 'next step after'] },
  { id: 'debt_existing', weight: 0.7, patterns: ['already have|got * debt|loan|loans', 'in debt', 'my debt|loans', 'owe'] },
  { id: 'afford_question', weight: 1, patterns: ['afford', 'can i pay for', 'enough for', 'enough money|cash for', 'do i have enough'] },
  { id: 'wait_option', weight: 0.7, patterns: ['wait', 'waiting', 'hold off', 'do nothing', 'sit tight'] },
  { id: 'status_request', weight: 0.8, patterns: ['how much money|cash|ap', 'how many * ap|action points|actions', '=my cash|money|balance', 'where am i', 'what do i have', 'how much ap'] },
  { id: 'plan_request', weight: 0.9, patterns: ['plan', 'step by step', 'sequence', 'roadmap', 'over the next', 'path to', '<num> action|move|step|turn plan'] },
  { id: 'win_path', weight: 0.8, patterns: ['how do i win', 'path to victory', 'win condition', 'focus on to win', 'get to <num> regions', 'reach <num> regions', 'win this'] },
  { id: 'history_request', weight: 0.8, patterns: ['last turn', 'what happened', 'recently', 'lately', 'history', 'been doing', 'has been'] },
  { id: 'prediction_request', weight: 0.8, patterns: ['will <actor>', 'is <actor> going to', 'going to attack|move|take', 'next turn', 'likely', 'predict', 'planning to'] },
  { id: 'teammate_question', weight: 0.9, patterns: ['teammate', 'partner', 'ally', 'team plan', 'my team'] },
  { id: 'system_question', weight: 0.8, patterns: ['treasury', 'economy governor', 'governor', 'governance', 'overseer', 'guardian', 'auto mode', 'automode', 'ai memory', 'memory', 'activity ledger', 'ledger', 'expedition', 'expeditions', 'scenario', 'campaign', 'approval', 'approvals'] },
  { id: 'style_concise', weight: 1, patterns: ['quick answer', 'short version', 'short answer', 'tldr', 'tl dr', 'briefly', 'in short', 'one line', 'keep it short', 'quickly tell'] },
  { id: 'style_detailed', weight: 1, patterns: ['explain it', 'in detail', 'detailed', 'walk me through', 'break it down', 'break down', 'full breakdown', 'explain fully'] },
  { id: 'style_math', weight: 1, patterns: ['show me the math', 'show the math', 'the math', 'show me the numbers', 'show the numbers', 'with numbers', 'numbers please', 'crunch the numbers'] },
  { id: 'style_direct', weight: 1, patterns: ['just tell me what to do', 'just tell me', 'bottom line', 'straight answer', 'just the answer'] },
  { id: 'style_expanded', weight: 1, patterns: ['every option', 'all options', 'all my options', 'all the options', 'every possible', 'all possible', 'all choices', 'every choice'] }
];

const GI_QUESTION_START = /^(what|why|how|where|when|which|who|whose|should|would|could|can|do|does|did|is|are|am|will|was|were|has|have|any|shall)\b/;

// ---- Small deterministic string utilities -----------------------------------------------

/** Optimal-string-alignment Damerau-Levenshtein distance with an early-exit bound. */
export function giEditDistance(a: string, b: string, max = 3): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = [];
  for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
      d[i][j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length][b.length];
}

function giTypoBudget(len: number): number {
  if (len < 4) return 0;
  if (len < 8) return 1;
  return 2;
}

// ---- Per-world lexicon (memoised) --------------------------------------------------------

interface GILexicon {
  key: string;
  /** Surface form (lower case, 1–4 words) → entity. */
  surfaces: Map<string, GIEntityRef>;
  maxWords: number;
  /** Fuzzy targets: word → canonical surface (lower case) and optional entity. */
  vocab: Map<string, GIEntityRef | null>;
  vocabList: string[];
}

let giLexiconCache: GILexicon | null = null;

export function buildGILexicon(world: GIWorld): GILexicon {
  const key = [
    world.actors.map(a => `${a.id}:${a.name}:${a.relation}`).join(','),
    world.projects.map(p => p.id).join(','),
    Object.keys(world.market || {}).join(','),
    Object.keys(world.player.inventory || {}).join(','),
    world.contracts.map(c => c.id).join(',')
  ].join('|');
  if (giLexiconCache && giLexiconCache.key === key) return giLexiconCache;
  const surfaces = new Map<string, GIEntityRef>();
  const vocab = new Map<string, GIEntityRef | null>();
  const addSurface = (s: string, ref: GIEntityRef) => { const k = s.toLowerCase().trim(); if (k && !surfaces.has(k)) surfaces.set(k, ref); };
  const addVocab = (w: string, ref: GIEntityRef | null) => { const k = w.toLowerCase(); if (k.length >= 4 && !vocab.has(k)) vocab.set(k, ref); };
  GI_STATIC_VOCAB.forEach(w => addVocab(w, null));
  GI_SEMANTIC_CONCEPTS.forEach(c => c.patterns.forEach(p => p.split(/\s+/).forEach(el => el.split('|').forEach(w => { if (/^[a-z]+$/.test(w.replace(/\?$/, ''))) addVocab(w.replace(/\?$/, ''), null); }))));
  GI_VERB_FAMILY_PHRASES.forEach(f => f.phrases.forEach(p => p.split(/\s+/).forEach(w => addVocab(w, null))));
  Object.keys(GI_REGION_ALIASES).forEach(alias => {
    const code = GI_REGION_ALIASES[alias];
    if (!REGIONS[code]) return;
    const ref: GIEntityRef = { kind: 'region', id: code, label: REGIONS[code].name || code, matched: alias, confidence: 0.97, source: 'query' };
    addSurface(alias, ref);
    alias.split(/\s+/).forEach(w => { if (!['new', 'south', 'north', 'western', 'northern', 'australia', 'australian', 'capital', 'territory', 'gold', 'coast', 'wales'].includes(w)) addVocab(w, ref); });
  });
  ['nsw', 'vic', 'qld', 'tas'].forEach(c => { const code = c.toUpperCase(); if (REGIONS[code]) addSurface(c, { kind: 'region', id: code, label: REGIONS[code].name || code, matched: c, confidence: 0.97, source: 'query' }); });
  giTerritoryAliases().forEach(({ alias, code }) => {
    const ref: GIEntityRef = { kind: 'region', id: code, label: getGILocationName(code), matched: alias, confidence: 0.93, source: 'query' };
    addSurface(alias, ref);
    if (!alias.includes(' ')) addVocab(alias, ref);
  });
  listGIKnownResources(world).forEach(res => {
    const ref: GIEntityRef = { kind: 'resource', id: res, label: res, matched: res.toLowerCase(), confidence: 0.95, source: 'query' };
    addSurface(res, ref);
    if (res.toLowerCase().endsWith('s')) addSurface(res.slice(0, -1), ref);
    res.split(/\s+/).forEach(w => addVocab(w, res.includes(' ') ? null : ref));
  });
  Object.keys(GI_RESOURCE_ALIASES).forEach(alias => {
    const res = GI_RESOURCE_ALIASES[alias];
    addSurface(alias, { kind: 'resource', id: res, label: res, matched: alias, confidence: 0.85, source: 'query' });
  });
  world.actors.forEach(a => {
    if (a.relation === 'self') return;
    const ref: GIEntityRef = { kind: 'actor', id: a.id, label: a.name, matched: a.name.toLowerCase(), confidence: 0.95, source: 'query' };
    addSurface(a.name, ref);
    const first = giWords(a.name).find(w => w.length > 2 && w !== 'the' && w !== 'ai');
    if (first) { addSurface(first, ref); addVocab(first, ref); }
  });
  world.projects.forEach(p => {
    giWords(`${p.title}`).filter(t => t.length > 3 && !GI_PROJECT_STOPWORDS.has(t)).forEach(t => addVocab(t, null));
  });
  // Role words resolve to the actual actors of this match ("the AI", "my rival", "my teammate").
  const rival = world.actors.find(a => a.id === world.primaryRivalId) || world.actors.find(a => a.relation === 'rival');
  if (rival) ['rival', 'opponent', 'enemy', 'the ai', 'ai opponent', 'computer'].forEach(w => addSurface(w, { kind: 'actor', id: rival.id, label: rival.name, matched: w, confidence: 0.85, source: 'query' }));
  const mate = world.actors.find(a => a.relation === 'teammate');
  if (mate) ['teammate', 'partner', 'ally'].forEach(w => addSurface(w, { kind: 'actor', id: mate.id, label: mate.name, matched: w, confidence: 0.85, source: 'query' }));
  const vocabList = Array.from(vocab.keys()).sort();
  giLexiconCache = { key, surfaces, maxWords: 5, vocab, vocabList };
  return giLexiconCache;
}

// ---- 1–3. Normalise, tokenise, recover typos ----------------------------------------------

export function normalizeGILanguage(raw: string): string {
  let s = String(raw || '');
  GI_SHORTHAND.forEach(([re, rep]) => { s = s.replace(re, rep as any); });
  // Number words attached to money/scale words: "ten grand" → "10 grand", "a grand" → "1 grand".
  s = s.replace(/\b(a|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\s+(grand|thousand|k|hundred|bucks|dollars)\b/gi,
    (_m, w: string, unit: string) => `${w.toLowerCase() === 'a' ? 1 : GI_NUMBER_WORD_VALUES[w.toLowerCase()]} ${unit}`);
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function giTokenize(text: string): GIToken[] {
  const out: GIToken[] = [];
  const re = /(\$\s?\d[\d,]*(?:\.\d+)?\s?(?:k|m|mil|million|grand|thousand)?\b)|(\d[\d,]*(?:\.\d+)?\s?(?:%|percent\b|k\b|m\b|mil\b|grand\b|thousand\b|bucks\b|dollars\b)?)|([A-Za-z][A-Za-z']*)|([.?!,;:])/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const raw = m[0].trim();
    if (m[1] || (m[2] && /(k|m|mil|million|grand|thousand|bucks|dollars)$/i.test(raw))) out.push({ t: raw.toLowerCase().replace(/\s+/g, ''), raw, kind: 'money', i: out.length });
    else if (m[2] && /(%|percent)$/i.test(raw)) out.push({ t: raw.toLowerCase().replace(/\s+/g, ''), raw, kind: 'percent', i: out.length });
    else if (m[2]) out.push({ t: raw.replace(/,/g, ''), raw, kind: 'number', i: out.length });
    else if (m[3]) {
      const lower = raw.toLowerCase().replace(/'s$/, '').replace(/'/g, '');
      out.push({ t: lower, raw: raw.replace(/'s$/i, ''), kind: 'word', i: out.length });
      if (/'s$/i.test(raw)) out.push({ t: "'s", raw: "'s", kind: 'word', i: out.length });
    } else out.push({ t: raw, raw, kind: 'punct', i: out.length });
  }
  return out;
}

/** Bounded typo recovery against the known-vocabulary lexicon (never arbitrary English). */
function giRecoverTypos(tokens: GIToken[], lex: GILexicon, ctx: GIConversationContext): { corrections: GISemanticFrame['corrections']; uncorrected: GISemanticFrame['uncorrected'] } {
  const corrections: GISemanticFrame['corrections'] = [];
  const uncorrected: GISemanticFrame['uncorrected'] = [];
  const salient = new Set([ctx.activeTopic?.label, ...ctx.recent.map(r => r.label)].filter(Boolean).map(s => String(s).toLowerCase()));
  // V11.1: "New South Wales" became "New South wages" and was no place any more.
  const inName = new Set<GIToken>();
  tokens.forEach((_, i) => { for (let n = 2; n <= lex.maxWords; n++) if (lex.surfaces.has(tokens.slice(i, i + n).map(t => t.t).join(' '))) tokens.slice(i, i + n).forEach(t => inName.add(t)); });
  tokens.forEach(tok => {
    if (tok.kind !== 'word' || inName.has(tok)) return;
    const w = tok.t;
    if (w.length < 4 || GI_ENGLISH_LEXICON.has(w) || lex.vocab.has(w) || lex.surfaces.has(w) || GI_FILLER_WORDS.has(w)) return;
    if (w.endsWith('s') && (lex.vocab.has(w.slice(0, -1)) || GI_ENGLISH_LEXICON.has(w.slice(0, -1)))) return;
    if (/(ing|ed|ly)$/.test(w) && (GI_ENGLISH_LEXICON.has(w.replace(/(ing|ed|ly)$/, '')) || lex.vocab.has(w.replace(/(ing|ed|ly)$/, '')))) return;
    const budget = giTypoBudget(w.length);
    let best = budget + 1;
    let found: string[] = [];
    for (const v of lex.vocabList) {
      if (Math.abs(v.length - w.length) > budget) continue;
      if (w.length <= 5 && v[0] !== w[0]) continue;
      const d = giEditDistance(w, v, budget);
      if (d < best) { best = d; found = [v]; } else if (d === best && d <= budget) found.push(v);
    }
    if (best > budget || !found.length) return;
    // Different targets tie: prefer the conversation-salient one, then the one the grammar expects
    // (a place after "go/to/in/or…"), otherwise leave the word alone and record the ambiguity.
    const distinct = Array.from(new Set(found));
    let pick: string | null = distinct.length === 1 ? distinct[0] : null;
    if (!pick) {
      const sal = distinct.filter(v => salient.has(v) || Array.from(salient).some(s => s.split(/\s+/).includes(v)));
      if (sal.length === 1) pick = sal[0];
    }
    if (!pick) {
      const prevWord = tokens.slice(0, tok.i).reverse().find(t => t.kind === 'word' && !t.filler)?.t || '';
      const wantsPlace = /^(go|to|in|into|travel|visit|defend|hold|take|from|or|vs|than|protect|leave|try|about|actually)$/.test(prevWord);
      const wantsActor = /^(is|has|stop|beat|vs|than|about|against)$/.test(prevWord);
      const byKind = distinct.filter(v => {
        const ref = lex.vocab.get(v);
        return ref && ((wantsPlace && ref.kind === 'region') || (wantsActor && ref.kind === 'actor'));
      });
      if (byKind.length === 1) pick = byKind[0];
    }
    if (!pick) { uncorrected.push({ token: w, candidates: distinct.slice(0, 3) }); return; }
    corrections.push({ from: w, to: pick, distance: best });
    tok.correctedFrom = w;
    tok.t = pick;
    tok.raw = pick;
  });
  return { corrections, uncorrected };
}

/** Tag tokens with lexicon entities (longest surface first); lower-case ambiguous codes by context. */
function giTagEntities(tokens: GIToken[], lex: GILexicon, originalQuery: string): void {
  const words = tokens;
  for (let i = 0; i < words.length; i++) {
    if (words[i].kind !== 'word' || words[i].entity) continue;
    for (let n = Math.min(lex.maxWords, words.length - i); n >= 1; n--) {
      const slice = words.slice(i, i + n);
      if (slice.some(t => t.kind !== 'word')) continue;
      const surface = slice.map(t => t.t).join(' ');
      const ref = lex.surfaces.get(surface);
      if (ref) { slice.forEach(t => { t.entity = { ...ref, matched: surface }; }); i += n - 1; break; }
    }
  }
  // Case-sensitive region / territory codes as written ("SA", "WA", "NOR").
  const upperCodes = new Set([...GI_CASE_SENSITIVE_REGION_CODES.filter(c => REGIONS[c]), ...Object.keys(EXTERNAL_TERRITORIES)]);
  words.forEach((tok, idx) => {
    if (tok.kind !== 'word' || tok.entity) return;
    const upper = tok.raw.toUpperCase();
    if (!upperCodes.has(upper)) return;
    const written = tok.raw === upper && tok.raw.length >= 2;
    // Lower-case "sa"/"wa"/"nt"/"act" count as places only in a place context: shorthand
    // ("go wa?", "actually sa", "nsw or vic"), after place verbs/prepositions, or as the only content.
    const prev = words.slice(0, idx).reverse().find(t => t.kind === 'word' && !t.filler)?.t || '';
    const next = words.slice(idx + 1).find(t => t.kind === 'word' && !t.filler)?.t || '';
    const contentCount = words.filter(t => t.kind === 'word' && !t.filler).length;
    const placeContext = /^(go|to|in|into|travel|visit|defend|hold|take|from|about|actually|meant|mean|or|vs|than|protect|keep|leave|at|try|for|over|then)$/.test(prev) || next === 'or' || contentCount <= 2
      || (/^(sa|wa|nt)$/.test(tok.t) && /^(avoid|of|off|forget|ignore|skip|drop|not|no|only|and|after|before)$/.test(prev)); // V11.1: "avoid nt", "stay out of wa", "hold qld and sa"
    if (written || (placeContext && tok.t !== 'act') || (placeContext && tok.t === 'act' && /^(to|in|go|travel|visit|actually|or)$/.test(prev)) || (tok.t === 'act' && /^(avoid|of|forget|skip)$/.test(prev))) {
      const code = upper;
      tok.entity = { kind: 'region', id: code, label: getGILocationName(code), matched: tok.raw, confidence: written ? 0.95 : 0.8, source: 'query' };
      if (!written) tok.raw = code;
    }
  });
  void originalQuery;
}

// ---- 4. Clause segmentation ---------------------------------------------------------------

const GI_CLAUSE_MARKERS: Record<string, GIClauseMarker> = {
  and: 'and', plus: 'and', also: 'and', but: 'but', however: 'but', yet: 'but', because: 'because', since: 'because', so: 'so',
  if: 'if', unless: 'unless', otherwise: 'otherwise', else: 'otherwise', then: 'then', without: 'without', though: 'though', although: 'though',
  until: 'until', once: 'once', before: 'before', after: 'after', while: 'while', or: 'or'
};

function giSegmentClauses(tokens: GIToken[]): GIClause[] {
  const clauses: GIClause[] = [];
  let cur: GIToken[] = [];
  let marker: GIClauseMarker = null;
  let sentence = 0;
  const flush = () => {
    const words = cur.filter(t => t.kind !== 'punct');
    if (words.length) {
      const content = words.filter(t => !t.filler);
      const first = content[0]?.t || '';
      const text = cur.map(t => t.raw).join(' ').replace(/\s+([.?!,;:])/g, '$1').trim();
      const second = content[1]?.t || '';
      const negImperative = (first === 'do' || first === 'please') && /^(not|nothing)$/.test(second) || first === 'never' || first === 'no' || first === 'avoid';
      // A question word only makes a question when the clause isn't closed as a statement ("Can't use loans.").
      const closedStatement = cur.some(t => t.t === '.' || t.t === '!');
      const isQ = !negImperative && (cur.some(t => t.t === '?') || (GI_QUESTION_START.test(first) && !closedStatement && !(first === 'can' && second === 'not')));
      const verbFirst = GI_VERB_FAMILY_PHRASES.some(f => f.phrases.some(p => p.split(' ')[0] === first)) || ['give', 'tell', 'show', 'make', 'get', 'stop', 'keep', 'find', 'raise', 'put', 'take', 'use', 'avoid', 'only', 'ignore', 'forget', 'compare', 'build', 'let'].includes(first);
      clauses.push({
        index: clauses.length, text, tokens: words, marker, sentence,
        form: isQ ? 'question' : (verbFirst || negImperative) ? 'imperative' : content.length <= 3 ? 'fragment' : 'statement'
      });
    }
    cur = [];
    marker = null;
  };
  tokens.forEach((tok, idx) => {
    if (tok.kind === 'punct') {
      cur.push(tok);
      if (/[.?!;]/.test(tok.t)) { flush(); sentence++; }
      else if (tok.t === ',' || tok.t === ':') flush();
      return;
    }
    const m = GI_CLAUSE_MARKERS[tok.t];
    const prevWord = tokens.slice(0, idx).reverse().find(t => t.kind !== 'punct');
    const nextWord = tokens.slice(idx + 1).find(t => t.kind !== 'punct');
    // "and"/"or" between two entities or two numbers joins a list, not clauses ("Gold and Iron Ore").
    const joinsList = (m === 'and' || m === 'or') && prevWord?.entity && nextWord?.entity && prevWord.entity.kind === nextWord.entity.kind;
    // "then" right after "and" / "so then", "so" as a leading filler, and "or" (options stay in one clause).
    const skip = !m || joinsList || m === 'or' || (m === 'so' && !cur.filter(t => t.kind !== 'punct').length) || (m === 'then' && prevWord?.t === 'and')
      || (m === 'and' && nextWord?.t === 'then');
    if (!skip) {
      if (cur.some(t => t.kind !== 'punct')) flush();
      marker = m;
      // Condition / constraint / temporal markers carry meaning for the patterns; conjunctions do not.
      const keep = m === 'without' || m === 'if' || m === 'unless' || m === 'before' || m === 'after' || m === 'until' || m === 'once';
      if (!keep) return;
    }
    cur.push(tok);
  });
  flush();
  return clauses;
}

// ---- 5–7. Pattern matcher, concepts and verb families --------------------------------------

type GIPatternEl = { alts: string[]; optional: boolean; slot?: 'region' | 'actor' | 'rival' | 'resource' | 'project' | 'money' | 'num'; wildcard?: boolean; strict?: boolean };

const giPatternCache = new Map<string, GIPatternEl[]>();
function giCompilePattern(p: string): GIPatternEl[] {
  const hit = giPatternCache.get(p);
  if (hit) return hit;
  // A leading "=" makes the whole pattern strict: only filler may sit between its words.
  const strict = p.startsWith('=');
  const els = (strict ? p.slice(1) : p).split(/\s+/).map(el => {
    if (el === '*') return { alts: [], optional: true, wildcard: true, strict };
    const optional = el.endsWith('?') && el.length > 1;
    const body = optional ? el.slice(0, -1) : el;
    const slot = body.match(/^<(region|actor|rival|resource|project|money|num)>$/)?.[1] as GIPatternEl['slot'];
    return { alts: slot ? [] : body.split('|'), optional, slot, strict };
  });
  giPatternCache.set(p, els);
  return els;
}

function giTokenMatches(el: GIPatternEl, tok: GIToken, world: GIWorld): boolean {
  if (el.slot) {
    if (el.slot === 'money') return tok.kind === 'money' || (tok.kind === 'number' && Number(tok.t) >= 50);
    if (el.slot === 'num') return tok.kind === 'number' || tok.t in GI_NUMBER_WORD_VALUES || tok.t === 'couple' || tok.t === 'few';
    if (!tok.entity) return false;
    if (el.slot === 'rival') return tok.entity.kind === 'actor' && world.actors.find(a => a.id === tok.entity!.id)?.relation === 'rival';
    return tok.entity.kind === el.slot;
  }
  return el.alts.includes(tok.t);
}

interface GIPatternMatch { start: number; end: number; /** Token indices consumed by pattern elements (not gaps / wildcards). */ matched: number[] }

/** Match a compiled pattern anywhere in a token list; fillers are free, one other gap is allowed. */
function giMatchPattern(els: GIPatternEl[], toks: GIToken[], world: GIWorld): GIPatternMatch | null {
  const tryAt = (ei: number, ti: number, started: number, matched: number[]): GIPatternMatch | null => {
    if (ei >= els.length) return { start: started, end: ti, matched };
    const el = els[ei];
    if (el.wildcard) {
      for (let skip = 0; skip <= 3 && ti + skip <= toks.length; skip++) {
        const r = tryAt(ei + 1, ti + skip, started, matched);
        if (r) return r;
      }
      return null;
    }
    let gaps = 0;
    for (let k = ti; k < toks.length; k++) {
      if (giTokenMatches(el, toks[k], world)) {
        // Multi-token entities (e.g. "new south wales") consume the whole tagged span.
        let next = k + 1;
        if (el.slot && toks[k].entity) while (next < toks.length && toks[next].entity && toks[next].entity!.id === toks[k].entity!.id && toks[next].entity!.matched === toks[k].entity!.matched && toks[next].t !== toks[k].t) next++;
        const span: number[] = [];
        for (let x = k; x < next; x++) span.push(x);
        const r = tryAt(ei + 1, next, started < 0 ? k : started, [...matched, ...span]);
        if (r) return r;
      }
      if (started < 0) continue; // nothing matched yet: the pattern may start anywhere
      if (toks[k].filler) continue;
      gaps++;
      if (gaps > (el.strict ? 0 : 1)) break;
    }
    if (el.optional) return tryAt(ei + 1, ti, started, matched);
    return null;
  };
  const r = tryAt(0, 0, -1, []);
  return r && r.start >= 0 ? r : null;
}

// ---- Semantic polarity (A1–A3) -----------------------------------------------------------

export type GISemanticPolarity = 'positive' | 'negative' | 'uncertain' | 'hypothetical';

export interface GIPolarityReading {
  polarity: GISemanticPolarity;
  /** True when the proposition is asserted NOT to hold (odd number of scoped negators, or "I don't think…"). */
  negated: boolean;
  /** The words that decided it (for diagnostics). */
  cues: string[];
}

const GI_NEGATORS = new Set(['not', 'no', 'never', 'none', 'nobody', 'nothing', 'neither', 'nor', 'without']);
const GI_MODALS = new Set(['might', 'may', 'could', 'possibly', 'perhaps', 'maybe', 'probably', 'likely', 'unlikely']);

/**
 * Polarity of the proposition spanning tokens [start, end) of a clause. Negators are attached to the
 * node they modify: only negators in the clause before the span, or inside the span but not part of
 * the matched pattern ("Riley is NOT taking NSW"), count. Nested negation cancels ("don't not…");
 * "I don't think X" / "I doubt X" negate the belief (uncertain); modals make it uncertain; an
 * if-clause makes it hypothetical.
 */
export function giReadPolarity(clause: GIClause, start: number, end: number, matched: number[] = []): GIPolarityReading {
  const toks = clause.tokens;
  const scope = toks.slice(0, end).map((t, i) => ({ t, i })).filter(x => !matched.includes(x.i));
  const text = ` ${scope.map(x => x.t.t).join(' ')} `;
  const cues: string[] = [];
  let count = 0;
  const notSure = /\b(not sure|no idea|not certain)\b/.test(text);
  const belief = /\b(do not|does not|did not) (think|believe|reckon|expect)\b|\b(doubt|doubtful)\b/.test(text);
  // Attach each negator to the node it modifies:
  //  • determiners ("no", "none", "without", "nothing") negate only the next couple of words;
  //  • "not"/"never" negate the proposition they directly precede — not one after another content
  //    verb ("I don't want to loan anything, Riley nearly got NSW") or another subject.
  const isSubject = (t: GIToken) => t.entity?.kind === 'actor' || /^(i|we|he|she|they|you)$/.test(t.t);
  const blocksVerb = (t: GIToken) => /^(want|need|like|try|plan|loan|borrow|sell|buy|go|travel|take|make|get|spend|use|avoid|mind)$/.test(t.t);
  const belongsHere = (idx: number): boolean => {
    if (idx >= start) return true;                                     // inside the span (a gap word)
    const w = toks[idx].t;
    if (/^(no|none|without|nothing|nobody)$/.test(w)) return start - idx <= 2;
    for (let k = idx + 1; k < start; k++) {
      if (isSubject(toks[k])) return false;
      if (blocksVerb(toks[k])) return false;
    }
    return true;
  };
  scope.forEach(({ t, i }) => { if (GI_NEGATORS.has(t.t) && belongsHere(i)) { count++; cues.push(t.t); } });
  if (notSure) count -= 1;
  if (belief) count -= 1;           // the "not" belongs to the belief verb, handled below
  count = Math.max(0, count);
  const modal = scope.some(({ t }) => GI_MODALS.has(t.t)) || notSure;
  if (modal) cues.push('modal');
  let negated = count % 2 === 1;
  if (belief) { negated = !negated; cues.push('belief'); }
  const hypothetical = clause.marker === 'if' || /^\s*(if|suppose|supposing|what if|assuming)\b/.test(text);
  const polarity: GISemanticPolarity = hypothetical ? 'hypothetical' : (belief || modal) ? 'uncertain' : negated ? 'negative' : 'positive';
  void start;
  return { polarity, negated, cues };
}

/** Propositional concepts are assertions about the world; requests and styles are not negatable facts. */
const GI_PROPOSITIONAL_CONCEPTS: GIConceptId[] = ['liquidity_low', 'need_cash', 'region_threat', 'rival_advantage', 'debt_existing', 'wait_option'];
/** Concepts that describe the PLAYER's own situation (a rival being broke is not the player's problem). */
const GI_PLAYER_CONCEPTS: GIConceptId[] = ['liquidity_low', 'need_cash', 'debt_existing'];

/**
 * Who a clause is about: the player ("I", "my", "we"), a named actor ("Riley …", "have Riley …",
 * "tell my teammate to …"), someone else (an unknown capitalised name), or unspecified.
 */
export function giClauseAgent(clause: GIClause, beforeIndex: number, world: GIWorld, ctx?: GIConversationContext | null): string | null {
  const toks = clause.tokens.slice(0, Math.max(0, beforeIndex)).filter(t => !t.filler && t.kind === 'word');
  // "have/let/tell/get <actor> (to) …" → the actor is the agent.
  for (let i = toks.length - 1; i >= 0; i--) {
    const t = toks[i];
    if (t.entity?.kind === 'actor' && i > 0 && /^(have|let|tell|get|ask|make|want)$/.test(toks[i - 1].t)) return t.entity.id;
  }
  // Nearest subject first: "riley nearly got nsw, i'm broke" → the player is broke.
  for (const t of [...toks].reverse()) {
    // "my teammate / my partner can handle money" → the teammate (the possessive is not the agent).
    if (/^(teammate|mate|partner|ally)$/.test(t.t) && !t.entity && world.teammateIds.length) return world.teammateIds[0];
    if (/^(i|me|my|we|our|us|myself)$/.test(t.t)) return 'player';
    if (t.entity?.kind === 'actor') return t.entity.id;
    if (/^(he|she|him|her|they|them)$/.test(t.t)) return ctx?.last?.actor?.id || world.primaryRivalId || 'other';
    if (t.entity) continue;
    // An unknown capitalised name as subject ("Jordan is building cash") is someone else.
    if (/^[A-Z][a-z]{2,}$/.test(t.raw) && !GI_ENGLISH_LEXICON.has(t.t) && !GI_QUESTION_START.test(t.t) && !GI_FILLER_WORDS.has(t.t)) return 'other';
  }
  return null;
}

function giDetectConcepts(clauses: GIClause[], world: GIWorld, ctx?: GIConversationContext | null): GIConceptHit[] {
  const hits: GIConceptHit[] = [];
  const add = (c: GIClause, id: GIConceptId, weight: number, m: GIPatternMatch, evidence?: string) => {
    const pol = giReadPolarity(c, m.start, m.end, m.matched);
    const span = c.tokens.slice(m.start, Math.max(m.end, m.start + 1));
    const actor = span.find(t => t.entity?.kind === 'actor')?.entity?.id;
    const region = span.find(t => t.entity?.kind === 'region')?.entity?.id;
    hits.push({
      id, clause: c.index, weight, evidence: evidence || span.map(t => t.raw).join(' '),
      polarity: pol.polarity, negated: pol.negated, start: m.start, end: m.end,
      agentId: actor || giClauseAgent(c, m.start, world, ctx), actorId: actor, regionId: region
    });
  };
  clauses.forEach(c => {
    GI_SEMANTIC_CONCEPTS.forEach(concept => {
      for (const p of concept.patterns) {
        const m = giMatchPattern(giCompilePattern(p), c.tokens, world);
        if (m) { add(c, concept.id, concept.weight, m); break; }
      }
    });
  });
  // Bare status fragments: "ap?", "cash?", "my money".
  const content = clauses.flatMap(c => c.tokens).filter(t => !t.filler && t.kind === 'word');
  if (content.length <= 2 && content.some(t => /^(ap|cash|money|balance)$/.test(t.t)) && !hits.some(h => h.id === 'status_request')) hits.push({ id: 'status_request', clause: 0, weight: 0.8, evidence: content.map(t => t.t).join(' '), polarity: 'positive', negated: false });
  // Region threats that no single pattern captured (clause-bounded, polarity-aware).
  if (!hits.some(h => h.id === 'region_threat')) {
    const threatVerb = /^(take|taking|takes|flip|flipping|steal|stealing|attack|attacking|threat|threatening|contest|contesting|pressure|pressuring|pressures|pushing|grab|grabbing|catching|getting)$/;
    for (const c of clauses) {
      const vi = c.tokens.findIndex(t => threatVerb.test(t.t));
      if (vi < 0) continue;
      const reg = c.tokens.slice(vi + 1, vi + 5).find(t => t.entity?.kind === 'region');
      if (!reg) continue;
      const agent = giClauseAgent(c, vi, world, ctx);
      // The player's own intent ("I want to take NSW", "should I take NSW") is not a threat.
      const subject = c.tokens.slice(Math.max(0, vi - 4), vi).map(t => t.t);
      if (agent === 'player' || subject.some(w => /^(should|can|could|how)$/.test(w))) continue;
      if (!agent && !subject.length) continue;
      const regIdx = c.tokens.indexOf(reg);
      add(c, 'region_threat', 0.75, { start: Math.max(0, vi - 3), end: regIdx + 1, matched: [vi, regIdx] });
      break;
    }
    // Two-word fragments ("riley nsw help"): a rival and a region with no other relation.
    if (!hits.some(h => h.id === 'region_threat')) {
      const all = clauses.flatMap(c => c.tokens);
      const rival = all.find(t => t.entity?.kind === 'actor' && world.actors.find(a => a.id === t.entity!.id)?.relation === 'rival');
      const region = all.find(t => t.entity?.kind === 'region');
      const clause = clauses.find(c => c.tokens.includes(region!));
      if (rival && region && clause && all.filter(t => t.kind === 'word' && !t.filler).length <= 5 && !all.some(t => GI_NEGATORS.has(t.t))) {
        hits.push({ id: 'region_threat', clause: clause.index, weight: 0.55, evidence: `${rival.raw} ${region.raw}`, polarity: 'positive', negated: false, actorId: rival.entity!.id, regionId: region.entity!.id, agentId: rival.entity!.id });
      }
    }
  }
  return hits;
}

/** Is a concept hit an ACTIVE positive proposition about the player's situation? */
export function giConceptActive(h: GIConceptHit): boolean {
  if (!GI_PROPOSITIONAL_CONCEPTS.includes(h.id)) return true;
  if (h.negated) return false;
  if (GI_PLAYER_CONCEPTS.includes(h.id)) return !h.agentId || h.agentId === 'player';
  if (h.id === 'region_threat' || h.id === 'rival_advantage') return h.agentId !== 'player';
  return true;
}

// ---- Action spans + argument binding (A4–A8) ----------------------------------------------

/** Which entity kinds each action family takes as its target (incompatible kinds are rejected). */
const GI_ACTION_ARG_KINDS: Record<GIVerbFamily, GIEntityKind[]> = {
  sell: ['resource'], buy: ['resource'], travel: ['region'], defend: ['region'], leave: ['region'], take_control_region: ['region'],
  fund: ['project', 'region'], accept_contract: ['contract', 'region'], borrow: [], wait: [], work: [], challenge: ['region']
};

/**
 * Deterministic argument binding: the compatible entity closest to the action's own span wins, with
 * preference for entities after the verb (or linked by "to/into/in/for"), and a heavy penalty for
 * entities that sit on the far side of another action or inside another actor's relation
 * ("go VIC while Riley pressures NSW" → travel VIC, never NSW).
 */
function giBindActionArgument(
  family: GIVerbFamily, clause: GIClause, span: { start: number; end: number }, otherSpans: Array<{ start: number; end: number }>, relationEntityIdx: Set<number>
): { entity: GIEntityRef | null; confidence: number; candidates: string[] } {
  const kinds = GI_ACTION_ARG_KINDS[family];
  if (!kinds.length) return { entity: null, confidence: 1, candidates: [] };
  const toks = clause.tokens;
  const seen = new Set<string>();
  const scored: Array<{ ref: GIEntityRef; score: number; idx: number }> = [];
  toks.forEach((t, i) => {
    if (!t.entity || !kinds.includes(t.entity.kind)) return;
    const key = `${t.entity.kind}:${t.entity.id}`;
    if (seen.has(key)) return;
    seen.add(key);
    const after = i >= span.end;
    const dist = after ? i - span.end : span.start - i;
    let score = 1 / (1 + Math.max(0, dist));
    if (!after) score *= (family === 'defend' || family === 'leave') ? 0.7 : 0.35;     // "NSW should be defended" is possible, rare otherwise
    if (after && /^(to|into|in|at|for|over|towards?)$/.test(toks[i - 1]?.t || '')) score *= 1.3;
    if (otherSpans.some(o => (after ? o.start >= span.end && o.start < i : o.end <= span.start && o.end > i))) score *= 0.15; // belongs to a nearer action
    if (relationEntityIdx.has(i)) score *= 0.1;                                                  // object of another actor's relation
    if (family === 'fund' && t.entity.kind === 'region') score *= 0.6;                          // a region only qualifies the project
    if (family === 'accept_contract' && t.entity.kind === 'region') score *= 0.6;
    scored.push({ ref: t.entity, score, idx: i });
  });
  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  if (!scored.length) return { entity: null, confidence: 0.5, candidates: [] };
  const top = scored[0];
  const second = scored[1];
  const confidence = second ? Math.max(0.3, Math.min(0.99, top.score / (top.score + second.score))) : 0.95;
  return { entity: top.ref, confidence: Math.round(confidence * 100) / 100, candidates: scored.slice(0, 3).map(s => `${s.ref.id}:${Math.round(s.score * 100) / 100}`) };
}

function giDetectActions(clauses: GIClause[], world: GIWorld, concepts: GIConceptHit[] = [], ctx?: GIConversationContext | null): GILanguageAction[] {
  const out: GILanguageAction[] = [];
  let step = 0;
  clauses.forEach(c => {
    if (out.length && (c.marker === 'then' || (c.marker === 'and' && c.form === 'imperative') || (c.marker === null && c.form === 'imperative' && out.some(a => a.clause === c.index - 1)))) step++;
    const toks = c.tokens;
    // Entities that belong to another actor's relation in this clause ("Riley pressures NSW").
    const relationIdx = new Set<number>();
    concepts.filter(h => h.clause === c.index && (h.id === 'region_threat' || h.id === 'rival_advantage') && h.agentId && h.agentId !== 'player' && typeof h.start === 'number')
      .forEach(h => { for (let i = h.start!; i < (h.end ?? h.start!); i++) if (toks[i]?.entity?.kind === 'region') relationIdx.add(i); });
    const found: Array<{ family: GIVerbFamily; p: string; m: GIPatternMatch }> = [];
    GI_VERB_FAMILY_PHRASES.forEach(({ family, phrases }) => {
      for (const p of phrases) {
        const m = giMatchPattern(giCompilePattern(p), toks, world);
        if (!m || found.some(f => f.family === family)) continue;
        const after = toks.slice(m.end, m.end + 5);
        const before = toks.slice(Math.max(0, m.start - 4), m.start);
        const regionNear = after.some(t => t.entity?.kind === 'region') || ((family === 'defend' || family === 'leave') && before.some(t => t.entity?.kind === 'region'));
        if (family === 'travel' && /^(go|try|going to|going|head|heading|bounce|fly|move|moving)$/.test(p) && !after.slice(0, 2).some(t => t.entity?.kind === 'region')) continue; // "go"/"head" alone are not travel
        if (family === 'travel' && p === 'going to' && after[0] && !after[0].entity) continue;  // "going to attack" is not travel
        if (family === 'defend' && ['keep', 'hold', 'save', 'secure'].includes(p) && !regionNear) continue; // "keep at least $2K", "hold off"
        if (family === 'leave' && after[0]?.t === 'me') continue;                              // "leave me with $5K"
        if (family === 'defend' && p === 'hold' && after[0]?.t === 'off') continue;
        if (family === 'fund' && ['finish', 'finance', 'build', 'fund', 'building', 'funding', 'construct'].includes(p) && !toks.some(t => /rail|railway|project|hub|plant|farm|infrastructure|cable|terminal|hydrogen|wind|corridor|thing/.test(t.t))) continue; // "building cash" is not a project
        if (family === 'fund' && p === 'put money into' && regionNear) continue;                // deposits, not projects
        if (family === 'defend' && /^(put|drop|deposit) /.test(p) && !regionNear) continue;
        if (family === 'borrow' && ['debt', 'credit', 'loans'].includes(p) && before.some(t => /^(already|have|got|my|in)$/.test(t.t))) continue; // state, not action
        // A threat verb inside another actor's relation is not a player action ("Riley is pressuring NSW").
        if (concepts.some(h => h.clause === c.index && h.id === 'region_threat' && typeof h.start === 'number' && m.start >= h.start! && m.start < (h.end ?? 0) && h.agentId !== 'player')) continue;
        found.push({ family, p, m });
        break;
      }
    });
    found.sort((a, b) => a.m.start - b.m.start);
    found.forEach((f, fi) => {
      const others = found.filter((_, j) => j !== fi).map(x => ({ start: x.m.start, end: x.m.end }));
      const bind = giBindActionArgument(f.family, c, { start: f.m.start, end: f.m.end }, others, relationIdx);
      const pol = giReadPolarity(c, f.m.start, f.m.end, f.m.matched);
      const agent = giClauseAgent(c, f.m.start, world, ctx);
      const resource = bind.entity?.kind === 'resource' ? bind.entity.id : undefined;
      const region = bind.entity?.kind === 'region' ? bind.entity.id : undefined;
      const project = bind.entity?.kind === 'project' ? bind.entity.id : undefined;
      const contract = bind.entity?.kind === 'contract' ? bind.entity.id : undefined;
      // A second action in the same clause joined by "and"/"then" is the next step ("sell gold then go VIC").
      if (fi > 0 && toks.slice(found[fi - 1].m.end, f.m.start).some(t => /^(then|and|after|afterwards|next)$/.test(t.t))) step++;
      out.push({
        family: f.family, clause: c.index, surface: f.p, negated: pol.negated, polarity: pol.polarity,
        regionId: region || (f.family === 'fund' || f.family === 'accept_contract' ? toks.find(t => t.entity?.kind === 'region')?.entity?.id : undefined),
        resource, projectId: project, contractId: contract, step,
        startToken: f.m.start, endToken: f.m.end, agentId: agent || 'player',
        candidates: bind.candidates, attachmentConfidence: bind.confidence
      });
    });
  });
  return out;
}

// ---- 8. Negation scope + constraint / preference model ------------------------------------

const GI_POLICY_STRENGTH: Record<GIConstraintPolicy, number> = {
  forbidden: 1, required: 1, fallback_only: 0.75, avoid: 0.55, allowed: 0.2, preferred: 0.6, minimum: 1, maximum: 1, before: 0.8, after: 0.8, until: 0.8, unless: 0.7
};

function giPolicyFor(clause: GIClause, next: GIClause | undefined, targetIdx: number): GIConstraintPolicy | null {
  const toks = clause.tokens;
  const before = toks.slice(0, targetIdx).map(t => t.t);
  const after = toks.slice(targetIdx + 1).map(t => t.t);
  const beforeText = ` ${before.join(' ')} `;
  const afterText = ` ${after.join(' ')} `;
  const whole = ` ${toks.map(t => t.t).join(' ')} `;
  const nextText = next ? ` ${next.tokens.map(t => t.t).join(' ')} ` : '';
  // "Why can't I build…?" states an inability, not a player constraint.
  if (clause.form === 'question' && /\bcan not\b/.test(beforeText)) return null;
  // "Why not just take the loan?" suggests an option; it is not a ban.
  if (/\bwhy not\b/.test(beforeText)) return null;
  const necessity = /\b(if necessary|if needed|if i have to|if you have to|if we have to|if there is no other|no other (choice|option|way)|if nothing else|last resort|only if|as a last|if i must|if it comes to it|if all else fails)\b/;
  const permissive = /\b(do not mind|fine with|okay with|ok with|happy to|can use|could use|allowed to|open to|no problem with)\b/.test(beforeText)
    || /^\s*(is|are) (fine|okay|ok|allowed|good|acceptable|on the table)\b/.test(afterText)
    || /^\s*(is|are) not (a |an )?(problem|issue|big deal|an issue|off the table)\b/.test(afterText);
  const negatedAvoid = /\b(not|never) (want to |to )?avoid\b/.test(beforeText) || /\bdo not avoid\b/.test(beforeText);
  const except = /\b(except|other than|anything but|besides)\b/.test(beforeText);
  const unlessHere = /\bunless\b/.test(whole) || (next && (next.marker === 'unless' || (next.marker === 'if' && necessity.test(nextText))));
  const onlyBefore = /\bonly\b/.test(beforeText) && (necessity.test(whole) || necessity.test(nextText) || /\blast resort\b/.test(whole));
  // Negators that belong to a permissive / softening phrase ("do not mind", "rather not") are not bans.
  const stripped = beforeText.replace(/\b(do not mind|not avoid|rather not|prefer not|try not to|ideally not|preferably not|not really|not keen)\b/g, ' ');
  // Nested negation cancels: "don't not take a loan" is a positive instruction.
  const negCount = (stripped.match(/\b(not|no|never|without|none)\b/g) || []).length;
  const negator = negCount % 2 === 1;
  if (negCount >= 2 && !negator && clause.form === 'imperative') return 'preferred';
  const softPhrase = /\b(rather not|prefer not|would rather not|try not to|ideally not|not really|preferably not|not keen|rather)\b/.test(beforeText);
  const avoidWord = /\bavoid(ing)?\b/.test(beforeText) || (/\bif possible\b/.test(afterText) && /\bavoid\b/.test(whole));
  if (negatedAvoid) return 'allowed';
  if (permissive && !negator) return 'allowed';
  if (except) return 'forbidden';
  if (unlessHere && (negator || softPhrase || avoidWord)) return 'fallback_only';
  if (onlyBefore || (necessity.test(whole) && /\b(only|last resort)\b/.test(whole))) return 'fallback_only';
  if (softPhrase) return 'avoid';
  if (avoidWord && !negator) return 'avoid';
  if (negator && /\b(really|kind of|sort of|particularly)\b/.test(beforeText) && /\bwant\b/.test(beforeText)) return 'avoid';
  if (negator) return 'forbidden';
  if (avoidWord) return 'avoid';
  if (clause.form === 'imperative' && targetIdx <= 3) return 'preferred';
  return null;
}

function giExtractConstraints(clauses: GIClause[], actions: GILanguageAction[], world: GIWorld): GIConstraint[] {
  const out: GIConstraint[] = [];
  const add = (c: GIConstraint) => {
    const i = out.findIndex(x => x.subject === c.subject && (x.target || '') === (c.target || ''));
    if (i >= 0) out[i] = c; else out.push(c);   // later statements refine earlier ones
  };
  clauses.forEach((c, ci) => {
    const next = clauses[ci + 1];
    const toks = c.tokens;
    const idxOf = (re: RegExp) => toks.findIndex(t => re.test(t.t));
    // Loans / borrowing / debt.
    const li = idxOf(/^(loan|loans|borrow|borrowing|borrowed|debt|credit|financing)$/);
    if (li >= 0) {
      const stateMention = toks.slice(Math.max(0, li - 3), li).some(t => /^(already|have|got|my|in|existing|current)$/.test(t.t)) && !toks.slice(0, li).some(t => /^(not|no|never|avoid|without)$/.test(t.t));
      const p = stateMention ? null : giPolicyFor(c, next, li);
      if (p) add({ subject: 'loan', policy: p, strength: GI_POLICY_STRENGTH[p], clause: c.index, evidence: c.text });
    }
    // Selling (optionally a specific resource).
    const si = idxOf(/^(sell|selling|sold|dump|dumping|liquidate|offload|unload)$/);
    if (si >= 0) {
      const res = toks.slice(si + 1).find(t => t.entity?.kind === 'resource')?.entity?.id || toks.slice(0, si).find(t => t.entity?.kind === 'resource')?.entity?.id;
      const p = giPolicyFor(c, next, si);
      if (p && p !== 'preferred') add({ subject: 'sell', target: res, policy: p, strength: GI_POLICY_STRENGTH[p], clause: c.index, evidence: c.text });
    }
    // Leaving / travelling away.
    const vi = idxOf(/^(leave|leaving|abandon|travel|travelling|traveling)$/);
    if (vi >= 0) {
      const reg = toks.slice(vi + 1).find(t => t.entity?.kind === 'region')?.entity?.id;
      const p = giPolicyFor(c, next, vi);
      if (p && p !== 'preferred') add({ subject: /^(leave|leaving|abandon)$/.test(toks[vi].t) ? 'leave' : 'travel', target: reg, policy: p, strength: GI_POLICY_STRENGTH[p], clause: c.index, evidence: c.text });
    }
    // Funding projects.
    const fi = idxOf(/^(build|fund|invest|funding|building|investing)$/);
    if (fi >= 0 && toks.slice(0, fi).some(t => /^(not|no|never|avoid)$/.test(t.t))) {
      const p = giPolicyFor(c, next, fi);
      if (p) add({ subject: 'fund', policy: p, strength: GI_POLICY_STRENGTH[p], clause: c.index, evidence: c.text });
    }
  });
  void actions; void world;
  return out;
}

// ---- 9. Numbers and natural quantities ----------------------------------------------------

function giParseMoneyToken(tok: GIToken): number | null {
  const m = tok.t.match(/^\$?(\d[\d,]*(?:\.\d+)?)(k|m|mil|million|grand|thousand|bucks|dollars)?$/);
  if (!m) return null;
  const base = parseFloat(m[1].replace(/,/g, ''));
  if (!Number.isFinite(base)) return null;
  const mult = /^(k|grand|thousand)$/.test(m[2] || '') ? 1000 : /^(m|mil|million)$/.test(m[2] || '') ? 1000000 : 1;
  return Math.round(base * mult);
}

function giExtractQuantities(clauses: GIClause[]): GIQuantity[] {
  const out: GIQuantity[] = [];
  clauses.forEach(c => {
    const toks = c.tokens;
    const text = ` ${toks.map(t => t.t).join(' ')} `;
    toks.forEach((tok, i) => {
      const prev = toks.slice(Math.max(0, i - 5), i).map(t => t.t).join(' ');
      const next1 = toks[i + 1]?.t || '';
      const next2 = toks[i + 2]?.t || '';
      const approx = /\b(about|around|like|roughly|approximately|maybe|nearly|almost|ish)$/.test(prev) || /^~/.test(tok.raw);
      const bound: GIQuantity['bound'] = /\b(at least|minimum|min|no less than|over|above|more than|past|north of)$/.test(prev) ? 'min'
        : /\b(at most|no more than|up to|under|below|less than|max|maximum|not more than)$/.test(prev) || /\bmore than$/.test(prev) && /\b(spend|pay|use)\b/.test(prev) ? 'max' : 'exact';
      const additional = /\b(another|extra|additional)$/.test(prev) || next1 === 'more';
      // Count / horizon nouns.
      const countVal = tok.kind === 'number' ? Number(tok.t) : (tok.t in GI_NUMBER_WORD_VALUES ? GI_NUMBER_WORD_VALUES[tok.t] : (tok.t === 'couple' ? 2 : tok.t === 'few' ? 3 : null));
      const noun = /^(more|of|extra)$/.test(next1) ? next2 : next1;
      if (countVal !== null && /^(regions?|states?)$/.test(noun)) {
        out.push({ raw: `${tok.raw} ${noun}`, unit: 'regions', value: countVal, approx, bound, additional: additional || next1 === 'more', role: 'count', clause: c.index });
        return;
      }
      if (countVal !== null && /^(turns?|actions?|moves?|steps?|days?)$/.test(noun) && tok.kind !== 'money') {
        out.push({ raw: `${tok.raw} ${noun}`, unit: /turn|day/.test(noun) ? 'turns' : 'actions', value: Math.min(12, countVal), approx: approx || tok.t === 'few' || tok.t === 'couple', bound, additional, role: 'horizon', clause: c.index });
        return;
      }
      // Money.
      let money: number | null = null;
      if (tok.kind === 'money') money = giParseMoneyToken(tok);
      else if (tok.kind === 'number' && Number(tok.t) >= 50 && (/\b(cash|money|\$|have|got|left|need|make|raise|get|earn|keep|spend|sitting|only|another|extra|above|below|reach)\b/.test(text))) money = Number(tok.t);
      if (money !== null && !(tok.kind === 'number' && /^(regions?|turns?|actions?|moves?|ap|units?|of)$/.test(next1))) {
        const role = giMoneyRole(prev, text, toks.slice(i + 1, i + 3).map(t => t.t).join(' '));
        out.push({ raw: tok.raw, unit: '$', value: money, approx, bound: role === 'floor' ? 'min' : role === 'ceiling' ? 'max' : bound, additional, role, clause: c.index });
        return;
      }
      // Percentages and fractions of cash.
      if (tok.kind === 'percent') {
        const pct = parseFloat(tok.t);
        if (Number.isFinite(pct)) out.push({ raw: tok.raw, unit: '%', value: null, fraction: Math.min(1, pct / 100), relativeTo: 'cash', approx, bound, additional: false, role: giMoneyRole(prev, text, ''), clause: c.index });
        return;
      }
      const frac = tok.t === 'half' ? 0.5 : tok.t === 'quarter' ? 0.25 : tok.t === 'third' ? 1 / 3 : (tok.t === 'most' && next1 === 'of') ? 0.75 : (tok.t === 'all' && /^(my|of|the)$/.test(next1) && /\b(cash|money)\b/.test(toks.slice(i + 1, i + 4).map(t => t.t).join(' '))) ? 1 : null;
      if (frac !== null && /\b(cash|money|funds|balance)\b/.test(toks.slice(i + 1, i + 5).map(t => t.t).join(' '))) {
        out.push({ raw: `${tok.raw} my cash`, unit: '%', value: null, fraction: frac, relativeTo: 'cash', approx: tok.t === 'most', bound, additional: false, role: giMoneyRole(prev, text, ''), clause: c.index });
      }
    });
  });
  return out;
}

function giMoneyRole(prev: string, clauseText: string, after: string): GIQuantity['role'] {
  if (/\b(keep|leave me with|stay above|not go below|without going below|hold on to|reserve|retain|preserve)\b/.test(prev)) return 'floor';
  if (/\b(spend|pay|use|risk|put in|invest)\b/.test(prev) && /\b(not|no more|at most|max|than|under|up to)\b/.test(prev)) return 'ceiling';
  if (/^\s*left\b/.test(after)) return 'state';
  // The keyword nearest to the number decides between a stated amount and a target.
  const words = prev.split(/\s+/).filter(Boolean).reverse();
  for (const w of words) {
    if (/^(have|got|sitting|only|left|down|holding|at|with)$/.test(w)) return 'state';
    if (/^(make|need|raise|get|reach|earn|want|above|over|to|another|extra|more|me)$/.test(w)) return 'target';
    if (/^(cost|costs|is|price|for|put|into|deposit)$/.test(w)) return 'amount';
  }
  void clauseText;
  return 'amount';
}

/** Resolve a quantity against the live player state (fractions of cash are never frozen at parse time). */
export function resolveGIQuantityAmount(q: GIQuantity | null | undefined, world: GIWorld): number | null {
  if (!q) return null;
  if (q.value !== null && q.unit === '$') return q.value;
  if (q.fraction !== undefined && q.relativeTo === 'cash') return Math.round(world.player.money * q.fraction);
  return q.value;
}

// ---- 10. Temporal and conditional language -----------------------------------------------

function giExtractTime(clauses: GIClause[], quantities: GIQuantity[], concepts: GIConceptHit[]): GITemporalConstraint[] {
  const out: GITemporalConstraint[] = [];
  const text = ` ${clauses.map(c => c.tokens.map(t => t.t).join(' ')).join(' | ')} `;
  if (concepts.some(h => h.id === 'urgency') || /\b(right now|immediately|this turn|asap)\b/.test(text)) out.push({ kind: 'urgency', evidence: concepts.find(h => h.id === 'urgency')?.evidence || 'now' });
  quantities.filter(q => q.role === 'horizon').forEach(q => out.push({ kind: 'horizon', unit: q.unit === 'turns' ? 'turn' : 'action', count: q.value || 1, evidence: q.raw }));
  if (/\bnext turn\b/.test(text) && !out.some(t => t.kind === 'horizon')) out.push({ kind: 'horizon', unit: 'turn', count: 1, evidence: 'next turn' });
  if (/\bthis turn\b/.test(text) && !out.some(t => t.kind === 'horizon')) out.push({ kind: 'horizon', unit: 'turn', count: 1, evidence: 'this turn' });
  if (/\bnext (action|move)\b/.test(text) && !out.some(t => t.kind === 'horizon')) out.push({ kind: 'horizon', unit: 'action', count: 1, evidence: 'next action' });
  if (/\bbefore \w+ (moves|goes|next turn|turn)\b|\bbefore (they|he|she|the rival|my rival) (move|moves|go|goes)\b/.test(text)) out.push({ kind: 'before', event: 'rival_turn', evidence: 'before the rival moves' });
  if (/\bbefore (i|we) end( my| the)? turn\b|\bbefore ending\b/.test(text)) out.push({ kind: 'before', event: 'end_turn', evidence: 'before you end your turn' });
  if (/\bbefore (this|the|that) contract (expires|ends|runs out)\b/.test(text)) out.push({ kind: 'before', event: 'contract_expiry', evidence: 'before the contract expires' });
  if (/\bafter \w+ (moves|goes)\b/.test(text)) out.push({ kind: 'after', event: 'rival_turn', evidence: 'after the rival moves' });
  if (/\bafter (this|the|that) contract (pays|pays out|completes)\b/.test(text)) out.push({ kind: 'after', event: 'contract_payout', evidence: 'after the contract pays' });
  const once = quantities.find(q => q.unit === '$' && clauses[q.clause]?.marker === 'once');
  if (once) out.push({ kind: 'after', event: 'cash_reached', amount: once.value || undefined, evidence: `once you have ${once.raw}` });
  const until = clauses.find(c => c.marker === 'until' && c.tokens.some(t => t.entity?.kind === 'region'));
  if (until) out.push({ kind: 'until', event: 'region_control', regionId: until.tokens.find(t => t.entity?.kind === 'region')!.entity!.id, evidence: until.text });
  if (/\b(long term|eventually|in the long run|later on|down the line)\b/.test(text)) out.push({ kind: 'long_term', evidence: 'long term' });
  if (/\b(before the game ends|by the end|end of the game|before it ends)\b/.test(text)) out.push({ kind: 'deadline', event: 'end_of_game', evidence: 'before the game ends' });
  return out;
}

function giExtractConditions(clauses: GIClause[], actions: GILanguageAction[], world: GIWorld): GICondition[] {
  const out: GICondition[] = [];
  clauses.forEach((c, i) => {
    if (c.marker !== 'if' && !/^if\b/.test(c.tokens[0]?.t || '')) return;
    const toks = c.tokens;
    const actor = toks.find(t => t.entity?.kind === 'actor')?.entity;
    const region = toks.find(t => t.entity?.kind === 'region')?.entity;
    const text = toks.map(t => t.t).join(' ');
    const event: GICondition['trigger']['event'] = /\b(backs? off|backing off|retreats?|pulls? back|gives? up|stops?|leaves?)\b/.test(text) ? 'rival_retreats'
      : /\b(critical|really bad|gets bad|gets worse|really (pushes|pushing)|pushes hard|serious)\b/.test(text) ? 'pressure_critical'
      : actor && /\b(attack|attacks|moves|move|goes|takes|take|contests|deposits|comes|pushes|pressures)\b/.test(text) ? (/\b(move|moves|goes|comes)\b/.test(text) ? 'rival_moves' : 'rival_attacks')
      : /\b(lose|lost)\b/.test(text) ? 'region_lost' : /\$|\bcash|money\b/.test(text) ? 'cash' : /\bcontract\b/.test(text) ? 'contract' : 'other';
    const thenClauses: GIClause[] = [];
    const elseClauses: GIClause[] = [];
    for (let j = i + 1; j < clauses.length; j++) {
      const cj = clauses[j];
      if (cj.marker === 'otherwise') { elseClauses.push(cj); continue; }
      if (elseClauses.length) { if (cj.marker === 'and' || cj.marker === 'then') elseClauses.push(cj); else break; continue; }
      if (cj.marker === 'if') break;
      if (j === i + 1 || cj.marker === 'then' || cj.marker === 'and') thenClauses.push(cj); else break;
    }
    const pick = (cs: GIClause[]) => actions.filter(a => cs.some(x => x.index === a.clause)).map(a => ({ ...a, regionId: a.regionId || (a.family === 'defend' && region ? region.id : undefined) }));
    // A trailing condition ("… then go Victoria if Riley backs off") governs the step right before it.
    const trailing = !thenClauses.length && i > 0 ? clauses[i - 1] : null;
    if (trailing) {
      actions.filter(a => a.clause === trailing.index).forEach(a => { a.condition = { actorId: actor?.id || world.primaryRivalId || undefined, regionId: region?.id, event }; });
      thenClauses.push(trailing);
    }
    const thenActs = pick(thenClauses);
    const isStrategy = trailing ? thenActs.length > 0 : (thenClauses.some(x => x.form === 'imperative') && thenActs.length > 0);
    out.push({
      ifText: c.text,
      trigger: { actorId: actor?.id || (event.startsWith('rival') ? world.primaryRivalId || undefined : undefined), regionId: region?.id, event },
      then: thenActs,
      otherwise: pick(elseClauses),
      isStrategy
    });
  });
  return out;
}

// ---- 11. Conversation repair, follow-up fragments and references --------------------------

function giReplaceEntityInQuery(prevQuery: string, prev: GIEntityRef, next: GIEntityRef): string {
  const surfaces = [prev.matched, prev.label, prev.id].filter(Boolean) as string[];
  for (const s of surfaces.sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`\\b${giEscape(s)}\\b`, 'i');
    if (re.test(prevQuery)) return prevQuery.replace(re, next.kind === 'region' ? next.id : next.label);
  }
  return `${prevQuery.replace(/[?.!]+$/, '')} (${next.label})?`;
}

function giDetectRepair(clauses: GIClause[], entities: GIEntityRef[], concepts: GIConceptHit[], constraints: GIConstraint[], ctx: GIConversationContext, world: GIWorld, lowerText: string): GIConversationRepair | null {
  const prevQuery = ctx.lastQuery;
  const words = clauses.flatMap(c => c.tokens).filter(t => t.kind === 'word');
  const content = words.filter(t => !t.filler && !/^(i|meant|mean|it|not|no|sorry|oops|that|the|was|is|a|an|my|to|of)$/.test(t.t));
  const short = words.length <= 7;
  const correctionMarker = /^(actually|no|nope|sorry|oops|wait|i meant|i mean|not)\b/.test(lowerText) || /\bi meant\b|\bi mean\b|\bmeant to say\b|\bnot \w+,? (but )?\w+/.test(lowerText);
  if (/^(ignore that|never mind|forget it|forget that|cancel that|scratch that)\b/.test(lowerText)) return { op: 'cancel', detail: 'Cancelled the previous question', rewrittenQuery: null };
  const forget = lowerText.match(/^(forget|drop|skip) (the |that )?(loan|borrowing|debt) (idea|option|plan)?/);
  if (forget && prevQuery) return { op: 'remove_constraint', detail: 'Dropped the loan option', rewrittenQuery: `${prevQuery.replace(/[?.!]+$/, '')} without taking a loan?` };
  const back = lowerText.match(/^(ok(ay)?,? )?(back to|going back to|return to) (the )?(.+)$/);
  if (back && ctx.topicStack?.length) {
    const target = back[5].replace(/[?.!]+$/, '').trim();
    const frame = ctx.topicStack.find(tf => tf.topic && (tf.topic.label.toLowerCase().includes(target) || target.split(/\s+/).some(w => w.length > 3 && tf.topic!.label.toLowerCase().includes(w))));
    if (frame) return { op: 'return_topic', detail: `Back to ${frame.topic!.label}`, rewrittenQuery: frame.query || `Tell me about ${frame.topic!.label}` };
  }
  if (!prevQuery) return null;
  // "make that 2" / "make it 2 turns" → horizon change.
  const makeN = lowerText.match(/^(make (that|it)|change (that|it) to|actually)\s+(\d+|one|two|three|four|five|six)\b(\s+(turns?|actions?|moves?|steps?))?/);
  if (makeN && ctx.lastHorizon) {
    const n = GI_NUMBER_WORD_VALUES[makeN[4]] ?? parseInt(makeN[4], 10);
    const unit = makeN[6] ? (/turn/.test(makeN[6]) ? 'turn' : 'action') : ctx.lastHorizon.unit;
    return { op: 'replace_horizon', detail: `Horizon → ${n} ${unit}(s)`, horizon: { unit, count: Math.min(6, n) }, rewrittenQuery: prevQuery.replace(/\b(\d+|one|two|three|four|five|six)([- ])(turn|action|move|step)s?\b/i, `${n}$2$3`).replace(/\bnext (\d+|one|two|three|four|five|six) (turns?|actions?|moves?|steps?)\b/i, `next ${n} ${unit}s`) };
  }
  // "I meant next TURN, not next action".
  const tf = lowerText.match(/\b(meant|mean)\b.*\bnext (turn|action)\b/);
  if (tf && ctx.lastHorizon) {
    const unit = tf[2] === 'turn' ? 'turn' : 'action';
    return { op: 'replace_timeframe', detail: `Timeframe → ${unit}`, horizon: { unit, count: ctx.lastHorizon.count }, rewrittenQuery: prevQuery.replace(/\b(turns?|actions?|moves?)\b/i, unit + (ctx.lastHorizon.count > 1 ? 's' : '')) };
  }
  // "no loan though" / "without borrowing though" → add a constraint to the previous question.
  if (short && /\bthough\b|^(and )?(no|without|but no|but without)\b/.test(lowerText) && constraints.some(c => c.subject === 'loan' && (c.policy === 'forbidden' || c.policy === 'avoid'))) {
    return { op: 'add_constraint', detail: 'Added: no loans', rewrittenQuery: `${prevQuery.replace(/[?.!]+$/, '')} without taking a loan?` };
  }
  const prevEntities = ctx.lastQueryEntities || [];
  // Entity replacement: "actually SA", "No, NSW.", "sorry, not Riley, my teammate".
  const newEnt = entities[entities.length - 1];
  if (newEnt && short && content.length <= 4) {
    const sameKind = prevEntities.filter(e => e.kind === newEnt.kind && e.id !== newEnt.id);
    const teammateSwap = /\bteammate|partner|ally\b/.test(lowerText) && prevEntities.some(e => e.kind === 'actor');
    if (teammateSwap && newEnt.kind === 'actor') {
      const prevActor = prevEntities.find(e => e.kind === 'actor')!;
      return { op: 'replace_entity', detail: `${prevActor.label} → ${newEnt.label}`, rewrittenQuery: giReplaceEntityInQuery(prevQuery, prevActor, newEnt) };
    }
    if (sameKind.length && (correctionMarker || /^(what about|how about|and|okay but|ok but|but|what if)\b/.test(lowerText) || words.length <= 2)) {
      const target = sameKind.length === 1 ? sameKind[0] : sameKind[sameKind.length - 1];
      const op: GIRepairOp = correctionMarker ? 'replace_entity' : 'shift_focus';
      return { op, detail: `${target.label} → ${newEnt.label}`, rewrittenQuery: giReplaceEntityInQuery(prevQuery, target, newEnt) };
    }
  }
  // Teammate correction without a teammate in this match still repairs the actor relation.
  if (correctionMarker && /\b(my )?(teammate|partner|ally)\b/.test(lowerText) && prevEntities.some(e => e.kind === 'actor')) {
    const mate = world.actors.find(a => a.relation === 'teammate');
    const prevActor = prevEntities.find(e => e.kind === 'actor')!;
    return { op: 'replace_entity', detail: `${prevActor.label} → ${mate?.name || 'your teammate'}`, rewrittenQuery: prevQuery.replace(new RegExp(`\\b${giEscape(prevActor.label.split(/\s+/)[0])}\\b`, 'i'), mate?.name || 'my teammate') };
  }
  if (/^(the other (one|rail|project|option)|other one)\b/.test(lowerText) && ctx.lastComparison.length >= 2) {
    const other = ctx.lastComparison.find(r => r.id !== ctx.activeTopic?.id) || ctx.lastComparison[1];
    if (other && ctx.activeTopic) return { op: 'replace_entity', detail: `${ctx.activeTopic.label} → ${other.label}`, rewrittenQuery: giReplaceEntityInQuery(prevQuery, ctx.activeTopic, other) };
  }
  if (concepts.some(h => h.id === 'continue_plan') && short && content.length <= 2) {
    const n = Math.min(6, (ctx.lastHorizon?.count || 1) + 2);
    return { op: 'continue', detail: 'Continue the current plan', horizon: { unit: 'action', count: n }, rewrittenQuery: `What should I do over the next ${n} actions?` };
  }
  return null;
}

// ---- 12. Goals, problems, threats, comparisons, hypotheses --------------------------------

function giBuildGoalsProblems(frame: Pick<GISemanticFrame, 'clauses' | 'concepts' | 'quantities' | 'actions' | 'time' | 'entities'> & { propositions?: GIConceptHit[] }, world: GIWorld, lowerText: string): { goals: GIGoal[]; problems: GIProblem[]; threats: GIThreat[] } {
  const goals: GIGoal[] = [];
  const problems: GIProblem[] = [];
  const threats: GIThreat[] = [];
  const has = (id: GIConceptId) => frame.concepts.some(h => h.id === id);
  const ev = (id: GIConceptId) => frame.concepts.find(h => h.id === id)?.evidence || id;
  const stateMoney = frame.quantities.find(q => q.unit === '$' && q.role === 'state');
  if (has('liquidity_low') || (stateMoney && stateMoney.value !== null && stateMoney.value < Math.max(1000, (world.reserveFloor || 0) * 2))) {
    problems.push({ kind: 'low_liquidity', evidence: has('liquidity_low') ? ev('liquidity_low') : stateMoney!.raw, claimedAmount: stateMoney?.value ?? null });
  }
  if (has('debt_existing')) problems.push({ kind: 'debt', evidence: ev('debt_existing') });
  if (has('rival_advantage')) problems.push({ kind: 'rival_advantage', evidence: ev('rival_advantage') });
  const rivalIds = world.actors.filter(a => a.relation === 'rival').map(a => a.id);
  const mentionedActor = frame.entities.find(e => e.kind === 'actor' && rivalIds.includes(e.id));
  const urgency: GIThreat['urgency'] = /\b(about to|right now|now|immediately|nearly|almost|close)\b/.test(lowerText) ? 'immediate' : /\bsoon|next turn\b/.test(lowerText) ? 'soon' : 'normal';
  const regionEnts = frame.entities.filter(e => e.kind === 'region');
  // Each ACTIVE threat proposition binds its own actor and region (relation binding, not global co-occurrence).
  frame.concepts.filter(h => h.id === 'region_threat').forEach(hit => {
    const clauseRegion = frame.clauses[hit.clause]?.tokens.find(t => t.entity?.kind === 'region')?.entity;
    const regionId = hit.regionId || clauseRegion?.id || regionEnts[0]?.id || null;
    if (threats.some(t => t.regionId === regionId)) return;
    const actorId = hit.actorId || (hit.agentId && hit.agentId !== 'other' && hit.agentId !== 'player' ? hit.agentId : null);
    const clauseText = frame.clauses[hit.clause]?.tokens.map(t => t.t).join(' ') || lowerText;
    const hitUrgency: GIThreat['urgency'] = hit.polarity === 'uncertain' ? 'normal' : /(about to|right now|now|immediately|nearly|almost|close)/.test(clauseText) ? 'immediate' : urgency;
    threats.push({ regionId, actorId: actorId || mentionedActor?.id || world.primaryRivalId, inferredActor: !actorId && !mentionedActor, urgency: hitUrgency, evidence: hit.evidence, polarity: hit.polarity || 'positive' });
    if (!problems.some(pr => pr.kind === 'region_threat')) problems.push({ kind: 'region_threat', evidence: hit.evidence });
    if (regionId) goals.push({ kind: 'prevent_loss', regionId, priority: hitUrgency === 'immediate' ? 'high' : 'normal', evidence: hit.evidence });
  });
  // "Keep NSW no matter what" / "need to protect NSW" → retain goal (+ implied threat). Only the
  // player's own, non-negated defend actions count ("Riley defends VIC" is Riley's job).
  frame.actions.filter(a => a.family === 'defend' && a.regionId && !a.negated && (!a.agentId || a.agentId === 'player')).forEach(a => {
    const veryHigh = /\bno matter what|at all costs|whatever it takes|must\b/.test(lowerText);
    if (!goals.some(g => g.regionId === a.regionId)) goals.push({ kind: 'retain_region', regionId: a.regionId, priority: veryHigh ? 'very_high' : 'high', evidence: a.surface });
    const r = world.regions[a.regionId!];
    const isGoalStatement = /\b(need|have|got|want|must) to (protect|defend|hold|keep|save|secure)\b|\bno matter what\b|^(protect|defend|hold|keep|save|secure)\b/.test(lowerText) || /\bstop\b/.test(lowerText);
    if (!threats.length && isGoalStatement && (!r || r.controlledByPlayer || rivalIds.length)) {
      threats.push({ regionId: a.regionId!, actorId: mentionedActor?.id || world.primaryRivalId, inferredActor: !mentionedActor, urgency, evidence: a.surface });
    }
  });
  // Cash goals (never from a negated need: "I don't need $10K" is not a goal).
  const negatedNeedClauses = new Set((frame.propositions || []).filter(h => h.id === 'need_cash' && (h.negated || (h.agentId && h.agentId !== 'player'))).map(h => h.clause));
  const target = frame.quantities.find(q => q.unit === '$' && q.role === 'target' && !negatedNeedClauses.has(q.clause));
  if (target) goals.push({ kind: target.additional || /\b(another|more|extra)\b/.test(lowerText) ? 'cash_increase' : (target.bound === 'min' || /\babove|over|reach\b/.test(lowerText) ? 'cash_reach' : 'cash_increase'), amount: target, priority: 'normal', evidence: target.raw });
  else if (has('need_cash')) goals.push({ kind: 'cash_increase', amount: null, priority: urgency === 'immediate' ? 'high' : 'normal', evidence: ev('need_cash') });
  const regionsQ = frame.quantities.find(q => q.unit === 'regions');
  if (regionsQ && /\b(get|reach|control|need|want|trying|win|hold|own|take|have)\b/.test(lowerText)) {
    goals.push({ kind: 'regions_reach', count: regionsQ.additional ? (world.win?.playerRegions || 0) + (regionsQ.value || 0) : (regionsQ.value || undefined), priority: 'normal', deadline: frame.time.some(t => t.kind === 'deadline') ? 'end_of_game' : null, evidence: regionsQ.raw });
  }
  if (has('protect_long_term')) goals.push({ kind: 'recover', priority: 'normal', evidence: ev('protect_long_term') });
  if (has('win_path') && !goals.some(g => g.kind === 'regions_reach')) goals.push({ kind: 'win', priority: 'normal', evidence: ev('win_path') });
  return { goals, problems, threats };
}

function giBuildLanguageRelations(props: GIConceptHit[], actions: GILanguageAction[]): GILanguageRelation[] {
  const out: GILanguageRelation[] = [];
  props.forEach(h => {
    const subject = h.actorId || h.agentId || (GI_PLAYER_CONCEPTS.includes(h.id) ? 'player' : null);
    if (!subject) return;
    const relation: GILanguageRelation['relation'] | null = h.id === 'region_threat' ? 'threatens'
      : h.id === 'need_cash' ? (subject === 'player' ? null : 'economy_task') : h.id === 'liquidity_low' ? 'low_liquidity' : null;
    if (relation) out.push({ subjectId: subject, relation, objectId: h.regionId || null, polarity: h.polarity || 'positive', negated: Boolean(h.negated), clause: h.clause });
  });
  actions.forEach(a => out.push({ subjectId: a.agentId || 'player', relation: 'action', family: a.family, objectId: a.regionId || a.resource || a.projectId || a.contractId || null, polarity: a.polarity || 'positive', negated: a.negated, clause: a.clause }));
  return out.slice(0, 16);
}

// ---- 13. Language semantic graph (what the player MEANS — separate from the evidence graph) ---

function giBuildLanguageGraph(f: Pick<GISemanticFrame, 'threats' | 'problems' | 'goals' | 'constraints' | 'preferences' | 'actions' | 'entities' | 'hypotheses'>, world: GIWorld): GILanguageGraph {
  const g: GILanguageGraph = { nodes: [{ id: 'player', kind: 'player', label: 'Player' }], edges: [] };
  const node = (id: string, kind: GILanguageGraph['nodes'][number]['kind'], label: string) => { if (!g.nodes.some(n => n.id === id)) g.nodes.push({ id, kind, label }); return id; };
  const edge = (from: string, to: string, relation: GILanguageGraph['edges'][number]['relation']) => { if (!g.edges.some(e => e.from === from && e.to === to && e.relation === relation)) g.edges.push({ from, to, relation }); };
  f.threats.forEach(t => {
    if (!t.regionId) return;
    const r = node(`region:${t.regionId}`, 'region', getGILocationName(t.regionId));
    if (t.actorId) edge(node(`actor:${t.actorId}`, 'actor', world.actors.find(a => a.id === t.actorId)?.name || t.actorId), r, 'threatens_control_of');
    edge('player', node(`loss:${t.regionId}`, 'goal', `Loss(${t.regionId})`), 'wants_to_prevent');
  });
  if (f.problems.some(p => p.kind === 'low_liquidity') || f.goals.some(x => x.kind === 'cash_increase' || x.kind === 'cash_reach')) edge('player', node('cash', 'concept', 'Cash'), 'needs');
  [...f.constraints, ...f.preferences].forEach(c => {
    const id = c.subject === 'sell' ? `sell:${c.target || 'any'}` : c.subject;
    const n = node(id, 'concept', c.target ? `${c.subject} ${c.target}` : c.subject);
    edge('player', n, c.policy === 'forbidden' ? 'forbids' : c.policy === 'avoid' ? 'avoids' : c.policy === 'fallback_only' ? 'falls_back_on' : 'allows');
  });
  f.goals.forEach(x => edge('player', node(`goal:${x.kind}${x.regionId ? `:${x.regionId}` : ''}`, 'goal', x.kind), 'wants'));
  f.actions.forEach(a => {
    const target = a.regionId ? node(`region:${a.regionId}`, 'region', getGILocationName(a.regionId)) : a.resource ? node(`resource:${a.resource}`, 'resource', a.resource) : null;
    if (target) edge('player', target, 'considers');
  });
  f.hypotheses.forEach((h, i) => edge('player', node(`hyp:${i}`, 'concept', h.text.slice(0, 40)), 'hypothesises'));
  void f.entities;
  return g;
}

// ---- 14. Capability scoring + candidate interpretations ----------------------------------

function giScoreCapabilities(f: Omit<GISemanticFrame, 'capabilityScores' | 'alternativeFrames' | 'graph' | 'confidence'>, world: GIWorld, ctx: GIConversationContext): Partial<Record<GICapability, number>> {
  const s: Partial<Record<GICapability, number>> = {};
  const add = (c: GICapability, v: number) => { s[c] = Math.round(((s[c] || 0) + v) * 100) / 100; };
  const has = (id: GIConceptId) => f.concepts.some(h => h.id === id);
  const liquidity = f.problems.some(p => p.kind === 'low_liquidity');
  const threat = f.threats.length > 0;
  const request = has('recommendation_request') || f.conditions.some(c => !c.isStrategy) || f.requestKinds.includes('recommendation');
  if (request) add('action_recommendation', 0.6);
  if (has('severity')) { add('strategic_diagnosis', 0.75); if (liquidity) add('economy_diagnosis', 0.3); }
  if (has('diagnosis_request')) { if (liquidity || /money|cash|broke/.test(f.normalizedText)) add('economy_diagnosis', 0.7); else add('strategic_diagnosis', 0.7); }
  if (liquidity) { add('economy_diagnosis', 0.45); if (request) add('action_recommendation', 0.15); }
  if (threat) { add('rival_assessment', 0.4); add('strategic_diagnosis', 0.3); if (request || f.goals.some(g => g.kind === 'retain_region' || g.kind === 'prevent_loss')) add('action_recommendation', 0.2); }
  if (has('rival_advantage')) { add('strategic_diagnosis', 0.45); add('rival_assessment', 0.3); }
  if (f.goals.some(g => g.kind === 'cash_increase' || g.kind === 'cash_reach')) { add('action_recommendation', 0.5); add('economy_diagnosis', 0.2); }
  if (f.goals.some(g => g.kind === 'regions_reach' || g.kind === 'win')) { add('objective_status', 0.35); if (request || !f.isQuestion) add('sequence_plan', 0.25); }
  if (f.goals.some(g => g.kind === 'retain_region') && !f.isQuestion && !request) add('action_recommendation', 0.45);
  if (f.comparisons.some(c => c.kind === 'explicit')) add('comparison', 0.8);
  else if (f.comparisons.length) add('comparison', 0.35);
  if (has('worth_question')) { add('affordability', 0.35); add('comparison', 0.2); }
  if (has('afford_question')) add('affordability', 0.8);
  if (has('plan_request') || f.time.some(t => t.kind === 'horizon' && (t.count || 0) > 1)) add('sequence_plan', 0.6);
  if (has('status_request')) add('player_status', 0.6);
  if (has('history_request')) add('history', 0.5);
  if (has('prediction_request') && f.entities.some(e => e.kind === 'actor')) add('rival_assessment', 0.5);
  if (has('teammate_question')) add('teammate_status', 0.5);
  if (has('system_question')) add('system_explain', 0.75);
  if (has('teammate_question') && /\b(spend|spending|fund|funding|buy|invest)\b/i.test(f.normalizedText) && /\b(why|will not|won't|refuse|not)\b/i.test(f.normalizedText)) add('system_explain', 0.5);
  // A bare limit ("no loans", "keep at least $2K") → the best move within that limit.
  const contentConcepts = f.concepts.filter(h => !h.id.startsWith('style_') && h.id !== 'urgency');
  if (!f.isQuestion && (f.constraints.length || f.preferences.length) && !contentConcepts.length && !f.actions.some(a => !a.negated && a.family !== 'borrow')) add('action_recommendation', 0.55);
  if (f.goals.some(g => g.kind === 'regions_reach') && !f.isQuestion) add('sequence_plan', 0.3);
  if (f.hypotheses.some(h => h.kind === 'causal')) {
    if (/\b(money|cash|economy|broke|income|finances?|spending)\b/i.test(f.normalizedText)) add('economy_diagnosis', 0.6); else add('strategic_diagnosis', 0.5);
  }
  if (f.style === 'expanded' && !contentConcepts.length) add('action_recommendation', 0.5);
  if (has('teammate_question') && /\b(spend|spending|fund|funding|buy|invest|will not|won't|refuse|why)\b/.test(f.normalizedText.toLowerCase())) add('system_explain', 0.45);
  if (f.goals.some(g => g.kind === 'recover') && (request || liquidity || threat)) add('sequence_plan', 0.15);
  if (f.conditions.some(c => c.isStrategy)) { add('sequence_plan', 0.4); add('simulation', 0.2); }
  // Fragments with no explicit request: diagnose the stated situation rather than ignore it.
  if (!f.isQuestion && !request && f.implicit) {
    if (liquidity) add('economy_diagnosis', 0.35);
    if (threat) add('rival_assessment', 0.35);
  }
  if (ctx.lastQueryType === 'comparison' && has('implicit_comparison') && !f.comparisons.length) add('comparison', 0.3);
  void world;
  return s;
}

const GI_AMBIGUOUS_PHRASES: Array<{ re: RegExp; candidates: Array<{ label: string; capability: GICapability; query: string; weight: (w: GIWorld) => number }> }> = [
  { re: /^(can|how do|how can) i get out( of (this|here|it))?\??$/, candidates: [
    { label: 'Recover my finances', capability: 'economy_diagnosis', query: 'How do I recover my cash position?', weight: w => (w.reserveFloor !== null && w.player.money < w.reserveFloor ? 0.7 : 0.42) },
    { label: 'Leave this region', capability: 'action_recommendation', query: 'Should I travel out of {location}?', weight: () => 0.39 }
  ] },
  { re: /^(is it|is this) (good|bad|ok|okay)\??$/, candidates: [
    { label: 'My overall position', capability: 'strategic_diagnosis', query: 'How bad is my position?', weight: () => 0.4 },
    { label: 'The last recommendation', capability: 'comparison', query: 'Would that actually be worth it?', weight: () => 0.38 }
  ] }
];

// ---- 15. Public entry: the semantic frame --------------------------------------------------

// ---- GI 2.1 strategic clause reading (consumed by Game Intelligence 3.0) -------------------------
// Part of the GI 2.1 language layer: each clause's strategic content (what to protect, target, reach
// or avoid, in which order) read from GI 2.1 tokens, entities, quantities and polarity. GI3 never
// parses raw language itself — it compiles these readings.

export interface GIStrategicReading {
  clause: number;
  kind: 'protect_region' | 'target_region' | 'deprioritize_region' | 'allow_region' | 'threat_cleared' | 'cash_target' | 'reserve' | 'spend_cap' | 'regions_count'
    | 'project' | 'contracts' | 'contracts_drop' | 'debt' | 'mission_regions' | 'mission_net_worth' | 'mission_money' | 'loan_allowed' | 'deadline_turn' | 'lock';
  regionId?: string;
  amount?: number;
  fraction?: number;
  count?: number;
  projectHint?: string;
  /** Sequence position: lower runs first ("first" pulls forward; "then/after/next/later" pushes back). */
  order: number;
  /** Read with GI 2.1 polarity (giReadPolarity) — negated readings never become targets. */
  negated: boolean;
  /** V11.1: "only X": the other region goals of the strategy go. */
  only?: boolean;
  agentId: string | null;
  evidence: string;
}

const GI_STRAT_PROTECT = /^(protect|protecting|protected|defend|defending|hold|holding|held|keep|keeping|safe|secure|securing|secured|guard|guarding|stay|stays|save|saving|priority)$/;
export const GI_STRAT_LOSS = /^(lose|losing|lost|fall|falls|falling|slip)$/;
const GI_STRAT_TARGET = /^(go|going|push|pushing|expand|expanding|expansion|take|taking|target|targets|targeting|attack|attacking|contest|contesting|grab|invade|capture|get|win|focus|focusing|concentrate|concentrating|prioritise|prioritize|conquer|claim|move|after|next|then|later)$/;
export const GI_STRAT_DROP = /^(avoid|avoiding|forget|forgetting|ignore|ignoring|skip|skipping|drop|dropping|abandon|abandoning|exclude|excluding|sacrifice|sacrificing|deprioritise|deprioritize|deprioritised|deprioritized)$/;
const GI_STRAT_STOP = /^(stop|stopped|quit|cease|ceasing)$/;
const GI_STRAT_PROJECT = /^(rail|railway|railroad|port|harbour|harbor|bridge|pipeline|highway|airport|dam|project|infrastructure|mine|refinery|network)$/;

export function giReadStrategicClauses(clauses: GIClause[], quantities: GIQuantity[], world: GIWorld, ctx: GIConversationContext | null, lowerText: string): GIStrategicReading[] {
  const out: GIStrategicReading[] = [];
  let seq = 0;
  // "Don't go | after Victoria": the clause splitter can separate a negated verb from its region; the
  // negation carries into the next clause when that clause only supplies the object.
  let carryNegTarget = false;
  // V11.1: "avoid Tasmania, Victoria and SA": the names after a comma are still to be avoided ("not X, Y" only when an "or" follows).
  let leftOut: { sentence: number; firmly: boolean } | null = null;
  clauses.forEach(clause => {
    const toks = clause.tokens;
    const words = toks.map(t => t.t);
    const text = ` ${words.join(' ')} `;
    const has = (re: RegExp) => words.some(w => re.test(w));
    if (clause.marker === 'then' || clause.marker === 'after' || /\b(then|afterwards?|after that|next|later|eventually|once)\b/.test(text)) seq += 1;
    // Ordering inside a clause: "15k first and then vic" — items before an inner "then" take the
    // clause's "first"; items after it come later.
    const firstIdx = toks.findIndex(t => /^(first|firstly)$/.test(t.t));
    const thenIdx = toks.findIndex((t, j) => j > 0 && /^(then|after|afterwards|next|later)$/.test(t.t));
    const clauseFirst = /\b(first|firstly|before anything|start with|priority one|top priority)\b/.test(text);
    const orderAt = (pos: number) => {
      const afterInner = thenIdx > 0 && pos > thenIdx;
      const isFirst = clauseFirst && !afterInner && (firstIdx < 0 || thenIdx < 0 || firstIdx < thenIdx || pos < thenIdx);
      return isFirst ? -10 + clause.index : seq * 10 + clause.index + (afterInner ? 5 : 0);
    };
    const moneyPos = (q: GIQuantity) => { const j = toks.findIndex(t => (t.kind === 'money' || t.kind === 'number') && q.raw.toLowerCase().includes(t.t)); return j < 0 ? 0 : j; };
    const push = (r: Omit<GIStrategicReading, 'clause' | 'order' | 'evidence'> & { order?: number; pos?: number }) => { const { pos, ...rest } = r; out.push({ clause: clause.index, order: r.order ?? orderAt(pos ?? 0), evidence: clause.text.slice(0, 120), ...rest }); };
    const said = v111AvoidWords(toks);
    const polarityAt = (i: number) => {
      // V11.1: "I don't want to go to X" denies the going, not only the wanting.
      let k = i - 1;
      while (k >= 0 && /^(to|want|wanting|wish|plan|planning|intend|need|have|going|be|ever|even|really|point|reason|use|sense|in)$/.test(words[k])) k -= 1;
      const negated = giReadPolarity(clause, i, i + 1, [i]).negated || (k < i - 1 && (/^(not|never)$/.test(words[k] || '') || (words[k] === 'no' && /^(need|point|reason|use|sense)$/.test(words[k + 1]))));
      // "don't stop protecting" — a stop-verb before the verb flips once more (continue = keep doing it).
      const stopBefore = toks.slice(Math.max(0, i - 3), i).some(t => GI_STRAT_STOP.test(t.t));
      // V11.1: "avoid losing X" is "don't lose X".
      const avoidAt = said.slice(0, i).map(w => /^avoid/.test(w)).lastIndexOf(true);
      const avoidBefore = avoidAt >= 0 && avoidAt >= i - 3 && !toks.slice(avoidAt, i).some(t => t.entity?.kind === 'region');
      return stopBefore || avoidBefore ? !negated : negated;
    };
    const agentAt = (i: number) => { const a = giClauseAgent(clause, i, world, ctx); return a && a !== 'other' ? a : null; };

    // "X instead of Y": X is the new choice, Y the replaced one (for both regions and amounts).
    const insteadIdx = toks.findIndex((t, j) => t.t === 'instead' && toks[j + 1]?.t === 'of');
    // V11.1: also "I'd rather take X than Y", "I prefer X to Y" and "X over Y".
    const rather = toks.findIndex((t, j) => (t.t === 'than' && words.slice(0, j).some(w => /^(rather|sooner)$/.test(w)))
      || (toks[j + 1]?.entity?.kind === 'region' && toks.slice(0, j).some(x => x.entity?.kind === 'region') && (t.t === 'over' || (t.t === 'to' && words.some(w => /^prefer/.test(w)) && !words.slice(0, j).includes('from')))));
    const replacedFrom = insteadIdx >= 0 ? insteadIdx : rather;
    // Regions: bind each region to its own verb in the clause (not a global entity list).
    const joins = (t?: GIToken) => Boolean(t) && /^(and|or|nor|plus|also|both|the)$/.test(t!.t);
    const listGoesOn = leftOut !== null && leftOut.sentence === clause.sentence && (clause.marker === null || clause.marker === 'and') && (leftOut.firmly || words.some(w => /^(or|nor)$/.test(w)))
      && toks.every(t => t.entity?.kind === 'region' || t.filler || joins(t) || /^(alone|too|either|well|as)$/.test(t.t));
    let anchor = 0, last = -1, firmly = false, role: GIStrategicReading['kind'] | null = null;
    toks.forEach((t, i) => {
      if (t.entity?.kind !== 'region' || i <= last) return;
      const regionId = t.entity.id, name = t.entity.matched || '';
      // V11.1: one verb speaks for all of "X, Y and Z" (it was looked for within five words, so the third name was lost), and "New South Wales" is one place, not three.
      if (last < 0 || !toks.slice(last + 1, i).every(joins)) anchor = i;
      last = i;
      while (name.includes(' ') && toks[last + 1]?.entity?.id === regionId && toks[last + 1].entity?.matched === name) last += 1;
      let listEnd = last;
      while (toks[listEnd + 1]?.entity?.kind === 'region' || joins(toks[listEnd + 1])) listEnd += 1;
      const window = said.map((w, j) => ({ w, j })).filter(({ w, j }) => w && (j < i || j > last) && j >= anchor - 5 && j <= last + 4);
      const away = (j: number) => (j < i ? anchor - j : j - last);
      const nearest = (re: RegExp) => window.filter(({ w }) => re.test(w)).sort((a, b) => away(a.j) - away(b.j))[0] || null;
      const before = (re: RegExp) => window.filter(({ w, j }) => j < anchor && re.test(w)).pop() || null;
      const drop = before(GI_STRAT_DROP);
      const loss = nearest(GI_STRAT_LOSS);
      const target = before(GI_STRAT_TARGET) || nearest(/^(after|next|later|then)$/);
      const protect = nearest(GI_STRAT_PROTECT);
      const problem = nearest(/^(problem|threat|threatened|danger|dangerous|issue|risk)$/);
      const agentId = replacedFrom >= 0 ? null : agentAt(i);
      const held = Boolean(world.regions[regionId]?.controlledByPlayer);
      const goal = held ? 'protect_region' as const : 'target_region' as const;
      const lead = ` ${said.slice(0, anchor).filter(Boolean).join(' ')} `;
      const ruledOut = v111RuledOut(lead, ` ${words.slice(last + 1).join(' ')} `, ` ${words.slice(listEnd + 1).join(' ')} `);
      const read = (): GIStrategicReading['kind'] | null => {
        if (replacedFrom >= 0) return i > replacedFrom ? 'deprioritize_region' : goal;
        if (listGoesOn || ruledOut) return 'deprioritize_region';
        // "avoid taking X" is about the taking, so only a drop verb with no other verb behind it speaks for the region itself.
        if (drop && !window.some(({ w, j }) => j > drop.j && j < anchor && (GI_STRAT_TARGET.test(w) || GI_STRAT_PROTECT.test(w) || GI_STRAT_LOSS.test(w)))) {
          return !polarityAt(drop.j) ? 'deprioritize_region' : /^avoid/.test(drop.w) ? 'allow_region' : goal; // "don't avoid X" only lifts the ban, "don't forget X" names a goal
        }
        if (carryNegTarget && !held && !protect && (!target || /^(after|next|later|then)$/.test(target.w))) return 'deprioritize_region';
        if (problem && polarityAt(problem.j)) return 'threat_cleared';
        if (loss) return polarityAt(loss.j) ? 'protect_region' : null;
        if (target && (!protect || away(target.j) <= away(protect.j))) return polarityAt(target.j) ? 'deprioritize_region' : goal;
        // "stop protecting X" gives it up; "I can't hold X" is a call for help and changes no plan.
        if (protect) return !polarityAt(protect.j) ? 'protect_region' : anchor - protect.j === 1 && !/ (can|could|able) /.test(lead) ? 'deprioritize_region' : null;
        // Bare mention in a plan ("NSW first, … Victoria after"): what the team already holds is protected,
        // anything else is a target — grounded in canonical control, never guessed.
        // V11.1: "Tasmania is a trap" says something about the place and is no step of the plan; "Tasmania: avoid" is answered by the next clause.
        const about = ` ${words.slice(listEnd + 1).join(' ')} `, answer = clauses[clause.index + 1]?.tokens.filter(x => !x.filler) || [];
        if (answer.length === 1 && words.length === listEnd + 1 && GI_STRAT_DROP.test(answer[0].t)) return 'deprioritize_region';
        if (/^ (is|are|was|were|has|have|can|could|might|may|must|should|will|would|looks?|seems?|costs?|needs?|sounds?|feels?) /.test(about) && !/ (first|second|third|next|last|later|after|priority|goal|target|mine|ours|taken|claimed|captured|won|targeted) /.test(about)) return null;
        return (/\b(first|then|after|next|later|actually|instead)\b/.test(text) || clauses.length > 1) && !/^(because|though)$/.test(clause.marker || '') && !/ not (in|at) $/.test(lead) ? goal : null;
      };
      let kind = read();
      // V11.1: what a rival does to a region concerns the player's plan only where the player holds it: "don't let the rival take Queensland" protects it.
      if (kind && agentId && world.actors.some(a => a.id === agentId && a.relation === 'rival')) kind = !held ? null : words.includes('let') && !polarityAt(words.indexOf('let')) ? 'deprioritize_region' : 'protect_region';
      if (!kind) return;
      const onlyAt = words.lastIndexOf('only');
      const only = kind === goal && onlyAt >= 0 && words[onlyAt - 1] !== 'not' && (onlyAt < anchor || onlyAt === last + 1);
      push({ kind, regionId, negated: false, agentId, pos: i, ...(only ? { only } : {}) });
      role = kind;
      firmly = listGoesOn ? leftOut!.firmly : !(ruledOut && / (not|no) (the )?$/.test(lead));
    });
    leftOut = role === 'deprioritize_region' ? { sentence: clause.sentence, firmly } : null;
    // V11.1: "keep my regions safe" (the game's own example) and "hold everything I have" mean each region the player holds; it was dropped without a word.
    const keeps = words.findIndex(w => GI_STRAT_PROTECT.test(w));
    if (last < 0 && keeps >= 0 && !polarityAt(keeps) && / (?:my (?:own |other )?(?:regions|states|territory|territories|land)|(?:everything|what|all|whatever) (?:that )?(?:i|we) (?:already |now )?(?:have|hold|own|control)) /.test(text)) {
      Object.values(world.regions).filter(r => r.controlledByPlayer).forEach(r => push({ kind: 'protect_region', regionId: r.code, negated: false, agentId: null, pos: keeps }));
    }

    // Money: a target unless the clause describes a reserve, a spending cap or a concrete purchase.
    quantities.filter(q => q.clause === clause.index && q.unit === '$' && (q.value !== null || typeof q.fraction === 'number') && !(replacedFrom >= 0 && moneyPos(q) > replacedFrom)).forEach(q => {
      const reserve = /\b(keep|preserve|reserve|reserved|safe|untouched|floor|minimum|at least|aside|save|buffer)\b/.test(text) && !/\b(reach|get to|get me to|build|make|above|over)\b/.test(text);
      const cap = /\bspend\b/.test(text) && /\b(more than|max|maximum|at most|no more|up to)\b/.test(text);
      const purchase = /\b(buy|sell|deposit|put|pay|invest|fund|spend|donate|give|bid)\b/.test(text) && !/\b(reach|get to|build|make|above|over|need)\b/.test(text);
      if (cap) push({ kind: 'spend_cap', amount: q.value ?? undefined, fraction: q.fraction, negated: false, agentId: null, pos: moneyPos(q) });
      else if (reserve) push({ kind: 'reserve', amount: q.value ?? undefined, negated: false, agentId: null, pos: moneyPos(q) });
      else if (!purchase && q.value !== null && q.role !== 'state' && q.role !== 'floor' && q.role !== 'ceiling') push({ kind: 'cash_target', amount: q.value, negated: false, agentId: agentAt(0), pos: moneyPos(q) });
    });
    if (/\bspend\b/.test(text) && /\bhalf\b/.test(text) && /\b(more than|no more|at most|max)\b/.test(text)) push({ kind: 'spend_cap', fraction: 0.5, negated: false, agentId: null });

    const regionsQ = quantities.find(q => q.clause === clause.index && q.unit === 'regions' && q.value !== null);
    if (regionsQ && /\b(control|win|own|hold|get|reach|have|take|need)\b/.test(text)) push({ kind: 'regions_count', count: regionsQ.value!, negated: false, agentId: null });

    if (has(GI_STRAT_PROJECT) && /\b(finish|finished|complete|completed|build|built|fund|funded|done)\b/.test(text)) {
      const hint = words.find(w => GI_STRAT_PROJECT.test(w) && !/^(project|infrastructure)$/.test(w)) || words.find(w => GI_STRAT_PROJECT.test(w))!;
      push({ kind: 'project', projectHint: hint, negated: false, agentId: null });
    }
    if (/\bcontracts?\b/.test(text)) {
      if (/\b(forget|drop|ignore|skip|stop caring about)\b/.test(text)) push({ kind: 'contracts_drop', negated: false, agentId: null });
      else if (/\b(focus|finish|complete|do|work on|prioriti[sz]e)\b/.test(text)) push({ kind: 'contracts', negated: false, agentId: null });
    }
    if (/\bdebt\b/.test(text) && /\b(pay|clear|eliminate|off|zero|rid)\b/.test(text)) push({ kind: 'debt', negated: false, agentId: null });
    if (/\bwin\b|\bwinning\b|\bvictory\b/.test(text) || /\bstrategy\b/.test(text)) {
      if (/\bnet ?worth\b/.test(text)) push({ kind: 'mission_net_worth', negated: false, agentId: null });
      if (/\bregions?\b|\bregional\b|\bterritor/.test(text) && !/\bnot (through |by |via )?regions?\b/.test(text)) push({ kind: 'mission_regions', negated: false, agentId: null });
      if (/\b(most money|cash|money)\b/.test(text) && !/\bnet ?worth\b/.test(text) && !/\bregions?\b/.test(text)) push({ kind: 'mission_money', negated: false, agentId: null });
    }
    if (/\bloans?\b/.test(text) && (/\b(remove|drop|lift|cancel|forget)\b.*\b(restriction|limit|rule|ban)\b/.test(text) || /\bloans? (are|is) (fine|ok|okay|allowed)\b/.test(text))) push({ kind: 'loan_allowed', negated: false, agentId: null });
    const turnDeadline = text.match(/\b(?:before|by) (?:turn|round|day) (\d{1,3})\b/);
    if (turnDeadline) push({ kind: 'deadline_turn', count: Number(turnDeadline[1]), negated: false, agentId: null });
    const within = text.match(/\bwithin (\d{1,2}) (?:turns|rounds|days)\b/);
    if (within) push({ kind: 'deadline_turn', count: world.turn + Number(within[1]), negated: false, agentId: null });
    if (/\b(no matter what|whatever happens|at all costs|always|the whole time|at all times)\b/.test(text)) push({ kind: 'lock', negated: false, agentId: null });
    carryNegTarget = !toks.some(t => t.entity?.kind === 'region') && toks.some((t, j) => GI_STRAT_TARGET.test(t.t) && !/^(after|next|later|then)$/.test(t.t) && polarityAt(j));
  });
  void lowerText;
  // V11.1: "take X after Y" and "before X, take Y" name the later step first.
  clauses.forEach((c, n) => {
    const [first, next] = c.tokens.map(t => t.t), early = /^(after|once)$/.test(first || ''), own = out.filter(r => r.clause === c.index);
    if (!own.length || (!early && first !== 'before') || /^(that|this|it|which|all)$/.test(next || '')) return;
    if (n && /^(go|going|look|looking|come|coming)$/.test(clauses[n - 1].tokens.slice(-1)[0]?.t || '')) return; // "go after X" is a chase, not an order
    const near = [...clauses.slice(0, n).reverse(), ...clauses.slice(n + 1)].filter(x => x.sentence === c.sentence).map(x => out.filter(r => r.clause === x.index)).find(rs => rs.length);
    if (!near) return;
    const orders = near.map(r => r.order), order = early ? Math.min(...orders) - 0.5 : Math.max(...orders) + 0.5;
    own.forEach(r => { r.order = order; });
  });
  return out;
}

export function parseGILanguage(query: string, world: GIWorld, ctxIn: GIConversationContext): GISemanticFrame {
  const ctx = sanitizeGIConversationContext(ctxIn);
  const lex = buildGILexicon(world);
  const normalizedText = normalizeGILanguage(query);
  const tokens = giTokenize(normalizedText);
  tokens.forEach(t => { if (t.kind === 'word' && GI_FILLER_WORDS.has(t.t)) t.filler = true; });
  // "kind of" / "sort of" are filler pairs.
  tokens.forEach((t, i) => { if (t.t === 'of' && (tokens[i - 1]?.t === 'kind' || tokens[i - 1]?.t === 'sort')) t.filler = true; });
  // "like" is content after "would/i'd/do" ("I'd like…").
  tokens.forEach((t, i) => { if (t.t === 'like' && /^(would|do|i|you)$/.test(tokens[i - 1]?.t || '')) t.filler = false; });
  const { corrections, uncorrected } = giRecoverTypos(tokens, lex, ctx);
  giTagEntities(tokens, lex, query);
  const canonicalText = tokens.map(t => t.raw).join(' ').replace(/\s+([.?!,;:])/g, '$1').replace(/\s+'s\b/g, "'s").trim();
  const clauses = giSegmentClauses(tokens);
  const lowerText = tokens.filter(t => t.kind !== 'punct').map(t => t.t).join(' ');

  // Entities: grounded resolution on the recovered text (+ tags for fuzzy names / lower-case codes).
  const resolution = resolveGIEntities(canonicalText, world);
  const entities: GIEntityRef[] = [...resolution.entities];
  tokens.forEach(t => { if (t.entity && !entities.some(e => e.kind === t.entity!.kind && e.id === t.entity!.id)) entities.push({ ...t.entity, confidence: t.correctedFrom ? Math.min(t.entity.confidence, 0.82) : t.entity.confidence }); });

  // Polarity-aware propositions: every hit keeps its polarity; only ACTIVE ones drive reasoning.
  const propositions = giDetectConcepts(clauses, world, ctx);
  const concepts = propositions.filter(giConceptActive);
  const actions = giDetectActions(clauses, world, propositions, ctx);
  const allConstraints = giExtractConstraints(clauses, actions, world);
  const quantities = giExtractQuantities(clauses);
  // "my cash" inside a limit ("don't spend more than 25% of my cash") is not a status question.
  if (quantities.some(q => q.role === 'floor' || q.role === 'ceiling' || q.role === 'target')) {
    for (let i = concepts.length - 1; i >= 0; i--) if (concepts[i].id === 'status_request') concepts.splice(i, 1);
  }
  // Quantity-driven spending constraints (floors / ceilings resolved against live cash later).
  quantities.forEach(q => {
    if (q.role === 'floor') allConstraints.push({ subject: 'cash_floor', policy: 'minimum', strength: 1, amount: q, clause: q.clause, evidence: q.raw });
    if (q.role === 'ceiling') allConstraints.push({ subject: 'cash_ceiling', policy: 'maximum', strength: 1, amount: q, clause: q.clause, evidence: q.raw });
  });
  const constraints = allConstraints.filter(c => c.strength >= 0.75 || c.policy === 'minimum' || c.policy === 'maximum');
  const preferences = allConstraints.filter(c => !constraints.includes(c));
  const time = giExtractTime(clauses, quantities, concepts);
  const conditions = giExtractConditions(clauses, actions, world);
  const negations = clauses.flatMap(c => c.tokens.some(t => /^(not|no|never|without|except)$/.test(t.t)) ? [{ clause: c.index, scope: c.text }] : []);
  const references = detectGIReferences(lowerText);

  // Comparisons: explicit "or"/"vs", or implicit (keep vs sell, stay vs go, act vs wait).
  const comparisons: GISemanticFrame['comparisons'] = [];
  if (/\b(or|vs|versus|instead of|rather than|compared to)\b/.test(lowerText) && (actions.length >= 2 || entities.filter(e => e.kind === 'region').length >= 2)) comparisons.push({ kind: 'explicit', options: actions.map(a => `${a.family}${a.regionId ? ':' + a.regionId : a.resource ? ':' + a.resource : ''}`), evidence: 'or' });
  else if (concepts.some(h => h.id === 'implicit_comparison') || /\bkeeping\b.*\b(gold|iron|resource)|\bleav(e|ing)\b.*\bfor\b|\bwaiting\b.*\b(smarter|better)\b/.test(lowerText)) comparisons.push({ kind: 'implicit', options: actions.map(a => a.family), evidence: concepts.find(h => h.id === 'implicit_comparison')?.evidence || 'implicit' });

  // Causal language is a hypothesis to check, never repeated as fact.
  const hypotheses: GISemanticFrame['hypotheses'] = [];
  clauses.forEach(c => {
    const ct = c.tokens.map(t => t.t).join(' ');
    // Only a proposed CAUSE counts ("because I spent too much on infrastructure"), not a situation.
    if (c.marker === 'because' && /\b(spent|spending|spend|bought|buying|built|building|invested|investing|infrastructure|project|projects|rail|loan|loans|debt|interest|maintenance|travel|travelling|traveling|fees|costs?)\b/.test(ct)) hypotheses.push({ text: c.text, kind: 'causal' });
    else if (/\b(is|are) (killing|ruining|hurting|draining|wrecking|eating) my\b/.test(ct)) hypotheses.push({ text: c.text, kind: 'causal' });
  });

  const isQuestion = clauses.some(c => c.form === 'question') || /\?/.test(query);
  // A problem stated together with a limit on what to do ("no debt pls, riley almost got nsw, im low
  // on money") or a stated need ("I need to stop Riley…") is an implied request for advice.
  const limitStated = allConstraints.some(c => c.subject !== 'cash_floor' && c.subject !== 'cash_ceiling' && (c.policy === 'forbidden' || c.policy === 'avoid' || c.policy === 'fallback_only'));
  const needStated = /\b(need|have|got|want) to (stop|protect|defend|hold|keep|save|fix|get|make|raise|find)\b/.test(lowerText);
  const impliedRequest = !isQuestion && (limitStated || needStated) && (concepts.some(h => h.id === 'liquidity_low' || h.id === 'region_threat' || h.id === 'need_cash') || actions.some(a => a.family === 'defend'));
  const implicit = !isQuestion && !impliedRequest && !concepts.some(h => ['recommendation_request', 'severity', 'diagnosis_request', 'afford_question', 'plan_request', 'status_request'].includes(h.id));
  const repair = giDetectRepair(clauses, entities, concepts, allConstraints, ctx, world, lowerText);
  const base = { clauses, concepts, quantities, actions, time, entities, propositions };
  const { goals, problems, threats } = giBuildGoalsProblems(base, world, lowerText);

  const requestKinds: GISemanticFrame['requestKinds'] = [];
  const req = (k: GISemanticFrame['requestKinds'][number]) => { if (!requestKinds.includes(k)) requestKinds.push(k); };
  const has = (id: GIConceptId) => concepts.some(h => h.id === id);
  if (has('recommendation_request') || impliedRequest || (!isQuestion && goals.length && !implicit)) req('recommendation');
  if (has('diagnosis_request')) req('diagnosis');
  if (has('severity')) req('severity');
  if (comparisons.length) req('comparison');
  if (has('plan_request')) req('plan');
  if (has('status_request')) req('status');
  if (has('explain_request')) req('explanation');
  if (has('afford_question')) req('affordability');
  if (has('prediction_request')) req('prediction');
  if (has('history_request')) req('history');
  if (/\bwhat (if|happens)\b|\bsimulate\b/.test(lowerText)) req('simulation');
  if (/^(the|is the|so the)\b.*\?$/.test(query.trim()) || /^.{0,40}\$[\d,]+k?\?$/.test(query.trim())) req('confirmation');
  // Problem statements with a recovery request ("help", "what now") are recommendations with diagnosis support.
  if (!requestKinds.length && (goals.some(g => g.kind === 'retain_region' || g.kind === 'cash_increase') || (problems.length && has('recommendation_request')))) req('recommendation');

  const style: GIResponseStyle = has('style_direct') ? 'direct' : has('style_concise') ? 'concise' : has('style_math') ? 'math' : has('style_expanded') ? 'expanded' : has('style_detailed') ? 'detailed' : 'standard';

  // Verb canonicalisation for option building (region/resource-bound so "keep $2K" is untouched).
  let optionText = canonicalText;
  optionText = optionText.replace(/\b(dump|dumping|liquidate|offload|unload|cash out|get rid of|flip|be sold|sold)\b/gi, 'sell');
  optionText = optionText.replace(/\bbe (defended|protected)\b/gi, 'defend');
  optionText = optionText.replace(/\b(head over to|head to|head for|bounce to|make my way to|get to|go after|leave for|push into|expand into|expand to|fly to)\b/gi, 'travel to');
  optionText = optionText.replace(/\b(try|go|going)\s+(?!to\b|into\b)(\S+)(\s+\S+)?/gi, (m0: string, _v: string, w1: string, w2: string | undefined) => {
    const one = resolveGIEntities(w1.replace(/[?.!,]+$/, ''), world).entities.some(e => e.kind === 'region');
    const two = !one && w2 && resolveGIEntities(`${w1} ${w2}`.replace(/[?.!,]+$/, ''), world).entities.some(e => e.kind === 'region');
    return one || two ? `travel to ${w1}${w2 || ''}` : m0;
  });
  optionText = optionText.replace(/\b(shore up|save|keep|protect)\s+(?=\S)/gi, (m0, _v, off, str) => {
    const rest = String(str).slice(off + m0.length, off + m0.length + 30);
    return resolveGIEntities(rest.split(/[\s,.?!]+/).slice(0, 3).join(' '), world).entities.some(e => e.kind === 'region') ? 'defend ' : m0;
  });
  optionText = optionText.replace(/\bleave\s+(\S+)\s+and\s+(travel to|try)\b/gi, 'travel to');

  const relations = giBuildLanguageRelations(propositions, actions);
  const strategic = giReadStrategicClauses(clauses, quantities, world, ctx, lowerText);
  const partial = {
    originalQuery: query, normalizedText, canonicalText, optionText, corrections, uncorrected, clauses, concepts, requestKinds, goals, problems, threats,
    entities, actions, constraints, preferences, conditions, time, quantities, comparisons, negations, references, hypotheses,
    conversationRepair: repair, style, isQuestion, implicit, propositions, relations, strategic
  };
  const capabilityScores = giScoreCapabilities(partial, world, ctx);

  // Candidate interpretations for genuinely ambiguous short questions.
  const alternativeFrames: GICandidateInterpretation[] = [];
  const bare = lowerText.replace(/[?.!]/g, '').trim();
  GI_AMBIGUOUS_PHRASES.forEach(a => {
    if (!a.re.test(`${bare}?`) && !a.re.test(bare)) return;
    a.candidates.forEach((c, i) => alternativeFrames.push({ id: `alt${i}`, label: c.label, capability: c.capability, confidence: Math.round(c.weight(world) * 100) / 100, query: c.query.replace('{location}', world.player.locationName) }));
  });
  alternativeFrames.sort((x, y) => y.confidence - x.confidence || x.id.localeCompare(y.id));

  const graph = giBuildLanguageGraph({ threats, problems, goals, constraints, preferences, actions, entities, hypotheses }, world);
  const words = tokens.filter(t => t.kind === 'word');
  const unknownShare = words.length ? uncorrected.length / words.length : 0;
  const languageConfidence = Math.max(0.2, Math.min(1, 0.95 - unknownShare * 0.8 - corrections.length * 0.03));
  const entityConfidence = entities.length ? entities.reduce((s, e) => s + e.confidence, 0) / entities.length : 0.85;
  const referenceConfidence = references.length ? (ctx.activeTopic || ctx.lastComparison.length ? 0.8 : 0.45) : 0.95;
  const signal = concepts.length + actions.length + goals.length + constraints.length + (comparisons.length ? 1 : 0) + requestKinds.length;
  const semanticFrameConfidence = Math.max(0.25, Math.min(0.97, 0.45 + Math.min(0.5, signal * 0.08) - (alternativeFrames.length > 1 && alternativeFrames[0].confidence - alternativeFrames[1].confidence < 0.15 ? 0.25 : 0)));
  return {
    ...partial,
    capabilityScores,
    alternativeFrames,
    graph,
    confidence: {
      languageConfidence: Math.round(languageConfidence * 100) / 100,
      entityConfidence: Math.round(entityConfidence * 100) / 100,
      referenceConfidence: Math.round(referenceConfidence * 100) / 100,
      semanticFrameConfidence: Math.round(semanticFrameConfidence * 100) / 100,
      attachmentConfidence: actions.length ? Math.min(...actions.map(a => a.attachmentConfidence ?? 1)) : 1
    }
  };
}

// ----------------------------------------------------------------------------
// 5. QUERY UNDERSTANDING
// ----------------------------------------------------------------------------

export type GICapability =
  | 'player_status' | 'objective_status' | 'economy_diagnosis' | 'strategic_diagnosis' | 'affordability' | 'action_validation'
  | 'action_recommendation' | 'sequence_plan' | 'comparison' | 'simulation' | 'rival_assessment' | 'teammate_status'
  | 'region_info' | 'market_info' | 'project_info' | 'contract_info' | 'history' | 'settings_lookup' | 'rules_lookup'
  | 'control' | 'control_explain' | 'conflict_check' | 'ask_engine' | 'system_explain' | 'team_command' | 'team_explain' | 'team_whatif'
  | 'strategy_preview' | 'strategy_status' | 'strategy_control' | 'strategy_whatif' | 'background_ai' | 'settings_intelligence' | 'diplomacy' | 'world_reaction' | 'living_regions' | 'factions';

export type GIAnswerShape = 'fact' | 'explanation' | 'diagnosis' | 'recommendation' | 'comparison' | 'simulation' | 'plan' | 'control' | 'clarification' | 'status' | 'prediction' | 'delegated';

export interface GIQueryUnderstanding {
  originalQuery: string;
  normalizedQuery: string;
  queryType: GIQueryType;
  primary: GICapability;
  supporting: GICapability[];
  entities: GIEntityRef[];
  resolvedReferences: Array<{ phrase: string; entity: GIEntityRef }>;
  unresolvedReferences: string[];
  ambiguous: GIEntityResolution['ambiguous'];
  options: GIOption[];
  outputType: GIAnswerShape;
  horizon: { unit: 'action' | 'turn'; count: number } | null;
  needs: { comparison: boolean; diagnosis: boolean; simulation: boolean; explanation: boolean; recommendation: boolean; control: boolean; clarification: boolean; prediction: boolean };
  constraints: GIUnderstoodConstraints;
  askIntent: AskGameIntent;
  askConfidence: number;
  controlRoute: Extract<GameIntelligenceRoute, { kind: 'control' }> | null;
  deficitReference: boolean;
  confidence: number;
  /** GI 2.1: the semantic frame the understanding was reconstructed from. */
  frame?: GISemanticFrame;
  /** GI3: which persistent-strategy intent was detected (create/update/status/control/whatif). */
  strategyIntent?: GI3IntentKind;
  /** Background AI: the question is addressed to Background AI itself. */
  backgroundTopic?: BackgroundQueryTopic;
  /** Settings Intelligence: a configuration question or desired-experience request. */
  settingsIntent?: SIIntent;
  diplomacyQuery?: DNQuery;
  worldReactionQuery?: SWRQuery;
  livingRegionsQuery?: LRQuery;
  factionQuery?: RFQuery;
  strategyControl?: GI3Control;
  /** GI 2.1: the question actually analysed (after conversation repair). */
  effectiveQuery?: string;
  repair?: GIConversationRepair | null;
  style?: GIResponseStyle;
  /** GI 2.1: final weighted capability scores (cascade prior + semantic evidence). */
  capabilityScores?: Partial<Record<GICapability, number>>;
  confidences?: GIConfidenceDimensions;
  /** Composed multi-action request ("sell … then deposit …"), validated later — never executed here. */
  composedSteps?: GILanguageAction[];
  /** GI 2.1: a strategic question that also needs AI Memory evidence (Ask-the-Game is the provider). */
  memoryEvidence?: boolean;
  /** GI 2.1: interpretations made from context that the player can correct ("Assuming you mean …"). */
  assumptions?: string[];
  /** Team Intelligence 2.0: the structured team intent (command or what-if alternative). */
  teamCommand?: TeamCommandIntent | null;
}

export interface GIUnderstoodConstraints {
  avoidLoans: boolean;
  keepReserve: boolean;
  targetAmount: number | null;
  targetRegions: number | null;
  protectPlan: boolean;
  /** GI 2.1 structured policies (hard constraints and soft preferences). */
  policies?: GIConstraint[];
  loanPolicy?: GIConstraintPolicy | null;
  /** Cash the player wants to keep (resolved against live cash). */
  cashFloor?: number | null;
  /** Most the player is willing to spend on one move. */
  spendCeiling?: number | null;
  /** Resources the player does not want sold (or only as a fallback). */
  sellPolicies?: Record<string, GIConstraintPolicy>;
  targetLabel?: string | null;
}

export const GI_NUMBER_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };

const GI_CUES = {
  why: /\bwhy\b/,
  whatIf: /\b(what if|what happens if|what would happen|what happens when|simulate|if i (sell|buy|travel|go|take|build|fund|defend|deposit|wait|don'?t|do not))\b/,
  compare: /\b(or|vs|versus|compare|compared|better|which (one|option|is better|should)|rather than|instead of)\b/,
  plan: /\b(plan|over the next|next (two|three|four|\d+|few) (turns?|actions?|moves?|steps?)|path to|sequence|step[- ]by[- ]step|how (do|can) i (win|get to|reach|recover))\b/,
  recommend: /\b(should i|what should|recommend|best (move|action|way|option|play)|what now|what do i do|fastest way|safest way|what'?s the (best|fastest|safest)|what is the (best|fastest|safest)|help me|what matters|how do i (win|recover|get))\b/,
  diagnose: /\b(losing|behind|problem|wrong|struggling|collaps|running out|keep (running|losing)|stuck|blocking|blocked|failing|pulling ahead|doing nothing|biggest (problem|issue|threat)|hurting)\b/,
  /** "Why can't I…?" — an inability only signals a diagnosis inside a question ("Can't use loans." is a limit). */
  inability: /\b(can'?t|cannot|can not|won'?t let|will not let)\b/,
  afford: /\b(afford|enough (money|cash)|pay for)\b/,
  predict: /\b(will|going to|likely|next turn|planning|predict|definitely|probably|intend|attack|threaten|threatening)\b/,
  history: /\b(last turn|happened|recently|recent|history|lately|last (few|\d+) (turns?|actions?))\b/,
  status: /\b(how much|how many|what is my|what'?s my|do i have|where am i|my (cash|money|ap|action points|location|inventory))\b/,
  rules: /\b(how does|how do .* work|what does|rules?|mechanic|explain how|what is (a|an) )\b/,
  settings: /\b(setting|settings|configure|config|option(s)? for)\b/,
  protectPlan: /\bwithout (hurting|damaging|ruining|breaking|risking|losing)\b|\b(hurt|damage) my (plan|strategy|chances?)\b/
};

function detectGIHorizon(q: string): GIQueryUnderstanding['horizon'] {
  const m = q.match(/\bnext (two|three|four|five|six|\d+) (turns?|actions?|moves?|steps?)\b/) || q.match(/\b(two|three|four|five|six|\d+)[- ](turn|action|move|step)s?\b/) || q.match(/\bover the next (two|three|four|five|six|\d+) (turns?|actions?)\b/);
  if (m) {
    const n = GI_NUMBER_WORDS[m[1]] ?? parseInt(m[1], 10);
    if (Number.isFinite(n) && n > 0) return { unit: /turn/.test(m[2]) ? 'turn' : 'action', count: Math.min(6, n) };
  }
  if (/\bthis turn\b/.test(q)) return { unit: 'turn', count: 1 };
  return null;
}

function detectGIReferences(q: string): string[] {
  const refs: string[] = [];
  const add = (p: string) => { if (!refs.includes(p)) refs.push(p); };
  if (/\b(that|this|the) (project|rail|railway|build|infrastructure)\b/.test(q)) add('project');
  if (/\b(that|this|the) (contract|job)\b/.test(q)) add('contract');
  if (/\b(go|travel|move|deposit|defend|get|stay) there\b|\b(that|this|the) (region|state)\b/.test(q)) add('region');
  if (/\b(the money|the funds|the cash|the deficit|the shortfall|the rest|the difference)\b/.test(q)) add('deficit');
  if (/\b(he|she|they|them|him|her|their)\b/.test(q)) add('actor');
  if (/\bthe (first|1st) (one|option)\b/.test(q)) add('first');
  if (/\bthe (second|2nd) (one|option)\b/.test(q)) add('second');
  if (/\bthe other (one|option)\b/.test(q)) add('other');
  if (/\bthe (cheaper|cheapest) (one|option)\b/.test(q)) add('cheaper');
  if (/\b(it|that|this)\b(?!\s+(turn|game|match|round|time|week|one|option|region|state|project|rail|railway|contract|job|plan)\b)/.test(q)) add('topic');
  return refs;
}

function refFromOption(o: GIOption): GIEntityRef | null {
  if (o.projectId) return { kind: 'project', id: o.projectId, label: o.label.replace(/^Fund /, ''), confidence: 0.9, source: 'context' };
  if (o.candidateId) return { kind: 'action', id: o.candidateId, label: o.label, confidence: 0.9, source: 'context' };
  if (o.kind === 'region' && o.regionId) return { kind: 'region', id: o.regionId, label: o.label, confidence: 0.9, source: 'context' };
  return { kind: 'action', id: o.id, label: o.label, confidence: 0.9, source: 'context' };
}

/**
 * Full query understanding. Pure and deterministic for identical (query, context, world).
 * GI 2.1: meaning first — the semantic frame (typo recovery, clauses, concepts, constraints,
 * quantities, repair) is built before the GI 2.0 cascade, which then runs on the recovered text.
 */
export function understandGIQuery(query: string, world: GIWorld, ctxIn: GIConversationContext): GIQueryUnderstanding {
  const ctx = sanitizeGIConversationContext(ctxIn);
  const frame = parseGILanguage(query, world, ctx);
  const repair = frame.conversationRepair;
  // V11.1: after a strategy sentence a short follow-up is read on its own. Repeating the plan with the region swapped in made "forget Victoria" change nothing.
  const afterPlan = Boolean(repair?.rewrittenQuery) && ['replace_entity', 'shift_focus', 'add_constraint'].includes(repair!.op) && ctx.lastStrategyDomain === 'gi3'
    && ['create', 'update'].includes(detectGI3StrategyIntent(parseGILanguage(String(ctx.lastQuery), world, { ...ctx, lastQuery: null }), world, ctx, world.gi3?.active || null).kind);
  if (repair && repair.rewrittenQuery && repair.op !== 'cancel' && !afterPlan) {
    // Conversation repair re-runs the previous question with the correction applied (one level only).
    const repairedFrame = parseGILanguage(repair.rewrittenQuery, world, { ...ctx, lastQuery: null });
    repairedFrame.conversationRepair = null;
    const u = understandGIQueryFromFrame(repair.rewrittenQuery, repairedFrame, world, ctx);
    return { ...u, originalQuery: query, effectiveQuery: repair.rewrittenQuery, repair, horizon: repair.horizon || u.horizon };
  }
  const u = understandGIQueryFromFrame(query, frame, world, ctx);
  return repair && !afterPlan ? { ...u, repair } : u;
}

/** Modes that hand authority to the AI (asking about them never changes control). */
const GI_AUTHORITY_INCREASE_MODES: PlayerControlMode[] = ['assistant', 'rescue', 'autonomous'];

function understandGIQueryFromFrame(query: string, frame: GISemanticFrame, world: GIWorld, ctx: GIConversationContext): GIQueryUnderstanding {
  const text = frame.canonicalText || query;
  const normalized = normalizeIntelligenceQuery(text);
  let control = classifyGameIntelligenceRequest(text);
  // Control safety: a question or musing about a higher-authority mode is discussion, not a command.
  const discussion = /^(should|would|could|is|are|do|does|why|what|how|maybe|perhaps|i wonder|wonder)\b/.test(normalized) || /\b(maybe|might|would it|better|worth|good idea|useful|risky)\b/.test(normalized);
  if (control.kind === 'control' && control.command === 'set_mode' && GI_AUTHORITY_INCREASE_MODES.includes(control.mode) && discussion && !/^(go|switch|set|turn|put|enable|activate|use|change)\b/.test(normalized)) {
    control = { kind: 'ask_engine' };
  }
  const ask = classifyAskGameIntent(parseAskGameNormalizedQuery(text));
  const resolution = resolveGIEntities(text, world);
  const entities = [...resolution.entities];
  frame.entities.forEach(e => { if (!entities.some(x => x.kind === e.kind && x.id === e.id)) entities.push(e); });
  // GI 2.1 entity salience: when several entities fit but one is clearly the conversation's topic
  // (active topic, last mentioned, last compared), use it and say so; otherwise ask.
  const assumptions: string[] = [];
  for (let i = resolution.ambiguous.length - 1; i >= 0; i--) {
    const amb = resolution.ambiguous[i];
    const salient = [ctx.activeTopic, ctx.last[amb.kind], ...ctx.lastComparison, ...(ctx.topicStack || []).map(t => t.topic)]
      .filter(Boolean)
      .find(r => r!.kind === amb.kind && amb.options.some(o => o.id === r!.id));
    if (salient) {
      entities.push({ ...salient, confidence: 0.75, source: 'context' });
      assumptions.push(`Assuming you mean ${salient.label} — say if you meant ${amb.options.filter(o => o.id !== salient.id).map(o => o.label).slice(0, 2).join(' or ')}.`);
      resolution.ambiguous.splice(i, 1);
    }
  }
  const resolvedReferences: GIQueryUnderstanding['resolvedReferences'] = [];
  const unresolved: string[] = [];
  const ambiguous = [...resolution.ambiguous];

  // Reference resolution against bounded context. Explicit query entities always win.
  const refs = detectGIReferences(normalized);
  const hasKind = (k: GIEntityKind) => entities.some(e => e.kind === k);
  const useRef = (phrase: string, ref: GIEntityRef | null | undefined) => {
    if (!ref) { unresolved.push(phrase); return; }
    const r = { ...ref, source: 'context' as const };
    if (!entities.some(e => e.kind === r.kind && e.id === r.id)) entities.push(r);
    resolvedReferences.push({ phrase, entity: r });
  };
  for (const phrase of refs) {
    switch (phrase) {
      case 'project': if (!hasKind('project') && !ambiguous.some(a => a.kind === 'project')) useRef('that project', ctx.last.project); break;
      case 'contract': if (!hasKind('contract')) useRef('that contract', ctx.last.contract); break;
      case 'region': if (!hasKind('region')) useRef('there', ctx.last.region); break;
      case 'actor': if (!hasKind('actor')) useRef('they', ctx.last.actor); break;
      case 'deficit': if (!ctx.lastDeficit) unresolved.push('the money'); else if (ctx.lastDeficit.forRef && !entities.some(e => e.id === ctx.lastDeficit!.forRef!.id)) useRef('the money', ctx.lastDeficit.forRef); break;
      case 'first': useRef('the first one', ctx.lastComparison[0]); break;
      case 'second': useRef('the second one', ctx.lastComparison[1]); break;
      case 'other': {
        const other = ctx.lastComparison.find(r => r.id !== ctx.lastRecommendation?.id) || ctx.lastComparison[1];
        useRef('the other one', other);
        break;
      }
      case 'cheaper': {
        const list = ctx.lastComparison.filter(r => r.kind === 'project');
        const cheapest = list.map(r => world.projects.find(p => p.id === r.id)).filter(Boolean).sort((a, b) => a!.remaining - b!.remaining)[0];
        useRef('the cheaper one', cheapest ? { kind: 'project', id: cheapest.id, label: cheapest.title, confidence: 0.85, source: 'context' } : null);
        break;
      }
      case 'topic':
        if (!entities.length && !ambiguous.length) {
          if (ctx.activeTopic) useRef('it', ctx.activeTopic);
          else if (ctx.lastComparison.length >= 2) ambiguous.push({ kind: ctx.lastComparison[0].kind, phrase: 'it', options: ctx.lastComparison.slice(0, 4) });
          else unresolved.push('it');
        }
        break;
    }
  }
  // "What if I wait?" / "Would that be worth it?" keep the active topic without a pronoun match.
  if (!entities.length && ctx.activeTopic && (/^(what if|what about|and if|would (that|it)|is (that|it)|how about)\b/.test(normalized) || /\bwait\b/.test(normalized))) {
    useRef('current topic', ctx.activeTopic);
  }

  // A9: an action aimed at "it"/"there" binds to the conversation's region only when one region is
  // clearly salient; two equally recent regions → ask instead of guessing (it changes gameplay).
  frame.actions.filter(a => !a.negated && (!a.agentId || a.agentId === 'player') && GI_ACTION_ARG_KINDS[a.family].includes('region') && !a.regionId).forEach(a => {
    const clauseText = frame.clauses[a.clause]?.tokens.map(t => t.t).join(' ') || '';
    if (!/\b(it|there|that one)\b/.test(clauseText) || entities.some(e => e.kind === 'region' && e.source === 'query')) return;
    const seenR = new Set<string>();
    const recentRegions = [ctx.activeTopic, ctx.last.region, ...ctx.lastComparison, ...ctx.recent]
      .filter((r): r is GIEntityRef => Boolean(r && r.kind === 'region'))
      .filter(r => (seenR.has(r.id) ? false : (seenR.add(r.id), true)));
    if (ctx.activeTopic?.kind === 'region') { a.regionId = ctx.activeTopic.id; a.attachmentConfidence = 0.8; }
    else if (recentRegions.length >= 2) { a.attachmentConfidence = 0.4; if (!ambiguous.some(x => x.kind === 'region')) ambiguous.push({ kind: 'region', phrase: 'it', options: recentRegions.slice(0, 3) }); }
    else if (recentRegions.length === 1) { a.regionId = recentRegions[0].id; a.attachmentConfidence = 0.85; }
  });

  let options = resolveGIOptions(frame.optionText || text, world, entities);
  // GI 2.1 robustness: when the player isn't posing an "A or B" choice, each option comes from an
  // action bound to ITS OWN target ("go VIC while Riley pressures NSW" → travel VIC, never NSW).
  const posesChoice = splitGIOptionClauses(frame.optionText || text).length >= 2;
  if (!posesChoice) {
    const bound = frame.actions.filter(a => !a.negated && (!a.agentId || a.agentId === 'player') && (a.regionId || a.resource || a.projectId));
    const frameOpts: GIOption[] = [];
    bound.forEach(a => { const o = giOptionForAction(a, world); if (o && !frameOpts.some(x => x.id === o.id)) frameOpts.push(o); });
    if (frameOpts.length) {
      const kinds = new Set(frameOpts.map(o => o.kind));
      options = [...frameOpts, ...options.filter(o => !kinds.has(o.kind) && o.kind !== 'region' && !frameOpts.some(x => x.id === o.id))];
    }
  }
  options = extendGIOptionsFromFrame(options, frame, world, ctx, normalized);
  // "Would that actually be worth it?" → weigh the option under discussion against doing nothing.
  if (/\bworth\b/.test(normalized) && options.length < 2) {
    const topicId = ctx.lastSimulation?.id || (ctx.activeTopic?.kind === 'action' ? ctx.activeTopic.id : null);
    const prior = topicId ? rebuildGIOptionFromId(topicId, world) : null;
    if (prior) {
      const wait = buildGIOption('wait', 'wait', world, []);
      options = [prior, ...(wait ? [wait] : [])];
      if (!resolvedReferences.some(r => r.entity.id === prior.id)) resolvedReferences.push({ phrase: 'that', entity: { kind: 'action', id: prior.id, label: prior.label, confidence: 0.9, source: 'context' } });
      const idx = unresolved.indexOf('it');
      if (idx >= 0) unresolved.splice(idx, 1);
    }
  }
  const cue = (k: keyof typeof GI_CUES) => GI_CUES[k].test(normalized);
  const hasRival = entities.some(e => e.kind === 'actor' && world.actors.find(a => a.id === e.id)?.relation === 'rival');
  const hasTeammate = entities.some(e => e.kind === 'actor' && world.actors.find(a => a.id === e.id)?.relation === 'teammate');
  const mentionsMode = /\b(manual|advisor|assistant|rescue|autonomous|autopilot|co-?pilot|control mode)\b/.test(normalized);

  const needs = {
    comparison: options.length >= 2 || (cue('compare') && options.length >= 2),
    simulation: cue('whatIf') || (frame.style === 'math' && options.length === 1 && Boolean(options[0].intent)),
    diagnosis: cue('diagnose') || (cue('inability') && frame.isQuestion) || (cue('why') && !options.length && !mentionsMode && (/\b(i|my|me)\b/.test(normalized))),
    explanation: cue('why'),
    recommendation: cue('recommend') || cue('plan'),
    control: control.kind === 'control',
    clarification: false,
    prediction: (hasRival || /\b(rival|opponent)\b/.test(normalized)) && cue('predict') && !cue('history')
  };
  const constraints = buildGIUnderstoodConstraints(frame, world, normalized, cue('protectPlan'));
  const frameHorizon = frame.time.find(t => t.kind === 'horizon' && t.unit && t.count);
  const horizon = detectGIHorizon(normalized) || (frameHorizon ? { unit: frameHorizon.unit!, count: Math.min(6, frameHorizon.count!) } : null);

  let primary: GICapability = 'ask_engine';
  const supporting: GICapability[] = [];
  const addSupport = (...caps: GICapability[]) => caps.forEach(c => { if (c !== primary && !supporting.includes(c)) supporting.push(c); });
  const hasProject = entities.some(e => e.kind === 'project') || ambiguous.some(a => a.kind === 'project');
  const hasRegion = entities.some(e => e.kind === 'region');
  const hasResource = entities.some(e => e.kind === 'resource');
  const hasContract = entities.some(e => e.kind === 'contract');
  const memoryish = isMemoryAwareAskIntent(ask.intent) && !needs.prediction;

  const delegatedMemoryIntents: AskGameIntent[] = ['MEMORY_RECALL', 'RELATIONSHIP_EXPLAIN', 'PLAYSTYLE_LEARNED', 'TEAM_PLAN_UPDATE', 'PLAN_STATUS', 'PLAN_CHANGE', 'CURRENT_PLAN', 'DECISION_MEMORY', 'STRATEGIC_PATTERN'];
  const targetsReference = unresolved.includes('it') && /\b(build|fund|afford|buy|accept|do|pay for)\b/.test(normalized);
  if (needs.control && control.kind === 'control') {
    primary = 'control';
  } else if (delegatedMemoryIntents.includes(ask.intent) && ask.confidence >= 0.5 && isMemoryAwareAskIntent(ask.intent) && !needs.comparison && !needs.simulation && !cue('afford')
    && !(frame.concepts.some(h => h.id === 'recommendation_request') && /\b(should i|what should|change (my )?strategy|what now)\b/.test(normalized))) {
    primary = 'ask_engine';
  } else if (targetsReference) {
    primary = cue('afford') ? 'affordability' : 'action_validation';
  } else if (mentionsMode && (cue('why') || cue('rules') || /\b(risky|safe|what does|difference|mean|better|worth|useful|good idea|should i)\b/.test(normalized) || frame.concepts.some(h => h.id === 'implicit_comparison'))) {
    primary = 'control_explain';
  } else if (needs.comparison) {
    primary = 'comparison';
    addSupport('objective_status');
    if (options.some(o => o.intent)) addSupport('simulation');
    if (needs.recommendation || cue('compare')) addSupport('action_recommendation');
    if (options.some(o => o.kind === 'deposit' || o.kind === 'region')) addSupport('rival_assessment');
  } else if (needs.simulation) {
    primary = 'simulation';
    addSupport('objective_status');
    if (/\bworth\b/.test(normalized) || needs.recommendation) addSupport('action_recommendation');
    if (ctx.lastDeficit || /\bwait\b/.test(normalized)) addSupport('affordability');
  } else if (cue('afford') || (/\bworth (it|doing)\b/.test(normalized) && (hasProject || entities.length > 0))) {
    primary = 'affordability';
    if (hasProject) addSupport('project_info');
    addSupport('economy_diagnosis');
    if (constraints.protectPlan || /\bworth\b/.test(normalized)) addSupport('objective_status', 'conflict_check', 'action_recommendation');
  } else if (needs.prediction) {
    primary = 'rival_assessment';
    addSupport('history');
  } else if (cue('settings')) {
    primary = 'settings_lookup';
  } else if (/\b(teammate|partner|ally)\b/.test(normalized) && !memoryish) {
    primary = 'teammate_status';
    addSupport('history');
  } else if (v100IsFocusQuestion(normalized)) {
    // V10.0 (SECTION 20AY, F4): "Why is <goal> my focus?" asks about the objective. It used to fall into the diagnosis
    // branch below ("why … my …"), which read "money" in the goal's name as a cash problem: "Why your cash is tight".
    primary = 'objective_status';
    addSupport('action_recommendation', 'conflict_check');
  } else if (needs.diagnosis && !hasContract && !(hasProject && /\b(build|fund|this)\b/.test(normalized))) {
    const economic = /\b(money|cash|broke|economy|economic|finance|income|spending|running out|debt|loan|afford)\b/.test(normalized);
    primary = hasTeammate ? 'teammate_status' : (economic ? 'economy_diagnosis' : 'strategic_diagnosis');
    if (!economic && !hasTeammate) addSupport('economy_diagnosis', 'rival_assessment', 'objective_status');
    if (economic) addSupport('objective_status');
    if (needs.recommendation || horizon || /\b(recover|fix|what (should|do) i)\b/.test(normalized)) addSupport(horizon ? 'sequence_plan' : 'action_recommendation');
    addSupport('conflict_check');
  } else if (needs.diagnosis && (hasContract || hasProject)) {
    primary = 'action_validation';
    addSupport(hasProject ? 'project_info' : 'contract_info', 'action_recommendation');
  } else if (cue('plan') || horizon) {
    primary = 'sequence_plan';
    addSupport('objective_status', 'conflict_check');
  } else if (needs.recommendation || /\b(what should i do|next)\b/.test(normalized)) {
    primary = 'action_recommendation';
    addSupport('objective_status', 'conflict_check');
    if (constraints.targetAmount || /\b(money|cash|recover|liquidity)\b/.test(normalized)) addSupport('economy_diagnosis');
  } else if (hasTeammate && !memoryish) {
    primary = 'teammate_status';
    addSupport('history');
  } else if (hasRival && (cue('history') || /\b(doing|done|up to)\b/.test(normalized)) && !memoryish) {
    primary = 'rival_assessment';
    addSupport('history');
  } else if (cue('history') && !memoryish) {
    primary = 'history';
  } else if (hasProject && !memoryish) {
    primary = 'project_info';
  } else if (hasContract) {
    primary = 'contract_info';
  } else if (hasResource && (/\b(worth|price|value|sell for|cost)\b/.test(normalized) || /\b(where|which region)\b/.test(normalized))) {
    primary = 'market_info';
  } else if (hasRegion) {
    primary = 'region_info';
  } else if (cue('status')) {
    primary = 'player_status';
  } else if (cue('settings')) {
    primary = 'settings_lookup';
  } else if (/\b(objective|goal|win condition|winning|win)\b/.test(normalized)) {
    primary = 'objective_status';
  }

  // ---- GI 2.1: weighted capability scoring (cascade prior + semantic frame evidence) ----
  const cascadePrimary = primary;
  const locked = ['control', 'control_explain', 'comparison', 'simulation', 'settings_lookup'].includes(primary) || targetsReference
    || (primary === 'objective_status' && v100IsFocusQuestion(normalized)) // V10.0 (SECTION 20AY, F4): the semantic scores cannot turn it back into a cash diagnosis
    || (primary === 'ask_engine' && delegatedMemoryIntents.includes(ask.intent) && ask.confidence >= 0.5)
    || (primary === 'rival_assessment' && needs.prediction);
  const scores: Partial<Record<GICapability, number>> = { ...frame.capabilityScores };
  const bump = (c: GICapability, v: number) => { scores[c] = Math.round(((scores[c] || 0) + v) * 100) / 100; };
  const weakPrior = ['region_info', 'market_info', 'project_info', 'contract_info', 'player_status', 'objective_status', 'history', 'teammate_status'].includes(primary);
  if (primary !== 'ask_engine') bump(primary, locked ? 5 : weakPrior ? 0.3 : 0.6);
  else if (ask.confidence >= 0.6) bump('ask_engine', 0.5);
  supporting.forEach(c => bump(c, 0.2));
  if (!locked) {
    const ranked = (Object.keys(scores) as GICapability[]).filter(c => (scores[c] || 0) > 0)
      .sort((a, b) => (scores[b]! - scores[a]!) || (a === cascadePrimary ? -1 : b === cascadePrimary ? 1 : a.localeCompare(b)));
    // Comparison / simulation need real options; they are never chosen from wording alone.
    const needsOptions = (c: GICapability) => (c === 'comparison' && options.length < 2) || (c === 'simulation' && !options.length);
    ranked.splice(0, ranked.length, ...ranked.filter(c => !needsOptions(c)));
    const best = ranked[0];
    if (best && best !== primary && (scores[best] || 0) >= 0.45) {
      primary = best;
      supporting.splice(0, supporting.length);
    }
    // Supporting capabilities from semantic evidence (bounded; the planner budget still applies).
    ranked.filter(c => c !== primary && (scores[c] || 0) >= 0.3 && c !== 'ask_engine').slice(0, 4).forEach(c => addSupport(c));
    if (cascadePrimary !== primary && cascadePrimary !== 'ask_engine' && (scores[cascadePrimary] || 0) >= 0.3) addSupport(cascadePrimary);
    if (['action_recommendation', 'strategic_diagnosis', 'economy_diagnosis', 'sequence_plan'].includes(primary)) addSupport('objective_status', 'conflict_check');
    if (supporting.length > 5) supporting.splice(5);
  }
  if (primary === 'action_recommendation' || primary === 'sequence_plan') needs.recommendation = true;
  if (primary === 'strategic_diagnosis' || primary === 'economy_diagnosis' || supporting.includes('strategic_diagnosis') || supporting.includes('economy_diagnosis')) {
    if (frame.problems.length || frame.concepts.some(h => h.id === 'severity' || h.id === 'diagnosis_request')) needs.diagnosis = true;
  }
  // Composed multi-action requests ("sell … then put $3K into NSW") → a validated sequence.
  const composedSteps = frame.actions.filter(a => !a.negated && (!a.agentId || a.agentId === 'player') && ['sell', 'defend', 'travel', 'buy', 'fund'].includes(a.family));
  const isComposed = composedSteps.length >= 2 && new Set(composedSteps.map(a => a.step)).size >= 2 && !posesChoice && primary !== 'control';
  if (isComposed) { primary = 'sequence_plan'; addSupport('simulation'); needs.comparison = false; }
  // A conditional instruction ("if Riley attacks NSW, defend it; otherwise…") is a strategy to explain and validate.
  if (!isComposed && frame.conditions.some(c => c.isStrategy) && primary !== 'control') { primary = 'sequence_plan'; needs.prediction = false; addSupport('rival_assessment'); }

  // ---- Diplomacy & Negotiation 2.0: deals with other actors (gameplay — never routed to settings) ----
  let diplomacyQuery: DNQuery | undefined;
  if (primary !== 'control' && world.diplomacy?.enabled) {
    const dq = detectDiplomacyQuery(frame.originalQuery || query, world, ctx);
    if (dq) {
      diplomacyQuery = dq;
      primary = 'diplomacy';
      supporting.splice(0, supporting.length);
      needs.comparison = false; needs.simulation = false; needs.prediction = false; needs.recommendation = false; needs.diagnosis = false;
    }
  }

  // ---- Regional Factions: who cares, what they want, who they support (stakeholder questions/commands) ----
  let factionQuery: RFQuery | undefined;
  if (primary !== 'control' && !diplomacyQuery && world.factions) {
    const fq = detectFactionQuery(frame.originalQuery || query, world);
    if (fq) {
      factionQuery = fq;
      primary = 'factions';
      supporting.splice(0, supporting.length);
      needs.comparison = false; needs.simulation = false; needs.prediction = false; needs.recommendation = false; needs.diagnosis = false;
    }
  }

  // ---- Living Regions: questions about a region's condition, needs, value and trajectory ----
  let livingRegionsQuery: LRQuery | undefined;
  if (primary !== 'control' && !diplomacyQuery && !factionQuery && world.livingRegions) {
    const lq = detectLivingRegionsQuery(frame.originalQuery || query, world);
    if (lq) {
      livingRegionsQuery = lq;
      primary = 'living_regions';
      supporting.splice(0, supporting.length);
      needs.comparison = false; needs.simulation = false; needs.prediction = false; needs.recommendation = false; needs.diagnosis = false;
    }
  }

  // ---- World Reaction: causal questions about what changed and why (only when causal records exist) ----
  let worldReactionQuery: SWRQuery | undefined;
  if (primary !== 'control' && !diplomacyQuery && !livingRegionsQuery && !factionQuery && world.worldReaction) {
    const wq = detectWorldReactionQuery(frame.originalQuery || query, world);
    if (wq) {
      worldReactionQuery = wq;
      primary = 'world_reaction';
      supporting.splice(0, supporting.length);
      needs.comparison = false; needs.simulation = false; needs.prediction = false; needs.recommendation = false; needs.diagnosis = false;
    }
  }

  // ---- Game Intelligence 3.0: persistent strategy (above Team OS; GI 2.1 frame is the only input) ----
  let strategyIntent: GI3IntentKind | undefined;
  let strategyControl: GI3Control | undefined;
  if (primary !== 'control' && !diplomacyQuery && !worldReactionQuery && !livingRegionsQuery && !factionQuery) {
    const det = detectGI3StrategyIntent(frame, world, ctx, world.gi3?.active || null);
    // A team-coordination instruction with no multi-turn goal stays with Team Intelligence.
    const teamOnly = det.kind === 'create' && Boolean(world.team?.enabled) && !det.signals.some(sg => sg === 'mission' || sg === 'ordered goals' || sg === 'cash target' || sg === 'leaves a region out') && !/\b(my plan|strategy|over the next|few turns|win)\b/.test(normalized);
    if (det.kind !== 'none' && !teamOnly) {
      strategyIntent = det.kind;
      strategyControl = det.control;
      primary = det.kind === 'status' ? 'strategy_status' : det.kind === 'control' ? 'strategy_control' : det.kind === 'whatif' ? 'strategy_whatif' : 'strategy_preview';
      supporting.splice(0, supporting.length);
      needs.comparison = false; needs.simulation = false; needs.prediction = false;
    }
  }

  // ---- Background AI: questions addressed to it ("what are you watching?", "what would you do?") ----
  let backgroundTopic: BackgroundQueryTopic | undefined;
  if (primary !== 'control' && !strategyIntent && !diplomacyQuery && !worldReactionQuery && !livingRegionsQuery && !factionQuery) {
    // Read the player's own words too: typo correction can rewrite rare verbs ("watching" → "catching").
    const topic = detectBackgroundAIQuery(normalizeIntelligenceQuery(frame.originalQuery || '')) || detectBackgroundAIQuery(normalized);
    if (topic) {
      backgroundTopic = topic;
      primary = 'background_ai';
      supporting.splice(0, supporting.length);
      needs.comparison = false; needs.simulation = false; needs.prediction = false;
    }
  }

  // ---- Settings Intelligence 2.0: configuration questions and desired-experience requests ----
  // GI3 (what the player wants in the match) stays separate: only AI / teammate / game-configuration
  // language reaches here, and a GI3 strategy never becomes settings permission.
  let settingsIntent: SIIntent | undefined;
  if (primary !== 'control' && !strategyIntent && !backgroundTopic && !diplomacyQuery && !worldReactionQuery && !livingRegionsQuery && !factionQuery) {
    const si = world.settingsIntel ? understandSettingsIntent(frame.originalQuery || normalized, world.actors.filter(a => a.relation === 'teammate').map(a => a.name)) : null;
    // A behaviour symptom ("why won't my teammate spend?") belongs to Settings Intelligence only when the
    // configuration actually contributes (or settings are named); otherwise the cross-system answer explains it.
    const symptomNeedsConfig = Boolean(si && si.symptom && !/\bsettings?|configur/.test(normalized) && (() => {
      const v = world.settingsIntel!;
      const { snapshot } = buildSettingsIntelligenceHealth(v.settings, v.ctx, v.state);
      const d = diagnoseSettingsSymptom(si!, snapshot, v.settings, v.evidence);
      return d.classification === 'gameplay' || d.classification === 'none';
    })());
    if (si && !symptomNeedsConfig) {
      settingsIntent = si;
      primary = 'settings_intelligence';
      supporting.splice(0, supporting.length);
      needs.comparison = false; needs.simulation = false; needs.prediction = false;
    }
  }

  // ---- Team Intelligence 2.0: GI 2.1 is the front door to the Team Operating System ----
  let teamCommand: TeamCommandIntent | null = null;
  const teamView = world.team && world.team.enabled ? world.team : null;
  if (teamView && primary !== 'control' && !strategyIntent && !backgroundTopic && !settingsIntent && !diplomacyQuery && !worldReactionQuery && !livingRegionsQuery && !factionQuery) {
    const mateNames = world.actors.filter(a => a.relation === 'teammate').map(a => a.name.toLowerCase());
    const teamWords = /\b(our team|the team|team plan|team strategy|our plan|our strategy|we|us|our|teammate|partner|ally|roles?|swap|allocated|on track|enemy team|other team|rival team|opposing team|coordination|task|tasks|treasury|reserved|paused|postponed|replan|replanned|changed this turn|money first|funded first|which objective)\b/.test(normalized) || mateNames.some(n => new RegExp(`\\b${giEscape(n)}\\b`).test(normalized))
      || /\bwho should (handle|take|defend|hold|cover)\b/.test(normalized);
    const whatIf = /\b(what if|what happens if|what would happen if|suppose)\b/.test(normalized);
    if (whatIf && teamWords) {
      const alt = parseTeamCommandFromFrame(frame, world, ctx, true);
      if (alt && (alt.responsibilities.length || alt.priorities.length || alt.swap || alt.reserveFloor !== null)) { teamCommand = alt; primary = 'team_whatif'; }
    }
    // "What happens if NSW becomes critical?" is a question about the team's contingencies.
    if (!teamCommand && whatIf && /\b(critical|dangerous|under (attack|pressure)|falls?|lost)\b/.test(normalized) && (teamWords || world.team?.state.contract?.contingencies.length)) primary = 'team_explain'; else if (!frame.isQuestion || /^(swap|switch|make that|make it|actually)\b/.test(normalized)) {
      const cmd = parseTeamCommandFromFrame(frame, world, ctx);
      if (cmd) { teamCommand = cmd; primary = 'team_command'; }
    }
    if (!teamCommand && teamWords && (frame.isQuestion || /^(explain|show|tell me)\b/.test(normalized) || /\b(maybe|perhaps|should|shouldn't)\b/.test(normalized)) && !['comparison', 'simulation', 'control_explain'].includes(primary)) primary = 'team_explain';
    if (primary === 'team_command' || primary === 'team_explain' || primary === 'team_whatif') { supporting.splice(0, supporting.length); needs.comparison = false; needs.simulation = false; needs.prediction = false; }
  }

  // Ambiguous references → clarification (never a guess).
  const clarificationNeeded = (
    (ambiguous.length > 0 && !['control', 'control_explain', 'comparison', 'team_command', 'team_explain', 'team_whatif', 'strategy_preview', 'strategy_status', 'strategy_control', 'strategy_whatif', 'background_ai', 'settings_intelligence', 'diplomacy', 'world_reaction', 'living_regions', 'factions'].includes(primary))
    || (unresolved.length > 0 && ['affordability', 'simulation', 'action_validation', 'project_info'].includes(primary) && !entities.length && !options.length)
    || targetsReference
  );
  needs.clarification = clarificationNeeded;

  const majorFacets = [needs.diagnosis, needs.recommendation, needs.comparison, needs.simulation, needs.prediction, primary === 'affordability'].filter(Boolean).length;
  const typeByPrimary: Partial<Record<GICapability, GIQueryType>> = {
    control: 'control', control_explain: 'explanation', comparison: 'comparison', simulation: 'simulation', affordability: 'affordability',
    rival_assessment: needs.prediction ? 'prediction' : 'history', economy_diagnosis: 'diagnosis', strategic_diagnosis: 'diagnosis',
    teammate_status: 'status', action_validation: 'explanation', sequence_plan: 'planning', action_recommendation: 'recommendation',
    history: 'history', project_info: 'factual', contract_info: 'factual', market_info: 'factual', region_info: 'factual',
    player_status: 'status', settings_lookup: 'settings', objective_status: 'status', ask_engine: cue('rules') ? 'rules' : 'factual',
    system_explain: 'explanation', team_command: 'planning', team_explain: 'explanation', team_whatif: 'simulation', strategy_preview: 'planning', strategy_status: 'explanation', strategy_control: 'planning', strategy_whatif: 'simulation', background_ai: 'explanation', settings_intelligence: 'explanation', diplomacy: 'explanation', world_reaction: 'explanation', living_regions: 'explanation', factions: 'explanation'
  };
  const queryType: GIQueryType = clarificationNeeded ? 'clarification' : (majorFacets >= 2 && primary !== 'control' ? 'compound' : (typeByPrimary[primary] || 'factual'));
  const shapeByType: Record<GIQueryType, GIAnswerShape> = {
    factual: 'fact', explanation: 'explanation', diagnosis: 'diagnosis', recommendation: 'recommendation', comparison: 'comparison',
    simulation: 'simulation', planning: 'plan', status: 'status', prediction: 'prediction', rules: 'delegated', settings: 'fact',
    control: 'control', history: 'fact', affordability: 'explanation', compound: needs.diagnosis ? 'diagnosis' : 'recommendation', clarification: 'clarification'
  };
  let outputType = shapeByType[queryType];
  if (primary === 'ask_engine') outputType = 'delegated';

  const entityConfidence = entities.length ? entities.reduce((s, e) => s + e.confidence, 0) / entities.length : 0.8;
  const primaryConfidence = primary === 'ask_engine' ? Math.max(0.3, ask.confidence) : (primary === 'control' ? 0.95 : 0.85);
  const confidence = Math.max(0.1, Math.min(1, primaryConfidence * 0.6 + entityConfidence * 0.4 - (unresolved.length ? 0.15 : 0) - (ambiguous.length ? 0.2 : 0)));

  return {
    originalQuery: query,
    normalizedQuery: normalized,
    queryType,
    primary,
    supporting,
    entities,
    resolvedReferences,
    unresolvedReferences: unresolved,
    ambiguous,
    options,
    outputType,
    horizon,
    needs,
    constraints,
    askIntent: ask.intent,
    askConfidence: ask.confidence,
    controlRoute: control.kind === 'control' ? control : null,
    deficitReference: refs.includes('deficit'),
    confidence: Math.round(Math.min(confidence, 0.5 + frame.confidence.semanticFrameConfidence * 0.5) * 100) / 100,
    frame,
    effectiveQuery: query,
    repair: null,
    style: frame.style,
    capabilityScores: scores,
    confidences: { ...frame.confidence, referenceConfidence: unresolved.length ? Math.min(frame.confidence.referenceConfidence, 0.4) : frame.confidence.referenceConfidence },
    composedSteps: isComposed ? composedSteps : undefined,
    assumptions,
    memoryEvidence: isMemoryAwareAskIntent(ask.intent) && ask.confidence >= 0.45 && !['ask_engine', 'control', 'control_explain', 'team_command', 'team_whatif', 'strategy_preview', 'strategy_status', 'strategy_control', 'strategy_whatif', 'background_ai', 'settings_intelligence', 'diplomacy', 'world_reaction', 'living_regions', 'factions'].includes(primary),
    teamCommand,
    strategyIntent,
    backgroundTopic,
    settingsIntent,
    diplomacyQuery,
    worldReactionQuery,
    livingRegionsQuery,
    factionQuery,
    strategyControl
  };
}

/** Structured constraints: GI 2.0 flags kept for compatibility, GI 2.1 policies added. */
function buildGIUnderstoodConstraints(frame: GISemanticFrame, world: GIWorld, normalized: string, protectPlan: boolean): GIUnderstoodConstraints {
  const policies = [...frame.constraints, ...frame.preferences];
  const loan = policies.find(c => c.subject === 'loan') || null;
  const legacyNoLoan = /\bwithout (a |taking (a |out a )?)?(loan|borrowing|debt)\b|\bno loans?\b/.test(normalized);
  const loanPolicy: GIConstraintPolicy | null = loan ? loan.policy : (legacyNoLoan ? 'forbidden' : null);
  const floorQ = frame.quantities.find(q => q.role === 'floor');
  const ceilQ = frame.quantities.find(q => q.role === 'ceiling');
  const sellPolicies: Record<string, GIConstraintPolicy> = {};
  policies.filter(c => c.subject === 'sell').forEach(c => { sellPolicies[c.target || '*'] = c.policy; });
  const cashGoal = frame.goals.find(g => (g.kind === 'cash_increase' || g.kind === 'cash_reach') && g.amount);
  let targetAmount: number | null = null;
  let targetLabel: string | null = null;
  if (cashGoal) {
    const amt = resolveGIQuantityAmount(cashGoal.amount, world) || 0;
    if (cashGoal.kind === 'cash_reach') { targetAmount = Math.max(0, amt - world.player.money); targetLabel = `reaching $${amt.toLocaleString('en-AU')}`; }
    else { targetAmount = amt; targetLabel = `another $${amt.toLocaleString('en-AU')}`; }
  } else {
    const m = normalized.match(/\$?\s?(\d[\d,]*)(\s?k)?\b/);
    if (m && /\$|k\b|thousand|money|cash|dollars/.test(normalized) && !frame.quantities.some(q => q.role === 'state' || q.role === 'floor' || q.role === 'ceiling' || q.role === 'amount')) {
      const n = parseInt(m[1].replace(/,/g, ''), 10) * (m[2] ? 1000 : 1);
      if (Number.isFinite(n) && n > 0) targetAmount = n;
    }
  }
  const regionsGoal = frame.goals.find(g => g.kind === 'regions_reach' && g.count);
  const legacyRegions = (() => { const m = normalized.match(/\b(\d+|two|three|four|five|six) regions?\b/); return m ? (GI_NUMBER_WORDS[m[1]] ?? parseInt(m[1], 10)) : null; })();
  return {
    avoidLoans: loanPolicy === 'forbidden',
    keepReserve: /\b(reserve|safe|safely|safest|without going broke)\b/.test(normalized) || Boolean(floorQ) || frame.goals.some(g => g.kind === 'recover'),
    targetAmount,
    targetRegions: regionsGoal?.count ?? legacyRegions,
    protectPlan: protectPlan || frame.concepts.some(h => h.id === 'protect_long_term'),
    policies,
    loanPolicy,
    cashFloor: floorQ ? resolveGIQuantityAmount(floorQ, world) : null,
    spendCeiling: ceilQ ? resolveGIQuantityAmount(ceilQ, world) : null,
    sellPolicies,
    targetLabel
  };
}

/**
 * Implicit and single-option comparisons, grounded in real options:
 *  "Should I go WA?" → travel WA vs wait; "Would I be better off keeping Gold?" → sell Gold vs keep;
 *  "Is Victoria really worth leaving NSW for?" → travel VIC vs hold NSW; "Why not just take the loan?"
 *  → the loan vs the current recommendation; "Would waiting be smarter?" → topic action vs wait.
 */
function extendGIOptionsFromFrame(optionsIn: GIOption[], frame: GISemanticFrame, world: GIWorld, ctx: GIConversationContext, normalized: string): GIOption[] {
  // Options the player explicitly ruled out ("I don't want to loan anything") are constraints, not choices.
  const ruledOut = (o: GIOption) => [...frame.constraints, ...frame.preferences].some(c => (c.policy === 'forbidden' || c.policy === 'avoid') && (
    (c.subject === 'loan' && o.kind === 'candidate' && o.candidateId && /loan|credit/.test(giCandidateList(world).find(x => x.id === o.candidateId)?.actionType || ''))
    || (c.subject === 'loan' && o.kind === 'loan')
    || (c.subject === 'sell' && (o.kind === 'sell' || o.kind === 'sell_all') && (!c.target || c.target === o.resource || o.kind === 'sell_all'))
  ));
  const options = optionsIn.filter(o => !ruledOut(o));
  if (options.length >= 2) return options;
  const wait = () => buildGIOption('wait', 'wait', world, []);
  const regionRef = (code: string): GIEntityRef[] => (world.regions[code] ? [{ kind: 'region', id: code, label: world.regions[code].name, confidence: 1, source: 'context' }] : []);
  const leave = frame.actions.find(a => a.family === 'leave' && a.regionId);
  const travel = frame.actions.find(a => a.family === 'travel' && a.regionId && a.regionId !== leave?.regionId)
    || (leave ? { regionId: frame.entities.find(e => e.kind === 'region' && e.id !== leave.regionId)?.id } : null);
  if (leave && travel?.regionId) {
    const go = buildGIOption('travel', 'travel', world, regionRef(travel.regionId));
    const hold = buildGIOption('deposit', 'defend', world, regionRef(leave.regionId!));
    const out = [go, hold].filter(Boolean) as GIOption[];
    if (out.length === 2) return out;
  }
  if (/\bkeep(ing)?\b/.test(normalized) && frame.concepts.some(h => h.id === 'implicit_comparison')) {
    const res = frame.entities.find(e => e.kind === 'resource');
    if (res) {
      const sell = buildGIOption('sell', 'sell', world, [res]);
      const keep = wait();
      if (sell && keep) return [sell, { ...keep, label: `Keep your ${res.label}` }];
    }
  }
  if (/\bwhy not( just)?\b/.test(normalized) && options.length === 1) {
    const recId = ctx.lastRecommendation?.id;
    const rec = recId ? (rebuildGIOptionFromId(recId, world) || (() => {
      const c = giCandidateList(world).find(x => x.id === recId);
      return c ? buildGIOption(/loan/.test(c.actionType) ? 'loan' : /challenge/.test(c.actionType) ? 'challenge' : 'work', c.actionType, world, []) : null;
    })()) : null;
    const top = world.actionSet?.recommended;
    const alt = rec || (top ? { id: `opt_cand_${top.id}`, kind: 'candidate' as const, label: top.label, candidateId: top.id, legal: top.legal && world.isHumanTurn, blockReason: top.blockReason, cashCost: top.costEstimate || 0, apCost: top.apCost || 1, navigation: top.navigation, intent: top.execution?.kind === 'copilot_candidate' ? { actionType: top.actionType, parameters: (top.execution as any).candidate?.parameters || {}, targetId: (top.execution as any).candidate?.targetId, costEstimate: top.costEstimate || 0 } : undefined } : null);
    if (alt && alt.id !== options[0].id) return [options[0], alt];
  }
  if (/\b(wait|waiting|hold off)\b/.test(normalized) && /\b(smarter|better|wiser|safer)\b/.test(normalized) && options.length <= 1) {
    const topicId = ctx.lastRecommendation?.id || ctx.lastSimulation?.id || (ctx.activeTopic?.kind === 'action' ? ctx.activeTopic.id : null) || world.actionSet?.recommended?.id || null;
    const prior = topicId ? (rebuildGIOptionFromId(topicId, world) || (() => {
      const c = giCandidateList(world).find(x => x.id === topicId);
      return c ? { id: `opt_cand_${c.id}`, kind: 'candidate' as const, label: c.label, candidateId: c.id, legal: c.legal && world.isHumanTurn, blockReason: c.blockReason, cashCost: c.costEstimate || 0, apCost: c.apCost || 1, navigation: c.navigation } as GIOption : null;
    })()) : null;
    const w = wait();
    if (prior && w) return [prior, w];
  }
  // A single concrete action posed as a decision ("should I go WA?", "sell gold?", "sell my gold",
  // "so uh should I maybe defend NSW?") → the action vs waiting. Filler never hides the decision.
  const contentWords = frame.clauses.flatMap(c => c.tokens).filter(t => !t.filler && t.kind !== 'punct').map(t => t.t);
  const contentText = contentWords.join(' ');
  const firstClause = frame.clauses[0];
  const decision = /^(should|do|would|is it (smart|good|wise|worth)|can i|shall)\b/.test(contentText)
    || /\b(should i|you think i should|is it (smart|worth|wise|good) to)\b/.test(contentText)
    || (/\?$/.test(frame.originalQuery.trim()) && contentWords.length <= 4)
    || (firstClause?.form === 'imperative' && frame.clauses.length === 1 && contentWords.length <= 5 && frame.actions.length === 1 && !frame.requestKinds.length);
  if (options.length === 1 && decision && options[0].intent && !['wait', 'region', 'candidate'].includes(options[0].kind) && !/\b(what (happens|if)|afford|how much|cost)\b/.test(normalized)) {
    const w = wait();
    if (w) return [options[0], w];
  }
  return options;
}

// ----------------------------------------------------------------------------
// 6. QUERY PLANNER (deterministic, bounded)
// ----------------------------------------------------------------------------

export type GIEvidenceDomain = 'player' | 'objectives' | 'world' | 'ai' | 'team' | 'assistance' | 'history' | 'rules';

export type GIToolName =
  | 'player_state' | 'objective_state' | 'control_state' | 'region_state' | 'market_state' | 'project_state' | 'contract_state'
  | 'actor_state' | 'observed_history' | 'rank_actions' | 'plan_sequence' | 'validate_options' | 'affordability'
  | 'simulate_options' | 'economy_scan' | 'threat_scan' | 'conflict_scan' | 'settings_search' | 'ask_engine' | 'system_state' | 'team_state' | 'gi3_state' | 'bg_state' | 'si_state' | 'dn_state' | 'swr_state' | 'lr_state' | 'rf_state';

export interface GIPlanStep {
  id: string;
  tool: GIToolName;
  domain: GIEvidenceDomain;
  args: Record<string, any>;
  dependsOn: string[];
  optional: boolean;
  /** Core to the primary capability: never dropped by the budget. */
  essential?: boolean;
  purpose: string;
}

const GI_PRIMARY_TOOLS: Partial<Record<GICapability, GIToolName[]>> = {
  simulation: ['validate_options', 'simulate_options', 'player_state'],
  comparison: ['validate_options', 'simulate_options', 'player_state'],
  affordability: ['affordability', 'project_state', 'player_state'],
  action_validation: ['project_state', 'contract_state', 'validate_options'],
  project_info: ['project_state'],
  contract_info: ['contract_state'],
  sequence_plan: ['plan_sequence', 'rank_actions'],
  action_recommendation: ['rank_actions'],
  strategic_diagnosis: ['economy_scan', 'threat_scan', 'objective_state'],
  economy_diagnosis: ['economy_scan', 'player_state'],
  rival_assessment: ['threat_scan'],
  teammate_status: ['actor_state'],
  region_info: ['region_state'],
  market_info: ['market_state'],
  player_status: ['player_state'],
  objective_status: ['objective_state'],
  history: ['observed_history'],
  settings_lookup: ['settings_search'],
  control: ['control_state'],
  control_explain: ['control_state'],
  system_explain: ['system_state'],
  team_command: ['team_state'],
  team_explain: ['team_state'],
  team_whatif: ['team_state'],
  strategy_preview: ['gi3_state'],
  strategy_status: ['gi3_state'],
  strategy_control: ['gi3_state'],
  strategy_whatif: ['gi3_state'],
  background_ai: ['bg_state'],
  settings_intelligence: ['si_state'],
  diplomacy: ['dn_state'],
  world_reaction: ['swr_state'],
  living_regions: ['lr_state'],
  factions: ['rf_state']
};

export interface GIQueryPlan {
  planId: string;
  goal: string;
  queryType: GIQueryType;
  primary: GICapability;
  supporting: GICapability[];
  domains: GIEvidenceDomain[];
  steps: GIPlanStep[];
  budget: number;
  droppedSteps: string[];
  expectedAnswer: GIAnswerShape;
  fallback: 'ask_engine' | 'insufficient';
  confidence: number;
  /** State domains whose change invalidates this plan's answer. */
  fingerprintDomains: GIFingerprintDomain[];
}

const GI_TOOL_DOMAINS: Record<GIToolName, GIEvidenceDomain> = {
  player_state: 'player', objective_state: 'objectives', control_state: 'assistance', region_state: 'world', market_state: 'world',
  project_state: 'world', contract_state: 'world', actor_state: 'ai', observed_history: 'history', rank_actions: 'rules',
  plan_sequence: 'rules', validate_options: 'rules', affordability: 'player', simulate_options: 'rules', economy_scan: 'player',
  threat_scan: 'ai', conflict_scan: 'assistance', settings_search: 'rules', ask_engine: 'rules', system_state: 'team', team_state: 'team', gi3_state: 'objectives', bg_state: 'objectives', si_state: 'rules', dn_state: 'ai', swr_state: 'ai', lr_state: 'ai', rf_state: 'ai'
};

function giHash(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(36);
}

export function buildGIQueryPlan(u: GIQueryUnderstanding, world: GIWorld): GIQueryPlan {
  const steps: GIPlanStep[] = [];
  const add = (tool: GIToolName, args: Record<string, any> = {}, opts?: { dependsOn?: string[]; optional?: boolean; purpose?: string }) => {
    const id = `s${steps.length + 1}_${tool}`;
    if (steps.some(s => s.tool === tool && JSON.stringify(s.args) === JSON.stringify(args))) return steps.find(s => s.tool === tool)!.id;
    steps.push({ id, tool, domain: GI_TOOL_DOMAINS[tool], args, dependsOn: opts?.dependsOn || [], optional: Boolean(opts?.optional), purpose: opts?.purpose || tool });
    return id;
  };
  const ids = (kind: GIEntityKind) => u.entities.filter(e => e.kind === kind).map(e => e.id);
  const want = (c: GICapability) => u.primary === c || u.supporting.includes(c);

  if (u.needs.clarification) {
    // No evidence needed beyond the candidates offered back to the player.
  } else if (u.primary === 'control' || u.primary === 'control_explain') {
    add('control_state', {}, { purpose: 'Read the canonical Human/AI control state' });
  } else if (u.primary === 'ask_engine' || u.primary === 'settings_lookup') {
    if (u.primary === 'settings_lookup') add('settings_search', { query: u.originalQuery }, { purpose: 'Search the settings registry for the actual question' });
    add('ask_engine', { query: u.originalQuery, intent: u.askIntent }, { purpose: 'Delegate to the Ask-the-Game engine', optional: u.primary === 'settings_lookup' });
  } else {
    // Core evidence the chosen capabilities need — nothing more.
    if (['player_status', 'affordability', 'economy_diagnosis', 'strategic_diagnosis', 'comparison', 'simulation', 'sequence_plan', 'action_recommendation'].some(c => want(c as GICapability))) {
      add('player_state', {}, { purpose: 'Cash, reserve, AP and location' });
    }
    if (want('objective_status') || u.primary === 'strategic_diagnosis') add('objective_state', {}, { purpose: 'Current goal and win-condition progress' });
    if (want('project_info') || (want('affordability') && (ids('project').length || u.ambiguous.some(a => a.kind === 'project')))) add('project_state', { ids: ids('project') }, { purpose: 'Real project cost, funding and status' });
    if (want('contract_info') || (want('action_validation') && ids('contract').length)) add('contract_state', { ids: ids('contract') }, { purpose: 'Contract requirements and status' });
    const threatRegions = (u.frame?.threats || []).map(t => t.regionId).filter(Boolean) as string[];
    if (want('region_info') || u.options.some(o => o.regionId) || threatRegions.length) add('region_state', { ids: Array.from(new Set([...ids('region'), ...u.options.map(o => o.regionId).filter(Boolean), ...threatRegions])) }, { purpose: 'Region control, deposits and travel cost' });
    if (threatRegions.length && !want('rival_assessment') && !want('strategic_diagnosis')) add('threat_scan', { ids: ids('actor') }, { purpose: 'Observable rival position and threatened regions' });
    if (want('market_info') || u.options.some(o => o.kind === 'sell' || o.kind === 'sell_all' || o.kind === 'buy')) add('market_state', { ids: ids('resource') }, { purpose: 'Market prices and holdings' });
    if (want('teammate_status')) add('actor_state', { ids: ids('actor').length ? ids('actor') : world.teammateIds.slice(0, 1), relation: 'teammate' }, { purpose: 'Visible teammate state' });
    const rankId = (want('action_recommendation') || want('sequence_plan') || want('strategic_diagnosis') || want('economy_diagnosis') || want('conflict_check'))
      ? add('rank_actions', { constraints: u.constraints }, { purpose: 'Canonical contextual action ranking' })
      : null;
    if (want('economy_diagnosis') || want('strategic_diagnosis')) add('economy_scan', {}, { purpose: 'Liquidity, reserve, debt and idle inventory' });
    if (want('rival_assessment') || want('strategic_diagnosis')) {
      add('threat_scan', { ids: ids('actor') }, { purpose: 'Observable rival position and threatened regions' });
      if (want('history') || u.needs.prediction) add('observed_history', { actorIds: ids('actor').length ? ids('actor') : [world.primaryRivalId].filter(Boolean) }, { purpose: 'Observable recent actions' });
    } else if (want('history')) {
      add('observed_history', { actorIds: ids('actor') }, { purpose: 'Observable recent actions' });
    }
    if (u.options.length) {
      const v = add('validate_options', {}, { purpose: 'Canonical legality of each option' });
      if (want('simulation') || u.needs.simulation) add('simulate_options', {}, { dependsOn: [v], purpose: 'Rollback-safe what-if on a cloned state' });
    }
    if (want('affordability')) add('affordability', { ids: ids('project') }, { purpose: 'Cost vs spendable cash and reserve' });
    if (want('sequence_plan') || (want('action_recommendation') && (u.horizon || u.needs.diagnosis))) {
      add('plan_sequence', { horizon: u.horizon, constraints: u.constraints }, { dependsOn: rankId ? [rankId] : [], purpose: 'Build a legal sequence within AP and reserve' });
    }
    if (want('conflict_check') || u.queryType === 'compound') add('conflict_scan', {}, { dependsOn: rankId ? [rankId] : [], optional: true, purpose: 'Look for systems recommending conflicting behaviour' });
    if (want('control_state' as any)) add('control_state');
    if (want('system_explain')) add('system_state', {}, { purpose: 'Read-only summaries of team, treasury, governor, Guardian, Auto Mode and Co-Pilot' });
    if (want('team_command') || want('team_explain') || want('team_whatif')) add('team_state', {}, { purpose: 'Team Operating System: mission, objectives, tasks, roles, resources, conflicts' });
    if (want('strategy_preview') || want('strategy_status') || want('strategy_control') || want('strategy_whatif')) add('gi3_state', {}, { purpose: 'Game Intelligence 3.0: active strategy, phase, milestones, blockers (canonical state)' });
    if (want('background_ai')) add('bg_state', {}, { purpose: 'Background AI: prepared assessment, attention, plan, threats, predictions (read-only)' });
    if (want('settings_intelligence')) add('si_state', {}, { purpose: 'Settings Intelligence: effective configuration, semantics, interactions and recommendations (read-only)' });
    if (want('world_reaction')) add('swr_state', {}, { purpose: 'World Reaction: causal chain of meaningful world changes, windows and conditions (viewer-filtered)' });
    if (want('factions')) add('rf_state', {}, { purpose: 'Regional Factions: stakeholder influence, relationships, priorities, requests and coalitions (fog-aware)' });
    if (want('living_regions')) add('lr_state', {}, { purpose: 'Living Regions: persistent regional condition (development, momentum, specialization, needs, value; fog-aware)' });
    if (want('diplomacy')) add('dn_state', {}, { purpose: 'Diplomacy 2.0: agreements, proposals, relationships and leverage (read-only, fog-aware)' });
  }

  const complex = u.queryType === 'compound' || u.options.length >= 2 || Boolean(u.horizon && u.horizon.count > 1);
  const simple = ['factual', 'status', 'settings', 'control', 'clarification'].includes(u.queryType) && !u.supporting.length;
  const budget = simple ? 2 : complex ? 8 : 5;
  const dropped: string[] = [];
  const core = GI_PRIMARY_TOOLS[u.primary] || [];
  steps.forEach(s => { s.essential = core.includes(s.tool); });
  // Enforce the budget: drop optional steps first, then the latest supporting (non-essential) steps.
  while (steps.length > budget) {
    let removeAt = steps.map(s => s.optional && !s.essential).lastIndexOf(true);
    if (removeAt < 0) removeAt = steps.map(s => !s.essential).lastIndexOf(true);
    if (removeAt < 0) break;
    dropped.push(steps[removeAt].tool);
    steps.splice(removeAt, 1);
  }
  const domains = Array.from(new Set(steps.map(s => s.domain)));
  const goalByPrimary: Partial<Record<GICapability, string>> = {
    strategic_diagnosis: 'Diagnose your strategic position', economy_diagnosis: 'Diagnose your finances', comparison: 'Compare your options',
    simulation: 'Project the outcome of an action', affordability: 'Check whether you can afford it', sequence_plan: 'Plan your next moves',
    action_recommendation: 'Recommend your next move', rival_assessment: 'Assess your rival from observable information', control: 'Change who controls your turns'
  };
  return {
    planId: `gip_${giHash(`${u.normalizedQuery}|${u.entities.map(e => e.kind + e.id).join(',')}|${world.fingerprint}`)}`,
    goal: goalByPrimary[u.primary] || 'Answer from game evidence',
    queryType: u.queryType,
    primary: u.primary,
    supporting: u.supporting,
    domains,
    steps,
    budget,
    droppedSteps: dropped,
    expectedAnswer: u.outputType,
    fallback: u.primary === 'ask_engine' ? 'ask_engine' : 'insufficient',
    confidence: u.confidence,
    fingerprintDomains: giPlanFingerprintDomains(steps, u)
  };
}

// ----------------------------------------------------------------------------
// 7. GROUNDED TOOL ORCHESTRATOR + EVIDENCE GRAPH
// ----------------------------------------------------------------------------

export interface GIFact {
  id: string;
  label: string;
  value: number | string | boolean;
  unit?: '$' | 'AP' | 'turns' | '%' | 'regions' | 'units';
  source: string;
  domain: GIEvidenceDomain;
  certainty: GIFactCertainty;
}

export type GIRelation = 'supports' | 'blocks' | 'costs' | 'affects' | 'progresses' | 'threatens' | 'requires' | 'contradicts' | 'contributes_to' | 'alternative_to' | 'controls';

export interface GIGraphNode {
  id: string;
  kind: 'actor' | 'region' | 'resource' | 'action' | 'objective' | 'contract' | 'project' | 'setting' | 'fact' | 'recommendation' | 'event';
  label: string;
  factIds: string[];
}

export interface GIEvidenceGraph {
  nodes: GIGraphNode[];
  edges: Array<{ from: string; to: string; relation: GIRelation }>;
  facts: Record<string, GIFact>;
}

export interface GIToolResult {
  stepId: string;
  tool: GIToolName;
  ok: boolean;
  unavailable?: boolean;
  error?: string;
  data: any;
  facts: GIFact[];
  cached?: boolean;
}

export interface GIExecution {
  results: Record<string, GIToolResult>;
  order: string[];
  graph: GIEvidenceGraph;
  cacheHits: number;
  pendingAsk: boolean;
}

export const GI_GRAPH_NODE_LIMIT = 60;

class GIGraphBuilder {
  graph: GIEvidenceGraph = { nodes: [], edges: [], facts: {} };
  node(id: string, kind: GIGraphNode['kind'], label: string): string {
    if (!this.graph.nodes.some(n => n.id === id) && this.graph.nodes.length < GI_GRAPH_NODE_LIMIT) this.graph.nodes.push({ id, kind, label, factIds: [] });
    return id;
  }
  edge(from: string, to: string, relation: GIRelation) {
    if (this.graph.nodes.some(n => n.id === from) && this.graph.nodes.some(n => n.id === to) && !this.graph.edges.some(e => e.from === from && e.to === to && e.relation === relation)) {
      this.graph.edges.push({ from, to, relation });
    }
  }
  fact(f: GIFact, nodeId?: string) {
    this.graph.facts[f.id] = f;
    if (nodeId) this.graph.nodes.find(n => n.id === nodeId)?.factIds.push(f.id);
  }
}

function fact(id: string, label: string, value: number | string | boolean, source: string, domain: GIEvidenceDomain, extra?: Partial<GIFact>): GIFact {
  return { id, label, value, source, domain, certainty: 'confirmed', ...extra };
}

export function spendableCash(world: GIWorld): number {
  return Math.max(0, world.player.money - (world.reserveFloor || 0));
}

/** The resource a canonical sell candidate would sell (if any). */
function giCandidateResource(c: ContextualActionCandidate): string | null {
  const p = (c.execution as any)?.candidate?.parameters || {};
  return p.item || p.resource || null;
}

export interface GIPolicyFilterResult {
  allowed: ContextualActionCandidate[];
  /** Soft preference ("rather not") — ranked after everything allowed. */
  avoided: Array<{ candidate: ContextualActionCandidate; reason: string }>;
  /** Last resort — only used when nothing allowed can do the job. */
  fallback: Array<{ candidate: ContextualActionCandidate; reason: string }>;
  removed: Array<{ candidate: ContextualActionCandidate; reason: string }>;
}

/**
 * Apply the player's language constraints to canonical candidates. Nothing is invented here: the
 * Contextual Action System still ranks; this only removes, defers or keeps its candidates.
 */
export function applyGIConstraintPolicies(cands: ContextualActionCandidate[], constraints: GIUnderstoodConstraints, world: GIWorld): GIPolicyFilterResult {
  const out: GIPolicyFilterResult = { allowed: [], avoided: [], fallback: [], removed: [] };
  const loanPolicy = constraints.loanPolicy || (constraints.avoidLoans ? 'forbidden' : null);
  const floor = Math.max(constraints.cashFloor || 0, 0);
  cands.forEach(c => {
    const cost = c.costEstimate || 0;
    if (/loan|credit|borrow/.test(c.actionType) && loanPolicy) {
      if (loanPolicy === 'forbidden') { out.removed.push({ candidate: c, reason: 'you ruled out loans' }); return; }
      if (loanPolicy === 'fallback_only') { out.fallback.push({ candidate: c, reason: 'a loan is your last resort' }); return; }
      if (loanPolicy === 'avoid') { out.avoided.push({ candidate: c, reason: "you'd rather not borrow" }); return; }
    }
    const res = /sell/.test(c.actionType) ? giCandidateResource(c) : null;
    const sellPolicy = constraints.sellPolicies ? (res && constraints.sellPolicies[res]) || (/sell/.test(c.actionType) ? constraints.sellPolicies['*'] : undefined) : undefined;
    if (sellPolicy === 'forbidden') { out.removed.push({ candidate: c, reason: `you don't want to sell ${res || 'anything'}` }); return; }
    if (sellPolicy === 'fallback_only') { out.fallback.push({ candidate: c, reason: `selling ${res || 'resources'} is your last resort` }); return; }
    if (sellPolicy === 'avoid') { out.avoided.push({ candidate: c, reason: `you'd rather not sell ${res || 'resources'}` }); return; }
    if (floor > 0 && cost > 0 && world.player.money - cost < floor) { out.removed.push({ candidate: c, reason: `it would take you below the $${floor.toLocaleString('en-AU')} you want to keep` }); return; }
    if (constraints.spendCeiling && cost > constraints.spendCeiling) { out.removed.push({ candidate: c, reason: `it costs more than the $${constraints.spendCeiling.toLocaleString('en-AU')} you want to spend` }); return; }
    out.allowed.push(c);
  });
  return out;
}

/** Plan a legal sequence from the canonical ranking, bounded by AP, cash and reserve. */
export function planGISequence(world: GIWorld, horizon: GIQueryUnderstanding['horizon'], constraints: GIQueryUnderstanding['constraints']): {
  steps: ContextualActionCandidate[]; apBudget: number | null; skipped: Array<{ label: string; reason: string }>; turnsCovered: number;
} {
  const legalRanked = (world.actionSet?.ranked || []).filter(c => c.execution?.kind === 'copilot_candidate' && c.legal);
  const policy = applyGIConstraintPolicies(legalRanked, constraints, world);
  // Allowed first, then soft-avoided; last-resort moves only when nothing allowed remains.
  const ranked = [...policy.allowed, ...policy.avoided.map(x => x.candidate), ...(policy.allowed.length ? [] : policy.fallback.map(x => x.candidate))];
  const apAvail = world.player.apRemaining;
  const perTurn = world.player.apTotal || apAvail || 3;
  const wantActions = horizon ? (horizon.unit === 'turn' ? Math.min(6, horizon.count * perTurn) : horizon.count) : Math.min(3, apAvail ?? 3);
  const apBudget = apAvail === null ? null : Math.min(apAvail, wantActions);
  let cash = world.player.money;
  const floor = Math.max(constraints.keepReserve || world.reserveFloor ? (world.reserveFloor || 0) : 0, constraints.cashFloor || 0);
  let ap = apBudget ?? wantActions;
  const steps: ContextualActionCandidate[] = [];
  const skipped: Array<{ label: string; reason: string }> = [...policy.removed.map(x => ({ label: x.candidate.label, reason: x.reason })), ...(policy.allowed.length ? policy.fallback.map(x => ({ label: x.candidate.label, reason: x.reason })) : [])];
  const families = new Set<string>();
  for (const c of ranked) {
    if (steps.length >= Math.min(wantActions, 4)) break;
    if (constraints.avoidLoans && /loan|credit/.test(c.actionType)) { skipped.push({ label: c.label, reason: 'you asked to avoid loans' }); continue; }
    const cost = c.costEstimate || 0;
    const apc = c.apCost || 1;
    if (apc > ap) { skipped.push({ label: c.label, reason: 'not enough Action Points left in the plan' }); continue; }
    if (cost > 0 && cash - cost < floor) { skipped.push({ label: c.label, reason: floor ? 'would drop cash below your reserve' : 'not enough cash' }); continue; }
    if (families.has(c.actionType) && ranked.length > wantActions) continue;
    families.add(c.actionType);
    steps.push(c);
    ap -= apc;
    cash -= cost;
    const delta = Number((c.execution as any)?.candidate?.expectedStateDelta?.cashDelta || 0);
    if (delta > 0) cash += delta;
  }
  return { steps, apBudget, skipped: skipped.slice(0, 3), turnsCovered: horizon?.unit === 'turn' ? Math.min(horizon.count, Math.max(1, Math.ceil(steps.length / Math.max(1, perTurn)))) : 1 };
}

function runGITool(step: GIPlanStep, world: GIWorld, u: GIQueryUnderstanding, prior: Record<string, GIToolResult>, g: GIGraphBuilder): GIToolResult {
  const base = { stepId: step.id, tool: step.tool };
  const P = world.player;
  const me = g.node('actor:self', 'actor', 'You');
  switch (step.tool) {
    case 'player_state': {
      const facts = [
        fact('player.cash', 'Cash', P.money, 'Player state', 'player', { unit: '$' }),
        fact('player.location', 'Location', P.locationName, 'Player state', 'player'),
        ...(P.apRemaining !== null ? [fact('player.ap', 'Action points left', P.apRemaining, 'Player state', 'player', { unit: 'AP' })] : []),
        ...(P.apTotal !== null ? [fact('player.apTotal', 'Action points per turn', P.apTotal, 'Player state', 'player', { unit: 'AP' })] : []),
        ...(world.reserveFloor !== null ? [
          fact('player.reserve', world.reserveSource || 'Cash reserve', world.reserveFloor, world.reserveSource || 'Settings', 'assistance', { unit: '$' }),
          fact('player.spendable', 'Spendable cash above reserve', spendableCash(world), 'Calculated', 'player', { unit: '$', certainty: 'calculated' })
        ] : []),
        ...(P.debtTotal > 0 ? [fact('player.debt', 'Outstanding loans', P.debtTotal, 'Player state', 'player', { unit: '$' })] : [])
      ];
      facts.forEach(f => g.fact(f, me));
      return { ...base, ok: true, data: P, facts };
    }
    case 'objective_state': {
      const facts: GIFact[] = [];
      const obj = world.objective;
      if (obj) {
        const on = g.node('objective', 'objective', obj.title);
        g.edge(me, on, 'progresses');
        facts.push(fact('objective.title', 'Current goal', obj.title, 'Objective tracker', 'objectives'));
        facts.push(fact('objective.progress', 'Goal requirements met', obj.progress.completed, 'Objective tracker', 'objectives'));
        facts.push(fact('objective.total', 'Goal requirements', obj.progress.total, 'Objective tracker', 'objectives'));
        obj.requirements.forEach((r, i) => {
          if (typeof r.currentValue === 'number') facts.push(fact(`objective.req${i}.current`, r.label, r.currentValue, 'Objective tracker', 'objectives'));
          if (typeof r.targetValue === 'number') facts.push(fact(`objective.req${i}.target`, `${r.label} target`, r.targetValue, 'Objective tracker', 'objectives'));
        });
        facts.forEach(f => g.fact(f, on));
      }
      if (world.win) {
        const w = world.win;
        const wn = g.node('win', 'objective', w.label);
        [fact('win.player', `${w.metricLabel} (you)`, w.playerValue, 'Win condition', 'objectives'),
          fact('win.rival', `${w.metricLabel} (rival)`, w.opponentValue, 'Win condition', 'objectives'),
          fact('win.playerRegions', 'Regions you control', w.playerRegions, 'Region control', 'objectives', { unit: 'regions' }),
          fact('win.rivalRegions', 'Regions your rival controls', w.rivalRegions, 'Region control', 'objectives', { unit: 'regions' }),
          ...(w.regionsTarget ? [fact('win.regionsTarget', 'Regions needed to win', w.regionsTarget, 'Rules', 'rules', { unit: 'regions' })] : [])
        ].forEach(f => { facts.push(f); g.fact(f, wn); });
        g.edge('objective', wn, 'requires');
      }
      return { ...base, ok: Boolean(obj || world.win), data: { objective: obj, win: world.win }, facts, error: obj || world.win ? undefined : 'No objective data' };
    }
    case 'control_state': {
      const c = world.control;
      const facts = [fact('control.mode', 'Control mode', c.modeLabel, 'Control model', 'assistance'), fact('control.phase', 'Control state', c.headline, 'Control model', 'assistance')];
      facts.forEach(f => g.fact(f));
      return { ...base, ok: true, data: c, facts };
    }
    case 'region_state': {
      const codes: string[] = step.args.ids?.length ? step.args.ids : [P.location].filter(Boolean);
      const facts: GIFact[] = [];
      const data: GIRegionView[] = [];
      let territoryHits = 0;
      codes.forEach(code => {
        const r = world.regions[code];
        if (!r) {
          // External territories come from the canonical territory registry (not region control).
          const t = getGITerritory(code);
          if (!t) return;
          const tn = g.node(`region:${code}`, 'region', t.name);
          const add = (f: GIFact) => { facts.push(f); g.fact(f, tn); };
          add(fact(`territory.${code}.name`, 'External territory', t.name, 'External territory registry', 'world'));
          add(fact(`territory.${code}.resources`, `Resources in ${t.name}`, (t.resources || []).join(', ') || 'none listed', 'External territory registry', 'world'));
          if (typeof t.travelCost === 'number') add(fact(`territory.${code}.travel`, `Travel cost to ${t.name}`, t.travelCost, 'External territory registry', 'rules', { unit: '$' }));
          if (typeof t.unlockConditions?.minLevel === 'number') add(fact(`territory.${code}.minLevel`, `Level needed for ${t.name}`, t.unlockConditions.minLevel, 'External territory registry', 'rules'));
          if (typeof t.unlockConditions?.minCash === 'number') add(fact(`territory.${code}.minCash`, `Cash needed to unlock ${t.name}`, t.unlockConditions.minCash, 'External territory registry', 'rules', { unit: '$' }));
          territoryHits += 1;
          return;
        }
        data.push(r);
        const rn = g.node(`region:${code}`, 'region', r.name);
        const add = (f: GIFact) => { facts.push(f); g.fact(f, rn); };
        add(fact(`region.${code}.controller`, `${r.name} controlled by`, r.controllerLabel, 'Region control', 'world'));
        add(fact(`region.${code}.playerDeposit`, `Your deposit in ${r.name}`, r.playerDeposit, 'Region control', 'world', { unit: '$' }));
        add(fact(`region.${code}.rivalDeposit`, `Rival deposit in ${r.name}`, r.rivalDeposit, 'Region control', 'world', { unit: '$' }));
        if (r.playerCostToControl !== null) add(fact(`region.${code}.playerCost`, `Deposit you need to control ${r.name}`, r.playerCostToControl, 'Region control', 'world', { unit: '$' }));
        if (r.rivalCostToControl !== null) add(fact(`region.${code}.rivalCost`, `Deposit your rival needs to take ${r.name}`, r.rivalCostToControl, 'Region control', 'world', { unit: '$' }));
        if (r.travelCost !== null) add(fact(`region.${code}.travel`, `Travel cost to ${r.name}`, r.travelCost, 'Travel rules', 'rules', { unit: '$' }));
        add(fact(`region.${code}.resources`, `Resources in ${r.name}`, r.resources.join(', ') || 'none listed', 'Region data', 'world'));
        if (r.controlledByPlayer) g.edge(me, rn, 'controls');
        if (r.controlledByRival && world.primaryRivalId) g.edge(g.node(`actor:${world.primaryRivalId}`, 'actor', world.actors.find(a => a.id === world.primaryRivalId)?.name || 'Rival'), rn, 'controls');
        if (world.win?.regionsTarget) g.edge(rn, 'win', 'contributes_to');
      });
      return { ...base, ok: data.length > 0 || territoryHits > 0, data, facts, error: data.length || territoryHits ? undefined : 'Region not found' };
    }
    case 'market_state': {
      const ids: string[] = step.args.ids?.length ? step.args.ids : Object.keys(P.inventory);
      const facts: GIFact[] = [];
      const rows = ids.map(res => {
        const price = world.market[res];
        const held = P.inventory[res] || 0;
        const rn = g.node(`resource:${res}`, 'resource', res);
        if (typeof price === 'number') { const f = fact(`market.${res}.price`, `${res} market price`, price, 'Market', 'world', { unit: '$' }); facts.push(f); g.fact(f, rn); }
        const f2 = fact(`inv.${res}`, `${res} held`, held, 'Inventory', 'player', { unit: 'units' }); facts.push(f2); g.fact(f2, rn);
        const regionsWith = Object.keys(REGIONAL_RESOURCES).filter(code => REGIONS[code] && REGIONAL_RESOURCES[code].includes(res));
        if (regionsWith.length) { const f3 = fact(`market.${res}.regions`, `Regions producing ${res}`, regionsWith.join(', '), 'Region data', 'world'); facts.push(f3); g.fact(f3, rn); }
        return { resource: res, price: typeof price === 'number' ? price : null, held, value: typeof price === 'number' ? price * held : null, regionsWith };
      });
      const total = rows.reduce((s, r) => s + (r.value || 0), 0);
      if (rows.some(r => r.value)) { const f = fact('inv.value', 'Market value of these holdings', total, 'Calculated', 'player', { unit: '$', certainty: 'calculated' }); facts.push(f); g.fact(f); }
      return { ...base, ok: rows.length > 0, data: rows, facts, error: rows.length ? undefined : 'No resources to inspect' };
    }
    case 'project_state': {
      const idList: string[] = step.args.ids?.length ? step.args.ids : [];
      const projects = idList.length ? world.projects.filter(p => idList.includes(p.id)) : [];
      const facts: GIFact[] = [];
      projects.forEach(p => {
        const pn = g.node(`project:${p.id}`, 'project', p.title);
        const add = (f: GIFact) => { facts.push(f); g.fact(f, pn); };
        add(fact(`project.${p.id}.cost`, `${p.title} total cost`, p.totalCost, 'Infrastructure', 'world', { unit: '$' }));
        add(fact(`project.${p.id}.invested`, `${p.title} funded so far`, p.invested, 'Infrastructure', 'world', { unit: '$' }));
        add(fact(`project.${p.id}.remaining`, `${p.title} remaining cost`, p.remaining, 'Infrastructure', 'world', { unit: '$' }));
        add(fact(`project.${p.id}.status`, `${p.title} status`, p.status.replace(/_/g, ' '), 'Infrastructure', 'world'));
        add(fact(`project.${p.id}.step`, `${p.title} smallest funding step`, p.fundingIncrement, 'Infrastructure screen', 'rules', { unit: '$' }));
        if (p.maintenancePerTurn) add(fact(`project.${p.id}.maint`, `${p.title} maintenance per turn`, p.maintenancePerTurn, 'Infrastructure', 'world', { unit: '$' }));
        if (p.requiredDevTier !== null) add(fact(`project.${p.id}.tier`, `${p.title} listed development tier`, p.requiredDevTier, 'Infrastructure data', 'world'));
        if (p.regionDevTier !== null) add(fact(`project.${p.id}.regionTier`, `${p.regionId} development tier`, p.regionDevTier, 'Regional development', 'world'));
        g.edge(`project:${p.id}`, me, 'costs');
      });
      return { ...base, ok: projects.length > 0, data: projects, facts, error: projects.length ? undefined : 'No matching project' };
    }
    case 'contract_state': {
      const contracts = world.contracts.filter(c => (step.args.ids || []).includes(c.id));
      const facts: GIFact[] = [];
      contracts.forEach(c => {
        const cn = g.node(`contract:${c.id}`, 'contract', c.title);
        const add = (f: GIFact) => { facts.push(f); g.fact(f, cn); };
        add(fact(`contract.${c.id}.status`, `${c.title} status`, c.status, 'Contracts', 'world'));
        if (c.requiredMoney !== null) add(fact(`contract.${c.id}.money`, `${c.title} required cash`, c.requiredMoney, 'Contracts', 'world', { unit: '$' }));
        if (c.rewardMoney !== null) add(fact(`contract.${c.id}.reward`, `${c.title} cash reward`, c.rewardMoney, 'Contracts', 'world', { unit: '$' }));
        if (c.turnsRemaining !== null) add(fact(`contract.${c.id}.turns`, `${c.title} turns remaining`, c.turnsRemaining, 'Contracts', 'world', { unit: 'turns' }));
        if (c.blocker) { add(fact(`contract.${c.id}.blocker`, `${c.title} blocker`, c.blocker, 'Contract validation', 'rules')); g.edge(cn, me, 'blocks'); }
      });
      return { ...base, ok: contracts.length > 0, data: contracts, facts, error: contracts.length ? undefined : 'No matching contract' };
    }
    case 'actor_state': {
      const actors = world.actors.filter(a => (step.args.ids || []).includes(a.id) || (!step.args.ids?.length && a.relation === step.args.relation));
      const facts: GIFact[] = [];
      actors.forEach(a => {
        const an = g.node(`actor:${a.id}`, 'actor', a.name);
        if (!a.visible) { const f = fact(`actor.${a.id}.hidden`, `${a.name} details`, 'hidden by current settings', 'Visibility rules', 'ai'); facts.push(f); g.fact(f, an); return; }
        if (a.money !== null) { const f = fact(`actor.${a.id}.money`, `${a.name} cash`, a.money, 'Visible actor state', 'ai', { unit: '$' }); facts.push(f); g.fact(f, an); }
        if (a.location) { const f = fact(`actor.${a.id}.location`, `${a.name} location`, REGIONS[a.location]?.name || a.location, 'Visible actor state', 'ai'); facts.push(f); g.fact(f, an); }
        if (a.regionsControlled !== null) { const f = fact(`actor.${a.id}.regions`, `Regions ${a.name} controls`, a.regionsControlled, 'Region control', 'ai', { unit: 'regions' }); facts.push(f); g.fact(f, an); }
      });
      const askedForSpecific = Boolean(step.args.ids?.length);
      return { ...base, ok: actors.length > 0 || !askedForSpecific, data: actors, facts, error: actors.length || !askedForSpecific ? undefined : 'No such actor in this match' };
    }
    case 'observed_history': {
      const ids: string[] = step.args.actorIds || [];
      const events = world.observed.filter(e => !ids.length || (e.actorId && ids.includes(e.actorId))).slice(-8);
      const facts = events.map((e, i) => fact(`obs.${i}`, `Observed (${e.actorName}${e.day !== null ? `, day ${e.day}` : ''})`, e.summary, 'Visible activity', 'history', { certainty: 'observed' }));
      facts.forEach(f => g.fact(f));
      return { ...base, ok: true, data: events, facts };
    }
    case 'rank_actions': {
      const set = world.actionSet;
      const facts: GIFact[] = [];
      (set?.ranked || []).slice(0, 5).forEach((c, i) => {
        const an = g.node(`action:${c.id}`, 'action', c.label);
        const f = fact(`rank.${c.id}`, `Ranked #${i + 1}`, c.label, 'Contextual Action System', 'rules', { certainty: 'calculated' });
        facts.push(f); g.fact(f, an);
        if (typeof c.costEstimate === 'number' && c.costEstimate > 0) { const fc = fact(`rank.${c.id}.cost`, `${c.label} cost`, c.costEstimate, 'Contextual Action System', 'rules', { unit: '$' }); facts.push(fc); g.fact(fc, an); }
        if (c.objectiveRelation) g.edge(an, 'objective', 'supports');
      });
      (set?.blocked || []).forEach(c => {
        const an = g.node(`action:${c.id}`, 'action', c.label);
        const f = fact(`blocked.${c.id}`, `${c.label} blocked`, c.blockReason || 'blocked', 'Canonical validation', 'rules');
        facts.push(f); g.fact(f, an); g.edge(an, me, 'blocks');
      });
      return { ...base, ok: Boolean(set), data: set, facts, error: set ? undefined : 'No contextual ranking available' };
    }
    case 'plan_sequence': {
      const plan = planGISequence(world, step.args.horizon, step.args.constraints || u.constraints);
      const facts = plan.steps.map((c, i) => fact(`plan.${i}`, `Plan step ${i + 1}`, c.label, 'Sequence planner (contextual ranking)', 'rules', { certainty: 'calculated' }));
      plan.steps.forEach(c => { if (c.costEstimate) facts.push(fact(`plan.${c.id}.cost`, `${c.label} cost`, c.costEstimate, 'Contextual Action System', 'rules', { unit: '$' })); });
      facts.forEach(f => g.fact(f));
      return { ...base, ok: plan.steps.length > 0, data: plan, facts, error: plan.steps.length ? undefined : 'No legal sequence fits the current Action Points / cash' };
    }
    case 'validate_options': {
      const facts: GIFact[] = [];
      u.options.forEach(o => {
        const on = g.node(`option:${o.id}`, 'action', o.label);
        if (o.cashCost) { const f = fact(`opt.${o.id}.cost`, `${o.label} cost`, o.cashCost, 'Canonical rules', 'rules', { unit: '$' }); facts.push(f); g.fact(f, on); }
        if (o.amount && o.kind !== 'sell' && o.kind !== 'sell_all') { const f = fact(`opt.${o.id}.amount`, `${o.label} amount`, o.amount, 'Canonical rules', 'rules', { unit: '$' }); facts.push(f); g.fact(f, on); }
        if (o.amount && (o.kind === 'sell' || o.kind === 'sell_all')) { const f = fact(`opt.${o.id}.qty`, `${o.label} quantity`, o.amount, 'Inventory', 'player', { unit: 'units' }); facts.push(f); g.fact(f, on); }
        const f = fact(`opt.${o.id}.legal`, `${o.label} legal now`, o.legal ? 'yes' : `no — ${o.blockReason}`, 'Canonical validation', 'rules');
        facts.push(f); g.fact(f, on);
        if (!o.legal) g.edge(on, me, 'blocks');
        if (o.regionId && world.regions[o.regionId]) g.edge(on, `region:${o.regionId}`, 'affects');
        u.options.filter(x => x.id !== o.id).forEach(x => g.edge(on, `option:${x.id}`, 'alternative_to'));
      });
      return { ...base, ok: u.options.length > 0, data: u.options, facts };
    }
    case 'simulate_options': {
      const facts: GIFact[] = [];
      const sims: Record<string, GISimulationOutcome | null> = {};
      if (!world.tools.simulate) return { ...base, ok: false, unavailable: true, error: 'Simulation is unavailable in this view', data: sims, facts };
      u.options.forEach(o => {
        if (o.kind === 'wait' || !o.intent || !o.legal) { sims[o.id] = null; return; }
        const sim = world.tools.simulate!(o.intent);
        sims[o.id] = sim;
        if (!sim.ok) return;
        const certainty: GIFactCertainty = sim.certainty === 'deterministic' ? 'projected' : 'estimated';
        const on = `option:${o.id}`;
        const add = (f: GIFact) => { facts.push(f); g.fact(f, on); };
        add(fact(`sim.${o.id}.cashBefore`, `Cash before ${o.label}`, sim.before.cash, 'Rollback-safe simulation', 'rules', { unit: '$', certainty: 'confirmed' }));
        add(fact(`sim.${o.id}.cashAfter`, `Cash after ${o.label}`, sim.after.cash, 'Rollback-safe simulation', 'rules', { unit: '$', certainty }));
        add(fact(`sim.${o.id}.cashDelta`, `Cash change from ${o.label}`, Math.abs(sim.cashDelta), 'Rollback-safe simulation', 'rules', { unit: '$', certainty }));
        if (sim.apDelta !== null) add(fact(`sim.${o.id}.ap`, `AP after ${o.label}`, sim.after.apRemaining ?? 0, 'Rollback-safe simulation', 'rules', { unit: 'AP', certainty }));
        (sim.branches || []).forEach((b, i) => add(fact(`sim.${o.id}.branch${i}`, `${o.label}: ${b.label}`, Math.abs(b.cashDelta), 'Rollback-safe simulation', 'rules', { unit: '$', certainty: 'estimated' })));
        Object.entries(sim.depositDelta).forEach(([code, d]) => add(fact(`sim.${o.id}.dep.${code}`, `Deposit change in ${code}`, Math.abs(d), 'Rollback-safe simulation', 'rules', { unit: '$', certainty })));
        if (world.reserveFloor !== null) add(fact(`sim.${o.id}.belowReserve`, `${o.label} leaves cash below reserve`, sim.after.cash < world.reserveFloor, 'Calculated', 'rules', { certainty }));
      });
      return { ...base, ok: Object.values(sims).some(s => s && s.ok), data: sims, facts, error: Object.values(sims).some(s => s && s.ok) ? undefined : 'No option could be simulated' };
    }
    case 'affordability': {
      const projectResult = Object.values(prior).find(r => r.tool === 'project_state' && r.ok);
      const project: GIProjectView | undefined = projectResult?.data?.[0];
      const facts: GIFact[] = [];
      const spend = spendableCash(world);
      let target: { label: string; cost: number; kind: string; stepCost?: number } | null = null;
      if (project) target = { label: project.title, cost: project.remaining, kind: 'project', stepCost: Math.min(project.fundingIncrement, project.remaining) };
      else {
        const opt = u.options.find(o => o.cashCost > 0) || u.options[0];
        if (opt) target = { label: opt.label, cost: opt.cashCost, kind: 'option' };
        else {
          const act = u.entities.find(e => e.kind === 'action');
          const cand = act ? giCandidateList(world).find(c => c.id === act.id) : null;
          if (cand) target = { label: cand.label, cost: cand.costEstimate || 0, kind: 'action' };
        }
      }
      if (!target) return { ...base, ok: false, data: null, facts, error: 'No target to price' };
      const deficit = Math.max(0, target.cost - world.player.money);
      const deficitVsReserve = Math.max(0, target.cost - spend);
      facts.push(fact('afford.cost', `${target.label} cost`, target.cost, 'Calculated', 'rules', { unit: '$' }));
      facts.push(fact('afford.deficit', `Cash short of ${target.label}`, deficit, 'Calculated', 'player', { unit: '$', certainty: 'calculated' }));
      if (world.reserveFloor !== null) facts.push(fact('afford.deficitReserve', `Short of ${target.label} while keeping your reserve`, deficitVsReserve, 'Calculated', 'player', { unit: '$', certainty: 'calculated' }));
      if (target.stepCost) facts.push(fact('afford.step', 'Smallest funding step', target.stepCost, 'Infrastructure screen', 'rules', { unit: '$' }));
      facts.forEach(f => g.fact(f));
      return { ...base, ok: true, data: { target, deficit, deficitVsReserve, spendable: spend, affordableNow: deficit === 0, affordableKeepingReserve: deficitVsReserve === 0, stepAffordable: target.stepCost ? world.player.money >= target.stepCost : null }, facts };
    }
    case 'economy_scan': {
      const P2 = world.player;
      const inventoryValue = Object.entries(P2.inventory).reduce((s, [res, n]) => s + (typeof world.market[res] === 'number' ? world.market[res] * n : 0), 0);
      const topCosts = (world.actionSet?.ranked || []).map(c => c.costEstimate || 0).filter(c => c > 0).sort((a, b) => a - b);
      const medianCost = topCosts.length ? topCosts[Math.floor(topCosts.length / 2)] : null;
      const interest = P2.loans.reduce((s, l) => s + (l.rate ? l.amount * l.rate : 0), 0);
      const facts: GIFact[] = [];
      if (inventoryValue) facts.push(fact('econ.inventoryValue', 'Market value of your inventory', inventoryValue, 'Calculated from market prices', 'player', { unit: '$', certainty: 'calculated' }));
      if (medianCost !== null) facts.push(fact('econ.medianCost', 'Typical cost of your legal actions', medianCost, 'Contextual Action System', 'rules', { unit: '$', certainty: 'calculated' }));
      if (P2.debtTotal) facts.push(fact('econ.debt', 'Outstanding loans', P2.debtTotal, 'Loans', 'player', { unit: '$' }));
      if (interest) facts.push(fact('econ.interest', 'Loan interest exposure', Math.round(interest), 'Loans', 'player', { unit: '$', certainty: 'calculated' }));
      const maint = world.projects.filter(p => p.status === 'active' && p.maintenancePerTurn > 0);
      facts.forEach(f => g.fact(f, me));
      return { ...base, ok: true, data: { inventoryValue, medianCost, interest, activeMaintenance: maint.map(p => ({ title: p.title, amount: p.maintenancePerTurn })) }, facts };
    }
    case 'threat_scan': {
      const rival = world.actors.find(a => a.id === (step.args.ids?.[0] || world.primaryRivalId)) || world.actors.find(a => a.relation === 'rival') || null;
      const facts: GIFact[] = [];
      // V11.1: who could take a held region, and when, is decided in one place. "The rival has the cash" alone was wrong 208 times out of 214.
      const threatened = v111WorldRegionRisks(world).filter(risk => risk.when !== 'none').map(risk => ({ region: world.regions[risk.code], risk }));
      if (rival) {
        const rn = g.node(`actor:${rival.id}`, 'actor', rival.name);
        if (rival.visible && rival.money !== null) { const f = fact(`actor.${rival.id}.money`, `${rival.name} cash`, rival.money, 'Visible actor state', 'ai', { unit: '$' }); facts.push(f); g.fact(f, rn); }
        if (rival.regionsControlled !== null) { const f = fact(`actor.${rival.id}.regions`, `Regions ${rival.name} controls`, rival.regionsControlled, 'Region control', 'ai', { unit: 'regions' }); facts.push(f); g.fact(f, rn); }
        if (rival.visible && rival.location) { const f = fact(`actor.${rival.id}.location`, `${rival.name} location`, REGIONS[rival.location]?.name || rival.location, 'Visible actor state', 'ai'); facts.push(f); g.fact(f, rn); }
        threatened.slice(0, 3).forEach(t => {
          const regionNode = g.node(`region:${t.region.code}`, 'region', t.region.name);
          g.edge(rn, regionNode, 'threatens');
          const f = fact(`threat.${t.region.code}`, `${rival.name} needs to take ${t.region.name}`, t.region.rivalCostToControl || 0, 'Region control', 'world', { unit: '$' });
          facts.push(f); g.fact(f, regionNode);
        });
      }
      return { ...base, ok: Boolean(rival), data: { rival, threatened }, facts, error: rival ? undefined : 'No rival in this match' };
    }
    case 'conflict_scan':
      return { ...base, ok: true, data: null, facts: [] };
    case 'team_state': {
      const view = world.team;
      if (!view || !view.enabled) return { ...base, ok: false, unavailable: true, error: 'Team Intelligence is not active in this match', data: null, facts: [] };
      const ev = view.evaluation;
      const facts: GIFact[] = [];
      const push = (f: GIFact) => { facts.push(f); g.fact(f); };
      push(fact('team.mission', 'Team mission', ev.state.contract?.mission.label || '—', 'Team Operating System', 'team'));
      push(fact('team.freeCash', 'Team free cash', ev.resources.freeCash, 'Team Operating System (real balances)', 'team', { unit: '$', certainty: 'calculated' }));
      if (ev.resources.strategyReserveFloor) push(fact('team.reserve', 'Team reserve floor', ev.resources.strategyReserveFloor, 'Team Strategy', 'team', { unit: '$' }));
      push(fact('team.readiness', 'Team readiness', Math.round(ev.readiness.overall * 100), 'Team Operating System', 'team', { unit: '%', certainty: 'calculated' }));
      ev.resources.envelopes.forEach(e => push(fact(`team.env.${e.category}`, `${e.category} allocation`, e.allocated, 'Team Resource Planner', 'team', { unit: '$', certainty: 'calculated' })));
      return { ...base, ok: true, data: view, facts };
    }
    case 'gi3_state': {
      const st = world.gi3;
      const facts: GIFact[] = [];
      const push = (f: GIFact) => { facts.push(f); g.fact(f); };
      if (st?.active) {
        push(fact('gi3.strategy', 'Active strategy', st.active.summary, 'Game Intelligence 3.0 strategy', 'objectives'));
        if (st.progress) {
          push(fact('gi3.cash', 'Strategy cash measure', st.progress.resourceStatus.cash, 'Game Intelligence 3.0 (canonical balances)', 'player', { unit: '$', certainty: 'calculated' }));
          st.progress.milestones.slice(0, 8).forEach(m => push(fact(`gi3.ms.${m.id}`, m.label, m.target, 'Game Intelligence 3.0 milestones', 'objectives', { unit: m.unit === '$' ? '$' : undefined, certainty: 'calculated' })));
        }
      }
      return { ...base, ok: true, data: st || null, facts };
    }
    case 'rf_state': {
      const view = world.factions;
      const facts: GIFact[] = [];
      if (view) { const f = fact('rf.state', 'Stakeholder record', view.state.revision, 'Regional Factions (stakeholder influence, relationships, requests)', 'ai'); facts.push(f); g.fact(f); }
      return { ...base, ok: Boolean(view), data: view ? { factions: Object.keys(view.state.factions).length } : null, facts };
    }
    case 'lr_state': {
      const view = world.livingRegions;
      const facts: GIFact[] = [];
      if (view) { const f = fact('lr.state', 'Regional condition record', view.state.revision, 'Living Regions (canonical regional systems + world events)', 'ai'); facts.push(f); g.fact(f); }
      return { ...base, ok: Boolean(view), data: view ? { regions: Object.keys(view.state.regions).length } : null, facts };
    }
    case 'swr_state': {
      const view = world.worldReaction;
      const facts: GIFact[] = [];
      if (view) { const f = fact('swr.state', 'World reaction record', view.state.revision, 'World Reaction (canonical state deltas, causal graph)', 'ai'); facts.push(f); g.fact(f); }
      return { ...base, ok: Boolean(view), data: view ? { events: view.state.events.length } : null, facts };
    }
    case 'dn_state': {
      const view = world.diplomacy;
      const facts: GIFact[] = [];
      if (view) { const f = fact('dn.state', 'Diplomatic agreements', view.state.revision, 'Diplomacy 2.0 (agreements, AI Memory relationships, visible map)', 'ai'); facts.push(f); g.fact(f); }
      return { ...base, ok: Boolean(view), data: view ? { active: view.state.deals.filter(d => d.status === 'active').length } : null, facts };
    }
    case 'si_state': {
      const view = world.settingsIntel;
      const facts: GIFact[] = [];
      if (view) { const f = fact('si.config', 'Configuration (Settings Intelligence)', computeSettingsIntelligenceHash(view.settings, view.ctx), 'Settings Intelligence (canonical settings + dependency inspection)', 'rules'); facts.push(f); g.fact(f); }
      return { ...base, ok: Boolean(view), data: view ? { mode: view.ctx.mode } : null, facts };
    }
    case 'bg_state': {
      const st = world.backgroundAI;
      const facts: GIFact[] = [];
      const push = (f: GIFact) => { facts.push(f); g.fact(f); };
      if (st?.strategicAssessment) {
        push(fact('bg.state', 'Background AI assessment', st.strategicAssessment.overallPosition, 'Background AI (prepared from canonical state)', 'objectives'));
        push(fact('bg.cash', 'Cash (Background AI observation)', world.player.money, 'Background AI (canonical balances)', 'player', { unit: '$' }));
      }
      return { ...base, ok: true, data: st || null, facts };
    }
    case 'system_state': {
      const sys = world.systems;
      if (!sys) return { ...base, ok: false, unavailable: true, error: 'System summaries are unavailable in this view', data: null, facts: [] };
      const facts: GIFact[] = [];
      const push = (f: GIFact) => { facts.push(f); g.fact(f); };
      if (sys.team) {
        if (sys.team.treasuryBalance !== null) push(fact('sys.treasury', 'Team treasury balance', sys.team.treasuryBalance, 'Team Treasury', 'team', { unit: '$' }));
        if (sys.team.treasuryReserve !== null) push(fact('sys.treasuryReserve', 'Team treasury reserve', sys.team.treasuryReserve, 'Team Treasury', 'team', { unit: '$' }));
        if (sys.team.activePlan) push(fact('sys.planReserved', 'Cash reserved by the active team plan', sys.team.activePlan.reservedCash, 'Team Plan', 'team', { unit: '$' }));
        push(fact('sys.fundingRequests', 'Pending treasury funding requests', sys.team.pendingFundingRequests, 'Team Treasury', 'team'));
      }
      sys.teammates.forEach(m => { if (m.protectedCash !== null) push(fact(`sys.vault.${m.id}`, `${m.name} protected cash`, m.protectedCash, 'Cash Vault', 'team', { unit: '$' })); });
      if (sys.coPilot.minimumCashReserve !== null) push(fact('sys.copilotReserve', 'Co-Pilot minimum cash reserve', sys.coPilot.minimumCashReserve, 'Co-Pilot settings', 'assistance', { unit: '$' }));
      push(fact('sys.approvals', 'Pending approval requests', sys.pendingApprovals, 'Approvals', 'assistance'));
      return { ...base, ok: true, data: sys, facts };
    }
    case 'settings_search': {
      if (!world.tools.searchSettings) return { ...base, ok: false, unavailable: true, error: 'Settings search unavailable', data: null, facts: [] };
      const res = world.tools.searchSettings(step.args.query || '');
      const matches = (res?.matches || []).slice(0, 5);
      const facts = matches.map((m: any, i: number) => fact(`setting.${i}`, m.title || m.settingKey, String(m.currentValue), 'Settings registry', 'rules'));
      facts.forEach((f: GIFact) => g.fact(f));
      return { ...base, ok: matches.length > 0, data: res, facts, error: matches.length ? undefined : 'No matching settings' };
    }
    case 'ask_engine':
      return { ...base, ok: false, unavailable: true, data: null, facts: [], error: 'deferred' };
    default:
      return { ...base, ok: false, unavailable: true, error: `Unknown tool ${step.tool}`, data: null, facts: [] };
  }
}

/** Runs the plan in order (dependencies first), with a per-plan memo so no computation repeats. */
export function executeGIPlan(plan: GIQueryPlan, world: GIWorld, u: GIQueryUnderstanding): GIExecution {
  const g = new GIGraphBuilder();
  const results: Record<string, GIToolResult> = {};
  const order: string[] = [];
  const memo = new Map<string, GIToolResult>();
  let cacheHits = 0;
  let pendingAsk = false;
  const done = new Set<string>();
  const remaining = [...plan.steps];
  let guard = 0;
  while (remaining.length && guard++ < 50) {
    const idx = remaining.findIndex(s => s.dependsOn.every(d => done.has(d) || !plan.steps.some(p => p.id === d)));
    const step = remaining.splice(idx >= 0 ? idx : 0, 1)[0];
    const key = `${step.tool}:${JSON.stringify(step.args)}`;
    let res = memo.get(key);
    if (res) { cacheHits++; res = { ...res, stepId: step.id, cached: true }; }
    else {
      try { res = runGITool(step, world, u, results, g); }
      catch (err) { res = { stepId: step.id, tool: step.tool, ok: false, error: err instanceof Error ? err.message : String(err), data: null, facts: [] }; }
      memo.set(key, res);
    }
    if (step.tool === 'ask_engine') pendingAsk = true;
    results[step.id] = res;
    order.push(step.id);
    done.add(step.id);
  }
  return { results, order, graph: g.graph, cacheHits, pendingAsk };
}

function giResult(exec: GIExecution, tool: GIToolName): GIToolResult | null {
  const id = exec.order.find(o => exec.results[o]?.tool === tool);
  return id ? exec.results[id] : null;
}

// ----------------------------------------------------------------------------
// 8. ANALYSIS: diagnosis, comparison, conflicts
// ----------------------------------------------------------------------------

export interface GIClaim {
  id: string;
  text: string;
  kind: 'fact' | 'inference' | 'projection' | 'prediction' | 'recommendation' | 'caveat';
  certainty: GICertainty;
  factIds: string[];
  /** Numbers derived by the pipeline (not in any fact) that the claim is allowed to state. */
  derived?: number[];
  optionLegal?: boolean;
}

export interface GICause {
  id: string;
  severity: number;
  claim: GIClaim;
  recovery?: string;
}

export interface GIConflict {
  id: string;
  systems: [string, string];
  description: string;
  tradeoff: string;
}

export interface GIComparisonRow {
  option: GIOption;
  cost: number;
  ap: number;
  legal: boolean;
  blockReason: string | null;
  cashAfter: number | null;
  objectiveEffect: string | null;
  risk: string | null;
  reversible: boolean;
  score: number;
  certainty: GICertainty;
}

let giClaimCounter = 0;
/** Tidy sentence joins produced by composing reasons that already end in punctuation. */
export function tidyGISentence(text: string): string {
  return String(text || '')
    .replace(/([.!?])(\s*[.])+/g, '$1')
    .replace(/\.\s*\)/g, ')')
    .replace(/\s+([,.;])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function claim(text: string, kind: GIClaim['kind'], certainty: GICertainty, factIds: string[], extra?: Partial<GIClaim>): GIClaim {
  giClaimCounter += 1;
  return { id: `c${giClaimCounter}`, text: tidyGISentence(text), kind, certainty, factIds, ...extra };
}

export const money = (n: number) => `$${Math.round(n).toLocaleString('en-AU')}`;

export function diagnoseGIPosition(world: GIWorld, exec: GIExecution, economic: boolean): GICause[] {
  const causes: GICause[] = [];
  const P = world.player;
  const add = (id: string, severity: number, c: GIClaim, recovery?: string) => causes.push({ id, severity, claim: c, recovery });
  if (world.reserveFloor !== null && P.money < world.reserveFloor) {
    add('below_reserve', 90, claim(`Your biggest problem is that you have almost no cash buffer: ${money(P.money)}, below your ${money(world.reserveFloor)} reserve.`, 'fact', 'confirmed', ['player.cash', 'player.reserve']), 'raise cash before spending');
  }
  if (world.attention && world.attention.state !== 'good') {
    add('attention', world.attention.state === 'critical' ? 85 : 55, claim(`${world.attention.label}: ${world.attention.detail}`, 'fact', 'confirmed', []), world.attention.navigation?.label);
  }
  const econ = giResult(exec, 'economy_scan')?.data;
  if (econ?.medianCost && P.money < econ.medianCost * 2) {
    add('thin_cash', 60, claim(`Your cash covers fewer than two typical actions (typical cost ${money(econ.medianCost)}).`, 'inference', 'high', ['econ.medianCost', 'player.cash']), 'sell idle inventory or take income actions');
  }
  if (econ?.inventoryValue && econ.inventoryValue > P.money * 0.5) {
    add('idle_inventory', 40, claim(`${money(econ.inventoryValue)} of value is sitting in inventory rather than cash.`, 'fact', 'confirmed', ['econ.inventoryValue']), 'sell resources you do not need');
  }
  if (P.debtTotal > 0) {
    add('debt', P.debtTotal > P.money ? 65 : 35, claim(`You carry ${money(P.debtTotal)} in loans${econ?.interest ? `, with about ${money(econ.interest)} of interest exposure` : ''}.`, 'fact', 'confirmed', ['econ.debt', 'econ.interest'].filter(id => exec.graph.facts[id])), 'avoid new borrowing');
  }
  if (econ?.activeMaintenance?.length) {
    const total = econ.activeMaintenance.reduce((s: number, m: any) => s + m.amount, 0);
    add('maintenance', 45, claim(`Active projects list ${money(total)} of maintenance per turn.`, 'fact', 'confirmed', [], { derived: [total] }), 'avoid new projects until cash recovers');
  }
  if (!economic && world.win) {
    const w = world.win;
    const delta = w.playerValue - w.opponentValue;
    if (delta < 0) {
      add('behind_metric', 75, claim(`You trail your rival on ${w.metricLabel.toLowerCase()} (${w.playerValue.toLocaleString('en-AU')} vs ${w.opponentValue.toLocaleString('en-AU')}).`, 'fact', 'confirmed', ['win.player', 'win.rival']));
    }
    if (w.regionsTarget && w.rivalRegions > w.playerRegions) {
      add('behind_regions', 80, claim(`Your rival controls ${w.rivalRegions} region(s) to your ${w.playerRegions}; ${w.regionsTarget} are needed to win.`, 'fact', 'confirmed', ['win.rivalRegions', 'win.playerRegions', 'win.regionsTarget']));
    }
  }
  const threat = giResult(exec, 'threat_scan')?.data;
  const t: { region: GIRegionView; risk: V111RegionRisk } | undefined = threat?.threatened?.[0];
  if (!economic && t && (t.risk.when !== 'later' || (t.risk.rival?.location === t.region.code && !t.risk.short))) { // a rival that has to travel first is no problem yet
    const now = t.risk.when === 'next_turn';
    add('threatened_region', now ? 78 : 50, claim(`${v111RegionRiskText(t.risk, t.region.name)}.`, now ? 'fact' : 'inference', now ? 'confirmed' : 'moderate',
      [`threat.${t.region.code}`, `actor.${t.risk.rival?.id}.money`].filter(id => exec.graph.facts[id]), { derived: v111RegionRiskNumbers(t.risk) }), now ? `defend ${t.region.name}` : undefined);
  }
  if (world.objective?.completionState === 'blocked' && world.objective.blockers[0]) {
    add('objective_blocked', 65, claim(`Your goal is blocked: ${world.objective.blockers[0]}.`, 'fact', 'confirmed', ['objective.title']));
  }
  if (world.player.apRemaining === 0 && world.isHumanTurn) {
    add('no_ap', 30, claim('You have no Action Points left this turn.', 'fact', 'confirmed', ['player.ap']), 'end your turn');
  }
  return causes.sort((a, b) => b.severity - a.severity || a.id.localeCompare(b.id));
}

export function compareGIOptions(world: GIWorld, u: GIQueryUnderstanding, exec: GIExecution): GIComparisonRow[] {
  const sims: Record<string, GISimulationOutcome | null> = giResult(exec, 'simulate_options')?.data || {};
  const winRegions = Boolean(world.win?.regionsTarget);
  const threat = giResult(exec, 'threat_scan')?.data;
  const rows = u.options.map(o => {
    const sim = sims[o.id] || null;
    const cashAfter = sim?.ok ? sim.after.cash : (o.kind === 'wait' ? world.player.money : (o.legal ? world.player.money - o.cashCost : null));
    let objectiveEffect: string | null = null;
    let score = 0;
    const region = o.regionId ? world.regions[o.regionId] : null;
    if (o.kind === 'deposit' && region) {
      if (region.controlledByPlayer) {
        const threatened = threat?.threatened?.some((t: any) => t.region.code === region.code && t.risk.when === 'next_turn');
        const raise = o.amount && region.rivalCostToControl !== null ? ` (your rival's cost to take it rises from $${region.rivalCostToControl.toLocaleString('en-AU')} to $${(region.rivalCostToControl + o.amount).toLocaleString('en-AU')})` : '';
        objectiveEffect = threatened ? `protects ${region.name}, which could change hands next turn${raise}` : `adds to your hold on ${region.name}${raise}`;
        score += threatened ? 40 : 15;
      } else {
        objectiveEffect = `would give you control of ${region.name}`;
        score += 35;
      }
      if (winRegions) score += 15;
    } else if (o.kind === 'travel' && region) {
      objectiveEffect = region.controlledByPlayer ? `moves you to ${region.name}, which you already control` : `positions you to contest ${region.name} (a deposit is still needed)`;
      score += region.controlledByPlayer ? 5 : 20;
    } else if ((o.kind === 'sell' || o.kind === 'sell_all') && sim?.ok) {
      objectiveEffect = `raises about ${money(sim.cashDelta)} of cash`;
      score += Math.min(30, sim.cashDelta / 100);
    } else if (o.kind === 'fund_project') {
      const p = world.projects.find(x => x.id === o.projectId);
      objectiveEffect = p ? `adds funding to ${p.title} (${money(p.remaining)} still needed in total)` : null;
      score += 10;
    } else if (o.kind === 'wait') {
      objectiveEffect = 'keeps your cash and Action Points, but makes no progress';
      score += 2;
    } else if (o.kind === 'candidate') {
      const c = giCandidateList(world).find(x => x.id === o.candidateId);
      if (c) { objectiveEffect = c.objectiveRelation || c.reasons[0] || null; score += Math.min(40, (c.relevance || 0) / 3); }
    }
    let risk: string | null = null;
    if (world.reserveFloor !== null && cashAfter !== null && cashAfter < world.reserveFloor) { risk = `drops cash below your ${money(world.reserveFloor)} reserve`; score -= 25; }
    if (sim?.certainty === 'uncertain') { risk = risk ? `${risk}; outcome is random` : 'outcome is random'; score -= 5; }
    if (o.kind === 'sell_all' || o.kind === 'sell' || o.combo?.some(x => x.kind === 'sell' || x.kind === 'sell_all')) { risk = risk || 'gives up future market upside on what you sell'; }
    if (!o.legal) score -= 100;
    const reversible = o.kind === 'deposit' ? Boolean(false) : (o.kind === 'sell' || o.kind === 'sell_all' || o.kind === 'fund_project') ? false : true;
    const certainty: GICertainty = !o.legal ? 'confirmed' : sim?.ok ? (sim.certainty === 'deterministic' ? 'projected' : 'moderate') : (o.kind === 'wait' ? 'confirmed' : 'moderate');
    return { option: o, cost: o.cashCost, ap: o.apCost, legal: o.legal, blockReason: o.blockReason, cashAfter, objectiveEffect, risk, reversible, score: Math.round(score * 10) / 10, certainty };
  });
  return rows.sort((a, b) => b.score - a.score || a.option.id.localeCompare(b.option.id));
}

export function detectGIConflicts(world: GIWorld, exec: GIExecution, rows?: GIComparisonRow[]): GIConflict[] {
  const conflicts: GIConflict[] = [];
  const rec = world.actionSet?.recommended;
  if (rec && world.reserveFloor !== null && (rec.costEstimate || 0) > 0 && world.player.money - (rec.costEstimate || 0) < world.reserveFloor) {
    conflicts.push({
      id: 'reserve_vs_recommendation',
      systems: ['Contextual recommendation', 'Cash reserve'],
      description: `The top-ranked action (${rec.label}) costs ${money(rec.costEstimate || 0)}, which would take you below your ${money(world.reserveFloor)} reserve.`,
      tradeoff: 'The ranking values the move, but your reserve setting says to keep that cash.'
    });
  }
  if (rec && world.attention?.state === 'critical' && rec.execution?.kind === 'copilot_candidate' && !contextualCandidateAddressesAttention((rec.execution as any).candidate, world.attention)) {
    conflicts.push({
      id: 'attention_vs_recommendation',
      systems: ['Contextual recommendation', 'Attention monitor'],
      description: `${world.attention.label} is flagged as critical, but the top-ranked action (${rec.label}) does not address it.`,
      tradeoff: 'Following the ranking may leave the urgent problem unsolved.'
    });
  }
  if (world.objective && rec && world.objective.recommendedNextStep && rec.actionType !== world.objective.recommendedNextStep.actionType && rec.objectiveRelation === null && world.objective.recommendedNextStep.actionType) {
    conflicts.push({
      id: 'goal_vs_ranking',
      systems: ['Current goal', 'Contextual ranking'],
      description: `Your goal's next step is "${world.objective.recommendedNextStep.label}", while the top-ranked action is ${rec.label}.`,
      tradeoff: 'One favours your tracked goal, the other the strongest immediate move.'
    });
  }
  (rows || []).forEach(r => {
    if (r.legal && r.risk && /reserve/.test(r.risk) && r.score > 0) {
      conflicts.push({
        id: `option_reserve_${r.option.id}`,
        systems: ['Option value', 'Cash reserve'],
        description: `${r.option.label} ${r.objectiveEffect ? `${r.objectiveEffect}, but it ` : ''}${r.risk}.`,
        tradeoff: 'Short-term progress versus keeping your safety buffer.'
      });
    }
  });
  return conflicts.slice(0, 3);
}

// ----------------------------------------------------------------------------
// 9. ANSWER PLANNER + COMPOSER
// ----------------------------------------------------------------------------

export interface GIAnswerSection {
  id: string;
  heading: string | null;
  claims: GIClaim[];
}

export interface GIVerificationReport {
  passed: boolean;
  checked: number;
  removed: Array<{ text: string; reason: string }>;
}

export interface GIDiagnostics {
  queryId: string;
  normalizedQuery: string;
  queryType: GIQueryType;
  primary: GICapability;
  supporting: GICapability[];
  resolvedReferences: string[];
  unresolvedReferences: string[];
  entities: string[];
  options: string[];
  domains: GIEvidenceDomain[];
  steps: Array<{ id: string; tool: GIToolName; status: 'ok' | 'failed' | 'unavailable' | 'cached' | 'deferred'; error?: string }>;
  droppedSteps: string[];
  budget: number;
  evidenceCount: number;
  graphNodes: number;
  graphEdges: number;
  confidence: number;
  freshness: 'current' | 'updated' | 'stale';
  fallbackUsed: boolean;
  clarification: boolean;
  verification: GIVerificationReport;
  askIntent: AskGameIntent;
  planId: string;
  /** GI 2.1: structured language-understanding metadata (never a reasoning trace). */
  language?: GILanguageDiagnostics;
}

export interface GILanguageDiagnostics {
  originalQuery: string;
  normalizedQuery: string;
  effectiveQuery: string;
  corrections: string[];
  uncorrected: string[];
  clauses: string[];
  concepts: string[];
  actions: string[];
  goals: string[];
  problems: string[];
  threats: string[];
  constraints: string[];
  quantities: string[];
  time: string[];
  conditions: string[];
  references: string[];
  repair: string | null;
  candidates: string[];
  scores: string[];
  style: GIResponseStyle;
  confidences: GIConfidenceDimensions;
  fingerprintDomains: GIFingerprintDomain[];
}

export function buildGILanguageDiagnostics(u: GIQueryUnderstanding, plan: GIQueryPlan): GILanguageDiagnostics | undefined {
  const f = u.frame;
  if (!f) return undefined;
  const money = (q: GIQuantity) => q.fraction !== undefined ? `${Math.round(q.fraction * 100)}% of cash` : q.value !== null ? (q.unit === '$' ? `$${q.value.toLocaleString('en-AU')}` : `${q.value} ${q.unit}`) : q.raw;
  return {
    originalQuery: u.originalQuery,
    normalizedQuery: f.normalizedText,
    effectiveQuery: u.effectiveQuery || u.originalQuery,
    corrections: f.corrections.map(c => `${c.from} → ${c.to}`),
    uncorrected: f.uncorrected.map(c => `${c.token} (${c.candidates.join('/')})`),
    clauses: f.clauses.map(c => `${c.marker ? `[${c.marker}] ` : ''}${c.text} · ${c.form}`),
    concepts: f.concepts.map(c => `${c.id} ← “${c.evidence}”`),
    actions: f.actions.map(a => `${a.negated ? 'not ' : ''}${a.family}${a.regionId ? ' ' + a.regionId : ''}${a.resource ? ' ' + a.resource : ''} (step ${a.step + 1})`),
    goals: f.goals.map(g => `${g.kind}${g.regionId ? ' ' + g.regionId : ''}${g.count ? ' ' + g.count : ''}${g.amount ? ' ' + money(g.amount) : ''} · ${g.priority}`),
    problems: f.problems.map(p => `${p.kind}${p.claimedAmount ? ` (you said $${p.claimedAmount.toLocaleString('en-AU')} — checked against the game)` : ''}`),
    threats: f.threats.map(t => `${t.actorId || '?'} → ${t.regionId || '?'}${t.inferredActor ? ' (actor inferred)' : ''} · ${t.urgency}`),
    constraints: [...f.constraints, ...f.preferences].map(c => `${c.subject}${c.target ? ':' + c.target : ''} = ${c.policy}${c.amount ? ` ${money(c.amount)}` : ''}`),
    quantities: f.quantities.map(q => `${q.raw} → ${money(q)} · ${q.role}${q.bound !== 'exact' ? ' ' + q.bound : ''}${q.approx ? ' ~' : ''}${q.additional ? ' +' : ''}`),
    time: f.time.map(t => `${t.kind}${t.count ? ` ${t.count} ${t.unit}` : ''}${t.event ? ` ${t.event}` : ''}`),
    conditions: f.conditions.map(c => `IF ${c.trigger.event}${c.trigger.regionId ? ' ' + c.trigger.regionId : ''} THEN ${c.then.map(a => a.family + (a.regionId ? ' ' + a.regionId : '')).join(', ') || '—'}${c.otherwise.length ? ` ELSE ${c.otherwise.map(a => a.family + (a.regionId ? ' ' + a.regionId : '')).join(', ')}` : ''}${c.isStrategy ? ' (strategy)' : ' (situation)'}`),
    references: [...u.resolvedReferences.map(r => `${r.phrase} → ${r.entity.label}`), ...u.unresolvedReferences.map(r => `${r} (unresolved)`)],
    repair: u.repair ? `${u.repair.op}: ${u.repair.detail}` : null,
    candidates: f.alternativeFrames.map(a => `${a.label} ${Math.round(a.confidence * 100)}%`),
    scores: (Object.keys(u.capabilityScores || {}) as GICapability[]).sort((a, b) => (u.capabilityScores![b]! - u.capabilityScores![a]!)).slice(0, 6).map(c => `${c} ${u.capabilityScores![c]}`),
    style: f.style,
    confidences: u.confidences || f.confidence,
    fingerprintDomains: plan.fingerprintDomains
  };
}

export interface GIAnswerMeta {
  queryType: GIQueryType;
  confidence: number;
  confidenceLabel: string;
  fingerprint: string;
  freshness: 'current' | 'updated' | 'stale';
  freshnessNote?: string;
  planId: string;
  /** GI 2.1: hashes of only the state domains this answer depends on (dependency-aware staleness). */
  domainHashes?: GIFingerprintMap;
}

export function certaintyLabel(c: GICertainty): string {
  switch (c) {
    case 'confirmed': return 'Confirmed';
    case 'high': return 'High confidence';
    case 'moderate': return 'Moderate confidence';
    case 'low': return 'Low confidence';
    case 'projected': return 'Projected';
    default: return 'Unknown';
  }
}

export function giConfidenceLabel(conf: number): string {
  return conf >= 0.85 ? 'High confidence' : conf >= 0.6 ? 'Moderate confidence' : 'Low confidence';
}

function candidateButtonsFor(c: ContextualActionCandidate | null | undefined, control: PlayerControlState): GameIntelligenceButton[] {
  return c ? buildContextualCandidateButtons(c, control, { includeWhy: true }) : [];
}

function optionButtons(o: GIOption, world: GIWorld): GameIntelligenceButton[] {
  const out: GameIntelligenceButton[] = [];
  if (o.candidateId) {
    const c = giCandidateList(world).find(x => x.id === o.candidateId);
    if (c) out.push(...buildContextualCandidateButtons(c, world.control, { includeWhy: false }).filter(b => b.kind === 'do'));
  }
  if (o.navigation) out.push({ id: `open_${o.id}`, label: o.legal ? o.navigation.label : `${o.navigation.label} (blocked)`, kind: 'open', nav: o.navigation, tone: 'secondary' });
  if (o.intent && o.legal) out.push({ id: `sim_${o.id}`, label: `Simulate: ${o.label}`.slice(0, 48), kind: 'ask', query: `What happens if I ${o.label.charAt(0).toLowerCase()}${o.label.slice(1)}?`, tone: 'secondary' });
  return out;
}

/** Deterministic, grounded follow-ups (generic chips are the fallback only). */
export function buildGIFollowUps(u: GIQueryUnderstanding, world: GIWorld, shape: GIAnswerShape, extra?: { deficit?: number; recommended?: string; options?: GIOption[] }): string[] {
  const out: string[] = [];
  const add = (s: string) => { if (s && !out.includes(s) && out.length < 4) out.push(s); };
  const region = u.entities.find(e => e.kind === 'region');
  const project = u.entities.find(e => e.kind === 'project');
  if (shape === 'comparison' && extra?.options?.length) {
    extra.options.slice(0, 2).forEach(o => { if (o.intent && o.legal) add(`What happens if I ${o.label.charAt(0).toLowerCase()}${o.label.slice(1)}?`); });
    add('What should I do over the next two turns?');
  }
  if (project) {
    add('What if I wait one turn?');
    if (extra?.deficit) add("What's the fastest way to get the money?");
    add(`Compare ${project.label} with my next-best option`);
  }
  if (region) {
    const r = world.regions[region.id];
    if (r?.controlledByPlayer) add(`What happens if I ignore ${r.name}?`);
    else if (r) add(`How much would it cost to take ${r.name}?`);
    const other = Object.values(world.regions).find(x => x.code !== region.id && !x.controlledByPlayer && x.adjacent.includes(region.id));
    if (r && other && r.controlledByPlayer) add(`Should I defend ${r.code} or travel to ${other.name}?`);
  }
  if (shape === 'diagnosis') { add('Build me a recovery plan for the next two turns'); add('What happens if I do nothing?'); }
  if (shape === 'recommendation' || shape === 'plan') { add('Show me the best alternatives'); if (extra?.recommended) add(`Why ${extra.recommended}?`); }
  if (shape === 'prediction') add('What has my rival done recently?');
  if (!out.length) { add('What should I do next?'); add('Why am I losing?'); add('What should I focus on to win?'); }
  return out;
}

// ---- GI 2.1 composition helpers (consume verified evidence; wording is conversational) ----------

export interface GIComposePart {
  sections: GIAnswerSection[];
  buttons: GameIntelligenceButton[];
  title?: string;
}

function giFactIds(exec: GIExecution, ids: string[]): string[] {
  return ids.filter(id => exec.graph.facts[id]);
}

/** "Your immediate problem is cash, but NSW is the bigger strategic risk…" — from real state only. */
export function composeGISituation(u: GIQueryUnderstanding, world: GIWorld, exec: GIExecution): GIAnswerSection | null {
  const f = u.frame;
  if (!f) return null;
  const P = world.player;
  const claims: GIClaim[] = [];
  const liquidity = f.problems.find(p => p.kind === 'low_liquidity');
  if (liquidity) {
    const R = world.reserveFloor;
    const above = R !== null ? Math.max(0, P.money - R) : null;
    const text = R !== null && P.money < R
      ? `Your immediate problem is cash: you have ${money(P.money)}, which is below your ${money(R)} reserve.`
      : R !== null
        ? `Your immediate problem is cash: you have ${money(P.money)}, only ${money(above!)} above your ${money(R)} reserve.`
        : `Your immediate problem is cash: you have ${money(P.money)}.`;
    claims.push(claim(text, 'fact', 'confirmed', giFactIds(exec, ['player.cash', 'player.reserve']), { derived: above !== null ? [above] : [] }));
    if (liquidity.claimedAmount && Math.abs(liquidity.claimedAmount - P.money) > Math.max(100, P.money * 0.1)) {
      claims.push(claim(`You mentioned ${money(liquidity.claimedAmount)}; the game shows ${money(P.money)}, so I've used the game's figure.`, 'caveat', 'confirmed', giFactIds(exec, ['player.cash']), { derived: [liquidity.claimedAmount] }));
    }
  }
  const seen = new Set<string>();
  f.threats.forEach(t => {
    if (!t.regionId || seen.has(t.regionId)) return;
    seen.add(t.regionId);
    const r = world.regions[t.regionId];
    if (!r) return;
    const rival = world.actors.find(a => a.id === (t.actorId || world.primaryRivalId)) || world.actors.find(a => a.relation === 'rival') || null;
    const rivalName = rival?.name || 'Your rival';
    if (r.controlledByPlayer && r.rivalCostToControl !== null) {
      const risk = v111WorldRegionRisk(world, r.code);
      claims.push(claim(`${liquidity && risk.when === 'next_turn' ? `${r.name} is the bigger strategic risk. ` : ''}${v111RegionRiskText(risk, r.name)}.`, 'fact', 'confirmed', giFactIds(exec, [`region.${r.code}.rivalCost`, `threat.${r.code}`, `actor.${risk.rival?.id}.money`]), { derived: v111RegionRiskNumbers(risk) }));
    } else if (r.controlledByRival) {
      claims.push(claim(`${rivalName} already controls ${r.name}; taking it back would need ${money(r.playerCostToControl || 0)}.`, 'fact', 'confirmed', giFactIds(exec, [`region.${r.code}.playerCost`]), { derived: [r.playerCostToControl || 0] }));
    } else {
      claims.push(claim(`Nobody controls ${r.name} yet; ${money(r.playerCostToControl || 0)} would give you control.`, 'fact', 'confirmed', giFactIds(exec, [`region.${r.code}.playerCost`]), { derived: [r.playerCostToControl || 0] }));
    }
    if (world.win?.regionsTarget && r.controlledByPlayer) {
      claims.push(claim(`Losing it would move you further from your ${world.win.regionsTarget}-region goal (you hold ${world.win.playerRegions}).`, 'inference', 'high', giFactIds(exec, ['win.regionsTarget', 'win.playerRegions']), { derived: [world.win.regionsTarget, world.win.playerRegions] }));
    }
  });
  const regionGoal = f.goals.find(g => g.kind === 'regions_reach' && g.count);
  if (regionGoal && world.win) {
    claims.push(claim(`You're aiming for ${regionGoal.count} regions and hold ${world.win.playerRegions} now.`, 'fact', 'confirmed', giFactIds(exec, ['win.playerRegions']), { derived: [regionGoal.count!, world.win.playerRegions] }));
  }
  return claims.length ? { id: 'situation', heading: null, claims } : null;
}

/** State the player's limits back in plain words (what was left out, and why). */
function composeGILimitClaims(u: GIQueryUnderstanding, policy: GIPolicyFilterResult | null): GIClaim[] {
  const c = u.constraints;
  const out: GIClaim[] = [];
  const lp = c.loanPolicy || (c.avoidLoans ? 'forbidden' : null);
  if (lp === 'forbidden') out.push(claim('Loans are left out, as you asked.', 'caveat', 'confirmed', []));
  if (lp === 'avoid') out.push(claim("Loans are ranked last because you'd rather not borrow.", 'caveat', 'confirmed', []));
  if (lp === 'fallback_only') out.push(claim(policy && policy.allowed.some(x => Number((x.execution as any)?.candidate?.expectedStateDelta?.cashDelta || 0) > 0)
    ? 'A loan stays a last resort, and there are other ways to raise cash, so it isn’t needed.'
    : 'A loan stays a last resort — nothing else can raise enough right now, so it is shown as the fallback.', 'caveat', 'confirmed', []));
  Object.entries(c.sellPolicies || {}).forEach(([res, p]) => {
    const what = res === '*' ? 'resources' : res;
    if (p === 'forbidden') out.push(claim(`Selling ${what} is left out.`, 'caveat', 'confirmed', []));
    if (p === 'fallback_only') out.push(claim(`Selling ${what} is kept as a last resort.`, 'caveat', 'confirmed', []));
    if (p === 'avoid') out.push(claim(`Selling ${what} is ranked last, as you prefer.`, 'caveat', 'confirmed', []));
  });
  if (c.cashFloor) out.push(claim(`Anything that would take you below ${money(c.cashFloor)} is left out.`, 'caveat', 'confirmed', [], { derived: [c.cashFloor] }));
  if (c.spendCeiling) out.push(claim(`Nothing here costs more than ${money(c.spendCeiling)}.`, 'caveat', 'confirmed', [], { derived: [c.spendCeiling] }));
  return out;
}

/** Best moves for a stated situation, within the player's limits (canonical candidates + rule-checked options). */
export function composeGISituationMoves(u: GIQueryUnderstanding, world: GIWorld, exec: GIExecution): GIComposePart {
  const f = u.frame!;
  const P = world.player;
  const sections: GIAnswerSection[] = [];
  const buttons: GameIntelligenceButton[] = [];
  const legal = (world.actionSet?.ranked || []).filter(c => c.legal && c.execution?.kind === 'copilot_candidate');
  const policy = applyGIConstraintPolicies(legal, u.constraints, world);
  const moves: GIClaim[] = [];
  // V11.1: "Defend X" is an answer only to a region that could really change hands next turn, or where fog of war hides that.
  const riskOf = (code: string) => (world.regions[code].controlledByPlayer ? v111WorldRegionRisk(world, code).when : 'next_turn');
  const threat = f.threats.find(t => t.regionId && world.regions[t.regionId] && ['next_turn', 'unknown'].includes(riskOf(t.regionId)));
  if (threat) {
    const r = world.regions[threat.regionId!];
    const opt = buildGIOption('deposit', r.controlledByPlayer ? 'defend' : 'take', world, [{ kind: 'region', id: r.code, label: r.name, confidence: 1, source: 'context' }]);
    if (opt) {
      const floor = Math.max(u.constraints.cashFloor || 0, 0);
      const breaksFloor = floor > 0 && opt.cashCost > 0 && P.money - opt.cashCost < floor;
      if (opt.legal && !breaksFloor) {
        moves.push(claim(`${opt.label} — ${riskOf(r.code) === 'unknown' ? 'it makes the region dearer to take' : 'it answers the threat directly'} and leaves you ${money(P.money - opt.cashCost)}.`, 'recommendation', 'high', giFactIds(exec, [`region.${r.code}.rivalCost`]), { optionLegal: true, derived: [P.money - opt.cashCost, opt.cashCost, ...giNumbersIn(opt.label).map(n => n.value)] }));
      } else if (breaksFloor) {
        moves.push(claim(`${opt.label} would take you below the ${money(floor)} you want to keep, so it's left out for now.`, 'caveat', 'confirmed', [], { derived: [floor, opt.cashCost, ...giNumbersIn(opt.label).map(n => n.value)] }));
      } else {
        moves.push(claim(`${opt.label} would answer the threat, but it is blocked: ${opt.blockReason}${opt.prerequisite ? ` First: ${opt.prerequisite}.` : ''}`, 'recommendation', 'confirmed', [], { optionLegal: false, derived: giNumbersIn(`${opt.label} ${opt.blockReason || ''} ${opt.prerequisite || ''}`).map(n => n.value) }));
      }
      buttons.push(...optionButtons(opt, world));
    }
  }
  const raisers = policy.allowed
    .map(c => ({ c, gain: Number((c.execution as any)?.candidate?.expectedStateDelta?.cashDelta || 0) }))
    .filter(x => x.gain > 0)
    .sort((a, b) => b.gain - a.gain || a.c.id.localeCompare(b.c.id));
  const wantsCash = f.problems.some(p => p.kind === 'low_liquidity') || f.goals.some(g => g.kind === 'cash_increase' || g.kind === 'cash_reach');
  const pool = wantsCash ? raisers.map(x => x.c) : policy.allowed;
  const usable = pool.length ? pool : [...policy.avoided.map(x => x.candidate), ...policy.fallback.map(x => x.candidate)];
  usable.slice(0, u.style === 'expanded' ? 4 : 2).forEach(c => {
    const gain = Number((c.execution as any)?.candidate?.expectedStateDelta?.cashDelta || 0);
    const fallbackNote = !pool.length ? ' (only as a last resort)' : '';
    moves.push(claim(`${c.label}${gain > 0 ? `: about +${money(gain)}` : c.costEstimate ? ` (${money(c.costEstimate)})` : ''} — ${c.reasons[0] || 'legal and ranked highly'}${fallbackNote}.`, 'recommendation', 'high', giFactIds(exec, [`rank.${c.id}`]), { optionLegal: true, derived: [gain, c.costEstimate || 0] }));
  });
  if (!moves.length) moves.push(claim('No legal move fits all of your limits right now — easing one of them (or ending your turn) is the only way forward.', 'caveat', 'confirmed', []));
  sections.push({ id: 'moves', heading: 'Best moves within your limits', claims: moves });
  if (usable[0]) buttons.push(...candidateButtonsFor(usable[0], world.control));
  const limits = composeGILimitClaims(u, policy);
  if (f.concepts.some(h => h.id === 'protect_long_term') && !moves.some(m => /loan/i.test(m.text))) {
    limits.push(claim('None of these borrow or spend below your reserve, so they don’t trade your later position for a quick fix.', 'inference', 'high', giFactIds(exec, ['player.reserve'])));
  }
  if (limits.length) sections.push({ id: 'limits', heading: null, claims: limits });
  return { sections, buttons };
}

function giOptionForAction(a: GILanguageAction, world: GIWorld): GIOption | null {
  const reg = a.regionId && world.regions[a.regionId] ? [{ kind: 'region' as const, id: a.regionId, label: world.regions[a.regionId].name, confidence: 1, source: 'context' as const }] : [];
  const res = a.resource ? [{ kind: 'resource' as const, id: a.resource, label: a.resource, confidence: 1, source: 'context' as const }] : [];
  switch (a.family) {
    case 'defend': return buildGIOption('deposit', 'defend', world, reg);
    case 'travel': return buildGIOption('travel', 'travel', world, reg);
    case 'sell': return buildGIOption('sell', 'sell', world, res);
    case 'buy': return buildGIOption('buy', 'buy', world, res);
    case 'fund': {
      const pid = a.projectId || (() => { const inRegion = world.projects.filter(p => p.regionId === a.regionId && p.remaining > 0); return inRegion.length === 1 ? inRegion[0].id : null; })();
      const p = pid ? world.projects.find(x => x.id === pid) : null;
      return p ? buildGIOption('fund_project', 'fund', world, [{ kind: 'project', id: p.id, label: p.title, confidence: 1, source: 'context' }]) : null;
    }
    default: return null;
  }
}

/** "If Riley attacks NSW, defend it. Otherwise go to Victoria." — explained and validated, never automated. */
export function composeGIConditional(u: GIQueryUnderstanding, world: GIWorld): GIComposePart | null {
  const cond = u.frame?.conditions.find(c => c.isStrategy);
  if (!cond) return null;
  const actorName = world.actors.find(a => a.id === cond.trigger.actorId)?.name || 'your rival';
  const regionName = cond.trigger.regionId ? getGILocationName(cond.trigger.regionId) : null;
  const trigger = cond.trigger.event === 'rival_attacks' || cond.trigger.event === 'rival_moves'
    ? `${actorName} moves on ${regionName || 'one of your regions'}`
    : cond.trigger.event === 'region_lost' ? `you lose ${regionName || 'a region'}` : cond.ifText.replace(/^if\s+/i, '').replace(/[,.;:!?]+$/, '');
  const claims: GIClaim[] = [];
  const buttons: GameIntelligenceButton[] = [];
  const describe = (acts: GILanguageAction[], lead: string) => acts.forEach(a => {
    const opt = giOptionForAction({ ...a, regionId: a.regionId || cond.trigger.regionId }, world);
    if (!opt) return;
    claims.push(claim(`${lead}: ${opt.label} — ${opt.legal ? 'you could do this right now' : `blocked right now: ${opt.blockReason}`}.`, 'recommendation', opt.legal ? 'high' : 'confirmed', [], { optionLegal: opt.legal, derived: giNumbersIn(`${opt.label} ${opt.blockReason || ''}`).map(n => n.value) }));
    buttons.push(...optionButtons(opt, world).filter(b => b.kind !== 'do'));
  });
  describe(cond.then, `If ${trigger}`);
  describe(cond.otherwise, 'Otherwise');
  if (!claims.length) return null;
  claims.push(claim("Game Intelligence only advises: it won't watch for this and act on its own. When it happens, ask again, or let Co-Pilot handle turns through the control modes.", 'caveat', 'confirmed', []));
  const held = world.regions[cond.trigger.regionId || ''];
  if (held?.controlledByPlayer && held.rivalCostToControl !== null && world.actors.some(a => a.id === cond.trigger.actorId)) {
    const risk = v111WorldRegionRisk(world, held.code);
    claims.push(claim(`${v111RegionRiskText(risk, held.name)}${risk.when === 'next_turn' ? ', so the trigger is realistic' : ''}.`, 'inference', 'high', [], { derived: v111RegionRiskNumbers(risk) }));
  }
  return { title: 'Your conditional plan', sections: [{ id: 'conditional', heading: 'Your conditional plan', claims }], buttons };
}

/** Causal statements are hypotheses: check them against the game, never repeat them as fact. */
export function composeGIHypothesisCheck(u: GIQueryUnderstanding, world: GIWorld): GIAnswerSection | null {
  const hyp = u.frame?.hypotheses[0];
  if (!hyp) return null;
  const t = hyp.text.toLowerCase();
  const claims: GIClaim[] = [];
  if (/infrastructure|project|rail|build|building/.test(t)) {
    const active = world.projects.filter(p => p.status === 'active' && p.maintenancePerTurn > 0);
    const invested = world.projects.reduce((s, p) => s + (p.invested || 0), 0);
    const maint = active.reduce((s, p) => s + p.maintenancePerTurn, 0);
    claims.push(claim(maint > 0
      ? `You suggested infrastructure is the cause. The game shows ${money(maint)} of project maintenance per turn${invested ? ` and ${money(invested)} already invested` : ''}, so it is a real cost to weigh.`
      : invested > 0
        ? `You suggested infrastructure is the cause. You've invested ${money(invested)} in projects, but none are charging maintenance yet.`
        : `You suggested infrastructure is the cause, but the game shows no infrastructure spending or maintenance for you — so that isn't what's draining your cash.`,
    'inference', 'high', [], { derived: [maint, invested] }));
  } else if (/loan|debt|interest|borrow/.test(t)) {
    claims.push(claim(world.player.debtTotal > 0
      ? `You suggested debt is the cause. You do carry ${money(world.player.debtTotal)} in loans, which is a real drag.`
      : `You suggested debt is the cause, but the game shows no outstanding loans.`, 'inference', 'high', [], { derived: [world.player.debtTotal] }));
  } else {
    claims.push(claim(`You suggested a cause (“${hyp.text.slice(0, 60)}”). I can't confirm that from the game's data, so I've treated it as a possibility, not a fact.`, 'caveat', 'confirmed', []));
  }
  return { id: 'hypothesis', heading: 'Checking your theory', claims };
}

/** "Sell enough Iron Ore to get above $10K, then put $3K into NSW." — validated and simulated, never executed. */
export function composeGIComposedSequence(u: GIQueryUnderstanding, world: GIWorld, exec: GIExecution): GIComposePart {
  const f = u.frame!;
  const steps = (u.composedSteps || []).slice().sort((a, b) => a.step - b.step || a.clause - b.clause).slice(0, 4);
  const claims: GIClaim[] = [];
  const buttons: GameIntelligenceButton[] = [];
  const intents: GISimulationIntent[] = [];
  let cash = world.player.money;
  let ap = world.player.apRemaining;
  let allLegal = true;
  steps.forEach((a, i) => {
    const n = i + 1;
    const q = f.quantities.find(x => x.clause === a.clause && x.unit === '$');
    if (a.family === 'sell' && a.resource) {
      const held = world.player.inventory[a.resource] || 0;
      const price = world.market[a.resource];
      if (!held || typeof price !== 'number') {
        allLegal = false;
        claims.push(claim(`${n}. Sell ${a.resource}: ${held ? 'there is no market price for it right now' : `you don't hold any ${a.resource}`}.`, 'fact', 'confirmed', []));
        return;
      }
      const target = q && (q.role === 'target' || q.bound === 'min') ? resolveGIQuantityAmount(q, world) : null;
      let qty = held;
      if (target !== null) qty = Math.min(held, Math.max(0, Math.ceil((target - cash + 1) / price)));
      if (target !== null && qty === 0) {
        claims.push(claim(`${n}. No sale needed: you already have ${money(cash)}, above ${money(target)}.`, 'fact', 'confirmed', [], { derived: [cash, target] }));
        return;
      }
      const gain = qty * price;
      intents.push({ actionType: 'sell', parameters: { item: a.resource, resource: a.resource, quantity: qty, unitPrice: price } });
      claims.push(claim(`${n}. Sell ${qty} ${a.resource} at about ${money(price)} each — about +${money(gain)}.`, 'projection', 'moderate', giFactIds(exec, [`market.${a.resource}.price`]), { optionLegal: true, derived: [qty, price, gain] }));
      cash += gain;
      if (ap !== null) ap -= 1;
      if (target !== null && cash <= target) {
        claims.push(claim(`That still leaves you below ${money(target)}: you only hold ${held} ${a.resource}.`, 'fact', 'confirmed', [], { derived: [target, held] }));
      }
      buttons.push({ id: `open_market_${n}`, label: 'Open Market', kind: 'open', nav: navAction('market', 'Open Market'), tone: 'secondary' });
      return;
    }
    const opt = giOptionForAction(a, world);
    if (!opt) { claims.push(claim(`${n}. I couldn't match “${a.surface}” to a concrete action.`, 'caveat', 'confirmed', [])); allLegal = false; return; }
    let amount = opt.cashCost;
    if (a.family === 'defend' && q) amount = resolveGIQuantityAmount(q, world) || amount;
    let block = opt.blockReason;
    if (!block && amount > cash) block = `it needs ${money(amount)} and you'd have ${money(cash)} at that point`;
    if (!block && ap !== null && ap < 1) block = 'you would be out of Action Points by then';
    // Earlier steps can fix a blocker the current state shows (e.g. cash from a sale).
    if (opt.blockReason && /you have \$/.test(opt.blockReason) && amount <= cash) block = null;
    const label = a.family === 'defend' && world.regions[a.regionId || ''] ? `Put ${money(amount)} into ${world.regions[a.regionId!].name}` : opt.label;
    if (block) {
      allLegal = false;
      claims.push(claim(`${n}. ${label}: blocked — ${block}${opt.prerequisite ? ` First: ${opt.prerequisite}.` : ''}`, 'fact', 'confirmed', [], { optionLegal: false, derived: [amount, cash, ...giNumbersIn(`${block} ${opt.prerequisite || ''}`).map(x => x.value)] }));
    } else {
      claims.push(claim(`${n}. ${label} — legal at that point, leaving about ${money(cash - amount)}.`, 'projection', 'moderate', [], { optionLegal: true, derived: [amount, cash - amount] }));
      if (opt.intent) intents.push(a.family === 'defend' ? { ...opt.intent, parameters: { ...(opt.intent.parameters || {}), amount }, costEstimate: amount } : opt.intent);
      cash -= amount;
      if (ap !== null) ap -= Math.max(0, opt.apCost);
    }
    buttons.push(...optionButtons(opt, world).filter(b => b.kind !== 'do' && b.kind !== 'ask'));
  });
  // Per-step conditions ("… then go Victoria if Riley backs off") are shown, not automated.
  steps.forEach((a, i) => {
    if (!a.condition) return;
    const who = world.actors.find(x => x.id === a.condition!.actorId)?.name || 'your rival';
    const when = a.condition.event === 'rival_retreats' ? `${who} backs off` : a.condition.event === 'pressure_critical' ? `the pressure becomes critical` : a.condition.event === 'rival_attacks' ? `${who} moves on ${a.condition.regionId ? getGILocationName(a.condition.regionId) : 'you'}` : 'its condition is met';
    claims.push(claim(`Step ${i + 1} only applies if ${when} — check again before doing it.`, 'caveat', 'confirmed', [], { derived: [i + 1] }));
  });
  const sections: GIAnswerSection[] = [{ id: 'steps', heading: 'Your sequence', claims }];
  if (allLegal && intents.length >= 2 && world.tools.simulate) {
    const sim = world.tools.simulate({ actionType: intents[0].actionType, chain: intents });
    if (sim.ok) {
      sections.push({ id: 'sim', heading: 'Simulated result', claims: [claim(`Run in that order, you'd end with about ${money(sim.after.cash)}${sim.after.apRemaining !== null ? ` and ${sim.after.apRemaining} AP` : ''}.`, 'projection', 'moderate', [], { derived: [sim.after.cash, sim.after.apRemaining ?? 0] })] });
    }
  }
  sections.push({ id: 'how', heading: null, claims: [claim('Game Intelligence only checks and simulates this — use the buttons to carry out each step yourself, in order.', 'caveat', 'confirmed', [])] });
  return { title: 'Your sequence', sections, buttons };
}

/** Shape a verified answer to the requested depth ("quick answer", "just tell me", "show me the math"). */
export function shapeGISectionsForStyle(sections: GIAnswerSection[], style: GIResponseStyle | undefined): GIAnswerSection[] {
  if (!style || style === 'standard' || style === 'detailed' || style === 'expanded') return sections;
  const isRec = (s: GIAnswerSection) => s.claims.some(c => c.kind === 'recommendation');
  if (style === 'direct') {
    const recs = sections.filter(isRec);
    const rest = sections.filter(s => !isRec(s) && ['situation', 'primary', 'verdict', 'answer', 'gap'].includes(s.id));
    const out = [...recs, ...rest].map(s => ({ ...s, claims: s.claims.slice(0, 2) }));
    return out.length ? out.slice(0, 3) : sections.slice(0, 2);
  }
  if (style === 'concise') {
    const out: GIAnswerSection[] = [];
    let budget = 3;
    const ordered = [...sections.filter(isRec), ...sections.filter(s => !isRec(s) && !['goal', 'risk', 'alt'].includes(s.id))];
    for (const s of ordered) {
      if (budget <= 0) break;
      if (['conflicts', 'tradeoff', 'checkpoint', 'supporting', 'limits', 'how'].includes(s.id)) continue;
      const take = s.claims.slice(0, Math.min(budget, isRec(s) ? 1 : 2));
      budget -= take.length;
      out.push({ ...s, claims: take });
    }
    return out.length ? out : sections.slice(0, 1);
  }
  if (style === 'math') {
    const out = sections.map(s => ({ ...s, claims: s.claims.filter(c => /\d/.test(c.text)) })).filter(s => s.claims.length);
    return out.length ? out : sections;
  }
  return sections;
}

/** Natural follow-ups from what the player actually said (generic chips stay the fallback). */
export function buildGIFrameFollowUps(u: GIQueryUnderstanding, world: GIWorld): string[] {
  const f = u.frame;
  if (!f) return [];
  const out: string[] = [];
  const add = (s: string) => { if (!out.includes(s) && out.length < 3) out.push(s); };
  const threat = f.threats.find(t => t.regionId && world.regions[t.regionId]);
  const liquidity = f.problems.some(p => p.kind === 'low_liquidity');
  if (threat) {
    const code = threat.regionId!;
    add(`How much do I need to defend ${code}?`);
    if (liquidity) add('What can I safely sell?');
    add(`What happens if I ignore ${code}?`);
  } else if (liquidity || f.goals.some(g => g.kind === 'cash_increase' || g.kind === 'cash_reach')) {
    add('What can I safely sell?');
    add('What if I sell everything?');
    add('Why am I always running out of money?');
  }
  if (f.goals.some(g => g.kind === 'regions_reach')) add('Which region is cheapest to take next?');
  if (f.conditions.some(c => c.isStrategy)) add('What happens if I defend now instead?');
  return out;
}


// ---- Team Intelligence 2.0 answers (Game Intelligence as the team front door) --------------------

export const teamName = (world: GIWorld, id: string) => (id === 'player' || id === world.player.id ? 'You' : world.actors.find(a => a.id === id)?.name || id);
const teamClaim = (text: string, kind: GIClaim['kind'] = 'fact', certainty: GICertainty = 'confirmed', ids: string[] = []) => claim(text, kind, certainty, ids, { derived: giNumbersIn(text).map(n => n.value) });

function describeResponsibility(world: GIWorld, r: TeamResponsibility): string {
  const who = teamName(world, r.actorId);
  const you = who === 'You';
  switch (r.focus) {
    case 'region': return `${who} ${you ? 'will focus on' : 'focuses on'} ${getGILocationName(r.regionId || '')}${r.regionId ? ` (${r.regionId})` : ''}.`;
    case 'expansion': return `${who} ${you ? 'will push into' : 'pushes into'} ${getGILocationName(r.regionId || '')}.`;
    case 'economy': return `${who} will prioritise team income.`;
    case 'contracts': return `${who} will focus on contracts.`;
    case 'recovery': return `${who} switches to recovery${r.untilCash ? ` until reaching ${money(r.untilCash)}` : ''}.`;
    case 'support': return `${who} supports ${r.regionId || 'the team'}.`;
  }
}

/** "I'll defend NSW. Riley gets the money." → a Team Strategy Preview (nothing changes until Apply). */
export function composeTeamCommandPreview(u: GIQueryUnderstanding, world: GIWorld): GIComposePart & { draft: TeamCommandIntent | null } {
  const view = world.team!;
  const cmd = u.teamCommand!;
  const preview = evaluateTeamOperatingSystem(view.state, view.inputs, cmd);
  const c = preview.state.contract!;
  const sections: GIAnswerSection[] = [];
  const said: GIClaim[] = [teamClaim('Got it.')];
  cmd.responsibilities.forEach(r => said.push(teamClaim(describeResponsibility(world, r))));
  if (cmd.reserveFloor) said.push(teamClaim(`The team will keep at least ${money(cmd.reserveFloor)} untouched.`));
  cmd.contingencies.forEach(x => said.push(teamClaim(`If ${x.regionId || 'that region'} becomes critical, ${teamName(world, x.actorId || '')} will temporarily switch to support it.`)));
  cmd.priorities.forEach((p, i) => said.push(teamClaim(`${i === 0 ? 'First' : 'Then'}: ${p}.`)));
  cmd.deprioritizedRegions.forEach(r => said.push(teamClaim(`${getGILocationName(r)} is set aside for now.`)));
  cmd.spendLocks.forEach(a => said.push(teamClaim(`${teamName(world, a)}'s discretionary spending will be held back (the Economy Governor and Cash Vault still apply).`)));
  sections.push({ id: 'said', heading: null, claims: said });
  sections.push({ id: 'preview', heading: 'Team Strategy Preview', claims: [
    teamClaim(`Mission: ${c.mission.label}.`),
    ...c.roles.map(r => teamClaim(`${teamName(world, r.actorId)}: ${r.primaryRole.charAt(0).toUpperCase()}${r.primaryRole.slice(1)} — ${r.responsibility}.`)),
    ...c.objectives.slice(0, 4).map((o, i) => teamClaim(`Objective ${i + 1}: ${o.description}.`)),
    ...(c.constraints.reserveFloor ? [teamClaim(`Reserve: ${money(c.constraints.reserveFloor)} minimum.`)] : []),
    ...c.contingencies.filter(x => x.source === 'player').map(x => teamClaim(`Contingency: ${x.label}.`))
  ] });
  const envs = preview.resources.envelopes.filter(e => e.target > 0).slice(0, 4);
  sections.push({ id: 'resources', heading: 'Resource policy', claims: [
    teamClaim(`Team free cash: ${money(preview.resources.freeCash)}${preview.resources.protectedCash ? ` (plus ${money(preview.resources.protectedCash)} protected in Cash Vaults)` : ''}.`, 'fact', 'confirmed', ['team.freeCash']),
    ...envs.map(e => teamClaim(`${e.category.charAt(0).toUpperCase()}${e.category.slice(1)}: ${money(e.allocated)} planned${e.hardFloor ? ' (hard floor)' : ''}.`, 'inference', 'high')),
    teamClaim('These are planning allocations, not new money — the Treasury and each actor still hold the cash.', 'caveat')
  ] });
  const auth = TEAM_OS_AUTHORITY_META[view.authority];
  sections.push({ id: 'authority', heading: 'Authority', claims: [
    teamClaim(`Team authority: ${auth.label} — ${auth.summary}`),
    teamClaim('Applying this changes the team strategy only. Your own actions stay yours; AI teammates still act through Strategic Command, Sequences, Requirements, Cash Vault, Economy Governor, Treasury, Overseer, Approval and the Auditor.', 'caveat'),
    ...(/CONSENSUS|WEIGHTED/i.test(view.inputs.governanceMode) ? [teamClaim(`Team Governance (${view.inputs.governanceMode.replace(/_/g, ' ').toLowerCase()}) decides whether the change goes through.`, 'caveat')] : [])
  ] });
  sections.push({ id: 'systems', heading: null, claims: [teamClaim('Affected systems: Strategic Command, Economy Governor, Treasury, Task Graph, Overseer.', 'caveat')] });
  const buttons: GameIntelligenceButton[] = [
    { id: 'team_apply', label: 'Apply Strategy', kind: 'team_apply', tone: 'primary' },
    { id: 'team_edit', label: 'Modify', kind: 'ask', query: 'Change the team plan', tone: 'secondary' },
    { id: 'team_explain', label: 'Explain', kind: 'ask', query: 'Explain this team strategy', tone: 'secondary' },
    { id: 'team_cancel', label: 'Cancel', kind: 'team_cancel', tone: 'secondary' }
  ];
  return { title: 'Team Strategy Preview', sections, buttons, draft: cmd };
}

/** Team what-if: compare the current responsibilities with an alternative (analytic, no mutation). */
export function composeTeamWhatIf(u: GIQueryUnderstanding, world: GIWorld): GIComposePart & { draft: TeamCommandIntent | null } {
  const view = world.team!;
  const current: TeamCommandIntent = view.state.contract?.commandIntent || { responsibilities: (view.state.contract?.roles || []).map(r => ({ actorId: r.actorId === world.player.id ? 'player' : r.actorId, focus: r.primaryRole === 'earner' ? 'economy' as const : r.primaryRole === 'recovery' ? 'recovery' as const : 'region' as const, regionId: r.responsibility.match(/\b([A-Z]{2,4})\b/)?.[1] })), reserveFloor: view.state.contract?.constraints.reserveFloor ?? null, contingencies: [], priorities: [], deprioritizedRegions: [], spendLocks: [], missionHint: null, swap: false, evidence: [] };
  const alt: TeamCommandIntent = { ...current, ...u.teamCommand!, reserveFloor: u.teamCommand!.reserveFloor ?? current.reserveFloor };
  const sim = simulateTeamStrategyAlternative(view.inputs, current, alt);
  const sections: GIAnswerSection[] = [
    { id: 'compare', heading: 'Current vs alternative', claims: [
      teamClaim(`Current — regions: ${sim.current.holds}; expansion: ${sim.current.expansion}.`, 'fact'),
      teamClaim(`Alternative — regions: ${sim.alternative.holds}; expansion: ${sim.alternative.expansion}.`, 'projection', 'moderate')
    ] },
    { id: 'metrics', heading: 'Measured on the current state', claims: sim.metrics.map(m => teamClaim(`${m.metric}: ${m.current} now vs ${m.alternative} with the alternative${m.better === 'same' ? '' : ` (${m.better === 'alternative' ? 'alternative' : 'current'} better)`}.`, 'projection', 'moderate')) },
    { id: 'verdict', heading: null, claims: [teamClaim(sim.verdict, 'inference', 'moderate'), ...sim.uncertain.map(x => teamClaim(x, 'caveat'))] }
  ];
  return { title: 'Team What-If', sections, buttons: [{ id: 'team_adopt', label: 'Adopt Strategy', kind: 'team_apply', tone: 'primary' }, { id: 'team_cancel', label: 'Keep current plan', kind: 'team_cancel', tone: 'secondary' }], draft: alt };
}

/** Team questions answered from Team OS evidence (mission, tasks, conflicts, blockers, allocations…). */
// ---- Game Intelligence 3.0 answers (Strategic Command Center) ------------------------------------------
// Every number in a GI3 claim comes from the strategy's progress evidence (canonical state); the claim's
// `derived` list carries exactly those numbers so verifyGIClaims can check them.

const gi3Claim = (text: string, kind: GIClaim['kind'] = 'fact', certainty: GICertainty = 'confirmed', evidence: number[] = []) => claim(text, kind, certainty, ['gi3.strategy'], { derived: evidence });

function gi3OnTrackText(t: GI3OnTrack): string {
  return ({ on_track: "You're on track", ahead: "You're ahead of the plan", at_risk: 'The plan is still viable, but it is at risk', blocked: 'The plan is blocked right now', recovering: 'The plan is recovering', needs_decision: 'The plan needs a decision from you', completed: 'The strategy is complete', failed: 'The strategy failed' } as Record<GI3OnTrack, string>)[t];
}

function gi3PreviewSections(c: GI3StrategyContract, world: GIWorld, changes: string[], notes: string[]): GIAnswerSection[] {
  const live = c.goals.filter(g => g.status !== 'removed');
  const sections: GIAnswerSection[] = [];
  const nums = (g: GI3StrategyGoal) => [g.amount || 0, g.count || 0].filter(Boolean);
  if (changes.length) sections.push({ id: 'changes', heading: 'Changes', claims: changes.map(ch => gi3Claim(`${ch}.`, 'fact', 'confirmed', giNumbersIn(ch).map(n => n.value))) });
  sections.push({ id: 'mission', heading: 'Strategy preview', claims: [
    gi3Claim(`Mission: ${c.mission.label}.`, 'fact', 'confirmed', giNumbersIn(c.mission.label).map(n => n.value)),
    gi3Claim(`Current phase: ${live[Math.min(c.phaseIndex, Math.max(0, live.length - 1))]?.label || '—'}.`, 'fact', 'confirmed', live.flatMap(nums))
  ] });
  sections.push({ id: 'goals', heading: 'Goals (in order)', claims: live.map((g, i) => gi3Claim(`${i + 1}. ${g.label}${g.role === 'primary' ? ' (primary)' : ''}${g.owner !== 'player' ? ` — ${g.owner === 'team' ? 'team' : teamName(world, g.owner)}` : ''}${g.deadlineTurn ? ` by turn ${g.deadlineTurn}` : ''}.`, 'fact', 'confirmed', [...nums(g), i + 1, g.deadlineTurn || 0])) });
  const cons: GIClaim[] = [];
  if (c.constraints.loanPolicy !== 'allowed') cons.push(gi3Claim(`Loans: ${c.constraints.loanPolicy === 'forbidden' ? 'no new loans' : 'avoid unless nothing else works'}.`));
  if (c.constraints.minimumCashReserve) cons.push(gi3Claim(`Keep at least ${gi3Money(c.constraints.minimumCashReserve)} safe${c.locks.reserve ? ' (locked)' : ''}.`, 'fact', 'confirmed', [c.constraints.minimumCashReserve]));
  if (c.constraints.maximumSpendFraction) cons.push(gi3Claim(`Spend at most ${Math.round(c.constraints.maximumSpendFraction * 100)}% of your cash at once.`, 'fact', 'confirmed', [Math.round(c.constraints.maximumSpendFraction * 100)]));
  if (c.constraints.deprioritizedRegions.length) cons.push(gi3Claim(`Leaving alone: ${v111NameList(c.constraints.deprioritizedRegions)}.`));
  if (cons.length) sections.push({ id: 'constraints', heading: 'Constraints and resource strategy', claims: cons });
  if (c.responsibilities.length) sections.push({ id: 'resp', heading: 'Team responsibilities', claims: [
    ...c.responsibilities.map(r => gi3Claim(`${teamName(world, r.actorId)} → ${r.focus === 'region' ? getGILocationName(r.regionId || '') : r.focus}${r.untilCash ? ` until ${gi3Money(r.untilCash)}` : ''}.`, 'fact', 'confirmed', [r.untilCash || 0])),
    gi3Claim('The team part of this strategy is handed to Team Intelligence, which coordinates it; nothing is executed automatically.', 'caveat')
  ] });
  if (c.contingencies.length) sections.push({ id: 'cont', heading: 'Contingencies', claims: c.contingencies.slice(0, 3).map(x => gi3Claim(`${x.label}.`, 'fact', 'confirmed', giNumbersIn(x.label).map(n => n.value))) });
  if (c.assumptions.length) sections.push({ id: 'assume', heading: 'Assumptions (not facts)', claims: c.assumptions.slice(0, 3).map(a => gi3Claim(`The plan assumes ${/^[A-Z][a-z]/.test(a.label) ? a.label.charAt(0).toLowerCase() + a.label.slice(1) : a.label}.`, 'inference', 'moderate')) });
  notes.forEach(n => sections.push({ id: `note_${sections.length}`, heading: null, claims: [gi3Claim(n, 'caveat')] }));
  sections.push({ id: 'authority', heading: null, claims: [gi3Claim('A strategy only guides recommendations, tracking and team coordination. It never plays your turns or changes who controls them.', 'caveat')] });
  return sections;
}

export function composeGI3Answer(u: GIQueryUnderstanding, world: GIWorld, convo: GIConversationContext, frame: GISemanticFrame | null): GIComposePart & { shape: GIAnswerShape; ctx: Partial<GIConversationContext>; draft?: { kind: 'activate' | 'adopt'; contract: GI3StrategyContract; changes: string[] } | null } {
  const state = world.gi3 || createEmptyGI3StrategyState();
  const active = state.active && (state.active.status === 'active' || state.active.status === 'paused') ? state.active : null;
  const q = u.normalizedQuery;
  const sections: GIAnswerSection[] = [];
  const buttons: GameIntelligenceButton[] = [];
  const ctxOut: Partial<GIConversationContext> = { lastStrategyDomain: 'gi3' };
  const say = (id: string, heading: string | null, claims: Array<GIClaim | null | false | ''>) => { const cs = claims.filter(Boolean) as GIClaim[]; if (cs.length) sections.push({ id, heading, claims: cs }); };
  const fieldFrom = (f: GISemanticFrame | null): GIConversationContext['lastStrategyField'] => {
    const r = (f?.strategic || []).find(x => ['cash_target', 'reserve', 'target_region', 'protect_region', 'loan_allowed'].includes(x.kind));
    return r ? (r.kind === 'cash_target' ? 'cash' : r.kind === 'reserve' ? 'reserve' : r.kind === 'loan_allowed' ? 'loan' : 'region') : f?.constraints.some(c => c.subject === 'loan') ? 'loan' : null;
  };

  // ---- Preview (create / update) ----
  if (u.primary === 'strategy_preview') {
    if (!frame) { say('none', null, [gi3Claim('I could not read a strategy from that.', 'caveat')]); return { title: 'Strategy', sections, buttons, shape: 'plan', ctx: ctxOut }; }
    const isUpdate = u.strategyIntent === 'update';
    const base = isUpdate ? (convo.pendingGI3Draft?.contract || active) : null;
    const compiled = compileGI3StrategyIntent(frame, world, convo, base);
    const live = compiled.contract.goals.filter(g => g.status !== 'removed');
    const without = v111NameList(compiled.contract.constraints.deprioritizedRegions);
    if (!live.length && compiled.contract.mission.kind === 'custom' && (!compiled.changes.length || base)) {
      // V11.1: only naming what to leave out, or dropping the last goal, is no strategy: say so instead of offering an empty one.
      say('none', null, [gi3Claim(base ? `That would leave your strategy without a goal (${compiled.changes.join(', ')}). Name a new goal, or abandon the strategy.` : without ? `Leaving ${without} alone needs a goal beside it. Try something like “Reach $15K and avoid ${without}.”`
        : 'I did not find a concrete goal to track. Try something like “Protect NSW, reach $15K, then go Victoria.”', 'caveat', 'confirmed', [15, ...giNumbersIn(compiled.changes.join(' ')).map(n => n.value)])]);
      if (base && active) buttons.push({ id: 'gi3_control_abandon', label: 'Abandon Strategy', kind: 'gi3_control', query: 'abandon', tone: 'danger' });
      return { title: 'Strategy', sections, buttons, shape: 'plan', ctx: ctxOut };
    }
    const content = (c: GI3StrategyContract) => JSON.stringify([c.goals.map(g => [g.id, g.status, g.owner, g.deadlineTurn, g.locked]), c.constraints, c.locks, c.mission, c.responsibilities, c.timeHorizon]);
    if (active && base === active && !compiled.notes.length && content(active) === content(compiled.contract)) {
      // V11.1: an edit that changes nothing used to come back as "Apply Changes".
      say('none', null, [gi3Claim(`That changes nothing in your strategy. It stays: ${active.summary}`, 'fact', 'confirmed', giNumbersIn(active.summary).map(n => n.value))]);
      return { title: 'Strategy', sections, buttons, shape: 'plan', ctx: ctxOut };
    }
    sections.push(...gi3PreviewSections(compiled.contract, world, isUpdate ? compiled.changes : [], compiled.notes));
    buttons.push(
      { id: 'gi3_activate', label: isUpdate && active ? 'Apply Changes' : 'Activate Strategy', kind: 'gi3_activate', tone: 'primary' },
      { id: 'gi3_modify', label: 'Modify', kind: 'ask', query: 'How do I change the strategy?', tone: 'secondary' },
      { id: 'gi3_explain', label: 'Explain', kind: 'ask', query: 'Explain this strategy', tone: 'secondary' },
      { id: 'gi3_cancel', label: 'Cancel', kind: 'gi3_cancel', tone: 'secondary' }
    );
    const draft = { kind: 'activate' as const, contract: compiled.contract, changes: compiled.changes };
    return { title: isUpdate && active ? 'Strategy update preview' : 'Strategy preview', sections, buttons, shape: 'plan', draft, ctx: { ...ctxOut, pendingGI3Draft: draft, lastStrategyField: fieldFrom(frame), lastStrategyChange: compiled.changes[0] || null } };
  }

  // ---- What-If (isolated) ----
  if (u.primary === 'strategy_whatif') {
    if (!active || !frame) { say('none', null, [gi3Claim('There is no active strategy to compare against yet.', 'caveat')]); return { title: 'Strategy What-If', sections, buttons, shape: 'comparison', ctx: ctxOut }; }
    const alt = compileGI3StrategyIntent(frame, world, convo, active).contract;
    const res = simulateGI3Alternative(state, world, { ...alt, status: 'active' });
    say('cur', 'Current strategy', [gi3Claim(res.current.summary, 'fact', 'confirmed', giNumbersIn(res.current.summary).map(n => n.value))]);
    say('alt', 'Alternative', [gi3Claim(res.alternative.summary, 'fact', 'confirmed', giNumbersIn(res.alternative.summary).map(n => n.value))]);
    say('metrics', 'Comparison (same current state, nothing applied)', res.metrics.map(m => gi3Claim(`${m.metric}: ${m.current} now vs ${m.alternative} with the alternative${m.better === 'same' ? '' : ` (${m.better} better)`}.`, 'inference', 'high', [...giNumbersIn(m.current).map(n => n.value), ...giNumbersIn(m.alternative).map(n => n.value)])));
    say('verdict', null, [gi3Claim(res.verdict, 'inference', 'moderate'), gi3Claim('Rival moves are not predicted; only what you can currently see is used.', 'caveat')]);
    buttons.push({ id: 'gi3_adopt', label: 'Adopt Strategy', kind: 'gi3_activate', tone: 'primary' }, { id: 'gi3_keep', label: 'Keep My Plan', kind: 'gi3_cancel', tone: 'secondary' });
    const draft = { kind: 'adopt' as const, contract: alt, changes: ['adopted from What-If'] };
    return { title: 'Strategy What-If', sections, buttons, shape: 'comparison', draft, ctx: { ...ctxOut, pendingGI3Draft: draft } };
  }

  // ---- Control (confirm with a button; strategic state only) ----
  if (u.primary === 'strategy_control') {
    const control = u.strategyControl || 'pause';
    if (!active) { say('none', null, [gi3Claim('There is no active strategy.', 'caveat')]); return { title: 'Strategy', sections, buttons, shape: 'control', ctx: ctxOut }; }
    const label = { pause: 'Pause Strategy', resume: 'Resume Strategy', abandon: 'Abandon Strategy', replan: 'Replan Now', lock: 'Lock Strategy', unlock: 'Unlock Strategy' }[control];
    say('control', null, [gi3Claim(`${label}? This changes only the strategy (${active.summary.replace(/\.$/, '')}). No game action is taken.`, 'fact', 'confirmed', giNumbersIn(active.summary).map(n => n.value))]);
    buttons.push({ id: `gi3_control_${control}`, label, kind: 'gi3_control', query: control, tone: control === 'abandon' ? 'danger' : 'primary' }, { id: 'gi3_cancel', label: 'Never mind', kind: 'gi3_cancel', tone: 'secondary' });
    return { title: 'Strategy control', sections, buttons, shape: 'control', ctx: ctxOut };
  }

  // ---- Status / explanation (resolves against the active strategy) ----
  const draft = convo.pendingGI3Draft?.contract || null;
  if (/\bexplain (this|the|my|our) (strategy|plan)\b/.test(q) && draft && (!active || draft.id !== active.id || draft.revision !== active.revision)) {
    const live = draft.goals.filter(g => g.status !== 'removed');
    say('explain', 'How this strategy would work', [
      gi3Claim(`It runs in ${live.length} phase(s): ${live.map((g, i) => `phase ${i + 1} ${g.label}`).join(', ')}.`, 'fact', 'confirmed', [live.length, ...live.map((_, i) => i + 1), ...live.flatMap(g => [g.amount || 0, g.count || 0])]),
      gi3Claim('Each phase starts only when the previous one is actually complete in the game; protected regions are watched the whole time.', 'fact'),
      draft.teamIntent ? gi3Claim('Team responsibilities go to Team Intelligence, which assigns tasks to your AI teammate through the normal Strategic Command path.', 'fact') : null,
      gi3Claim('Nothing is applied until you press Activate Strategy.', 'caveat')
    ]);
    buttons.push({ id: 'gi3_activate', label: 'Activate Strategy', kind: 'gi3_activate', tone: 'primary' });
    return { title: 'Explaining the strategy', sections, buttons, shape: 'explanation', ctx: ctxOut };
  }
  if (/\bhow (do|can) i (change|modify|edit)\b|\b(change|modify|edit) (the|my|our) (plan|strategy)\b/.test(q)) {
    say('how', null, [gi3Claim('Just tell me what to change, for example “Make that $20K”, “Actually Queensland instead of Victoria”, “Keep $10K instead”, “Forget contracts”, “Avoid Tasmania” or “Remove the loan restriction”. I will show the change before applying it.', 'fact', 'confirmed', [20, 10])]);
    return { title: 'Changing the strategy', sections, buttons, shape: 'explanation', ctx: ctxOut };
  }
  if (!active) { say('none', null, [gi3Claim('You have no active strategy. Tell me what you want to achieve over the next few turns, e.g. “Protect NSW, reach $15K, then go Victoria.”', 'caveat', 'confirmed', [15])]); return { title: 'Strategy', sections, buttons, shape: 'status', ctx: ctxOut }; }
  const ev = evaluateGI3Strategy(state, world);
  const c = ev.state.active || active;
  const p = ev.progress;
  const live = c.goals.filter(g => g.status !== 'removed');
  if (c.status === 'paused' || !p) {
    say('paused', null, [gi3Claim(`Your strategy is paused: ${c.summary}`, 'fact', 'confirmed', giNumbersIn(c.summary).map(n => n.value))]);
    buttons.push({ id: 'gi3_control_resume', label: 'Resume Strategy', kind: 'gi3_control', query: 'resume', tone: 'primary' });
    return { title: 'Strategy (paused)', sections, buttons, shape: 'status', ctx: ctxOut };
  }
  const phaseGoal = live[p.phaseIndex] || null;
  const cash = p.resourceStatus.cash;
  const cashLabel = p.resourceStatus.cashSource === 'team' ? 'team free cash' : 'cash';
  const goalFor = (code?: string) => (code ? live.find(g => g.regionId === code) || null : null);
  const namedRegion = u.entities.find(e => e.kind === 'region')?.id;
  const phaseLine = () => gi3Claim(phaseGoal ? `Current phase ${p.phaseIndex + 1} of ${live.length}: ${phaseGoal.label}.` : 'Every phase is complete.', 'fact', 'confirmed', [p.phaseIndex + 1, live.length, phaseGoal?.amount || 0, phaseGoal?.count || 0]);
  const blockerLine = (b?: GI3Blocker) => b ? gi3Claim(`${b.label}.`, b.kind === 'region_pressure' ? 'inference' : 'fact', b.kind === 'region_pressure' ? 'high' : 'confirmed', [...giNumbersIn(b.label).map(n => n.value), b.shortfall || 0]) : null;
  const cashMs = p.milestones.filter(m => m.type === 'cash' && m.status !== 'reached')[0];
  ctxOut.lastStrategyGoalId = phaseGoal?.id || null;

  if (/\b(what changed|why did (the|my|our) (strategy|plan) change|why did we replan|replanned|what happened to (the|my|our) plan|why did that change)\b/.test(q)) {
    const revs = c.revisions.slice(-3).reverse();
    const recent = ev.state.events.filter(e => e.significance !== 'minor').slice(-4).reverse();
    say('changes', 'What changed', [
      ...revs.map(r => gi3Claim(`Revision ${r.revision} (turn ${r.turn}, ${r.source === 'automatic' ? 'automatic replan' : 'your change'}): ${r.trigger}${r.changes.length ? ` — ${r.changes.slice(0, 3).join('; ')}` : ''}. ${r.reason}`, 'fact', 'confirmed', [r.revision, r.turn, ...giNumbersIn(`${r.trigger} ${r.changes.join(' ')} ${r.reason}`).map(n => n.value)])),
      ...recent.map(e => gi3Claim(`Turn ${e.turn}: ${e.summary}.`, 'fact', 'confirmed', [e.turn, ...giNumbersIn(e.summary).map(n => n.value)])),
      !revs.length && !recent.length ? gi3Claim('Nothing material has changed; only live progress was refreshed.', 'fact') : null,
      gi3Claim('The strategy is only replanned on material events (a region lost, a contingency, your own changes); ordinary cash moves just update progress.', 'caveat')
    ]);
    return { title: 'What changed in the strategy', sections, buttons, shape: 'explanation', ctx: ctxOut };
  }
  if (/\b(block|blocking|blocked|waiting|holding .* up|stuck|paused|why is \w+ (paused|waiting|on hold))\b/.test(q)) {
    const g = goalFor(namedRegion) || phaseGoal;
    const idx = g ? live.indexOf(g) : -1;
    const bl = p.blockers.filter(b => !g || b.goalId === g.id);
    if (g && idx > p.phaseIndex) {
      say('waiting', null, [
        gi3Claim(`${g.label} is waiting because it is phase ${idx + 1}; the plan is still on phase ${p.phaseIndex + 1} (${phaseGoal?.label}).`, 'fact', 'confirmed', [idx + 1, p.phaseIndex + 1, g.amount || 0, phaseGoal?.amount || 0]),
        ...p.blockers.slice(0, 2).map(blockerLine),
        c.constraints.minimumCashReserve ? gi3Claim(`Your plan keeps ${gi3Money(c.constraints.minimumCashReserve)} safe, so only ${gi3Money(p.resourceStatus.freeAboveReserve)} is free for later phases right now.`, 'fact', 'confirmed', [c.constraints.minimumCashReserve, p.resourceStatus.freeAboveReserve]) : null
      ]);
    } else say('blockers', 'What is blocking the plan', bl.length ? bl.slice(0, 3).map(b => gi3Claim(`${b.chain.join(' ← ')}: ${b.label}.`, b.kind === 'region_pressure' ? 'inference' : 'fact', b.kind === 'region_pressure' ? 'high' : 'confirmed', [...giNumbersIn(`${b.chain.join(' ')} ${b.label}`).map(n => n.value), b.shortfall || 0])) : [gi3Claim(`Nothing is blocking ${g?.label || 'the plan'} right now.`, 'fact', 'confirmed', [g?.amount || 0])]);
    return { title: 'Strategy blockers', sections, buttons, shape: 'explanation', ctx: ctxOut };
  }
  if (/\bhow much (more )?(money|cash)\b|\bhow far\b/.test(q)) {
    const cashGoal = live.find(g => g.type === 'reach_cash' && g.status !== 'completed');
    say('money', null, [cashGoal ? gi3Claim(`You have ${gi3Money(cash)} (${cashLabel}) toward ${gi3Money(cashGoal.amount || 0)}: ${gi3Money(Math.max(0, (cashGoal.amount || 0) - cash))} to go.`, 'fact', 'confirmed', [cash, cashGoal.amount || 0, Math.max(0, (cashGoal.amount || 0) - cash)]) : gi3Claim('Your strategy has no open cash target.', 'fact'),
      ...p.blockers.filter(b => b.shortfall && (!cashGoal || b.goalId !== cashGoal.id)).slice(0, 1).map(blockerLine)]);
    return { title: 'Cash toward the plan', sections, buttons, shape: 'status', ctx: { ...ctxOut, lastStrategyField: 'cash' } };
  }
  if (/\b(what phase|which phase|what'?s next|what is next|after that|what happens after|what are we working toward|what am i working toward|what are we waiting for)\b/.test(q)) {
    const after = namedRegion ? live.findIndex(g => g.regionId === namedRegion) : -1;
    const nextIdx = after >= 0 ? after + 1 : p.phaseIndex + 1;
    say('phases', null, [phaseLine(), live[nextIdx] ? gi3Claim(`Next: phase ${nextIdx + 1}, ${live[nextIdx].label}, once ${live[nextIdx - 1]?.label.toLowerCase()} is done.`, 'fact', 'confirmed', [nextIdx + 1, live[nextIdx].amount || 0, live[nextIdx - 1]?.amount || 0]) : gi3Claim('That is the last phase of the strategy.', 'fact'), p.nextMove ? gi3Claim(`Next useful move: ${p.nextMove.label}.`, 'recommendation', 'moderate', giNumbersIn(p.nextMove.label).map(n => n.value)) : null]);
    return { title: 'Strategy phases', sections, buttons, shape: 'status', ctx: ctxOut };
  }
  if (/\bwhich milestone|milestone matters\b/.test(q)) {
    const m = p.milestones.find(x => x.goalId === phaseGoal?.id && x.status !== 'reached') || p.milestones.find(x => x.status !== 'reached');
    say('ms', null, [m ? gi3Claim(`${m.label} — ${m.unit === '$' ? `${gi3Money(m.current)} of ${gi3Money(m.target)}` : m.unit === 'status' ? 'not yet reached' : `${m.current} of ${m.target} ${m.unit}`}. It gates the current phase.`, 'fact', 'confirmed', [m.current, m.target]) : gi3Claim('Every milestone is reached.', 'fact')]);
    return { title: 'Most important milestone', sections, buttons, shape: 'status', ctx: ctxOut };
  }
  if (/\bwhat should \w+ be doing\b|\bwho is responsible\b|\bresponsib/.test(q) && c.responsibilities.length) {
    say('resp', 'Responsibilities', p.responsibilityStatus.map(r => gi3Claim(`${teamName(world, r.actorId)} (${r.focus}${r.regionId ? ` ${r.regionId}` : ''}): ${r.status}.`, 'fact', 'confirmed', giNumbersIn(r.status).map(n => n.value))));
    return { title: 'Who is doing what', sections, buttons, shape: 'status', ctx: ctxOut };
  }
  if (/\bignore the plan\b/.test(q)) {
    say('ignore', null, [gi3Claim('You are always free to ignore the plan — it never blocks your actions.', 'fact'), phaseLine(), cashMs ? gi3Claim(`Spending away from the plan delays the ${cashMs.label} milestone (${gi3Money(cashMs.current)} of ${gi3Money(cashMs.target)} now).`, 'inference', 'high', [cashMs.current, cashMs.target]) : null, c.constraints.minimumCashReserve ? gi3Claim(`It could also break your ${gi3Money(c.constraints.minimumCashReserve)} reserve; Guardian will mention that when it applies.`, 'inference', 'moderate', [c.constraints.minimumCashReserve]) : null]);
    return { title: 'Ignoring the plan', sections, buttons, shape: 'explanation', ctx: ctxOut };
  }
  // Default: overall status ("How are we doing?", "Are we on track?", "What is my plan?").
  const cashGoal = live.find(g => g.type === 'reach_cash');
  const regionLines = Object.entries(p.regionStatus).map(([code, st]) => gi3Claim(`${code}: ${st === 'held_stable' ? (v111SoonAtRisk(v111WorldRegionRisk(world, code)) ? 'held, but a rival there could take it soon' : 'held and stable') : st === 'held_at_risk' ? 'held but at risk (a visible rival can afford to take it)' : st === 'held_unknown' ? 'held (rival cash is hidden, so pressure is unknown)' : live.find(g => g.regionId === code && live.indexOf(g) > p.phaseIndex) ? 'not started yet' : 'not under your control'}.`, st === 'held_at_risk' ? 'inference' : 'fact', st === 'held_at_risk' ? 'high' : 'confirmed'));
  say('status', null, [
    gi3Claim(`${gi3OnTrackText(p.onTrack)}.`, 'inference', p.onTrack === 'on_track' ? 'high' : 'moderate'),
    gi3Claim(`Strategy: ${c.summary}`, 'fact', 'confirmed', giNumbersIn(c.summary).map(n => n.value)),
    phaseLine(),
    cashGoal ? gi3Claim(`Cash: ${gi3Money(cash)} of ${gi3Money(cashGoal.amount || 0)}${cashLabel === 'team free cash' ? ' (team free cash)' : ''}.`, 'fact', 'confirmed', [cash, cashGoal.amount || 0]) : null,
    ...regionLines,
    p.blockers[0] ? gi3Claim(`Main blocker: ${p.blockers[0].label}.`, p.blockers[0].kind === 'region_pressure' ? 'inference' : 'fact', p.blockers[0].kind === 'region_pressure' ? 'high' : 'confirmed', [...giNumbersIn(p.blockers[0].label).map(n => n.value), p.blockers[0].shortfall || 0]) : null,
    p.nextMove ? gi3Claim(`Next useful move: ${p.nextMove.label}.`, 'recommendation', 'moderate', giNumbersIn(p.nextMove.label).map(n => n.value)) : null,
    ...p.responsibilityStatus.filter(r => r.actorId !== 'player').slice(0, 2).map(r => gi3Claim(`${teamName(world, r.actorId)} is on ${r.focus}${r.regionId ? ` ${r.regionId}` : ''}: ${r.status}.`, 'fact', 'confirmed', giNumbersIn(r.status).map(n => n.value)))
  ]);
  const assumptionsAtRisk = c.assumptions.filter(a => a.status === 'violated');
  if (assumptionsAtRisk.length) say('assume', 'Assumptions', assumptionsAtRisk.map(a => gi3Claim(`No longer holding: ${a.label}.`, 'inference', 'high')));
  // Diplomacy 2.0: agreements create temporary strategic windows. GI3 reads them; explicit goals are never rewritten.
  if (world.diplomacy?.enabled) {
    const notes = gi3DiplomaticWindowNotes(state, deriveDiplomaticWindows(world.diplomacy.state, world.diplomacy.playerId, world.turn, world.diplomacy.names));
    if (notes.length) say('diplomacy', 'Diplomatic window', notes.map(n => gi3Claim(n, 'inference', 'high', giNumbersIn(n).map(x => x.value))));
  }
  const notice = ev.state.notices.filter(n => !n.dismissed).slice(-1)[0];
  if (notice) {
    say('notice', null, [gi3Claim(notice.text, 'inference', 'moderate', giNumbersIn(notice.text).map(n => n.value))]);
    buttons.push({ id: `gi3_keep_${notice.id}`, label: 'Keep Current Strategy', kind: 'gi3_dismiss', candidateId: notice.id, tone: 'secondary' }, { id: 'gi3_update', label: 'Update Strategy', kind: 'ask', query: 'How do I change the strategy?', tone: 'secondary' });
  }
  buttons.push({ id: 'gi3_whatif', label: 'What If?', kind: 'ask', query: 'What if I switch the plan to contracts instead?', tone: 'secondary' }, { id: 'gi3_pause', label: 'Pause', kind: 'gi3_control', query: 'pause', tone: 'secondary' });
  return { title: 'Strategy status', sections, buttons, shape: 'status', ctx: ctxOut };
}

export function composeTeamExplain(u: GIQueryUnderstanding, world: GIWorld, convo: GIConversationContext): GIComposePart & { actorId: string | null } {
  const view = world.team!;
  const ev = view.evaluation;
  const c = ev.state.contract;
  const q = u.normalizedQuery;
  const mates = world.actors.filter(a => a.relation === 'teammate');
  const mate = mates.find(m => new RegExp(`\\b${giEscape(m.name.toLowerCase())}\\b`).test(q)) || (/\b(he|him|his|she|her|teammate|partner)\b/.test(q) ? mates.find(m => m.id === convo.lastTeamActorId) || mates[0] : null);
  const sections: GIAnswerSection[] = [];
  const buttons: GameIntelligenceButton[] = [];
  const say = (id: string, heading: string | null, texts: Array<string | GIClaim>) => { const claims = texts.filter(Boolean).map(t => (typeof t === 'string' ? teamClaim(t) : t)); if (claims.length) sections.push({ id, heading, claims }); };
  if (!c) return { title: 'Team plan', sections: [{ id: 'none', heading: null, claims: [teamClaim('There is no team strategy yet. Tell me who should do what, e.g. “I’ll hold NSW, Riley makes money.”', 'caveat')] }], buttons, actorId: null };
  const draft = convo.pendingTeamDraft;
  if (/\bexplain (this|the) team strategy\b/.test(q) && draft) {
    const prev = evaluateTeamOperatingSystem(view.state, view.inputs, draft.command);
    say('explain', 'How this strategy would work', [
      `Mission: ${prev.state.contract!.mission.label}.`,
      ...prev.state.contract!.taskGraph.filter(t => t.type !== 'monitor_rival').slice(0, 5).map(t => `${t.assignedActorIds.map(a => teamName(world, a)).join(' + ') || 'Team'}: ${t.label}${t.dependencies.length ? ` (after ${t.dependencies.map(d => prev.state.contract!.taskGraph.find(x => x.id === d)?.label || d).join(', ')})` : ''}.`),
      teamClaim('Nothing is applied until you press Apply Strategy.', 'caveat')
    ]);
    buttons.push({ id: 'team_apply', label: 'Apply Strategy', kind: 'team_apply', tone: 'primary' });
    return { title: 'Explaining the proposed strategy', sections, buttons, actorId: null };
  }
  const blockedChain = (objId: string) => flattenTeamBlockerTree(buildTeamBlockerTree(c, objId, ev.resources));
  if (/\b(lose|lost|debrief|coordination break|replan too late|worked best|how often)\b/.test(q)) {
    say('debrief', 'Team debrief', buildTeamDebrief(ev.state));
    return { title: 'Team debrief', sections, buttons, actorId: null };
  }
  // ---- Live Team OS questions (actual system evidence: Task Graph, Governor, Treasury, approvals) ----
  if (/\b(enemy|rival|opposing|other) team\b/.test(q) || (/\b(enemy|rivals?|opponents?)\b/.test(q) && /\b(trying|plan|planning|strategy|up to|going for)\b/.test(q))) {
    // Observable behaviour only — never the enemy's internal Team Strategy Contract.
    const held = Object.values(world.regions).filter(r => r.controlledByRival).map(r => r.code);
    const rivalIds = new Set(world.actors.filter(a => a.relation === 'rival').map(a => a.id));
    const seen = world.observed.filter(o => o.actorId && rivalIds.has(o.actorId)).slice(-12);
    const counts = new Map<string, number>();
    seen.forEach(o => counts.set(o.kind, (counts.get(o.kind) || 0) + 1));
    const regionMentions = new Map<string, number>();
    seen.forEach(o => Object.keys(world.regions).forEach(code => { if (new RegExp(`\\b${code}\\b`).test(o.summary)) regionMentions.set(code, (regionMentions.get(code) || 0) + 1); }));
    const topKind = Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    const topRegion = Array.from(regionMentions.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    say('enemy', 'What the enemy team appears to be doing', [
      teamClaim(`They hold ${held.length ? held.join(', ') : 'no regions'}.`, 'fact', 'confirmed'),
      topKind ? teamClaim(`Most of their recent visible actions were ${topKind[0]} (${topKind[1]} of ${seen.length}).`, 'fact', 'confirmed') : teamClaim('No enemy actions are visible to you yet.', 'caveat'),
      topRegion ? teamClaim(`The enemy team appears to be concentrating on ${topRegion[0]}.`, 'inference', 'moderate') : '',
      teamClaim('This is inferred from what you can observe; their internal plan is not visible to you.', 'caveat')
    ]);
    return { title: 'Enemy team (observed)', sections, buttons, actorId: null };
  }
  if (/\b(what changed|changed this turn|why did we replan|why (was|did) (the plan|our plan|the strategy|we) (change|replan)|replan(ned)?)\b/.test(q)) {
    const turn = view.inputs.turn;
    const recent = ev.state.revisions.filter(r => r.turn >= turn - 1).slice(-3);
    say('changes', 'What changed', [
      ...recent.map(r => teamClaim(`Revision ${r.revision} (turn ${r.turn}, ${r.kind.replace(/_/g, ' ')}): ${r.trigger}${r.changes.length ? ` — ${r.changes.slice(0, 3).join('; ')}` : ''}.`, 'fact', 'confirmed')),
      ...ev.state.feedback.slice(0, 3).map(f => teamClaim(f, 'fact', 'confirmed')),
      !recent.length && !ev.state.feedback.length ? teamClaim(`Nothing material changed recently; the plan was last revised on turn ${ev.state.revisions[ev.state.revisions.length - 1]?.turn ?? '—'}. Live status is refreshed continuously without a new revision.`, 'fact', 'confirmed') : '',
      teamClaim(`Replanning only happens on material changes (lost/secured regions, major pressure, reserve breaches, recovery changes, contingencies, your commands). Last decision: ${ev.replan.reason}.`, 'caveat')
    ]);
    return { title: 'What changed', sections, buttons, actorId: null };
  }
  if (/\btreasury\b/.test(q) && /\b(why|won'?t|not|fund|funding|refuse)\b/.test(q)) {
    const t = view.inputs.treasury;
    const intents = ev.fundingIntents;
    say('treasury', 'Treasury', [
      t ? teamClaim(`Treasury: ${money(t.balance)} with a ${money(t.reserve)} reserve, so ${money(Math.max(0, t.balance - t.reserve))} is available; ${t.pendingRequests} request(s) pending.`, 'fact', 'confirmed') : teamClaim('This team has no Treasury in this match.', 'fact', 'confirmed'),
      ...intents.map(f => teamClaim(`“${f.purpose}” needs ${money(f.required)}; ${teamName(world, f.actorId)} can safely fund ${money(f.actorSafe)}, leaving a ${money(f.gap)} gap — ${f.treasuryCanCover ? 'a Treasury request is the suggested path (the Treasury still decides)' : 'more than the Treasury can release above its reserve right now'}.`, 'inference', 'high')),
      !intents.length ? teamClaim('No team task currently needs Treasury funding.', 'fact', 'confirmed') : '',
      teamClaim('Team OS never moves Treasury money; it only suggests requests.', 'caveat')
    ]);
    return { title: 'Treasury funding', sections, buttons, actorId: null };
  }
  if (/\b(money first|funded first|gets? (the )?money|first (claim|call) on|which objective)\b/.test(q)) {
    const envs = ev.resources.envelopes.filter(e => e.target > 0).slice().sort((a, b) => a.priority - b.priority);
    say('priority', 'Funding order', [
      ...envs.map((e, i) => teamClaim(`${i + 1}. ${e.category}${e.hardFloor ? ' (your reserve — hard floor)' : ''}: ${money(e.allocated)} of ${money(e.target)}${e.allocated < e.target ? ' — partial' : ''}.`, 'inference', 'high')),
      teamClaim('Order follows the priority framework: your reserve and win-critical defense before mission expansion; scarce cash is never counted twice.', 'caveat')
    ]);
    return { title: 'Which objective gets the money first', sections, buttons, actorId: null };
  }
  if (/\b(biggest|main|largest) (coordination )?(problem|issue|risk|weakness)\b|\bcoordination problem\b/.test(q)) {
    const blocked = c.taskGraph.filter(t => t.status === 'blocked').sort((a, b) => a.priority - b.priority)[0];
    const conflict = ev.state.conflicts.find(x => x.severity === 'high' || x.severity === 'critical') || ev.state.conflicts[0];
    say('problem', null, [
      blocked ? teamClaim(`Biggest problem: “${blocked.label}” (${teamName(world, blocked.assignedActorIds[0] || '')}) is blocked — ${blocked.blockers[0] || 'no reason recorded'}.`, 'inference', 'high')
        : conflict ? teamClaim(`Biggest problem: ${conflict.reason}`, 'inference', 'high')
        : teamClaim(`No blocking coordination problem: ${ev.health.reason}`, 'inference', 'high'),
      ...(blocked && conflict ? [teamClaim(`Also: ${conflict.reason}`, 'inference', 'moderate')] : [])
    ]);
    return { title: 'Biggest coordination problem', sections, buttons, actorId: null };
  }
  if (/\b(postpone|delay|delayed|postponed|pause|paused|put off|stop(ped)? (working on|caring))\b/.test(q)) {
    const askedRegion = u.entities.find(e => e.kind === 'region')?.id;
    const regionObj = askedRegion ? c.objectives.find(o => o.regionId === askedRegion && o.status === 'paused') : null;
    if (regionObj) {
      const conflictFor = ev.state.conflicts.find(x => x.parties.includes(regionObj.description));
      say('why', null, [teamClaim(`${regionObj.description} is paused: ${regionObj.pausedReason || 'no reason recorded'}.`, 'fact', 'confirmed'), conflictFor ? teamClaim(conflictFor.reason, 'inference', 'high') : '']);
      return { title: `Why ${askedRegion} is paused`, sections, buttons, actorId: null };
    }
    const conflict = ev.state.conflicts.find(x => x.type === 'objective_vs_objective') || ev.state.conflicts[0];
    const paused = c.objectives.filter(o => o.status === 'paused');
    say('why', null, conflict ? [teamClaim(conflict.reason, 'inference', 'high'), ...conflict.evidence.map(e => teamClaim(`Evidence: ${e}.`))] : paused.length ? paused.map(o => `${o.description} is paused: ${o.pausedReason}.`) : ['Nothing in the current plan is postponed.']);
    return { title: 'Why the team postponed it', sections, buttons, actorId: null };
  }
  if (/\b(block|blocking|blocked|waiting for|holding (us|it) up|stuck)\b/.test(q)) {
    const region = u.entities.find(e => e.kind === 'region')?.id;
    const obj = c.objectives.find(o => region && o.regionId === region) || c.objectives.find(o => o.status === 'blocked' || o.status === 'paused') || c.objectives.find(o => o.id === c.primaryObjectiveId) || c.objectives[0];
    const chain = obj ? blockedChain(obj.id) : [];
    say('blockers', 'What is blocking the plan', chain.length > 1 ? [`${chain.join(' ← blocked by ')}.`] : [`Nothing is blocking “${obj?.description || c.mission.label}” right now.`]);
    return { title: 'Blockers', sections, buttons, actorId: null };
  }
  if (/\b(allocated|allocation|where is our money|wasting money|budget|envelope|reserved|set aside)\b/.test(q)) {
    say('money', 'Where the team’s money is planned', [
      teamClaim(`Team free cash: ${money(ev.resources.freeCash)}; protected in Cash Vaults: ${money(ev.resources.protectedCash)}; Treasury reserve: ${money(ev.resources.treasuryReserve)}.`, 'fact', 'confirmed', ['team.freeCash']),
      ...ev.resources.envelopes.map(e => teamClaim(`${e.category}: ${money(e.allocated)} of ${money(e.target)} planned${e.hardFloor ? ' (hard floor)' : ''}.`, 'inference', 'high')),
      ...(ev.resources.shortfall ? [teamClaim(`The plan is short by ${money(ev.resources.shortfall)}.`, 'inference', 'high')] : []),
      teamClaim('Allocations are planning intentions; no money moves until a canonical action runs.', 'caveat')
    ]);
    return { title: 'Team money', sections, buttons, actorId: null };
  }
  if (/\bwho should (handle|take|defend|hold|cover)\b/.test(q)) {
    const region = u.entities.find(e => e.kind === 'region')?.id;
    const cands = view.inputs.actors.map(a => {
      let s = 0; const why: string[] = [];
      if (region && a.location === region) { s += 3; why.push('already there'); }
      if (!a.inRecovery) { s += 2; } else why.push('in recovery');
      if (a.money - a.protectedCash > 2000) { s += 1; why.push(`${money(a.money - a.protectedCash)} spendable`); }
      if (c.roles.find(r => r.actorId === a.id)?.primaryRole === 'earner') { s -= 1; why.push('currently the earner'); }
      return { a, s, why };
    }).sort((x, y) => y.s - x.s || x.a.id.localeCompare(y.a.id));
    say('who', null, cands.slice(0, 2).map((x, i) => teamClaim(`${i === 0 ? 'Best fit' : 'Alternative'}: ${x.a.isHuman ? 'you' : x.a.name}${x.why.length ? ` (${x.why.join(', ')})` : ''}.`, 'inference', 'moderate')));
    return { title: `Who should handle ${region || 'it'}`, sections, buttons, actorId: cands[0]?.a.isHuman ? null : cands[0]?.a.id || null };
  }
  if (mate && /\b(role|roles|switch(ed)?)\b/.test(q)) {
    const r = c.roles.find(x => x.actorId === mate.id);
    const change = ev.state.revisions.slice().reverse().find(x => x.changes.some(ch => ch.startsWith(mate.name)));
    say('role', null, [r ? `${mate.name} is ${r.primaryRole} (${r.responsibility}): ${r.reason}` : `${mate.name} has no role yet.`, change ? `Last change (turn ${change.turn}): ${change.changes.find(ch => ch.startsWith(mate.name))} — ${change.trigger}.` : '']);
    return { title: `${mate.name}'s role`, sections, buttons, actorId: mate.id };
  }
  if (mate) {
    const tasks = c.taskGraph.filter(t => t.assignedActorIds.includes(mate.id) && !['completed', 'cancelled', 'superseded'].includes(t.status));
    const r = c.roles.find(x => x.actorId === mate.id);
    const actor = view.inputs.actors.find(a => a.id === mate.id);
    const lines: Array<string | GIClaim> = [r ? `${mate.name}'s role: ${r.primaryRole} — ${r.responsibility}.` : ''];
    const live = teamOsActiveTaskForActor(c, mate.id);
    if (live) {
      const why = r?.reason && /contingency/i.test(r.reason) ? ` (${r.reason})` : '';
      lines.push(teamClaim(`Current Team Strategy task for Strategic Command: ${live.label} — ${live.status}${why}.`, 'fact', 'confirmed'));
    }
    tasks.filter(t => t !== live).slice(0, 3).forEach(t => lines.push(`${t.label}: ${t.status}${t.blockers.length ? ` (${t.blockers[0]})` : ''}.`));
    if (live?.blockers.length) lines.push(teamClaim(`Blocked because: ${live.blockers[0]}`, 'fact', 'confirmed'));
    ev.fundingIntents.filter(f => f.actorId === mate.id).slice(0, 1).forEach(f => lines.push(teamClaim(`${mate.name} can safely fund ${money(f.actorSafe)} of the ${money(f.required)} for “${f.purpose}”; the team is ${money(f.gap)} short of the safe actor-funded amount, so the fallback is ${f.treasuryCanCover ? 'Treasury assistance (the Treasury decides)' : 'waiting for income — the Treasury cannot cover it yet'}.`, 'inference', 'high')));
    if (!tasks.length) lines.push(`${mate.name} has no active task in the team plan.`);
    if (actor?.inRecovery) lines.push(`${mate.name} is in economic recovery, so it saves rather than spends.`);
    if (/\b(spend|spending|money|not doing|isn't doing|anything|follow|following)\b/.test(q)) {
      if (view.inputs.governorEnabled) lines.push('The Economy Governor is on: it blocks spending that would break an AI teammate’s reserve.');
      const spendTask = tasks.find(t => t.resourceRequirement > 0);
      if (spendTask && view.inputs.governorCheck) {
        const g = explainGovernorWithMission(spendTask, view.inputs.governorCheck(mate.id, 'region_deposit', spendTask.resourceRequirement), view.inputs, ev.resources);
        lines.push(teamClaim(`Governor on “${g.purpose}” (${money(g.requested)}): ${g.ruling.replace(/_/g, ' ')} — ${g.governorReason}${g.alternatives.length ? ` Options: ${g.alternatives.join('; ')}.` : ''}`, 'fact', 'confirmed'));
      }
      if (c.constraints.spendLockedActorIds.includes(mate.id)) lines.push(`You asked to hold back ${mate.name}'s discretionary spending.`);
      if (view.inputs.pendingApprovals) lines.push(`${view.inputs.pendingApprovals} AI action approval(s) are waiting for you.`);
    }
    say('mate', null, lines);
    return { title: `${mate.name} — team plan`, sections, buttons, actorId: mate.id };
  }
  if (/\b(overseer)\b/.test(q)) {
    const rev = ev.state.revisions.slice().reverse().find(x => /overseer/i.test(x.trigger));
    say('overseer', null, [`The Overseer's strategy mode is ${view.inputs.overseer.mode || 'not set'}${view.inputs.overseer.safeMode ? ', with Safe Mode active' : ''}.`, rev ? `Team OS replanned on turn ${rev.turn} after: ${rev.trigger}.` : 'No Overseer shift has triggered a team replan.', teamClaim('The Overseer checks whether the strategy is still appropriate; it does not execute actions.', 'caveat')]);
    return { title: 'Overseer', sections, buttons, actorId: null };
  }
  if (/\b(fallback|if .* fails|contingenc|plan b|becomes? (critical|dangerous)|gets? dangerous|under (attack|pressure))\b/.test(q)) {
    say('fallback', 'Contingencies', c.contingencies.map(x => `${x.label} — ${x.authority.replace(/_/g, ' ')}, ${x.status}.`));
    return { title: 'Fallbacks', sections, buttons, actorId: null };
  }
  if (/\b(what should we change|should we change|improve)\b/.test(q)) {
    const weakest = (Object.entries(ev.readiness) as Array<[string, any]>).filter(([k, v]) => typeof v === 'number' && k !== 'overall').sort((a, b) => a[1] - b[1])[0];
    const partName: Record<string, string> = { resources: 'funding', positioning: 'positioning', actors: 'actor readiness', tasks: 'task readiness', threatExposure: 'exposure to rival pressure', viability: 'plan viability' };
    say('change', null, [...ev.state.proposals.filter(p => p.status === 'open').map(p => teamClaim(`Proposal: ${p.reason}`, 'recommendation', 'moderate')), weakest ? teamClaim(`The weakest part of the plan is ${partName[weakest[0]] || weakest[0]} (${Math.round(weakest[1] * 100)}%).`, 'inference', 'high') : '', ...ev.state.conflicts.slice(0, 2).map(x => teamClaim(x.reason, 'inference', 'moderate'))]);
    return { title: 'What to change', sections, buttons, actorId: null };
  }
  // Default: "What is our team actually trying to do?" / "Are we on track?"
  say('mission', null, [
    `Mission: ${c.mission.label} (${c.source === 'player_command' ? 'your strategy' : `from ${c.mission.source.replace(/_/g, ' ')}`}).`,
    ...c.roles.map(r => `${teamName(world, r.actorId)}: ${r.primaryRole} — ${r.responsibility}.`),
    ...c.objectives.filter(o => o.status !== 'completed').slice(0, 3).map(o => `${o.status === 'paused' ? 'Paused' : 'Objective'}: ${o.description}${o.status === 'paused' && o.pausedReason ? ` (${o.pausedReason})` : ''}.`)
  ]);
  const healthText: Record<TeamPlanHealth, string> = { on_track: 'On track', at_risk: 'At risk', blocked: 'Blocked', recovering: 'Recovering', needs_decision: 'Needs your decision', obsolete: 'Obsolete', completed: 'Completed' };
  say('health', 'Plan status', [
    teamClaim(`${healthText[ev.health.health]}: ${ev.health.reason}`, 'inference', 'high'),
    teamClaim(`Readiness ${Math.round(ev.readiness.overall * 100)}% (resources ${Math.round(ev.readiness.resources * 100)}%, positioning ${Math.round(ev.readiness.positioning * 100)}%, actors ${Math.round(ev.readiness.actors * 100)}%). Plan confidence: ${ev.confidence.label} — ${ev.confidence.reasons[0]}.`, 'inference', 'high', ['team.readiness'])
  ]);
  ev.state.proposals.filter(p => p.status === 'open').slice(0, 1).forEach(p => {
    say('proposal', `${teamName(world, p.proposerActorId)} proposes`, [teamClaim(p.reason, 'recommendation', 'moderate'), ...p.proposedChanges.map(x => teamClaim(`• ${x}`, 'recommendation', 'moderate'))]);
    buttons.push({ id: `team_accept_${p.id}`, label: 'Accept', kind: 'team_proposal_accept', candidateId: p.id, tone: 'primary' }, { id: `team_reject_${p.id}`, label: 'Reject', kind: 'team_proposal_reject', candidateId: p.id, tone: 'secondary' }, { id: `team_why_${p.id}`, label: 'Why?', kind: 'ask', query: 'What should we change?', tone: 'secondary' });
  });
  return { title: 'Team plan', sections, buttons, actorId: null };
}

export interface GIComposed {
  title: string;
  sections: GIAnswerSection[];
  buttons: GameIntelligenceButton[];
  followUps: string[];
  shape: GIAnswerShape;
  contextUpdates: Partial<GIConversationContext>;
  kind: GameIntelligenceAnswerKind;
  grounded: boolean;
}

export function composeGIAnswer(u: GIQueryUnderstanding, plan: GIQueryPlan, exec: GIExecution, world: GIWorld, convo: GIConversationContext = createGIConversationContext()): GIComposed {
  const sections: GIAnswerSection[] = [];
  const buttons: GameIntelligenceButton[] = [];
  const section = (id: string, heading: string | null, claims: GIClaim[]) => { const kept = claims.filter(Boolean); if (kept.length) sections.push({ id, heading, claims: kept }); };
  const ctx: Partial<GIConversationContext> = {};
  const P = world.player;
  const control = world.control;
  const set = world.actionSet;
  let title = plan.goal;
  let shape: GIAnswerShape = u.outputType;
  let kind: GameIntelligenceAnswerKind = 'ask_engine';

  // --- Clarification: ask, never guess.
  if (u.needs.clarification) {
    const opts = (u.ambiguous[0]?.options || []).slice(0, 4);
    const fallbackOpts = opts.length ? opts : world.projects.filter(p => p.remaining > 0).slice(0, 3).map(p => ({ kind: 'project' as const, id: p.id, label: p.title, confidence: 0.5, source: 'default' as const }));
    const what = (u.ambiguous[0]?.kind || 'project') === 'project' ? 'project' : u.ambiguous[0]?.kind || 'one';
    title = `Which ${what} do you mean?`;
    section('clarify', null, [claim(fallbackOpts.length ? `I found more than one ${what} that fits. Pick one:` : "I couldn't tell what that refers to. Name it and I'll check.", 'caveat', 'confirmed', [])]);
    fallbackOpts.forEach(o => buttons.push({ id: `clarify_${o.id}`, label: o.label, kind: 'ask', query: rewriteGIQueryWithEntity(u.originalQuery, o), tone: 'secondary' }));
    ctx.pendingClarification = { originalQuery: u.originalQuery, options: fallbackOpts };
    return { title, sections, buttons, followUps: [], shape: 'clarification', contextUpdates: ctx, kind: 'insufficient', grounded: false };
  }

  switch (u.primary) {
    case 'control_explain': {
      kind = 'control';
      const modeWord = (['manual', 'advisor', 'assistant', 'rescue', 'autonomous'] as PlayerControlMode[]).find(m => new RegExp(`\\b${m}\\b`).test(u.normalizedQuery)) || null;
      const meta = modeWord ? PLAYER_CONTROL_MODE_META[modeWord] : null;
      title = meta ? `${meta.label} mode` : 'How AI control works';
      const claims: GIClaim[] = [];
      if (meta) {
        claims.push(claim(meta.summary, 'fact', 'confirmed', ['control.mode']));
        claims.push(claim(`Who acts: ${meta.whoActs}`, 'fact', 'confirmed', []));
        if (modeWord === 'autonomous' || modeWord === 'rescue') {
          claims.push(claim('The risk is that Co-Pilot spends and moves for you. It stays inside your spending caps, cash reserve, Guardian protections and permissions, and Take Control stops it instantly.', 'fact', 'confirmed', []));
        }
      }
      claims.push(claim(`Right now: ${control.headline.toLowerCase()} — mode ${control.modeLabel}.`, 'fact', 'confirmed', ['control.mode', 'control.phase']));
      claims.push(claim('Asking about a mode never changes it. Say "switch to …" and confirm to change modes.', 'caveat', 'confirmed', []));
      section('control', null, claims);
      break;
    }
    case 'player_status': {
      kind = 'next_step';
      shape = 'fact';
      title = 'Your status';
      const q = u.normalizedQuery;
      const claims: GIClaim[] = [];
      if (/\b(ap|action points?|actions? (left|remaining))\b/.test(q)) {
        claims.push(P.apRemaining === null ? claim('Action limits are off, so Action Points are unlimited.', 'fact', 'confirmed', []) : claim(`You have ${P.apRemaining} Action Point(s) left this turn.`, 'fact', 'confirmed', ['player.ap']));
      }
      if (/\b(money|cash|how much)\b/.test(q) || !claims.length) {
        claims.push(claim(`You have ${money(P.money)}${world.reserveFloor !== null ? `, of which ${money(spendableCash(world))} is above your reserve` : ''}.`, 'fact', 'confirmed', ['player.cash', 'player.spendable'].filter(id => exec.graph.facts[id])));
      }
      if (/\b(where|location)\b/.test(q)) claims.push(claim(`You are in ${P.locationName}.`, 'fact', 'confirmed', ['player.location']));
      section('answer', null, claims);
      break;
    }
    case 'objective_status': {
      kind = 'next_step';
      title = 'Your goal';
      const claims: GIClaim[] = [];
      if (world.objective) claims.push(claim(`Current goal: ${world.objective.title} (${world.objective.progress.completed}/${world.objective.progress.total} requirements met).`, 'fact', 'confirmed', ['objective.title', 'objective.progress']));
      (world.win?.lines || []).forEach(l => claims.push(claim(l, 'fact', 'confirmed', ['win.player', 'win.rival'])));
      section('answer', null, claims);
      if (set?.recommended) buttons.push(...candidateButtonsFor(set.recommended, control));
      break;
    }
    case 'region_info': {
      kind = 'next_step';
      const regionRefId = u.entities.find(e => e.kind === 'region')?.id || P.location;
      const r = world.regions[regionRefId];
      const territory = !r ? getGITerritory(regionRefId) : null;
      if (territory) {
        title = territory.name;
        const tf = (id: string) => [id].filter(x => exec.graph.facts[x]);
        const claims: GIClaim[] = [
          claim(`${territory.name} is an external territory. Resources: ${(territory.resources || []).join(', ') || 'none listed'}.`, 'fact', 'confirmed', tf(`territory.${regionRefId}.resources`)),
          ...(typeof territory.travelCost === 'number' ? [claim(`Travelling there costs ${money(territory.travelCost)}.`, 'fact', 'confirmed', tf(`territory.${regionRefId}.travel`))] : []),
          ...(territory.unlockConditions && (territory.unlockConditions.minLevel || territory.unlockConditions.minCash)
            ? [claim(`To unlock it you need level ${territory.unlockConditions.minLevel || 0}${territory.unlockConditions.minCash ? ` and ${money(territory.unlockConditions.minCash)} in cash` : ''}.`, 'fact', 'confirmed', tf(`territory.${regionRefId}.minCash`), { derived: [territory.unlockConditions.minLevel || 0] })]
            : [])
        ];
        section('answer', null, claims);
        buttons.push({ id: 'open_map', label: 'Open Map', kind: 'open', nav: navAction('map', 'Open Map'), tone: 'secondary' });
        ctx.last = { region: { kind: 'region', id: regionRefId, label: territory.name, confidence: 1, source: 'context' } };
        ctx.activeTopic = ctx.last.region!;
      } else if (r) {
        title = r.name;
        const claims: GIClaim[] = [];
        if (/\bresources?\b/.test(u.normalizedQuery) || !/\b(control|own|deposit|travel)\b/.test(u.normalizedQuery)) claims.push(claim(`Resources in ${r.name}: ${r.resources.join(', ') || 'none listed'}.`, 'fact', 'confirmed', [`region.${r.code}.resources`]));
        claims.push(claim(r.controllerId ? `${r.name} is controlled by ${r.controllerLabel}.` : `${r.name} is not controlled by anyone yet.`, 'fact', 'confirmed', [`region.${r.code}.controller`]));
        if (r.controlledByPlayer && r.rivalCostToControl !== null) claims.push(claim(`Your rival would need ${money(r.rivalCostToControl)} to take it.`, 'fact', 'confirmed', [`region.${r.code}.rivalCost`]));
        if (!r.controlledByPlayer && r.playerCostToControl !== null) claims.push(claim(`You would need ${money(r.playerCostToControl)} to take control.`, 'fact', 'confirmed', [`region.${r.code}.playerCost`]));
        if (!r.isHere && r.travelCost !== null) claims.push(claim(`Travelling there costs ${money(r.travelCost)}.`, 'fact', 'confirmed', [`region.${r.code}.travel`]));
        section('answer', null, claims);
        if (u.needs.explanation) {
          const why: GIClaim[] = [];
          if (world.win?.regionsTarget) why.push(claim(`Your win condition counts regions: you hold ${world.win.playerRegions} of the ${world.win.regionsTarget} you need, so ${r.controlledByPlayer ? 'keeping' : 'taking'} ${r.name} matters directly.`, 'inference', 'high', ['win.playerRegions', 'win.regionsTarget'].filter(id => exec.graph.facts[id]), { derived: [world.win.playerRegions, world.win.regionsTarget] }));
          if (r.controlledByPlayer && r.rivalCostToControl !== null) {
            const risk = v111WorldRegionRisk(world, r.code);
            if (risk.when !== 'none') why.push(claim(`${v111RegionRiskText(risk, r.name)}.`, 'inference', 'high', [`region.${r.code}.rivalCost`], { derived: v111RegionRiskNumbers(risk) }));
          }
          if (r.isHere) why.push(claim(`You are in ${r.name} now, so you can deposit or run its challenges without travelling.`, 'fact', 'confirmed', ['player.location'].filter(id => exec.graph.facts[id])));
          const held = r.resources.filter(res => (P.inventory[res] || 0) > 0);
          if (held.length) why.push(claim(`You hold resources from here: ${held.join(', ')}.`, 'fact', 'confirmed', []));
          if (!why.length) why.push(claim(`The game shows nothing that makes ${r.name} unusually important for your position right now.`, 'inference', 'moderate', []));
          section('why', 'Why it matters', why);
        }
        buttons.push({ id: 'open_map', label: 'Open Map', kind: 'open', nav: navAction('map', 'Open Map'), tone: 'secondary' });
        ctx.last = { region: { kind: 'region', id: r.code, label: r.name, confidence: 1, source: 'context' } };
        ctx.activeTopic = ctx.last.region!;
      }
      break;
    }
    case 'market_info': {
      kind = 'next_step';
      const rows: any[] = giResult(exec, 'market_state')?.data || [];
      title = rows.length === 1 ? rows[0].resource : 'Market';
      const claims: GIClaim[] = [];
      rows.forEach(r => {
        if (r.price !== null) claims.push(claim(`${r.resource} sells for ${money(r.price)} each${r.held ? `; you hold ${r.held} (${money(r.value)})` : ''}.`, 'fact', 'confirmed', [`market.${r.resource}.price`, `inv.${r.resource}`]));
        else claims.push(claim(`There is no live market price for ${r.resource} right now.`, 'fact', 'confirmed', []));
        if (r.regionsWith.length) claims.push(claim(`${r.resource} comes from ${r.regionsWith.map((c: string) => REGIONS[c]?.name || c).join(', ')}.`, 'fact', 'confirmed', [`market.${r.resource}.regions`]));
      });
      section('answer', null, claims);
      buttons.push({ id: 'open_market', label: 'Open Market', kind: 'open', nav: navAction('resource_market', 'Open Resource Market'), tone: 'secondary' });
      const res = u.entities.find(e => e.kind === 'resource');
      if (res) { ctx.last = { resource: res }; ctx.activeTopic = res; }
      break;
    }
    case 'project_info':
    case 'contract_info':
    case 'action_validation': {
      kind = 'why';
      const projects: GIProjectView[] = giResult(exec, 'project_state')?.data || [];
      const contracts: GIContractView[] = giResult(exec, 'contract_state')?.data || [];
      if (projects[0]) {
        const p = projects[0];
        title = p.title;
        const claims: GIClaim[] = [];
        const done = p.status === 'active' || p.remaining <= 0;
        claims.push(claim(done ? `${p.title} is fully funded and ${p.status.replace(/_/g, ' ')}.` : `${p.title} has ${money(p.invested)} of ${money(p.totalCost)} funded — ${money(p.remaining)} still needed.`, 'fact', 'confirmed', [`project.${p.id}.invested`, `project.${p.id}.cost`, `project.${p.id}.remaining`]));
        if (!done) {
          const step = Math.min(p.fundingIncrement, p.remaining);
          const stepOk = P.money >= step;
          claims.push(claim(stepOk
            ? `You can fund it now: the smallest step is ${money(step)} and you have ${money(P.money)}.`
            : `You're blocked by cash: the smallest funding step is ${money(step)} and you have ${money(P.money)} (${money(step - P.money)} short).`,
          'fact', 'confirmed', [`project.${p.id}.step`, 'player.cash'], { derived: stepOk ? [] : [step - P.money] }));
          if (!stepOk) ctx.lastDeficit = { amount: step - P.money, forLabel: `the first ${money(step)} funding step for ${p.title}`, forRef: { kind: 'project', id: p.id, label: p.title, confidence: 1, source: 'context' } };
          if (p.requiredDevTier !== null && p.regionDevTier !== null && p.regionDevTier < p.requiredDevTier) {
            claims.push(claim(`The project lists development tier ${p.requiredDevTier}; ${p.regionId} is at tier ${p.regionDevTier}. The funding screen does not currently enforce this.`, 'caveat', 'confirmed', [`project.${p.id}.tier`, `project.${p.id}.regionTier`]));
          }
        }
        if (p.maintenancePerTurn) claims.push(claim(`Once active it lists ${money(p.maintenancePerTurn)} of maintenance per turn.`, 'fact', 'confirmed', [`project.${p.id}.maint`]));
        section('answer', null, claims);
        buttons.push({ id: 'open_infra', label: 'Open Infrastructure', kind: 'open', nav: navAction('infrastructure', 'Open Infrastructure'), tone: 'secondary' });
        if (!done && P.money < Math.min(p.fundingIncrement, p.remaining)) buttons.push({ id: 'raise', label: `Ways to raise ${money(Math.min(p.fundingIncrement, p.remaining) - P.money)}`, kind: 'ask', query: "What's the fastest way to get the money?", tone: 'secondary' });
        const ref: GIEntityRef = { kind: 'project', id: p.id, label: p.title, confidence: 1, source: 'context' };
        ctx.last = { project: ref };
        ctx.activeTopic = ref;
      } else if (contracts[0]) {
        const c = contracts[0];
        title = c.title;
        const claims: GIClaim[] = [];
        claims.push(claim(`${c.title} is ${c.status}.`, 'fact', 'confirmed', [`contract.${c.id}.status`]));
        if (c.blocker) claims.push(claim(`Blocked: ${c.blocker}.`, 'fact', 'confirmed', [`contract.${c.id}.blocker`]));
        else claims.push(claim('You meet its listed requirements.', 'fact', 'confirmed', [`contract.${c.id}.status`]));
        if (c.rewardMoney) claims.push(claim(`Cash reward: ${money(c.rewardMoney)}.`, 'fact', 'confirmed', [`contract.${c.id}.reward`]));
        if (c.requiredMoney && P.money < c.requiredMoney) ctx.lastDeficit = { amount: c.requiredMoney - P.money, forLabel: c.title, forRef: { kind: 'contract', id: c.id, label: c.title, confidence: 1, source: 'context' } };
        section('answer', null, claims);
        buttons.push({ id: 'open_contracts', label: 'Open Contracts', kind: 'open', nav: navAction('contracts', 'Open Contracts'), tone: 'secondary' });
        const ref: GIEntityRef = { kind: 'contract', id: c.id, label: c.title, confidence: 1, source: 'context' };
        ctx.last = { contract: ref };
        ctx.activeTopic = ref;
      } else {
        section('answer', null, [claim('The game has no project or contract matching that.', 'caveat', 'confirmed', [])]);
      }
      break;
    }
    case 'affordability': {
      kind = 'why';
      const aff = giResult(exec, 'affordability')?.data;
      if (!aff) { section('answer', null, [claim('The game does not have a cost for that yet — name the project or action.', 'caveat', 'confirmed', [])]); break; }
      title = `Can you afford ${aff.target.label}?`;
      const claims: GIClaim[] = [];
      const t = aff.target;
      if (t.kind === 'project' && t.stepCost) {
        claims.push(claim(aff.affordableNow
          ? `Yes — you can cover the full remaining ${money(t.cost)}.`
          : `Not in full: ${t.label} still needs ${money(t.cost)} and you have ${money(P.money)}. You ${aff.stepAffordable ? 'can' : "can't"} fund the smallest step of ${money(t.stepCost)}.`,
        'fact', 'confirmed', ['afford.cost', 'player.cash', 'afford.step']));
      } else {
        claims.push(claim(aff.affordableNow ? `Yes — it costs ${money(t.cost)} and you have ${money(P.money)}.` : `You can't fund this yet: it costs ${money(t.cost)} and you have ${money(P.money)}, so you're ${money(aff.deficit)} short.`, 'fact', 'confirmed', ['afford.cost', 'player.cash', 'afford.deficit']));
      }
      if (world.reserveFloor !== null) {
        claims.push(claim(aff.affordableKeepingReserve
          ? `It also keeps you above your ${money(world.reserveFloor)} reserve.`
          : `Paying it would cut into your ${money(world.reserveFloor)} reserve (you have ${money(aff.spendable)} spendable above it).`,
        'fact', 'confirmed', ['player.reserve', 'player.spendable']));
      }
      section('answer', null, claims);
      if (!aff.affordableNow && aff.deficit > 0) ctx.lastDeficit = { amount: t.kind === 'project' && t.stepCost && !aff.stepAffordable ? t.stepCost - P.money : aff.deficit, forLabel: t.label, forRef: u.entities.find(e => e.kind === 'project') || null };
      if (u.supporting.includes('objective_status') || u.constraints.protectPlan) {
        const impact: GIClaim[] = [];
        if (world.objective) impact.push(claim(`Your current goal is ${world.objective.title}.`, 'fact', 'confirmed', ['objective.title']));
        const rec = set?.recommended;
        if (rec && rec.execution?.kind === 'copilot_candidate') {
          impact.push(claim(`The strongest move for that goal right now is ${rec.label}${rec.costEstimate ? ` (${money(rec.costEstimate)})` : ''}; spending on ${t.label} competes with it for cash.`, 'inference', 'high', [`rank.${rec.id}`], { derived: rec.costEstimate ? [rec.costEstimate] : [] }));
        }
        const conflicts = detectGIConflicts(world, exec);
        if (world.reserveFloor !== null && !aff.affordableKeepingReserve) impact.push(claim(`It would weaken your plan by leaving less than your reserve for other moves.`, 'inference', 'high', ['player.reserve']));
        else if (aff.affordableKeepingReserve) impact.push(claim('It does not break your reserve, so your plan keeps its safety buffer.', 'inference', 'high', ['player.reserve'].filter(id => exec.graph.facts[id])));
        conflicts.forEach(c => impact.push(claim(`${c.description} ${c.tradeoff}`, 'inference', 'moderate', [])));
        section('impact', 'Effect on your plan', impact);
        if (rec) buttons.push(...candidateButtonsFor(rec, control).slice(0, 1));
      }
      const pref = u.entities.find(e => e.kind === 'project');
      if (pref) { buttons.push({ id: 'open_infra', label: 'Open Infrastructure', kind: 'open', nav: navAction('infrastructure', 'Open Infrastructure'), tone: 'secondary' }); ctx.last = { project: pref }; ctx.activeTopic = pref; }
      buttons.push({ id: 'sim_wait', label: 'What if I wait?', kind: 'ask', query: 'What if I wait one turn?', tone: 'secondary' });
      break;
    }
    case 'economy_diagnosis':
    case 'strategic_diagnosis': {
      kind = 'next_step';
      shape = 'diagnosis';
      const economic = u.primary === 'economy_diagnosis';
      // GI 2.1: a bare situation statement ("only 600 bucks, riley has nearly got nsw") gets a short,
      // evidence-checked summary plus a one-tap "What should I do?", instead of "I don't understand".
      if (u.frame?.implicit && (u.frame.problems.length || u.frame.threats.length)) {
        const sit = composeGISituation(u, world, exec);
        title = 'Where you stand';
        if (sit) sections.push(sit);
        buttons.push({ id: 'ask_what_now', label: 'What should I do?', kind: 'ask', query: `${u.effectiveQuery || u.originalQuery} — what should I do?`, tone: 'primary' });
        break;
      }
      const causes = diagnoseGIPosition(world, exec, economic);
      title = economic ? 'Why your cash is tight' : 'Your biggest problems';
      if (!causes.length) {
        section('primary', null, [claim(economic ? 'The game shows no current cash problem: you are above your reserve and nothing is flagged.' : "The game doesn't show a clear problem right now — nothing is flagged and you aren't behind on your win condition.", 'inference', 'high', ['player.cash'])]);
      } else {
        section('primary', 'Main problem', [causes[0].claim]);
        section('supporting', causes.length > 1 ? 'Also contributing' : null, causes.slice(1, 4).map(c => ({ ...c.claim, kind: c.claim.kind === 'fact' ? 'fact' : 'inference' } as GIClaim)));
      }
      const seq = giResult(exec, 'plan_sequence')?.data;
      const rec = set?.recommended;
      // Link the response to the main cause when the cause has a concrete, rule-checked remedy.
      const causeOption = (() => {
        const top = causes[0];
        if (!top || !['threatened_region', 'behind_regions', 'behind_metric'].includes(top.id)) return null;
        const t = giResult(exec, 'threat_scan')?.data?.threatened?.[0];
        if (t?.risk.when === 'next_turn') return buildGIOption('deposit', 'defend', world, [{ kind: 'region', id: t.region.code, label: t.region.name, confidence: 1, source: 'context' }]);
        if (top.id === 'behind_regions') {
          const cheapest = Object.values(world.regions)
            .filter(r => !r.controlledByPlayer && r.playerCostToControl !== null && r.playerCostToControl > 0)
            .sort((a, b) => (a.playerCostToControl! + (a.isHere ? 0 : (a.travelCost || 0))) - (b.playerCostToControl! + (b.isHere ? 0 : (b.travelCost || 0))) || a.code.localeCompare(b.code))[0];
          if (cheapest) return buildGIOption('deposit', 'take', world, [{ kind: 'region', id: cheapest.code, label: cheapest.name, confidence: 1, source: 'context' }]);
        }
        return null;
      })();
      if (causeOption) {
        section('remedy', 'Address the main problem', [claim(causeOption.legal
          ? `${causeOption.label} — it answers the main problem directly.`
          : `${causeOption.label} would answer it, but it is blocked: ${causeOption.blockReason}${causeOption.prerequisite ? ` First: ${causeOption.prerequisite}.` : ''}`,
        'recommendation', causeOption.legal ? 'high' : 'confirmed', [], { optionLegal: causeOption.legal, derived: giNumbersIn(`${causeOption.label} ${causeOption.blockReason || ''} ${causeOption.prerequisite || ''}`).map(n => n.value) })]);
        buttons.push(...optionButtons(causeOption, world));
      }
      if (seq?.steps?.length) {
        section('recovery', causeOption ? 'Then, from your ranked actions' : 'Best response', seq.steps.map((c: ContextualActionCandidate, i: number) => claim(`${['Now', 'Next', 'Then', 'After that'][i] || 'Then'}: ${c.label}${c.costEstimate ? ` (${money(c.costEstimate)})` : ''} — ${c.reasons[0] || 'legal and ranked highly'}.`, 'recommendation', 'high', [`plan.${i}`], { optionLegal: true, derived: c.costEstimate ? [c.costEstimate] : [] })));
        buttons.push(...candidateButtonsFor(seq.steps[0], control));
      } else if (rec) {
        section('recovery', 'Best response', [claim(`${rec.label} — ${rec.reasons[0] || 'highest-ranked legal action'}.`, 'recommendation', 'high', [`rank.${rec.id}`].filter(id => exec.graph.facts[id]), { optionLegal: rec.legal })]);
        buttons.push(...candidateButtonsFor(rec, control));
      }
      const conflicts = detectGIConflicts(world, exec);
      if (conflicts.length) section('conflicts', 'Strategy conflict', conflicts.map(c => claim(`${c.description} ${c.tradeoff}`, 'inference', 'moderate', [])));
      if (!economic) buttons.push({ id: 'recover', label: 'Recovery plan', kind: 'ask', query: 'Build me a recovery plan for the next two turns', tone: 'secondary' });
      if (world.control.owner !== 'ai_only' && !world.control.copilotHoldsControl && world.isHumanTurn && causes[0]?.id === 'below_reserve') buttons.push({ id: 'recover_me', label: 'Let Co-Pilot Recover Me', kind: 'take_over_turn', tone: 'secondary' });
      break;
    }
    case 'comparison': {
      kind = 'alternatives';
      shape = 'comparison';
      const rows = compareGIOptions(world, u, exec);
      title = `${rows.map(r => r.option.label).join(' vs ')}`;
      const best = rows.find(r => r.legal) || null;
      const top: GIClaim[] = [];
      if (best) {
        top.push(claim(`${best.option.label} looks strongest right now${best.objectiveEffect ? ` — it ${best.objectiveEffect}` : ''}.`, 'recommendation', rows.filter(r => r.legal).length > 1 && Math.abs(rows[0].score - rows[1].score) < 5 ? 'moderate' : 'high', [`opt.${best.option.id}.legal`], { optionLegal: true, derived: giNumbersIn(best.objectiveEffect || '').map(n => n.value) }));
      } else {
        top.push(claim('None of these options can be done right now.', 'fact', 'confirmed', rows.map(r => `opt.${r.option.id}.legal`)));
      }
      const situation = u.frame && (u.frame.problems.length || u.frame.threats.length) ? composeGISituation(u, world, exec) : null;
      if (situation && u.style !== 'concise' && u.style !== 'direct') sections.push(situation);
      section('verdict', null, top);
      section('options', 'Options', rows.map(r => {
        const bits: string[] = [];
        if (!r.legal) bits.push(`blocked — ${r.blockReason}`);
        if (r.cost) bits.push(`costs ${money(r.cost)}`);
        if (r.ap) bits.push(`${r.ap} AP`);
        if (r.cashAfter !== null && r.legal) bits.push(`cash afterwards ${money(r.cashAfter)}`);
        if (r.objectiveEffect && r.legal) bits.push(r.objectiveEffect);
        if (r.risk && r.legal) bits.push(`risk: ${r.risk}`);
        if (r.option.prerequisite) bits.push(`first: ${r.option.prerequisite}`);
        return claim(`${r.option.label}: ${bits.join('; ') || 'no additional cost'}.`, r.legal && r.cashAfter !== null && r.option.kind !== 'wait' ? 'projection' : 'fact', r.certainty === 'moderate' ? 'moderate' : r.certainty, [`opt.${r.option.id}.legal`, `opt.${r.option.id}.cost`, `sim.${r.option.id}.cashAfter`].filter(id => exec.graph.facts[id]), { optionLegal: r.legal, derived: [...(r.cashAfter !== null ? [r.cashAfter] : []), ...giNumbersIn(r.objectiveEffect || '').map(n => n.value)] });
      }));
      // A suggested order when several legal options fit this turn's AP and cash.
      const legalRows = rows.filter(r => r.legal && r.option.kind !== 'wait' && r.option.kind !== 'region');
      if (best && legalRows.length >= 2 && P.apRemaining !== null) {
        const raisers = legalRows.filter(r => r.option.kind === 'sell' || r.option.kind === 'sell_all');
        const ordered = [...raisers.filter(r => r !== best), best, ...legalRows.filter(r => r !== best && !raisers.includes(r))];
        let ap = P.apRemaining;
        let cashLeft = P.money;
        const seqClaims: GIClaim[] = [];
        const later: string[] = [];
        ordered.forEach(r => {
          if (r.ap <= ap && r.cost <= cashLeft && seqClaims.length < 3) {
            ap -= r.ap;
            cashLeft -= r.cost;
            seqClaims.push(claim(`${seqClaims.length + 1}. ${r.option.label}`, 'recommendation', 'moderate', [`opt.${r.option.id}.legal`], { optionLegal: true, derived: [seqClaims.length + 1] }));
          } else later.push(r.option.label);
        });
        if (later.length) seqClaims.push(claim(`Re-evaluate ${later.join(' and ')} next turn.`, 'recommendation', 'moderate', [], { optionLegal: true }));
        if (seqClaims.length >= 2) section('sequence', 'Suggested sequence', seqClaims);
      }
      if (convo.lastDeficit) {
        const sims: Record<string, GISimulationOutcome | null> = giResult(exec, 'simulate_options')?.data || {};
        const cover: GIClaim[] = [];
        rows.forEach(r => {
          const sim = sims[r.option.id];
          if (sim?.ok && sim.cashDelta > 0) {
            const gap = convo.lastDeficit!.amount;
            cover.push(claim(sim.cashDelta >= gap
              ? `${r.option.label} raises about ${money(sim.cashDelta)}, enough to cover the ${money(gap)} you still need for ${convo.lastDeficit!.forLabel}.`
              : `${r.option.label} raises about ${money(sim.cashDelta)}, leaving ${money(gap - sim.cashDelta)} of the ${money(gap)} you need for ${convo.lastDeficit!.forLabel}.`,
            'projection', sim.certainty === 'deterministic' ? 'projected' : 'moderate', [`sim.${r.option.id}.cashDelta`], { derived: [gap, Math.max(0, gap - sim.cashDelta)] }));
          }
        });
        section('goal_fit', 'Against your goal', cover);
      }
      const second = rows.filter(r => r.legal)[1];
      if (best && second) {
        section('tradeoff', 'Main tradeoff', [claim(`Choosing ${best.option.label} over ${second.option.label}: ${best.risk ? `it ${best.risk}` : 'it keeps more of your position'}, while ${second.option.label} ${second.objectiveEffect || 'offers a different benefit'}.`, 'inference', 'moderate', [], { derived: [...giNumbersIn(best.option.label).map(n => n.value), ...giNumbersIn(second.objectiveEffect || '').map(n => n.value), ...giNumbersIn(second.option.label).map(n => n.value)] })]);
      }
      const conflicts = detectGIConflicts(world, exec, rows);
      if (conflicts.length) section('conflicts', 'Strategy conflict', conflicts.map(c => claim(`${c.description} ${c.tradeoff}`, 'inference', 'moderate', [])));
      if (u.constraints.policies?.length) section('limits', null, composeGILimitClaims(u, null));
      rows.slice(0, 3).forEach(r => buttons.push(...optionButtons(r.option, world)));
      ctx.lastComparison = rows.map(r => refFromOption(r.option)).filter(Boolean) as GIEntityRef[];
      if (best) { const ref = refFromOption(best.option); ctx.lastRecommendation = ref; ctx.activeTopic = ref; }
      break;
    }
    case 'simulation': {
      kind = 'why';
      shape = 'simulation';
      const sims: Record<string, GISimulationOutcome | null> = giResult(exec, 'simulate_options')?.data || {};
      const opt = u.options[0] || null;
      const waitMode = !opt || opt.kind === 'wait';
      if (waitMode) {
        const topic = u.entities.find(e => e.kind === 'project') || u.entities[0] || null;
        title = topic ? `Waiting on ${topic.label}` : 'If you do nothing';
        const claims: GIClaim[] = [claim(`Waiting keeps your ${money(P.money)} and your Action Points unspent.`, 'fact', 'confirmed', ['player.cash'])];
        const p = topic?.kind === 'project' ? world.projects.find(x => x.id === topic.id) : null;
        if (p) {
          claims.push(claim(`${p.title} would still need ${money(p.remaining)}; nothing about its cost changes by waiting.`, 'fact', 'confirmed', [`project.${p.id}.remaining`].filter(id => exec.graph.facts[id])));
          if (world.control.owner !== 'ai_only') claims.push(claim('Your cash next turn depends on income and events the game has not rolled yet, so it cannot be projected exactly.', 'caveat', 'confirmed', []));
        }
        const threat = world.actors.find(a => a.relation === 'rival');
        if (threat && Object.values(world.regions).some(r => r.controlledByPlayer)) claims.push(claim(`Your rival also gets a turn; any region you hold stays open to a deposit.`, 'inference', 'moderate', []));
        section('sim', null, claims);
        if (topic) { ctx.activeTopic = topic; }
      } else {
        const sim = sims[opt.id];
        title = `If you ${opt.label.charAt(0).toLowerCase()}${opt.label.slice(1)}`;
        if (!opt.legal) {
          section('sim', null, [claim(`That can't happen right now: ${opt.blockReason}.`, 'fact', 'confirmed', [`opt.${opt.id}.legal`])]);
          if (opt.prerequisite) section('path', 'First', [claim(opt.prerequisite, 'fact', 'confirmed', [])]);
        } else if (!sim || !sim.ok) {
          section('sim', null, [claim(sim?.error || 'The game could not simulate that action from the current state.', 'caveat', 'confirmed', [])]);
        } else {
          const cert: GICertainty = sim.certainty === 'deterministic' ? 'projected' : 'moderate';
          section('before', 'Before', [claim(`Cash ${money(sim.before.cash)}${sim.before.apRemaining !== null ? `, ${sim.before.apRemaining} AP` : ''}, in ${REGIONS[sim.before.location]?.name || sim.before.location}.`, 'fact', 'confirmed', [`sim.${opt.id}.cashBefore`])]);
          const afterClaims = [claim(`Cash ${money(sim.after.cash)}${sim.after.apRemaining !== null ? `, ${sim.after.apRemaining} AP` : ''}${sim.locationChange ? `, in ${REGIONS[sim.locationChange.to]?.name || sim.locationChange.to}` : ''}.`, 'projection', cert, [`sim.${opt.id}.cashAfter`, `sim.${opt.id}.ap`].filter(id => exec.graph.facts[id]))];
          Object.entries(sim.depositDelta).forEach(([code, d]) => afterClaims.push(claim(`Your deposit in ${REGIONS[code]?.name || code} rises by ${money(d)}.`, 'projection', cert, [`sim.${opt.id}.dep.${code}`])));
          Object.entries(sim.inventoryDelta).forEach(([res, d]) => afterClaims.push(claim(`${res}: ${d > 0 ? '+' : ''}${d}.`, 'projection', cert, [], { derived: [Math.abs(d)] })));
          section('after', 'After (simulated)', afterClaims);
          if (sim.branches?.length) section('branches', 'Possible outcomes', sim.branches.map((b, i) => claim(`${b.label}: cash ${b.cashDelta >= 0 ? '+' : '−'}${money(Math.abs(b.cashDelta))}.`, 'projection', 'moderate', [`sim.${opt.id}.branch${i}`])));
          const implications: GIClaim[] = [];
          if (world.reserveFloor !== null) implications.push(claim(sim.after.cash < world.reserveFloor ? `This would leave you below your ${money(world.reserveFloor)} reserve.` : `You would stay above your ${money(world.reserveFloor)} reserve.`, 'projection', cert, ['player.reserve']));
          if (sim.certainty === 'estimated') implications.push(claim('Prices used are the current market prices; the actual sale can differ if the market moves first.', 'caveat', 'confirmed', []));
          if (sim.certainty === 'uncertain') implications.push(claim('The result is random — the game only knows the possible outcomes, not which one you will get.', 'caveat', 'confirmed', []));
          section('implication', 'What it means', implications);
          buttons.push(...optionButtons(opt, world).filter(b => b.kind !== 'ask'));
          ctx.lastSimulation = refFromOption(opt);
        }
        ctx.activeTopic = refFromOption(opt);
      }
      break;
    }
    case 'sequence_plan':
    case 'action_recommendation': {
      kind = 'next_step';
      // GI 2.1: composed multi-action requests and conditional strategies are validated, never executed.
      if (u.composedSteps?.length) {
        const part = composeGIComposedSequence(u, world, exec);
        title = part.title || 'Your sequence';
        shape = 'plan';
        sections.push(...part.sections);
        buttons.push(...part.buttons);
        break;
      }
      const conditional = composeGIConditional(u, world);
      if (conditional) {
        title = conditional.title || 'Your conditional plan';
        shape = 'plan';
        sections.push(...conditional.sections);
        buttons.push(...conditional.buttons);
        break;
      }
      const gapTarget = (u.deficitReference && convo.lastDeficit) ? convo.lastDeficit : (u.constraints.targetAmount ? { amount: u.constraints.targetAmount, forLabel: u.constraints.targetLabel || 'your target', forRef: null } : null);
      if (gapTarget) {
        // "What's the fastest way to get the money?" — cash-raising legal moves only, measured against the gap.
        title = `Raising ${money(gapTarget.amount)}`;
        const cashPolicy = applyGIConstraintPolicies((set?.ranked || []).filter(c => c.legal && c.execution?.kind === 'copilot_candidate'), u.constraints, world);
        const toGain = (c: ContextualActionCandidate) => ({ c, gain: Number((c.execution as any).candidate?.expectedStateDelta?.cashDelta || 0) });
        const allowedRaisers = [...cashPolicy.allowed, ...cashPolicy.avoided.map(x => x.candidate)].map(toGain).filter(x => x.gain > 0);
        const fallbackRaisers = cashPolicy.fallback.map(x => x.candidate).map(toGain).filter(x => x.gain > 0);
        const raisers = (allowedRaisers.length ? allowedRaisers : fallbackRaisers)
          .sort((a, b) => b.gain - a.gain || a.c.id.localeCompare(b.c.id))
          .slice(0, 3);
        const sellable = (res: string) => {
          const p2 = u.constraints.sellPolicies?.[res] || u.constraints.sellPolicies?.['*'];
          return p2 !== 'forbidden' && p2 !== 'fallback_only';
        };
        const invValue = Object.entries(P.inventory).filter(([res]) => sellable(res)).reduce((sum, [res, n]) => sum + (typeof world.market[res] === 'number' ? world.market[res] * n : 0), 0);
        const gapText = /^another /.test(gapTarget.forLabel) ? `You want to raise ${money(gapTarget.amount)} on top of the ${money(P.money)} you have.`
          : /^reaching /.test(gapTarget.forLabel) ? `You need ${money(gapTarget.amount)} more to reach ${gapTarget.forLabel.replace(/^reaching /, '')}.`
          : `You need ${money(gapTarget.amount)} more for ${gapTarget.forLabel}.`;
        const head: GIClaim[] = [claim(gapText, 'fact', 'confirmed', [], { derived: [gapTarget.amount, ...giNumbersIn(gapTarget.forLabel).map(n => n.value)] })];
        const hasSellLimits = Object.keys(u.constraints.sellPolicies || {}).length > 0;
        if (invValue > 0) head.push(claim(`Selling ${hasSellLimits ? 'everything you are willing to sell' : 'your whole inventory'} at current prices would raise about ${money(invValue)}${invValue >= gapTarget.amount ? ' — enough on its own' : ''}.`, 'projection', 'moderate', [], { derived: [invValue] }));
        section('gap', null, head);
        if (raisers.length) {
          section('moves', 'Fastest legal cash moves', raisers.map(({ c, gain }) => claim(`${c.label}: about +${money(gain)} (${c.apCost || 1} AP).`, 'recommendation', 'high', [`rank.${c.id}`].filter(id => exec.graph.facts[id]), { optionLegal: true, derived: [gain, c.apCost || 1] })));
          const total = raisers.reduce((sum, r) => sum + r.gain, 0);
          const apNeed = raisers.reduce((sum, r) => sum + (r.c.apCost || 1), 0);
          section('coverage', null, [claim(total >= gapTarget.amount
            ? `Those moves together cover the gap this turn if you have ${apNeed} AP.`
            : `Together they raise about ${money(total)}, so the gap will take more than one turn at current prices.`, 'projection', 'moderate', [], { derived: [total, apNeed] })]);
          buttons.push(...candidateButtonsFor(raisers[0].c, control));
        } else {
          section('moves', null, [claim(cashPolicy.removed.length ? 'No legal cash-raising move fits your limits right now.' : 'No legal cash-raising action is available right now.', 'fact', 'confirmed', [])]);
        }
        // Feasibility under the player's limits: explain the conflict instead of inventing a plan.
        const reachable = raisers.reduce((sum, r) => sum + r.gain, 0) + invValue;
        if (reachable < gapTarget.amount && (cashPolicy.removed.length || hasSellLimits || u.constraints.cashFloor)) {
          const excluded = cashPolicy.removed.map(x => toGain(x.candidate)).filter(x => x.gain > 0);
          const excludedTotal = excluded.reduce((sum, x) => sum + x.gain, 0);
          section('feasibility', 'Within your limits', [claim(`With those limits, this turn's legal moves raise at most about ${money(reachable)} — not enough for ${money(gapTarget.amount)}.${excludedTotal > 0 ? ` The moves you ruled out (${excluded.map(x => x.c.label).join(', ')}) would add about ${money(excludedTotal)}.` : ''} It will take more than one turn, or easing a limit.`, 'projection', 'moderate', [], { derived: [reachable, gapTarget.amount, excludedTotal] })]);
        }
        section('limits', null, composeGILimitClaims(u, cashPolicy));
        if (invValue > 0) buttons.push({ id: 'sim_sell_all', label: 'What if I sell everything?', kind: 'ask', query: 'What if I sell everything?', tone: 'secondary' });
        if (gapTarget.forRef) ctx.activeTopic = gapTarget.forRef;
        break;
      }
      // GI 2.1: a stated situation ("I'm broke, Riley is about to take NSW, no loans") gets a situation
      // summary and constraint-aware moves instead of a generic ranking.
      if (u.frame && (u.frame.problems.length || u.frame.threats.length) && !u.horizon) {
        title = 'What to do now';
        shape = 'recommendation';
        const sit = composeGISituation(u, world, exec);
        if (sit) sections.push(sit);
        const part = composeGISituationMoves(u, world, exec);
        sections.push(...part.sections);
        buttons.push(...part.buttons);
        const conflictsNow = detectGIConflicts(world, exec).filter(c => c.id !== 'reserve_vs_recommendation' || !u.constraints.avoidLoans);
        if (conflictsNow.length && u.style !== 'concise') section('conflicts', 'Strategy conflict', conflictsNow.slice(0, 1).map(c => claim(`${c.description} ${c.tradeoff}`, 'inference', 'moderate', [])));
        const top = part.buttons.find(b => b.candidateId);
        if (top?.candidateId) { const c = giCandidateList(world).find(x => x.id === top.candidateId); if (c) { ctx.lastRecommendation = { kind: 'action', id: c.id, label: c.label, confidence: 1, source: 'context' }; } }
        const threatRef = u.frame.threats.find(t => t.regionId && world.regions[t.regionId]);
        if (threatRef) { const ref: GIEntityRef = { kind: 'region', id: threatRef.regionId!, label: world.regions[threatRef.regionId!].name, confidence: 1, source: 'context' }; ctx.last = { ...(ctx.last || {}), region: ref }; ctx.activeTopic = ref; }
        break;
      }
      const seq = giResult(exec, 'plan_sequence')?.data;
      const hasPolicies = Boolean(u.constraints.loanPolicy || u.constraints.cashFloor || u.constraints.spendCeiling || Object.keys(u.constraints.sellPolicies || {}).length);
      const recPolicy = hasPolicies ? applyGIConstraintPolicies((set?.ranked || []).filter(c => c.legal), u.constraints, world) : null;
      const rec = recPolicy ? (recPolicy.allowed[0] || recPolicy.avoided[0]?.candidate || recPolicy.fallback[0]?.candidate || null) : (set?.recommended || null);
      shape = seq?.steps?.length > 1 || u.horizon ? 'plan' : 'recommendation';
      title = shape === 'plan' ? (u.constraints.targetRegions ? `Path to ${u.constraints.targetRegions} regions` : 'Your plan') : 'What to do next';
      if (world.objective || world.win) {
        section('goal', shape === 'plan' ? 'Goal' : null, [claim(world.objective ? `${/^goal:/i.test(world.objective.title) ? '' : 'Goal: '}${world.objective.title} (${world.objective.progress.completed}/${world.objective.progress.total}).` : `${world.win!.label}.`, 'fact', 'confirmed', ['objective.title', 'objective.progress'].filter(id => exec.graph.facts[id]))]);
      }
      if (shape === 'plan' && seq?.steps?.length) {
        section('steps', 'Steps', seq.steps.map((c: ContextualActionCandidate, i: number) => claim(`${['Now', 'Next', 'Then', 'After that'][i] || 'Then'}: ${c.label}${c.costEstimate ? ` (${money(c.costEstimate)})` : ''} — ${c.reasons[0] || 'legal and ranked highly'}.`, 'recommendation', 'high', [`plan.${i}`], { optionLegal: true, derived: c.costEstimate ? [c.costEstimate] : [] })));
        const checkpoints: GIClaim[] = [];
        if (world.reserveFloor !== null) checkpoints.push(claim(`Keep at least ${money(world.reserveFloor)} in cash.`, 'fact', 'confirmed', ['player.reserve']));
        if (u.horizon && u.horizon.unit === 'turn' && u.horizon.count > 1) checkpoints.push(claim(`Steps beyond this turn are provisional: the ranking is recomputed each turn from the new state.`, 'caveat', 'confirmed', []));
        (seq.skipped || []).slice(0, 2).forEach((s: any) => checkpoints.push(claim(`Left out ${s.label}: ${s.reason}.`, 'fact', 'confirmed', [])));
        section('checkpoint', 'Checkpoint', checkpoints);
        buttons.push(...candidateButtonsFor(seq.steps[0], control));
      } else if (rec) {
        section('rec', 'Recommended', [claim(`${rec.label} — ${rec.reasons[0] || rec.description || 'highest-ranked legal action'}${rec.costEstimate ? ` (${money(rec.costEstimate)})` : ''}.`, 'recommendation', 'high', [`rank.${rec.id}`].filter(id => exec.graph.facts[id]), { optionLegal: rec.legal, derived: rec.costEstimate ? [rec.costEstimate] : [] })]);
        if (rec.risk) section('risk', 'Risk', [claim(rec.risk + '.', 'fact', 'confirmed', [])]);
        const altPool = (recPolicy ? recPolicy.allowed.filter(c => c.id !== rec.id) : (set?.useful || [])).filter(c => c.id !== rec.id);
        const alts = altPool.slice(0, u.style === 'expanded' ? 4 : 1);
        if (alts.length) section('alt', alts.length > 1 ? 'Alternatives' : 'Alternative', alts.map(alt => claim(`${alt.label} — ${alt.reasons[0] || alt.description}.`, 'recommendation', 'moderate', [`rank.${alt.id}`].filter(id => exec.graph.facts[id]), { optionLegal: alt.legal, derived: alt.costEstimate ? [alt.costEstimate] : [] })));
        if (recPolicy) section('limits', null, composeGILimitClaims(u, recPolicy));
        buttons.push(...candidateButtonsFor(rec, control), { id: 'alts', label: 'Show Alternatives', kind: 'alternatives', candidateId: rec.id, tone: 'secondary' });
        ctx.lastRecommendation = { kind: 'action', id: rec.id, label: rec.label, confidence: 1, source: 'context' };
        ctx.activeTopic = ctx.lastRecommendation;
      } else {
        section('rec', null, [claim('The game has no scored legal action for you right now. You can open More Actions or end your turn.', 'caveat', 'confirmed', [])]);
      }
      const conflicts = detectGIConflicts(world, exec);
      if (conflicts.length) section('conflicts', 'Strategy conflict', conflicts.map(c => claim(`${c.description} ${c.tradeoff}`, 'inference', 'moderate', [])));
      if (!world.isHumanTurn) section('turn', null, [claim(`It's ${world.currentActorName}'s turn — actions unlock when your turn starts.`, 'fact', 'confirmed', [])]);
      break;
    }
    case 'rival_assessment': {
      kind = 'activity';
      shape = u.needs.prediction ? 'prediction' : 'fact';
      const threat = giResult(exec, 'threat_scan')?.data;
      const obs: GIObservedEvent[] = giResult(exec, 'observed_history')?.data || [];
      const rival: GIActorView | null = threat?.rival || null;
      title = rival ? (u.needs.prediction ? `What ${rival.name} might do` : rival.name) : 'Your rival';
      const claims: GIClaim[] = [];
      if (!rival) { claims.push(claim('There is no rival in this match.', 'fact', 'confirmed', [])); section('answer', null, claims); break; }
      if (u.needs.prediction) claims.push(claim(`${/definitely|exactly|certain/.test(u.normalizedQuery) ? 'Not definitely. ' : ''}${rival.name}'s internal plan is not visible to you, so this can only be inferred from what you can see.`, 'caveat', 'confirmed', []));
      if (!rival.visible) claims.push(claim(`${rival.name}'s cash and location are hidden by your current settings.`, 'fact', 'confirmed', [`actor.${rival.id}.hidden`].filter(id => exec.graph.facts[id])));
      else {
        if (rival.money !== null) claims.push(claim(`${rival.name} has ${money(rival.money)}${rival.location ? ` and is in ${REGIONS[rival.location]?.name || rival.location}` : ''}.`, 'fact', 'confirmed', [`actor.${rival.id}.money`, `actor.${rival.id}.location`].filter(id => exec.graph.facts[id])));
      }
      if (rival.regionsControlled !== null) claims.push(claim(`${rival.name} controls ${rival.regionsControlled} region(s).`, 'fact', 'confirmed', [`actor.${rival.id}.regions`]));
      section('observed', null, claims);
      const pattern: GIClaim[] = [];
      const kinds: Record<string, number> = {};
      obs.forEach(e => { kinds[e.kind] = (kinds[e.kind] || 0) + 1; });
      const topKind = Object.entries(kinds).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
      if (obs.length) {
        pattern.push(claim(`Last observable actions: ${obs.slice(-3).map(e => e.summary).join('; ')}.`, 'fact', 'confirmed', obs.slice(-3).map((_, i) => `obs.${Math.max(0, obs.length - 3) + i}`).filter(id => exec.graph.facts[id])));
        if (topKind && topKind[1] >= 2) pattern.push(claim(`The strongest visible pattern is ${topKind[0]} (${topKind[1]} of the last ${obs.length} observed actions).`, 'inference', 'moderate', [], { derived: [topKind[1], obs.length] }));
      } else {
        pattern.push(claim(`No actions by ${rival.name} have been observed yet this match.`, 'fact', 'confirmed', []));
      }
      // V11.1: the region the question names, else the one at most risk.
      const namedRegion = u.entities.find(e => e.kind === 'region' && world.regions[e.id]?.controlledByPlayer)?.id;
      const risk: V111RegionRisk | undefined = namedRegion ? v111WorldRegionRisk(world, namedRegion) : threat?.threatened?.[0]?.risk;
      if (risk) pattern.push(claim(`${v111RegionRiskText(risk, world.regions[risk.code].name)}.`, u.needs.prediction ? 'prediction' : 'inference', 'moderate', [`threat.${risk.code}`].filter(id => exec.graph.facts[id]), { derived: v111RegionRiskNumbers(risk) }));
      section('pattern', u.needs.prediction ? 'Likely behaviour (prediction)' : 'Pattern', pattern);
      if (risk?.when === 'next_turn') buttons.push({ id: 'defend', label: `Defend ${risk.code}?`, kind: 'ask', query: `Should I defend ${risk.code} or travel to ${Object.values(world.regions).find(r => !r.controlledByPlayer && !r.isHere)?.name || 'another region'}?`, tone: 'secondary' });
      const ref: GIEntityRef = { kind: 'actor', id: rival.id, label: rival.name, confidence: 1, source: 'context' };
      ctx.last = { actor: ref };
      ctx.activeTopic = ref;
      break;
    }
    case 'teammate_status': {
      kind = 'activity';
      const actors: GIActorView[] = giResult(exec, 'actor_state')?.data || [];
      const mate = actors[0];
      title = mate ? mate.name : 'Teammate';
      if (!mate) { section('answer', null, [claim('You have no teammate in this match.', 'fact', 'confirmed', [])]); break; }
      const obs = world.observed.filter(e => e.actorId === mate.id).slice(-3);
      const claims: GIClaim[] = [];
      if (mate.visible && mate.money !== null) claims.push(claim(`${mate.name} has ${money(mate.money)}${mate.location ? ` in ${REGIONS[mate.location]?.name || mate.location}` : ''}.`, 'fact', 'confirmed', [`actor.${mate.id}.money`, `actor.${mate.id}.location`].filter(id => exec.graph.facts[id])));
      claims.push(obs.length ? claim(`Recent actions: ${obs.map(e => e.summary).join('; ')}.`, 'fact', 'confirmed', []) : claim(`No recent actions by ${mate.name} are visible — they may not have had a turn yet, or their actions were not logged.`, 'fact', 'confirmed', []));
      section('answer', null, claims);
      buttons.push({ id: 'open_team', label: 'Team plan settings (LAB)', kind: 'open', nav: navAction('assistant_advanced', 'Team plan settings', { section: 'teamModeAi.teamPlans' }), tone: 'secondary' });
      const ref: GIEntityRef = { kind: 'actor', id: mate.id, label: mate.name, confidence: 1, source: 'context' };
      ctx.last = { actor: ref };
      ctx.activeTopic = ref;
      break;
    }
    case 'history': {
      kind = 'activity';
      const obs: GIObservedEvent[] = giResult(exec, 'observed_history')?.data || [];
      title = 'Recent activity';
      section('answer', null, obs.length
        ? obs.slice(-5).map((e, i) => claim(`${e.actorName}${e.day !== null ? ` (day ${e.day})` : ''}: ${e.summary}`, 'fact', 'confirmed', [`obs.${Math.max(0, obs.length - 5) + i}`].filter(id => exec.graph.facts[id])))
        : [claim('No recent activity has been recorded yet.', 'fact', 'confirmed', [])]);
      buttons.push({ id: 'open_ledger', label: 'Open Activity Ledger', kind: 'open', nav: navAction('ledger', 'Open Activity Ledger'), tone: 'secondary' });
      break;
    }
    case 'system_explain': {
      kind = 'why';
      const sys = giResult(exec, 'system_state')?.data as GISystemsView | undefined;
      const q = u.normalizedQuery;
      title = 'What your systems are doing';
      if (!sys) { section('answer', null, [claim("I can't read those systems from this view.", 'caveat', 'confirmed', [])]); break; }
      const claims: GIClaim[] = [];
      const wants = (re: RegExp) => re.test(q);
      const teamish = wants(/\b(team|teammate|partner|ally|treasury|governor|overseer|governance|plan|spend|spending|fund)\b/);
      if (teamish) {
        if (!sys.team) claims.push(claim("You're not on a team in this match, so the team systems (treasury, team plans, Economy Governor) aren't active.", 'fact', 'confirmed', []));
        else {
          const t = sys.team;
          sys.teammates.forEach(m => {
            if (m.inRecovery) claims.push(claim(`${m.name} is in economic recovery, so it is saving cash rather than spending it.`, 'fact', 'confirmed', []));
            if (m.protectedCash) claims.push(claim(`${m.name} has ${money(m.protectedCash)} locked in its Cash Vault, which it won't spend.`, 'fact', 'confirmed', giFactIds(exec, [`sys.vault.${m.id}`])));
          });
          if (t.governorEnabled) claims.push(claim('The team Economy Governor is on: it can stop AI teammates spending when their cash or reserve is low.', 'fact', 'confirmed', []));
          if (t.activePlan) claims.push(claim(`The active team plan is “${t.activePlan.objective}” (${t.activePlan.status.replace(/_/g, ' ')})${t.activePlan.reservedCash ? `, which reserves ${money(t.activePlan.reservedCash)} for itself` : ''}.`, 'fact', 'confirmed', giFactIds(exec, ['sys.planReserved'])));
          if (t.treasuryBalance !== null) claims.push(claim(`The team treasury holds ${money(t.treasuryBalance)}${t.treasuryReserve ? `, with ${money(t.treasuryReserve)} kept in reserve` : ''}.`, 'fact', 'confirmed', giFactIds(exec, ['sys.treasury', 'sys.treasuryReserve'])));
          if (t.pendingFundingRequests) claims.push(claim(`${t.pendingFundingRequests} treasury funding request(s) are still waiting.`, 'fact', 'confirmed', giFactIds(exec, ['sys.fundingRequests'])));
          if (t.overseerMode) claims.push(claim(`The Overseer is in ${t.overseerMode.replace(/_/g, ' ')} mode${t.safeMode ? ', with Safe Mode active' : ''}.`, 'fact', 'confirmed', []));
          if (t.governanceMode) claims.push(claim(`Team governance is set to ${t.governanceMode.replace(/_/g, ' ')}.`, 'fact', 'confirmed', []));
        }
      }
      if (wants(/\bguardian\b/) || (!claims.length && sys.guardian)) {
        if (sys.guardian) claims.push(claim(sys.guardian.enabled ? `Guardian is on (${sys.guardian.protectionLevel.replace(/_/g, ' ')}, ${sys.guardian.responseMode.replace(/_/g, ' ')}): it warns about or blocks risky moves.` : 'Guardian is off, so risky moves are not intercepted.', 'fact', 'confirmed', []));
      }
      if (wants(/\b(auto ?mode|automode|autopilot)\b/) && sys.autoMode) claims.push(claim(sys.autoMode.enabled ? `Auto Mode is on${sys.autoMode.permission ? ` with ${sys.autoMode.permission.replace(/_/g, ' ')} permission` : ''}.` : 'Auto Mode is off.', 'fact', 'confirmed', []));
      if (wants(/\bcopilot\b/)) claims.push(claim(`Co-Pilot is ${sys.coPilot.enabled ? 'enabled' : 'off'} (authority: ${sys.coPilot.authorityMode.replace(/_/g, ' ')})${sys.coPilot.minimumCashReserve !== null ? `, keeping at least ${money(sys.coPilot.minimumCashReserve)} in cash` : ''}${sys.coPilot.sessionStatus ? `; its current session is ${sys.coPilot.sessionStatus}` : ''}.`, 'fact', 'confirmed', giFactIds(exec, ['sys.copilotReserve'])));
      if (wants(/\bcopilot\b/)) {
        // GI3: the active strategy is Co-Pilot context (ranking + explanations) — never extra authority.
        const g3 = gi3CoPilotContext(world.gi3);
        if (g3) claims.push(claim(`Co-Pilot also reads your active strategy as context — phase ${g3.phase}: ${g3.goal}${g3.constraints.length ? ` (${g3.constraints.join(', ')})` : ''}. It ranks strategy-aligned moves higher but gains no extra authority from it.`, 'fact', 'confirmed', [], { derived: (`${g3.phase} ${g3.goal} ${g3.constraints.join(' ')}`.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => Number(x.replace(/,/g, ''))).filter(Number.isFinite) }));
      }
      if (sys.pendingApprovals && (wants(/\bapprov/) || teamish)) claims.push(claim(`${sys.pendingApprovals} approval request(s) are waiting for you — nothing they cover happens until you answer.`, 'fact', 'confirmed', giFactIds(exec, ['sys.approvals'])));
      if (wants(/\bexpedition/)) claims.push(claim(sys.expeditions.length ? `Active expeditions: ${sys.expeditions.join(', ')}.` : 'You have no active expeditions.', 'fact', 'confirmed', []));
      if (wants(/\b(scenario|campaign|mission)\b/)) claims.push(claim(sys.scenarioObjectives.length ? `Scenario objectives: ${sys.scenarioObjectives.join('; ')}.` : 'No scenario objectives are active in this match.', 'fact', 'confirmed', []));
      if (wants(/\b(memory|remember|learned|learn)\b/)) claims.push(claim(sys.memoryInspection ? 'Full AI memory inspection is on, so Ask-the-Game can show what the AI has learned.' : "Rival AI memory stays private unless full memory inspection is turned on in settings.", 'fact', 'confirmed', []));
      if (!claims.length) claims.push(claim('None of those systems is doing anything that would explain this right now.', 'inference', 'moderate', []));
      section('answer', null, claims);
      if (teamish && sys.team) buttons.push({ id: 'open_team', label: 'Team plan settings (LAB)', kind: 'open', nav: navAction('assistant_advanced', 'Team plan settings', { section: 'teamModeAi.teamPlans' }), tone: 'secondary' });
      break;
    }
    case 'strategy_preview':
    case 'strategy_status':
    case 'strategy_control':
    case 'strategy_whatif': {
      kind = 'next_step';
      const part = composeGI3Answer(u, world, convo, u.frame || null);
      title = part.title || 'Strategy';
      shape = part.shape;
      sections.push(...part.sections);
      buttons.push(...part.buttons);
      Object.assign(ctx, part.ctx);
      break;
    }
    case 'factions': {
      kind = 'next_step';
      const part = composeFactionAnswer(u.factionQuery!, world);
      title = part.title || 'Stakeholders';
      shape = part.shape;
      sections.push(...part.sections);
      buttons.push(...part.buttons);
      break;
    }
    case 'living_regions': {
      kind = 'next_step';
      const part = composeLivingRegionsAnswer(u.livingRegionsQuery!, world);
      title = part.title || 'Regions';
      shape = part.shape;
      sections.push(...part.sections);
      buttons.push(...part.buttons);
      break;
    }
    case 'world_reaction': {
      kind = 'next_step';
      const part = composeWorldReactionAnswer(u.worldReactionQuery!, world, u.originalQuery);
      title = part.title || 'World reactions';
      shape = part.shape;
      sections.push(...part.sections);
      buttons.push(...part.buttons);
      break;
    }
    case 'diplomacy': {
      kind = 'next_step';
      const part = composeDiplomacyAnswer(u.diplomacyQuery!, world, convo, u.originalQuery);
      title = part.title || 'Diplomacy';
      shape = part.shape;
      sections.push(...part.sections);
      buttons.push(...part.buttons);
      Object.assign(ctx, part.ctx);
      break;
    }
    case 'settings_intelligence': {
      kind = 'next_step';
      const part = composeSettingsIntelligenceAnswer(u.settingsIntent!, world);
      title = part.title || 'Settings Intelligence';
      shape = part.shape;
      sections.push(...part.sections);
      buttons.push(...part.buttons);
      Object.assign(ctx, part.ctx);
      break;
    }
    case 'background_ai': {
      kind = 'next_step';
      const part = composeBackgroundAIAnswer(u.backgroundTopic || 'status', world, u.normalizedQuery);
      title = part.title || 'Background AI';
      shape = part.shape;
      sections.push(...part.sections);
      buttons.push(...part.buttons);
      break;
    }
    case 'team_command':
    case 'team_whatif':
    case 'team_explain': {
      kind = 'next_step';
      if (!world.team || !world.team.enabled) { section('answer', null, [claim('Team Intelligence is only available in Team Mode.', 'caveat', 'confirmed', [])]); break; }
      if (u.primary === 'team_explain') {
        const part = composeTeamExplain(u, world, convo);
        title = part.title || 'Team plan';
        shape = 'explanation';
        sections.push(...part.sections);
        buttons.push(...part.buttons);
        if (part.actorId) ctx.lastTeamActorId = part.actorId;
        break;
      }
      ctx.lastStrategyDomain = 'team';
      const part = u.primary === 'team_command' ? composeTeamCommandPreview(u, world) : composeTeamWhatIf(u, world);
      title = part.title || 'Team strategy';
      shape = u.primary === 'team_command' ? 'plan' : 'comparison';
      sections.push(...part.sections);
      buttons.push(...part.buttons);
      if (part.draft) {
        ctx.pendingTeamDraft = { kind: u.primary === 'team_command' ? 'apply' : 'adopt', command: part.draft, summary: u.originalQuery.slice(0, 200) };
        // Only real commands are remembered for repairs ("swap us", "make that $15K"), never a what-if.
        if (u.primary === 'team_command') ctx.lastTeamCommand = part.draft;
        const mateResp = part.draft.responsibilities.find(r => r.actorId !== 'player');
        if (mateResp) ctx.lastTeamActorId = mateResp.actorId;
      }
      break;
    }
    case 'settings_lookup': {
      kind = 'ask_engine';
      const res = giResult(exec, 'settings_search')?.data;
      const matches = (res?.matches || []).slice(0, 4);
      title = 'Matching settings';
      if (matches.length) {
        section('answer', null, matches.map((m: any, i: number) => claim(`${m.title || m.settingKey}: currently ${String(m.currentValue)}.`, 'fact', 'confirmed', [`setting.${i}`])));
        buttons.push({ id: 'open_setting', label: 'Open Settings Hub', kind: 'open', nav: navAction('settings', 'Open Settings'), tone: 'secondary' });
      }
      break;
    }
    default:
      break;
  }

  const hypothesis = composeGIHypothesisCheck(u, world);
  if (hypothesis) sections.push(hypothesis);
  const grounded = sections.some(s => s.claims.some(c => c.kind !== 'caveat' || c.factIds.length > 0)) || sections.length > 0;
  const recommendedLabel = set?.recommended?.label;
  const deficit = ctx.lastDeficit?.amount;
  const frameFollowUps = buildGIFrameFollowUps(u, world);
  const followUps = [...frameFollowUps, ...buildGIFollowUps(u, world, shape, { deficit, recommended: recommendedLabel, options: u.options }).filter(x => !frameFollowUps.includes(x))].slice(0, 4);
  return { title, sections, buttons, followUps, shape, contextUpdates: ctx, kind, grounded };
}

/** Replace an unresolved reference ("it") with a concrete entity for clarification buttons. */
export function rewriteGIQueryWithEntity(query: string, ref: GIEntityRef): string {
  const q = String(query || '').trim();
  if (/\b(it|that|this)\b/i.test(q)) return q.replace(/\b(it|that|this)\b/i, ref.label);
  if (/\b(the|that|this) (project|rail|contract)\b/i.test(q)) return q.replace(/\b(the|that|this) (project|rail|contract)\b/i, ref.label);
  return `${q.replace(/\?$/, '')} — ${ref.label}?`;
}

// ----------------------------------------------------------------------------
// 10. CLAIM VERIFICATION + CONFIDENCE
// ----------------------------------------------------------------------------

export function giNumbersIn(text: string): Array<{ value: number; strict: boolean }> {
  const out: Array<{ value: number; strict: boolean }> = [];
  const re = /(\$\s?)?(\d[\d,]*(?:\.\d+)?)(\s?%)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const v = parseFloat(m[2].replace(/,/g, ''));
    if (!Number.isFinite(v)) continue;
    const strict = Boolean(m[1] || m[3]) || v > 12;
    out.push({ value: v, strict });
  }
  return out;
}

/** Capitalised acronyms the game uses that are never places. */
const GI_NON_LOCATION_ACRONYMS = new Set(['AP', 'AI', 'OK', 'VS', 'HSR', 'XP', 'HP', 'UI', 'LAB', 'NPC', 'CPU', 'ASAP', 'GDP', 'ID']);

/**
 * A capitalised 2–4 letter code used as a place ("in XX", "to XX", "take XX", "controls XX", "XX is
 * controlled…") must exist in the canonical location registry (regions + external territories).
 * Codes that are registered are always accepted, wherever they appear.
 */
export function findUnknownGILocationCode(text: string, known: Set<string> = getGIKnownLocationCodes()): string | null {
  const placeRe = /\b(?:in|to|from|into|at|towards?|defend|take|hold|contest|controls?|controlled|control of|leave)\s+([A-Z]{2,4})\b|\b([A-Z]{2,4})\s+(?:is|are)\s+(?:controlled|exposed|threatened|contested|uncontrolled)\b/g;
  let m: RegExpExecArray | null;
  const src = String(text || '').replace(/\b(In|To|From|Into|At|Towards?|Defend|Take|Hold|Contest|Controls?|Controlled|Leave)\b/g, w => w.toLowerCase());
  while ((m = placeRe.exec(src))) {
    const code = m[1] || m[2];
    if (code && !known.has(code) && !GI_NON_LOCATION_ACRONYMS.has(code)) return code;
  }
  return null;
}

/**
 * Verifies every claim before it reaches the player: numbers must come from evidence (or an
 * explicitly derived calculation), region names must exist, predictions and projections must be
 * labelled, causation must not be asserted from inference, recommendations must be legal.
 */
export function verifyGIClaims(sections: GIAnswerSection[], graph: GIEvidenceGraph, world: GIWorld, extraAllowed: number[] = []): { sections: GIAnswerSection[]; report: GIVerificationReport } {
  const allowed = new Set<number>(extraAllowed.map(n => Math.round(n * 100) / 100));
  const addNum = (v: any) => {
    if (typeof v === 'number' && Number.isFinite(v)) { allowed.add(Math.round(v * 100) / 100); allowed.add(Math.round(Math.abs(v) * 100) / 100); }
    else if (typeof v === 'string') giNumbersIn(v).forEach(n => allowed.add(n.value));
  };
  Object.values(graph.facts).forEach(f => addNum(f.value));
  addNum(world.player.money); addNum(world.reserveFloor); addNum(world.player.apRemaining); addNum(world.day); addNum(world.totalDays);
  (world.win?.lines || []).forEach(addNum);
  if (world.objective) { addNum(world.objective.progress.completed); addNum(world.objective.progress.total); addNum(world.objective.title); }
  (world.actionSet?.ranked || []).forEach(c => { addNum(c.costEstimate); c.reasons.forEach(addNum); addNum(c.risk || ''); addNum(c.label); addNum(c.description); });
  (world.actionSet?.blocked || []).forEach(c => { addNum(c.blockReason || ''); addNum(c.label); });
  world.observed.forEach(e => addNum(e.summary));
  if (world.attention) addNum(world.attention.detail);
  world.projects.forEach(p => addNum(p.title));
  world.contracts.forEach(c => { addNum(c.title); addNum(c.blocker || ''); });
  const removed: GIVerificationReport['removed'] = [];
  let checked = 0;
  const locationCodes = getGIKnownLocationCodes();
  const out = sections.map(s => ({
    ...s,
    claims: s.claims.filter(c => {
      checked++;
      (c.derived || []).forEach(d => allowed.add(Math.round(Math.abs(d) * 100) / 100));
      for (const n of giNumbersIn(c.text)) {
        if (n.strict && !allowed.has(Math.round(n.value * 100) / 100)) { removed.push({ text: c.text, reason: `unverified number ${n.value}` }); return false; }
      }
      const badCode = findUnknownGILocationCode(c.text, locationCodes);
      if (badCode) { removed.push({ text: c.text, reason: `unknown region ${badCode}` }); return false; }
      if (/\b(caused|causes|because of)\b/i.test(c.text) && c.kind !== 'fact') { removed.push({ text: c.text, reason: 'causal claim without direct evidence' }); return false; }
      if (c.kind === 'prediction' && (c.certainty === 'confirmed' || c.certainty === 'high')) { removed.push({ text: c.text, reason: 'prediction presented as certain' }); return false; }
      if (c.kind === 'projection' && c.certainty === 'confirmed') { removed.push({ text: c.text, reason: 'projection presented as fact' }); return false; }
      if (c.kind === 'recommendation' && c.optionLegal === false && !/blocked/i.test(c.text)) { removed.push({ text: c.text, reason: 'recommended action is not legal' }); return false; }
      return true;
    })
  })).filter(s => s.claims.length);
  return { sections: out, report: { passed: removed.length === 0, checked, removed } };
}

export function computeGIConfidence(u: GIQueryUnderstanding, plan: GIQueryPlan, exec: GIExecution, verification: GIVerificationReport, sections: GIAnswerSection[]): number {
  const required = plan.steps.filter(s => !s.optional && s.tool !== 'ask_engine');
  const okRequired = required.filter(s => exec.results[s.id]?.ok).length;
  const toolRatio = required.length ? okRequired / required.length : 1;
  const claims = sections.flatMap(s => s.claims);
  const weight = (c: GIClaim) => c.kind === 'prediction' ? 1 : c.kind === 'inference' ? 0.7 : c.kind === 'projection' ? (c.certainty === 'projected' ? 0.2 : 0.4) : 0;
  const inferredShare = claims.length ? claims.reduce((s, c) => s + weight(c), 0) / claims.length : 0;
  let conf = u.confidence * 0.35 + toolRatio * 0.4 + (1 - inferredShare) * 0.25;
  const core = GI_PRIMARY_TOOLS[u.primary] || [];
  if (plan.steps.some(s => core.includes(s.tool) && exec.results[s.id] && !exec.results[s.id].ok)) conf -= 0.2;
  if (!verification.passed) conf -= Math.min(0.25, verification.removed.length * 0.08);
  if (u.unresolvedReferences.length) conf -= 0.1;
  if (claims.some(c => c.certainty === 'low')) conf -= 0.05;
  if (!claims.some(c => c.kind !== 'caveat')) conf = Math.min(conf, 0.45);
  if (!claims.length) conf = Math.min(conf, 0.3);
  return Math.max(0.05, Math.min(0.98, Math.round(conf * 100) / 100));
}

// ----------------------------------------------------------------------------
// 11. ENTRY POINTS
// ----------------------------------------------------------------------------

export interface GIRunResult {
  answer: GameIntelligenceAnswer;
  context: GIConversationContext;
  diagnostics: GIDiagnostics;
  plan: GIQueryPlan;
  understanding: GIQueryUnderstanding;
  /** True when the pipeline decided the Ask-the-Game engine should answer (rules, memory, team plans…). */
  delegateToAskEngine: boolean;
}

function sectionsToLines(sections: GIAnswerSection[]): string[] {
  return sections.flatMap(s => s.claims.map(c => c.text));
}

function updateGIContext(prev: GIConversationContext, u: GIQueryUnderstanding, composed: GIComposed | null): GIConversationContext {
  const ctx = sanitizeGIConversationContext(prev);
  const next: GIConversationContext = { ...ctx, exchanges: ctx.exchanges + 1, lastQueryType: u.queryType, pendingClarification: null };
  const queryEntities = u.entities.filter(e => e.kind !== 'mode');
  const last = { ...ctx.last };
  queryEntities.forEach(e => { last[e.kind] = { ...e, source: 'context' }; });
  next.last = last;
  if (queryEntities.length) next.activeTopic = { ...queryEntities[queryEntities.length - 1], source: 'context' };
  if (composed) {
    const cu = composed.contextUpdates;
    if (cu.last) next.last = { ...next.last, ...cu.last };
    if (cu.activeTopic !== undefined) next.activeTopic = cu.activeTopic;
    if (cu.lastComparison) next.lastComparison = cu.lastComparison.slice(0, 4);
    if (cu.lastRecommendation !== undefined) next.lastRecommendation = cu.lastRecommendation;
    if (cu.lastSimulation !== undefined) next.lastSimulation = cu.lastSimulation;
    if (cu.lastDeficit !== undefined) next.lastDeficit = cu.lastDeficit;
    if (cu.pendingClarification !== undefined) next.pendingClarification = cu.pendingClarification;
    if (cu.pendingTeamDraft !== undefined) next.pendingTeamDraft = cu.pendingTeamDraft;
    if (cu.pendingGI3Draft !== undefined) next.pendingGI3Draft = cu.pendingGI3Draft;
    if (cu.pendingSettingsRec !== undefined) next.pendingSettingsRec = cu.pendingSettingsRec;
    if (cu.pendingDeal !== undefined) next.pendingDeal = cu.pendingDeal;
    if (cu.diplomacyCounterpartId !== undefined) next.diplomacyCounterpartId = cu.diplomacyCounterpartId;
    if (cu.lastStrategyDomain !== undefined) next.lastStrategyDomain = cu.lastStrategyDomain;
    if (cu.lastStrategyGoalId !== undefined) next.lastStrategyGoalId = cu.lastStrategyGoalId;
    if (cu.lastStrategyField !== undefined) next.lastStrategyField = cu.lastStrategyField;
    if (cu.lastStrategyChange !== undefined) next.lastStrategyChange = cu.lastStrategyChange;
    if (cu.lastTeamCommand !== undefined) next.lastTeamCommand = cu.lastTeamCommand;
    if (cu.lastTeamActorId !== undefined) next.lastTeamActorId = cu.lastTeamActorId;
    if (cu.lastTeamTaskId !== undefined) next.lastTeamTaskId = cu.lastTeamTaskId;
  }
  next.lastUnresolvedQuestion = u.unresolvedReferences.length ? u.originalQuery : null;
  // GI 2.1: previous question + entities (corrections / fragments), plan horizon, bounded topic stack.
  if (u.repair?.op === 'cancel') {
    next.lastQuery = null;
    next.lastQueryEntities = [];
  } else {
    next.lastQuery = (u.effectiveQuery || u.originalQuery).slice(0, 300);
    next.lastQueryEntities = queryEntities.slice(0, 6).map(e => ({ ...e, source: 'context' as const }));
    if (u.horizon) next.lastHorizon = u.horizon;
    const topic = next.activeTopic;
    if (topic) {
      const prevStack = (ctx.topicStack || []).filter(tf => !(tf.topic && tf.topic.kind === topic.kind && tf.topic.id === topic.id));
      const opener = (ctx.topicStack || []).find(tf => tf.topic && tf.topic.kind === topic.kind && tf.topic.id === topic.id);
      next.topicStack = [{
        topic,
        parent: prevStack[0]?.topic?.label || null,
        related: queryEntities.filter(e => !(e.kind === topic.kind && e.id === topic.id)).slice(0, 4).map(e => ({ ...e, source: 'context' as const })),
        query: opener?.query || (u.effectiveQuery || u.originalQuery).slice(0, 300)
      }, ...prevStack].slice(0, GI_TOPIC_STACK_LIMIT);
    }
  }
  const recent = [...queryEntities.map(e => ({ ...e, source: 'context' as const })), ...next.recent];
  const seen = new Set<string>();
  next.recent = recent.filter(r => { const k = `${r.kind}:${r.id}`; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, GI_CONTEXT_RECENT_LIMIT);
  return sanitizeGIConversationContext(next);
}

/**
 * Synchronous core. Pure given (query, world, context): same inputs → same plan and answer text.
 * Control commands keep flowing through the unified control model's answer builder.
 */
export function runGameIntelligenceCore(query: string, world: GIWorld, contextIn: GIConversationContext, queryId = 'gi'): GIRunResult {
  giClaimCounter = 0;
  const context = sanitizeGIConversationContext(contextIn);
  const u = understandGIQuery(query, world, context);
  const plan = buildGIQueryPlan(u, world);
  const exec = executeGIPlan(plan, world, u);
  const diagBase = (verification: GIVerificationReport, confidence: number, fallbackUsed: boolean): GIDiagnostics => ({
    queryId,
    normalizedQuery: u.normalizedQuery,
    queryType: u.queryType,
    primary: u.primary,
    supporting: u.supporting,
    resolvedReferences: u.resolvedReferences.map(r => `${r.phrase} → ${r.entity.label}`),
    unresolvedReferences: u.unresolvedReferences,
    entities: u.entities.map(e => `${e.kind}:${e.label}`),
    options: u.options.map(o => `${o.label}${o.legal ? '' : ' (blocked)'}`),
    domains: plan.domains,
    steps: plan.steps.map(s => {
      const r = exec.results[s.id];
      const status = s.tool === 'ask_engine' ? 'deferred' : !r ? 'failed' : r.cached ? 'cached' : r.unavailable ? 'unavailable' : r.ok ? 'ok' : 'failed';
      return { id: s.id, tool: s.tool, status, error: r?.error };
    }),
    droppedSteps: plan.droppedSteps,
    budget: plan.budget,
    evidenceCount: Object.keys(exec.graph.facts).length,
    graphNodes: exec.graph.nodes.length,
    graphEdges: exec.graph.edges.length,
    confidence,
    freshness: 'current',
    fallbackUsed,
    clarification: u.needs.clarification,
    verification,
    askIntent: u.askIntent,
    planId: plan.planId,
    language: buildGILanguageDiagnostics(u, plan)
  });

  // GI 2.1: "ignore that" / "never mind" — acknowledge and drop the previous question.
  if (u.repair?.op === 'cancel') {
    const answer: GameIntelligenceAnswer = {
      id: `gi_${plan.planId}_${context.exchanges}`, query, kind: 'insufficient', title: 'Okay — dropped that',
      lines: ["Okay, I've set that question aside. Ask me something else whenever you're ready."], evidence: [], buttons: [
        { id: 'fu_0', label: 'What should I do next?', kind: 'ask', query: 'What should I do next?', tone: 'secondary' }
      ], sourceSystems: [], grounded: true,
      gi: { queryType: 'clarification', confidence: 0.9, confidenceLabel: giConfidenceLabel(0.9), fingerprint: world.fingerprint, freshness: 'current', planId: plan.planId, domainHashes: pickGIDomainHashes(world, plan.fingerprintDomains) }
    };
    return { answer, context: updateGIContext(context, u, null), diagnostics: diagBase({ passed: true, checked: 0, removed: [] }, 0.9, false), plan, understanding: u, delegateToAskEngine: false };
  }

  // GI 2.1: genuinely ambiguous wording with close candidate interpretations → a focused choice.
  const alts = u.frame?.alternativeFrames || [];
  if (alts.length >= 2 && alts[0].confidence - alts[1].confidence < 0.15 && u.primary !== 'control') {
    const answer: GameIntelligenceAnswer = {
      id: `gi_${plan.planId}_${context.exchanges}`, query, kind: 'insufficient', title: 'Which do you mean?',
      lines: ['That could mean a couple of things. Pick the one you meant:'], evidence: [],
      buttons: alts.slice(0, 3).map(a => ({ id: `clarify_${a.id}`, label: a.label, kind: 'ask' as const, query: a.query, tone: 'secondary' as const })),
      sourceSystems: [], grounded: false, clarification: true,
      gi: { queryType: 'clarification', confidence: alts[0].confidence, confidenceLabel: giConfidenceLabel(alts[0].confidence), fingerprint: world.fingerprint, freshness: 'current', planId: plan.planId, domainHashes: pickGIDomainHashes(world, plan.fingerprintDomains) }
    };
    return { answer, context: updateGIContext(context, u, null), diagnostics: diagBase({ passed: true, checked: 0, removed: [] }, alts[0].confidence, false), plan, understanding: u, delegateToAskEngine: false };
  }

  // Grounded V9 builders stay canonical for "show alternatives" and "what is Co-Pilot doing".
  const legacyRoute = classifyGameIntelligenceRequest(u.frame?.canonicalText || query);
  if (u.primary !== 'control' && (legacyRoute.kind === 'alternatives' || legacyRoute.kind === 'activity')) {
    const answer = legacyRoute.kind === 'alternatives'
      ? buildAlternativesIntelligenceAnswer({ query, actionSet: world.actionSet, control: world.control, excludeId: world.actionSet?.recommended?.id })
      : buildActivityIntelligenceAnswer({ query, control: world.control, session: world.session || null, ledgerEvents: world.ledgerEvents || [] });
    const conf = answer.grounded ? 0.85 : 0.4;
    answer.gi = { queryType: legacyRoute.kind === 'alternatives' ? 'comparison' : 'history', confidence: conf, confidenceLabel: giConfidenceLabel(conf), fingerprint: world.fingerprint, freshness: 'current', planId: plan.planId, domainHashes: pickGIDomainHashes(world, plan.fingerprintDomains) };
    const verification = { passed: true, checked: answer.lines.length, removed: [] };
    return { answer, context: updateGIContext(context, u, null), diagnostics: diagBase(verification, conf, false), plan, understanding: u, delegateToAskEngine: false };
  }

  // Control commands: the unified Human + AI Control Model owns these (confirmation rules intact).
  if (u.primary === 'control' && u.controlRoute) {
    const answer = buildIntelligenceControlAnswer(u.controlRoute, world.control, query);
    const verification = { passed: true, checked: 0, removed: [] };
    answer.gi = { queryType: 'control', confidence: 0.95, confidenceLabel: giConfidenceLabel(0.95), fingerprint: world.fingerprint, freshness: 'current', planId: plan.planId, domainHashes: pickGIDomainHashes(world, plan.fingerprintDomains) };
    return { answer, context: updateGIContext(context, u, null), diagnostics: diagBase(verification, 0.95, false), plan, understanding: u, delegateToAskEngine: false };
  }

  if (u.primary === 'ask_engine' || (u.primary === 'settings_lookup' && !giResult(exec, 'settings_search')?.ok)) {
    const verification = { passed: true, checked: 0, removed: [] };
    const placeholder: GameIntelligenceAnswer = {
      id: `gi_${plan.planId}`,
      query,
      kind: 'ask_engine',
      title: 'Checking…',
      lines: [],
      evidence: [],
      buttons: [],
      sourceSystems: ['Ask-the-Game'],
      grounded: false
    };
    return { answer: placeholder, context: updateGIContext(context, u, null), diagnostics: diagBase(verification, u.confidence, true), plan, understanding: u, delegateToAskEngine: true };
  }

  const composed = composeGIAnswer(u, plan, exec, world, context);
  if (u.assumptions?.length && composed.shape !== 'clarification') {
    composed.sections.unshift({ id: 'assumption', heading: null, claims: u.assumptions.slice(0, 1).map(a => claim(a, 'caveat', 'confirmed', [])) });
  }
  const derivedNumbers: number[] = [];
  if (composed.contextUpdates.lastDeficit) derivedNumbers.push(composed.contextUpdates.lastDeficit.amount);
  // Numbers carried in structured conversation context were verified when they were first stated.
  if (context.lastDeficit) {
    derivedNumbers.push(context.lastDeficit.amount);
    giNumbersIn(context.lastDeficit.forLabel).forEach(n => derivedNumbers.push(n.value));
  }
  const verified = verifyGIClaims(composed.sections, exec.graph, world, derivedNumbers);
  // Response depth ("quick answer", "just tell me", "show me the math") only selects among VERIFIED claims.
  verified.sections = shapeGISectionsForStyle(verified.sections, u.style);
  const confidence = computeGIConfidence(u, plan, exec, verified.report, verified.sections);
  const evidence: GameIntelligenceEvidence[] = Object.values(exec.graph.facts).slice(0, 14).map(f => ({
    source: f.source,
    detail: `${f.label}: ${typeof f.value === 'number' && f.unit === '$' ? money(f.value) : String(f.value)}${f.certainty !== 'confirmed' ? ` (${f.certainty})` : ''}`
  }));
  // Failures already explained by the answer (a blocked option cannot be simulated, an empty
  // inventory has nothing to price) are not "missing evidence".
  const explainedFailure = (s: GIPlanStep) => (
    (s.tool === 'simulate_options' && !u.options.some(o => o.legal && o.intent))
    || (s.tool === 'market_state' && !u.entities.some(e => e.kind === 'resource') && Object.keys(world.player.inventory).length === 0)
  );
  const failed = plan.steps.filter(s => exec.results[s.id] && !exec.results[s.id].ok && !s.optional && s.tool !== 'conflict_scan' && !explainedFailure(s));
  if (failed.length && verified.sections.length) {
    verified.sections.push({ id: 'limits', heading: null, claims: [claim(`Some evidence was unavailable (${failed.map(f => exec.results[f.id].error || f.tool).slice(0, 2).join('; ')}), so this answer may be incomplete.`, 'caveat', 'confirmed', [])] });
  }
  if (!verified.sections.length) {
    verified.sections.push({ id: 'none', heading: null, claims: [claim('The game does not currently have enough information to answer that precisely.', 'caveat', 'confirmed', [])] });
  }
  const claimsFlat = verified.sections.flatMap(s => s.claims);
  const followButtons: GameIntelligenceButton[] = composed.followUps.map((f, i) => ({ id: `fu_${i}`, label: f, kind: 'ask', query: f, tone: 'secondary' }));
  const seenBtn = new Set<string>();
  const buttons = [...composed.buttons].filter(b => { const k = `${b.kind}:${b.label}`; if (seenBtn.has(k)) return false; seenBtn.add(k); return true; }).slice(0, 6);
  const answer: GameIntelligenceAnswer = {
    id: `gi_${plan.planId}_${context.exchanges}`,
    query,
    kind: composed.kind,
    title: composed.title,
    lines: sectionsToLines(verified.sections),
    evidence,
    buttons: [...buttons, ...followButtons],
    sourceSystems: Array.from(new Set(Object.values(exec.graph.facts).map(f => f.source))).slice(0, 6),
    grounded: composed.grounded && claimsFlat.some(c => c.kind !== 'caveat'),
    sections: verified.sections,
    gi: { queryType: u.queryType, confidence, confidenceLabel: giConfidenceLabel(confidence), fingerprint: world.fingerprint, freshness: 'current', planId: plan.planId, domainHashes: pickGIDomainHashes(world, plan.fingerprintDomains) }
  };
  if (composed.shape === 'clarification') answer.clarification = true;
  return {
    answer,
    context: updateGIContext(context, u, composed),
    diagnostics: diagBase(verified.report, confidence, false),
    plan,
    understanding: u,
    delegateToAskEngine: false
  };
}

/**
 * Async wrapper with a bounded freshness contract:
 *   1. build the answer from world snapshot A;
 *   2. if a state domain the plan depends on changed meanwhile, rebuild the answer ONCE from
 *      fresh snapshot B (a real recomputation — not a relabelled fingerprint);
 *   3. if it changed again, the answer is marked stale and loses its state-bound actions.
 * Applies to every path (delegated or not); there is never a recomputation loop.
 */
export async function runGameIntelligence(input: {
  query: string;
  world: GIWorld;
  context: GIConversationContext;
  askEngine?: (q: string) => Promise<AskGameResponse | null>;
  refreshWorld?: () => GIWorld;
  queryId?: string;
}): Promise<GIRunResult> {
  const runOnce = async (world: GIWorld): Promise<GIRunResult> => {
    let result = runGameIntelligenceCore(input.query, world, input.context, input.queryId);
    if (result.delegateToAskEngine) {
      let response: AskGameResponse | null = null;
      // The Ask-the-Game engine receives the recovered wording (typos fixed, corrections applied).
      const askText = result.understanding.repair?.rewrittenQuery || result.understanding.frame?.canonicalText || input.query;
      try { response = input.askEngine ? await input.askEngine(askText) : null; } catch { response = null; }
      const wrapped = buildAskEngineIntelligenceAnswer(input.query, response);
      const followUps = buildGIFollowUps(result.understanding, world, 'fact');
      wrapped.buttons = [...wrapped.buttons.filter(b => b.kind !== 'ask'), ...followUps.slice(0, 3).map((f, i) => ({ id: `fu_${i}`, label: f, kind: 'ask' as const, query: f, tone: 'secondary' as const }))];
      const conf = Math.max(0.05, Math.min(0.95, Number(response?.confidence ?? 0.3)));
      wrapped.gi = { queryType: result.understanding.queryType, confidence: conf, confidenceLabel: giConfidenceLabel(conf), fingerprint: world.fingerprint, freshness: 'current', planId: result.plan.planId, domainHashes: pickGIDomainHashes(world, result.plan.fingerprintDomains) };
      result = { ...result, answer: wrapped, diagnostics: { ...result.diagnostics, confidence: conf, steps: result.diagnostics.steps.map(s => s.tool === 'ask_engine' ? { ...s, status: response ? 'ok' : 'failed' } : s) } };
    } else if (result.understanding.memoryEvidence && input.askEngine) {
      // GI 2.1: Game Intelligence stays the synthesis layer; AI Memory (via Ask-the-Game, which enforces
      // visibility and permission rules) is one evidence provider for compound strategic questions.
      let response: AskGameResponse | null = null;
      try { response = await input.askEngine(result.understanding.effectiveQuery || input.query); } catch { response = null; }
      const text = response?.permissionRequired
        ? 'Details of what the rival AI has learned need permission (full memory inspection), so they are left out.'
        : response?.communication?.fallback === true ? '' // V10.1 (SECTION 20BH): the stock "nothing to report" line is not memory evidence
        : String(response?.mainAnswer || '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').slice(0, 280);
      if (text) {
        const memClaim = claim(text, response?.permissionRequired ? 'caveat' : 'inference', 'moderate', [], { derived: giNumbersIn(text).map(n => n.value) });
        const memSection: GIAnswerSection = { id: 'memory', heading: 'What the AI memory shows', claims: [memClaim] };
        result.answer.sections = [...(result.answer.sections || []), memSection];
        result.answer.lines = [...result.answer.lines, memClaim.text];
        result.answer.sourceSystems = Array.from(new Set([...result.answer.sourceSystems, 'AI Memory (Ask-the-Game)'])).slice(0, 7);
      }
    }
    return result;
  };
  const first = await runOnce(input.world);
  if (!input.refreshWorld) return first;
  const snapshotB = input.refreshWorld();
  if (!giWorldChangedFor(input.world, snapshotB, first.plan.fingerprintDomains)) return first;

  // Relevant state moved while analysing: recompute once from the fresh snapshot.
  const second = await runOnce(snapshotB);
  const snapshotC = input.refreshWorld();
  if (!giWorldChangedFor(snapshotB, snapshotC, second.plan.fingerprintDomains)) {
    if (second.answer.gi) {
      second.answer.gi.freshness = 'updated';
      second.answer.gi.freshnessNote = 'The game state changed while I was checking, so I rebuilt this answer from the latest state.';
    }
    second.diagnostics = { ...second.diagnostics, freshness: 'updated' };
    return second;
  }
  // Changed again: present the analysis, but never as current or actionable.
  second.answer.buttons = second.answer.buttons.filter(b => !GI_STATE_BOUND_BUTTON_KINDS.includes(b.kind));
  if (second.answer.gi) {
    second.answer.gi.freshness = 'stale';
    second.answer.gi.freshnessNote = 'The game state kept changing while I was checking — ask again for current advice.';
  }
  second.diagnostics = { ...second.diagnostics, freshness: 'stale' };
  return second;
}

/** Buttons whose meaning depends on the exact state they were computed from. */
export const GI_STATE_BOUND_BUTTON_KINDS: GameIntelligenceButtonKind[] = ['do', 'end_turn', 'take_over_turn'];

// ---- Dependency-aware fingerprints -------------------------------------------

export type GIFingerprintDomain = 'turn' | 'player' | 'world' | 'market' | 'projects' | 'contracts' | 'objectives' | 'assistance' | 'actors' | 'history'
  | 'team_strategy' | 'team_resources' | 'team_governance' | 'approvals' | 'memory' | 'scenarios' | 'strategy' | 'background';
export type GIFingerprintMap = Partial<Record<GIFingerprintDomain, string>>;
export const GI_FINGERPRINT_DOMAINS: GIFingerprintDomain[] = ['turn', 'player', 'world', 'market', 'projects', 'contracts', 'objectives', 'assistance', 'actors', 'history', 'team_strategy', 'team_resources', 'team_governance', 'approvals', 'memory', 'scenarios', 'strategy', 'background'];

/** Which state domains each grounded tool reads. 'turn' (actor/turn/day) is always included. */
const GI_TOOL_FINGERPRINT_DOMAINS: Record<GIToolName, GIFingerprintDomain[]> = {
  player_state: ['player', 'assistance'],
  objective_state: ['objectives'],
  control_state: ['assistance'],
  region_state: ['world', 'player'],
  market_state: ['market', 'player'],
  project_state: ['projects', 'player'],
  contract_state: ['contracts', 'player'],
  actor_state: ['actors'],
  observed_history: ['history'],
  rank_actions: ['objectives', 'player'],
  plan_sequence: ['objectives', 'player', 'assistance'],
  validate_options: ['player', 'world'],
  affordability: ['player', 'projects', 'assistance'],
  simulate_options: ['player', 'world', 'market'],
  economy_scan: ['player', 'market', 'projects'],
  threat_scan: ['world', 'actors'],
  conflict_scan: ['objectives', 'assistance'],
  settings_search: ['assistance'],
  system_state: ['assistance', 'actors', 'team_strategy', 'team_resources', 'team_governance', 'approvals', 'scenarios'],
  team_state: ['team_strategy', 'team_resources', 'team_governance', 'approvals', 'actors', 'world', 'player'],
  gi3_state: ['strategy', 'player', 'world', 'projects', 'contracts', 'team_strategy', 'team_resources'],
  bg_state: ['background', 'strategy', 'player', 'world', 'actors', 'contracts', 'team_strategy'],
  si_state: ['assistance', 'team_strategy', 'team_resources', 'history'],
  dn_state: ['actors', 'world', 'player', 'history', 'strategy'],
  // World reactions derive from canonical changes in these domains (not from ledger/notification churn).
  swr_state: ['actors', 'world', 'player', 'strategy', 'contracts'],
  lr_state: ['world', 'projects', 'contracts', 'market', 'strategy'],
  rf_state: ['world', 'projects', 'contracts', 'strategy', 'actors'],
  ask_engine: GI_FINGERPRINT_DOMAINS
};

export function giPlanFingerprintDomains(steps: GIPlanStep[], u: GIQueryUnderstanding): GIFingerprintDomain[] {
  const set = new Set<GIFingerprintDomain>(['turn']);
  // The Ask-the-Game step depends on what was asked (intent), not on the whole game.
  steps.forEach(s => (s.tool === 'ask_engine' ? giAskIntentFingerprintDomains(u.askIntent) : (GI_TOOL_FINGERPRINT_DOMAINS[s.tool] || GI_FINGERPRINT_DOMAINS)).forEach(d => set.add(d)));
  if (u.options.length) { set.add('player'); set.add('world'); }
  if (u.primary === 'control' || u.primary === 'control_explain') set.add('assistance');
  if (u.primary === 'ask_engine') giAskIntentFingerprintDomains(u.askIntent).forEach(d => set.add(d));
  if (u.primary === 'teammate_status') { set.add('team_strategy'); set.add('team_resources'); }
  if (u.memoryEvidence) set.add('memory');
  return GI_FINGERPRINT_DOMAINS.filter(d => set.has(d));
}

/**
 * What an Ask-the-Game answer depends on. A static rules question does not go stale because a
 * market price moved; team and memory questions track their own systems; unknown intents stay
 * conservative (everything).
 */
export function giAskIntentFingerprintDomains(intent: AskGameIntent): GIFingerprintDomain[] {
  switch (intent) {
    case 'GAME_RULES': case 'GENERAL_HELP': return ['assistance', 'scenarios'];
    case 'SETTINGS_INSPECT': case 'SETTINGS_SEARCH': case 'AUTOMODE_EXPLAIN': return ['assistance'];
    case 'MARKET_PRICES': return ['market', 'player'];
    case 'REGION_INFO': case 'WHY_REGION': case 'DOMINANCE_TRACKER': return ['world', 'player', 'actors'];
    case 'CONTRACT_INSPECT': return ['contracts', 'player'];
    case 'INFRASTRUCTURE_STATUS': return ['projects', 'player'];
    case 'EXPEDITION_STATUS': return ['player', 'scenarios'];
    case 'CREDIT_LOAN_STATUS': case 'ECONOMY_DIAGNOSE': case 'PLAYER_STATUS': case 'AFFORDABILITY_CHECK': return ['player', 'market', 'assistance'];
    case 'GOVERNANCE_INSPECT': return ['team_governance', 'approvals'];
    case 'TEAMMATE_DIAGNOSE': case 'TEAM_PLAN_UPDATE': case 'PLAN_STATUS': case 'PLAN_CHANGE': case 'CURRENT_PLAN':
      return ['team_strategy', 'team_resources', 'team_governance', 'approvals', 'actors'];
    case 'MEMORY_RECALL': case 'RELATIONSHIP_EXPLAIN': case 'STRATEGIC_PATTERN': case 'DECISION_MEMORY': case 'PLAYSTYLE_LEARNED': case 'RIVAL_RECENT': case 'RIVAL_PREDICT':
      return ['memory', 'actors', 'history'];
    case 'ACTIVITY_LEDGER': case 'REPLAY_BRANCH_QUERY': return ['history'];
    case 'AUTOMODE_INSPECT': case 'AUTOMODE_SIMULATE': case 'AUTOMODE_GOAL_PROMPT': return ['assistance', 'player', 'objectives'];
    default: return GI_FINGERPRINT_DOMAINS;
  }
}

/** Stable per-domain hashes from compact, already-extracted state slices (never the whole game state). */
export function buildGIDomainFingerprints(slices: Partial<Record<GIFingerprintDomain, unknown>>): GIFingerprintMap {
  const out: GIFingerprintMap = {};
  GI_FINGERPRINT_DOMAINS.forEach(d => {
    if (slices[d] === undefined) return;
    let text = '';
    try { text = JSON.stringify(slices[d]); } catch { text = String(slices[d]); }
    out[d] = giHash(text);
  });
  return out;
}

export function composeGIFingerprint(map: GIFingerprintMap): string {
  return giHash(GI_FINGERPRINT_DOMAINS.map(d => `${d}:${map[d] ?? ''}`).join('|'));
}

export function pickGIDomainHashes(world: GIWorld, domains: GIFingerprintDomain[]): GIFingerprintMap | undefined {
  if (!world.fingerprints) return undefined;
  const out: GIFingerprintMap = {};
  domains.forEach(d => { if (world.fingerprints![d] !== undefined) out[d] = world.fingerprints![d]; });
  return out;
}

/** True when any domain the answer depends on differs between two snapshots. */
export function giWorldChangedFor(a: GIWorld, b: GIWorld, domains: GIFingerprintDomain[]): boolean {
  if (a.fingerprints && b.fingerprints) return domains.some(d => (a.fingerprints![d] ?? '') !== (b.fingerprints![d] ?? ''));
  return a.fingerprint !== b.fingerprint;
}

/**
 * Freshness check used at render time: an answer built on an older state must not offer state-bound
 * actions. With per-domain hashes only the domains the answer read are compared.
 */
export function isGIAnswerStale(answer: GameIntelligenceAnswer, current: string | GIFingerprintMap | null | undefined): boolean {
  if (!answer.gi) return false;
  if (answer.gi.freshness === 'stale') return true;
  if (!current) return false;
  if (typeof current !== 'string' && answer.gi.domainHashes && Object.keys(answer.gi.domainHashes).length) {
    return (Object.keys(answer.gi.domainHashes) as GIFingerprintDomain[]).some(d => (current[d] ?? '') !== answer.gi!.domainHashes![d]);
  }
  const composite = typeof current === 'string' ? current : composeGIFingerprint(current);
  return Boolean(answer.gi.fingerprint && composite && answer.gi.fingerprint !== composite);
}

// ----------------------------------------------------------------------------
// 12. GAME INTELLIGENCE 2.0 SELF-TESTS (deterministic fixture world)
// ----------------------------------------------------------------------------


// ----------------------------------------------------------------------------
// 13. GAME INTELLIGENCE 2.1 — NATURAL LANGUAGE SELF-TESTS
// ----------------------------------------------------------------------------
// Paraphrase, permutation, noise, typo-mutation, shorthand, negation, quantity, temporal,
// conditional, correction, ambiguity, control-safety and freshness tests. Deterministic: fixed
// fixtures, fixed mutations, bounded permutations — never random.


