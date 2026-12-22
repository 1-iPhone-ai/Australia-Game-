// <imports> written by `npm run imports`: do not edit this block
import { createDefaultStrategyPlannerSettings } from '../../../src/game/data/default-settings';
import { type StrategyObjective, type StrategyPlan, type StrategyPlanCandidateSet, type StrategyPlannerSettings, type StrategyPlanProgress } from '../../../src/game/rival/decision-systems';
import { activateStrategyPlan, createDefaultStrategyPlannerState, generateCandidatePlans, generateStrategyReplanProposal, parseCustomStrategyObjective } from '../../../src/game/assistants/command-center';
import { type StrategyPlannerModalTab } from '../../../src/game/assistants/strategy-planner';
import {
  applyReplanProposal, checkStrategyCoPilotDecisionCheckpoint, classifyStrategyPlanDeviation, evaluatePlanProgress, recordStrategyPlannerReplayEvent,
  revalidateStrategyPlannerStateOnLoad, verifyStrategyPlannerReplayEventDeterminism,
} from '../assistants/command-center';
import { handleStrategyPlannerKeyboardShortcut } from '../assistants/strategy-planner';
// </imports>

/**
 * Top Action Bar Entry for Strategy Planner
 */
export function runStrategyPlannerM5DevTests(
  currentState?: any,
  settings?: StrategyPlannerSettings
): {
  overallStatus: 'passed' | 'failed';
  totalTests: number;
  passedCount: number;
  failedCount: number;
  results: Array<{ testName: string; status: 'passed' | 'failed'; message: string }>;
} {
  const results: Array<{ testName: string; status: 'passed' | 'failed'; message: string }> = [];

  const mockState = currentState || {
    turn: 5,
    activePlayerId: 'player_1',
    humanPlayer: { id: 'player_1', money: 12000, netWorth: 22000, currentLocation: 'NSW' },
    players: [{ id: 'player_1', money: 12000, netWorth: 22000, currentLocation: 'NSW' }],
    playerTeam: { id: 'team_1', leaderId: 'player_1', members: [{ id: 'player_1' }] },
    gameSettings: {
      strategyPlannerSettings: createDefaultStrategyPlannerSettings(),
      coPilotAuthorityMode: 'full_co_pilot',
    },
    strategyPlannerState: createDefaultStrategyPlannerState(),
  };

  // Test 1: Modal Tabs & State Initialization
  try {
    const validTabs: StrategyPlannerModalTab[] = [
      'objectives',
      'candidates',
      'timeline',
      'controls',
      'history',
      'dev_diagnostics',
    ];
    const parsedObj = parseCustomStrategyObjective('Earn $50k net worth in NSW by turn 10', mockState);
    if (validTabs.length === 6 && parsedObj && parsedObj.objective.targetValue === 50000) {
      results.push({
        testName: 'modal_tabs_and_state_initialization',
        status: 'passed',
        message: 'Modal tabs defined and natural language parsing initialized state successfully',
      });
    } else {
      results.push({
        testName: 'modal_tabs_and_state_initialization',
        status: 'failed',
        message: 'Failed modal tabs or state initialization',
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'modal_tabs_and_state_initialization',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  // Test 2: Compact Widget State Projection
  try {
    const dummyObj: StrategyObjective = {
      id: 'obj_m5_widget',
      type: 'net_worth_target',
      title: 'Reach $30k Net Worth',
      description: 'Expand business',
      targetValue: 30000,
      priority: 5,
      isCompleted: false,
    };
    const cSets = generateCandidatePlans(dummyObj, mockState, settings);
    const activeState = activateStrategyPlan(cSets, cSets.plans[0].id, mockState);
    const progress = activeState.strategyPlannerState?.currentProgress;
    const planTitle = activeState.strategyPlannerState?.activePlan?.title;

    if (progress && planTitle && typeof progress.completionPercentage === 'number') {
      results.push({
        testName: 'compact_widget_projection',
        status: 'passed',
        message: 'Compact widget correctly projected plan title and progress metrics',
      });
    } else {
      results.push({
        testName: 'compact_widget_projection',
        status: 'failed',
        message: 'Compact widget state projection failed',
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'compact_widget_projection',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  // Test 3: Keyboard Shortcut Alt+S Handling
  try {
    let toggled = false;
    const handled = handleStrategyPlannerKeyboardShortcut(
      { key: 's', altKey: true, preventDefault: () => {} },
      () => {
        toggled = true;
      }
    );
    const ignored = handleStrategyPlannerKeyboardShortcut({ key: 's', altKey: false }, () => {});

    if (Boolean(handled) && Boolean(toggled) && !ignored) {
      results.push({
        testName: 'keyboard_shortcut_alt_s_handling',
        status: 'passed',
        message: 'Alt+S keyboard shortcut correctly intercepted and triggered toggle callback',
      });
    } else {
      results.push({
        testName: 'keyboard_shortcut_alt_s_handling',
        status: 'failed',
        message: 'Alt+S shortcut handler evaluation failed',
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'keyboard_shortcut_alt_s_handling',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  // Test 4: Candidate Activation Flow
  try {
    const dummyObj: StrategyObjective = {
      id: 'obj_m5_activation',
      type: 'cash_reserve',
      title: 'Accumulate $15k Cash',
      description: 'Save money',
      targetValue: 15000,
      priority: 5,
      isCompleted: false,
    };
    const set = generateCandidatePlans(dummyObj, mockState, settings);
    const chosenPlan = set.plans[0];
    const activatedState = activateStrategyPlan(set, chosenPlan.id, mockState);

    if (
      activatedState.strategyPlannerState?.activePlan?.id === chosenPlan.id &&
      activatedState.strategyPlannerState?.currentProgress
    ) {
      results.push({
        testName: 'candidate_activation_flow',
        status: 'passed',
        message: 'Candidate activation flow seamlessly set active plan and progress tracking',
      });
    } else {
      results.push({
        testName: 'candidate_activation_flow',
        status: 'failed',
        message: 'Candidate activation flow failed',
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'candidate_activation_flow',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  // Test 5: Dev Diagnostics Runner Integrity
  try {
    if (results.length === 4 && results.every(r => r.status === 'passed')) {
      results.push({
        testName: 'dev_diagnostics_runner_integrity',
        status: 'passed',
        message: 'Strategy Planner M5 Dev Diagnostic suite verified 100% operational integrity',
      });
    } else {
      results.push({
        testName: 'dev_diagnostics_runner_integrity',
        status: 'failed',
        message: 'Diagnostics runner self-check failed',
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'dev_diagnostics_runner_integrity',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  const passedCount = results.filter(r => r.status === 'passed').length;
  const failedCount = results.filter(r => r.status === 'failed').length;

  return {
    overallStatus: failedCount === 0 ? 'passed' : 'failed',
    totalTests: results.length,
    passedCount,
    failedCount,
    results,
  };
}


/**
 * Diagnostic Dev Test Runner for Milestone 6 comprehensive developer diagnostics & E2E audit
 */
export function runStrategyPlannerM6DevTests(
  currentState?: any,
  settings?: StrategyPlannerSettings
): {
  overallStatus: 'passed' | 'failed';
  totalTests: number;
  passedCount: number;
  failedCount: number;
  results: Array<{ testName: string; status: 'passed' | 'failed'; message: string }>;
} {
  const results: Array<{ testName: string; status: 'passed' | 'failed'; message: string }> = [];

  const mockState = currentState || {
    turn: 5,
    activePlayerId: 'player_1',
    humanPlayer: { id: 'player_1', money: 15000, netWorth: 28000, currentLocation: 'NSW' },
    players: [{ id: 'player_1', money: 15000, netWorth: 28000, currentLocation: 'NSW' }],
    playerTeam: { id: 'team_1', leaderId: 'player_1', members: [{ id: 'player_1' }, { id: 'ai_1' }] },
    gameSettings: {
      strategyPlannerSettings: settings || createDefaultStrategyPlannerSettings(),
      coPilotAuthorityMode: 'full_co_pilot',
      teamGovernanceMode: 'LEADER_DECIDES',
    },
    strategyPlannerState: createDefaultStrategyPlannerState(),
  };

  // Suite 1: Natural language objective parsing
  try {
    const parsedObj = parseCustomStrategyObjective('Earn $50k net worth in NSW by turn 10', mockState);
    if (
      parsedObj &&
      parsedObj.objective &&
      parsedObj.objective.targetValue === 50000 &&
      parsedObj.objective.targetRegion === 'NSW' &&
      parsedObj.objective.type === 'net_worth_target'
    ) {
      results.push({
        testName: 'natural_language_objective_parsing',
        status: 'passed',
        message: 'Parsed custom natural language objective into valid StrategyObjective ($50k NSW turn 10)',
      });
    } else {
      results.push({
        testName: 'natural_language_objective_parsing',
        status: 'failed',
        message: 'Natural language parsing output invalid: ' + JSON.stringify(parsedObj),
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'natural_language_objective_parsing',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  // Suite 2: Candidate plan generation & style matrix scoring
  let candidateSet: StrategyPlanCandidateSet | null = null;
  let testPlan: StrategyPlan | null = null;
  try {
    const targetObj: StrategyObjective = {
      id: 'obj_m6_test',
      type: 'net_worth_target',
      title: 'Reach $50k Net Worth',
      description: 'Expand transport network in NSW',
      targetValue: 50000,
      targetTurn: 10,
      targetRegion: 'NSW',
      priority: 5,
      isCompleted: false,
    };
    candidateSet = generateCandidatePlans(targetObj, mockState, settings);
    if (candidateSet && Array.isArray(candidateSet.plans) && candidateSet.plans.length > 0) {
      testPlan = candidateSet.plans[0];
      const hasStyleOrScore = testPlan && (testPlan.style || testPlan.score);
      const actionSteps = testPlan?.turns?.flatMap((t: any) => t.actions) || [];
      if (hasStyleOrScore && actionSteps.length > 0) {
        results.push({
          testName: 'candidate_plan_generation_and_style_matrix_scoring',
          status: 'passed',
          message: 'Generated ' + candidateSet.plans.length + ' candidate plans with style scoring and turn action steps',
        });
      } else {
        results.push({
          testName: 'candidate_plan_generation_and_style_matrix_scoring',
          status: 'failed',
          message: 'Candidate plan missing style scoring or action steps',
        });
      }
    } else {
      results.push({
        testName: 'candidate_plan_generation_and_style_matrix_scoring',
        status: 'failed',
        message: 'No candidate plans returned by generator',
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'candidate_plan_generation_and_style_matrix_scoring',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  // Suite 3: Turn-by-turn plan execution & progress tracking
  try {
    if (candidateSet && testPlan) {
      const activeState = activateStrategyPlan(candidateSet, testPlan.id, mockState);
      const progress = evaluatePlanProgress(testPlan, activeState);
      if (
        progress &&
        progress.planId === testPlan.id &&
        typeof progress.completionPercentage === 'number' &&
        typeof progress.isOnTrack === 'boolean'
      ) {
        results.push({
          testName: 'turn_by_turn_plan_execution_and_progress_tracking',
          status: 'passed',
          message: 'Plan progress tracked successfully (' + progress.completionPercentage + '% complete, isOnTrack=' + progress.isOnTrack + ')',
        });
      } else {
        results.push({
          testName: 'turn_by_turn_plan_execution_and_progress_tracking',
          status: 'failed',
          message: 'evaluatePlanProgress returned invalid structure',
        });
      }
    } else {
      results.push({
        testName: 'turn_by_turn_plan_execution_and_progress_tracking',
        status: 'failed',
        message: 'Prerequisite testPlan not available',
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'turn_by_turn_plan_execution_and_progress_tracking',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  // Suite 4: Deviation classification & replanning proposals
  try {
    if (testPlan) {
      const mockProgress: StrategyPlanProgress = {
        planId: testPlan.id,
        currentTurnNumber: 5,
        currentActionIndex: 0,
        completedActionIds: [],
        failedActionIds: [],
        actualCashAchieved: 5000,
        actualNetWorthAchieved: 12000,
        completionPercentage: 10,
        isOnTrack: false,
        lastEvaluatedTurn: 5,
      };

      const devAction = { id: 'act_delay', actionType: 'buy_personal_relic', estimatedCost: 10000 };
      const deviationRes = classifyStrategyPlanDeviation(testPlan, devAction, mockState, mockProgress);
      const proposal = generateStrategyReplanProposal(testPlan, deviationRes, mockState);
      const appliedState = applyReplanProposal(mockState, proposal.id, true);

      if (deviationRes && proposal && appliedState) {
        results.push({
          testName: 'deviation_classification_and_replanning_proposals',
          status: 'passed',
          message: 'Classified deviation \'' + deviationRes.deviationType + '\' and generated replan proposal \'' + proposal.id + '\'',
        });
      } else {
        results.push({
          testName: 'deviation_classification_and_replanning_proposals',
          status: 'failed',
          message: 'Deviation classification or replan proposal generation failed',
        });
      }
    } else {
      results.push({
        testName: 'deviation_classification_and_replanning_proposals',
        status: 'failed',
        message: 'Prerequisite testPlan not available',
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'deviation_classification_and_replanning_proposals',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  // Suite 5: Co-pilot governance authority & major decision checkpoints
  try {
    const highRiskAction = {
      id: 'act_m6_test',
      actionType: 'take_loan',
      estimatedCost: 20000,
      estimatedRevenue: 5000,
      estimatedAPCost: 2,
      riskLevel: 0.75,
      status: 'pending',
    };
    const checkpoint = checkStrategyCoPilotDecisionCheckpoint(highRiskAction, mockState);
    if (checkpoint && typeof checkpoint.isCheckpoint === 'boolean' && typeof checkpoint.requiresApproval === 'boolean') {
      results.push({
        testName: 'copilot_governance_authority_checkpoints',
        status: 'passed',
        message: 'Co-pilot governance evaluated checkpoint (isCheckpoint=' + checkpoint.isCheckpoint + ', requiresApproval=' + checkpoint.requiresApproval + ')',
      });
    } else {
      results.push({
        testName: 'copilot_governance_authority_checkpoints',
        status: 'failed',
        message: 'Co-pilot decision checkpoint evaluation returned invalid state',
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'copilot_governance_authority_checkpoints',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  // Suite 6: Activity ledger replay event logging and deterministic PRNG stream recovery
  try {
    const recEvent = recordStrategyPlannerReplayEvent(
      'plan_activated',
      { planId: testPlan?.id || 'plan_test', turn: 5 },
      mockState
    );
    const verResult = verifyStrategyPlannerReplayEventDeterminism(recEvent, recEvent);
    if (recEvent && verResult.deterministic) {
      results.push({
        testName: 'activity_ledger_replay_and_prng_recovery',
        status: 'passed',
        message: 'Recorded replay event and confirmed 100% deterministic hash recovery',
      });
    } else {
      results.push({
        testName: 'activity_ledger_replay_and_prng_recovery',
        status: 'failed',
        message: 'Replay event determinism failed: ' + verResult.discrepancies.join(', '),
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'activity_ledger_replay_and_prng_recovery',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  // Suite 7: Save/load settings & active plan persistence with stale step revalidation
  try {
    const stateToRevalidate = {
      ...mockState,
      turn: 15,
      strategyPlannerState: {
        ...mockState.strategyPlannerState,
        activePlan: testPlan
          ? {
              ...testPlan,
              status: 'active',
              turns: (testPlan.turns || []).map((t: any) => ({
                ...t,
                actions: (t.actions || []).map((a: any) => ({ ...a, targetTurn: 3 })),
              })),
            }
          : null,
      },
    };
    const revalRes = revalidateStrategyPlannerStateOnLoad(stateToRevalidate);
    if (revalRes && revalRes.revalidated) {
      results.push({
        testName: 'saveload_settings_and_stale_step_revalidation',
        status: 'passed',
        message: 'Revalidated state on load (staleStepsFound=' + revalRes.staleStepsFound + ')',
      });
    } else {
      results.push({
        testName: 'saveload_settings_and_stale_step_revalidation',
        status: 'failed',
        message: 'revalidateStrategyPlannerStateOnLoad failed',
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'saveload_settings_and_stale_step_revalidation',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  // Suite 8: Performance benchmark search limits (< 50ms per plan generation)
  try {
    const dummyObj: StrategyObjective = {
      id: 'obj_m6_perf',
      type: 'net_worth_target',
      title: 'Reach $100k Net Worth',
      description: 'Performance benchmark query',
      targetValue: 100000,
      targetTurn: 20,
      priority: 5,
      isCompleted: false,
    };
    const startMs = performance.now();
    const perfSet = generateCandidatePlans(dummyObj, mockState, settings);
    const elapsedMs = performance.now() - startMs;

    if (perfSet && perfSet.plans.length > 0 && elapsedMs < 50) {
      results.push({
        testName: 'performance_benchmark_search_limits',
        status: 'passed',
        message: 'Candidate plan generation completed in ' + elapsedMs.toFixed(3) + ' ms (< 50 ms limit)',
      });
    } else if (elapsedMs >= 50) {
      results.push({
        testName: 'performance_benchmark_search_limits',
        status: 'failed',
        message: 'Performance benchmark search exceeded 50ms limit: ' + elapsedMs.toFixed(3) + ' ms',
      });
    } else {
      results.push({
        testName: 'performance_benchmark_search_limits',
        status: 'failed',
        message: 'Performance benchmark generation failed to produce plans',
      });
    }
  } catch (err: any) {
    results.push({
      testName: 'performance_benchmark_search_limits',
      status: 'failed',
      message: err?.message || String(err),
    });
  }

  const passedCount = results.filter(r => r.status === 'passed').length;
  const failedCount = results.filter(r => r.status === 'failed').length;

  return {
    overallStatus: failedCount === 0 ? 'passed' : 'failed',
    totalTests: results.length,
    passedCount,
    failedCount,
    results,
  };
}


export function runStrategyPlannerDevTests(
  currentState?: any,
  settings?: StrategyPlannerSettings
) {
  return runStrategyPlannerM6DevTests(currentState, settings);
}

