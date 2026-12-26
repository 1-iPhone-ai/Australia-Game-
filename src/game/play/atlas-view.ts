// <imports> written by `npm run imports`: do not edit this block
import { LOAN_AMOUNT, LOAN_INTEREST_RATE, MAX_ACTIVE_LOANS } from '../data/regions-challenges-goods';
import { REGION_MIN_CONTROL_STAKE } from '../assistants/command-center';
import { MERCY_STREAK_DAYS } from '../rival/match-flow';
import { V101_WORK_WAGE } from '../advice/advice-you-can-trust';
import {
  type AtlasAdviser, type AtlasAnswer, type AtlasBadge, type AtlasBlock, type AtlasBriefing, type AtlasDock, type AtlasMapRegion, type AtlasMapView,
  type AtlasMove, type AtlasPlan, type AtlasRegionId, type AtlasRegionPanel, type AtlasReveal, type AtlasRow, type AtlasScore, type AtlasSite,
  type AtlasStep, type AtlasSummary, type AtlasUi,
} from '../../atlas/types';
import { ATLAS_PLACES, ATLAS_REGION_NAMES, atlasSiteAs } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { atlasRegionKnown } from '../../atlas/panels';
import { kernelSeasonOn } from '../../kernel/tables';
import { kernelCopy, type KernelGoal, type KernelSeat, type KernelState } from '../../kernel/state';
import {
  kernelActionsLeft, kernelAttempt, kernelBackingPrice, kernelBusinessPrice, kernelChance, kernelExtraPrice, kernelFare, kernelGoalValue, kernelHolder,
  kernelIncome, kernelLoanDue, type KernelMove, kernelMoveActions, kernelMoveCost, type KernelOutcome, kernelPlay, kernelPrize, kernelRefusal,
  kernelRegionName, kernelSale, kernelStakeToTake, kernelUnitSale,
} from '../../kernel/play';
import { kernelCount, type KernelNight } from '../../kernel/night';
import { type KernelJournal, kernelPrint, KernelReplayer } from '../../kernel/journal';
import { type KernelNote } from '../../kernel/story';
import { KernelChronicle, kernelCounted, type KernelPast, kernelReasons } from '../../kernel/chronicle';
import { kernelExpect, kernelExpectNight, kernelMeanFind, type KernelSpread } from '../../kernel/expect';
import { mindPointWorth } from '../../mind/goal';
import { mindLooksAhead } from '../../mind/ground';
import { MIND_STEADY, mindForage, mindOffer, mindOfferMove, mindStake, type MindStyle, mindSurvey, mindTrip, mindWorth } from '../../mind/forage';
import { MIND_ASSET } from '../../mind/assets';
import { MIND_REACH, MIND_SOLITARY, mindSurveyMap } from '../../mind/contend';
import { mindTour } from '../../mind/tour';
import { MIND_FAR, mindLook, mindStaysIn } from '../../mind/plan';
import { mindIf } from '../../mind/news';
import { mindForecast, type MindForecast, MindHabits, type MindLevel } from '../../mind/forecast';
import { mindHeading, type MindHeading } from '../../mind/heading';
import { mindPlans } from '../../mind/rival';
import { type Delegation, type MandateStep } from '../../mind/mandate';
import { type GuardMore, guardVain, mindGuard } from '../../mind/guard';
import { type KernelWords } from './kernel-play';
import {
  atlasBlocked, atlasCash, atlasKey, atlasList, atlasMany, atlasOffer, type AtlasOffer, atlasPlus, atlasSales, atlasShopping, atlasStakes, atlasSureStake,
  atlasValue, atlasWeighs,
} from './atlas-quotes';
import { atlasClaimed, atlasRivalSays, atlasSaysAndDoes, atlasTelling } from './atlas-rival';
import {
  atlasAnswers, atlasAsked, atlasBackReason, atlasBeforeAll, atlasBusinessRow, atlasByInfluence, atlasDecideReason, atlasDecision, atlasEventAhead,
  atlasHoldingRule, atlasInvestReason, atlasOfferWords, atlasOptionName, atlasOptionPrice, atlasPaidLastNight, atlasSkies, atlasSkyRows, atlasStanding,
  atlasTakesHold, atlasThere,
} from './atlas-contest';
import {
  type AtlasAim, atlasAimAnswer, atlasAimLine, atlasAimMove, atlasAimQuestions, atlasAimReason, atlasAimSummary, atlasFinalAdvised, atlasFinalSite,
  atlasGoalBlocks, atlasMissing, atlasMoneyDays, atlasStampsAt, atlasTourPlan, atlasWantsLand,
} from './atlas-aim';
import { atlasAssetGroup, atlasAssetPays, atlasAssetReason, atlasAssets } from './atlas-assets';
import { atlasBankFirst, atlasBankGroup, atlasExtraGroups, atlasExtraMove, type AtlasExtras, atlasRiskIt } from './atlas-extras';
import { atlasEventLine, type AtlasExtraLayer, atlasLayerView } from './atlas-layers';
import { regionalBlocks, type RegionalDesk, regionalOwed } from './regional-decision';
import { guardNote } from './atlas-guard';
import { type PilotDraft } from './atlas-pilot';
import { type Known, knownBrief, knownFirst, knownOrder } from './atlas-known';
import { type AtlasHoped, atlasReplanned } from './atlas-replan';
import { type AtlasEnded, endingAgain, endingBlocks, endingHere, endingLesson, endingOn, endingReason, endingWas } from './atlas-ending';
import { dealToday, type DealWorld } from '../windows/deal-pages';
// </imports>
// ============================================================================
// THE ATLAS: A LIVE MATCH AS PLAIN DATA
// ============================================================================
// Turns the match, as the rulebook sees it, into what the Atlas draws. Prices, odds and prizes are the rulebook's own
// quotes, the advice is the planner's, and everything about the past is read from the match journal. Nothing here changes
// the match or rolls one of its dice: a screen can be built as often as somebody looks at it.
// ============================================================================

/** What a screen is built from. */
export interface AtlasScene {
  /** The match as the rulebook sees it now. */
  readonly s: KernelState;
  readonly past: KernelChronicle;
  readonly ui: AtlasUi;
  /** The stake the player chose, or null until there is a choice. */
  readonly stake: number | null;
  /** The other side's name. Empty = the player is alone. */
  readonly rival: string;
  /** How strong it plays. */
  readonly level?: MindLevel;
  /** Why the player's buttons have to wait. Empty = they need not. */
  readonly wait: string;
  /** What the rival did last, while it plays. */
  readonly status: string;
  /** Where the rival is likely to go (atlasHeading), best first. */
  readonly heading: readonly MindHeading[];
  /** The earlier day on the screen (everything else here is of that morning, too), or null for the match as it stands. */
  readonly that: AtlasDay | null;
  /** The forecast of this position, and the same forecast for a position or a way to go on that is only imagined. */
  readonly ahead: MindForecast;
  readonly foresee: AtlasForesight;
  /** Works out something that takes long, once for this position under this name (thoughts.ts). Without it everything is worked out whenever somebody asks. */
  readonly long?: <T>(name: string, work: () => T) => T;
  /** What was said across the table. Null or left out: the rival of this match says nothing. */
  readonly words?: KernelWords | null;
  /** A line the rival of a Classic match said on that morning. */
  readonly voice?: { readonly day: number; readonly text: string } | null;
  /** What this match is about when the scores do not decide it (atlas-aim.ts). */
  readonly aim?: AtlasAim | null;
  /** A decision that a region asks for, and what earlier ones still bring (regional-decision.ts). */
  readonly regional?: RegionalDesk | null;
  /** Equipment, sabotage and double or nothing, as far as this match has them (atlas-extras.ts). */
  readonly extras?: AtlasExtras | null;
  /** What was handed over to the Co-Pilot, and the limits that the form begins with. */
  readonly pilot?: { readonly told: Delegation; readonly draft: PilotDraft };
  /** What the Co-Pilot knows about the player, as it was when the match began (atlas-known.ts). */
  readonly known?: Known | null;
  /** What the safety check knows of this match. None = the player does not want to be warned, or nothing can be pressed. */
  readonly guard?: GuardMore | null;
  /** Where contracts and deals are read from, in a match that has them (deal-pages.ts). */
  readonly deals?: DealWorld | null;
  /** What the plan said yesterday about this morning, when the player looked at it and went along with it. */
  readonly hoped?: AtlasHoped | null;
  /** The match is over: what has been read about it so far (atlas-ending.ts). It stays while an earlier day is on the screen. */
  readonly ending?: AtlasEnded | null;
}
/** Who is playing now: the player, the rival, or the Co-Pilot for the player. */
export type AtlasTurn = 'you' | 'rival' | 'copilot';
/** Why nothing can be pressed while somebody else plays; '' = it is the player's turn. */
export const atlasWait = (s: KernelState, turn: AtlasTurn, rival: string): string => (turn === 'copilot' ? 'Co-Pilot is playing for you' : turn === 'rival' || s.turn === 1 ? `${rival || 'The night'} is ${rival ? 'playing' : 'falling'}` : '');
export type AtlasForesight = (s: KernelState, style?: MindStyle, anew?: boolean) => MindForecast;
/** What the map alone needs: a match that has not begun has no forecast yet. */
export type AtlasMapScene = Pick<AtlasScene, 's' | 'past' | 'stake' | 'rival' | 'wait' | 'heading' | 'that' | 'words' | 'aim' | 'guard'>;
/** A day already played: the match on that morning, what led to it, what it looked like then, and what both sides did. */
export interface AtlasDay { readonly day: number; /** The last day that can be looked at. */ readonly last: number; readonly s: KernelState; readonly past: KernelChronicle; readonly lines: readonly string[]; readonly ahead: MindForecast; readonly foresee: AtlasForesight }
/** Nothing can be played on this screen: the match is over, or it shows an earlier day. */
const atlasStill = (scene: AtlasMapScene): boolean => scene.s.over !== null || scene.that !== null;

/** The dot between two short facts. In Overpass it has no width of its own, so it takes one more space after it. */
const ATLAS_DOT = ' ·\u00a0 ';
export const atlasGoalWords = (s: KernelState): string => ({ money: 'money', netWorth: 'net worth', regions: 'regions held', challenges: 'challenge points' })[s.rules.goal];
export const atlasRegionName = (s: KernelState, region: number): string => { const id = s.rules.tables.regions[region]; return atlasRegionKnown(id) ? ATLAS_REGION_NAMES[id] : kernelRegionName(s.rules.tables, region); };
export const atlasRegionId = (s: KernelState, region: number): AtlasRegionId => s.rules.tables.regions[region] as AtlasRegionId;
export const atlasGoods = (s: KernelState, goods: readonly (readonly [number, number])[]): string => atlasList(goods.map(([good, n]) => (n > 1 ? `${n} × ${s.rules.tables.goods[good]}` : s.rules.tables.goods[good])));
export const atlasSum = (list: readonly number[]): number => list.reduce((sum, n) => sum + n, 0);
export const atlasLead = (s: KernelState, rival: string): number => kernelGoalValue(s, 0, s.rules.goal) - (rival === '' ? 0 : kernelGoalValue(s, 1, s.rules.goal));
/** Level in what counts, with something else that decides it: who has more of that, in words. '' otherwise. `was` = on a day gone by, or at the end of a finished match. */
export function atlasTied(s: KernelState, rival: string, was: boolean = s.over !== null): string {
  const { winner, decidedBy } = s.over ?? kernelCount(s);
  if (rival === '' || decidedBy === null || decidedBy === s.rules.goal || Math.round(atlasLead(s, rival)) !== 0) return '';
  const more = { money: 'more money', netWorth: 'the higher net worth', regions: 'more regions', challenges: 'more points' }[decidedBy];
  return `${winner === 0 ? 'you' : rival} ${was ? 'had' : winner === 0 ? 'have' : 'has'} ${more}, which ${s.over ? 'settled' : was ? 'would have decided' : 'would decide'} it`;
}
/** Who would win as it stands: a level match goes to the side with more of the next thing that counts. */
export const atlasLeads = (s: KernelState, rival: string): boolean => (atlasTied(s, rival) === '' ? atlasLead(s, rival) >= 0 : (s.over ?? kernelCount(s)).winner === 0);
/** What selling everything in the bag brings here. */
export const atlasBagWorth = (s: KernelState): number => atlasSum(s.sides[0].goods.map((units, good) => (units >= 1 ? atlasSum(kernelSale(s, 0, good, Math.floor(units))) : 0)));

/** Where the rival is likely to go next, given what it says it is after. It is the same answer all day unless the rival itself moves: the caller keeps it. */
export function atlasHeading(s: KernelState, level: MindLevel = 'medium', words: KernelWords | null = null): readonly MindHeading[] {
  const claim = words?.claim?.aim ?? null, name = `${kernelPrint(s)} ${level} ${JSON.stringify(claim)}`, known = ATLAS_HEADINGS.get(name); if (known) return known;
  const list = mindHeading(s, 1, level, claim); if (ATLAS_HEADINGS.size >= 8) ATLAS_HEADINGS.clear();
  ATLAS_HEADINGS.set(name, list); return list;
}
/** The last few positions it was worked out for: the map and the reading of a question ask for the same one. */
const ATLAS_HEADINGS = new Map<string, readonly MindHeading[]>();
/** What that answer depends on, in one line. */
export const atlasHeadingKey = (s: KernelState): string => `${s.day} ${s.turn} ${s.sides[1].region} ${Math.round(s.sides[1].cash)} ${s.sides[1].used} ${s.sides[1].closed.join('')}${s.rules.contest ? ` ${s.sides[0].influence.join('')} ${s.sides[1].influence.join('')} ${s.owners.join('')}` : s.rules.goal === 'regions' ? ` ${s.stakes.join(' ')}` : ''}`;

// ---- The forecast in words -------------------------------------------------------------------------------------------
// Everything here looks ahead, and says so: "likely", "about", "forecast". What has happened is told elsewhere, in plain
// numbers. All of it comes from the one forecast (src/mind/forecast.ts).

/** A chance to win. Nothing is certain before the end. */
export const atlasChance = (chance: number): string => atlasPercent(Math.max(0.01, Math.min(0.99, chance)));
/** An amount that is only likely, in round numbers. */
export function atlasAbout(s: KernelState, n: number, sign = false): string {
  const size = Math.abs(n), step = s.rules.goal === 'regions' || s.rules.goal === 'challenges' ? 1 : size >= 20000 ? 1000 : size >= 2000 ? 100 : 50;
  return atlasValue(s, Math.round(n / step) * step, sign);
}
/** The likely finish: what you will have, or against a rival your lead ("+$4,300", "level"). */
export const atlasFinish = (s: KernelState, n: number, duel: boolean): string => { const lead = atlasAbout(s, n, duel); return duel && lead === atlasAbout(s, 0, true) ? 'level' : lead; };
/** "between −$1,200 and +$2,300", "between −2 and +3 regions" */
export const atlasBetween = (s: KernelState, [low, , high]: readonly [number, number, number], sign: boolean): string => {
  const from = atlasAbout(s, low, sign), to = atlasAbout(s, high, sign);
  return from === to ? `at ${to}` : `between ${from.replace(/ (region|point)s?$/, '')} and ${to}`;
};
/**
 * What would be likely if the match stood like this instead. An ordinary move leaves the days after today as they looked this
 * morning. Money that is put away changes all of them (`anew`): they are worked out again for both cases, and what differs is
 * added to the forecast on the screen. On a contested map the forecast itself notices when the map changes, so what is said
 * here is exactly what the screen shows after the move.
 */
export function atlasImagine({ s, ahead, foresee }: Pick<AtlasScene, 's' | 'ahead' | 'foresee'>, after: KernelState, anew: boolean): MindForecast {
  if (!anew || after.over || (s.rules.contest && after.sides[0].loans.length === s.sides[0].loans.length)) return foresee(after);
  const is = foresee(after, MIND_STEADY, true), was = foresee(s, MIND_STEADY, true), moved = (shown: number, a: number, b: number): number => shown + a - b;
  return {
    ...is, chance: ahead.chance === null ? null : Math.max(0, Math.min(1, moved(ahead.chance, is.chance!, was.chance!))), end: [moved(ahead.end[0], is.end[0], was.end[0]), moved(ahead.end[1], is.end[1], was.end[1])],
    sides: ahead.sides.map((side, i) => [moved(side[0], is.sides[i][0], was.sides[i][0]), moved(side[1], is.sides[i][1], was.sides[i][1])] as const),
    ahead: ahead.ahead.map((day, i) => [moved(day[0], is.ahead[i][0], was.ahead[i][0]), moved(day[1], is.ahead[i][1], was.ahead[i][1]), moved(day[2], is.ahead[i][2], was.ahead[i][2])] as const)
  };
}
/** From which difference on a change of the chance is worth a verdict: two points. Smaller ones are lost in the noise of a match (tools/lab/whatif.mjs). */
export const ATLAS_NOTABLE = 0.02;
/** What a change does to the chance to win, or to your own finish where the two scores do not decide the match: a verdict and both numbers. */
export function atlasChange({ s }: AtlasScene, was: Pick<MindForecast, 'chance' | 'end'>, is: Pick<MindForecast, 'chance' | 'end'>): string {
  if (is.chance === null || was.chance === null) { const gain = is.end[0] - was.end[0], much = Math.abs(gain) > 0.02 * Math.max(1, was.end[0]); return `${much ? (gain > 0 ? 'That helps.' : 'I would not.') : 'It changes little.'} Your likely finish ${atlasAbout(s, was.end[0]) === atlasAbout(s, is.end[0]) ? `stays at ${atlasAbout(s, was.end[0])}` : `goes from ${atlasAbout(s, was.end[0])} to ${atlasAbout(s, is.end[0])}`}.`; }
  const gain = is.chance - was.chance;
  return `${gain < -ATLAS_NOTABLE ? 'I would not.' : gain > ATLAS_NOTABLE ? 'That helps.' : 'It changes little.'} Your win chance ${atlasChance(is.chance) === atlasChance(was.chance) ? `stays at ${atlasChance(was.chance)}` : `goes from ${atlasChance(was.chance)} to ${atlasChance(is.chance)}`}.`;
}

// ---- What to do next -------------------------------------------------------------------------------------------------

/**
 * The adviser's move. The Tourist's second try comes first, because it takes no action. On a contested map the player who looks some
 * evenings ahead decides (plan.ts; in a match from V11.5 the one who counts land, businesses and the rival's next steps, contend.ts), else
 * the season tour (tour.ts). `ahead` = false for days that are only imagined: there the steady player goes on, as in the look ahead itself.
 * A match with an aim of its own has its own planner (atlas-aim.ts). Null = nothing is left to do, or only the final of a tour, which is no move of the rulebook.
 */
export function atlasBest(s: KernelState, bet: number, extra = MIND_STEADY.extra, style: MindStyle = MIND_STEADY, ahead = true, aim: AtlasAim | null = null): KernelMove | null {
  if (s.over) return null;
  const side = s.sides[0], again = side.retry && side.abilityLeft >= 1 && side.retry.site >= 0 ? atlasOffer(s, side.retry.site, bet) : null, stamp = again !== null && aim?.tour ? (atlasMissing(aim.tour) >> s.rules.tables.sites[again.site].region) & 1 : 0;
  if (again?.move.retry && (again.worth > 0 || stamp) && kernelRefusal(s, 0, again.move) === null) return again.move;
  // Where the adviser weighs the amount itself (atlasStakes), half of today's cash limits today and not the evenings it looks ahead: the planner never stakes more than half of the cash of the moment.
  const how: MindStyle = { ...style, cap: atlasWeighs(s) && bet >= atlasStakes(s, null).bet ? Math.max(bet, style.cap) : bet, sure: atlasSureStake(s, bet), extra };
  if (aim) { const next = atlasAimMove(s, aim, how); return next && next !== 'final' && kernelRefusal(s, 0, next) === null ? next : null; }
  const far = style === MIND_STEADY && mindLooksAhead(s);
  // What the safety check would have to ask about is not recommended while there is something else to do.
  const risky = (one: KernelMove): boolean => mindGuard(s, [one], ATLAS_NO_PROMISES).some(found => found.level === 'ask');
  const move = !far ? (s.rules.contest ? mindForage(s, 0, how) : mindTour(s, 0, how)) : ahead ? mindLook(s, 0, MIND_FAR, how, undefined, risky) : mindForage(s, 0, how, undefined, MIND_SOLITARY);
  if (move?.t === 'extra' && mindPlans(s) && guardVain(s)) return null; // on the last evening it buys nothing that cannot count any more
  return mindStaysIn(s, 0, move && kernelRefusal(s, 0, move) === null ? move : null);
}
export const ATLAS_NO_PROMISES: GuardMore = { promises: [], land: true, final: -1 };

/** A move as a button: what it is, and the price or the odds beside it. */
export function atlasMoveOf(s: KernelState, move: KernelMove, wait: string): AtlasMove {
  const t = s.rules.tables, sale = move.t === 'sell', key = sale ? 'sell:all' : atlasKey(move), blocked = atlasBlocked(s, sale ? atlasSales(s) : [move], wait);
  const say = (title: string, detail: string): AtlasMove => ({ key, title, detail, ...(blocked === undefined ? {} : { blocked }) });
  switch (move.t) {
    case 'challenge': { const [chance, prize] = atlasOdds(s, move), points = atlasPoints(s, move.site); return say(t.sites[move.site].name, `${atlasPercent(chance)} to win ${atlasCash(prize)}${points > 0 ? ` and ${atlasMany(points, 'point')}` : ''}`); }
    case 'travel': { const fare = kernelFare(s, 0, move.to); return say(`Travel to ${atlasRegionName(s, move.to)}`, fare > 0 ? `${atlasCash(fare)} fare` : 'free trip'); }
    case 'sell': return say('Sell everything', atlasCash(atlasBagWorth(s)));
    case 'work': return say('Work for wages', atlasCash(V101_WORK_WAGE));
    case 'extra': return say('Buy one more action', atlasCash(kernelExtraPrice(s, 0)));
    case 'stake': return say(`Hold ${atlasRegionName(s, move.region)}`, atlasCash(move.amount));
    case 'back': { const price = kernelBackingPrice(s, 0); return say(`Back ${atlasRegionName(s, move.region)}`, price > 0 ? atlasCash(price) : 'free'); }
    case 'invest': return say(`${s.levels[move.region] > 0 ? 'Expand' : 'Buy'} ${t.business[move.region].name}`, atlasCash(kernelBusinessPrice(s, move.region, 0)));
    case 'decide': return say(atlasOptionName(s, move.option), atlasOptionPrice(s, move.option));
    case 'cashout': return say(`Give up ${atlasRegionName(s, move.region)}`, atlasPlus(Math.floor(s.stakes[move.region] * 0.5)));
    case 'borrow': return say(`Borrow ${atlasCash(LOAN_AMOUNT)}`, `${Math.round(LOAN_INTEREST_RATE * 100)}% a night`);
    case 'repay': return say('Repay the loan', atlasCash(kernelMoveCost(s, 0, move)));
    case 'craft': return say(`Make ${t.goods[t.recipes[move.recipe].output]}`, atlasPercent(Math.min(1, s.sides[0].who.craftChance)));
    case 'buy': return say(`Buy ${atlasGoods(s, [[move.good, move.units]])}`, atlasCash(kernelMoveCost(s, 0, move)));
  }
}
export const atlasOdds = (s: KernelState, move: Extract<KernelMove, { t: 'challenge' }>): readonly [number, number] => {
  const shown = kernelChance(s, 0, move.site);
  return [kernelAttempt(s.sides[0].who.talents, shown, s.rules.tables.sites[move.site].difficulty, move.ability === true, move.retry === true), kernelPrize(s, 0, move.site, move.stake, shown)];
};

/** What a win counts in a match for points; 0 in every other match. */
export const atlasPoints = (s: KernelState, site: number): number => (s.rules.goal === 'challenges' ? s.rules.tables.sites[site].points : 0);
/** The smallest stake that takes a region, in round tens. */
export const atlasTake = (s: KernelState, region: number): number => Math.ceil(kernelStakeToTake(s, 0, region) / 10) * 10;
/** What an attempt is worth in this match: money, and points where they count. */
export const atlasWorth = (s: KernelState, offer: AtlasOffer): number => offer.worth + offer.chance * mindPointWorth(s, offer.site);
export const atlasTenths = (n: number): string => (Math.round(n * 10) / 10).toFixed(1);

/** Open sites of a region for the player. */
export const atlasOpen = (s: KernelState, region: number): readonly number[] => s.rules.tables.sitesIn[region].filter(site => !s.sides[0].closed[site]);

/** What a reason is made from. With the forecast it also says what the move does to the win chance. */
export type AtlasGrounds = Pick<AtlasScene, 's' | 'rival'> & Partial<Pick<AtlasScene, 'ahead' | 'foresee' | 'aim'>>;
export const atlasReason = (scene: AtlasGrounds, move: KernelMove | null): string => (scene.aim ? atlasAimReason({ s: scene.s, rival: scene.rival, aim: scene.aim }, move, atlasPlainReason(scene, move)) : atlasPlainReason(scene, move));
function atlasPlainReason(scene: AtlasGrounds, move: KernelMove | null): string {
  const { s, rival } = scene;
  if (!move) return `${kernelActionsLeft(s, 0) < 1 ? 'No actions left today. ' : ''}End the day${rival ? ` to see what ${rival} does` : ''}.`;
  switch (move.t) {
    case 'challenge': {
      const [chance, prize] = atlasOdds(s, move), worth = chance * prize - (1 - chance) * move.stake;
      const free = move.retry ? `${s.sides[0].who.ability} gives you one more try${s.sides[0].who.talents.second > 0 ? ' with better odds' : ''}, and it takes no action. ` : '';
      const points = atlasPoints(s, move.site), pays = `${atlasCash(prize)}${points > 0 ? ` and ${atlasMany(points, 'point')}` : ''}`;
      const holds = atlasTakesHold(s, rival, s.rules.tables.sites[move.site].region, 1);
      if (chance >= 1) return `${s.sides[0].who.ability} makes this one certain: it pays ${pays}${holds ? ` and ${holds}` : ''}.`;
      return `${free}${atlasPercent(chance)} chance to win ${pays}; you lose ${atlasCash(move.stake)} if it fails. Worth ${points > 0 ? `${atlasTenths(chance * points)} points and ` : ''}${atlasPlus(worth)} on average.${holds ? ` A win also ${holds}.` : ''}${atlasStakesOfIt(scene, move)}`;
    }
    case 'travel': {
      const there = atlasOpen(s, move.to).length, here = atlasOpen(s, s.sides[0].region).length, fare = kernelFare(s, 0, move.to), back = kernelMeanFind(s, 0, move.to);
      const land = s.rules.goal === 'regions' && !s.rules.contest ? kernelHolder(s, move.to) : 0, takes = atlasCash(atlasTake(s, move.to));
      const why = s.rules.contest ? atlasThere(s, rival, move.to) : land === 0 ? '' : land === 1 ? `${rival || 'The rival'} holds it: ${takes} takes it over. ` : `Nobody holds it yet: ${takes} takes it. `;
      return `${why}${atlasMany(there, 'open site')} there and ${here} left here. The trip ${fare > 0 ? `costs ${atlasCash(fare)}` : 'is free'}${back >= 1 ? ` and selling what you find returns about ${atlasCash(Math.round(back / 10) * 10)}` : ''}.`;
    }
    case 'sell': return `Selling uses no action and brings ${atlasCash(atlasBagWorth(s))} here.`;
    case 'work': return `A steady ${atlasCash(V101_WORK_WAGE)}. Nothing better is open within reach today.`;
    case 'repay': {
      const loan = s.sides[0].loans[move.loan], night = (loan.principal ?? loan.amount) * LOAN_INTEREST_RATE * s.sides[0].mods.interest;
      return `The loan costs ${atlasCash(night)} every night. Paying it back takes no action and leaves you ${atlasCash(Math.floor(s.sides[0].cash) - kernelLoanDue(loan))}.`;
    }
    case 'borrow': return `${atlasCash(Math.floor(s.sides[0].cash))} is too little to stake. A loan brings ${atlasCash(LOAN_AMOUNT)} at once, takes no action and costs ${atlasCash(LOAN_AMOUNT * LOAN_INTEREST_RATE * s.sides[0].mods.interest)} every night. Pay it back as soon as you have twice its price.`;
    case 'extra': return s.rules.goal === 'challenges' ? `This match counts points: ${atlasCash(kernelExtraPrice(s, 0))} buys one more attempt today.` : `Another ${s.rules.goal === 'regions' ? 'move' : 'attempt'} here brings more on average than the ${atlasCash(kernelExtraPrice(s, 0))} it costs to go on today.`;
    case 'stake': {
      const holder = kernelHolder(s, move.region), name = atlasRegionName(s, move.region), need = atlasTake(s, move.region), counts = s.rules.goal === 'regions' ? 'This match counts regions. ' : '';
      const more = move.amount >= need + 10 ? ` You stake ${atlasCash(move.amount)}: the other ${atlasCash(move.amount - need)} make it harder to take back.` : '';
      return holder === 1 ? `${counts}${rival || 'The rival'} holds ${name}: ${atlasCash(need)} takes it over, one more for you and one less for ${rival || 'the rival'}.${more}` : `${counts}Nobody holds ${name} yet: ${atlasCash(need)} takes it.${more}`;
    }
    case 'back': return atlasBackReason(s, rival, move.region);
    case 'invest': return s.rules.contest ? atlasInvestReason(s, move.region) : atlasAssetReason(s, move.region, scene.aim);
    case 'decide': return atlasDecideReason(s, rival, move.option);
    default: return '';
  }
}

/** What hangs on an attempt: the chance to win the match now, after a win and after a loss. Left out when it makes no difference that can be seen. */
function atlasStakesOfIt({ s, rival, ahead, foresee }: AtlasGrounds, move: KernelMove): string {
  if (rival === '' || !ahead || !foresee || ahead.chance === null) return '';
  const won = mindIf(s, move, true), lost = mindIf(s, move, false);
  if (!won || !lost) return '';
  const [now, up, down] = [ahead.chance, foresee(won).chance!, foresee(lost).chance!].map(atlasChance);
  return up === down ? '' : ` Your win chance: ${now} now, ${up} if it works, ${down} if not.`;
}

export const atlasTitle = (s: KernelState, move: KernelMove | null): string => {
  if (!move) return 'End the day.';
  const button = atlasMoveOf(s, move, '');
  return move.t === 'challenge' && move.retry ? `Try again: ${button.title}.` : `${button.title}.`;
};

// ---- The summary at the top ------------------------------------------------------------------------------------------

export function atlasSummary(scene: AtlasScene): AtlasSummary {
  const { s, rival, ahead, that } = scene;
  const value = (seat: KernelSeat): number => kernelGoalValue(s, seat, s.rules.goal), day = Math.min(s.over ? s.day - 1 : s.day, s.rules.totalDays - 1); // a match ends in the night after its last day
  // Cash decides what can be done, so it is named whenever the score is something else.
  const score = (seat: KernelSeat, name: string, tone: AtlasScore['tone']): AtlasScore => ({ name: value(seat) === s.sides[seat].cash ? name : `${name}, ${atlasCash(Math.floor(s.sides[seat].cash))}`, tone, text: atlasValue(s, Math.floor(value(seat))) });
  const plain: AtlasSummary = {
    day, days: s.rules.totalDays - 1, season: s.rules.tables.seasons[s.over ? kernelSeasonOn(day) : s.season],
    scores: rival === '' ? [score(0, 'You', 'you')] : [score(0, 'You', 'you'), score(1, rival, 'foe')],
    outlook: s.over ? { label: 'Result', text: rival === '' ? 'Done' : s.over.winner === 0 ? 'Won' : 'Lost', share: null }
      : ahead.chance === null ? { label: 'Likely finish', text: atlasAbout(s, ahead.end[0]), share: null } : { label: that ? 'Chance then' : 'Win chance', text: atlasChance(ahead.chance), share: ahead.chance }
  };
  return scene.aim ? atlasAimSummary(scene, plain) : plain;
}

// ---- The map ---------------------------------------------------------------------------------------------------------

const ATLAS_BADGES: Readonly<Record<string, AtlasBadge>> = { Scientist: 'flask', Businessman: 'briefcase', Explorer: 'compass', Tourist: 'camera' };

function atlasSites(scene: AtlasMapScene): readonly AtlasSite[] {
  const { s, past, rival, wait } = scene, { bet } = atlasStakes(s, scene.stake), here = s.sides[0].region, out: AtlasSite[] = [];
  s.rules.tables.sites.forEach((site, k) => {
    const at = ATLAS_PLACES[site.name], id = s.rules.tables.regions[site.region];
    if (!at || !atlasRegionKnown(id)) return;
    const base = { key: String(k), name: site.name, region: id, at };
    if (s.sides[0].closed[k]) {
      const won = past.winner(k, s.rules.contest?.shared ? undefined : 0), theirs = won?.seat === 1; // a site both can win is closed to both
      out.push({ ...base, state: theirs ? 'foe' : 'you', chance: null, closed: `${theirs ? rival || 'The rival' : 'You'} won it${won ? `, day ${won.day}` : ''}` });
      return;
    }
    const offer = atlasOffer(s, k, bet), theirs = rival !== '' && s.sides[1].closed[k] ? past.winner(k, 1) : null, blocked = atlasBlocked(s, [offer.move], wait);
    const warning = scene.guard && site.region === here && blocked === undefined ? guardNote(s, mindGuard(s, [offer.move], scene.guard)) : '', note = [offer.note, theirs ? `${rival} won it on day ${theirs.day}.` : '', warning].filter(x => x !== '').join(' ');
    out.push({
      ...base, state: 'open', chance: offer.chance, win: `${atlasCash(offer.prize)}${atlasPoints(s, k) > 0 ? ` and ${atlasMany(atlasPoints(s, k), 'point')}` : ''}`, ...(offer.chance >= 1 ? {} : { lose: atlasCash(offer.move.stake) }), ...(note === '' ? {} : { note }),
      ...(site.region === here && !atlasStill(scene) ? { move: { key: atlasKey(offer.move), title: offer.move.retry ? 'Try again' : 'Try it', spoken: `${offer.move.retry ? 'Try again' : 'Try'}: ${site.name}, ${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}`, ...(blocked === undefined ? {} : { blocked }) } } : {})
    });
  });
  return out;
}

/** The rival's last trip, as both sides saw it, or null before the first one. */
function atlasTrail({ s, past, rival }: AtlasMapScene): AtlasMapView['trail'] | null {
  let place = past.first?.sides[1].region ?? -1, last: { readonly from: number; readonly to: number } | null = null;
  if (rival === '' || s.over) return null;
  for (const { out } of past.moves) if (out.seat === 1 && out.move.t === 'travel') { last = { from: place, to: out.move.to }; place = out.move.to; }
  return last && last.from >= 0 && last.from !== last.to && last.to === s.sides[1].region ? { from: atlasRegionId(s, last.from), to: atlasRegionId(s, last.to) } : null;
}

/** `extra` = a layer of the menu that is open instead of the three filters. */
export function atlasMapView(scene: AtlasMapScene, extra: AtlasExtraLayer | null = null): AtlasMapView {
  const { s, rival, heading } = scene, said = s.over ? [] : atlasClaimed(scene.words?.claim), t = s.rules.tables, { bet } = atlasStakes(s, scene.stake), sites = atlasSites(scene);
  // The best site of every region, on average: money, or points in a match that counts them.
  const count = s.rules.goal === 'challenges', best = (r: number): number => Math.max(0, ...atlasOpen(s, r).map(site => { const offer = atlasOffer(s, site, bet); return count ? offer.chance * atlasPoints(s, site) : offer.worth; }));
  const worth = t.regions.map((_, r) => best(r)), top = Math.max(count ? 0.1 : 1, ...worth), worthText = (r: number): string => (count ? `+${atlasTenths(worth[r])}` : atlasPlus(worth[r]));
  const layer = extra === null ? null : atlasLayerView(s, extra, bet), trail = atlasTrail(scene);
  const regions = t.regions.flatMap((id, r): AtlasMapRegion[] => {
    if (!atlasRegionKnown(id)) return [];
    const stamp = atlasStampsAt(scene, r), holder = kernelHolder(s, r), star = !s.over && (stamp ? stamp.star : s.star === r && (s.rules.contest?.star ?? 1) > 1), chance = rival === '' || s.over || stamp ? 0 : heading.find(h => h.region === r)?.chance ?? 0, open = atlasOpen(s, r).length;
    const spoken = [
      ATLAS_REGION_NAMES[id], s.sides[0].region === r ? 'you are here' : '', rival !== '' && s.sides[1].region === r ? `${rival} is here${trail ? `, it came from ${ATLAS_REGION_NAMES[trail.from]}` : ''}` : '',
      stamp ? stamp.spoken : holder === 0 ? 'you hold it' : holder === 1 ? `${rival || 'the rival'} holds it` : '', star && !stamp ? 'the star region, it pays double' : '', open > 0 ? `${atlasMany(open, 'open site')}, the best worth ${worthText(r)}${count ? ' points' : ''}` : 'no open site',
      layer?.spoken[r] ?? '', chance > 0 ? `${rival} next: ${atlasPercent(chance)}` : '', said.includes(r) ? `${rival} says it is after it` : ''
    ].filter(x => x !== '').join(', ');
    return [{ id, holder: stamp ? stamp.holder : holder === 0 ? 'you' : holder === 1 ? 'foe' : null, worth: layer?.shades[r] ?? Math.min(4, Math.floor(worth[r] / top * 4.99)), worthText: layer?.words[r] ?? worthText(r), rival: stamp ? stamp.rival : chance, ...(stamp?.both ? { both: true } : {}), ...(star ? { star } : {}), ...(said.includes(r) ? { claimed: true } : {}), spoken }];
  });
  const from = atlasRegionId(s, s.sides[1].region);
  return {
    regions, sites, ...(layer ? { legend: { title: layer.title, text: layer.text } } : {}), ...(trail ? { trail } : {}),
    visitors: [
      { key: 'you', name: 'You', tone: 'you', badge: 'van', region: atlasRegionId(s, s.sides[0].region), me: true },
      ...(rival === '' ? [] : [{ key: 'foe', name: rival, tone: 'foe' as const, badge: ATLAS_BADGES[s.sides[1].who.name] ?? 'flask', region: from }])
    ],
    arrows: rival === '' || s.over || scene.aim?.tour || !atlasRegionKnown(from) ? [] : heading.filter(h => h.region !== s.sides[1].region && atlasRegionKnown(t.regions[h.region])).map(h => ({ from, to: atlasRegionId(s, h.region), chance: h.chance }))
  };
}

// ---- The panel of a region -------------------------------------------------------------------------------------------

type AtlasGroup = AtlasRegionPanel['more'][number];

/** The stake that takes the region where the player stands, or $100 more on one that is held already. */
const atlasStakeMove = (s: KernelState): Extract<KernelMove, { t: 'stake' }> => {
  const region = s.sides[0].region;
  return { t: 'stake', region, amount: kernelHolder(s, region) === 0 ? 100 : atlasTake(s, region) };
};

/** A move (or several that belong together) as a line of text with its button. */
export function atlasMoveRow(s: KernelState, wait: string, key: string, label: string, text: string, moves: readonly KernelMove[], title: string): AtlasRow {
  const blocked = atlasBlocked(s, moves, wait);
  return { key, label, text, move: { key, title, spoken: `${label}: ${title}`, ...(blocked === undefined ? {} : { blocked }) } };
}
export const atlasActions = (s: KernelState, move: KernelMove): string => { const n = kernelMoveActions(s, 0, move); return n > 0 ? atlasMany(n, 'action') : 'no action'; };

/** Those the workshop shows at once: what pays better for each action than the day's wages, or can be made now. */
const atlasPaying = <T extends { readonly ready: boolean; readonly rate: number },>(recipes: readonly T[]): readonly T[] => recipes.filter(r => r.ready || r.rate > V101_WORK_WAGE).slice(0, 4);
/** The goods that stand on that short list now. */
export const atlasWorkshopShows = (s: KernelState): number[] => atlasPaying(atlasRecipes(s, '')).map(({ row }) => s.rules.tables.recipes[Number(row.key.split(':')[1])].output);
/** Every recipe with what it brings here on average, those that can be made at once first: its price times its chance, less the shopping, less what the ingredients in the bag would sell for. Shopping takes actions too, one for every good; `rate` counts them. */
export function atlasRecipes(s: KernelState, wait: string): readonly { readonly row: AtlasRow; readonly ready: boolean; readonly rate: number; readonly takes: number }[] {
  const t = s.rules.tables, side = s.sides[0];
  return t.recipes.map((recipe, i): { readonly row: AtlasRow; readonly ready: boolean; readonly rate: number; readonly takes: number } => {
    const craft: KernelMove = { t: 'craft', recipe: i }, chance = Math.min(1, side.who.craftChance), price = kernelUnitSale(s, 0, recipe.output, s.sold[recipe.output]), missing = atlasShopping(s, i), label = t.goods[recipe.output];
    const cost = missing ? atlasSum(missing.map(m => kernelMoveCost(s, 0, m))) : 0, own = atlasSum(recipe.inputs.map(([good, count]) => { const units = Math.min(count, Math.floor(side.goods[good])); return units > 0 ? atlasSum(kernelSale(s, 0, good, units)) : 0; }));
    const takes = kernelMoveActions(s, 0, craft) + (missing ? atlasSum(missing.map(m => kernelMoveActions(s, 0, m))) : 0), gain = missing ? chance * price - cost - own : -Infinity;
    const text = `${atlasGoods(s, recipe.inputs)}. Sells for ${atlasCash(price)} here, ${atlasPercent(chance)} to succeed.`, brings = `Worth ${atlasPlus(gain)} on average`, rate = gain / Math.max(1, takes);
    if (!missing) return { row: { key: `craft:${i}`, label, text }, ready: false, rate, takes };
    if (missing.length === 0) return { row: atlasMoveRow(s, wait, atlasKey(craft), label, `${text} ${brings}, ${atlasActions(s, craft)}.`, [craft], 'Make it'), ready: true, rate, takes };
    return { row: atlasMoveRow(s, wait, `shop:${i}`, label, `${text} ${brings}, ${atlasMany(takes, 'action')} with the shopping.${atlasSum(missing.map(m => (m.t === 'buy' ? m.units : 0))) === atlasSum(recipe.inputs.map(([, count]) => count)) ? '' : ` You still need ${atlasGoods(s, missing.map(m => (m.t === 'buy' ? [m.good, m.units] as const : [0, 0] as const)))}.`}`, missing, `Buy, ${atlasCash(cost)}`), ready: false, rate, takes };
  }).sort((a, b) => Number(b.ready) - Number(a.ready) || b.rate - a.rate);
}

/** The less common moves where the player stands, in groups. */
function atlasMore(scene: AtlasScene): readonly AtlasGroup[] {
  const { s, rival, wait, aim } = scene;
  const t = s.rules.tables, side = s.sides[0], here = side.region, out: AtlasGroup[] = [];
  const row = (key: string, label: string, text: string, moves: readonly KernelMove[], title: string): AtlasRow => atlasMoveRow(s, wait, key, label, text, moves, title), actions = (move: KernelMove): string => atlasActions(s, move);

  const work: KernelMove = { t: 'work' }, today = [row('work', 'Work for wages', `A steady ${atlasCash(V101_WORK_WAGE)}, ${actions(work)}`, [work], atlasPlus(V101_WORK_WAGE))];
  if (s.rules.limited && s.rules.extraAllowed) today.push(row('extra', 'One more action today', side.bought > 0 ? `Bought ${atlasMany(side.bought, 'time')} of ${s.rules.extraMax} today. The price goes up each time.` : 'The price goes up each time.', [{ t: 'extra' }], atlasCash(kernelExtraPrice(s, 0))));
  out.push({ key: 'today', title: 'Today', rows: today });

  const business = atlasBusinessRow(s, rival, wait);
  const asset = business ? { key: 'business', title: 'Business', rows: [business] } : atlasAssetGroup(scene, here);
  if (asset) out.push(asset);
  out.push(...atlasExtraGroups(scene, here));

  const bag = side.goods.flatMap((units, good) => (units >= 1 ? [[good, Math.floor(units)] as const] : []));
  if (bag.length > 1) out.push({ key: 'bag', title: 'In your bag', rows: bag.map(([good, units]) => { const move: KernelMove = { t: 'sell', good, units }; return row(atlasKey(move), atlasGoods(s, [[good, units]]), `Sell here, ${actions(move)}`, [move], atlasPlus(atlasSum(kernelSale(s, 0, good, units)))); }) });

  out.push({ key: 'market', title: 'Market', rows: [{ key: 'market', label: 'Buy goods', text: 'For the workshop, or to sell them elsewhere.', move: { key: 'menu:market', title: 'Open', spoken: 'Open the market to buy goods' } }] });

  const recipes = atlasRecipes(s, wait);
  if (recipes.length > 0) {
    const paying = atlasPaying(recipes), rest = recipes.filter(r => !paying.includes(r));
    out.push({ key: 'workshop', title: 'Workshop', ...(paying.length > 0 ? {} : { note: 'No recipe pays better here today than plain work.' }), rows: paying.map(r => r.row), ...(rest.length > 0 ? { rest: { title: paying.length > 0 ? atlasMany(rest.length, 'more recipe') : atlasMany(rest.length, 'recipe'), rows: rest.map(r => r.row) } } : {}) });
  }

  if (atlasByInfluence(s)) out.push({ key: 'hold', title: 'Holding regions', note: atlasHoldingRule(s), rows: [] });
  else {
    const mine = s.stakes[here], theirs = s.stakes[t.regions.length + here], holder = kernelHolder(s, here), move = atlasStakeMove(s), name = atlasRegionName(s, here);
    const rows = [row(atlasKey(move), holder === 0 ? `Raise your stake on ${name}` : `Hold ${name}`, `${mine > 0 || theirs > 0 ? `Staked here: you ${atlasCash(mine)}, the other side ${atlasCash(theirs)}. ` : ''}The larger stake holds a region, ${atlasCash(REGION_MIN_CONTROL_STAKE)} at least; ${actions(move)}.`, [move], `Stake ${atlasCash(move.amount)}`)];
    if (s.rules.cashOut && holder === 0) rows.push(row(`cashout:${here}`, `Give up ${name}`, 'Half of your stake comes back.', [{ t: 'cashout', region: here }], atlasPlus(Math.floor(mine * 0.5))));
    out.push({ key: 'hold', title: 'Holding a region', note: aim ? (atlasWantsLand(aim) ? 'Your goals count the regions you hold when a day ends.' : `${aim.tour ? 'Stamps and the final decide this match' : 'Your goals do not ask for regions'}: one you hold pays nothing by itself.`) : s.rules.goal === 'regions' ? 'The side that holds more regions at the end wins this match.' : s.rules.contest ? `A region pays its holder ${atlasCash(kernelIncome(s, here))} every night.` : `This match is decided on ${atlasGoalWords(s)}: a region you hold pays nothing by itself.`, rows });
  }

  const loans = side.loans.map((loan, i): AtlasRow => row(`repay:${i}`, `Loan of ${atlasCash(loan.principal ?? loan.amount)}`, `You owe ${atlasCash(kernelLoanDue(loan))}. It costs ${Math.round(LOAN_INTEREST_RATE * 100)}% a night.`, [{ t: 'repay', loan: i }], 'Repay'));
  if (side.loans.length < MAX_ACTIVE_LOANS) loans.push(row('borrow', `Borrow ${atlasCash(LOAN_AMOUNT)}`, `${Math.round(LOAN_INTEREST_RATE * 100)}% interest a night, taken from your cash.`, [{ t: 'borrow' }], 'Borrow'));
  out.push(...atlasBankGroup(scene), { key: 'money', title: scene.extras?.bank ? 'Ordinary loans' : 'Loans', rows: loans });
  return out;
}

export function atlasRegionView(scene: AtlasScene, sites: readonly AtlasSite[] = atlasSites(scene)): AtlasRegionPanel {
  const { s, ui, rival, wait } = scene, t = s.rules.tables, r = t.regionOf[ui.region], side = s.sides[0], here = side.region === r, stakes = atlasStakes(s, scene.stake), still = atlasStill(scene);
  const trip: KernelMove = { t: 'travel', to: r }, foe = rival !== '' && s.sides[1].region === r ? `${ATLAS_DOT}${rival} is here` : !still && ui.layer === 'rival' && atlasClaimed(scene.words?.claim).includes(r) ? `${ATLAS_DOT}${rival} says it is after it` : '', moves: AtlasMove[] = [];
  let sign = 'You are here';
  if (!here) {
    const fare = kernelFare(s, 0, r), actions = kernelMoveActions(s, 0, trip), drive = t.near[side.region][r] && !t.island[r] && !t.island[side.region];
    sign = `${drive ? 'Drive' : 'Fly'} ${fare > 0 ? atlasCash(fare) : 'for free'}${s.rules.limited ? `, ${atlasMany(actions, 'action')}` : ''}`;
    if (!still) moves.push({ ...atlasMoveOf(s, trip, wait), title: 'Travel here', detail: atlasCash(fare) });
  } else if (!still) {
    if (scene.extras?.risk) moves.push(atlasExtraMove(scene, 'double', 'Double or nothing', atlasCash(scene.extras.risk), `Risk the ${atlasCash(scene.extras.risk)} you just won in one even draw`));
    if (atlasSales(s).length > 0) moves.push(atlasMoveOf(s, { t: 'sell', good: 0, units: 1 }, wait));
    if (atlasByInfluence(s)) moves.push({ ...atlasMoveOf(s, { t: 'back', region: r }, wait), title: 'Back this region' });
    else if (s.rules.goal === 'regions' || s.rules.contest || atlasWantsLand(scene.aim, r)) moves.push({ ...atlasMoveOf(s, atlasStakeMove(s), wait), title: kernelHolder(s, r) === 0 ? 'Raise your stake here' : 'Hold this region' });
  }
  const asset = here || still ? null : atlasAssetGroup(scene, r), away = here || still ? [] : [...(asset ? [asset] : []), ...atlasExtraGroups(scene, r)], standing = atlasStanding(s, rival, r), warning = scene.guard && !here && wait === '' && atlasBlocked(s, [trip], '') === undefined ? guardNote(s, mindGuard(s, [trip], scene.guard)) : '', note = [atlasAimLine(scene, r), atlasEventLine(s, r), warning].filter(text => text !== '').join(' '), final = scene.aim?.tour?.final === r ? atlasFinalSite(scene) : null;
  return {
    id: ui.region, name: ATLAS_REGION_NAMES[ui.region], sign: sign + foe, ...(standing ? { standing } : {}), ...(note === '' ? {} : { note }), sitesTitle: 'Sites',
    ...(still ? {} : { stake: { key: 'stake', label: 'Most you will stake on one site', value: String(stakes.value), options: stakes.options.map(v => ({ value: String(v), label: atlasCash(v) })) } }),
    sites: [...(final ? [final] : []), ...sites.filter(site => site.region === ui.region)], moves, more: here && !still ? atlasMore(scene) : away, ...(away.length > 0 ? { moreTitle: `More in ${atlasRegionName(s, r)}` } : {})
  };
}

// ---- The adviser -----------------------------------------------------------------------------------------------------

/** Why the player leads or trails. The rows are rounded so that they still add up to the lead that is shown. */
export function atlasWhy(scene: AtlasScene): AtlasAnswer {
  const { s, past, rival, that, ahead } = scene, over = s.over !== null, all = kernelReasons(past, s), gone = over || that !== null, story = over ? endingBlocks(scene) : [];
  const close = ahead.chance !== null && ahead.chance >= 0.45 && ahead.chance <= 0.55 ? ' It is too close to call.' : '';
  const likely: AtlasBlock[] = gone ? [] : [{ kind: 'text', text: s.rules.goal === 'regions' ? `Forecast: at the end you are likely to hold ${atlasAbout(s, ahead.end[0])} and ${rival} ${atlasAbout(s, ahead.end[1])}.${close}`
    : `Forecast: from here on you are likely to add about ${atlasAbout(s, Math.max(0, ahead.end[0] - ahead.now[0]))}, and ${rival} about ${atlasAbout(s, Math.max(0, ahead.end[1] - ahead.now[1]))}.${close}` }];
  if (s.rules.goal === 'regions') {
    const held = atlasMany(kernelGoalValue(s, 0, 'regions'), 'region'), theirs = atlasMany(kernelGoalValue(s, 1, 'regions'), 'region'), tied = atlasTied(s, rival, gone);
    const counts = tied === '' ? 'This match counts the regions, not the money.' : over ? 'Something else counts only when the regions are level.' : `You ${gone ? 'were' : 'are'} level, and ${tied}.`; // the finished match says what settled it right under its headline
    return { title: `You ${gone ? 'held' : 'hold'} ${held}, ${rival} ${gone ? 'held' : 'holds'} ${theirs}.`, blocks: [{ kind: 'text', text: `${atlasByInfluence(s) ? `A lead of ${s.rules.contest!.lead} influence` : 'The larger stake'} holds a region. ${counts}` }, ...likely, ...story] };
  }
  if (past.moves.length === 0) { // nobody has moved yet: only the cash both sides begin with can differ
    const begin = Math.round(all.lead);
    const start = gone ? 'started' : 'start', more = begin > 0 ? `you ${gone ? 'began' : 'begin'}` : `${rival} ${gone ? 'began' : 'begins'}`;
    return { title: begin === 0 ? `You ${start} level.` : `You ${start} ${atlasValue(s, Math.abs(begin))} ${begin > 0 ? 'ahead' : 'behind'}: ${more} with more cash.`, blocks: likely };
  }
  const begun = s.rules.goal === 'money' || s.rules.goal === 'netWorth' ? Math.round(past.cash[0] - past.cash[1]) : 0;
  const points = s.rules.goal === 'challenges', map = s.rules.contest !== null && !points, shops = !map && !points && (all.land !== 0 || s.sides.some(side => side.assets)); // a contested map has a row of its own, and so have businesses under the older rule
  // Extra actions are often the dearest thing in a match, so they never hide among fares and wages.
  const paid = ([0, 1] as const).map(seat => (points ? 0 : -Math.round(atlasSum(past.moves.filter(({ out }) => out.seat === seat && out.move.t === 'extra').map(({ out }) => out.cash))))), extra = paid[1] - paid[0], decided = map && past.moves.some(({ out }) => out.move.t === 'decide' && Math.round(out.cash) !== 0);
  const lead = Math.round(all.lead), luck = Math.round(all.luck), tried = Math.round(all.tried), land = Math.round(all.land), rest = lead - luck - tried - land - extra, leads = lead >= 0;
  const rows: readonly (readonly [string, string, number])[] = [
    ['Luck on sites', 'luck', luck], ['Sites tried', `the sites ${leads ? 'you' : rival} tried`, tried], ...(map ? [['Regions, businesses', 'regions and businesses', land] as const] : shops ? [['Businesses', 'businesses', land] as const] : []), ...(paid[0] + paid[1] > 0 ? [['Extra actions', `what ${leads ? rival : 'you'} paid for extra actions`, extra] as const] : []),
    points ? ['Everything else', 'something else', rest] : map ? ['Fares, goods, wages', 'fares, goods and wages', rest] : ['Regions, fares, wages', 'regions, fares and wages', rest]
  ];
  const reason = [...rows].sort((a, b) => (leads ? b[2] - a[2] : a[2] - b[2]))[0][1], gap = atlasValue(s, Math.abs(lead));
  const stood = over ? 'finished' : gone ? 'were' : 'are', title = lead === 0 ? `You ${stood} level.` : `You ${stood} ${gap} ${leads ? 'ahead' : 'behind'}. The biggest reason ${gone ? 'was' : 'is'} ${reason}.`;
  return {
    title,
    blocks: [
      { kind: 'bars', rows: rows.map(([label, , value]) => ({ label, value, text: atlasValue(s, value, true) })) },
      { kind: 'text', text: `Luck is what each attempt paid compared with its odds. Sites tried is what the attempts were worth on average, yours minus ${rival}’s.${map ? ` Regions and businesses: what they paid, less what backing and buying them cost.${decided ? ' Decisions count there, too.' : ''}` : shops ? ` Businesses: what they paid${s.rules.goal === 'netWorth' ? '; their price still counts as net worth' : ', less what buying them cost'}.` : ''}${paid[0] + paid[1] > 0 ? ` Extra actions cost you ${paid[0] > 0 ? atlasCash(paid[0]) : 'nothing'} and ${rival} ${paid[1] > 0 ? atlasCash(paid[1]) : 'nothing'}.` : ''}${begun === 0 ? '' : ` The last row includes the ${atlasCash(Math.abs(begun))} more that ${begun > 0 ? 'you' : rival} began with.`}` },
      ...likely, ...story
    ]
  };
}

/** Three ways to play on, each worked out to the last day. The first is the one behind the win chance at the top. */
export function atlasCompare({ s, rival, ahead, foresee }: AtlasScene): AtlasAnswer {
  const alone = ahead.chance === null, here = s.sides[0].region, stays = atlasOpen(s, here).length > 0;
  const ways: readonly (readonly [string, MindStyle | null])[] = [
    ['Move when it pays', null], ...(stays ? [[`Finish ${atlasRegionName(s, here)} first`, { ...MIND_STEADY, home: here }] as const] : []),
    ...(s.rules.contest ? [['Sites only', { ...MIND_STEADY, land: 0 }] as const] : s.rules.assets ? [['Buy no business', { ...MIND_STEADY, builds: false }] as const] : []), ...(s.rules.contest && stays ? [] : [['Small stakes only', { ...MIND_STEADY, low: 0.1, high: 0.1, cap: 200 }] as const])
  ];
  const rows = ways.map(([name, style]) => ({ name, said: style ? foresee(s, style) : ahead })).map(row => ({ ...row, rank: alone ? row.said.end[0] : row.said.chance!, last: row.said.ahead[row.said.ahead.length - 1] })).filter((row, i, all) => all.findIndex(x => Math.abs(x.said.end[0] - row.said.end[0]) < 0.5 && Math.abs(x.last[1] - row.last[1]) < 0.5) === i).sort((a, b) => b.rank - a.rank); // two that come to the same moves are one
  const [first, second] = rows, close = second !== undefined && (alone ? first.rank - second.rank < 0.02 * Math.max(1, first.rank) : first.rank - second.rank < ATLAS_NOTABLE);
  const best = alone ? `about ${atlasAbout(s, first.rank)}` : atlasChance(first.rank);
  return {
    title: close ? `Too close to call: ${[first, second].map(({ name }) => name.replace(/^[A-Z]/, letter => letter.toLowerCase())).join(' or ')}.` : alone ? `${first.name} brings most: ${best}.` : `${first.name} wins most often: ${best}.`,
    blocks: [
      { kind: 'plans', rows: rows.map(({ name, said, last }) => ({ label: name, text: alone ? `about ${atlasAbout(s, said.end[0])}` : `${atlasChance(said.chance!)} to win`, low: last[0], mid: last[1], high: last[2], note: `Likely finish ${atlasFinish(s, last[1], !alone)}. 8 in 10 land ${atlasBetween(s, last, !alone)}.` })) },
      { kind: 'text', text: alone ? 'Each plan is worked out to the last day, with average luck.' : `Each plan is worked out to the last day, with average luck, against ${rival} as it plays at this level.${s.rules.contest ? ' “Sites only” puts nothing into regions and businesses.' : ''} The thin line marks level.` }
    ]
  };
}

/** Backing the region where the player stands, as the answer to "What if I back Queensland?". */
function atlasBackingHere(scene: AtlasScene): { readonly label: string; readonly answer: () => AtlasAnswer } {
  const { s, rival, ahead } = scene, region = s.sides[0].region, move: KernelMove = { t: 'back', region };
  return {
    label: `What if I back ${atlasRegionName(s, region)}?`,
    answer: () => {
      const why = kernelRefusal(s, 0, move), after = kernelCopy(s);
      if (why !== null) return { title: kernelActionsLeft(s, 0) < 1 ? 'End the day first.' : 'Not today.', blocks: [{ kind: 'text', text: atlasNamed(s, why) }] };
      kernelPlay(after, 0, move, () => 0);
      const bet = atlasStakes(s, scene.stake).bet, sites = atlasOpen(s, region).map(site => atlasOffer(s, site, bet)).sort((a, b) => b.worth - a.worth), top = sites[0];
      return {
        title: atlasChange(scene, ahead, atlasImagine(scene, after, true)),
        blocks: [{ kind: 'text', text: `${atlasBackReason(s, rival, region)}${top && top.worth > 0 ? ` The same action at ${atlasSiteAs(s.rules.tables.sites[top.site].name)} brings ${atlasPlus(top.worth)} on average.` : ''}` }]
      };
    }
  };
}

/** Taking the region where the player stands, as the answer to "What if I put $300 in here?". */
function atlasInHere(scene: AtlasScene): { readonly label: string; readonly answer: () => AtlasAnswer } {
  if (atlasByInfluence(scene.s)) return atlasBackingHere(scene);
  const { s, rival, ahead } = scene, move = atlasStakeMove(s), name = atlasRegionName(s, s.sides[0].region), amount = atlasCash(move.amount), holder = kernelHolder(s, move.region);
  return {
    label: `What if I put ${amount} in here?`,
    answer: () => {
      const after = kernelCopy(s), refused = kernelActionsLeft(s, 0) < 1 ? null : kernelPlay(after, 0, move, () => 0);
      if (!refused) return { title: 'End the day first.', blocks: [{ kind: 'text', text: 'That move needs an action today.' }] };
      if (!refused.ok) return { title: 'Not today.', blocks: [{ kind: 'text', text: refused.why ?? '' }] };
      const back = s.rules.cashOut ? 'only half of it comes back when you cash out' : 'the money does not come back';
      return {
        title: atlasChange(scene, ahead, atlasImagine(scene, after, true)),
        blocks: [{ kind: 'text', text: s.rules.goal === 'regions' ? `This match counts regions. ${amount} ${holder === 0 ? `makes ${name} harder to take from you` : `takes ${name}: one more for you${holder === 1 ? ` and one less for ${rival}` : ''}`}.`
          : `${amount} ${holder === 0 ? 'more there changes nothing' : `makes ${name} yours on the map`}, but holding a region pays ${s.rules.contest ? `only ${atlasCash(kernelIncome(s, move.region))} a night` : 'nothing in this match'}, and ${back}. The same action on an open site is worth more on average.` }]
      };
    }
  };
}

export function atlasNext({ s, rival, heading, words }: AtlasScene): AtlasAnswer {
  const first = heading[0], title = !first ? `${rival} will hardly travel again: the match is nearly over.` : first.chance < 0.35 ? 'No clear pattern yet.' : `${rival} is ${first.chance < 0.6 ? 'probably ' : ''}heading for ${atlasRegionName(s, first.region)}.`;
  return {
    title,
    blocks: [
      ...(first ? [{ kind: 'odds' as const, rows: heading.map(h => ({ label: atlasRegionName(s, h.region), share: h.chance, text: atlasPercent(h.chance) })) }] : []),
      ...atlasSaysAndDoes(s, words),
      { kind: 'text', text: `${first ? 'The shares are read from' : 'I read only'} public facts: position, cash${words?.claim ? `, wins and what ${rival} says` : ' and wins'}. The adviser cannot see ${rival}'s plans.${!words?.claim ? '' : words.bluffs ? ` What ${rival} says may be a bluff.` : ` At this level ${rival} means what it says.`}` }
    ]
  };
}

export function atlasAdviserView(scene: AtlasScene, best: KernelMove | null = atlasBestOf(scene)): AtlasAdviser {
  const { s, rival, wait, ui, that, aim } = scene, over = s.over !== null, leads = atlasLeads(s, rival);
  if (that) {
    const why = (rival !== '' || aim) && ui.question === 'why', worth = (seat: KernelSeat): string => atlasValue(s, Math.floor(kernelGoalValue(s, seat, s.rules.goal)));
    return {
      title: `Day ${that.day}, as it was.`, reason: `${rival === '' ? `You had ${worth(0)} that morning.` : `That morning: you ${worth(0)}, ${rival} ${worth(1)}.`}${endingWas(scene)}`,
      questions: rival === '' && !aim ? [] : [{ key: 'why', label: aim ? (aim.tour ? 'How did the race stand?' : 'How far was I?') : `Why was I ${leads ? 'ahead' : 'behind'}?` }],
      answer: why ? (aim ? atlasAimAnswer(scene, 'why') : null) ?? atlasWhy(scene) : { title: 'What happened that day', blocks: [that.lines.length > 0 ? { kind: 'log', rows: that.lines } : { kind: 'text', text: 'Nobody made a move.' }] }
    };
  }
  const inHere = over || aim?.tour || (aim && !atlasWantsLand(aim, s.sides[0].region)) ? null : atlasInHere(scene), foe = rival === '' || over ? [] : [{ key: 'foe', label: `What will ${rival} do next?` }];
  const questions = [
    ...(aim ? atlasAimQuestions(scene) : rival === '' ? [] : [{ key: 'why', label: over ? `Why did you ${s.over!.winner === 0 ? 'win' : 'lose'}?` : `Why am I ${leads ? 'ahead' : 'behind'}?` }]),
    ...(over && !aim && rival !== '' && scene.ending ? [{ key: 'lesson', label: 'What could I have done better?' }] : []),
    ...(over || aim?.tour ? [] : [...foe, { key: 'best', label: aim ? 'Which plan brings most?' : 'Which plan is best?' }]), ...(inHere ? [{ key: 'here', label: inHere.label }] : [])
  ];
  const asked = questions.some(q => q.key === ui.question) ? ui.question : null, answer = asked === null ? null : (aim ? atlasAimAnswer(scene, asked) : null) ?? (asked === 'why' ? atlasWhy(scene) : asked === 'lesson' ? endingLesson(scene) : asked === 'foe' ? atlasNext(scene) : asked === 'best' ? atlasCompare(scene) : inHere!.answer());
  if (over) {
    const on = endingOn(scene), tied = atlasTied(s, rival), reason = [tied === '' ? '' : `You finished level, and ${tied}.`, endingReason(scene) || 'Start a new match to try another line.', endingAgain(scene)].filter(line => line !== '').join(' ');
    return { title: atlasEnding(scene), reason, move: { key: 'new-match', title: 'New match' }, others: [...(on ? [on] : []), { key: 'day:1', title: 'Look back' }, { key: 'results', title: 'Full results' }], questions, answer };
  }
  if (wait !== '') return { title: `${wait}.`, reason: 'Look around while you wait. Nothing you open here changes the match.', questions, answer };
  const final = atlasFinalAdvised(scene, best), button = best ? atlasMoveOf(s, best, wait) : final, today = [...atlasBankFirst(scene, best), ...atlasDecision(scene), ...atlasRiskIt(scene), ...dealToday(scene), ...regionalBlocks(scene)], quote = scene.words?.said.filter(remark => remark.day === s.day).map(remark => atlasRivalSays(s, remark)).pop() ?? (scene.voice?.day === s.day ? scene.voice.text : undefined);
  const reason = atlasReason(scene, best);
  return { title: final ? `${final.title}.` : atlasTitle(s, best), reason: knownBrief(scene.known) ? knownFirst(reason) : reason, ...(button ? { move: { ...button, title: 'Do it', spoken: `Do it: ${button.title}` } } : {}), ...(today.length > 0 ? { today } : {}), ...(quote ? { quote } : {}), questions, answer };
}

/** How the match ended, in one sentence. */
export function atlasEnding({ s, rival, aim }: AtlasScene): string {
  const end = s.over;
  if (!end) return '';
  if (aim?.over) return aim.over.text;
  if (rival === '') return end.reason === 'broke' ? 'You ran out of money.' : `You finished with ${atlasValue(s, Math.floor(kernelGoalValue(s, 0, s.rules.goal)))}.`;
  const you = end.winner === 0;
  if (end.reason === 'broke') return you ? `${rival} ran out of money. You won the match.` : `You ran out of money. ${rival} won the match.`;
  if (end.reason === 'mercy') return you ? 'You won the match early: you were too far ahead.' : `${rival} won the match early: the gap was too large.`;
  return you ? 'You won the match.' : `${rival} won the match.`;
}

// ---- The plan --------------------------------------------------------------------------------------------------------

/** What the planner would do now and on the next days, played on average: `days` counted from today, at most `most` steps, and what they bring by then. `answer` = the recommended option of today's decision. */
export function atlasSteps(s: KernelState, stake: number | null, days = 3, most = 7, style: MindStyle = MIND_STEADY, answer: KernelMove | null = null, aim: AtlasAim | null = null, think = (_step: number, work: () => KernelMove | null): KernelMove | null => work()): { readonly steps: readonly AtlasStep[]; /** The part of today, move by move, with the terms it is shown with. */ readonly today: readonly MandateStep[]; /** How tomorrow would begin. */ readonly next: AtlasHoped | null; readonly brings: number; /** What of it went into regions and businesses: that comes back later. */ readonly lasting: number; readonly until: number; /** Where its trips lead, beginning where the player stands. */ readonly way: readonly number[] } {
  let lasting = 0, repeats = 0, next: AtlasHoped | null = null;
  const way = [s.sides[0].region], agreed: MandateStep[] = [];
  // On a contested map tomorrow is thought through like today: as the adviser will recommend it, when the night brings what is expected.
  const far = s.turn === 0 && s.rules.contest !== null && mindPlans(s);
  const c = kernelCopy(s), spread: KernelSpread = { v: [0, 0], strict: true }, start = kernelGoalValue(s, 0, s.rules.goal === 'netWorth' ? 'money' : s.rules.goal), last = Math.min(s.day + days - 1, s.rules.totalDays - 1), out: Array<{ key: string; when: string; title: string; detail: string }> = [];
  if (s.turn !== 0) { kernelExpectNight(c); c.turn = 0; }
  for (let n = 0; n < 4 * most && out.length < most + Math.min(repeats, 3); n++) {
    const today = c.day === s.day && s.turn === 0, near = today || (far && c.day === s.day + 1), usual = think(n, () => atlasBest(c, atlasStakes(c, stake).bet, near ? undefined : 0, style, near, aim)), move = answer && atlasAsked(c) && c.day === s.day && !(usual && atlasBeforeAll.has(usual.t)) ? answer : usual;
    if (!move) { if (c.day >= last) break; kernelExpectNight(c); continue; }
    const key = `${c.day} ${move.t === 'challenge' ? `site ${move.site}` : atlasKey(move)}`, known = out.find(step => step.key === key);
    if (today && move.t === 'sell') agreed.push({ move, title: 'Sell everything', chance: 1, cost: 0, all: true });
    if (move.t === 'sell') { for (const sale of atlasSales(c)) kernelExpect(c, 0, sale, spread); if (c.day === s.day) out.push({ key, when: `Day ${c.day}`, title: 'Sell everything', detail: atlasCash(atlasBagWorth(s)) }); continue; }
    if (known && move.t === 'challenge') { if (!known.detail.includes('retry')) known.detail += ', retry if it fails'; }
    else {
      if (known) repeats++; // the same move a second time that day has a row and a price of its own: a second extra action is dearer than the first
      const button = atlasMoveOf(c, move, ''), later = move.t === 'travel' && c.day !== s.day ? kernelFare(c, 0, move.to) : 0; // nobody knows that day's weather: the fare is an average
      const again = move.t === 'challenge' && out.some(step => step.key.endsWith(` site ${move.site}`)); // tried on an earlier day of this plan
      out.push({ key: known ? `${key} again ${repeats}` : key, when: `Day ${c.day}`, title: button.title, detail: move.t === 'challenge' ? `${atlasPercent(atlasOdds(c, move)[0])}${again ? ', if it failed before' : ''}` : later > 0 ? `about ${atlasCash(Math.round(later / 10) * 10)}` : button.detail ?? '' });
    }
    if (!next && s.turn === 0 && c.day === s.day + 1) next = { day: c.day, move, title: atlasMoveOf(c, move, '').title, chance: move.t === 'challenge' ? atlasOdds(c, move)[0] : 1, cost: Math.round(kernelMoveCost(c, 0, move)), after: agreed.map(step => step.move), state: kernelCopy(c) };
    if (today) agreed.push({ move, title: atlasMoveOf(c, move, '').title, chance: move.t === 'challenge' ? atlasOdds(c, move)[0] : 1, cost: Math.ceil(kernelMoveCost(c, 0, move)) });
    if (move.t === 'invest' || move.t === 'back') lasting += kernelMoveCost(c, 0, move);
    if (move.t === 'travel') way.push(move.to);
    kernelExpect(c, 0, move, spread);
  }
  return { steps: out, today: agreed, next, lasting, way, brings: kernelGoalValue(c, 0, s.rules.goal === 'netWorth' ? 'money' : s.rules.goal) - start, until: c.day };
}

export function atlasLong<T>(scene: Pick<AtlasScene, 'long'>, name: string, work: () => T): T { return scene.long ? scene.long(name, work) : work(); }
/** The steps of a plan for this scene, worked out once, however many parts of an answer ask for them, and step by step: every step is a thought of its own. */
export function atlasPlanned(scene: AtlasScene, days?: number, most?: number, { stake = scene.stake, style = MIND_STEADY, answer = null }: { readonly stake?: number | null; readonly style?: MindStyle; readonly answer?: KernelMove | null } = {}): ReturnType<typeof atlasSteps> {
  const name = `plan ${days} ${most} ${stake} ${style === MIND_STEADY ? '' : JSON.stringify(style)} ${JSON.stringify(answer)}`;
  return atlasLong(scene, name, () => atlasSteps(scene.s, stake, days, most, style, answer, scene.aim ?? null, (step, work) => atlasLong(scene, `${name}, step ${step}`, work)));
}
/** The same with the adviser's answer to today's decision. */
export const atlasStepsOf = (scene: AtlasScene, days?: number, most?: number): ReturnType<typeof atlasSteps> => atlasPlanned(scene, days, most, { answer: atlasAnswers(scene)?.best ?? null });
/** The recommended move of this scene when nobody worked it out yet. */
const atlasBestOf = (scene: AtlasScene): KernelMove | null => atlasBest(scene.s, atlasStakes(scene.s, scene.stake).bet, undefined, undefined, undefined, scene.aim ?? null);

/** A move that pays now: what it brings per action, and that in words. */
export interface AtlasPaying { readonly move: KernelMove; readonly rate: number; readonly text: string }
/** Every move that pays now, best first: the open sites here, this region (in a match for regions), and a trip to each other region. Each says what it costs or puts at stake. */
export function atlasChoices(s: KernelState, bet: number, rival: string): readonly AtlasPaying[] {
  const here = s.sides[0].region, style = { ...MIND_STEADY, cap: bet }, list: AtlasPaying[] = [], { contest } = s.rules; // every site with the stake that fits its odds, as the adviser would take it
  mindSurvey(s, 0, style, s.sides[0].abilityLeft >= 1 ? s.sides[0].who.talents.sure : 0);
  if (contest) mindSurveyMap(s, 0, style, MIND_REACH); // there a win is also worth what it does to the map
  const add = (rate: number, move: KernelMove, text: string): void => { if (rate > 0) list.push({ rate, move, text }); };
  for (const site of atlasOpen(s, here)) {
    const stake = mindStake(s, 0, site, kernelChance(s, 0, site), style), offer = atlasOffer(s, site, stake > 0 ? stake : bet), points = atlasPoints(s, site), risk = offer.chance >= 1 ? '' : `, ${atlasCash(offer.move.stake)} at stake`;
    add(contest ? mindWorth[site] : atlasWorth(s, offer), offer.move, `${atlasPercent(offer.chance)} to win ${atlasCash(offer.prize)}${points > 0 ? ` and ${atlasMany(points, 'point')}${risk}` : `${risk}, worth ${atlasPlus(offer.worth)} on average`}`);
  }
  const own = contest && mindOffer[here] > 0 ? mindOfferMove(s, 0, here) : null;
  if (own && kernelRefusal(s, 0, own) === null) add(mindOffer[here], own, atlasOfferWords(s, rival, own));
  const land = s.rules.goal === 'regions' && !contest, takes = (r: number): string => { const holder = kernelHolder(s, r); return holder === 0 ? 'You hold it' : `${holder === 1 ? `${rival || 'The rival'} holds it` : 'Nobody holds it'}: ${atlasCash(atlasTake(s, r))} takes it`; };
  if (land && kernelHolder(s, here) !== 0 && kernelRefusal(s, 0, atlasStakeMove(s)) === null) add(Math.max(1, mindOffer[here]), atlasStakeMove(s), takes(here));
  s.rules.tables.regions.forEach((id, r) => {
    if (r === here || !atlasRegionKnown(id)) return;
    const fare = kernelFare(s, 0, r), move: KernelMove = { t: 'travel', to: r }, open = atlasOpen(s, r).map(site => atlasOffer(s, site, bet)), points = Math.max(0, ...open.map(offer => offer.chance * atlasPoints(s, offer.site)));
    const sites = open.length === 0 ? 'No open site there' : `${atlasMany(open.length, 'open site')}, the best worth ${points > 0 ? `${atlasTenths(points)} points` : atlasPlus(Math.max(...open.map(offer => offer.worth)))}`;
    add(mindTrip(s, 0, r, kernelMeanFind(s, 0, r) - fare, kernelMoveActions(s, 0, move), 9, contest ? MIND_REACH : null), move, `${fare > 0 ? `${atlasCash(fare)} fare` : 'Free trip'}. ${land ? takes(r) : `${atlasThere(s, rival, r)}${sites}`}`);
  });
  const keep = s.sides[0].cash - MIND_ASSET.keep; // a purchase that leaves too little for stakes comes last
  if (s.rules.goal !== 'challenges') for (const x of atlasAssets(s).filter(x => !x.own && x.gain > 0 && s.sides[0].cash >= x.price).sort((a, b) => Number(b.price <= keep) - Number(a.price <= keep)).slice(0, 2)) add(x.price <= keep ? x.gain : 1, { t: 'invest', region: x.region }, `${atlasRegionName(s, x.region)}, for ${atlasCash(x.price)}. Pays about ${atlasCash(x.nightly)} a night${atlasAssetPays(s, x, null)}`);
  return list.sort((a, b) => b.rate - a.rate);
}
/** The same site, the same region staked or the same trip, whatever the amount. */
export const atlasSameMove = (a: KernelMove, b: KernelMove): boolean => (a.t === 'challenge' && b.t === 'challenge' ? a.site === b.site : a.t === 'stake' && b.t === 'stake' ? a.region === b.region : atlasKey(a) === atlasKey(b));

/** The moves that pay beside the recommended one, best first, each with its own numbers. */
export function atlasOptions(s: KernelState, bet: number, best: KernelMove | null, wait: string, rival: string, known: Known | null = null): readonly AtlasRow[] {
  return knownOrder(atlasChoices(s, bet, rival).filter(({ move }) => best === null || !atlasSameMove(move, best)), known).map(({ move, text }) => {
    const button = atlasMoveOf(s, move, wait);
    return { key: button.key, label: button.title, text, move: { ...button, title: 'Do it', spoken: `Do it: ${button.title}` } };
  });
}

/** A plan with today's part move by move: what "Play today's steps" approves. */
export interface AtlasPlanned extends AtlasPlan { readonly today?: readonly MandateStep[]; readonly next?: AtlasHoped }
/** The button that approves today's steps, where there are at least two of them. Later days are never approved: their weather and the rival's moves are not known yet. */
function atlasApprove(today: readonly MandateStep[]): Pick<AtlasPlanned, 'act' | 'today'> {
  const stakes = today.filter(({ move }) => move.t === 'challenge').map(({ cost }) => cost), shown = today.filter(({ move }, n) => move.t !== 'challenge' || !today.slice(0, n).some(before => before.move.t === 'challenge' && before.move.site === move.site)).length; // a second try stands beside its first
  if (shown < 2) return {};
  return { today, act: { move: { key: 'pilot:steps', title: `Play today’s ${atlasMany(shown, 'step')}` }, text: `Approves exactly these steps${stakes.length > 0 ? `, with at most ${atlasCash(Math.max(...stakes))} on one try` : ''}. Each one is checked again right before it is made. If one no longer holds, it stops and tells you why.` } };
}

export function atlasPlanView(scene: AtlasScene, best: KernelMove | null = atlasBestOf(scene)): AtlasPlanned {
  if (scene.aim?.tour) { const tour = atlasTourPlan(scene); return { ...tour, blocks: [...regionalOwed(scene), ...tour.blocks] }; }
  const trips = (way: readonly number[]): Pick<AtlasPlan, 'route'> => (way.length > 1 ? { route: way.slice(0, 5).map(r => atlasRegionId(scene.s, r)) } : {}); // four trips are enough to see where it leads
  // `alone` = the days to come are about your own score only: nobody else plays, or the goals of a scenario decide.
  const { s, past, rival, wait, that, ahead, aim } = scene, over = atlasStill(scene), { bet } = atlasStakes(s, scene.stake), alone = ahead.chance === null, played = past.values.length - 1;
  const { steps, today, next, brings, lasting, until, way } = over ? { steps: [], today: [], next: null, brings: 0, lasting: 0, until: s.day, way: [] } : atlasStepsOf(scene), others = over || wait !== '' ? [] : atlasOptions(s, bet, best, wait, rival, scene.known).slice(0, 3);
  // The lead after every day, and as it stands now while a day is being played.
  const now = [kernelGoalValue(s, 0, s.rules.goal), kernelGoalValue(s, 1, s.rules.goal)] as const, all = over || past.values.length === 0 ? (past.values.length > 0 ? past.values : [now]) : [...past.values, now];
  const lead = ([mine, theirs]: readonly [number, number]): number => (alone ? mine : mine - theirs), money = s.rules.goal === 'money' || s.rules.goal === 'netWorth', final = all[all.length - 1];
  const notes = all.map((pair, d) => {
    const running = !over && d === all.length - 1 && d > 0, when = running ? 'Now' : d === 0 ? 'At the start' : `End of day ${d}`;
    return alone ? `${when}: ${atlasValue(s, pair[0])}.` : `${when}: you ${atlasValue(s, pair[0])}, ${rival} ${atlasValue(s, pair[1])}, so your lead ${running ? 'is' : 'was'} ${atlasValue(s, lead(pair), true)}.`;
  });
  // The days still to come: the first evening of the forecast is today's, and the line has its own point for now.
  const later = ahead.ahead.slice(1), likely = ahead.ahead[ahead.ahead.length - 1];
  later.forEach((day, i) => { notes.push(`Day ${s.day + 1 + i}, forecast: ${alone ? `you are likely to have ${atlasAbout(s, day[1])}` : `your lead is likely ${atlasAbout(s, day[1], true)}`}, and 8 times in 10 ${atlasBetween(s, day, !alone)}.`); });
  const news = over || wait !== '' ? '' : atlasReplanned(scene, today.map(step => step.move));
  const blocks: AtlasBlock[] = [], gains = atlasValue(s, money ? Math.round(brings / 10) * 10 : brings, true);
  const about = aim && !over ? `${atlasMoneyDays(scene)} The plan is worked out again after every move.`.trim() : steps.length === 0 || Math.round(brings) === 0 ? '' : s.rules.goal === 'regions' && !alone ? `These steps bring ${gains} by the end of day ${until}, unless ${rival} stakes more. The plan is worked out again after every move.`
    : `On average these steps bring ${gains} by the end of day ${until}${money && lasting > 0 ? `, with ${atlasCash(lasting)} put into ${s.rules.contest ? 'regions and businesses' : 'businesses'} that pay every night` : ''}. Sites that fail and finds that surprise change it: the plan is worked out again after every move.`;
  if (!over && later.length > 0) {
    const at = Math.min(4, later.length), mine = ahead.sides[at], lead = ahead.ahead[at], row = (label: string, text: string): AtlasRow => ({ key: label, label, text });
    blocks.push({ kind: 'title', text: at === 4 ? `The five-day outlook, end of day ${s.day + at}` : `The outlook for the last day` }, { kind: 'facts', rows: alone ? [row('You', `likely ${atlasAbout(s, mine[0])}, 8 in 10 ${atlasBetween(s, lead, false)}`)]
      : [row('You', `likely ${atlasAbout(s, mine[0])}`), row(rival, `likely ${atlasAbout(s, mine[1])}`), row('Your lead', `likely ${atlasAbout(s, lead[1], true)}, 8 in 10 ${atlasBetween(s, lead, true)}`)] });
  }
  const skies = over ? [] : atlasSkyRows(s), fold = over || wait !== '' ? undefined : atlasTelling(s, scene.words);
  blocks.push(...regionalOwed(scene));
  if (skies.length > 0) blocks.push({ kind: 'title', text: 'Weather and events ahead' }, { kind: 'facts', rows: skies });
  if (others.length > 0) blocks.push({ kind: 'title', text: 'Other good moves now' }, { kind: 'facts', rows: others });
  if (!that && played > 0) blocks.push({ kind: 'moves', rows: [{ key: `day:${s.over ? 1 : played}`, title: 'Look back, day by day', style: 'plain' }] });
  return {
    title: that ? `The match until day ${that.day}` : over ? 'How the match went' : 'The next few days', ...(aim ? { goals: atlasGoalBlocks(scene) } : {}), ...(news === '' ? {} : { news }), ...trips(way), steps, ...(over || wait !== '' ? {} : atlasApprove(today)), ...(next && wait === '' ? { next } : {}), empty: that ? 'Go from day to day with the buttons below.' : over ? atlasEnding(scene) : 'End the day to plan the next one.', ...(about ? { about } : {}), blocks, ...(fold ? { fold } : {}),
    chartTitle: `Your ${alone ? atlasGoalWords(s) : 'lead'}${that ? ', and what the forecast said that morning' : later.length > 0 ? ', and where it is heading' : ', day by day'}`,
    // A line needs a day behind it or a forecast before it.
    chart: all.length < 3 && later.length === 0 ? null : {
      days: s.rules.totalDays - 1, past: all.map(lead), ahead: later, notes, ...(money ? {} : { unit: 'count' as const }), ...(alone ? { zero: '0' } : {}),
      label: `Your ${alone ? atlasGoalWords(s) : `lead over ${rival}`} by day. ${s.over ? 'At the end' : that ? 'That morning' : 'Now'} ${atlasValue(s, lead(final), !alone)}.${likely ? ` Likely finish ${atlasFinish(s, likely[1], !alone)}.` : ''}`
    }
  };
}

// ---- The action bar --------------------------------------------------------------------------------------------------

export function atlasDockView(scene: AtlasScene, best: KernelMove | null = atlasBestOf(scene)): AtlasDock {
  const { s, wait, rival, status, that } = scene, side = s.sides[0], total = s.rules.limited ? s.rules.actions[0] + side.granted : 0;
  const dots = { left: s.over || wait !== '' ? 0 : Math.min(total, s.rules.limited ? kernelActionsLeft(s, 0) : 0), total };
  if (that) return {
    left: 0, total: 0, move: endingHere(scene), status: `Day ${that.day}`, end: { key: 'now', title: 'Now', spoken: 'Back to the match as it stands' },
    others: [
      { key: `day:${that.day - 1}`, title: 'Day before', ...(that.day > 1 ? {} : { blocked: 'The match started here' }) },
      { key: `day:${that.day + 1}`, title: 'Day after', ...(that.day < that.last ? {} : { blocked: 'This is the last day that was played' }) }
    ]
  };
  if (s.over) return { ...dots, move: null, status: atlasEnding(scene), end: { key: 'end-day', title: 'End day', blocked: 'The match is over' } };
  if (wait !== '') return { ...dots, move: null, status: status || wait, end: { key: 'skip', title: 'Skip', spoken: `Skip the rest of ${rival}'s turn` } };
  return { ...dots, move: best ? atlasMoveOf(s, best, wait) : atlasFinalAdvised(scene, best), status: s.rules.limited && kernelActionsLeft(s, 0) < 1 ? 'No actions left today.' : 'Nothing left to do today.', end: { key: 'end-day', title: 'End day' } };
}

// ---- What happened ---------------------------------------------------------------------------------------------------

/** One move, in one line that starts with who made it ("You", or the rival's name). Null = not worth a line of its own. */
export function atlasRivalLine(after: KernelState, out: KernelOutcome, rival: string): string | null {
  const t = after.rules.tables, move = out.move, money = atlasCash(Math.abs(out.cash)), holds = out.holder === out.seat ? ` and ${rival === 'You' ? 'hold' : 'holds'} it` : '';
  switch (move.t) {
    case 'challenge': return out.won ? `${rival} won ${atlasSiteAs(t.sites[move.site].name)}: ${atlasPlus(out.cash)}${out.took ? `, and now ${rival === 'You' ? 'hold' : 'holds'} ${atlasRegionName(after, t.sites[move.site].region)}` : ''}` : `${rival} lost at ${atlasSiteAs(t.sites[move.site].name)}: ${atlasPlus(out.cash)}`;
    case 'travel': return `${rival} moved to ${atlasRegionName(after, move.to)}`;
    case 'sell': return `${rival} sold ${atlasGoods(after, [[move.good, move.units]])} for ${money}`;
    case 'work': return `${rival} worked for ${money}`;
    case 'stake': return `${rival} staked ${money} on ${atlasRegionName(after, move.region)}${holds}`;
    case 'back': return `${rival} backed ${atlasRegionName(after, move.region)}${holds}`;
    case 'invest': return `${rival} ${after.levels[move.region] > 1 ? 'expanded' : 'bought'} ${t.business[move.region].name}${after.rules.contest ? '' : ` in ${atlasRegionName(after, move.region)}`}`;
    case 'extra': return `${rival} paid ${money} for one more action`;
    case 'decide': return `${rival} chose “${atlasOptionName(after, move.option)}”`;
    case 'craft': return out.won ? `${rival} made ${t.goods[t.recipes[move.recipe].output]}` : null;
    case 'borrow': return `${rival} took a loan of ${money}`;
    default: return null;
  }
}

/** The match as a line about an earlier move has to read it: with the decision it answered, and the business as it was built then. */
export const atlasThen = (s: KernelState, { out, asked, step }: Pick<KernelPast, 'out' | 'asked' | 'step'>): KernelState => (asked ? { ...s, asked } : step !== undefined && out.move.t === 'invest' ? { ...s, levels: s.levels.map((n, i) => (i === (out.move as { readonly region: number }).region ? step : n)) } : s);

/** One side's moves of a day. Several sales are told in one line, and so are several tries that failed at one site. */
export function atlasDayLines(moves: readonly { readonly out: KernelOutcome; readonly after: KernelState }[], who: string): string[] {
  const lines: string[] = [], failed = new Map<number, { readonly at: number; readonly times: number; readonly cash: number }>();
  let sales = 0;
  for (const { out, after } of moves) {
    if (out.move.t === 'sell') { sales += out.cash; continue; }
    const line = atlasRivalLine(after, out, who), was = out.move.t === 'challenge' && !out.won ? failed.get(out.move.site) : undefined;
    if (out.move.t === 'challenge' && !out.won) {
      const now = { at: was?.at ?? lines.length, times: (was?.times ?? 0) + 1, cash: (was?.cash ?? 0) + out.cash }; failed.set(out.move.site, now);
      if (was) { lines[now.at] = `${who} lost ${now.times === 2 ? 'twice' : `${now.times} times`} at ${atlasSiteAs(after.rules.tables.sites[out.move.site].name)}: ${atlasPlus(now.cash)}`; continue; }
    }
    if (line) lines.push(line);
  }
  if (sales > 0) lines.push(`${who} sold goods for ${atlasCash(sales)}`);
  return lines;
}

/**
 * The rival's turn as the morning card tells it: what its attempts came to, where it went, and whatever changes the map. Backing or staking
 * is told with the way, and a business with its next step. Sales, wages and extra actions are everyday things: the match's log has them, and the card only when
 * nothing else happened.
 */
export function atlasTurnLines(moves: readonly { readonly out: KernelOutcome; readonly after: KernelState }[], who: string): string[] {
  const holds = who === 'You' ? 'hold' : 'holds';
  const of = (kind: KernelMove['t']): typeof moves => moves.filter(({ out }) => out.move.t === kind), places = (list: readonly number[]): string => atlasList([...new Set(list)].map(r => atlasRegionName(moves[0].after, r)));
  const tries = of('challenge'), told = atlasDayLines(tries, who), lines: string[] = [];
  if (told.length < 2) lines.push(...told);
  else {
    const at = ({ out, after }: { out: KernelOutcome; after: KernelState }): number => after.rules.tables.sites[(out.move as { site: number }).site].region, won = tries.filter(({ out }) => out.won === true).length, n = tries.length, took = tries.filter(({ out }) => out.took).map(at), all = n === 2 ? 'both' : `all ${n}`;
    lines.push(`${who} ${won === 0 ? `lost ${all}` : won === n ? `won ${all}` : `won ${won} of ${n}`} attempts in ${places(tries.map(at))}: ${atlasPlus(atlasSum(tries.map(({ out }) => out.cash)))}${took.length > 0 ? `, and now ${holds} ${places(took)}` : ''}`);
  }
  const trips = of('travel').map(({ out }) => (out.move as { to: number }).to), first = (kind: KernelMove['t']): number => moves.findIndex(({ out }) => out.move.t === kind);
  let way = trips.length === 0 ? '' : `${who} moved to ${trips.map(r => atlasRegionName(moves[0].after, r)).join(', then ')}`;
  for (const kind of ['back', 'stake'] as const) {
    const put = of(kind).map(({ out }) => [(out.move as { region: number }).region, out.holder === out.seat] as const), held = [...new Set(put.filter(([, own]) => own).map(([r]) => r))], all = [...new Set(put.map(([r]) => r))];
    if (all.length === 0) continue;
    const them = all.length === 1 ? 'it' : all.length === 2 ? 'both' : 'them all', there = all.length === new Set(trips).size && all.every(r => trips.includes(r)); // just where it went
    const did = kind === 'back' ? `backed ${there ? them : places(all)}` : `staked ${atlasCash(Math.abs(atlasSum(of(kind).map(({ out }) => out.cash))))} ${there ? 'there' : `on ${places(all)}`}`, has = held.length === 0 ? '' : ` and ${holds} ${held.length < all.length ? places(held) : them}`;
    if (way === '') lines.push(`${who} ${did}${has}`); else way += `${has !== '' ? ',' : trips.length > 1 ? ', and' : ' and'} ${did}${has}`;
  }
  if (way !== '') lines.splice(first('travel') < first('challenge') ? 0 : told.length > 0 ? 1 : 0, 0, way);
  const shops = of('invest'), shop = (i: number): number => (shops[i]?.out.move as { readonly region: number } | undefined)?.region ?? -1;
  if (shops.length > 0) {
    const built: string[] = [];
    for (let i = 0; i < shops.length; i++) {
      let more = 0; while (shop(i + more + 1) === shop(i)) more++;
      built.push((atlasRivalLine(shops[i].after, shops[i].out, who) ?? '').slice(who.length + 1)); if (more > 0) built.push(`expanded it${more === 1 ? '' : more === 2 ? ' twice' : ` ${more} times`}`);
      i += more;
    }
    lines.push(`${who} ${atlasList(built)}`);
  }
  for (const { out, after } of moves) if (out.move.t === 'decide' || out.move.t === 'borrow') { const line = atlasRivalLine(after, out, who); if (line) lines.push(line); }
  return lines.length > 0 ? lines : atlasDayLines(moves, who).slice(0, 2);
}
/** The match ends early when one side has five times what the other has for five nights in a row: the count, from its first night on. */
export function atlasMercyLine(s: KernelState, rival: string): string {
  const [mine, theirs] = s.sides.map(side => side.aheadNights), more = MERCY_STREAK_DAYS - Math.max(mine, theirs), land = s.rules.goal === 'regions';
  if (!s.rules.mercy || rival === '' || more === MERCY_STREAK_DAYS || more < 1 || s.day + more > s.rules.totalDays - 1) return '';
  const what = land ? '' : { money: 'cash', netWorth: 'net worth', challenges: 'points' }[s.rules.goal as 'money' | 'netWorth' | 'challenges'], nights = `${atlasMany(more, 'more night')} like this and`;
  return theirs > 0 ? `${rival} has ${land ? 'far more regions than you' : `five times your ${what}`}: ${nights} the match is over` : `You have ${land ? `far more regions than ${rival}` : `five times ${rival}’s ${what}`}: ${nights} you win early`;
}

/** The match as it was on the morning of a day already played, or null when that day is not over yet. It is the match's own journal, cut off there: map, scores and reasons all belong to that day. */
export function atlasDayOf(journal: KernelJournal, day: number, rival: string, level: MindLevel = 'medium', counts: KernelGoal | null = null): AtlasDay | null {
  const walk = new KernelReplayer(journal), moves: Array<{ readonly out: KernelOutcome; readonly after: KernelState }> = [];
  let cut = walk.state.day === day ? 0 : -1, s = cut === 0 ? kernelCopy(walk.state) : null, at = 0, nights = 0, whole = false;
  walk.play(journal, ({ state, outcome, night }) => {
    at++;
    if (night) { nights++; if (s) whole = true; else if (state.day === day) { cut = at; s = kernelCopy(state); } } else if (s && !whole && outcome?.ok) moves.push({ out: outcome, after: kernelCopy(state) });
  });
  if (!s || !whole) return null;
  s = kernelCounted(s, counts);
  const of = (seat: KernelSeat): typeof moves => moves.filter(m => m.out.seat === seat);
  const until = { ...journal, entries: journal.entries.slice(0, cut) }, habits = new MindHabits(), past = new KernelChronicle(habits).follow(until, counts);
  const foresee: AtlasForesight = (state, style, anew) => mindForecast(state, level, (state.day < day && habits.yesterday) || habits, style, anew);
  return { day, last: nights, s, past, ahead: foresee(s), foresee, lines: [...atlasDayLines(of(0), 'You'), ...(rival === '' ? [] : atlasDayLines(of(1), rival))] };
}

/** What a move of one's own did, in the words of the map's buttons. The rulebook's sentences still say "deposited", "control" and "Traveled", as V11.0's did; saves and recorded matches hold them. */
export const atlasOwnWords = (text: string): string => text
  .replace(/^You deposited (\S+) in (.+?)\. You now control \2!/, 'You staked $1 on $2 and hold it now.').replace(/^You deposited (\S+) in (.+?)\.(?= |$)/, 'You staked $1 on $2.')
  .replace(/You now control /, 'You now hold ').replace(/You lost control of /, 'You no longer hold ').replace(/^Traveled to /, 'Travelled to ').replace(/^Bought (\d+)x /, 'Bought $1 × ');
/** A text of the game with the map's own names for the regions. */
export const atlasNamed = (s: KernelState, text: string): string => s.rules.tables.regions.reduce((told, _, r) => { const [long, name] = [kernelRegionName(s.rules.tables, r), atlasRegionName(s, r)]; return long === name ? told : told.replaceAll(long, name); }, text);

/** The regions the player held in the evening and does not hold in the morning, whoever or whatever took them: a move of the rival's, a decision or the fading of influence. */
export function atlasLostLine(dusk: KernelState, after: KernelState): string {
  const lost = after.rules.tables.regions.flatMap((_, r) => (kernelHolder(dusk, r) === 0 && kernelHolder(after, r) !== 0 ? [atlasRegionName(after, r)] : []));
  return lost.length === 0 ? '' : `You no longer hold ${atlasList(lost.length > 3 ? [...lost.slice(0, 2), `${lost.length - 2} more`] : lost)}`;
}

/** The morning card: what the player lost, what the rival did, then what the night changed (`story` = kernelNightStory), then the days in sight and what the rival says about them. `dusk` = the match when the player ended the day. */
export function atlasMorningCard(before: KernelState, after: KernelState, story: readonly KernelNote[], moves: readonly { readonly out: KernelOutcome; readonly after: KernelState }[], rival: string, night?: KernelNight, words: readonly string[] = [], dusk: KernelState = before): AtlasBriefing {
  const lines = atlasTurnLines(moves, rival), paid = night?.land && night.sides.every((side, i) => side.income === night.land![i]) ? atlasPaidLastNight(night, rival, after.rules.contest !== null) : ''; // one line for both sides' regions
  const sky = atlasSkies(after); // what is coming belongs to what is there
  if (before.weather !== after.weather) lines.push(`${after.rules.tables.weathers[after.weather]} today${sky === '' ? ': odds and fares have changed' : `; ${sky.replace(/^./, letter => letter.toLowerCase())}`}`);
  if (paid !== '') lines.push(paid);
  const today: string[] = []; // what changes today's choices stands above what the rival did
  for (const note of story.slice(1)) if ((note.kind !== 'rival' || rival !== '') && (paid === '' || !/^Overnight income|overnight\.$/.test(note.text))) (note.first ? today : lines).push(note.text.replace(/^🤖 /, '').replace(/[.!]$/, ''));
  const lost = atlasLostLine(dusk, after);
  lines.unshift(...today, ...(lost === '' ? [] : [lost]));
  if (after.day === after.rules.totalDays - 1) lines.unshift(`The last day: ${{ money: 'sell what you carry, only cash counts tonight', netWorth: 'cash, goods and what you own count tonight', regions: 'the regions held tonight count', challenges: 'points won today still count' }[after.rules.goal]}`);
  for (const line of [atlasMercyLine(after, rival), before.weather === after.weather ? sky : '', atlasEventAhead(after), ...words]) if (line !== '') lines.push(line);
  return { title: `Morning, day ${after.day}`, lines: lines.length > 0 ? lines.map(line => atlasNamed(after, line)) : ['A quiet night'], close: 'Start the day' };
}

/** The result of an attempt, to watch. */
export function atlasRevealOf(after: KernelState, out: KernelOutcome, key: string): AtlasReveal | null {
  if (out.move.t !== 'challenge') return null;
  const chance = out.chance ?? 0;
  return { key, title: after.rules.tables.sites[out.move.site].name, chance, roll: out.roll ?? (out.won ? chance / 2 : (1 + chance) / 2), won: out.won === true, text: out.won ? `Won ${atlasPlus(out.cash)}` : `Lost ${atlasCash(-out.cash)}` };
}
