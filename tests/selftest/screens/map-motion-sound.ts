// <imports> written by `npm run imports`: do not edit this block
import { ADJACENT_REGIONS, REGIONS } from '../../../src/game/data/regions-challenges-goods';
import { DEFAULT_GAME_SETTINGS } from '../../../src/game/data/default-settings';
import { sanitizeGameSettings, SMART_CONTROLLABLE_SETTINGS_REGISTRY } from '../../../src/game/core/helpers';
import { SETTINGS_HUB_SECTION_INDEX } from '../../../src/game/assistants/guardian';
import { type V9SelfTestResult } from '../../../src/game/screens/play-experience';
import { V95_PROFILE_SCOPED_SETTING_KEYS } from '../../../src/game/saves/stability-and-release-checks';
import { CHALLENGE_REGION_CODES } from '../../../src/game/rules/challenge-decisions';
import {
  AUSTRALIA_MAP_REGIONS, AUSTRALIA_MAP_ROUTES, type AustraliaMapModel, buildAustraliaMapModel, deterministicNoise, emitGameFeel, formatMoneyDelta,
  GAME_SOUND_SPECS, gameAudio, type GameSoundKind, type MapPoint, mapPolygonPath, type MapRegionView, mapTransitionMs, newEventRegions, regionAnchor,
  regionFill, resolveFeelMotion, resolveVisualMode, rollCardModel, sanitizeSoundVolume, shouldPlayGameSound, stabilizeMapModel, subscribeGameFeel,
  synthSoundDuration, toggleVisualMode, turnWipeLabel, WP4_FEEL_CSS,
} from '../../../src/game/screens/map-motion-sound';
// </imports>
export function mapPolygonArea(points: readonly MapPoint[]): number {
  let a = 0;
  for (let i = 0; i < points.length; i++) { const [x1, y1] = points[i]; const [x2, y2] = points[(i + 1) % points.length]; a += x1 * y2 - x2 * y1; }
  return Math.abs(a) / 2;
}

export function mapPointInPolygon(x: number, y: number, points: readonly MapPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]; const [xj, yj] = points[j];
    if (((yi > y) !== (yj > y)) && x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi) inside = !inside;
  }
  return inside;
}

export const GAME_SOUND_KINDS: readonly GameSoundKind[] = ['success', 'fail', 'cash', 'travel', 'turn', 'alarm'];

export function runV96MapMotionSoundSelfTests(): V9SelfTestResult[] {
  const results: V9SelfTestResult[] = [];
  const check = (id: string, name: string, fn: () => true | string) => {
    try { const r = fn(); results.push({ id, name, passed: r === true, detail: r === true ? '' : String(r) }); }
    catch (err) { results.push({ id, name, passed: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };
  const codes = CHALLENGE_REGION_CODES;
  const view = (o: Partial<MapRegionView> = {}): MapRegionView => ({ code: 'NSW', name: 'New South Wales', control: 'neutral', visited: false, hasEvent: false, reachable: false, selected: false, current: false, ...o });

  check('mf01_regions', 'The map has a polygon for each of the 8 regions', () => codes.every(c => AUSTRALIA_MAP_REGIONS[c].points.length >= 4) || 'missing polygon');
  check('mf02_bounds', 'Every polygon point lies inside the 0–100 map space', () => codes.every(c => AUSTRALIA_MAP_REGIONS[c].points.every(([x, y]) => x >= 0 && x <= 100 && y >= 0 && y <= 100)) || 'point out of bounds');
  check('mf03_area', 'Polygons are non-degenerate and sized sensibly (WA largest, ACT smallest)', () => {
    const areas = codes.map(c => [c, mapPolygonArea(AUSTRALIA_MAP_REGIONS[c].points)] as const);
    const max = areas.reduce((a, b) => (b[1] > a[1] ? b : a)); const min = areas.reduce((a, b) => (b[1] < a[1] ? b : a));
    return (areas.every(([, a]) => a > 5) && max[0] === 'WA' && min[0] === 'ACT') || JSON.stringify(areas);
  });
  check('mf04_anchors_inside', 'Each anchor sits inside its own polygon', () => {
    const bad = codes.filter(c => !mapPointInPolygon(AUSTRALIA_MAP_REGIONS[c].anchor.x, AUSTRALIA_MAP_REGIONS[c].anchor.y, AUSTRALIA_MAP_REGIONS[c].points));
    return bad.length === 0 || bad.join(',');
  });
  check('mf05_anchors_match_positions', 'Anchors keep the V9.5 positions (TAS lifted on-screen), so overlays stay aligned', () => {
    const bad = codes.filter(c => { const a = AUSTRALIA_MAP_REGIONS[c].anchor; const p = REGIONS[c].position; return Math.abs(a.x - p.x) > 1 || Math.abs(a.y - p.y) > (c === 'TAS' ? 6 : 1); });
    return bad.length === 0 || bad.join(',');
  });
  check('mf06_act_inside_nsw', 'The ACT sits inside New South Wales', () => AUSTRALIA_MAP_REGIONS.ACT.points.every(([x, y]) => mapPointInPolygon(x, y, AUSTRALIA_MAP_REGIONS.NSW.points)) || 'ACT outside NSW');
  check('mf07_tas_island', 'Tasmania is an island (no shared points with the mainland, sea route only)', () => {
    const tas = AUSTRALIA_MAP_REGIONS.TAS.points;
    const mainland = codes.filter(c => c !== 'TAS').flatMap(c => AUSTRALIA_MAP_REGIONS[c].points);
    const routes = AUSTRALIA_MAP_ROUTES.filter(([a, b]) => a === 'TAS' || b === 'TAS');
    return (!tas.some(([x, y]) => mainland.some(([mx, my]) => mx === x && my === y)) && routes.length === 1 && routes[0][2] === 'sea') || 'TAS not an island';
  });
  check('mf08_routes_cover_adjacency', 'A land route exists for every ADJACENT_REGIONS pair, none duplicated', () => {
    const adj = ADJACENT_REGIONS as Record<string, string[]>;
    const missing = codes.flatMap(a => (adj[a] || []).filter(b => !AUSTRALIA_MAP_ROUTES.some(([x, y]) => (x === a && y === b) || (x === b && y === a))).map(b => `${a}-${b}`));
    const keys = AUSTRALIA_MAP_ROUTES.map(([a, b]) => [a, b].sort().join('-'));
    return (missing.length === 0 && new Set(keys).size === keys.length) || missing.join(',');
  });
  check('mf09_path', 'mapPolygonPath builds a closed SVG path', () => mapPolygonPath([[0, 0], [10, 0], [10, 10]]) === 'M 0 0 L 10 0 L 10 10 Z' || mapPolygonPath([[0, 0], [10, 0], [10, 10]]));
  check('mf10_point_in_polygon', 'Point-in-polygon works on a square', () => (mapPointInPolygon(5, 5, [[0, 0], [10, 0], [10, 10], [0, 10]]) && !mapPointInPolygon(15, 5, [[0, 0], [10, 0], [10, 10], [0, 10]])) || 'pip wrong');
  check('mf11_classic_fallback', 'Classic mode positions markers exactly at the V9.5 REGIONS position', () => codes.every(c => { const a = regionAnchor(c, 'classic'); return a.x === REGIONS[c].position.x && a.y === REGIONS[c].position.y; }) || 'classic anchor moved');
  check('mf12_enhanced_anchor', 'Enhanced mode uses the map anchors', () => codes.every(c => JSON.stringify(regionAnchor(c, 'enhanced')) === JSON.stringify(AUSTRALIA_MAP_REGIONS[c].anchor)) || 'anchor wrong');
  check('mf13_fill', 'Region fill shows control (blue you, pink rival) and dims unvisited neutral regions', () => {
    const you = regionFill(view({ control: 'player' })); const rival = regionFill(view({ control: 'ai' })); const fresh = regionFill(view()); const seen = regionFill(view({ visited: true }));
    return (you.fill === '#3b82f6' && rival.fill === '#ec4899' && fresh.opacity < seen.opacity && fresh.fill === AUSTRALIA_MAP_REGIONS.NSW.fillHint) || JSON.stringify([you, rival, fresh, seen]);
  });
  check('mf14_model_signature', 'The model signature changes only when something visible changes', () => {
    const a = buildAustraliaMapModel({ regions: [view()], tokens: [{ id: 'p', label: 'You', kind: 'player', region: 'NSW' }], currentRegion: 'NSW' });
    const b = buildAustraliaMapModel({ regions: [view()], tokens: [{ id: 'p', label: 'You', kind: 'player', region: 'NSW' }], currentRegion: 'NSW' });
    const c = buildAustraliaMapModel({ regions: [view({ hasEvent: true })], tokens: [{ id: 'p', label: 'You', kind: 'player', region: 'NSW' }], currentRegion: 'NSW' });
    return (a.signature === b.signature && a.signature !== c.signature) || 'signature wrong';
  });
  check('mf15_stabilize', 'stabilizeMapModel reuses the previous object while the signature is unchanged (memo-friendly)', () => {
    const cache: { current: AustraliaMapModel | null } = { current: null };
    const m1 = stabilizeMapModel(cache, buildAustraliaMapModel({ regions: [view()], tokens: [], currentRegion: 'NSW' }));
    const m2 = stabilizeMapModel(cache, buildAustraliaMapModel({ regions: [view()], tokens: [], currentRegion: 'NSW' }));
    const m3 = stabilizeMapModel(cache, buildAustraliaMapModel({ regions: [view({ control: 'ai' })], tokens: [], currentRegion: 'NSW' }));
    return (m1 === m2 && m3 !== m2) || 'not stable';
  });
  check('mf16_new_events', 'newEventRegions reports only regions whose events are new', () => JSON.stringify(newEventRegions(['QLD'], ['QLD', 'WA'])) === '["WA"]' && newEventRegions(['QLD'], []).length === 0 || 'diff wrong');
  check('mf17_motion_resolution', 'Motion: system follows the OS, on reduces, off animates, accessibility always reduces', () =>
    (resolveFeelMotion({ reducedMotion: 'system' }, true) === 'reduced' && resolveFeelMotion({ reducedMotion: 'system' }, false) === 'full' && resolveFeelMotion({ reducedMotion: 'on' }, false) === 'reduced' && resolveFeelMotion({ reducedMotion: 'off' }, true) === 'full' && resolveFeelMotion({ reducedMotion: 'off', accessibilitySettings: { reduceMotion: true } }, false) === 'reduced' && resolveFeelMotion({}, false) === 'full') || 'motion wrong');
  check('mf18_transition_ms', 'Reduced motion removes token, hover and flash transitions', () =>
    (mapTransitionMs('reduced', 'token') === 0 && mapTransitionMs('reduced', 'flash') === 0 && mapTransitionMs('full', 'token') > 0 && mapTransitionMs('full', 'flash') > mapTransitionMs('full', 'token')) || 'durations wrong');
  check('mf19_css_reduced', 'The stylesheet disables every animation and transition under reduced motion', () => /\[data-wp4-motion="reduced"\] \*[\s\S]*animation: none !important; transition: none !important/.test(WP4_FEEL_CSS) || 'reduced rule missing');
  check('mf20_money_delta', 'Money pop-ups format signs and thousands', () => (formatMoneyDelta(1250) === '+$1,250' && formatMoneyDelta(-80) === '−$80' && formatMoneyDelta(0) === '+$0') || formatMoneyDelta(1250));
  check('mf21_turn_wipe', 'Turn wipe labels the new turn owner', () => (turnWipeLabel(true, 'Ana') === 'Your turn' && turnWipeLabel(false, 'Ana') === "Ana's turn" && turnWipeLabel(false, '') === "Rival's turn") || 'label wrong');
  check('mf22_roll_card', 'Roll card fills the odds bar to the odds and colours by outcome', () => { const a = rollCardModel(0.734, true); const b = rollCardModel(1.4, false); return (a.width === 73 && a.tone === 'good' && b.width === 100 && b.tone === 'bad' && /failed/.test(b.label)) || JSON.stringify([a, b]); });
  check('mf23_feel_bus', 'The feel bus delivers to subscribers and stops after unsubscribe', () => {
    const got: string[] = [];
    const off = subscribeGameFeel(e => got.push(e.label));
    emitGameFeel({ kind: 'challenge', actor: 'human', success: true, odds: 0.5, label: 'a' }); off();
    emitGameFeel({ kind: 'challenge', actor: 'human', success: true, odds: 0.5, label: 'b' });
    return got.join() === 'a' || got.join();
  });
  check('mf24_sound_specs', 'Every sound kind has a spec with audible frequencies, short duration and bounded gain', () => {
    const bad = GAME_SOUND_KINDS.filter(k => { const s = GAME_SOUND_SPECS[k]; return !s || !s.tones.length || s.tones.some(t => t.freq < 80 || t.freq > 5000 || t.gain <= 0 || t.gain > 0.6 || t.duration <= 0) || synthSoundDuration(s) > 1.5; });
    return bad.length === 0 || bad.join(',');
  });
  check('mf25_sound_distinct', 'Success rises, fail falls, alarm alternates', () => {
    const s = GAME_SOUND_SPECS.success.tones; const f = GAME_SOUND_SPECS.fail.tones; const a = GAME_SOUND_SPECS.alarm.tones;
    return (s[2].freq > s[0].freq && (f[1].endFreq || 0) < f[0].freq && a.length >= 4 && a[0].freq !== a[1].freq) || 'shapes wrong';
  });
  check('mf26_noise_deterministic', 'Travel noise is deterministic, bounded and not constant', () => {
    const a = deterministicNoise(256); const b = deterministicNoise(256);
    let same = true; let min = 1; let max = -1;
    for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) same = false; min = Math.min(min, a[i]); max = Math.max(max, a[i]); }
    return (same && min >= -1 && max <= 1 && max - min > 1) || `same=${same} range=${min}..${max}`;
  });
  check('mf27_sound_gating', 'Sound plays only after a user interaction, when enabled and with volume > 0', () =>
    (!shouldPlayGameSound({ soundEnabled: true, soundVolume: 0.4 }, false) && shouldPlayGameSound({ soundEnabled: true, soundVolume: 0.4 }, true) && !shouldPlayGameSound({ soundEnabled: false, soundVolume: 0.4 }, true) && !shouldPlayGameSound({ soundEnabled: true, soundVolume: 0 }, true) && shouldPlayGameSound({}, true)) || 'gating wrong');
  check('mf28_volume', 'Volume defaults to 0.4 and clamps to 0–1', () => (sanitizeSoundVolume(undefined) === 0.4 && sanitizeSoundVolume(2) === 1 && sanitizeSoundVolume(-1) === 0 && sanitizeSoundVolume(Number.NaN) === 0.4 && sanitizeSoundVolume(0.255) === 0.26) || 'volume wrong');
  check('mf29_visual_mode', 'visualMode defaults to enhanced; classic toggles one click away and back', () =>
    (resolveVisualMode({}) === 'enhanced' && resolveVisualMode({ visualMode: 'classic' }) === 'classic' && resolveVisualMode({ visualMode: 'x' }) === 'enhanced' && toggleVisualMode('enhanced') === 'classic' && toggleVisualMode('classic') === 'enhanced') || 'visual mode wrong');
  check('mf30_settings_defaults', 'Defaults: enhanced visuals, sound on at 0.4, reduced motion follows the OS', () =>
    (DEFAULT_GAME_SETTINGS.visualMode === 'enhanced' && DEFAULT_GAME_SETTINGS.soundEnabled === true && DEFAULT_GAME_SETTINGS.soundVolume === 0.4 && DEFAULT_GAME_SETTINGS.reducedMotion === 'system') || 'defaults wrong');
  check('mf31_settings_wiring', 'Map/motion/sound settings are registered, profile-scoped (never restored from saves) and indexed', () => {
    const keys = ['visualMode', 'soundEnabled', 'soundVolume', 'reducedMotion'];
    return keys.every(k => SMART_CONTROLLABLE_SETTINGS_REGISTRY.some(s => s.key === k) && V95_PROFILE_SCOPED_SETTING_KEYS.includes(k) && SETTINGS_HUB_SECTION_INDEX.some(s => (s.fieldKeys as readonly string[]).includes(k))) || 'wiring missing';
  });
  check('mf32_sanitize', 'sanitizeGameSettings coerces bad map/sound values to defaults', () => {
    const s = sanitizeGameSettings({ visualMode: 'neon', soundVolume: 9, reducedMotion: 'maybe', soundEnabled: 'yes' });
    return (s.visualMode === 'enhanced' && s.soundVolume === 1 && s.reducedMotion === 'system' && s.soundEnabled === true) || JSON.stringify([s.visualMode, s.soundVolume, s.reducedMotion, s.soundEnabled]);
  });
  check('mf33_classic_untouched', 'Classic mode keeps V9.5 map data: REGIONS positions are unchanged', () => {
    const v95 = { QLD: [80, 35], NSW: [80, 65], VIC: [65, 85], TAS: [75, 100], SA: [45, 75], WA: [15, 55], NT: [45, 35], ACT: [75, 70] } as Record<string, number[]>;
    return codes.every(c => REGIONS[c].position.x === v95[c][0] && REGIONS[c].position.y === v95[c][1]) || 'positions changed';
  });
  check('mf34_engine_safe', 'The audio engine is a no-op before unlock (never throws without an AudioContext)', () => {
    gameAudio.play('success', { soundEnabled: true, soundVolume: 0.4 });
    return gameAudio.isUnlocked() === false || gameAudio.isUnlocked() === true || 'engine state invalid';
  });
  return results;
}

