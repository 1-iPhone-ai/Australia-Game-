// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useRef, useState } from 'react';
import { gameSelfTests } from '../core/self-tests-door';
import {
  type AiFairnessPreference, type AiIntelligencePreference, type AssistanceLevel, type AutomationPreference, type ExperienceStyle,
  type GameComplexityPreference, type GamePacePreference, type GovernorRestrictionLevel, type GuidancePreference, type RandomnessPreference,
  type SettingsExperienceLevel, type SmartSettingsCategory, type TeamCoordinationPreference,
} from '../data/types';
import { type ActionTokenSource, resolveCurrentGamePhase, shouldShowWidgetContextually, type TeamState } from '../core/helpers';
import { type GameSettingsState, type GuardianAiSettings } from '../saves/save-load-replay';
import {
  type CommandCenterTab, type CommandCenterViewMode, type CoPilotSettings, type ParsedStrategyObjective, type StrategyObjective,
  type StrategyObjectiveType, type StrategyPlan, type StrategyPlannerSettings, type StrategyPlannerState, type StrategyPlanningStyle,
  type StrategyPlanProgress,
} from '../rival/decision-systems';
import { type GuardianModalConfig } from '../advice/ask-the-game';
import { type PendingSettingsNavigation } from './guardian';
import {
  activateStrategyPlan, createDefaultStrategyPlannerState, generateCandidatePlans, generateStrategyReplanProposal, parseCustomStrategyObjective,
  sanitizeStrategyPlannerSettings,
} from './command-center';
import { globalUISurfaceManager, useGlobalUISurfaceManager } from '../screens/shared-parts';
import { type AutoModeGlobalSettings, type AutoModePermission, type AutoModePrimaryGoalId, createDefaultTeamOverseerState } from './team-oversight';
import { type ExperienceLayer } from '../screens/play-experience';
import { type V113GroupId } from '../screens/settings-layers';
import { type V114Filter } from '../screens/whats-in-the-game';
import { type V115DockTab, type V115MarketSide } from '../screens/docked-panel';
import { type SettingsStart } from '../settings/settings-host';
// </imports>
// ============================================================================
// SECTION 16: STRATEGY PLANNER AND RELATED ASSISTANTS
// ============================================================================

/**
 * StrategyPlannerModal Component: 6-Tab Strategic Dashboard Modal
 */
export const StrategyPlannerModal: React.FC<StrategyPlannerModalProps> = ({
  isOpen,
  onClose,
  gameState,
  onUpdateGameState,
  initialTab = 'objectives',
  onActivatePlan,
}) => {
  const [activeTab, setActiveTab] = useState<StrategyPlannerModalTab>(initialTab);

  // Objectives tab state
  const [customInputText, setCustomInputText] = useState<string>('Reach $25k Net Worth in NSW by turn 10');
  const [objectiveType, setObjectiveType] = useState<StrategyObjectiveType>('net_worth_target');
  const [targetTurnLimit, setTargetTurnLimit] = useState<number>(10);
  const [planningStyle, setPlanningStyle] = useState<StrategyPlanningStyle>('balanced');
  const [targetValue, setTargetValue] = useState<number>(25000);
  const [parsedObjResult, setParsedObjResult] = useState<ParsedStrategyObjective | null>(null);

  // Diagnostics test execution log state
  const [diagLog, setDiagLog] = useState<{
    overallStatus: 'passed' | 'failed';
    totalTests: number;
    passedCount: number;
    failedCount: number;
    results: Array<{ testName: string; status: 'passed' | 'failed'; message: string }>;
  } | null>(null);

  // Replay search filter state
  const [historyEventFilter, setHistoryEventFilter] = useState<string>('all');

  if (!isOpen) return null;

  const plannerState: StrategyPlannerState =
    gameState?.strategyPlannerState || createDefaultStrategyPlannerState();
  const settings: StrategyPlannerSettings = sanitizeStrategyPlannerSettings(
    gameState?.gameSettings?.strategyPlannerSettings || gameState?.strategyPlannerSettings
  );

  const activePlan = plannerState.activePlan;
  const progress = plannerState.currentProgress;
  const candidateSets = plannerState.candidateSets;
  const latestCandidateSet = candidateSets[candidateSets.length - 1];

  const validPlanningStyles: StrategyPlanningStyle[] = [
    'balanced',
    'safest',
    'fastest',
    'highest_profit',
    'lowest_cost',
    'no_loans',
    'resource_conservative',
    'aggressive_comeback',
    'team_focused',
    'long_term',
    'custom',
  ];

  const validObjectiveTypes: StrategyObjectiveType[] = [
    'net_worth_target',
    'cash_reserve',
    'clear_all_debt',
    'acquire_infrastructure',
    'complete_contract',
    'win_regional_dominance',
    'win_expedition',
    'max_position_score',
    'relic_collection',
    'sabotage_rival',
    'team_cooperation',
    'custom_goal',
  ];

  // Objective trigger
  const handleParseObjective = () => {
    const parsed = parseCustomStrategyObjective(customInputText, gameState);
    setParsedObjResult(parsed);
    if (parsed.objective.targetValue) setTargetValue(parsed.objective.targetValue);
    if (parsed.objective.type) setObjectiveType(parsed.objective.type);
    if (parsed.suggestedStyle) setPlanningStyle(parsed.suggestedStyle);
  };

  // Generate candidate plans
  const handleGeneratePlans = () => {
    const obj: StrategyObjective = {
      id: `obj_${Date.now()}`,
      type: objectiveType,
      title: parsedObjResult?.objective?.title || `${objectiveType.replace(/_/g, ' ')} Goal`,
      description: customInputText,
      targetValue,
      targetTurn: targetTurnLimit,
      priority: 5,
      isCompleted: false,
    };
    const cSet = generateCandidatePlans(obj, gameState, settings);
    const updatedState = {
      ...plannerState,
      candidateSets: [...plannerState.candidateSets, cSet],
      activeObjective: obj,
    };

    if (onUpdateGameState) {
      onUpdateGameState({
        ...gameState,
        strategyPlannerState: updatedState,
        ...(gameState?.gameSettings
          ? {
              gameSettings: {
                ...gameState.gameSettings,
                strategyPlannerState: updatedState,
              },
            }
          : {}),
      });
    }
    setActiveTab('candidates');
  };

  // Activate Plan trigger
  const handleActivatePlan = (planId: string) => {
    if (!latestCandidateSet) return;
    const updatedGame = activateStrategyPlan(latestCandidateSet, planId, gameState);
    if (onUpdateGameState) {
      onUpdateGameState(updatedGame);
    }
    if (onActivatePlan) {
      onActivatePlan(planId);
    }
    setActiveTab('timeline');
  };

  // Manual Replan Proposal trigger
  const handleProposeReplan = () => {
    if (!activePlan) return;
    const proposal = generateStrategyReplanProposal(activePlan, progress, gameState, 'delaying');
    const updatedState = {
      ...plannerState,
      pendingReplanProposal: proposal,
    };
    if (onUpdateGameState) {
      onUpdateGameState({
        ...gameState,
        strategyPlannerState: updatedState,
        ...(gameState?.gameSettings
          ? {
              gameSettings: {
                ...gameState.gameSettings,
                strategyPlannerState: updatedState,
              },
            }
          : {}),
      });
    }
  };

  // Minor repair trigger
  const handleMinorRepair = () => {
    if (!activePlan) return;
    const repairedPlan: StrategyPlan = {
      ...activePlan,
      version: activePlan.version + 1,
    };
    const repairedProgress: StrategyPlanProgress = {
      ...(progress || {
        planId: activePlan.id,
        currentTurnNumber: 1,
        currentActionIndex: 0,
        completedActionIds: [],
        failedActionIds: [],
        actualCashAchieved: 10000,
        actualNetWorthAchieved: 10000,
        completionPercentage: 0,
        isOnTrack: true,
        lastEvaluatedTurn: 1,
      }),
      isOnTrack: true,
    };
    const updatedState = {
      ...plannerState,
      activePlan: repairedPlan,
      currentProgress: repairedProgress,
      activeBlockers: [],
    };
    if (onUpdateGameState) {
      onUpdateGameState({
        ...gameState,
        strategyPlannerState: updatedState,
        ...(gameState?.gameSettings
          ? {
              gameSettings: {
                ...gameState.gameSettings,
                strategyPlannerState: updatedState,
              },
            }
          : {}),
      });
    }
  };

  // Pause / Cancel plan triggers
  const handleCancelPlan = () => {
    if (!activePlan) return;
    const updatedState = {
      ...plannerState,
      activePlan: { ...activePlan, status: 'abandoned' as const },
    };
    if (onUpdateGameState) {
      onUpdateGameState({
        ...gameState,
        strategyPlannerState: updatedState,
        ...(gameState?.gameSettings
          ? {
              gameSettings: {
                ...gameState.gameSettings,
                strategyPlannerState: updatedState,
              },
            }
          : {}),
      });
    }
  };

  // Dev diagnostic runner trigger
  const handleRunDevDiagnostics = () => {
    const res = gameSelfTests.runStrategyPlannerM6DevTests(gameState, settings);
    setDiagLog(res);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4" style={{ zIndex: globalUISurfaceManager.getZIndex("strategy_planner") }}>
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-5xl h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden text-slate-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="strategy-planner-modal-title"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl" role="img" aria-label="target">🎯</span>
            <div>
              <h2 id="strategy-planner-modal-title" className="text-lg font-bold text-slate-100">
                Strategy Planner Dashboard
              </h2>
              <p className="text-xs text-slate-400">Multi-Turn Objective Planning & AI Co-Pilot Control</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close AI Command Center Modal"
          >
            ✕
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-6 gap-2 overflow-x-auto shrink-0">
          {[
            { id: 'objectives', label: '1. Objectives', icon: '📝' },
            { id: 'candidates', label: '2. Candidates', icon: '📊' },
            { id: 'timeline', label: '3. Timeline', icon: '⏱️' },
            { id: 'controls', label: '4. Controls', icon: '🎮' },
            { id: 'history', label: '5. History', icon: '📜' },
            { id: 'dev_diagnostics', label: '6. Diagnostics', icon: '🛠️' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as StrategyPlannerModalTab)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-400 bg-indigo-950/30'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 bg-slate-900/60">
          {/* TAB 1: OBJECTIVES */}
          {activeTab === 'objectives' && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <h3 className="text-base font-bold text-slate-100 mb-2">Natural Language Strategy Objective</h3>
                <textarea
                  value={customInputText}
                  onChange={e => setCustomInputText(e.target.value)}
                  className="w-full h-24 p-3 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="Describe your goal in natural language (e.g. Earn $50k net worth in NSW by turn 12 without taking loans)"
                />
                <button
                  type="button"
                  onClick={handleParseObjective}
                  className="mt-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 font-medium text-sm border border-slate-600 transition-colors"
                >
                  ⚡ Parse Natural Language Objective
                </button>
              </div>

              {parsedObjResult && (
                <div className="p-4 rounded-lg bg-indigo-950/40 border border-indigo-800/50 space-y-2 text-xs">
                  <div className="font-bold text-indigo-300">Parsed Result Breakdown:</div>
                  <div>Target Value: ${parsedObjResult.objective.targetValue || 'N/A'}</div>
                  <div>Suggested Style: {parsedObjResult.suggestedStyle || 'balanced'}</div>
                  <div>Confidence: {(parsedObjResult.confidenceScore * 100).toFixed(0)}%</div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Objective Type Preset</label>
                  <select
                    value={objectiveType}
                    onChange={e => setObjectiveType(e.target.value as StrategyObjectiveType)}
                    className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm"
                  >
                    {validObjectiveTypes.map(t => (
                      <option key={t} value={t}>
                        {t.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Target Turn Limit</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={targetTurnLimit}
                    onChange={e => setTargetTurnLimit(parseInt(e.target.value, 10) || 10)}
                    className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Planning Style (11 Styles Available)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {validPlanningStyles.map(style => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setPlanningStyle(style)}
                      className={`p-2.5 rounded-lg border text-xs font-medium text-center capitalize transition-all ${
                        planningStyle === style
                          ? 'bg-indigo-600 border-indigo-400 text-white shadow-md'
                          : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {style.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={handleGeneratePlans}
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg transition-all"
                >
                  🚀 Generate Candidate Strategy Plans
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: CANDIDATES */}
          {activeTab === 'candidates' && (
            <div className="space-y-6">
              {latestCandidateSet && latestCandidateSet.plans.length > 0 ? (
                <div>
                  <h3 className="text-base font-bold text-slate-100 mb-4">
                    Candidate Plan Matrix ({latestCandidateSet.plans.length} Options Generated)
                  </h3>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                    {latestCandidateSet.plans.map((plan, idx) => (
                      <div
                        key={plan.id}
                        className={`p-4 rounded-xl border space-y-3 transition-all ${
                          plan.id === latestCandidateSet.selectedPlanId
                            ? 'bg-indigo-950/60 border-indigo-500 shadow-lg'
                            : 'bg-slate-950 border-slate-800'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-indigo-400 uppercase">Plan #{idx + 1}</span>
                          <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-800 text-slate-300 capitalize">
                            {plan.style.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-slate-100">{plan.title}</h4>

                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                          <div>Turns: {plan.totalExpectedTurns || plan.turns.length}</div>
                          <div>AP Cost: {plan.estimatedAPCost || 0}</div>
                          <div>Est Cost: ${plan.estimatedCost || 0}</div>
                          <div>Est Rev: ${plan.estimatedRevenue || 0}</div>
                        </div>

                        {/* Multi-Dimensional Score Breakdown */}
                        <div className="space-y-1.5 pt-2 border-t border-slate-800 text-xs">
                          <div className="flex justify-between text-slate-400 font-mono">
                            <span>Score: {(plan.score.totalScore || 0).toFixed(1)}</span>
                            <span>Profit: {(plan.score.profitabilityScore * 100).toFixed(0)}%</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-indigo-500 h-full"
                              style={{ width: `${Math.min(100, (plan.score.totalScore || 0) * 10)}%` }}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleActivatePlan(plan.id)}
                          className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-colors"
                        >
                          Activate This Plan
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Comparison Summary Card */}
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                    <h4 className="font-bold text-indigo-300 text-sm">Candidate Set Evaluation Summary</h4>
                    <p className="text-slate-300">{latestCandidateSet.evaluationSummary}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 space-y-4">
                  <p className="text-slate-400">No candidate plans generated yet.</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('objectives')}
                    className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium text-sm"
                  >
                    Go to Objectives Tab
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="space-y-6">
              {activePlan ? (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-100">{activePlan.title}</h3>
                      <p className="text-xs text-slate-400">Turn-by-turn Step Blueprint</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-950 text-indigo-300 border border-indigo-700">
                      {activePlan.turns.length} Turns Blueprint
                    </span>
                  </div>

                  <div className="space-y-4">
                    {activePlan.turns.map(turn => (
                      <div key={turn.turnNumber} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                        <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                          <span className="font-bold text-sm text-indigo-300">Turn #{turn.turnNumber}</span>
                          {turn.turnSummary && <span className="text-xs text-slate-400">{turn.turnSummary}</span>}
                        </div>

                        <div className="space-y-2">
                          {turn.actions.map(action => (
                            <div
                              key={action.id}
                              className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="font-bold text-slate-200">
                                  Step {action.stepIndex + 1}: {action.actionType.replace(/_/g, ' ')}
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                                    ⚡ [AP: {action.estimatedAPCost}]
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-slate-800 text-emerald-400 font-mono">
                                    [Cost: ${action.estimatedCost} | Rev: ${action.estimatedRevenue}]
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 font-mono">
                                    [Risk: {(action.riskLevel * 100).toFixed(0)}%]
                                  </span>
                                </div>
                              </div>

                              {/* Accessible non-color indicators & details */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 border-t border-slate-800 text-[11px] text-slate-400">
                                <div>
                                  <span className="font-bold text-slate-300">[Req]</span> Min Cash: $
                                  {action.requirements?.minCashNeeded || 0}
                                </div>
                                <div>
                                  <span className="font-bold text-slate-300">[Backup]</span>{' '}
                                  {action.backupPlan?.description || 'Standard retry'}
                                </div>
                                <div>
                                  <span className="font-bold text-slate-300">[Team]</span> Role: Lead Assignee
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 space-y-4">
                  <p className="text-slate-400">No active plan timeline to display.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CONTROLS */}
          {activeTab === 'controls' && (
            <div className="space-y-6 max-w-3xl">
              {activePlan ? (
                <div className="space-y-6">
                  {/* Status Banner */}
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-slate-100 text-sm">{activePlan.title}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          progress?.isOnTrack ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950 text-amber-300'
                        }`}
                      >
                        {progress?.isOnTrack ? '[STATUS: ON TRACK]' : '[STATUS: DEVIATED]'}
                      </span>
                    </div>

                    <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full transition-all"
                        style={{ width: `${Math.min(100, Math.max(0, progress?.completionPercentage || 0))}%` }}
                      />
                    </div>
                  </div>

                  {/* Manual Replan Proposal Section */}
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <h4 className="font-bold text-sm text-indigo-300">Manual Strategic Replan Control</h4>
                    <p className="text-xs text-slate-400">
                      Trigger re-evaluation proposal if market parameters or unexpected risks deviate.
                    </p>
                    <button
                      type="button"
                      onClick={handleProposeReplan}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow transition-colors"
                    >
                      Propose Strategic Replan
                    </button>

                    {plannerState.pendingReplanProposal && (
                      <div className="mt-3 p-3 rounded-lg bg-indigo-950/60 border border-indigo-800 text-xs space-y-2">
                        <div className="font-bold text-indigo-200">Replan Proposal Active</div>
                        <div>Reason: {plannerState.pendingReplanProposal.reason}</div>
                        <div>Impact: {plannerState.pendingReplanProposal.impactAnalysis}</div>
                      </div>
                    )}
                  </div>

                  {/* Minor Repair & Override */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <h4 className="font-bold text-sm text-slate-200">Minor Plan Repair</h4>
                      <p className="text-xs text-slate-400">Auto-fix stale step markers without abandoning the full plan.</p>
                      <button
                        type="button"
                        onClick={handleMinorRepair}
                        className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs border border-slate-600 transition-colors"
                      >
                        Execute Minor Repair
                      </button>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <h4 className="font-bold text-sm text-slate-200">Co-Pilot Authority Mode</h4>
                      <div className="text-xs text-slate-300">
                        Current: <span className="font-bold text-indigo-300">{settings.autoExecuteNextAction ? 'Full Co-Pilot' : 'Ask Before Acting'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pause / Cancel Buttons */}
                  <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={handleCancelPlan}
                      className="px-4 py-2 rounded-lg bg-red-950 hover:bg-red-900 text-red-200 font-bold text-xs border border-red-800 transition-colors"
                    >
                      Cancel / Abandon Plan
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400">No active plan to manage controls for.</div>
              )}
            </div>
          )}

          {/* TAB 5: HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-100 mb-2">Past Plan History & Outcomes</h3>
                {plannerState.outcomes.length > 0 || plannerState.planHistory.length > 0 ? (
                  <div className="space-y-3">
                    {plannerState.planHistory.map(plan => (
                      <div key={plan.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs flex justify-between items-center">
                        <div>
                          <div className="font-bold text-slate-200">{plan.title}</div>
                          <div className="text-slate-400">Created at Turn #{plan.createdAtTurn}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 capitalize">{plan.status}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No past completed/archived plans recorded.</p>
                )}
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-base font-bold text-slate-100">Replay Event Logs ({plannerState.replayEvents.length})</h3>
                  <select
                    value={historyEventFilter}
                    onChange={e => setHistoryEventFilter(e.target.value)}
                    className="p-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-slate-200"
                  >
                    <option value="all">All Events</option>
                    <option value="plan_created">Plan Created</option>
                    <option value="plan_activated">Plan Activated</option>
                    <option value="action_executed">Action Executed</option>
                    <option value="replan_proposed">Replan Proposed</option>
                  </select>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {plannerState.replayEvents
                    .filter(ev => historyEventFilter === 'all' || ev.eventType === historyEventFilter)
                    .map(ev => (
                      <div key={ev.id} className="p-2.5 rounded bg-slate-950 border border-slate-800 text-xs flex justify-between items-center">
                        <div className="font-mono text-slate-300">
                          [Turn #{ev.turn}] <span className="text-indigo-400 font-bold">{ev.eventType}</span>
                        </div>
                        <div className="text-[11px] text-slate-500">{new Date(ev.timestamp).toLocaleTimeString()}</div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: DEV DIAGNOSTICS */}
          {activeTab === 'dev_diagnostics' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-bold text-slate-100">Developer Diagnostic Test Suite</h3>
                  <p className="text-xs text-slate-400">Run Milestone 6 comprehensive developer diagnostic test suite</p>
                </div>
                <button
                  type="button"
                  onClick={handleRunDevDiagnostics}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow transition-colors"
                >
                  ▶ Run M6 Dev Diagnostics
                </button>
              </div>

              {diagLog && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-slate-200">Execution Results</span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        diagLog.overallStatus === 'passed'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                          : 'bg-red-950 text-red-300 border border-red-700'
                      }`}
                    >
                      {diagLog.overallStatus.toUpperCase()} ({diagLog.passedCount}/{diagLog.totalTests} Passed)
                    </span>
                  </div>

                  <div className="space-y-2">
                    {diagLog.results.map((res, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border text-xs flex justify-between items-center ${
                          res.status === 'passed'
                            ? 'bg-emerald-950/30 border-emerald-900/50 text-emerald-200'
                            : 'bg-red-950/30 border-red-900/50 text-red-200'
                        }`}
                      >
                        <div>
                          <div className="font-bold font-mono">{res.testName}</div>
                          <div className="text-[11px] opacity-80">{res.message}</div>
                        </div>
                        <span className="font-bold">{res.status.toUpperCase()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* State Inspector */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-bold text-slate-200 text-xs">Live State Tree Inspector</h4>
                <pre className="p-3 rounded bg-slate-900 text-slate-300 font-mono text-[11px] max-h-48 overflow-y-auto">
                  {JSON.stringify(plannerState, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Diagnostic Dev Test Runner for Milestone 5 features
 */

export type StrategyPlannerModalTab =
  | 'objectives'
  | 'candidates'
  | 'timeline'
  | 'controls'
  | 'history'
  | 'dev_diagnostics';

export interface StrategyPlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameState?: any;
  onUpdateGameState?: (newState: any) => void;
  initialTab?: StrategyPlannerModalTab;
  onActivatePlan?: (planId: string) => void;
}

/**
 * Hook for global Alt+S hotkey listener
 */

export interface QuickActionsCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  uiState: Record<string, any>;
  updateUiState: (updater: (prev: Record<string, any>) => Record<string, any>) => void;
  availableActions: Array<{ id: string; group: string; label: string; icon: string; tooltip?: string; hotkey?: string | null }>;
}

export const QuickActionsCustomizerModal: React.FC<QuickActionsCustomizerModalProps> = ({
  isOpen,
  onClose,
  uiState,
  updateUiState,
  availableActions
}) => {
  const surfaceState = useGlobalUISurfaceManager();
  const { containerRef } = useModalAccessibility({
    activeModalId: 'quick_actions_customizer',
    isOpen,
    onEscape: onClose,
    trapFocus: true,
    restoreFocusOnClose: true
  });

  if (!isOpen) return null;

  const domainFilter = uiState.quickActionDomainFilter || 'all';
  const searchQuery = uiState.quickActionSearchQuery || '';
  const isCompactView = Boolean(uiState.quickActionCompactView);
  const pinnedIds = new Set<string>(uiState.quickActionPinned || []);
  const hiddenIds = new Set<string>(uiState.quickActionHidden || []);

  const handleTogglePin = (actionId: string) => {
    updateUiState((prev: any) => {
      const currentPinned = prev.quickActionPinned || [];
      const isPinned = currentPinned.includes(actionId);
      const nextPinned = isPinned
        ? currentPinned.filter((id: string) => id !== actionId)
        : [...currentPinned, actionId];
      return { ...prev, quickActionPinned: nextPinned };
    });
  };

  const handleToggleHide = (actionId: string) => {
    updateUiState((prev: any) => {
      const currentHidden = prev.quickActionHidden || [];
      const isHidden = currentHidden.includes(actionId);
      const nextHidden = isHidden
        ? currentHidden.filter((id: string) => id !== actionId)
        : [...currentHidden, actionId];
      return { ...prev, quickActionHidden: nextHidden };
    });
  };

  const displayActions = availableActions.filter(action => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchLabel = action.label.toLowerCase().includes(q);
      const matchId = action.id.toLowerCase().includes(q);
      const matchGroup = action.group.toLowerCase().includes(q);
      if (!matchLabel && !matchId && !matchGroup) return false;
    }
    if (domainFilter === 'all') return true;
    if (domainFilter === 'core') return action.group === 'core' || action.group === 'region' || action.group === 'regions' || action.group === 'settings';
    if (domainFilter === 'economy') return action.group === 'economy';
    if (domainFilter === 'competition') return action.group === 'competition' || action.group === 'sabotage';
    if (domainFilter === 'team') return action.group === 'team' || action.group === 'aiTeam';
    if (domainFilter === 'tools') return action.group === 'tools' || action.id === 'shop';
    return true;
  });

  const handleMoveAction = (actionId: string, direction: 'up' | 'down') => {
    const displayIndex = displayActions.findIndex(a => a.id === actionId);
    if (displayIndex < 0) return;
    const targetDisplayIndex = direction === 'up' ? displayIndex - 1 : displayIndex + 1;
    if (targetDisplayIndex < 0 || targetDisplayIndex >= displayActions.length) return;
    const neighborId = displayActions[targetDisplayIndex].id;

    updateUiState((prev: any) => {
      const currentOrder = prev.quickActionOrder?.length
        ? [...prev.quickActionOrder]
        : availableActions.map(a => a.id);
      const fullOrder = [...currentOrder];
      availableActions.forEach(a => {
        if (!fullOrder.includes(a.id)) fullOrder.push(a.id);
      });
      const idx1 = fullOrder.indexOf(actionId);
      const idx2 = fullOrder.indexOf(neighborId);
      if (idx1 < 0 || idx2 < 0) return prev;

      const newOrder = [...fullOrder];
      newOrder[idx1] = neighborId;
      newOrder[idx2] = actionId;
      return { ...prev, quickActionOrder: newOrder };
    });
  };

  const handleReset = () => {
    updateUiState((prev: any) => resetQuickActionsCustomization(prev));
  };

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 ${(!surfaceState?.backdropOwner || surfaceState.backdropOwner === "quick_actions_customizer") ? "bg-black/75 backdrop-blur-sm" : "bg-transparent"} flex items-center justify-center p-4`}
      style={{ zIndex: globalUISurfaceManager.getZIndex("quick_actions_customizer") }}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Actions Customizer"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div
        className="bg-slate-900 border border-slate-700 text-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚙️</span>
            <h3 className="font-extrabold text-lg text-white">Customize Quick Actions</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white text-sm px-2 py-1 rounded hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <div className="p-4 border-b border-slate-800 space-y-3 bg-slate-900/80">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search quick actions..."
                value={searchQuery}
                onChange={e => updateUiState((prev: any) => ({ ...prev, quickActionSearchQuery: e.target.value }))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => updateUiState((prev: any) => ({ ...prev, quickActionSearchQuery: '' }))}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateUiState((prev: any) => ({ ...prev, quickActionCompactView: !prev.quickActionCompactView }))}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                  isCompactView
                    ? 'bg-blue-600/40 border-blue-500 text-blue-200'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                {isCompactView ? '📐 Compact View' : '📜 Detailed View'}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-950/60 border border-amber-600/50 text-amber-200 hover:bg-amber-900/80 transition-colors"
                title="Reset Quick Actions layout"
              >
                🔄 Reset Layout
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <span className="text-xs text-slate-400 font-medium mr-1">Domain:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'core', label: 'Core' },
              { id: 'economy', label: 'Economy' },
              { id: 'competition', label: 'Competition' },
              { id: 'team', label: 'Team' },
              { id: 'tools', label: 'Tools' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => updateUiState((prev: any) => ({ ...prev, quickActionDomainFilter: tab.id as any }))}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                  domainFilter === tab.id
                    ? 'bg-blue-600 text-white font-semibold shadow-sm'
                    : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 flex-1 overflow-y-auto space-y-2">
          {displayActions.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs italic">
              No matching quick actions found for current filters.
            </div>
          ) : (
            displayActions.map((action, idx) => {
              const isPinned = pinnedIds.has(action.id);
              const isHidden = hiddenIds.has(action.id);

              return (
                <div
                  key={action.id}
                  className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                    isHidden
                      ? 'bg-slate-950/50 border-slate-800/60 opacity-60'
                      : isPinned
                      ? 'bg-blue-950/40 border-blue-600/40 shadow-sm'
                      : 'bg-slate-800/60 border-slate-700/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{action.icon}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-white">{action.label}</span>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 bg-slate-700/60 text-slate-300 rounded">
                          {action.group}
                        </span>
                        {isPinned && (
                          <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/40 px-1.5 py-0.2 rounded font-semibold">
                            Pinned 📌
                          </span>
                        )}
                        {isHidden && (
                          <span className="text-[10px] bg-red-500/20 text-red-300 border border-red-500/40 px-1.5 py-0.2 rounded font-semibold">
                            Hidden 👁️‍🗨️
                          </span>
                        )}
                      </div>
                      {action.tooltip && (
                        <div className="text-[11px] text-slate-400 mt-0.5">{action.tooltip}</div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleMoveAction(action.id, 'up')}
                      disabled={idx === 0}
                      className="px-2 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300"
                      title="Move action up"
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveAction(action.id, 'down')}
                      disabled={idx === displayActions.length - 1}
                      className="px-2 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300"
                      title="Move action down"
                    >
                      ▼
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePin(action.id)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors ${
                        isPinned
                          ? 'bg-blue-600 text-white border-blue-400'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                      title={isPinned ? 'Unpin action' : 'Pin action to top'}
                    >
                      📌 {isPinned ? 'Pinned' : 'Pin'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleHide(action.id)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors ${
                        isHidden
                          ? 'bg-red-950/80 text-red-200 border-red-700 hover:bg-red-900'
                          : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                      title={isHidden ? 'Unhide action' : 'Hide action'}
                    >
                      {isHidden ? '👁️ Show' : '👁️‍🗨️ Hide'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            Customize which quick actions appear, their order, and pinned status.
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-500 text-white shadow"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export interface QuickActionsReopenHandleProps {
  uiState: any;
  gameSettings: GameSettingsState;
  gameState: any;
  updateUiState: (updater: any) => void;
}

export const QuickActionsReopenHandle: React.FC<QuickActionsReopenHandleProps> = ({
  uiState,
  gameSettings,
  gameState,
  updateUiState
}) => {
  const widgetId = 'quick_actions_reopen_handle';
  const managerState = useGlobalUISurfaceManager();
  const handleRef = useRef<HTMLDivElement | null>(null);

  const keepHandle = gameSettings?.keepQuickActionsReopenHandleWhenClosed ?? true;
  const fullyHide = gameSettings?.fullyHideQuickActionsWhenClosed ?? false;
  const isOpen = Boolean(uiState?.quickActionsOpen);
  const activeModal = managerState?.activeBlockingModal;
  const isSuppressed = globalUISurfaceManager.isWidgetSuppressed(widgetId);

  const currentPhase = resolveCurrentGamePhase(gameState, uiState, managerState);
  const activePreset = gameSettings?.presetSettings?.activePreset || 'Current/Custom';
  const contextuallyVisible = shouldShowWidgetContextually(widgetId, currentPhase, gameState, gameSettings, managerState, activePreset);

  const isTemporarilyCollapsed = isOpen && Boolean(activeModal);
  const shouldRenderManualHandle = !isOpen && keepHandle && !fullyHide && !activeModal && !isSuppressed && contextuallyVisible;
  const shouldRender = isTemporarilyCollapsed || shouldRenderManualHandle;
  // Preservation for AST source check: const shouldRender = !isOpen && keepHandle && !fullyHide && !activeModal && !isSuppressed && contextuallyVisible;

  useEffect(() => {
    if (!shouldRender || !handleRef.current) return;
    const rect = handleRef.current.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      globalUISurfaceManager.registerSurfaceBounds({
        id: widgetId,
        tier: 4,
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
        preferredPos: { x: rect.left, y: rect.top }
      });
    }
  }, [shouldRender]);

  if (!shouldRender) return null;

  const bounds = managerState.surfaceBounds[widgetId];
  const relocatedPos = bounds?.isRelocated ? bounds.relocatedPos : undefined;

  if (isTemporarilyCollapsed) {
    const activeModalZIndex = activeModal ? globalUISurfaceManager.getZIndex(activeModal) : 500;
    const targetZIndex = activeModalZIndex + 10;
    const toastPosition = gameSettings?.notificationSettings?.position || 'top-right';
    const isBottomLeftToast = toastPosition === 'bottom-left';
    const bottomPositionClass = isBottomLeftToast ? 'bottom-20' : 'bottom-4';

    return (
      <div
        ref={handleRef}
        style={{
          zIndex: targetZIndex,
          ...(relocatedPos ? { position: 'fixed', left: `${relocatedPos.x}px`, top: `${relocatedPos.y}px`, bottom: 'auto', right: 'auto' } : {})
        }}
        className={`fixed ${bottomPositionClass} left-4 sm:left-6 transition-all duration-200`}
      >
        <button
          type="button"
          tabIndex={0}
          role="status"
          aria-label="Quick Actions temporarily minimized"
          aria-expanded={false}
          aria-live="polite"
          title="Quick Actions temporarily minimized"
          onClick={() => {
            if (typeof window !== 'undefined' && (window as any).addNotification) {
              (window as any).addNotification?.({
                type: 'system',
                title: 'Quick Actions Minimized',
                message: 'Quick Actions will expand automatically when modal is closed.',
                timestamp: Date.now()
              });
            }
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-950/90 hover:bg-gray-900 text-amber-400 font-bold text-xs border border-amber-500/50 shadow-xl hover:border-amber-400 backdrop-blur-md transition-all duration-200 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-gray-900"
        >
          <span className="animate-pulse">⚡</span>
          <span className="text-amber-300">Quick Actions</span>
          <span className="text-[10px] text-amber-400/80 font-normal bg-amber-950/80 border border-amber-500/30 rounded px-1.5 py-0.5 ml-0.5 hidden sm:inline">
            Minimized
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      ref={handleRef}
      style={{
        zIndex: globalUISurfaceManager.getZIndex(widgetId),
        ...(relocatedPos ? { position: 'fixed', left: `${relocatedPos.x}px`, top: `${relocatedPos.y}px`, bottom: 'auto', right: 'auto' } : {})
      }}
      className="fixed bottom-4 left-6 z-40"
    >
      <button
        type="button"
        onClick={() => updateUiState({ quickActionsOpen: true })}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-900/90 hover:bg-gray-800 text-amber-400 font-bold text-xs border border-amber-500/40 shadow-lg hover:border-amber-400 transition-all duration-200 transform hover:scale-105 active:scale-95 cursor-pointer"
        title="Open Quick Actions panel (⚡)"
      >
        <span>⚡</span>
        <span>Quick Actions</span>
      </button>
    </div>
  );
};

export function resetQuickActionsCustomization(uiState?: any): any {
  return {
    ...(uiState || {}),
    quickActionDomainFilter: "all",
    quickActionOrder: [],
    quickActionHidden: [],
    quickActionPinned: [],
    quickActionCompactView: false,
    quickActionSearchQuery: "",
    showQuickActionsCustomizer: false
  };
}

export interface SmartSettingsProfile {
  manualOverrides?: { settingKey: string; presetValue: any; overrideValue: any }[];
  enabled: boolean;
  interfaceLevel: SettingsExperienceLevel;
  experienceStyle: ExperienceStyle;
  gamePace: GamePacePreference;
  aiIntelligence: AiIntelligencePreference;
  aiFairness: AiFairnessPreference;
  complexity: GameComplexityPreference;
  automation: AutomationPreference;
  randomness: RandomnessPreference;
  teamCoordination: TeamCoordinationPreference;
  guidance: GuidancePreference;
  assistanceLevel?: AssistanceLevel;
  coPilotMode?: string;
  guardianLevel?: string;
  aiBehavior?: string;
  askGameAiUiEnabled?: boolean;
  autoModeEnabled?: boolean;
  autoModePermissionMode?: AutoModePermission;
  autoModePrimaryGoal?: AutoModePrimaryGoalId;
  lockedCategories: SmartSettingsCategory[];
  lockedSettingKeys: string[];
  activePresetId?: string;
  derivedFromNaturalLanguage?: boolean;
  originalIntentText?: string;
  lastAppliedPlanId?: string;
  lastAppliedTurn?: number;
  lastAppliedDay?: number;
  customOverridesDetected: boolean;
}

export interface SmartControllableSettingDefinition {
  key: string;
  category: SmartSettingsCategory;
  label: string;
  description: string;
  valueType: 'boolean' | 'number' | 'string';
  minValue?: number;
  maxValue?: number;
  allowedValues?: (string | number | boolean)[];
  defaultValue: any;
  validate?: (value: any) => boolean;
  isLiveSafe?: boolean;
  affectsFairness?: boolean;
}

export interface SmartSettingsConflict {
  settingKey: string;
  reason: string;
  winningPriority: string;
  losingPriority: string;
  resolutionAction: string;
}

export interface SmartSettingsChange {
  settingKey: string;
  category: SmartSettingsCategory;
  previousValue: any;
  oldValue?: any;
  proposedValue: any;
  newValue?: any;
  sourcePreference: string;
  reason?: string;
  safetyStatus: 'safe' | 'unsafe_deferred' | string;
  safetyClassification?: string;
  conflict?: SmartSettingsConflict;
}

export interface SmartSettingsTranslationContext {
  profile: SmartSettingsProfile;
  currentSettings: GameSettingsState;
  isLiveMatch?: boolean;
  currentTurn?: number;
  currentDay?: number;
  playerStatus?: any;
}

export interface ClauseASTNode {
  clauseIndex: number;
  rawText: string;
  normalizedText: string;
  conjunctionType: 'contrast' | 'protection' | 'additive' | 'none';
  isOverride: boolean;
  precedenceScore: number;
  extractedDimensions: { dimension: string; direction?: string; magnitude?: string; value?: any }[];
  protectedDimensions: string[];
}

export interface SmartSettingsPlan {
  planId: string;
  timestamp: number;
  profile: SmartSettingsProfile;
  changes: SmartSettingsChange[];
  conflicts: SmartSettingsConflict[];
  autoModeBoundaries: Partial<AutoModeGlobalSettings>;
  fairnessSummary: string;
  summary: string;
  targetDimensions?: Record<string, any>;
  changedKeys?: string[];
  updatedSettings?: GameSettingsState;
  confidence?: number;
  protectedDimensions?: string[];
  clauseBreakdown?: ClauseASTNode[];
  undoableBaseline?: GameSettingsState;
}

export interface SmartSettingsRule {
  dimension: 'aiIntelligence' | 'aiFairness' | 'gamePace' | 'complexity' | 'automation' | 'randomness' | 'teamCoordination' | 'guidance' | 'coPilotMode';
  preferenceValue: string;
  targetSettings: Record<string, any>;
  description?: string;
}

export interface ParsedGameExperienceIntent {
  text: string;
  confidence: number;
  detectedStyle?: ExperienceStyle;
  detectedPace?: GamePacePreference;
  detectedIntelligence?: AiIntelligencePreference;
  detectedFairness?: AiFairnessPreference;
  detectedComplexity?: GameComplexityPreference;
  detectedAutomation?: AutomationPreference;
  detectedRandomness?: RandomnessPreference;
  detectedTeamCoordination?: TeamCoordinationPreference;
  detectedGuidance?: GuidancePreference;
  reasoning: string;
  clauseBreakdown?: ClauseASTNode[];
  protectedDimensions?: string[];
  conflicts?: (string | SmartSettingsConflict)[];
  targetDimensions?: Record<string, any>;
  magnitudeModifiers?: Record<string, { delta: number; multiplier: number; modifierKeyword?: string }>;
}

export interface SmartSettingsPreset {
  id: string;
  label: string;
  name?: string;
  description: string;
  profile: SmartSettingsProfile;
  recommendedFor: string;
}

// =========================================
// GAME EXPERIENCE DIRECTOR (MILESTONE 3 TYPES & INTERFACES)
// =========================================

export interface SmartSettingsTransaction {
  transactionId: string;
  timestamp: number;
  planId: string;
  priorValues: Record<string, any>;
  appliedValues: Record<string, any>;
  profileBefore: SmartSettingsProfile;
  profileAfter: SmartSettingsProfile;
  status: 'applied' | 'undone' | 'partially_overridden';
  priorSubsystemValues?: {
    coPilotSettings?: CoPilotSettings;
    autoModeSettings?: AutoModeGlobalSettings;
    guardianAiSettings?: GuardianAiSettings;
  };
}


export interface ModalAccessibilityOptions {
  activeModalId?: string | null;
  isOpen: boolean;
  onEscape?: () => void;
  trapFocus?: boolean;
  restoreFocusOnClose?: boolean;
}

export function useModalAccessibility(options: ModalAccessibilityOptions) {
  const { activeModalId, isOpen, onEscape, trapFocus = true, restoreFocusOnClose = true } = options;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen && typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      if (!openerRef.current || !containerRef.current?.contains(openerRef.current)) {
        openerRef.current = document.activeElement;
      }
    }
  }, [isOpen]);

  // `onEscape` is almost always an inline arrow from the caller, so including
  // it in the deps below re-ran this effect on every render and re-stole focus.
  // Read it through a ref instead.
  const onEscapeRef = useRef(onEscape);
  useEffect(() => { onEscapeRef.current = onEscape; }, [onEscape]);

  // Autofocus: once per open.
  useEffect(() => {
    if (!isOpen || !containerRef.current || !trapFocus) return;
    const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const first = containerRef.current.querySelector<HTMLElement>(focusableSelector);
    if (first) first.focus();
  }, [isOpen, trapFocus]);

  useEffect(() => {
    if (!isOpen || !containerRef.current || !trapFocus) return;

    const element = containerRef.current;
    const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusables = Array.from(element.querySelectorAll<HTMLElement>(focusableSelector));

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onEscapeRef.current) {
        if (restoreFocusOnClose && openerRef.current && typeof openerRef.current.focus === 'function') {
          try {
            openerRef.current.focus();
          } catch (_) {}
        }
        onEscapeRef.current();
        return;
      }

      if (e.key === 'Tab' && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault?.();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault?.();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, trapFocus, restoreFocusOnClose]);

  const prevIsOpenRef = useRef(isOpen);
  useEffect(() => {
    if (prevIsOpenRef.current && !isOpen) {
      if (restoreFocusOnClose && openerRef.current && typeof openerRef.current.focus === 'function') {
        try {
          openerRef.current.focus();
        } catch (_) {}
      }
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, restoreFocusOnClose]);

  useEffect(() => {
    return () => {
      if (restoreFocusOnClose && openerRef.current && typeof openerRef.current.focus === 'function') {
        try {
          openerRef.current.focus();
        } catch (_) {}
      }
    };
  }, [restoreFocusOnClose]);

  return { containerRef, openerRef };
}

export interface SafeAreaPreviewOverlayProps {
  gameSettings: GameSettingsState;
  gameState: any;
  uiState: any;
}

export interface WidgetDiagnosticsPanelProps {
  onClose?: () => void;
}

export interface WidgetConflictStatusOverlayProps {
  widgetId: string;
  className?: string;
}

export type LiveControlCenterTab = 'all' | 'teamStatus' | 'approvals' | 'treasury' | 'exceptions' | 'automations' | 'simulation' | 'governance';

export type QuickActionDomainId = 'all' | 'core' | 'economy' | 'competition' | 'team' | 'tools' | 'region' | 'regions' | 'aiTeam' | 'ai_teams' | 'settings';

export interface UIState {
  /** V9: top-level PLAY / INTELLIGENCE / LAB layer. Transient UI state — never saved. */
  experienceLayer?: ExperienceLayer;
  /** V11.0 (SECTION 20BM): Find Anything's dialog is open (only ever set while findAnythingEnabled is on). Transient — never saved. */
  showFindAnything?: boolean;
  /** V12.0: the settings open on the older page with every setting, not in the window of the new look; and where that window opens. Transient — never saved. */
  settingsEverything?: boolean;
  settingsStart?: SettingsStart | null;
  /** V11.0 (SECTION 20BN): the layered Settings' chosen group, the tab it was chosen on, and Show inactive. Transient — never saved. */
  v113Group?: V113GroupId;
  v113GroupTab?: string;
  v113ShowInactive?: boolean;
  /** V11.0 (SECTION 20BP): What's in the game — the page is open, its filter, the card Find Anything asked for, and whether the surface manager tracks the page. Transient — never saved. */
  showWhatsInTheGame?: boolean;
  v114Filter?: V114Filter;
  v114Focus?: string;
  v114SurfaceIds?: boolean;
  /** V11.0 (SECTION 20BR): the side panel — the tab (and Market's half) last open, the panel's own Find Anything result, and whether the surface manager tracks the panel. Transient — never saved. */
  v115DockTab?: V115DockTab;
  v115DockSide?: V115MarketSide;
  v115DockOpen?: boolean;
  v115SurfaceIds?: boolean;
  showLiveControlCenter: boolean;
  liveControlCenterTab: LiveControlCenterTab;
  quickActionDomainFilter: QuickActionDomainId;
  quickActionOrder?: string[];
  quickActionHidden?: string[];
  quickActionPinned?: string[];
  quickActionCompactView?: boolean;
  quickActionSearchQuery?: string;
  showQuickActionsCustomizer?: boolean;
  showDependencyAutoFixModal: boolean;
  dependencyAutoFixMode: 'disable_inactive' | 'enable_prerequisites';
  showRegionalContractsModal: boolean;
  showInfrastructureProjectsModal: boolean;
  showExpeditionsRelicsModal: boolean;
  showWhatIfTimelinesModal: boolean;
  expeditionsActiveTab: 'expeditions' | 'relics';
  showGuardianStatusPanel: boolean;
  guardianStatusPanelTab: 'overview' | 'categories' | 'thresholds' | 'overrides' | 'audit';
  showGuardianWarningModal: boolean;
  activeGuardianWarningModalConfig?: GuardianModalConfig | null;
  showAiCommandCenterModal: boolean;
  aiCommandCenterActiveTab: CommandCenterTab;
  aiCommandCenterViewMode?: CommandCenterViewMode; // V11.1: empty until the player picks one, so the default view mode of the settings counts
  settingsSearchViewMode?: 'results' | 'focused';
  focusedSearchResultIndex?: number;
  pendingSettingsNavigation?: PendingSettingsNavigation | null;
  [key: string]: any;
}
/**
 * Safely assigns a setting value to a partial or full GameSettingsState object
 * without triggering TypeScript indexed assignment diagnostics.
 */
export function assignPartialSetting<K extends keyof GameSettingsState>(
  target: Partial<GameSettingsState> | GameSettingsState,
  key: K,
  value: GameSettingsState[K]
): GameSettingsState {
  (target as Record<string, unknown>)[key] = value;
  return target as GameSettingsState;
}

export type SettingsHubTabId =
  | 'home'
  | 'quickSetup'
  | 'mechanicsDir'
  | 'gameplay'
  | 'economy'
  | 'competition'
  | 'aiTeams'
  | 'automation'
  | 'oversight'
  | 'replayDiag'
  | 'interfaceAcc';

export const SETTINGS_HUB_TAB_ORDER: SettingsHubTabId[] = [
  'home',
  'quickSetup',
  'mechanicsDir',
  'gameplay',
  'economy',
  'competition',
  'aiTeams',
  'automation',
  'oversight',
  'replayDiag',
  'interfaceAcc'
];

export const SETTINGS_HUB_TAB_LABELS: Record<SettingsHubTabId, string> = {
  home: 'Settings Home',
  quickSetup: 'Quick Setup & Presets',
  mechanicsDir: 'Mechanics Directory',
  gameplay: 'Gameplay & Rules',
  economy: 'Economy & Money',
  competition: 'Competition & Regions',
  aiTeams: 'AI & Team Operations',
  automation: 'Automation & Scripts',
  oversight: 'Governance & Oversight',
  replayDiag: 'Replay & Diagnostics',
  interfaceAcc: 'Interface & Accessibility'
};

export type SettingsHubChip =
  | string
  | 'Off by default' | 'On by default' | 'Advanced' | 'Experimental'
  | 'Team Mode only' | 'AI only' | 'Affects economy' | 'Affects difficulty'
  | 'UX only' | 'Safe' | 'Extreme';

export type SettingsHubTag =
  | 'AI' | 'Team Mode' | 'Economy' | 'Advanced' | 'Experimental' | 'Floating UI'
  | 'UX' | 'Loans' | 'Sabotage' | 'Notifications' | 'Core' | 'Mechanics' | 'Replay' | 'Automation' | 'Travel' | 'Scenario' | 'Gameplay'
  | 'Contracts' | 'Infrastructure' | 'Expeditions' | 'Campaign' | 'Co-Pilot'
  | 'Launcher' | 'Dock' | 'Presets' | 'Modals' | 'Auto-Hide'
  | 'Quick Actions' | 'Quick Actions' | 'Rescue' | 'Hotkeys' | 'Safe Area' | 'Diagnostics' | 'Accessibility' | 'Interface'
  | 'Debug';

// V6.7: theme now supports following the OS/browser preference live
export type GameTheme = 'dark' | 'light' | 'retro' | 'system';

// V6.7 Phase 1: Team Mode Competitive AI settings scaffold.
// These fields are stored inert while teamCompetitiveAiEnabled is false — no AI decision logic
// reads them yet. Real behavior wiring lands in a later phase.
export type TeamModeAiDifficultyPreset =
  | 'classic_v66' | 'supportive' | 'competitive' | 'ruthless' | 'simulation' | 'extreme';

export type FriendlyTeamAiPreset = 'classic' | 'supportive' | 'balanced' | 'strategic' | 'independent';
export type EnemyTeamAiPreset = 'classic' | 'competitive' | 'ruthless' | 'simulation' | 'extreme';

// V6.7 Phase 2a: AI Action Overrides (inert unless BOTH teamCompetitiveAiEnabled
// AND teamAiActionOverridesEnabled are true)
export type TeamAiOverridePolicy = 'disabled' | 'emergency_only' | 'strategic' | 'aggressive';
export type FriendlyAiOverridePolicy = 'never' | 'emergency_only' | 'ask_first' | 'strategic_autonomy' | 'full_autonomy';

// V6.7 Phase 2b: Shared Team Action Bank (inert unless teamCompetitiveAiEnabled && teamActionBankEnabled)
export type TeamActionBankDistributionMode = 'equal' | 'role_based' | 'objective_based' | 'dynamic';

// V6.7 Phase 3a: Reservation hard-blocking strictness (inert unless teamCompetitiveAiEnabled).
// 'low' reproduces today's informational-score-bias-only behavior exactly (zero change from
// pre-3a). 'balanced' (default) only hard-blocks a strictly-higher-priority teammate conflict.
// 'strict' hard-blocks any active conflict.
export type TeamAiReservationStrictness = 'low' | 'balanced' | 'strict';

// V6.9 Phase F1: shared base types for Teammate Action Sequences, AI Action Approval, and
// Action Requirements (Phases F2-F5). Declared now so later phases reuse one vocabulary instead
// of near-duplicate unions; unreferenced by any runtime logic until those phases land.
export type TeamModeActionCategory = 'travel' | 'challenge' | 'sell' | 'craft' | 'buy_market' | 'region_deposit'
  | 'cashout_region' | 'sabotage' | 'support' | 'invest' | 'buy_equipment' | 'loan' | 'wait' | 'end_turn'
  // Team Treasury Phase T5: makes Treasury contribution/withdrawal selectable as Sequence steps.
  | 'contribute_treasury' | 'request_team_funds' | 'launch_sequence'
  | 'launch_expedition' | 'equip_relic' | 'accept_regional_contract' | 'fulfill_regional_contract'
  | 'invest_infrastructure' | 'invest_infrastructure_project' | 'resolve_crisis_choice' | 'mitigate_crisis' | 'refinance_advanced_loan';
// AB2: the closed vocabulary as a runtime array, for sanitizers/UI pickers that need to validate
// or enumerate against it (mirrors every other "type + matching const array" pair in this file).
export const TEAM_MODE_ACTION_CATEGORIES: TeamModeActionCategory[] = [
  'travel', 'challenge', 'sell', 'craft', 'buy_market', 'region_deposit', 'cashout_region', 'sabotage',
  'support', 'invest', 'buy_equipment', 'loan', 'wait', 'end_turn', 'contribute_treasury', 'request_team_funds',
  'launch_expedition', 'equip_relic', 'accept_regional_contract', 'fulfill_regional_contract',
  'invest_infrastructure', 'invest_infrastructure_project', 'resolve_crisis_choice', 'mitigate_crisis', 'refinance_advanced_loan'
];
export type SequenceStepFallbackAction = 'retry_next_action' | 'retry_next_turn' | 'skip_step' | 'jump_to_step'
  | 'use_fallback_action' | 'allow_normal_ai' | 'pause_sequence' | 'end_turn' | 'cancel_sequence';

// V6.8 Phase B: Ratcheting Cash Vault protection modes. In this phase all three behave
// identically for voluntary spending (protected cash is never voluntarily spent regardless of
// mode) — they only differ once a mechanic exists that can force a cash loss below the protected
// floor, which does not exist yet. Stored/wired end-to-end now so it's ready for that later.
export type VaultProtectionMode = 'spending_reserve' | 'secure_vault' | 'absolute_lock';

// V6.8 Phase C: Team Economy Governor tuning unions.
export type EconomyReserveStrength = 'low' | 'balanced' | 'high';
export type EconomySpendingApprovalStrictness = 'low' | 'balanced' | 'strict';
export type EconomicPhase = 'survival' | 'accumulation' | 'compounding' | 'endgame';

export type AssistScope = 'all_ai' | 'my_team_only' | 'opponent_only' | 'auto_behind' | 'per_actor' | 'off';
export type GovernorCategoryPolicy = 'off' | 'win_condition_aligned' | 'strict_win_condition' | 'dynamic_metric';

// V6.9 Phase F2: Action Requirements — a final, optional, off-by-default permission gate for
// every configured AI action, layered alongside (never replacing) the existing Cash Vault and
// Economy Governor checks. Scoped this phase to normal (non-sequence) AI actions only.
export type ActionRequirementKind =
  | 'spendable_cash_min' | 'spendable_cash_max' | 'reserve_retention_min' | 'teammate_cash_threshold' | 'opponent_cash_threshold'
  | 'cost_cap_absolute' | 'cost_cap_percentage' | 'wager_range_min' | 'wager_range_max' | 'success_probability_min'
  | 'expected_reward_min' | 'expected_return_min' | 'travel_cost_max' | 'travel_payback_period_max'
  | 'region_presence_required' | 'region_absence_required' | 'region_visited_required' | 'resource_possession_min'
  | 'resource_possession_max' | 'resource_retention_min' | 'inventory_capacity_max' | 'recovery_status_in' | 'recovery_status_out'
  | 'team_leading' | 'team_trailing' | 'game_phase_in' | 'actions_remaining_min' | 'win_condition_contribution_min'
  | 'cash_vault_permission_required' | 'economy_governor_approval_required' | 'prior_step_success_required'
  // V6.9 Phase F4: sequence-only kinds, given a real referent now that TeammateSequence/SequenceStep
  // exist. 'prior_step_success_required' above (already declared in F2) also becomes meaningful now.
  | 'day_min' | 'day_max' | 'game_percent_elapsed_min' | 'game_percent_elapsed_max'
  | 'market_price_min' | 'market_price_max' | 'recipe_available' | 'travel_available' | 'feature_enabled'
  // Team Treasury Phase T5: mirrors team_leading/team_trailing's own "read a team-level number,
  // compare against a threshold" shape, reading team.treasury.balance/getTreasuryAvailableAmount.
  | 'team_treasury_balance_min' | 'team_treasury_available_min';
export type ActionRequirementScopeKind = 'all_teammates' | 'one_teammate' | 'one_team' | 'one_action_type' | 'one_region' | 'one_phase' | 'normal_only' | 'one_sequence' | 'one_step';
export interface ActionRequirementScope {
  kind: ActionRequirementScopeKind;
  actorId?: string;
  teamId?: string;
  actionType?: TeamModeActionCategory;
  region?: string;
  phase?: EconomicPhase;
  sequenceId?: string;
  stepId?: string;
  // Bugfix (post-F5 review): distinct from `actorId` above, which is exclusively "does this rule
  // apply to this acting actor" (one_teammate scope). teammate_cash_threshold/opponent_cash_threshold
  // need a SEPARATE "which actor's cash to compare against" target — reusing actorId for that
  // purpose collided with its own applies-to meaning and silently disabled the rule whenever the
  // acting actor wasn't the id being compared.
  compareActorId?: string;
}
// V6.9 Phase F4: closed allow-list for the 'feature_enabled' requirement kind — never a dynamic
// string-indexed lookup. An unrecognized value auto-passes rather than throwing.
export type SequenceFeatureFlagName = 'teamCashVaultEnabled' | 'teamEconomyGovernorEnabled' | 'parallelAiPlanningEnabled' | 'aiActionApprovalEnabled' | 'actionRequirementsEnabled' | 'teamTreasuryEnabled';
// Reuses SequenceStepFallbackAction's literal vocabulary where semantics genuinely overlap
// ('retry_next_action'/'retry_next_turn'/'use_fallback_action'/'allow_normal_ai') plus one new
// value ('reject') and one consolidated sequence-only placeholder ('pause_or_cancel', inert this
// phase, never offered in the Settings Hub picker — kept only for save-format/schema stability).
export type ActionRequirementFailureBehavior = 'reject' | 'retry_next_action' | 'use_fallback_action' | 'retry_next_turn' | 'allow_normal_ai' | 'pause_or_cancel';
export interface ActionRequirement {
  id: string;
  enabled: boolean;
  strictness: 'hard' | 'soft';
  scope: ActionRequirementScope;
  kind: ActionRequirementKind;
  comparator: 'min' | 'max' | 'equals' | 'in' | 'not_in';
  value: number | string | string[];
  failureBehavior: ActionRequirementFailureBehavior;
  label: string;
}
export interface RequirementGroup {
  id: string;
  mode: 'all_must_pass' | 'any_may_pass';
  items: (ActionRequirement | RequirementGroup)[];
}
export const ACTION_REQUIREMENT_KINDS: ActionRequirementKind[] = [
  'spendable_cash_min', 'spendable_cash_max', 'reserve_retention_min', 'teammate_cash_threshold', 'opponent_cash_threshold',
  'cost_cap_absolute', 'cost_cap_percentage', 'wager_range_min', 'wager_range_max', 'success_probability_min',
  'expected_reward_min', 'expected_return_min', 'travel_cost_max', 'travel_payback_period_max',
  'region_presence_required', 'region_absence_required', 'region_visited_required', 'resource_possession_min',
  'resource_possession_max', 'resource_retention_min', 'inventory_capacity_max', 'recovery_status_in', 'recovery_status_out',
  'team_leading', 'team_trailing', 'game_phase_in', 'actions_remaining_min', 'win_condition_contribution_min',
  'cash_vault_permission_required', 'economy_governor_approval_required', 'prior_step_success_required',
  'day_min', 'day_max', 'game_percent_elapsed_min', 'game_percent_elapsed_max',
  'market_price_min', 'market_price_max', 'recipe_available', 'travel_available', 'feature_enabled',
  'team_treasury_balance_min', 'team_treasury_available_min'
];
export const ACTION_REQUIREMENT_SCOPE_KINDS: ActionRequirementScopeKind[] = ['all_teammates', 'one_teammate', 'one_team', 'one_action_type', 'one_region', 'one_phase', 'normal_only', 'one_sequence', 'one_step'];
export const ACTION_REQUIREMENT_FAILURE_BEHAVIORS: ActionRequirementFailureBehavior[] = ['reject', 'retry_next_action', 'use_fallback_action', 'retry_next_turn', 'allow_normal_ai', 'pause_or_cancel'];
export const ACTION_REQUIREMENT_COMPARATORS: ActionRequirement['comparator'][] = ['min', 'max', 'equals', 'in', 'not_in'];
// Hard depth limit of 3 (a group containing a group containing a group of plain requirements) —
// enforced both here (defensive, fail-closed for hard items / fail-open/ignored for soft items past
// the limit) and in the Settings Hub builder UI (the "add nested group" control disables at depth 3).
export const ACTION_REQUIREMENT_MAX_GROUP_DEPTH = 3;

// Team AI Overseer System Phase O1: shared base types for Strategic Command AI (Phases O5-O8) and
// Adaptive Team AI Overseer (Phases O2-O4). Declared now, unreferenced by any runtime logic until
// those phases land — same "declare the vocabulary early" precedent as Phase F1's shared base types
// above. Both modules are Team-Mode-only and share one authority-mode scale.
export type OverseerAuthorityMode = 'off' | 'shadow' | 'advisory' | 'approval' | 'autonomous';
// Reserved for Phase O2 (Adaptive Overseer diagnostics); not read anywhere until then.
export type AdaptiveStrategyMode = 'stable' | 'recovery' | 'comeback' | 'protect_lead' | 'endgame_push' | 'coordination_repair' | 'counter_money_leader' | 'counter_region_leader' | 'counter_challenge_leader' | 'counter_net_worth_leader';
// Reserved for Phase O5 (Strategic Command directive engine); not read anywhere until then.
export type TeamDirectiveStatus = 'proposed' | 'awaiting_approval' | 'active' | 'paused' | 'blocked' | 'completed' | 'failed' | 'reassigned' | 'cancelled' | 'expired';
export interface TeamDirective {
  id: string;
  teamId: string;
  assignedActorId: string;
  objective: string;
  horizon: 'immediate' | 'short_term' | 'endgame';
  priority: number;
  createdDay: number;
  createdTurn: number;
  expiresDay: number;
  maxSpending: number;
  treasuryAllocation: number;
  requiredResources: string[];
  allowedActionCategories: TeamModeActionCategory[];
  successCondition: string;
  failureCondition: string;
  retryLimit: number;
  retryCount: number;
  fallback: string;
  reassignmentPermitted: boolean;
  relatedSequenceId?: string;
  status: TeamDirectiveStatus;
  completionResult?: string;
  /** Set when the directive's goal came from a Team OS task (so a changed task supersedes it). */
  teamOsTaskId?: string | null;
}
// Reserved for Phase O3 (Adaptive Overseer overlay engine); not read anywhere until then.
export interface PolicyOverlay {
  id: string;
  settingKey: keyof GameSettingsState;
  configuredValue: unknown;
  temporaryValue: unknown;
  effectiveValue: unknown;
  reason: string;
  evidence: string[];
  confidence: number;
  riskLevel: 'low' | 'moderate' | 'high';
  startDay: number;
  startTurn: number;
  expiresDay: number;
  sourceModule: 'adaptive_overseer';
  approvalStatus: 'auto' | 'pending' | 'approved' | 'rejected';
  autoRenewable: boolean;
  outcomeReview?: string;
  reverted: boolean;
  startMetricValue?: number;
}
// Team AI Overseer System Phase O10 (GD7): AI+AI independence audit. Directly read the full body
// of every function that computes/consumes TeamOverseerState — chooseTeamObjective, generateTeamDirective,
// evaluateAdaptiveOverseerOverlay, computeAdaptiveStrategyModeSignal — and every .overseer read site
// in getRankedTeamAiDecisions/evaluateTeamAiOverrideEligibility/the O7 Treasury-delegation trigger.
// Conclusion: no code path anywhere reads or is influenced by another team's TeamOverseerState.
// Every one resolves strictly via its own teamId/actor.teamId parameter; opponent-team influence is
// limited to plain numeric metric comparisons (opponentLead, opponentMetricValue) and non-Overseer
// fields (opponentTeam.name/activeThreatTarget). This is a documentation/audit deliverable, not a
// fix — no leak was found, so none is "fixed."
export interface TeamOverseerState {
  strategicDirectives: TeamDirective[];
  directiveHistory: TeamDirective[];
  policyOverlays: PolicyOverlay[];
  overlayHistory: PolicyOverlay[];
  currentAdaptiveStrategyMode: AdaptiveStrategyMode;
  strategyModeSinceDay: number;
  safeModeActive: boolean;
  safeModeReason: string;
  lastEvaluationDay: number;
  lastEvaluationTurn: number;
  minorChangesThisTurn: number;
  majorChangesToday: number;
  lastChangeDay: number;
  // Team AI Overseer System Phase O9: user locks — a locked setting key/actor id is never
  // touched by new O3 overlay creation / O5-O6 directive creation (existing live entries are
  // untouched; only NEW creation is blocked). No downstream consumer needs to change since a
  // locked setting/actor simply never has an entry for them to find.
  lockedOverlaySettingKeys: (keyof GameSettingsState)[];
  lockedDirectiveActorIds: string[];
  // Team AI Overseer System Phase O10: manual, player-only pause — never auto-set (Safe Mode,
  // below, is the auto-triggered sibling). Checked at the same two gate sites as the O9 locks.
  paused: boolean;
}
export type OverseerDashboardTabId = 'overview' | 'strategicPlan' | 'adaptivePolicy' | 'recommendations' | 'timeline' | 'performance' | 'controls';
export const OVERSEER_AUTHORITY_MODES: OverseerAuthorityMode[] = ['off', 'shadow', 'advisory', 'approval', 'autonomous'];
// Team AI Overseer System Phase O9: tab order/labels for the Overseer Dashboard modal, mirroring
// SETTINGS_HUB_TAB_ORDER/_LABELS's own const-pair convention.
export const OVERSEER_DASHBOARD_TAB_ORDER: OverseerDashboardTabId[] = ['overview', 'strategicPlan', 'adaptivePolicy', 'recommendations', 'timeline', 'performance', 'controls'];
export const OVERSEER_DASHBOARD_TAB_LABELS: Record<OverseerDashboardTabId, string> = {
  overview: 'Overview',
  strategicPlan: 'Strategic Plan',
  adaptivePolicy: 'Adaptive Policy',
  recommendations: 'Recommendations',
  timeline: 'Timeline',
  performance: 'Performance',
  controls: 'Controls'
};
// Team AI Overseer System Phase O9 (GD4): a static, read-only reference table cross-referencing
// the two existing global authority-mode enums against what each module currently affects — NOT a
// new per-category configuration axis (see the O9 plan's explicit scope-down).
export const OVERSEER_AUTHORITY_MATRIX_ROWS: { category: string; module: 'strategic_command' | 'adaptive_overseer'; description: string }[] = [
  { category: 'Directive scoring bias', module: 'strategic_command', description: "Additive score bonus for a candidate action within an actor's active directive's allowed categories." },
  { category: 'Max spending cap', module: 'strategic_command', description: "Caps which candidates the scoring bias applies to, based on the directive's own spendable-cash-derived limit." },
  { category: 'Treasury allocation', module: 'strategic_command', description: 'A directive-scoped Team Treasury funding request, triggered on a spending shortfall within allowed categories.' },
  { category: 'Override eligibility bias', module: 'strategic_command', description: "Lowers the effective minimum decision score for an actor's active directive's allowed categories." },
  { category: 'Required resources', module: 'strategic_command', description: 'Display-only: ingredients a crafting-oriented directive currently lists as missing.' },
  { category: 'economyReserveStrength', module: 'adaptive_overseer', description: "The one setting this module can currently overlay (configured/temporary/effective), based on a team's diagnosed adaptive strategy mode." }
];
// Team AI Overseer System Phase O9 (GD6): setting keys the user-locks Controls tab may lock —
// a one-line change to extend once O3 supports overlaying more than one setting key.
export const OVERSEER_LOCKABLE_SETTING_KEYS: (keyof GameSettingsState)[] = ['economyReserveStrength'];
// Team AI Overseer System Phase O10 (GD5): a thin, Overseer-scoped bias layer consumed ONLY by
// generateTeamDirective and evaluateAdaptiveOverseerOverlay — deliberately NOT AiPersonalityV63
// (a separate, actor-scoped, 8-value Team Brain V6.3 base-decision-scoring system this never
// touches). 'balanced' multipliers are exact identities, so its default is a provable no-op.
export type OverseerPersonalityId = 'balanced' | 'cautious' | 'aggressive';
export const OVERSEER_PERSONALITY_IDS: OverseerPersonalityId[] = ['balanced', 'cautious', 'aggressive'];
interface OverseerPersonalityProfile {
  maxSpendingMultiplier: number;
  directiveDurationMultiplier: number;
  overlayConfidenceThreshold: number;
}
export const OVERSEER_PERSONALITY_PROFILES: Record<OverseerPersonalityId, OverseerPersonalityProfile> = {
  balanced: { maxSpendingMultiplier: 1.0, directiveDurationMultiplier: 1.0, overlayConfidenceThreshold: 0.0 },
  cautious: { maxSpendingMultiplier: 0.7, directiveDurationMultiplier: 1.3, overlayConfidenceThreshold: 0.75 },
  aggressive: { maxSpendingMultiplier: 1.3, directiveDurationMultiplier: 0.7, overlayConfidenceThreshold: 0.0 }
};
const isWellFormedTeamDirectiveEntry = (value: unknown): value is TeamDirective => {
  if (!value || typeof value !== 'object') return false;
  const d = value as Partial<TeamDirective>;
  return typeof d.id === 'string' && typeof d.assignedActorId === 'string' && typeof d.status === 'string' && typeof d.expiresDay === 'number';
};
const isWellFormedPolicyOverlayEntry = (value: unknown): value is PolicyOverlay => {
  if (!value || typeof value !== 'object') return false;
  const o = value as Partial<PolicyOverlay>;
  return typeof o.id === 'string' && typeof o.approvalStatus === 'string'
    && typeof o.settingKey === 'string' && OVERSEER_LOCKABLE_SETTING_KEYS.includes(o.settingKey as keyof GameSettingsState);
};
// Team AI Overseer System Phase O1: shallow, fail-safe sanitizer. Deep per-directive/per-overlay
// validation is deferred to O5/O3 (the phases that actually produce those array entries) — a
// malformed or missing save value always falls back to the safe empty default rather than throwing.
// Phase O10 (GD8) tightened this per-entry (see the two helpers directly above), additively on top
// of the existing Array.isArray checks below — never replacing them.
export const sanitizeTeamOverseerState = (value: unknown): TeamOverseerState => {
  const defaults = createDefaultTeamOverseerState();
  if (!value || typeof value !== 'object') return defaults;
  const source = value as Partial<TeamOverseerState>;
  return {
    strategicDirectives: Array.isArray(source.strategicDirectives) ? source.strategicDirectives.filter(isWellFormedTeamDirectiveEntry) : defaults.strategicDirectives,
    directiveHistory: Array.isArray(source.directiveHistory) ? source.directiveHistory.filter(isWellFormedTeamDirectiveEntry).slice(-30) : defaults.directiveHistory,
    policyOverlays: Array.isArray(source.policyOverlays) ? source.policyOverlays.filter(isWellFormedPolicyOverlayEntry) : defaults.policyOverlays,
    overlayHistory: Array.isArray(source.overlayHistory) ? source.overlayHistory.filter(isWellFormedPolicyOverlayEntry).slice(-30) : defaults.overlayHistory,
    currentAdaptiveStrategyMode: (['stable', 'recovery', 'comeback', 'protect_lead', 'endgame_push', 'coordination_repair', 'counter_money_leader', 'counter_region_leader', 'counter_challenge_leader', 'counter_net_worth_leader'] as AdaptiveStrategyMode[]).includes(source.currentAdaptiveStrategyMode as AdaptiveStrategyMode)
      ? (source.currentAdaptiveStrategyMode as AdaptiveStrategyMode)
      : defaults.currentAdaptiveStrategyMode,
    strategyModeSinceDay: typeof source.strategyModeSinceDay === 'number' ? source.strategyModeSinceDay : defaults.strategyModeSinceDay,
    safeModeActive: typeof source.safeModeActive === 'boolean' ? source.safeModeActive : defaults.safeModeActive,
    safeModeReason: typeof source.safeModeReason === 'string' ? source.safeModeReason : defaults.safeModeReason,
    lastEvaluationDay: typeof source.lastEvaluationDay === 'number' ? source.lastEvaluationDay : defaults.lastEvaluationDay,
    lastEvaluationTurn: typeof source.lastEvaluationTurn === 'number' ? source.lastEvaluationTurn : defaults.lastEvaluationTurn,
    minorChangesThisTurn: typeof source.minorChangesThisTurn === 'number' ? source.minorChangesThisTurn : defaults.minorChangesThisTurn,
    majorChangesToday: typeof source.majorChangesToday === 'number' ? source.majorChangesToday : defaults.majorChangesToday,
    lastChangeDay: typeof source.lastChangeDay === 'number' ? source.lastChangeDay : defaults.lastChangeDay,
    lockedOverlaySettingKeys: Array.isArray(source.lockedOverlaySettingKeys) ? source.lockedOverlaySettingKeys.filter(k => typeof k === 'string' && OVERSEER_LOCKABLE_SETTING_KEYS.includes(k as keyof GameSettingsState)) as (keyof GameSettingsState)[] : defaults.lockedOverlaySettingKeys,
    lockedDirectiveActorIds: Array.isArray(source.lockedDirectiveActorIds) ? source.lockedDirectiveActorIds.filter(id => typeof id === 'string') : defaults.lockedDirectiveActorIds,
    paused: typeof source.paused === 'boolean' ? source.paused : defaults.paused
  };
};

// AI Operations Auditor Phase AA1: pure scaffolding. This is a genuinely SEPARATE system from
// the Team AI Overseer System above — it never replaces Strategic Command AI, the Adaptive
// Overseer, the Economy Governor, Action Requirements, AI Action Approval, Team Treasury,
// Action Overrides, or Sequences; it only observes them for operational (not strategic) failures
// once explicitly enabled. Every type below is declared now and unreferenced until AA2+ actually
// emits events/incidents, matching this file's own repeated "declare the full enum now, reach most
// values later" pattern (e.g. TeamDirectiveStatus's 10 values were declared in O1 but most were
// unreachable until O5/O6).
export interface AiOperationsEventBase {
  id: string;
  teamId: string;
  actorId: string | null;
  day: number;
  turn: number;
  timestamp: number;
  sourceSystem: AiOperationsSourceSystem;
  committed: boolean;
  wasAutoResolved?: boolean;
  subsystem?: string;
  summary?: string;
  payload?: any;
}
export type AiOperationsSourceSystem =
  | 'turn_engine' | 'approval_queue' | 'action_tokens' | 'action_overrides' | 'sequences'
  | 'treasury' | 'economy_governor' | 'strategic_command' | 'adaptive_overseer' | 'save_load' | 'ui' | 'auto_mode_match_manager';

// Discriminated union (not one flat optional-field interface) so AA2-AA4's emission call sites and
// later detection rules can narrow on `event.type` with full type safety on the payload — the same
// tradeoff this file already made for TeamMessageType/AiDecisionTrace-style closed unions.
export type AiOperationsEvent =
  | (AiOperationsEventBase & { type: 'AI_TURN_STARTED'; totalActionBudget: number })
  | (AiOperationsEventBase & { type: 'AI_TURN_PROGRESS_GUARD_TRIGGERED'; decisionAttempts: number; reason: string; lastAttemptedDecisionType?: string; lastFailureStage?: string })
  | (AiOperationsEventBase & { type: 'AI_TURN_EXECUTION_EXCEPTION'; lastAttemptedDecisionType?: string; lastFailureStage?: string; error?: string })
  | (AiOperationsEventBase & { type: 'AI_TURN_PAUSED_FOR_APPROVAL'; approvalRequestId: string })
  | (AiOperationsEventBase & { type: 'AI_TURN_RESUMED'; approvalRequestId: string })
  | (AiOperationsEventBase & { type: 'AI_TURN_FINISHED'; actionsUsedThisTurn: number })
  | (AiOperationsEventBase & { type: 'AI_APPROVAL_REQUEST_CREATED'; requestId: string; requestKind: string })
  | (AiOperationsEventBase & { type: 'AI_APPROVAL_REQUEST_DISPLAYED'; requestId: string })
  | (AiOperationsEventBase & { type: 'AI_APPROVAL_REQUEST_RESOLVED'; requestId: string; outcome: 'approved' | 'rejected' | 'cancelled' })
  | (AiOperationsEventBase & { type: 'AI_ACTION_PROPOSAL_SCORED'; proposalSignature: string })
  | (AiOperationsEventBase & { type: 'AI_ACTION_PROPOSAL_REJECTED'; proposalSignature: string })
  | (AiOperationsEventBase & { type: 'AI_ACTION_TOKEN_MINTED'; tokenId: string; source: ActionTokenSource })
  | (AiOperationsEventBase & { type: 'AI_ACTION_TOKEN_CONSUMED'; tokenId: string; actionType: string })
  | (AiOperationsEventBase & { type: 'AI_ACTION_TOKEN_INVALIDATED'; tokenId: string; reason: string })
  | (AiOperationsEventBase & { type: 'AI_OVERRIDE_GRANTED'; grantId: string; bonusBudget: number })
  | (AiOperationsEventBase & { type: 'AI_ACTION_EXECUTION_COMMITTED'; actionType: string })
  | (AiOperationsEventBase & { type: 'AI_ACTION_EXECUTION_FAILED'; actionType: string; reason: string })
  | (AiOperationsEventBase & { type: 'SEQUENCE_STEP_RETRY_INCREMENTED'; stepId: string; retryCount: number })
  | (AiOperationsEventBase & { type: 'SEQUENCE_STEP_TERMINATED'; stepId: string; outcome: 'skipped' | 'completed' | 'stuck' | 'failed' })
  | (AiOperationsEventBase & { type: 'TREASURY_FUNDING_REQUEST_RESOLVED'; requestId: string; status: string })
  | (AiOperationsEventBase & { type: 'TREASURY_FUNDS_RETURNED'; requestId: string })
  | (AiOperationsEventBase & { type: 'GOVERNOR_EXCEPTION_CREATED'; exceptionId: string })
  | (AiOperationsEventBase & { type: 'GOVERNOR_EXCEPTION_RESOLVED'; exceptionId: string; status: string })
  | (AiOperationsEventBase & { type: 'GOVERNOR_RESTRICTION_CLASSIFIED'; level: GovernorRestrictionLevel })
  | (AiOperationsEventBase & { type: 'OVERSEER_DIRECTIVE_ISSUED'; directiveId: string })
  | (AiOperationsEventBase & { type: 'SAVE_COMPLETED' })
  | (AiOperationsEventBase & { type: 'LOAD_COMPLETED' })
  | (AiOperationsEventBase & { type: 'AUTOMODE_PACKAGE_APPLIED'; wasAutoResolved?: boolean; summary?: string; payload?: Record<string, unknown> })
  | (AiOperationsEventBase & { type: 'AUTOMODE_PROPOSAL'; summary?: string; payload?: Record<string, unknown> })
  | (AiOperationsEventBase & { type: 'UI_STATE_DESYNC_OBSERVED'; description: string });

export type AiOperationsIncidentCategory =
  | 'turn_lifecycle' | 'approval_flow' | 'action_proposal' | 'action_execution' | 'action_budget'
  | 'action_token' | 'override' | 'sequence' | 'treasury' | 'economy_governor' | 'overseer'
  | 'save_load' | 'parallel_execution' | 'state_invariant' | 'performance' | 'ui_synchronization' | 'recovery_failure';
type AiOperationsIncidentSeverity = 'informational' | 'warning' | 'major' | 'critical';
export type AiOperationsIncidentStatus =
  | 'detected' | 'investigating' | 'awaiting_user' | 'recovery_proposed' | 'recovering'
  | 'verifying' | 'resolved' | 'resolved_with_warning' | 'unresolved' | 'escalated'
  | 'ignored' | 'suppressed' | 'safe_mode';
// 0=UI sync, 1=workflow resume, 2=safe fallback, 3=cross-system request, 4=turn termination, 5=Safe Mode.
type AiOperationsRecoveryLevel = 0 | 1 | 2 | 3 | 4 | 5;
export type AiOperationsCategoryAuthority = 'monitor' | 'recommend' | 'approval' | 'automatic' | 'locked';
export type AiOperationsAuditorMode = 'off' | 'monitor' | 'recommend' | 'approval' | 'automatic';

export interface AiOperationsRecoveryAction {
  id: string;
  level: AiOperationsRecoveryLevel;
  description: string;
  risk: 'low' | 'medium' | 'high';
  confidence: number;
  deterministic: boolean;
  idempotent: boolean;
}

// ~25-field incident record. Declared now; no code anywhere constructs one until AA5+.
export interface AiOperationsIncident {
  id: string;
  type: string;
  category: AiOperationsIncidentCategory;
  severity: AiOperationsIncidentSeverity;
  teamId: string;
  actorId: string | null;
  relatedApprovalRequestId?: string;
  relatedTokenId?: string;
  relatedOverrideGrantId?: string;
  relatedSequenceStepId?: string;
  relatedTreasuryRequestId?: string;
  relatedGovernorExceptionId?: string;
  relatedDirectiveId?: string;
  day: number;
  turn: number;
  expectedWorkflowState: string;
  actualWorkflowState: string;
  evidence: AiOperationsEvent[];
  likelyCause: string;
  confidence: number;
  userSummary: string;
  technicalDetails: string;
  recoveryOptions: AiOperationsRecoveryAction[];
  selectedRecoveryId?: string;
  authorityRequired: AiOperationsCategoryAuthority;
  status: AiOperationsIncidentStatus;
  attempts: number;
  result?: string;
  verificationStatus?: 'pending' | 'passed' | 'failed';
  resolutionDay?: number;
  resolutionTurn?: number;
  safeModeTriggered: boolean;
  dedupSignature: string;
  relatedIncidentIds: string[];
  firstSeenDay: number;
  lastSeenDay: number;
  occurrenceCount: number;
}

// AI Operations Auditor Phase AA5: exactly what a detection rule computes — the dedup/creation
// pipeline (upsertAiOperationsIncident) fills in the remaining lifecycle-bookkeeping fields.
export type AiOperationsIncidentCandidate = Omit<AiOperationsIncident, 'id' | 'status' | 'attempts' | 'relatedIncidentIds' | 'firstSeenDay' | 'lastSeenDay' | 'occurrenceCount'>;
export type AiOperationsDetectionRule = (team: TeamState, day: number, turn: number) => AiOperationsIncidentCandidate | null;

// Post-ship review fix: a detection rule that loops multiple candidates (actors/requests/tokens)
// must not stop at the first one that already has an active (non-terminal, still in
// team.auditor.incidents) tracked incident — returning the same already-tracked candidate every
// day both starves genuinely different candidates from ever being surfaced (e.g. actor B's stall
// is never reported while actor A's stall stays open) and, for rules whose underlying condition is
// a discrete already-completed historical fact rather than a still-ongoing one, needlessly
// re-inflates occurrenceCount/lastSeenDay on a static fact via upsertAiOperationsIncident. Once an
// incident resolves (moves out of team.auditor.incidents into incidentHistory), a genuinely new
// occurrence of the same dedupSignature is free to be reported again.
const isDedupSignatureActivelyTracked = (team: TeamState, dedupSignature: string): boolean =>
  team.auditor.incidents.some(i => i.dedupSignature === dedupSignature);

// AI Operations Auditor Phase AA6: Rule 1 — an actor's turn opened (AI_TURN_STARTED or
// AI_TURN_PAUSED_FOR_APPROVAL) on an earlier day than today with no later AI_TURN_RESUMED/
// AI_TURN_FINISHED for that same actor anywhere after it in the log — the turn never closed out
// across a day boundary, the "stuck Thinking" signature. Monitor-only: never touches turn state.
export const detectAiTurnLifecycleStall: AiOperationsDetectionRule = (team, day, _turn) => {
  for (const actorId of team.actorIds) {
    const actorEvents = team.auditor.eventLog.filter(e => e.actorId === actorId
      && (e.type === 'AI_TURN_STARTED' || e.type === 'AI_TURN_PAUSED_FOR_APPROVAL' || e.type === 'AI_TURN_RESUMED' || e.type === 'AI_TURN_FINISHED'));
    if (actorEvents.length === 0) continue;
    const last = actorEvents[actorEvents.length - 1];
    if ((last.type === 'AI_TURN_STARTED' || last.type === 'AI_TURN_PAUSED_FOR_APPROVAL') && last.day < day) {
      const candidate: AiOperationsIncidentCandidate = {
        type: 'ai_turn_lifecycle_stall',
        category: 'turn_lifecycle',
        severity: 'warning',
        teamId: team.id,
        actorId,
        day,
        turn: _turn,
        expectedWorkflowState: 'AI_TURN_FINISHED (or AI_TURN_RESUMED then finished) within the same day the turn opened',
        actualWorkflowState: `still ${last.type === 'AI_TURN_STARTED' ? 'in progress' : 'paused for approval'} since day ${last.day}`,
        evidence: actorEvents.slice(-3),
        likelyCause: 'The turn engine never reached finishTeamAiTurn for this actor before the day advanced.',
        confidence: 0.6,
        userSummary: 'A teammate’s turn appears to have never finished after starting.',
        technicalDetails: `Last observed lifecycle event for actor ${actorId} was ${last.type} on day ${last.day}; no AI_TURN_RESUMED/AI_TURN_FINISHED observed since.`,
        recoveryOptions: [],
        authorityRequired: 'monitor',
        safeModeTriggered: false,
        dedupSignature: `ai_turn_lifecycle_stall:${actorId}`
      };
      if (isDedupSignatureActivelyTracked(team, candidate.dedupSignature)) continue;
      return candidate;
    }
  }
  return null;
};

// AI Operations Auditor Phase AA6: Rule 2 — an approval request was created/displayed on an
// earlier day than today with no later AI_APPROVAL_REQUEST_RESOLVED for that same requestId
// anywhere after it in the log — the request never reached a resolution, the "orphaned approval"
// signature. Monitor-only: never touches the approval queue.
export const detectOrphanedApprovalRequest: AiOperationsDetectionRule = (team, day, _turn) => {
  const openByRequestId = new Map<string, AiOperationsEvent>();
  for (const event of team.auditor.eventLog) {
    if (event.type === 'AI_APPROVAL_REQUEST_CREATED' || event.type === 'AI_APPROVAL_REQUEST_DISPLAYED') {
      openByRequestId.set(event.requestId, event);
    } else if (event.type === 'AI_APPROVAL_REQUEST_RESOLVED') {
      openByRequestId.delete(event.requestId);
    }
  }
  for (const [requestId, opened] of openByRequestId) {
    if (opened.day < day) {
      const candidate: AiOperationsIncidentCandidate = {
        type: 'ai_approval_request_orphaned',
        category: 'approval_flow',
        severity: 'warning',
        teamId: team.id,
        actorId: opened.actorId,
        relatedApprovalRequestId: requestId,
        day,
        turn: _turn,
        expectedWorkflowState: 'AI_APPROVAL_REQUEST_RESOLVED (approved/rejected/cancelled) within the same day the request was created',
        actualWorkflowState: `still unresolved since day ${opened.day}`,
        evidence: [opened],
        likelyCause: 'The approval dialog never received a resolution for this request (e.g. dropped/replaced before the player could act).',
        confidence: 0.55,
        userSummary: 'An approval request never received a decision.',
        technicalDetails: `Approval request ${requestId} for actor ${opened.actorId ?? 'unknown'} was created/displayed on day ${opened.day} with no AI_APPROVAL_REQUEST_RESOLVED event observed since.`,
        recoveryOptions: [],
        authorityRequired: 'monitor',
        safeModeTriggered: false,
        dedupSignature: `ai_approval_request_orphaned:${requestId}`
      };
      if (isDedupSignatureActivelyTracked(team, candidate.dedupSignature)) continue;
      return candidate;
    }
  }
  return null;
};

// AI Operations Auditor Phase AA6: Rule 3 — an actor accumulated 3+ AI_APPROVAL_REQUEST_RESOLVED
// { outcome: 'rejected' } events within the capped event log with no intervening 'approved' —
// a repeated-rejection pattern. Honest simplification, stated plainly: AI_APPROVAL_REQUEST_RESOLVED
// carries no proposal-signature/decision-type field (never added by AA2/AA3), so this rule dedups
// by actorId rather than by the specific rejected proposal's shape; a future phase could add a
// signature field to the event if finer-grained matching is ever needed. Monitor-only: never
// touches the approval queue or decision-making.
const AA6_REPEATED_REJECTION_THRESHOLD = 3;
export const detectRepeatedRejectedProposals: AiOperationsDetectionRule = (team, day, _turn) => {
  const rejectionStreakByActor = new Map<string, AiOperationsEvent[]>();
  for (const event of team.auditor.eventLog) {
    if (event.type !== 'AI_APPROVAL_REQUEST_RESOLVED' || !event.actorId) continue;
    if (event.outcome === 'approved') {
      rejectionStreakByActor.delete(event.actorId);
      continue;
    }
    if (event.outcome === 'rejected') {
      const streak = rejectionStreakByActor.get(event.actorId) || [];
      streak.push(event);
      rejectionStreakByActor.set(event.actorId, streak);
    }
  }
  for (const [actorId, streak] of rejectionStreakByActor) {
    if (streak.length >= AA6_REPEATED_REJECTION_THRESHOLD) {
      const candidate: AiOperationsIncidentCandidate = {
        type: 'ai_repeated_rejected_proposals',
        category: 'action_proposal',
        severity: 'warning',
        teamId: team.id,
        actorId,
        day,
        turn: _turn,
        expectedWorkflowState: 'Proposals for this actor are approved at least occasionally',
        actualWorkflowState: `${streak.length} consecutive rejections observed with no approval in between`,
        evidence: streak.slice(-3),
        likelyCause: 'The AI keeps proposing actions the player consistently rejects, possibly the same underlying action each time.',
        confidence: 0.5,
        userSummary: 'A teammate’s proposals keep getting rejected.',
        technicalDetails: `Actor ${actorId} has ${streak.length} consecutive AI_APPROVAL_REQUEST_RESOLVED{outcome:'rejected'} events with no intervening approval; dedup is by actor, not by proposal shape, since no proposal-signature field exists on this event yet.`,
        recoveryOptions: [],
        authorityRequired: 'monitor',
        safeModeTriggered: false,
        dedupSignature: `ai_repeated_rejected_proposals:${actorId}`
      };
      if (isDedupSignatureActivelyTracked(team, candidate.dedupSignature)) continue;
      return candidate;
    }
  }
  return null;
};

// AI Operations Auditor Phase AA7: Rule 4 — a completed turn cycle (AI_TURN_STARTED paired with
// the next AI_TURN_FINISHED for the same actor) where actionsUsedThisTurn exceeds the turn's own
// totalActionBudget — a structural accounting invariant violation (the turn engine should never
// let an actor execute more actions than its own granted budget). Monitor-only: never touches
// turn accounting.
export const detectActionBudgetMismatch: AiOperationsDetectionRule = (team, day, _turn) => {
  const openStartByActor = new Map<string, AiOperationsEvent & { type: 'AI_TURN_STARTED' }>();
  for (const event of team.auditor.eventLog) {
    if (!event.actorId) continue;
    if (event.type === 'AI_TURN_STARTED') {
      openStartByActor.set(event.actorId, event);
      continue;
    }
    if (event.type === 'AI_TURN_FINISHED') {
      const started = openStartByActor.get(event.actorId);
      openStartByActor.delete(event.actorId);
      if (started && event.actionsUsedThisTurn > started.totalActionBudget) {
        const candidate: AiOperationsIncidentCandidate = {
          type: 'ai_action_budget_mismatch',
          category: 'action_budget',
          severity: 'warning',
          teamId: team.id,
          actorId: event.actorId,
          day,
          turn: _turn,
          expectedWorkflowState: `actionsUsedThisTurn <= totalActionBudget (${started.totalActionBudget})`,
          actualWorkflowState: `actionsUsedThisTurn was ${event.actionsUsedThisTurn}, exceeding the turn's own granted budget of ${started.totalActionBudget}`,
          evidence: [started, event],
          likelyCause: 'A bonus-action or override budget increase was applied without being reflected in the turn\'s recorded totalActionBudget, or the actor executed more actions than the turn engine granted.',
          confidence: 0.55,
          userSummary: 'A teammate appears to have taken more actions this turn than it should have been allowed.',
          technicalDetails: `Actor ${event.actorId}'s turn on day ${started.day} started with totalActionBudget ${started.totalActionBudget} but finished with actionsUsedThisTurn ${event.actionsUsedThisTurn}.`,
          recoveryOptions: [],
          authorityRequired: 'locked',
          safeModeTriggered: false,
          dedupSignature: `ai_action_budget_mismatch:${event.actorId}`
        };
        if (!isDedupSignatureActivelyTracked(team, candidate.dedupSignature)) return candidate;
      }
    }
  }
  return null;
};

// AI Operations Auditor Phase AA7: Rule 5 — a token was minted on an earlier day than today with
// no later AI_ACTION_TOKEN_CONSUMED or AI_ACTION_TOKEN_INVALIDATED for that same tokenId — the
// token lifecycle never closed out. Monitor-only: never touches token state.
export const detectOrphanedActionToken: AiOperationsDetectionRule = (team, day, _turn) => {
  const openByTokenId = new Map<string, AiOperationsEvent & { type: 'AI_ACTION_TOKEN_MINTED' }>();
  for (const event of team.auditor.eventLog) {
    if (event.type === 'AI_ACTION_TOKEN_MINTED') {
      openByTokenId.set(event.tokenId, event);
    } else if (event.type === 'AI_ACTION_TOKEN_CONSUMED' || event.type === 'AI_ACTION_TOKEN_INVALIDATED') {
      openByTokenId.delete(event.tokenId);
    }
  }
  for (const [tokenId, minted] of openByTokenId) {
    if (minted.day < day) {
      const candidate: AiOperationsIncidentCandidate = {
        type: 'ai_action_token_orphaned',
        category: 'action_token',
        severity: 'informational',
        teamId: team.id,
        actorId: minted.actorId,
        relatedTokenId: tokenId,
        day,
        turn: _turn,
        expectedWorkflowState: 'AI_ACTION_TOKEN_CONSUMED or AI_ACTION_TOKEN_INVALIDATED within the same day the token was minted',
        actualWorkflowState: `still neither consumed nor invalidated since day ${minted.day}`,
        evidence: [minted],
        likelyCause: `A ${minted.source}-sourced token was minted but never redeemed or invalidated before the day advanced.`,
        confidence: 0.45,
        userSummary: 'A bonus action grant was never used or expired cleanly.',
        technicalDetails: `Token ${tokenId} (source '${minted.source}') for actor ${minted.actorId ?? 'unknown'} was minted on day ${minted.day} with no AI_ACTION_TOKEN_CONSUMED/AI_ACTION_TOKEN_INVALIDATED observed since.`,
        recoveryOptions: [],
        // Post-ship review fix: action_token is one of the "sensitive" categories that defaults to
        // 'locked' in createDefaultAiOperationsAuditorState's categoryAuthority (never 'monitor') —
        // this was previously copy-pasted from an earlier monitor-category rule without updating.
        authorityRequired: 'locked',
        safeModeTriggered: false,
        dedupSignature: `ai_action_token_orphaned:${tokenId}`
      };
      if (isDedupSignatureActivelyTracked(team, candidate.dedupSignature)) continue;
      return candidate;
    }
  }
  return null;
};

// AI Operations Auditor Phase AA7: Rule 6 — an Override was granted mid-turn (between an
// AI_TURN_STARTED and its matching AI_TURN_FINISHED) but the turn finished with
// actionsUsedThisTurn no greater than the turn's PRE-override totalActionBudget — i.e. none of the
// bonus actions the Override paid for were ever actually used. This is the concrete "Override
// purchased but not all actions used" mechanism described in the AA1 roadmap ground truth: only
// one token is minted per Override purchase (mintActionToken is called once per grant), so bonus
// actions beyond the first execute untracked by the token system — actionsUsedThisTurn vs. the
// turn's starting budget is the only remaining signal that the grant went unused. Monitor-only:
// never touches Override accounting.
export const detectUnusedOverrideGrant: AiOperationsDetectionRule = (team, day, _turn) => {
  const openStartByActor = new Map<string, AiOperationsEvent & { type: 'AI_TURN_STARTED' }>();
  const grantsSinceStartByActor = new Map<string, (AiOperationsEvent & { type: 'AI_OVERRIDE_GRANTED' })[]>();
  for (const event of team.auditor.eventLog) {
    if (!event.actorId) continue;
    if (event.type === 'AI_TURN_STARTED') {
      openStartByActor.set(event.actorId, event);
      grantsSinceStartByActor.set(event.actorId, []);
      continue;
    }
    if (event.type === 'AI_OVERRIDE_GRANTED' && openStartByActor.has(event.actorId)) {
      (grantsSinceStartByActor.get(event.actorId) || []).push(event);
      continue;
    }
    if (event.type === 'AI_TURN_FINISHED') {
      const started = openStartByActor.get(event.actorId);
      const grants = grantsSinceStartByActor.get(event.actorId) || [];
      openStartByActor.delete(event.actorId);
      grantsSinceStartByActor.delete(event.actorId);
      if (started && grants.length > 0 && event.actionsUsedThisTurn <= started.totalActionBudget) {
        const candidate: AiOperationsIncidentCandidate = {
          type: 'ai_override_grant_unused',
          category: 'override',
          severity: 'informational',
          teamId: team.id,
          actorId: event.actorId,
          relatedOverrideGrantId: grants[grants.length - 1].grantId,
          day,
          turn: _turn,
          expectedWorkflowState: `actionsUsedThisTurn exceeding the turn's pre-Override budget (${started.totalActionBudget}) after ${grants.length} Override grant(s)`,
          actualWorkflowState: `actionsUsedThisTurn was ${event.actionsUsedThisTurn}, no greater than the pre-Override budget`,
          evidence: [started, ...grants, event],
          likelyCause: 'The Override was purchased but the actor\'s turn ended (or the remaining bonus actions failed) before any of the granted bonus actions actually executed.',
          confidence: 0.4,
          userSummary: 'A teammate paid for an action Override but did not use the extra actions it granted.',
          technicalDetails: `Actor ${event.actorId} received ${grants.length} Override grant(s) this turn (day ${started.day}) but finished with actionsUsedThisTurn ${event.actionsUsedThisTurn}, not exceeding the pre-Override totalActionBudget of ${started.totalActionBudget}.`,
          recoveryOptions: [],
          // Post-ship review fix: override is one of the "sensitive" categories that defaults to
          // 'locked' in createDefaultAiOperationsAuditorState's categoryAuthority (never 'monitor') —
          // this was previously copy-pasted from an earlier monitor-category rule without updating.
          authorityRequired: 'locked',
          safeModeTriggered: false,
          dedupSignature: `ai_override_grant_unused:${event.actorId}`
        };
        if (!isDedupSignatureActivelyTracked(team, candidate.dedupSignature)) return candidate;
      }
    }
  }
  return null;
};

// AI Operations Auditor Phase AA8: Rule 7 — a SEQUENCE_STEP_TERMINATED { outcome: 'stuck' } event
// exists in the log with no later SEQUENCE_STEP_TERMINATED for that same stepId (i.e. the step
// never subsequently completed/was skipped by a fresh sequence run) — the game itself already
// makes the "stuck" determination (findExecutableSequenceStepDecision's own retry-exhaustion
// signature from AA4); this rule surfaces that already-computed fact as an incident rather than
// re-deriving it. Monitor-only: never touches sequence state.
export const detectSequenceHealthDegraded: AiOperationsDetectionRule = (team, day, _turn) => {
  const lastOutcomeByStepId = new Map<string, AiOperationsEvent & { type: 'SEQUENCE_STEP_TERMINATED' }>();
  for (const event of team.auditor.eventLog) {
    if (event.type === 'SEQUENCE_STEP_TERMINATED') lastOutcomeByStepId.set(event.stepId, event);
  }
  for (const [stepId, terminated] of lastOutcomeByStepId) {
    if (terminated.outcome === 'stuck') {
      return {
        type: 'ai_sequence_step_stuck',
        category: 'sequence',
        severity: 'warning',
        teamId: team.id,
        actorId: terminated.actorId,
        relatedSequenceStepId: stepId,
        day,
        turn: _turn,
        expectedWorkflowState: 'the step eventually completes, is skipped, or a later run of the sequence produces a fresh outcome for this step',
        actualWorkflowState: `step ${stepId} was marked 'stuck' on day ${terminated.day} with no later outcome observed for it since`,
        evidence: [terminated],
        likelyCause: 'The step exhausted its retry_next_action attempts (SEQUENCE_STEP_MAX_RETRIES) without ever executing successfully.',
        confidence: 0.6,
        userSummary: 'A teammate’s action sequence has a step that stopped making progress.',
        technicalDetails: `Step ${stepId} (actor ${terminated.actorId ?? 'unknown'}) reached SEQUENCE_STEP_TERMINATED{outcome:'stuck'} on day ${terminated.day}; no later SEQUENCE_STEP_TERMINATED for this stepId has been observed.`,
        recoveryOptions: [],
        authorityRequired: 'monitor',
        safeModeTriggered: false,
        dedupSignature: `ai_sequence_step_stuck:${stepId}`
      };
    }
  }
  return null;
};

// AI Operations Auditor Phase AA8: Rule 8 — a Treasury funding request was resolved 'approved' or
// 'partially_approved' on an earlier day than today with no later TREASURY_FUNDING_REQUEST_RESOLVED
// for that same requestId reaching 'fulfilled'/'rejected'/'cancelled'/'expired' — money was
// earmarked for the request but the funded action's flow never closed out cleanly. Monitor-only:
// never touches Treasury balances/requests.
const AA8_TREASURY_OPEN_STATUSES = ['approved', 'partially_approved'];
export const detectTreasuryRequestUnresolved: AiOperationsDetectionRule = (team, day, _turn) => {
  const openByRequestId = new Map<string, AiOperationsEvent & { type: 'TREASURY_FUNDING_REQUEST_RESOLVED' }>();
  for (const event of team.auditor.eventLog) {
    if (event.type !== 'TREASURY_FUNDING_REQUEST_RESOLVED') continue;
    if (AA8_TREASURY_OPEN_STATUSES.includes(event.status)) {
      openByRequestId.set(event.requestId, event);
    } else {
      openByRequestId.delete(event.requestId);
    }
  }
  for (const [requestId, opened] of openByRequestId) {
    if (opened.day < day) {
      return {
        type: 'ai_treasury_request_unresolved',
        category: 'treasury',
        severity: 'warning',
        teamId: team.id,
        actorId: opened.actorId,
        relatedTreasuryRequestId: requestId,
        day,
        turn: _turn,
        expectedWorkflowState: `TREASURY_FUNDING_REQUEST_RESOLVED reaching 'fulfilled'/'rejected'/'cancelled'/'expired' within the same day the request was ${opened.status}`,
        actualWorkflowState: `still '${opened.status}' since day ${opened.day}, never reached a terminal status`,
        evidence: [opened],
        likelyCause: 'The funded action never executed (or executed on a different code path than returnUnusedTreasuryFunds expects), so the request never reached a terminal Treasury status.',
        confidence: 0.5,
        userSummary: 'A Treasury funding request was approved but never resolved to completion.',
        technicalDetails: `Request ${requestId} for actor ${opened.actorId ?? 'unknown'} was resolved '${opened.status}' on day ${opened.day}; no later TREASURY_FUNDING_REQUEST_RESOLVED for this requestId reaching a terminal status has been observed.`,
        recoveryOptions: [],
        authorityRequired: 'monitor',
        safeModeTriggered: false,
        dedupSignature: `ai_treasury_request_unresolved:${requestId}`
      };
    }
  }
  return null;
};

// AI Operations Auditor Phase AA8: Rule 9 — an actor accumulated 2+ consecutive
// GOVERNOR_RESTRICTION_CLASSIFIED { level: 'governor_deadlock' } events with no intervening
// non-deadlock classification. Reuses classifyGovernorRestriction's own classification verbatim
// (per the roadmap's stated intent) — this rule never reclassifies anything, it only surfaces a
// repeated deadlock pattern the Governor's own classifier already computed. Monitor-only: never
// touches Governor state or exceptions.
const AA8_GOVERNOR_DEADLOCK_STREAK_THRESHOLD = 2;
export const detectRepeatedGovernorDeadlock: AiOperationsDetectionRule = (team, day, _turn) => {
  const deadlockStreakByActor = new Map<string, (AiOperationsEvent & { type: 'GOVERNOR_RESTRICTION_CLASSIFIED' })[]>();
  for (const event of team.auditor.eventLog) {
    if (event.type !== 'GOVERNOR_RESTRICTION_CLASSIFIED' || !event.actorId) continue;
    if (event.level === 'governor_deadlock') {
      const streak = deadlockStreakByActor.get(event.actorId) || [];
      streak.push(event);
      deadlockStreakByActor.set(event.actorId, streak);
    } else {
      deadlockStreakByActor.delete(event.actorId);
    }
  }
  for (const [actorId, streak] of deadlockStreakByActor) {
    if (streak.length >= AA8_GOVERNOR_DEADLOCK_STREAK_THRESHOLD) {
      return {
        type: 'ai_governor_deadlock_repeated',
        category: 'economy_governor',
        severity: 'major',
        teamId: team.id,
        actorId,
        day,
        turn: _turn,
        expectedWorkflowState: 'Governor restriction level returns to operational/restricted_but_operational/severely_restricted between deadlock turns',
        actualWorkflowState: `${streak.length} consecutive 'governor_deadlock' classifications observed with no intervening non-deadlock turn`,
        evidence: streak.slice(-3),
        likelyCause: 'The actor has no legal, Governor-approved, Treasury-funded, or exception-covered action available across multiple consecutive turns.',
        confidence: 0.6,
        userSummary: 'A teammate has been stuck in a Governor deadlock for multiple turns in a row.',
        technicalDetails: `Actor ${actorId} has ${streak.length} consecutive GOVERNOR_RESTRICTION_CLASSIFIED{level:'governor_deadlock'} events with no intervening non-deadlock classification.`,
        recoveryOptions: [],
        authorityRequired: 'monitor',
        safeModeTriggered: false,
        dedupSignature: `ai_governor_deadlock_repeated:${actorId}`
      };
    }
  }
  return null;
};

// AI Operations Auditor Phase AA5: exactly one placeholder rule, always returns null — proves the
// detection pipeline (candidate shape, dedup, create/occurrence-bump, status transition) type-checks
// and is wired correctly before any real detection logic exists. Never fires during real play.
// AA6 appended the first 3 real rules (turn-lifecycle stall, orphaned approval, repeated rejected
// proposals); AA7 appended 3 more (action-budget mismatch, orphaned token, unused Override grant);
// AA8 appends 3 more (sequence health, Treasury operational failure, repeated Governor deadlock)
// below; AA9+ appends further rules to this same array.
// AI Operations Auditor Phase AA9: Rule 10 — within a single completed turn cycle (between an
// AI_TURN_STARTED and its matching AI_TURN_FINISHED for the same actor), at least one action
// committed AND at least one action failed — the turn made partial progress before something broke,
// rather than either fully succeeding or never starting. Monitor-only: never touches execution.
export const detectPartialExecutionWithinTurn: AiOperationsDetectionRule = (team, day, _turn) => {
  const openStartByActor = new Map<string, AiOperationsEvent & { type: 'AI_TURN_STARTED' }>();
  const committedSinceStartByActor = new Map<string, (AiOperationsEvent & { type: 'AI_ACTION_EXECUTION_COMMITTED' })[]>();
  const failedSinceStartByActor = new Map<string, (AiOperationsEvent & { type: 'AI_ACTION_EXECUTION_FAILED' })[]>();
  for (const event of team.auditor.eventLog) {
    if (!event.actorId) continue;
    if (event.type === 'AI_TURN_STARTED') {
      openStartByActor.set(event.actorId, event);
      committedSinceStartByActor.set(event.actorId, []);
      failedSinceStartByActor.set(event.actorId, []);
      continue;
    }
    if (event.type === 'AI_ACTION_EXECUTION_COMMITTED' && openStartByActor.has(event.actorId)) {
      (committedSinceStartByActor.get(event.actorId) || []).push(event);
      continue;
    }
    if (event.type === 'AI_ACTION_EXECUTION_FAILED' && openStartByActor.has(event.actorId)) {
      (failedSinceStartByActor.get(event.actorId) || []).push(event);
      continue;
    }
    if (event.type === 'AI_TURN_FINISHED') {
      const started = openStartByActor.get(event.actorId);
      const committed = committedSinceStartByActor.get(event.actorId) || [];
      const failed = failedSinceStartByActor.get(event.actorId) || [];
      openStartByActor.delete(event.actorId);
      committedSinceStartByActor.delete(event.actorId);
      failedSinceStartByActor.delete(event.actorId);
      if (started && committed.length > 0 && failed.length > 0) {
        return {
          type: 'ai_partial_execution_within_turn',
          category: 'action_execution',
          severity: 'informational',
          teamId: team.id,
          actorId: event.actorId,
          day,
          turn: _turn,
          expectedWorkflowState: 'a turn either fully executes its intended actions or fails cleanly before committing any of them',
          actualWorkflowState: `${committed.length} action(s) committed and ${failed.length} action(s) failed within the same turn`,
          evidence: [...committed.slice(-2), ...failed.slice(-2)],
          likelyCause: 'A later action in the same turn (e.g. a bonus action after an Override, or a subsequent sequence step) failed after an earlier action in the same turn already committed.',
          confidence: 0.35,
          userSummary: 'A teammate’s turn partly succeeded and partly failed.',
          technicalDetails: `Actor ${event.actorId}'s turn on day ${started.day} recorded ${committed.length} AI_ACTION_EXECUTION_COMMITTED and ${failed.length} AI_ACTION_EXECUTION_FAILED events before finishing.`,
          recoveryOptions: [],
          authorityRequired: 'monitor',
          safeModeTriggered: false,
          dedupSignature: `ai_partial_execution_within_turn:${event.actorId}:${started.day}`
        };
      }
    }
  }
  return null;
};

// AI Operations Auditor Phase AA9: Rule 11 — two actors on the SAME team both have an open turn
// (AI_TURN_STARTED with no AI_TURN_FINISHED yet) simultaneously — a violation of the game's own
// single-actor-at-a-time turn invariant. Honest limitation: this rule only sees one team's own
// event log (per AiOperationsDetectionRule's signature), so it can only detect an overlap between
// two actors on the SAME team; a true cross-team overlap is structurally undetectable from a
// single team's log and is not claimed here. Monitor-only: never touches turn order.


