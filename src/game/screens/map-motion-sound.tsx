// <imports> written by `npm run imports`: do not edit this block
import React, { useEffect, useRef, useState } from 'react';
import { ADJACENT_REGIONS, REGIONS } from '../data/regions-challenges-goods';
import { CHALLENGE_REGION_CODES, type ChallengeRegionCode, isChallengeRegionCode } from '../rules/challenge-decisions';
// </imports>
// ============================================================================
// SECTION 20AJ: V9.6 MAP, MOTION & SOUND — IT LOOKS AND SOUNDS LIKE A GAME
// ----------------------------------------------------------------------------
//   • An inline SVG map of Australia: the eight regions are hand-authored, simplified polygons
//     (recognisable, not survey-accurate) that are clickable and hoverable; travel routes are
//     drawn between neighbours (plus the Bass Strait crossing); player and rival tokens glide
//     along the route when they travel (CSS transitions; none under reduced motion).
//   • Micro-feedback: a challenge roll card (dice tumble + odds bar), money pop-ups, a region
//     flash when an event lands, and a turn-change wipe.
//   • Sound: Web Audio synthesised effects (no files) for challenge success / fail, cash,
//     travel, turn end and event alarms. Master volume (default 0.4) and mute; silent until the
//     first user interaction, as browsers require.
//   • Settings: visualMode 'enhanced' (default) | 'classic' — classic restores the V9.5 dot map
//     and no new effects; soundEnabled (default true); soundVolume (0.4); reducedMotion
//     'system' (default, follows the OS) | 'on' | 'off'.
// The map and the feel layer are their own React.memo components with stable props. Nothing
// here touches game state, RNG or saves (noise for the travel whoosh is a fixed xorshift).
// ============================================================================

export type VisualMode = 'enhanced' | 'classic';
export type ReducedMotionPreference = 'system' | 'on' | 'off';
export type FeelMotion = 'full' | 'reduced';
export const DEFAULT_SOUND_VOLUME = 0.4;

export function isVisualMode(v: unknown): v is VisualMode { return v === 'enhanced' || v === 'classic'; }
export function isReducedMotionPreference(v: unknown): v is ReducedMotionPreference { return v === 'system' || v === 'on' || v === 'off'; }
export function resolveVisualMode(settings: { visualMode?: unknown } | null | undefined): VisualMode { return settings && isVisualMode(settings.visualMode) ? settings.visualMode : 'enhanced'; }
export function toggleVisualMode(mode: VisualMode): VisualMode { return mode === 'classic' ? 'enhanced' : 'classic'; }
export function sanitizeSoundVolume(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(1, Math.round(v * 100) / 100)) : DEFAULT_SOUND_VOLUME;
}
/** Motion for the V9.6 effects: the explicit setting wins; 'system' follows the OS; the accessibility switch always reduces. */
export function resolveFeelMotion(settings: { reducedMotion?: unknown; accessibilitySettings?: { reduceMotion?: boolean; reducedMotion?: boolean } | null } | null | undefined, osPrefersReduced: boolean): FeelMotion {
  const a = settings?.accessibilitySettings;
  if (a && (a.reduceMotion === true || a.reducedMotion === true)) return 'reduced';
  const pref: ReducedMotionPreference = settings && isReducedMotionPreference(settings.reducedMotion) ? settings.reducedMotion : 'system';
  if (pref === 'on') return 'reduced';
  if (pref === 'off') return 'full';
  return osPrefersReduced ? 'reduced' : 'full';
}
/** Live `prefers-reduced-motion` (false where matchMedia is unavailable). */
export function useOsReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  const read = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : false);
  const [reduced, setReduced] = useState<boolean>(read);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(query);
    const onChange = () => setReduced(mq.matches);
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
    return () => { if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', onChange); };
  }, []);
  return reduced;
}

// ---- Map geometry (percent space: x 0–100 left→right, y 0–100 top→bottom) -----------------------------------
export type MapPoint = readonly [number, number];
export interface AustraliaMapRegionShape { readonly points: readonly MapPoint[]; readonly anchor: { readonly x: number; readonly y: number }; readonly fillHint: string }
export const AUSTRALIA_MAP_REGIONS: Readonly<Record<ChallengeRegionCode, AustraliaMapRegionShape>> = {
  WA: { anchor: { x: 15, y: 55 }, fillHint: '#d97706', points: [[36, 14], [32, 15], [28, 17], [24, 20], [20, 24], [16, 28], [12, 30], [8, 34], [6, 40], [4, 46], [3, 52], [5, 60], [6, 68], [8, 74], [12, 78], [20, 80], [26, 79], [32, 77], [36, 75], [36, 52]] },
  NT: { anchor: { x: 45, y: 35 }, fillHint: '#b45309', points: [[36, 14], [40, 10], [44, 8], [48, 9], [52, 7], [56, 9], [59, 13], [58, 18], [60, 20], [60, 52], [36, 52]] },
  QLD: { anchor: { x: 80, y: 35 }, fillHint: '#f4a261', points: [[60, 20], [62, 26], [65, 27], [67, 22], [69, 16], [71, 9], [73, 3], [75, 2], [76, 7], [78, 13], [81, 18], [85, 23], [89, 28], [92, 33], [95, 40], [97, 47], [97, 56], [64, 56], [64, 52], [60, 52]] },
  SA: { anchor: { x: 45, y: 75 }, fillHint: '#e9c46a', points: [[36, 52], [64, 52], [64, 86], [60, 84], [57, 80], [54, 78], [52, 81], [50, 77], [48, 79], [46, 81], [42, 78], [38, 76], [36, 75]] },
  NSW: { anchor: { x: 80, y: 65 }, fillHint: '#e76f51', points: [[64, 56], [97, 56], [96, 62], [95, 68], [93, 74], [92, 80], [84, 77], [78, 76], [70, 74], [64, 76]] },
  VIC: { anchor: { x: 65, y: 85 }, fillHint: '#264653', points: [[64, 76], [70, 74], [78, 76], [84, 77], [92, 80], [92, 83], [86, 85], [80, 86], [76, 88], [70, 87], [64, 86]] },
  ACT: { anchor: { x: 75, y: 70 }, fillHint: '#6d597a', points: [[75, 67.5], [77.5, 70], [75, 72.5], [72.5, 70]] },
  TAS: { anchor: { x: 75.5, y: 94.5 }, fillHint: '#2a9d8f', points: [[70, 91], [74, 90], [79, 90], [82, 92], [81, 96], [78, 99], [74, 99], [71, 96]] }
};
export type MapRouteKind = 'land' | 'sea';
/** Neighbour routes (ADJACENT_REGIONS) plus the Bass Strait crossing. */
export const AUSTRALIA_MAP_ROUTES: ReadonlyArray<readonly [ChallengeRegionCode, ChallengeRegionCode, MapRouteKind]> = (() => {
  const out: Array<readonly [ChallengeRegionCode, ChallengeRegionCode, MapRouteKind]> = [];
  const adj = ADJACENT_REGIONS as Record<string, string[]>;
  CHALLENGE_REGION_CODES.forEach(a => (adj[a] || []).forEach(b => {
    if (!isChallengeRegionCode(b)) return;
    if (!out.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) out.push([a, b, 'land']);
  }));
  out.push(['VIC', 'TAS', 'sea']);
  return out;
})();
export function mapPolygonPath(points: readonly MapPoint[]): string {
  return points.length ? `M ${points.map(([x, y]) => `${x} ${y}`).join(' L ')} Z` : '';
}
/** Where a region's marker sits: the V9.5 `position` in classic mode (kept as the fallback), the map anchor otherwise. */
export function regionAnchor(code: string, mode: VisualMode): { x: number; y: number } {
  const region: { position?: { x?: unknown; y?: unknown } } | undefined = REGIONS[code];
  const classic = { x: Number(region?.position?.x) || 50, y: Number(region?.position?.y) || 50 };
  if (mode === 'classic' || !isChallengeRegionCode(code)) return classic;
  return { ...AUSTRALIA_MAP_REGIONS[code].anchor };
}

// ---- Map model (the memoised component's only data prop) -------------------------------------------------------
export type MapControl = 'player' | 'ai' | 'neutral';
export interface MapRegionView { code: string; name: string; control: MapControl; visited: boolean; hasEvent: boolean; reachable: boolean; selected: boolean; current: boolean }
export interface MapTokenView { id: string; label: string; kind: 'player' | 'ally' | 'ai'; region: string }
export interface AustraliaMapModel { regions: MapRegionView[]; tokens: MapTokenView[]; currentRegion: string; signature: string }
export function buildAustraliaMapModel(i: { regions: MapRegionView[]; tokens: MapTokenView[]; currentRegion: string }): AustraliaMapModel {
  const signature = JSON.stringify([i.currentRegion, i.regions.map(r => [r.code, r.control, r.visited, r.hasEvent, r.reachable, r.selected, r.current]), i.tokens.map(t => [t.id, t.label, t.kind, t.region])]);
  return { regions: i.regions, tokens: i.tokens, currentRegion: i.currentRegion, signature };
}
/** Keep the previous model object while nothing visible changed, so React.memo can skip the map. */
export function stabilizeMapModel(cache: { current: AustraliaMapModel | null }, next: AustraliaMapModel): AustraliaMapModel {
  if (cache.current && cache.current.signature === next.signature) return cache.current;
  cache.current = next;
  return next;
}
export const MAP_CONTROL_FILL: Readonly<Record<MapControl, string>> = { player: '#3b82f6', ai: '#ec4899', neutral: '#64748b' };
export function regionFill(view: MapRegionView): { fill: string; opacity: number } {
  if (view.control !== 'neutral') return { fill: MAP_CONTROL_FILL[view.control], opacity: 0.62 };
  const hint = isChallengeRegionCode(view.code) ? AUSTRALIA_MAP_REGIONS[view.code].fillHint : MAP_CONTROL_FILL.neutral;
  return { fill: hint, opacity: view.visited ? 0.55 : 0.32 };
}
/** Regions whose events are new since the last signature (for the flash). */
export function newEventRegions(previous: readonly string[], current: readonly string[]): string[] {
  return current.filter(r => !previous.includes(r));
}
export function mapTransitionMs(motion: FeelMotion, kind: 'token' | 'hover' | 'flash'): number {
  if (motion === 'reduced') return 0;
  return kind === 'token' ? 900 : kind === 'hover' ? 160 : 2400;
}

export const WP4_FEEL_CSS = `
@keyframes wp4-flash { 0% { fill-opacity: 0.95 } 35% { fill-opacity: 0.3 } 70% { fill-opacity: 0.9 } 100% { fill-opacity: inherit } }
@keyframes wp4-draw { from { stroke-dashoffset: 100 } to { stroke-dashoffset: 0 } }
@keyframes wp4-rise { 0% { opacity: 0; transform: translateY(6px) } 15% { opacity: 1; transform: none } 75% { opacity: 1 } 100% { opacity: 0; transform: translateY(-18px) } }
@keyframes wp4-wipe { 0% { transform: translateX(-100%) } 45%, 55% { transform: translateX(0) } 100% { transform: translateX(100%) } }
@keyframes wp4-tumble { from { transform: rotate(0deg) } to { transform: rotate(720deg) } }
@keyframes wp4-fill { from { width: 0 } }
.wp4-region { cursor: pointer; transition: fill-opacity 160ms ease, stroke-width 160ms ease }
.wp4-region:hover, .wp4-region:focus-visible { fill-opacity: 0.85; stroke-width: 0.9 }
.wp4-region.wp4-flashing { animation: wp4-flash 2400ms ease-out 1 }
.wp4-journey { stroke-dasharray: 100; animation: wp4-draw 900ms ease-out both }
.wp4-pop { animation: wp4-rise 1400ms ease-out both }
.wp4-wipe { animation: wp4-wipe 900ms cubic-bezier(0.4, 0, 0.2, 1) both }
.wp4-dice { display: inline-block; animation: wp4-tumble 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both }
.wp4-oddsbar { animation: wp4-fill 700ms ease-out both }
[data-wp4-motion="reduced"] *, [data-wp4-motion="reduced"] *::before, [data-wp4-motion="reduced"] *::after { animation: none !important; transition: none !important }
`;

export interface AustraliaMapSvgProps { model: AustraliaMapModel; motion: FeelMotion; onActivate: (code: string) => void }
/** The enhanced map layer: polygons, routes and tokens. Sits under the existing region markers (which keep every badge). */
export const AustraliaMapSvg = React.memo(function AustraliaMapSvg({ model, motion, onActivate }: AustraliaMapSvgProps) {
  const [flash, setFlash] = useState<string[]>([]);
  const [journey, setJourney] = useState<{ from: string; to: string; key: number } | null>(null);
  const prevEvents = useRef<string[] | null>(null);
  const prevRegion = useRef<string | null>(null);
  const eventRegions = model.regions.filter(r => r.hasEvent).map(r => r.code);
  const eventKey = eventRegions.join(',');
  useEffect(() => {
    const prev = prevEvents.current;
    prevEvents.current = eventRegions;
    if (!prev) return;
    const fresh = newEventRegions(prev, eventRegions);
    if (!fresh.length) return;
    setFlash(fresh);
    const t = setTimeout(() => setFlash([]), mapTransitionMs(motion, 'flash') || 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventKey]);
  useEffect(() => {
    const prev = prevRegion.current;
    prevRegion.current = model.currentRegion;
    if (prev && prev !== model.currentRegion) setJourney(j => ({ from: prev, to: model.currentRegion, key: (j?.key || 0) + 1 }));
  }, [model.currentRegion]);
  const tokenMs = mapTransitionMs(motion, 'token');
  const tokensByRegion: Record<string, MapTokenView[]> = {};
  model.tokens.forEach(t => { (tokensByRegion[t.region] = tokensByRegion[t.region] || []).push(t); });
  const current = model.currentRegion;
  return (
    <div className="absolute inset-0" data-testid="enhanced-map" data-wp4-motion={motion}>
      <style>{WP4_FEEL_CSS}</style>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" role="img" aria-label="Map of Australia's states and territories">
        <defs>
          <radialGradient id="wp4-sea" cx="60%" cy="45%" r="75%"><stop offset="0%" stopColor="#1e3a5f" /><stop offset="100%" stopColor="#0b1726" /></radialGradient>
        </defs>
        <rect x="0" y="0" width="100" height="100" fill="url(#wp4-sea)" />
        {AUSTRALIA_MAP_ROUTES.map(([a, b, kind]) => {
          const pa = AUSTRALIA_MAP_REGIONS[a].anchor; const pb = AUSTRALIA_MAP_REGIONS[b].anchor;
          const fromCurrent = a === current || b === current;
          const other = a === current ? b : a;
          const reachable = fromCurrent && Boolean(model.regions.find(r => r.code === other)?.reachable);
          return <line key={`${a}-${b}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={reachable ? '#facc15' : '#94a3b8'} strokeOpacity={reachable ? 0.9 : 0.35} strokeWidth={reachable ? 0.7 : 0.4} strokeDasharray={kind === 'sea' ? '1.2 1.2' : reachable ? undefined : '0.8 0.8'} vectorEffect="non-scaling-stroke" data-testid={`map-route-${a}-${b}`} />;
        })}
        {model.regions.map(r => {
          const shape = isChallengeRegionCode(r.code) ? AUSTRALIA_MAP_REGIONS[r.code] : null;
          if (!shape) return null;
          const f = regionFill(r);
          return (
            <path key={r.code} d={mapPolygonPath(shape.points)} className={`wp4-region${flash.includes(r.code) ? ' wp4-flashing' : ''}`} fill={f.fill} fillOpacity={f.opacity}
              stroke={r.current ? '#4ade80' : r.selected ? '#ffffff' : '#0f172a'} strokeWidth={r.current || r.selected ? 0.8 : 0.35} vectorEffect="non-scaling-stroke"
              onClick={() => onActivate(r.code)} data-testid={`map-shape-${r.code}`} data-control={r.control} data-flash={flash.includes(r.code) ? 'true' : undefined}>
              <title>{r.name}</title>
            </path>
          );
        })}
        {journey && isChallengeRegionCode(journey.from) && isChallengeRegionCode(journey.to) && (
          <line key={journey.key} className="wp4-journey" x1={AUSTRALIA_MAP_REGIONS[journey.from].anchor.x} y1={AUSTRALIA_MAP_REGIONS[journey.from].anchor.y} x2={AUSTRALIA_MAP_REGIONS[journey.to].anchor.x} y2={AUSTRALIA_MAP_REGIONS[journey.to].anchor.y} pathLength={100} stroke="#4ade80" strokeWidth={1} vectorEffect="non-scaling-stroke" data-testid="map-journey" />
        )}
      </svg>
      {model.tokens.map(t => {
        const at = regionAnchor(t.region, 'enhanced');
        const stack = tokensByRegion[t.region] || [];
        const idx = stack.indexOf(t);
        const dy = t.kind === 'ai' ? -5.5 : 5.5 + Math.max(0, idx) * 0.5;
        return (
          <div key={t.id} className="absolute pointer-events-none z-30" data-testid={`map-token-${t.id}`} data-region={t.region}
            style={{ left: `${at.x}%`, top: `${Math.max(2, Math.min(98, at.y + dy))}%`, transform: 'translate(-50%, -50%)', transition: tokenMs ? `left ${tokenMs}ms cubic-bezier(0.4, 0, 0.2, 1), top ${tokenMs}ms cubic-bezier(0.4, 0, 0.2, 1)` : 'none' }}>
            <span className={`text-[11px] whitespace-nowrap px-2 py-0.5 rounded-full font-bold shadow ${t.kind === 'ai' ? 'bg-pink-700 text-pink-50 border border-pink-300' : t.kind === 'ally' ? 'bg-sky-700 text-sky-50' : 'bg-green-600 text-white'}`}>
              {t.kind === 'ai' ? '◆' : '▲'} {t.label}
            </span>
          </div>
        );
      })}
    </div>
  );
});

// ---- Game-feel bus (presentation events that are not state changes) ---------------------------------------------
export type GameFeelEvent = { kind: 'challenge'; actor: 'human' | 'ai'; success: boolean; odds: number; label: string };
const gameFeelListeners = new Set<(e: GameFeelEvent) => void>();
export function emitGameFeel(e: GameFeelEvent): void { gameFeelListeners.forEach(l => { try { l(e); } catch { /* presentation only */ } }); }
export function subscribeGameFeel(listener: (e: GameFeelEvent) => void): () => void {
  if (gameFeelListeners.size > 16) gameFeelListeners.clear();
  gameFeelListeners.add(listener);
  return () => { gameFeelListeners.delete(listener); };
}
export function formatMoneyDelta(delta: number): string {
  const v = Math.round(delta);
  return `${v >= 0 ? '+' : '−'}$${Math.abs(v).toLocaleString('en-AU')}`;
}
export function turnWipeLabel(isHumanTurn: boolean, actorName: string): string { return isHumanTurn ? 'Your turn' : `${actorName || 'Rival'}'s turn`; }
/** Odds-bar width (%) and tone for the roll card. */
export function rollCardModel(odds: number, success: boolean): { width: number; tone: 'good' | 'bad'; label: string } {
  const w = Math.max(0, Math.min(100, Math.round(odds * 100)));
  return { width: w, tone: success ? 'good' : 'bad', label: `${w}% — ${success ? 'success' : 'failed'}` };
}

// ---- Sound (Web Audio, synthesised) -----------------------------------------------------------------------------
export type GameSoundKind = 'success' | 'fail' | 'cash' | 'travel' | 'turn' | 'alarm';
export type SynthWave = 'sine' | 'square' | 'sawtooth' | 'triangle';
export interface SynthTone { start: number; duration: number; freq: number; endFreq?: number; wave: SynthWave; gain: number }
export interface SynthSound { tones: SynthTone[]; noise?: { start: number; duration: number; gain: number; filterFrom: number; filterTo: number } }
export const GAME_SOUND_SPECS: Readonly<Record<GameSoundKind, SynthSound>> = {
  success: { tones: [{ start: 0, duration: 0.12, freq: 523.25, wave: 'triangle', gain: 0.5 }, { start: 0.1, duration: 0.12, freq: 659.25, wave: 'triangle', gain: 0.5 }, { start: 0.2, duration: 0.26, freq: 783.99, wave: 'triangle', gain: 0.55 }] },
  fail: { tones: [{ start: 0, duration: 0.18, freq: 311.13, endFreq: 261.63, wave: 'sawtooth', gain: 0.32 }, { start: 0.17, duration: 0.34, freq: 233.08, endFreq: 155.56, wave: 'sawtooth', gain: 0.32 }] },
  cash: { tones: [{ start: 0, duration: 0.07, freq: 1318.5, wave: 'square', gain: 0.22 }, { start: 0.08, duration: 0.14, freq: 1760, wave: 'square', gain: 0.22 }] },
  travel: { tones: [{ start: 0, duration: 0.45, freq: 220, endFreq: 440, wave: 'sine', gain: 0.18 }], noise: { start: 0, duration: 0.55, gain: 0.25, filterFrom: 400, filterTo: 2400 } },
  turn: { tones: [{ start: 0, duration: 0.18, freq: 659.25, wave: 'sine', gain: 0.4 }, { start: 0.16, duration: 0.3, freq: 880, wave: 'sine', gain: 0.35 }] },
  alarm: { tones: [0, 1, 2, 3, 4, 5].map(k => ({ start: k * 0.13, duration: 0.11, freq: k % 2 ? 660 : 880, wave: 'square' as SynthWave, gain: 0.2 })) }
};
export function synthSoundDuration(s: SynthSound): number {
  return Math.max(0, ...s.tones.map(t => t.start + t.duration), s.noise ? s.noise.start + s.noise.duration : 0);
}
/** Deterministic white-ish noise (xorshift32) — the whoosh never needs Math.random. */
export function deterministicNoise(length: number, seed = 0x9e3779b9): Float32Array {
  const out = new Float32Array(Math.max(0, Math.floor(length)));
  let s = (seed >>> 0) || 1;
  for (let i = 0; i < out.length; i++) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; out[i] = (s / 0xffffffff) * 2 - 1; }
  return out;
}
export function shouldPlayGameSound(settings: { soundEnabled?: unknown; soundVolume?: unknown } | null | undefined, unlocked: boolean): boolean {
  if (!unlocked || !settings) return false;
  if (settings.soundEnabled === false) return false;
  return sanitizeSoundVolume(settings.soundVolume) > 0;
}
type AudioCtor = new () => AudioContext;
class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private noiseBuffer: AudioBuffer | null = null;
  isUnlocked(): boolean { return this.unlocked; }
  /** V12.0: makes the AudioContext ready between two presses (it takes the browser about 25 ms), once the page was pressed at all; the next press only has to resume it where the browser still asks for that. */
  prepare(): void { if (!this.ctx && typeof navigator !== 'undefined' && (navigator as { userActivation?: { hasBeenActive?: boolean } }).userActivation?.hasBeenActive === true) this.unlock(); }
  /** Call from a user gesture (pointerdown / keydown) — creates or resumes the AudioContext. */
  unlock(): void {
    if (typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
        const Ctor = w.AudioContext || w.webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      this.unlocked = true;
    } catch { this.unlocked = false; }
  }
  play(kind: GameSoundKind, settings: { soundEnabled?: unknown; soundVolume?: unknown } | null | undefined): void {
    if (!shouldPlayGameSound(settings, this.unlocked) || !this.ctx) return;
    const ctx = this.ctx;
    const spec = GAME_SOUND_SPECS[kind];
    const volume = sanitizeSoundVolume(settings?.soundVolume);
    try {
      const master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
      const t0 = ctx.currentTime + 0.01;
      spec.tones.forEach(tone => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = tone.wave;
        osc.frequency.setValueAtTime(tone.freq, t0 + tone.start);
        if (tone.endFreq) osc.frequency.exponentialRampToValueAtTime(tone.endFreq, t0 + tone.start + tone.duration);
        g.gain.setValueAtTime(0.0001, t0 + tone.start);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, tone.gain), t0 + tone.start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + tone.start + tone.duration);
        osc.connect(g); g.connect(master);
        osc.start(t0 + tone.start); osc.stop(t0 + tone.start + tone.duration + 0.02);
      });
      if (spec.noise) {
        if (!this.noiseBuffer) {
          const data = deterministicNoise(Math.floor(ctx.sampleRate * 0.6));
          const buf = ctx.createBuffer(1, data.length, ctx.sampleRate);
          buf.getChannelData(0).set(data);
          this.noiseBuffer = buf;
        }
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(spec.noise.filterFrom, t0 + spec.noise.start);
        filter.frequency.exponentialRampToValueAtTime(spec.noise.filterTo, t0 + spec.noise.start + spec.noise.duration);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0 + spec.noise.start);
        g.gain.exponentialRampToValueAtTime(spec.noise.gain, t0 + spec.noise.start + spec.noise.duration * 0.4);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + spec.noise.start + spec.noise.duration);
        src.connect(filter); filter.connect(g); g.connect(master);
        src.start(t0 + spec.noise.start); src.stop(t0 + spec.noise.start + spec.noise.duration + 0.02);
      }
      setTimeout(() => { try { master.disconnect(); } catch { /* already gone */ } }, Math.ceil(synthSoundDuration(spec) * 1000) + 200);
    } catch { /* audio is best-effort */ }
  }
}
export const gameAudio = new GameAudioEngine();

// ---- Feel layer: pop-ups, wipe, roll card and the sound triggers ----------------------------------------------------
export interface GameFeelLayerProps {
  money: number;
  turnKey: string;
  isHumanTurn: boolean;
  actorName: string;
  eventKey: string;
  region: string;
  visualMode: VisualMode;
  motion: FeelMotion;
  soundEnabled: boolean;
  soundVolume: number;
  live: boolean;
}
export const GameFeelLayer = React.memo(function GameFeelLayer(p: GameFeelLayerProps) {
  const [pops, setPops] = useState<Array<{ id: number; text: string; positive: boolean }>>([]);
  const [wipe, setWipe] = useState<{ id: number; text: string } | null>(null);
  const [roll, setRoll] = useState<{ id: number; label: string; odds: number; success: boolean; actor: 'human' | 'ai' } | null>(null);
  const seq = useRef(0);
  const prev = useRef<{ money: number; turnKey: string; eventKey: string; region: string } | null>(null);
  const sound = useRef({ soundEnabled: p.soundEnabled, soundVolume: p.soundVolume });
  sound.current = { soundEnabled: p.soundEnabled, soundVolume: p.soundVolume };
  const enhanced = p.visualMode === 'enhanced';
  useEffect(() => {
    const unlock = () => gameAudio.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    const early = setTimeout(() => { if (sound.current.soundEnabled !== false) gameAudio.prepare(); }, 900);
    return () => { clearTimeout(early); window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
  }, []);
  useEffect(() => subscribeGameFeel(e => {
    gameAudio.play(e.success ? 'success' : 'fail', sound.current);
    if (!enhanced) return;
    seq.current += 1;
    const id = seq.current;
    setRoll({ id, label: e.label, odds: e.odds, success: e.success, actor: e.actor });
    setTimeout(() => setRoll(r => (r && r.id === id ? null : r)), 1600);
  }), [enhanced]);
  useEffect(() => {
    const before = prev.current;
    prev.current = { money: p.money, turnKey: p.turnKey, eventKey: p.eventKey, region: p.region };
    if (!before || !p.live) return;
    const timers: Array<ReturnType<typeof setTimeout>> = [];
    const delta = Math.round(p.money - before.money);
    if (delta !== 0 && Math.abs(delta) < 1000000) {
      if (delta >= 50) gameAudio.play('cash', sound.current);
      if (enhanced) {
        seq.current += 1;
        const id = seq.current;
        setPops(list => [...list, { id, text: formatMoneyDelta(delta), positive: delta > 0 }].slice(-4));
        timers.push(setTimeout(() => setPops(list => list.filter(x => x.id !== id)), 1500));
      }
    }
    if (p.region && before.region && p.region !== before.region) gameAudio.play('travel', sound.current);
    if (p.turnKey !== before.turnKey) {
      gameAudio.play('turn', sound.current);
      if (enhanced) {
        seq.current += 1;
        const id = seq.current;
        setWipe({ id, text: turnWipeLabel(p.isHumanTurn, p.actorName) });
        timers.push(setTimeout(() => setWipe(w => (w && w.id === id ? null : w)), p.motion === 'reduced' ? 700 : 950));
      }
    }
    const beforeEvents = before.eventKey ? before.eventKey.split(',') : [];
    const nowEvents = p.eventKey ? p.eventKey.split(',') : [];
    if (newEventRegions(beforeEvents, nowEvents).length) gameAudio.play('alarm', sound.current);
    return () => { timers.forEach(clearTimeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.money, p.turnKey, p.eventKey, p.region, p.live]);
  if (!enhanced) return null;
  const rc = roll ? rollCardModel(roll.odds, roll.success) : null;
  return (
    <div className="pointer-events-none" data-testid="game-feel-layer" data-wp4-motion={p.motion}>
      <style>{WP4_FEEL_CSS}</style>
      <div className="fixed top-16 right-4 z-[60] flex flex-col items-end gap-1" aria-live="polite">
        {pops.map(x => <div key={x.id} className={`wp4-pop text-sm font-extrabold px-2 py-0.5 rounded shadow ${x.positive ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`} data-testid="money-pop">{x.text}</div>)}
      </div>
      {wipe && (
        <div className="fixed inset-x-0 top-1/3 z-[55] overflow-hidden" aria-hidden="true">
          <div key={wipe.id} className={`${p.motion === 'reduced' ? '' : 'wp4-wipe'} bg-gradient-to-r from-transparent via-black/70 to-transparent text-white text-center py-4 text-2xl font-black tracking-wide`} data-testid="turn-wipe">{wipe.text}</div>
        </div>
      )}
      {roll && rc && (
        <div key={roll.id} className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-slate-900/95 text-white rounded-xl px-4 py-3 shadow-xl w-72 text-sm" role="status" data-testid="roll-card" data-success={roll.success ? 'true' : 'false'}>
          <div className="flex items-center gap-2 font-bold"><span className="wp4-dice text-xl">🎲</span><span className="truncate">{roll.actor === 'ai' ? '🤖 ' : ''}{roll.label}</span></div>
          <div className="mt-2 h-2 rounded bg-white/15 overflow-hidden"><div className={`wp4-oddsbar h-2 ${rc.tone === 'good' ? 'bg-emerald-400' : 'bg-red-400'}`} style={{ width: `${rc.width}%` }} /></div>
          <div className="mt-1 text-xs opacity-90">{roll.success ? '✅' : '❌'} {rc.label}</div>
        </div>
      )}
    </div>
  );
});

// ---- Self-tests (mf01–mf34) -----------------------------------------------------------------------------------------

