// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useRef, useState } from 'react';
import {
  type AiMemoriesByActor, applyAiMemoryInfluence, describeSuggestedActionOutcome, migrateCommunicationState, planToActiveDirectives,
  resolveAiMemoryActorId, sanitizeTeamStrategicPlansByTeam, type TeamStrategicPlan,
} from '../rival/memory';
import {
  ADJACENT_REGIONS, AI_DIFFICULTY_PROFILES, AI_SAFETY_BUFFER, CHARACTERS, CRAFTING_RECIPES, EQUIPMENT_SHOP_REGIONS, GAME_VERSION, MAX_INVENTORY,
  MINIMUM_WAGER, type NOTIFICATION_TYPES, REGIONAL_INVESTMENTS, REGIONAL_RESOURCES, REGIONS, SABOTAGE_ACTIONS, SHOP_ITEMS, WIN_METRIC_PROFILES,
} from '../data/regions-challenges-goods';
import {
  type CanonicalGameState, canonicalStateFromLiveRuntime, computeDynamicReserve, computeEconomicPhase, type GameAction, type GameModeSelection,
  isTravelBlocked, reduceGameAction, type WinMetric,
} from '../data/types';
import { cloneAiEvaluationFactorsV63, createDefaultGameSettings } from '../data/default-settings';
import {
  type ActorAdaptiveEffectState, type ActorAiPlan, type ActorDecisionOverview, type ActorRelationshipLabel, type AiDecisionCompactSummary,
  type AiStrategyLabScorePreview, type DecisionContribution, type DecisionMetricsSnapshot, type DecisionScoreStage, type DecisionSettingVisibilityState,
  type DecisionTimelinePoint, GameplayRngRegistry, type NotificationType, type PriorityDomain, type PriorityResolutionEntry, resetGuardianInterfaceLayout,
  resetGuardianInterfacePosition, setRngMasterSeed, type TeamAdaptiveSourceSnapshot, type TeamBrainContextV63, type TeamMessage,
  type TeamModeAiSystemProfile, type TeamScoreBreakdown, type TeamState,
} from '../core/helpers';
import {
  type Debuff, type GameSettingsState, GUARDIAN_RISK_CATEGORIES, type GuardianAiProtectionLevel, type GuardianAiResponseMode, type GuardianAiSettings,
  type GuardianEvaluatorToggles, type GuardianRiskCategory, type GuardianRiskSeverity,
} from '../saves/save-load-replay';
import { type ActorState, applyV63AiOverlays, createActorSnapshot, isCompetitiveModeSelection, type PlayerStateSnapshot, TEAM_OPPONENT_ID, TEAM_PLAYER_ID } from '../rules/actions-and-reducer';
import { getActorStats, selectControlledRegions, selectTeamMoney, selectTeamNetWorth } from '../rules/economy-and-teams';
import {
  ASK_GAME_INTENT_REGISTRY, type AskGameAnswerCardProps, AskGameDeepLinkButton, type AskGameEvidenceBundle, AskGameEvidenceToggle, type AskGameIntent,
  type AskGameIntentCategory, AskGamePromptChips, type GuardianActiveSessionOverride, type GuardianAlternativeAction, type GuardianConfirmationToken,
  type GuardianDetectedRisk, type GuardianEvaluationContext, type GuardianEvaluationResult, type GuardianFailureMode, type GuardianFalsePositiveFeedback,
  type GuardianProjectedConsequence, type GuardianReplayEvent, initialGameState, isGuardianRiskOverridden,
} from '../rival/decision-systems';
import {
  computeDeterministicHash, computeGuardianRiskDeduplicationKey, computeStateHash, createGuardianConfirmationToken, dispatchGuardianLedgerEvent,
  evaluateBankruptcyLiquidityRisk, extractActorState, getGuardianFalsePositiveSensitivityAdjustment, GUARDIAN_CACHE_MAX_SIZE, GUARDIAN_EVALUATION_CACHE,
  hashNormalizedPayload, recordGuardianReplayEvent, safeExecuteGuardianEvaluator, shouldSuppressGuardianWarning,
} from '../rival/governance';
import { evaluateContractRisk, evaluateExpeditionRisk, evaluateInfrastructureRisk, evaluateTravelRisk } from '../screens/automation-and-advanced';
import { evaluateNeutralMatchVictory } from '../assistants/guardian';
import { getActorById } from '../assistants/command-center';
import { type EconomicPhase } from '../assistants/strategy-planner';
import { globalUISurfaceManager, useGlobalUISurfaceManager, WidgetConflictStatusOverlay } from '../screens/shared-parts';
import { type CounterfactualEvaluation } from '../assistants/team-oversight';
import { type AskGameDrawerProps } from '../screens/feature-parts';
import {
  evaluateEconomicGeographyGuardian, evaluateGI3StrategyRisk, evaluateHouseholdsGuardianContext, evaluateNationalPriorityGuardian,
  evaluatePublicFinanceGuardianContext, evaluateStateCapacityGuardian, evaluateSystemicRiskGuardian,
} from './game-intelligence-3';
import { v95WithIsolatedGlobals } from '../saves/stability-and-release-checks';
import { type ClassicAiLiveHooks, classicAiProposable } from '../rival/match-flow';
import { pickV100RivalDecision, v100RivalDifficulty } from '../data/foundations-v100';
import { V101_RIVAL_LADDER } from '../rival/parity-and-recap';
import { v101ScrollBehavior } from '../screens/play-screen-v101';
import { v101GuardianKeyApplies, v101GuardianStateKey } from './advice-you-can-trust';
import { isKernelMatch } from '../data/foundations-v113';
import { V115_RULES_VERSION, v115TermsForNewMatch } from '../data/foundations-v115';
import { kernelTalentsOf } from '../../kernel/state';
import { KernelQuotes } from '../play/kernel-quotes';
import { kernelReduceTurnEnd } from '../play/kernel-reduce';
// </imports>
// ============================================================================
// SECTION 12: ASK THE GAME AI
// ============================================================================
export interface AskGameAnswerCard {
  id: string;
  intent: AskGameIntent;
  title: string;
  summary: string;
  bullets: string[];
  actionRecommendation?: {
    actionId: string;
    description: string;
    apCost: number;
    affordable: boolean;
  };
  evidenceBundle: AskGameEvidenceBundle;
  suggestedPromptChips: string[];
}

export const AskGameAnswerCard: React.FC<AskGameAnswerCardProps> = ({
  response,
  onApplyDeepLink,
  onSelectChip
}) => {
  const category = ASK_GAME_INTENT_REGISTRY[response.intent]?.category || 'system';

  const categoryThemeMap: Record<AskGameIntentCategory, { border: string; bg: string; text: string; badge: string }> = {
    rules: { border: 'border-blue-500/40', bg: 'from-blue-950/30 via-gray-900 to-gray-950', text: 'text-blue-300', badge: 'bg-blue-950 text-blue-300 border-blue-800' },
    status: { border: 'border-cyan-500/40', bg: 'from-cyan-950/30 via-gray-900 to-gray-950', text: 'text-cyan-300', badge: 'bg-cyan-950 text-cyan-300 border-cyan-800' },
    region: { border: 'border-teal-500/40', bg: 'from-teal-950/30 via-gray-900 to-gray-950', text: 'text-teal-300', badge: 'bg-teal-950 text-teal-300 border-teal-800' },
    economy: { border: 'border-emerald-500/40', bg: 'from-emerald-950/30 via-gray-900 to-gray-950', text: 'text-emerald-300', badge: 'bg-emerald-950 text-emerald-300 border-emerald-800' },
    action: { border: 'border-purple-500/40', bg: 'from-purple-950/30 via-gray-900 to-gray-950', text: 'text-purple-300', badge: 'bg-purple-950 text-purple-300 border-purple-800' },
    governance: { border: 'border-amber-500/40', bg: 'from-amber-950/30 via-gray-900 to-gray-950', text: 'text-amber-300', badge: 'bg-amber-950 text-amber-300 border-amber-800' },
    settings: { border: 'border-indigo-500/40', bg: 'from-indigo-950/30 via-gray-900 to-gray-950', text: 'text-indigo-300', badge: 'bg-indigo-950 text-indigo-300 border-indigo-800' },
    history: { border: 'border-slate-500/40', bg: 'from-slate-950/30 via-gray-900 to-gray-950', text: 'text-slate-300', badge: 'bg-slate-950 text-slate-300 border-slate-800' },
    system: { border: 'border-rose-500/40', bg: 'from-rose-950/30 via-gray-900 to-gray-950', text: 'text-rose-300', badge: 'bg-rose-950 text-rose-300 border-rose-800' }
  };

  const theme = categoryThemeMap[category] || categoryThemeMap.system;

  return (
    <div className={`rounded-2xl border ${theme.border} bg-gradient-to-b ${theme.bg} p-4 space-y-4 shadow-xl`}>
      {/* Header Badge & Intent */}
      <div className="flex items-center justify-between border-b border-gray-800/80 pb-2.5">
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full border text-xs font-mono font-semibold uppercase ${theme.badge}`}>
            {response.intent}
          </span>
          <span className="text-xs text-gray-400 font-medium">Category: {category}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400 font-mono">
          <span>Confidence:</span>
          <span className="font-bold text-gray-200">{Math.round((response.confidence ?? 0.85) * 100)}%</span>
        </div>
      </div>

      {/* Main Answer Content */}
      <div className="text-sm text-gray-200 leading-relaxed whitespace-pre-line font-sans space-y-2">
        {response.mainAnswer}
      </div>

      {/* State Change Preview Cards */}
      {response.previewCards && response.previewCards.length > 0 && (
        <div className="space-y-2 pt-1">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1">
            <span>📊</span> State Mutation Preview Cards
          </span>
          <div className="grid grid-cols-1 gap-2">
            {response.previewCards.map((card, idx) => (
              <div key={idx} className="p-3 bg-gray-950/80 border border-gray-800 rounded-xl space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gray-200">{card.title}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    card.impactRating === 'positive' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                    card.impactRating === 'negative' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                    'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}>
                    {card.impactRating} Impact
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 p-2 bg-gray-900/60 rounded-lg text-[11px]">
                  <div>
                    <span className="text-gray-500 block font-mono">BEFORE STATE</span>
                    <pre className="text-gray-300 font-mono text-[10px] overflow-x-auto">{JSON.stringify(card.beforeState, null, 1)}</pre>
                  </div>
                  <div>
                    <span className="text-gray-500 block font-mono">AFTER STATE</span>
                    <pre className="text-emerald-400 font-mono text-[10px] overflow-x-auto">{JSON.stringify(card.afterState, null, 1)}</pre>
                  </div>
                </div>
                <ul className="list-disc list-inside text-gray-300 space-y-0.5 text-[11px]">
                  {card.diffSummary?.map((diff, dIdx) => (
                    <li key={dIdx}>{diff}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grounded Evidence Toggle Accordion */}
      {response.evidenceBundle && (
        <AskGameEvidenceToggle evidenceBundle={response.evidenceBundle} />
      )}

      {/* Footer Deep Link Action & Follow-ups */}
      <div className="pt-2 border-t border-gray-800/80 space-y-3">
        {response.deepLink && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Quick Navigation:</span>
            <AskGameDeepLinkButton deepLink={response.deepLink} onApplyDeepLink={onApplyDeepLink} />
          </div>
        )}

        {response.suggestedFollowUps && response.suggestedFollowUps.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Suggested Follow-ups:</span>
            <div className="flex flex-wrap gap-1.5">
              {response.suggestedFollowUps.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectChip && onSelectChip(chip)}
                  className="bg-gray-900 hover:bg-indigo-900/80 text-indigo-200 hover:text-white text-xs px-2.5 py-1 rounded-full border border-indigo-500/30 hover:border-indigo-400 transition"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 6. MAIN SLIDE-OUT DRAWER COMPONENT
// ----------------------------------------------------------------------------

export const AskGameDrawer: React.FC<AskGameDrawerProps> = ({
  isOpen,
  onClose,
  queryInput,
  setQueryInput,
  conversationHistory,
  isProcessing,
  activeResponse,
  submitQuery,
  clearHistory,
  applyDeepLink,
  activeTab,
  setActiveTab,
  gameState,
  gameSettings,
  currentRegion,
  currentDay,
  speakerOptions,
  selectedSpeakerId,
  onSelectSpeaker,
  activeTeamPlan,
  onCreateOrUpdatePlan,
  onSetPlanStatus,
  onSuggestedAction,
  autonomyLevel
}) => {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [planDraft, setPlanDraft] = useState('Build our economy in NSW, but keep enough money to defend Victoria');

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: v101ScrollBehavior() }); // V10.1 (SECTION 20BF): was 'smooth' even with Reduce Motion on
    }
  }, [conversationHistory, isOpen, activeTab, isProcessing]);

  if (!isOpen) return null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault?.();
    if (queryInput.trim() && !isProcessing) {
      submitQuery(queryInput);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault?.();
      handleFormSubmit(e);
    }
  };

  return (
    <div className="fixed inset-0 overflow-hidden flex justify-end bg-black/50 backdrop-blur-xs transition-opacity duration-300" style={{ zIndex: globalUISurfaceManager.getZIndex("ask_game_ai") }}>
      {/* Slide-out Drawer Panel */}
      <div className="w-[540px] max-w-full h-full bg-gray-900 text-white shadow-2xl border-l border-gray-800 flex flex-col transform transition-transform duration-300 translate-x-0">
        
        {/* Drawer Header */}
        <div className="p-4 border-b border-gray-800 bg-gray-950 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-lg">
                🤖
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-100 flex items-center gap-2">
                  Ask the Game AI
                  <span className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-mono uppercase">
                    Grounded AI Engine
                  </span>
                </h2>
                <p className="text-xs text-gray-400">Natural language rules, economy & tactics assistant</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={clearHistory}
                title="Clear Message History"
                className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition text-xs"
              >
                🗑️
              </button>
              <button
                onClick={onClose}
                title="Close Drawer (Esc)"
                className="p-1.5 rounded-lg bg-gray-800 hover:bg-rose-900/60 text-gray-400 hover:text-rose-200 transition text-sm font-bold"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Sub-Nav Tabs */}
          <div className="flex items-center gap-1 bg-gray-900 p-1 rounded-xl border border-gray-800 text-xs">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition ${activeTab === 'chat' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
            >
              💬 Conversation ({conversationHistory.length})
            </button>
            <button
              onClick={() => setActiveTab('prompt_chips')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition ${activeTab === 'prompt_chips' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
            >
              💡 Chips
            </button>
            <button
              onClick={() => setActiveTab('intelligence')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition ${activeTab === 'intelligence' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
            >
              🧠 Intel
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition ${activeTab === 'history' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
            >
              📜 Log
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition ${activeTab === 'settings' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
            >
              ⚙️ Settings
            </button>
          </div>
        </div>

        {/* Drawer Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-950/40">
          {activeTab === 'chat' && (
            <>
              {conversationHistory.length === 0 ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-indigo-950/60 border border-indigo-500/30 flex items-center justify-center text-3xl mx-auto">
                    ✨
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-gray-200">How can I assist your turn strategy?</h3>
                    <p className="text-xs text-gray-400 max-w-xs mx-auto">
                      Ask about rules, economy diagnosis, regional status, or optimal action recommendations.
                    </p>
                  </div>
                  <AskGamePromptChips
                    onSelectChip={(chip) => submitQuery(chip)}
                    currentRegion={currentRegion}
                    currentTurn={currentDay}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  {conversationHistory.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-1`}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                        <span className="font-semibold">{msg.sender === 'user' ? 'You' : 'AskGame AI'}</span>
                        <span>•</span>
                        <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>

                      {msg.sender === 'user' ? (
                        <div className="bg-indigo-600 text-white px-4 py-2.5 rounded-2xl rounded-tr-xs text-sm max-w-[85%] shadow-md">
                          {msg.text}
                        </div>
                      ) : msg.answerCard ? (
                        <div className="w-full">
                          <AskGameAnswerCard
                            response={{
                              responseId: msg.answerCard.id,
                              queryId: msg.answerCard.evidenceBundle?.queryId || msg.id,
                              intent: msg.classifiedIntent || msg.answerCard.intent,
                              mainAnswer: msg.text,
                              confidence: msg.confidence || 0.9,
                              evidenceBundle: msg.answerCard.evidenceBundle,
                              previewCards: [],
                              suggestedFollowUps: msg.answerCard.suggestedPromptChips,
                              deepLink: msg.response?.deepLink
                            }}
                            onApplyDeepLink={applyDeepLink}
                            onSelectChip={(chip) => submitQuery(chip)}
                          />
                        </div>
                      ) : (
                        <div className="bg-gray-900 border border-gray-800 text-gray-200 px-4 py-3 rounded-2xl rounded-tl-xs text-sm max-w-[95%] shadow-md whitespace-pre-line">
                          {msg.text}
                        </div>
                      )}
                    </div>
                  ))}

                  {isProcessing && (
                    <div className="flex items-center gap-3 p-4 bg-gray-900/80 rounded-2xl border border-indigo-500/30 text-indigo-300 text-xs animate-pulse">
                      <svg className="animate-spin h-5 w-5 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Evaluating rules, resolving entities & grounding evidence...</span>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </>
          )}

          {activeTab === 'prompt_chips' && (
            <AskGamePromptChips
              onSelectChip={(chip) => {
                setActiveTab('chat');
                submitQuery(chip);
              }}
              currentRegion={currentRegion}
              currentTurn={currentDay}
            />
          )}

          {activeTab === 'intelligence' && (() => {
            const comms = migrateCommunicationState(gameState?.aiCommunication);
            const warnings = comms.messages.filter(row => row.kind === 'warning' || row.kind === 'team_request').slice(-8).reverse();
            const latest = comms.messages.slice(-1)[0] || activeResponse?.communication;
            const suggested = (latest?.suggestedActions || []).filter(Boolean);
            const speakers = speakerOptions?.length ? speakerOptions : [{ id: 'ai', label: 'AI Opponent' }];
            return (
              <div className="space-y-4 text-xs">
                <div className="p-3 bg-gray-900 border border-indigo-800/40 rounded-xl space-y-2">
                  <div className="font-semibold text-gray-200">Selected speaker</div>
                  <select
                    value={selectedSpeakerId || comms.selectedSpeakerId || speakers[0]?.id || 'ai'}
                    onChange={(event) => onSelectSpeaker?.(event.target.value)}
                    className="w-full bg-slate-950 text-white rounded px-2 py-1.5 border border-gray-800"
                  >
                    {speakers.map(speaker => (
                      <option key={speaker.id} value={speaker.id}>{speaker.label}</option>
                    ))}
                  </select>
                  <div className="text-gray-500">Autonomy: {autonomyLevel || gameSettings?.aiCommunicationAutonomyLevel || 'advisory'}. Advisory never executes. Assisted needs approval. Delegated still uses Co-Pilot caps.</div>
                </div>
                <div className="p-3 bg-gray-900 border border-gray-800 rounded-xl space-y-2">
                  <div className="font-semibold text-gray-200">Team strategic plan</div>
                  {activeTeamPlan ? (
                    <div className="space-y-1 text-gray-300">
                      <div><span className="text-gray-500">Status:</span> {activeTeamPlan.status}</div>
                      <div><span className="text-gray-500">Primary:</span> {activeTeamPlan.primaryObjective}</div>
                      {activeTeamPlan.secondaryObjective && <div><span className="text-gray-500">Secondary:</span> {activeTeamPlan.secondaryObjective}</div>}
                      <div><span className="text-gray-500">Regions:</span> {activeTeamPlan.regions.join(', ') || 'none'}</div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button className="px-2 py-1 rounded bg-gray-800" onClick={() => onSetPlanStatus?.('paused')}>Pause</button>
                        <button className="px-2 py-1 rounded bg-gray-800" onClick={() => onSetPlanStatus?.('active')}>Resume</button>
                        <button className="px-2 py-1 rounded bg-gray-800" onClick={() => onSetPlanStatus?.('completed')}>Complete</button>
                        <button className="px-2 py-1 rounded bg-rose-900/60" onClick={() => onSetPlanStatus?.('cancelled')}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-500">No player-authored team plan yet. This does not replace competitive AI plans or Overseer directives.</div>
                  )}
                  <textarea
                    value={planDraft}
                    onChange={(event) => setPlanDraft(event.target.value)}
                    className="w-full bg-slate-950 text-white rounded px-2 py-1.5 border border-gray-800 min-h-[72px]"
                  />
                  <button
                    className="px-3 py-1.5 rounded bg-indigo-700 text-white"
                    onClick={() => onCreateOrUpdatePlan?.(planDraft)}
                  >
                    {activeTeamPlan ? 'Update plan' : 'Create plan'}
                  </button>
                </div>
                <div className="p-3 bg-gray-900 border border-amber-800/40 rounded-xl space-y-2">
                  <div className="font-semibold text-gray-200">Recent warnings</div>
                  {warnings.length === 0 ? (
                    <div className="text-gray-500">No proactive warnings this match.</div>
                  ) : warnings.map(row => (
                    <div key={row.id} className="border border-gray-800 rounded-lg p-2 space-y-1">
                      <div className="text-amber-200">{row.text}</div>
                      <div className="text-gray-500">Turn {row.turn} • {row.stance}</div>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-gray-900 border border-gray-800 rounded-xl space-y-2">
                  <div className="font-semibold text-gray-200">Evidence</div>
                  {(latest?.evidence || []).length === 0 ? (
                    <div className="text-gray-500">No evidence attached to the latest answer.</div>
                  ) : latest!.evidence.map((row, idx) => (
                    <div key={`${row.referenceId || row.summary}-${idx}`} className="text-gray-300">
                      {row.type}: {row.summary}{row.referenceId ? ` (${row.referenceId})` : ''}
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-gray-900 border border-emerald-800/40 rounded-xl space-y-2">
                  <div className="font-semibold text-gray-200">Suggested actions</div>
                  {suggested.length === 0 ? (
                    <div className="text-gray-500">No pending suggested actions.</div>
                  ) : suggested.map(action => (
                    <div key={action.id} className="border border-gray-800 rounded-lg p-2 space-y-1">
                      <div>{action.label} • {action.status}</div>
                      <div className="text-gray-500">{describeSuggestedActionOutcome(action)}</div>
                      {action.status === 'proposed' && (
                        <div className="flex gap-1.5">
                          <button className="px-2 py-1 rounded bg-emerald-800 text-white" onClick={() => onSuggestedAction?.(action, 'approve')}>Approve</button>
                          <button className="px-2 py-1 rounded bg-gray-800" onClick={() => onSuggestedAction?.(action, 'reject')}>Reject</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {activeTab === 'history' && (
            <div className="space-y-3 text-xs">
              <h3 className="font-semibold text-gray-300 uppercase tracking-wider">Session Activity Ledger</h3>
              {conversationHistory.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No queries logged yet in this session.</p>
              ) : (
                conversationHistory.map((m, idx) => (
                  <div key={m.id || idx} className="p-3 bg-gray-900 border border-gray-800 rounded-xl space-y-1">
                    <div className="flex justify-between text-gray-400 font-mono text-[10px]">
                      <span>{m.sender.toUpperCase()}</span>
                      <span>{new Date(m.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-gray-200">{m.text}</p>
                    {m.classifiedIntent && (
                      <span className="inline-block bg-indigo-950 text-indigo-300 text-[10px] px-2 py-0.5 rounded font-mono">
                        Intent: {m.classifiedIntent} ({Math.round((m.confidence || 0) * 100)}%)
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-4 text-xs">
              <h3 className="font-semibold text-gray-300 uppercase tracking-wider">AI Assistant Settings</h3>
              <div className="space-y-3 bg-gray-900 p-3.5 rounded-xl border border-gray-800">
                <div className="flex items-center justify-between">
                  <span>Grounded Confidence Threshold</span>
                  <span className="font-mono text-indigo-400 font-bold">70%</span>
                </div>
                <input type="range" min="50" max="95" defaultValue="70" className="w-full accent-indigo-500" />
                <div className="flex items-center justify-between pt-2">
                  <span>Show State Mutation Preview Cards</span>
                  <input type="checkbox" defaultChecked className="accent-indigo-500" />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span>Enable Auto-Scroll on Answers</span>
                  <input type="checkbox" defaultChecked className="accent-indigo-500" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer Input Box */}
        <form onSubmit={handleFormSubmit} className="p-3.5 border-t border-gray-800 bg-gray-950 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask rules, economy, best moves, regions..."
              disabled={isProcessing}
              className="flex-1 bg-gray-900 border border-gray-800 hover:border-gray-700 focus:border-indigo-500 focus:outline-none text-white text-xs px-3.5 py-2.5 rounded-xl shadow-inner placeholder-gray-500 transition"
            />

            <button
              type="submit"
              disabled={!queryInput.trim() || isProcessing}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-md transition flex items-center gap-1.5"
            >
              <span>Ask</span>
              <span>➔</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-gray-500 px-1">
            <span>Press <kbd className="bg-gray-800 px-1 py-0.5 rounded text-gray-300 font-mono">Enter</kbd> to submit</span>
            <span className="text-indigo-400 font-mono">Australia Game AI v7.2</span>
          </div>
        </form>

      </div>
    </div>
  );
};


export function evaluateInventoryResourceEquipmentRisk(
  context: GuardianEvaluationContext
): readonly GuardianDetectedRisk[] {
  const risks: GuardianDetectedRisk[] = [];
  const normAction = context.actionType.toLowerCase();
  const payload = context.actionPayload || {};

  // Rule 1: Selling / Discarding Legendary or Epic Relics
  if (['sell_resources', 'sell', 'discard_item', 'sell_equipment'].includes(normAction)) {
    const rarity = typeof payload.rarity === 'string' ? payload.rarity.toLowerCase() : '';
    const itemName = typeof payload.itemName === 'string' ? payload.itemName : typeof payload.item === 'string' ? payload.item : 'Relic';

    if (['epic', 'legendary', 'artifact', 'relic'].includes(rarity) || normAction === 'sell_equipment' && payload.isRelic) {
      risks.push({
        id: `risk_relic_sale_${context.actorId}_t${context.turn}_${itemName}`,
        category: 'inventory',
        severity: 'serious',
        title: 'Irreversible Rare Relic Sale',
        description: `Selling or discarding ${rarity.toUpperCase()} item '${itemName}'. Relics grant unique passive bonuses and cannot be easily repurchased.`,
        evidence: [`Item: '${itemName}'`, `Rarity: ${rarity || 'unique'}`],
        assumptions: ['Relic sale is permanent and non-refundable.'],
        probability: 0.85,
        estimatedImpact: 2000,
        confidence: 0.90,
        reversible: false,
        immediate: true,
        triggeredSettingKeys: ['evaluators.inventory'],
        systemIds: ['inventory', 'relics'],
      });
    }
  }

  return risks;
}

/**
 * Requirement #20: Action-Token & Turn-End Protection Evaluator
 */
export function evaluateActionTokenTurnEndRisk(
  context: GuardianEvaluationContext
): readonly GuardianDetectedRisk[] {
  const risks: GuardianDetectedRisk[] = [];
  const normAction = context.actionType.toLowerCase();

  // Rule 1: Ending Turn with Expiring Contracts
  if (normAction === 'end_turn') {
    const gs = context.gameState as Record<string, unknown>;
    const regionalContracts = (gs?.regionalContracts || {}) as Record<string, Record<string, unknown>>;
    const activeContractIds = context.activeContracts;

    activeContractIds.forEach((cId) => {
      const contract = regionalContracts[cId];
      if (contract && contract.status === 'active') {
        const turnsRemaining = typeof contract.turnsRemaining === 'number' ? contract.turnsRemaining : 2;
        const isFulfilled = Boolean(contract.isFulfilled);

        if (!isFulfilled && turnsRemaining <= 1 && context.currentActionTokens >= 1) {
          const title = typeof contract.title === 'string' ? contract.title : cId;
          risks.push({
            id: `risk_turnend_contract_${context.actorId}_t${context.turn}_${cId}`,
            category: 'turn_end',
            severity: 'critical',
            title: 'Expiring Contract Left Unfulfilled on Turn End',
            description: `Ending turn while contract '${title}' expires at start of next day and remaining AP could be used to complete it.`,
            evidence: [
              `Contract: '${title}'`,
              `Turns remaining: ${turnsRemaining}`,
              `Available AP: ${Number.isFinite(context.currentActionTokens) ? context.currentActionTokens : 'no limit'}`,
            ],
            assumptions: ['Next turn transition will trigger contract failure penalty.'],
            probability: 0.95,
            estimatedImpact: 1000,
            confidence: 0.95,
            reversible: false,
            immediate: true,
            triggeredSettingKeys: ['evaluators.turnEnd', 'evaluators.actionTokens'],
            systemIds: ['contracts', 'action_tokens'],
          });
        }
      }
    });

    // Rule 2: Unspent Action Points Warning
    if (Number.isFinite(context.currentActionTokens) && context.currentActionTokens > 1) { // V11.1: without an action limit nothing is lost (it said "Infinity unused Action Points")
      risks.push({
        id: `risk_unspent_ap_${context.actorId}_t${context.turn}`,
        category: 'action_tokens',
        severity: 'caution',
        title: 'Unspent Action Points Warning',
        description: `Ending turn with ${context.currentActionTokens} unused Action Points. Unused AP does not roll over to future turns.`,
        evidence: [`Unspent AP: ${context.currentActionTokens}`],
        assumptions: ['AP resets to base amount at turn start.'],
        probability: 0.50,
        estimatedImpact: context.currentActionTokens * 250,
        confidence: 0.80,
        reversible: false,
        immediate: true,
        triggeredSettingKeys: ['evaluators.actionTokens', 'evaluators.turnEnd'],
        systemIds: ['action_tokens'],
      });
    }
  }

  return risks;
}

/**
 * Requirement #22: Team Economy & Governance Protection Evaluator
 */
export function evaluateTeamRisk(
  context: GuardianEvaluationContext
): readonly GuardianDetectedRisk[] {
  const risks: GuardianDetectedRisk[] = [];
  const normAction = context.actionType.toLowerCase();
  const payload = context.actionPayload || {};

  if (['contribute_treasury', 'request_team_funds', 'vote'].includes(normAction)) {
    const actor = extractActorState(context);
    const teamId = typeof actor?.teamId === 'string' ? actor.teamId : undefined;

    if (teamId) {
      const gs = context.gameState as Record<string, unknown>;
      const teamsById = (gs?.teamsById || gs?.teamStateMap || {}) as Record<string, Record<string, unknown>>;
      const team = teamsById[teamId];
      const treasuryObj = team?.treasury as Record<string, unknown> | undefined;
      const treasuryBalance = typeof treasuryObj?.balance === 'number' ? treasuryObj.balance : 0;

      if (normAction === 'request_team_funds') {
        const reqAmount = typeof payload.amount === 'number' ? payload.amount : 1000;
        if (reqAmount > treasuryBalance) {
          risks.push({
            id: `risk_team_treasury_overdraw_${context.actorId}_t${context.turn}`,
            category: 'team_economy',
            severity: 'serious',
            title: 'Team Treasury Request Exceeds Balance',
            description: `Requested funding (${reqAmount}) exceeds available shared team treasury balance (${treasuryBalance}).`,
            evidence: [
              `Requested amount: ${reqAmount}`,
              `Treasury balance: ${treasuryBalance}`,
            ],
            assumptions: ['Team treasury cannot go into negative balance.'],
            probability: 0.90,
            estimatedImpact: reqAmount - treasuryBalance,
            confidence: 0.95,
            reversible: true,
            immediate: true,
            triggeredSettingKeys: ['evaluators.teamEconomy'],
            systemIds: ['team_economy'],
          });
        }
      }
    }
  }

  return risks;
}

/**
 * Requirement #31: Intentional Risk & Strategy Recognizer
 */
export function applyStrategyAwarenessFilter(
  risks: readonly GuardianDetectedRisk[],
  context: GuardianEvaluationContext
): readonly GuardianDetectedRisk[] {
  if (!risks || risks.length === 0) return [];

  const gs = context.gameState as Record<string, unknown>;
  const activeStrategy = typeof gs?.aiStrategyFocus === 'string' ? gs.aiStrategyFocus : '';
  const activePlans = context.activePlans;

  return risks.filter((risk) => {
    // CRITICAL RISKS ARE ALWAYS PRESERVED (NON-BYPASS GUARANTEE)
    if (risk.severity === 'critical') {
      return true;
    }

    // Demote/suppress caution & informational risks matching active plans
    if (risk.severity === 'caution' || risk.severity === 'informational') {
      if (activePlans.length > 0) {
        return false;
      }
      if (activeStrategy === 'exploration_heavy' && (risk.category === 'expedition' || risk.category === 'travel')) {
        return false;
      }
    }

    return true;
  });
}

// ----------------------------------------------------------------------------
// 3. PROJECTED CONSEQUENCES GENERATOR (Req #23)
// ----------------------------------------------------------------------------

export function evaluateGuardianProjectedConsequences(
  risks: readonly GuardianDetectedRisk[],
  context: GuardianEvaluationContext
): readonly GuardianProjectedConsequence[] {
  const consequences: GuardianProjectedConsequence[] = [];

  const severeRisks = risks.filter((r) => r.severity === 'critical' || r.severity === 'serious');
  if (severeRisks.length === 0) return consequences;

  severeRisks.forEach((risk, idx) => {
    let metric: 'cash' | 'action_tokens' | 'reputation' | 'expedition_progress' | 'contract_fulfillment' | 'health' | 'treasury' = 'cash';
    if (risk.category === 'expedition') metric = 'expedition_progress';
    else if (risk.category === 'contract') metric = 'contract_fulfillment';
    else if (risk.category === 'action_tokens') metric = 'action_tokens';
    else if (risk.category === 'team_economy') metric = 'treasury';

    // 1-Turn (Immediate / Next Turn)
    consequences.push({
      id: `pc_1turn_${context.actorId}_${idx}`,
      timeframe: 'next_turn',
      targetMetric: metric,
      deltaAmount: -Math.round(risk.estimatedImpact),
      percentageChange: -Math.min(100, Math.round((risk.estimatedImpact / Math.max(1, context.currentCash)) * 100)),
      description: `Immediate (1-turn): ${risk.title} — ${risk.description}`,
      isNegative: true,
      certainty: Math.round(risk.confidence * 100) / 100,
    });

    // 3-Turn (Medium Term)
    if (risk.severity === 'critical') {
      consequences.push({
        id: `pc_3turn_${context.actorId}_${idx}`,
        timeframe: 'medium_term',
        targetMetric: metric,
        deltaAmount: -Math.round(risk.estimatedImpact * 2.2),
        percentageChange: -Math.min(100, Math.round((risk.estimatedImpact * 2.2 / Math.max(1, context.currentCash)) * 100)),
        description: `Medium term (3-turn): Secondary financial compounding and standing loss from ${risk.title}.`,
        isNegative: true,
        certainty: Math.round(risk.confidence * 0.85 * 100) / 100,
      });
    }
  });

  return consequences;
}

// ----------------------------------------------------------------------------
// 4. SAFER ALTERNATIVES GENERATOR (Req #24)
// ----------------------------------------------------------------------------

export function generateGuardianSaferAlternatives(
  risks: readonly GuardianDetectedRisk[],
  context: GuardianEvaluationContext
): readonly GuardianAlternativeAction[] {
  const alternatives: GuardianAlternativeAction[] = [];
  if (!risks || risks.length === 0) return alternatives;

  const severeRisks = risks.filter((r) => r.severity === 'critical' || r.severity === 'serious');
  if (severeRisks.length === 0) return alternatives;

  const normAction = context.actionType.toLowerCase();

  // Alternative 1: Expedition Retreat / Supplies Purchase
  if (severeRisks.some((r) => r.category === 'expedition')) {
    alternatives.push({
      id: `alt_exp_retreat_${context.actorId}_t${context.turn}`,
      title: 'Order Expedition Retreat',
      description: 'Retreat to safe base camp to prevent forced collapse and loss of collected relics.',
      recommendedAction: {
        type: 'expedition_retreat',
        payload: { targetId: context.actorId, reason: 'safety_retreat' },
      },
      riskReductionPercentage: 100,
      tradeoffs: ['Aborts current route leg progress', 'Saves actor health and gear'],
      APDelta: 0,
      cashDelta: 0,
      requiresPlayerChoice: true,
    });
  }

  // Alternative 2: Contract Fulfillment Before Travel / Turn End
  if (severeRisks.some((r) => r.category === 'contract')) {
    alternatives.push({
      id: `alt_contract_fulfill_${context.actorId}_t${context.turn}`,
      title: 'Fulfill Regional Contract First',
      description: 'Complete mandatory contract objectives before traveling or advancing turn to prevent expiration fine.',
      recommendedAction: {
        type: 'fulfill_regional_contract',
        payload: { actorId: context.actorId },
      },
      riskReductionPercentage: 100,
      tradeoffs: ['Consumes AP prior to travel', 'Avoids contract failure penalty'],
      APDelta: -1,
      cashDelta: 500,
      requiresPlayerChoice: true,
    });
  }

  // Alternative 3: Reduced Safe Resource Sale
  if (normAction === 'sell_resources' && severeRisks.some((r) => r.category === 'contract')) {
    const payload = context.actionPayload || {};
    const qty = typeof payload.quantity === 'number' ? payload.quantity : 5;
    const safeQty = Math.max(1, Math.floor(qty * 0.4));

    alternatives.push({
      id: `alt_safe_sale_${context.actorId}_t${context.turn}`,
      title: `Sell Reduced Safe Quantity (${safeQty} units)`,
      description: `Sell ${safeQty} units instead of ${qty} to preserve contract reservation.`,
      recommendedAction: {
        type: 'sell_resources',
        payload: { ...payload, quantity: safeQty },
      },
      riskReductionPercentage: 90,
      tradeoffs: ['Generates less immediate cash', 'Protects contract fulfillment'],
      APDelta: 0,
      cashDelta: -300,
      requiresPlayerChoice: true,
    });
  }

  // Alternative 4: General Standby / Defer Action
  if (alternatives.length === 0 && severeRisks.length > 0) {
    alternatives.push({
      id: `alt_wait_${context.actorId}_t${context.turn}`,
      title: 'Defer Action & Review Position',
      description: 'Pause execution and review cash flow/inventory before proceeding.',
      recommendedAction: {
        type: 'wait',
        payload: { actorId: context.actorId },
      },
      riskReductionPercentage: 80,
      tradeoffs: ['Conserves current cash and position', 'Delays action benefits'],
      APDelta: 0,
      cashDelta: 0,
      requiresPlayerChoice: true,
    });
  }

  return alternatives;
}

// ----------------------------------------------------------------------------
// 4.5 RESERVE FLOORS & HUMAN PRECEDENCE CONCURRENCY MUTEX (M4/R4)
// ----------------------------------------------------------------------------

let humanTurnLock = false;
let humanTurnLockActorId: string | number | null = null;
let humanTurnLockTimestamp = 0;

export function acquireHumanTurnLock(actorId?: string | number): boolean {
  if (humanTurnLock && Date.now() - humanTurnLockTimestamp < 5000) {
    return false; // locked by another active turn step
  }
  humanTurnLock = true;
  humanTurnLockActorId = actorId ?? null;
  humanTurnLockTimestamp = Date.now();
  return true;
}

export function releaseHumanTurnLock(): void {
  humanTurnLock = false;
  humanTurnLockActorId = null;
  humanTurnLockTimestamp = 0;
}

export function isHumanTurnLocked(): boolean {
  if (humanTurnLock && Date.now() - humanTurnLockTimestamp > 5000) {
    releaseHumanTurnLock(); // auto timeout after 5s
  }
  return humanTurnLock;
}

function toValidNumber(val: any, fallback: number): number {
  if (val === null || val === undefined) return fallback;
  const num = Number(val);
  return Number.isFinite(num) ? num : fallback;
}

export function calculateEffectiveReserveFloor(
  actor: any,
  settings: GameSettingsState,
  gameState: any
): number {
  const baseFloor = toValidNumber(settings?.economyCashFloor, 500);
  let dynamicReserve = 0;
  if (typeof computeDynamicReserve === 'function' && settings?.economyReserveStrength) {
    try {
      const phase = typeof computeEconomicPhase === 'function' ? (computeEconomicPhase as any)(actor, (actor as any)?.money ?? 0, settings, false) : 'compounding';
      const cash = (actor as any)?.money ?? 0;
      dynamicReserve = toValidNumber(computeDynamicReserve(phase as any, cash, settings), 0);
    } catch {
      dynamicReserve = 0;
    }
  }
  const coPilotReserve = toValidNumber(settings?.coPilotSettings?.spendingCaps?.minimumCashReserve, 1000);
  const teamReserve = toValidNumber(settings?.teamTreasuryReserve, 0);
  const policyFloor = toValidNumber(
    (actor as any)?.policy?.customReserveFloor ?? (settings?.autoModeSettings as any)?.guardianReserveFloor,
    0
  );
  const floorVal = Math.max(baseFloor, dynamicReserve, coPilotReserve, teamReserve, policyFloor);
  return Number.isFinite(floorVal) ? floorVal : 500;
}

export interface SpendingFloorCheckResult {
  passed: boolean;
  blockedReason?: string;
  currentCash: number;
  actionCost: number;
  postActionCash: number;
  minimumCashReserveFloor: number;
  spendCapPerAction: number;
  spendCapPerTurn: number;
  cumulativeTurnSpend: number;
  breachedLimits: string[];
}

export function evaluateSpendingReserveFloors(
  gameState: any,
  settings: GameSettingsState,
  actorId: string | number,
  actionCost: number,
  actionCategory: string = 'general'
): SpendingFloorCheckResult {
  const actor = getActorById(gameState, actorId) || (gameState?.players?.find((p: any) => String(p.id) === String(actorId))) || {};
  const currentCash = (actor as any).money ?? 0;
  const postActionCash = currentCash - actionCost;
  const minReserveFloor = calculateEffectiveReserveFloor(actor, settings, gameState);

  const coPilotCaps = settings?.coPilotSettings?.spendingCaps || {
    maximumSpendPerAction: 2500,
    maximumSpendPerTurn: 10000,
    maximumDebtIncrease: 15000,
    minimumCashReserve: 1000,
  };

  const rawMaxAction = coPilotCaps.maximumSpendPerAction;
  const maxSpendAction = (rawMaxAction !== null && rawMaxAction !== undefined && !isNaN(Number(rawMaxAction)))
    ? Number(rawMaxAction)
    : 2500;

  const rawMaxTurn = coPilotCaps.maximumSpendPerTurn;
  const maxSpendTurn = (rawMaxTurn !== null && rawMaxTurn !== undefined && !isNaN(Number(rawMaxTurn)))
    ? Number(rawMaxTurn)
    : 10000;

  const turnStepStats = gameState?.autoModeRuntime?.turnStepStats;
  const cumulativeTurnSpend = turnStepStats?.cumulativeTurnSpend ?? 0;

  const breachedLimits: string[] = [];
  const normalizedCategory = String(actionCategory || '').trim().toLowerCase();
  const isEssentialAction = normalizedCategory === 'maintenance' || normalizedCategory === 'emergency_rescue' || normalizedCategory === 'rescue';

  if (!isEssentialAction && actionCost > 0 && postActionCash < minReserveFloor) {
    breachedLimits.push(`Minimum cash reserve floor breach: Post-action cash ($${postActionCash}) < Minimum Reserve ($${minReserveFloor})`);
  }

  if (actionCost > maxSpendAction) {
    breachedLimits.push(`Per-action spending cap breach: Action cost ($${actionCost}) > Action Cap ($${maxSpendAction})`);
  }

  if (cumulativeTurnSpend + actionCost > maxSpendTurn) {
    breachedLimits.push(`Per-turn spending cap breach: Cumulative spend ($${cumulativeTurnSpend + actionCost}) > Turn Cap ($${maxSpendTurn})`);
  }

  const passed = breachedLimits.length === 0;

  return {
    passed,
    blockedReason: passed ? undefined : breachedLimits.join('; '),
    currentCash,
    actionCost,
    postActionCash,
    minimumCashReserveFloor: minReserveFloor,
    spendCapPerAction: maxSpendAction,
    spendCapPerTurn: maxSpendTurn,
    cumulativeTurnSpend,
    breachedLimits
  };
}

// ----------------------------------------------------------------------------
// 5. TIERED EVALUATION PIPELINE & LRU MEMOIZATION ENGINE (Req #43)
// ----------------------------------------------------------------------------

export function evaluateGuardianRiskPipeline(
  context: GuardianEvaluationContext
): GuardianEvaluationResult {
  const evaluationId = `eval_${context.actorId}_t${context.turn}_${computeDeterministicHash(context.actionType + hashNormalizedPayload(context.actionPayload))}`;
  const stateHashBefore = computeStateHash({
    day: context.day,
    turn: context.turn,
    actorId: context.actorId,
    currentCash: context.currentCash,
    currentActionTokens: context.currentActionTokens,
  });

  // TIER 1: STATIC PRE-FILTER (<0.05ms)
  if (!context.settings.enabled || context.settings.protectionLevel === 'off') {
    return {
      evaluationId,
      actorId: context.actorId,
      actionType: context.actionType,
      allowedToProceed: true,
      confirmationRequired: false,
      highestSeverity: 'none',
      risks: [],
      projectedConsequences: [],
      saferAlternatives: [],
      overallConfidence: 1.0,
      summary: 'Guardian AI is disabled or protection level is OFF; action permitted silently.',
      affectedSystems: [],
      stateHashBefore,
    };
  }

  // LRU CACHE CHECK (<0.01ms)
  const payloadHash = hashNormalizedPayload(context.actionPayload);
  // V10.1 (SECTION 20BH): the key also carries what the verdict depends on (region, bag, loans, contracts, expeditions, plans, the actions used). It was day, turn,
  // actor, cash and action tokens only, so after a free action that left cash alone (accepting a contract, a sale at the same cash) the old verdict stayed on screen.
  // V10.1 (SECTION 20BH, final verification): only a V10.1 match gets the wider key; a V10.0, classic-rules or older match keeps the V10.0 key exactly (so its verdicts and its activity ledger are V10.0's).
  const cacheKey = `${context.actorId}:${context.turn}:${context.actionType}:${payloadHash}:${stateHashBefore}:${v101GuardianKeyApplies(context.gameState) ? `${v101GuardianStateKey(context)}:` : ''}${context.settings.protectionLevel}`;

  const cachedEntry = GUARDIAN_EVALUATION_CACHE.get(cacheKey);
  if (cachedEntry && cachedEntry.turn === context.turn) {
    return cachedEntry.result;
  }

  // TIER 2: LIGHTWEIGHT RULE EVALUATORS (<0.5ms) (Req #42 Failure Safety Boundary)
  const rawRisks: GuardianDetectedRisk[] = [];
  const failureModes: GuardianFailureMode[] = [];

  if (context.settings.evaluators.bankruptcy || context.settings.evaluators.liquidity) {
    const res = safeExecuteGuardianEvaluator(() => evaluateBankruptcyLiquidityRisk(context), context, 'bankruptcy_liquidity');
    rawRisks.push(...res.risks);
    if (res.failureMode) failureModes.push(res.failureMode);
  }
  if (context.settings.evaluators.contract) {
    const res = safeExecuteGuardianEvaluator(() => evaluateContractRisk(context), context, 'contract');
    rawRisks.push(...res.risks);
    if (res.failureMode) failureModes.push(res.failureMode);
  }
  if (context.settings.evaluators.infrastructure) {
    const res = safeExecuteGuardianEvaluator(() => evaluateInfrastructureRisk(context), context, 'infrastructure');
    rawRisks.push(...res.risks);
    if (res.failureMode) failureModes.push(res.failureMode);
  }
  if (context.settings.evaluators.expedition || context.settings.evaluators.equipment) {
    const res = safeExecuteGuardianEvaluator(() => evaluateExpeditionRisk(context), context, 'expedition');
    rawRisks.push(...res.risks);
    if (res.failureMode) failureModes.push(res.failureMode);
  }
  if (context.settings.evaluators.travel) {
    const res = safeExecuteGuardianEvaluator(() => evaluateTravelRisk(context), context, 'travel');
    rawRisks.push(...res.risks);
    if (res.failureMode) failureModes.push(res.failureMode);
  }
  if (context.settings.evaluators.inventory || context.settings.evaluators.resources) {
    const res = safeExecuteGuardianEvaluator(() => evaluateInventoryResourceEquipmentRisk(context), context, 'inventory_resource_equipment');
    rawRisks.push(...res.risks);
    if (res.failureMode) failureModes.push(res.failureMode);
  }
  if (context.settings.evaluators.actionTokens || context.settings.evaluators.turnEnd) {
    const res = safeExecuteGuardianEvaluator(() => evaluateActionTokenTurnEndRisk(context), context, 'action_token_turn_end');
    rawRisks.push(...res.risks);
    if (res.failureMode) failureModes.push(res.failureMode);
  }
  if (context.settings.evaluators.teamEconomy || context.settings.evaluators.teamGovernance) {
    const res = safeExecuteGuardianEvaluator(() => evaluateTeamRisk(context), context, 'team');
    rawRisks.push(...res.risks);
    if (res.failureMode) failureModes.push(res.failureMode);
  }
  // V10.6: systemic liquidity context (warn-only; Guardian's own settings and response mode still decide).
  if (context.settings.evaluators.liquidity) {
    const res = safeExecuteGuardianEvaluator(() => evaluateSystemicRiskGuardian(context), context, 'systemic_risk', 'allow_silent');
    rawRisks.push(...res.risks);
    if (res.failureMode) failureModes.push(res.failureMode);
    // V10.7: a CRITICAL national priority makes a near-total cash spend worth a word (information only).
    const npRes = safeExecuteGuardianEvaluator(() => evaluateNationalPriorityGuardian(context), context, 'national_priorities', 'allow_silent');
    rawRisks.push(...npRes.risks);
    if (npRes.failureMode) failureModes.push(npRes.failureMode);
    // V10.8: warn when committing capital to an overconcentrated or congested region where a stronger alternative site exists (information only).
    const egRes = safeExecuteGuardianEvaluator(() => evaluateEconomicGeographyGuardian(context), context, 'economic_geography', 'allow_silent');
    rawRisks.push(...egRes.risks);
    if (egRes.failureMode) failureModes.push(egRes.failureMode);
    // V10.11: warn when launching another complex program while national coordination or delivery is already strained/overloaded (information only).
    const sc11Res = safeExecuteGuardianEvaluator(() => evaluateStateCapacityGuardian(context), context, 'state_capacity', 'allow_silent');
    rawRisks.push(...sc11Res.risks);
    if (sc11Res.failureMode) failureModes.push(sc11Res.failureMode);
    // V10.12: warn when committing to a major public program under strained/critical national fiscal capacity (information only).
    const pf12Res = safeExecuteGuardianEvaluator(() => evaluatePublicFinanceGuardianContext(context), context, 'public_finance', 'allow_silent');
    rawRisks.push(...pf12Res.risks);
    if (pf12Res.failureMode) failureModes.push(pf12Res.failureMode);
    // V10.13: warn when concentrating another industrial expansion into a region with severe housing or affordability strain (information only).
    const hh13Res = safeExecuteGuardianEvaluator(() => evaluateHouseholdsGuardianContext(context), context, 'households', 'allow_silent');
    rawRisks.push(...hh13Res.risks);
    if (hh13Res.failureMode) failureModes.push(hh13Res.failureMode);
  }
  // GI3: explicit constraints of the player's active strategy (context only — Guardian keeps its own rules).
  {
    const res = safeExecuteGuardianEvaluator(() => evaluateGI3StrategyRisk(context), context, 'gi3_strategy', 'allow_silent');
    rawRisks.push(...res.risks);
    if (res.failureMode) failureModes.push(res.failureMode);
  }

  // Session Overrides (Req #28), False-Positive Feedback (Req #30), and Deduplication Filtering (Req #29)
  const activeState = context.gameState as Record<string, unknown> | undefined;
  const unoverriddenRisks = rawRisks.filter((risk) => {
    if (isGuardianRiskOverridden(risk.category, context.actionType, activeState, context.turn)) {
      return false;
    }

    const fpSensitivity = getGuardianFalsePositiveSensitivityAdjustment(activeState, risk.category, context.actionType);
    if (fpSensitivity <= 0.0) {
      return false;
    }

    const dedupKey = computeGuardianRiskDeduplicationKey(risk.category, context.actionType, context.actorId);
    if (shouldSuppressGuardianWarning(dedupKey, activeState, context.settings, context.turn)) {
      return false;
    }

    return true;
  }).map((risk) => {
    const fpSensitivity = getGuardianFalsePositiveSensitivityAdjustment(activeState, risk.category, context.actionType);
    if (fpSensitivity < 1.0) {
      return {
        ...risk,
        confidence: Math.max(0.1, risk.confidence * fpSensitivity),
        probability: Math.max(0.1, risk.probability * fpSensitivity),
      };
    }
    return risk;
  });

  // Apply Strategy Awareness Filter (Req #31)
  const filteredRisks = applyStrategyAwarenessFilter(unoverriddenRisks, context);

  // TIER 3: DEEP SIMULATION & CONSEQUENCE GENERATOR (<2.0ms)
  const projectedConsequences = evaluateGuardianProjectedConsequences(filteredRisks, context);
  const saferAlternatives = generateGuardianSaferAlternatives(filteredRisks, context);

  // DETERMINE HIGHEST SEVERITY & CONFIRMATION REQUIREMENTS
  let highestSeverity: GuardianRiskSeverity | 'none' = 'none';
  if (filteredRisks.some((r) => r.severity === 'critical')) highestSeverity = 'critical';
  else if (filteredRisks.some((r) => r.severity === 'serious')) highestSeverity = 'serious';
  else if (filteredRisks.some((r) => r.severity === 'caution')) highestSeverity = 'caution';
  else if (filteredRisks.some((r) => r.severity === 'informational')) highestSeverity = 'informational';

  let confirmationRequired = false;
  const level = context.settings.protectionLevel;

  if (level === 'critical_only' && highestSeverity === 'critical') {
    confirmationRequired = true;
  } else if (level === 'major_mistakes' && (highestSeverity === 'critical' || highestSeverity === 'serious')) {
    confirmationRequired = true;
  } else if (level === 'strategic_caution' && ['critical', 'serious', 'caution'].includes(highestSeverity)) {
    confirmationRequired = true;
  } else if (level === 'maximum_protection' && highestSeverity !== 'none') {
    confirmationRequired = true;
  }

  if (context.settings.responseMode === 'notify_only') {
    confirmationRequired = false;
  }

  let allowedToProceed = !confirmationRequired;
  if (context.source === 'auto_mode' && highestSeverity !== 'critical') {
    allowedToProceed = true;
  }

  // GENERATE CONFIRMATION TOKEN IF REQUIRED
  let confirmationToken: GuardianConfirmationToken | undefined;
  if (confirmationRequired) {
    confirmationToken = createGuardianConfirmationToken({
      evaluationId,
      actorId: context.actorId,
      actionType: context.actionType,
      payload: context.actionPayload,
      state: {
        day: context.day,
        turn: context.turn,
        actorId: context.actorId,
        currentCash: context.currentCash,
        currentActionTokens: context.currentActionTokens,
      },
      createdTurn: context.turn,
      ttlTurns: 1,
    });
  }

  const affectedSystems = Array.from(new Set(filteredRisks.flatMap((r) => r.systemIds)));
  const summary = filteredRisks.length === 0
    ? 'Action evaluated cleanly with zero detected strategic risks.'
    : `Detected ${filteredRisks.length} risk(s) with highest severity '${highestSeverity}'.`;

  const primaryFailureMode = failureModes.length > 0 ? failureModes[0] : undefined;

  const result: GuardianEvaluationResult = {
    evaluationId,
    actorId: context.actorId,
    actionType: context.actionType,
    allowedToProceed,
    confirmationRequired,
    highestSeverity,
    risks: filteredRisks,
    projectedConsequences,
    saferAlternatives,
    overallConfidence: 0.92,
    summary,
    affectedSystems,
    stateHashBefore,
    confirmationToken,
    failureMode: primaryFailureMode,
  };

  // Record Replay Event (Req #38)
  if (context.settings.recordReplayEvents && activeState) {
    const replayEvt: GuardianReplayEvent = {
      eventId: `gre_${evaluationId}`,
      timestamp: Date.now(),
      day: context.day,
      turn: context.turn,
      actorId: context.actorId,
      actionType: context.actionType,
      evaluationId,
      detectedRiskCategories: filteredRisks.map((r) => r.category),
      highestSeverity,
      decisionTaken: allowedToProceed ? 'proceeded' : 'cancelled',
      confirmationTokenId: confirmationToken?.id,
      stateHashBefore,
      stateHashAfter: stateHashBefore,
    };
    recordGuardianReplayEvent(activeState, replayEvt);
  }

  // Dispatch Activity Ledger Event (Req #37)
  if (context.settings.logToActivityLedger && activeState) {
    dispatchGuardianLedgerEvent(
      activeState,
      'evaluation',
      result,
      context.actionPayload,
      confirmationToken
    );
  }

  // LRU CACHE STORE
  if (GUARDIAN_EVALUATION_CACHE.size >= GUARDIAN_CACHE_MAX_SIZE) {
    const firstKey = GUARDIAN_EVALUATION_CACHE.keys().next().value;
    if (firstKey !== undefined) {
      GUARDIAN_EVALUATION_CACHE.delete(firstKey);
    }
  }
  GUARDIAN_EVALUATION_CACHE.set(cacheKey, {
    cacheKey,
    turn: context.turn,
    result,
  });

  return result;
}

// ----------------------------------------------------------------------------
// GUARDIAN AI MILESTONE 4: UI COMPONENTS, MODALS, DRAWERS & FLOATING BUTTONS
// ----------------------------------------------------------------------------

export interface GuardianModalConfig {
  readonly evaluationResult: GuardianEvaluationResult;
  readonly pendingAction?: {
    readonly type: string;
    readonly payload?: Record<string, unknown>;
    readonly actorId?: string;
  } | null;
  readonly onConfirm?: (token: GuardianConfirmationToken) => void;
  readonly onCancel?: () => void;
}

export function resetGuardianFalsePositiveSensitivity(
  state: Record<string, unknown>
): Record<string, unknown> {
  return {
    ...state,
    guardianFalsePositiveFeedbackLogs: [],
  };
}

export interface GuardianAiWarningModalProps {
  readonly isOpen: boolean;
  readonly evaluationResult?: GuardianEvaluationResult | null;
  readonly pendingAction?: {
    readonly type: string;
    readonly payload?: Record<string, unknown>;
    readonly actorId?: string;
  } | null;
  readonly gameState?: Record<string, unknown>;
  readonly onConfirmAction?: (token: GuardianConfirmationToken) => void;
  readonly onSelectAlternative?: (alt: GuardianAlternativeAction) => void;
  readonly onCancelAction?: () => void;
  readonly onCreateSessionOverride?: (override: GuardianActiveSessionOverride) => void;
  readonly onReportFalsePositive?: (category: GuardianRiskCategory, actionType: string) => void;
  readonly onClose?: () => void;
}

export const GuardianAiWarningModal: React.FC<GuardianAiWarningModalProps> = ({
  isOpen,
  evaluationResult,
  pendingAction,
  gameState,
  onConfirmAction,
  onSelectAlternative,
  onCancelAction,
  onCreateSessionOverride,
  onReportFalsePositive,
  onClose,
}) => {
  const surfaceState = useGlobalUISurfaceManager();

  const [showTechnicalDetails, setShowTechnicalDetails] = useState<boolean>(false);
  const [overrideScope, setOverrideScope] = useState<'once' | 'turn' | 'match'>('once');
  const [falsePositiveReported, setFalsePositiveReported] = useState<boolean>(false);

  if (!isOpen || !evaluationResult) return null;

  const severity = evaluationResult.highestSeverity || 'informational';
  const risks = evaluationResult.risks || [];
  const consequences = evaluationResult.projectedConsequences || [];
  const alternatives = evaluationResult.saferAlternatives || [];
  const primaryRisk = risks[0];

  const severityStyles = {
    critical: {
      border: 'border-red-500/80 shadow-[0_0_35px_rgba(239,68,68,0.4)]',
      headerBg: 'bg-red-950/80 border-red-800/60',
      badge: 'bg-red-900/80 text-red-200 border-red-500/50',
      title: 'text-red-400',
    },
    serious: {
      border: 'border-orange-500/80 shadow-[0_0_35px_rgba(249,115,22,0.4)]',
      headerBg: 'bg-orange-950/80 border-orange-800/60',
      badge: 'bg-orange-900/80 text-orange-200 border-orange-500/50',
      title: 'text-orange-400',
    },
    caution: {
      border: 'border-amber-500/80 shadow-[0_0_35px_rgba(245,158,11,0.4)]',
      headerBg: 'bg-amber-950/80 border-amber-800/60',
      badge: 'bg-amber-900/80 text-amber-200 border-amber-500/50',
      title: 'text-amber-400',
    },
    informational: {
      border: 'border-sky-500/80 shadow-[0_0_35px_rgba(14,165,233,0.4)]',
      headerBg: 'bg-sky-950/80 border-sky-800/60',
      badge: 'bg-sky-900/80 text-sky-200 border-sky-500/50',
      title: 'text-sky-400',
    },
    none: {
      border: 'border-slate-700 shadow-xl',
      headerBg: 'bg-slate-900 border-slate-700',
      badge: 'bg-slate-800 text-slate-300 border-slate-600',
      title: 'text-slate-200',
    },
  }[severity] || {
    border: 'border-sky-500/80 shadow-[0_0_35px_rgba(14,165,233,0.4)]',
    headerBg: 'bg-sky-950/80 border-sky-800/60',
    badge: 'bg-sky-900/80 text-sky-200 border-sky-500/50',
    title: 'text-sky-400',
  };

  const handleConfirm = () => {
    let token = evaluationResult.confirmationToken;
    if (!token) {
      const currentTurn = typeof gameState?.turn === 'number' ? gameState.turn : 1;
      token = createGuardianConfirmationToken({
        evaluationId: evaluationResult.evaluationId,
        actorId: evaluationResult.actorId || pendingAction?.actorId || 'player',
        actionType: evaluationResult.actionType || pendingAction?.type || 'action',
        payload: pendingAction?.payload,
        state: {
          day: typeof gameState?.day === 'number' ? gameState.day : 1,
          turn: currentTurn,
          actorId: evaluationResult.actorId || pendingAction?.actorId || 'player',
          currentCash: typeof (gameState?.player as any)?.money === 'number' ? (gameState?.player as any).money : 0,
          currentActionTokens: typeof (gameState?.player as any)?.actionPoints === 'number' ? (gameState?.player as any).actionPoints : 0,
        },
        createdTurn: currentTurn,
      });
    }
    if (onConfirmAction) {
      onConfirmAction(token);
    }
    if (onClose) onClose();
  };

  const handleCancel = () => {
    if (onCancelAction) onCancelAction();
    if (onClose) onClose();
  };

  const handleCreateOverride = () => {
    const cat = primaryRisk?.category || 'all';
    const act = evaluationResult.actionType || pendingAction?.type || '*';
    const curTurn = typeof gameState?.turn === 'number' ? gameState.turn : 1;
    const override: GuardianActiveSessionOverride = {
      id: `ov_${Date.now()}_${cat}`,
      riskCategory: cat,
      actionType: act,
      scope: overrideScope,
      expiresTurn: overrideScope === 'turn' ? curTurn : undefined,
      timestamp: Date.now(),
    };
    if (onCreateSessionOverride) {
      onCreateSessionOverride(override);
    }
  };

  const handleReportFP = () => {
    const cat = primaryRisk?.category || 'system_error';
    const act = evaluationResult.actionType || pendingAction?.type || 'action';
    if (onReportFalsePositive) {
      onReportFalsePositive(cat, act);
    }
    setFalsePositiveReported(true);
  };

  return (
    <div className={`fixed inset-0 overflow-y-auto ${(!surfaceState.backdropOwner || surfaceState.backdropOwner === "guardian_warning_modal") ? "bg-black/80 backdrop-blur-md" : "bg-transparent"} flex items-center justify-center p-4`} style={{ zIndex: globalUISurfaceManager.getZIndex("guardian_warning_modal") }}>
      <div className={`relative w-full max-w-2xl bg-slate-900 text-white rounded-xl border ${severityStyles.border} overflow-hidden flex flex-col max-h-[calc(100dvh-2rem)]`}>
        
        {/* Header */}
        <div className={`p-4 border-b flex items-center justify-between ${severityStyles.headerBg}`}>
          <div className="flex items-center gap-3">
            <span className="text-2xl animate-pulse">🛡️</span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className={`font-extrabold text-lg tracking-wide ${severityStyles.title}`}>
                  Guardian AI Safety Interception
                </h2>
                <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${severityStyles.badge}`}>
                  {severity}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Action: <span className="font-mono text-amber-300 font-semibold">{evaluationResult.actionType || pendingAction?.type || 'Unknown'}</span> | Actor: <span className="font-mono text-slate-200">{evaluationResult.actorId || pendingAction?.actorId || 'Player'}</span>
              </p>
            </div>
          </div>
          <button
            onClick={handleCancel}
            className="text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800/60 hover:bg-slate-800 text-xs font-semibold"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-200 flex-1">
          
          {/* Summary Banner */}
          <div className="p-3 bg-slate-950/70 rounded-lg border border-slate-800/80 text-slate-200 leading-relaxed font-medium">
            {evaluationResult.summary || 'Strategic risk detected for requested action.'}
          </div>

          {/* Risks List */}
          {risks.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <span>⚠️</span> Detected Strategic Risks ({risks.length})
              </h3>
              {risks.map((risk) => (
                <div key={risk.id} className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-100">{risk.title}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase">
                      {risk.category}
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{risk.description}</p>
                  
                  {/* Evidence & Assumptions */}
                  {risk.evidence && risk.evidence.length > 0 && (
                    <div className="pt-1">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase">Evidence:</span>
                      <ul className="list-disc list-inside text-slate-300 space-y-0.5 pl-1 font-mono text-[11px]">
                        {risk.evidence.map((ev, i) => (
                          <li key={i}>{ev}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {risk.assumptions && risk.assumptions.length > 0 && (
                    <div className="pt-1">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase">Assumptions:</span>
                      <ul className="list-disc list-inside text-slate-400 space-y-0.5 pl-1 italic">
                        {risk.assumptions.map((asm, i) => (
                          <li key={i}>{asm}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Projected Consequences Section (Req #23) */}
          {consequences.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <span>📊</span> Projected Consequences Delta (Req #23)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {consequences.map((c, i) => {
                  const isNegative = c.deltaAmount < 0;
                  return (
                    <div key={i} className="p-2.5 rounded bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-slate-200 capitalize">
                          {c.targetMetric.replace('_', ' ')}
                        </div>
                        <div className="text-[10px] text-slate-400 uppercase font-mono">
                          Timeframe: {c.timeframe.replace('_', ' ')}
                        </div>
                      </div>
                      <div className="text-right font-mono font-bold">
                        <span className={isNegative ? 'text-red-400' : 'text-emerald-400'}>
                          {c.deltaAmount > 0 ? `+${c.deltaAmount}` : c.deltaAmount}
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {Math.round(c.certainty * 100)}% cert.
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Safer Alternatives Section (Req #24) */}
          {alternatives.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <span>💡</span> Recommended Safer Alternatives (Req #24)
              </h3>
              <div className="space-y-2">
                {alternatives.map((alt, i) => (
                  <div key={i} className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-300 text-xs">{alt.title}</span>
                        <span className="text-[10px] font-bold bg-emerald-900/80 text-emerald-200 px-2 py-0.5 rounded border border-emerald-500/50">
                          {alt.riskReductionPercentage}% Risk Reduction
                        </span>
                      </div>
                      <p className="text-slate-300 text-[11px]">{alt.description}</p>
                      {alt.tradeoffs && alt.tradeoffs.length > 0 && (
                        <p className="text-slate-400 italic text-[10px]">Trade-offs: {alt.tradeoffs.join(', ')}</p>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        if (onSelectAlternative) onSelectAlternative(alt);
                        if (onClose) onClose();
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-xs transition-colors whitespace-nowrap"
                    >
                      Use Safer Alternative
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Session Override & False Positive Controls */}
          <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300">Session Override Options:</span>
              <div className="flex items-center gap-2">
                <select
                  value={overrideScope}
                  onChange={(e) => setOverrideScope(e.target.value as 'once' | 'turn' | 'match')}
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded px-2 py-1"
                >
                  <option value="once">Ignore Once</option>
                  <option value="turn">Ignore This Turn</option>
                  <option value="match">Trust This Match</option>
                </select>
                <button
                  onClick={handleCreateOverride}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded text-xs border border-slate-700"
                >
                  Don't Warn Me Again
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800/80 pt-2">
              <span className="text-slate-400">Think this is a mistake?</span>
              <button
                onClick={handleReportFP}
                disabled={falsePositiveReported}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 text-xs rounded border border-slate-700"
              >
                {falsePositiveReported ? '✓ Reported' : 'Report False Positive'}
              </button>
            </div>
          </div>

          {/* Technical Details Accordion */}
          <div>
            <button
              onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
              className="text-[11px] font-mono text-slate-400 hover:text-slate-200 underline"
            >
              {showTechnicalDetails ? 'Hide Raw Evaluation Details' : 'Review Details'}
            </button>
            {showTechnicalDetails && (
              <div className="mt-2 p-2.5 bg-slate-950 rounded font-mono text-[10px] text-slate-400 space-y-1 border border-slate-800">
                <div>Evaluation ID: {evaluationResult.evaluationId}</div>
                <div>State Hash Before: {evaluationResult.stateHashBefore}</div>
                <div>Confirmation Token: {evaluationResult.confirmationToken?.id || 'None'}</div>
                {evaluationResult.failureMode && (
                  <div className="text-amber-400">
                    Failure Boundary: {evaluationResult.failureMode.evaluatorName} - {evaluationResult.failureMode.errorMessage}
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Footer Buttons */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between gap-3">
          <button
            onClick={handleCancel}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-lg text-xs transition-colors"
          >
            Cancel Action
          </button>
          
          <button
            onClick={handleConfirm}
            className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-xs shadow-lg transition-colors flex items-center gap-1.5"
          >
            <span>Continue Anyway</span>
            <span className="text-[10px] font-mono bg-red-950/60 px-1.5 py-0.5 rounded">Token Ready</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export interface GuardianInlineWarningProps {
  readonly evaluationResult?: GuardianEvaluationResult | null;
  readonly risk?: GuardianDetectedRisk | null;
  readonly actionType?: string;
  readonly compact?: boolean;
  readonly onOverrideAction?: (token?: GuardianConfirmationToken) => void;
  readonly onSelectAlternative?: (alt: GuardianAlternativeAction) => void;
  readonly onDismiss?: () => void;
  readonly onCreateSessionOverride?: (scope: 'once' | 'turn' | 'match') => void;
  readonly className?: string;
}

export const GuardianInlineWarning: React.FC<GuardianInlineWarningProps> = ({
  evaluationResult,
  risk,
  actionType,
  compact = false,
  onOverrideAction,
  onSelectAlternative,
  onDismiss,
  onCreateSessionOverride,
  className = '',
}) => {
  const [expanded, setExpanded] = useState<boolean>(false); // V11.1: before the early return, because the warning now comes and goes
  const activeRisk = risk || evaluationResult?.risks?.[0];
  if (!activeRisk && (!evaluationResult || evaluationResult.risks.length === 0)) {
    return null;
  }

  const severity = activeRisk?.severity || evaluationResult?.highestSeverity || 'caution';

  const severityStyles = {
    critical: 'border-red-500/60 bg-red-950/40 text-red-200',
    serious: 'border-orange-500/60 bg-orange-950/40 text-orange-200',
    caution: 'border-amber-500/60 bg-amber-950/40 text-amber-200',
    informational: 'border-sky-500/60 bg-sky-950/40 text-sky-200',
    none: 'border-slate-700 bg-slate-900 text-slate-300',
  }[severity] || 'border-amber-500/60 bg-amber-950/40 text-amber-200';

  const alternative = evaluationResult?.saferAlternatives?.[0];

  return (
    <div className={`my-2 p-3 rounded-lg border shadow-md text-xs backdrop-blur-xs transition-all ${severityStyles} ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-base">🛡️</span>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold">{activeRisk?.title || 'Guardian Safety Warning'}</span>
              <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-black/40 font-semibold">
                {severity}
              </span>
            </div>
            {!compact && (
              <p className="text-[11px] opacity-90">{activeRisk?.description || evaluationResult?.summary}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <button
            onClick={() => setExpanded(!expanded)}
            className="px-2 py-1 bg-black/40 hover:bg-black/60 rounded text-[10px] font-mono text-slate-200"
          >
            {expanded ? 'Less' : 'Details'}
          </button>
          
          {onOverrideAction && (
            <button
              onClick={() => onOverrideAction(evaluationResult?.confirmationToken)}
              className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded text-[11px]"
            >
              Override & Proceed
            </button>
          )}

          {onDismiss && (
            <button
              onClick={onDismiss}
              className="px-1.5 py-1 text-slate-400 hover:text-white text-xs"
              aria-label="Dismiss"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="mt-2 pt-2 border-t border-white/10 space-y-2 text-[11px] leading-relaxed">
          {activeRisk?.evidence && activeRisk.evidence.length > 0 && (
            <div>
              <span className="font-semibold opacity-80 uppercase text-[10px]">Evidence:</span>
              <ul className="list-disc list-inside font-mono text-[10px] pl-1 opacity-90">
                {activeRisk.evidence.map((ev, i) => (
                  <li key={i}>{ev}</li>
                ))}
              </ul>
            </div>
          )}

          {alternative && (
            <div className="p-2 bg-black/30 rounded border border-emerald-500/30 flex items-center justify-between">
              <div>
                <span className="font-bold text-emerald-300">{alternative.title}: </span>
                <span className="opacity-90">{alternative.description}</span>
              </div>
              {onSelectAlternative && (
                <button
                  onClick={() => onSelectAlternative(alternative)}
                  className="ml-2 px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[10px] whitespace-nowrap"
                >
                  Apply Alternative
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export interface GuardianAiStatusPanelProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly settings: GuardianAiSettings;
  readonly onUpdateSettings: (newSettings: GuardianAiSettings) => void;
  readonly activeTab?: 'overview' | 'categories' | 'thresholds' | 'overrides' | 'audit';
  readonly onTabChange?: (tab: 'overview' | 'categories' | 'thresholds' | 'overrides' | 'audit') => void;
  readonly gameState?: Record<string, unknown>;
  readonly onUpdateGameState?: (updater: (state: Record<string, unknown>) => Record<string, unknown>) => void;
}

export const GuardianAiStatusPanel: React.FC<GuardianAiStatusPanelProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  activeTab = 'overview',
  onTabChange,
  gameState,
  onUpdateGameState,
}) => {
  const surfaceState = useGlobalUISurfaceManager();
  // Hooks MUST run on every render. These used to sit below an
  // `if (!isOpen) return null;` guard, so opening the panel rendered two more
  // hooks than the previous render and React threw
  // "Rendered more hooks than during the previous render", blanking the app.
  const [currentTab, setCurrentTab] = useState<'overview' | 'categories' | 'thresholds' | 'overrides' | 'audit'>(activeTab);

  useEffect(() => {
    if (activeTab) setCurrentTab(activeTab);
  }, [activeTab]);

  if (!isOpen) return null;

  const handleTabClick = (tab: 'overview' | 'categories' | 'thresholds' | 'overrides' | 'audit') => {
    setCurrentTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  const activeOverrides = Array.isArray(gameState?.activeSessionOverrides)
    ? (gameState?.activeSessionOverrides as readonly GuardianActiveSessionOverride[])
    : [];

  const fpLogs = Array.isArray(gameState?.guardianFalsePositiveFeedbackLogs)
    ? (gameState?.guardianFalsePositiveFeedbackLogs as readonly GuardianFalsePositiveFeedback[])
    : [];

  const replayEvents = Array.isArray(gameState?.guardianReplayEvents)
    ? (gameState?.guardianReplayEvents as readonly GuardianReplayEvent[])
    : [];

  return (
    <div className={`fixed inset-0 overflow-hidden flex justify-end ${(!surfaceState.backdropOwner || surfaceState.backdropOwner === "guardian_status_panel") ? "bg-black/60 backdrop-blur-xs" : "bg-transparent"} transition-opacity duration-300`} style={{ zIndex: globalUISurfaceManager.getZIndex("guardian_status_panel") }}>
      <div className="w-[540px] max-w-full h-full bg-slate-900 text-white shadow-2xl border-l border-slate-800 flex flex-col transform transition-transform duration-300 translate-x-0">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">🛡️</span>
              <div>
                <h2 className="font-extrabold text-base tracking-wide text-slate-100">
                  Guardian AI Safety System
                </h2>
                <p className="text-[11px] text-slate-400">
                  Mistake Prevention, Protection Modes & Risk Controls
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded bg-slate-800/80 text-xs font-bold"
              aria-label="Close panel"
            >
              ✕
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 border-b border-slate-800 text-xs font-semibold overflow-x-auto pb-1">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'categories', label: 'Risk Categories' },
              { id: 'thresholds', label: 'Thresholds' },
              { id: 'overrides', label: `Overrides (${activeOverrides.length})` },
              { id: 'audit', label: 'Audit & FP' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => handleTabClick(t.id as typeof currentTab)}
                className={`px-3 py-1.5 rounded-t-lg transition-colors whitespace-nowrap ${
                  currentTab === t.id
                    ? 'bg-slate-800 text-emerald-400 font-bold border-b-2 border-emerald-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          
          {/* TAB 1: OVERVIEW */}
          {currentTab === 'overview' && (
            <div className="space-y-4">
              
              {/* Master Enable Toggle */}
              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-100">Guardian AI Active</div>
                  <div className="text-[11px] text-slate-400">Master safety assistant enable switch</div>
                </div>
                <button
                  onClick={() => onUpdateSettings({ ...settings, enabled: !settings.enabled })}
                  className={`px-4 py-2 rounded-lg font-bold transition-colors text-xs ${
                    settings.enabled
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
                  }`}
                >
                  {settings.enabled ? 'ENABLED' : 'DISABLED'}
                </button>
              </div>

              {/* Protection Level Selector */}
              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <label className="font-bold text-slate-200 block">Protection Level</label>
                <select
                  value={settings.protectionLevel}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      protectionLevel: e.target.value as GuardianAiProtectionLevel,
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-semibold"
                >
                  <option value="off">Off (Silent Monitoring)</option>
                  <option value="critical_only">Critical Only (Bankruptcy & Game Loss)</option>
                  <option value="major_mistakes">Major Mistakes (Recommended Default)</option>
                  <option value="strategic_caution">Strategic Caution (Broad Warnings)</option>
                  <option value="maximum_protection">Maximum Protection (All Warnings & Checks)</option>
                </select>
                <p className="text-[11px] text-slate-400 italic">
                  Controls how strictly Guardian AI intercepts risky or costly actions.
                </p>
              </div>

              {/* Response Mode Selector */}
              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <label className="font-bold text-slate-200 block">Response Mode</label>
                <select
                  value={settings.responseMode}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      responseMode: e.target.value as GuardianAiResponseMode,
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-semibold"
                >
                  <option value="notify_only">Notify Only (Non-blocking alerts)</option>
                  <option value="warn_before_action">Warn Before Action (Inline & Modal warnings)</option>
                  <option value="require_confirmation">Require Confirmation (Confirmation tokens for risks)</option>
                  <option value="adaptive">Adaptive (Smart context-driven authority)</option>
                </select>
              </div>

              {/* Subsystem Toggles */}
              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
                <span className="font-bold text-slate-200 block">Subsystem Integrations</span>
                
                <div className="flex items-center justify-between">
                  <span>Log to Activity Ledger</span>
                  <input
                    type="checkbox"
                    checked={settings.logToActivityLedger}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, logToActivityLedger: e.target.checked })
                    }
                    className="rounded border-slate-700 bg-slate-900"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span>Record Deterministic Replay Events</span>
                  <input
                    type="checkbox"
                    checked={settings.recordReplayEvents}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, recordReplayEvents: e.target.checked })
                    }
                    className="rounded border-slate-700 bg-slate-900"
                  />
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: RISK CATEGORIES */}
          {currentTab === 'categories' && (
            <div className="space-y-3">
              <div className="text-slate-400 text-[11px]">
                Toggle individual risk evaluators (22 categories available).
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {GUARDIAN_RISK_CATEGORIES.map((cat) => {
                  const evaluatorKey = cat as keyof GuardianEvaluatorToggles;
                  const isChecked = Boolean(settings.evaluators?.[evaluatorKey]);
                  return (
                    <label
                      key={cat}
                      className={`p-2.5 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                        isChecked ? 'bg-slate-950 border-emerald-500/40 text-slate-200' : 'bg-slate-950/40 border-slate-800 text-slate-500'
                      }`}
                    >
                      <span className="font-mono uppercase text-[11px]">{cat.replace('_', ' ')}</span>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const newEvaluators = {
                            ...settings.evaluators,
                            [evaluatorKey]: e.target.checked,
                          };
                          onUpdateSettings({ ...settings, evaluators: newEvaluators });
                        }}
                        className="rounded border-slate-700 bg-slate-900"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: THRESHOLDS */}
          {currentTab === 'thresholds' && (
            <div className="space-y-4">
              <div className="text-slate-400 text-[11px]">
                Fine-tune quantitative risk detection thresholds.
              </div>

              {/* Liquidity Reserve Multiplier */}
              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between font-bold">
                  <span>Liquidity Reserve Multiplier</span>
                  <span className="font-mono text-emerald-400">{settings.thresholds.liquidityTurnsReserve.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.1"
                  value={settings.thresholds.liquidityTurnsReserve}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      thresholds: {
                        ...settings.thresholds,
                        liquidityTurnsReserve: parseFloat(e.target.value),
                      },
                    })
                  }
                  className="w-full"
                />
              </div>

              {/* Contract Grace Days */}
              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between font-bold">
                  <span>Contract Expiry Grace Turns</span>
                  <span className="font-mono text-emerald-400">{settings.thresholds.highValueContractRatio} turns</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={settings.thresholds.highValueContractRatio}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      thresholds: {
                        ...settings.thresholds,
                        highValueContractRatio: parseInt(e.target.value, 10),
                      },
                    })
                  }
                  className="w-full"
                />
              </div>

              {/* Supply Safety Margin */}
              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between font-bold">
                  <span>Supply Safety Margin</span>
                  <span className="font-mono text-emerald-400">{settings.thresholds.lowActionTokenThreshold} turns</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={settings.thresholds.lowActionTokenThreshold}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      thresholds: {
                        ...settings.thresholds,
                        lowActionTokenThreshold: parseInt(e.target.value, 10),
                      },
                    })
                  }
                  className="w-full"
                />
              </div>

              {/* Max Debt Service Ratio */}
              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between font-bold">
                  <span>Max Debt Service Ratio</span>
                  <span className="font-mono text-emerald-400">{Math.round(settings.thresholds.debtToEquityRatioLimit * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={settings.thresholds.debtToEquityRatioLimit}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      thresholds: {
                        ...settings.thresholds,
                        debtToEquityRatioLimit: parseFloat(e.target.value),
                      },
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>
          )}

          {/* TAB 4: SESSION OVERRIDES */}
          {currentTab === 'overrides' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Active session overrides in current game:</span>
                {activeOverrides.length > 0 && onUpdateGameState && (
                  <button
                    onClick={() => {
                      onUpdateGameState((st) => ({ ...st, activeSessionOverrides: [] })); // V11.1: "Clear All" kept every override made for the whole match
                    }}
                    className="px-2.5 py-1 bg-red-900/60 hover:bg-red-800 text-red-200 rounded font-semibold text-[11px]"
                  >
                    Clear All Overrides
                  </button>
                )}
              </div>

              {activeOverrides.length === 0 ? (
                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 text-center text-slate-500 italic">
                  No active session overrides present.
                </div>
              ) : (
                <div className="space-y-2">
                  {activeOverrides.map((ov) => (
                    <div key={ov.id} className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-200">{ov.riskCategory}</div>
                        <div className="text-[10px] font-mono text-slate-400">
                          Action: {ov.actionType} | Scope: {ov.scope}
                        </div>
                      </div>
                      {onUpdateGameState && (
                        <button
                          onClick={() => {
                            onUpdateGameState((st) => {
                              const existing = Array.isArray(st.activeSessionOverrides)
                                ? (st.activeSessionOverrides as readonly GuardianActiveSessionOverride[])
                                : [];
                              return {
                                ...st,
                                activeSessionOverrides: existing.filter((item) => item.id !== ov.id),
                              };
                            });
                          }}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px]"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: AUDIT & FALSE POSITIVES */}
          {currentTab === 'audit' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-300">False-Positive Feedback Logs ({fpLogs.length})</span>
                {fpLogs.length > 0 && onUpdateGameState && (
                  <button
                    onClick={() => {
                      onUpdateGameState((st) => resetGuardianFalsePositiveSensitivity(st));
                    }}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-semibold text-[11px]"
                  >
                    Reset All Sensitivity
                  </button>
                )}
              </div>

              {fpLogs.length === 0 ? (
                <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-center text-slate-500 italic">
                  No false-positive feedback reported yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {fpLogs.map((log) => (
                    <div key={log.feedbackId} className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-200">{log.category}</span>
                        <span className="text-[10px] font-mono text-slate-400 ml-2">Action: {log.actionType}</span>
                      </div>
                      <span className="font-mono text-amber-400 font-bold">Count: {log.count}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-slate-800">
                <span className="font-bold text-slate-300 block mb-2">Replay Events Logged: {replayEvents.length}</span>
                <p className="text-slate-400 text-[11px]">
                  All Guardian AI safety evaluations are deterministically recorded for replay verification.
                </p>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export interface GuardianFloatingButtonProps {
  readonly settings: GuardianAiSettings;
  readonly onClick: () => void;
  readonly unreadCount?: number;
}

export const GuardianFloatingButton: React.FC<GuardianFloatingButtonProps> = ({
  settings,
  onClick,
  unreadCount = 0,
}) => {
  const isEnabled = settings.enabled;
  const level = settings.protectionLevel || 'off';
  const widgetId = "guardian_floating_button";
  const managerState = useGlobalUISurfaceManager();
  const bounds = managerState.surfaceBounds[widgetId];
  const relocatedPos = bounds?.isRelocated ? bounds.relocatedPos : undefined;

  return (
    <button
      onClick={onClick}
      aria-label="Guardian AI Safety Controls"
      style={{
        zIndex: globalUISurfaceManager.getZIndex("guardian_floating_button"),
        ...(relocatedPos ? { position: 'fixed', left: `${relocatedPos.x}px`, top: `${relocatedPos.y}px`, bottom: 'auto', right: 'auto' } : {})
      }}
      className={`fixed bottom-6 right-52 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 border ${
        isEnabled
          ? 'bg-slate-900 hover:bg-slate-800 text-emerald-400 border-emerald-500/50 ring-2 ring-emerald-500/30'
          : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-slate-700'
      }`}
    >
      <span className="text-base">🛡️</span>
      <div className="flex flex-col text-left leading-tight">
        <span className="text-[11px] font-bold tracking-wide">Guardian</span>
        <span className="text-[9px] font-mono uppercase opacity-80 font-semibold">
          {isEnabled ? level.replace('_', ' ') : 'OFF'}
        </span>
      </div>
      {unreadCount > 0 && (
        <span className="ml-1 px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold">
          {unreadCount}
        </span>
      )}
      <WidgetConflictStatusOverlay widgetId={widgetId} />
    </button>
  );
};

export interface GuardianAiCenterModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly settings: GuardianAiSettings;
  readonly gameSettings: GameSettingsState;
  readonly onUpdateSettings: (newSettings: GuardianAiSettings) => void;
  readonly onUpdateGameSettings: (updater: (prev: GameSettingsState) => GameSettingsState) => void;
  readonly activeTab?: 'overview' | 'categories' | 'thresholds' | 'overrides' | 'audit' | 'interface';
  readonly onTabChange?: (tab: 'overview' | 'categories' | 'thresholds' | 'overrides' | 'audit' | 'interface') => void;
  readonly gameState?: any;
  readonly onUpdateGameState?: (updater: (prev: any) => any) => void;
}

export const GuardianAiCenterModal: React.FC<GuardianAiCenterModalProps> = ({
  isOpen,
  onClose,
  settings,
  gameSettings,
  onUpdateSettings,
  onUpdateGameSettings,
  activeTab = 'overview',
  onTabChange,
  gameState,
  onUpdateGameState,
}) => {
  const surfaceState = useGlobalUISurfaceManager();
  const [currentTab, setCurrentTab] = useState<'overview' | 'categories' | 'thresholds' | 'overrides' | 'audit' | 'interface'>(activeTab);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeTab) setCurrentTab(activeTab);
  }, [activeTab]);

  // See SettingsExperienceShell: autofocus must not depend on a callback whose
  // identity changes every render, or focus is stolen back on each keystroke.
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    if (modalRef.current) {
      const focusables = modalRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        modalRef.current.focus();
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
      } else if (e.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        ).filter(el => !el.hasAttribute('disabled'));

        if (focusables.length === 0) return;

        const firstElement = focusables[0];
        const lastElement = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement || !modalRef.current.contains(document.activeElement)) {
            e.preventDefault?.();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement || !modalRef.current.contains(document.activeElement)) {
            e.preventDefault?.();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // Deliberately NOT depending on onClose -- it is an inline arrow from the
    // parent, so a dep here would re-run this effect (and re-steal focus)
    // on every render.
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTabClick = (tab: typeof currentTab) => {
    setCurrentTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  const activeOverrides = Array.isArray(gameState?.activeSessionOverrides)
    ? (gameState?.activeSessionOverrides as readonly GuardianActiveSessionOverride[])
    : [];

  const fpLogs = Array.isArray(gameState?.guardianFalsePositiveFeedbackLogs)
    ? (gameState?.guardianFalsePositiveFeedbackLogs as readonly GuardianFalsePositiveFeedback[])
    : [];

  const isEnabled = settings.enabled;
  const protectionLevelLabel = (settings.protectionLevel || 'major_mistakes').replace('_', ' ');

  return (
    <div
      /* z-[9999] removed for Tier 6 z-index isolation */
      className={`fixed inset-0 ${(!surfaceState.backdropOwner || surfaceState.backdropOwner === "guardian_ai_center") ? "bg-black/85 backdrop-blur-md" : "bg-transparent"} flex items-center justify-center p-4 overflow-hidden`}
      style={{ zIndex: globalUISurfaceManager.getZIndex("guardian_ai_center") }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="guardian-ai-center-title"
    >
      <div
        ref={modalRef}
        className="bg-slate-900 border border-emerald-500/40 rounded-2xl w-full max-w-5xl h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] flex flex-col shadow-2xl text-white overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        {/* Sticky Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🛡️</span>
            <div>
              <div className="flex items-center gap-3">
                <h2 id="guardian-ai-center-title" className="text-xl font-bold text-emerald-300">
                  Guardian AI Center
                </h2>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider ${
                  isEnabled
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}>
                  {isEnabled ? `Protection: ${protectionLevelLabel}` : 'Status: Disabled'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Mistake Prevention, Safety Controls, Risk Thresholds & Interface Settings
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-sm font-bold transition flex items-center gap-1"
            aria-label="Close Guardian AI Center"
          >
            <span>✕ Close</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 border-b border-slate-800 bg-slate-950/60 px-5 pt-3 overflow-x-auto text-xs font-semibold shrink-0">
          {[
            { id: 'overview', label: 'Overview & Protection' },
            { id: 'categories', label: 'Risk Categories' },
            { id: 'thresholds', label: 'Quantitative Thresholds' },
            { id: 'overrides', label: `Session Overrides (${activeOverrides.length})` },
            { id: 'audit', label: 'Audit & FP Feedback' },
            { id: 'interface', label: '🎨 Presentation & Interface' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => handleTabClick(t.id as typeof currentTab)}
              className={`px-4 py-2 rounded-t-lg transition-colors whitespace-nowrap ${
                currentTab === t.id
                  ? 'bg-slate-900 text-emerald-400 font-bold border-b-2 border-emerald-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6 text-xs">
          {currentTab === 'overview' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-100">Guardian AI Active</div>
                  <div className="text-[11px] text-slate-400 font-normal">Master safety assistant enable switch</div>
                </div>
                <button
                  onClick={() => onUpdateSettings({ ...settings, enabled: !settings.enabled })}
                  className={`px-5 py-2.5 rounded-lg font-bold transition-colors text-xs ${
                    settings.enabled
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
                  }`}
                >
                  {settings.enabled ? 'ENABLED' : 'DISABLED'}
                </button>
              </div>

              <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <label className="font-bold text-slate-200 block text-sm">Protection Level</label>
                <select
                  value={settings.protectionLevel}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      protectionLevel: e.target.value as GuardianAiProtectionLevel,
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2.5 font-semibold"
                >
                  <option value="off">Off (Silent Monitoring)</option>
                  <option value="critical_only">Critical Only (Bankruptcy & Game Loss)</option>
                  <option value="major_mistakes">Major Mistakes (Recommended Default)</option>
                  <option value="strategic_caution">Strategic Caution (Broad Warnings)</option>
                  <option value="maximum_protection">Maximum Protection (All Warnings & Checks)</option>
                </select>
                <p className="text-[11px] text-slate-400 italic">
                  Controls how strictly Guardian AI intercepts risky or costly actions.
                </p>
              </div>

              <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <label className="font-bold text-slate-200 block text-sm">Response Mode</label>
                <select
                  value={settings.responseMode}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      responseMode: e.target.value as GuardianAiResponseMode,
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2.5 font-semibold"
                >
                  <option value="notify_only">Notify Only (Non-blocking alerts)</option>
                  <option value="warn_before_action">Warn Before Action (Inline & Modal warnings)</option>
                  <option value="require_confirmation">Require Confirmation (Confirmation tokens for risks)</option>
                  <option value="adaptive">Adaptive (Smart context-driven authority)</option>
                </select>
              </div>

              <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
                <span className="font-bold text-slate-200 block text-sm">Subsystem Integrations</span>
                <div className="flex items-center justify-between">
                  <span>Log to Activity Ledger</span>
                  <input
                    type="checkbox"
                    checked={settings.logToActivityLedger}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, logToActivityLedger: e.target.checked })
                    }
                    className="rounded border-slate-700 bg-slate-900"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span>Record Deterministic Replay Events</span>
                  <input
                    type="checkbox"
                    checked={settings.recordReplayEvents}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, recordReplayEvents: e.target.checked })
                    }
                    className="rounded border-slate-700 bg-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {currentTab === 'categories' && (
            <div className="space-y-3">
              <div className="text-slate-400 text-[11px]">
                Toggle individual risk evaluators (22 categories available).
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {GUARDIAN_RISK_CATEGORIES.map((cat) => {
                  const evaluatorKey = cat as keyof GuardianEvaluatorToggles;
                  const isChecked = Boolean(settings.evaluators?.[evaluatorKey]);
                  return (
                    <label
                      key={cat}
                      className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                        isChecked ? 'bg-slate-950 border-emerald-500/40 text-slate-200' : 'bg-slate-950/40 border-slate-800 text-slate-500'
                      }`}
                    >
                      <span className="font-mono uppercase text-[11px] font-semibold">{cat.replace('_', ' ')}</span>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const newEvaluators = {
                            ...settings.evaluators,
                            [evaluatorKey]: e.target.checked,
                          };
                          onUpdateSettings({ ...settings, evaluators: newEvaluators });
                        }}
                        className="rounded border-slate-700 bg-slate-900"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {currentTab === 'thresholds' && (
            <div className="space-y-4">
              <div className="text-slate-400 text-[11px]">
                Fine-tune quantitative risk detection thresholds.
              </div>
              <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between font-bold">
                  <span>Liquidity Reserve Multiplier</span>
                  <span className="font-mono text-emerald-400">{settings.thresholds.liquidityTurnsReserve.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.1"
                  value={settings.thresholds.liquidityTurnsReserve}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      thresholds: {
                        ...settings.thresholds,
                        liquidityTurnsReserve: parseFloat(e.target.value),
                      },
                    })
                  }
                  className="w-full"
                />
              </div>
              <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between font-bold">
                  <span>Contract Expiry Grace Turns</span>
                  <span className="font-mono text-emerald-400">{settings.thresholds.highValueContractRatio} turns</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={settings.thresholds.highValueContractRatio}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      thresholds: {
                        ...settings.thresholds,
                        highValueContractRatio: parseInt(e.target.value, 10),
                      },
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>
          )}

          {currentTab === 'overrides' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Active session overrides in current game:</span>
                {activeOverrides.length > 0 && onUpdateGameState && (
                  <button
                    onClick={() => {
                      onUpdateGameState((st) => ({ ...st, activeSessionOverrides: [] })); // V11.1: "Clear All" kept every override made for the whole match
                    }}
                    className="px-3 py-1 bg-red-900/60 hover:bg-red-800 text-red-200 rounded font-semibold text-xs"
                  >
                    Clear All Overrides
                  </button>
                )}
              </div>
              {activeOverrides.length === 0 ? (
                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 text-center text-slate-500 italic">
                  No active session overrides present.
                </div>
              ) : (
                <div className="space-y-2">
                  {activeOverrides.map((ov) => (
                    <div key={ov.id} className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-200">{ov.riskCategory}</div>
                        <div className="text-[10px] font-mono text-slate-400">
                          Action: {ov.actionType} | Scope: {ov.scope}
                        </div>
                      </div>
                      {onUpdateGameState && (
                        <button
                          onClick={() => {
                            onUpdateGameState((st) => {
                              const existing = Array.isArray(st.activeSessionOverrides)
                                ? (st.activeSessionOverrides as readonly GuardianActiveSessionOverride[])
                                : [];
                              return {
                                ...st,
                                activeSessionOverrides: existing.filter((item) => item.id !== ov.id),
                              };
                            });
                          }}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentTab === 'audit' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-300">False-Positive Feedback Logs ({fpLogs.length})</span>
                {fpLogs.length > 0 && onUpdateGameState && (
                  <button
                    onClick={() => {
                      onUpdateGameState((st) => resetGuardianFalsePositiveSensitivity(st));
                    }}
                    className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-semibold text-xs"
                  >
                    Reset All Sensitivity
                  </button>
                )}
              </div>
              {fpLogs.length === 0 ? (
                <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 text-center text-slate-500 italic">
                  No false-positive feedback reported yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {fpLogs.map((log) => (
                    <div key={log.feedbackId} className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-200">{log.category}</span>
                        <span className="text-[10px] font-mono text-slate-400 ml-2">Action: {log.actionType}</span>
                      </div>
                      <span className="font-mono text-amber-400 font-bold">Count: {log.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentTab === 'interface' && (
            <div className="space-y-4">
              <div className="text-slate-400 text-[11px]">
                Configure Guardian AI presentation modes, floating button, side panel access, and interface positioning.
              </div>

              <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <label className="font-bold text-slate-200 block text-sm">Default Opening Style</label>
                <select
                  value={gameSettings.defaultGuardianOpeningStyle || 'center'}
                  onChange={(e) =>
                    onUpdateGameSettings((prev) => ({
                      ...prev,
                      defaultGuardianOpeningStyle: e.target.value as 'center' | 'side_panel',
                    }))
                  }
                  className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2.5 font-semibold"
                >
                  <option value="center">Centered Modal (Default Guardian AI Center)</option>
                  <option value="side_panel">Side Panel Drawer (Classic View)</option>
                </select>
                <p className="text-[11px] text-slate-400 italic">
                  Determines which view style is launched when accessing Guardian AI.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-200">Show Guardian Floating Button</div>
                    <div className="text-[10px] text-slate-400">Display persistent floating widget</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(gameSettings.showGuardianFloatingButton)}
                    onChange={(e) =>
                      onUpdateGameSettings((prev) => ({ ...prev, showGuardianFloatingButton: e.target.checked }))
                    }
                    className="rounded border-slate-700 bg-slate-900"
                  />
                </div>

                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-200">Show Guardian AI Safety in Quick Actions</div>
                    <div className="text-[10px] text-slate-400">Display Guardian AI entry in Quick Actions toolbar</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(gameSettings.showGuardianInQuickActions)}
                    onChange={(e) =>
                      onUpdateGameSettings((prev) => ({ ...prev, showGuardianInQuickActions: e.target.checked }))
                    }
                    className="rounded border-slate-700 bg-slate-900"
                  />
                </div>

                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-200">Enable Side Panel Access</div>
                    <div className="text-[10px] text-slate-400">Allow side panel drawer mode in settings</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(gameSettings.enableGuardianSidePanelAccess)}
                    onChange={(e) =>
                      onUpdateGameSettings((prev) => ({ ...prev, enableGuardianSidePanelAccess: e.target.checked }))
                    }
                    className="rounded border-slate-700 bg-slate-900"
                  />
                </div>

                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-200">Hide Floating Button When Center Open</div>
                    <div className="text-[10px] text-slate-400 font-normal">Suppress widget while centered modal is open</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={gameSettings.hideGuardianFloatingButtonWhileCenterOpen ?? true}
                    onChange={(e) =>
                      onUpdateGameSettings((prev) => ({ ...prev, hideGuardianFloatingButtonWhileCenterOpen: e.target.checked }))
                    }
                    className="rounded border-slate-700 bg-slate-900"
                  />
                </div>

                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-200">Hide Floating Button While Modal Open</div>
                    <div className="text-[10px] text-slate-400 font-normal">Suppress widget during any blocking modal</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={gameSettings.hideGuardianFloatingButtonWhileAnotherBlockingModalOpen ?? true}
                    onChange={(e) =>
                      onUpdateGameSettings((prev) => ({ ...prev, hideGuardianFloatingButtonWhileAnotherBlockingModalOpen: e.target.checked }))
                    }
                    className="rounded border-slate-700 bg-slate-900"
                  />
                </div>

                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-200">Allow Floating Button Dragging</div>
                    <div className="text-[10px] text-slate-400 font-normal">Enable drag-to-reposition for widget</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(gameSettings.allowGuardianFloatingButtonDragging)}
                    onChange={(e) =>
                      onUpdateGameSettings((prev) => ({ ...prev, allowGuardianFloatingButtonDragging: e.target.checked }))
                    }
                    className="rounded border-slate-700 bg-slate-900"
                  />
                </div>

                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-200">Remember Floating Position</div>
                    <div className="text-[10px] text-slate-400 font-normal">Save custom widget position across sessions</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(gameSettings.rememberGuardianFloatingPosition)}
                    onChange={(e) =>
                      onUpdateGameSettings((prev) => ({ ...prev, rememberGuardianFloatingPosition: e.target.checked }))
                    }
                    className="rounded border-slate-700 bg-slate-900"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
                <span className="font-bold text-slate-200 block text-sm">Reset Actions</span>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onUpdateGameSettings(resetGuardianInterfacePosition)}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition"
                  >
                    Reset Guardian Interface Position
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateGameSettings(resetGuardianInterfaceLayout)}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition"
                  >
                    Reset Guardian Interface Layout
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


// =========================================
// TYPE DEFINITIONS AND INTERFACES
// =========================================


export interface Notification {
  id: string;
  type: keyof typeof NOTIFICATION_TYPES;
  notificationType: NotificationType;
  message: string;
  timestamp: number;
  day: number;
  read: boolean;
  persistent?: boolean;
  /** V9.9 (SECTION 20AU): true once the toast has left the lane; the entry stays in the list, saves and History. */
  toastHidden?: boolean;
  /** V9.9 (SECTION 20AU): true when the toast was raised while a window was open — it is drawn over that window (missing = false). */
  toastOverModal?: boolean;
  /** V11.3: a remark of an assistant about the match. The Atlas keeps it in the message history: its map and its adviser say the same. */
  remark?: boolean;
  guardianRiskId?: string;
  guardianEvaluationId?: string;
  ledgerEventId?: string;
  metadata?: any;
}

export interface PersonalRecord {
  highestChallenge: number;
  mostExpensiveResourceSold: { resource: string; price: number };
  consecutiveWins: number;
  maxMoney: number;
  fastestChallengeWin: number;
  totalEarned: number;
}

export interface ConfirmationDialog {
  isOpen: boolean;
  // V9.9 (SECTION 20AU): 'actionOverride' / 'actionLimitNotice' (were 'endDay'), 'emergencyLoan' and 'endTurnLiquidation' never offer "Don't ask me again".
  type: 'actionOverride' | 'actionLimitNotice' | 'emergencyLoan' | 'endTurnLiquidation' | 'travel' | 'sell' | 'challenge' | 'endDay' | 'settingsPreset' | 'sellAllInventory' | 'teamAiOverrideRequest' | 'aiActionApprovalRequest' | 'clearAiMemory' | 'persistentAbandon' | 'resetPersistentProfile' | 'resetAllPersistentProfiles' | 'enablePersistentMemory' | 'disablePersistentMemory' | 'deletePersistentMemory' | 'importPersistentMemory' | 'experienceModeChange' | 'campaignNew' | 'guard' | null;
  title: string;
  message: string;
  confirmText: string;
  onConfirm: () => void;
  data?: any;
}

export interface AIAction {
  type: 'challenge' | 'travel' | 'sell' | 'collect' | 'think' | 'end_turn' | 'special_ability' | 'invest' | 'buy_equipment' | 'sabotage' | 'craft' | 'buy_market' | 'region_deposit' | 'cashout_region' | 'give_cash' | 'give_resource' | 'take_advanced_loan' | 'repay_advanced_loan' | 'refinance_advanced_loan'
    // Team Treasury Phase T5: 'request_team_funds' was already produced (via an unsafe `as` cast)
    // by the T2 funding-request flow; this makes it (and its contribution counterpart) real members.
    | 'contribute_treasury' | 'request_team_funds' | 'vote' | 'propose_law' | 'wait' | 'loan' | 'launch_sequence'
    | 'launch_expedition' | 'launchExpedition' | 'equip_relic' | 'equipRelic' | 'use_relic_ability' | 'useRelicAbility' | 'accept_regional_contract' | 'accept_contract' | 'acceptContract' | 'fulfill_regional_contract'
    | 'start_narrative_story_leg' | 'startNarrativeStoryLeg' | 'resolveExpeditionBeatChoice' | 'resolve_expedition_beat_choice' | 'buy_supplies' | 'BUY_SUPPLIES'
    | 'invest_infrastructure' | 'invest_infrastructure_project' | 'start_infrastructure_project' | 'startInfrastructure' | 'contribute_infrastructure_labor' | 'contributeInfrastructureLabor' | 'complete_infrastructure_project' | 'upgrade_regional_dev_level' | 'apply_regional_bonus'
    | 'resolve_crisis_choice' | 'resolveCrisisChoice' | 'mitigate_crisis' | 'mitigateCrisis' | 'work' | 'double_or_nothing' | 'support' | 'progress_contract_objective' | 'deliver_contract_objectives'
    | 'megaproject_contribute'
    | 'create_replay_branch' | 'createReplayBranch' | 'switch_replay_branch' | 'switchReplayBranch' | 'switch_active_timeline' | 'simulate_alternative_action' | 'compute_branch_delta' | 'prune_replay_branch' | 'merge_timeline_outcomes';
  description: string;
  data?: any;
  parameters?: any;
  plan?: ActorAiPlan;
  traceMeta?: {
    domainWeights?: Partial<Record<PriorityDomain, number>>;
    factorWeights?: Record<string, number>;
    settingContributions?: DecisionContribution[];
    priorityFlow?: PriorityResolutionEntry[];
    prioritizedDomains?: PriorityDomain[];
    deprioritizedDomains?: PriorityDomain[];
    adjustedScore?: number;
    reasons?: string[];
    adaptiveSourceSnapshot?: TeamAdaptiveSourceSnapshot | null;
    actorAdaptiveEffectState?: ActorAdaptiveEffectState | null;
    scoreStages?: DecisionScoreStage[];
    decisionMetrics?: DecisionMetricsSnapshot;
    compactSummary?: AiDecisionCompactSummary;
    inactiveSettingStates?: DecisionSettingVisibilityState[];
    timelinePoint?: DecisionTimelinePoint;
    actorOverview?: ActorDecisionOverview;
    teamName?: string;
    relationshipLabel?: ActorRelationshipLabel;
    rejectedReasonSummary?: string[];
    aiStrategyLabScorePreview?: AiStrategyLabScorePreview | null;
  };
}

export interface ActionContext {
  isPlayerTurn: boolean;
  isCompetitiveMode: boolean;
  isTeamMode: boolean;
  isShopRegion: boolean;
  player: ActorState;
  currentActor?: ActorState | null;
  currentRegion?: typeof REGIONS[keyof typeof REGIONS];
  selectedMode: GameModeSelection | null;
  settings: GameSettingsState;
  day: number;
  totalDays: number;
  activeDebuffs: Debuff[];
  availableChallenges: any[];
  inventoryCount: number;
}

export interface WinConditionContext {
  winCondition: WinMetric;
  selectedMode: GameModeSelection | null;
  day: number;
  totalDays: number;
  playerValue: number;
  opponentValue: number;
  playerLabel: string;
  opponentLabel: string;
  playerMoney: number;
  opponentMoney: number;
  playerNetWorth: number;
  opponentNetWorth: number;
  playerRegions: number;
  opponentRegions: number;
  isTeamMode: boolean;
}

export interface WinConditionSummary {
  title: string;
  statusLine: string;
  gapLine: string;
  timeLine: string;
  recommendation: string;
  urgency: "low" | "medium" | "high";
}

export interface GroupedInventoryItem {
  resource: string;
  count: number;
  category: string;
  currentPrice: number;
  basePrice: number;
  trendLabel: string;
  isHighDemand: boolean;
  isCraftReady: boolean;
  usedInRecipes: string[];
  neededForRecipes: string[];
  valueRatio: number;
}

export interface TeamAiContext {
  profile?: TeamModeAiSystemProfile;
  winCondition?: WinMetric;
  selectedMode?: GameModeSelection | null;
  settings?: GameSettingsState;
  day?: number;
  totalDays?: number;
  teamActors?: ActorState[];
  opponentActors?: ActorState[];
  teamScore?: TeamScoreBreakdown;
  opponentScore?: TeamScoreBreakdown;
  opponentLead?: number;
  controlledRegions?: number;
  teammateWeakness?: boolean;
  craftingOpportunity?: boolean;
  activeDirectives?: TeamMessage[];
  currentTurn?: number;
}

export type AiStrategyLabTeamOverlayContext = Partial<TeamAiContext> & {
  teamBehind?: boolean;
  teamAhead?: boolean;
  teammateNeedsHelp?: boolean;
  opponentLead?: number;
};

export type AiStrategyLabOpponentOverlayContext = {
  opponentLead?: number;
  opponentTeamId?: string;
  opponentActors?: ActorState[];
  opponent?: ActorState | PlayerStateSnapshot | null;
};

export type V63AiOverlayContext = {
  selectedMode: GameModeSelection | null;
  actor: ActorState;
  relationshipLabel: ActorRelationshipLabel;
  settings: GameSettingsState;
  teamBrainContext?: TeamBrainContextV63 | null;
  strategyLabTeamContext?: AiStrategyLabTeamOverlayContext | null;
  opponentContext?: AiStrategyLabOpponentOverlayContext | null;
  // V6.7 Phase 2a: transparency-only Competitive AI override eligibility, keyed by decision type.
  // Never influences scoring (delta is always 0) — see applyCompetitiveAiOverrideOverlayV67.
  overrideOverlayContext?: { byDecisionType: Record<string, { eligible: boolean; reasonLabel: string; cost: number }> } | null;
  // V6.7 Phase 3d: sibling transparency-only overlay contexts for Shared Action Bank and
  // Emergency Actions — same shape and same zero-score-delta guarantee as overrideOverlayContext
  // above. (Action Lending is deliberately excluded — see the lendEligibilityRef removal note near
  // its declaration site for why previewing it here would risk recursive ranking passes.)
  bankDrawOverlayContext?: { byDecisionType: Record<string, { eligible: boolean; reasonLabel: string }> } | null;
  emergencyOverlayContext?: { byDecisionType: Record<string, { eligible: boolean; reasonLabel: string }> } | null;
};

export type ScoredTeamAiDecision = AIAction & { score: number; plan: ActorAiPlan; counterfactualEvaluations?: CounterfactualEvaluation[] };

// ============================================================================
// AI TUNING LAB (V7.3) — genome, pure Classic decision core, headless runner,
// evolution, JSON archive. Scoring functions have no React imports.
// ============================================================================

export const AI_TUNING_LAB_SCHEMA_VERSION = 1;
export const AI_TUNING_LAB_INITIAL_SIGMA = 0.18;
export const AI_TUNING_LAB_MUTATION_FRACTION = 0.4;
export const AI_TUNING_LAB_MAX_TURNS = 100;
export const AI_TUNING_LAB_STALEMATE_TURNS = 8;
export const AI_TUNING_LAB_MATCH_TIMEOUT_MS = 8000;
export const AI_TUNING_LAB_PAIRING_SEEDS = [1337, 4242, 9001];
export const AI_TUNING_LAB_DEFAULT_PLAN: ActorAiPlan = {
  summary: 'Tuning candidate',
  reason: 'Classic extracted scorer',
  confidence: 0.5,
  priority: 1,
  expectedValue: 0,
  updatedTurn: 0
};

export interface WeightSpec {
  name: string;
  type: 'multiplier' | 'int' | 'score' | 'probability' | 'bias';
  defaultValue: number;
  min: number;
  max: number;
  settingsKey?: keyof GameSettingsState;
  factorId?: string;
}

export const CURRENT_WEIGHT_SPEC: WeightSpec[] = [
  { name: 'factor.profit', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'profit' },
  { name: 'factor.risk', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'risk' },
  { name: 'factor.cash_safety', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'cash_safety' },
  { name: 'factor.travel', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'travel' },
  { name: 'factor.challenge', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'challenge' },
  { name: 'factor.resource', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'resource' },
  { name: 'factor.support', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'support' },
  { name: 'factor.coordination', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'coordination' },
  { name: 'factor.shared_cash', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'shared_cash' },
  { name: 'factor.role_obedience', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'role_obedience' },
  { name: 'factor.comeback', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'comeback' },
  { name: 'factor.sabotage', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'sabotage' },
  { name: 'factor.long_term', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'long_term' },
  { name: 'factor.region_control', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, factorId: 'region_control' },
  { name: 'aiFairnessLevel', type: 'multiplier', defaultValue: 0.75, min: 0, max: 1.25, settingsKey: 'aiFairnessLevel' },
  { name: 'aiPlanningDepth', type: 'int', defaultValue: 2, min: 1, max: 5, settingsKey: 'aiPlanningDepth' },
  { name: 'aiGrandTourPriority', type: 'multiplier', defaultValue: 1, min: 0, max: 3, settingsKey: 'aiGrandTourPriority' },
  { name: 'aiWinConditionSpendingStrength', type: 'multiplier', defaultValue: 1, min: 0, max: 3, settingsKey: 'aiWinConditionSpendingStrength' },
  { name: 'aiStandingWeight', type: 'multiplier', defaultValue: 1, min: 0, max: 3, settingsKey: 'aiStandingWeight' },
  { name: 'aiStandingPriority', type: 'multiplier', defaultValue: 1, min: 0, max: 3, settingsKey: 'aiStandingPriority' },
  { name: 'teammatePerformanceSyncStrength', type: 'multiplier', defaultValue: 1, min: 0, max: 3, settingsKey: 'teammatePerformanceSyncStrength' },
  { name: 'teammatePerformanceSync2Strength', type: 'multiplier', defaultValue: 1, min: 0, max: 3, settingsKey: 'teammatePerformanceSync2Strength' },
  { name: 'teamBrainTeammateSupportBias', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, settingsKey: 'teamBrainTeammateSupportBias' },
  { name: 'teamBrainOpponentPressureBias', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, settingsKey: 'teamBrainOpponentPressureBias' },
  { name: 'teamBrainTravelDiscipline', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, settingsKey: 'teamBrainTravelDiscipline' },
  { name: 'teamBrainRiskScaling', type: 'multiplier', defaultValue: 1, min: 0.5, max: 1.75, settingsKey: 'teamBrainRiskScaling' },
  { name: 'aiRegionalContractPriority', type: 'multiplier', defaultValue: 1, min: 0, max: 3, settingsKey: 'aiRegionalContractPriority' },
  { name: 'aiInfrastructurePriority', type: 'multiplier', defaultValue: 1, min: 0, max: 3, settingsKey: 'aiInfrastructurePriority' },
  { name: 'aiRelicEquipPriority', type: 'multiplier', defaultValue: 1, min: 0, max: 3, settingsKey: 'aiRelicEquipPriority' },
  { name: 'aiCrisisMitigationPriority', type: 'multiplier', defaultValue: 1, min: 0, max: 3, settingsKey: 'aiCrisisMitigationPriority' },
  { name: 'teamAiStrategicCommandDirectiveScoreBias', type: 'score', defaultValue: 15, min: 0, max: 100, settingsKey: 'teamAiStrategicCommandDirectiveScoreBias' },
  { name: 'economyMinimumChallengeProbability', type: 'probability', defaultValue: 0.65, min: 0, max: 1, settingsKey: 'economyMinimumChallengeProbability' },
  { name: 'teamAiEndgameAggressionMultiplier', type: 'multiplier', defaultValue: 1.5, min: 1, max: 3, settingsKey: 'teamAiEndgameAggressionMultiplier' },
  { name: 'teamAiEndgameOverrideBias', type: 'bias', defaultValue: 0.15, min: 0, max: 1, settingsKey: 'teamAiEndgameOverrideBias' },
  { name: 'teamAiEndgameCashConversionStrength', type: 'score', defaultValue: 50, min: 0, max: 100, settingsKey: 'teamAiEndgameCashConversionStrength' },
  { name: 'adaptiveAiAggressionMultiplier', type: 'multiplier', defaultValue: 1, min: 0.5, max: 2, settingsKey: 'adaptiveAiAggressionMultiplier' },
  { name: 'adaptiveAiSupportFocus', type: 'bias', defaultValue: 0.5, min: 0, max: 2, settingsKey: 'adaptiveAiSupportFocus' },
  { name: 'adaptiveAiRiskBias', type: 'bias', defaultValue: 1, min: 0.5, max: 2, settingsKey: 'adaptiveAiRiskBias' },
  { name: 'adaptiveAiEconomyRecoveryBias', type: 'bias', defaultValue: 1, min: 0.5, max: 2, settingsKey: 'adaptiveAiEconomyRecoveryBias' },
  { name: 'adaptiveAiDisruptionBias', type: 'bias', defaultValue: 0.8, min: 0, max: 2, settingsKey: 'adaptiveAiDisruptionBias' },
  { name: 'opponentModelWeight', type: 'score', defaultValue: 15, min: 0, max: 50, settingsKey: 'opponentModelWeight' },
  { name: 'aiLoanRiskWeight', type: 'multiplier', defaultValue: 1, min: 0, max: 2, settingsKey: 'aiLoanRiskWeight' },
  { name: 'aiLoanRepaymentPriority', type: 'multiplier', defaultValue: 1, min: 0, max: 2, settingsKey: 'aiLoanRepaymentPriority' },
  { name: 'aiLoanRefinancingWeight', type: 'multiplier', defaultValue: 1, min: 0, max: 2, settingsKey: 'aiLoanRefinancingWeight' },
  { name: 'planSwitchingCost', type: 'score', defaultValue: 15, min: 0, max: 50, settingsKey: 'planSwitchingCost' },
  { name: 'teamAiThreatTargetingStrength', type: 'score', defaultValue: 60, min: 0, max: 100, settingsKey: 'teamAiThreatTargetingStrength' }
];

export interface AiGenome {
  id: string;
  parentId: string | null;
  schemaVersion: number;
  createdAtGameVersion: string;
  label: string | null;
  weights: Record<string, number>;
  mutationSigma: number;
  provenance: {
    generation: number;
    mutationDelta: Record<string, number> | null;
    selectedBy: 'human' | 'auto_metric' | 'seed' | 'immigrant';
  };
}

export interface SeededRng {
  next(): number;
}

export interface GoalSpec {
  id: string;
  label: string;
  kind: 'metric' | 'human_judged';
  scoreFn?: (final: CanonicalGameState, actorId: string) => number;
}

export interface MatchConfig {
  genomeA: AiGenome;
  genomeB: AiGenome;
  seed: number;
  maxTurns: number;
  goal: GoalSpec;
  positionSwap: boolean;
  wallClockMs?: number;
  botA?: TuningReferenceBotId | null;
  botB?: TuningReferenceBotId | null;
}

export interface MatchResult {
  seed: number;
  winnerGenomeId: string | null;
  goalScoreA: number;
  goalScoreB: number;
  turnsPlayed: number;
  terminated: 'goal_met' | 'turn_cap' | 'stalemate' | 'error';
  actionCounts: Record<string, number>;
  errorDetail: string | null;
  actionSequence?: string[];
}

export interface GenerationRecord {
  generation: number;
  goalId: string;
  contenders: [string, string];
  matches: MatchResult[];
  verdict: 'a' | 'b' | 'neither' | 'auto';
  verdictSource: 'human' | 'metric';
  referenceBotResults: Record<string, number> | null;
  bestGoalScore: number;
  timestamp: number;
}

export interface TuningArchive {
  schemaVersion: number;
  weightSpec: WeightSpec[];
  genomes: AiGenome[];
  generations: GenerationRecord[];
  champions: Record<string, string>;
}

export type TuningReferenceBotId = 'classic' | 'random' | 'greedy_cash' | 'scripted';

export interface ClassicAiRuntimeContext {
  settings: GameSettingsState;
  weights: Record<string, number>;
  rng: SeededRng;
  difficultyKey: string;
  specialAbilityActive: boolean;
  /**
   * V10.1 (SECTION 20BC): the live rival's own pricing and challenge list, read only when the hook is present (a match
   * started on V10.1). Without them enumerateLegalActions is exactly V10.0's: the flat classicTravelCost fares and the
   * region's four base challenges — the AI Tuning Lab, the reference bots and team AI never pass them.
   */
  travelCost?: (fromRegion: string, toRegion: string, actor: unknown) => number;
  challengesFor?: (actor: unknown) => unknown[] | null;
  /**
   * V10.1 (SECTION 20BC): the odds the live rival's roll really uses for a challenge (the 85% ceiling, the Tourist's +10%, fatigue), so the odds
   * the chooser ranks, stakes and (in Rival Recap) prints are the odds the roll uses. Without the hook the chooser reads classicSuccessChance, as before.
   */
  challengeChance?: (challenge: unknown, actor: unknown) => number;
}

/** V11.3: in a match on the shared rulebook a player without hooks of its own (the Tuning LAB, the reference bots) chooses by the numbers the rulebook will use. */
function rulebookHooks(state: CanonicalGameState, actorId: string): Pick<ClassicAiRuntimeContext, 'travelCost' | 'challengeChance'> {
  const world: unknown = state.gameState;
  if (!isKernelMatch(world)) return {};
  const seat = actorId === 'player' ? 0 : 1, quotes = new KernelQuotes(() => ({ gameState: world, player: state.player, ai: state.aiPlayer, settings: state.gameSettings }));
  return {
    travelCost: (from, to, actor) => quotes.fare(seat, from, to) ?? classicTravelCost(from, to, actor as never),
    challengeChance: (challenge, actor) => quotes.chance(seat, challenge) ?? classicSuccessChance(challenge as never, actor as never)
  };
}

let tuningGenomeIdCounter = 0;

export function createSeededRng(seed: number): SeededRng {
  const registry = new GameplayRngRegistry(seed >>> 0 || 1337);
  return {
    next() {
      return registry.draw('AIReasoning');
    }
  };
}

export function createCallbackSeededRng(draw: () => number): SeededRng {
  return { next: () => draw() };
}

function clampTuningNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function gaussianSample(rng: SeededRng): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng.next();
  while (v === 0) v = rng.next();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function nextTuningGenomeId(): string {
  tuningGenomeIdCounter += 1;
  return `genome_${tuningGenomeIdCounter}_${Date.now()}`;
}

export function defaultWeightsFromSpec(spec: WeightSpec[] = CURRENT_WEIGHT_SPEC): Record<string, number> {
  const weights: Record<string, number> = {};
  for (const item of spec) weights[item.name] = item.defaultValue;
  return weights;
}

export function createSeedGenome(label: string | null = 'Shipped defaults'): AiGenome {
  return {
    id: nextTuningGenomeId(),
    parentId: null,
    schemaVersion: AI_TUNING_LAB_SCHEMA_VERSION,
    createdAtGameVersion: GAME_VERSION,
    label,
    weights: defaultWeightsFromSpec(),
    mutationSigma: AI_TUNING_LAB_INITIAL_SIGMA,
    provenance: { generation: 0, mutationDelta: null, selectedBy: 'seed' }
  };
}

export function createImmigrantGenome(rng: SeededRng, spec: WeightSpec[] = CURRENT_WEIGHT_SPEC): AiGenome {
  const weights: Record<string, number> = {};
  for (const item of spec) {
    weights[item.name] = item.min + rng.next() * (item.max - item.min);
  }
  return {
    id: nextTuningGenomeId(),
    parentId: null,
    schemaVersion: AI_TUNING_LAB_SCHEMA_VERSION,
    createdAtGameVersion: GAME_VERSION,
    label: 'Immigrant',
    weights,
    mutationSigma: AI_TUNING_LAB_INITIAL_SIGMA,
    provenance: { generation: 0, mutationDelta: null, selectedBy: 'immigrant' }
  };
}

export function hydrateGenome(stored: AiGenome, currentFeatures: WeightSpec[] = CURRENT_WEIGHT_SPEC): {
  genome: AiGenome;
  added: string[];
  dropped: string[];
} {
  const currentNames = new Set(currentFeatures.map(item => item.name));
  const storedWeights = stored?.weights && typeof stored.weights === 'object' ? stored.weights : {};
  const added: string[] = [];
  const dropped: string[] = [];
  const weights: Record<string, number> = {};
  for (const feature of currentFeatures) {
    if (typeof storedWeights[feature.name] === 'number' && Number.isFinite(storedWeights[feature.name])) {
      weights[feature.name] = clampTuningNumber(storedWeights[feature.name], feature.min, feature.max);
    } else {
      weights[feature.name] = feature.defaultValue;
      added.push(feature.name);
    }
  }
  for (const key of Object.keys(storedWeights)) {
    if (!currentNames.has(key)) dropped.push(key);
  }
  return {
    genome: {
      id: typeof stored?.id === 'string' && stored.id ? stored.id : nextTuningGenomeId(),
      parentId: stored?.parentId ?? null,
      schemaVersion: AI_TUNING_LAB_SCHEMA_VERSION,
      createdAtGameVersion: typeof stored?.createdAtGameVersion === 'string' ? stored.createdAtGameVersion : GAME_VERSION,
      label: stored?.label ?? null,
      weights,
      mutationSigma: typeof stored?.mutationSigma === 'number' && Number.isFinite(stored.mutationSigma)
        ? Math.max(0.01, stored.mutationSigma)
        : AI_TUNING_LAB_INITIAL_SIGMA,
      provenance: {
        generation: Math.max(0, Math.floor(Number(stored?.provenance?.generation) || 0)),
        mutationDelta: stored?.provenance?.mutationDelta && typeof stored.provenance.mutationDelta === 'object'
          ? stored.provenance.mutationDelta
          : null,
        selectedBy: stored?.provenance?.selectedBy || 'seed'
      }
    },
    added,
    dropped
  };
}

export function mutate(parent: AiGenome, sigma: number, rng: SeededRng, spec: WeightSpec[] = CURRENT_WEIGHT_SPEC): AiGenome {
  const specByName = new Map(spec.map(item => [item.name, item]));
  const names = spec.map(item => item.name);
  const mutateCount = Math.max(1, Math.round(names.length * AI_TUNING_LAB_MUTATION_FRACTION));
  const shuffled = [...names];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }
  const chosen = new Set(shuffled.slice(0, mutateCount));
  const weights: Record<string, number> = { ...parent.weights };
  const mutationDelta: Record<string, number> = {};
  for (const name of chosen) {
    const feature = specByName.get(name);
    if (!feature) continue;
    const current = typeof weights[name] === 'number' ? weights[name] : feature.defaultValue;
    const span = feature.max - feature.min;
    const next = clampTuningNumber(current + gaussianSample(rng) * sigma * span, feature.min, feature.max);
    mutationDelta[name] = next - current;
    weights[name] = next;
  }
  return {
    id: nextTuningGenomeId(),
    parentId: parent.id,
    schemaVersion: AI_TUNING_LAB_SCHEMA_VERSION,
    createdAtGameVersion: GAME_VERSION,
    label: null,
    weights,
    mutationSigma: sigma,
    provenance: {
      generation: (parent.provenance?.generation || 0) + 1,
      mutationDelta,
      selectedBy: 'auto_metric'
    }
  };
}

export function gameSettingsToWeights(settings: GameSettingsState, spec: WeightSpec[] = CURRENT_WEIGHT_SPEC): Record<string, number> {
  const weights = defaultWeightsFromSpec(spec);
  const factors = Array.isArray(settings?.aiEvaluationFactors) ? settings.aiEvaluationFactors : [];
  for (const item of spec) {
    if (item.factorId) {
      const factor = factors.find(entry => entry.id === item.factorId);
      if (factor && typeof factor.weight === 'number') weights[item.name] = factor.weight;
    } else if (item.settingsKey) {
      const raw = (settings as any)[item.settingsKey];
      if (typeof raw === 'number' && Number.isFinite(raw)) weights[item.name] = raw;
    }
  }
  return weights;
}

export function weightsToGameSettings(base: GameSettingsState, weights: Record<string, number>, spec: WeightSpec[] = CURRENT_WEIGHT_SPEC): GameSettingsState {
  const next: GameSettingsState = JSON.parse(JSON.stringify(base));
  next.aiStrategyLabEnabled = true;
  const factors = Array.isArray(next.aiEvaluationFactors) ? next.aiEvaluationFactors : cloneAiEvaluationFactorsV63();
  for (const item of spec) {
    const value = typeof weights[item.name] === 'number' ? clampTuningNumber(weights[item.name], item.min, item.max) : item.defaultValue;
    if (item.factorId) {
      const factor = factors.find(entry => entry.id === item.factorId);
      if (factor) {
        factor.weight = value;
        factor.enabled = true;
      }
    } else if (item.settingsKey) {
      (next as any)[item.settingsKey] = item.type === 'int' ? Math.round(value) : value;
    }
  }
  next.aiEvaluationFactors = factors;
  return next;
}

export function createEmptyTuningArchive(): TuningArchive {
  return {
    schemaVersion: AI_TUNING_LAB_SCHEMA_VERSION,
    weightSpec: CURRENT_WEIGHT_SPEC.map(item => ({ ...item })),
    genomes: [],
    generations: [],
    champions: {}
  };
}

export const TUNING_LAB_GOALS: GoalSpec[] = [
  {
    id: 'most_money',
    label: 'Most money',
    kind: 'metric',
    scoreFn: (final, actorId) => {
      const actor = final.actorsById?.[actorId] || (actorId === 'ai' ? final.aiPlayer : final.player);
      const teamId = actor?.teamId || (actorId === 'ai' ? 'team_ai' : 'team_player');
      return selectTeamMoney(final, teamId) || Number(actor?.money) || 0;
    }
  },
  {
    id: 'most_regions',
    label: 'Most regions controlled',
    kind: 'metric',
    scoreFn: (final, actorId) => {
      const actor = final.actorsById?.[actorId] || (actorId === 'ai' ? final.aiPlayer : final.player);
      const teamId = actor?.teamId || (actorId === 'ai' ? 'team_ai' : 'team_player');
      return selectControlledRegions(final, teamId).length;
    }
  },
  {
    id: 'highest_net_worth',
    label: 'Highest net worth',
    kind: 'metric',
    scoreFn: (final, actorId) => {
      const actor = final.actorsById?.[actorId] || (actorId === 'ai' ? final.aiPlayer : final.player);
      const teamId = actor?.teamId || (actorId === 'ai' ? 'team_ai' : 'team_player');
      return selectTeamNetWorth(final, teamId) || Number(actor?.netWorth) || Number(actor?.money) || 0;
    }
  },
  {
    id: 'fastest_goal',
    label: 'Fastest goal completion',
    kind: 'metric',
    scoreFn: (final, actorId) => {
      const actor = final.actorsById?.[actorId] || (actorId === 'ai' ? final.aiPlayer : final.player);
      const teamId = actor?.teamId || (actorId === 'ai' ? 'team_ai' : 'team_player');
      const money = selectTeamMoney(final, teamId) || Number(actor?.money) || 0;
      const turns = Math.max(1, Number(final.turnCounter) || 1);
      return money / turns;
    }
  },
  {
    id: 'plays_aggressively',
    label: 'Plays aggressively (human judged)',
    kind: 'human_judged'
  },
  {
    id: 'feels_fun_to_lose_to',
    label: 'Feels fun to lose to (human judged)',
    kind: 'human_judged'
  }
];

function tuningActorFromState(state: CanonicalGameState, actorId: string): any {
  return state.actorsById?.[actorId]
    || (actorId === 'ai' ? state.aiPlayer : actorId === 'player' ? state.player : null)
    || state.player;
}

function tuningOpponentFromState(state: CanonicalGameState, actorId: string): any {
  const otherId = actorId === 'ai' ? 'player' : 'ai';
  return tuningActorFromState(state, otherId);
}

function tuningNetWorth(actor: any): number {
  if (!actor) return 0;
  if (typeof actor.netWorth === 'number' && Number.isFinite(actor.netWorth)) return actor.netWorth;
  const inventoryValue = Array.isArray(actor.inventory) ? actor.inventory.length * 40 : 0;
  return (Number(actor.money) || 0) + inventoryValue;
}

function tuningInventoryList(actor: any): string[] {
  if (Array.isArray(actor?.inventory)) return actor.inventory as string[];
  return [];
}

export function classicTravelCost(fromRegion: string, toRegion: string, actor: any): number {
  const adjacent = (ADJACENT_REGIONS as Record<string, string[]>)[fromRegion]?.includes(toRegion);
  let base = adjacent ? 200 : 350;
  base *= kernelTalentsOf(actor?.character).fare;
  if (actor?.masteryUnlocks?.includes('Globe Trotter')) base *= 0.85;
  return Math.max(0, Math.floor(base));
}

export function classicSuccessChance(challenge: any, actor: any): number {
  const stats = typeof getActorStats === 'function' ? getActorStats(actor) : { strength: 3, charisma: 3, luck: 3, intelligence: 3 };
  const statValue = challenge?.type === 'physical' ? stats.strength
    : challenge?.type === 'social' ? stats.charisma
      : challenge?.type === 'wildlife' ? stats.luck
        : stats.intelligence;
  const chance = 0.5 + (Number(statValue) || 3) * 0.05 - (Number(challenge?.difficulty) || 1) * 0.1 + (Number(actor?.level) || 1) * 0.02;
  return Math.min(0.98, Math.max(0.1, chance));
}

function weightMultiplier(weights: Record<string, number>, name: string, fallback = 1): number {
  const value = weights[name];
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function enumerateLegalActions(
  state: CanonicalGameState,
  actorId: string,
  ctx: ClassicAiRuntimeContext
): Array<AIAction & { score: number }> {
  const actor = tuningActorFromState(state, actorId);
  const opponent = tuningOpponentFromState(state, actorId);
  const settings = ctx.settings;
  const gameSnap: any = state.gameState || {};
  const resourcePrices = state.markets?.resourcePrices || gameSnap.resourcePrices || {};
  const decisions: Array<AIAction & { score: number }> = [];
  if (!actor || !actor.currentRegion || !(REGIONS as any)[actor.currentRegion]) return decisions;

  const profile = AI_DIFFICULTY_PROFILES[ctx.difficultyKey] || AI_DIFFICULTY_PROFILES.expert;
  const quality = Number(profile.decisionQuality) || 0.95;
  const inventory = tuningInventoryList(actor);
  const fullness = inventory.length / MAX_INVENTORY;
  const actorWorth = tuningNetWorth(actor);
  const opponentWorth = tuningNetWorth(opponent);
  const aiRatio = actorWorth > 0 ? actorWorth / Math.max(opponentWorth, 1) : 1;

  if (settings.allowCashOut && isCompetitiveModeSelection(gameSnap.selectedMode || state.mode)) {
    const region = actor.currentRegion;
    const deposits = (gameSnap.regionDeposits || state.regions || {})[region] || {};
    const own = Number(deposits[actorId] || deposits[actor.id] || 0);
    if (own > 80) {
      decisions.push({
        type: 'cashout_region',
        description: `Cash out ${REGIONS[region]?.name || region}`,
        data: { region, reason: 'tuning_cashout' },
        score: (own * 0.12 + 40) * quality,
        plan: AI_TUNING_LAB_DEFAULT_PLAN
      } as AIAction & { score: number });
    }
  }

  if (settings.aiSpecialAbilitiesEnabled && !ctx.specialAbilityActive && actor.specialAbilityUses > 0 && actor.character?.specialAbility) {
    decisions.push({
      type: 'special_ability',
      description: `Use ${actor.character.specialAbility.name}`,
      data: { ability: actor.character.specialAbility },
      score: 70 * quality,
      plan: AI_TUNING_LAB_DEFAULT_PLAN
    } as AIAction & { score: number });
  }

  if (settings.investmentsEnabled) {
    Object.keys(REGIONAL_INVESTMENTS || {}).forEach(regionCode => {
      const investment = (REGIONAL_INVESTMENTS as any)[regionCode];
      if (!investment) return;
      if ((actor.investments || []).includes(regionCode)) return;
      if ((actor.money || 0) - investment.cost < AI_SAFETY_BUFFER) return;
      const roi = (investment.dailyIncome || 20) * Math.max(1, (settings.totalDays || 30) - (state.day || 1)) - investment.cost;
      if (roi <= 0) return;
      decisions.push({
        type: 'invest',
        description: `Invest in ${REGIONS[regionCode]?.name || regionCode}`,
        data: { region: regionCode },
        score: roi * 0.12 * quality * weightMultiplier(ctx.weights, 'factor.long_term'),
        plan: AI_TUNING_LAB_DEFAULT_PLAN
      } as AIAction & { score: number });
    });
  }

  if (settings.equipmentShopEnabled && (EQUIPMENT_SHOP_REGIONS as string[]).includes(actor.currentRegion)) {
    (SHOP_ITEMS || []).forEach((item: any) => {
      if ((actor.equipment || []).includes(item.id)) return;
      const cost = Number(item.cost) || 0;
      if ((actor.money || 0) - cost < AI_SAFETY_BUFFER) return;
      decisions.push({
        type: 'buy_equipment',
        description: `Buy ${item.name}`,
        data: { itemId: item.id },
        score: Math.max(1, 80 - cost * 0.04) * quality,
        plan: AI_TUNING_LAB_DEFAULT_PLAN
      } as AIAction & { score: number });
    });
  }

  if (settings.sabotageEnabled && isCompetitiveModeSelection(gameSnap.selectedMode || state.mode)) {
    (SABOTAGE_ACTIONS || []).forEach((action: any) => {
      if ((actor.money || 0) - action.cost < AI_SAFETY_BUFFER + 200) return;
      decisions.push({
        type: 'sabotage',
        description: `Sabotage: ${action.name}`,
        data: { sabotageId: action.id },
        score: ((typeof action.aiWeight === 'number' ? action.aiWeight : 100) - action.cost * 0.05) * quality * weightMultiplier(ctx.weights, 'factor.sabotage'),
        plan: AI_TUNING_LAB_DEFAULT_PLAN
      } as AIAction & { score: number });
    });
  }

  const currentRegion = REGIONS[actor.currentRegion];
  // V10.1 (SECTION 20BC): with the challenge board on, the live rival chooses from the same board as the human (ctx.challengesFor); no hook = the region's base list, as before.
  const boardChallenges = ctx.challengesFor ? ctx.challengesFor(actor) : null;
  const availableChallenges = ((boardChallenges as Array<{ name: string }> | null) || currentRegion?.challenges || []).filter((c: any) => !(actor.completedThisSeason || []).includes(c.name));
  availableChallenges.forEach((challenge: any) => {
    if ((actor.money || 0) < MINIMUM_WAGER) return;
    const successChance = ctx.challengeChance ? ctx.challengeChance(challenge, actor) : classicSuccessChance(challenge, actor); // V10.1 (SECTION 20BC): the roll's own odds in a V10.1 match
    const wager = Math.max(MINIMUM_WAGER, Math.min(actor.money, 500));
    const expectedValue = wager * (challenge.reward || 2) * successChance - wager * (1 - successChance);
    const riskTol = Number((AI_DIFFICULTY_PROFILES[ctx.difficultyKey] || {}).riskTolerance) || 0.7;
    let posture = 1;
    if (aiRatio < 0.7) posture = 1.4;
    else if (aiRatio > 1.3) posture = 0.85;
    const score = expectedValue * riskTol * posture * weightMultiplier(ctx.weights, 'factor.challenge');
    if (score > 0) {
      decisions.push({
        type: 'challenge',
        description: `Attempt ${challenge.name}`,
        data: { challenge, wager, successChance },
        score: score * quality,
        plan: AI_TUNING_LAB_DEFAULT_PLAN
      } as AIAction & { score: number });
    }
  });

  Object.keys(REGIONS).forEach(region => {
    if (region === actor.currentRegion) return;
    if (settings.sabotageEnabled && isTravelBlocked(actor.debuffs)) return;
    // V10.1 (SECTION 20BC): the live rival's journeys are priced by the function the player pays (ctx.travelCost); no hook = the flat fares, as before.
    const cost = ctx.travelCost ? ctx.travelCost(actor.currentRegion, region, actor) : classicTravelCost(actor.currentRegion, region, actor);
    if ((actor.money || 0) < cost) return;
    let score = (actor.visitedRegions || []).includes(region) ? 10 : 100;
    const regionResources = REGIONAL_RESOURCES[region] || [];
    if (regionResources.length > 0) {
      const avg = regionResources.reduce((sum, r) => sum + (resourcePrices[r] || 100), 0) / regionResources.length;
      score += avg * 0.5;
    }
    const uncompleted = (REGIONS[region]?.challenges || []).filter((c: any) => !(actor.completedThisSeason || []).includes(c.name)).length;
    score += uncompleted * 30;
    score -= cost * 0.5;
    if (fullness >= 1) score *= 0.3;
    else if (fullness > 0.8) score *= 0.7;
    score *= weightMultiplier(ctx.weights, 'factor.travel');
    if (score > 0) {
      decisions.push({
        type: 'travel',
        description: `Travel to ${REGIONS[region].name}`,
        data: { region, cost },
        score: score * quality,
        plan: AI_TUNING_LAB_DEFAULT_PLAN
      } as AIAction & { score: number });
    }
  });

  Array.from(new Set(inventory)).forEach(resource => {
    const price = resourcePrices[resource] || 100;
    let score = price * weightMultiplier(ctx.weights, 'factor.profit') * weightMultiplier(ctx.weights, 'factor.resource');
    const count = inventory.filter(item => item === resource).length;
    if (count > 3) score *= 1.2;
    if (fullness > 0.8) score *= 2;
    else if (fullness > 0.6) score *= 1.5;
    if (score > 100) {
      decisions.push({
        type: 'sell',
        description: `Sell ${resource}`,
        data: { resource, price },
        score: score * quality,
        plan: AI_TUNING_LAB_DEFAULT_PLAN
      } as AIAction & { score: number });
    }
  });

  (CRAFTING_RECIPES || []).forEach((recipe: any) => {
    let canCraft = true;
    for (const [resource, requiredCount] of Object.entries(recipe.inputs || {})) {
      const available = inventory.filter(item => item === resource).length;
      if (available < Number(requiredCount)) {
        canCraft = false;
        break;
      }
    }
    if (!canCraft) return;
    let materialCost = 0;
    for (const [resource, count] of Object.entries(recipe.inputs || {})) {
      materialCost += (resourcePrices[resource] || 100) * Number(count);
    }
    let score = (recipe.baseValue - materialCost) * weightMultiplier(ctx.weights, 'factor.resource');
    if (fullness > 0.7) score *= 1.8;
    if ((actor.money || 0) < 500) score *= 0.5;
    if (score > 0) {
      decisions.push({
        type: 'craft',
        description: `Craft ${recipe.name}`,
        data: { recipeId: recipe.id, recipe, inputs: recipe.inputs, output: recipe.output },
        score: score * quality,
        plan: AI_TUNING_LAB_DEFAULT_PLAN
      } as AIAction & { score: number });
    }
  });

  if (isCompetitiveModeSelection(gameSnap.selectedMode || state.mode)) {
    const spendable = Math.max(0, Math.floor((actor.money || 0) - AI_SAFETY_BUFFER));
    if (spendable >= 80) {
      const amount = Math.min(spendable, 200);
      decisions.push({
        type: 'region_deposit',
        description: `Deposit $${amount} in ${REGIONS[actor.currentRegion]?.name || actor.currentRegion}`,
        data: { region: actor.currentRegion, amount, reason: 'tuning_control' },
        score: (amount * 0.2 + 50) * quality * weightMultiplier(ctx.weights, 'factor.region_control'),
        plan: AI_TUNING_LAB_DEFAULT_PLAN
      } as AIAction & { score: number });
    }
  }

  return decisions;
}

export function scoreCandidate(
  state: CanonicalGameState,
  candidate: AIAction & { score: number },
  weights: Record<string, number>,
  ctx?: ClassicAiRuntimeContext
): { rawScore: number; adjustedScore: number; candidate: AIAction & { score: number } } {
  const settings = ctx?.settings || state.gameSettings || state.settings;
  const winProfile = WIN_METRIC_PROFILES[(settings as any)?.winCondition as WinMetric] || WIN_METRIC_PROFILES.money;
  let score = Number(candidate.score) || 0;
  const type = String(candidate.type || '');
  if (type === 'sell' || type === 'cashout_region' || type === 'challenge') score *= weightMultiplier(weights, 'factor.profit');
  if (type === 'travel') score *= weightMultiplier(weights, 'factor.travel');
  if (type === 'challenge') score *= weightMultiplier(weights, 'factor.challenge');
  if (type === 'craft' || type === 'buy_market' || type === 'sell') score *= weightMultiplier(weights, 'factor.resource');
  if (type === 'sabotage') score *= weightMultiplier(weights, 'factor.sabotage');
  if (type === 'invest') score *= weightMultiplier(weights, 'factor.long_term');
  if (type === 'region_deposit' || type === 'cashout_region') score *= weightMultiplier(weights, 'factor.region_control');
  if (type === 'give_cash' || type === 'give_resource') score *= weightMultiplier(weights, 'factor.support');
  if (winProfile?.goalKind === 'regions') {
    if (type === 'region_deposit') score *= 1.8;
    if (type === 'cashout_region') score *= 1.25;
  } else if (winProfile?.goalKind === 'net_worth') {
    if (type === 'invest') score *= 1.25;
    if (type === 'craft' || type === 'buy_market') score *= 1.18;
  } else if (winProfile?.goalKind === 'challenges') {
    if (type === 'challenge') score *= 1.85;
    if (type === 'travel') score *= 1.2;
  } else {
    if (type === 'region_deposit') score *= 0.6;
    if (type === 'cashout_region') score *= 0.5;
  }
  const fairness = weightMultiplier(weights, 'aiFairnessLevel', 0.75);
  score *= 0.85 + fairness * 0.2;
  return {
    rawScore: Number(candidate.score) || 0,
    adjustedScore: score,
    candidate: { ...candidate, score }
  };
}

function pickClassicDecision(
  ranked: Array<AIAction & { score: number }>,
  rng: SeededRng,
  difficultyKey: string
): AIAction & { score: number } {
  const best = ranked[0];
  const difficulty = String(difficultyKey || 'expert');
  const randomPoolSize = difficulty === 'expert' ? 1 : difficulty === 'hard' ? 2 : difficulty === 'medium' ? 3 : 4;
  const fallbackIndex = Math.floor(rng.next() * Math.min(randomPoolSize, ranked.length));
  const alternateIndex = Math.min(ranked.length - 1, difficulty === 'easy' ? 2 : 1);
  if (difficulty === 'expert') return rng.next() < 0.9 ? best : ranked[alternateIndex] || best;
  if (difficulty === 'hard') return rng.next() < 0.74 ? best : ranked[alternateIndex] || best;
  return ranked[fallbackIndex] || best;
}

export function chooseAction(
  state: CanonicalGameState,
  actorId: string,
  weights: Record<string, number>,
  rng: SeededRng,
  options?: { difficultyKey?: string; specialAbilityActive?: boolean; settings?: GameSettingsState; live?: ClassicAiLiveHooks }
): (AIAction & { score: number }) | null {
  const baseSettings = options?.settings || state.gameSettings || state.settings || createDefaultGameSettings();
  const settings = weightsToGameSettings(baseSettings, weights);
  const rulebook = options?.live?.travelCost && options.live.challengeChance ? {} : rulebookHooks(state, actorId); // V11.3
  const ctx: ClassicAiRuntimeContext = {
    settings,
    weights,
    rng,
    difficultyKey: options?.difficultyKey || 'expert',
    specialAbilityActive: Boolean(options?.specialAbilityActive),
    // V10.1 (SECTION 20BC): the live rival's V10.1 pricing and board (undefined for everything else).
    travelCost: options?.live?.travelCost ?? rulebook.travelCost,
    challengesFor: options?.live?.challengesFor,
    challengeChance: options?.live?.challengeChance ?? rulebook.challengeChance // V10.1 (SECTION 20BC)
  };
  const profile = AI_DIFFICULTY_PROFILES[ctx.difficultyKey] || AI_DIFFICULTY_PROFILES.expert;
  // V9.9 (SECTION 20AS): the roll is always drawn; only the live rival's paid-for action (live.suppressMistake) ignores it.
  // V10.0 (SECTION 20AY, F1): with the V10.0 policy a mistake is carried into the pick (a lesser move) instead of "thinking".
  const v100Policy = options?.live?.v100Policy === true;
  const mistakeRolled = rng.next() < (Number(profile.mistakeChance) || 0) && options?.live?.suppressMistake !== true;
  if (mistakeRolled && !v100Policy) {
    return {
      type: 'think',
      description: 'Contemplating strategy...',
      data: null,
      score: 0,
      plan: AI_TUNING_LAB_DEFAULT_PLAN
    } as AIAction & { score: number };
  }
  // V9.9 (SECTION 20AS): the live rival's hooks reshape the list (R2, matches started on V9.9) and drop what already failed this turn before anything is ranked (no hook = unchanged; no draw is added).
  const enumerated = classicAiProposable(enumerateLegalActions(state, actorId, ctx), options?.live);
  if (!enumerated.length) return null;
  const scored = enumerated.map(candidate => scoreCandidate(state, candidate, weights, ctx).candidate);
        const overlayed = applyV63AiOverlays(scored, {
    selectedMode: (state.gameState as any)?.selectedMode || state.mode || 'ai',
    actor: tuningActorFromState(state, actorId),
    settings,
    relationshipLabel: actorId === 'ai' ? 'your_opponent' : 'your_teammate',
    strategyLabTeamContext: {
      teamBehind: tuningNetWorth(tuningActorFromState(state, actorId)) < tuningNetWorth(tuningOpponentFromState(state, actorId)),
      opponentLead: Math.max(0, tuningNetWorth(tuningOpponentFromState(state, actorId)) - tuningNetWorth(tuningActorFromState(state, actorId)))
    },
    opponentContext: {
      opponentLead: Math.max(0, (Number(tuningOpponentFromState(state, actorId)?.money) || 0) - (Number(tuningActorFromState(state, actorId)?.money) || 0)),
      opponent: tuningOpponentFromState(state, actorId)
    }
  });
  const memoryInfluenced = applyAiMemoryInfluence(overlayed, {
    actorId,
    memory: (state.gameState as { aiMemoriesByActor?: AiMemoriesByActor } | undefined)?.aiMemoriesByActor?.[resolveAiMemoryActorId(actorId)],
      settings: {
        aiMemoryEnabled: settings.aiMemoryEnabled,
        aiMemoryInfluenceStrength: settings.aiMemoryInfluenceStrength,
        aiStrategicLearningEnabled: settings.aiStrategicLearningEnabled,
        aiStrategicLearningStrength: settings.aiStrategicLearningStrength,
        aiPersistentMemoryEnabled: settings.aiPersistentMemoryEnabled
      },
      activeDirectives: planToActiveDirectives(
        sanitizeTeamStrategicPlansByTeam((state.gameState as { teamStrategicPlansByTeam?: Record<string, TeamStrategicPlan> } | undefined)?.teamStrategicPlansByTeam)[
          String(tuningActorFromState(state, actorId)?.teamId || '')
        ]
      )
  });
  // V10.0 (SECTION 20AZ): the post-scoring hook (an open Rival Race); without it the list is exactly what V9.9 ranked.
  const rescoreHook = options?.live?.rescore;
  const rejectHook = options?.live?.isRejected;
  const rescored = rescoreHook ? rescoreHook(memoryInfluenced) : memoryInfluenced;
  const finalList = rescoreHook && rejectHook ? rescored.filter(candidate => !rejectHook(candidate)) : rescored;
  if (!finalList.length) return null;
  const ranked = [...finalList].sort((a, b) => (b.score || 0) - (a.score || 0));
  if (options?.live?.onRanked) { try { options.live.onRanked(ranked); } catch { /* a reader of the list can never change the pick */ } } // V10.1 (SECTION 20BC): Rival Recap reads the list the pick is made from
  // V10.0 (SECTION 20AY, F1): the V10.0 rival plays its best move at its difficulty's rate; without the flag, V9.9's pick.
  // V10.1 (SECTION 20BC): in a V10.1 match the best-move rate IS the screen's "Decision" figure (the mistake share is taken out of it, not multiplied into it) and the pick always draws two values.
  if (v100Policy) return pickV100RivalDecision(ranked, rng, ctx.difficultyKey, mistakeRolled, options?.live?.v101Rules === true ? { mistakeChance: options?.live?.suppressMistake === true ? 0 : (Number(profile.mistakeChance) || 0), lesserPool: V101_RIVAL_LADDER[v100RivalDifficulty(ctx.difficultyKey)].lesserPool } : undefined);
  return pickClassicDecision(ranked, rng, ctx.difficultyKey);
}

function immediateCashDelta(candidate: AIAction & { score: number }): number {
  const data: any = candidate.data || {};
  switch (candidate.type) {
    case 'sell': return Number(data.price) || 0;
    case 'challenge': return (Number(data.wager) || 0) * ((data.challenge?.reward || 2) * (data.successChance || 0.5) - (1 - (data.successChance || 0.5)));
    case 'cashout_region': return 120;
    case 'craft': return Number(data.recipe?.baseValue) || 0;
    case 'invest': return -80;
    case 'travel': return -(Number(data.cost) || 0);
    case 'buy_equipment':
    case 'buy_market':
    case 'region_deposit': return -Number(data.amount || data.cost || 50);
    default: return Number(candidate.score) || 0;
  }
}

export function chooseReferenceBotAction(
  bot: TuningReferenceBotId,
  state: CanonicalGameState,
  actorId: string,
  weights: Record<string, number>,
  rng: SeededRng,
  turnIndex: number
): (AIAction & { score: number }) | null {
  if (bot === 'classic') return chooseAction(state, actorId, weights, rng, { difficultyKey: 'expert' });
  const ctx: ClassicAiRuntimeContext = {
    settings: weightsToGameSettings(state.gameSettings || createDefaultGameSettings(), weights),
    weights,
    rng,
    difficultyKey: 'expert',
    specialAbilityActive: false,
    ...rulebookHooks(state, actorId)
  };
  const legal = enumerateLegalActions(state, actorId, ctx);
  if (!legal.length) return null;
  if (bot === 'random') return legal[Math.floor(rng.next() * legal.length)] || legal[0];
  if (bot === 'greedy_cash') {
    return [...legal].sort((a, b) => immediateCashDelta(b) - immediateCashDelta(a))[0] || legal[0];
  }
  const scriptedOrder = ['travel', 'challenge', 'sell', 'craft', 'region_deposit', 'invest'];
  if (turnIndex < scriptedOrder.length) {
    const wanted = scriptedOrder[turnIndex];
    const match = legal.find(item => item.type === wanted);
    if (match) return match;
  }
  return [...legal].sort((a, b) => immediateCashDelta(b) - immediateCashDelta(a))[0] || legal[0];
}

export function mapAiActionToGameAction(actorId: string, action: AIAction & { score: number }, rng: SeededRng): GameAction {
  const data: any = action.data || {};
  const parameters: Record<string, any> = { ...data };
  if (action.type === 'challenge') {
    const chance = Number(data.successChance) || 0.5;
    parameters.isWin = rng.next() < chance;
    parameters.wager = data.wager;
    parameters.reward = (data.wager || MINIMUM_WAGER) * (data.challenge?.reward || 2);
  }
  if (action.type === 'craft') {
    parameters.recipeId = data.recipeId;
    parameters.inputs = data.inputs || data.recipe?.inputs || {};
    parameters.output = data.output || data.recipe?.output;
  }
  if (action.type === 'sell') {
    parameters.resource = data.resource;
    parameters.item = data.resource;
    parameters.price = data.price;
    parameters.isBuy = false;
  }
  return {
    type: action.type as any,
    actorId,
    targetRegion: data.region,
    price: data.cost || data.price || data.wager,
    investmentAmount: data.amount,
    item: data.output || data.resource || data.itemId,
    parameters
  };
}

export function createTuningMatchState(seed: number, positionSwap: boolean): CanonicalGameState {
  const settings = {
    ...createDefaultGameSettings(),
    aiStrategyLabEnabled: true,
    aiDifficulty: 'expert' as any,
    winCondition: 'money',
    totalDays: 30,
    aiActionsPerDay: 3,
    playerActionsPerDay: 3
  } as GameSettingsState;
  const actorA = createActorSnapshot({
    id: positionSwap ? 'ai' : 'player',
    name: positionSwap ? 'Genome B' : 'Genome A',
    teamId: positionSwap ? TEAM_OPPONENT_ID : TEAM_PLAYER_ID,
    kind: 'ai',
    role: 'leader',
    character: CHARACTERS[0]
  });
  const actorB = createActorSnapshot({
    id: positionSwap ? 'player' : 'ai',
    name: positionSwap ? 'Genome A' : 'Genome B',
    teamId: positionSwap ? TEAM_PLAYER_ID : TEAM_OPPONENT_ID,
    kind: 'ai',
    role: 'leader',
    character: CHARACTERS[1]
  });
  const player = positionSwap ? actorB : actorA;
  const aiPlayer = positionSwap ? actorA : actorB;
  player.kind = 'ai';
  aiPlayer.kind = 'ai';
  const gameState: any = JSON.parse(JSON.stringify(initialGameState));
  gameState.selectedMode = 'ai';
  gameState.gameMode = 'ai';
  gameState.currentTurn = 'player';
  gameState.currentActorId = 'player';
  gameState.turnOrder = ['player', 'ai'];
  gameState.turnCounter = 1;
  gameState.day = 1;
  gameState.aiDifficulty = 'expert';
  gameState.resourcePrices = gameState.resourcePrices || {};
  gameState.rulesVersion = V115_RULES_VERSION; // V11.3: a LAB match is played by the shared rulebook, like a real one (V11.5: with today's characters)
  gameState.matchTerms = v115TermsForNewMatch(V115_RULES_VERSION, player.character.name, aiPlayer.character.name);
  const live = canonicalStateFromLiveRuntime({
    gameState,
    player,
    aiPlayer,
    gameSettings: settings,
    actorsById: { player, ai: aiPlayer }
  });
  live.match = { ...(live.match || {}), seed, mode: 'ai' as any, status: 'active', day: 1, turn: 1, activeActorId: 'player' };
  return live;
}

function scoreGoalForActor(goal: GoalSpec, state: CanonicalGameState, actorId: string): number {
  if (goal.scoreFn) return goal.scoreFn(state, actorId);
  const actor = tuningActorFromState(state, actorId);
  return Number(actor?.money) || 0;
}

// V10.1 (SECTION 20BK): a match played by the Tuning Lab re-seeds the global registry and zeroes the id counters (setRngMasterSeed). It now runs isolated, so the
// Lab (and the self-test button) can no longer change the future of a live match. The body below is the unchanged V10.0 runMatch.
export function runMatch(config: MatchConfig): MatchResult {
  return v95WithIsolatedGlobals(() => runMatchBody(config));
}

function runMatchBody(config: MatchConfig): MatchResult {
  const started = Date.now();
  const wall = config.wallClockMs ?? AI_TUNING_LAB_MATCH_TIMEOUT_MS;
  const actionCounts: Record<string, number> = {};
  const actionSequence: string[] = [];
  try {
    setRngMasterSeed(config.seed, true);
    const rng = createSeededRng(config.seed);
    let state = createTuningMatchState(config.seed, config.positionSwap);
    const idA = config.positionSwap ? 'ai' : 'player';
    const idB = config.positionSwap ? 'player' : 'ai';
    const maxTurns = config.maxTurns || AI_TUNING_LAB_MAX_TURNS;
    const actionsPerTurn = 3;
    let stalemateStreak = 0;
    let lastMetric = scoreGoalForActor(config.goal, state, idA) + scoreGoalForActor(config.goal, state, idB);
    let turnsPlayed = 0;
    for (let turn = 1; turn <= maxTurns; turn++) {
      if (Date.now() - started > wall) {
        break;
      }
      turnsPlayed = turn;
      const actorId = turn % 2 === 1 ? 'player' : 'ai';
      const genome = actorId === idA ? config.genomeA : config.genomeB;
      const bot = actorId === idA ? (config.botA || 'classic') : (config.botB || 'classic');
      state.turnCounter = turn;
      state.turn = turn;
      state.day = Math.floor((turn - 1) / 2) + 1;
      if (state.gameState) {
        (state.gameState as any).turnCounter = turn;
        (state.gameState as any).currentActorId = actorId;
        (state.gameState as any).day = state.day;
      }
      let acted = false;
      for (let step = 0; step < actionsPerTurn; step++) {
        const action = chooseReferenceBotAction(bot, state, actorId, genome.weights, rng, turn);
        if (!action || action.type === 'end_turn' || action.type === 'think') break;
        const mapped = mapAiActionToGameAction(actorId, action, rng);
        const reduced = reduceGameAction(state, mapped);
        if (reduced?.nextState) state = reduced.nextState;
        const key = `${genome.id}:${action.type}`;
        actionCounts[key] = (actionCounts[key] || 0) + 1;
        actionSequence.push(`${actorId}:${action.type}`);
        acted = true;
      }
      kernelReduceTurnEnd(state, actorId === 'player' ? 0 : 1, state.gameSettings); // V11.3: the turn's end and, after the second one, the night
      const metricNow = scoreGoalForActor(config.goal, state, idA) + scoreGoalForActor(config.goal, state, idB);
      if (!acted || Math.abs(metricNow - lastMetric) < 0.5) stalemateStreak += 1;
      else stalemateStreak = 0;
      lastMetric = metricNow;
      if (stalemateStreak >= AI_TUNING_LAB_STALEMATE_TURNS) {
        const goalScoreA = scoreGoalForActor(config.goal, state, idA);
        const goalScoreB = scoreGoalForActor(config.goal, state, idB);
        return {
          seed: config.seed,
          winnerGenomeId: goalScoreA === goalScoreB ? null : (goalScoreA > goalScoreB ? config.genomeA.id : config.genomeB.id),
          goalScoreA,
          goalScoreB,
          turnsPlayed,
          terminated: 'stalemate',
          actionCounts,
          errorDetail: null,
          actionSequence
        };
      }
    }
    const goalScoreA = scoreGoalForActor(config.goal, state, idA);
    const goalScoreB = scoreGoalForActor(config.goal, state, idB);
    const victory = typeof evaluateNeutralMatchVictory === 'function'
      ? evaluateNeutralMatchVictory(state as any, state.gameSettings || createDefaultGameSettings())
      : null;
    const terminated = turnsPlayed >= maxTurns ? 'turn_cap' : 'goal_met';
    return {
      seed: config.seed,
      winnerGenomeId: goalScoreA === goalScoreB ? null : (goalScoreA > goalScoreB ? config.genomeA.id : config.genomeB.id),
      goalScoreA,
      goalScoreB,
      turnsPlayed,
      terminated: victory && victory.winner !== 'tie' ? 'goal_met' : terminated,
      actionCounts,
      errorDetail: null,
      actionSequence
    };
  } catch (error) {
    return {
      seed: config.seed,
      winnerGenomeId: null,
      goalScoreA: 0,
      goalScoreB: 0,
      turnsPlayed: 0,
      terminated: 'error',
      actionCounts,
      errorDetail: error instanceof Error ? error.message : String(error),
      actionSequence
    };
  }
}

export function runPairing(genomeA: AiGenome, genomeB: AiGenome, goal: GoalSpec, seeds: number[] = AI_TUNING_LAB_PAIRING_SEEDS): {
  matches: MatchResult[];
  meanA: number;
  meanB: number;
  winner: 'a' | 'b' | 'neither';
} {
  const matches: MatchResult[] = [];
  for (const seed of seeds) {
    matches.push(runMatch({ genomeA, genomeB, seed, maxTurns: AI_TUNING_LAB_MAX_TURNS, goal, positionSwap: false }));
    matches.push(runMatch({ genomeA, genomeB, seed, maxTurns: AI_TUNING_LAB_MAX_TURNS, goal, positionSwap: true }));
  }
  const meanA = matches.reduce((sum, item) => sum + item.goalScoreA, 0) / Math.max(1, matches.length);
  const meanB = matches.reduce((sum, item) => sum + item.goalScoreB, 0) / Math.max(1, matches.length);
  const delta = Math.abs(meanA - meanB);
  const winner: 'a' | 'b' | 'neither' = delta < Math.max(1, 0.02 * Math.max(meanA, meanB, 1)) ? 'neither' : (meanA > meanB ? 'a' : 'b');
  return { matches, meanA, meanB, winner };
}

export function runReferenceBotBenchmark(champion: AiGenome, goal: GoalSpec): Record<string, number> {
  const dummy = createSeedGenome('reference-dummy');
  const bots: TuningReferenceBotId[] = ['random', 'greedy_cash', 'scripted'];
  const results: Record<string, number> = {};
  for (const bot of bots) {
    let wins = 0;
    let played = 0;
    for (const seed of AI_TUNING_LAB_PAIRING_SEEDS) {
      const match = runMatch({
        genomeA: champion,
        genomeB: dummy,
        seed,
        maxTurns: 40,
        goal,
        positionSwap: false,
        botA: 'classic',
        botB: bot
      });
      played += 1;
      if (match.goalScoreA > match.goalScoreB) wins += 1;
    }
    results[bot] = played ? wins / played : 0;
  }
  return results;
}

export function applyNeitherSigma(sigma: number): number {
  return Math.min(0.85, sigma * 1.5);
}

export function detectTuningPlateau(bestScores: number[], windowSize = 10, threshold = 0.02): boolean {
  if (bestScores.length < windowSize + 1) return false;
  const recent = bestScores.slice(-windowSize);
  const baseline = bestScores[bestScores.length - windowSize - 1] || recent[0];
  const best = Math.max(...recent);
  if (Math.abs(baseline) < 1e-6) return best <= threshold;
  return (best - baseline) / Math.abs(baseline) < threshold;
}

export function detectFeatureCeiling(generation: number, greedyCashWinRate: number): boolean {
  return generation >= 30 && greedyCashWinRate < 0.6;
}

export function serializeTuningArchive(archive: TuningArchive): string {
  const slim: TuningArchive = {
    ...archive,
    generations: (archive.generations || []).map(record => ({
      ...record,
      matches: (record.matches || []).slice(0, 4).map(match => ({
        ...match,
        actionSequence: undefined
      }))
    }))
  };
  return JSON.stringify(slim, null, 2);
}

export function parseTuningArchive(raw: string, currentFeatures: WeightSpec[] = CURRENT_WEIGHT_SPEC): {
  archive: TuningArchive;
  added: string[];
  dropped: string[];
} {
  const parsed = JSON.parse(raw);
  const addedAll = new Set<string>();
  const droppedAll = new Set<string>();
  const genomes = Array.isArray(parsed?.genomes) ? parsed.genomes.map((item: AiGenome) => {
    const hydrated = hydrateGenome(item, currentFeatures);
    hydrated.added.forEach(name => addedAll.add(name));
    hydrated.dropped.forEach(name => droppedAll.add(name));
    return hydrated.genome;
  }) : [];
  return {
    archive: {
      schemaVersion: AI_TUNING_LAB_SCHEMA_VERSION,
      weightSpec: currentFeatures.map(item => ({ ...item })),
      genomes,
      generations: Array.isArray(parsed?.generations) ? parsed.generations : [],
      champions: parsed?.champions && typeof parsed.champions === 'object' ? parsed.champions : {}
    },
    added: Array.from(addedAll),
    dropped: Array.from(droppedAll)
  };
}

export function resolveLiveAiGenomeWeights(
  settings: GameSettingsState,
  archive: TuningArchive | null | undefined,
  actorId?: string
): Record<string, number> {
  const genomeId = (settings as any)?.opponentGenomeId;
  if (typeof genomeId === 'string' && genomeId && archive?.genomes) {
    const found = archive.genomes.find(item => item.id === genomeId);
    if (found) return hydrateGenome(found).genome.weights;
  }
  return gameSettingsToWeights(settings);
}

export interface AiTuningLabSelfTestResult {
  id: string;
  passed: boolean;
  detail: string;
}

// V6.8 Phase E: Parallel Planning — a frozen, per-round snapshot of actor/team state used only
// for shared-snapshot candidate generation (never mutated); the actual execution pipeline always
// reads live state exactly as today.
export interface RoundPlanningSnapshot {
  actors: Record<string, ActorState>;
  teams: Record<string, TeamState>;
}
interface RoundPlannedDecision {
  actorId: string;
  teamId: string;
  decision: any;
  round: number;
  coordinationNote?: string;
}
export type TeamRoundPlan = Record<string, RoundPlannedDecision>;

// AE1 (AI Thinking & Algorithm System, foundations phase): the central decision-engine boundary's
// type universe. Declared now, unreferenced by any real turn-execution code path until AE3 — pure
// scaffolding, matching this file's own AA1/O1/F1/T1 "types + inert display first" precedent. A
// custom Algorithm Builder config's own configId (Phase AB+) also satisfies this union structurally,
// so no separate "is this a custom config id" check is ever needed at the type level.
export type AiDecisionEngineId = 'classic_layered' | 'end_to_end_planner' | string;

// AE2: Fast/Balanced/Deep thinking depth for the future End-to-End Strategic Planner. Declared
// now, consumed starting AE7 (Balanced = up to 2-step plans, Deep = up to 3-step) — inert until
// then, since only Classic Layered AI (which ignores this field entirely) runs before AE5.
export type AiThinkingDepth = 'fast' | 'balanced' | 'deep';

// Read-only game context handed to any decision engine (built-in or custom). An engine must never
// mutate React/game state directly — it only ever returns an AiDecisionResult, which existing
// chokepoints (Action Requirements, AI Action Approval, Economy Governor, Cash Vault, Treasury,
// Sequences, cooldowns, game-over checks) continue to validate exactly as they do today.

// Every decision engine's return shape, per the AE1 roadmap's own required-fields list: algorithm/
// config used, selected immediate action, optional short plan, situation summary, goals, utility,
// confidence, expected/worst-case outcome, alternatives, explanation, diagnostics, fallback info.
// Declared now with its final intended shape; no real engine populates every field until AE5-AE9.
export interface AiDecisionResult {
  engineId: AiDecisionEngineId;
  configRevision?: number;
  selectedAction: ScoredTeamAiDecision | null;
  plan?: ScoredTeamAiDecision[];
  situationSummary?: string;
  primaryGoal?: string;
  secondaryGoals?: string[];
  utility?: number;
  confidence?: number;
  expectedOutcome?: string;
  worstCaseOutcome?: string;
  alternatives?: ScoredTeamAiDecision[];
  explanation?: string;
  diagnostics?: Record<string, unknown>;
  usedFallback: boolean;
  fallbackReason?: string;
}

// AE5: the End-to-End Strategic Planner's Situation Analysis output — a pure, read-only snapshot
// built fresh each call from already-existing accessors (never re-deriving any of their logic).
// Declared now, produced by analyzeAiSituationForPlanner below, but NOT yet consumed by any real
// turn-execution path — the Planner itself isn't selectable until AE8 wires Goal Selection/
// Candidate Generation/Plan Construction/Utility Evaluation/Action Selection together.
export interface AiSituationSnapshot {
  actorId: string;
  teamId: string;
  day: number;
  daysRemaining: number;
  winCondition: WinMetric;
  economicPhase: EconomicPhase;
  spendableCash: number;
  protectedCash: number;
  hasOutstandingLoans: boolean;
  loanEligible: boolean;
  inventory: string[];
  missingResourcesForBestRecipe: string[];
  resourcePrices: Record<string, number>;
  weather: string;
  activeEventCount: number;
  treasuryAvailable: number | null;
  teammateIds: string[];
  opponentIds: string[];
  ownMetricValue: number;
  opponentMetricValue: number;
  regionsControlled: number;
}

// AE5: the fixed goal vocabulary the spec requires — survival, available cash, net worth,
// crafting, resource acquisition, regional control, teammate support, opponent disruption,
// endgame preparation, winning. Declared now for selectAiPlannerGoals below; consumed by later
// AE-phase stages (Candidate Generation/Plan Construction) once the Planner is wired in.
export type AiPlannerGoalKind = 'survival' | 'available_cash' | 'net_worth' | 'crafting' | 'resource_acquisition'
  | 'regional_control' | 'teammate_support' | 'opponent_disruption' | 'endgame_preparation' | 'winning';
// AB2: the closed vocabulary as a runtime array, for sanitizers/UI pickers validating a
// player-configured goal-priority map against it.
export const AI_PLANNER_GOAL_KINDS: AiPlannerGoalKind[] = [
  'survival', 'available_cash', 'net_worth', 'crafting', 'resource_acquisition',
  'regional_control', 'teammate_support', 'opponent_disruption', 'endgame_preparation', 'winning'
];

export interface AiPlannerGoalSelection {
  primary: AiPlannerGoalKind;
  secondary: AiPlannerGoalKind[];
}

// AE5: pure Goal Selection — operates only on an already-computed AiSituationSnapshot, no closures,
// no side effects, matching this file's own computeEconomicPhase/computeDynamicReserve-style
// "explicit params, no closures" convention for scoring/classification logic. Not yet called by
// any real path.


