// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.
export const StrategyPlannerActionBarEntry: React.FC<StrategyPlannerActionBarEntryProps> = ({
  gameState,
  onClick,
  activePlan,
  className = '',
}) => {
  const plan = activePlan || gameState?.strategyPlannerState?.activePlan;
  const progress = gameState?.strategyPlannerState?.currentProgress;
  const isOnTrack = progress?.isOnTrack ?? true;
  const pct = Math.round(progress?.completionPercentage || 0);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-medium text-sm transition-all ${className}`}
      aria-label="Open Strategy Planner Dashboard (Alt+S)"
    >
      <span className="text-base" role="img" aria-label="target">🎯</span>
      <span>Strategy Planner</span>
      <span className="text-xs bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700 font-mono">Alt+S</span>
      {plan ? (
        <span
          className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold ${
            isOnTrack
              ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
              : 'bg-amber-950 text-amber-300 border border-amber-700'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isOnTrack ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          {pct}%
        </span>
      ) : (
        <span className="text-xs text-slate-400">(Idle)</span>
      )}
    </button>
  );
};


/**
 * Contextual Action Button to "Plan towards this objective"
 */
export const StrategyContextualPlanButton: React.FC<StrategyContextualPlanButtonProps> = ({
  objectiveType,
  targetId,
  title,
  description,
  targetValue,
  targetRegion,
  onPlanObjective,
  className = '',
  size = 'md',
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const objective: StrategyObjective = {
      id: `obj_ctx_${targetId}_${Date.now()}`,
      type: objectiveType,
      title: `Plan: ${title}`,
      description: description || `Target objective for ${title}`,
      targetValue: targetValue || 10000,
      targetRegion,
      priority: 5,
      isCompleted: false,
    };
    onPlanObjective(objective);
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  }[size];

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center gap-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-sm transition-colors ${sizeClasses} ${className}`}
      title={`Plan strategy towards ${title}`}
    >
      <span>🎯</span>
      <span>Plan towards this objective</span>
    </button>
  );
};


/**
 * Command Center & Co-Pilot Panel Integration Widget
 */
export const StrategyPlannerCommandCenterIntegration: React.FC<StrategyPlannerCommandCenterIntegrationProps> = ({
  gameState,
  onOpenPlanner,
  onExecuteNextStep,
  className = '',
}) => {
  const plannerState: StrategyPlannerState =
    gameState?.strategyPlannerState || createDefaultStrategyPlannerState();
  const activePlan = plannerState.activePlan;
  const progress = plannerState.currentProgress;
  const blockers = plannerState.activeBlockers.filter(b => !b.resolved);
  const pct = Math.round(progress?.completionPercentage || 0);

  let currentAction: StrategyPlanAction | null = null;
  if (activePlan && activePlan.turns) {
    for (const turn of activePlan.turns) {
      for (const act of turn.actions) {
        if (act.status === 'pending' || act.status === 'in_progress') {
          currentAction = act;
          break;
        }
      }
      if (currentAction) break;
    }
  }

  return (
    <div className={`p-4 rounded-xl bg-slate-950 border border-indigo-900/50 text-slate-200 shadow-md ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎯</span>
          <div>
            <h4 className="font-bold text-sm text-indigo-300">Co-Pilot Strategy Planner Integration</h4>
            <p className="text-xs text-slate-400">Active Strategic Blueprint Execution</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenPlanner?.('controls')}
          className="text-xs px-2.5 py-1 rounded bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 border border-indigo-700/50 transition-colors"
        >
          Open Planner
        </button>
      </div>

      {activePlan ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300 truncate max-w-[200px]">{activePlan.title}</span>
            <span
              className={`px-2 py-0.5 rounded font-bold ${
                progress?.isOnTrack ? 'bg-emerald-900/80 text-emerald-200' : 'bg-amber-900/80 text-amber-200'
              }`}
            >
              {progress?.isOnTrack ? 'ON TRACK' : 'DELAYED'} ({pct}%)
            </span>
          </div>

          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
            <div
              className={`h-full transition-all duration-300 ${progress?.isOnTrack ? 'bg-emerald-500' : 'bg-amber-500'}`}
              style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
            />
          </div>

          {currentAction ? (
            <div className="p-2.5 rounded bg-slate-900/90 border border-slate-800 text-xs flex items-center justify-between">
              <div>
                <span className="text-slate-400 font-mono">Step {currentAction.stepIndex + 1}: </span>
                <span className="text-slate-200 font-medium">{currentAction.actionType.replace(/_/g, ' ')}</span>
                {currentAction.targetLocation && (
                  <span className="text-indigo-400 ml-1">({currentAction.targetLocation})</span>
                )}
              </div>
              <button
                type="button"
                onClick={onExecuteNextStep}
                className="ml-2 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors"
              >
                Execute
              </button>
            </div>
          ) : (
            <p className="text-xs text-emerald-400 font-medium">All plan steps executed or completed!</p>
          )}

          {blockers.length > 0 && (
            <div className="p-2 rounded bg-red-950/60 border border-red-800/60 text-xs text-red-300 flex items-center gap-1.5">
              <span>⚠️</span>
              <span>{blockers.length} active blocker(s) require attention</span>
            </div>
          )}
        </div>
      ) : (
        <div className="py-3 text-center space-y-2">
          <p className="text-xs text-slate-400">No active strategy plan assigned.</p>
          <button
            type="button"
            onClick={() => onOpenPlanner?.('objectives')}
            className="px-3 py-1.5 rounded text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
          >
            + Create New Plan
          </button>
        </div>
      )}
    </div>
  );
};


/**
 * StrategyPlannerCompactWidget: Collapsible, pin-able, dismissible floating widget
 */
export const StrategyPlannerCompactWidget: React.FC<StrategyPlannerCompactWidgetProps> = ({
  gameState,
  onOpenModal,
  onTogglePin,
  onDismiss,
  isPinned = false,
  isCollapsed: propIsCollapsed,
  onToggleCollapse,
  onExecuteNextStep,
}) => {
  const managerState = useGlobalUISurfaceManager();
  if (managerState.activeBlockingModal !== null || globalUISurfaceManager.isWidgetSuppressed('strategy_planner_widget')) return null;

  const [internalCollapsed, setInternalCollapsed] = useState<boolean>(false);
  const isCollapsed = propIsCollapsed !== undefined ? propIsCollapsed : internalCollapsed;

  const handleToggle = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      setInternalCollapsed(!internalCollapsed);
    }
  };

  const plannerState: StrategyPlannerState =
    gameState?.strategyPlannerState || createDefaultStrategyPlannerState();
  const activePlan = plannerState.activePlan;
  const progress = plannerState.currentProgress;
  const blockers = plannerState.activeBlockers.filter(b => !b.resolved);
  const pct = Math.round(progress?.completionPercentage || 0);

  let currentAction: StrategyPlanAction | null = null;
  let nextAction: StrategyPlanAction | null = null;

  if (activePlan && activePlan.turns) {
    const allActions: StrategyPlanAction[] = [];
    for (const turn of activePlan.turns) {
      for (const act of turn.actions) {
        allActions.push(act);
      }
    }
    const currentIdx = allActions.findIndex(a => a.status === 'pending' || a.status === 'in_progress');
    if (currentIdx >= 0) {
      currentAction = allActions[currentIdx];
      nextAction = allActions[currentIdx + 1] || null;
    }
  }

  return (
    <div
      className={`fixed bottom-4 right-4 z-40 max-w-sm w-full md:w-80 shadow-2xl rounded-xl bg-slate-900 text-slate-100 border border-slate-700 transition-all duration-200 overflow-hidden ${
        isCollapsed ? 'p-3' : 'p-4'
      }`}
      role="region"
      aria-label="Strategy Planner Compact Widget"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
        <div
          className="flex items-center gap-2 cursor-pointer select-none"
          onClick={() => onOpenModal?.('controls')}
        >
          <span className="text-lg" role="img" aria-label="target">🎯</span>
          <span className="font-bold text-sm text-slate-100">Strategy Planner</span>
          {blockers.length > 0 && (
            <span className="px-1.5 py-0.5 text-xs font-semibold bg-red-900/80 text-red-200 border border-red-700 rounded-full">
              ⚠️ {blockers.length}
            </span>
          )}
          <WidgetConflictStatusOverlay widgetId="strategy_planner_compact_widget" />
        </div>
        <div className="flex items-center gap-1">
          {onTogglePin && (
            <button
              type="button"
              onClick={onTogglePin}
              className={`p-1 rounded text-xs transition-colors ${
                isPinned ? 'bg-indigo-700 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
              title={isPinned ? 'Unpin Widget' : 'Pin Widget'}
            >
              📌
            </button>
          )}
          <button
            type="button"
            onClick={handleToggle}
            className="p-1 rounded text-slate-400 hover:text-slate-200 text-xs transition-colors"
            title={isCollapsed ? 'Expand Widget' : 'Collapse Widget'}
          >
            {isCollapsed ? '▲' : '▼'}
          </button>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="p-1 rounded text-slate-400 hover:text-red-400 text-xs transition-colors ml-1"
              title="Dismiss Widget"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      {isCollapsed ? (
        <div
          className="flex items-center justify-between cursor-pointer"
          onClick={() => onOpenModal?.('controls')}
        >
          <span className="text-xs text-slate-300 font-medium truncate max-w-[180px]">
            {activePlan ? activePlan.title : 'No Active Plan'}
          </span>
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded ${
              progress?.isOnTrack ? 'bg-emerald-950 text-emerald-300' : 'bg-amber-950 text-amber-300'
            }`}
          >
            {pct}%
          </span>
        </div>
      ) : (
        <div className="space-y-3 text-xs">
          {activePlan ? (
            <>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-slate-200 truncate">{activePlan.title}</span>
                  <span className="text-slate-400 font-mono font-bold">{pct}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                  <div
                    className={`h-full transition-all duration-300 ${
                      progress?.isOnTrack ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                  />
                </div>
              </div>

              {currentAction && (
                <div className="p-2 rounded bg-slate-950/80 border border-slate-800 space-y-1">
                  <div className="text-slate-400 text-[11px] font-mono uppercase tracking-wider">Current Step</div>
                  <div className="font-medium text-slate-100">
                    Step {currentAction.stepIndex + 1}: {currentAction.actionType.replace(/_/g, ' ')}
                  </div>
                  {currentAction.notes && <div className="text-slate-400 text-[11px]">{currentAction.notes}</div>}
                </div>
              )}

              {nextAction && (
                <div className="p-2 rounded bg-slate-950/40 border border-slate-800/60 space-y-0.5">
                  <div className="text-slate-500 text-[10px] uppercase font-mono">Next Preview</div>
                  <div className="text-slate-300">
                    Step {nextAction.stepIndex + 1}: {nextAction.actionType.replace(/_/g, ' ')}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => onOpenModal?.('controls')}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition-colors"
                >
                  View Controls
                </button>
                {onExecuteNextStep && currentAction && (
                  <button
                    type="button"
                    onClick={onExecuteNextStep}
                    className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs transition-colors"
                  >
                    Execute Step
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="py-2 text-center space-y-2">
              <p className="text-slate-400">No active plan running.</p>
              <button
                type="button"
                onClick={() => onOpenModal?.('objectives')}
                className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors"
              >
                Create Strategy Plan
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};


export interface StrategyPlannerCompactWidgetProps {
  gameState?: any;
  onOpenModal?: (tab?: StrategyPlannerModalTab) => void;
  onTogglePin?: () => void;
  onDismiss?: () => void;
  isPinned?: boolean;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onExecuteNextStep?: () => void;
}


export interface StrategyPlannerActionBarEntryProps {
  gameState?: any;
  onClick: () => void;
  activePlan?: StrategyPlan | null;
  className?: string;
}


export interface StrategyContextualPlanButtonProps {
  objectiveType: StrategyObjectiveType;
  targetId: string;
  title: string;
  description?: string;
  targetValue?: number;
  targetRegion?: string;
  onPlanObjective: (objective: StrategyObjective) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}


export interface StrategyPlannerCommandCenterIntegrationProps {
  gameState?: any;
  onOpenPlanner?: (tab?: StrategyPlannerModalTab) => void;
  onExecuteNextStep?: () => void;
  className?: string;
}


export function getMinLevelForSetting(keyOrItem: string | any): SettingsExperienceLevel {
  if (typeof keyOrItem === 'object' && keyOrItem?.minLevel) return keyOrItem.minLevel;
  const key = typeof keyOrItem === 'string' ? keyOrItem : (keyOrItem?.key || keyOrItem?.id || '');
  const tags = typeof keyOrItem === 'object' && Array.isArray(keyOrItem.tags) ? keyOrItem.tags : [];
  const text = (key + " " + (keyOrItem?.label || "") + " " + tags.join(" ")).toLowerCase();

  if (text.includes('candidate') || text.includes('window') || text.includes('threshold') || text.includes('prng') || text.includes('seed') || text.includes('pipeline') || text.includes('diagnostic') || text.includes('override') || text.includes('expert')) {
    return 'expert';
  }
  if (text.includes('governor') || text.includes('approval') || text.includes('parallel') || text.includes('advanced') || text.includes('policy')) {
    return 'advanced';
  }
  if (text.includes('preset') || text.includes('simple') || text.includes('quick')) {
    return 'simple';
  }
  return 'guided';
}


export function isSettingVisibleAtLevel(
  settingMinLevel: SettingsExperienceLevel | undefined,
  selectedLevel: SettingsExperienceLevel
): boolean {
  if (!settingMinLevel) return true;
  const settingRank = EXPERIENCE_LEVEL_HIERARCHY[settingMinLevel] || 1;
  const selectedRank = EXPERIENCE_LEVEL_HIERARCHY[selectedLevel] || 2;
  return settingRank <= selectedRank;
}


export interface SettingsHubSearchOptions {
  scope?: 'all' | 'sectionNames' | 'individualSettings' | 'currentCategory' | 'descriptions' | 'tagsKeywords' | 'current_category' | 'section_names' | 'individual_settings' | SettingsSearchScope | string;
  state?: 'all' | 'changed' | 'default' | 'enabled' | 'disabled' | 'locked' | 'dependencyWarning' | 'conflict';
  currentCategoryTab?: SettingsHubTabId | string;
  feature?: string;
  gameMode?: string;
  gameSettings?: GameSettingsState;
  depReport?: any;
}


export function searchSettingsHub(
  query: string,
  profile?: SmartSettingsProfile,
  level?: SettingsExperienceLevel,
  options?: SettingsHubSearchOptions
): SettingsHubSearchItem[] {
  const normalized = query.trim().toLowerCase();
  const effectiveLevel = level || profile?.interfaceLevel || 'guided';
  const lockedKeys = profile?.lockedSettingKeys || [];
  const lockedCats = profile?.lockedCategories || [];

  const scope = options?.scope || 'all';
  const state = options?.state || 'all';
  const currentCategoryTab = options?.currentCategoryTab;
  const feature = options?.feature;
  const featureLower = feature && feature !== 'all' ? feature.toLowerCase() : null;
  const gameMode = options?.gameMode;
  const gameModeLower = gameMode && gameMode !== 'all' ? gameMode.toLowerCase() : null;
  const currentSettings = options?.gameSettings || DEFAULT_GAME_SETTINGS;
  const depReport = options?.depReport;

  if (rawSearchIndexTarget.length === 0) {
    rawSearchIndexTarget.push(...buildSettingsHubSearchIndex());
  }
  const searchIndex = rawSearchIndexTarget;

  const results: SettingsHubSearchItem[] = [];
  const seenKeys = new Set<string>();

  for (let i = 0; i < searchIndex.length; i++) {
    const item: any = searchIndex[i];

    if ((scope === 'sectionNames' || scope === 'section_names') && !item.isSection) continue;
    if ((scope === 'individualSettings' || scope === 'individual_settings') && item.isSection) continue;
    if ((scope === 'currentCategory' || scope === 'current_category') && currentCategoryTab && item.tab !== currentCategoryTab) continue;

    if (!item.isSection) {
      const itemMinLevel = item.minLevel || (typeof getMinLevelForSetting === 'function' ? getMinLevelForSetting(item) : 'simple');
      if (typeof isSettingVisibleAtLevel === 'function' && !isSettingVisibleAtLevel(itemMinLevel, effectiveLevel)) {
        continue;
      }
    }

    const itemSearchText = item._searchText || '';

    if (featureLower) {
      if (!itemSearchText.includes(featureLower)) continue;
    }

    if (gameModeLower) {
      if (gameMode === 'solo') {
        if (!itemSearchText.includes('solo') && (itemSearchText.includes('team_only') || itemSearchText.includes('multiplayer_only'))) continue;
      } else if (!itemSearchText.includes(gameModeLower)) {
        continue;
      }
    }

    if (state && state !== 'all' && !item.isSection) {
      const key = item.key || item.id;
      const currentValue = currentSettings ? (currentSettings as any)[key] : (DEFAULT_GAME_SETTINGS as any)[key];
      const defaultValue = (DEFAULT_GAME_SETTINGS as any)[key];
      const isChanged = typeof settingsValuesEqual === 'function' ? !settingsValuesEqual(currentValue, defaultValue) : currentValue !== defaultValue;

      if (state === 'changed' && !isChanged) continue;
      if (state === 'default' && isChanged) continue;
      if (state === 'enabled' && currentValue !== true) continue;
      if (state === 'disabled' && currentValue !== false) continue;
      if (state === 'locked') {
        const isLocked = lockedKeys.includes(key) || lockedCats.includes(item.category as SmartSettingsCategory);
        if (!isLocked) continue;
      }
      if (state === 'dependencyWarning') {
        if (!depReport) continue;
        const hasDepWarn = depReport.violations?.some((v: any) => v.settingKey === key || v.dependentMasterKey === key);
        if (!hasDepWarn) continue;
      }
      if (state === 'conflict') {
        if (!depReport) continue;
        const hasConflict = depReport.conflicts?.some((c: any) => c.settingA === key || c.settingB === key);
        if (!hasConflict) continue;
      }
    }

    if (normalized) {
      if (scope === 'descriptions') {
        const meta = SETTINGS_HUB_FIELD_META[item.key || item.id] || item;
        const descText = String(meta.description || item.description || '').toLowerCase();
        if (!descText.includes(normalized)) continue;
      } else if (scope === 'tagsKeywords') {
        const tagsKeywordsStr = ((item.tags || []).join(' ') + ' ' + (item.keywords || '')).toLowerCase();
        if (!tagsKeywordsStr.includes(normalized)) continue;
      } else {
        if (!itemSearchText.includes(normalized)) continue;
      }
    }

    const key = item.key || item.id || 'unknown';
    const category = item.category || item.tab || 'ai';

    let mappedItem: SettingsHubSearchItem;
    if (item.isSection) {
      const sectionMeta = SETTINGS_HUB_SECTION_INDEX.find(s => s.id === item.id);
      const sectionKeywords = item.keywords || sectionMeta?.keywords || '';
      const sectionTitleVal = item.title || item.sectionTitle || sectionMeta?.title || item.label || key;
      mappedItem = {
        key,
        category: item.tab || category,
        title: sectionTitleVal,
        sectionTitle: sectionTitleVal,
        label: item.label || sectionTitleVal,
        description: item.description || `Section in category: ${SETTINGS_HUB_TAB_LABELS[item.tab as SettingsHubTabId] || item.tab || ''}${sectionKeywords ? ' ' + sectionKeywords : ''}`,
        tab: item.tab || 'home',
        sectionId: item.id || key,
        tags: sectionMeta?.tags || ['Section'],
        keywords: sectionKeywords,
        minLevel: 'simple' as SettingsExperienceLevel,
        isSmartManaged: false,
        isLocked: false,
        isOverridden: false,
        isSection: true,
        fieldKeys: sectionMeta?.fieldKeys || []
      };
    } else {
      const isLocked = lockedKeys.includes(key) || lockedCats.includes(category as SmartSettingsCategory);
      const isOverridden = Boolean(profile?.customOverridesDetected);
      const meta = SETTINGS_HUB_FIELD_META[key] || item;
      const currentValue = currentSettings ? (currentSettings as any)[key] : (DEFAULT_GAME_SETTINGS as any)[key];
      const defaultValue = (DEFAULT_GAME_SETTINGS as any)[key];
      const isChanged = typeof settingsValuesEqual === 'function' ? !settingsValuesEqual(currentValue, defaultValue) : currentValue !== defaultValue;

      const hasDepWarn = depReport?.violations?.some((v: any) => v.settingKey === key || v.dependentMasterKey === key) ?? false;
      const hasConflict = depReport?.conflicts?.some((c: any) => c.settingA === key || c.settingB === key) ?? false;

      mappedItem = {
        key,
        category,
        title: item.title,
        sectionTitle: item.sectionTitle,
        label: meta.label || item.label || item.title || key,
        description: meta.description || item.description || item.keywords || '',
        tab: meta.tab || item.tab || 'home',
        sectionId: item.sectionId || key,
        tags: meta.tags || item.tags || [],
        keywords: item.keywords || '',
        minLevel: item.minLevel || (typeof getMinLevelForSetting === 'function' ? getMinLevelForSetting(item) : 'simple'),
        isSmartManaged: item.isSmartManaged ?? true,
        isLocked,
        isOverridden,
        isSection: false,
        fieldKeys: undefined,
        currentValue,
        isChanged,
        hasDependencyWarning: hasDepWarn,
        hasConflict
      };
    }

    const uniqueKey = mappedItem.isSection ? `section_${mappedItem.sectionId}` : mappedItem.key;
    if (!seenKeys.has(uniqueKey)) {
      seenKeys.add(uniqueKey);
      results.push(mappedItem);
    }
  }

  return results;
}


export interface SmartSettingsSummaryStats {
  managedCount: number;
  overriddenCount: number;
  lockedCount: number;
  unresolvedConflictsCount: number;
  safeLiveChangesCount: number;
  deferredUnsafeChangesCount: number;
}


export interface DeveloperDiagnosticsWidgetProps {
  onOpenModal?: () => void;
}

export type UiState = UIState;

