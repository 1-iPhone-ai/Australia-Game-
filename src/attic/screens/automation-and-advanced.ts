// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
export function lockSmartSettingCategory(profile: SmartSettingsProfile, category: SmartSettingsCategory): SmartSettingsProfile {
  const current = profile.lockedCategories || [];
  if (current.includes(category)) {
    return { ...profile };
  }
  return {
    ...profile,
    lockedCategories: [...current, category]
  };
}


/**
 * Unlock category in Smart Settings profile.
 */
export function unlockSmartSettingCategory(profile: SmartSettingsProfile, category: SmartSettingsCategory): SmartSettingsProfile {
  const current = profile.lockedCategories || [];
  if (!current.includes(category)) {
    return { ...profile };
  }
  return {
    ...profile,
    lockedCategories: current.filter(c => c !== category)
  };
}


/**
 * Lock setting key in Smart Settings profile.
 */
export function lockSmartSettingKey(profile: SmartSettingsProfile, key: string): SmartSettingsProfile {
  const current = profile.lockedSettingKeys || [];
  if (current.includes(key)) {
    return { ...profile };
  }
  return {
    ...profile,
    lockedSettingKeys: [...current, key]
  };
}


/**
 * Unlock setting key in Smart Settings profile.
 */
export function unlockSmartSettingKey(profile: SmartSettingsProfile, key: string): SmartSettingsProfile {
  const current = profile.lockedSettingKeys || [];
  if (!current.includes(key)) {
    return { ...profile };
  }
  return {
    ...profile,
    lockedSettingKeys: current.filter(k => k !== key)
  };
}


/**
 * Manual Override Detection (Req 15).
 * Marks profile as having custom overrides detected and updates experienceStyle to 'custom'.
 */
export function detectAndHandleManualOverride(
  key: string,
  newValue: any,
  currentSettings: GameSettingsState
): GameSettingsState {
  const updatedSettings: GameSettingsState = { ...currentSettings };
  const baseProfile = updatedSettings.smartSettingsProfile || createDefaultSmartSettingsProfile();

  let presetValue: any = undefined;
  if (baseProfile.activePresetId && baseProfile.activePresetId !== 'custom') {
    const preset = SMART_SETTINGS_PRESETS.find(p => p.id === baseProfile.activePresetId);
    if (preset && preset.profile) {
      presetValue = (preset.profile as any)[key];
    }
  }
  if (presetValue === undefined) {
    presetValue = (DEFAULT_GAME_SETTINGS as any)[key];
  }

  const existingOverrides = baseProfile.manualOverrides ? [...baseProfile.manualOverrides] : [];
  const existingIdx = existingOverrides.findIndex(o => o.settingKey === key);

  if (typeof settingsValuesEqual === 'function' ? settingsValuesEqual(newValue, presetValue) : newValue === presetValue) {
    if (existingIdx !== -1) {
      existingOverrides.splice(existingIdx, 1);
    }
  } else {
    if (existingIdx !== -1) {
      existingOverrides[existingIdx] = { settingKey: key, presetValue, overrideValue: newValue };
    } else {
      existingOverrides.push({ settingKey: key, presetValue, overrideValue: newValue });
    }
  }

  const customOverridesDetected = existingOverrides.length > 0;
  const experienceStyle = customOverridesDetected ? 'custom' : (baseProfile.experienceStyle || 'custom');

  const updatedProfile: SmartSettingsProfile = {
    ...baseProfile,
    manualOverrides: existingOverrides,
    experienceStyle,
    customOverridesDetected,
    activePresetId: customOverridesDetected ? 'custom' : baseProfile.activePresetId
  };

  (updatedSettings as Record<string, unknown>)[key] = newValue;
  updatedSettings.smartSettingsProfile = updatedProfile;

  return updatedSettings;
}


export function flushTurnEndDeferredSettings(currentSettings: GameSettingsState): {
  updatedSettings: GameSettingsState;
  flushedCount: number;
} {
  const currentDeferred: DeferredTransactionItem[] = (currentSettings as any).deferredTransactions || [];
  if (currentDeferred.length === 0) {
    return { updatedSettings: currentSettings, flushedCount: 0 };
  }

  const updatedSettings: GameSettingsState = { ...currentSettings };
  const turnEndItems = currentDeferred.filter(item => item.deferralScope === 'turn_end');
  const remainingItems = currentDeferred.filter(item => item.deferralScope !== 'turn_end');

  for (const item of turnEndItems) {
    (updatedSettings as Record<string, unknown>)[item.settingKey] = item.value;
  }

  (updatedSettings as any).deferredTransactions = remainingItems;

  return {
    updatedSettings,
    flushedCount: turnEndItems.length
  };
}


export function flushMatchWideDeferredSettings(currentSettings: GameSettingsState): {
  updatedSettings: GameSettingsState;
  flushedCount: number;
} {
  const currentDeferred: DeferredTransactionItem[] = (currentSettings as any).deferredTransactions || [];
  if (currentDeferred.length === 0) {
    return { updatedSettings: currentSettings, flushedCount: 0 };
  }

  const updatedSettings: GameSettingsState = { ...currentSettings };
  const matchItems = currentDeferred.filter(item => item.deferralScope === 'next_match');
  const remainingItems = currentDeferred.filter(item => item.deferralScope !== 'next_match');

  for (const item of matchItems) {
    (updatedSettings as Record<string, unknown>)[item.settingKey] = item.value;
  }

  (updatedSettings as any).deferredTransactions = remainingItems;

  return {
    updatedSettings,
    flushedCount: matchItems.length
  };
}


/**
 * Generated Settings Summary Calculator (Req 20).
 * Returns summary statistics of managed, overridden, locked, conflict, and live match safety status.
 */
export function getSmartSettingsSummaryStats(
  profile: SmartSettingsProfile,
  currentSettings: GameSettingsState,
  plan?: SmartSettingsPlan
): SmartSettingsSummaryStats {
  const lockedKeys = profile.lockedSettingKeys || [];
  const lockedCats = profile.lockedCategories || [];

  const lockedCount = SMART_CONTROLLABLE_SETTINGS_REGISTRY.filter(
    s => lockedKeys.includes(s.key) || lockedCats.includes(s.category)
  ).length;

  const overriddenCount = profile.manualOverrides && profile.manualOverrides.length > 0 
    ? profile.manualOverrides.length 
    : (profile.customOverridesDetected ? 1 : 0);

  if (plan) {
    const safeLiveChangesCount = plan.changes.filter(c => c.safetyStatus === 'safe').length;
    const deferredUnsafeChangesCount = plan.changes.filter(c => c.safetyStatus === 'unsafe_deferred').length;
    const unresolvedConflictsCount = plan.conflicts.length;
    const managedCount = plan.changes.length;

    return {
      managedCount,
      overriddenCount,
      lockedCount,
      unresolvedConflictsCount,
      safeLiveChangesCount,
      deferredUnsafeChangesCount
    };
  }

  const safeLiveChangesCount = SMART_CONTROLLABLE_SETTINGS_REGISTRY.filter(s => s.isLiveSafe !== false).length;
  const deferredUnsafeChangesCount = SMART_CONTROLLABLE_SETTINGS_REGISTRY.filter(s => s.isLiveSafe === false).length;

  return {
    managedCount: SMART_CONTROLLABLE_SETTINGS_REGISTRY.length,
    overriddenCount,
    lockedCount,
    unresolvedConflictsCount: 0,
    safeLiveChangesCount,
    deferredUnsafeChangesCount
  };
}


/**
 * Validates an Auto Mode action against SmartSettings boundaries (Req 2, 3, 12).
 * Ensures Director intent and Auto Mode boundaries remain distinct and enforced.
 */
export function validateAutoModeActionAgainstSmartBoundaries(
  actionType: string,
  profile: SmartSettingsProfile,
  autoModeSettings: AutoModeGlobalSettings
): { allowed: boolean; reason?: string } {
  // Master toggle checks
  if (!profile || profile.enabled === false) {
    return { allowed: false, reason: 'SmartSettingsProfile is disabled' };
  }

  const isAutoModeEnabled = autoModeSettings?.autoModeEnabled ?? autoModeSettings?.enabled ?? false;
  if (!isAutoModeEnabled || autoModeSettings?.permission === 'disabled' || autoModeSettings?.permission === 'locked') {
    return { allowed: false, reason: 'Auto Mode is disabled or locked in global settings' };
  }

  if (profile.automation === 'manual') {
    return { allowed: false, reason: 'Automation set to manual in SmartSettingsProfile' };
  }

  // Category and Key locks check
  const lockedCats = profile.lockedCategories || [];
  const lockedKeys = profile.lockedSettingKeys || [];

  if (lockedKeys.includes(actionType)) {
    return { allowed: false, reason: `Setting key '${actionType}' is locked in SmartSettingsProfile` };
  }

  if (actionType.includes('economic') || actionType.includes('economy') || actionType.includes('grant') || actionType.includes('relief') || actionType.includes('subsidy')) {
    if (lockedCats.includes('economy' as SmartSettingsCategory)) {
      return { allowed: false, reason: `Action type '${actionType}' is locked in SmartSettingsProfile` };
    }
  }

  if (actionType.includes('ai') || actionType.includes('difficulty') || actionType.includes('intelligence') || actionType.includes('fairness')) {
    if (lockedCats.includes('ai' as SmartSettingsCategory) || lockedCats.includes('teams' as SmartSettingsCategory) || lockedCats.includes('difficulty' as SmartSettingsCategory)) {
      return { allowed: false, reason: `Action type '${actionType}' is locked in SmartSettingsProfile` };
    }
  }

  // Specific Auto Mode permission boundary checks
  const typeLower = actionType.toLowerCase();

  if ((typeLower.includes('strategy') || typeLower.includes('strategy_change')) && autoModeSettings.allowStrategyChanges === false) {
    return { allowed: false, reason: 'Strategy changes disallowed by Auto Mode boundary settings' };
  }

  if (typeLower.includes('cash_grant') && autoModeSettings.allowCashGrants === false) {
    return { allowed: false, reason: 'Cash grants disallowed by Auto Mode boundary settings' };
  }

  if (typeLower.includes('tax_relief') && autoModeSettings.allowTaxRelief === false) {
    return { allowed: false, reason: 'Tax relief disallowed by Auto Mode boundary settings' };
  }

  if (typeLower.includes('tariff_protection') && autoModeSettings.allowTariffProtection === false) {
    return { allowed: false, reason: 'Tariff protection disallowed by Auto Mode boundary settings' };
  }

  if (typeLower.includes('infrastructure_subsidy') && autoModeSettings.allowInfrastructureSubsidy === false) {
    return { allowed: false, reason: 'Infrastructure subsidy disallowed by Auto Mode boundary settings' };
  }

  if (typeLower.includes('sanction_relief') && autoModeSettings.allowSanctionRelief === false) {
    return { allowed: false, reason: 'Sanction relief disallowed by Auto Mode boundary settings' };
  }

  if (typeLower.includes('resource_grant') && autoModeSettings.allowResourceGrant === false) {
    return { allowed: false, reason: 'Resource grants disallowed by Auto Mode boundary settings' };
  }

  if ((typeLower.includes('economy') || typeLower.includes('economic')) && autoModeSettings.allowEconomyChanges === false) {
    return { allowed: false, reason: 'Economy changes disallowed by Auto Mode boundary settings' };
  }

  if ((typeLower.includes('action_management') || typeLower.includes('action_limit')) && autoModeSettings.allowActionManagementChanges === false) {
    return { allowed: false, reason: 'Action management changes disallowed by Auto Mode boundary settings' };
  }

  if (typeLower.includes('opportunity') && autoModeSettings.allowOpportunityGeneration === false) {
    return { allowed: false, reason: 'Opportunity generation disallowed by Auto Mode boundary settings' };
  }

  if ((typeLower.includes('numerical') || typeLower.includes('stat_modifier')) && autoModeSettings.allowNumericalModifiers === false) {
    return { allowed: false, reason: 'Numerical modifiers disallowed by Auto Mode boundary settings' };
  }

  if ((typeLower.includes('difficulty') || typeLower.includes('fairness')) && autoModeSettings.allowDifficultyAdjustments === false) {
    return { allowed: false, reason: 'Difficulty adjustments disallowed by Auto Mode boundary settings' };
  }

  if ((typeLower.includes('human_autopilot') || typeLower.includes('autopilot')) && autoModeSettings.allowHumanAutopilot === false) {
    return { allowed: false, reason: 'Human autopilot disallowed by Auto Mode boundary settings' };
  }

  return { allowed: true };
}

