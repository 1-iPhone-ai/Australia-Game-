// <imports> written by `npm run imports`: do not edit this block
import React from 'react';
import { AI_DIFFICULTY_PROFILES, REGIONS, SEASON_EFFECTS, WEATHER_EFFECTS } from '../data/regions-challenges-goods';
import { computeChallengeSuccessChanceCore, computeTravelCostCore, getEquipmentEffects, isEquipmentJammed } from '../data/types';
import { drawGameplayRandom } from '../core/helpers';
import { isTeamModeSelection } from '../rules/actions-and-reducer';
import { getActorStats } from '../rules/economy-and-teams';
import { AI_TUNING_LAB_DEFAULT_PLAN } from '../advice/ask-the-game';
import { getActorRegionalStanding, getRegionalStandingMultipliers } from '../assistants/command-center';
import { type ContentTheme } from '../rules/scenarios-and-dilemmas';
import { isSoloRivalModeSelection, soloAiActionSignature } from './turn-controller';
import {
  getActorRegionalReputation, isChallengeRegionCode, type LegacyChallengeShape, listRegionChallengeDefinitions, sanitizeUnlockedChallengeIds,
  scaleAdverseEventMultiplier, toLegacyChallenge,
} from '../rules/challenge-decisions';
import { type ChallengeContentSettingsLike, isChallengeBoardActive } from '../rules/challenge-expansion';
import { fmtMoney, v99ReadJson, type V99StorageLike, v99WriteJson } from '../data/foundations-v99';
import {
  type V99AdviceActorView, v99CandidateRuleApCost, type V99ChallengeActorView, type V99ChallengeOffer, v99ChallengeWinReward, v99IsRecord,
  v99MarketBuyActionCost,
} from '../advice/trustworthy-advice';
import { isFinalPlayableDay, resolveEffectiveMatchSeed, type RivalCandidate, type RivalDisciplineInput, rivalGoalKind, rivalRegionInfo, rivalWagerFor } from './match-flow';
import { v99ResourceBasePrice } from '../screens/play-screen-v99';
import { V100_RIVAL_BEST_MOVE_RATE, v100RivalDifficulty, type V100RivalDifficulty } from '../data/foundations-v100';
import { isV101Match } from '../data/foundations-v101';
import { V101_ODDS_CEILING, v101PayoutFactorFor } from '../rules/pay-and-challenge-balance';
import { kernelTalentsOf } from '../../kernel/state';
// </imports>
// ============================================================================
// SECTION 20BC: V10.1 RIVAL PARITY & RIVAL RECAP — THE SAME RULES FOR BOTH SIDES, AND A RIVAL YOU CAN READ (new feature, off by default)
// ============================================================================
// <<V101-SLOT RIVAL begin>>
// What this section fixes and adds (every rule change is tied to the MATCH's rules stamp, never to the build: isV101Match
// (the classic switch classicRulesV100 is read once, when the match starts: it stamps the match 1000, so it is never read here);
// a match started on V10.0 or earlier plays move for move as it did).
//
// RV1 PARITY — the rival pays what the player pays (V10.1 matches only).
//     • A sale costs the rival no action, as the player's Sell costs none (it used to spend one of its 3 daily actions on
//       EVERY unit it sold). The Challenge Master / Efficiency Expert waivers now free the action in the day's budget too.
//     • A journey costs what the player's journey costs: computeTravelCostCore with weather, season, regional events,
//       equipment, standing, character and mastery (it paid a flat $200 / $350 whatever the weather or the destination).
//       classicTravelCost itself is untouched (the Tuning Lab, the reference bots and team AI call it).
//     • "Decision 70%" on the difficulty screen means the rival plays its best move 70 times in 100 (the V10.0 pick
//       multiplied the "Mistakes" figure into it, so Easy/Medium/Hard/Expert really played 28 / 59.5 / 85.5 / 93%).
//     • The final day: in a Most Money match the rival sells what it holds and buys nothing that cannot pay back.
//     • With expanded or procedural challenges on, the rival chooses from the same board as the human.
//     • Cosmetic draws (Co-Pilot tokens, rival taunts, human automation rolls) no longer come from the rival's AIReasoning
//       stream, and the pick draws the same number of values on every path.
// RV2 HONESTY — every match: settings that only the team AI reads say so (isSettingLiveForRival), and the copy about Fog
//     of War, AI Fairness and AI Affects Economy says what the live rival does.
// RV3 RIVAL RECAP (new feature, off by default: rivalRecapEnabled, profile setting): a compact, dismissible card after the
//     rival's turn lists each action in plain words with the cash it made or lost and one line of WHY taken from the real
//     ranked candidates the chooser used (previewRivalCandidates). It is derived from the executed actions and that list; it
//     draws from no RNG stream, never changes a decision, and with the setting off nothing is computed, stored or shown. The
//     last few turns are kept in the optional match-state field gameState.rivalRecap (sanitised, capped) so Resume shows
//     them, and each turn leaves one line in the Notification History.
// Suite v101rv (runV101RivalSelfTests).

// ---- RV1: which matches ------------------------------------------------------------------------------------------------
/**
 * True for a match started on V10.1 (rules stamp 1010+): the rival pays the player's prices.
 * V10.1 (SECTION 20BC, final verification): the classic switch (classicRulesV100) is NOT read here. It stamps a new match 1000 when the match starts, and every other
 * V10.1 rule (market, challenges, endings, world, content) follows that stamp alone; this gate used to also read the LIVE switch, so turning it on in the middle of a V10.1
 * match (or applying a preset that carried it) gave the match half of V10.1: the rival went back to V10.0 fares and costs while the market, challenges and endings stayed V10.1.
 * `settings` stays in the signature so every caller keeps working; it no longer changes the answer.
 */
export function v101RivalRulesActive(gameState: unknown, settings?: { classicRulesV100?: unknown } | null | undefined): boolean {
  void settings;
  return isV101Match(gameState);
}

// ---- RV1: the player's fare ----------------------------------------------------------------------------------------------
/** What the fare function reads besides the two regions (the settings of the match). */
export interface V101TravelSettings { equipmentShopEnabled?: unknown; sabotageEnabled?: unknown; regionalStandingEnabled?: unknown; challengeApproachesEnabled?: unknown }

/**
 * What a journey costs the rival in a V10.1 match: the very function the player pays (computeTravelCostCore) fed with the
 * same terms — today's weather and season, an event in the destination, the rival's equipment (shop on, gear not jammed),
 * its standing there, its character and its mastery. Left out: the opt-in underdog / leader terms and the comeback boost
 * (they read live net worths and the match-shape state, and are off unless the player opted into handicaps).
 * Pure; draws nothing.
 */
export function v101RivalTravelCost(fromRegion: string, toRegion: string, actor: unknown, gameState: unknown, settings: V101TravelSettings | null | undefined): number {
  const a = v99IsRecord(actor) ? actor : {};
  const gs = v99IsRecord(gameState) ? gameState : {};
  const weatherMod = Number(WEATHER_EFFECTS[String(gs.weather)]?.travelCostModifier) || 1;
  const seasonMod = Number(SEASON_EFFECTS[String(gs.season)]?.travelCostModifier) || 1;
  let eventMod = 1;
  (Array.isArray(gs.activeEvents) ? gs.activeEvents : []).forEach((event: unknown) => {
    if (!v99IsRecord(event) || event.region !== toRegion || !v99IsRecord(event.effect) || typeof event.effect.travelCost !== 'number') return;
    eventMod *= settings?.challengeApproachesEnabled === true ? scaleAdverseEventMultiplier(event.effect.travelCost, getActorRegionalReputation(a as { regionalReputation?: unknown }, toRegion)) : event.effect.travelCost;
  });
  const gear = settings?.equipmentShopEnabled && !(settings?.sabotageEnabled && Array.isArray(a.debuffs) && isEquipmentJammed(a.debuffs))
    ? getEquipmentEffects(Array.isArray(a.equipment) ? (a.equipment as string[]) : []) : null;
  const standingMult = settings?.regionalStandingEnabled ? getRegionalStandingMultipliers(getActorRegionalStanding(gs, String(a.id || 'ai'), toRegion)).travelCost : null;
  return computeTravelCostCore({
    from: fromRegion, to: toRegion, talents: kernelTalentsOf(a.character), mastery: Array.isArray(a.masteryUnlocks) ? a.masteryUnlocks.filter((m: unknown): m is string => typeof m === 'string') : [],
    weatherMod, seasonMod, eventMod, standingMult, equipmentDiscount: gear?.travelDiscount || 0, underdog: false, leaderTax: false
  });
}

/**
 * V10.1 (SECTION 20BC): the odds the live rival's roll uses for a challenge in a V10.1 match: computeChallengeSuccessChanceCore with the match's 85%
 * ceiling, the character's own bonus, level, stats and the rival's fatigue (the same terms as the executor's calculateAiSuccessChance with the
 * default settings). The chooser used classicSuccessChance (95-98% at most, no Tourist bonus, no fatigue): it ranked and staked on, and Rival Recap
 * printed, odds up to 13 points above the ones the roll used. Pure.
 */
export function v101RivalRollOdds(challenge: unknown, actor: unknown): number {
  const c = v99IsRecord(challenge) ? challenge : {};
  const a = v99IsRecord(actor) ? actor : {};
  return computeChallengeSuccessChanceCore({
    difficulty: Number(c.difficulty) || 1, type: String(c.type || ''), stats: getActorStats(a), talents: kernelTalentsOf(a.character), level: Number(a.level) || 0,
    fatiguePenalty: Math.max(0, Number(a.overrideFatigue) || 0), oddsCeiling: V101_ODDS_CEILING
  });
}

// ---- RV1: "Decision 70%" means 70 in 100 ---------------------------------------------------------------------------------
/**
 * The chance to play the best move when a mistake is rolled FIRST (chance `mistakeChance`, always the runner-up): the rate
 * that makes the whole equal the difficulty screen's "Decision" figure — rate × (1 − mistakeChance) = Decision. With a
 * paid-for action the mistake is not rolled (mistakeChance 0) and the rate is the figure itself. Never above 1.
 */
export function v101RivalBestMoveRate(difficultyKey: unknown, mistakeChance: number): number {
  const target = V100_RIVAL_BEST_MOVE_RATE[v100RivalDifficulty(difficultyKey)];
  const mistake = Math.min(0.95, Math.max(0, Number(mistakeChance) || 0));
  return Math.min(1, target / (1 - mistake));
}

// ---- RV3: the difficulty ladder (V10.1 (SECTION 20BC)) ---------------------------------------------------------------------------------
/**
 * V10.1 (SECTION 20BC): what separates the four difficulties besides the share of moves that go to the rival's best (V100_RIVAL_BEST_MOVE_RATE, the
 * "Decision" figure the screen prints). Three honest levers, all about how well the rival CHOOSES; none of them pays it a dollar:
 *   insight  (0 to 1) how much of its own prize arithmetic it uses when it ranks challenges. The chooser scores a challenge by the printed multiplier alone;
 *            a win really pays the multiplier through the pay curve, the character's bonus and the mastery bonus (x1.25, x1.5, x2 on a challenge it has
 *            won before), the very numbers the player's own card quotes. Insight 0 ranks by the printed multiplier (V10.0); 1 ranks by what a win will pay;
 *            between, a challenge's score is scaled by (what a win pays / what the multiplier suggests) to this power.
 *   planning (0 to 1) how far its journeys follow the best challenge waiting at the destination (that challenge's real expected value, less the fare)
 *            instead of the chooser's own "an unvisited region" habit: it is the share of a journey's score that comes from that value. A player picks
 *            where to go the same way.
 *   lesserPool how many of its next-best moves a slip may land on (a slip is the share of decisions that do not go to its best move).
 * Easy reads nothing and, on the 60% of decisions that are not its best, picks among the next six moves ("random decisions, often inefficient"); Medium, Hard and
 * Expert read more and more of their prizes and plan more and more of their journeys. The planned value of a journey reads the destination's own region list; with the
 * challenge board on, the board where the rival stands is still what it ranks. Only a match started on V10.1 reads this table (classic rules, V10.0 and older matches
 * keep V10.0's chooser exactly).
 */
/** The share of the best waiting challenge's expected value a planned journey counts on (it must still be won, and the next action is needed to take it). */
export const V101_RIVAL_TRAVEL_PRIZE_SHARE = 0.8;
export interface V101RivalRung { insight: number; planning: number; lesserPool: number }
export const V101_RIVAL_LADDER: Record<V100RivalDifficulty, V101RivalRung> = {
  easy: { insight: 0, planning: 0, lesserPool: 6 },
  medium: { insight: 0.4, planning: 0.4, lesserPool: 1 },
  hard: { insight: 0.7, planning: 0.7, lesserPool: 1 },
  expert: { insight: 1, planning: 1, lesserPool: 1 }
};

// ---- RV1: what an action costs the rival -----------------------------------------------------------------------------------
/**
 * How many of its daily actions the rival's action of this type uses in a V10.1 match. A sale: what the rules charge
 * the player for it (none by default; the AI table when the settings keep a separate one). A Resource Market purchase:
 * what the player's costs (at least one). Anything else: one, as before.
 */
export function v101RivalApCost(actionType: string, actor: unknown, settings: unknown): number {
  const view: V99AdviceActorView = { ...(v99IsRecord(actor) ? (actor as V99AdviceActorView) : {}), isAi: true, kind: 'ai' };
  if (actionType === 'sell') return v99CandidateRuleApCost('sell', view, settings);
  if (actionType === 'buy_market') return v99MarketBuyActionCost(view, settings);
  return 1;
}

// ---- RV1: the final day ----------------------------------------------------------------------------------------------------
/** Moves that cannot pay back on the last day of a Most Money match: nothing bought or built then can be sold. */
const V101_FINAL_DAY_DROPPED_TYPES: readonly string[] = ['travel', 'craft', 'invest', 'buy_equipment', 'buy_market', 'region_deposit', 'sabotage'];
/** Added above the best score on the list so that a final-day sale leads it (the scorer's weights move a score by at most a factor of two). */
const V101_FINAL_DAY_SELL_LEAD = 2000;

/**
 * The rival's candidates on the final day of a match started on V10.1, from refineRivalCandidates (pure; draws nothing).
 * Most Money: stock is worth nothing once the match ends, so it is sold — a sale is offered for every distinct item held
 * (the chooser hides stock priced under $100), best price first, ahead of everything — and no journey, craft, purchase,
 * investment or sabotage is offered; challenges stay (they can still pay). Net worth: stock counts, so only the journey
 * (which cannot pay back) goes. Regions, challenges, Grand Tour and every other day: the list as it was.
 */
export function v101RivalFinalDayCandidates(candidates: RivalCandidate[], input: RivalDisciplineInput): RivalCandidate[] {
  const gs = v99IsRecord(input.gameState) ? input.gameState : {};
  const actor = v99IsRecord(input.actor) ? input.actor : {};
  if (gs.selectedMode === 'grand_tour') return candidates;
  if (!isFinalPlayableDay(Number(gs.day), Number(input.settings.totalDays))) return candidates;
  const goal = rivalGoalKind(input.settings.winCondition);
  if (goal === 'net_worth') return candidates.filter(candidate => candidate.type !== 'travel');
  if (goal !== 'money') return candidates;
  const kept = candidates.filter(candidate => !V101_FINAL_DAY_DROPPED_TYPES.includes(String(candidate.type)));
  const stock = Array.isArray(actor.inventory) ? actor.inventory.filter((item: unknown): item is string => typeof item === 'string') : [];
  const prices = v99IsRecord(gs.resourcePrices) ? gs.resourcePrices : {};
  const held = Array.from(new Set(stock));
  const lead = kept.reduce((best, candidate) => Math.max(best, Number(candidate.score) || 0), 0) + V101_FINAL_DAY_SELL_LEAD;
  const sells: RivalCandidate[] = held.map(resource => {
    const listed = Number(prices[resource]);
    const price = Number.isFinite(listed) && listed > 0 ? listed : v99ResourceBasePrice(resource, 100);
    return { type: 'sell', description: `Sell ${resource}`, data: { resource, price }, score: lead + price, plan: AI_TUNING_LAB_DEFAULT_PLAN } as RivalCandidate;
  });
  return [...kept.filter(candidate => !(candidate.type === 'sell' && held.includes(String((v99IsRecord(candidate.data) ? candidate.data : {}).resource)))), ...sells];
}

/**
 * V10.1 (SECTION 20BC): what a win of this challenge candidate really pays, as the player's card would quote it for the rival (character, mastery, streak,
 * the pay curve at the roll's odds). Pure; draws nothing.
 */
function v101RivalChallengeTruth(candidate: RivalCandidate, actor: Record<string, unknown>, gameState: unknown): { printed: number; truth: number } | null {
  const data = v99IsRecord(candidate.data) ? candidate.data : null;
  if (!data || candidate.type !== 'challenge' || !v99IsRecord(data.challenge)) return null;
  const wager = Number(data.wager) || 0;
  const chance = Math.min(1, Math.max(0, Number(data.successChance) || 0));
  if (!(wager > 0)) return null;
  const offer = data.challenge as unknown as V99ChallengeOffer;
  const printedReward = (Number(offer.reward) || 0) || 2;
  const win = v99ChallengeWinReward(offer, actor as V99ChallengeActorView, wager, false, v101PayoutFactorFor(gameState, chance));
  return { printed: wager * (printedReward * chance - (1 - chance)), truth: chance * win - (1 - chance) * wager };
}

/**
 * V10.1 (SECTION 20BC): the rival's difficulty ladder (V101_RIVAL_LADDER). Scales each challenge's score by (what a win really pays / what the printed
 * multiplier suggests) ^ insight, and blends a journey's score towards the value of the best challenge waiting at its destination (0.8 of that challenge's
 * expected value, less the fare, on the scale of a challenge's own score) by `planning`. Pure; draws nothing; a rung with no insight and no planning
 * (Easy) returns the list as it came.
 */
export function v101RivalLadderRescore(candidates: RivalCandidate[], input: RivalDisciplineInput): RivalCandidate[] {
  const rung = V101_RIVAL_LADDER[v100RivalDifficulty(input.difficultyKey)];
  if (!(rung.insight > 0) && !(rung.planning > 0)) return candidates;
  const actor = v99IsRecord(input.actor) ? input.actor : {};
  const money = Number(actor.money) || 0;
  const profile = AI_DIFFICULTY_PROFILES[input.difficultyKey] || AI_DIFFICULTY_PROFILES.expert;
  const scoreScale = (Number(profile.riskTolerance) || 0.7) * (Number(profile.decisionQuality) || 0.95);
  const done = Array.isArray(actor.completedThisSeason) ? actor.completedThisSeason : [];
  /** The best real expected value waiting for the rival in `code`: each open challenge at the stake and odds the rival would use there. */
  const bestAt = (code: string): number => {
    let best = 0;
    for (const challenge of rivalRegionInfo(code)?.challenges || []) {
      if (done.includes(challenge.name)) continue;
      const chance = input.challengeChance ? input.challengeChance(challenge) : v101RivalRollOdds(challenge, actor);
      const wager = rivalWagerFor(money, chance, Number(challenge.reward) || 2);
      const truth = v101RivalChallengeTruth({ type: 'challenge', description: '', data: { challenge, wager, successChance: chance }, score: 0, plan: AI_TUNING_LAB_DEFAULT_PLAN } as RivalCandidate, actor, input.gameState);
      if (truth && truth.truth > best) best = truth.truth;
    }
    return best;
  };
  return candidates.map(candidate => {
    if (candidate.type === 'travel' && rung.planning > 0 && v99IsRecord(candidate.data) && typeof candidate.data.region === 'string') {
      const share = Math.min(1, rung.planning);
      const planned = Math.max(0, V101_RIVAL_TRAVEL_PRIZE_SHARE * bestAt(candidate.data.region) - (Number(candidate.data.cost) || 0)) * scoreScale;
      return { ...candidate, score: (Number(candidate.score) || 0) * (1 - share) + planned * share };
    }
    if (!(rung.insight > 0)) return candidate;
    const worth = v101RivalChallengeTruth(candidate, actor, input.gameState);
    if (!worth) return candidate;
    const ratio = worth.printed > 0 ? Math.min(4, Math.max(0.05, worth.truth / worth.printed)) : 1;
    return ratio === 1 ? candidate : { ...candidate, score: (Number(candidate.score) || 0) * Math.pow(ratio, rung.insight) };
  });
}

// ---- RV1: the challenge board ------------------------------------------------------------------------------------------------
/**
 * The challenges on the board where the rival stands, in the shape the chooser reads — the same list function the human's
 * board uses (day, seed, themes, what the rival has won and unlocked) — or null when the board is off or the region is not
 * one the board knows (the chooser then reads the region's base list as before).
 */
export function v101RivalBoardChallenges(input: { actor: unknown; gameState: unknown; settings: ChallengeContentSettingsLike & { worldRngSeed?: unknown }; themes?: readonly ContentTheme[] | null }): LegacyChallengeShape[] | null {
  if (!isChallengeBoardActive(input.settings)) return null;
  const actor = v99IsRecord(input.actor) ? input.actor : {};
  const gs = v99IsRecord(input.gameState) ? input.gameState : {};
  const region = String(actor.currentRegion || '');
  if (!isChallengeRegionCode(region)) return null;
  const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((x: unknown): x is string => typeof x === 'string') : []);
  return listRegionChallengeDefinitions(region, {
    settings: input.settings, completedNames: strings(actor.challengesCompleted), unlockedIds: sanitizeUnlockedChallengeIds(actor.unlockedChallengeIds),
    day: Number(gs.day) || 1, seed: resolveEffectiveMatchSeed(gs, Number(input.settings.worldRngSeed) || 1), seasonNames: strings(actor.completedThisSeason), themes: input.themes || undefined
  }).map(toLegacyChallenge);
}

// ---- RV1: cosmetic draws are not the rival's ----------------------------------------------------------------------------------
/** The stream a Co-Pilot session token / takeover id is drawn from: the rival's AIReasoning stream before V10.1, HumanAutomation in a V10.1 match (the state may be the match or hold it as `gameState`). */
export function v101SessionRandomDomain(state: unknown, settings?: { classicRulesV100?: unknown } | null): 'AIReasoning' | 'HumanAutomation' {
  const inner = v99IsRecord(state) ? state.gameState : null;
  // V10.1 (SECTION 20BC, final verification): the stamp alone decides (a classic-rules match is stamped 1000 when it starts); the live switch is no longer read (see v101RivalRulesActive).
  void settings;
  return isV101Match(state) || isV101Match(inner) ? 'HumanAutomation' : 'AIReasoning';
}
/** One roll for `actor`'s action in the team executor: the human's roll comes from the HumanAutomation stream in a V10.1 match, everyone else's (and every earlier match) from `fallback` (the rival's stream). */
export function v101ActorRandom(actor: { kind?: unknown } | null | undefined, gameState: unknown, fallback: () => number, settings?: { classicRulesV100?: unknown } | null): number {
  return actor && actor.kind === 'human' && v101RivalRulesActive(gameState, settings) ? drawGameplayRandom('HumanAutomation') : fallback(); // V10.1 (SECTION 20BC): review fix — honours the classic rules switch
}

// ---- RV2: settings the solo rival does not read ---------------------------------------------------------------------------
export const V101_RIVAL_TEAM_ONLY_LABEL = 'Team modes only';
export const V101_RIVAL_TEAM_ONLY_NOTE = 'Team modes only: the one-on-one rival does not use this setting (it is read by the team AI).';
/**
 * Settings whose only readers are the team AI or the code after `return tuningChoice` in makeAiDecision (unreachable): in
 * AI Opponent, Scenario and Grand Tour they change nothing. Nothing is removed or re-wired — the controls keep working and
 * saved values stay; they only say so. (Re-wiring them changes the rival's strength and needs its own tuning release.)
 */
export const V101_RIVAL_TEAM_ONLY_SETTINGS: readonly string[] = [
  'aiWinConditionSpendingEnabled', 'aiWinConditionSpendingStrength', 'aiWinConditionAdaptationV2Enabled', 'aiRegionsMajorityRushEnabled', 'aiRegionRushIntensity',
  'aiInvestmentPriority', 'aiEquipmentPurchasePriority', 'aiSabotagePriority', 'aiSpecialAbilityPriority', 'aiEconomyInteractionWeight', 'aiMarketModifierAwareness',
  'aiGrandTourPriority', 'aiLoanRiskWeight', 'aiLoanRepaymentPriority', 'aiLoanRefinancingWeight', 'aiRegionalContractPriority', 'aiInfrastructurePriority',
  'aiRelicEquipPriority', 'aiCrisisMitigationPriority'
];
/** False when `settingKey` is read only by the team AI and the match is not a team match (so the solo rival ignores it); true for every other setting and every team mode. */
export function isSettingLiveForRival(settingKey: string | null | undefined, selectedMode: string | null | undefined): boolean {
  if (!settingKey || !V101_RIVAL_TEAM_ONLY_SETTINGS.includes(settingKey)) return true;
  return isTeamModeSelection(selectedMode);
}
/** The decision explainer's one-line effect summary for a setting the solo rival ignores, or null when it is live (the summary keeps its own text). */
export function v101TeamOnlySummary(settingKey: string | null | undefined, selectedMode: string | null | undefined): string | null {
  return isSettingLiveForRival(settingKey, selectedMode) ? null : V101_RIVAL_TEAM_ONLY_NOTE;
}
/** The "Team modes only" chip next to a control the solo rival does not read; nothing for any live setting. */
export function v101RivalLiveChipView(settingKey: string, selectedMode?: string | null): React.ReactElement | null {
  if (isSettingLiveForRival(settingKey, selectedMode)) return null;
  return <span className="ml-2 inline-block align-middle text-[10px] font-semibold px-1.5 py-0.5 rounded border border-current opacity-70 whitespace-nowrap" title={V101_RIVAL_TEAM_ONLY_NOTE} data-testid={`v101-team-only-${settingKey}`}>{V101_RIVAL_TEAM_ONLY_LABEL}</span>;
}
export const V101RivalLiveChip: React.FC<{ settingKey: string; selectedMode?: string | null }> = ({ settingKey, selectedMode }) => v101RivalLiveChipView(settingKey, selectedMode);

// ---- RV3: the recap's saved shape ------------------------------------------------------------------------------------------
/** Turns the recap keeps (the newest), moves it keeps per turn and the longest line of text it keeps. */
export const V101_RECAP_MAX_TURNS = 5;
export const V101_RECAP_MAX_MOVES = 8;
export const V101_RECAP_TEXT_MAX = 140;
/** One thing the rival did: what, the cash it made (+) or lost (−), and why it chose it. */
export interface V101RivalRecapMove { kind: string; text: string; cash: number; why: string }
export interface V101RivalRecapTurn {
  /** `rr` + a counter that only grows (never a clock or a random value). */
  id: string; day: number; moves: V101RivalRecapMove[];
  cashBefore: number; cashAfter: number;
  /** The player's cash minus the rival's, before and after the turn (positive = you lead). */
  leadBefore: number; leadAfter: number;
}
export interface V101RivalRecapState { turns: V101RivalRecapTurn[]; counter: number }

const v101Whole = (value: unknown, limit: number): number => { const n = Math.round(Number(value)); return Number.isFinite(n) ? Math.max(-limit, Math.min(limit, n)) : 0; };
const v101Clip = (value: unknown, max: number = V101_RECAP_TEXT_MAX): string => (typeof value === 'string' ? value.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '');

/** A saved recap made safe: at most V101_RECAP_MAX_TURNS turns of at most V101_RECAP_MAX_MOVES moves, whole-dollar amounts, short text, ids of the form rr<number>; null when nothing usable is left. */
export function sanitizeRivalRecapState(raw: unknown): V101RivalRecapState | null {
  if (!v99IsRecord(raw) || !Array.isArray(raw.turns)) return null;
  const turns: V101RivalRecapTurn[] = [];
  raw.turns.forEach((entry: unknown) => {
    if (!v99IsRecord(entry) || typeof entry.id !== 'string' || !/^rr\d{1,9}$/.test(entry.id) || !Array.isArray(entry.moves)) return;
    const moves: V101RivalRecapMove[] = [];
    entry.moves.forEach((move: unknown) => {
      if (!v99IsRecord(move)) return;
      const text = v101Clip(move.text);
      if (!text || moves.length >= V101_RECAP_MAX_MOVES) return;
      moves.push({ kind: v101Clip(move.kind, 24) || 'move', text, cash: v101Whole(move.cash, 1e9), why: v101Clip(move.why) });
    });
    turns.push({ id: entry.id, day: Math.max(0, v101Whole(entry.day, 9999)), moves, cashBefore: v101Whole(entry.cashBefore, 1e9), cashAfter: v101Whole(entry.cashAfter, 1e9), leadBefore: v101Whole(entry.leadBefore, 1e9), leadAfter: v101Whole(entry.leadAfter, 1e9) });
  });
  if (turns.length === 0) return null;
  const kept = turns.slice(-V101_RECAP_MAX_TURNS);
  const highest = kept.reduce((top, turn) => Math.max(top, Number(turn.id.slice(2))), 0);
  const counter = Math.max(highest, Math.max(0, v101Whole(raw.counter, 999999999)));
  return { turns: kept, counter };
}

/** The recap with one more finished turn (its id comes from the saved counter); older turns beyond the cap fall away. */
export function v101RecapAppend(prev: unknown, turn: Omit<V101RivalRecapTurn, 'id'>): V101RivalRecapState {
  const base = sanitizeRivalRecapState(prev) || { turns: [], counter: 0 };
  const counter = base.counter + 1;
  return { turns: [...base.turns, { ...turn, id: `rr${counter}` }].slice(-V101_RECAP_MAX_TURNS), counter };
}

// ---- RV3: what each move was, and why --------------------------------------------------------------------------------------
/** The few fields of the rival the recap reads before and after a move. */
export interface V101RecapSnapshot { money: number; completed: number; region: string; visited: string[]; seasonDone: string[] }
export function v101RecapSnapshotOf(actor: unknown): V101RecapSnapshot {
  const a = v99IsRecord(actor) ? actor : {};
  const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((x: unknown): x is string => typeof x === 'string') : []);
  return { money: Number(a.money) || 0, completed: Array.isArray(a.challengesCompleted) ? a.challengesCompleted.length : 0, region: String(a.currentRegion || ''), visited: strings(a.visitedRegions), seasonDone: strings(a.completedThisSeason) };
}

/** Where the chosen move stands on the chooser's own ranked list: 1 = its best-rated move, 0 = not on the list (a planner's move). */
export function v101RivalRankOf(action: unknown, ranked: ReadonlyArray<unknown>): number {
  const wanted = soloAiActionSignature(action);
  const at = ranked.findIndex(candidate => soloAiActionSignature(candidate) === wanted);
  return at < 0 ? 0 : at + 1;
}

/**
 * The one-line WHY of a move: where it stands on the real ranked list and the facts the list holds (the odds and stake of a
 * challenge, whether a region is new and what is open there, whether a sale outranked the best journey). Pure.
 */
export function v101RivalWhy(action: unknown, ranked: ReadonlyArray<unknown>, actor: unknown): { rank: number; why: string } {
  const act = v99IsRecord(action) ? action : {};
  const data = v99IsRecord(act.data) ? act.data : {};
  if (typeof data.why === 'string' && data.why) return { rank: 1, why: v101Clip(data.why) }; // V11.5: a move of the rival's own brain says itself what it stands on (rival-turn.ts)
  const rank = v101RivalRankOf(action, ranked);
  const lead = rank === 1 ? 'its best-rated move' : rank === 2 ? 'its second-best move' : rank > 2 ? `its number ${rank} move` : 'a move outside its usual ranking';
  const facts: string[] = [];
  if (act.type === 'challenge') {
    const chance = Number(data.successChance);
    if (Number.isFinite(chance) && chance > 0) facts.push(`${Math.round(chance * 100)}% odds`);
    const wager = Number(data.wager);
    if (Number.isFinite(wager) && wager > 0) facts.push(`${fmtMoney(wager)} stake`);
  } else if (act.type === 'travel') {
    const code = String(data.region || '');
    const snap = v101RecapSnapshotOf(actor);
    if (code && !snap.visited.includes(code)) facts.push('a region it had not visited');
    const open = ((REGIONS as Record<string, { challenges?: Array<{ name: string }> } | undefined>)[code]?.challenges || []).filter(c => !snap.seasonDone.includes(c.name)).length;
    if (open > 0) facts.push(`${open} open challenge${open === 1 ? '' : 's'} there`);
  } else if (act.type === 'sell') {
    const sellScore = rank > 0 && v99IsRecord(ranked[rank - 1]) ? Number((ranked[rank - 1] as Record<string, unknown>).score) || 0 : null;
    const journeys = ranked.filter((c): c is Record<string, unknown> => v99IsRecord(c) && c.type === 'travel').map(c => Number(c.score) || 0);
    if (sellScore !== null && journeys.length > 0 && sellScore > Math.max(...journeys)) return { rank, why: 'its stock was worth more than its best journey' };
  }
  return { rank, why: facts.length ? `${lead} (${facts.join(', ')})` : lead };
}

/** What the move was, in plain past tense. `after` is the rival once the move was done. */
export function v101RecapMoveText(action: unknown, before: V101RecapSnapshot, after: V101RecapSnapshot): { kind: string; text: string } {
  const act = v99IsRecord(action) ? action : {};
  const data = v99IsRecord(act.data) ? act.data : {};
  const type = String(act.type || 'move');
  const regionName = (code: unknown): string => { const c = String(code || ''); return (REGIONS as Record<string, { name?: string } | undefined>)[c]?.name || c; };
  const description = typeof act.description === 'string' ? act.description : type;
  let text: string;
  switch (type) {
    case 'challenge': { const name = v99IsRecord(data.challenge) ? String(data.challenge.name || 'a challenge') : 'a challenge'; text = `${after.completed > before.completed ? 'Won' : 'Lost'} ${name}`; break; }
    case 'travel': text = `Travelled to ${regionName(data.region)}`; break;
    case 'sell': text = `Sold ${String(data.resource || 'an item')}`; break;
    case 'craft': text = `Crafted ${String(v99IsRecord(data.recipe) ? data.recipe.output : data.output || 'an item')}`; break;
    case 'invest': text = `Invested in ${regionName(data.region)}`; break;
    case 'buy_equipment': text = `Bought ${description.replace(/^Buy /, '')}`; break;
    case 'sabotage': text = `Used ${description.replace(/^Sabotage: /, '')} against you`; break;
    case 'special_ability': text = `Used ${description.replace(/^Use /, '')}`; break;
    case 'region_deposit': text = description.replace(/^Deposit /, 'Deposited '); break;
    case 'cashout_region': text = description.replace(/^Cash out /, 'Cashed out '); break;
    // V11.5: what the rival's own brain can do besides (rival-turn.ts)
    case 'region_backing': text = description.replace(/^Back /, 'Backed '); break;
    case 'region_business': text = description.replace(/^Buy /, 'Bought ').replace(/^Expand /, 'Expanded '); break;
    case 'emergency_loan': text = description.replace(/^Take /, 'Took '); break;
    case 'repay_emergency_loan': text = description.replace(/^Repay /, 'Repaid '); break;
    case 'action_override': text = description.replace(/^Pay /, 'Paid '); break;
    case 'work': text = description.replace(/^Work /, 'Worked '); break;
    default: text = description;
  }
  return { kind: type, text: v101Clip(text) };
}

/** "+$660", "-$350", or '' for nothing. */
export function v101SignedMoney(n: number): string {
  const whole = Math.round(Number(n) || 0);
  return whole === 0 ? '' : `${whole > 0 ? '+' : '-'}${fmtMoney(Math.abs(whole))}`;
}

// ---- RV3: collecting one turn --------------------------------------------------------------------------------------------------
interface V101RecapPending { action: unknown; before: V101RecapSnapshot; why: string }
/** A turn being recorded. Created only when the setting is on; every function below does nothing to the match. */
export interface V101RivalRecapSession { day: number; cashBefore: number; playerCashBefore: number; pending: V101RecapPending | null; moves: V101RivalRecapMove[]; soldInLast: number }

/** Starts recording a rival turn — or returns null (and so computes nothing) when Rival Recap is off. */
export function startV101RecapSession(enabled: boolean, day: number, rivalCash: number, playerCash: number): V101RivalRecapSession | null {
  if (enabled !== true) return null;
  return { day: Math.max(0, Math.round(Number(day) || 0)), cashBefore: Math.round(Number(rivalCash) || 0), playerCashBefore: Math.round(Number(playerCash) || 0), pending: null, moves: [], soldInLast: 0 };
}
/** The rival has just decided: remember the move, where it stands on the ranked list `ranked` the chooser worked from, and the rival as it was. */
export function v101RecapNoteDecision(session: V101RivalRecapSession, action: unknown, ranked: ReadonlyArray<unknown>, actorBefore: unknown): void {
  session.pending = { action, before: v101RecapSnapshotOf(actorBefore), why: v101RivalWhy(action, ranked, actorBefore).why };
}
/** The move was carried out: add it with the cash it made or lost (consecutive sales are one line: "Sold 3 items"). */
export function v101RecapNoteCommit(session: V101RivalRecapSession, action: unknown, actorAfter: unknown): void {
  const pending = session.pending && session.pending.action === action ? session.pending : null;
  session.pending = null;
  const after = v101RecapSnapshotOf(actorAfter);
  const before = pending ? pending.before : after;
  const cash = Math.round(after.money - before.money);
  const described = v101RecapMoveText(action, before, after);
  const last = session.moves[session.moves.length - 1];
  if (described.kind === 'sell' && last && last.kind === 'sell') {
    session.soldInLast += 1;
    last.text = `Sold ${session.soldInLast} items`;
    last.cash += cash;
    return;
  }
  session.soldInLast = described.kind === 'sell' ? 1 : 0;
  if (session.moves.length >= V101_RECAP_MAX_MOVES) return;
  session.moves.push({ kind: described.kind, text: described.text, cash, why: pending ? pending.why : 'a move outside its usual ranking' });
}
/** Ends the turn: the finished turn (without its id) and the one History line that carries every why. */
export function v101RecapFinish(session: V101RivalRecapSession, cashAfter: number, playerCashAfter: number): { turn: Omit<V101RivalRecapTurn, 'id'>; historyLine: string } {
  const after = Math.round(Number(cashAfter) || 0);
  const playerAfter = Math.round(Number(playerCashAfter) || 0);
  const turn: Omit<V101RivalRecapTurn, 'id'> = { day: session.day, moves: session.moves.slice(0, V101_RECAP_MAX_MOVES), cashBefore: session.cashBefore, cashAfter: after, leadBefore: session.playerCashBefore - session.cashBefore, leadAfter: playerAfter - after };
  return { turn, historyLine: v101RecapHistoryLine(turn) };
}
/** One line for the Notification History: every move with its cash and its why. */
export function v101RecapHistoryLine(turn: Omit<V101RivalRecapTurn, 'id'>): string {
  const parts = turn.moves.map(m => `${m.text}${m.cash ? ` (${v101SignedMoney(m.cash)})` : ''}: ${m.why}`);
  const body = parts.length ? parts.join(' · ') : 'it made no move';
  return `🧭 Rival Recap, day ${turn.day} — ${body}. Rival cash ${fmtMoney(turn.cashBefore)} → ${fmtMoney(turn.cashAfter)}.`.slice(0, 900);
}

// ---- RV3: showing it ---------------------------------------------------------------------------------------------------------------
export const V101_RECAP_DISMISSED_KEY = 'aussie.v101.rival-recap-dismissed';
/** The key a dismissed turn is remembered under: the match's seed and the turn's id (ids restart with every match). */
export function v101RecapTurnKey(gameState: unknown, turn: { id: string }): string {
  return `${v99IsRecord(gameState) && Number.isFinite(Number(gameState.matchSeed)) ? Number(gameState.matchSeed) : 0}:${turn.id}`;
}
/** The turn the card shows now: Rival Recap on, a solo rival mode, the player's turn, a recorded turn the player has not dismissed — else null. */
export function v101RecapTurnToShow(input: { enabled: boolean; gameState: unknown; dismissedKey: string | null }): V101RivalRecapTurn | null {
  if (input.enabled !== true || !v99IsRecord(input.gameState)) return null;
  const gs = input.gameState;
  if (gs.gameMode !== 'game' || gs.currentTurn !== 'player' || !isSoloRivalModeSelection(gs.selectedMode)) return null;
  const recap = sanitizeRivalRecapState(gs.rivalRecap);
  const turn = recap ? recap.turns[recap.turns.length - 1] : null;
  return turn && v101RecapTurnKey(gs, turn) !== input.dismissedKey ? turn : null;
}
/** The dismissed turn this browser remembers (null when none, or when storage is blocked or holds junk). */
export function v101ReadRecapDismissed(storage: V99StorageLike | null): string | null {
  try { const raw = v99ReadJson(storage, V101_RECAP_DISMISSED_KEY); return v99IsRecord(raw) && typeof raw.key === 'string' ? raw.key.slice(0, 40) : null; } catch { return null; }
}
export function v101WriteRecapDismissed(storage: V99StorageLike | null, key: string): boolean {
  try { return v99WriteJson(storage, V101_RECAP_DISMISSED_KEY, { version: 1, key: String(key).slice(0, 40) }); } catch { return false; }
}

export interface V101RivalRecapCardProps {
  turn: V101RivalRecapTurn;
  rivalName: string;
  theme: { card: string; border: string; shadow: string; buttonSecondary: string };
  onDismiss: () => void;
}
/** The one-sentence summary a screen reader hears (and the card's first line). */
export function v101RecapHeadline(turn: V101RivalRecapTurn, rivalName: string): string {
  const change = turn.cashAfter - turn.cashBefore;
  const moves = turn.moves.length;
  return `${rivalName} made ${moves === 0 ? 'no move' : moves === 1 ? '1 move' : `${moves} moves`} on day ${turn.day} and ${change === 0 ? 'ended with the same cash' : change > 0 ? `gained ${fmtMoney(change)}` : `lost ${fmtMoney(-change)}`}.`;
}
/** "You lead by $300" / "The rival leads by $300" / "Level". */
export function v101RecapLeadText(lead: number): string {
  const whole = Math.round(Number(lead) || 0);
  return whole === 0 ? 'cash level' : whole > 0 ? `you lead by ${fmtMoney(whole)}` : `the rival leads by ${fmtMoney(-whole)}`;
}
/**
 * The recap card (no hooks): a region named by its heading, a polite one-line status for screen readers, the moves with their
 * cash and why, the cash before and after, and a Dismiss button. Escape dismisses it while focus is inside; nothing traps focus.
 */
export function V101RivalRecapCardView({ turn, rivalName, theme, onDismiss }: V101RivalRecapCardProps) {
  const headingId = `v101-rival-recap-h-${turn.id}`;
  return (
    <section role="region" aria-labelledby={headingId} tabIndex={-1} className={`${theme.card} ${theme.border} border rounded-xl px-3 py-2 ${theme.shadow} text-xs max-w-full outline-none`} data-testid="v101-rival-recap"
      onKeyDown={(event: React.KeyboardEvent<HTMLElement>) => { if (event.key === 'Escape') { event.stopPropagation(); onDismiss(); } }}>
      <div className="flex items-start gap-2">
        <h2 id={headingId} className="font-bold text-sm flex-1 min-w-0" data-testid="v101-rival-recap-heading">🧭 What {rivalName} did — day {turn.day}</h2>
        <span className="sr-only" role="status" data-testid="v101-rival-recap-status">{v101RecapHeadline(turn, rivalName)}</span>
        <button type="button" className={`${theme.buttonSecondary} px-2 py-0.5 rounded text-xs min-h-[32px] min-w-[32px] shrink-0`} onClick={onDismiss} aria-label="Dismiss the rival recap" title="Dismiss (Esc)" data-testid="v101-rival-recap-dismiss">✕</button>
      </div>
      {turn.moves.length === 0
        ? <p className="mt-1 opacity-80" data-testid="v101-rival-recap-empty">{rivalName} made no move this turn.</p>
        : (
          <ul className="mt-1 space-y-1 leading-snug" data-testid="v101-rival-recap-moves">
            {turn.moves.map((move, i) => (
              <li key={`${turn.id}-${i}`} data-testid="v101-rival-recap-move">
                <span className="font-semibold">{move.text}</span>
                {move.cash !== 0 && <span className={move.cash > 0 ? 'font-semibold text-green-600' : 'font-semibold text-red-600'} data-testid="v101-rival-recap-cash"> ({v101SignedMoney(move.cash)})</span>}
                <span className="opacity-80">: {move.why}</span>
              </li>
            ))}
          </ul>
        )}
      <p className="mt-1 opacity-90" data-testid="v101-rival-recap-totals">
        Rival cash {fmtMoney(turn.cashBefore)} → {fmtMoney(turn.cashAfter)}. Cash gap: {v101RecapLeadText(turn.leadBefore)} → {v101RecapLeadText(turn.leadAfter)}.
      </p>
    </section>
  );
}
/** The card as the play screen mounts it. (It keeps no state of its own: the screen decides when it is shown.) */
export const V101RivalRecapCard: React.FC<V101RivalRecapCardProps> = props => <V101RivalRecapCardView {...props} />;

// ---- RV4: a headless match for the balance check (lab tool, never called by the game) ----------------------------------------

// ---- Self-tests (v101rv) -----------------------------------------------------------------------------------------------------
// <<V101-SLOT RIVAL end>>

