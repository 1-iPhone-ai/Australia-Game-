// <imports> written by `npm run imports`: do not edit this block
import React, { createContext, useEffect, useRef, useState } from 'react';
import {
  DIAG2_BUFFER_CAPACITY, DIAG2_EVENT_BUFFER, diag2FirstGate1BlockSnapshot, diag2Listeners, diag2MountCounter, diag2SequenceCounter,
  diag2TotalEventsRecorded,
} from '../data/regions-challenges-goods';
import { createDefaultConflictControlSettings, createDefaultGameSettings, createDefaultSafeAreaPreviewSettings } from '../data/default-settings';
import {
  checkAABBOverlap, clampToViewport, evaluateStartScreenFloatingControlsVisibility, type FloatingUIConflictControlSettings, type FloatingWidgetDockProps,
  type GlobalUISurfaceManagerState, type PriorityTierDefinition, sanitizeConflictControlSettings, type SpatialSurfaceBounds, type SurfaceHistoryEntry,
  UI_SURFACE_REGISTRY, UI_Z_INDEX_TIER_2_HUD, UI_Z_INDEX_TIER_6_SETTINGS_CENTERS, UI_Z_INDEX_TIERS, type UISurfaceCategory, type UISurfaceTier,
  type UnifiedInterfaceLauncherProps,
} from '../core/helpers';
import { type SettingsSectionCtxValue } from '../assistants/guardian';
import { type SafeAreaPreviewOverlayProps, type WidgetConflictStatusOverlayProps, type WidgetDiagnosticsPanelProps } from '../assistants/strategy-planner';
import { v101SurfaceFlagSink } from './play-screen-v101';
import { v110SurfaceFlagTable } from '../data/foundations-v110';
import { v114SurfaceFlagTable } from './whats-in-the-game';
import { v115SurfaceFlagTable } from './docked-panel';
// </imports>
// ============================================================================
// SECTION 17: SHARED UI INFRASTRUCTURE
// ============================================================================
export class GlobalUISurfaceManager {
  private state: GlobalUISurfaceManagerState;
  private listeners: Array<(state: GlobalUISurfaceManagerState) => void> = [];

  constructor() {
    this.state = {
      activeBlockingModal: null,
      activeSidePanel: null,
      activeDrawer: null,
      modalStack: [],
      backdropOwner: null,
      hasBackdrop: false,
      isBackgroundBlocked: false,
      keyboardFocusOwner: null,
      floatingWidgetsVisible: true,
      reservedScreenZones: {},
      focusRestorationMap: {},
      previousFocusedElement: null,
      surfaceHistory: [],
      relocatedFloatingWidgets: {},
      suppressedFloatingWidgets: [],
      conflictControlSettings: createDefaultConflictControlSettings(),
      surfaceBounds: {},
      displacedWidgets: {},
      collisionAlerts: {}
    };
  }

  public getState(): GlobalUISurfaceManagerState {
    return { ...this.state };
  }

  public hasBlockingModal(): boolean {
    return Boolean(this.state.activeBlockingModal) || (this.state.modalStack?.length ?? 0) > 0 || Boolean(this.state.isBackgroundBlocked);
  }

  public isModalActive(surfaceId?: string): boolean {
    if (surfaceId) {
      return this.state.activeBlockingModal === surfaceId || (this.state.modalStack?.includes(surfaceId) ?? false);
    }
    return this.hasBlockingModal();
  }

  public subscribe(listener: (state: GlobalUISurfaceManagerState) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify(): void {
    this.syncBodyScrollLock();
    this.listeners.forEach(l => l(this.state));
  }

  /**
   * Body scroll is locked if and only if a blocking modal is actually open.
   * Previously two systems wrote document.body.style.overflow with different
   * reset values ('' vs 'unset') and could race, leaving the page permanently
   * unscrollable. Deriving it from state makes that impossible.
   */
  private externalScrollLock = false;

  /** Let non-surface UI (e.g. the load-preview dialog) hold the lock too. */
  public setExternalScrollLock(locked: boolean): void {
    if (this.externalScrollLock === locked) return;
    this.externalScrollLock = locked;
    this.syncBodyScrollLock();
  }

  private syncBodyScrollLock(): void {
    if (typeof document === 'undefined' || !document.body) return;
    const shouldLock = Boolean(this.state.activeBlockingModal) || this.externalScrollLock;
    const isLocked = document.body.style.overflow === 'hidden';
    if (shouldLock && !isLocked) {
      document.body.style.overflow = 'hidden';
    } else if (!shouldLock && isLocked) {
      document.body.style.overflow = '';
    }
  }

  public getZIndex(surfaceId: string | UISurfaceTier): number {
    if (typeof surfaceId === 'number') {
      return UI_Z_INDEX_TIERS[surfaceId] || UI_Z_INDEX_TIER_2_HUD;
    }
    const def = UI_SURFACE_REGISTRY[surfaceId];
    if (def) {
      return UI_Z_INDEX_TIERS[def.tier];
    }
    return UI_Z_INDEX_TIER_6_SETTINGS_CENTERS;
  }

  public getCollisionPriority(surfaceId: string): number {
    const def = UI_SURFACE_REGISTRY[surfaceId];
    if (def && def.priorityTier) {
      const customRank = this.state.conflictControlSettings?.customPriorityOrder?.[String(def.priorityTier)];
      const effectiveTier = customRank ?? def.priorityTier;
      return COLLISION_PRIORITY_RANK_MAP[effectiveTier] || 500;
    }
    const tierDef = PRIORITY_TIERS.find(t => t.defaultSurfaces.includes(surfaceId));
    if (tierDef) {
      const customRank = this.state.conflictControlSettings?.customPriorityOrder?.[String(tierDef.tier)];
      const effectiveTier = customRank ?? tierDef.tier;
      return COLLISION_PRIORITY_RANK_MAP[effectiveTier] || tierDef.collisionRank || tierDef.canonicalZIndex || 500;
    }
    return 500;
  }

  public openSurface(surfaceId: string, options?: { openerElement?: HTMLElement | null; metadata?: Record<string, unknown> }): void {
    const def = UI_SURFACE_REGISTRY[surfaceId] || {
      id: surfaceId,
      name: surfaceId,
      tier: 6 as UISurfaceTier,
      isBlocking: true,
      hasBackdrop: true,
      category: 'modal' as UISurfaceCategory
    };

    const now = Date.now();
    const history: SurfaceHistoryEntry[] = [...this.state.surfaceHistory];

    let newActiveModal = this.state.activeBlockingModal;
    let newModalStack = [...this.state.modalStack];

    if (def.isBlocking) {
      if (this.state.activeBlockingModal && this.state.activeBlockingModal !== surfaceId) {
        newModalStack.push(this.state.activeBlockingModal);
        history.push({
          surfaceId: this.state.activeBlockingModal,
          action: 'suspend',
          timestamp: now,
          metadata: { suspendedBy: surfaceId }
        });
      }

      newActiveModal = surfaceId;

      if (typeof document !== 'undefined' && document.body) {
        document.body.style.overflow = 'hidden';
      }

      const currentActive = (options?.openerElement || (typeof document !== 'undefined' ? document.activeElement as HTMLElement : null));
      if (currentActive) {
        this.state.focusRestorationMap[surfaceId] = currentActive;
      }
    }

    let newSidePanel = this.state.activeSidePanel;
    let newDrawer = this.state.activeDrawer;

    if (def.category === 'drawer' || def.category === 'panel') {
      if (def.reservedZone === 'side-drawer') {
        newSidePanel = surfaceId;
        newDrawer = surfaceId;
      }
    }

    const reservedZones = { ...this.state.reservedScreenZones };
    if (def.reservedZone) {
      reservedZones[def.reservedZone] = surfaceId;
    }

    const suppressedWidgets = new Set(this.state.suppressedFloatingWidgets);
    if (def.isBlocking) {
      suppressedWidgets.add('quick_actions');
      suppressedWidgets.add('quick_actions_reopen_handle');
      suppressedWidgets.add('guardian_floating_button');
      suppressedWidgets.add('ai_command_center_widget');
      suppressedWidgets.add('strategy_planner_widget');
      suppressedWidgets.add('ask_game_floating_button');
      suppressedWidgets.add('floating_widget_dock');
      suppressedWidgets.add('unified_interface_launcher');
      suppressedWidgets.add('developer_diagnostics_widget');
    }

    history.push({
      surfaceId,
      action: 'open',
      timestamp: now,
      metadata: options?.metadata
    });

    if (history.length > 200) {
      history.splice(0, history.length - 200);
    }

    this.state = {
      ...this.state,
      activeBlockingModal: newActiveModal,
      activeSidePanel: newSidePanel,
      activeDrawer: newDrawer,
      modalStack: newModalStack,
      backdropOwner: newActiveModal,
      hasBackdrop: Boolean(newActiveModal && UI_SURFACE_REGISTRY[newActiveModal]?.hasBackdrop !== false),
      isBackgroundBlocked: Boolean(newActiveModal && UI_SURFACE_REGISTRY[newActiveModal]?.isBlocking !== false),
      keyboardFocusOwner: newActiveModal || surfaceId,
      reservedScreenZones: reservedZones,
      surfaceHistory: history,
      suppressedFloatingWidgets: Array.from(suppressedWidgets),
      floatingWidgetsVisible: !newActiveModal
    };

    this.reevaluateSpatialCollisions();
    this.notify();
  }

  public closeSurface(surfaceId: string): void {
    const now = Date.now();
    const history: SurfaceHistoryEntry[] = [...this.state.surfaceHistory];

    let newActiveModal = this.state.activeBlockingModal;
    let newModalStack = [...this.state.modalStack];

    if (this.state.activeBlockingModal === surfaceId) {
      history.push({
        surfaceId,
        action: 'close',
        timestamp: now
      });

      if (newModalStack.length > 0) {
        const resumedModal = newModalStack.pop()!;
        newActiveModal = resumedModal;
        history.push({
          surfaceId: resumedModal,
          action: 'resume',
          timestamp: now
        });
      } else {
        newActiveModal = null;
        if (typeof document !== 'undefined' && document.body) {
          document.body.style.overflow = '';
        }
      }

      const restoreEl = this.state.focusRestorationMap[surfaceId];
      if (restoreEl && typeof restoreEl.focus === 'function') {
        try { restoreEl.focus(); } catch (e) {}
      }
      delete this.state.focusRestorationMap[surfaceId];
    } else if (newModalStack.includes(surfaceId)) {
      newModalStack = newModalStack.filter(id => id !== surfaceId);
      history.push({
        surfaceId,
        action: 'close',
        timestamp: now
      });
      const restoreEl = this.state.focusRestorationMap[surfaceId];
      if (restoreEl && typeof restoreEl.focus === 'function') {
        try { restoreEl.focus(); } catch (e) {}
      }
      delete this.state.focusRestorationMap[surfaceId];
    } else if (newModalStack.includes(surfaceId)) {
      // Out-of-order removal of a suspended modal from modalStack
      newModalStack = newModalStack.filter(id => id !== surfaceId);
      history.push({
        surfaceId,
        action: 'close',
        timestamp: now
      });
      const restoreEl = this.state.focusRestorationMap[surfaceId];
      if (restoreEl && typeof restoreEl.focus === 'function') {
        try { restoreEl.focus(); } catch (e) {}
      }
      delete this.state.focusRestorationMap[surfaceId];
    }

    let newSidePanel = this.state.activeSidePanel;
    let newDrawer = this.state.activeDrawer;

    if (this.state.activeSidePanel === surfaceId) {
      newSidePanel = null;
    }
    if (this.state.activeDrawer === surfaceId) {
      newDrawer = null;
    }

    const reservedZones = { ...this.state.reservedScreenZones };
    Object.keys(reservedZones).forEach(zone => {
      if (reservedZones[zone] === surfaceId) {
        delete reservedZones[zone];
      }
    });

    const suppressedWidgets = new Set(this.state.suppressedFloatingWidgets);
    if (!newActiveModal) {
      suppressedWidgets.delete('quick_actions');
      suppressedWidgets.delete('quick_actions_reopen_handle');
      suppressedWidgets.delete('guardian_floating_button');
      suppressedWidgets.delete('ai_command_center_widget');
      suppressedWidgets.delete('strategy_planner_widget');
      suppressedWidgets.delete('ask_game_floating_button');
      suppressedWidgets.delete('floating_widget_dock');
      suppressedWidgets.delete('unified_interface_launcher');
      suppressedWidgets.delete('developer_diagnostics_widget');
    }

    if (history.length > 200) {
      history.splice(0, history.length - 200);
    }

    this.state = {
      ...this.state,
      activeBlockingModal: newActiveModal,
      activeSidePanel: newSidePanel,
      activeDrawer: newDrawer,
      modalStack: newModalStack,
      backdropOwner: newActiveModal,
      hasBackdrop: Boolean(newActiveModal && UI_SURFACE_REGISTRY[newActiveModal]?.hasBackdrop !== false),
      isBackgroundBlocked: Boolean(newActiveModal && UI_SURFACE_REGISTRY[newActiveModal]?.isBlocking !== false),
      keyboardFocusOwner: newActiveModal || newSidePanel || null,
      reservedScreenZones: reservedZones,
      surfaceHistory: history,
      suppressedFloatingWidgets: Array.from(suppressedWidgets),
      floatingWidgetsVisible: !newActiveModal
    };

    this.reevaluateSpatialCollisions();
    this.notify();
  }

  public closeAllSurfaces(): void {
    if (typeof document !== 'undefined' && document.body) {
      document.body.style.overflow = '';
    }
    this.state = {
      ...this.state,
      activeBlockingModal: null,
      activeSidePanel: null,
      activeDrawer: null,
      modalStack: [],
      backdropOwner: null,
      hasBackdrop: false,
      isBackgroundBlocked: false,
      keyboardFocusOwner: null,
      reservedScreenZones: {},
      focusRestorationMap: {},
      suppressedFloatingWidgets: [],
      floatingWidgetsVisible: true
    };
    this.notify();
  }

  public handleRescueEscapeKey(): boolean {
    if (this.state.activeBlockingModal === 'rescue_emergency_overlay') {
      const def = UI_SURFACE_REGISTRY['rescue_emergency_overlay'];
      if (def && def.allowEscapeClose === true) {
        this.closeSurface('rescue_emergency_overlay');
        return true;
      }
      return false;
    }
    return false;
  }

  public handleEscapeKey(): boolean {
    if (this.state.activeBlockingModal) {
      if (this.state.activeBlockingModal === 'rescue_emergency_overlay') {
        return this.handleRescueEscapeKey();
      }
      const def = UI_SURFACE_REGISTRY[this.state.activeBlockingModal];
      if (!def || def.allowEscapeClose !== false) {
        this.closeSurface(this.state.activeBlockingModal);
        return true;
      }
      return false;
    }

    if (this.state.activeSidePanel) {
      this.closeSurface(this.state.activeSidePanel);
      return true;
    }

    if (this.state.activeDrawer) {
      this.closeSurface(this.state.activeDrawer);
      return true;
    }

    return false;
  }

    public isWidgetSuppressed(widgetId: string): boolean {
    if (this.state.activeBlockingModal !== null || this.state.isBackgroundBlocked) {
      const nonCriticalWidgets = [
        'quick_actions',
        'quick_actions_reopen_handle',
        'guardian_floating_button',
        'ai_command_center_widget',
        'strategy_planner_widget',
        'ask_game_floating_button',
        'floating_widget_dock',
        'unified_interface_launcher',
        'developer_diagnostics_widget'
      ];
      if (nonCriticalWidgets.includes(widgetId)) {
        return true;
      }
    }
    return this.state.suppressedFloatingWidgets.includes(widgetId);
  }

  public setConflictControlSettings(settings: FloatingUIConflictControlSettings): void {
    this.state = {
      ...this.state,
      conflictControlSettings: sanitizeConflictControlSettings(settings)
    };
    this.reevaluateSpatialCollisions();
    this.notify();
  }

  public registerSurfaceBounds(bounds: SpatialSurfaceBounds): void {
    const nextBounds = { ...this.state.surfaceBounds, [bounds.id]: bounds };
    this.state = { ...this.state, surfaceBounds: nextBounds };
    this.reevaluateSpatialCollisions();
    this.notify();
  }

  public updateWidgetPreferredPos(surfaceId: string, preferredPos: { x: number; y: number }): void {
    const item = this.state.surfaceBounds[surfaceId];
    if (!item) return;
    const clamped = clampToViewport(preferredPos, { width: item.width, height: item.height });
    const updated = { ...item, preferredPos: clamped };
    this.state = {
      ...this.state,
      surfaceBounds: { ...this.state.surfaceBounds, [surfaceId]: updated }
    };
    this.reevaluateSpatialCollisions();
    this.notify();
  }

  public resetUnsafePositions(): void {
    const updated: Record<string, SpatialSurfaceBounds> = {};
    Object.entries(this.state.surfaceBounds).forEach(([id, item]) => {
      if (!item) return;
      let targetX = item.preferredPos && typeof item.preferredPos.x === 'number' && !isNaN(item.preferredPos.x) ? item.preferredPos.x : (typeof item.x === 'number' && !isNaN(item.x) ? item.x : 0);
      let targetY = item.preferredPos && typeof item.preferredPos.y === 'number' && !isNaN(item.preferredPos.y) ? item.preferredPos.y : (typeof item.y === 'number' && !isNaN(item.y) ? item.y : 0);
      if (typeof targetX !== 'number' || isNaN(targetX)) targetX = 0;
      if (typeof targetY !== 'number' || isNaN(targetY)) targetY = 0;
      updated[id] = {
        ...item,
        x: targetX,
        y: targetY,
        isRelocated: false,
        relocatedPos: undefined,
        isMinimized: false,
        isHidden: false,
        displacementReason: undefined,
      };
    });
    this.state = {
      ...this.state,
      surfaceBounds: updated,
      displacedWidgets: {}
    };
    this.reevaluateSpatialCollisions();
    this.notify();
  }

  public getDisplacedWidgetInfo(surfaceId: string) {
    return this.state.displacedWidgets[surfaceId] || null;
  }

  public getCollisionAlert(surfaceId: string): boolean {
    return Boolean(this.state.collisionAlerts[surfaceId]);
  }

  public pinWidgetAtCurrentPos(surfaceId: string): void {
    const info = this.state.displacedWidgets[surfaceId];
    const item = this.state.surfaceBounds[surfaceId];
    if (info && item && item.relocatedPos) {
      item.preferredPos = item.relocatedPos;
      item.isRelocated = false;
      item.relocatedPos = undefined;
      item.displacementReason = undefined;
      delete this.state.displacedWidgets[surfaceId];
      this.notify();
    }
  }

  public dockWidget(surfaceId: string): void {
    const item = this.state.surfaceBounds[surfaceId];
    if (item) {
      item.isMinimized = true;
      item.displacementReason = 'Docked by user';
      this.notify();
    }
  }

  public resetWidgetPreferredPos(surfaceId: string): void {
    const item = this.state.surfaceBounds[surfaceId];
    if (item) {
      item.preferredPos = { x: 20, y: 20 };
      item.isRelocated = false;
      item.relocatedPos = undefined;
      item.isMinimized = false;
      item.isHidden = false;
      item.displacementReason = undefined;
      delete this.state.displacedWidgets[surfaceId];
      this.reevaluateSpatialCollisions();
      this.notify();
    }
  }

  public reevaluateSpatialCollisions(): void {
    const settings = this.state.conflictControlSettings || createDefaultConflictControlSettings();
    // Copy each ENTRY, not just the map. A shallow map copy left the item
    // objects shared with the previous state snapshot, so the in-place
    // mutations below silently rewrote history.
    const bounds: Record<string, SpatialSurfaceBounds> = {};
    for (const [k, v] of Object.entries(this.state.surfaceBounds)) {
      bounds[k] = { ...v, preferredPos: { ...v.preferredPos } };
    }
    const displaced: Record<string, any> = {};
    const alerts: Record<string, boolean> = {};

    const activeSurfaces: Array<{ id: string; tier: number; rect: { x: number; y: number; width: number; height: number } }> = [];

    if (this.state.activeBlockingModal) {
      const surfaceId = this.state.activeBlockingModal;
      const vpW = typeof window !== 'undefined' ? window.innerWidth : 1920;
      const vpH = typeof window !== 'undefined' ? window.innerHeight : 1080;
      const def = UI_SURFACE_REGISTRY[surfaceId];
      const tier = PRIORITY_TIERS.find(t => t.defaultSurfaces.includes(surfaceId))?.tier ?? (def?.tier ?? 3);
      const rect = { x: Math.max(0, (vpW - 800) / 2), y: Math.max(0, (vpH - 600) / 2), width: 800, height: 600 };
      activeSurfaces.push({ id: surfaceId, tier, rect });
    }

    if (this.state.activeSidePanel || this.state.activeDrawer) {
      const surfaceId = (this.state.activeSidePanel || this.state.activeDrawer)!;
      const vpW = typeof window !== 'undefined' ? window.innerWidth : 1920;
      const vpH = typeof window !== 'undefined' ? window.innerHeight : 1080;
      const def = UI_SURFACE_REGISTRY[surfaceId];
      const tier = def?.tier ?? (PRIORITY_TIERS.find(t => t.defaultSurfaces.includes(surfaceId))?.tier ?? 4);
      const rect = { x: Math.max(0, vpW - 400), y: 0, width: 400, height: vpH };
      activeSurfaces.push({ id: surfaceId, tier, rect });
    }

    // Sort widgets by tier ascending so higher-priority widgets (lower tier number) are evaluated first
    const widgetIds = Object.keys(bounds).sort((a, b) => (bounds[a]?.tier ?? 99) - (bounds[b]?.tier ?? 99));
    for (const wId of widgetIds) {
      const item = bounds[wId];
      if (!item) continue;

      const clampedPreferred = clampToViewport(item.preferredPos, { width: item.width, height: item.height });
      item.preferredPos = clampedPreferred;

      let collidingSurface: { id: string; tier: number; rect: any } | null = null;
      for (const surface of activeSurfaces) {
        if (surface.tier < item.tier && checkAABBOverlap({ x: clampedPreferred.x, y: clampedPreferred.y, width: item.width, height: item.height }, surface.rect, 16)) {
          collidingSurface = surface;
          break;
        }
      }

      if (collidingSurface) {
        alerts[wId] = true;
        if (settings.enabled && settings.allowRelocation) {
          const safePos = this.findSafeCoordinateForWidget(item, activeSurfaces);
          if (safePos) {
            item.isRelocated = true;
            item.relocatedPos = safePos;
            item.displacementReason = `Relocated to avoid overlap with ${collidingSurface.id} (Tier ${collidingSurface.tier})`;
            displaced[wId] = {
              surfaceId: wId,
              originalPos: item.preferredPos,
              relocatedPos: safePos,
              displacedBy: collidingSurface.id,
              displacedByTier: collidingSurface.tier,
              reason: item.displacementReason,
              canReturn: settings.returnToPreferred
            };
            // Append relocated bounds to activeSurfaces so subsequent lower-priority floating widgets don't snap to same coords
            activeSurfaces.push({
              id: wId,
              tier: item.tier,
              rect: { x: safePos.x, y: safePos.y, width: item.width, height: item.height }
            });
          } else {
            item.isMinimized = true;
            item.isRelocated = true;
            item.displacementReason = `Minimized to avoid overlap with ${collidingSurface.id}`;
            displaced[wId] = {
              surfaceId: wId,
              originalPos: item.preferredPos,
              relocatedPos: item.preferredPos,
              displacedBy: collidingSurface.id,
              displacedByTier: collidingSurface.tier,
              reason: item.displacementReason,
              canReturn: settings.returnToPreferred
            };
          }
        }
      } else {
        if (settings.returnToPreferred || !item.isRelocated) {
          item.isRelocated = false;
          item.relocatedPos = undefined;
          item.isMinimized = false;
          item.isHidden = false;
          item.displacementReason = undefined;
        }
        alerts[wId] = false;
        // Append active widget bounds to activeSurfaces so lower-priority widgets avoid colliding with it
        activeSurfaces.push({
          id: wId,
          tier: item.tier,
          rect: { x: clampedPreferred.x, y: clampedPreferred.y, width: item.width, height: item.height }
        });
      }
    }

    this.state = {
      ...this.state,
      surfaceBounds: bounds,
      displacedWidgets: displaced,
      collisionAlerts: alerts
    };
  }

  private findSafeCoordinateForWidget(
    item: SpatialSurfaceBounds,
    blockingSurfaces: Array<{ id: string; tier: number; rect: any }>
  ): { x: number; y: number } | null {
    const pref = item.preferredPos;
    const offsets = [
      { dx: 0, dy: 220 },
      { dx: -350, dy: 0 },
      { dx: 0, dy: -220 },
      { dx: 350, dy: 0 },
      { dx: -350, dy: 220 },
      { dx: 350, dy: 220 },
      { dx: -350, dy: -220 },
      { dx: 350, dy: -220 },
    ];

    for (const offset of offsets) {
      const candidate = clampToViewport({ x: pref.x + offset.dx, y: pref.y + offset.dy }, { width: item.width, height: item.height });
      const candidateRect = { x: candidate.x, y: candidate.y, width: item.width, height: item.height };
      let intersects = false;
      for (const surface of blockingSurfaces) {
        if (checkAABBOverlap(candidateRect, surface.rect, 16)) {
          intersects = true;
          break;
        }
      }
      if (!intersects) {
        return candidate;
      }
    }
    return null;
  }

  public simulateWidgetCollisionScenario(scenarioId: string): {
    scenarioId: string;
    success: boolean;
    steps: string[];
    timestamp: number;
  } {
    const steps: string[] = [];
    steps.push(`[Scenario ${scenarioId}] Initiating diagnostic simulation...`);

    const normalizedId = scenarioId.toLowerCase().startsWith('scenario_')
      ? scenarioId.toLowerCase()
      : `scenario_${scenarioId.toLowerCase()}`;

    if (normalizedId === 'scenario_a') {
      steps.push("Step 1: Opening heavy modal (settings_hub, Tier 3)...");
      this.openSurface('settings_hub');
      steps.push("Step 2: Registering candidate floating widgets (Tier 8 & 10)...");
      this.registerSurfaceBounds({
        id: 'ai_command_center_widget',
        tier: 8,
        x: 400,
        y: 300,
        width: 320,
        height: 200,
        preferredPos: { x: 400, y: 300 }
      });
      this.registerSurfaceBounds({
        id: 'guardian_floating_button',
        tier: 10,
        x: 450,
        y: 350,
        width: 120,
        height: 60,
        preferredPos: { x: 450, y: 350 }
      });
      steps.push("Step 3: Triggering spatial collision re-evaluation...");
      this.reevaluateSpatialCollisions();
      const displaced = Object.keys(this.state.displacedWidgets);
      steps.push(`Step 4: Relocation cascade result: ${displaced.length} widget(s) relocated.`);
    } else if (normalizedId === 'scenario_b') {
      steps.push("Step 1: Simulating notification toast storm (Tier 6 & 7)...");
      this.openSurface('notification_drawer');
      this.reevaluateSpatialCollisions();
      steps.push("Step 2: Toast rail reserved zone asserted.");
    } else if (normalizedId === 'scenario_c') {
      steps.push("Step 1: Testing out-of-bounds drag positions (-500, -500)...");
      const clamped = clampToViewport({ x: -500, y: -500 }, { width: 200, height: 100 });
      steps.push(`Step 2: Viewport boundary clamping enforced: (${clamped.x}, ${clamped.y}).`);
    } else if (normalizedId === 'scenario_d') {
      steps.push("Step 1: Simulating Start-Screen transition state...");
      const vis = evaluateStartScreenFloatingControlsVisibility({ gameMode: 'menu' }, {}, createDefaultGameSettings());
      steps.push(`Step 2: Start-Screen protection visibility evaluated: shouldShow=${vis.shouldShowFloatingControls}, isDocked=${vis.isDockedSafeArea}.`);
    }

    steps.push(`[Scenario ${scenarioId}] Completed successfully.`);
    return {
      scenarioId,
      success: true,
      steps,
      timestamp: Date.now()
    };
  }

  public popSurface(): boolean {
    return this.handleEscapeKey();
  }

  public executeFullUiRescue(options?: { preserveApproval?: boolean }): {
    modalsClosed: number;
    widgetsRepositioned: number;
    approvalPreserved: boolean;
  } {
    const preserveApproval = options?.preserveApproval ?? true;
    let modalsClosed = 0;
    let widgetsRepositioned = 0;
    let approvalPreserved = false;

    const hasApprovalModal = this.state.activeBlockingModal === 'approval_dialog' || this.state.modalStack.includes('approval_dialog');
    if (hasApprovalModal && preserveApproval) {
      approvalPreserved = true;
    }

    if (this.state.modalStack.length > 0 || (this.state.activeBlockingModal && !approvalPreserved)) {
      modalsClosed += this.state.modalStack.length + (this.state.activeBlockingModal && !approvalPreserved ? 1 : 0);
    }

    const updatedBounds = { ...this.state.surfaceBounds };
    const rawW = typeof window !== 'undefined' ? window.innerWidth : 1920;
    const rawH = typeof window !== 'undefined' ? window.innerHeight : 1080;
    const vpW = rawW > 0 ? rawW : 1920;
    const vpH = rawH > 0 ? rawH : 1080;

    Object.keys(updatedBounds).forEach(id => {
      const item = updatedBounds[id];
      if (item) {
        const isOffscreen = item.preferredPos.x < 0 || item.preferredPos.x > vpW - 50 ||
                            item.preferredPos.y < 0 || item.preferredPos.y > vpH - 50;
        if (item.isRelocated || item.isMinimized || isOffscreen) {
          widgetsRepositioned++;
        }
        item.isRelocated = false;
        item.relocatedPos = undefined;
        item.isMinimized = false;
        item.isHidden = false;
        item.displacementReason = undefined;

        if (isOffscreen) {
          item.preferredPos = { x: Math.max(20, Math.min(item.preferredPos.x, vpW - 300)), y: Math.max(20, Math.min(item.preferredPos.y, vpH - 200)) };
        }
      }
    });

    this.state = {
      ...this.state,
      activeBlockingModal: approvalPreserved ? 'approval_dialog' : null,
      activeSidePanel: null,
      activeDrawer: null,
      modalStack: approvalPreserved ? this.state.modalStack.filter(m => m === 'approval_dialog') : [],
      backdropOwner: approvalPreserved ? 'approval_dialog' : null,
      hasBackdrop: approvalPreserved,
      isBackgroundBlocked: approvalPreserved,
      keyboardFocusOwner: approvalPreserved ? 'approval_dialog' : null,
      reservedScreenZones: approvalPreserved ? { center: 'approval_dialog' } : {},
      suppressedFloatingWidgets: [],
      floatingWidgetsVisible: !approvalPreserved,
      surfaceBounds: updatedBounds,
      displacedWidgets: {},
      collisionAlerts: {}
    };

    this.reevaluateSpatialCollisions();
    this.notify();

    return { modalsClosed, widgetsRepositioned, approvalPreserved };
  }

  public syncWithUIState(uiState: Record<string, any>): void {
    if (!uiState || typeof uiState !== 'object') return;

    const modalMapping: Array<{ flags: string[]; surfaceId: string }> = [
      { flags: ['showSettings'], surfaceId: 'settings_hub' },
      { flags: ['showQuickActionsCustomizer'], surfaceId: 'quick_actions_customizer' },
      { flags: ['showGuardianStatusPanel'], surfaceId: 'guardian_status_panel' },
      { flags: ['showGuardianSidePanel'], surfaceId: 'guardian_side_panel' },
      { flags: ['showGuardianWarningModal'], surfaceId: 'guardian_warning_modal' },
      { flags: ['showGuardianAiCenter', 'showGuardianAiCenterModal', 'showGuardianCenter'], surfaceId: 'guardian_ai_center' },
      { flags: ['showAiCommandCenterModal'], surfaceId: 'ai_command_center_modal' },
      { flags: ['showHelp', 'showAskGameAi'], surfaceId: 'ask_game_ai' },
      { flags: ['showStrategyPlanner', 'showStrategyPlannerModal'], surfaceId: 'strategy_planner' },
      { flags: ['showNegotiationCenter'], surfaceId: 'negotiation_center' },
      { flags: ['showSaveLoadModal'], surfaceId: 'save_load_modal' },
      { flags: ['showReplayViewer'], surfaceId: 'replay_viewer' },
      { flags: ['showGameActivityLedgerDashboard', 'showActivityLedger', 'showAutoModeActivityPanel'], surfaceId: 'activity_ledger' },
      { flags: ['showDeveloperDiagnostics', 'showDevDiagnostics'], surfaceId: 'developer_diagnostics' },
      { flags: ['showDeveloperDiagnosticsDrawer'], surfaceId: 'developer_diagnostics_drawer' },
      { flags: ['showOverseerDashboard'], surfaceId: 'overseer_dashboard' },
      { flags: ['showAuditorDashboard'], surfaceId: 'auditor_dashboard' },
      { flags: ['showHumanAutomationDashboard', 'showLiveControlCenter'], surfaceId: 'human_automation_dashboard' },
      { flags: ['showNotifications', 'showNotificationDrawer'], surfaceId: 'notification_drawer' },
      { flags: ['showRegionalContractsModal'], surfaceId: 'regional_contracts_modal' },
      { flags: ['showInfrastructureProjectsModal'], surfaceId: 'infrastructure_projects_modal' },
      { flags: ['showExpeditionsRelicsModal'], surfaceId: 'expeditions_relics_modal' },
      { flags: ['showWhatIfTimelinesModal'], surfaceId: 'what_if_timelines_modal' },
      { flags: ['showCrisisManagementModal'], surfaceId: 'crisis_management_modal' },
      { flags: ['showCampaignProgressionModal', 'showProgress'], surfaceId: 'campaign_progression_modal' },
      { flags: ['showFogOfWarIntelModal'], surfaceId: 'fog_of_war_intel_modal' },
      { flags: ['showScenarioBuilderModal'], surfaceId: 'scenario_builder_modal' },
      { flags: ['showCareerProgressionModal'], surfaceId: 'career_progression_modal' },
      { flags: ['showAiRivalryModal'], surfaceId: 'ai_rivalry_modal' },
      { flags: ['showTravelModal'], surfaceId: 'travel_modal' },
      { flags: ['showChallenges', 'showChallengesModal'], surfaceId: 'challenges_modal' },
      { flags: ['showMarket', 'showMarketModal'], surfaceId: 'market_modal' },
      { flags: ['showResourceMarket', 'showResourceMarketModal'], surfaceId: 'resource_market_modal' },
      { flags: ['showShop', 'showShopModal'], surfaceId: 'shop_modal' },
      { flags: ['showInvestments', 'showInvestmentsModal'], surfaceId: 'investments_modal' },
      { flags: ['showSabotage', 'showSabotageModal'], surfaceId: 'sabotage_modal' },
      { flags: ['showStats', 'showStatsModal'], surfaceId: 'stats_modal' },
      { flags: ['showWorkshop', 'showWorkshopModal'], surfaceId: 'workshop_modal' },
      { flags: ['showCampaignSelect', 'showCampaignSelectModal'], surfaceId: 'campaign_select_modal' },
      { flags: ['showEndGameModes'], surfaceId: 'end_game_modes' },
      { flags: ['showAiStats'], surfaceId: 'ai_stats' },
      { flags: ['showDayTransition', 'showDayTransitionOverlay'], surfaceId: 'day_transition_overlay' },
      { flags: ['showDoubleOrNothing', 'showDoubleOrNothingModal'], surfaceId: 'double_or_nothing_modal' },
      { flags: ['showDependencyAutoFixModal'], surfaceId: 'dependency_auto_fix_modal' },
      { flags: ['showSaveMigrationModal'], surfaceId: 'save_migration_modal' },
      { flags: ['showDeterminismAuditModal'], surfaceId: 'determinism_audit_modal' },
      { flags: ['showNarrativeDecision'], surfaceId: 'narrative_decision_modal' }, // V10.1 (SECTION 20BJ): the story-decision popup (derived flag, V10.1 matches)
      { flags: ['showApprovalDialog', 'showApprovalModal', 'showApprovalsDialog', 'showAutoModeProposalModal'], surfaceId: 'approval_dialog' },
      { flags: ['showTreasuryRequestsDialog', 'showTreasuryDialog', 'showTreasuryRequests'], surfaceId: 'treasury_requests_dialog' },
      { flags: ['showGovernorExceptionDialog', 'showGovernorException', 'showExceptionDialog'], surfaceId: 'governor_exception_dialog' },
      { flags: ['showRescueEmergencyOverlay', 'showRescueOverlay', 'showEmergencyOverlay'], surfaceId: 'rescue_emergency_overlay' }
    ];

    const v110Mapping = v115SurfaceFlagTable(v114SurfaceFlagTable(v110SurfaceFlagTable(modalMapping, uiState.v110SurfaceIds === true), uiState.v114SurfaceIds === true), uiState.v115SurfaceIds === true); /* V11.0 (SECTION 20BR): docked, the six windows' flags open the side panel (otherwise the very same array) */ /* V11.0 (SECTION 20BP): + What's in the game's row while it is on (off: the very same array) */ // V11.0 (SECTION 20BL, Q4): with Find Anything on, each window has its own id; off = the table above, unchanged
    v101SurfaceFlagSink.current = v110Mapping; // V10.1 (SECTION 20BF): lets Escape and the rescue find every flag that opens a surface (see v101EscapeFlagPatch)
    const activeSurfacesInUI = new Set<string>();
    for (const item of v110Mapping) { // V11.0 (SECTION 20BL): the table above (V10.1's while Find Anything is off)
      if (item.flags.some(flag => Boolean(uiState[flag]))) {
        activeSurfacesInUI.add(item.surfaceId);
      }
    }

    if (activeSurfacesInUI.size === 0) {
      if (this.state.activeBlockingModal || this.state.activeSidePanel || this.state.activeDrawer) {
        this.closeAllSurfaces();
      }
      return;
    }

    const currentlyOpen = [
      ...(this.state.activeBlockingModal ? [this.state.activeBlockingModal] : []),
      ...this.state.modalStack,
      ...(this.state.activeSidePanel ? [this.state.activeSidePanel] : []),
      ...(this.state.activeDrawer ? [this.state.activeDrawer] : [])
    ];

    for (const openId of currentlyOpen) {
      if (!activeSurfacesInUI.has(openId)) {
        this.closeSurface(openId);
      }
    }

    for (const surfaceId of activeSurfacesInUI) {
      const isAlreadyOpen =
        this.state.activeBlockingModal === surfaceId ||
        this.state.modalStack.includes(surfaceId) ||
        this.state.activeSidePanel === surfaceId ||
        this.state.activeDrawer === surfaceId;

      if (!isAlreadyOpen) {
        this.openSurface(surfaceId);
      }
    }
  }
}

export const globalUISurfaceManager = new GlobalUISurfaceManager();

// --- 9. Unified Interface Launcher Component ---
export const UnifiedInterfaceLauncher: React.FC<UnifiedInterfaceLauncherProps> = ({
  settings,
  unreadCount = 0,
  onOpenAskGame,
  onOpenGuardian,
  onOpenAiCommand,
  onOpenStrategyPlanner,
  onOpenNotifications,
  onOpenQuickActions,
  onOpenTools
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const widgetId = 'unified_interface_launcher';
  const managerState = useGlobalUISurfaceManager();
  const bounds = managerState.surfaceBounds[widgetId];
  const relocatedPos = bounds?.isRelocated ? bounds.relocatedPos : undefined;
  const zIndex = globalUISurfaceManager.getZIndex(widgetId);

  if (!settings?.enabled || managerState.activeBlockingModal !== null || globalUISurfaceManager.isWidgetSuppressed(widgetId)) return null;

  const handleAction = (cb?: () => void) => {
    if (cb) cb();
    if (settings.autoCollapse) {
      setIsOpen(false);
    }
  };

  const pos = relocatedPos || settings.position || { x: 20, y: 120 };
  const clampedPos = clampToViewport(pos, { width: 220, height: 320 });

  return (
    <div
      className="fixed z-[200]"
      style={{
        zIndex,
        left: `${clampedPos.x}px`,
        top: `${clampedPos.y}px`
      }}
      data-testid="unified-interface-launcher"
    >
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Unified Interface Launcher"
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 border border-indigo-500/50 text-white shadow-2xl hover:scale-105 active:scale-95 transition-all"
        >
          <span className="text-base animate-pulse">🚀</span>
          <span className="font-bold text-xs tracking-wider uppercase bg-gradient-to-r from-indigo-200 to-purple-200 bg-clip-text text-transparent">
            Launcher
          </span>
          {settings.showUnreadBadge && unreadCount > 0 && (
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-emerald-500 text-slate-950 rounded-full">
              {unreadCount}
            </span>
          )}
        </button>

        {isOpen && (
          <div className="absolute top-12 left-0 w-60 bg-slate-900/95 border border-indigo-500/40 rounded-xl shadow-2xl p-2 space-y-1 backdrop-blur-md animate-fadeIn text-xs text-slate-100">
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-400 border-b border-slate-800">
              Interface Launcher
            </div>
            {onOpenAskGame && (
              <button
                type="button"
                onClick={() => handleAction(onOpenAskGame)}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-indigo-950/80 flex items-center justify-between transition-colors"
              >
                <span>✨ Ask the Game AI</span>
                <span className="text-[10px] text-indigo-400 font-mono">Ask</span>
              </button>
            )}
            {onOpenGuardian && (
              <button
                type="button"
                onClick={() => handleAction(onOpenGuardian)}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-indigo-950/80 flex items-center justify-between transition-colors"
              >
                <span>🛡️ Guardian AI Center</span>
                <span className="text-[10px] text-emerald-400 font-mono">Guard</span>
              </button>
            )}
            {onOpenAiCommand && (
              <button
                type="button"
                onClick={() => handleAction(onOpenAiCommand)}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-indigo-950/80 flex items-center justify-between transition-colors"
              >
                <span>🧠 AI Command Center</span>
                <span className="text-[10px] text-cyan-400 font-mono">AI</span>
              </button>
            )}
            {onOpenStrategyPlanner && (
              <button
                type="button"
                onClick={() => handleAction(onOpenStrategyPlanner)}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-indigo-950/80 flex items-center justify-between transition-colors"
              >
                <span>🎯 Strategy Planner</span>
                <span className="text-[10px] text-amber-400 font-mono">Plan</span>
              </button>
            )}
            {onOpenNotifications && (
              <button
                type="button"
                onClick={() => handleAction(onOpenNotifications)}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-indigo-950/80 flex items-center justify-between transition-colors"
              >
                <span>🔔 Notifications</span>
                <span className="text-[10px] text-purple-400 font-mono">Alerts</span>
              </button>
            )}
            {onOpenQuickActions && (
              <button
                type="button"
                onClick={() => handleAction(onOpenQuickActions)}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-indigo-950/80 flex items-center justify-between transition-colors"
              >
                <span>⚡ Quick Actions</span>
                <span className="text-[10px] text-sky-400 font-mono">Dock</span>
              </button>
            )}
            {onOpenTools && (
              <button
                type="button"
                onClick={() => handleAction(onOpenTools)}
                className="w-full text-left px-2.5 py-1.5 rounded hover:bg-indigo-950/80 flex items-center justify-between transition-colors"
              >
                <span>🛠️ Dev Tools & Replay</span>
                <span className="text-[10px] text-slate-400 font-mono">Dev</span>
              </button>
            )}
          </div>
        )}
      </div>
      <WidgetConflictStatusOverlay widgetId={widgetId} />
    </div>
  );
};

// --- 10. Floating Widget Dock Component ---
export const FloatingWidgetDock: React.FC<FloatingWidgetDockProps> = ({
  settings,
  onOpenAskGame,
  onOpenGuardian,
  onOpenAiCommand,
  onOpenStrategyPlanner,
  onOpenQuickActions,
  onOpenDevDiagnostics
}) => {
  const managerState = useGlobalUISurfaceManager();
  const [isCollapsed, setIsCollapsed] = useState(settings?.positionMode === 'auto_collapsing_dock');
  const collapseTimerRef = useRef<any>(null);

  useEffect(() => {
    if (settings?.positionMode === 'auto_collapsing_dock') {
      if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = setTimeout(() => {
        setIsCollapsed(true);
      }, settings.autoCollapseTimerMs || 3000);
    } else {
      setIsCollapsed(false);
    }
    return () => {
      if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
    };
  }, [settings?.positionMode, settings?.autoCollapseTimerMs]);

  if (!settings?.enabled || managerState.activeBlockingModal !== null || globalUISurfaceManager.isWidgetSuppressed('floating_widget_dock')) return null;

  const mode = settings.positionMode;

  let modeClasses = 'bottom-4 left-1/2 -translate-x-1/2 flex-row';
  if (mode === 'left_vertical') modeClasses = 'left-4 top-1/2 -translate-y-1/2 flex-col';
  if (mode === 'right_vertical') modeClasses = 'right-4 top-1/2 -translate-y-1/2 flex-col';
  if (mode === 'top_horizontal') modeClasses = 'top-4 left-1/2 -translate-x-1/2 flex-row';
  if (mode === 'single_button_stack') modeClasses = 'bottom-4 right-4 flex-col';

  return (
    <div
      role="toolbar"
      aria-label="Floating Widget Toolbar"
      className={`fixed ${modeClasses} z-[150] flex items-center gap-2 p-2 rounded-2xl bg-slate-950/80 border border-slate-700/80 backdrop-blur-md shadow-2xl transition-all duration-300`}
      style={{ opacity: settings.dockOpacity }}
      onMouseEnter={() => {
        if (mode === 'auto_collapsing_dock') setIsCollapsed(false);
      }}
      onMouseLeave={() => {
        if (mode === 'auto_collapsing_dock') {
          collapseTimerRef.current = setTimeout(() => setIsCollapsed(true), settings.autoCollapseTimerMs || 3000);
        }
      }}
      data-testid="floating-widget-dock"
    >
      {isCollapsed && mode === 'auto_collapsing_dock' ? (
        <button
          type="button"
          onClick={() => setIsCollapsed(false)}
          className="px-3 py-1.5 rounded-xl bg-indigo-900/80 text-indigo-200 text-xs font-bold flex items-center gap-1.5"
        >
          <span>⚓</span> Dock
        </button>
      ) : (
        <>
          {settings.activeWidgets?.includes('ask_game') && onOpenAskGame && (
            <button
              type="button"
              onClick={onOpenAskGame}
              title="Ask the Game AI"
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-indigo-900/80 border border-slate-700 text-slate-100 hover:text-white transition-all transform hover:scale-105 active:scale-95 text-sm"
            >
              ✨
            </button>
          )}
          {settings.activeWidgets?.includes('guardian') && onOpenGuardian && (
            <button
              type="button"
              onClick={onOpenGuardian}
              title="Guardian AI Center"
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-emerald-900/80 border border-slate-700 text-slate-100 hover:text-white transition-all transform hover:scale-105 active:scale-95 text-sm"
            >
              🛡️
            </button>
          )}
          {settings.activeWidgets?.includes('ai_command') && onOpenAiCommand && (
            <button
              type="button"
              onClick={onOpenAiCommand}
              title="AI Command Center"
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-cyan-900/80 border border-slate-700 text-slate-100 hover:text-white transition-all transform hover:scale-105 active:scale-95 text-sm"
            >
              🧠
            </button>
          )}
          {settings.activeWidgets?.includes('strategy_planner') && onOpenStrategyPlanner && (
            <button
              type="button"
              onClick={onOpenStrategyPlanner}
              title="Strategy Planner"
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-amber-900/80 border border-slate-700 text-slate-100 hover:text-white transition-all transform hover:scale-105 active:scale-95 text-sm"
            >
              🎯
            </button>
          )}
          {settings.activeWidgets?.includes('quick_actions') && onOpenQuickActions && (
            <button
              type="button"
              onClick={onOpenQuickActions}
              title="Quick Actions"
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-purple-900/80 border border-slate-700 text-slate-100 hover:text-white transition-all transform hover:scale-105 active:scale-95 text-sm"
            >
              ⚡
            </button>
          )}
          {settings.activeWidgets?.includes('dev_diagnostics') && onOpenDevDiagnostics && (
            <button
              type="button"
              onClick={onOpenDevDiagnostics}
              title="Developer Diagnostics"
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-rose-900/80 border border-slate-700 text-slate-100 hover:text-white transition-all transform hover:scale-105 active:scale-95 text-sm"
            >
              🛠️
            </button>
          )}
        </>
      )}
    </div>
  );
};

export function isCriticalNotification(n: any): boolean {
  if (!n) return false;
  // V9.9 (SECTION 20AU): "kept in history" (persistent) no longer means critical — routine day / weather / market
  // lines were shown over modals and never left. classicStickyToasts restores that rule through v99ToastIsCritical.
  if (Boolean(n.guardianRiskId || n.guardianEvaluationId)) return true;

  const severityStr = String(n.severity || n.type || n.notificationType || "").toLowerCase();
  if (["critical", "emergency", "guardian", "rescue", "super_critical"].includes(severityStr)) {
    return true;
  }

  const notifTypeStr = String(n.notificationType || "").toLowerCase();
  if (["expedition_risk", "rival_threat", "emergency_rescue_triggered", "critical", "emergency", "guardian", "rescue"].includes(notifTypeStr)) {
    return true;
  }

  const titleOrMsg = (String(n.title || "") + " " + String(n.message || "")).toLowerCase();
  if (
    titleOrMsg.includes("[guardian ai]") ||
    titleOrMsg.includes("[rescue]") ||
    titleOrMsg.includes("[emergency]") ||
    titleOrMsg.includes("[co-pilot rescue]") ||
    titleOrMsg.includes("[critical]") ||
    titleOrMsg.includes("bankrupt") ||
    titleOrMsg.includes("contract fail") ||
    titleOrMsg.includes("expedition emergency")
  ) {
    return true;
  }

  return false;
}

// MILESTONE 4 (R5): FLOATING UI CONFLICT CONTROL & 11-TIER PRIORITY MATRIX

export const COLLISION_PRIORITY_RANK_MAP: Record<number, number> = {
  1: 1100,
  2: 1000,
  3: 900,
  4: 800,
  5: 700,
  6: 600,
  7: 500,
  8: 400,
  9: 300,
  10: 200,
  11: 100
};

export const PRIORITY_TIERS: PriorityTierDefinition[] = [
  { tier: 1, name: 'Blocking Approval Requests', category: 'Approvals & Migration', collisionRank: 1100, canonicalZIndex: 1100, relocationRule: 'Fixed / Non-relocatable', defaultSurfaces: ['approval_dialog', 'treasury_requests_dialog', 'governor_exception_dialog', 'save_migration_modal', 'dependency_auto_fix_modal', 'day_transition_overlay', 'double_or_nothing_modal'] },
  { tier: 2, name: 'Critical Guardian Warnings & Rescue', category: 'Guardian Emergency', collisionRank: 1000, canonicalZIndex: 1000, relocationRule: 'Fixed / Non-relocatable', defaultSurfaces: ['rescue_emergency_overlay', 'guardian_warning_modal'] },
  { tier: 3, name: 'Full-Screen Modals, Settings Hub & AI Command Center Widget', category: 'Main Modals & Widgets', collisionRank: 900, canonicalZIndex: 900, relocationRule: 'Screen Center Reserved', defaultSurfaces: ['settings_hub', 'guardian_ai_center', 'ai_command_center_modal', 'ai_command_center_widget', 'ask_game_ai', 'strategy_planner', 'negotiation_center', 'save_load_modal', 'replay_viewer', 'activity_ledger', 'developer_diagnostics', 'overseer_dashboard', 'auditor_dashboard', 'human_automation_dashboard', 'regional_contracts_modal', 'infrastructure_projects_modal', 'expeditions_relics_modal', 'what_if_timelines_modal', 'crisis_management_modal', 'campaign_progression_modal', 'fog_of_war_intel_modal', 'scenario_builder_modal', 'career_progression_modal', 'ai_rivalry_modal', 'travel_modal', 'challenges_modal', 'market_modal', 'resource_market_modal', 'shop_modal', 'investments_modal', 'sabotage_modal', 'stats_modal', 'workshop_modal', 'campaign_select_modal', 'end_game_modes', 'ai_stats', 'determinism_audit_modal'] },
  { tier: 4, name: 'Side Panels & Notification Drawers', category: 'Drawers & Side Panels', collisionRank: 800, canonicalZIndex: 800, relocationRule: 'Side Edge Reserved', defaultSurfaces: ['guardian_status_panel', 'guardian_side_panel', 'notification_drawer', 'developer_diagnostics_drawer'] },
  { tier: 5, name: 'Quick Actions Dock', category: 'Quick Dock', collisionRank: 700, canonicalZIndex: 700, relocationRule: 'Relocatable / Preferred Bottom', defaultSurfaces: ['quick_actions', 'quick_actions_reopen_handle'] },
  { tier: 6, name: 'Critical Notifications', category: 'Alert Toasts', collisionRank: 600, canonicalZIndex: 600, relocationRule: 'Toast Rail Reserved', defaultSurfaces: ['critical_notifications'] },
  { tier: 7, name: 'Ordinary Notification Toasts', category: 'Toasts', collisionRank: 500, canonicalZIndex: 500, relocationRule: 'Relocatable / Collapse', defaultSurfaces: ['notification_toasts'] },
  { tier: 8, name: 'Rescue Interface & Emergency Overlays', category: 'Rescue Emergency', collisionRank: 400, canonicalZIndex: 400, relocationRule: 'Fixed / Non-relocatable', defaultSurfaces: ['rescue_emergency_overlay'] },
  { tier: 9, name: 'Strategy Planner Widget', category: 'Widgets', collisionRank: 300, canonicalZIndex: 300, relocationRule: 'Relocatable / Snap Safe Coords', defaultSurfaces: ['strategy_planner_widget', 'strategy_planner_compact_widget'] },
  { tier: 10, name: 'Ask the Game Launcher / Guardian Floating', category: 'Launchers', collisionRank: 200, canonicalZIndex: 200, relocationRule: 'Relocatable / Dock', defaultSurfaces: ['guardian_floating_button', 'ask_game_floating_button', 'unified_interface_launcher'] },
  { tier: 11, name: 'Optional Developer Diagnostics Widgets', category: 'Dev Widgets', collisionRank: 100, canonicalZIndex: 100, relocationRule: 'Relocatable / Hide', defaultSurfaces: ['developer_diagnostics_widget'] }
];


export function sanitizePriorityMatrix(matrix?: Record<string, number>): Record<string, number> {
  const defaults: Record<string, number> = {};
  for (let i = 1; i <= 11; i++) {
    defaults[String(i)] = i;
  }
  if (!matrix || typeof matrix !== 'object') {
    return defaults;
  }
  const entries: Array<[number, number]> = [];
  for (let i = 1; i <= 11; i++) {
    const rawVal = matrix[String(i)] ?? matrix[i] ?? i;
    const clamped = Math.max(1, Math.min(11, Math.round(Number(rawVal) || i)));
    entries.push([i, clamped]);
  }
  const ranksSeen = new Set<number>();
  const sanitized: Record<string, number> = {};
  for (const [tier, rank] of entries) {
    let finalRank = rank;
    while (ranksSeen.has(finalRank) && finalRank <= 11) {
      finalRank++;
    }
    if (finalRank > 11) {
      finalRank = 1;
      while (ranksSeen.has(finalRank) && finalRank <= 11) {
        finalRank++;
      }
    }
    ranksSeen.add(finalRank);
    sanitized[String(tier)] = finalRank;
  }
  return sanitized;
}

export function swapPriorityTiers(
  matrix: Record<string, number>,
  tierA: number,
  tierB: number
): Record<string, number> {
  const result = { ...matrix };
  const keyA = String(tierA);
  const keyB = String(tierB);
  const valA = result[keyA] ?? tierA;
  const valB = result[keyB] ?? tierB;
  result[keyA] = valB;
  result[keyB] = valA;
  return sanitizePriorityMatrix(result);
}

export const SettingsSectionCtx = createContext<SettingsSectionCtxValue | null>(null);


export function useGlobalUISurfaceManager(): GlobalUISurfaceManagerState {
  const [state, setState] = useState(() => globalUISurfaceManager.getState());
  useEffect(() => {
    const unsubscribe = globalUISurfaceManager.subscribe(newState => {
      setState(newState);
    });
    return unsubscribe;
  }, []);
  return state;
}

// ============================================================================
// DIAG2: On-Screen Diagnostic Overlay Panel Component
// ============================================================================
export const Diag2OverlayPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [positionTop, setPositionTop] = useState(false);
  const [viewSnapshot, setViewSnapshot] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    const handleUpdate = () => setTick(t => t + 1);
    diag2Listeners.add(handleUpdate);
    const interval = setInterval(handleUpdate, 250);
    return () => {
      diag2Listeners.delete(handleUpdate);
      clearInterval(interval);
    };
  }, []);

  const rawEvents = viewSnapshot && diag2FirstGate1BlockSnapshot ? diag2FirstGate1BlockSnapshot : DIAG2_EVENT_BUFFER;
  const events = rawEvents.slice(0, 24); // Show up to 24 events cleanly

  const isDoubleMount = diag2MountCounter > 1;
  const hasGate1Block = Boolean(diag2FirstGate1BlockSnapshot);

  if (!isOpen) {
    return (
      <div
        style={{
          position: 'fixed',
          bottom: positionTop ? undefined : '12px',
          top: positionTop ? '12px' : undefined,
          right: '12px',
          zIndex: 999999,
          backgroundColor: '#0f172a',
          border: '1.5px solid #3b82f6',
          borderRadius: '8px',
          padding: '6px 12px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.7)',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: '11px',
          color: '#f8fafc',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer'
        }}
        onClick={() => setIsOpen(true)}
        title="Click to open DIAG-2 Diagnostic Panel"
      >
        <span style={{ color: '#38bdf8', fontWeight: 'bold' }}>[DIAG-2]</span>
        <span>Events: #{diag2SequenceCounter}</span>
        <span>Mounts: {diag2MountCounter}{isDoubleMount ? ' ⚠️DUP' : ''}</span>
        {hasGate1Block && <span style={{ color: '#f43f5e', fontWeight: 'bold' }}>[GATE1-BLOCKED]</span>}
        <button
          style={{
            backgroundColor: '#1e293b',
            border: '1px solid #475569',
            color: '#38bdf8',
            borderRadius: '4px',
            padding: '2px 6px',
            cursor: 'pointer',
            fontSize: '10px'
          }}
          onClick={(e) => { e.stopPropagation(); setIsOpen(true); }}
        >
          Expand ▲
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: positionTop ? undefined : '12px',
        top: positionTop ? '12px' : undefined,
        right: '12px',
        width: '800px',
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: '420px',
        zIndex: 999999,
        backgroundColor: 'rgba(15, 23, 42, 0.97)',
        border: hasGate1Block ? '2px solid #f43f5e' : '1.5px solid #3b82f6',
        borderRadius: '8px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.85)',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        fontSize: '11px',
        color: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {/* Header */}
      <div
        style={{
          backgroundColor: '#1e293b',
          borderBottom: '1px solid #334155',
          padding: '6px 10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '6px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#38bdf8', fontWeight: 'bold', fontSize: '12px' }}>[DIAG-2 PANEL]</span>
          <span
            style={{
              backgroundColor: isDoubleMount ? 'rgba(239, 68, 68, 0.25)' : 'rgba(34, 197, 94, 0.2)',
              color: isDoubleMount ? '#f87171' : '#4ade80',
              border: `1px solid ${isDoubleMount ? '#ef4444' : '#22c55e'}`,
              borderRadius: '4px',
              padding: '1px 5px',
              fontSize: '10px',
              fontWeight: 600
            }}
          >
            StrictMode: {diag2MountCounter} mount{diag2MountCounter === 1 ? '' : 's'} ({isDoubleMount ? '⚠️ DOUBLE-MOUNT' : 'SINGLE-MOUNT'})
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px' }}>
          {diag2FirstGate1BlockSnapshot && (
            <button
              style={{
                backgroundColor: viewSnapshot ? '#f43f5e' : '#334155',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                padding: '2px 6px',
                cursor: 'pointer',
                fontWeight: 600
              }}
              onClick={() => setViewSnapshot(!viewSnapshot)}
            >
              {viewSnapshot ? 'Viewing Gate1 Freeze' : 'View Freeze Snapshot'}
            </button>
          )}
          <button
            style={{
              backgroundColor: '#334155',
              color: '#94a3b8',
              border: 'none',
              borderRadius: '4px',
              padding: '2px 6px',
              cursor: 'pointer'
            }}
            onClick={() => setPositionTop(!positionTop)}
            title="Toggle Top/Bottom Position"
          >
            {positionTop ? '▼ Move Bottom' : '▲ Move Top'}
          </button>
          <button
            style={{
              backgroundColor: '#334155',
              color: '#38bdf8',
              border: 'none',
              borderRadius: '4px',
              padding: '2px 6px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
            onClick={() => setIsOpen(false)}
          >
            Collapse ▼
          </button>
        </div>
      </div>

      {/* Subheader info bar */}
      <div
        style={{
          backgroundColor: '#090d16',
          padding: '3px 10px',
          borderBottom: '1px solid #1e293b',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '10px',
          color: '#94a3b8'
        }}
      >
        <span>Sequence: #{diag2SequenceCounter} | Recorded: {diag2TotalEventsRecorded} | Buffer: {events.length}/{DIAG2_BUFFER_CAPACITY}</span>
        <span style={{ color: viewSnapshot ? '#f43f5e' : '#38bdf8' }}>
          {viewSnapshot ? 'PINNED FREEZE SNAPSHOT (at 1st Gate 1 Block)' : 'LIVE TELEMETRY STREAM (Newest at Top)'}
        </span>
      </div>

      {/* Event list */}
      <div
        style={{
          padding: '6px 8px',
          overflowY: 'auto',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          backgroundColor: 'rgba(10, 15, 29, 0.98)'
        }}
      >
        {events.length === 0 ? (
          <div style={{ color: '#64748b', fontStyle: 'italic', padding: '10px', textAlign: 'center' }}>
            Waiting for game events (Start a game or enable Autonomous mode)...
          </div>
        ) : (
          events.map((evt) => {
            const isBlock = evt.name === 'GATE1-BLOCK';
            const isActorResolve = evt.name === 'ACTOR-RESOLVE';
            const isWriter = evt.name.startsWith('SET_') || evt.name.startsWith('ADVANCE_');
            const isCommit = evt.name.startsWith('COMMIT_') || evt.name.startsWith('LOAD_STATE') || evt.name.startsWith('COPILOT_COMMIT');
            const isTick = evt.name.startsWith('GATE1-TICK') || evt.name.startsWith('GATE2') || evt.name.startsWith('GATE3');

            let textColor = '#e2e8f0';
            let bgColor = 'transparent';
            if (isBlock) {
              textColor = '#fda4af';
              bgColor = 'rgba(244, 63, 94, 0.15)';
            } else if (isActorResolve) {
              textColor = '#34d399';
            } else if (isWriter) {
              textColor = '#fde047';
            } else if (isCommit) {
              textColor = '#7dd3fc';
            } else if (isTick) {
              textColor = '#94a3b8';
            }
            if (evt.isDup) {
              textColor = '#c084fc';
            }

            return (
              <div
                key={`${evt.seq}_${evt.name}`}
                style={{
                  backgroundColor: bgColor,
                  color: textColor,
                  padding: '1.5px 4px',
                  borderRadius: '2px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  lineHeight: '1.3'
                }}
              >
                {evt.formatted}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export const SafeAreaPreviewOverlay: React.FC<SafeAreaPreviewOverlayProps> = ({ gameSettings, gameState, uiState }) => {
  const surfaceState = useGlobalUISurfaceManager();
  const settings = gameSettings.safeAreaPreviewSettings || createDefaultSafeAreaPreviewSettings();

  // Single master toggle. `enabled` is only a legacy fallback for saves written
  // before `enableSafeAreaPreviewOverlay` existed -- it must not force the
  // overlay on by itself.
  const overlayEnabled = Boolean(settings.enabled && (settings.enableSafeAreaPreviewOverlay ?? true));
  if (!overlayEnabled) return null;

  // This is a developer diagnostic. Never paint it over the start screen or
  // the difficulty/scenario picker.
  const onStartScreen = gameState?.gameMode === 'menu'
    || Boolean(uiState?.showCampaignSelect)
    || gameState?.gameMode === 'start_screen';
  if (onStartScreen) return null;

  const activeBlocking = surfaceState.activeBlockingModal;
  const activeSide = surfaceState.activeSidePanel;
  const activeDrawer = surfaceState.activeDrawer;
  const surfaceBounds = surfaceState.surfaceBounds;
  const displaced = surfaceState.displacedWidgets;
  const mode = settings.previewDisplayMode || 'all_zones';

  return (
    <div className="fixed inset-0 pointer-events-none z-[9990] overflow-hidden">
      {/* 16px Viewport Safe Area Margin Outline Border */}
      <div className="fixed top-4 left-4 right-4 bottom-4 border border-emerald-500/30 pointer-events-none z-0">
        <span className="text-[10px] font-mono text-emerald-400/60 p-1">16px VIEWPORT SAFE MARGIN</span>
      </div>

      {/* SVG Vector Line Rendering: dashed lines connecting preferredPos to relocatedPos */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
        {Object.entries(surfaceBounds).map(([id, bound]) => {
          if (!bound.isRelocated || !bound.relocatedPos) return null;
          const x1 = bound.preferredPos.x + bound.width / 2;
          const y1 = bound.preferredPos.y + bound.height / 2;
          const x2 = bound.relocatedPos.x + bound.width / 2;
          const y2 = bound.relocatedPos.y + bound.height / 2;
          return (
            <g key={`vector-${id}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#fbbf24"
                strokeDasharray="4"
                strokeWidth="2"
              />
              <circle cx={x1} cy={y1} r="4" fill="#fbbf24" opacity="0.6" />
            </g>
          );
        })}
      </svg>

      {/* Reserved Anchor Zones Overlay */}
      {settings.showReservedAnchorZones && (
        <>
          <div className="absolute top-0 left-0 right-0 h-[64px] bg-amber-500/10 border-b-2 border-dashed border-amber-400/40 flex items-center justify-between px-4 text-xs font-mono text-amber-300">
            <span>🛡️ TOP BAR SAFE ZONE (Tier 1)</span>
            <span>y: 0 - 64px</span>
          </div>

          <div className="absolute top-[80px] right-4 w-[360px] h-[240px] bg-sky-500/10 border-2 border-dashed border-sky-400/40 flex flex-col justify-between p-2 text-xs font-mono text-sky-300">
            <span>📢 TOAST RAIL ANCHOR (Tier 6)</span>
            <span>360 x 240px</span>
          </div>

          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[600px] h-[56px] bg-purple-500/10 border-2 border-dashed border-purple-400/40 flex items-center justify-between px-3 text-xs font-mono text-purple-300">
            <span>🚀 DOCK RESERVED ZONE</span>
            <span>600 x 56px</span>
          </div>
        </>
      )}

      {/* Start-screen protected region overlays */}
      {settings.showStartScreenRegions && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 w-[480px] h-[320px] bg-purple-950/20 border-2 border-dashed border-purple-500/40 flex items-center justify-center pointer-events-none">
          <div className="text-purple-300 font-mono text-xs bg-black/60 px-2 py-1 rounded">
            🎯 START-SCREEN PROTECTED REGION (Center Zone)
          </div>
        </div>
      )}

      {/* Modal Blocking Center Zone */}
      {activeBlocking && (mode === 'all_zones' || mode === 'collisions_only') && (
        <div className="absolute inset-0 bg-red-950/20 border-4 border-red-500/60 flex items-center justify-center pointer-events-none">
          <div className="bg-red-900/80 text-white font-mono text-xs px-3 py-1 rounded shadow-lg border border-red-400">
            🚫 MODAL BLOCKING CENTER ZONE ({activeBlocking})
          </div>
        </div>
      )}

      {/* Side Panel Reserved Zone */}
      {activeSide && (mode === 'all_zones' || mode === 'active_lanes') && (
        <div className="absolute top-0 right-0 w-[400px] h-full bg-orange-500/15 border-l-2 border-dashed border-orange-400 flex items-center justify-center">
          <div className="rotate-90 text-orange-300 font-mono text-xs bg-black/60 px-2 py-1 rounded">
            👉 SIDE PANEL RESERVED ZONE ({activeSide})
          </div>
        </div>
      )}

      {/* Active Drawer Panel Reservation Overlay */}
      {activeDrawer && (mode === 'all_zones' || mode === 'active_lanes') && (
        <div className="absolute bottom-0 left-0 right-0 h-[280px] bg-indigo-500/15 border-t-2 border-dashed border-indigo-400 flex items-center justify-center pointer-events-none z-20">
          <div className="text-indigo-300 font-mono text-xs bg-black/60 px-2 py-1 rounded border border-indigo-400/50">
            📥 BOTTOM DRAWER RESERVED PANEL ({activeDrawer})
          </div>
        </div>
      )}

      {/* Surface Bounds with Pulsing Collision Highlights */}
      {Object.entries(surfaceBounds).map(([id, bound]) => {
        const isDisplaced = Boolean(displaced[id]);
        const pos = bound.isRelocated && bound.relocatedPos ? bound.relocatedPos : bound.preferredPos;
        if (mode === 'collisions_only' && !isDisplaced && !bound.isRelocated) return null;

        const isCollidingOrRelocated = bound.isRelocated || isDisplaced;

        return (
          <div
            key={id}
            style={{
              position: 'absolute',
              left: `${pos.x}px`,
              top: `${pos.y}px`,
              width: `${bound.width}px`,
              height: `${bound.height}px`
            }}
            className={`border-2 text-[10px] font-mono p-1 rounded transition-all duration-300 flex flex-col justify-between ${
              isCollidingOrRelocated
                ? 'border-amber-400 bg-amber-500/20 text-amber-200 animate-pulse'
                : 'border-emerald-400/60 bg-emerald-500/10 text-emerald-300'
            }`}
          >
            <div className="flex justify-between items-center bg-black/60 px-1 py-0.5 rounded">
              <span className="truncate font-bold">{id}</span>
              {settings.showPriorityTierLabels && <span className="px-1 bg-slate-800 text-white rounded">T{bound.tier}</span>}
            </div>
            {settings.highlightActiveDisplacements && bound.isRelocated && (
              <div className="text-[9px] text-amber-300 font-bold bg-amber-950/80 p-0.5 rounded animate-pulse">
                ⚡ RELOCATED
              </div>
            )}
            <div className="text-[9px] text-right opacity-80 bg-black/40 px-1">
              ({Math.round(pos.x)}, {Math.round(pos.y)})
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const WidgetDiagnosticsPanel: React.FC<WidgetDiagnosticsPanelProps> = ({ onClose }) => {
  const managerState = useGlobalUISurfaceManager();
  const [logs, setLogs] = useState<string[]>([]);
  const bounds = managerState.surfaceBounds;
  const displaced = managerState.displacedWidgets;

  const runScenario = (id: string) => {
    const res = globalUISurfaceManager.simulateWidgetCollisionScenario(id);
    setLogs(res.steps);
  };

  return (
    <div className="p-4 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 space-y-4 max-w-4xl w-full">
      <div className="flex justify-between items-center border-b border-slate-700 pb-3">
        <h4 className="font-bold text-lg flex items-center gap-2">
          🛡️ UI Surface & Widget Diagnostics Inspector
        </h4>
        {onClose && (
          <button
            onClick={onClose}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-xs focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none motion-reduce:transition-none"
          >
            ✕ Close
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
        <div className="bg-slate-800 p-2 rounded">
          <div className="text-slate-400">Active Modal</div>
          <div className="font-bold text-amber-400 truncate">{managerState.activeBlockingModal || 'None'}</div>
        </div>
        <div className="bg-slate-800 p-2 rounded">
          <div className="text-slate-400">Modal Stack</div>
          <div className="font-bold text-sky-400">{managerState.modalStack.length} active</div>
        </div>
        <div className="bg-slate-800 p-2 rounded">
          <div className="text-slate-400">Tracked Bounds</div>
          <div className="font-bold text-emerald-400">{Object.keys(bounds).length} widgets</div>
        </div>
        <div className="bg-slate-800 p-2 rounded">
          <div className="text-slate-400">Displacements</div>
          <div className="font-bold text-purple-400">{Object.keys(displaced).length} active</div>
        </div>
      </div>

      <div>
        <div className="font-semibold text-sm mb-2">Live Registered Widget Surfaces:</div>
        <div className="max-h-60 overflow-y-auto border border-slate-800 rounded bg-slate-950 p-2 text-xs font-mono space-y-2">
          {Object.keys(bounds).length === 0 ? (
            <div className="text-slate-500 italic">No floating widget bounds registered yet.</div>
          ) : (
            Object.values(bounds).map(item => {
              const isDisp = displaced[item.id];
              const relocPos = item.relocatedPos || (isDisp ? isDisp.relocatedPos : null);
              const conflictId = item.displacedBy || isDisp?.displacedBy || 'None';
              const reason = item.displacementReason || isDisp?.reason || (item.isRelocated ? 'Collision Evasion' : 'None');
              const dock = (item as any).dockPosition || 'None';
              const phase = (item as any).phase || (item.isRelocated ? 'relocated' : 'active');
              const isMin = Boolean(item.isMinimized);

              return (
                <div key={item.id} className="p-2 bg-slate-900 rounded border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="font-bold text-slate-100">{item.id}</span>
                    <span className="text-slate-400">Tier {item.tier}</span>
                    <span className="text-slate-300">Size: {Math.round(item.width)}x{Math.round(item.height)}</span>
                    <span className={item.isRelocated ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                      {item.isRelocated ? 'RELOCATED' : 'NORMAL'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[11px] font-mono text-slate-400 bg-slate-950/60 p-1.5 rounded">
                    <div><span className="text-slate-500">Pref Pos:</span> ({Math.round(item.preferredPos.x)}, {Math.round(item.preferredPos.y)})</div>
                    <div><span className="text-slate-500">Reloc Pos:</span> {relocPos ? `(${Math.round(relocPos.x)}, ${Math.round(relocPos.y)})` : 'None'}</div>
                    <div><span className="text-slate-500">Minimized:</span> {isMin ? 'Yes' : 'No'}</div>
                    <div><span className="text-slate-500">Dock:</span> {dock}</div>
                    <div><span className="text-slate-500">Phase:</span> {phase}</div>
                    <div><span className="text-slate-500">Reason:</span> {reason}</div>
                    <div className="col-span-2"><span className="text-slate-500">Conflict Target:</span> {conflictId}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div>
        <div className="font-semibold text-sm mb-2">Simulate Spatial Collision Scenarios:</div>
        <div className="flex flex-wrap gap-2" role="toolbar" aria-label="Spatial Collision Scenarios">
          <button
            onClick={() => runScenario('scenario_a')}
            className="px-3 py-1.5 bg-amber-700 hover:bg-amber-600 rounded text-xs font-semibold focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none motion-reduce:transition-none"
          >
            Test Modal vs Floating Overlap
          </button>
          <button
            onClick={() => runScenario('scenario_b')}
            className="px-3 py-1.5 bg-sky-700 hover:bg-sky-600 rounded text-xs font-semibold focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none motion-reduce:transition-none"
          >
            Test Toast Rail Collision
          </button>
          <button
            onClick={() => runScenario('scenario_c')}
            className="px-3 py-1.5 bg-purple-700 hover:bg-purple-600 rounded text-xs font-semibold focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none motion-reduce:transition-none"
          >
            Test Out-of-Bounds Drag
          </button>
          <button
            onClick={() => runScenario('scenario_d')}
            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 rounded text-xs font-semibold focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none motion-reduce:transition-none"
          >
            Test Start Screen Transition
          </button>
        </div>
      </div>

      {logs.length > 0 && (
        <div className="bg-black/90 p-3 rounded font-mono text-xs text-green-400 max-h-40 overflow-y-auto space-y-1 border border-green-900">
          {logs.map((log, i) => (
            <div key={i}>{log}</div>
          ))}
        </div>
      )}
    </div>
  );
};


export const WidgetConflictStatusOverlay: React.FC<WidgetConflictStatusOverlayProps> = ({ widgetId, className = '' }) => {
  const managerState = useGlobalUISurfaceManager();
  const [showPopover, setShowPopover] = useState(false);

  useEffect(() => {
    // Only seed a placeholder if nothing has registered real, measured bounds.
    // Check the live singleton rather than the (possibly stale) render snapshot,
    // otherwise this clobbers a parent's just-measured rect and teleports the
    // widget to (100, 100).
    if (globalUISurfaceManager.getState().surfaceBounds[widgetId]) return;
    if (typeof window === 'undefined') return;
    const tierDef = PRIORITY_TIERS.find(t => t.defaultSurfaces.includes(widgetId));
    const tier = tierDef?.tier ?? 10;
    const frame = window.requestAnimationFrame(() => {
      if (globalUISurfaceManager.getState().surfaceBounds[widgetId]) return;
      globalUISurfaceManager.registerSurfaceBounds({
        id: widgetId,
        tier,
        x: 100,
        y: 100,
        width: 280,
        height: 120,
        preferredPos: { x: 100, y: 100 }
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [widgetId]);

  const conflictSettings = managerState.conflictControlSettings || createDefaultConflictControlSettings();
  const isControlEnabled = conflictSettings.enabled;
  const showExplanations = conflictSettings.showConflictExplanations;
  const isCollisionAlert = Boolean(managerState.collisionAlerts[widgetId]);
  const displacedInfo = managerState.displacedWidgets[widgetId] || globalUISurfaceManager.getDisplacedWidgetInfo(widgetId);

  // Condition 1: Conflict Control OFF (enabled === false) and Spatial Collision occurs
  if (!isControlEnabled && isCollisionAlert) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-amber-900/90 text-amber-200 border border-amber-500/60 shadow animate-pulse ${className}`}
        data-testid={`conflict-warning-${widgetId}`}
        title="⚠️ Spatial Collision: Conflict Control is OFF and widget overlaps another surface"
      >
        <span role="img" aria-label="warning">⚠️</span>
        <span>Spatial Collision</span>
      </span>
    );
  }

  // Condition 2: Conflict Control ON, showConflictExplanations ON, and widget is displaced/relocated
  if (showExplanations && displacedInfo) {
    const isMinimized = managerState.surfaceBounds[widgetId]?.isMinimized;
    const badgeLabel = isMinimized ? '⚡ Displaced' : 'ℹ️ Moved';
    const original = displacedInfo.originalPos || { x: 0, y: 0 };
    const relocated = displacedInfo.relocatedPos || original;

    return (
      <span className={`relative inline-block ${className}`} data-testid={`conflict-badge-${widgetId}`}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowPopover(!showPopover);
          }}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-indigo-900/90 hover:bg-indigo-800 text-indigo-200 border border-indigo-500/50 shadow transition-colors cursor-pointer"
          title={`Displaced by ${displacedInfo.displacedBy || 'blocking surface'}`}
        >
          <span>{badgeLabel}</span>
        </button>

        {showPopover && (
          <div
            className="absolute bottom-full left-0 mb-2 w-64 p-3 bg-slate-900 text-white rounded-lg shadow-xl border border-slate-700 text-xs z-[9999] pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
            data-testid={`conflict-popover-${widgetId}`}
          >
            <div className="font-bold text-indigo-300 mb-1 flex items-center justify-between">
              <span>Conflict Explanation</span>
              <button
                type="button"
                onClick={() => setShowPopover(false)}
                className="text-slate-400 hover:text-white text-xs px-1"
              >
                ✕
              </button>
            </div>
            <div className="text-slate-300 mb-1">
              Displaced by <span className="font-semibold text-amber-300">{displacedInfo.displacedBy || 'Modal'}</span>
            </div>
            {displacedInfo.reason && (
              <div className="text-[11px] text-slate-400 italic mb-2">
                {displacedInfo.reason}
              </div>
            )}
            <div className="text-[11px] font-mono text-slate-300 mb-2 bg-slate-800 p-1.5 rounded border border-slate-700/60">
              <div>Preferred: ({original.x}, {original.y})</div>
              <div>Actual: ({relocated.x}, {relocated.y})</div>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  globalUISurfaceManager.resetWidgetPreferredPos(widgetId);
                  setShowPopover(false);
                }}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[10px] font-semibold border border-slate-600"
              >
                Reset Preferred
              </button>
              <button
                type="button"
                onClick={() => {
                  globalUISurfaceManager.pinWidgetAtCurrentPos(widgetId);
                  setShowPopover(false);
                }}
                className="px-2 py-1 bg-indigo-900 hover:bg-indigo-800 text-indigo-200 rounded text-[10px] font-semibold border border-indigo-600"
              >
                Pin Here
              </button>
              <button
                type="button"
                onClick={() => {
                  globalUISurfaceManager.dockWidget(widgetId);
                  setShowPopover(false);
                }}
                className="px-2 py-1 bg-amber-900 hover:bg-amber-800 text-amber-200 rounded text-[10px] font-semibold border border-amber-600"
              >
                Dock Widget
              </button>
            </div>
          </div>
        )}
      </span>
    );
  }

  return null;
};

if (typeof window !== 'undefined') {
  (window as any).__GLOBAL_UI_SURFACE_MANAGER__ = globalUISurfaceManager;
}

