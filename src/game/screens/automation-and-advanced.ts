// <imports> written by `npm run imports`: do not edit this block
import { createDefaultAutoModeGlobalSettings, createDefaultCoPilotSettings, createDefaultGuardianAiSettings } from '../data/default-settings';
import { SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../core/helpers';
import { type GameSettingsState, type GuardianAiProtectionLevel, type GuardianAiResponseMode, type GuardianAiSettings } from '../saves/save-load-replay';
import { type CoPilotAuthorityMode, type CoPilotSettings, type GuardianDetectedRisk, type GuardianEvaluationContext, mapTechnicalSettingsToConceptualMode } from '../rival/decision-systems';
import { extractActorCondition, extractActorDebt, extractActorEquipment, extractActorInventory, extractActorState, extractActorSupplies } from '../rival/governance';
import { type SmartSettingsPlan, type SmartSettingsProfile, type SmartSettingsTransaction } from '../assistants/strategy-planner';
import { type AutoModeGlobalSettings, type AutoModePermission } from '../assistants/team-oversight';
import { v111GuardianKnowsOnlyFacts } from '../data/foundations-v111';
// </imports>
// ============================================================================
// SECTION 11: AUTOMATION AND ADVANCED GAME SYSTEMS
// ============================================================================

/**
 * Live Match Safety Check (Req 19).
 * Checks if modifying settingKey during an active match is safe according to SMART_CONTROLLABLE_SETTINGS_REGISTRY.
 */
export function checkLiveMatchSafety(
  settingKey: string,
  newValue: any,
  isLiveMatch: boolean
): { isSafe: boolean; reason: string } {
  if (!isLiveMatch) {
    return {
      isSafe: true,
      reason: `Setting '${settingKey}' modification is safe because match is not currently live.`
    };
  }

  const regEntry = SMART_CONTROLLABLE_SETTINGS_REGISTRY.find(s => s.key === settingKey);
  if (regEntry && regEntry.isLiveSafe === false) {
    return {
      isSafe: false,
      reason: `Setting '${settingKey}' is marked unsafe for live match modifications and must be deferred.`
    };
  }

  return {
    isSafe: true,
    reason: `Setting '${settingKey}' is safe for live match modifications.`
  };
}

let smartSettingsTransactionIdCounter = 0;

/**
 * Transactional Apply Engine (Req 14 & 19).
 * Applies a SmartSettingsPlan transactionally to GameSettingsState.
 * Saves exact priorValues for 100% reversible undo.
 * Defers live-unsafe changes when isLiveMatch is true.
 */
export function applySmartSettingsPlan(
  planOrSettings: any,
  settingsOrPlan: any,
  isLiveMatchOrUpdateFn?: boolean | ((s: GameSettingsState) => void),
  undoStackArg?: SmartSettingsTransaction[]
): { updatedSettings: GameSettingsState; transaction: SmartSettingsTransaction; undoStack: SmartSettingsTransaction[] } {
  let plan: SmartSettingsPlan;
  let currentSettings: GameSettingsState;

  if (planOrSettings && planOrSettings.planId) {
    plan = planOrSettings;
    currentSettings = settingsOrPlan;
  } else if (settingsOrPlan && settingsOrPlan.planId) {
    plan = settingsOrPlan;
    currentSettings = planOrSettings;
  } else {
    plan = planOrSettings || {};
    currentSettings = settingsOrPlan || {};
  }
  let isLiveMatch = false;
  let updateFn: ((s: GameSettingsState) => void) | undefined;

  if (typeof isLiveMatchOrUpdateFn === 'function') {
    updateFn = isLiveMatchOrUpdateFn;
  } else if (typeof isLiveMatchOrUpdateFn === 'boolean') {
    isLiveMatch = isLiveMatchOrUpdateFn;
  }

  smartSettingsTransactionIdCounter += 1;
  const transactionId = `tx_${Date.now()}_${smartSettingsTransactionIdCounter}`;
  const timestamp = Date.now();

  const profileBefore: SmartSettingsProfile = {
    ...(currentSettings.smartSettingsProfile || plan.profile)
  };

  const updatedSettings: GameSettingsState = { ...currentSettings };
  const priorValues: Record<string, any> = {};
  const appliedValues: Record<string, any> = {};

  let hasDeferredChanges = false;

  const cloneSubsystem = <T,>(value: T | undefined, fallback: T): T => {
    if (!value) return fallback;
    try {
      return JSON.parse(JSON.stringify(value));
    } catch {
      return fallback;
    }
  };
  const priorSubsystemValues: {
    coPilotSettings?: CoPilotSettings;
    autoModeSettings?: AutoModeGlobalSettings;
    guardianAiSettings?: GuardianAiSettings;
  } = {
    coPilotSettings: cloneSubsystem(currentSettings.coPilotSettings, createDefaultCoPilotSettings()),
    autoModeSettings: cloneSubsystem(currentSettings.autoModeSettings, createDefaultAutoModeGlobalSettings()),
    guardianAiSettings: cloneSubsystem(currentSettings.guardianAiSettings, createDefaultGuardianAiSettings()),
  };

  const planChanges = plan?.changes || [];
  for (const change of planChanges) {
    const { settingKey, proposedValue } = change;
    const currentVal = (currentSettings as Record<string, unknown>)[settingKey];

    const safetyCheck = checkLiveMatchSafety(settingKey, proposedValue, isLiveMatch);

    if (!safetyCheck.isSafe) {
      hasDeferredChanges = true;
      const scope = getSettingDeferralScope(settingKey);
      const deferredTx: DeferredTransactionItem = {
        id: `def_tx_${Date.now()}_${(Date.now() % 100000).toString(36)}`,
        settingKey,
        value: proposedValue,
        deferralScope: scope,
        reason: scope === 'next_match' ? 'Applies next match' : 'Deferred until safe point',
        timestamp: Date.now()
      };
      const existingDeferred = (updatedSettings as any).deferredTransactions || [];
      (updatedSettings as any).deferredTransactions = [...existingDeferred, deferredTx];
      continue;
    }

    priorValues[settingKey] = currentVal;
    appliedValues[settingKey] = proposedValue;
    if (settingKey !== 'permissionMode') {
      (updatedSettings as Record<string, unknown>)[settingKey] = proposedValue;
    }

    if (settingKey === 'guardianAiEnabled') {
      updatedSettings.guardianAiSettings = { ...(updatedSettings.guardianAiSettings || createDefaultGuardianAiSettings()), enabled: Boolean(proposedValue) };
    } else if (settingKey === 'guardianAiProtectionLevel') {
      updatedSettings.guardianAiSettings = { ...(updatedSettings.guardianAiSettings || createDefaultGuardianAiSettings()), protectionLevel: proposedValue as GuardianAiProtectionLevel };
    } else if (settingKey === 'guardianAiResponseMode') {
      updatedSettings.guardianAiSettings = { ...(updatedSettings.guardianAiSettings || createDefaultGuardianAiSettings()), responseMode: proposedValue as GuardianAiResponseMode };
    } else if (settingKey === 'coPilotEnabled') {
      updatedSettings.coPilotSettings = { ...(updatedSettings.coPilotSettings || createDefaultCoPilotSettings()), coPilotEnabled: Boolean(proposedValue) };
    } else if (settingKey === 'coPilotAuthorityMode') {
      updatedSettings.coPilotSettings = { ...(updatedSettings.coPilotSettings || createDefaultCoPilotSettings()), authorityMode: proposedValue as CoPilotAuthorityMode };
    } else if (settingKey === 'autoModeEnabled') {
      updatedSettings.autoModeSettings = { ...(updatedSettings.autoModeSettings || createDefaultAutoModeGlobalSettings()), autoModeEnabled: Boolean(proposedValue) };
    } else if (settingKey === 'autoModePermission' || settingKey === 'permissionMode') {
      updatedSettings.autoModeSettings = { ...(updatedSettings.autoModeSettings || createDefaultAutoModeGlobalSettings()), permissionMode: proposedValue as AutoModePermission, permission: proposedValue as AutoModePermission };
    }
  }

  const profileAfter: SmartSettingsProfile = {
    ...profileBefore,
    ...plan.profile,
    lastAppliedPlanId: plan.planId
  };

  const effEnabled = updatedSettings.coPilotSettings?.coPilotEnabled ?? updatedSettings.coPilotEnabled ?? false;
  const effAuthMode = updatedSettings.coPilotSettings?.authorityMode ?? updatedSettings.coPilotAuthorityMode ?? 'off';
  profileAfter.coPilotMode = mapTechnicalSettingsToConceptualMode(effEnabled, effAuthMode);
  updatedSettings.smartSettingsProfile = profileAfter;
  if (currentSettings.coPilotEnabled !== undefined || appliedValues['coPilotEnabled'] !== undefined) {
    updatedSettings.coPilotEnabled = effEnabled;
  }
  if (currentSettings.coPilotAuthorityMode !== undefined || appliedValues['coPilotAuthorityMode'] !== undefined) {
    updatedSettings.coPilotAuthorityMode = effAuthMode as CoPilotAuthorityMode;
  }

  const status: SmartSettingsTransaction['status'] =
    hasDeferredChanges ? 'partially_overridden' : 'applied';

  const transaction: SmartSettingsTransaction = {
    transactionId,
    timestamp,
    planId: plan.planId,
    priorValues,
    appliedValues,
    profileBefore,
    profileAfter,
    status,
    priorSubsystemValues
  };

  const priorUndo = Array.isArray(undoStackArg)
    ? undoStackArg
    : (Array.isArray((currentSettings as any)._undoStack) ? (currentSettings as any)._undoStack : []);
  const undoStack = [...priorUndo, transaction];
  (updatedSettings as any)._undoStack = undoStack;

  if (typeof updateFn === 'function') {
    updateFn(updatedSettings);
  }

  return {
    updatedSettings,
    transaction,
    undoStack
  };
}

export interface DeferredTransactionItem {
  id: string;
  settingKey: string;
  value: any;
  deferralScope: 'turn_end' | 'next_match';
  reason: string;
  timestamp: number;
}


export function flushDeferredTransactionsOnBoundary(
  currentSettings: GameSettingsState,
  boundaryType: 'turn_end' | 'next_match',
  updateFn?: (newSettings: GameSettingsState) => void
): { updatedSettings: GameSettingsState; appliedCount: number; remainingCount: number } {
  const deferredList: DeferredTransactionItem[] = (currentSettings as any).deferredTransactions || [];
  if (!deferredList.length) {
    return { updatedSettings: currentSettings, appliedCount: 0, remainingCount: 0 };
  }

  const updatedSettings: GameSettingsState = JSON.parse(JSON.stringify(currentSettings));
  const remaining: DeferredTransactionItem[] = [];
  let appliedCount = 0;

  for (const item of deferredList) {
    if (item.deferralScope === boundaryType || boundaryType === 'next_match') {
      (updatedSettings as any)[item.settingKey] = item.value;
      appliedCount++;
    } else {
      remaining.push(item);
    }
  }

  (updatedSettings as any).deferredTransactions = remaining;

  if (appliedCount > 0 && typeof updateFn === 'function') {
    updateFn(updatedSettings);
  }

  return { updatedSettings, appliedCount, remainingCount: remaining.length };
}

export function getSettingDeferralScope(settingKey: string): 'turn_end' | 'next_match' {
  const matchWideKeys = [
    'randomnessMode', 'worldRngMode', 'aiDeterministic', 'deterministicRngActive',
    'worldRngSeed', 'aiDeterministicSeed', 'winCondition', 'selectedMode',
    'scenarioModeEnabled', 'selectedScenarioId', 'totalDays'
  ];
  if (matchWideKeys.includes(settingKey)) {
    return 'next_match';
  }
  return 'turn_end';
}

export function undoSmartSettingsTransaction(
  transactionOrStack: SmartSettingsTransaction | SmartSettingsTransaction[],
  currentSettings: GameSettingsState,
  updateFn?: (s: GameSettingsState) => void
): GameSettingsState {
  let transaction: SmartSettingsTransaction | undefined;
  let undoStack: SmartSettingsTransaction[] | undefined;

  if (Array.isArray(transactionOrStack)) {
    undoStack = transactionOrStack;
    transaction = undoStack.pop();
  } else {
    transaction = transactionOrStack;
  }

  if (!transaction) return currentSettings;

  const revertedSettings: GameSettingsState = { ...currentSettings };

  for (const [key, priorVal] of Object.entries(transaction.priorValues)) {
    if (priorVal !== undefined) {
      (revertedSettings as Record<string, unknown>)[key] = priorVal;
    } else {
      delete (revertedSettings as Record<string, unknown>)[key];
    }
  }

  if (transaction.priorSubsystemValues) {
    if (transaction.priorSubsystemValues.coPilotSettings) {
      revertedSettings.coPilotSettings = JSON.parse(JSON.stringify(transaction.priorSubsystemValues.coPilotSettings));
    }
    if (transaction.priorSubsystemValues.autoModeSettings) {
      revertedSettings.autoModeSettings = JSON.parse(JSON.stringify(transaction.priorSubsystemValues.autoModeSettings));
    }
    if (transaction.priorSubsystemValues.guardianAiSettings) {
      revertedSettings.guardianAiSettings = JSON.parse(JSON.stringify(transaction.priorSubsystemValues.guardianAiSettings));
    }
  } else {
    for (const [key, priorVal] of Object.entries(transaction.priorValues)) {
      if (key === 'guardianAiEnabled') {
        const base = revertedSettings.guardianAiSettings || createDefaultGuardianAiSettings();
        revertedSettings.guardianAiSettings = { ...base, enabled: priorVal !== undefined ? Boolean(priorVal) : base.enabled };
      } else if (key === 'guardianAiProtectionLevel') {
        const base = revertedSettings.guardianAiSettings || createDefaultGuardianAiSettings();
        revertedSettings.guardianAiSettings = { ...base, protectionLevel: (priorVal as GuardianAiProtectionLevel) || base.protectionLevel || 'major_mistakes' };
      } else if (key === 'guardianAiResponseMode') {
        const base = revertedSettings.guardianAiSettings || createDefaultGuardianAiSettings();
        revertedSettings.guardianAiSettings = { ...base, responseMode: (priorVal as GuardianAiResponseMode) || base.responseMode || 'adaptive' };
      } else if (key === 'coPilotEnabled') {
        const base = revertedSettings.coPilotSettings || createDefaultCoPilotSettings();
        revertedSettings.coPilotSettings = { ...base, coPilotEnabled: priorVal !== undefined ? Boolean(priorVal) : base.coPilotEnabled };
      } else if (key === 'coPilotAuthorityMode') {
        const base = revertedSettings.coPilotSettings || createDefaultCoPilotSettings();
        revertedSettings.coPilotSettings = { ...base, authorityMode: (priorVal as CoPilotAuthorityMode) || base.authorityMode || 'off' };
      } else if (key === 'autoModeEnabled') {
        const base = revertedSettings.autoModeSettings || createDefaultAutoModeGlobalSettings();
        revertedSettings.autoModeSettings = { ...base, autoModeEnabled: priorVal !== undefined ? Boolean(priorVal) : base.autoModeEnabled };
      } else if (key === 'autoModePermission' || key === 'permissionMode') {
        const base = revertedSettings.autoModeSettings || createDefaultAutoModeGlobalSettings();
        const pMode = (priorVal as AutoModePermission) || base.permissionMode || 'recommend_only';
        revertedSettings.autoModeSettings = { ...base, permissionMode: pMode, permission: pMode };
      }
    }
  }

  if (transaction.profileBefore) {
    revertedSettings.smartSettingsProfile = { ...transaction.profileBefore };
  }

  transaction.status = 'undone';

  if (typeof updateFn === 'function') {
    updateFn(revertedSettings);
  }

  return revertedSettings;
}

// =========================================
// GAME EXPERIENCE DIRECTOR (MILESTONE 4 IMPLEMENTATION)
// =========================================

export const SMART_SETTINGS_SCHEMA_VERSION = '1.0';

export function isSmartSettingsManagedKey(key: string): boolean { return typeof key === 'string' && (key.startsWith('smartSettingsProfile') || key.startsWith('autoMode')); }

export function evaluateContractRisk(
  context: GuardianEvaluationContext
): readonly GuardianDetectedRisk[] {
  const risks: GuardianDetectedRisk[] = [];
  const actor = extractActorState(context);
  const payload = context.actionPayload || {};
  const normAction = context.actionType.toLowerCase();

  const gs = context.gameState as Record<string, unknown>;
  const regionalContracts = (gs?.regionalContracts || {}) as Record<string, Record<string, unknown>>;
  const activeContractIds = context.activeContracts;

  // Rule 1: Selling Contract-Reserved Resources
  if (['sell_resources', 'sell'].includes(normAction)) {
    const resName = typeof payload.resource === 'string' ? payload.resource : typeof payload.resourceType === 'string' ? payload.resourceType : '';
    const sellQty = typeof payload.quantity === 'number' ? payload.quantity : 1;

    if (resName) {
      let reservedAmount = 0;
      activeContractIds.forEach((cId) => {
        const contract = regionalContracts[cId];
        if (contract && contract.status === 'active') {
          const reqRes = contract.requiredResources as Record<string, number> | undefined;
          if (reqRes && typeof reqRes[resName] === 'number') {
            reservedAmount += reqRes[resName];
          }
        }
      });

      if (reservedAmount > 0) {
        const inventory = extractActorInventory(actor);
        const currentResQty = inventory.filter((r) => r === resName).length;
        if (currentResQty - sellQty < reservedAmount) {
          risks.push({
            id: `risk_contract_res_${context.actorId}_t${context.turn}_${resName}`,
            category: 'contract',
            severity: 'critical',
            title: 'Contract Resource Reservation Breach',
            description: `Selling ${sellQty} unit(s) of '${resName}' drops inventory below active contract requirement (${reservedAmount} required).`,
            evidence: [
              `Current '${resName}' inventory: ${currentResQty}`,
              `Selling quantity: ${sellQty}`,
              `Active contract reserved quantity: ${reservedAmount}`,
            ],
            assumptions: ['Contract fulfillment requires retaining specified resource units in inventory.'],
            probability: 0.90,
            estimatedImpact: reservedAmount * 200,
            confidence: 0.95,
            reversible: true,
            immediate: true,
            triggeredSettingKeys: ['evaluators.contract'],
            systemIds: ['contracts', 'inventory'],
          });
        }
      }
    }
  }

  // Rule 2: Travel / Turn-End Causing Contract Expiration
  // V11.1: without a real duration this rule assumed two days and a $1,000 fine that the game never charges; a contract that ends tonight is the turn-end rule's.
  if (['travel', 'expedition_begin', 'end_turn'].includes(normAction) && !(v111GuardianKnowsOnlyFacts(context) && typeof payload.travelDays !== 'number')) {
    const travelDays = typeof payload.travelDays === 'number' ? payload.travelDays : (normAction === 'end_turn' ? 1 : 2);

    activeContractIds.forEach((cId) => {
      const contract = regionalContracts[cId];
      if (contract && contract.status === 'active') {
        const turnsRemaining = typeof contract.turnsRemaining === 'number' ? contract.turnsRemaining : 2;
        const isFulfilled = Boolean(contract.isFulfilled);

        if (!isFulfilled && turnsRemaining <= travelDays) {
          const title = typeof contract.title === 'string' ? contract.title : cId;
          const penalty = typeof contract.penaltyMoney === 'number' ? contract.penaltyMoney : 1000;

          risks.push({
            id: `risk_contract_expiry_${context.actorId}_t${context.turn}_${cId}`,
            category: 'contract',
            severity: 'critical',
            title: 'Contract Expiration Warning',
            description: `Action duration (${travelDays} turns/days) will cause active contract '${title}' to expire in ${turnsRemaining} turn(s), incurring a ${penalty} fine.`,
            evidence: [
              `Contract: '${title}'`,
              `Turns remaining: ${turnsRemaining}`,
              `Action duration: ${travelDays} day(s)`,
              `Default penalty: ${penalty}`,
            ],
            assumptions: ['Contract cannot be fulfilled while traveling or after turn advance.'],
            probability: 0.95,
            estimatedImpact: penalty,
            confidence: 0.90,
            reversible: false,
            immediate: false,
            triggeredSettingKeys: ['evaluators.contract'],
            systemIds: ['contracts'],
          });
        }
      }
    });
  }

  return risks;
}

/**
 * Requirement #16: Infrastructure Protection Evaluator
 */
export function evaluateInfrastructureRisk(
  context: GuardianEvaluationContext
): readonly GuardianDetectedRisk[] {
  const risks: GuardianDetectedRisk[] = [];
  const normAction = context.actionType.toLowerCase();

  if (!['infrastructure_project', 'start_infrastructure_project', 'startinfrastructure', 'upgrade_regional_dev_level', 'infrastructure_build'].includes(normAction)) {
    return risks;
  }

  const actor = extractActorState(context);
  const currentCash = context.currentCash;
  const payload = context.actionPayload || {};
  if (v111GuardianKnowsOnlyFacts(context) && typeof payload.cost !== 'number' && typeof payload.investmentAmount !== 'number') return risks; // V11.1: it judged a made-up $3,000 project
  const cost = typeof payload.cost === 'number' ? payload.cost : typeof payload.investmentAmount === 'number' ? payload.investmentAmount : 3000;

  // Rule 1: Unaffordable Construction Cost
  if (cost > currentCash) {
    risks.push({
      id: `risk_infra_cost_${context.actorId}_t${context.turn}`,
      category: 'infrastructure',
      severity: 'critical',
      title: 'Unaffordable Infrastructure Project',
      description: `Project cost (${cost}) exceeds current cash reserves (${Math.round(currentCash)}).`,
      evidence: [`Required cash: ${cost}`, `Available cash: ${Math.round(currentCash)}`],
      assumptions: ['Project requires upfront cash payment.'],
      probability: 1.0,
      estimatedImpact: cost,
      confidence: 1.0,
      reversible: false,
      immediate: true,
      triggeredSettingKeys: ['evaluators.infrastructure'],
      systemIds: ['infrastructure', 'economy'],
    });
  } else if (currentCash - cost < 1000) {
    risks.push({
      id: `risk_infra_reserve_${context.actorId}_t${context.turn}`,
      category: 'infrastructure',
      severity: 'serious',
      title: 'Infrastructure Reserves Depletion',
      description: `Building this project leaves only ${Math.round(currentCash - cost)} liquid cash, below the $1,000 safety threshold.`,
      evidence: [`Post-build cash: ${Math.round(currentCash - cost)}`, `Reserve threshold: $1,000`],
      assumptions: ['Ongoing maintenance will be incurred next turn.'],
      probability: 0.70,
      estimatedImpact: 1000 - (currentCash - cost),
      confidence: 0.85,
      reversible: false,
      immediate: true,
      triggeredSettingKeys: ['evaluators.infrastructure'],
      systemIds: ['infrastructure'],
    });
  }

  return risks;
}

/**
 * Requirement #17: Expedition Protection Evaluator
 */
export function evaluateExpeditionRisk(
  context: GuardianEvaluationContext
): readonly GuardianDetectedRisk[] {
  const risks: GuardianDetectedRisk[] = [];
  const normAction = context.actionType.toLowerCase();

  if (!['expedition_begin', 'launch_expedition', 'launchexpedition', 'expedition_advance', 'expedition_choice', 'expedition_objective'].includes(normAction)) {
    return risks;
  }

  const actor = extractActorState(context);
  const suppliesInfo = extractActorSupplies(actor);
  const condition = extractActorCondition(actor);
  const payload = context.actionPayload || {};

  // Compute required safe return supplies:
  // S_req = (remainingLegs * 10 * burnMult) + (dangerRating * 5)
  const dangerRating = typeof payload.dangerRating === 'number' ? payload.dangerRating : 2;
  const burnMult = typeof payload.burnMult === 'number' ? payload.burnMult : 1.0;
  const remainingLegs = typeof payload.remainingLegs === 'number' ? payload.remainingLegs : 2;
  const safeReturnSuppliesReq = Math.round(remainingLegs * 10 * burnMult + dangerRating * 5);

  // Rule 1: Supply Exhaustion vs Safe Return Requirement
  if (['expedition_advance', 'expedition_choice'].includes(normAction)) {
    if (suppliesInfo.currentSupplies < safeReturnSuppliesReq) {
      risks.push({
        id: `risk_expedition_supplies_${context.actorId}_t${context.turn}`,
        category: 'expedition',
        severity: 'critical',
        title: 'Expedition Supply Exhaustion Risk',
        description: `Current supplies (${suppliesInfo.currentSupplies}) fall below safe return requirement (${safeReturnSuppliesReq}). Advancing risks forced retreat and complete progress loss.`,
        evidence: [
          `Current supplies: ${suppliesInfo.currentSupplies}/${suppliesInfo.maxSupplies}`,
          `Safe return requirement: ${safeReturnSuppliesReq}`,
          `Danger rating: ${dangerRating}`,
        ],
        assumptions: ['Retreating requires supply consumption based on remaining route legs.'],
        probability: 0.90,
        estimatedImpact: 1500,
        confidence: 0.95,
        reversible: false,
        immediate: true,
        triggeredSettingKeys: ['evaluators.expedition'],
        systemIds: ['expeditions'],
      });
    }
  }

  // Rule 2: Critical Condition Flag
  if (condition === 'critical' && ['expedition_begin', 'launch_expedition', 'expedition_advance'].includes(normAction)) {
    risks.push({
      id: `risk_expedition_condition_${context.actorId}_t${context.turn}`,
      category: 'expedition',
      severity: 'critical',
      title: 'Critical Physical Condition Hazard',
      description: 'Actor condition is CRITICAL. Continuing or starting an expedition risks immediate emergency collapse.',
      evidence: [
        `Actor condition: CRITICAL`,
        `Supplies ratio: ${Math.round(suppliesInfo.ratio * 100)}%`,
      ],
      assumptions: ['Critical condition multiplies hazard check failures by 1.6x.'],
      probability: 0.95,
      estimatedImpact: 2000,
      confidence: 0.95,
      reversible: false,
      immediate: true,
      triggeredSettingKeys: ['evaluators.expedition'],
      systemIds: ['expeditions'],
    });
  }

  // Rule 3: Missing Required Expedition Equipment
  if (['expedition_begin', 'launch_expedition'].includes(normAction)) {
    const requiredGear = Array.isArray(payload.requiredEquipment)
      ? payload.requiredEquipment.filter((g): g is string => typeof g === 'string')
      : [];
    if (requiredGear.length > 0) {
      const equipment = extractActorEquipment(actor);
      const missingGear = requiredGear.filter((g) => !equipment.includes(g));
      if (missingGear.length > 0) {
        risks.push({
          id: `risk_expedition_gear_${context.actorId}_t${context.turn}`,
          category: 'equipment',
          severity: 'serious',
          title: 'Missing Required Expedition Gear',
          description: `Missing required gear (${missingGear.join(', ')}). Expedition hazard severity will be multiplied by 1.6x.`,
          evidence: [
            `Required gear: ${requiredGear.join(', ')}`,
            `Missing gear: ${missingGear.join(', ')}`,
          ],
          assumptions: ['Unfitted gear incurs severe hazard penalties.'],
          probability: 0.80,
          estimatedImpact: 1000,
          confidence: 0.90,
          reversible: true,
          immediate: true,
          triggeredSettingKeys: ['evaluators.expedition', 'evaluators.equipment'],
          systemIds: ['expeditions', 'inventory'],
        });
      }
    }
  }

  return risks;
}

/**
 * Requirement #18: Travel Protection Evaluator
 */
export function evaluateTravelRisk(
  context: GuardianEvaluationContext
): readonly GuardianDetectedRisk[] {
  const risks: GuardianDetectedRisk[] = [];
  const normAction = context.actionType.toLowerCase();

  if (normAction !== 'travel') return risks;

  const actor = extractActorState(context);
  const currentCash = context.currentCash;
  const payload = context.actionPayload || {};
  const facts = v111GuardianKnowsOnlyFacts(context);
  if (facts && typeof payload.cost !== 'number' && typeof payload.travelCost !== 'number') return risks; // V11.1: nobody has chosen a trip yet; it judged a made-up $300 fare
  const travelCost = typeof payload.cost === 'number' ? payload.cost : typeof payload.travelCost === 'number' ? payload.travelCost : 300;
  const travelDays = typeof payload.travelDays === 'number' ? payload.travelDays : 2;
  const destination = typeof payload.destinationRegion === 'string' ? payload.destinationRegion : typeof payload.destination === 'string' ? payload.destination : 'remote';

  // Rule 1: Final AP Travel Warning
  if (context.currentActionTokens === 1) {
    risks.push({
      id: `risk_travel_final_ap_${context.actorId}_t${context.turn}`,
      category: 'action_tokens',
      severity: 'caution',
      title: 'Final Action Point Spent on Travel',
      description: 'Spending final Action Point on travel leaves 0 AP to gather, trade, or fulfill contracts in destination region before turn end.',
      evidence: [
        `Current AP: 1`,
        `Proposed action: travel to ${destination}`,
      ],
      assumptions: ['Arriving at destination with 0 AP prevents immediate interaction.'],
      probability: 0.70,
      estimatedImpact: 300,
      confidence: 0.85,
      reversible: false,
      immediate: true,
      triggeredSettingKeys: ['evaluators.travel', 'evaluators.actionTokens'],
      systemIds: ['travel', 'action_tokens'],
    });
  }

  // Rule 2: Unaffordable Travel & Liquidity Deficit
  const debtInfo = extractActorDebt(actor);
  const dailyMaintenance = typeof actor?.maintenanceCost === 'number' ? actor.maintenanceCost : facts ? 0 : 100; // V11.1: this game bills no daily upkeep
  const mandatoryTurnExpenses = dailyMaintenance + debtInfo.dailyLoanInterest;
  const postTravelCash = currentCash - travelCost;

  if (postTravelCash < mandatoryTurnExpenses) {
    risks.push({
      id: `risk_travel_liquidity_${context.actorId}_t${context.turn}`,
      category: 'liquidity',
      severity: 'serious',
      title: 'Travel Expenses Impair Turn Maintenance',
      description: `Travel cost (${travelCost}) reduces cash to ${Math.round(postTravelCash)}, below mandatory turn maintenance (${Math.round(mandatoryTurnExpenses)}).`,
      evidence: [
        `Current cash: ${Math.round(currentCash)}`,
        `Travel cost: ${travelCost}`,
        `Post-travel cash: ${Math.round(postTravelCash)}`,
        `Turn maintenance: ${Math.round(mandatoryTurnExpenses)}`,
      ],
      assumptions: ['Turn maintenance will be billed at turn end.'],
      probability: 0.85,
      estimatedImpact: mandatoryTurnExpenses - postTravelCash,
      confidence: 0.90,
      reversible: true,
      immediate: true,
      triggeredSettingKeys: ['evaluators.travel', 'evaluators.liquidity'],
      systemIds: ['travel', 'economy'],
    });
  }

  // Rule 3: Remote Territory Stranding Hazard
  const isExternal = Boolean(payload.isExternalTerritory || ['TAS', 'NT', 'WA_OUTBACK', 'ANTARCTICA'].includes(destination.toUpperCase()));
  if (isExternal) {
    const returnCost = travelCost * 1.5;
    if (postTravelCash < returnCost) {
      risks.push({
        id: `risk_travel_stranding_${context.actorId}_t${context.turn}`,
        category: 'travel',
        severity: 'critical',
        title: 'Remote Territory Stranding Risk',
        description: `Traveling to ${destination} leaves ${Math.round(postTravelCash)}, which is less than return journey cost (${Math.round(returnCost)}), risking actor stranding.`,
        evidence: [
          `Destination: ${destination}`,
          `Post-travel cash: ${Math.round(postTravelCash)}`,
          `Estimated return journey cost: ${Math.round(returnCost)}`,
        ],
        assumptions: ['External territory return travel incurs 1.5x standard travel fare.'],
        probability: 0.90,
        estimatedImpact: returnCost - postTravelCash,
        confidence: 0.90,
        reversible: false,
        immediate: false,
        triggeredSettingKeys: ['evaluators.travel'],
        systemIds: ['travel'],
      });
    }
  }

  return risks;
}

/**
 * Requirement #19: Inventory, Resource & Equipment Protection Evaluator
 */


