// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { ALL_CHALLENGE_DIFFICULTIES, WIN_METRIC_PROFILES } from '../data/regions-challenges-goods';
import { GameplayRngRegistry } from '../core/helpers';
import { type LegacyChallengeShape } from './challenge-decisions';
import { finalStretchChipText } from '../rival/match-flow';
// </imports>
// ============================================================================
// SECTION 20AL: V9.6 MATCH SHAPE — SECRET OBJECTIVES, COMEBACK AND THE FINAL STRETCH
// ----------------------------------------------------------------------------
// With `matchShapeEnabled` on (competitive matches: solo vs AI and the team modes):
//   • Secret objectives: every actor draws 2 from a pool of 34 at match start (a private
//     GameplayRngRegistry seeded from worldRngSeed, so a seed always deals the same hands). Each
//     completed objective adds one objective unit (`matchObjectiveWeight` × a per-metric base,
//     scaled by match length) to its side's final win-metric score. Rival objectives stay hidden:
//     each side only sees an inferred read — the AI's comes from its belief model (AI memory).
//   • Comeback: the side trailing on the active win metric gets an underdog boost scaled by the
//     gap — cheaper travel, one free reroll of a failed challenge per turn and lighter loan
//     interest — that fades as the gap closes. Re-assessed every day; shown on the HUD.
//   • Final Stretch: the last `finalStretchPct`% of days — an announcement, one high-stakes
//     finale challenge per region and a national event that swings the final score.
//   • Game end: a scoring summary shows how each objective and the finale event moved the result.
// Flag off: none of this runs — travel, loans, challenges and scoring are exactly V9.5.
// ============================================================================

export type MatchShapeSide = 'player' | 'opponent';
export type MatchObjectiveCategory = 'territory' | 'economy' | 'progression' | 'challenge' | 'exploration' | 'finale';
export type MatchObjectiveStyle = 'expansion' | 'economic' | 'aggressive' | 'cooperative';

export interface MatchShapeTally {
  wins: number;
  byType: Record<string, number>;
  byRegion: Record<string, number>;
  hardWins: number;
  stretchWins: number;
  stretchByRegion: Record<string, number>;
  finaleWins: number;
  finaleAttempted: string[];
  rerollsUsed: number;
  rerollsWon: number;
}
export interface MatchShapeObjectiveSlot { actorId: string; side: MatchShapeSide; objectiveId: string }
export interface MatchShapeComeback { side: MatchShapeSide | null; intensity: number; gap: number; day: number }
export interface MatchShapePair { player: number; opponent: number }
export interface MatchShapeFinale { startDay: number; started: boolean; eventId: string | null; startedOnDay: number | null; standingsAtStart: MatchShapePair | null }
export interface MatchShapeGuess { objectiveId: string; probability: number }
export interface MatchShapeBeliefs { rivalOnPlayer: MatchShapeGuess[]; playerOnRival: MatchShapeGuess[] }
export interface MatchShapeScoreLine { side: MatchShapeSide; actorId: string | null; source: 'objective' | 'finale_event'; refId: string; title: string; achieved: boolean; delta: number; detail: string }
export interface MatchShapeRead { guessedId: string | null; correct: boolean }
export interface MatchShapeFinalReport {
  metric: string;
  unit: number;
  base: MatchShapePair;
  lines: MatchShapeScoreLine[];
  final: MatchShapePair;
  baseLeader: MatchShapeSide | 'tie';
  finalLeader: MatchShapeSide | 'tie';
  flipped: boolean;
  rivalRead: MatchShapeRead;
  playerRead: MatchShapeRead;
  day: number;
}
export interface MatchShapeState {
  version: 1;
  seed: number;
  totalDays: number;
  sideKeys: { player: string; opponent: string };
  actorSides: Record<string, MatchShapeSide>;
  objectives: MatchShapeObjectiveSlot[];
  tally: Record<string, MatchShapeTally>;
  comeback: MatchShapeComeback;
  rerollTurn: Record<string, number>;
  finale: MatchShapeFinale;
  beliefs: MatchShapeBeliefs;
  announced: MatchShapePair;
  report: MatchShapeFinalReport | null;
}

export interface MatchShapeSettingsView {
  matchShapeEnabled?: boolean; matchObjectiveWeight?: number; comebackStrength?: number; comebackFullGap?: number; finalStretchPct?: number;
  expeditionsRelicsEnabled?: boolean; expeditionModeEnabled?: boolean; equipmentShopEnabled?: boolean; expandedChallengeContentEnabled?: boolean;
}
export interface MatchShapeTuning { enabled: boolean; weight: number; strength: number; fullGap: number; stretchPct: number }
export interface MatchShapeFeatureFlags { relics: boolean; equipment: boolean; cultural: boolean }

export interface MatchObjectiveActorView {
  id: string; side: MatchShapeSide;
  money: number; debt: number; netWorth: number; level: number;
  visitedRegions: string[]; inventory: string[]; equipmentCount: number; masteryCount: number;
  consecutiveWins: number; relics: number;
}
export interface MatchObjectiveContext {
  actor: MatchObjectiveActorView;
  sideKey: string;
  controllerByRegion: Record<string, string | null>;
  investedBySide: number;
  tally: MatchShapeTally;
  lengthFactor: number;
  ledAtStretchStart: boolean;
}
export interface MatchObjectiveProgress { current: number; target: number; done: boolean }
export interface MatchObjectiveDefinition {
  readonly id: string;
  readonly title: string;
  readonly icon: string;
  readonly category: MatchObjectiveCategory;
  readonly style: MatchObjectiveStyle;
  readonly regions?: readonly string[];
  readonly requires?: (f: MatchShapeFeatureFlags) => boolean;
  readonly evaluate: (c: MatchObjectiveContext) => MatchObjectiveProgress;
}

export const MATCH_SHAPE_MAINLAND: readonly string[] = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'NT', 'ACT'];
const MATCH_SHAPE_BASE_UNIT: Readonly<Record<string, number>> = { money: 1500, netWorth: 2000, regions: 1, challenges: 5 };
export const MATCH_SHAPE_DEAD_ZONE = 0.05;
export const MATCH_SHAPE_REROLL_MIN_INTENSITY = 0.25;
export const MATCH_SHAPE_TRAVEL_MAX_DISCOUNT = 0.3;
export const MATCH_SHAPE_LOAN_MAX_DISCOUNT = 0.4;
export const MATCH_SHAPE_DEFAULTS = { weight: 1, strength: 1, fullGap: 0.5, stretchPct: 20 } as const;

const msNum = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const msClamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));
const msRound = (n: number, places = 2): number => { const k = 10 ** places; return Math.round(n * k) / k; };
const msRecord = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {});
const msStrings = (v: unknown, max = 64): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, max) : []);
const msSide = (v: unknown): MatchShapeSide | null => (v === 'player' || v === 'opponent' ? v : null);
const msCountRecord = (v: unknown, max = 32): Record<string, number> => {
  const out: Record<string, number> = {};
  Object.entries(msRecord(v)).slice(0, max).forEach(([k, n]) => { if (/^[A-Za-z0-9_]{1,24}$/.test(k)) out[k] = Math.max(0, Math.floor(msNum(n))); });
  return out;
};
export function matchShapeHash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}

/** Clamp a numeric match-shape setting (hoisted: sanitizeGameSettings may run during module start-up). */
export function sanitizeMatchShapeSetting(v: unknown, d: number | undefined, lo: number, hi: number): number {
  const fallback = typeof d === 'number' && Number.isFinite(d) ? d : lo;
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fallback;
}
export function resolveMatchShapeTuning(s: MatchShapeSettingsView | null | undefined): MatchShapeTuning {
  const src = s || {};
  return {
    enabled: src.matchShapeEnabled === true,
    weight: msClamp(msNum(src.matchObjectiveWeight, MATCH_SHAPE_DEFAULTS.weight), 0, 3),
    strength: msClamp(msNum(src.comebackStrength, MATCH_SHAPE_DEFAULTS.strength), 0, 2),
    fullGap: msClamp(msNum(src.comebackFullGap, MATCH_SHAPE_DEFAULTS.fullGap), 0.1, 0.95),
    stretchPct: msClamp(Math.round(msNum(src.finalStretchPct, MATCH_SHAPE_DEFAULTS.stretchPct)), 5, 50)
  };
}
export function resolveMatchShapeFeatures(s: MatchShapeSettingsView | null | undefined): MatchShapeFeatureFlags {
  const src = s || {};
  return { relics: src.expeditionsRelicsEnabled === true || src.expeditionModeEnabled === true, equipment: src.equipmentShopEnabled === true, cultural: src.expandedChallengeContentEnabled === true };
}
/** Match shape needs a rival: solo vs AI and the team modes. */
export function isMatchShapeMode(mode: unknown): boolean {
  return mode === 'ai' || mode === 'team_human_ai_vs_ai_ai' || mode === 'team_ai_vs_ai';
}
export function matchShapeLengthFactor(totalDays: number): number {
  return msClamp(msNum(totalDays, 30) / 30, 0.5, 2.5);
}
/** One objective's worth on the final score, in the win metric's own units. */
export function matchObjectiveUnit(metric: string, totalDays: number, weight: number): number {
  const w = msClamp(msNum(weight, 1), 0, 3);
  if (metric === 'regions') return Math.round(w);
  const base = MATCH_SHAPE_BASE_UNIT[metric] ?? MATCH_SHAPE_BASE_UNIT.money;
  const raw = base * w * matchShapeLengthFactor(totalDays);
  return metric === 'challenges' ? Math.round(raw) : Math.round(raw / 50) * 50;
}
/** The first day of the Final Stretch: the last `pct`% of the match (at least one day). */
export function finalStretchStartDay(totalDays: number, pct: number): number {
  const days = Math.max(1, Math.floor(msNum(totalDays, 30)));
  const len = Math.max(1, Math.ceil(days * msClamp(msNum(pct, 20), 5, 50) / 100));
  return Math.max(2, days - len + 1);
}
const roundForMetric = (metric: string, v: number): number => (metric === 'regions' || metric === 'challenges' ? Math.round(v) : Math.round(v / 10) * 10);
export function formatMatchShapeValue(metric: string, value: number): string {
  const profile = (WIN_METRIC_PROFILES as Record<string, { formatValue: (v: number) => string } | undefined>)[metric];
  return profile ? profile.formatValue(value) : `$${Math.round(value).toLocaleString('en-AU')}`;
}
export function formatMatchShapeDelta(metric: string, value: number): string {
  return `${value < 0 ? '−' : '+'}${formatMatchShapeValue(metric, Math.abs(value))}`;
}

// ---- Objectives ------------------------------------------------------------------------------------------------------
export function createEmptyMatchShapeTally(): MatchShapeTally {
  return { wins: 0, byType: {}, byRegion: {}, hardWins: 0, stretchWins: 0, stretchByRegion: {}, finaleWins: 0, finaleAttempted: [], rerollsUsed: 0, rerollsWon: 0 };
}
const progress = (current: number, target: number): MatchObjectiveProgress => ({ current: Math.max(0, Math.min(target, Math.floor(current))), target, done: current >= target });
const heldCount = (c: MatchObjectiveContext, regions: readonly string[]) => regions.filter(r => c.controllerByRegion[r] === c.sideKey).length;
const scaled = (base: number, c: MatchObjectiveContext, step = 500) => Math.max(step, Math.round(base * c.lengthFactor / step) * step);
const winsIn = (c: MatchObjectiveContext, regions: readonly string[]) => regions.reduce((s, r) => s + (c.tally.byRegion[r] || 0), 0);
const holdBoth = (id: string, a: string, b: string, style: MatchObjectiveStyle = 'expansion'): MatchObjectiveDefinition => ({
  id, title: `Hold ${a} and ${b} on the final day`, icon: '🚩', category: 'territory', style, regions: [a, b],
  evaluate: c => progress(heldCount(c, [a, b]), 2)
});
const typeWins = (id: string, type: string, n: number, icon: string, requires?: (f: MatchShapeFeatureFlags) => boolean): MatchObjectiveDefinition => ({
  id, title: `Complete ${n} ${type} challenges`, icon, category: 'challenge', style: 'aggressive', ...(requires ? { requires } : {}),
  evaluate: c => progress(c.tally.byType[type] || 0, n)
});

export const MATCH_SHAPE_OBJECTIVES: readonly MatchObjectiveDefinition[] = [
  holdBoth('hold_tas_nt', 'TAS', 'NT'),
  holdBoth('hold_wa_sa', 'WA', 'SA'),
  holdBoth('hold_qld_nsw', 'QLD', 'NSW'),
  holdBoth('hold_vic_act', 'VIC', 'ACT'),
  holdBoth('hold_nt_qld', 'NT', 'QLD'),
  { id: 'hold_east_two', title: 'Hold two of NSW, VIC and QLD on the final day', icon: '🏙️', category: 'territory', style: 'expansion', regions: ['NSW', 'VIC', 'QLD'], evaluate: c => progress(heldCount(c, ['NSW', 'VIC', 'QLD']), 2) },
  { id: 'hold_four', title: 'Control 4 regions on the final day', icon: '🗺️', category: 'territory', style: 'expansion', evaluate: c => progress(heldCount(c, MATCH_SHAPE_MAINLAND), 4) },
  { id: 'invest_big', title: 'Put $3,000 into region deposits', icon: '🏦', category: 'territory', style: 'expansion', evaluate: c => progress(c.investedBySide, scaled(3000, c)) },
  { id: 'zero_debt_relics', title: 'End with zero debt and 3 relics', icon: '🏺', category: 'economy', style: 'economic', requires: f => f.relics, evaluate: c => ({ ...progress(Math.min(3, c.actor.relics), 3), done: c.actor.debt <= 0 && c.actor.relics >= 3 }) },
  { id: 'relic_hunter', title: 'Finish with 4 relics', icon: '🗿', category: 'economy', style: 'economic', requires: f => f.relics, evaluate: c => progress(c.actor.relics, 4) },
  { id: 'debt_free_cash', title: 'End debt-free with $5,000 in cash', icon: '🧾', category: 'economy', style: 'economic', evaluate: c => { const t = scaled(5000, c); return { ...progress(c.actor.debt > 0 ? 0 : c.actor.money, t), done: c.actor.debt <= 0 && c.actor.money >= t }; } },
  { id: 'cash_big', title: 'Finish with $10,000 in cash', icon: '💰', category: 'economy', style: 'economic', evaluate: c => progress(c.actor.money - c.actor.debt, scaled(10000, c)) },
  { id: 'worth_big', title: 'Finish with a $15,000 net worth', icon: '📈', category: 'economy', style: 'economic', evaluate: c => progress(c.actor.netWorth, scaled(15000, c)) },
  { id: 'stockpile', title: 'Finish holding 10 or more items', icon: '📦', category: 'economy', style: 'economic', evaluate: c => progress(c.actor.inventory.length, 10) },
  { id: 'diverse_goods', title: 'Finish holding 5 different resources', icon: '🧺', category: 'economy', style: 'economic', evaluate: c => progress(new Set(c.actor.inventory).size, 5) },
  { id: 'equipped', title: 'Own 3 pieces of equipment', icon: '🎒', category: 'progression', style: 'economic', requires: f => f.equipment, evaluate: c => progress(c.actor.equipmentCount, 3) },
  { id: 'level_up', title: 'Reach level 8', icon: '⭐', category: 'progression', style: 'aggressive', evaluate: c => progress(c.actor.level, 8) },
  { id: 'mastery', title: 'Unlock 3 mastery perks', icon: '🎓', category: 'progression', style: 'aggressive', evaluate: c => progress(c.actor.masteryCount, 3) },
  { id: 'hot_streak', title: 'Finish on a 3-challenge winning streak', icon: '🔥', category: 'progression', style: 'aggressive', evaluate: c => progress(c.actor.consecutiveWins, 3) },
  typeWins('wildlife_5', 'wildlife', 5, '🦘'),
  typeWins('physical_5', 'physical', 5, '🏄'),
  typeWins('educational_5', 'educational', 5, '📚'),
  typeWins('social_4', 'social', 4, '🤝'),
  typeWins('cultural_3', 'cultural', 3, '🪃', f => f.cultural),
  { id: 'wins_12', title: 'Win 12 challenges', icon: '🏆', category: 'challenge', style: 'aggressive', evaluate: c => progress(c.tally.wins, 12) },
  { id: 'hard_3', title: 'Win 3 challenges of difficulty 3 or more', icon: '🧗', category: 'challenge', style: 'aggressive', evaluate: c => progress(c.tally.hardWins, 3) },
  { id: 'five_states', title: 'Win a challenge in 5 different regions', icon: '🧭', category: 'exploration', style: 'expansion', evaluate: c => progress(Object.keys(c.tally.byRegion).filter(r => (c.tally.byRegion[r] || 0) > 0).length, 5) },
  { id: 'visit_all', title: 'Visit all 8 states and territories', icon: '✈️', category: 'exploration', style: 'expansion', evaluate: c => progress(MATCH_SHAPE_MAINLAND.filter(r => c.actor.visitedRegions.includes(r)).length, 8) },
  { id: 'tasmania_2', title: 'Win 2 challenges in Tasmania', icon: '🌲', category: 'exploration', style: 'expansion', regions: ['TAS'], evaluate: c => progress(winsIn(c, ['TAS']), 2) },
  { id: 'outback_3', title: 'Win 3 challenges in NT, WA or SA', icon: '🏜️', category: 'exploration', style: 'expansion', regions: ['NT', 'WA', 'SA'], evaluate: c => progress(winsIn(c, ['NT', 'WA', 'SA']), 3) },
  { id: 'coastal_4', title: 'Win 4 challenges across QLD, NSW and VIC', icon: '🌊', category: 'exploration', style: 'expansion', regions: ['QLD', 'NSW', 'VIC'], evaluate: c => progress(winsIn(c, ['QLD', 'NSW', 'VIC']), 4) },
  { id: 'stretch_3', title: 'Win 3 challenges during the Final Stretch', icon: '⏱️', category: 'finale', style: 'aggressive', evaluate: c => progress(c.tally.stretchWins, 3) },
  { id: 'finale_win', title: 'Win a high-stakes Final Stretch challenge', icon: '🏁', category: 'finale', style: 'aggressive', evaluate: c => progress(c.tally.finaleWins, 1) },
  { id: 'stretch_leader', title: 'Lead on the win metric when the Final Stretch begins', icon: '🥇', category: 'finale', style: 'economic', evaluate: c => progress(c.ledAtStretchStart ? 1 : 0, 1) }
];
// V10.1 (SECTION 20BJ): "Reach level 8" (2,800 XP, about 70 wins) and "Unlock 3 mastery perks" (level 7, 2,100 XP) could never be completed in a 30-day match, so
// whoever was dealt one handed the other side a free objective unit. A V10.1 match is dealt these re-based versions instead, one tier per match length (the same
// XP curve and the same perks, a target the match is long enough for). Matches dealt before V10.1 keep "level_up" and "mastery" exactly as they were.
export const V101_LEVEL_OBJECTIVE_TIERS: readonly number[] = [3, 4, 5, 6, 7, 8];
export const V101_REBASED_OBJECTIVES: readonly MatchObjectiveDefinition[] = [
  ...V101_LEVEL_OBJECTIVE_TIERS.map((n): MatchObjectiveDefinition => ({ id: `level_up_${n}`, title: `Reach level ${n}`, icon: '⭐', category: 'progression', style: 'aggressive', evaluate: c => progress(c.actor.level, n) })),
  ...[1, 2, 3].map((n): MatchObjectiveDefinition => ({ id: `mastery_${n}`, title: n === 1 ? 'Unlock a mastery perk' : `Unlock ${n} mastery perks`, icon: '🎓', category: 'progression', style: 'aggressive', evaluate: c => progress(c.actor.masteryCount, n) }))
];
/** The level a match of `totalDays` asks for: 4 at 30 days, 3 at 15, 8 at 75 or more (round(1.5 + 2.5 x length factor), 3 to 8). */
export function v101LevelObjectiveTarget(totalDays: number): number { return msClamp(Math.round(1.5 + 2.5 * matchShapeLengthFactor(totalDays)), 3, 8); }
/** The mastery perks a match of `totalDays` asks for (perks unlock at levels 3, 5 and 7): 1 under 45 days, 2 under 66, else 3. */
export function v101MasteryObjectiveTarget(totalDays: number): number { const f = matchShapeLengthFactor(totalDays); return f < 1.5 ? 1 : f < 2.2 ? 2 : 3; }
/** The deck a deal draws from: all the objectives, with "level_up" and "mastery" swapped (same position) for the re-based tier when `v101` is given. */
export function matchObjectivePool(flags: MatchShapeFeatureFlags, v101?: { totalDays: number } | null): MatchObjectiveDefinition[] {
  const swap = v101 ? { level_up: `level_up_${v101LevelObjectiveTarget(v101.totalDays)}`, mastery: `mastery_${v101MasteryObjectiveTarget(v101.totalDays)}` } as Record<string, string> : null;
  return MATCH_SHAPE_OBJECTIVES.map(o => (swap && swap[o.id] ? V101_REBASED_OBJECTIVES.find(r => r.id === swap[o.id]) || o : o)).filter(o => !o.requires || o.requires(flags));
}
export const MATCH_SHAPE_OBJECTIVE_BY_ID: Readonly<Record<string, MatchObjectiveDefinition>> = Object.fromEntries([...MATCH_SHAPE_OBJECTIVES, ...V101_REBASED_OBJECTIVES].map(o => [o.id, o]));

export function evaluateMatchObjective(id: string, ctx: MatchObjectiveContext | null | undefined): MatchObjectiveProgress {
  const def = MATCH_SHAPE_OBJECTIVE_BY_ID[id];
  if (!def || !ctx) return { current: 0, target: 1, done: false };
  try { return def.evaluate(ctx); } catch { return { current: 0, target: 1, done: false }; }
}

/** Deals 2 objectives to each actor: different categories per hand, never shared within a side. */
export function drawMatchObjectives(seed: number, actors: ReadonlyArray<{ id: string; side: MatchShapeSide }>, flags: MatchShapeFeatureFlags, v101?: { totalDays: number } | null): MatchShapeObjectiveSlot[] {
  const registry = new GameplayRngRegistry((matchShapeHash(`matchshape:objectives:${seed >>> 0}`) >>> 0) || 1);
  const pool = matchObjectivePool(flags, v101); // V10.1 (SECTION 20BJ): `v101` (a V10.1 match) deals the re-based level and mastery objectives; absent = the deck as it was
  const takenBySide: Record<MatchShapeSide, Set<string>> = { player: new Set(), opponent: new Set() };
  const out: MatchShapeObjectiveSlot[] = [];
  actors.forEach(actor => {
    const deck = pool.slice();
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(registry.draw('Challenges') * (i + 1)); const t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
    const hand: MatchObjectiveDefinition[] = [];
    for (const def of deck) {
      if (hand.length >= 2) break;
      if (takenBySide[actor.side].has(def.id) || hand.some(h => h.category === def.category)) continue;
      hand.push(def);
    }
    hand.forEach(def => { takenBySide[actor.side].add(def.id); out.push({ actorId: actor.id, side: actor.side, objectiveId: def.id }); });
  });
  return out;
}

// ---- State --------------------------------------------------------------------------------------------------------------
export function createMatchShapeState(input: {
  mode: unknown; seed: number; totalDays: number; settings: MatchShapeSettingsView | null | undefined;
  actors: ReadonlyArray<{ id: string; side: MatchShapeSide }>; sideKeys: { player: string; opponent: string };
  v101?: boolean; // V10.1 (SECTION 20BJ): the match plays by the V10.1 rules (isV101Match): deal the re-based level and mastery objectives
}): MatchShapeState | null {
  const tuning = resolveMatchShapeTuning(input.settings);
  if (!tuning.enabled || !isMatchShapeMode(input.mode) || input.actors.length < 2) return null;
  const seed = (Math.floor(msNum(input.seed, 1)) >>> 0) || 1;
  const totalDays = Math.max(1, Math.floor(msNum(input.totalDays, 30)));
  const actorSides: Record<string, MatchShapeSide> = {};
  const tally: Record<string, MatchShapeTally> = {};
  input.actors.forEach(a => { actorSides[a.id] = a.side; tally[a.id] = createEmptyMatchShapeTally(); });
  return {
    version: 1, seed, totalDays, sideKeys: { ...input.sideKeys }, actorSides,
    objectives: drawMatchObjectives(seed, input.actors, resolveMatchShapeFeatures(input.settings), input.v101 === true ? { totalDays } : null),
    tally, comeback: { side: null, intensity: 0, gap: 0, day: 1 }, rerollTurn: {},
    finale: { startDay: finalStretchStartDay(totalDays, tuning.stretchPct), started: false, eventId: null, startedOnDay: null, standingsAtStart: null },
    beliefs: { rivalOnPlayer: [], playerOnRival: [] }, announced: { player: 0, opponent: 0 }, report: null
  };
}

const sanitizeTally = (v: unknown): MatchShapeTally => {
  const r = msRecord(v);
  return {
    wins: Math.max(0, Math.floor(msNum(r.wins))), byType: msCountRecord(r.byType), byRegion: msCountRecord(r.byRegion), hardWins: Math.max(0, Math.floor(msNum(r.hardWins))),
    stretchWins: Math.max(0, Math.floor(msNum(r.stretchWins))), stretchByRegion: msCountRecord(r.stretchByRegion), finaleWins: Math.max(0, Math.floor(msNum(r.finaleWins))),
    finaleAttempted: msStrings(r.finaleAttempted, 16).filter(s => /^[A-Z]{2,4}$/.test(s)), rerollsUsed: Math.max(0, Math.floor(msNum(r.rerollsUsed))), rerollsWon: Math.max(0, Math.floor(msNum(r.rerollsWon)))
  };
};
const sanitizePair = (v: unknown): MatchShapePair | null => {
  const r = msRecord(v);
  return typeof r.player === 'number' && typeof r.opponent === 'number' && Number.isFinite(r.player) && Number.isFinite(r.opponent) ? { player: r.player, opponent: r.opponent } : null;
};
const sanitizeGuesses = (v: unknown): MatchShapeGuess[] => (Array.isArray(v) ? v : []).slice(0, 5).map(g => msRecord(g))
  .filter(g => typeof g.objectiveId === 'string' && Boolean(MATCH_SHAPE_OBJECTIVE_BY_ID[g.objectiveId]))
  .map(g => ({ objectiveId: String(g.objectiveId), probability: msRound(msClamp(msNum(g.probability), 0, 1), 3) }));
const sanitizeLeader = (v: unknown): MatchShapeSide | 'tie' => (v === 'player' || v === 'opponent' ? v : 'tie');
const sanitizeRead = (v: unknown): MatchShapeRead => { const r = msRecord(v); return { guessedId: typeof r.guessedId === 'string' && MATCH_SHAPE_OBJECTIVE_BY_ID[r.guessedId] ? r.guessedId : null, correct: r.correct === true }; };
function sanitizeMatchShapeReport(v: unknown): MatchShapeFinalReport | null {
  const r = msRecord(v);
  const base = sanitizePair(r.base); const fin = sanitizePair(r.final);
  if (typeof r.metric !== 'string' || !base || !fin) return null;
  const lines: MatchShapeScoreLine[] = (Array.isArray(r.lines) ? r.lines : []).slice(0, 40).map(l => msRecord(l)).filter(l => msSide(l.side) !== null && (l.source === 'objective' || l.source === 'finale_event'))
    .map(l => ({ side: msSide(l.side) as MatchShapeSide, actorId: typeof l.actorId === 'string' ? l.actorId : null, source: l.source === 'finale_event' ? 'finale_event' as const : 'objective' as const, refId: String(l.refId || '').slice(0, 40), title: String(l.title || '').slice(0, 120), achieved: l.achieved === true, delta: msNum(l.delta), detail: String(l.detail || '').slice(0, 200) }));
  return { metric: r.metric.slice(0, 24), unit: msNum(r.unit), base, lines, final: fin, baseLeader: sanitizeLeader(r.baseLeader), finalLeader: sanitizeLeader(r.finalLeader), flipped: r.flipped === true, rivalRead: sanitizeRead(r.rivalRead), playerRead: sanitizeRead(r.playerRead), day: Math.max(0, Math.floor(msNum(r.day))) };
}
/** Accepts anything (a save, a patch result); returns a valid state or null. V9.5 saves have no state → null. */
export function sanitizeMatchShapeState(raw: unknown): MatchShapeState | null {
  const r = msRecord(raw);
  if (r.version !== 1 || !Array.isArray(r.objectives)) return null;
  const actorSides: Record<string, MatchShapeSide> = {};
  Object.entries(msRecord(r.actorSides)).slice(0, 8).forEach(([id, s]) => { const side = msSide(s); if (side) actorSides[id.slice(0, 40)] = side; });
  const objectives = r.objectives.slice(0, 16).map(o => msRecord(o))
    .filter(o => typeof o.actorId === 'string' && msSide(o.side) !== null && typeof o.objectiveId === 'string' && Boolean(MATCH_SHAPE_OBJECTIVE_BY_ID[o.objectiveId]))
    .map(o => ({ actorId: String(o.actorId).slice(0, 40), side: msSide(o.side) as MatchShapeSide, objectiveId: String(o.objectiveId) }));
  const tally: Record<string, MatchShapeTally> = {};
  Object.entries(msRecord(r.tally)).slice(0, 8).forEach(([id, t]) => { tally[id.slice(0, 40)] = sanitizeTally(t); });
  const rerollTurn: Record<string, number> = {};
  Object.entries(msRecord(r.rerollTurn)).slice(0, 8).forEach(([id, t]) => { if (typeof t === 'number' && Number.isFinite(t) && t >= 0) rerollTurn[id.slice(0, 40)] = Math.floor(t); });
  const cb = msRecord(r.comeback); const fz = msRecord(r.finale); const sk = msRecord(r.sideKeys); const bl = msRecord(r.beliefs); const an = msRecord(r.announced);
  const totalDays = Math.max(1, Math.min(365, Math.floor(msNum(r.totalDays, 30))));
  const intensity = msRound(msClamp(msNum(cb.intensity), 0, 1));
  return {
    version: 1, seed: (Math.floor(msNum(r.seed, 1)) >>> 0) || 1, totalDays,
    sideKeys: { player: typeof sk.player === 'string' ? sk.player : 'player', opponent: typeof sk.opponent === 'string' ? sk.opponent : 'ai' },
    actorSides, objectives, tally,
    comeback: { side: intensity > 0 ? msSide(cb.side) : null, intensity: msSide(cb.side) ? intensity : 0, gap: msRound(msClamp(msNum(cb.gap), 0, 1), 3), day: Math.max(0, Math.floor(msNum(cb.day))) },
    rerollTurn,
    finale: {
      startDay: Math.max(1, Math.floor(msNum(fz.startDay, finalStretchStartDay(totalDays, MATCH_SHAPE_DEFAULTS.stretchPct)))), started: fz.started === true,
      eventId: typeof fz.eventId === 'string' && FINALE_EVENT_BY_ID[fz.eventId] ? fz.eventId : null,
      startedOnDay: typeof fz.startedOnDay === 'number' && Number.isFinite(fz.startedOnDay) ? Math.floor(fz.startedOnDay) : null, standingsAtStart: sanitizePair(fz.standingsAtStart)
    },
    beliefs: { rivalOnPlayer: sanitizeGuesses(bl.rivalOnPlayer), playerOnRival: sanitizeGuesses(bl.playerOnRival) },
    announced: { player: msClamp(Math.floor(msNum(an.player)), 0, 4), opponent: msClamp(Math.floor(msNum(an.opponent)), 0, 4) },
    report: r.report === null || r.report === undefined ? null : sanitizeMatchShapeReport(r.report)
  };
}

/** The gameStateReducer's V96_MATCH_SHAPE_PATCH: pure, serialisable, idempotent where it can be. */
export function applyMatchShapePatch(state: MatchShapeState | null, patchRaw: unknown): MatchShapeState | null {
  const p = msRecord(patchRaw);
  if (p.kind === 'clear') return null;
  if (p.kind === 'init') return sanitizeMatchShapeState(p.state);
  if (!state) return null;
  if (p.kind === 'attempt' && typeof p.actorId === 'string') {
    const region = typeof p.region === 'string' && /^[A-Z]{2,4}$/.test(p.region) ? p.region : '';
    const type = typeof p.challengeType === 'string' && /^[a-z_]{1,24}$/.test(p.challengeType) ? p.challengeType : 'other';
    const t = sanitizeTally(state.tally[p.actorId]);
    if (p.finale === true && region && !t.finaleAttempted.includes(region)) t.finaleAttempted = [...t.finaleAttempted, region].slice(-16);
    if (p.success === true) {
      t.wins += 1;
      t.byType = { ...t.byType, [type]: (t.byType[type] || 0) + 1 };
      // V10.1 (SECTION 20BJ): a cultural challenge reaches the tally as "educational" (its legacy type), so "Complete 3 cultural challenges" could never be met. A V10.1 match records the content tag
      // next to the type and counts it as well; the legacy type keeps counting (educational_5, social_4 and physical_5 are unchanged). Absent tag (older matches) = as before.
      const tag = typeof p.challengeTag === 'string' && /^[a-z_]{1,24}$/.test(p.challengeTag) && p.challengeTag !== type ? p.challengeTag : '';
      if (tag) t.byType = { ...t.byType, [tag]: (t.byType[tag] || 0) + 1 };
      if (region) t.byRegion = { ...t.byRegion, [region]: (t.byRegion[region] || 0) + 1 };
      if (msNum(p.difficulty) >= 3) t.hardWins += 1;
      if (state.finale.started) { t.stretchWins += 1; if (region) t.stretchByRegion = { ...t.stretchByRegion, [region]: (t.stretchByRegion[region] || 0) + 1 }; }
      if (p.finale === true) t.finaleWins += 1;
    }
    return { ...state, tally: { ...state.tally, [p.actorId]: t } };
  }
  if (p.kind === 'reroll' && typeof p.actorId === 'string') {
    const t = sanitizeTally(state.tally[p.actorId]);
    t.rerollsUsed += 1; if (p.won === true) t.rerollsWon += 1;
    return { ...state, tally: { ...state.tally, [p.actorId]: t }, rerollTurn: { ...state.rerollTurn, [p.actorId]: Math.max(0, Math.floor(msNum(p.turn))) } };
  }
  if (p.kind === 'day') {
    const merged = sanitizeMatchShapeState({ ...state, comeback: p.comeback, finale: p.finale, beliefs: p.beliefs, announced: p.announced });
    return merged || state;
  }
  if (p.kind === 'report') {
    const report = sanitizeMatchShapeReport(p.report);
    return report ? { ...state, report } : state;
  }
  return state;
}

// ---- Comeback -------------------------------------------------------------------------------------------------------------
/** Who trails on the win metric and how hard the boost pushes (0..1): nothing inside a 5% band, full at `fullGap`. */
export function computeComebackStatus(values: MatchShapePair, tuning: MatchShapeTuning, day: number): MatchShapeComeback {
  const p = Math.max(0, msNum(values.player)); const o = Math.max(0, msNum(values.opponent));
  const leader = Math.max(p, o);
  if (p === o || leader <= 0 || tuning.strength <= 0) return { side: null, intensity: 0, gap: 0, day };
  const gap = (leader - Math.min(p, o)) / leader;
  const intensity = msRound(msClamp((gap - MATCH_SHAPE_DEAD_ZONE) / Math.max(0.01, tuning.fullGap - MATCH_SHAPE_DEAD_ZONE), 0, 1));
  return intensity > 0 ? { side: p < o ? 'player' : 'opponent', intensity, gap: msRound(gap, 3), day } : { side: null, intensity: 0, gap: msRound(gap, 3), day };
}
export interface MatchShapeComebackEffects { active: boolean; intensity: number; travelMult: number; loanMult: number; rerollEligible: boolean }
export function comebackEffectsFor(state: MatchShapeState | null, side: MatchShapeSide | null, tuning: MatchShapeTuning): MatchShapeComebackEffects {
  const cb = state?.comeback;
  if (!cb || !side || cb.side !== side || cb.intensity <= 0 || tuning.strength <= 0) return { active: false, intensity: 0, travelMult: 1, loanMult: 1, rerollEligible: false };
  const k = cb.intensity * tuning.strength;
  return {
    active: true, intensity: cb.intensity,
    travelMult: msRound(1 - Math.min(0.6, MATCH_SHAPE_TRAVEL_MAX_DISCOUNT * k)),
    loanMult: msRound(1 - Math.min(0.8, MATCH_SHAPE_LOAN_MAX_DISCOUNT * k)),
    rerollEligible: cb.intensity >= MATCH_SHAPE_REROLL_MIN_INTENSITY
  };
}
/** One free reroll of a failed challenge per turn while the boost is strong enough. */
export function canUseComebackReroll(state: MatchShapeState | null, actorId: string, turn: number, tuning: MatchShapeTuning): boolean {
  if (!state) return false;
  const side = state.actorSides[actorId] || null;
  return comebackEffectsFor(state, side, tuning).rerollEligible && state.rerollTurn[actorId] !== Math.floor(turn);
}

// ---- Final Stretch: national events and high-stakes challenges -------------------------------------------------------------
export interface FinaleSideFacts { regions: number; stretchWins: number; outbackStretchWins: number; finaleWins: number; debt: number; items: number; netWorth: number }
export interface FinaleEventContext { metric: string; unit: number; lengthFactor: number; player: FinaleSideFacts; opponent: FinaleSideFacts }
export interface FinaleEventDefinition { readonly id: string; readonly title: string; readonly icon: string; readonly blurb: string; readonly resolve: (c: FinaleEventContext) => MatchShapePair }
const mostOf = (c: FinaleEventContext, pick: (f: FinaleSideFacts) => number, units: number, fewest = false): MatchShapePair => {
  const a = pick(c.player); const b = pick(c.opponent);
  if (a === b) return { player: 0, opponent: 0 };
  const playerWins = fewest ? a < b : a > b;
  return playerWins ? { player: c.unit * units, opponent: 0 } : { player: 0, opponent: c.unit * units };
};
const eachSide = (c: FinaleEventContext, per: (f: FinaleSideFacts) => number, capUnits: number, sign = 1): MatchShapePair => ({
  player: sign * Math.min(capUnits * c.unit, per(c.player) * c.unit), opponent: sign * Math.min(capUnits * c.unit, per(c.opponent) * c.unit)
});
export const FINALE_EVENTS: readonly FinaleEventDefinition[] = [
  { id: 'federal_grants', title: 'Federal Infrastructure Grants', icon: '🏛️', blurb: 'The side controlling more regions on the final day gains 2 objective units.', resolve: c => mostOf(c, f => f.regions, 2) },
  { id: 'tourism_week', title: 'National Tourism Week', icon: '🎟️', blurb: 'Each side gains ½ a unit per challenge won during the Final Stretch (up to 3 units).', resolve: c => eachSide(c, f => f.stretchWins * 0.5, 3) },
  { id: 'credit_squeeze', title: 'Reserve Bank Credit Squeeze', icon: '📉', blurb: 'Each side loses ½ a unit per $500 of debt still owed on the final day (up to 2 units).', resolve: c => eachSide(c, f => Math.floor(f.debt / 500) * 0.5, 2, -1) },
  { id: 'export_surge', title: 'Commodity Export Surge', icon: '🚢', blurb: 'The side holding more items on the final day gains 1½ units.', resolve: c => mostOf(c, f => f.items, 1.5) },
  { id: 'outback_rally', title: 'Outback Rally', icon: '🏎️', blurb: 'The side with more Final Stretch wins in NT, WA and SA gains 1½ units.', resolve: c => mostOf(c, f => f.outbackStretchWins, 1.5) },
  { id: 'honours_list', title: 'Australia Day Honours', icon: '🎖️', blurb: 'The side with more high-stakes finale wins gains 2 units.', resolve: c => mostOf(c, f => f.finaleWins, 2) },
  { id: 'drought_relief', title: 'Drought Relief Package', icon: '🌾', blurb: 'The side controlling fewer regions on the final day gains 1½ units.', resolve: c => mostOf(c, f => f.regions, 1.5, true) },
  { id: 'markets_rally', title: 'ASX Rally', icon: '📊', blurb: 'Each side gains 1 unit per $10,000 of net worth (up to 2 units).', resolve: c => eachSide(c, f => Math.floor(f.netWorth / Math.max(1, 10000 * c.lengthFactor)), 2) }
];
export const FINALE_EVENT_BY_ID: Readonly<Record<string, FinaleEventDefinition>> = Object.fromEntries(FINALE_EVENTS.map(e => [e.id, e]));
export function drawFinaleEvent(seed: number): string {
  const registry = new GameplayRngRegistry((matchShapeHash(`matchshape:finale:${seed >>> 0}`) >>> 0) || 1);
  return FINALE_EVENTS[Math.floor(registry.draw('World') * FINALE_EVENTS.length) % FINALE_EVENTS.length].id;
}
export function resolveFinaleEvent(eventId: string | null, ctx: FinaleEventContext): MatchShapePair {
  const def = eventId ? FINALE_EVENT_BY_ID[eventId] : null;
  if (!def) return { player: 0, opponent: 0 };
  const r = def.resolve(ctx);
  return { player: roundForMetric(ctx.metric, r.player), opponent: roundForMetric(ctx.metric, r.opponent) };
}

/** One high-stakes challenge per region, offered once per actor while the Final Stretch runs. */
export const FINALE_CHALLENGES: Readonly<Record<string, LegacyChallengeShape>> = {
  NSW: { name: 'Final Stretch: Harbour Bridge Dawn Climb', difficulty: 4, reward: 3.5, type: 'finale' },
  VIC: { name: 'Final Stretch: Great Ocean Road Night Run', difficulty: 4, reward: 3.5, type: 'finale' },
  QLD: { name: 'Final Stretch: Outer Reef Free Dive', difficulty: 4, reward: 3.5, type: 'finale' },
  WA: { name: 'Final Stretch: Bibbulmun Track Sprint', difficulty: 4, reward: 3.5, type: 'finale' },
  SA: { name: 'Final Stretch: Flinders Ranges Summit Race', difficulty: 4, reward: 3.5, type: 'finale' },
  TAS: { name: 'Final Stretch: Overland Track in a Day', difficulty: 4, reward: 3.5, type: 'finale' },
  NT: { name: 'Final Stretch: Kakadu Wet-Season Crossing', difficulty: 4, reward: 3.5, type: 'finale' },
  ACT: { name: 'Final Stretch: Parliament House Grand Debate', difficulty: 4, reward: 3.5, type: 'finale' }
};
const FINALE_CHALLENGE_NAMES: ReadonlySet<string> = new Set(Object.values(FINALE_CHALLENGES).map(c => c.name));
export function isFinaleChallengeName(name: unknown): boolean { return typeof name === 'string' && FINALE_CHALLENGE_NAMES.has(name); }
// The challenges win metric scores a challenge by its difficulty; register the finale names (unique — no V9.5 name changes).
Object.values(FINALE_CHALLENGES).forEach(c => { ALL_CHALLENGE_DIFFICULTIES[c.name] = c.difficulty; });
export function finaleChallengeFor(state: MatchShapeState | null, region: string, actorId: string): LegacyChallengeShape | null {
  if (!state || !state.finale.started) return null;
  const c = FINALE_CHALLENGES[region];
  if (!c) return null;
  return (state.tally[actorId]?.finaleAttempted || []).includes(region) ? null : { ...c };
}

// ---- Observation, inference and scoring ----------------------------------------------------------------------------------
export function buildMatchObjectiveActorView(raw: unknown, side: MatchShapeSide, extras: { netWorth: number; debt: number; relics: number }): MatchObjectiveActorView {
  const a = msRecord(raw);
  return {
    id: String(a.id || ''), side, money: msNum(a.money), debt: Math.max(0, msNum(extras.debt)), netWorth: msNum(extras.netWorth), level: Math.max(1, Math.floor(msNum(a.level, 1))),
    visitedRegions: msStrings(a.visitedRegions, 32), inventory: msStrings(a.inventory, 200), equipmentCount: msStrings(a.equipment, 32).length,
    masteryCount: msStrings(a.masteryUnlocks, 32).length, consecutiveWins: Math.max(0, Math.floor(msNum(a.consecutiveWins))), relics: Math.max(0, Math.floor(msNum(extras.relics)))
  };
}
export function buildMatchObjectiveContext(state: MatchShapeState, actor: MatchObjectiveActorView, world: { controllerByRegion: Record<string, string | null>; investedBySideKey: Record<string, number> }): MatchObjectiveContext {
  const sideKey = state.sideKeys[actor.side];
  const s = state.finale.standingsAtStart;
  return {
    actor, sideKey, controllerByRegion: world.controllerByRegion, investedBySide: Math.max(0, msNum(world.investedBySideKey[sideKey])),
    tally: state.tally[actor.id] || createEmptyMatchShapeTally(), lengthFactor: matchShapeLengthFactor(state.totalDays),
    ledAtStretchStart: Boolean(s && (actor.side === 'player' ? s.player > s.opponent : s.opponent > s.player))
  };
}
/** Ranks pool objectives by how well the observed side's play fits them (0..1 probabilities, top 3). */
export function inferMatchObjectives(input: { contexts: readonly MatchObjectiveContext[]; beliefs?: Partial<Record<MatchObjectiveStyle, number>> | null; regionalInterest?: Record<string, number> | null; flags: MatchShapeFeatureFlags }): MatchShapeGuess[] {
  if (!input.contexts.length) return [];
  const interest = input.regionalInterest || {};
  const totalInterest = Object.values(interest).reduce((s, n) => s + Math.max(0, msNum(n)), 0);
  const scored = MATCH_SHAPE_OBJECTIVES.filter(o => !o.requires || o.requires(input.flags)).map(def => {
    const ratio = Math.max(...input.contexts.map(c => { const pr = evaluateMatchObjective(def.id, c); return pr.target > 0 ? Math.min(1, pr.current / pr.target) : 0; }));
    const style = msClamp(msNum(input.beliefs?.[def.style], 0.25), 0, 1);
    const regionFit = def.regions && totalInterest > 0 ? def.regions.reduce((s, r) => s + Math.max(0, msNum(interest[r])), 0) / totalInterest : 0;
    return { id: def.id, score: 0.05 + 0.6 * ratio + 0.25 * style + 0.15 * regionFit };
  });
  const sum = scored.reduce((s, x) => s + x.score, 0) || 1;
  return scored.map(x => ({ objectiveId: x.id, probability: msRound(x.score / sum, 3) }))
    .sort((a, b) => b.probability - a.probability || a.objectiveId.localeCompare(b.objectiveId)).slice(0, 3);
}
export function buildMatchShapeReport(input: {
  state: MatchShapeState; metric: string; unit: number; base: MatchShapePair; day: number;
  progressByActor: Record<string, Record<string, MatchObjectiveProgress>>; eventDelta: MatchShapePair | null; actorNames: Record<string, string>;
}): MatchShapeFinalReport {
  const lines: MatchShapeScoreLine[] = input.state.objectives.map(slot => {
    const def = MATCH_SHAPE_OBJECTIVE_BY_ID[slot.objectiveId];
    const pr = input.progressByActor[slot.actorId]?.[slot.objectiveId] || { current: 0, target: 1, done: false };
    return { side: slot.side, actorId: slot.actorId, source: 'objective' as const, refId: slot.objectiveId, title: def ? def.title : slot.objectiveId, achieved: pr.done, delta: pr.done ? input.unit : 0, detail: `${input.actorNames[slot.actorId] || slot.actorId}: ${pr.current}/${pr.target}` };
  });
  const ev = input.state.finale.eventId ? FINALE_EVENT_BY_ID[input.state.finale.eventId] : null;
  if (ev && input.eventDelta) {
    (['player', 'opponent'] as const).forEach(side => {
      const d = input.eventDelta ? input.eventDelta[side] : 0;
      lines.push({ side, actorId: null, source: 'finale_event', refId: ev.id, title: `${ev.icon} ${ev.title}`, achieved: d !== 0, delta: d, detail: d === 0 ? 'No effect on this side' : ev.blurb });
    });
  }
  const sum = (side: MatchShapeSide) => lines.filter(l => l.side === side).reduce((s, l) => s + l.delta, 0);
  const final = { player: input.base.player + sum('player'), opponent: input.base.opponent + sum('opponent') };
  const leaderOf = (p: MatchShapePair): MatchShapeSide | 'tie' => (p.player === p.opponent ? 'tie' : p.player > p.opponent ? 'player' : 'opponent');
  const ownIds = (side: MatchShapeSide) => input.state.objectives.filter(o => o.side === side).map(o => o.objectiveId);
  const rivalTop = input.state.beliefs.rivalOnPlayer[0]?.objectiveId || null;
  const playerTop = input.state.beliefs.playerOnRival[0]?.objectiveId || null;
  const baseLeader = leaderOf(input.base); const finalLeader = leaderOf(final);
  return {
    metric: input.metric, unit: input.unit, base: { ...input.base }, lines, final, baseLeader, finalLeader, flipped: baseLeader !== finalLeader,
    rivalRead: { guessedId: rivalTop, correct: Boolean(rivalTop && ownIds('player').includes(rivalTop)) },
    playerRead: { guessedId: playerTop, correct: Boolean(playerTop && ownIds('opponent').includes(playerTop)) },
    day: input.day
  };
}
/** The win-metric table with the report's moves applied to the primary metric only (tie-breakers untouched). */
export function applyMatchShapeToMetricValues<T extends Record<string, { player: number; ai: number }>>(values: T, metric: string, report: MatchShapeFinalReport | null): T {
  const cur = values[metric];
  if (!report || !cur) return values;
  const dp = report.final.player - report.base.player; const dop = report.final.opponent - report.base.opponent;
  return { ...values, [metric]: { player: cur.player + dp, ai: cur.ai + dop } };
}

// ---- AI pursuit and denial -----------------------------------------------------------------------------------------------------
const MATCH_SHAPE_REGION_WIN_SETS: Readonly<Record<string, readonly string[]>> = { tasmania_2: ['TAS'], outback_3: ['NT', 'WA', 'SA'], coastal_4: ['QLD', 'NSW', 'VIC'] };
const MATCH_SHAPE_TYPE_OBJECTIVES: Readonly<Record<string, string>> = { wildlife_5: 'wildlife', physical_5: 'physical', educational_5: 'educational', social_4: 'social', cultural_3: 'cultural' };
/** Extra travel score for the AI: its own objective regions, and (in the Final Stretch) regions it believes the rival must hold. */
export function matchShapeTravelBias(input: { region: string; own: readonly MatchShapeObjectiveSlot[]; ownSideKey: string; controllerByRegion: Record<string, string | null>; rivalGuesses: readonly MatchShapeGuess[]; rivalSideKey: string; inFinale: boolean; regionChallengeTypes: readonly string[]; ownTally: MatchShapeTally | null }): number {
  let bias = 0;
  input.own.forEach(slot => {
    const def = MATCH_SHAPE_OBJECTIVE_BY_ID[slot.objectiveId];
    if (!def) return;
    if (def.category === 'territory' && def.regions?.includes(input.region) && input.controllerByRegion[input.region] !== input.ownSideKey) bias += input.inFinale ? 100 : 60;
    const type = MATCH_SHAPE_TYPE_OBJECTIVES[def.id];
    if (type && input.regionChallengeTypes.includes(type)) bias += 25;
    const set = MATCH_SHAPE_REGION_WIN_SETS[def.id];
    if (set?.includes(input.region)) bias += 30;
    if (def.id === 'five_states' && !(input.ownTally?.byRegion[input.region])) bias += 30;
  });
  if (input.inFinale) {
    input.rivalGuesses.slice(0, 2).forEach(g => {
      const def = MATCH_SHAPE_OBJECTIVE_BY_ID[g.objectiveId];
      if (def?.category === 'territory' && def.regions?.includes(input.region) && input.controllerByRegion[input.region] === input.rivalSideKey && g.probability >= 0.05) bias += Math.round(Math.min(90, 400 * g.probability));
    });
  }
  return bias;
}
/** Extra challenge score for the AI: objective types, hard wins and the high-stakes finale challenges. */
export function matchShapeChallengeBias(input: { challenge: { type?: unknown; difficulty?: unknown; name?: unknown }; own: readonly MatchShapeObjectiveSlot[]; ownTally: MatchShapeTally | null; inFinale: boolean; trailing: boolean }): number {
  const type = String(input.challenge.type || '');
  const difficulty = msNum(input.challenge.difficulty, 1);
  const finale = isFinaleChallengeName(input.challenge.name);
  let bias = 0;
  input.own.forEach(slot => {
    const def = MATCH_SHAPE_OBJECTIVE_BY_ID[slot.objectiveId];
    if (!def) return;
    const tallyType = MATCH_SHAPE_TYPE_OBJECTIVES[def.id];
    if (tallyType && tallyType === type && !evaluateObjectiveSimple(def.id, input.ownTally)) bias += 40;
    if (def.id === 'hard_3' && difficulty >= 3) bias += 25;
    if (def.id === 'finale_win' && finale) bias += 40;
    if (def.id === 'stretch_3' && input.inFinale) bias += 20;
  });
  if (finale) bias += 30 + (input.trailing ? 30 : 0);
  return bias;
}
const evaluateObjectiveSimple = (id: string, tally: MatchShapeTally | null): boolean => {
  const def = MATCH_SHAPE_OBJECTIVE_BY_ID[id];
  if (!def || !tally) return false;
  const actor = buildMatchObjectiveActorView({}, 'player', { netWorth: 0, debt: 0, relics: 0 });
  return def.evaluate({ actor, sideKey: '', controllerByRegion: {}, investedBySide: 0, tally, lengthFactor: 1, ledAtStretchStart: false }).done;
};

// ---- HUD and game-over views ---------------------------------------------------------------------------------------------------
export interface MatchShapeHudObjective { id: string; title: string; icon: string; current: number; target: number; done: boolean; owner: string }
export interface MatchShapeHudView {
  objectives: MatchShapeHudObjective[];
  unitText: string;
  comeback: { mine: boolean; percent: number; travelPct: number; loanPct: number; rerollReady: boolean } | null;
  finale: { active: boolean; startDay: number; daysLeft: number; event: { title: string; icon: string; blurb: string } | null };
  myRead: Array<{ title: string; percent: number }>;
  rivalSuspects: { title: string; percent: number } | null;
  hiddenRivalCount: number;
}
export function buildMatchShapeHudView(input: {
  state: MatchShapeState; viewerSide: MatchShapeSide; metric: string; tuning: MatchShapeTuning; day: number; turn: number; viewerActorId: string;
  contextsByActor: Record<string, MatchObjectiveContext>; actorNames: Record<string, string>;
}): MatchShapeHudView {
  const st = input.state;
  const unit = matchObjectiveUnit(input.metric, st.totalDays, input.tuning.weight);
  const objectives = st.objectives.filter(o => o.side === input.viewerSide).map(slot => {
    const def = MATCH_SHAPE_OBJECTIVE_BY_ID[slot.objectiveId];
    const pr = evaluateMatchObjective(slot.objectiveId, input.contextsByActor[slot.actorId]);
    return { id: slot.objectiveId, title: def ? def.title : slot.objectiveId, icon: def ? def.icon : '🎯', current: pr.current, target: pr.target, done: pr.done, owner: input.actorNames[slot.actorId] || slot.actorId };
  });
  const cbSide = st.comeback.side;
  const eff = cbSide ? comebackEffectsFor(st, cbSide, input.tuning) : null;
  const ev = st.finale.eventId ? FINALE_EVENT_BY_ID[st.finale.eventId] : null;
  const myGuesses = input.viewerSide === 'player' ? st.beliefs.playerOnRival : st.beliefs.rivalOnPlayer;
  const theirGuesses = input.viewerSide === 'player' ? st.beliefs.rivalOnPlayer : st.beliefs.playerOnRival;
  const title = (id: string) => MATCH_SHAPE_OBJECTIVE_BY_ID[id]?.title || id;
  return {
    objectives,
    unitText: `Each completed objective adds ${formatMatchShapeDelta(input.metric, unit)}${input.metric === 'regions' ? (unit === 1 ? ' region' : ' regions') : ''} to your final score`,
    comeback: eff && eff.active ? { mine: cbSide === input.viewerSide, percent: Math.round(eff.intensity * 100), travelPct: Math.round((1 - eff.travelMult) * 100), loanPct: Math.round((1 - eff.loanMult) * 100), rerollReady: eff.rerollEligible && st.rerollTurn[input.viewerActorId] !== Math.floor(input.turn) } : null,
    finale: { active: st.finale.started, startDay: st.finale.startDay, daysLeft: Math.max(0, st.totalDays - input.day), event: ev ? { title: ev.title, icon: ev.icon, blurb: ev.blurb } : null },
    myRead: myGuesses.slice(0, 2).map(g => ({ title: title(g.objectiveId), percent: Math.round(g.probability * 100) })),
    rivalSuspects: theirGuesses[0] ? { title: title(theirGuesses[0].objectiveId), percent: Math.round(theirGuesses[0].probability * 100) } : null,
    hiddenRivalCount: st.objectives.filter(o => o.side !== input.viewerSide).length
  };
}

export const MatchShapeHud = React.memo(function MatchShapeHud({ view, theme }: { view: MatchShapeHudView; theme: { card: string; border: string; shadow: string } }) {
  return (
    <section aria-labelledby="match-shape-h" className={`${theme.card} ${theme.border} border rounded-xl px-3 py-2 ${theme.shadow} text-xs space-y-1.5`} data-testid="match-shape-hud">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="match-shape-h" className="font-bold text-sm">🎯 Secret objectives</h2>
        <span className="opacity-70">{view.unitText}</span>
        {view.comeback && (
          <span className={`px-2 py-0.5 rounded-full ${view.comeback.mine ? 'bg-emerald-600/30 text-emerald-200' : 'bg-rose-600/25 text-rose-200'}`} data-testid="match-shape-underdog" title="Underdog boost: scales with the gap on the win metric and fades as it closes.">
            🐾 {view.comeback.mine ? 'Underdog boost' : 'Rival underdog boost'} {view.comeback.percent}% · travel −{view.comeback.travelPct}% · loan interest −{view.comeback.loanPct}%{view.comeback.mine ? ` · reroll ${view.comeback.rerollReady ? 'ready' : 'used / locked'}` : ''}
          </span>
        )}
        {view.finale.active
          ? <span className="px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-100 font-semibold" data-testid="match-shape-finale">{finalStretchChipText(view.finale.daysLeft)}</span>
          : <span className="opacity-70" data-testid="match-shape-finale-upcoming">🏁 Final Stretch from day {view.finale.startDay}</span>}
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1" data-testid="match-shape-objectives">
        {view.objectives.map(o => (
          <li key={`${o.owner}-${o.id}`} className={`flex items-center gap-2 rounded px-2 py-1 ${o.done ? 'bg-emerald-600/20' : 'bg-black/20'}`}>
            <span aria-hidden="true">{o.icon}</span>
            <span className="flex-1">{o.title}{view.objectives.some(x => x.owner !== o.owner) ? <span className="opacity-60"> · {o.owner}</span> : null}</span>
            <span className="font-mono" aria-label={`${o.current} of ${o.target}${o.done ? ', complete' : ''}`}>{o.done ? '✓' : `${o.current}/${o.target}`}</span>
          </li>
        ))}
      </ul>
      {view.finale.event && <div data-testid="match-shape-event"><span className="font-semibold">{view.finale.event.icon} {view.finale.event.title}:</span> {view.finale.event.blurb}</div>}
      <div className="flex flex-wrap gap-x-4 gap-y-0.5 opacity-85">
        <span data-testid="match-shape-read">🔎 Your read on the rival's {view.hiddenRivalCount} hidden objective{view.hiddenRivalCount === 1 ? '' : 's'}: {view.myRead.length ? view.myRead.map(r => `${r.title} (${r.percent}%)`).join(' · ') : 'not enough to go on yet'}</span>
        {view.rivalSuspects && <span data-testid="match-shape-suspects">🕵️ The rival suspects you're after: {view.rivalSuspects.title} ({view.rivalSuspects.percent}%)</span>}
      </div>
    </section>
  );
});

export const MatchShapeSummaryCard = React.memo(function MatchShapeSummaryCard({ report, playerName, rivalName, theme }: { report: MatchShapeFinalReport; playerName: string; rivalName: string; theme: { border: string } }) {
  const name = (side: MatchShapeSide) => (side === 'player' ? playerName : rivalName);
  const fmt = (v: number) => formatMatchShapeValue(report.metric, v);
  const leader = (l: MatchShapeSide | 'tie') => (l === 'tie' ? 'level' : `${name(l)} ahead`);
  const read = (r: MatchShapeRead, who: string) => (r.guessedId ? `${who} guessed “${MATCH_SHAPE_OBJECTIVE_BY_ID[r.guessedId]?.title || r.guessedId}” — ${r.correct ? 'correct' : 'wrong'}` : `${who} never got a read`);
  return (
    <div className={`${theme.border} border rounded-lg p-3 text-left text-xs space-y-2`} data-testid="match-shape-summary">
      <div className="font-semibold text-sm">🎯 How the match shape moved the result</div>
      <div className="flex justify-between"><span>Before objectives and the finale</span><span className="font-mono">{fmt(report.base.player)} vs {fmt(report.base.opponent)} ({leader(report.baseLeader)})</span></div>
      <ul className="space-y-1">
        {report.lines.map((l, i) => (
          <li key={`${l.refId}-${l.side}-${i}`} className="flex justify-between gap-2">
            <span>{l.source === 'objective' ? (l.achieved ? '✅' : '❌') : '📣'} <span className="opacity-70">{name(l.side)}:</span> {l.title} <span className="opacity-60">({l.detail})</span></span>
            <span className={`font-mono ${l.delta > 0 ? 'text-emerald-400' : l.delta < 0 ? 'text-rose-400' : 'opacity-60'}`}>{l.delta === 0 ? '±0' : formatMatchShapeDelta(report.metric, l.delta)}</span>
          </li>
        ))}
      </ul>
      <div className="flex justify-between font-semibold"><span>Final score</span><span className="font-mono">{fmt(report.final.player)} vs {fmt(report.final.opponent)} ({leader(report.finalLeader)})</span></div>
      {report.flipped && <div className="font-semibold text-amber-300" data-testid="match-shape-flipped">The objectives and the Final Stretch changed the outcome.</div>}
      <div className="opacity-80">{read(report.rivalRead, rivalName)} · {read(report.playerRead, 'Your read')}</div>
    </div>
  );
});

/** Game over before the final day (bankruptcy, mercy rule): reveal both hands, scored or not. */
export const MatchShapeRevealCard = React.memo(function MatchShapeRevealCard({ state, playerName, rivalName, theme }: { state: MatchShapeState; playerName: string; rivalName: string; theme: { border: string } }) {
  const sides: MatchShapeSide[] = ['player', 'opponent'];
  return (
    <div className={`${theme.border} border rounded-lg p-3 text-left text-xs space-y-1`} data-testid="match-shape-reveal">
      <div className="font-semibold text-sm">🎯 Secret objectives (not scored)</div>
      <div className="opacity-75">The match ended before the final day, so objectives and the Final Stretch did not change the result.</div>
      {sides.map(side => (
        <div key={side}><span className="font-semibold">{side === 'player' ? playerName : rivalName}:</span> {state.objectives.filter(o => o.side === side).map(o => MATCH_SHAPE_OBJECTIVE_BY_ID[o.objectiveId]?.title || o.objectiveId).join(' · ') || '—'}</div>
      ))}
    </div>
  );
});

// ---- Self-tests (mt01–mt42) ------------------------------------------------------------------------------------------------------

