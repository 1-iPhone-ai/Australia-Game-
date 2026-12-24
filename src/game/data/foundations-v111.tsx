// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { AI_SAFETY_BUFFER, EXTERNAL_TERRITORIES, getBuiltinExpeditionTargets, MINIMUM_WAGER, REGIONS } from './regions-challenges-goods';
import {
  type ActionExecutionContext, type ActionPointActionId, calculateExpeditionPrepCost, canonicalStateFromLiveRuntime,
  checkExpeditionBeatChoiceRequirements, deliverContractObjectives, type ExpeditionRiskChoice, type GameAction, getRemainingActionPoints,
  isActorInTransit, reduceGameAction, type RelicSlot,
} from './types';
import { createDefaultCoPilotSettings, createDefaultGuardianAiSettings } from './default-settings';
import { type GameSettingsState, type SaveGameData } from '../saves/save-load-replay';
import { isCompetitiveModeSelection, isTeamModeSelection } from '../rules/actions-and-reducer';
import { type CoPilotSettings, type GuardianEvaluationContext } from '../rival/decision-systems';
import { contractAcceptBlocker, contractObjectivesDone, type CoPilotTakeoverSession, listRegionalContracts, SETTINGS_HUB_SECTION_INDEX } from '../assistants/guardian';
import { modifyActorRegionalStanding } from '../assistants/command-center';
import { type ContextualActionCandidate } from '../screens/play-experience';
import { getGILocationName, GI_STRAT_DROP, GI_STRAT_LOSS, type GIToken, type GIWorld } from '../advice/game-intelligence-2';
import { type TeamOSInputs } from '../advice/team-intelligence';
import { type GI3StrategyGoal } from '../advice/game-intelligence-3';
import { type V9Cohesion, v9CostOf } from '../advice/cohesion';
import { type ActiveDilemma, CONTRACT_TEMPLATE_BY_ID, DILEMMA_TEMPLATE_BY_ID, type DilemmaChoiceDef, type MatchContentState } from '../rules/scenarios-and-dilemmas';
import { regionDisplayName } from '../rival/opponent-mind';
import { isCanonicalActionRoutingV97 } from '../core/type-hardening';
import { fmtMoney, type SaveMigrationStepResult } from './foundations-v99';
import { v99IsRolledAction, v99PrimaryButtonLabel, v99ProjectExecutorActor } from '../advice/trustworthy-advice';
import { matchLengthInDays, rivalDisciplineActive, rivalGoalKind } from '../rival/match-flow';
import { readRulesVersion } from './foundations-v100';
import { v100RivalRaceChooserContext } from '../rules/rival-races';
import { V101_RULES_VERSION, v101RulesVersionForNewMatch } from './foundations-v101';
import { v101IsRecord } from '../rules/pay-and-challenge-balance';
import { v101WorldEntryGate } from '../world/world-layer-honesty';
import { v110SettingRoute } from '../screens/find-anything';
import { v116LocateRowInPage } from '../screens/clean-ups-v110';
// </imports>
// ============================================================================
// SECTION 20BX: V11.1 CORRECTNESS — THE MATCH'S RULES STAMP, THE SAVE RUNG, SMALL HELPERS OF THE REPAIRS
// ============================================================================
// V11.1 adds no features. Every message says what happened and every button does what it says (V12.0_MASTER_PLAN.md, P1).
// Most repairs change only what is shown or advised. Three change what can happen in a match (the world buttons act on the
// real player, paid dilemma options pay back, an approved teammate action is the one that runs); those apply only to a match
// stamped 1110 or later, so a match that was already running plays on as it was. Tests: tests/live (mounted game).
// ============================================================================


/** The rules a match started on V11.1 plays by: V10.1's, plus the three repairs named above. */
export const V111_RULES_VERSION = 1110;

/** True for a match started on V11.1 or later. */
export function isV111Match(gameState: unknown): boolean {
  const version = readRulesVersion(gameState);
  return version !== null && version >= V111_RULES_VERSION;
}

/** The stamp a new match gets: V11.1's, or V10.0's when the player chose the classic rules. */
export function v111RulesVersionForNewMatch(settings: { classicRulesV100?: unknown } | null | undefined): number {
  const stamp = v101RulesVersionForNewMatch(settings);
  return stamp === V101_RULES_VERSION ? V111_RULES_VERSION : stamp;
}

/** Rung for saves older than 11.1.0: such a save cannot carry a V11.1 stamp, so a stray one is brought back to V10.1's. */
export function migrateSaveTo1110(data: SaveGameData): SaveMigrationStepResult {
  const gs = data && data.gameState && typeof data.gameState === 'object' ? data.gameState as unknown as Record<string, unknown> : null;
  if (!gs || !isV111Match(gs)) return { data, changed: false };
  return { data: { ...data, gameState: { ...gs, rulesVersion: V101_RULES_VERSION } as unknown as SaveGameData['gameState'] }, changed: true };
}

/** What's New: the current release's entry. */
export const V112_CHANGELOG: readonly string[] = [
  'V11.2 - The same game, lighter and offline',
  'The game no longer needs the internet: its styles are built in',
  'The download is smaller, because the 3,216 built-in tests now live beside the game instead of inside it',
  'Nothing in a match changed: the same seed and the same moves give the same result as in V11.1'
];
/** V11.1's entry. */
export const V111_CHANGELOG: readonly string[] = [
  'V11.1 - What it says is what it does',
  'The Co-Pilot windows list the same moves as the play card, and a press does exactly what the line says.',
  'Opening and reading windows never rolls the dice of the match, so looking around cannot change what happens next.',
  'The Co-Pilot reports its own moves, with the real place, amount and result.',
  'After "Let Co-Pilot take this turn" you get control back in the mode you had before.',
  'Contracts, infrastructure projects, expeditions and relics now use your own cash, goods, actions and place. A press that cannot work says why and costs nothing. (New matches.)',
  'A region alarm now means that a rival can really take the region next turn: they stand there and have the money.',
  'A calm country no longer opens the match with alarms about crises that are not happening. (New matches.)',
  'A decision that costs money now brings something back: each option says before you choose what it pays, when, and what raises it. (New matches.)',
  'When you approve a move, that move runs. If it has become impossible you are told why and decide again. (New matches.)',
  'A strategy such as "hold Queensland and avoid Tasmania" is stored the way you wrote it.',
  'The question before the day ends names the actions you really have left. Three standing warnings are gone.',
  'With no action left, selling goods is suggested before the day ends.',
  'Help texts were checked against the rules one by one, and 39 statements were corrected.',
  'Every entry of Find Anything leads somewhere, "View Plan" opens the plan and "Change Goal" opens the goal.',
  'Developer tools have left the play page. They stay in the Lab.',
  'Paying for one more action checks first that the trip or the stake can be paid as well, and a risky challenge still asks its question afterwards.',
  'A match that ends early now books its last night: the income its messages announced is in the final account of both sides.',
];

// ---- V11.1: one move everywhere (repairs 1, 2 and 12) -----------------------------------------------------------------
// The two Co-Pilot windows listed canned plans ("craft, then sell, 85% confidence") and ran whatever legal move ranked first. They now list the Play card's
// own moves, in the card's order and with the card's cost, reason and button label, and a press takes the card's own path.

export interface V111AdviceMove { id: string; icon: string; title: string; why: string; cost: string; helps: string | null; risk: string | null; buttonLabel: string }

/** The card's recommended move, then its other useful options, then the remaining legal moves in rank order. */
export function v111AdviceMoves(view: { ranked?: ContextualActionCandidate[] } | null | undefined, cohesion: Pick<V9Cohesion, 'recommended' | 'useful'> | null | undefined, limit = 8): V111AdviceMove[] {
  const ranked = view?.ranked || [];
  const byId = (id: string) => ranked.find(c => c.id === id);
  const moves: V111AdviceMove[] = [];
  const rec = cohesion?.recommended || null;
  if (rec) moves.push({ id: rec.candidateId, icon: rec.icon, title: rec.label, why: rec.why, cost: rec.cost, helps: rec.helps, risk: rec.risk, buttonLabel: rec.doLabel || 'Do It' });
  (cohesion?.useful || []).forEach(u => moves.push({ id: u.candidateId, icon: u.icon, title: u.label, why: u.why, cost: u.cost, helps: byId(u.candidateId)?.benefit || null, risk: byId(u.candidateId)?.risk || null, buttonLabel: u.doLabel || 'Do It' }));
  ranked.filter(c => c.legal && c.execution?.kind !== 'end_turn').forEach(c => {
    if (!moves.some(m => m.id === c.id)) moves.push({ id: c.id, icon: c.icon, title: c.label, why: c.reasons[0] || c.description, cost: v9CostOf(c), helps: c.benefit, risk: c.risk, buttonLabel: v99PrimaryButtonLabel(c) });
  });
  return moves.slice(0, limit);
}

/** One listed move: what it is, why, what it costs, and a button that does exactly that. */
export const V111AdviceMoveRow: React.FC<{ move: V111AdviceMove; canAct: boolean; lead?: boolean; onDo: (id: string) => void }> = ({ move, canAct, lead, onDo }) => (
  <div className={`rounded-xl p-4 space-y-2 border ${lead ? 'bg-gradient-to-r from-slate-800/90 to-sky-950/60 border-sky-500/40' : 'bg-slate-800/80 border-slate-700'}`} data-testid="v111-advice-move" data-move-id={move.id}>
    {lead && <div className="text-xs font-bold text-sky-300 uppercase tracking-wider">Recommended move</div>}
    <div className="font-bold text-white text-base">{move.icon} {move.title}</div>
    <p className="text-xs text-gray-300">{move.why}</p>
    <p className="text-xs text-gray-400">Cost: {move.cost}{move.helps ? ` · Helps: ${move.helps}` : ''}{move.risk ? ` · Risk: ${move.risk}` : ''}</p>
    <button type="button" onClick={() => onDo(move.id)} disabled={!canAct} title={canAct ? undefined : 'Not available: it is not your turn (or the Co-Pilot is in control)'} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors shadow">{move.buttonLabel}</button>
  </div>
);

/** A free move that brings money in for certain: a sale, never borrowing and never a wager. */
export function v111EarnsForFree(a: ContextualActionCandidate): boolean {
  if (!a.legal || a.execution?.kind !== 'copilot_candidate' || Number(a.apCost) !== 0) return false;
  const c = a.execution.candidate as { expectedStateDelta?: { cashDelta?: number }; parameters?: Record<string, unknown> };
  return Number(c.expectedStateDelta?.cashDelta || 0) > 0 && !/loan|credit|borrow/.test(a.actionType) && !v99IsRolledAction(a.actionType, c.parameters);
}

/** With no action left, free money comes before "End Turn" (it had 1,000 points, so the advice ended the day with the goods unsold). */
export function v111FreeMoneyBeforeEndTurn(actionable: ContextualActionCandidate[]): void {
  const end = actionable.find(a => a.id === 'end_turn');
  if (!end) return;
  const free = actionable.filter(a => v111EarnsForFree(a) && a.relevance <= end.relevance).sort((a, b) => a.relevance - b.relevance || (a.id < b.id ? 1 : -1));
  free.forEach((a, i) => {
    const to = end.relevance + (i + 1) / (free.length + 1); // between "End Turn" and the Tourist's free retry, in their own order
    a.scoreBreakdown = [...(a.scoreBreakdown || []), { factor: 'Free money before the day ends', points: to - a.relevance }];
    a.relevance = to;
  });
}

// ---- V11.1: a borrowed turn is given back (repair 4) --------------------------------------------------------------------
// "Let Co-Pilot take this turn" switched the match to Rescue mode and left it there. The mode the player had is kept with the session and comes back when
// the session ends, however it ends; a save made meanwhile holds the player's own mode.

export interface V111ControlModeBefore {
  coPilot: { coPilotEnabled: boolean; authorityMode: CoPilotSettings['authorityMode']; automaticRescueEnabled: boolean };
  profile: GameSettingsState['smartSettingsProfile'];
  /** What the start switched to: a part that no longer reads like this was changed meanwhile, and that change stays. */
  borrowed: { authority: CoPilotSettings['authorityMode']; profileMode: unknown };
}

export function v111ControlModeBefore(settings: GameSettingsState, borrowed: GameSettingsState): V111ControlModeBefore | null {
  const before = settings.coPilotSettings || createDefaultCoPilotSettings(), after = borrowed.coPilotSettings || createDefaultCoPilotSettings();
  if (before.coPilotEnabled && before.authorityMode === after.authorityMode) return null; // already in this mode: nothing to give back
  return { coPilot: { coPilotEnabled: before.coPilotEnabled, authorityMode: before.authorityMode, automaticRescueEnabled: before.automaticRescueEnabled }, profile: settings.smartSettingsProfile, borrowed: { authority: after.authorityMode, profileMode: borrowed.smartSettingsProfile?.coPilotMode } };
}

export function v111GiveModeBack(settings: GameSettingsState, before: V111ControlModeBefore | null | undefined): GameSettingsState {
  if (!before) return settings;
  const authority = settings.coPilotSettings?.authorityMode === before.borrowed.authority, profile = settings.smartSettingsProfile?.coPilotMode === before.borrowed.profileMode;
  if (!authority && !profile) return settings;
  return { ...settings, ...(authority ? { coPilotSettings: { ...settings.coPilotSettings, ...before.coPilot } } : {}), ...(profile ? { smartSettingsProfile: before.profile } : {}) };
}

/** True while the session still has the player's turn (a paused one is waiting to go on). */
export function v111SessionHoldsTurn(session: CoPilotTakeoverSession | null | undefined): boolean {
  return Boolean(session && !['completed', 'terminated', 'interrupted', 'failed', 'disabled'].includes(session.status));
}

// ---- V11.1 repair 5: contracts, projects, expeditions and relics act for the real player ----
export type V111WorldButton = 'accept' | 'deliver' | 'fulfil' | 'fund' | 'launch' | 'node' | 'beat' | 'equip';
export interface V111WorldParams { contractId?: string; projectId?: string; amount?: number; targetId?: string; riskChoice?: ExpeditionRiskChoice; expeditionId?: string; choiceId?: string; relicId?: string; slot?: RelicSlot }
/** V11.1: the engine action behind each world button and its entry in the action cost table; `help` opens the "why is this blocked" card. */
export const V111_WORLD_BUTTONS: Readonly<Record<V111WorldButton, { type: string; ap: ActionPointActionId; label: string; help?: string; anyTurnBefore?: boolean }>> = {
  accept: { type: 'accept_regional_contract', ap: 'contract_accept', label: 'Accepting a contract', help: 'contract_accept' },
  deliver: { type: 'deliver_contract_objectives', ap: 'contract_objective', label: 'Contract delivery', help: 'contract_deliver' },
  fulfil: { type: 'fulfill_regional_contract', ap: 'contract_objective', label: 'Contract fulfilment', help: 'contract_fulfil' },
  fund: { type: 'invest_infrastructure_project', ap: 'infrastructure_project', label: 'Infrastructure funding' },
  launch: { type: 'startExpedition', ap: 'expedition_begin', label: 'Launching an expedition' },
  node: { type: 'resolve_expedition_node', ap: 'expedition_advance', label: 'Advancing an expedition', anyTurnBefore: true },
  beat: { type: 'resolve_expedition_beat_choice', ap: 'expedition_choice', label: 'An expedition decision', anyTurnBefore: true },
  equip: { type: 'equip_relic', ap: 'expedition_equipment', label: 'Equipping a relic', anyTurnBefore: true }
};
/** V11.1: said wherever an older match, which keeps its old rules, leaves the player's cash and goods alone. */
export const V111_OLD_WORLD_NOTE = 'This match began before version 11.1, where this button does not touch your cash or goods.';
/** V11.1: the only parts of the match these buttons may change; the rest of the engine's working copy never comes back. */
const V111_WORLD_SLICES: readonly string[] = ['regionalContracts', 'activeContractsByActor', 'infrastructureProjects', 'regionalDevLevels', 'activeExpeditions', 'expeditionRun', 'relicInventoryByActor', 'equippedRelicsByActor'];

/** V11.1: the match as an expedition rule reads it: with the real player and the known sites, neither of which the live match state holds. */
export function v111ExpeditionView(gs: any, actor: any): any {
  const id = String(actor?.id || 'player');
  return { ...gs, player: actor, actorsById: { ...(gs?.actorsById || {}), [id]: actor }, expeditionTargets: gs?.expeditionTargets || getBuiltinExpeditionTargets() };
}
function v111Bag(items: unknown): Record<string, number> {
  const bag: Record<string, number> = {};
  (Array.isArray(items) ? items : []).forEach(x => { bag[String(x)] = (bag[String(x)] || 0) + 1; });
  return bag;
}

/** V11.1: what a funding press really puts in: never more than the project still needs. */
export function v111FundAmount(project: any, wanted: number): number {
  return Math.min(Math.max(0, Math.floor(Number(wanted) || 0)), Math.max(0, Math.ceil(Number(project?.totalCost || 0) - Number(project?.totalInvestedMoney || 0))));
}
/** V11.1: the cash the next "Deliver / Progress" press pays in; the button names it, because it can be all the player has. */
export function v111DeliveryCash(contract: any, actor: any): number {
  const cash = Math.max(0, Math.floor(Number(actor?.money) || 0));
  return Math.min(cash, (contract?.objectives || []).reduce((sum: number, o: any) => sum + (o && !o.completed && o.type === 'invest_capital' && (!o.targetRegion || o.targetRegion === actor?.currentRegion) ? Math.max(0, Number(o.targetValue || 0) - Number(o.currentProgress || 0)) : 0), 0));
}
/** V11.1: the cash a world button takes, so the fee for an extra action is never charged when the thing itself cannot be paid. */
export function v111WorldPrice(button: V111WorldButton, p: V111WorldParams, gs: any, actor: any): number {
  if (button === 'fund') return v111FundAmount(gs?.infrastructureProjects?.[String(p.projectId)], Number(p.amount));
  const target = button === 'launch' ? v111ExpeditionView(gs, actor).expeditionTargets[String(p.targetId)] : null;
  return target ? calculateExpeditionPrepCost(target) : 0;
}

/** V11.1: why this button cannot act for this player now (null = it can); asked before anything is charged, so a refusal is free. */
export function v111WorldBlocker(button: V111WorldButton, p: V111WorldParams, gs: any, actor: any, settings: any): string | null {
  const id = String(actor?.id || 'player'); const cash = Math.floor(Number(actor?.money) || 0);
  if (button === 'accept' || button === 'deliver' || button === 'fulfil') {
    const c = listRegionalContracts(gs).find((x: any) => x.id === p.contractId);
    if (!c) return 'That contract is no longer offered.';
    const title = c.title || c.id;
    if (button === 'accept') return c.status !== 'available' ? `${title} is no longer open.` : v101WorldEntryGate(gs, settings, 'ask_accept_contract').reason || contractAcceptBlocker(c, actor, gs, settings);
    if (c.status !== 'active' || c.assignedActorId !== id) return `${title} is not one of your running contracts.`;
    if (button === 'fulfil') return contractObjectivesDone(c) ? null : 'Contract objectives are not complete yet.';
    const probe = deliverContractObjectives(JSON.parse(JSON.stringify(c)), JSON.parse(JSON.stringify(actor)), gs);
    const stay = (c.objectives || []).find((o: any) => o && !o.completed && o.type === 'maintain_presence');
    return probe.changed ? null : probe.notes[0] || (stay ? `${title}: a day counts when you end it in ${stay.targetRegion} (${Number(stay.currentProgress || 0)} of ${stay.targetValue} so far).` : 'Nothing to deliver yet.');
  }
  if (button === 'fund') {
    const gate = v101WorldEntryGate(gs, settings, 'faction_fund'); if (!gate.allowed) return gate.reason;
    const q = gs?.infrastructureProjects?.[String(p.projectId)];
    if (!q) return 'That project is not part of this match.';
    if (q.status === 'locked') return `${q.title || q.id} is closed: ${q.lockedReason || 'not yet open for investment'}.`;
    const price = v111WorldPrice(button, p, gs, actor);
    if (q.status === 'active' || q.status === 'completed' || price <= 0) return `${q.title || q.id} needs no more money.`;
    return cash < price ? `This takes ${fmtMoney(price)} and you have ${fmtMoney(cash)}. Nothing was spent.` : null;
  }
  if (button === 'launch') {
    const target = v111ExpeditionView(gs, actor).expeditionTargets[String(p.targetId)];
    if (!target) return 'That expedition site is not known in this match.';
    const price = v111WorldPrice(button, p, gs, actor), here = String(actor?.currentRegion || '');
    if (Object.values(gs?.activeExpeditions || {}).some((e: any) => e && e.actorId === id && e.expeditionTargetId === target.id && ['preparing', 'in_transit', 'exploring', 'fork_pending'].includes(e.status))) return `Your team is still out at ${target.name}.`;
    if (target.externalTerritoryId && here !== target.externalTerritoryId && (here === 'SYD' || EXTERNAL_TERRITORIES[here])) return `An expedition to ${target.name} cannot leave from ${here}. Return to the mainland first.`;
    return cash < price ? `The expedition to ${target.name} costs ${fmtMoney(price)} and you have ${fmtMoney(cash)}. Nothing was spent.` : null;
  }
  if (button === 'equip') return (gs?.relicInventoryByActor?.[id] || []).some((r: any) => r?.id === p.relicId) ? null : 'That relic is not in your collection.';
  const e = gs?.activeExpeditions?.[String(p.expeditionId)];
  if (!e) return 'That expedition is not part of this match.';
  if (e.actorId && String(e.actorId) !== id) return 'That is not your expedition.';
  if (button === 'node') return e.status === 'fork_pending' ? `The team waits for your decision: ${e.pendingBeat?.title || 'choose one of the options'}.` : ['preparing', 'in_transit', 'exploring'].includes(e.status) ? null : `This expedition is over (${e.status}).`;
  const choice = (e.pendingBeat?.choices || []).find((x: any) => x.id === p.choiceId);
  if (!choice) return 'There is nothing to decide on this expedition right now.';
  const needs = checkExpeditionBeatChoiceRequirements(v111ExpeditionView(gs, actor), id, String(p.expeditionId), choice);
  return needs.satisfied ? null : needs.unmetReasons[0] || 'This option is not open to you.';
}

/** V11.1: the message after a world button, read off what changed for this player and in the match, never off what was asked for. */
export function v111WorldText(button: V111WorldButton, p: V111WorldParams, was: any, now: any, actor: any, after: any, settings: any): string {
  const id = String(actor?.id || 'player'), cash = Math.round(Number(after?.money || 0) - Number(actor?.money || 0)), untouched = after === actor;
  const num = (n: unknown) => (Number(n) || 0).toLocaleString('en-AU');
  if (button === 'accept' || button === 'deliver' || button === 'fulfil') {
    const c0 = was?.regionalContracts?.[String(p.contractId)] || {}, c = now?.regionalContracts?.[String(p.contractId)] || {}; const title = c.title || p.contractId;
    if (button === 'accept') return `Contract accepted: ${title}. ${(c.objectives || []).map((o: any) => o.description).filter(Boolean).join('; ')}${c.turnsRemaining ? `, by the end of day ${Number(now.day || 1) + Number(c.turnsRemaining) - 1}` : ''}.`;
    const had = v111Bag(actor?.inventory), has = v111Bag(after?.inventory);
    const goods = Object.keys(had).filter(k => had[k] > (has[k] || 0)).map(k => `${had[k] - (has[k] || 0)} ${k}`).join(', ');
    const paid = untouched ? 0 : (c.objectives || []).reduce((sum: number, o: any, i: number) => sum + (o.type === 'invest_capital' ? Number(o.currentProgress || 0) - Number(c0.objectives?.[i]?.currentProgress || 0) : 0), 0);
    const gave = [goods && `Delivered ${goods}`, paid > 0 && `Paid in ${fmtMoney(paid)}`].filter(Boolean).join('. ');
    const boost = Number(c.rewards?.regionalStandingBoost || 0);
    if (c.status === 'completed') return `${gave ? `${gave}. ` : ''}Contract complete: ${title}. ${cash + paid > 0 ? `You were paid ${fmtMoney(cash + paid)}.` : 'Nothing was paid to you.'}${!untouched && boost > 0 && settings?.regionalStandingEnabled ? ` Standing in ${c.issuingRegionId} +${boost}.` : ''}`;
    return `${gave || 'Nothing was taken from you'}. ${title}: ${(c.objectives || []).map((o: any) => `${num(Math.min(Number(o.targetValue || 0), Number(o.currentProgress || 0)))} of ${num(o.targetValue)}`).join(', ')} done.`;
  }
  if (button === 'fund') {
    const q0 = was?.infrastructureProjects?.[String(p.projectId)] || {}, q = now?.infrastructureProjects?.[String(p.projectId)] || {}; const title = q.title || p.projectId;
    return `${cash < 0 ? `You invested ${fmtMoney(-cash)} in ${title}` : `${fmtMoney(Number(q.totalInvestedMoney || 0) - Number(q0.totalInvestedMoney || 0))} was recorded for ${title}, nothing was taken from your cash`}: ${fmtMoney(q.totalInvestedMoney)} of ${fmtMoney(q.totalCost)}.${q.status === 'active' ? ' It is fully funded and running.' : ''}`;
  }
  const sites = now?.expeditionTargets || getBuiltinExpeditionTargets();
  if (button === 'launch') return `Your expedition to ${sites[String(p.targetId)]?.name || p.targetId} has left. ${cash < 0 ? `It cost ${fmtMoney(-cash)}.` : 'It cost you nothing.'}`;
  if (button === 'equip') return `${now?.equippedRelicsByActor?.[id]?.[String(p.slot)]?.name || 'The relic'} is now in your ${p.slot} slot.`;
  const e0 = was?.activeExpeditions?.[String(p.expeditionId)] || {}, e = now?.activeExpeditions?.[String(p.expeditionId)] || {}; const name = sites[e.expeditionTargetId]?.name || e.expeditionTargetId;
  const relics = (e.collectedRelics || []).slice((e0.collectedRelics || []).length).map((r: any) => r?.name).filter(Boolean).join(', ');
  const money = `${cash > 0 ? ` You were paid ${fmtMoney(cash)}.` : cash < 0 ? ` It cost you ${fmtMoney(-cash)}.` : e.status === 'completed' ? ' Nothing was paid to you.' : ''}${relics ? ` Found: ${relics}.` : ''}`;
  if (button === 'beat') { const picked = (e0.pendingBeat?.choices || []).find((x: any) => x.id === p.choiceId); return `${picked?.title || 'Decision made'}. ${e.logEntries?.[e.logEntries.length - 1]?.description || ''}${e.status === 'aborted' ? ' The team turned back.' : ''}${money}`.replace(/\s+/g, ' ').trim(); }
  if (e.status === 'fork_pending') return `${name}: the team waits for your decision: ${e.pendingBeat?.title || 'choose one of the options'}.${money}`;
  if (e.status === 'completed') return `The expedition to ${name} is home.${money}`;
  const lost = cash <= 0 && Number(e.collectedMoney) > 0 ? ` The ${fmtMoney(e.collectedMoney)} it had found is lost.` : '';
  if (e.status === 'failed') return `The expedition to ${name} failed.${lost || ' It brings nothing back.'}${money}`;
  if (e.status === 'aborted') return `The expedition to ${name} turned back: its supplies ran out.${lost}${money}`;
  return `The expedition to ${name} goes on: ${fmtMoney(e.collectedMoney)} found so far, paid out when it comes home.${money}`;
}

export interface V111WorldOutcome { ok: boolean; text: string; world: Record<string, unknown>; player: Record<string, unknown> | null; xp: number }
/** V11.1: runs one world button through the engine for the real player and hands back only what changed. An older match keeps the bare state it always ran on. */
export function v111RunWorldButton(button: V111WorldButton, p: V111WorldParams, gs: any, actor: any, rival: any, settings: any, apCost: number): V111WorldOutcome {
  const def = V111_WORLD_BUTTONS[button], id = String(actor?.id || 'player'), teamId = actor?.teamId || 'team_player';
  const real = isV111Match(gs) || (button === 'launch' && isCanonicalActionRoutingV97(settings));
  const why = v111WorldBlocker(button, p, gs, actor, settings);
  const refused = (text: string): V111WorldOutcome => ({ ok: false, text, world: {}, player: null, xp: 0 });
  if (real && why) return refused(why);
  // A beaten team retreats to where its owner stands; without an origin the engine would move the player to New South Wales.
  const acting = real && (button === 'node' || button === 'beat') ? { ...actor, committedOriginRegion: actor?.committedOriginRegion || actor?.currentRegion } : actor;
  const input: any = real ? { gameState: gs, player: acting, aiPlayer: rival, actorsById: { ...(gs?.actorsById || {}), [id]: acting, player: acting, ...(rival ? { ai: rival } : {}) }, gameSettings: settings }
    : button === 'accept' ? { ...gs, gameSettings: settings } : gs;
  const type = button === 'launch' && !real ? 'start_expedition' : def.type;
  const amount = button === 'fund' ? (real ? v111WorldPrice(button, p, gs, actor) : p.amount) : undefined;
  const was: any = canonicalStateFromLiveRuntime(input);
  const res = reduceGameAction(input, { type, actorId: id, teamId, ...(p.contractId ? { item: p.contractId } : {}), ...(amount !== undefined ? { investmentAmount: amount } : {}), parameters: { ...p, ...(amount !== undefined ? { amount } : {}) } } as GameAction, { active: true, operation: type, actorId: id, teamId } as ActionExecutionContext);
  if (!res?.success || !res.nextState) return refused(real ? 'Nothing happened: this is not possible right now.' : `${why || 'Nothing happened.'} ${V111_OLD_WORLD_NOTE}`);
  const now: any = res.nextState;
  if (!real) return { ok: true, text: `${v111WorldText(button, p, was, now, actor, actor, settings)}${button === 'equip' ? '' : ` ${V111_OLD_WORLD_NOTE}`}`, world: now, player: null, xp: 0 };
  const world: Record<string, unknown> = {};
  V111_WORLD_SLICES.forEach(k => { if (JSON.stringify(now[k]) !== JSON.stringify(was[k])) world[k] = now[k]; });
  // The engine's working copy carries no standing, so what it shows there is the change alone; a contract's standing reward is added here.
  let standing = gs?.standingPerActor;
  Object.entries((now.standingPerActor || {}) as Record<string, Record<string, number>>).forEach(([who, map]) => Object.entries(map || {}).forEach(([region, d]) => { standing = modifyActorRegionalStanding(standing || {}, who, region, Number(d) - Number(was.standingPerActor?.[who]?.[region] || 0)); }));
  const c0 = was.regionalContracts?.[String(p.contractId)], c1 = now.regionalContracts?.[String(p.contractId)];
  if (c1?.status === 'completed' && c0?.status !== 'completed' && !now.standingPerActor && Number(c1.rewards?.regionalStandingBoost) > 0) standing = modifyActorRegionalStanding(standing || {}, id, c1.issuingRegionId, Number(c1.rewards.regionalStandingBoost));
  if (standing !== gs?.standingPerActor) world.standingPerActor = standing;
  const after = now.actorsById?.[id] || now.player;
  const player = v99ProjectExecutorActor(acting, after);
  const xp = Math.max(0, Number(after?.xp || 0) - Number(actor?.xp || 0));
  // Actions are charged by the cost table, not by the engine's floor of one for a type it does not list; experience goes through the player's own level-up rule.
  delete player.xp; delete player.actionsUsedThisTurn; delete player.actionPoints;
  if (apCost > 0) { player.actionsUsedThisTurn = (Number(actor?.actionsUsedThisTurn) || 0) + apCost; if (typeof actor?.actionPoints === 'number') player.actionPoints = Math.max(0, actor.actionPoints - apCost); }
  return { ok: true, text: v111WorldText(button, p, was, now, actor, after, settings), world, player, xp };
}


// ---- V11.1 repair 8: what the price of a decision brings back ----
/** V11.1: per dollar paid, `back` comes back for certain and `perWin` for each challenge won in that region in the days after. Careful options are the safe ones, growth options need you to play there; each breaks even at about two wins (measured over 960 simulated matches). */
export const V111_DILEMMA_RETURNS: ReadonlyArray<{ back: number; perWin: number; options: readonly string[] }> = [
  { back: 0.9, perWin: 0.08, options: ['qld_export_capacity_crunch.partnership', 'net_extend_or_reinforce.reinforce', 'wa_diversify.diversify', 'vic_automation_employment.retrain', 'sa_energy_vs_water.water', 'drought_allocation.infrastructure', 'mining_vs_environment.mediate', 'cap_workforce_transition.transition', 'cap_compute_energy_demand.grid', 'cap_renewable_curtailment.store', 'tas_conservation_growth.eco_tourism', 'act_research_priorities.energy'] },
  { back: 0.75, perWin: 0.13, options: ['ind_input_crunch.alternative', 'wa_diversify.hedge', 'vic_tech_power.grid_first', 'sa_energy_vs_water.split', 'nt_frontier_investment.logistics', 'green_transition_follow_up.follow'] },
  { back: 0.6, perWin: 0.19, options: ['qld_export_capacity_crunch.automated', 'net_extend_or_reinforce.extend', 'ind_input_crunch.main_corridor', 'vic_automation_employment.automate', 'sa_energy_vs_water.renewables', 'nt_frontier_investment.commit', 'post_crisis_rebuild.fast', 'boom_overheat.capacity'] }
];
/** V11.1: the two options that promise cheaper access also halve the fare into their region for the same days. */
export const V111_HALF_FARE_OPTIONS: readonly string[] = ['wa_diversify.hedge', 'nt_frontier_investment.logistics'];
export const V111_DEAL_DAYS = 8, V111_DEAL_WINS = 5;
/** V11.1: kept with the decision in the match (and so in its save); `paid` is written the moment it is paid, once. */
export interface V111Deal { payDay: number; back: number; perWin: number; maxWins: number; winsBefore: number; paid?: number }

const v111RegionName = (code: string): string => REGIONS[code]?.name || code || 'Australia';
const v111WinsIn = (gs: any, region: string, actorId: string): number => (Array.isArray(gs?.challengeCompletions) ? gs.challengeCompletions : []).filter((e: any) => e && String(e.playerId) === actorId && e.region === region).length;
export const v111DealWins = (deal: V111Deal, region: string, gs: any, actorId: string): number => Math.max(0, Math.min(Number(deal.maxWins) || 0, v111WinsIn(gs, region, actorId) - (Number(deal.winsBefore) || 0)));
export const v111ChoiceCost = (c: DilemmaChoiceDef): number => c.effects.reduce((sum, e) => sum + (e.k === 'cash' ? Math.max(0, -e.amount) : 0), 0);

/** V11.1: what this paid option brings back, or null when nothing does: an older match, or no day left on which it could be paid. */
export function v111DilemmaDeal(gs: any, settings: any, d: ActiveDilemma, c: DilemmaChoiceDef, actorId: string): V111Deal | null {
  const cost = v111ChoiceCost(c); const day = Number(gs?.day || 1);
  const payDay = Math.min(day + V111_DEAL_DAYS, matchLengthInDays(Number(settings?.totalDays || 0)));
  const terms = V111_DILEMMA_RETURNS.find(t => t.options.includes(`${d.templateId}.${c.id}`));
  if (!isV111Match(gs) || !terms || cost <= 0 || payDay <= day) return null;
  const tens = (x: number) => Math.round(x / 10) * 10;
  return { payDay, back: tens(cost * terms.back), perWin: tens(cost * terms.perWin), maxWins: V111_DEAL_WINS, winsBefore: v111WinsIn(gs, d.regionId, actorId) };
}
/** V11.1: the cheaper fares of a logistics option, as an ordinary regional event that runs out on the pay day. */
export function v111HalfFares(d: ActiveDilemma, c: DilemmaChoiceDef, deal: V111Deal | null, day: number): any[] {
  if (!deal || !V111_HALF_FARE_OPTIONS.includes(`${d.templateId}.${c.id}`)) return [];
  return [{ id: `v111_${d.id}`, name: c.label, region: d.regionId, duration: deal.payDay - day, remainingDays: deal.payDay - day, effect: { travelCost: 0.5 }, description: `Trips to ${v111RegionName(d.regionId)} cost half, by your decision.` }];
}

/** V11.1: what choosing this option does in this match, in full. Side systems (standing, stability, contracts, projects) are named only where they are switched on; elsewhere the choice does not reach them. */
export function v111ChoiceLines(gs: any, settings: any, d: ActiveDilemma, c: DilemmaChoiceDef, actorId: string): string[] {
  const where = v111RegionName(d.regionId); const cost = v111ChoiceCost(c); const deal = v111DilemmaDeal(gs, settings, d, c, actorId);
  const signed = (n: number) => `${n < 0 ? '−' : '+'}${Math.abs(n)}`; const lines: string[] = [];
  if (deal) lines.push(`Pays back ${fmtMoney(deal.back)} on day ${deal.payDay}, plus ${fmtMoney(deal.perWin)} for each challenge you win in ${where} before then (up to ${deal.maxWins}).`);
  if (v111HalfFares(d, c, deal, 0).length) lines.push(`Trips to ${where} cost ${settings?.challengeApproachesEnabled === true ? 'about ' : ''}half until then, for your rival too.`);
  if (cost > 0 && !deal) lines.push(`This is a gift: it costs ${fmtMoney(cost)}, and no cash, goods, cheaper trips or better odds come back.`);
  c.effects.forEach(e => {
    if (e.k === 'standing' && settings?.regionalStandingEnabled) lines.push(`Your standing in ${where}: ${signed(e.delta)}.`);
    else if (e.k === 'stability' && settings?.publicStabilityEnabled) lines.push(`Stability in ${where}: ${signed(e.delta)} a day for ${e.turns} days.`);
    else if (e.k === 'offer_contract' && settings?.regionalContractsEnabled && CONTRACT_TEMPLATE_BY_ID[e.templateId]) lines.push(`Brings you a contract offer: ${CONTRACT_TEMPLATE_BY_ID[e.templateId].title}.`);
    else if (e.k === 'lock_project' && settings?.stateInfrastructureEnabled && gs?.infrastructureProjects?.[e.projectId]?.status === 'unlocked') lines.push(`Rules out a project: ${gs.infrastructureProjects[e.projectId].title}.`);
  });
  return lines.length ? lines : ['Your cash, goods, trips and odds stay as they are.'];
}

/** V11.1: how an earlier paid decision stands ('' when nothing is owed or was paid). */
export function v111DecisionNote(r: MatchContentState['resolved'][number], gs: any, actorId: string): string {
  if (!r.deal) return '';
  if (r.deal.paid !== undefined) return ` (paid you ${fmtMoney(r.deal.paid)} on day ${r.deal.payDay})`;
  const wins = v111DealWins(r.deal, r.regionId, gs, actorId);
  return ` (pays you ${fmtMoney(r.deal.back)} on day ${r.deal.payDay}, plus ${fmtMoney(wins * r.deal.perWin)} for ${wins} of ${r.deal.maxWins} challenges won in ${v111RegionName(r.regionId)} so far)`;
}
/** V11.1: the decisions that pay out today or should have by now, with the message that says how the sum came about. */
export function v111DueDeals(gs: any, actorId: string): Array<{ id: string; pay: number; text: string }> {
  const day = Number(gs?.day || 1);
  return (Array.isArray(gs?.contentState?.resolved) ? gs.contentState.resolved as MatchContentState['resolved'] : []).flatMap(r => {
    if (!r?.deal || r.deal.paid !== undefined || !(Number(r.deal.payDay) <= day)) return [];
    const wins = v111DealWins(r.deal, r.regionId, gs, actorId); const back = Math.max(0, Number(r.deal.back) || 0); const extra = wins * Math.max(0, Number(r.deal.perWin) || 0);
    const label = DILEMMA_TEMPLATE_BY_ID[r.templateId]?.choices.find(c => c.id === r.choiceId)?.label || 'Your decision';
    return [{ id: String(r.id), pay: back + extra, text: wins ? `${label} paid you ${fmtMoney(back + extra)}: ${fmtMoney(back)} as agreed and ${fmtMoney(extra)} for ${wins} challenge${wins === 1 ? '' : 's'} won in ${v111RegionName(r.regionId)}.` : `${label} paid you ${fmtMoney(back)} as agreed. You won no challenge in ${v111RegionName(r.regionId)}, so nothing was added.` }];
  });
}
/** V11.1: the match's content with these decisions marked as paid. */
export function v111MarkPaid(contentState: any, due: Array<{ id: string; pay: number }>): any {
  if (!contentState || !Array.isArray(contentState.resolved)) return contentState;
  return { ...contentState, resolved: contentState.resolved.map((r: any) => { const x = due.find(y => y.id === r?.id); return x && r.deal && r.deal.paid === undefined ? { ...r, deal: { ...r.deal, paid: x.pay } } : r; }) };
}

/** True for a crisis that is happening now. Every match carries the four preset chains as "inactive", and the chains of a switched-off system stand still; neither is an emergency. */
export function v111CrisisIsLive(chain: any, settings?: { dynamicCrisisChainsEnabled?: boolean } | null): boolean {
  return Boolean(chain) && (!settings || Boolean(settings.dynamicCrisisChainsEnabled)) && ['active', 'triggered', 'escalated'].includes(String(chain.status || 'active').toLowerCase());
}

/** Where a crisis is: its chain names the regions in `affectedRegions` (the panels wrote "QLD" for every crisis). */
export function v111CrisisRegions(chain: any, valid: ReadonlySet<string>): string[] {
  const named: string[] = Array.isArray(chain?.affectedRegions) ? chain.affectedRegions.map(String) : [];
  const regions = named.includes('ALL') ? [...valid] : named.filter(r => valid.has(r));
  return regions.length ? regions : chain?.targetRegion && valid.has(String(chain.targetRegion)) ? [String(chain.targetRegion)] : ['QLD'];
}

/** Living Regions on the household scale. Every region opens at economy 36, development 12 and infrastructure 15; read raw, an untouched and quiet country was "stressed" with "scarce" jobs. Its opening level counts as ordinary here; 0 stays 0 and 100 stays 100. */
export function v111RegionsForHouseholds(living: any): any {
  if (!living?.regions) return living || null;
  const scale = (score: unknown, opening: number, ordinary: number): number | undefined => (typeof score !== 'number' || !Number.isFinite(score) ? undefined
    : score <= opening ? ordinary * Math.max(0, score) / opening : ordinary + (100 - ordinary) * (Math.min(100, score) - opening) / (100 - opening));
  return { ...living, regions: Object.fromEntries(Object.entries<any>(living.regions).map(([code, r]) => {
    const score = scale(r?.economy?.score, 36, 56);
    const band = score === undefined ? r?.economy?.band : score < 33 ? 'depressed' : score < 48 ? 'weak' : score < 64 ? 'moderate' : score < 79 ? 'strong' : 'booming';
    return [code, { ...r, economy: { ...r?.economy, score, band }, development: { ...r?.development, score: scale(r?.development?.score, 12, 54) }, infrastructure: { ...r?.infrastructure, quality: scale(r?.infrastructure?.quality, 15, 58) } }];
  })) };
}

/** Where this match's rivals stake money: `regionId` null = in the region they stand in, a code = only in the region of an open Rival Race; null as a whole = nowhere. `keeps` = the cash they hold back. */
export type V111RivalStakes = { regionId: string | null; keeps: number } | null;
/** What a region the player holds risks. next_turn: a rival stands there and can pay. later: it has to travel or earn first (`short` = what it lacks of the price). unknown: hidden by fog of war. none: rivals do not go after it in this match. */
export interface V111RegionRisk { code: string; when: 'next_turn' | 'later' | 'unknown' | 'none'; cost: number; short: number; rival: { id: string; name: string; money: number | null; location: string | null } | null }

/** The rivals' own public rule. The solo rival has no stake on its menu unless the goal is regions (refineRivalCandidates) or a race is about one (rivalRaceRefine). Team rivals took 0 of 223 regions they stood in and could pay for on other goals, 90 of 99 on a regions goal. */
export function v111RivalStakes(gameState: any, settings: any): V111RivalStakes {
  const mode = gameState?.selectedMode, team = isTeamModeSelection(mode);
  if (!isCompetitiveModeSelection(mode) || settings?.negotiationMode === true) return null;
  if (mode !== 'grand_tour' && rivalGoalKind(settings?.winCondition) === 'regions' && (team || rivalDisciplineActive(gameState))) return { regionId: null, keeps: team ? 0 : AI_SAFETY_BUFFER };
  const race = v100RivalRaceChooserContext(gameState, null, settings)?.race;
  return race?.kind === 'stake_region' && race.regionId ? { regionId: race.regionId, keeps: AI_SAFETY_BUFFER } : null;
}

/** The one answer to "could this region change hands on the rivals' next turn", from what the player may know (null money or location = hidden). In 480 live states a rival that stood there and could keep its $600 took 101 of 102, one that could pay but not keep it 6 of 15, one that had to travel first 21 of 748. */
export function v111RegionRisk(code: string, cost: number, rivals: ReadonlyArray<{ id: string; name: string; money: number | null; location: string | null }>, stakes: V111RivalStakes): V111RegionRisk {
  const out = (when: V111RegionRisk['when'], rival: V111RegionRisk['rival'], short = 0): V111RegionRisk => ({ code, when, cost, short, rival });
  if (!stakes || (stakes.regionId !== null && stakes.regionId !== code) || !rivals.length) return out('none', null);
  const need = cost + stakes.keeps, known = rivals.filter(r => r.money !== null && r.location !== null).sort((a, b) => Number(b.money) - Number(a.money));
  const here = known.find(r => r.location === code);
  if (here && Number(here.money) >= need) return out('next_turn', here);
  if (known.length < rivals.length) return out('unknown', rivals.find(r => !known.includes(r)) || null);
  const nearest = here || known[0];
  return out('later', nearest, Math.max(0, cost - Number(nearest.money)));
}
/** The same for a region of the adviser's world. `rivalStakes: 'cash'` is the rule before 11.1 (any rival with the money, wherever it is): only for what advice steers in a match that began before 11.1. */
export function v111WorldRegionRisk(world: GIWorld, code: string): V111RegionRisk {
  const r = world.regions[code], cashOnly = world.rivalStakes === 'cash';
  const goal = world.win?.id === 'regions' && !world.negotiationMode ? { regionId: null, keeps: world.isTeamMode ? 0 : AI_SAFETY_BUFFER } : null;
  const stakes = world.rivalStakes === 'cash' ? { regionId: null, keeps: 0 } : world.rivalStakes === undefined ? goal : world.rivalStakes;
  const rivals = world.actors.filter(a => a.relation === 'rival').map(a => ({ id: a.id, name: a.name, money: a.visible ? a.money : null, location: a.visible ? (cashOnly ? code : a.location) : null }));
  return v111RegionRisk(code, r?.rivalCostToControl ?? 0, rivals, r?.controlledByPlayer && r.rivalCostToControl !== null ? stakes : null);
}
/** A rival that stands there and has the price, but not yet its reserve on top: it took 6 of 15 such regions. */
export const v111SoonAtRisk = (r: V111RegionRisk): boolean => r.when === 'later' && r.rival?.location === r.code && !r.short;
/** The most urgent first, then the cheapest to take. */
export function v111ByUrgency(a: V111RegionRisk, b: V111RegionRisk): number {
  const rank = (r: V111RegionRisk) => ({ next_turn: 0, unknown: 1, later: r.rival?.location === r.code ? 2 : 3, none: 4 }[r.when]);
  return rank(a) - rank(b) || a.cost - b.cost || a.code.localeCompare(b.code);
}
/** Every region the player holds, the most urgent first. */
export function v111WorldRegionRisks(world: GIWorld): V111RegionRisk[] {
  return Object.values(world.regions).filter(r => r.controlledByPlayer).map(r => v111WorldRegionRisk(world, r.code)).sort(v111ByUrgency);
}
/** The same for what Team Intelligence shows (its planner only asks whether an opponent has the cash, and is left alone: it plays the teammates). */
export function v111TeamRegionRisks(inputs: TeamOSInputs): V111RegionRisk[] {
  const stakes = inputs.rivalStakes !== undefined ? inputs.rivalStakes : inputs.win?.metric === 'regions' ? { regionId: null, keeps: 0 } : null;
  const rivals = inputs.opponents.map(o => ({ id: o.id, name: o.name, money: o.visible ? o.money : null, location: o.visible ? o.location : null }));
  return inputs.regions.filter(r => r.controlledByTeam && r.opponentCostToTake !== null).map(r => v111RegionRisk(r.code, r.opponentCostToTake as number, rivals, stakes)).filter(r => r.when !== 'none').sort(v111ByUrgency);
}
/** The sentence every adviser uses for it (no full stop). */
export function v111RegionRiskText(risk: V111RegionRisk, name: string): string {
  const who = risk.rival?.name || 'your rival', price = fmtMoney(risk.cost), cash = Number(risk.rival?.money), at = risk.rival?.location || '';
  if (risk.when === 'next_turn') return `${name} could change hands on ${who}'s next turn: ${who} is there with ${fmtMoney(cash)} and needs ${price} to take it`;
  if (risk.when === 'unknown') return `It is unknown whether ${name} could change hands next turn: ${who}'s cash and position are hidden, and taking it costs ${price}`;
  if (risk.when === 'none') return `${name} is not at risk: rivals do not go after it in this match`;
  if (at === risk.code) return risk.short ? `${name} cannot be taken yet: ${who} is there with ${fmtMoney(cash)}, and taking it costs ${price}`
    : `${name} could change hands soon: ${who} is there with ${fmtMoney(cash)}, enough for the ${price} it costs, but it keeps ${fmtMoney(AI_SAFETY_BUFFER)} back and has to earn first`;
  return `${name} is unlikely to change hands next turn: ${who} is in ${REGIONS[at]?.name || at}, so it has to travel first${risk.short ? `, and it cannot pay the ${price} yet` : ` (it has the ${price} this takes)`}`;
}
/** The amounts in that sentence, for the answer checker. */
export const v111RegionRiskNumbers = (risk: V111RegionRisk): number[] => [risk.cost, Number(risk.rival?.money) || 0, AI_SAFETY_BUFFER];

/** The words of a strategy sentence with each way of saying "leave it out" turned into one verb: "stay out of", "steer clear of", "leave X alone", "give X a miss" become "avoid"; "let go of", "give up on" become "drop"; the rest of the phrase becomes "". Read word by word, "stay" and "keep" in them meant "hold on to it". */
export function v111AvoidWords(toks: ReadonlyArray<GIToken>): string[] {
  const out = toks.map(t => t.t), inName = (j: number) => toks[j]?.entity?.kind === 'region' || /^(and|or|the)$/.test(toks[j]?.t || '');
  const fold = (at: number, phrase: string, verb: string) => phrase.trim().split(' ').forEach((_w, k) => { out[at + k] = k ? '' : verb; });
  toks.forEach((_, i) => {
    const rest = `${out.slice(i).join(' ')} `;
    const avoid = /^(?:(?:stay|staying|stays|keep|keeping|steer|steering|get|getting) (?:well |right |far )?(?:out of|away from|clear of|off)|hands off|(?:rule|ruling) out|do nothing (?:in|about|with|for)) /.exec(rest);
    const drop = /^(?:(?:never|do not) mind|(?:give|giving) up(?: on)?|let go of|letting go of|(?:leave|leaving) out|pass on|stop caring about) /.exec(rest);
    if (avoid || drop) { fold(i, (avoid || drop)![0], avoid ? 'avoid' : 'drop'); return; }
    if (!/^(leave|leaving|keep|keeping|give|giving)$/.test(out[i]) || !inName(i + 1)) return;
    let end = i + 1;
    while (inName(end)) end += 1;
    const after = (/^give?/.test(out[i]) ? /^(?:up|a (?:miss|pass|wide berth)) / : /^(?:alone|out|aside|be|for now|for the moment) /).exec(`${out.slice(end).join(' ')} `);
    if (!after && !(end === toks.length && /^leav/.test(out[i]))) return; // "leave X alone", "keep X out of it", "give X a miss", "leave X"
    out[i] = 'avoid';
    if (after) fold(end, after[0], '');
  });
  return out;
}
/** A place ruled out without such a verb: "not X", "no X", "without touching X", "I don't want X", "stop chasing X", "X is off limits", "X must be avoided", "X can wait". `lead` = the clause up to the place, `tail` = after it, `listTail` = after the whole list it stands in. */
export function v111RuledOut(lead: string, tail: string, listTail: string): boolean {
  const small = '(?:the|to|in|into|for|at|on|near|any|about|with|after|want|wanting|need|care|caring|bother|bothering|interest|interested|travel|travelling|traveling|visit|visiting|enter|entering|touch|touching|invest|investing|spend|spending|waste|wasting|deposit|put|money|cash|time|anything|foot|set|setting|even|ever)';
  if (new RegExp(` (?:not|no|never|without|except|excluding|neither|nor)(?: ${small})* $`).test(lead) && !/ (?:am|is|are|was|were) not (?:in|at) $/.test(lead)) return true;
  const stopped = / (?:stop|quit|cease|no more|done with|enough of) (?:(\w+ing) )?(?:(?:the|to|in|at|on|about|with|for|after) )*$/.exec(lead);
  if (stopped && !/ (?:not|never) (?:stop|quit|cease) /.test(lead) && !GI_STRAT_LOSS.test(stopped[1] || '') && !GI_STRAT_DROP.test(stopped[1] || '')) return true;
  const be = '(?:(?:is|are|must|should|has|have|can|will|to|be|gets?|stays?|now|best|better) )*';
  const over = new RegExp(`^ ${be}(?:avoided|dropped|skipped|ignored|abandoned|forgotten|excluded|sacrificed|off limits|off the table|not (?:worth it|important|an option|a (?:target|priority|goal))) |^ (?:is|are|stays?) out |^ (?:can|could|will|must|should|has to|have to) wait |^ (?:to )?(?:avoid|skip|ignore|drop|no|nope|never) $`);
  return over.test(tail) || over.test(listTail);
}
/** A strategy that only holds regions has no finish line: with every region safe it goes on, and what it leaves alone stays left alone. */
export const v111OnlyHolding = (goals: ReadonlyArray<Pick<GI3StrategyGoal, 'status'>>): boolean => goals.length > 0 && goals.every(g => g.status === 'maintained');
/** "a, b and c". */
export const v111AndList = (items: string[]): string => items.join(', ').replace(/, ([^,]*)$/, ' and $1');
/** Region codes as names: "Tasmania and Victoria". */
export const v111NameList = (codes: string[]): string => v111AndList(codes.map(c => getGILocationName(c) || c));

// ---- V11.1: what Guardian is told ----
/** Guardian may not make up a price, an upkeep or a duration. What it tells a person is right in every match; what it lets a helper do (Co-Pilot, automation) changes only in a match with the new rules. */
export const v111GuardianKnowsOnlyFacts = (context: Pick<GuardianEvaluationContext, 'source' | 'gameState'>): boolean => context.source === 'human_direct' || isV111Match(context.gameState);
/** The actions somebody can really still use: none while travelling, none when nobody is known. Without an action limit this is Infinity. */
export const v111GuardianActions = (actor: any, settings: any): number => (actor && !isActorInTransit(actor) ? getRemainingActionPoints(actor, settings) : 0);
/** What the play screen tells Guardian about the player, read from the match. A price, a destination or a duration that nobody has chosen is left out, not guessed. */
export function v111GuardianContext(gameState: any, player: any, settings: GameSettingsState, actionType: string): GuardianEvaluationContext {
  const actorId = String(player.id || 'player');
  const mine = listRegionalContracts(gameState).filter(c => c.status === 'active' && c.assignedActorId === actorId && !contractObjectivesDone(c));
  return {
    settings: settings.guardianAiSettings || createDefaultGuardianAiSettings(), gameState, actorId, actionType, actionPayload: {}, source: 'human_direct',
    day: gameState.day || 1, turn: gameState.turnCounter || 1, currentActionTokens: v111GuardianActions(player, settings), currentCash: player.money,
    activeContracts: mine.map(c => String(c.id)), activeExpeditions: [], activePlans: [], isReplay: false
  };
}

/** V11.1: where the rows of a settings section went that has no heading of its own any more: the first of them that is on the page, or the Teams gate. */
export function v111LocateSectionInPage(sectionId: string): HTMLElement | null {
  for (const key of SETTINGS_HUB_SECTION_INDEX.find(s => s.id === sectionId)?.fieldKeys || []) {
    const home = v110SettingRoute(key);
    const row = document.getElementById(`settings-field-${key}`) || v116LocateRowInPage(key, home.kind === 'settings' ? home.section : sectionId);
    if (row) return row;
  }
  return null;
}

/** V11.1: names a teammate's proposal by what it is about, without amounts or the adviser's notes, so a "no" still counts after the cash has changed. */
export function v111ProposalMark(decision: unknown): string {
  const d: Record<string, unknown> = v101IsRecord(decision) ? decision : {};
  const data: Record<string, unknown> = v101IsRecord(d.data) ? d.data : {};
  const named = Object.keys(data).filter(key => key !== 'reason' && typeof data[key] === 'string').sort().map(key => `${key}=${String(data[key])}`);
  if (v101IsRecord(data.challenge)) named.push(`challenge=${String(data.challenge.name)}`);
  if (Array.isArray(data.purchases)) named.push(`goods=${data.purchases.map(p => (v101IsRecord(p) ? String(p.resource) : '')).join('+')}`);
  return `v111 ${String(d.type)} ${named.join(' ')}`.trim();
}

/** V11.1: in plain words, why an approved teammate action can no longer run as it was shown; null when it still can. */
export function v111ApprovalProblem(c: { askedInRegion?: string | null; regionNow: string; cash: number; price: number | null; limit: number | null }): string | null {
  const dollars = (n: number) => `$${Math.round(n).toLocaleString('en-AU')}`;
  if (c.askedInRegion && c.askedInRegion !== c.regionNow) return `it was proposed in ${regionDisplayName(c.askedInRegion)} and the teammate is in ${regionDisplayName(c.regionNow)} now`;
  if (c.price !== null && c.limit !== null && c.price > c.limit) return `it costs ${dollars(c.price)} now and you allowed ${dollars(c.limit)}`;
  if (c.price !== null && c.cash < c.price) return `it needs ${dollars(c.price)} and only ${dollars(c.cash)} is left`;
  return null;
}

/** V11.1: the approved action with the amounts the player lowered. A fixed price cannot be lowered: there the player's amount is a ceiling (v111ApprovalProblem). */
export function v111WithEdits<T extends { data?: any }>(decision: T, edited?: { cost?: number; wager?: number }): T {
  const data = { ...(decision.data || {}) };
  if (edited?.wager !== undefined && typeof data.wager === 'number') data.wager = Math.max(MINIMUM_WAGER, Math.min(edited.wager, data.wager));
  if (edited?.cost !== undefined && typeof data.amount === 'number') data.amount = Math.max(1, Math.min(edited.cost, data.amount));
  return { ...decision, data };
}

