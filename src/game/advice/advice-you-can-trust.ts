// <imports> written by `npm run imports`: do not edit this block
import { REGIONS } from '../data/regions-challenges-goods';
import { getRemainingActionPoints } from '../data/types';
import { createDefaultCoPilotSettings, DEFAULT_GAME_SETTINGS } from '../data/default-settings';
import { ALLY_AI_ID, isTeamModeSelection, TEAM_OPPONENT_ID, TEAM_PLAYER_ID } from '../rules/actions-and-reducer';
import { computeDeterministicHash } from '../rival/governance';
import { getRegionControlSnapshot, sanitizeRegionDeposits } from '../assistants/command-center';
import { type ContextualActionCandidate } from '../screens/play-experience';
import { MERCY_STREAK_DAYS } from '../rival/match-flow';
import { isV101Match } from '../data/foundations-v101';
// </imports>
// ============================================================================
// SECTION 20BH: V10.1 ADVICE YOU CAN TRUST — ASK THE GAME, THE PLANNER AND THE THREE "BEST MOVES"
// ============================================================================
// <<V101-SLOT AI begin>>
// ----------------------------------------------------------------------------
// What this section fixes (V10.1 work package "Advice you can trust"). The advice the game gives is grounded, consistent and does
// not make things up. Nothing here changes how a match plays and nothing here is saved: every fix is to what the game SAYS, or to
// which actions its planner proposes, so it applies to every match (older saves included).
//
// 1. Ask-the-Game drawer. 22 of the 25 tool dependencies were routed to nothing, so "best actions", "diagnose economy", "dry run" and
//    "can I afford" printed placeholder lines. The seven that have a grounded tool are routed to it (ASK_GAME_TOOL_DEPENDENCY_ROUTES),
//    the rest answer "I cannot answer that here" and point at the Intelligence tab. The evidence bundle no longer prints invented
//    state (Turn 1, NSW, 3 AP, credit 700): v101AskLiveFacts reads the live fields and leaves a line out when the match lacks it.
//    The goal explainer no longer hijacks "how do I get a loan" (anchored phrases + the classified intent). "search settings" quotes
//    the registry's own defaults and reads Co-Pilot from where it lives.
// 2. The three "best moves". The Co-Pilot panel's Accept Top Move and Background AI's Next move read the same annotated action set the
//    Play card renders (v9ActionSetView.recommended) and run it through the Play path, so all three name one move. The panel's
//    analysis is memoised instead of being recomputed on every keystroke.
// 3. Strategy Planner. Plans were built from "gather" and "explore" steps the game has no action for (the engine ran them as no-ops
//    that spent the action). V101_ENGINE_PLAN_ACTIONS is the one set of plan actions the engine can really run; the planner pools,
//    the fallback plan, the repair step, the Ask tools and the simulator all go through it.
// 4. Proactive Intelligence reads regions and the rival's progress from live state (it read fields nothing writes), says "the rival"
//    instead of speaking as one, and shows names, not actor ids. The Guardian verdict cache key includes the state the verdict
//    depends on. Goal alignment (V10.1 matches) ignores filler words and counts whole words once.
// Suite v101ai (runV101AdviceSelfTests).
// ----------------------------------------------------------------------------

// ---- The engine-backed action set (planner, Ask tools, simulator) ----------------------------------------------------------
/**
 * Every action name the Strategy Planner and the Ask tools may use, mapped to the case reduceGameAction really has for it. The
 * names on the left are the action-point vocabulary (what the settings screens call them); the engine runs the name on the right.
 * "gather" and "explore" are not here on purpose: the live game has no such action, and the engine's default branch ran them as
 * no-ops that spent the action. (They stay in the action-point table so saved settings that mention them still load.)
 */
export const V101_ENGINE_PLAN_ACTIONS: Readonly<Record<string, string>> = {
  work: 'work',
  travel: 'travel',
  sell_resources: 'sell',
  sell: 'sell',
  buy_resources: 'buy_market',
  buy_market: 'buy_market',
  challenges: 'challenge',
  challenge: 'challenge',
  contract_accept: 'accept_regional_contract',
  accept_regional_contract: 'accept_regional_contract',
  investments: 'invest',
  invest: 'invest',
  regional_deposit: 'region_deposit',
  region_deposit: 'region_deposit',
  equipment_purchase: 'buy_equipment',
  buy_equipment: 'buy_equipment',
  end_turn: 'end_turn'
};

/** Names the old planner and tools used for actions this game does not have. */
export const V101_GHOST_ACTION_TYPES: readonly string[] = ['gather', 'explore', 'collect_resources', 'discover'];

/** True when the name is an action the engine can really run. */
export function v101IsEngineBackedActionType(actionType: unknown): boolean {
  return typeof actionType === 'string' && Object.prototype.hasOwnProperty.call(V101_ENGINE_PLAN_ACTIONS, actionType.trim().toLowerCase());
}

/** True for "gather" / "explore" (and their aliases): names with no action behind them. */
export function v101IsGhostActionType(actionType: unknown): boolean {
  return typeof actionType === 'string' && V101_GHOST_ACTION_TYPES.includes(actionType.trim().toLowerCase());
}

/** What the Ask drawer ranks (the old list began with gather and explore). */
export function v101DrawerActionCandidates(): string[] {
  return ['challenges', 'travel', 'sell_resources', 'buy_resources', 'work', 'contract_accept', 'investments', 'equipment_purchase'].filter(v101IsEngineBackedActionType);
}

/** An action by the words a player uses, never the engine's id. */
export function v101DrawerActionLabel(actionId: string): string {
  const names: Record<string, string> = {
    travel: 'Travel', challenges: 'Take a challenge', challenge: 'Take a challenge', sell_resources: 'Sell what you are carrying', sell: 'Sell what you are carrying',
    buy_resources: 'Buy at the Resource Market', buy_market: 'Buy at the Resource Market', work: 'Work for wages', contract_accept: 'Accept a contract',
    accept_regional_contract: 'Accept a contract', investments: 'Make an investment', invest: 'Make an investment', equipment_purchase: 'Buy equipment',
    buy_equipment: 'Buy equipment', regional_deposit: 'Deposit into a region', region_deposit: 'Deposit into a region', end_turn: 'End your turn'
  };
  const key = String(actionId || '').trim().toLowerCase();
  if (names[key]) return names[key];
  const words = key.replace(/_/g, ' ').trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : 'An action';
}

// ---- Ask the Game: what the match really says --------------------------------------------------------------------------------
/** The line that points a player at the answer when the drawer cannot give one. */
export const V101_ASK_INTELLIGENCE_POINTER = 'The Intelligence tab on the play screen answers this from your live match.';

export function v101AskRec(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function v101AskFinite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * The live facts the drawer may quote, and only those. A field the match does not have is LEFT OUT (never defaulted to Turn 1, NSW,
 * 3 AP or a 700 credit score). day / turn: the match's day and turn counter (gameState.currentTurn is the string "player", so it is not read);
 * region: where the player stands (player.currentRegion); actionsLeft: the actions left today (a number, or "unlimited");
 * creditScore: only while the credit score setting is on.
 */
export function v101AskLiveFacts(gameState: unknown): Record<string, unknown> {
  const gs = v101AskRec(gameState);
  const players = Array.isArray(gs.players) ? gs.players : [];
  const human = players.find(p => v101AskRec(p).isHuman === true) ?? gs.humanPlayer ?? gs.player;
  const player = v101AskRec(human);
  const settings = v101AskRec(gs.gameSettings);
  const out: Record<string, unknown> = {};
  if (v101AskFinite(gs.day) && gs.day > 0) out.day = gs.day;
  if (v101AskFinite(gs.turnCounter) && gs.turnCounter >= 0) out.turn = gs.turnCounter;
  const region = typeof player.currentRegion === 'string' && player.currentRegion ? player.currentRegion : (typeof player.currentLocation === 'string' && player.currentLocation ? player.currentLocation : '');
  if (region) out.activeRegion = region;
  if (v101AskFinite(player.money)) out.money = player.money;
  if (v101AskFinite(player.money) && (v101AskFinite(settings.playerActionsPerDay) || settings.actionLimitsEnabled === false)) {
    const left = getRemainingActionPoints(player, settings);
    out.actionsLeft = Number.isFinite(left) ? left : 'unlimited';
  }
  if (Array.isArray(player.inventory)) out.inventory = player.inventory;
  if (typeof v101AskRec(gs.v101PlayRecommendation).title === 'string') out.playRecommended = true;
  if (settings.creditScoreEnabled === true && v101AskFinite(player.creditScore)) out.creditScore = player.creditScore;
  return out;
}

/** "Player Status Overview": only the lines the live match can fill in. */
export function v101AskPlayerStatusText(facts: Record<string, unknown> | undefined): string {
  const f = facts || {};
  const lines: string[] = [];
  if (typeof f.activeRegion === 'string') lines.push(`- **Location**: ${f.activeRegion}`);
  if (v101AskFinite(f.money)) lines.push(`- **Cash Balance**: $${f.money.toLocaleString('en-AU')}`);
  if (v101AskFinite(f.actionsLeft)) lines.push(`- **Actions left today**: ${f.actionsLeft}`);
  else if (f.actionsLeft === 'unlimited') lines.push('- **Actions left today**: unlimited');
  if (v101AskFinite(f.creditScore)) lines.push(`- **Credit Score**: ${f.creditScore}`);
  if (v101AskFinite(f.day)) lines.push(`- **Day**: ${f.day}`);
  return lines.length ? `**Player Status Overview**:\n${lines.join('\n')}` : `I cannot read your status from here. ${V101_ASK_INTELLIGENCE_POINTER}`;
}

/** The honest line for a question no tool answered ("scan complete" and "dry run completed" claimed work that never ran). */
export function v101AskNoToolAnswer(bundle: { toolResults?: Array<{ unavailable?: boolean; error?: string }> } | null | undefined, why: string): string {
  const results = bundle?.toolResults || [];
  // a tool that only needs the player to name an action says what to name; a tool the drawer does not have says so
  const needsInput = results.some(t => t && /was named/.test(String(t.error || '')));
  const unavailable = results.length > 0 && results.every(t => t && t.unavailable === true) && !needsInput;
  return unavailable ? `I cannot answer that from this drawer. ${V101_ASK_INTELLIGENCE_POINTER}` : `${why} ${V101_ASK_INTELLIGENCE_POINTER}`;
}

/** Generic answer for an intent with no dedicated wording: what its tool reported, or an honest "not here". */
export function v101AskGenericAnswer(bundle: { toolResults?: Array<{ unavailable?: boolean; error?: string }> } | null | undefined, toolResult: unknown): string {
  const r = v101AskRec(toolResult);
  for (const key of ['explanation', 'summary', 'message', 'decisionExplanation']) {
    if (typeof r[key] === 'string' && r[key]) return String(r[key]);
  }
  return v101AskNoToolAnswer(bundle, 'I cannot answer that from this drawer yet.');
}

/** A setting's registry default (the game's own tables, never a value typed into a tool). */
export function v101AskSettingDefault(key: string): unknown {
  if (key === 'coPilotEnabled') return createDefaultCoPilotSettings().coPilotEnabled;
  return (DEFAULT_GAME_SETTINGS as unknown as Record<string, unknown>)[key];
}

/** A setting's current value: Co-Pilot's master switch lives under coPilotSettings, everything else at the top; absent = the default. */
export function v101AskSettingCurrent(settings: unknown, key: string): unknown {
  const s = v101AskRec(settings);
  const value = key === 'coPilotEnabled' ? v101AskRec(s.coPilotSettings).coPilotEnabled : s[key];
  return value === undefined ? v101AskSettingDefault(key) : value;
}

function v101AskSettingWords(value: unknown): string {
  return value === true ? 'on' : value === false ? 'off' : value === undefined || value === null ? 'not set' : String(value);
}

/** The drawer's words for what inspect_settings / search_settings found. */
export function v101AskSettingsAnswer(result: unknown): string {
  const r = v101AskRec(result);
  if (Array.isArray(r.matches)) {
    if (!r.matches.length) return `No setting matched "${String(r.query || '')}".`;
    const lines = r.matches.map(m => {
      const item = v101AskRec(m);
      return `- **${String(item.title)}** (${String(item.settingKey)}): now ${v101AskSettingWords(item.currentValue)}, default ${v101AskSettingWords(item.defaultValue)}. ${String(item.description || '')}`.trim();
    });
    return `**Settings I found**:\n${lines.join('\n')}`;
  }
  if (typeof r.settingsSummary === 'string') {
    return `**Your settings**: Co-Pilot is ${r.coPilotMode === 'off' ? 'off' : `on (${String(r.coPilotMode)})`}. Directive strength: ${String(r.directiveStrength)}.`;
  }
  return '';
}

/** What the economy tool knows about debt, for "how do I get a loan" style questions. */
export function v101AskLoanText(result: unknown, creditScore: unknown): string {
  const r = v101AskRec(result);
  const cash = v101AskFinite(r.cashReserve) ? r.cashReserve : 0;
  const debt = v101AskFinite(r.totalDebt) ? r.totalDebt : 0;
  const lines = [`- **Cash**: $${cash.toLocaleString('en-AU')}`, `- **What you owe**: $${debt.toLocaleString('en-AU')}`];
  if (v101AskFinite(creditScore)) lines.push(`- **Credit score**: ${creditScore}`);
  return `**Loans and credit**:\n${lines.join('\n')}\nTerms and the Borrow button are on the Loans screen (menu).`;
}

// ---- Ask the Game: which questions the goal explainer may answer ---------------------------------------------------------------
/** The only intents whose questions the goal explainer (answerIntentLayerQuestion) may answer. */
export const V101_ASK_INTENT_LAYER_INTENTS: readonly string[] = ['GAME_RULES', 'GENERAL_HELP', 'ACTION_RECOMMEND'];
export type V101AskIntentLayerKind = 'losing' | 'goal' | 'path' | 'tracked';

const V101_ASK_LAYER_LOSING = /^(?:why )?(?:am i|are we|is my team|is our team) (?:losing|behind|falling behind|slipping)(?: the game| this game| right now| now| at the moment)?$/;
const V101_ASK_LAYER_GOAL = /^(?:(?:what is|whats|what s|show me|show|tell me|remind me of)\s+)?(?:(?:my|the|our)\s+)?(?:(?:current|tracked)\s+)?(?:goal|objective)(?:\s+(?:right now|now|again|please))?$/;
const V101_ASK_LAYER_GOAL_2 = /^what am i (?:supposed to|meant to) (?:do|be doing)(?: now| next| this turn)?$/;
const V101_ASK_LAYER_PATH = /^how (?:do|can|would) i (?:get|unlock|reach|achieve|complete|finish) (?:(?:to|toward|towards|the|my|our|this|that)\s+)*(?:(?:current|tracked)\s+)?(?:goal|objective|there|it)$/;
const V101_ASK_LAYER_PATH_2 = /^show me the path(?: (?:to|toward|towards) (?:(?:the|my|our)\s+)?(?:goal|objective))?$/;
const V101_ASK_LAYER_TRACKED = /^(?:what (?:does )?)?(?:my |your |the )?tracked goal (?:requires?|needs?)\b/;
const V101_ASK_LAYER_TRACKED_2 = /^your tracked goal\b/;

/**
 * Which goal question this is, or null. The WHOLE question must be the goal question (anchored at both ends): "why am i losing" is,
 * "am i losing money to loan interest" and "how do i get a loan" are not. ("what should i do" is an ACTION_RECOMMEND question and now
 * reaches the recommendation, not the goal text.)
 */
export function v101AskIntentLayerKind(rawQuery: string): V101AskIntentLayerKind | null {
  const q = String(rawQuery || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!q) return null;
  if (V101_ASK_LAYER_LOSING.test(q)) return 'losing';
  if (V101_ASK_LAYER_TRACKED.test(q) || V101_ASK_LAYER_TRACKED_2.test(q)) return 'tracked';
  if (V101_ASK_LAYER_PATH.test(q) || V101_ASK_LAYER_PATH_2.test(q)) return 'path';
  if (V101_ASK_LAYER_GOAL.test(q) || V101_ASK_LAYER_GOAL_2.test(q)) return 'goal';
  return null;
}

/** May the goal explainer answer this question? Only the three intents, a goal question, and no concrete entity (a region, a resource ...) in it. */
export function v101AskIntentLayerApplies(intent: string, normalizedQuery: string, entities?: ReadonlyArray<{ entityType?: string }>): boolean {
  if (!V101_ASK_INTENT_LAYER_INTENTS.includes(intent)) return false;
  if ((entities || []).some(e => e && ['region', 'resource', 'contract', 'infrastructure', 'relic', 'setting'].includes(String(e.entityType)))) return false;
  return v101AskIntentLayerKind(normalizedQuery) !== null;
}

// ---- Ask the Game: which action a dry-run / affordability question is about -------------------------------------------------------
export interface V101AskAction { actionType: string; region?: string }

/** The action a question names ("what if I travel to VIC", "can I afford to work"), or null when it names none. */
export function v101AskActionFromQuery(normalizedQuery: string, regions?: ReadonlyArray<string>): V101AskAction | null {
  const q = String(normalizedQuery || '').toLowerCase();
  const region = regions && regions.length ? String(regions[0]).toUpperCase() : undefined;
  if (/\bend (?:my |the |this )?(?:turn|day)\b/.test(q)) return { actionType: 'end_turn' };
  if (/\bsell(?:ing)?\b/.test(q)) return { actionType: 'sell_resources' };
  if (/\b(?:buy|purchase)\b/.test(q)) return { actionType: 'buy_resources' };
  if (/\b(?:work|wage|wages)\b/.test(q)) return { actionType: 'work' };
  if (/\bchallenges?\b/.test(q)) return { actionType: 'challenges' };
  if (/\bcontracts?\b/.test(q)) return { actionType: 'contract_accept' };
  if (/\b(?:travel|travelling|traveling|trip|go to|move to|head to|fly to)\b/.test(q)) return region ? { actionType: 'travel', region } : { actionType: 'travel' };
  return null;
}

/** The target handed to check_affordability: the named action, else the thing after "afford", else "actions". */
export function v101AskAffordabilityTarget(normalizedQuery: string, action: V101AskAction | null): { actionId?: string; item?: string; region?: string } {
  if (action) return { actionId: action.actionType === 'travel' ? 'travel' : action.actionType, ...(action.region ? { region: action.region } : {}) };
  const q = String(normalizedQuery || '').toLowerCase();
  if (/\b(?:ap|actions?)\b/.test(q)) return { actionId: 'actions' };
  const afford = /\bafford (?:to |a |an |the )?(.+)$/.exec(q);
  if (afford && afford[1]) return { item: afford[1].trim() };
  return {};
}

// ---- Strategy Planner: plans made of real actions ----------------------------------------------------------------------------------
/** What the engine's "work" action pays (reduceGameAction: a wage of 50 unless one is given). The one honest number in the planner's fallback. */
export const V101_WORK_WAGE = 50;
/** The planner's V10.0 pools, unchanged. A match not stamped V10.1 keeps drawing from them (gather and explore included). */
export const V100_PLANNER_POOLS: Readonly<Record<string, string[]>> = {
  balanced: ['gather', 'explore', 'contract_accept', 'sell_resources'],
  safest: ['gather', 'sell_resources', 'explore'],
  fastest: ['challenges', 'contract_accept', 'gather'],
  highest_profit: ['sell_resources', 'challenges', 'investments', 'contract_accept'],
  no_loans: ['gather', 'sell_resources', 'explore', 'contract_accept']
};
/** The step a plan falls back on (and repair inserts) when nothing else is possible: it always works and always pays. */
export const V101_PLAN_FALLBACK_ACTION = 'work';

/**
 * The action pools the planner draws each style's steps from. Every entry is an action the engine can run. A sale is left out while the player is
 * carrying nothing (inventory known and empty). Replaces the old pools, which led with "gather" and "explore".
 */
export function v101PlannerPools(actor: unknown): Record<string, string[]> {
  const a = v101AskRec(actor);
  const carrying = Array.isArray(a.inventory) ? a.inventory.length : null;
  const raw: Record<string, string[]> = {
    balanced: ['sell_resources', 'contract_accept', 'challenges', 'work'],
    safest: ['sell_resources', 'work', 'contract_accept'],
    fastest: ['challenges', 'contract_accept', 'sell_resources'],
    highest_profit: ['sell_resources', 'challenges', 'investments', 'contract_accept'],
    no_loans: ['sell_resources', 'work', 'contract_accept', 'challenges']
  };
  const out: Record<string, string[]> = {};
  Object.keys(raw).forEach(style => {
    out[style] = raw[style].filter(t => v101IsEngineBackedActionType(t) && !(t === 'sell_resources' && carrying === 0));
  });
  return out;
}

// ---- One "best move": the Play card, the Co-Pilot panel, Background AI and the Ask drawer ---------------------------------------------
export interface V101PlayRecommendationView { actionType: string; title: string; reason: string; apCost: number; score: number }

/**
 * The Play card's Recommended action in the few fields the Ask drawer needs. The Co-Pilot panel and Background AI read the same
 * action set (v9ActionSetView.recommended / world.actionSet.recommended) directly; this is the plain-data copy for the drawer.
 */
export function v101PlayRecommendationView(set: { recommended: ContextualActionCandidate | null } | null | undefined): V101PlayRecommendationView | null {
  const r = set?.recommended;
  if (!r || !r.legal) return null;
  return { actionType: r.actionType, title: r.label, reason: (r.reasons && r.reasons[0]) || r.benefit || r.description || '', apCost: Number(r.apCost) || 0, score: Math.round(Number(r.relevance) || 0) };
}

/** What the Co-Pilot panel shows for its top move: the Play card's Recommended action, with its own confidence (null when the card has none). */
export interface V101CoPilotPanelMove { id: string; title: string; reason: string; confidencePercent: number | null }

/** The panel's top move. It is the action set's recommended candidate, the one the Play card renders, so "Accept Top Move" and "Do It" are the same move. */
export function v101CoPilotPanelTopMove(set: { recommended: ContextualActionCandidate | null } | null | undefined): V101CoPilotPanelMove | null {
  const r = set?.recommended;
  if (!r) return null;
  const confidence = typeof r.confidence === 'number' && Number.isFinite(r.confidence) ? Math.round(r.confidence * 100) : null;
  return { id: r.id, title: r.label, reason: (r.reasons && r.reasons[0]) || r.description || 'The top move on your Play screen.', confidencePercent: confidence };
}

/** The one line under the Co-Pilot panel's top move: why it can differ from nothing, and what it filters. */
export const V101_COPILOT_PANEL_SAME_MOVE_NOTE = 'Same move as the Recommended card on Play. Moves the rules or your Guardian setting block are never offered.';

// ---- Regions: what the match really says (Proactive Intelligence and Ask) ------------------------------------------------------------------
/**
 * Who holds what, read from the live region deposits (the same source the region HUD uses). threatenedRegions: a region the player holds where
 * the rival's stake is at least 70% of the player's (a thin hold), or one neither side holds although both have staked it, the rival's strongest
 * first. Replaces five fields nothing ever wrote (contestedRegions, authorizedThreatenedRegions ...), which kept every region warning silent.
 */
export function v101LiveRegionPicture(gameState: unknown): { playerRegions: string[]; rivalRegions: string[]; threatenedRegions: string[] } {
  const gs = v101AskRec(gameState);
  const team = isTeamModeSelection(typeof gs.selectedMode === 'string' ? gs.selectedMode : null);
  const playerKey = team ? TEAM_PLAYER_ID : 'player';
  const rivalKey = team ? TEAM_OPPONENT_ID : 'ai';
  const deposits = sanitizeRegionDeposits(gs.regionDeposits);
  const playerRegions: string[] = [];
  const rivalRegions: string[] = [];
  const threatened: Array<{ code: string; rivalStake: number }> = [];
  Object.keys(REGIONS).forEach(code => {
    const entry = deposits[code];
    if (!entry) return;
    const controller = getRegionControlSnapshot(entry).controllerId;
    const mine = Number(entry[playerKey]) || 0;
    const theirs = Number(entry[rivalKey]) || 0;
    if (controller === playerKey) playerRegions.push(code);
    if (controller === rivalKey) rivalRegions.push(code);
    if (mine > 0 && theirs > 0 && ((controller === playerKey && theirs >= mine * 0.7) || controller === null)) threatened.push({ code, rivalStake: theirs });
  });
  threatened.sort((a, b) => b.rivalStake - a.rivalStake || a.code.localeCompare(b.code));
  return { playerRegions, rivalRegions, threatenedRegions: threatened.map(t => t.code) };
}

/** "The rival has led for 4 of 5 days in a row" (the share is of the five-day mercy count; it is not a percentage of a victory threshold). */
export function v101RivalLeadWords(share: number): string {
  const days = Math.max(0, Math.min(MERCY_STREAK_DAYS, Math.round(share * MERCY_STREAK_DAYS)));
  return `the rival has led for ${days} of ${MERCY_STREAK_DAYS} days in a row`.replace(/^t/, 'T');
}

/** An actor in words: "you" for the one being spoken to, the actor's own name when the snapshot has it, never the raw id ("player", "ai"). */
export function v101ActorWords(actorId: string, recipientId: string, actors?: ReadonlyArray<{ id: string; name?: string }>): string {
  if (actorId === recipientId || actorId === 'player') return 'you';
  const named = (actors || []).find(a => a && a.id === actorId && typeof a.name === 'string' && a.name);
  if (named) return String(named.name);
  if (actorId === 'ai') return 'the rival';
  if (actorId === ALLY_AI_ID) return 'your teammate';
  return String(actorId).replace(/_/g, ' ');
}

// ---- Goal alignment (V10.1 matches) ------------------------------------------------------------------------------------------------------------------
/** Filler and generic game words that say nothing about a goal. */
export const V101_ALIGNMENT_STOP_WORDS: ReadonlySet<string> = new Set([
  'about', 'after', 'again', 'also', 'action', 'actions', 'attempt', 'before', 'between', 'could', 'every', 'first', 'from', 'goal', 'grow', 'have', 'into', 'just', 'local', 'make',
  'more', 'most', 'much', 'next', 'objective', 'over', 'position', 'region', 'regional', 'resource', 'resources', 'than', 'that', 'their', 'them', 'then', 'there', 'these', 'they',
  'this', 'those', 'through', 'turn', 'what', 'when', 'where', 'which', 'while', 'will', 'with', 'would', 'your', 'gather', 'explore'
]);

/** Points one card earns for matching the goal's words: whole words, each once, filler ignored, at most 16 (two matches). */
export function v101ObjectiveTokenAlignment(objectiveText: string, cardText: string): number {
  const goalWords = new Set(String(objectiveText || '').toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length > 3 && !V101_ALIGNMENT_STOP_WORDS.has(t)));
  const cardWords = new Set(String(cardText || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  let matches = 0;
  goalWords.forEach(w => { if (cardWords.has(w)) matches += 1; });
  return Math.min(16, matches * 8);
}

// ---- Guardian: what a cached verdict depends on -------------------------------------------------------------------------------------------------------
/**
 * The state a Guardian verdict depends on beyond day, turn, cash and action tokens: where the actor is, how much it carries and owes, the actions it
 * has used, and its contracts, expeditions, plans and regions held. Part of the verdict cache key, so a verdict is never replayed after one of these changed.
 */
export function v101GuardianKeyApplies(gameState: unknown): boolean {
  const inner = gameState && typeof gameState === 'object' ? (gameState as { gameState?: unknown }).gameState : null;
  return isV101Match(gameState) || isV101Match(inner);
}
export function v101GuardianStateKey(context: { gameState?: unknown; actorId: string; activeContracts?: readonly string[]; activeExpeditions?: readonly string[]; activePlans?: readonly string[]; currentCash?: number; currentActionTokens?: number }): string {
  const gs = v101AskRec(context.gameState);
  const byId = v101AskRec(gs.actorsById)[context.actorId];
  const fromPlayers = Array.isArray(gs.players) ? gs.players.find(p => v101AskRec(p).id === context.actorId) : undefined;
  const live = v101AskRec(gs.player);
  const actor = v101AskRec(byId ?? fromPlayers ?? (live.id === context.actorId ? live : undefined));
  const count = (v: unknown): number => (Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v as object).length : 0);
  const held = v101AskRec(v101AskRec(gs.regionControlStats).totalControlled)[context.actorId];
  // The play screen's inline warnings hand over a live state with no player in it, so the actor's own fields can be missing there. What is always in it: the
  // contracts this actor holds, the expeditions under way, and the activity ledger, which gets an entry for every committed action (so a sale at the same cash level changes it).
  // Guardian's own verdict events are in the ledger too, and every evaluation writes one: counting them made each evaluation change the key of the next, so no verdict was ever replayed
  // and every re-evaluation wrote another event (the ledger grew about five times faster and the state about four times larger). Only what the player's and the rival's actions write counts.
  const ledgerAll = Array.isArray(v101AskRec(gs.gameActivityLedger).events) ? v101AskRec(gs.gameActivityLedger).events as unknown[] : [];
  const ledger = ledgerAll.filter(e => v101AskRec(e).category !== 'guardian_event');
  const parts = [
    String(actor.currentRegion || ''), count(actor.inventory), count(actor.loans) + count(actor.advancedLoans), Number(actor.actionsUsedThisTurn) || 0, Math.floor(Number(actor.money) || 0),
    count(context.activeContracts), count(context.activeExpeditions), count(context.activePlans), Number(held) || 0, Number(context.currentCash) || 0, Number(context.currentActionTokens) || 0,
    count(v101AskRec(gs.activeContractsByActor)[context.actorId]), count(gs.activeExpeditions), ledger.length, String(v101AskRec(ledger[0]).id ?? ''), String(v101AskRec(ledger[ledger.length - 1]).id ?? '')
  ];
  return computeDeterministicHash(parts.join('|'));
}

// ---- Self-tests (v101ai) ------------------------------------------------------------------------------------------------------------------------------

// <<V101-SLOT AI end>>

