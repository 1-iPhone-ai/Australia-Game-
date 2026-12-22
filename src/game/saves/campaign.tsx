// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { VERSION_CONSTANTS } from '../data/regions-challenges-goods';
import { type WinMetric } from '../data/types';
import { type AiPersonalityV63, GameplayRngRegistry } from '../core/helpers';
import { type SaveGameData } from './save-load-replay';
import { V108_REGIONS } from '../world/economic-geography';
import { matchShapeHash } from '../rules/match-shape';
import { type FirstRunStorage } from '../screens/first-run';
// </imports>
// ============================================================================
// SECTION 20AP: V9.8 CAMPAIGN STATE & PERSISTENCE
// ----------------------------------------------------------------------------
// CP-1 of "The Long Rivalry": an eight-chapter campaign in which one rival carries its memory across every chapter.
// This section is the campaign's spine — the CampaignState type, its pure state machine, the seeded rival profile,
// persistence (the CampaignSaveBundle, the save-path sanitizer, the local "Continue Campaign" slot) and the main-menu
// entries. Memory carry (CP-2), chapter authoring (CP-3), echoes and endings (CP-4) and the campaign screens (CP-5)
// build on it.
//
// One chapter, as pure (state, input) => state transitions. An illegal input returns the very same state object and
// campaignTransitionError(state, event) says why:
//   briefing --beginChapter--> playing --completeChapter(matchSummary)--> debrief
//   debrief  --applyBranchChoice(choice)--> branching                        (only when the chapter offered a branch)
//   debrief (no branch offered) | branching --advanceChapter--> briefing of the next chapter       (chapters 1-7)
//   debrief (no branch offered) | branching --finishCampaign({ endingId })--> complete            (chapter 8)
//
// Determinism: every campaign-level draw uses the 'Campaign' stream of a private GameplayRngRegistry seeded from the
// campaign seed (new-campaign seeds come from the world seed and a per-browser serial the same way), so a seed always
// reproduces the same rival. The global registry's Campaign stream is never drawn by the campaign, and an untouched
// Campaign stream is left out of registry exports — saves, replay files and branch nodes stay what V9.7 wrote.
// Gating: rivalryCampaignEnabled (default OFF). Off: startCampaign returns null, the menu has no campaign entries, saves
// carry no `campaign`, a loaded campaign bundle reads as a plain match and the match-end hook does nothing. (The brief
// names the flag campaignModeEnabled, but that key already exists: it switches on the V7 narrative campaign and is
// aliased to campaignEngineEnabled. Reusing it would turn both campaigns on together, so the V9.8 flag has its own key.)
// Persistence: a save becomes a CampaignSaveBundle (the match bundle plus `campaign`). There is no SAVE_MIGRATIONS
// ladder yet, so `campaign` joins the existing load path (validateSaveDataCore) with missing = default semantics:
// sanitizeCampaignState fills missing fields, re-derives the rival from the seed and repairs incoherent progress.
// Naming: the V7 narrative campaign's interface was renamed CampaignState → NarrativeCampaignState (type-only) so the
// V9.8 types can carry the names in the brief; its save key stays `campaignState`, the new one is `campaign`.
// Suite v98c1 (runV98CampaignStateSelfTests).
// ============================================================================

export const CAMPAIGN_CHAPTER_COUNT = 8;
export const CAMPAIGN_LAST_CHAPTER_INDEX = CAMPAIGN_CHAPTER_COUNT - 1;
export const CAMPAIGN_TITLE = 'The Long Rivalry';

export type CampaignChapterStatus = 'briefing' | 'playing' | 'debrief' | 'branching' | 'complete';
export const CAMPAIGN_CHAPTER_STATUSES: readonly CampaignChapterStatus[] = ['briefing', 'playing', 'debrief', 'branching', 'complete'];

export type CampaignChapterOutcome = 'won' | 'lost';

/** What a chapter offered at its end: nothing, or one branch choice with 2–3 options. */
export type CampaignBranchOffer =
  | { kind: 'none' }
  | { kind: 'offer'; choiceId: string; optionIds: string[] };

/** One finished chapter, exactly as its match summary reported it. */
export interface CampaignChapterResult {
  chapterIndex: number;
  outcome: CampaignChapterOutcome;
  scoreMetric: WinMetric;
  playerScore: number;
  rivalScore: number;
  daysPlayed: number;
  finalRegion: string;
  branch: CampaignBranchOffer;
}
/** The input to completeChapter (recorded verbatim as the chapter's result). */
export type CampaignMatchSummary = CampaignChapterResult;

/** One branch choice in the ledger. */
export interface CampaignChoice {
  chapterIndex: number;
  choiceId: string;
  optionId: string;
}

export type CampaignRivalPersonality = Exclude<AiPersonalityV63, 'support_teammate'>;
/** The existing V6.3 AI personality set, minus the teammate-only one. */
export const CAMPAIGN_RIVAL_PERSONALITIES: readonly CampaignRivalPersonality[] = ['balanced', 'aggressive', 'saver', 'investor', 'resource_trader', 'challenge_hunter', 'saboteur'];
export const CAMPAIGN_RIVAL_NAMES: readonly string[] = [
  'Riley Kincaid', 'Mara Quinlan', 'Jack Tallis', 'Sadie Wren', 'Cooper Ashby', 'Tess Mabury',
  'Lachlan Reid', 'Bronte Hale', 'Darcy Fenn', 'Kirra Doyle', 'Hamish Varro', 'Indi Calloway'
];
export const CAMPAIGN_RIVAL_STAT_MIN = 2;
export const CAMPAIGN_RIVAL_STAT_MAX = 5;
export const CAMPAIGN_ARC_MIN = -100;
export const CAMPAIGN_ARC_MAX = 100;

export interface CampaignRivalStats { strength: number; charisma: number; luck: number; intelligence: number }
/** The rival who plays every chapter. arc runs from −100 (nemesis) to +100 (ally); it starts at 0 (CP-2 moves it). */
export interface CampaignRivalProfile {
  name: string;
  personality: CampaignRivalPersonality;
  stats: CampaignRivalStats;
  voiceSeed: number;
  arc: number;
}

/** A remembered event the rival carries into later chapters (written by CP-2). */
export interface CampaignRememberedEvent { id: string; chapterIndex: number; region: string; turn: number; kind: string; weight: number }
export type CampaignRivalMemoryCarry =
  | { kind: 'none' }
  | { kind: 'carried'; fromChapterIndex: number; trust: number; respect: number; rivalry: number; grievance: number; gratitude: number; events: CampaignRememberedEvent[] };

/** What carries from one chapter into the next (CP-2 fills rivalMemory; CP-4 sets the carry rules). */
export interface CampaignCarryOver {
  money: number;
  items: string[];
  regionalReputation: Record<string, number>;
  completedChainSteps: string[];
  mastery: string[];
  rivalMemory: CampaignRivalMemoryCarry;
}

export interface CampaignState {
  campaignId: string;
  seed: number;
  createdAtGameVersion: string;
  chapterIndex: number;
  chapterStatus: CampaignChapterStatus;
  chapterResults: CampaignChapterResult[];
  choiceLedger: CampaignChoice[];
  rivalProfile: CampaignRivalProfile;
  carryOver: CampaignCarryOver;
  endingId: string | null;
}

export interface CampaignFinishInput { endingId: string }

export type CampaignEvent =
  | { type: 'beginChapter' }
  | { type: 'completeChapter'; summary: CampaignMatchSummary }
  | { type: 'applyBranchChoice'; choice: CampaignChoice }
  | { type: 'advanceChapter' }
  | { type: 'finishCampaign'; input: CampaignFinishInput };
export type CampaignEventType = CampaignEvent['type'];

export type CampaignTransitionError =
  | { code: 'wrong_status'; event: CampaignEventType; status: CampaignChapterStatus; allowed: CampaignChapterStatus[] }
  | { code: 'wrong_chapter'; expected: number; received: number }
  | { code: 'invalid_summary'; field: string }
  | { code: 'no_branch_offered' }
  | { code: 'branch_already_chosen' }
  | { code: 'unknown_choice'; choiceId: string }
  | { code: 'unknown_option'; optionId: string }
  | { code: 'branch_choice_pending'; choiceId: string }
  | { code: 'last_chapter' }
  | { code: 'not_last_chapter'; chapterIndex: number }
  | { code: 'invalid_ending' };

// ---- Seeds and the rival ------------------------------------------------------------------------------------------
export function normalizeCampaignSeed(seed: number): number {
  const n = Number.isFinite(seed) ? Math.floor(Math.abs(seed)) % 4294967296 : 0;
  return (n >>> 0) || 1;
}
export function campaignIdForSeed(seed: number): string {
  return `cmp-${normalizeCampaignSeed(seed).toString(36)}`;
}
/** A private draw function on the 'Campaign' stream — never touches the live game's RNG. */
export function campaignDrawFor(seed: number, purpose: string): () => number {
  const registry = new GameplayRngRegistry(matchShapeHash(`campaign:${purpose}:${normalizeCampaignSeed(seed)}`) || 1);
  return () => registry.draw('Campaign');
}
function campaignPick<T>(list: readonly T[], r: number): T {
  return list[Math.min(list.length - 1, Math.floor(r * list.length))];
}
/** The seed for this browser's n-th new campaign under a world seed: different every time, reproducible. */
export function campaignSeedForSerial(worldSeed: number, serial: number): number {
  return Math.floor(campaignDrawFor(normalizeCampaignSeed(worldSeed), `new:${Math.max(1, Math.floor(serial))}`)() * 2147483646) + 1;
}
export function createCampaignRivalProfile(seed: number): CampaignRivalProfile {
  const draw = campaignDrawFor(seed, 'rival');
  const name = campaignPick(CAMPAIGN_RIVAL_NAMES, draw());
  const personality = campaignPick(CAMPAIGN_RIVAL_PERSONALITIES, draw());
  const stat = () => CAMPAIGN_RIVAL_STAT_MIN + Math.floor(draw() * (CAMPAIGN_RIVAL_STAT_MAX - CAMPAIGN_RIVAL_STAT_MIN + 1));
  const stats: CampaignRivalStats = { strength: stat(), charisma: stat(), luck: stat(), intelligence: stat() };
  const voiceSeed = (Math.floor(draw() * 4294967295) >>> 0) || 1;
  return { name, personality, stats, voiceSeed, arc: 0 };
}
export function createDefaultCampaignCarryOver(): CampaignCarryOver {
  return { money: 0, items: [], regionalReputation: {}, completedChainSteps: [], mastery: [], rivalMemory: { kind: 'none' } };
}

/** Starts a campaign at chapter 1's briefing. Off (rivalryCampaignEnabled not true) → null: no campaign state exists. */
export function startCampaign(seed: number, settings: { rivalryCampaignEnabled?: boolean }): CampaignState | null {
  if (settings.rivalryCampaignEnabled !== true) return null;
  const s = normalizeCampaignSeed(seed);
  return {
    campaignId: campaignIdForSeed(s),
    seed: s,
    createdAtGameVersion: VERSION_CONSTANTS.GAME_VERSION,
    chapterIndex: 0,
    chapterStatus: 'briefing',
    chapterResults: [],
    choiceLedger: [],
    rivalProfile: createCampaignRivalProfile(s),
    carryOver: createDefaultCampaignCarryOver(),
    endingId: null
  };
}

// ---- The state machine --------------------------------------------------------------------------------------------
function campaignCurrentResult(state: CampaignState): CampaignChapterResult | null {
  return state.chapterResults.find(r => r.chapterIndex === state.chapterIndex) || null;
}
function campaignChoiceFor(state: CampaignState, chapterIndex: number): CampaignChoice | null {
  return state.choiceLedger.find(c => c.chapterIndex === chapterIndex) || null;
}
/** The current chapter's branch offer while it is still unanswered; { kind: 'none' } otherwise. */
export function campaignPendingOffer(state: CampaignState): CampaignBranchOffer {
  const result = campaignCurrentResult(state);
  if (state.chapterStatus !== 'debrief' || !result || result.branch.kind === 'none') return { kind: 'none' };
  return campaignChoiceFor(state, state.chapterIndex) ? { kind: 'none' } : result.branch;
}
function isWinMetricValue(v: unknown): v is WinMetric {
  return v === 'money' || v === 'netWorth' || v === 'regions' || v === 'challenges';
}
export function campaignNonEmpty(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}
function campaignBranchOfferProblem(offer: CampaignBranchOffer): string | null {
  switch (offer.kind) {
    case 'none': return null;
    case 'offer': {
      if (!campaignNonEmpty(offer.choiceId)) return 'branch.choiceId';
      if (!Array.isArray(offer.optionIds) || offer.optionIds.length < 2 || offer.optionIds.length > 3) return 'branch.optionIds';
      if (!offer.optionIds.every(campaignNonEmpty) || new Set(offer.optionIds).size !== offer.optionIds.length) return 'branch.optionIds';
      return null;
    }
    default: return assertNeverCampaign(offer);
  }
}
/** The first problem with a match summary, or null when it is complete and well-formed. */
export function campaignSummaryProblem(summary: CampaignMatchSummary): string | null {
  if (!summary || typeof summary !== 'object') return 'summary';
  if (!Number.isInteger(summary.chapterIndex) || summary.chapterIndex < 0 || summary.chapterIndex > CAMPAIGN_LAST_CHAPTER_INDEX) return 'chapterIndex';
  if (summary.outcome !== 'won' && summary.outcome !== 'lost') return 'outcome';
  if (!isWinMetricValue(summary.scoreMetric)) return 'scoreMetric';
  if (!Number.isFinite(summary.playerScore)) return 'playerScore';
  if (!Number.isFinite(summary.rivalScore)) return 'rivalScore';
  if (!Number.isInteger(summary.daysPlayed) || summary.daysPlayed < 0) return 'daysPlayed';
  if (!campaignNonEmpty(summary.finalRegion)) return 'finalRegion';
  if (!summary.branch || typeof summary.branch !== 'object') return 'branch';
  return campaignBranchOfferProblem(summary.branch);
}
export function assertNeverCampaign(x: never): never {
  throw new Error(`Unhandled campaign variant: ${JSON.stringify(x)}`);
}
function wrongStatus(event: CampaignEventType, status: CampaignChapterStatus, allowed: CampaignChapterStatus[]): CampaignTransitionError {
  return { code: 'wrong_status', event, status, allowed };
}

/** Why an event is illegal in this state, or null when the transition is allowed. Total over every state × event. */
export function campaignTransitionError(state: CampaignState, event: CampaignEvent): CampaignTransitionError | null {
  switch (event.type) {
    case 'beginChapter':
      return state.chapterStatus === 'briefing' ? null : wrongStatus(event.type, state.chapterStatus, ['briefing']);
    case 'completeChapter': {
      if (state.chapterStatus !== 'playing') return wrongStatus(event.type, state.chapterStatus, ['playing']);
      const problem = campaignSummaryProblem(event.summary);
      if (problem) return { code: 'invalid_summary', field: problem };
      if (event.summary.chapterIndex !== state.chapterIndex) return { code: 'wrong_chapter', expected: state.chapterIndex, received: event.summary.chapterIndex };
      return null;
    }
    case 'applyBranchChoice': {
      if (state.chapterStatus === 'branching') return { code: 'branch_already_chosen' };
      if (state.chapterStatus !== 'debrief') return wrongStatus(event.type, state.chapterStatus, ['debrief']);
      const c = event.choice;
      if (!c || typeof c !== 'object' || !Number.isInteger(c.chapterIndex)) return { code: 'wrong_chapter', expected: state.chapterIndex, received: -1 };
      if (c.chapterIndex !== state.chapterIndex) return { code: 'wrong_chapter', expected: state.chapterIndex, received: c.chapterIndex };
      const result = campaignCurrentResult(state);
      if (!result || result.branch.kind === 'none') return { code: 'no_branch_offered' };
      if (campaignChoiceFor(state, state.chapterIndex)) return { code: 'branch_already_chosen' };
      if (c.choiceId !== result.branch.choiceId) return { code: 'unknown_choice', choiceId: String(c.choiceId) };
      if (!result.branch.optionIds.includes(c.optionId)) return { code: 'unknown_option', optionId: String(c.optionId) };
      return null;
    }
    case 'advanceChapter': {
      if (state.chapterStatus !== 'debrief' && state.chapterStatus !== 'branching') return wrongStatus(event.type, state.chapterStatus, ['debrief', 'branching']);
      const pending = campaignPendingOffer(state);
      if (pending.kind === 'offer') return { code: 'branch_choice_pending', choiceId: pending.choiceId };
      if (state.chapterIndex >= CAMPAIGN_LAST_CHAPTER_INDEX) return { code: 'last_chapter' };
      return null;
    }
    case 'finishCampaign': {
      if (state.chapterStatus !== 'debrief' && state.chapterStatus !== 'branching') return wrongStatus(event.type, state.chapterStatus, ['debrief', 'branching']);
      const pending = campaignPendingOffer(state);
      if (pending.kind === 'offer') return { code: 'branch_choice_pending', choiceId: pending.choiceId };
      if (state.chapterIndex !== CAMPAIGN_LAST_CHAPTER_INDEX) return { code: 'not_last_chapter', chapterIndex: state.chapterIndex };
      if (!event.input || !campaignNonEmpty(event.input.endingId)) return { code: 'invalid_ending' };
      return null;
    }
    default:
      return assertNeverCampaign(event);
  }
}
function cloneCampaignBranch(b: CampaignBranchOffer): CampaignBranchOffer {
  return b.kind === 'offer' ? { kind: 'offer', choiceId: b.choiceId, optionIds: [...b.optionIds] } : { kind: 'none' };
}
/** The one reducer behind every transition: an illegal event returns `state` itself (same object). */
export function reduceCampaign(state: CampaignState, event: CampaignEvent): CampaignState {
  if (campaignTransitionError(state, event)) return state;
  switch (event.type) {
    case 'beginChapter':
      return { ...state, chapterStatus: 'playing' };
    case 'completeChapter': {
      const s = event.summary;
      const result: CampaignChapterResult = { chapterIndex: s.chapterIndex, outcome: s.outcome, scoreMetric: s.scoreMetric, playerScore: s.playerScore, rivalScore: s.rivalScore, daysPlayed: s.daysPlayed, finalRegion: s.finalRegion, branch: cloneCampaignBranch(s.branch) };
      return { ...state, chapterStatus: 'debrief', chapterResults: [...state.chapterResults, result] };
    }
    case 'applyBranchChoice':
      return { ...state, chapterStatus: 'branching', choiceLedger: [...state.choiceLedger, { chapterIndex: event.choice.chapterIndex, choiceId: event.choice.choiceId, optionId: event.choice.optionId }] };
    case 'advanceChapter':
      return { ...state, chapterIndex: state.chapterIndex + 1, chapterStatus: 'briefing' };
    case 'finishCampaign':
      return { ...state, chapterStatus: 'complete', endingId: event.input.endingId };
    default:
      return assertNeverCampaign(event);
  }
}
export function beginChapter(state: CampaignState): CampaignState { return reduceCampaign(state, { type: 'beginChapter' }); }
export function completeChapter(state: CampaignState, matchSummary: CampaignMatchSummary): CampaignState { return reduceCampaign(state, { type: 'completeChapter', summary: matchSummary }); }
export function applyBranchChoice(state: CampaignState, choice: CampaignChoice): CampaignState { return reduceCampaign(state, { type: 'applyBranchChoice', choice }); }
export function advanceChapter(state: CampaignState): CampaignState { return reduceCampaign(state, { type: 'advanceChapter' }); }
export function finishCampaign(state: CampaignState, input: CampaignFinishInput): CampaignState { return reduceCampaign(state, { type: 'finishCampaign', input }); }

/** CP-1's ending: the standing band over the chapters played. CP-4 replaces it with the five authored endings. */
export type CampaignProvisionalEndingId = 'provisional_ahead' | 'provisional_level' | 'provisional_behind';
export function provisionalCampaignEndingId(state: CampaignState): CampaignProvisionalEndingId {
  const won = state.chapterResults.filter(r => r.outcome === 'won').length;
  const lost = state.chapterResults.length - won;
  return won > lost ? 'provisional_ahead' : won === lost ? 'provisional_level' : 'provisional_behind';
}

// ---- Persistence: sanitizer (missing = default), save bundle, local slot ------------------------------------------
function campaignRec(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : null;
}
function campaignStrings(v: unknown, max: number): string[] {
  return Array.isArray(v) ? v.filter(campaignNonEmpty).slice(0, max) : [];
}
function campaignClamp(v: unknown, lo: number, hi: number, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fallback;
}
function sanitizeCampaignBranch(raw: unknown): CampaignBranchOffer {
  const r = campaignRec(raw);
  if (!r || r.kind !== 'offer') return { kind: 'none' };
  const offer: CampaignBranchOffer = { kind: 'offer', choiceId: campaignNonEmpty(r.choiceId) ? r.choiceId : '', optionIds: campaignStrings(r.optionIds, 3) };
  return campaignBranchOfferProblem(offer) ? { kind: 'none' } : offer;
}
function sanitizeCampaignResult(raw: unknown): CampaignChapterResult | null {
  const r = campaignRec(raw);
  if (!r) return null;
  const result: CampaignChapterResult = {
    chapterIndex: typeof r.chapterIndex === 'number' ? r.chapterIndex : -1,
    outcome: r.outcome === 'won' ? 'won' : r.outcome === 'lost' ? 'lost' : 'lost',
    scoreMetric: isWinMetricValue(r.scoreMetric) ? r.scoreMetric : 'money',
    playerScore: campaignClamp(r.playerScore, -1e12, 1e12, 0),
    rivalScore: campaignClamp(r.rivalScore, -1e12, 1e12, 0),
    daysPlayed: Math.round(campaignClamp(r.daysPlayed, 0, 10000, 0)),
    finalRegion: campaignNonEmpty(r.finalRegion) ? r.finalRegion : 'NSW',
    branch: sanitizeCampaignBranch(r.branch)
  };
  if (r.outcome !== 'won' && r.outcome !== 'lost') return null;
  return campaignSummaryProblem(result) ? null : result;
}
function sanitizeCampaignChoice(raw: unknown): CampaignChoice | null {
  const r = campaignRec(raw);
  if (!r || !Number.isInteger(r.chapterIndex) || !campaignNonEmpty(r.choiceId) || !campaignNonEmpty(r.optionId)) return null;
  return { chapterIndex: Number(r.chapterIndex), choiceId: r.choiceId, optionId: r.optionId };
}
function sanitizeCampaignRivalProfile(raw: unknown, seed: number): CampaignRivalProfile {
  const fallback = createCampaignRivalProfile(seed);
  const r = campaignRec(raw);
  if (!r) return fallback;
  const st = campaignRec(r.stats);
  const stat = (v: unknown, d: number) => Math.round(campaignClamp(v, CAMPAIGN_RIVAL_STAT_MIN, CAMPAIGN_RIVAL_STAT_MAX, d));
  const personality = CAMPAIGN_RIVAL_PERSONALITIES.find(p => p === r.personality) || fallback.personality;
  return {
    name: campaignNonEmpty(r.name) ? r.name : fallback.name,
    personality,
    stats: {
      strength: stat(st?.strength, fallback.stats.strength), charisma: stat(st?.charisma, fallback.stats.charisma),
      luck: stat(st?.luck, fallback.stats.luck), intelligence: stat(st?.intelligence, fallback.stats.intelligence)
    },
    voiceSeed: typeof r.voiceSeed === 'number' && Number.isFinite(r.voiceSeed) && r.voiceSeed > 0 ? (Math.floor(r.voiceSeed) >>> 0) || fallback.voiceSeed : fallback.voiceSeed,
    arc: Math.round(campaignClamp(r.arc, CAMPAIGN_ARC_MIN, CAMPAIGN_ARC_MAX, 0))
  };
}
function sanitizeCampaignRememberedEvent(raw: unknown): CampaignRememberedEvent | null {
  const r = campaignRec(raw);
  if (!r || !campaignNonEmpty(r.id) || !campaignNonEmpty(r.region) || !campaignNonEmpty(r.kind)) return null;
  return {
    id: r.id, region: r.region, kind: r.kind,
    chapterIndex: Math.round(campaignClamp(r.chapterIndex, 0, CAMPAIGN_LAST_CHAPTER_INDEX, 0)),
    turn: Math.round(campaignClamp(r.turn, 0, 100000, 0)),
    weight: campaignClamp(r.weight, 0, 100, 0)
  };
}
function sanitizeCampaignRivalMemory(raw: unknown): CampaignRivalMemoryCarry {
  const r = campaignRec(raw);
  if (!r || r.kind !== 'carried') return { kind: 'none' };
  const axis = (v: unknown) => campaignClamp(v, -100, 100, 0);
  const events = Array.isArray(r.events) ? r.events.map(sanitizeCampaignRememberedEvent).filter((e): e is CampaignRememberedEvent => e !== null).slice(0, 50) : [];
  return {
    kind: 'carried',
    fromChapterIndex: Math.round(campaignClamp(r.fromChapterIndex, 0, CAMPAIGN_LAST_CHAPTER_INDEX, 0)),
    trust: axis(r.trust), respect: axis(r.respect), rivalry: axis(r.rivalry), grievance: axis(r.grievance), gratitude: axis(r.gratitude),
    events
  };
}
function sanitizeCampaignCarryOver(raw: unknown): CampaignCarryOver {
  const r = campaignRec(raw);
  if (!r) return createDefaultCampaignCarryOver();
  const rep: Record<string, number> = {};
  const repRaw = campaignRec(r.regionalReputation);
  if (repRaw) (V108_REGIONS as readonly string[]).forEach(region => { const v = repRaw[region]; if (typeof v === 'number' && Number.isFinite(v)) rep[region] = Math.max(0, Math.min(100, v)); });
  return {
    money: Math.max(0, campaignClamp(r.money, 0, 1e12, 0)),
    items: campaignStrings(r.items, 200),
    regionalReputation: rep,
    completedChainSteps: campaignStrings(r.completedChainSteps, 200),
    mastery: campaignStrings(r.mastery, 100),
    rivalMemory: sanitizeCampaignRivalMemory(r.rivalMemory)
  };
}
/** Pulls chapterIndex / status / ledger / ending back into agreement with the recorded results (deterministic). */
function normalizeCampaignProgress(state: CampaignState): CampaignState {
  const results = state.chapterResults.slice(0, CAMPAIGN_CHAPTER_COUNT);
  const ledger: CampaignChoice[] = [];
  results.forEach(r => {
    if (r.branch.kind !== 'offer') return;
    const offer = r.branch;
    const c = state.choiceLedger.find(x => x.chapterIndex === r.chapterIndex && x.choiceId === offer.choiceId && offer.optionIds.includes(x.optionId));
    if (c) ledger.push(c);
  });
  const k = results.length;
  let status = state.chapterStatus;
  let index = state.chapterIndex;
  if (k === 0) { index = 0; if (status !== 'briefing' && status !== 'playing') status = 'briefing'; }
  else if ((status === 'briefing' || status === 'playing') && k <= CAMPAIGN_LAST_CHAPTER_INDEX) index = k;
  else index = k - 1;
  if (index === k - 1 && (status === 'briefing' || status === 'playing')) status = 'debrief';
  // An earlier chapter that offered a branch but has no choice cannot have been left: stop there, awaiting the choice.
  const stuck = results.find(r => r.branch.kind === 'offer' && r.chapterIndex < index && !ledger.some(c => c.chapterIndex === r.chapterIndex));
  let kept = results;
  if (stuck) { index = stuck.chapterIndex; status = 'debrief'; kept = results.slice(0, index + 1); }
  const keptLedger = ledger.filter(c => c.chapterIndex <= index);
  const chosen = keptLedger.some(c => c.chapterIndex === index);
  if (status === 'branching' && !chosen) status = 'debrief';
  if (status === 'debrief' && chosen) status = 'branching';
  let ending = state.endingId;
  if (status === 'complete' && !(index === CAMPAIGN_LAST_CHAPTER_INDEX && campaignNonEmpty(ending))) status = chosen ? 'branching' : 'debrief';
  if (status === 'complete' && kept[index]?.branch.kind === 'offer' && !chosen) status = 'debrief';
  if (status !== 'complete') ending = null;
  return { ...state, chapterIndex: index, chapterStatus: status, chapterResults: kept, choiceLedger: keptLedger, endingId: ending };
}
/** Reads a campaign from a save or the local slot: missing fields take their defaults, the rival is re-derived from
 *  the seed when absent, and incoherent progress is repaired. Not a campaign at all (no usable seed) → null. */
export function sanitizeCampaignState(raw: unknown): CampaignState | null {
  const r = campaignRec(raw);
  if (!r || typeof r.seed !== 'number' || !Number.isFinite(r.seed)) return null;
  const seed = normalizeCampaignSeed(r.seed);
  const rawResults = Array.isArray(r.chapterResults) ? r.chapterResults : [];
  const results: CampaignChapterResult[] = [];
  for (const item of rawResults) {
    const s = sanitizeCampaignResult(item);
    if (!s || s.chapterIndex !== results.length) break;
    results.push(s);
  }
  const state: CampaignState = {
    campaignId: campaignNonEmpty(r.campaignId) ? r.campaignId : campaignIdForSeed(seed),
    seed,
    createdAtGameVersion: campaignNonEmpty(r.createdAtGameVersion) ? r.createdAtGameVersion : '0.0.0',
    chapterIndex: Number.isInteger(r.chapterIndex) ? Math.max(0, Math.min(CAMPAIGN_LAST_CHAPTER_INDEX, Number(r.chapterIndex))) : 0,
    chapterStatus: CAMPAIGN_CHAPTER_STATUSES.find(s => s === r.chapterStatus) || 'briefing',
    chapterResults: results,
    choiceLedger: Array.isArray(r.choiceLedger) ? r.choiceLedger.map(sanitizeCampaignChoice).filter((c): c is CampaignChoice => c !== null) : [],
    rivalProfile: sanitizeCampaignRivalProfile(r.rivalProfile, seed),
    carryOver: sanitizeCampaignCarryOver(r.carryOver),
    endingId: campaignNonEmpty(r.endingId) ? r.endingId : null
  };
  return normalizeCampaignProgress(state);
}

/** A save that carries a campaign: the plain match bundle plus `campaign`. */
export type CampaignSaveBundle = SaveGameData & { campaign: CampaignState };
/** The bundle to write. Flag off or no campaign → exactly the plain match bundle (no `campaign` key at all). */
export function attachCampaignToSave(bundle: SaveGameData, campaign: CampaignState | null, settings: { rivalryCampaignEnabled?: boolean }): SaveGameData {
  if (settings.rivalryCampaignEnabled === true && campaign) {
    const bundled: CampaignSaveBundle = { ...bundle, campaign: JSON.parse(JSON.stringify(campaign)) as CampaignState };
    return bundled;
  }
  if (!('campaign' in bundle)) return bundle;
  const plain: SaveGameData = { ...bundle };
  delete plain.campaign;
  return plain;
}
/** The campaign a loaded save carries. Flag off → null: a campaign bundle reads as a plain match. */
export function extractCampaignFromSave(data: SaveGameData | null | undefined, settings: { rivalryCampaignEnabled?: boolean }): CampaignState | null {
  if (settings.rivalryCampaignEnabled !== true || !data || data.campaign === undefined) return null;
  return sanitizeCampaignState(data.campaign);
}
/** validateSaveDataCore's campaign field: present only when the save carried a usable campaign. */
export function campaignSaveField(raw: unknown): { campaign?: CampaignState } {
  if (raw === undefined) return {};
  const c = sanitizeCampaignState(raw);
  return c ? { campaign: c } : {};
}

export const CAMPAIGN_STORAGE_KEY = 'aussie-adventure.v98.campaign';
export interface CampaignSlotRecord { version: 1; serial: number; campaign: CampaignState | null }
export type CampaignStorage = FirstRunStorage;
export function campaignStorage(): CampaignStorage | null {
  try { return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null; } catch { return null; }
}
/** This browser's campaign slot (the "Continue Campaign" source). Missing or unreadable → an empty slot. */
export function readCampaignSlot(storage: CampaignStorage | null): CampaignSlotRecord {
  const empty: CampaignSlotRecord = { version: 1, serial: 0, campaign: null };
  if (!storage) return empty;
  try {
    const raw = storage.getItem(CAMPAIGN_STORAGE_KEY);
    if (!raw) return empty;
    const r = campaignRec(JSON.parse(raw));
    if (!r) return empty;
    return { version: 1, serial: Math.max(0, Math.floor(campaignClamp(r.serial, 0, 1e9, 0))), campaign: r.campaign === null ? null : sanitizeCampaignState(r.campaign) };
  } catch { return empty; }
}
export function writeCampaignSlot(storage: CampaignStorage | null, record: CampaignSlotRecord): boolean {
  if (!storage) return false;
  try { storage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(record)); return true; } catch { return false; }
}

// ---- Match summary and the main menu ------------------------------------------------------------------------------
export function buildCampaignMatchSummary(input: { chapterIndex: number; playerWon: boolean; playerValue: number; aiValue: number; metric: unknown; day: number; finalRegion: string; branch: CampaignBranchOffer }): CampaignMatchSummary {
  return {
    chapterIndex: input.chapterIndex,
    outcome: input.playerWon ? 'won' : 'lost',
    scoreMetric: isWinMetricValue(input.metric) ? input.metric : 'money',
    playerScore: Number.isFinite(input.playerValue) ? input.playerValue : 0,
    rivalScore: Number.isFinite(input.aiValue) ? input.aiValue : 0,
    daysPlayed: Number.isFinite(input.day) ? Math.max(0, Math.floor(input.day)) : 0,
    finalRegion: campaignNonEmpty(input.finalRegion) ? input.finalRegion : 'NSW',
    branch: cloneCampaignBranch(input.branch)
  };
}

export type CampaignMenuEntry = 'new' | 'continue';
export function campaignMenuEntries(settings: { rivalryCampaignEnabled?: boolean }): CampaignMenuEntry[] {
  return settings.rivalryCampaignEnabled === true ? ['new', 'continue'] : [];
}
/** What "Continue Campaign" does next. 'restart' replays a chapter whose match was left unfinished. */
export type CampaignNextStep = 'begin' | 'restart' | 'choose' | 'advance' | 'finish' | 'none';
export function campaignNextStep(state: CampaignState): CampaignNextStep {
  switch (state.chapterStatus) {
    case 'briefing': return 'begin';
    case 'playing': return 'restart';
    case 'debrief':
      if (campaignPendingOffer(state).kind === 'offer') return 'choose';
      return state.chapterIndex >= CAMPAIGN_LAST_CHAPTER_INDEX ? 'finish' : 'advance';
    case 'branching': return state.chapterIndex >= CAMPAIGN_LAST_CHAPTER_INDEX ? 'finish' : 'advance';
    case 'complete': return 'none';
    default: return assertNeverCampaign(state.chapterStatus);
  }
}
export function campaignPersonalityLabel(p: CampaignRivalPersonality): string {
  return p.replace(/_/g, ' ');
}
export function campaignEndingLabel(endingId: string | null): string {
  switch (endingId) {
    case 'provisional_ahead': return 'you finished ahead';
    case 'provisional_level': return 'you finished level';
    case 'provisional_behind': return 'you finished behind';
    default: return endingId ? endingId.replace(/_/g, ' ') : 'not decided';
  }
}
export interface CampaignMenuCardView {
  title: string;
  chapterLine: string;
  statusLine: string;
  rivalLine: string;
  results: Array<{ chapter: number; outcome: CampaignChapterOutcome }>;
  choices: Array<{ optionId: string; label: string }>;
  seedLabel: string;
}
export interface CampaignMenuView {
  entries: CampaignMenuEntry[];
  canContinue: boolean;
  continueHint: string;
  nextStep: CampaignNextStep;
  card: CampaignMenuCardView | null;
}
/** The menu's campaign entries and card. Flag off → no entries and no card. `campaign` is the one in memory or in
 *  this browser's slot. */
export function buildCampaignMenuView(settings: { rivalryCampaignEnabled?: boolean }, campaign: CampaignState | null): CampaignMenuView {
  const entries = campaignMenuEntries(settings);
  if (entries.length === 0) return { entries, canContinue: false, continueHint: '', nextStep: 'none', card: null };
  if (!campaign) return { entries, canContinue: false, continueHint: 'No campaign in progress', nextStep: 'none', card: null };
  const step = campaignNextStep(campaign);
  const n = campaign.chapterIndex + 1;
  const rival = campaign.rivalProfile;
  const result = campaignCurrentResult(campaign);
  const hint: Record<CampaignNextStep, string> = {
    begin: `Begin chapter ${n} against ${rival.name}`,
    restart: `Restart chapter ${n} (its match was left unfinished)`,
    choose: `Choose how chapter ${n} ends`,
    advance: `Go to chapter ${n + 1}`,
    finish: 'Finish the campaign',
    none: 'Campaign complete'
  };
  const status: Record<CampaignChapterStatus, string> = {
    briefing: `Briefing — chapter ${n} is ready to begin.`,
    playing: `In progress — chapter ${n}.`,
    debrief: result ? `Debrief — chapter ${n} ${result.outcome} (${result.playerScore.toLocaleString('en-AU')} vs ${result.rivalScore.toLocaleString('en-AU')}).` : `Debrief — chapter ${n}.`,
    branching: n < CAMPAIGN_CHAPTER_COUNT ? `Choice made — the story moves on to chapter ${n + 1}.` : 'Choice made — ready to finish.',
    complete: `Campaign complete — ${campaignEndingLabel(campaign.endingId)}.`
  };
  const offer = campaignPendingOffer(campaign);
  return {
    entries,
    canContinue: step !== 'none' && step !== 'choose',
    continueHint: hint[step],
    nextStep: step,
    card: {
      title: CAMPAIGN_TITLE,
      chapterLine: `Chapter ${n} of ${CAMPAIGN_CHAPTER_COUNT}`,
      statusLine: status[campaign.chapterStatus],
      rivalLine: `Rival: ${rival.name} · ${campaignPersonalityLabel(rival.personality)} · STR ${rival.stats.strength} · CHA ${rival.stats.charisma} · LCK ${rival.stats.luck} · INT ${rival.stats.intelligence}`,
      results: campaign.chapterResults.map(r => ({ chapter: r.chapterIndex + 1, outcome: r.outcome })),
      choices: offer.kind === 'offer' ? offer.optionIds.map(id => ({ optionId: id, label: id.replace(/[_-]+/g, ' ') })) : [],
      seedLabel: `Seed ${campaign.seed} · ${campaign.campaignId}`
    }
  };
}

export interface CampaignMenuPanelProps {
  view: CampaignMenuView;
  isDark: boolean;
  onNew: () => void;
  onContinue: () => void;
  onChoose: (optionId: string) => void;
}
const CampaignMenuPanelView: React.FC<CampaignMenuPanelProps> = ({ view, isDark, onNew, onContinue, onChoose }) => {
  if (view.entries.length === 0) return null;
  const card = view.card;
  const base = 'relative w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-[1.02]';
  return (
    <div className="space-y-3" data-testid="campaign-menu">
      <button type="button" data-testid="campaign-new" onClick={onNew}
        className={`${base} ${isDark ? 'bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white shadow-lg shadow-rose-500/30' : 'bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white shadow-lg shadow-rose-500/40'}`}>
        🗺️ New Campaign
      </button>
      <button type="button" data-testid="campaign-continue" onClick={onContinue} disabled={!view.canContinue}
        className={`${base} disabled:opacity-50 disabled:cursor-not-allowed ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-white border border-rose-500/50' : 'bg-white hover:bg-rose-50 text-gray-800 border border-rose-300 shadow-sm'}`}>
        ▶ Continue Campaign
        <span className="block text-xs font-medium opacity-80" data-testid="campaign-continue-hint">{view.continueHint}</span>
      </button>
      {card && (
        <div data-testid="campaign-card" className={`rounded-xl p-4 text-left text-sm space-y-2 ${isDark ? 'bg-gray-800/80 border border-gray-700 text-gray-200' : 'bg-white/90 border border-gray-200 text-gray-700'}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold">{card.title}</span>
            <span className="text-xs opacity-70" data-testid="campaign-chapter">{card.chapterLine}</span>
          </div>
          <div data-testid="campaign-status">{card.statusLine}</div>
          <div className="text-xs opacity-80" data-testid="campaign-rival">{card.rivalLine}</div>
          {card.results.length > 0 && (
            <div className="flex flex-wrap gap-1" aria-label="Chapter results">
              {card.results.map(r => (
                <span key={r.chapter} className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${r.outcome === 'won' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>Ch{r.chapter} {r.outcome}</span>
              ))}
            </div>
          )}
          {card.choices.length > 0 && (
            <div className="flex flex-wrap gap-2" data-testid="campaign-choices">
              {card.choices.map(c => (
                <button key={c.optionId} type="button" onClick={() => onChoose(c.optionId)} className="px-3 py-1 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white">{c.label}</button>
              ))}
            </div>
          )}
          <div className="text-[11px] opacity-60">{card.seedLabel}</div>
        </div>
      )}
    </div>
  );
};
export const CampaignMenuPanel = React.memo(CampaignMenuPanelView);

// ---- Fixtures --------------------------------------------------------------------------------------------------------

// ---- Self-tests (v98c1) ----------------------------------------------------------------------------------------------

