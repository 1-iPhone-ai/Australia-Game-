// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { type KEYBOARD_SHORTCUTS } from '../data/regions-challenges-goods';
import { canonicalStateFromLiveRuntime } from '../data/types';
import { globalUISurfaceManager } from '../screens/shared-parts';
import { V101HowToPlay, v101HowToPlayLines } from '../saves/first-run-and-save-safety';
import { v110WindowSurfaceId } from '../data/foundations-v110';
// </imports>
// ============================================================================
// SECTION 20AM: V9.6 PERFORMANCE — STATE SLICES, STABLE HANDLERS, SIMULATION CLONE CACHE, RENDER DIAGNOSTICS
// ----------------------------------------------------------------------------
// A refactor with no gameplay change: the same results, computed with less work and better structure.
//   • State slices: 138 of the 168 useState hooks in AustraliaGame live in 15 useReducer slices (useStateSlice).
//     Setters keep useState's contract — stable identity, an Object.is bail-out that schedules no render when
//     nothing is queued, functional updates applied in call order, and a bail-out when a batch ends where it
//     began. The core game-state run (aiPlayer, teams, the AI queue — its updaters read refs) and two fields
//     whose existing types carry `any` stay on useState.
//   • Stable handler kit (useStableKit): inline callbacks and objects handed to memoised HUD panels keep one
//     identity and always run the latest closure, so ExperienceLayerNav, PlayerControlStatusBar, FeedbackStrip
//     GuidedWelcomeCard, V9MatchHeader and V9CohesionPlay (now React.memo) skip renders whose inputs did not change.
//   • KeyboardShortcutsHelpModal moved out of the component body (it was a new component type every render,
//     so React unmounted and remounted it each time).
//   • Background AI: candidate simulations in one evaluation share one serialisation of the unchanged live state
//     (withCanonicalCloneBatch → canonicalStateJson); every candidate still parses its own fresh clone, so the
//     JSON semantics are exactly V9.5's.
//   • Render diagnostics (dev): with the existing diagnosticsSettings.enabled switch on, an overlay counts renders
//     and render→commit time for the game and the memoised panels. Off: one boolean check per render.
//   • Remaining `as any` on component state/settings access: 95 redundant `(gameState as any)` casts removed
//     (gameState is already `any`) and 8 `(gameSettings as any).<declared field>` casts replaced by typed access;
//     4 casts to undeclared settings fields stay.
// Measured (tools/selftest/cpu-profile.mjs, element-census.mjs, jsx-census.mjs; Chromium, scripted AI match):
//   • Production build, 3 full turns: 2,080 → 1,890 ms busy CPU (−9%); the Background AI's per-candidate state
//     serialisation — the single largest hot spot — is halved. Rendering itself costs ~3–4 ms per commit.
//   • Dev server (React's dev JSX runtime dominates there): a UI-only re-render creates 619 → 523 elements (−15%);
//     the memoised panels render 1–2 times across 19 game renders.
// Effect audit (AustraliaGame, 99 effects: 86 passive + 13 layout): every timer (7) and listener/subscription (7)
//   is cleaned up; 6 run on mount only; 75 have 1–3 dependencies and 17 have 4+; one (the render timer) has none
//   by design; 52 set state after commit — the main remaining render-count lever, left as is because changing
//   when they run would change behaviour. PostMatchDebriefModal stays inside the component (it closes over 41
//   values, 30 of them refs, and renders only at game over).
// ============================================================================

// ---- State slices ---------------------------------------------------------------------------------------------------------
export type V96SliceSetters<S> = { readonly [K in keyof S]: React.Dispatch<React.SetStateAction<S[K]>> };
export interface V96SliceAction<S> { readonly key: keyof S; readonly payload: unknown; readonly isFn: boolean; readonly base: S }
export interface V96SliceLive<S> { rendered: S; pending: number }

/** One field update in dispatch order. A result equal (field for field) to the state last rendered returns that very
 *  object, so React bails out exactly as it does for a useState batch that ends where it began. */
export function reduceStateSlice<S extends object>(state: S, action: V96SliceAction<S>): S {
  const prev = state[action.key];
  const next = (action.isFn ? (action.payload as (p: S[keyof S]) => S[keyof S])(prev) : action.payload) as S[keyof S];
  if (Object.is(prev, next)) return state;
  const out = { ...state, [action.key]: next } as S;
  const base = action.base;
  if (base !== state && (Object.keys(out) as Array<keyof S>).every(k => Object.is(out[k], base[k]))) return base;
  return out;
}

/** Setter core (React's useState eager path, per field): with nothing queued the update is computed now and an
 *  unchanged value schedules nothing; otherwise the update (value or updater) is queued for the next render. */
export function makeSliceSetters<S extends object>(keys: ReadonlyArray<keyof S>, live: V96SliceLive<S>, dispatch: (a: V96SliceAction<S>) => void): V96SliceSetters<S> {
  const out: Partial<Record<keyof S, unknown>> = {};
  keys.forEach(key => {
    out[key] = (update: unknown) => {
      const isFn = typeof update === 'function';
      if (live.pending === 0) {
        const prev = live.rendered[key];
        const next = isFn ? (update as (p: S[keyof S]) => S[keyof S])(prev) : update;
        if (Object.is(prev, next)) return;
        live.pending += 1;
        dispatch({ key, payload: next, isFn: false, base: live.rendered });
        return;
      }
      live.pending += 1;
      dispatch({ key, payload: update, isFn, base: live.rendered });
    };
  });
  return out as unknown as V96SliceSetters<S>;
}

/** A group of useState fields in one reducer. The fields are fixed by the initializer (called once, at mount). */
export function useStateSlice<S extends object>(init: () => S): [S, V96SliceSetters<S>] {
  const [state, dispatch] = React.useReducer(reduceStateSlice<S>, null, () => init());
  const liveRef = React.useRef<V96SliceLive<S> | null>(null);
  if (!liveRef.current) liveRef.current = { rendered: state, pending: 0 };
  // Every update queued before this render is applied by it (the app uses no transitions or render-phase updates).
  liveRef.current.rendered = state;
  liveRef.current.pending = 0;
  const settersRef = React.useRef<V96SliceSetters<S> | null>(null);
  if (!settersRef.current) settersRef.current = makeSliceSetters(Object.keys(state) as Array<keyof S>, liveRef.current, dispatch);
  return [state, settersRef.current];
}

// ---- Stable handler kit -----------------------------------------------------------------------------------------------------
export interface V96StableKit {
  /** The same function identity per key; each call runs the closure given on the latest render. */
  fn<A extends unknown[], R>(key: string, impl: (...args: A) => R): (...args: A) => R;
  /** The value made on the first render and re-made only when a dependency changes (Object.is). */
  value<T>(key: string, deps: readonly unknown[], make: () => T): T;
  /** A handler object with one identity per key whose methods run the latest object's methods (fixed key set). */
  handlers<T extends object>(key: string, latest: T): T;
}
export function createStableKit(): V96StableKit {
  const latest = new Map<string, (...args: unknown[]) => unknown>();
  const wrappers = new Map<string, (...args: unknown[]) => unknown>();
  const values = new Map<string, { deps: readonly unknown[]; value: unknown }>();
  const latestObjs = new Map<string, object>();
  const handlerObjs = new Map<string, object>();
  return {
    fn<A extends unknown[], R>(key: string, impl: (...args: A) => R): (...args: A) => R {
      latest.set(key, impl as (...args: unknown[]) => unknown);
      let w = wrappers.get(key);
      if (!w) { w = (...args: unknown[]) => (latest.get(key) as (...a: unknown[]) => unknown)(...args); wrappers.set(key, w); }
      return w as (...args: A) => R;
    },
    value<T>(key: string, deps: readonly unknown[], make: () => T): T {
      const prev = values.get(key);
      if (prev && prev.deps.length === deps.length && prev.deps.every((d, i) => Object.is(d, deps[i]))) return prev.value as T;
      const value = make();
      values.set(key, { deps: [...deps], value });
      return value;
    },
    handlers<T extends object>(key: string, latest: T): T {
      latestObjs.set(key, latest);
      let w = handlerObjs.get(key);
      if (!w) {
        const out: Record<string, unknown> = {};
        Object.keys(latest).forEach(name => {
          out[name] = (...args: unknown[]) => {
            const f = (latestObjs.get(key) as Record<string, unknown>)[name];
            return typeof f === 'function' ? (f as (...a: unknown[]) => unknown)(...args) : undefined;
          };
        });
        w = out;
        handlerObjs.set(key, w);
      }
      return w as T;
    }
  };
}
export function useStableKit(): V96StableKit {
  const ref = React.useRef<V96StableKit | null>(null);
  if (!ref.current) ref.current = createStableKit();
  return ref.current;
}

// ---- Background AI: one serialisation per live state inside a simulation batch -------------------------------------------------
interface V96CloneBatchState { depth: number; cache: WeakMap<object, string>; hits: number; misses: number }
/** Kept on the function object (hoisted), so reduceGameAction can use it however early it runs. */
export function canonicalCloneBatchState(): V96CloneBatchState {
  const holder = canonicalCloneBatchState as unknown as { state?: V96CloneBatchState };
  if (!holder.state) holder.state = { depth: 0, cache: new WeakMap<object, string>(), hits: 0, misses: 0 };
  return holder.state;
}
export function withCanonicalCloneBatch<T>(run: () => T): T {
  const st = canonicalCloneBatchState();
  st.depth += 1;
  try { return run(); }
  finally { st.depth -= 1; if (st.depth === 0) st.cache = new WeakMap<object, string>(); }
}
/** JSON.stringify(canonicalStateFromLiveRuntime(state)) — cached per state object while a batch is open. */
export function canonicalStateJson(state: unknown): string {
  const st = canonicalCloneBatchState();
  if (st.depth > 0 && state !== null && typeof state === 'object') {
    const hit = st.cache.get(state);
    if (hit !== undefined) { st.hits += 1; return hit; }
    st.misses += 1;
    const json = JSON.stringify(canonicalStateFromLiveRuntime(state));
    st.cache.set(state, json);
    return json;
  }
  return JSON.stringify(canonicalStateFromLiveRuntime(state));
}

// ---- Render diagnostics (dev; behind diagnosticsSettings.enabled) -----------------------------------------------------------------
export interface V96RenderStat { renders: number; lastMs: number; totalMs: number; timed: number }
export const V96_RENDER_STATS: { enabled: boolean; byName: Record<string, V96RenderStat> } = { enabled: false, byName: {} };
export function recordRender(name: string, ms?: number): void {
  if (!V96_RENDER_STATS.enabled) return;
  const s = (V96_RENDER_STATS.byName[name] ||= { renders: 0, lastMs: 0, totalMs: 0, timed: 0 });
  if (typeof ms === 'number') { s.lastMs = Math.round(ms * 10) / 10; s.totalMs += ms; s.timed += 1; }
  else s.renders += 1;
}
export function resetRenderStats(): void { V96_RENDER_STATS.byName = {}; }
/** Counts a panel's renders (React.memo skips do not count — that is the point). */
export function withRenderCount<P extends object>(name: string, Inner: React.ComponentType<P>): React.FC<P> {
  const Counted: React.FC<P> = props => { recordRender(name); return <Inner {...props} />; };
  Counted.displayName = name;
  return Counted;
}
export const RenderDiagnosticsPanel = React.memo(function RenderDiagnosticsPanel({ tick, onReset }: { tick: number; onReset: () => void }) {
  const rows = Object.entries(V96_RENDER_STATS.byName).sort((a, b) => b[1].renders - a[1].renders).slice(0, 10);
  const batch = canonicalCloneBatchState();
  return (
    <div className="fixed bottom-2 left-2 z-[9999] max-w-xs rounded-lg bg-black/85 text-white text-[11px] p-2 font-mono shadow-lg" data-testid="render-diagnostics" data-tick={tick} role="status" aria-label="Render counter">
      <div className="flex items-center justify-between gap-2 font-sans font-semibold mb-1"><span>⏱ Render counter</span><button type="button" className="underline opacity-80" onClick={onReset}>reset</button></div>
      {rows.map(([name, s]) => (
        <div key={name} className="flex justify-between gap-3"><span className="truncate">{name}</span><span>{s.renders}×{s.timed ? ` · ${s.lastMs}ms last · ${Math.round((s.totalMs / s.timed) * 10) / 10}ms avg` : ''}</span></div>
      ))}
      <div className="opacity-70 mt-1 font-sans">Background AI clone cache: {batch.hits} reused / {batch.misses} serialised</div>
    </div>
  );
});

// ---- The 50-action determinism script (runs against any build's exports; the V9.5 result is pinned below) --------------------------


// ---- Self-tests (pf01–pf34) ------------------------------------------------------------------------------------------------------

// V9.6 (SECTION 20AM): moved out of AustraliaGame unchanged (it captured nothing from the component), then memoised.
interface KeyboardShortcutsHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeStyles: any;
  surfaceState: any;
  keyboardShortcuts: typeof KEYBOARD_SHORTCUTS;
  gameSettings: any;
  /** V10.1 (SECTION 20BE): opens the full rules (Mechanics Directory) from the "How to play" section. */
  onOpenRules?: () => void;
}

const KeyboardShortcutsHelpModalView: React.FC<KeyboardShortcutsHelpModalProps> = ({
  isOpen,
  onClose,
  themeStyles,
  surfaceState,
  keyboardShortcuts,
  gameSettings,
  onOpenRules,
}) => {
  const modalRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!isOpen) return;

    const prevActiveElement = document.activeElement as HTMLElement | null;

    if (modalRef.current) {
      const focusables = modalRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length > 0) {
        focusables[0].focus({ preventScroll: true });
      } else {
        modalRef.current.focus({ preventScroll: true });
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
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
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement || !modalRef.current.contains(document.activeElement)) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (prevActiveElement && typeof prevActiveElement.focus === 'function') {
        try {
          prevActiveElement.focus({ preventScroll: true });
        } catch (_) {
          prevActiveElement.focus();
        }
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 ${
        (!surfaceState.backdropOwner || surfaceState.backdropOwner === v110WindowSurfaceId('help_shortcuts_modal', gameSettings)) // V11.0 (SECTION 20BL, Q4): its own id while Find Anything is on (was "ask_game_ai")
          ? "bg-black bg-opacity-50"
          : "bg-transparent"
      } flex items-center justify-center p-4`}
      style={{ zIndex: globalUISurfaceManager.getZIndex(v110WindowSurfaceId('help_shortcuts_modal', gameSettings)) }} /* V11.0 (SECTION 20BL, Q4): its own id while Find Anything is on */
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="keyboard-shortcuts-title"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className={`${themeStyles.card} ${themeStyles.text} ${themeStyles.border} border rounded-xl max-w-2xl w-full max-h-[calc(100dvh-2rem)] h-[calc(100dvh-2rem)] flex flex-col min-h-0 overflow-hidden shadow-2xl focus:outline-none`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className={`flex justify-between items-center px-4 sm:px-6 py-3 sm:py-4 border-b shrink-0 ${themeStyles.border}`}>
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl" aria-hidden="true">⌨️</span>
            <h3 id="keyboard-shortcuts-title" className="text-xl sm:text-2xl font-bold">
              Help &amp; Keyboard Shortcuts
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`${themeStyles.buttonSecondary} px-3 py-1 rounded hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-sky-500`}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>
        
        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain min-h-0 p-4 sm:p-6">
          {/* V10.1 (SECTION 20BE): Help was shortcuts and a list of nouns; "How to play" comes first, the shortcuts stay below. */}
          <V101HowToPlay lines={v101HowToPlayLines({ winCondition: gameSettings?.winCondition, actionsPerDay: gameSettings?.actionLimitsEnabled === false ? null : Number(gameSettings?.playerActionsPerDay) || null, autosaveOn: gameSettings?.matchRecoveryEnabled === true })} onOpenRules={onOpenRules} themeBorder={themeStyles.border} />
          <h4 className="font-bold text-sm uppercase tracking-wide opacity-75 mb-2">Keyboard shortcuts</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(keyboardShortcuts)
              .filter(([key]) => key !== 'ctrl+shift+c')
              .map(([key, shortcut]) => (
                <div key={key} className={`${themeStyles.border} border rounded p-3 flex items-center justify-between gap-3 min-w-0`}>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold truncate">{shortcut.label}</div>
                    <div className="text-sm opacity-75 line-clamp-2">{shortcut.description}</div>
                  </div>
                  <kbd className="shrink-0 px-3 py-1 bg-gray-700 text-white rounded text-sm font-mono font-bold">
                    {key === ' ' ? 'Space' : key.toUpperCase()}
                  </kbd>
                </div>
              ))}
            {gameSettings.notificationClearShortcut !== 'disabled' && (
              <div className={`${themeStyles.border} border rounded p-3 flex items-center justify-between gap-3 min-w-0`}>
                <div className="min-w-0 flex-1">
                  <div className="font-bold truncate">Clear Notifications</div>
                  <div className="text-sm opacity-75">Clear all notifications</div>
                </div>
                <kbd className="shrink-0 px-3 py-1 bg-gray-700 text-white rounded text-sm font-mono font-bold">
                  {gameSettings.notificationClearShortcut.toUpperCase()}
                </kbd>
              </div>
            )}
          </div>
        </div>
        
        {/* Sticky Footer */}
        <div className={`px-4 sm:px-6 py-3 border-t shrink-0 ${themeStyles.border} text-sm opacity-75 text-center`}>
          These keys work on the PLAY screen while you are not typing in a field
        </div>
      </div>
    </div>
  );
};
export const KeyboardShortcutsHelpModal = React.memo(withRenderCount('KeyboardShortcutsHelpModal', KeyboardShortcutsHelpModalView));

