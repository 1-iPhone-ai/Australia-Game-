// Not part of the game: nothing uses this code. Kept from V11.1 until the retire list of V12.1 is settled.

export const UnifiedModalWrapper: React.FC<UnifiedModalWrapperProps> = ({
  surfaceId,
  title,
  subtitle,
  badge,
  isOpen,
  onClose,
  gameSettings,
  children,
  footer,
  headerExtra,
  customSizeMode
}) => {
  if (!isOpen) return null;

  const mode = customSizeMode || getEffectiveModalSizeMode(surfaceId, gameSettings);
  const sizeClasses = getModalSizeClasses(mode);
  const zIndex = globalUISurfaceManager.getZIndex(surfaceId);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity animate-fadeIn"
      style={{ zIndex }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`modal-title-${surfaceId}`}
    >
      <div
        className={`bg-slate-900 border border-slate-700/80 text-slate-100 rounded-xl shadow-2xl flex flex-col overflow-hidden ${sizeClasses.container}`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-slate-900/95 border-b border-slate-800 backdrop-blur">
          <div className="flex items-center gap-3 overflow-hidden pr-2">
            <h2 id={`modal-title-${surfaceId}`} className="text-lg font-bold text-slate-100 truncate">
              {title}
            </h2>
            {badge && <div className="shrink-0">{badge}</div>}
            {subtitle && <span className="text-xs text-slate-400 truncate hidden sm:inline">{subtitle}</span>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {headerExtra}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors font-bold text-lg leading-none"
              aria-label="Close AI Command Center Modal"
            >
              ✕
            </button>
          </div>
        </div>

        <div className={`p-5 space-y-4 ${sizeClasses.body}`}>
          {children}
        </div>

        {footer && (
          <div className="sticky bottom-0 z-10 px-5 py-3 bg-slate-950/90 border-t border-slate-800/80 backdrop-blur flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};


export const PRIORITY_TIER_Z_INDEX_MAP = COLLISION_PRIORITY_RANK_MAP;


export function getPriorityTierZIndex(tierNumber: number): number {
  const tierDef = PRIORITY_TIERS.find(t => t.tier === tierNumber);
  return tierDef ? (tierDef.collisionRank ?? tierDef.canonicalZIndex ?? 500) : 500;
}


export interface ResolvedLayerPosition {
  surfaceId: string;
  tier: number;
  collisionRank: number;
  canonicalZIndex?: number;
  finalZIndex: number;
  stackOffset: number;
  relocationTarget?: string;
  isRelocated: boolean;
  viewportConflict: boolean;
}


export function resolveLayerPosition(
  surfaceId: string,
  tierNumber: number,
  stackIndex: number = 0,
  hasConflict: boolean = false
): ResolvedLayerPosition {
  const tierDef = PRIORITY_TIERS.find(t => t.tier === tierNumber) || PRIORITY_TIERS.find(t => t.tier === 5) || PRIORITY_TIERS[0];
  const rank = tierDef.collisionRank ?? tierDef.canonicalZIndex ?? 500;
  const stackOffset = stackIndex * 5;
  const finalZIndex = rank + stackOffset;

  return {
    surfaceId,
    tier: tierDef.tier,
    collisionRank: rank,
    canonicalZIndex: rank,
    finalZIndex,
    stackOffset,
    relocationTarget: hasConflict && tierDef.relocationRule !== 'Fixed / Non-relocatable' && tierDef.relocationRule !== 'never' ? tierDef.relocationRule : undefined,
    isRelocated: hasConflict && tierDef.relocationRule !== 'Fixed / Non-relocatable' && tierDef.relocationRule !== 'never',
    viewportConflict: hasConflict,
  };
}


export interface UiPriorityRegistryEngine {
  registerSurface: (surfaceId: string, tier: number) => void;
  unregisterSurface: (surfaceId: string) => void;
  resolveSurfacePosition: (surfaceId: string) => ResolvedLayerPosition | undefined;
  resolveAllPositions: () => ResolvedLayerPosition[];
  detectConflicts: () => Array<{ surfaceA: string; surfaceB: string; tier: number }>;
  relocateConflictingSurfaces: () => Map<string, string>;
  getSurfaceZIndex: (surfaceId: string) => number;
  getSurfaceCollisionRank: (surfaceId: string) => number;
}


export function createUiPriorityRegistryEngine(): UiPriorityRegistryEngine {
  const registeredSurfaces = new Map<string, number>();

  const detectConflicts = (): Array<{ surfaceA: string; surfaceB: string; tier: number }> => {
    const conflicts: Array<{ surfaceA: string; surfaceB: string; tier: number }> = [];
    const entries = Array.from(registeredSurfaces.entries());
    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        const [idA, tierA] = entries[i];
        const [idB, tierB] = entries[j];
        if (tierA === tierB) {
          conflicts.push({ surfaceA: idA, surfaceB: idB, tier: tierA });
        }
      }
    }
    return conflicts;
  };

  const relocateConflictingSurfaces = (): Map<string, string> => {
    const relocations = new Map<string, string>();
    const conflicts = detectConflicts();
    const conflictSet = new Set<string>();
    for (const c of conflicts) {
      conflictSet.add(c.surfaceA);
      conflictSet.add(c.surfaceB);
    }
    for (const surfaceId of conflictSet) {
      const tier = registeredSurfaces.get(surfaceId);
      if (tier !== undefined) {
        const pos = resolveLayerPosition(surfaceId, tier, 0, true);
        if (pos.isRelocated && pos.relocationTarget) {
          relocations.set(surfaceId, pos.relocationTarget);
        }
      }
    }
    return relocations;
  };

  return {
    registerSurface: (surfaceId: string, tier: number) => {
      registeredSurfaces.set(surfaceId, tier);
    },
    unregisterSurface: (surfaceId: string) => {
      registeredSurfaces.delete(surfaceId);
    },
    resolveSurfacePosition: (surfaceId: string): ResolvedLayerPosition | undefined => {
      const tier = registeredSurfaces.get(surfaceId);
      if (tier === undefined) return undefined;

      let stackIndex = 0;
      for (const [id, t] of registeredSurfaces.entries()) {
        if (id === surfaceId) break;
        if (t === tier) stackIndex++;
      }

      const conflicts = detectConflicts();
      const hasConflict = conflicts.some(c => c.surfaceA === surfaceId || c.surfaceB === surfaceId);
      return resolveLayerPosition(surfaceId, tier, stackIndex, hasConflict);
    },
    resolveAllPositions: (): ResolvedLayerPosition[] => {
      const positions: ResolvedLayerPosition[] = [];
      const conflicts = detectConflicts();
      const tierCounts = new Map<number, number>();

      for (const [surfaceId, tier] of registeredSurfaces.entries()) {
        const stackIndex = tierCounts.get(tier) || 0;
        tierCounts.set(tier, stackIndex + 1);
        const hasConflict = conflicts.some(c => c.surfaceA === surfaceId || c.surfaceB === surfaceId);
        positions.push(resolveLayerPosition(surfaceId, tier, stackIndex, hasConflict));
      }

      return positions;
    },
    detectConflicts,
    relocateConflictingSurfaces,
    getSurfaceZIndex: (surfaceId: string): number => {
      const tier = registeredSurfaces.get(surfaceId);
      if (tier === undefined) return 500;
      const pos = resolveLayerPosition(surfaceId, tier);
      return pos.finalZIndex;
    },
    getSurfaceCollisionRank: (surfaceId: string): number => {
      const tier = registeredSurfaces.get(surfaceId);
      if (tier === undefined) return 500;
      const tierDef = PRIORITY_TIERS.find(t => t.tier === tier) || PRIORITY_TIERS.find(t => t.tier === 5);
      return tierDef ? (tierDef.collisionRank ?? tierDef.canonicalZIndex ?? 500) : 500;
    },
  };
}


export const DeveloperDiagnosticsWidget: React.FC<DeveloperDiagnosticsWidgetProps> = ({ onOpenModal }) => {
  const widgetId = "developer_diagnostics_widget";
  const managerState = useGlobalUISurfaceManager();
  if (managerState.activeBlockingModal !== null || globalUISurfaceManager.isWidgetSuppressed(widgetId)) return null;
  const bounds = managerState.surfaceBounds[widgetId];
  const relocatedPos = bounds?.isRelocated ? bounds.relocatedPos : undefined;

  return (
    <div
      style={{
        zIndex: globalUISurfaceManager.getZIndex(widgetId),
        ...(relocatedPos ? { position: 'fixed', left: `${relocatedPos.x}px`, top: `${relocatedPos.y}px`, bottom: 'auto', right: 'auto' } : {})
      }}
      className="fixed bottom-20 left-4 inline-flex items-center gap-2 p-2 bg-slate-900/90 text-slate-200 border border-slate-700 rounded-lg shadow-lg text-xs"
    >
      <button
        type="button"
        onClick={onOpenModal}
        className="flex items-center gap-1 font-mono hover:text-white"
      >
        <span>🛠️ Dev Diagnostics</span>
      </button>
      <WidgetConflictStatusOverlay widgetId={widgetId} />
    </div>
  );
};


export function getGlobalUISurfaceManager(): GlobalUISurfaceManager {
  return globalUISurfaceManager;
}

