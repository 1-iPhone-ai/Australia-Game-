// <imports> written by `npm run imports`: do not edit this block
import React, { useState } from 'react';
import { type ContextualActionCandidate } from '../screens/play-experience';
import { type LivingRegionsWorldView, LR_MOM_RANK, LR_MOMENTUM_LABEL, LR_NEED_CAPACITY, LR_NEED_LABEL, LR_PROJECT_PROFILE, type LRCapacity, lrContractRelevance } from '../world/living-regions';
import { type RegionalFactionsWorldView, RF_REL_LABEL, rfFactionsInRegion, rfInfluenceLabel, rfVisibleRelationship } from '../world/factions';
import { type LearningCoachTarget } from '../screens/guided-learning';
import { FeelValue, type UiFeedbackEvent } from '../screens/feedback-and-polish';
import { withRenderCount } from '../core/state-slices';
import { fmtMoney } from '../data/foundations-v99';
import { v99ActionCostLabel, v99ApplyHeaderExtras, v99CardSignatureOf, v99LoanCostLabel, v99PrimaryButtonLabel, v99TeamPlanLeadLabel } from './trustworthy-advice';
import { finalDayEndTurnCard, isFinalPlayableDay, matchLengthInDays, V99FinalDayChip } from '../rival/match-flow';
import { v99TurnBriefView } from '../screens/play-screen-v99';
import { v101ApHeaderText } from '../saves/first-run-and-save-safety';
import { V101_NOT_OFF, V101_OPPORTUNITY_SYSTEM, type V101WorldOff } from '../world/world-layer-honesty';
// </imports>
// ============================================================================
// SECTION 20L: V9 GAMEPLAY COHESION — ONE GAME • ONE MOMENT • ONE CLEAR NEXT DECISION
// ============================================================================
// A pure, read-only PRESENTATION projection. It composes structured outputs that the canonical systems
// already produced (Current Objective, GI3, Contextual Actions, Background AI, World Reaction, Living Regions,
// Factions, Diplomacy, Team OS, control state) into one player moment. It never reasons on its own, never
// executes, never changes authority and is never saved. Identical inputs → identical output.

export type V9AttentionClass = 'critical' | 'important' | 'useful' | 'background' | 'hidden';
export type V9Presentation = 'simple' | 'guided' | 'advanced' | 'expert';

export interface V9CohesionEvent {
  id: string; turn: number; source: 'world' | 'regions' | 'factions' | 'diplomacy' | 'team' | 'strategy';
  significance: 'minor' | 'meaningful' | 'major' | 'critical'; text: string; subjectId: string | null; actorId: string | null;
  claim: 'fact' | 'inference'; why: boolean; national?: boolean;
}
export interface V9CohesionInputs {
  turn: number; day: number; totalDays: number; teamMode: boolean;
  isHumanTurn: boolean; currentActorName: string; actorStatus: string | null;
  control: { owner: string; headline: string; copilotHoldsControl: boolean; rescue: boolean; actionProgress: { current: number; total: number } | null; currentActionLabel: string | null };
  ap: { finite: boolean; remaining: number | null };
  cash: number;
  win: { label: string; value: string; target: string | null; opponent: string | null };
  transit: { destination: string; day: number; total: number } | null;
  presentation: V9Presentation;
  critical: { label: string; detail: string } | null;
  /** V9.9 (SECTION 20AR, W3F1): a quiet standing notice for the header (the player's own mercy-rule streak). */
  notice?: { label: string; detail: string } | null;
  /** V9.9 (SECTION 20AR, W3F1): the human only watches this match (all-AI teams): the header never says YOUR TURN. */
  spectator?: boolean;
  objective: { id: string; title: string; completed: number; total: number; next: string | null; blocked: boolean; /** V9.9 (SECTION 20AR): shown instead of "N / M requirements complete" (the score line of the match goal). */ progressText?: string | null } | null;
  strategy: { phases: string[]; phaseIndex: number; locked: boolean; onTrack: string | null; nextMove: { label: string; reason: string } | null; cashTarget: number | null; regions: string[]; notices: Array<{ id: string; text: string }> } | null;
  actions: { recommendedId: string | null; ranked: ContextualActionCandidate[] };
  background: { nextMove: { label: string; reason: string; actionId: string | null } | null; intervention: { level: string; message: string; subjectKind: string; query: string | null; key: string; actionId?: string | null } | null } | null;
  events: V9CohesionEvent[];
  diplomacy: Array<{ id: string; kind: string; text: string; dealId: string | null; turnsLeft: number | null }>;
  factions: { requests: Array<{ id: string; faction: string; title: string; deadline: number; regionId: string; urgent: boolean; committed: boolean }>; commitments: Array<{ id: string; faction: string; promise: string; due: number }>; dilemma: { id: string; title: string; regionId: string; need: string; options: Array<{ id: string; label: string; summary: string }> } | null; regionNotes: Record<string, string[]> };
  contracts: Array<{ id: string; title: string; regionId: string | null; turnsLeft: number | null; reward: number; active: boolean }>;
  crises: Array<{ id: string; name: string; regions: string[]; stage: number }>;
  team: { mission: string; you: string | null; mates: Array<{ name: string; focus: string }>; issue: string | null; /** V9.9 (SECTION 20AR, W4B): the name of the actor `you` is about — shown instead of "You" in a watched match. */ youName?: string | null } | null;
  regions: Record<string, { name: string; momentum: string; identity: string; risk: string | null; need: string | null; heldByYou: boolean; rivalPressure: boolean }>;
  focusRegion: string | null;
  pendingApprovals: number;
  lastBriefTurn: number | null;
}

export interface V9CohesionRecommendation { candidateId: string; label: string; icon: string; why: string; cost: string; helps: string | null; risk: string | null; strength: 'Strong recommendation' | 'Worth considering' | 'Uncertain'; provenance: string[]; alternativeNote: string | null; /** V9.9 (SECTION 20AR): what the main button says — "Do It" only when it carries out an action. */ doLabel?: string }
export interface V9Cohesion {
  hash: string;
  header: { dayLabel: string; turnLabel: string; whoseTurn: 'you' | 'other'; controlLabel: string; controlTone: 'you' | 'copilot' | 'rescue' | 'waiting'; apLabel: string; cashLabel: string; winLabel: string; transitLabel: string | null; critical: string | null; /** V9.9 (SECTION 20AS): the last day that is played. */ finalDay?: boolean; /** V10.1 (SECTION 20BD): the number of the last day that is played (Game Length minus one). */ lastDay?: number; /** V9.9 (SECTION 20AR, W3F1): a quiet standing notice (the player's own mercy streak). */ notice?: { label: string; detail: string } | null };
  focus: { title: string; detail: string | null; progress: string | null; next: string | null; source: 'decision' | 'critical' | 'crisis' | 'strategy' | 'objective' | 'win'; temporary: boolean; returnTo: string | null; breadcrumb: Array<{ label: string; current: boolean }> };
  decision: { kind: 'diplomatic_response' | 'faction_dilemma' | 'governance'; title: string; detail: string; options: Array<{ id: string; label: string; summary: string }>; refId: string } | null;
  change: { text: string; why: string | null; eventId: string | null; extra: string[]; source: string } | null;
  situation: string[] | null;
  recommended: V9CohesionRecommendation | null;
  useful: Array<{ candidateId: string; label: string; icon: string; why: string; cost: string; /** V9.9 (SECTION 20AR): the row's button label. */ doLabel?: string }>;
  upcoming: Array<{ id: string; turnsLeft: number; text: string; kind: 'diplomacy' | 'faction' | 'contract' | 'crisis' | 'strategy' }>;
  commitments: Array<{ id: string; text: string; due: string }>;
  status: Array<{ id: string; icon: string; text: string; tone: 'good' | 'warn' | 'bad' | 'info' }>;
  team: { mission: string; lines: string[]; issue: string | null } | null;
  waiting: { actor: string; status: string | null; watching: string[]; recent: string[] } | null;
  turnBrief: { changed: string | null; focus: string; recommended: string | null; upcoming: string | null } | null;
  endTurnWarnings: string[];
  attention: Array<{ id: string; cls: V9AttentionClass; text: string }>;
  /** Normalised keys of what PLAY already shows — notifications repeating them are suppressed. */
  surfacedKeys: string[];
}

const V9_SIG: Record<V9CohesionEvent['significance'], number> = { minor: 1, meaningful: 2, major: 3, critical: 4 };
const v9Norm = (s: string) => String(s || '').toLowerCase().replace(/[^a-z0-9$ ]/g, ' ').replace(/\s+/g, ' ').trim();
const v9Words = (s: string) => new Set(v9Norm(s).split(' ').filter(w => w.length > 3));
function v9Similar(a: string, b: string): boolean {
  const A = v9Words(a); const B = v9Words(b);
  if (!A.size || !B.size) return false;
  let hit = 0; A.forEach(w => { if (B.has(w)) hit += 1; });
  return hit / Math.min(A.size, B.size) >= 0.6;
}
function v9Hash(v: unknown): string { const raw = JSON.stringify(v); let h = 2166136261; for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
const v9Money = (n: number) => fmtMoney(n); // V9.9 (SECTION 20AR, W4A — f1-05): the shared format (a negative reads "-$200", it read "$-200")
const v9Simple = (p: V9Presentation) => p === 'simple' || p === 'guided';

/** Compact signature: only rebuild presentation when one of these changes (never the whole game state). */
export function v9CohesionSignature(i: V9CohesionInputs): string {
  return v9Hash([i.turn, i.day, i.isHumanTurn, i.currentActorName, i.control.owner, i.control.copilotHoldsControl, i.ap.remaining, Math.round(i.cash), i.win.value, i.transit, i.presentation, i.critical?.label, i.objective && [i.objective.id, i.objective.completed, i.objective.next, i.objective.blocked, i.objective.progressText || null /* V9.9 (SECTION 20AR) */], i.strategy && [i.strategy.phaseIndex, i.strategy.onTrack, i.strategy.nextMove?.label, i.strategy.notices.length], i.actions.recommendedId, i.actions.ranked.map(v99CardSignatureOf) /* V9.9 (SECTION 20AR): what each card shows, not only its id — ids repeat ("Sell Coral" and "Sell Opals" share one), so the text stayed on the previous action while "Do It" ran the new one */, i.background?.nextMove?.label, i.background?.intervention?.key, i.events.map(e => e.id), i.diplomacy.map(d => d.id), i.factions.requests.map(r => [r.id, r.committed]), i.factions.commitments.map(c => c.id), i.factions.dilemma?.id, i.contracts.map(c => [c.id, c.turnsLeft]), i.crises.map(c => [c.id, c.stage]), i.team?.issue, i.focusRegion, i.pendingApprovals, i.lastBriefTurn, i.notice?.label || null, i.spectator === true /* V9.9 (SECTION 20AR, W3F1) */]);
}

/** Relevance of a world event to THIS player's plan (world importance and personal importance both count). */
function v9EventScore(e: V9CohesionEvent, i: V9CohesionInputs): number {
  let s = V9_SIG[e.significance] * 10;
  const planRegions = new Set([...(i.strategy?.regions || []), ...(i.focusRegion ? [i.focusRegion] : []), ...Object.entries(i.regions).filter(([, r]) => r.heldByYou).map(([c]) => c)]);
  if (e.subjectId && planRegions.has(e.subjectId)) s += 12;
  if (e.national && V9_SIG[e.significance] >= 3) s += 15; // major national events override personal relevance
  if (i.turn - e.turn > 1) s -= 15;
  if (e.source === 'regions' || e.source === 'factions') s -= 2; // prefer the root cause when stories merge
  return s;
}

/** Merge events that describe the SAME story (same subject, same turn) across systems into one. */
export function v9MergeEvents(events: V9CohesionEvent[]): Array<V9CohesionEvent & { extra: string[] }> {
  const out: Array<V9CohesionEvent & { extra: string[] }> = [];
  events.slice().sort((a, b) => V9_SIG[b.significance] - V9_SIG[a.significance] || b.turn - a.turn || a.id.localeCompare(b.id)).forEach(e => {
    const same = out.find(x => (x.subjectId && x.subjectId === e.subjectId && Math.abs(x.turn - e.turn) <= 1) || v9Similar(x.text, e.text));
    if (same) { if (!v9Similar(same.text, e.text) && same.extra.length < 2 && !same.extra.some(t => v9Similar(t, e.text))) same.extra.push(e.text); return; }
    out.push({ ...e, extra: [] });
  });
  return out;
}

export const v9CostOf = (c: ContextualActionCandidate) => v99LoanCostLabel(c.actionType) /* V9.9 (SECTION 20AR, W3F1): a loan costs its interest, not "free action" */ || v99ActionCostLabel(c.execution?.kind === 'navigate' ? null : c.apCost, c.costEstimate ? `${v9Money(c.costEstimate)}${c.actionType === 'challenge' || c.actionType === 'challenge_approach' ? ' at stake' : ''}` : null); // V9.9 (SECTION 20AR): a free action reads "free action", not "0 actions"; a card that only opens a screen is "Free"
const v9Matches = (a: string | null | undefined, b: string | null | undefined) => Boolean(a && b && (v9Norm(a) === v9Norm(b) || v9Similar(a, b)));

/** ONE recommendation from the ranked canonical candidates, agreement-weighted; the player's strategy wins ties. */
export function v9ResolveRecommendation(i: V9CohesionInputs): { recommended: V9CohesionRecommendation | null; useful: V9Cohesion['useful'] } {
  const legal = i.actions.ranked.filter(c => c.legal && c.execution?.kind !== 'end_turn');
  const toldToEnd = i.actions.ranked.some(c => c.leads === true && c.execution?.kind === 'end_turn'); // V11.4: the adviser would end the day, whatever else could be opened
  if (!legal.length || toldToEnd) {
    // V9.9 (SECTION 20AR): with nothing left to do the card offers End Turn. It used to show the goal's next step
    // ("Protect your cash lead…") as the recommended action even with no actions left.
    const end = i.isHumanTurn ? i.actions.ranked.find(c => c.legal && c.execution?.kind === 'end_turn') : undefined;
    return { recommended: end ? finalDayEndTurnCard<V9CohesionRecommendation>({ candidateId: end.id, label: end.label, icon: end.icon, why: end.reasons[0] || end.description, cost: 'Free', helps: null, risk: null, strength: 'Strong recommendation', provenance: ['Turn structure'], alternativeNote: null, doLabel: v99PrimaryButtonLabel(end) }, i.day, i.totalDays) /* V9.9 (SECTION 20AS, W3F1): on the final day the card says that End Turn finishes the match */ : null, useful: legal.slice(0, v9Simple(i.presentation) ? 2 : 4).map(c => ({ candidateId: c.id, label: c.label, icon: c.icon, why: c.reasons[0] || c.description, cost: v9CostOf(c), doLabel: v99PrimaryButtonLabel(c) })) };
  }
  const stratLabel = i.strategy?.nextMove?.label || null;
  const bgLabel = i.background?.nextMove?.label || null; const bgId = i.background?.nextMove?.actionId || null;
  const objLabel = i.objective?.next || null;
  const scored = legal.map((c, idx) => {
    const byStrategy = v9Matches(c.label, stratLabel) || c.strategyAlignment?.label === 'high';
    const conflict = c.strategyAlignment?.label === 'conflict';
    const byBg = c.id === bgId || v9Matches(c.label, bgLabel) || c.backgroundRank === 1;
    const byObjective = v9Matches(c.label, objLabel) || Boolean(c.objectiveRelation);
    const byRank = c.id === i.actions.recommendedId;
    let score = c.relevance - idx * 0.01 + (byRank ? 6 : 0) + (byStrategy ? (i.strategy?.locked ? 25 : 9) : 0) + (byBg ? 5 : 0) + (byObjective ? 6 : 0) - (conflict ? (i.strategy?.locked ? 30 : 12) : 0) + (c.urgency === 'critical' ? 20 : 0);
    return { c, score, byStrategy, byBg, byObjective, byRank, conflict };
  }).sort((a, b) => b.score - a.score || a.c.id.localeCompare(b.c.id));
  const told = scored.find(x => x.c.leads === true); // V11.4: in a rulebook match the adviser's move is the recommendation
  const top = told || scored[0];
  const provenance = [told ? 'Adviser' : null, top.byStrategy ? 'Your strategy' : null, top.byObjective ? 'Current objective' : null, top.byBg ? 'Situation analysis' : null, top.byRank && !told ? 'Action ranking' : null].filter(Boolean) as string[];
  // Disagreement: the situation analysis prefers something else — say so, never silently override the plan.
  const bgPick = scored.find(x => x.byBg && x.c.id !== top.c.id && !x.byStrategy);
  let alternativeNote: string | null = null;
  const ivFor = i.background?.intervention && bgPick && (!i.background.intervention.actionId || i.background.intervention.actionId === bgPick.c.id) ? i.background.intervention : null;
  if (bgPick && ivFor && (ivFor.subjectKind === 'threat' || ivFor.level !== 'notice')) alternativeNote = `Alternative: ${bgPick.c.label}. ${ivFor.message.replace(/\.$/, '')}${top.byStrategy ? `, but ${top.c.label} stays aligned with your ${i.strategy?.locked ? 'locked ' : ''}strategy` : ''}.`;
  else if (bgPick && bgPick.c.backgroundReason) alternativeNote = `Also worth considering: ${bgPick.c.label} — ${bgPick.c.backgroundReason.replace(/\.$/, '')}.`;
  if (told) alternativeNote = null; // V11.4: the adviser has weighed the others; they are listed below, best first
  const agree = [top.byStrategy, top.byBg, top.byObjective].filter(Boolean).length;
  const strength: V9CohesionRecommendation['strength'] = told ? (scored.some(x => x !== told && x.c.relevance >= told.c.relevance * 0.9) ? 'Worth considering' : 'Strong recommendation') : top.c.urgency === 'critical' || agree >= 2 ? 'Strong recommendation' : (top.c.confidence !== null && top.c.confidence !== undefined && top.c.confidence < 0.4) ? 'Uncertain' : 'Worth considering';
  const helps = top.byStrategy && i.strategy ? `advances your current phase (${i.strategy.phases[i.strategy.phaseIndex] || 'strategy'})` : top.byObjective && i.objective ? `advances ${i.objective.title}` : top.c.benefit;
  const why = top.byStrategy && stratLabel && v9Matches(top.c.label, stratLabel) ? (i.strategy?.nextMove?.reason || top.c.reasons[0] || top.c.description) : (top.c.reasons[0] || top.c.backgroundReason || top.c.description);
  const recommended: V9CohesionRecommendation = { candidateId: top.c.id, label: top.c.label, icon: top.c.icon, why, cost: v9CostOf(top.c), helps: helps || null, risk: top.c.risk, strength, provenance, alternativeNote, doLabel: v99PrimaryButtonLabel(top.c) };
  const max = v9Simple(i.presentation) ? 2 : 4;
  const useful: V9Cohesion['useful'] = [];
  scored.filter(x => x !== top).forEach(x => { if (useful.length < max && !useful.some(u => v9Matches(u.label, x.c.label)) && !v9Matches(x.c.label, top.c.label)) useful.push({ candidateId: x.c.id, label: x.c.label, icon: x.c.icon, why: x.c.reasons[0] || x.c.description, cost: v9CostOf(x.c), doLabel: v99PrimaryButtonLabel(x.c) }); });
  return { recommended, useful };
}

export function resolveV9GameplayCohesion(i: V9CohesionInputs): V9Cohesion {
  const simple = v9Simple(i.presentation);
  const you = i.isHumanTurn;
  // ---- Match header (control ownership is read, never decided here) ----
  const controlTone: V9Cohesion['header']['controlTone'] = !you ? 'waiting' : i.control.rescue ? 'rescue' : i.control.copilotHoldsControl ? 'copilot' : 'you';
  const controlLabel = controlTone === 'waiting' ? `WAITING FOR ${i.currentActorName.toUpperCase()}` : controlTone === 'rescue' ? 'CO-PILOT RESCUE' : controlTone === 'copilot' ? 'CO-PILOT CONTROLLING' : "YOU'RE PLAYING";
  const header: V9Cohesion['header'] = {
    dayLabel: `Day ${i.day} / ${i.totalDays}${i.teamMode ? ` · Round ${i.turn}` : ''}`, turnLabel: you ? 'YOUR TURN' : `${i.currentActorName.toUpperCase()}'S TURN`, whoseTurn: you ? 'you' : 'other', controlLabel, controlTone,
    apLabel: !you ? '' : i.ap.finite ? `${i.ap.remaining ?? 0} action${i.ap.remaining === 1 ? '' : 's'}` : 'Unlimited actions', cashLabel: v9Money(i.cash),
    winLabel: i.win.target ? `${i.win.value} / ${i.win.target}` : `${i.win.label}: ${i.win.value}`, transitLabel: i.transit ? `🚢 En route to ${i.transit.destination} · Day ${i.transit.day}/${i.transit.total}` : null, critical: i.critical ? i.critical.label : null,
    finalDay: isFinalPlayableDay(i.day, i.totalDays), // V9.9 (SECTION 20AS)
    ...(Number(i.totalDays) >= 2 ? { lastDay: matchLengthInDays(i.totalDays) } : {}) // V10.1 (SECTION 20BD): the last day that is played (the label keeps the stored Game Length)
  };
  v99ApplyHeaderExtras(header, i); // V9.9 (SECTION 20AR, W3F1): the quiet notice chip; a watched all-AI match names the acting AI instead of "YOUR TURN — YOU'RE PLAYING"
  // ---- Decisions (mandatory) override ordinary recommendation surfaces ----
  let decision: V9Cohesion['decision'] = null;
  const proposal = i.diplomacy.find(d => d.kind === 'proposal');
  if (proposal && you) decision = { kind: 'diplomatic_response', title: /counter/i.test(proposal.text) ? 'Respond to the counteroffer' : 'Respond to a proposal', detail: proposal.text, options: [{ id: 'open', label: 'Review & respond', summary: 'Open the proposal with its terms and your options.' }], refId: proposal.dealId || proposal.id };
  else if (i.factions.dilemma && you) decision = { kind: 'faction_dilemma', title: i.factions.dilemma.title, detail: i.factions.dilemma.need, options: i.factions.dilemma.options, refId: i.factions.dilemma.id };
  else if (i.pendingApprovals > 0 && you) decision = { kind: 'governance', title: 'Approval needed', detail: `${i.pendingApprovals} request${i.pendingApprovals === 1 ? '' : 's'} waiting for your approval.`, options: [{ id: 'open', label: 'Review requests', summary: 'Approve or decline what is waiting for you.' }], refId: 'approvals' };
  // ---- Focus: base (strategy → objective → win) + temporary interrupts that never rewrite the strategy ----
  const phases = i.strategy?.phases || [];
  const baseTitle = i.strategy && phases.length ? phases[Math.min(i.strategy.phaseIndex, phases.length - 1)] : i.objective?.title || `Win: ${i.win.label}`;
  const baseSource: V9Cohesion['focus']['source'] = i.strategy && phases.length ? 'strategy' : i.objective ? 'objective' : 'win';
  const crisis = i.crises.find(c => c.regions.some(r => i.regions[r]?.heldByYou || (i.strategy?.regions || []).includes(r)) || c.regions.includes('ALL'));
  const breadcrumb = phases.length > 1 ? phases.map((p, k) => ({ label: p, current: k === i.strategy!.phaseIndex })) : [];
  let focus: V9Cohesion['focus'];
  if (decision) focus = { title: decision.title, detail: decision.detail, progress: null, next: null, source: 'decision', temporary: true, returnTo: baseTitle, breadcrumb };
  else if (i.critical) focus = { title: i.critical.label, detail: i.critical.detail, progress: null, next: null, source: 'critical', temporary: true, returnTo: baseTitle, breadcrumb };
  else if (crisis) focus = { title: `${crisis.name} response`, detail: `A crisis is affecting ${crisis.regions.map(r => i.regions[r]?.name || r).slice(0, 2).join(', ')} (stage ${crisis.stage + 1}).`, progress: null, next: null, source: 'crisis', temporary: true, returnTo: baseTitle, breadcrumb };
  else focus = {
    title: baseTitle,
    detail: baseSource === 'strategy' && i.strategy?.onTrack ? `Strategy ${i.strategy.onTrack.replace(/_/g, ' ')}.` : i.objective?.blocked ? 'Currently blocked.' : null,
    progress: i.objective && (baseSource === 'objective' || v9Matches(i.objective.title, baseTitle)) ? (i.objective.progressText || `${i.objective.completed} / ${i.objective.total} requirements complete`) : null, // V9.9 (SECTION 20AR): the match goal shows the score, not "0 / 1 requirements"
    next: (baseSource === 'strategy' ? i.strategy?.nextMove?.label : null) || i.objective?.next || null, source: baseSource, temporary: false, returnTo: null, breadcrumb
  };
  // ---- What changed (one merged story) or Situation ----
  const merged = v9MergeEvents(i.events.filter(e => i.turn - e.turn <= 1));
  const best = merged.map(e => ({ e, s: v9EventScore(e, i) })).filter(x => x.s >= 20).sort((a, b) => b.s - a.s || a.e.id.localeCompare(b.e.id))[0];
  const change: V9Cohesion['change'] = best ? { text: best.e.text, why: best.e.why ? best.e.id : null, eventId: best.e.id, extra: simple ? best.e.extra.slice(0, 1) : best.e.extra, source: best.e.source } : null;
  let situation: string[] | null = null;
  if (!change) {
    const lines: string[] = [];
    const fr = i.focusRegion && i.regions[i.focusRegion] ? i.regions[i.focusRegion] : null;
    if (fr) lines.push(`${fr.name} is ${fr.momentum.toLowerCase()}${fr.identity ? ` — ${fr.identity}` : ''}.`);
    const target = i.strategy?.cashTarget || null;
    if (target && i.cash < target) lines.push(`Your main constraint is liquidity: ${v9Money(target - i.cash)} below your ${v9Money(target)} target.`);
    else if (i.objective?.blocked && !(focus.detail || '').includes('blocked')) lines.push(`${i.objective.title} is currently blocked.`);
    const rival = Object.values(i.regions).find(r => r.rivalPressure);
    if (rival) lines.push(`Rival pressure is concentrated on ${rival.name}.`);
    situation = lines.length ? lines.slice(0, 3) : [`${focus.title} — no major changes since your last turn.`];
  }
  const { recommended, useful } = v9ResolveRecommendation(i);
  // ---- Upcoming: imminent / important / plan-relevant only ----
  const upcoming: V9Cohesion['upcoming'] = [];
  i.diplomacy.filter(d => d.kind === 'expiring' || d.kind === 'payment_due' || d.kind === 'violation_risk').forEach(d => upcoming.push({ id: d.id, turnsLeft: d.turnsLeft ?? 1, text: d.text.replace(/ This may be a good window.*$/, ''), kind: 'diplomacy' }));
  i.factions.commitments.forEach(c => upcoming.push({ id: c.id, turnsLeft: Math.max(0, c.due - i.turn), text: `${c.faction}: ${c.promise}`, kind: 'faction' }));
  i.factions.requests.filter(r => !r.committed && (r.urgent || (i.strategy?.regions || []).includes(r.regionId) || i.regions[r.regionId]?.heldByYou)).forEach(r => upcoming.push({ id: r.id, turnsLeft: Math.max(0, r.deadline - i.turn), text: `${r.faction} asks: ${r.title}`, kind: 'faction' }));
  i.contracts.filter(c => c.active && c.turnsLeft !== null && c.turnsLeft <= 3).forEach(c => upcoming.push({ id: c.id, turnsLeft: c.turnsLeft!, text: `${c.title} deadline`, kind: 'contract' }));
  const upcomingSorted = upcoming.filter(u => u.turnsLeft <= 3 || u.kind === 'faction').sort((a, b) => a.turnsLeft - b.turnsLeft || a.id.localeCompare(b.id)).filter((u, k, arr) => arr.findIndex(x => v9Similar(x.text, u.text)) === k).slice(0, simple ? 2 : 4);
  const commitments = i.factions.commitments.map(c => ({ id: c.id, text: `${c.faction}: ${c.promise}`, due: c.due - i.turn <= 0 ? 'due now' : `due in ${c.due - i.turn} turn${c.due - i.turn === 1 ? '' : 's'}` }));
  // ---- Strategic status strip (≤4, dynamically chosen) ----
  const status: V9Cohesion['status'] = [];
  (i.strategy?.regions || []).slice(0, 2).forEach(code => { const r = i.regions[code]; if (r) status.push({ id: `reg_${code}`, icon: r.rivalPressure ? '🔴' : r.heldByYou ? '✅' : '⬜', text: `${code} ${r.rivalPressure ? 'rival pressure high' : r.heldByYou ? r.momentum.toLowerCase() : 'not held'}`, tone: r.rivalPressure ? 'bad' : r.heldByYou ? 'good' : 'info' }); });
  if (i.strategy?.cashTarget && i.cash < i.strategy.cashTarget) status.push({ id: 'cash', icon: '⚠', text: `Cash ${v9Money(i.strategy.cashTarget - i.cash)} below target`, tone: 'warn' });
  const nextDue = upcomingSorted[0]; if (nextDue && status.length < 4) status.push({ id: `due_${nextDue.id}`, icon: '⏳', text: `${nextDue.text.slice(0, 40)} · ${nextDue.turnsLeft <= 0 ? 'now' : `${nextDue.turnsLeft}t`}`, tone: nextDue.turnsLeft <= 1 ? 'warn' : 'info' });
  const rivalHot = Object.entries(i.regions).find(([code, r]) => r.rivalPressure && !(i.strategy?.regions || []).includes(code)); if (rivalHot && status.length < 4) status.push({ id: `riv_${rivalHot[0]}`, icon: '🔴', text: `${rivalHot[0]} rival pressure high`, tone: 'bad' });
  // ---- Team (compact) ----
  const team: V9Cohesion['team'] = i.team ? { mission: i.team.mission, lines: [...(i.team.you ? [`${v99TeamPlanLeadLabel(i.spectator, i.team.youName)} — ${i.team.you}`] : []) /* V9.9 (SECTION 20AR, W4B): a watched match has no "You" */, ...i.team.mates.slice(0, simple ? 1 : 3).map(m => `${m.name} — ${m.focus}`)], issue: i.team.issue } : null;
  // ---- Waiting for another actor (observable only) ----
  const waiting: V9Cohesion['waiting'] = you ? null : { actor: i.currentActorName, status: i.actorStatus, watching: [...(i.strategy?.regions || []).slice(0, 2).map(c => `${c} ${i.regions[c]?.rivalPressure ? 'pressure' : 'status'}`), ...commitments.slice(0, 1).map(c => c.text)].slice(0, 3), recent: merged.filter(e => e.actorId && v9Norm(e.text).includes(v9Norm(i.currentActorName).split(' ')[0])).slice(0, 2).map(e => e.text) };
  // ---- Turn brief (inline, collapsible; once per turn) ----
  const turnBrief = you && i.lastBriefTurn !== i.turn ? { changed: change?.text || null, focus: focus.title, recommended: recommended?.label || null, upcoming: upcomingSorted[0]?.text || null } : null;
  // ---- End-turn context (never a forced block) ----
  const endTurnWarnings: string[] = [];
  if (you && i.ap.finite && (i.ap.remaining || 0) > 0 && recommended) endTurnWarnings.push(`${i.ap.remaining} action${i.ap.remaining === 1 ? '' : 's'} unused`);
  upcomingSorted.filter(u => u.turnsLeft <= 1).slice(0, 2).forEach(u => endTurnWarnings.push(`${u.text} — ${u.turnsLeft <= 0 ? 'expires this turn' : 'due next turn'}`));
  if (decision) endTurnWarnings.push(`Unresolved: ${decision.title}`);
  // ---- Attention (1–3 things) ----
  const att: Array<{ id: string; cls: V9AttentionClass; text: string; w: number }> = [];
  if (decision) att.push({ id: 'decision', cls: 'critical', text: decision.title, w: 100 });
  if (i.critical) att.push({ id: 'critical', cls: 'critical', text: i.critical.label, w: 95 });
  const iv = i.background?.intervention; if (iv && (iv.level === 'critical' || iv.level === 'warning')) att.push({ id: `bg_${iv.key}`, cls: iv.level === 'critical' ? 'critical' : 'important', text: iv.message, w: iv.level === 'critical' ? 90 : 60 });
  if (change) att.push({ id: `chg_${change.eventId}`, cls: best!.s >= 40 ? 'important' : 'useful', text: change.text, w: best!.s });
  upcomingSorted.filter(u => u.turnsLeft <= 1).slice(0, 1).forEach(u => att.push({ id: `due_${u.id}`, cls: 'important', text: u.text, w: 55 }));
  if (recommended) att.push({ id: 'rec', cls: 'useful', text: recommended.label, w: 30 });
  const attention = att.sort((a, b) => b.w - a.w || a.id.localeCompare(b.id)).slice(0, 3).map(({ w, ...x }) => x);
  const surfacedKeys = [change?.text, ...(change?.extra || []), decision?.detail, recommended?.label, ...upcomingSorted.map(u => u.text), iv?.message].filter(Boolean).map(t => v9Norm(t as string));
  return { hash: v9CohesionSignature(i), header, focus, decision, change, situation, recommended, useful, upcoming: upcomingSorted, commitments, status: status.slice(0, simple ? 2 : 4), team, waiting, turnBrief, endTurnWarnings, attention, surfacedKeys };
}

/** Notification cohesion: drop repeats of what PLAY already shows and collapse near-duplicates (critical always kept). */
export function v9DedupeNotifications<T extends { message?: string; text?: string; type?: string }>(list: T[], surfacedKeys: string[], isCritical: (n: T) => boolean): T[] {
  const kept: T[] = [];
  list.forEach(n => {
    const text = String(n.message || n.text || '');
    if (isCritical(n)) { if (!kept.some(k => v9Norm(String(k.message || k.text || '')) === v9Norm(text))) kept.push(n); return; }
    if (surfacedKeys.some(k => k && v9Similar(k, text))) return;
    if (kept.some(k => v9Similar(String(k.message || k.text || ''), text))) return;
    kept.push(n);
  });
  return kept;
}

/** Notification classes (player language, not subsystem names). */
export function v9NotificationClass(n: { type?: string; message?: string; notificationType?: string }): 'decision_required' | 'critical_warning' | 'important_change' | 'deadline' | 'completion' | 'information' {
  const t = String(n.message || '').toLowerCase();
  if (/waiting for your (answer|decision|approval)|respond|approve/.test(t)) return 'decision_required';
  // V9.9 (SECTION 20AU): "danger" alone in an info line ("Weather: Stormy - Dangerous conditions") is not a critical warning.
  if (n.type === 'error' || /bankrupt|critical/.test(t) || (/danger/.test(t) && n.type === 'warning')) return 'critical_warning';
  if (/expires|due (next|this)|deadline/.test(t)) return 'deadline';
  if (n.type === 'success' || /completed|fulfilled|funded/.test(t)) return 'completion';
  if (n.type === 'warning') return 'important_change';
  return 'information';
}

// ---- Selected-region context: ONE coherent regional story (summaries of canonical systems) ------------

export interface V9RegionContext { code: string; name: string; headline: string; lines: Array<{ label: string; value: string }>; stakeholders: string[]; suggestion: string | null; contract: string | null; whyQuestions: string[] }

// V10.1 (SECTION 20BI): `off` names the world systems this match switched off; their suggestions ("Suggested development", "Relevant contract", an "Infrastructure gap" opportunity) are not offered. Default: nothing off, as before.
export function buildV9RegionContext(code: string, lr: LivingRegionsWorldView | null, rf: RegionalFactionsWorldView | null, standing: number | null, off: V101WorldOff = V101_NOT_OFF): V9RegionContext | null {
  const reg = lr?.state.regions[code];
  const s = lr?.inputs || null;
  if (!reg) return null;
  const lines: V9RegionContext['lines'] = [];
  lines.push({ label: 'Identity', value: reg.identity.label });
  if (standing !== null) lines.push({ label: 'You', value: `${standing >= 50 ? 'Strong' : standing >= 20 ? 'Positive' : standing <= -20 ? 'Weak' : 'Neutral'} standing` });
  const rivalry = reg.risks.find(x => x.kind === 'high_rivalry');
  lines.push({ label: 'Rival pressure', value: rivalry ? (rivalry.severity === 'high' ? 'High' : 'Moderate') : 'Low' });
  const need = reg.needs.find(n => n.status === 'open'); if (need) lines.push({ label: 'Current need', value: `${LR_NEED_LABEL[need.category]} (${need.severity})` });
  const opp = reg.opportunities.find(o => { const sys = V101_OPPORTUNITY_SYSTEM[o.kind]; return !(sys && off[sys]); }); if (opp) lines.push({ label: 'Opportunity', value: opp.label }); // V10.1 (SECTION 20BI): not an opportunity that points at a switched-off system
  const risk = reg.risks.find(x => x.kind !== 'high_rivalry'); if (risk) lines.push({ label: 'Risk', value: risk.label });
  const stakeholders = rf && rf.inputs ? rfFactionsInRegion(rf.state, code, 3).filter(x => x.influence >= 30).slice(0, 2).map(x => {
    const mine = rfVisibleRelationship(rf.state, x.def.id, rf.viewerId, rf.viewerKeys, rf.inputs!.fogOfWar);
    const rivals = rf.inputs!.actors.filter(a => !rf.viewerKeys.includes(a.id)).map(a => ({ a, v: rfVisibleRelationship(rf.state, x.def.id, a.id, rf.viewerKeys, rf.inputs!.fogOfWar) })).find(r => r.v.band && ['positive', 'strong', 'trusted'].includes(r.v.band));
    return `${x.def.name} — ${rfInfluenceLabel(x.influence).toLowerCase()} influence; ${rivals ? `leans ${rivals.a.name}` : mine.band && ['positive', 'strong', 'trusted'].includes(mine.band) ? 'supports you' : mine.band ? RF_REL_LABEL[mine.band].toLowerCase() + ' toward you' : 'unknown'}`;
  }) : [];
  const project = need && s && !off.infra ? s.projects.find(p => p.regionId === code && (p.status === 'unlocked' || p.status === 'under_construction') && (LR_PROJECT_PROFILE[p.projectType]?.capacity[LR_NEED_CAPACITY[need.category] as keyof LRCapacity] || 0) > 0) : null;
  const contract = s && !off.contracts ? s.contracts.filter(c => c.regionId === code && c.status === 'available').map(c => ({ c, rel: lrContractRelevance(lr!.state, c).score })).sort((a, b) => b.rel - a.rel)[0] : null;
  return {
    code, name: reg.name, headline: `${LR_MOMENTUM_LABEL[reg.momentum.band]} · ${reg.identity.label}`, lines: lines.slice(0, 6), stakeholders,
    suggestion: project ? `Suggested development: ${project.title}` : null, contract: contract && contract.rel >= 10 ? `Relevant contract: ${contract.c.title}` : null,
    whyQuestions: [`What's happening in ${reg.name}?`, ...(LR_MOM_RANK[reg.momentum.band] >= 3 ? [`Why is ${reg.name} growing?`] : []), ...(rivalry ? [`Why is ${reg.name} valuable?`] : []), ...(need ? [`What does ${reg.name} need?`] : []), `Who matters in ${reg.name}?`].slice(0, 4)
  };
}

// ---- V9 Cohesion UI (one consistent visual language: size/contrast for priority, semantic tones) --------

const V9_TONE: Record<'good' | 'warn' | 'bad' | 'info', string> = { good: 'border-emerald-500/60', warn: 'border-amber-500/70', bad: 'border-red-500/70', info: 'border-slate-500/50' };
const V9_CONTROL_TONE: Record<V9Cohesion['header']['controlTone'], string> = { you: 'bg-emerald-600 text-white', copilot: 'bg-sky-600 text-white', rescue: 'bg-red-600 text-white', waiting: 'bg-slate-600 text-white' };

// V9.9 (SECTION 20AR, W3F1): `quietTurnLabel` / `quietControl` — in the default layout a statement another surface
// right beside the header already makes stays in the page (for scripts that read it by test id) but is not drawn a
// second time (v99HeaderDeclutter): the turn label is hidden from view and from assistive technology (the docked pill
// announces the turn), the control chip is hidden from view through the label's `[&+span]:sr-only`. `endTurnHint`
// shows the key beside the header's End Turn while the turn row (whose End Turn carries the key) is closed. The turn
// row keeps its own End Turn: from 1024 px up the row stays at the top of the window after the header has scrolled
// away, so the two buttons serve different scroll positions. All three default to V9.8.
const V9MatchHeaderView: React.FC<{ c: V9Cohesion; theme: any; onEndTurn: (() => void) | null; onStanding: () => void; coachNode?: React.ReactNode; cashDelta?: UiFeedbackEvent | null; apDelta?: UiFeedbackEvent | null; apZero?: boolean; endgame?: boolean; quietTurnLabel?: boolean; quietControl?: boolean; endTurnHint?: string | null }> = ({ c, theme, onEndTurn, onStanding, coachNode = null, cashDelta = null, apDelta = null, apZero = false, endgame = false, quietTurnLabel = false, quietControl = false, endTurnHint = null }) => {
  const h = c.header;
  const w = c.endTurnWarnings;
  return (
    <header className={`${theme.card} ${theme.border} border rounded-xl px-3 py-2 ${theme.shadow}`} data-testid="v9-match-header" aria-label="Match status">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span key={h.dayLabel} className="font-semibold v94-fade" data-testid="v94-day">{h.dayLabel}</span>
        {typeof h.lastDay === 'number' && <span className="text-xs opacity-70" data-testid="v101-last-day" title="The match ends when this day ends: day 30 of a 30-day match is never played.">last day {h.lastDay}</span>}{/* V10.1 (SECTION 20BD): "Day 1 / 30" and "28 days left" now say which day is the last one played */}
        {/* V9.9 (SECTION 20AS): "Day 29 / 30" is the last day played — the chip and the End Turn label say so. */}
        <V99FinalDayChip show={h.finalDay === true} />
        <span key={h.turnLabel} className={`${quietTurnLabel ? 'sr-only' : 'font-extrabold v94-enter'}${quietControl ? ' [&+span]:sr-only' : ''}`} aria-hidden={quietTurnLabel ? true : undefined} data-testid="v9-turn-owner">{h.turnLabel}</span>
        <span key={h.controlLabel} className={`v94-pop px-2 py-0.5 rounded-full text-xs font-extrabold ${V9_CONTROL_TONE[h.controlTone]}`} data-testid="v9-control-owner" role="status">{h.controlLabel}</span>
        {h.apLabel && <FeelValue value={apZero ? <span className={`font-bold ${theme.warningText || 'text-amber-300'}`}>⚡ 0 actions left</span> : v101ApHeaderText(h.apLabel) /* V10.1 (SECTION 20BE): "3 actions" now says they are what is left today */} valueKey={h.apLabel} delta={apDelta} testId="v94-ap" />}
        <FeelValue value={<span className="font-bold">{h.cashLabel}</span>} valueKey={h.cashLabel} delta={cashDelta} testId="v94-cash" />
        <button type="button" className={`underline decoration-dotted ${endgame ? 'font-bold rounded px-1 border border-amber-500/60' : ''}`} onClick={onStanding} title="Match standing" data-testid="v94-win">{endgame ? '⏳ ' : ''}{h.winLabel}</button>
        {h.transitLabel && <span className="text-cyan-300" data-testid="v9-transit">{h.transitLabel}</span>}
        {h.critical && <span className="px-2 py-0.5 rounded bg-red-700 text-white text-xs font-bold" role="alert">⚠ {h.critical}</span>}
        {/* V9.9 (SECTION 20AR, W3F1): the player's own mercy-rule streak — quiet, but always on screen while it runs. */}
        {h.notice && <span className="px-2 py-0.5 rounded border border-emerald-500/60 text-xs font-semibold" role="status" title={h.notice.detail} data-testid="v99-header-notice">🏳 {h.notice.label}</span>}
        {onEndTurn && (
          <span className="ml-auto flex flex-wrap items-center gap-2">
            {/* End-turn context is informative, never a forced block; the game's own End Turn confirmation (with "Don't ask again") still applies. */}
            {w.length > 0 && <span className={`text-xs ${theme.warningText || 'text-amber-300'}`} role="note" title={w.join('\n')} data-testid="v9-end-turn-context">Before ending: {w[0]}{w.length > 1 ? ` (+${w.length - 1})` : ''}</span>}
            <button type="button" className={`${apZero ? `${theme.button} v94-ring px-4 py-1.5 text-sm` : `${theme.buttonSecondary} px-3 py-1 text-xs`} rounded-lg font-bold`} data-testid="v9-header-end-turn" data-emphasis={apZero ? 'primary' : 'secondary'} aria-describedby={w.length ? 'v9-end-turn-context-sr' : undefined} onClick={onEndTurn}>⏭ End Turn{h.finalDay === true ? ' — finish match' : apZero ? ' — no actions left' : ''}</button>
            {w.length > 0 && <span id="v9-end-turn-context-sr" className="sr-only" aria-hidden="true">{w.join('. ')}</span> /* V9.9 (SECTION 20AU, W4A — f1-11): the button's description only — it was read a third time as text */}
            {endTurnHint && <kbd className="px-1.5 py-0.5 text-[10px] bg-black bg-opacity-30 rounded hidden sm:inline" title="Keyboard shortcut for End Turn" data-testid="v99-header-end-turn-key">{endTurnHint}</kbd>}
          </span>
        )}
      </div>
      {coachNode}
    </header>
  );
};
/** V9.6 (SECTION 20AM): memoised — skips renders whose props did not change (counted by the render counter). */
export const V9MatchHeader = React.memo(withRenderCount('V9MatchHeader', V9MatchHeaderView));

export interface V9PlayHandlers {
  onDo: (candidateId: string) => void; onWhyAction: (candidateId: string) => void; onWhatIf: (label: string) => void; onAsk: (q: string) => void;
  onWhyEvent: (eventId: string) => void; onViewPlan: () => void; onChangeGoal: () => void; onAllActions: () => void; onDecision: (kind: string, optionId: string, refId: string) => void;
  onDismissBrief: () => void; onRegion: (code: string) => void;
}

export interface V9AfterAction { rootId: string; did: string; changed: string[]; affected: string[] }

const V9CohesionPlayView: React.FC<{ c: V9Cohesion; theme: any; h: V9PlayHandlers; simple: boolean; humanCanAct: boolean; afterAction?: V9AfterAction | null; onDismissAfter?: () => void; coach?: { target: LearningCoachTarget; node: React.ReactNode } | null; classicLayout?: boolean }> = ({ c, theme, h, simple, humanCanAct, afterAction = null, onDismissAfter, coach = null, classicLayout = true }) => {
  // V9.9 (SECTION 20AU): the brief no longer repeats the cards beneath it — focus, recommendation, and "What changed"
  // while that card is drawn (classicLayout = the V9.8 brief).
  const brief = v99TurnBriefView(c.turnBrief, classicLayout, !afterAction && Boolean(c.change));
  // Guided Learning coach callout sits beside the element it explains (never modal; the section stays usable).
  const coachAtFocus = coach && coach.target === 'focus' && !c.decision && !c.waiting ? coach.node : null;
  const coachAtRec = coach && !coachAtFocus ? coach.node : null;
  const card = `${theme.card} ${theme.border} border rounded-xl ${theme.shadow}`;
  const label = 'text-[11px] font-bold uppercase tracking-wider opacity-70';
  const alerts = c.attention.filter(a => a.id.startsWith('bg_'));
  return (
    <div className="space-y-3" data-testid="v9-cohesion-play">
      {alerts.map(a => (
        <div key={a.id} role="alert" className={`rounded-xl border-2 px-3 py-2 text-sm flex flex-wrap items-center gap-2 ${a.cls === 'critical' ? 'border-red-500/70' : 'border-amber-500/70'} ${theme.card}`} data-testid="v9-attention-alert">
          <span className="font-bold">{a.cls === 'critical' ? '⚠️' : '❗'}</span><span className="flex-1 min-w-[12rem]">{a.text}</span>
          <button type="button" className="text-xs underline" onClick={() => h.onAsk(a.text.replace(/\.$/, '') + ' — what should I do?')}>Why? / What now?</button>
        </div>
      ))}

      {brief && (
        <section className={`${card} p-3 text-sm`} aria-label="Turn brief" data-testid="v9-turn-brief">
          <div className="flex items-center justify-between"><span className="font-extrabold">YOUR TURN</span><button type="button" className="text-xs underline opacity-80" onClick={h.onDismissBrief}>Got it</button></div>
          <dl className="grid grid-cols-1 md:grid-cols-4 gap-x-4 text-xs mt-1">
            {brief.changed && <div><dt className={label}>What changed</dt><dd>{brief.changed}</dd></div>}
            {brief.focus !== null && <div><dt className={label}>Current focus</dt><dd>{brief.focus}</dd></div>}
            {brief.recommended && <div><dt className={label}>Recommended</dt><dd>{brief.recommended}</dd></div>}
            {brief.upcoming && <div><dt className={label}>Upcoming</dt><dd>{brief.upcoming}</dd></div>}
          </dl>
        </section>
      )}

      {c.waiting && (
        <section className={`${card} p-3 text-sm`} aria-label="Waiting for another player" data-testid="v9-waiting">
          <div className="font-extrabold">{c.waiting.actor.toUpperCase()}'S TURN</div>
          {c.waiting.status && <div className="text-xs opacity-80">{c.waiting.status}</div>}
          {c.waiting.watching.length > 0 && <div className="text-xs mt-1"><span className={label}>Watching </span>{c.waiting.watching.join(' · ')}</div>}
          {c.waiting.recent.length > 0 && <div className="text-xs"><span className={label}>Recent </span>{c.waiting.recent.join(' · ')}</div>}
        </section>
      )}

      {c.decision ? (
        <section className={`${card} p-4 border-2 border-amber-500/70`} aria-labelledby="v9-decision-h" data-testid="v9-decision">
          <div className={label}>Decision required</div>
          <h2 id="v9-decision-h" className="text-lg font-extrabold">{c.decision.title}</h2>
          <p className="text-sm opacity-90">{c.decision.detail}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
            {c.decision.options.map((o, k) => (
              <button key={o.id} type="button" disabled={!humanCanAct} className={`${k === 0 ? theme.button : theme.buttonSecondary} text-left px-3 py-2 rounded-lg text-sm disabled:opacity-50`} onClick={() => h.onDecision(c.decision!.kind, o.id, c.decision!.refId)}>
                <div className="font-bold">{o.label}</div><div className="text-xs opacity-85">{o.summary}</div>
              </button>
            ))}
          </div>
          {c.focus.returnTo && <div className="text-xs opacity-70 mt-2">Afterwards you return to: {c.focus.returnTo}</div>}
        </section>
      ) : (
        <section key={c.focus.title} className={`${card} p-4 v94-enter ${c.focus.temporary ? 'border-2 border-red-500/60' : ''}`} aria-labelledby="v9-focus-h" data-testid="v9-current-focus">
          <div className={label}>Current focus</div>
          <h2 id="v9-focus-h" className="text-xl font-extrabold">{c.focus.title}</h2>
          {!simple && c.focus.breadcrumb.length > 1 && <div className="text-xs mt-0.5" data-testid="v9-breadcrumb">{c.focus.breadcrumb.map((b, k) => <span key={k}>{k > 0 && ' → '}<span className={b.current ? 'font-bold underline' : 'opacity-70'}>{b.label}</span></span>)}</div>}
          {c.focus.detail && <p className="text-sm opacity-90 mt-1">{c.focus.detail}</p>}
          {c.focus.progress && <p className="text-sm">{c.focus.progress}</p>}
          {c.focus.next && <p className="text-sm mt-1"><span className="font-semibold">Next: </span>{c.focus.next}</p>}
          {c.focus.returnTo && <p className="text-xs opacity-70 mt-1">Temporary — afterwards you return to {c.focus.returnTo}.</p>}
          <div className="flex flex-wrap gap-3 text-xs mt-2">
            <button type="button" className="underline" onClick={() => h.onAsk(`Why is ${c.focus.title} my focus?`)}>Why?</button>
            <button type="button" className="underline" onClick={h.onViewPlan}>View Plan</button>
            <button type="button" className="underline" onClick={h.onChangeGoal}>Change Goal</button>
          </div>
          {coachAtFocus}
        </section>
      )}

      {afterAction ? (
        <section className={`${card} p-3 text-sm`} aria-label="After your action" data-testid="v9-after-action">
          <div className="flex items-center justify-between"><div className={label}>What you did</div>{onDismissAfter && <button type="button" className="text-xs opacity-70 underline" onClick={onDismissAfter}>Dismiss</button>}</div>
          <p className="font-semibold">{afterAction.did}</p>
          {afterAction.changed.length > 0 && <><div className={`${label} mt-1`}>What changed</div>{afterAction.changed.map(x => <p key={x} className="text-xs">↓ {x}</p>)}</>}
          {afterAction.affected.length > 0 && <div className="text-xs mt-1"><span className={label}>What it affected </span>{afterAction.affected.join(' · ')}</div>}
          <button type="button" className="text-xs underline mt-1" onClick={() => h.onWhyEvent(afterAction.rootId)}>Why?</button>
        </section>
      ) : c.change ? (
        <section className={`${card} p-3 text-sm`} aria-label="What changed" data-testid="v9-what-changed">
          <div className={label}>What changed</div>
          <p className="font-semibold">{c.change.text}</p>
          {c.change.extra.map(x => <p key={x} className="text-xs opacity-85">{x}</p>)}
          {c.change.why && <button type="button" className="text-xs underline mt-1" onClick={() => h.onWhyEvent(c.change!.why!)}>Why?</button>}
        </section>
      ) : c.situation && (
        <section className={`${card} p-3 text-sm`} aria-label="Situation" data-testid="v9-situation">
          <div className={label}>Situation</div>
          {c.situation.map(x => <p key={x}>{x}</p>)}
        </section>
      )}

      <section className={`${card} p-3 ${c.decision ? 'opacity-90' : ''}`} aria-label="Recommended action" data-testid="v9-recommended">
        <div className={label}>{c.decision ? 'Meanwhile — recommended action' : 'Recommended action'}</div>
        {c.recommended ? (
          <div className="mt-1">
            <div className="text-lg font-bold">{c.recommended.icon} {c.recommended.label}</div>
            <div className="text-sm"><span className="font-semibold">Why: </span>{c.recommended.why}</div>
            <div className="text-xs opacity-80">Cost: {c.recommended.cost}{c.recommended.helps ? ` · Helps: ${c.recommended.helps}` : ''}{c.recommended.risk ? ` · Risk: ${c.recommended.risk}` : ''}</div>
            {!simple && <div className="text-[11px] opacity-70">{c.recommended.strength}{c.recommended.provenance.length ? ` — ${c.recommended.provenance.join(', ')}` : ''}</div>}
            {c.recommended.alternativeNote && <div className="text-xs mt-1 rounded border border-amber-500/50 px-2 py-1" data-testid="v9-alt-note">{c.recommended.alternativeNote}</div>}
            <div className="flex flex-wrap gap-2 mt-2">
              <button type="button" disabled={!humanCanAct} className={`${theme.button} px-4 py-1.5 rounded-lg text-sm font-bold disabled:opacity-50`} data-testid="v9-rec-do" title={!humanCanAct ? 'Not available: it is not your turn (or the Co-Pilot is in control)' : undefined} onClick={() => h.onDo(c.recommended!.candidateId)}>{c.recommended.doLabel || 'Do It'}</button>
              <button type="button" className={`${theme.buttonSecondary} px-3 py-1.5 rounded-lg text-xs`} onClick={() => h.onWhyAction(c.recommended!.candidateId)}>Why?</button>
              <button type="button" className={`${theme.buttonSecondary} px-3 py-1.5 rounded-lg text-xs`} data-testid="v9-rec-whatif" onClick={() => h.onWhatIf(c.recommended!.label)}>What If?</button>
            </div>
          </div>
        ) : <div className="text-sm opacity-70 mt-1">{humanCanAct ? 'No legal action to recommend right now.' : 'The next recommendation comes with your turn.'}</div>}
        {c.useful.length > 0 && (
          <div className="mt-3" data-testid="v9-useful">
            <div className={label}>Other useful options</div>
            <ul className="mt-1 space-y-1">
              {c.useful.map(u => (
                <li key={u.candidateId} className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="flex-1 min-w-[10rem]">{u.icon} {u.label} <span className="text-xs opacity-70">— {u.why} ({u.cost})</span></span>
                  <button type="button" disabled={!humanCanAct} className="text-xs underline disabled:opacity-50" onClick={() => h.onDo(u.candidateId)}>{u.doLabel || 'Do It'}</button>
                  <button type="button" className="text-xs underline" onClick={() => h.onWhyAction(u.candidateId)}>Why?</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <button type="button" className="text-xs underline mt-2" onClick={h.onAllActions} data-testid="v9-view-all-actions">View All Actions</button>
        {coachAtRec}
      </section>

      {(c.upcoming.length > 0 || c.commitments.length > 0) && (
        <section className={`${card} p-3 text-sm`} aria-label="Upcoming and commitments" data-testid="v9-upcoming">
          {c.upcoming.length > 0 && <><div className={label}>Upcoming</div><ul>{c.upcoming.map(u => <li key={u.id}><span className="font-bold">{u.turnsLeft <= 0 ? 'NOW' : `${u.turnsLeft} TURN${u.turnsLeft === 1 ? '' : 'S'}`}</span> · {u.text}</li>)}</ul></>}
          {c.commitments.length > 0 && <div className="mt-1" data-testid="v9-commitments"><div className={label}>Commitments</div><ul>{c.commitments.map(x => <li key={x.id}>{x.text} — {x.due}</li>)}</ul></div>}
        </section>
      )}

      {c.team && (
        <section className={`${card} p-3 text-sm`} aria-label="Team" data-testid="v9-team-summary">
          <div className={label}>Team plan — {c.team.mission}</div>
          {c.team.lines.map(l => <div key={l}>{l}</div>)}
          {c.team.issue && <div className="text-amber-300 text-xs mt-1">Issue: {c.team.issue}</div>}
        </section>
      )}

      {c.status.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs" aria-label="Strategic status" data-testid="v9-status-strip">
          {c.status.map(x => <span key={x.id} className={`px-2 py-1 rounded-lg border ${V9_TONE[x.tone]}`}>{x.icon} {x.text}</span>)}
        </div>
      )}
    </div>
  );
};
/** V9.6 (SECTION 20AM): memoised — skips renders whose props did not change (counted by the render counter). */
export const V9CohesionPlay = React.memo(withRenderCount('V9CohesionPlay', V9CohesionPlayView));

/** ONE coherent selected-region story (Living Regions + stakeholders + rival pressure + contracts + infrastructure). */
export const V9RegionContextPanel: React.FC<{ ctx: V9RegionContext | null; theme: any; onAsk: (q: string) => void; onTravel?: () => void; onContracts?: () => void; onNegotiate?: () => void; onInvest?: () => void; investOffReason?: string | null; contractsOffReason?: string | null; more: React.ReactNode }> = ({ ctx, theme, onAsk, onTravel, onContracts, onNegotiate, onInvest, investOffReason, contractsOffReason, more }) => {
  const [open, setOpen] = useState(false);
  if (!ctx) return null;
  return (
    <section aria-labelledby={`v9-rc-${ctx.code}`} className={`${theme.card} ${theme.border} border rounded-xl p-3 text-sm space-y-2`} data-testid="v9-region-context">
      <div><h4 id={`v9-rc-${ctx.code}`} className="font-extrabold">{ctx.name}</h4><div className="text-xs opacity-85">{ctx.headline}</div></div>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-xs">{ctx.lines.map(l => <React.Fragment key={l.label}><dt className="opacity-70">{l.label}</dt><dd className="font-semibold">{l.value}</dd></React.Fragment>)}</dl>
      {ctx.stakeholders.length > 0 && <div className="text-xs"><span className="opacity-70">Stakeholders: </span>{ctx.stakeholders.join(' · ')}</div>}
      {(ctx.suggestion || ctx.contract) && <div className="text-xs">{[ctx.suggestion, ctx.contract].filter(Boolean).join(' · ')}</div>}
      <div className="flex flex-wrap gap-2 text-xs">
        {onTravel && <button type="button" className={`${theme.button} px-3 py-1 rounded-lg font-bold`} onClick={onTravel}>Travel</button>}
        {onInvest && <button type="button" className={`${theme.buttonSecondary} px-3 py-1 rounded-lg`} onClick={onInvest}>Invest</button>}
        {onContracts && <button type="button" className={`${theme.buttonSecondary} px-3 py-1 rounded-lg`} onClick={onContracts}>Contracts</button>}
        {/* V10.1 (SECTION 20BI): a switched-off system gets a one-line reason, not a button that opens a dead screen. */}
        {!onInvest && investOffReason && <span className="opacity-75" data-testid="v101-invest-off">Invest: {investOffReason}</span>}
        {!onContracts && contractsOffReason && <span className="opacity-75" data-testid="v101-contracts-off">Contracts: {contractsOffReason}</span>}
        {onNegotiate && <button type="button" className={`${theme.buttonSecondary} px-3 py-1 rounded-lg`} onClick={onNegotiate}>Negotiate</button>}
        <button type="button" className="underline" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Less' : 'More'}</button>
      </div>
      <div className="flex flex-wrap gap-2 text-[11px]">{ctx.whyQuestions.map(q => <button key={q} type="button" className="underline opacity-85" onClick={() => onAsk(q)}>{q}</button>)}</div>
      {open && <div className="space-y-2" data-testid="v9-region-more">{more}</div>}
    </section>
  );
};

/** LAB: how the PLAY moment was composed (sources, provenance, attention, hash). */
export const V9CohesionInspector: React.FC<{ c: V9Cohesion; inputs: V9CohesionInputs; theme: any }> = ({ c, inputs, theme }) => {
  const [open, setOpen] = useState(false);
  return (
    <section aria-labelledby="v9c-lab-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} mt-4 text-xs`} data-testid="v9-cohesion-inspector">
      <div className="flex items-center gap-2">
        <h2 id="v9c-lab-h" className="font-bold text-sm">🧭 Gameplay Cohesion Inspector</h2>
        <span className="opacity-70">hash {c.hash} · focus {c.focus.source} · {inputs.actions.ranked.length} candidates · {inputs.events.length} events</span>
        <button type="button" className="ml-auto underline" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Hide' : 'Inspect'}</button>
      </div>
      {open && (
        <div className="mt-2 space-y-1">
          <div><b>Recommendation:</b> {c.recommended ? `${c.recommended.label} — ${c.recommended.strength} (${c.recommended.provenance.join(', ') || 'ranking only'})` : 'none'}</div>
          {c.recommended?.alternativeNote && <div><b>Alternative:</b> {c.recommended.alternativeNote}</div>}
          <div><b>Attention:</b> {c.attention.map(a => `${a.cls}: ${a.text}`).join(' | ') || 'none'}</div>
          <div><b>Surfaced keys (notification dedupe):</b> {c.surfacedKeys.length}</div>
          <div><b>End-turn context:</b> {c.endTurnWarnings.join(' | ') || 'none'}</div>
          <pre className="whitespace-pre-wrap break-words max-h-64 overflow-auto opacity-80">{JSON.stringify({ header: c.header, focus: c.focus, decision: c.decision, change: c.change, upcoming: c.upcoming }, null, 1)}</pre>
        </div>
      )}
    </section>
  );
};

/** INTELLIGENCE: the Strategic Brief + player-question navigation (not system names). */
export const V9StrategicBrief: React.FC<{ c: V9Cohesion; theme: any; strategyLine: string | null; extra: Array<{ label: string; text: string }> }> = ({ c, theme, strategyLine, extra }) => (
  <section aria-labelledby="v9-brief-h" className={`${theme.card} ${theme.border} border rounded-xl p-4 ${theme.shadow} text-sm space-y-1`} data-testid="v9-strategic-brief">
    <h2 id="v9-brief-h" className="font-bold text-lg">📋 Strategic Brief</h2>
    <div><span className="font-semibold">Your plan: </span>{strategyLine || c.focus.title}</div>
    <div><span className="font-semibold">Current situation: </span>{c.change ? c.change.text : (c.situation || []).join(' ')}</div>
    {c.recommended && <div><span className="font-semibold">Recommended: </span>{c.recommended.label} — {c.recommended.why}</div>}
    {c.recommended?.alternativeNote && <div className="opacity-90">{c.recommended.alternativeNote}</div>}
    {c.upcoming[0] && <div><span className="font-semibold">Upcoming: </span>{c.upcoming[0].text}</div>}
    {extra.map(x => <div key={x.label}><span className="font-semibold">{x.label}: </span>{x.text}</div>)}
  </section>
);

export const V9_INTEL_SECTIONS: Array<[string, string]> = [['ask', 'Ask'], ['learn', 'Learn'], ['situations', 'Situations'], ['strategy', 'Strategy'], ['situation', 'Situation'], ['world', 'World'], ['team', 'Team'], ['rivals', 'Rivals'], ['diplomacy', 'Diplomacy'], ['whatif', 'What-If']];
export const V9IntelNav: React.FC<{ onGo: (id: string) => void; onAsk: (q: string) => void; region: string | null }> = ({ onGo, onAsk, region }) => (
  <nav aria-label="Intelligence sections" className="flex flex-wrap gap-1.5 text-xs" data-testid="v9-intel-nav">
    {V9_INTEL_SECTIONS.map(([id, l]) => <button key={id} type="button" className="px-2.5 py-1 rounded-full border border-slate-500/50" onClick={() => (id === 'whatif' ? onAsk('What if I end my turn now?') : onGo(id))}>{l}</button>)}
    {region && <button type="button" className="px-2.5 py-1 rounded-full border border-teal-500/60" onClick={() => onAsk(`What's happening in ${region}?`)}>About {region}</button>}
  </nav>
);

// ---- V9 Gameplay Cohesion self-tests (deterministic fixtures; presentation only) -------------------------


