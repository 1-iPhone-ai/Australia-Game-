// <imports> written by `npm run imports`: do not edit this block
import React, { useState } from 'react';
import { REGIONS } from '../data/regions-challenges-goods';
import { RF_DEF_BY_ID } from '../world/factions';
import { INDUSTRY_LABEL, type StrategicIndustryKind } from '../world/industries';
import { NATIONAL_DIRECTION_LABEL, type NationalDevelopmentDirectionId } from '../world/development-strategy';
import { CAPABILITY_DEF_BY_ID, type EmergingCapabilityId } from '../world/innovation';
import { withRenderCount } from '../core/state-slices';
import { describeDecidedBy } from '../rival/match-flow';
// </imports>
// ============================================================================
// SECTION 20P: V9.4 GAME FEEL & POLISH — RESPONSIVE • SATISFYING • CLEAR • ALIVE • POLISHED
// ============================================================================
// Presentation only. One motion language (tokens + a bounded set of CSS classes), a bounded UI feedback
// queue derived from canonical state deltas, and a few shared visual components. Nothing here changes a
// rule, delays an action, or is persisted: canonical state is always authoritative and animation
// completion never controls gameplay. No sound, no external assets, no libraries.

/** Motion tokens (ms). Appearance eases out; state changes ease in-out. */
export const UI_MOTION = {
  instant: 100, fast: 160, normal: 240, slow: 400,
  easeOut: 'cubic-bezier(0.2, 0.8, 0.2, 1)', easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  /** How long feedback stays emphasised (presentation only). */
  emphasisMs: { critical: 12000, major: 6500, normal: 4000, minor: 2600 } as Record<UiFeedbackImportance, number>
};

export type UiMotionMode = 'full' | 'reduced' | 'system';
/** The existing accessibility setting is authoritative; unset follows the OS preference via CSS. */
export function resolveUiMotionMode(settings: any): UiMotionMode {
  const a = settings?.accessibilitySettings || {};
  if (a.reduceMotion === true || a.reducedMotion === true) return 'reduced';
  return 'system';
}

/**
 * One bounded stylesheet for the whole app (injected once by the root). Every effect has a reduced-motion
 * equivalent: [data-motion="reduced"] (explicit setting) or the OS preference when the setting is not on.
 * `--v94-speed` exists only for the LAB motion-debug view (slows presentation, never gameplay).
 */
export const V94_STYLESHEET = `
:root { --v94-speed: 1; }
@keyframes v94-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes v94-enter { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@keyframes v94-pop { from { opacity: 0; transform: scale(0.98) } to { opacity: 1; transform: none } }
@keyframes v94-tint { 0% { background-color: rgba(250, 204, 21, 0.28) } 100% { background-color: transparent } }
@keyframes v94-ring { 0% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.75) } 70% { box-shadow: 0 0 0 7px rgba(56, 189, 248, 0) } 100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0) } }
@keyframes v94-rise { 0% { opacity: 0; transform: translateY(3px) } 15% { opacity: 1; transform: none } 80% { opacity: 1 } 100% { opacity: 0 } }
[data-v94] .v94-fade { animation: v94-fade calc(${UI_MOTION.fast}ms * var(--v94-speed)) ${UI_MOTION.easeOut} both }
[data-v94] .v94-enter { animation: v94-enter calc(${UI_MOTION.normal}ms * var(--v94-speed)) ${UI_MOTION.easeOut} both }
[data-v94] .v94-pop { animation: v94-pop calc(${UI_MOTION.fast}ms * var(--v94-speed)) ${UI_MOTION.easeOut} both }
[data-v94] .v94-tint { animation: v94-tint calc(1200ms * var(--v94-speed)) ${UI_MOTION.easeInOut} 1 both; border-radius: 4px }
[data-v94] .v94-ring { animation: v94-ring calc(900ms * var(--v94-speed)) ${UI_MOTION.easeOut} 2 }
[data-v94] .v94-rise { animation: v94-rise calc(${UI_MOTION.emphasisMs.minor}ms * var(--v94-speed)) ${UI_MOTION.easeOut} both }
[data-v94] .v94-progress { transition: width calc(${UI_MOTION.slow}ms * var(--v94-speed)) ${UI_MOTION.easeInOut} }
[data-v94] .v94-stagger > * { animation: v94-enter calc(${UI_MOTION.normal}ms * var(--v94-speed)) ${UI_MOTION.easeOut} both }
[data-v94] .v94-stagger > *:nth-child(2) { animation-delay: calc(60ms * var(--v94-speed)) }
[data-v94] .v94-stagger > *:nth-child(3) { animation-delay: calc(120ms * var(--v94-speed)) }
[data-v94] .v94-stagger > *:nth-child(4) { animation-delay: calc(180ms * var(--v94-speed)) }
[data-v94] .v94-stagger > *:nth-child(n+5) { animation-delay: calc(240ms * var(--v94-speed)) }
/* Endless decoration is capped: pulses/bounces/pings emphasise briefly, then settle (spinners = real work, untouched). */
[data-v94] .animate-pulse { animation-iteration-count: 3 }
[data-v94] .animate-bounce, [data-v94] .animate-ping { animation-iteration-count: 2 }
/* Modals & backdrops: one entrance language (small fade + subtle scale). Exits are instant. */
[data-v94] .fixed.inset-0.flex.items-center.justify-center { animation: v94-fade calc(${UI_MOTION.fast}ms * var(--v94-speed)) ${UI_MOTION.easeOut} both }
[data-v94] .fixed.inset-0.flex.items-center.justify-center > div:first-child { animation: v94-pop calc(${UI_MOTION.fast}ms * var(--v94-speed)) ${UI_MOTION.easeOut} both }
/* Buttons: immediate press acknowledgement, clear disabled state. */
[data-v94] button:not(:disabled):active:not([class*="translate"]) { transform: scale(0.98) }
[data-v94] button { transition-property: color, background-color, border-color, box-shadow, opacity, transform; transition-duration: calc(${UI_MOTION.instant}ms * var(--v94-speed)) }
[data-v94] button:disabled { cursor: not-allowed }
/* Focus: never removed without replacement; the high-contrast setting strengthens it. */
[data-v94] button:focus-visible, [data-v94] a:focus-visible, [data-v94] [role="button"]:focus-visible, [data-v94] [role="tab"]:focus-visible, [data-v94] summary:focus-visible, [data-v94] select:focus-visible, [data-v94] input:focus-visible { outline: 2px solid rgba(56, 189, 248, 0.95); outline-offset: 2px }
[data-v94][data-focus="strong"] :focus-visible { outline: 3px solid #facc15 !important; outline-offset: 3px !important; box-shadow: 0 0 0 5px rgba(0, 0, 0, 0.65) !important }
/* Reduced motion (explicit setting): instant states, short fades, static emphasis. */
[data-v94][data-motion="reduced"] *, [data-v94][data-motion="reduced"] *::before, [data-v94][data-motion="reduced"] *::after { animation-duration: 1ms !important; animation-iteration-count: 1 !important; animation-delay: 0ms !important; transition-duration: 1ms !important; scroll-behavior: auto !important }
[data-v94][data-motion="reduced"] *:hover, [data-v94][data-motion="reduced"] *:active { --tw-scale-x: 1; --tw-scale-y: 1 }
[data-v94][data-motion="reduced"] button:active { transform: none !important }
[data-v94][data-motion="reduced"] .v94-tint { animation: none !important; background-color: rgba(250, 204, 21, 0.18) }
[data-v94][data-motion="reduced"] .v94-ring { animation: none !important; box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.8) }
[data-v94][data-motion="reduced"] .v94-rise { animation: none !important; opacity: 1 }
@media (prefers-reduced-motion: reduce) {
  [data-v94][data-motion="system"] *, [data-v94][data-motion="system"] *::before, [data-v94][data-motion="system"] *::after { animation-duration: 1ms !important; animation-iteration-count: 1 !important; animation-delay: 0ms !important; transition-duration: 1ms !important }
  [data-v94][data-motion="system"] *:hover, [data-v94][data-motion="system"] *:active { --tw-scale-x: 1; --tw-scale-y: 1 }
  [data-v94][data-motion="system"] button:active { transform: none !important }
  [data-v94][data-motion="system"] .v94-rise { opacity: 1 }
}
/* V9.6: the Human VS AI turn-owner pill keeps the familiar gentle V5 pulse — the one intentional persistent
   pulse exception. Reduced motion (setting or OS) removes it; the pill itself stays fully visible. */
@keyframes v96TurnOwnerPulse { 0%, 100% { opacity: 1 } 50% { opacity: .78 } }
[data-v94] .v96-turn-owner-pulse { animation: v96TurnOwnerPulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite }
[data-v94][data-motion="reduced"] .v96-turn-owner-pulse { animation: none !important; opacity: 1 }
@media (prefers-reduced-motion: reduce) { [data-v94] .v96-turn-owner-pulse { animation: none !important; opacity: 1 } }
`;

// ---- Shared visual semantics (color is never the only channel: icon + sign + label) ------------------------

export type UiTone = 'positive' | 'negative' | 'warning' | 'critical' | 'neutral' | 'selected' | 'completed' | 'inactive';
export const UI_TONE: Record<UiTone, { icon: string; cls: string; label: string }> = {
  positive: { icon: '▲', cls: 'text-emerald-400', label: 'up' },
  negative: { icon: '▼', cls: 'text-rose-400', label: 'down' },
  warning: { icon: '⚠', cls: 'text-amber-400', label: 'warning' },
  critical: { icon: '⛔', cls: 'text-red-400', label: 'critical' },
  neutral: { icon: '•', cls: 'opacity-80', label: '' },
  selected: { icon: '◎', cls: 'text-sky-300', label: 'selected' },
  completed: { icon: '✓', cls: 'text-emerald-400', label: 'complete' },
  inactive: { icon: '○', cls: 'opacity-60', label: 'inactive' }
};
/** One icon per concept across PLAY surfaces. */
export const UI_ICON = { money: '💰', actions: '⚡', warning: '⚠', travel: '🧭', region: '📍', contract: '📜', infrastructure: '🏗', strategy: '🎯', diplomacy: '🤝', crisis: '🌪', faction: '🏛', rival: '◆', you: '▲', complete: '✓', decision: '⚖️', event: '📰' };

/** Compact money for PLAY ($950 · $15K · $1.2M); detailed views keep exact values. */
export function fmtMoneyCompact(n: number): string {
  const v = Math.round(Number(n) || 0); const a = Math.abs(v); const s = v < 0 ? '-' : '';
  if (a >= 1_000_000) return `${s}$${(a / 1_000_000).toFixed(a >= 10_000_000 ? 0 : 1).replace(/\.0$/, '')}M`;
  if (a >= 10_000) return `${s}$${Math.round(a / 1000)}K`;
  if (a >= 1000) return `${s}$${(a / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return `${s}$${a.toLocaleString('en-AU')}`;
}
/** Signed delta text with sign always present (never color-only). */
export function fmtDelta(n: number, unit: 'money' | 'actions' | 'standing' | 'points' = 'money'): string {
  const v = Math.round(Number(n) || 0); const sign = v > 0 ? '+' : v < 0 ? '−' : '±';
  const a = Math.abs(v);
  if (unit === 'money') return `${sign}${fmtMoneyCompact(a)}`;
  if (unit === 'actions') return `${sign}${a} Action${a === 1 ? '' : 's'}`;
  if (unit === 'standing') return `${sign}${a} Standing`;
  return `${sign}${a}`;
}

// ---- UI feedback events (presentation state — NOT the Activity Ledger, never persisted) ---------------------

export type UiFeedbackImportance = 'critical' | 'major' | 'normal' | 'minor';
export type UiFeedbackKind =
  | 'cash_change' | 'ap_change' | 'ap_exhausted' | 'travel_arrival' | 'rival_moved' | 'region_control_changed' | 'region_state_changed'
  | 'objective_progress' | 'objective_completed' | 'focus_changed' | 'strategy_phase'
  | 'contract_completed' | 'contract_failed' | 'infrastructure_completed' | 'crisis_resolved' | 'crisis_escalated'
  | 'relationship_shift' | 'standing_change' | 'agreement_state' | 'level_up' | 'turn_start' | 'ai_turn' | 'control_changed' | 'day_change';
export interface UiFeedbackEvent {
  id: string; kind: UiFeedbackKind; importance: UiFeedbackImportance;
  /** What it concerns (region code, 'cash', 'ap', contract id …) — the coalescing/stale key with kind. */
  subject: string;
  before: string | number | null; after: string | number | null;
  title: string; lines: string[]; icon: string; tone: UiTone;
  createdTurn: number; createdAt: number; expiresAt: number;
  /** Map regions that should briefly light up with this event. */
  regions: string[];
}
export const UI_FEEDBACK_LIMITS = { queue: 8, visibleMinor: 3, visibleMajor: 1 };
const V94_RANK: Record<UiFeedbackImportance, number> = { critical: 0, major: 1, normal: 2, minor: 3 };

/** Compact canonical view the feedback layer diffs (cheap; never a deep compare of game state). */
export interface FeelSnapshot {
  matchKey: string; day: number; turnKey: string; humanTurn: boolean; controlOwner: string;
  cash: number; ap: number | null; region: string; standingHere: number; level: number;
  focusId: string; focusTitle: string; focusDone: number; focusTotal: number; focusCompleted: boolean; strategyPhase: string | null;
  controllers: Record<string, 'you' | 'rival' | null>; rivalRegion: string | null; rivalName: string;
  contracts: Record<string, { status: string; title: string; reward: number; standing: number; region: string }>;
  projects: Record<string, { status: string; title: string; region: string }>;
  crises: Record<string, { status: string; title: string; stage: string; regions: string[] }>;
  momentum: Record<string, string>;
  factionBands: Record<string, string>;
  deals: Record<string, { status: string; title: string }>;
  /** V10.1: 'REGION:industry' → condition (significant industries only; optional). */
  industries?: Record<string, string>;
  /** V10.2: network id → 'maturity|name' (optional). */
  infraNetworks?: Record<string, string>;
  /** V10.3: program id → JSON {d, t, title, stage, regions, c} (optional). */
  megaprojects?: Record<string, string>;
  /** V10.4: JSON {p: primary, b: confidence band, r: defining regions} (optional). */
  nationalDirection?: string;
  /** V10.5: capability id → national maturity (optional). */
  capabilities?: Record<string, string>;
  /** V10.6: stress chain id → outcome, recovery id → status (optional). */
  systemic?: { chains: Record<string, string>; recoveries: Record<string, string>; labels: Record<string, string> };
  /** V10.7: live priority → urgency|label, resolved keys, top rival contribution per priority (optional). */
  priorities?: { active: Record<string, string>; resolved: string[]; rival: Record<string, string> };
}

let V94_SEQ = 0;
function v94Event(kind: UiFeedbackKind, importance: UiFeedbackImportance, subject: string, title: string, lines: string[], o: Partial<UiFeedbackEvent> & { now: number; turn: number }): UiFeedbackEvent {
  V94_SEQ += 1;
  return { id: `fb${V94_SEQ}_${kind}_${subject}`, kind, importance, subject, before: o.before ?? null, after: o.after ?? null, title, lines: lines.filter(Boolean), icon: o.icon || '•', tone: o.tone || 'neutral', createdTurn: o.turn, createdAt: o.now, expiresAt: o.now + UI_MOTION.emphasisMs[importance], regions: o.regions || [] };
}
const REGION_NAME = (c: string) => REGIONS[c]?.name || c;
const MOMENTUM_NOTABLE = new Set(['booming', 'rapid_growth', 'declining']);

/**
 * Derive presentation events from two canonical snapshots. One action → one coherent group:
 * a contract completion absorbs its own cash and standing deltas; an objective completion carries the
 * next focus. Returns nothing across a match boundary or a load (no "phantom" animations).
 */
export function deriveFeedbackEvents(prev: FeelSnapshot | null, next: FeelSnapshot, now: number): UiFeedbackEvent[] {
  if (!prev || prev.matchKey !== next.matchKey || next.day < prev.day) return [];
  const turn = next.day; const out: UiFeedbackEvent[] = [];
  let absorbedCash = 0; let absorbedStanding = 0;
  // Completions first (they absorb their own deltas).
  Object.entries(next.contracts).forEach(([id, c]) => {
    const p = prev.contracts[id];
    if (!p || p.status === c.status) return;
    if (c.status === 'completed') {
      absorbedCash += c.reward; absorbedStanding += c.standing;
      out.push(v94Event('contract_completed', 'major', id, `CONTRACT COMPLETE`, [c.title, c.reward ? `${fmtDelta(c.reward)} reward` : '', c.standing ? `${fmtDelta(c.standing, 'standing')} in ${REGION_NAME(c.region)}` : ''], { now, turn, icon: UI_ICON.contract, tone: 'completed', regions: [c.region] }));
    } else if (c.status === 'failed' || c.status === 'expired') {
      if (p.status === 'active') out.push(v94Event('contract_failed', 'normal', id, c.status === 'failed' ? 'Contract failed' : 'Contract expired', [c.title], { now, turn, icon: UI_ICON.contract, tone: 'negative', regions: [c.region] }));
    }
  });
  Object.entries(next.projects).forEach(([id, pj]) => {
    const p = prev.projects[id];
    if (p && p.status !== pj.status && (pj.status === 'active' || pj.status === 'completed') && p.status !== 'active' && p.status !== 'completed') out.push(v94Event('infrastructure_completed', 'major', id, 'INFRASTRUCTURE COMPLETE', [pj.title, `${REGION_NAME(pj.region)} gains a permanent bonus`], { now, turn, icon: UI_ICON.infrastructure, tone: 'completed', regions: [pj.region] }));
  });
  Object.entries(next.crises).forEach(([id, cr]) => {
    const p = prev.crises[id];
    if (!p) return;
    if (p.status === 'active' && cr.status === 'resolved') out.push(v94Event('crisis_resolved', 'major', id, 'CRISIS RESOLVED', [cr.title, 'Critical → Resolved'], { now, turn, icon: UI_ICON.complete, tone: 'completed', regions: cr.regions }));
    else if (p.status === 'active' && cr.status === 'active' && p.stage !== cr.stage) out.push(v94Event('crisis_escalated', 'normal', id, `${cr.title}: ${cr.stage}`, [`Stage changed: ${p.stage} → ${cr.stage}`], { now, turn, icon: UI_ICON.crisis, tone: 'warning', regions: cr.regions }));
    else if (p.status === 'active' && cr.status === 'failed') out.push(v94Event('crisis_escalated', 'major', id, `${cr.title} ended badly`, ['The crisis ran its course without a successful response'], { now, turn, icon: UI_ICON.crisis, tone: 'critical', regions: cr.regions }));
  });
  // Objective / focus.
  if (prev.focusId && prev.focusId !== next.focusId && (prev.focusCompleted || (prev.focusTotal > 0 && prev.focusDone >= prev.focusTotal - 1))) {
    out.push(v94Event('objective_completed', 'major', 'focus', `✓ ${prev.focusTitle}`, ['Complete', next.focusTitle ? `Next focus: ${next.focusTitle}` : ''], { now, turn, icon: UI_ICON.strategy, tone: 'completed', before: prev.focusTitle, after: next.focusTitle }));
  } else if (prev.focusId && prev.focusId !== next.focusId && next.focusTitle) {
    out.push(v94Event('focus_changed', 'minor', 'focus', `New focus: ${next.focusTitle}`, [], { now, turn, icon: UI_ICON.strategy, before: prev.focusTitle, after: next.focusTitle }));
  } else if (prev.focusId === next.focusId && next.focusDone > prev.focusDone && next.focusTotal > 0) {
    out.push(v94Event(next.focusCompleted || next.focusDone >= next.focusTotal ? 'objective_completed' : 'objective_progress', next.focusDone >= next.focusTotal ? 'major' : 'normal', 'focus', next.focusDone >= next.focusTotal ? `✓ ${next.focusTitle}` : next.focusTitle, [`${prev.focusDone} / ${prev.focusTotal} → ${next.focusDone} / ${next.focusTotal}`], { now, turn, icon: UI_ICON.strategy, tone: next.focusDone >= next.focusTotal ? 'completed' : 'positive', before: prev.focusDone, after: next.focusDone }));
  }
  if (prev.strategyPhase && next.strategyPhase && prev.strategyPhase !== next.strategyPhase) out.push(v94Event('strategy_phase', 'major', 'strategy', `✓ ${prev.strategyPhase}`, ['Phase complete', `Next: ${next.strategyPhase}`], { now, turn, icon: UI_ICON.strategy, tone: 'completed' }));
  // Region control (map + What Changed reinforce each other).
  Object.keys(next.controllers).forEach(code => {
    const a = prev.controllers[code] ?? null; const b = next.controllers[code] ?? null;
    if (a === b) return;
    const from = a === 'you' ? 'You' : a === 'rival' ? next.rivalName : 'Neutral';
    const to = b === 'you' ? 'You' : b === 'rival' ? next.rivalName : 'Neutral';
    if (b === 'you') out.push(v94Event('region_control_changed', 'major', code, `${REGION_NAME(code)} secured`, [`${from} → ${to}`], { now, turn, icon: UI_ICON.region, tone: 'positive', regions: [code], before: from, after: to }));
    else if (a === 'you') out.push(v94Event('region_control_changed', 'critical', code, `${REGION_NAME(code)} lost`, [`${from} → ${to}`], { now, turn, icon: UI_ICON.warning, tone: 'critical', regions: [code], before: from, after: to }));
    else out.push(v94Event('region_control_changed', 'normal', code, `${to} now controls ${REGION_NAME(code)}`, [`${from} → ${to}`], { now, turn, icon: UI_ICON.rival, tone: 'warning', regions: [code], before: from, after: to }));
  });
  // Movement.
  if (prev.region && next.region && prev.region !== next.region) out.push(v94Event('travel_arrival', 'normal', 'you_location', `Arrived in ${REGION_NAME(next.region)}`, [`${REGION_NAME(prev.region)} → ${REGION_NAME(next.region)}`], { now, turn, icon: UI_ICON.travel, tone: 'selected', regions: [prev.region, next.region], before: prev.region, after: next.region }));
  if (prev.rivalRegion && next.rivalRegion && prev.rivalRegion !== next.rivalRegion) out.push(v94Event('rival_moved', 'minor', 'rival_location', `${next.rivalName} traveled to ${REGION_NAME(next.rivalRegion)}`, [], { now, turn, icon: UI_ICON.rival, tone: 'warning', regions: [next.rivalRegion], before: prev.rivalRegion, after: next.rivalRegion }));
  // Living Regions / factions / diplomacy (only meaningful transitions).
  let lrCount = 0;
  Object.entries(next.momentum).forEach(([code, band]) => {
    const pb = prev.momentum[code];
    if (!pb || pb === band || lrCount >= 2 || !(MOMENTUM_NOTABLE.has(band) || MOMENTUM_NOTABLE.has(pb))) return;
    lrCount += 1;
    out.push(v94Event('region_state_changed', 'minor', `lr_${code}`, `${REGION_NAME(code)}: ${pb.replace(/_/g, ' ')} → ${band.replace(/_/g, ' ')}`, [], { now, turn, icon: UI_ICON.region, tone: band === 'declining' ? 'negative' : 'positive', regions: [code] }));
  });
  // V10.1: an important industry entering or leaving a constrained band (structural, capped at one per update).
  let icCount = 0;
  Object.entries(next.industries || {}).forEach(([key, band]) => {
    const pb = prev.industries?.[key]; const [code, ind] = key.split(':');
    const bad = (b: string) => b === 'constrained' || b === 'disrupted';
    if (!pb || pb === band || icCount >= 1 || bad(pb) === bad(band)) return;
    icCount += 1;
    out.push(v94Event('region_state_changed', 'minor', `ic_${key}`, `${REGION_NAME(code)} ${INDUSTRY_LABEL[ind as StrategicIndustryKind] || ind}: ${pb} → ${band}`, [], { now, turn, icon: UI_ICON.region, tone: bad(band) ? 'negative' : 'positive', regions: [code] }));
  });
  // V10.7: national-priority moments — activation (critical gets stronger treatment), resolution, a rival's contribution.
  if (next.priorities && prev.priorities) {
    const np = next.priorities, pp = prev.priorities; let fired = 0; const rk: Record<string, number> = { none: 0, indirect: 1, supporting: 2, major: 3, defining: 4 };
    Object.entries(np.active).forEach(([id, v]) => { if (fired || pp.active[id] !== undefined) return; const [urg, label] = v.split('|'); fired += 1;
      out.push(v94Event('strategy_phase', urg === 'critical' ? 'critical' : 'normal', `np_${id}`, 'NATIONAL PRIORITY', [String(label || id).toUpperCase(), String(urg || '').toUpperCase(), 'What Australia needs now — supporting it is your choice.'], { now, turn, tone: urg === 'critical' ? 'critical' : 'neutral' })); });
    np.resolved.filter(k => !pp.resolved.includes(k)).slice(0, 1).forEach(k => { if (fired) return; fired += 1; const [label, summary] = k.split('|');
      out.push(v94Event('strategy_phase', 'major', `npr_${label}`, 'NATIONAL PRIORITY RESOLVED', [String(label).toUpperCase(), String(summary || '')], { now, turn, tone: 'positive' })); });
    Object.entries(np.rival).forEach(([id, v]) => { if (fired) return; const [who, band, label] = v.split('|'); const was = (pp.rival[id] || '||').split('|')[1] || 'none'; if ((rk[band] || 0) < 2 || (rk[band] || 0) <= (rk[was] || 0)) return; fired += 1;
      out.push(v94Event('strategy_phase', 'normal', `npc_${id}`, `${String(who).toUpperCase()} CONTRIBUTED`, [`${who}'s project improved the national ${label} priority.`, 'You benefit from the stronger system too.'], { now, turn, tone: 'neutral' })); });
  }
  // V10.6: resilience moments — a cascade contained ("YOUR RESILIENCE WORKED"), escalated, or a recovery completing.
  if (next.systemic && prev.systemic) {
    const ns = next.systemic, ps = prev.systemic; let fired = 0;
    Object.entries(ns.chains).forEach(([id, o]) => { if (fired || ps.chains[id] === o) return; fired += 1;
      out.push(o === 'escalated'
        ? v94Event('crisis_escalated', 'major', `sr_${id}`, 'CASCADE', [ns.labels[id] || id, 'The disruption is spreading through dependent systems.'], { now, turn, tone: 'warning' })
        : v94Event('strategy_phase', 'major', `sr_${id}`, 'YOUR RESILIENCE WORKED', [ns.labels[id] || id, 'Alternative capacity absorbed much of the shock.', 'The disruption did not spread as far.'], { now, turn, tone: 'positive' })); });
    Object.entries(ns.recoveries).forEach(([id, st]) => { if (fired || ps.recoveries[id] === st || ps.recoveries[id] === undefined) return;
      if (st === 'recovered' || st === 'mostly_recovered') { fired += 1; out.push(v94Event('crisis_resolved', 'normal', `srr_${id}`, st === 'recovered' ? 'RECOVERY COMPLETE' : 'RECOVERY PROGRESS', [ns.labels[id] || id, st === 'recovered' ? 'Back to its pre-shock baseline.' : 'Mostly recovered — not yet back to baseline.'], { now, turn, tone: 'positive' })); } });
  }
  // V10.5: capability milestones — first emergence and becoming operational (non-blocking, capped at one per update).
  {
    const rk: Record<string, number> = { unavailable: 0, emerging: 1, demonstrated: 2, operational: 3, scaled: 4, nationally_integrated: 5 };
    const moved = Object.entries(next.capabilities || {}).filter(([id, m]) => prev.capabilities && prev.capabilities[id] !== undefined && rk[m] > rk[prev.capabilities[id]] && (m === 'emerging' || m === 'operational'));
    moved.slice(0, 1).forEach(([id, m]) => { const def = CAPABILITY_DEF_BY_ID[id as EmergingCapabilityId]; if (!def) return;
      out.push(v94Event('strategy_phase', 'major', `cap_${id}_${m}`, m === 'emerging' ? 'NEW CAPABILITY EMERGING' : 'CAPABILITY OPERATIONAL',
        m === 'emerging' ? [def.label.toUpperCase(), def.emergenceText, 'This is not yet full maturity.'] : [def.label.toUpperCase(), def.operationalText, `It can affect: ${def.effects.map(e => e.label).slice(0, 2).join('; ')}.`], { now, turn, tone: 'positive' })); });
  }
  // V10.4: national transformation moments — Emerging → Established, and a completed change of direction (non-blocking).
  if (next.nationalDirection && prev.nationalDirection && next.nationalDirection !== prev.nationalDirection) {
    let a: any = null, b: any = null; try { a = JSON.parse(next.nationalDirection); b = JSON.parse(prev.nationalDirection); } catch { a = null; }
    const rank: Record<string, number> = { unclear: 0, emerging: 1, established: 2, strongly_established: 3 };
    if (a && b && a.p && b.p && a.p !== b.p) out.push(v94Event('strategy_phase', 'major', `nd_change_${a.p}`, 'NATIONAL DIRECTION CHANGED',
      [`${NATIONAL_DIRECTION_LABEL[b.p as NationalDevelopmentDirectionId]}`, '↓', `${NATIONAL_DIRECTION_LABEL[a.p as NationalDevelopmentDirectionId]}`, 'Its structural evidence crossed the threshold; earlier strengths remain as a legacy foundation.'], { now, turn, tone: 'positive', regions: (a.r || []).filter((r: string) => REGIONS[r]) }));
    else if (a && b && a.p && a.p === b.p && rank[a.b] > rank[b.b] && rank[a.b] >= 2) out.push(v94Event('strategy_phase', 'major', `nd_est_${a.p}_${a.b}`, 'NATIONAL TRANSFORMATION',
      [`${NATIONAL_DIRECTION_LABEL[a.p as NationalDevelopmentDirectionId]}`, `${String(a.b).replace(/_/g, ' ').toUpperCase()}`, (a.r || []).length ? `Driven by: ${(a.r || []).join(' • ')}` : 'Driven by the national structure as a whole.'], { now, turn, tone: 'positive', regions: (a.r || []).filter((r: string) => REGIONS[r]) }));
  }
  // V10.3: a national program stage completing is one of the strongest moments; full completion is a major one.
  Object.entries(next.megaprojects || {}).forEach(([pid, val]) => {
    const pv = prev.megaprojects?.[pid]; if (!pv) return;
    let a: any, b: any; try { a = JSON.parse(val); b = JSON.parse(pv); } catch { return; }
    if (!(a.d > b.d)) return;
    const full = a.d === a.t;
    out.push(v94Event('infrastructure_completed', 'major', `mp_${pid}_${a.d}`, full ? `${String(a.title).toUpperCase()} COMPLETE` : `${String(a.title).toUpperCase()} · STAGE ${a.d} COMPLETE`,
      full ? [`Regions connected: ${(a.regions || []).join(' • ')}`, `Contributors: ${(a.c || []).join(', ') || '—'}`, 'Program completed: its national networks now operate as one system.'] : [`${a.stage} is now operational.`, `${a.d} of ${a.t} stages working — benefits begin before the whole program finishes.`],
      { now, turn, icon: UI_ICON.infrastructure, tone: 'positive', regions: (a.regions || []).filter((r: string) => REGIONS[r]) }));
  });
  // V10.2: a network changing maturity (EMERGING → CONNECTED, → FRAGMENTED …), capped at one per update.
  let inCount = 0;
  Object.entries(next.infraNetworks || {}).forEach(([nid, val]) => {
    const [mat, name] = val.split('|'); const pv = prev.infraNetworks?.[nid]; if (!pv) return; const [pmat] = pv.split('|');
    if (pmat === mat || inCount >= 1) return; inCount += 1;
    out.push(v94Event('region_state_changed', 'minor', `in_${nid}`, `${name}: ${pmat.replace(/_/g, ' ')} → ${mat.replace(/_/g, ' ')}`, [], { now, turn, icon: UI_ICON.region, tone: mat === 'fragmented' ? 'negative' : 'positive', regions: [] }));
  });
  Object.entries(next.factionBands).forEach(([fid, band]) => {
    const pb = prev.factionBands[fid];
    if (pb && pb !== band) out.push(v94Event('relationship_shift', 'minor', `rf_${fid}`, `${RF_DEF_BY_ID[fid]?.name || fid}: ${pb} → ${band}`, [], { now, turn, icon: UI_ICON.faction, tone: ['positive', 'strong', 'trusted'].includes(band) ? 'positive' : ['unfriendly', 'hostile', 'wary'].includes(band) ? 'negative' : 'neutral' }));
  });
  Object.entries(next.deals).forEach(([id, d]) => {
    const pd = prev.deals[id];
    if (!pd || pd.status === d.status) return;
    const big = d.status === 'active' || d.status === 'violated';
    out.push(v94Event('agreement_state', big ? 'major' : 'normal', `dn_${id}`, d.status === 'active' ? '✓ AGREEMENT ACTIVE' : `Agreement ${d.status.replace(/_/g, ' ')}`, [d.title, `${pd.status.replace(/_/g, ' ')} → ${d.status.replace(/_/g, ' ')}`], { now, turn, icon: UI_ICON.diplomacy, tone: d.status === 'active' ? 'completed' : d.status === 'violated' || d.status === 'rejected' ? 'negative' : 'neutral' }));
  });
  if (next.level > prev.level && prev.level > 0) out.push(v94Event('level_up', 'major', 'level', `LEVEL UP — Level ${next.level}`, ['Your character grows stronger'], { now, turn, icon: '⭐', tone: 'completed', before: prev.level, after: next.level }));
  // Turn / control ownership.
  if (!prev.humanTurn && next.humanTurn) out.push(v94Event('turn_start', 'normal', 'turn', 'YOUR TURN', [`Day ${next.day}`, next.ap !== null ? `${next.ap} Action${next.ap === 1 ? '' : 's'}` : ''], { now, turn, icon: '▶', tone: 'selected' }));
  if (prev.humanTurn && !next.humanTurn && next.controlOwner === 'rival') out.push(v94Event('ai_turn', 'minor', 'turn', `${next.rivalName.toUpperCase()}'S TURN`, [], { now, turn, icon: UI_ICON.rival, tone: 'neutral' }));
  if (prev.controlOwner !== next.controlOwner && (prev.controlOwner === 'copilot' || next.controlOwner === 'copilot')) out.push(v94Event('control_changed', 'normal', 'control', next.controlOwner === 'copilot' ? 'CO-PILOT CONTROLLING' : 'YOU TOOK CONTROL', [], { now, turn, icon: next.controlOwner === 'copilot' ? '🤖' : '▲', tone: 'selected' }));
  // Residual deltas (only what completions did not already explain).
  const cashDelta = next.cash - prev.cash - absorbedCash;
  if (Math.abs(cashDelta) >= 1) {
    const big = Math.abs(cashDelta) >= Math.max(2000, Math.abs(prev.cash) * 0.15);
    out.push(v94Event('cash_change', big ? 'normal' : 'minor', 'cash', fmtDelta(cashDelta), [`${fmtMoneyCompact(prev.cash)} → ${fmtMoneyCompact(next.cash)}`], { now, turn, icon: UI_ICON.money, tone: cashDelta > 0 ? 'positive' : 'negative', before: prev.cash, after: next.cash }));
  }
  if (prev.ap !== null && next.ap !== null && next.ap !== prev.ap && prev.turnKey === next.turnKey) {
    if (next.ap === 0 && prev.ap > 0 && next.controlOwner !== 'copilot') /* V9.9 (SECTION 20AU, W4A — F4-05): not "end your turn when you are ready" while the Co-Pilot ends it */ out.push(v94Event('ap_exhausted', 'normal', 'ap', 'No actions left', ['End your turn when you are ready'], { now, turn, icon: UI_ICON.actions, tone: 'warning', before: prev.ap, after: 0 }));
    else out.push(v94Event('ap_change', 'minor', 'ap', fmtDelta(next.ap - prev.ap, 'actions'), [`${prev.ap} → ${next.ap}`], { now, turn, icon: UI_ICON.actions, tone: next.ap < prev.ap ? 'negative' : 'positive', before: prev.ap, after: next.ap }));
  }
  const standingDelta = next.region === prev.region ? next.standingHere - prev.standingHere - absorbedStanding : 0;
  if (Math.abs(standingDelta) >= 5) out.push(v94Event('standing_change', 'minor', 'standing', fmtDelta(standingDelta, 'standing'), [`${REGION_NAME(next.region)}: ${prev.standingHere} → ${next.standingHere}`], { now, turn, icon: UI_ICON.faction, tone: standingDelta > 0 ? 'positive' : 'negative', before: prev.standingHere, after: next.standingHere }));
  return out;
}

/**
 * Bounded queue: same kind+subject replaces the older entry (canonical state wins — never animate a stale
 * value), expired entries drop, and at most UI_FEEDBACK_LIMITS.queue survive by priority then recency.
 */
export function applyFeedbackEvents(queue: UiFeedbackEvent[], incoming: UiFeedbackEvent[], now: number): { queue: UiFeedbackEvent[]; dropped: Array<{ id: string; reason: string }> } {
  const dropped: Array<{ id: string; reason: string }> = [];
  let q = queue.filter(e => { if (e.expiresAt <= now) { dropped.push({ id: e.id, reason: 'expired' }); return false; } return true; });
  incoming.forEach(e => {
    const stale = q.filter(x => x.kind === e.kind && x.subject === e.subject);
    stale.forEach(x => dropped.push({ id: x.id, reason: 'superseded by newer state' }));
    q = [...q.filter(x => !(x.kind === e.kind && x.subject === e.subject)), e];
  });
  q.sort((a, b) => V94_RANK[a.importance] - V94_RANK[b.importance] || b.createdAt - a.createdAt);
  if (q.length > UI_FEEDBACK_LIMITS.queue) { q.slice(UI_FEEDBACK_LIMITS.queue).forEach(x => dropped.push({ id: x.id, reason: 'queue budget' })); q = q.slice(0, UI_FEEDBACK_LIMITS.queue); }
  return { queue: q, dropped };
}
/** Attention budget: one major emphasis + up to three minor chips at once. */
export function selectVisibleFeedback(queue: UiFeedbackEvent[], now: number): { major: UiFeedbackEvent | null; minor: UiFeedbackEvent[]; regions: Record<string, UiFeedbackEvent> } {
  const live = queue.filter(e => e.expiresAt > now);
  const major = live.find(e => e.importance === 'critical' || e.importance === 'major') || null;
  const minor = live.filter(e => e !== major && (e.importance === 'normal' || e.importance === 'minor') && e.kind !== 'cash_change' && e.kind !== 'ap_change').slice(0, UI_FEEDBACK_LIMITS.visibleMinor);
  const regions: Record<string, UiFeedbackEvent> = {};
  live.forEach(e => e.regions.forEach(r => { if (!regions[r] || V94_RANK[e.importance] < V94_RANK[regions[r].importance]) regions[r] = e; }));
  return { major, minor, regions };
}
/** The header delta for a value is shown only while it still matches canonical state. */
export function currentDeltaFor(queue: UiFeedbackEvent[], subject: 'cash' | 'ap', canonical: number | null, now: number): UiFeedbackEvent | null {
  const e = queue.find(x => x.subject === subject && (x.kind === 'cash_change' || x.kind === 'ap_change' || x.kind === 'ap_exhausted') && x.expiresAt > now);
  return e && e.after === canonical ? e : null;
}

// ---- Shared components -------------------------------------------------------------------------------

/** Completion / consequence card: one grouped moment, then it collapses into ordinary history. */
const FeedbackStripView: React.FC<{ theme: any; major: UiFeedbackEvent | null; minor: UiFeedbackEvent[]; onDismiss: (id: string) => void; onWhy?: (e: UiFeedbackEvent) => void }> = ({ theme, major, minor, onDismiss, onWhy }) => {
  if (!major && !minor.length) return null;
  const toneBorder: Record<UiTone, string> = { positive: 'border-emerald-500/60', completed: 'border-emerald-500/70', negative: 'border-rose-500/60', critical: 'border-red-500/80', warning: 'border-amber-500/70', selected: 'border-sky-500/60', neutral: 'border-slate-500/50', inactive: 'border-slate-600/40' };
  return (
    <div className="space-y-2" data-testid="v94-feedback">
      {major && (
        <section key={major.id} role={major.importance === 'critical' ? 'alert' : 'status'} aria-live={major.importance === 'critical' ? 'assertive' : 'polite'} className={`v94-pop ${theme.card} border-2 ${toneBorder[major.tone]} rounded-xl px-3 py-2 text-sm flex items-start gap-3`} data-testid="v94-major" data-kind={major.kind}>
          <span className="text-xl leading-none mt-0.5" aria-hidden="true">{major.icon}</span>
          <div className="flex-1 min-w-0">
            <div className="font-extrabold tracking-wide">{major.tone === 'completed' && !major.title.startsWith('✓') ? '✓ ' : ''}{major.title}</div>
            <div className="v94-stagger">{major.lines.map(l => <div key={l} className="text-xs opacity-90">{l}</div>)}</div>
          </div>
          <div className="flex flex-col items-end gap-1 text-xs">
            <button type="button" className="underline opacity-80" onClick={() => onDismiss(major.id)}>Dismiss</button>
            {onWhy && (major.kind === 'region_control_changed' || major.kind === 'crisis_resolved' || major.kind === 'objective_completed') && <button type="button" className="underline opacity-80" onClick={() => onWhy(major)}>Why?</button>}
          </div>
        </section>
      )}
      {minor.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 text-xs" aria-label="Recent changes" data-testid="v94-minor">
          {minor.map(e => (
            <li key={e.id} className={`v94-fade px-2 py-0.5 rounded-full border ${toneBorder[e.tone]} ${theme.card}`} data-kind={e.kind}>
              <span aria-hidden="true">{e.icon} </span><span className={`sr-only`}>{UI_TONE[e.tone].label} </span>{e.title}{e.lines[0] ? <span className="opacity-75"> · {e.lines[0]}</span> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
/** V9.6 (SECTION 20AM): memoised — skips renders whose props did not change (counted by the render counter). */
export const FeedbackStrip = React.memo(withRenderCount('FeedbackStrip', FeedbackStripView));

/** A value in the Match Header that acknowledges its own change (tint once + signed delta), then settles. */
export const FeelValue: React.FC<{ value: React.ReactNode; valueKey: string | number; delta?: UiFeedbackEvent | null; className?: string; testId?: string }> = ({ value, valueKey, delta, className = '', testId }) => (
  <span className={`relative inline-flex items-baseline gap-1 ${className}`} data-testid={testId}>
    <span key={String(valueKey)} className={delta ? 'v94-tint px-0.5' : ''}>{value}</span>
    {delta && <span key={delta.id} className={`v94-rise text-[11px] font-bold ${UI_TONE[delta.tone].cls}`} data-testid={testId ? `${testId}-delta` : undefined} aria-label={`${delta.title} (${delta.lines[0] || ''})`}>{UI_TONE[delta.tone].icon} {delta.title}</span>}
  </span>
);

/** Honest progress: real numbers only; the bar eases between known values. */
export const V94ProgressBar: React.FC<{ value: number; max: number; label: string; tone?: 'build' | 'good' | 'warn' }> = ({ value, max, label, tone = 'build' }) => {
  const pct = Math.max(0, Math.min(100, Math.round((value / Math.max(1, max)) * 100)));
  const color = tone === 'good' ? 'bg-emerald-500' : tone === 'warn' ? 'bg-amber-500' : 'bg-amber-500';
  return (
    <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="w-full bg-gray-950 rounded-full h-2 overflow-hidden border border-gray-800">
      <div className={`${color} h-full v94-progress`} style={{ width: `${pct}%` }} />
    </div>
  );
};

/** Contract state chip (Available / Active / Expiring / Completed / Failed) — icon + label, not color alone. */
export function contractStateChip(c: any): { label: string; icon: string; cls: string } {
  const st = String(c?.status || 'available');
  if (st === 'completed') return { label: 'Completed', icon: '✓', cls: 'border-emerald-500/60 text-emerald-300' };
  if (st === 'failed' || st === 'expired' || st === 'cancelled') return { label: st === 'failed' ? 'Failed' : st === 'expired' ? 'Expired' : 'Cancelled', icon: '✕', cls: 'border-rose-500/60 text-rose-300' };
  if (st === 'active') {
    const t = Number(c?.turnsRemaining ?? 99);
    if (t <= 1) return { label: `${t} turn left`, icon: '⏳', cls: 'border-red-500/70 text-red-300 font-bold' };
    if (t <= 3) return { label: `Expiring · ${t} turns`, icon: '⏳', cls: 'border-amber-500/70 text-amber-300' };
    return { label: `Active · ${t} turns`, icon: '▶', cls: 'border-sky-500/60 text-sky-300' };
  }
  return { label: 'Available', icon: '○', cls: 'border-slate-500/60 opacity-90' };
}

/** Victory / defeat hero: clear winner, win condition, key final metric, and (on a loss) a lesson — no shaming. */
// V9.9 (SECTION 20AS): `endLine` states how the match ended ("Ended early on day 12: you went bankrupt"); `solo` (Single
// Player) shows the player's score alone instead of a rival that never played.
// V9.9 (SECTION 20AS, W3F1): `youName` names the player's side (a team's totals were credited to "You"); `headline`
// replaces VICTORY / MATCH OVER for a match the human only watched ("AZURE TEAM WON" — nobody is congratulated).
export const V94OutcomeHero: React.FC<{ won: boolean; winLabel: string; metricLabel: string; you: string; rival: string; rivalName: string; reason: string; turningPoints: string[]; lesson: string | null; solo?: boolean; endLine?: string | null; endedEarly?: boolean; youName?: string; headline?: string | null }> = ({ won, winLabel, metricLabel, you, rival, rivalName, reason, turningPoints, lesson, solo = false, endLine = null, endedEarly = false, youName = 'You', headline = null }) => (
  <section className={`v94-stagger rounded-2xl border-2 ${won && !headline ? 'border-emerald-400/70' : 'border-slate-400/60'} p-5 text-center space-y-2`} data-testid="v94-outcome-hero" aria-label={won && !headline ? 'Victory' : 'Match result'}>
    <div className="text-5xl" aria-hidden="true">{won && !headline ? '🏆' : '🏁'}</div>
    <h2 className={`text-3xl sm:text-4xl font-black tracking-tight ${won && !headline ? 'text-emerald-400' : ''}`} data-testid="v99-outcome-headline">{headline || (won ? 'VICTORY' : 'MATCH OVER')}</h2>
    {endLine && <div className="text-sm font-semibold" data-testid="v99-end-line">{endLine}</div>}
    <div className="text-sm opacity-85">{solo ? `Solo run · scored on ${metricLabel}` : endedEarly ? `${winLabel} · scores when the match ended` : describeDecidedBy(winLabel, metricLabel) /* V9.9 (SECTION 20AS, W4A — f1-07): "Most Money · decided by Most Money" printed one label twice */}</div>
    {solo
      ? <div className="flex justify-center gap-6 text-lg font-bold" data-testid="v99-solo-score"><span>▲ {youName} {you}</span></div>
      : <div className="flex justify-center gap-6 text-lg font-bold" data-testid="v99-outcome-score"><span>▲ {youName} {you}</span><span className="opacity-60">vs</span><span>◆ {rivalName} {rival}</span></div>}
    {reason && reason !== endLine && <div className="text-xs opacity-80">{reason}</div>}
    {turningPoints.length > 0 && <div className="text-xs"><span className="font-semibold">Turning points: </span>{turningPoints.slice(0, 3).join(' · ')}</div>}
    {!won && !headline && lesson && <div className="text-xs rounded-lg border border-sky-500/40 px-3 py-2 inline-block"><span className="font-semibold">Next time: </span>{lesson}</div>}
  </section>
);


/** LAB: Game Feel & Polish Inspector — local, in-memory diagnostics only (no telemetry). */
export const GameFeelInspector: React.FC<{ theme: any; mode: UiMotionMode; focusStrong: boolean; queue: UiFeedbackEvent[]; visible: ReturnType<typeof selectVisibleFeedback>; diag: { derivations: number; events: number; dropped: Array<{ id: string; reason: string }>; lastMs: number; maxMs: number; lastDeltas: string[] }; slow: boolean; onSlow: (v: boolean) => void; notificationLane: string }> = ({ theme, mode, focusStrong, queue, visible, diag, slow, onSlow, notificationLane }) => {
  const [open, setOpen] = useState(false);
  const osReduced = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  const H = ({ children }: { children: React.ReactNode }) => <div className="font-bold uppercase tracking-wider opacity-70 mt-2">{children}</div>;
  return (
    <section aria-labelledby="v94-lab-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs`} data-testid="v94-feel-inspector">
      <div className="flex items-center justify-between"><h3 id="v94-lab-h" className="font-bold text-sm">✨ Game Feel & Polish Inspector</h3><button type="button" className="underline" onClick={() => setOpen(o => !o)}>{open ? 'Hide' : 'Inspect'}</button></div>
      <div className="opacity-80">motion {mode === 'reduced' ? 'REDUCED (setting)' : osReduced ? 'reduced (OS preference)' : 'full'} · focus {focusStrong ? 'high-contrast' : 'standard'} · queue {queue.length}/{UI_FEEDBACK_LIMITS.queue}</div>
      {open && (
        <div className="space-y-1" data-testid="v94-inspector-body">
          <H>Motion tokens</H>
          <div>instant {UI_MOTION.instant}ms · fast {UI_MOTION.fast}ms · normal {UI_MOTION.normal}ms · slow {UI_MOTION.slow}ms · emphasis {Object.entries(UI_MOTION.emphasisMs).map(([k, v]) => `${k} ${v}ms`).join(' / ')}</div>
          <H>Current major emphasis</H>
          <div>{visible.major ? `${visible.major.importance}: ${visible.major.title}` : 'none'}</div>
          <H>Animation budget</H>
          <div>major {visible.major ? 1 : 0}/{UI_FEEDBACK_LIMITS.visibleMajor} · minor {visible.minor.length}/{UI_FEEDBACK_LIMITS.visibleMinor} · map regions emphasised {Object.keys(visible.regions).length}</div>
          <H>Feedback queue</H>
          {queue.length ? queue.map(e => <div key={e.id}>{e.importance} · {e.kind} · {e.title}{e.lines[0] ? ` (${e.lines[0]})` : ''} · expires in {Math.max(0, Math.round((e.expiresAt - Date.now()) / 100) / 10)}s</div>) : <div className="opacity-70">empty</div>}
          <H>Suppressed / superseded feedback</H>
          {diag.dropped.length ? diag.dropped.slice(0, 8).map((d, i) => <div key={i}>{d.id} — {d.reason}</div>) : <div className="opacity-70">none</div>}
          <H>Recent state deltas</H>
          {diag.lastDeltas.length ? diag.lastDeltas.map((d, i) => <div key={i}>{d}</div>) : <div className="opacity-70">none yet</div>}
          <H>Notification lane</H>
          <div>{notificationLane} (UI Surface Manager remains authoritative for stacking and safe areas)</div>
          <H>Render / derivation diagnostics</H>
          <div>{diag.derivations} snapshot diffs · {diag.events} events · last {diag.lastMs}ms · max {diag.maxMs}ms</div>
          <label className="flex items-center gap-2 mt-2"><input type="checkbox" checked={slow} onChange={e => onSlow(e.target.checked)} data-testid="v94-debug-slow" /> Motion debug: slow presentation ×6 (LAB only — gameplay timing unaffected)</label>
        </div>
      )}
    </section>
  );
};

// ---- V9.4 self-tests -----------------------------------------------------------------------------------


