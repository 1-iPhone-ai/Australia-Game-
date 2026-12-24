// <imports> written by `npm run imports`: do not edit this block
import { GRAND_TOUR_FINAL_REGION, MINIMUM_WAGER } from '../data/regions-challenges-goods';
import { type CustomScenarioConfig, evaluateScenarioOutcome, findActiveScenario, type ScenarioOutcome } from '../data/types';
import { getGrandTourProgress, normalizeGrandTourState } from '../core/helpers';
import { type GameSettingsState } from '../saves/save-load-replay';
import { type GameStateSnapshot } from '../rival/decision-systems';
import { type MatchEndRecord, readMatchEnd } from '../rival/match-flow';
import { V101_FATIGUE_MAX, V101_FATIGUE_PER_CHALLENGE } from '../rules/pay-and-challenge-balance';
import {
  type AtlasAnswer, type AtlasBlock, type AtlasMove, type AtlasPlan, type AtlasRegionId, type AtlasRow, type AtlasSite, type AtlasStep, type AtlasSummary,
  type AtlasTone,
} from '../../atlas/types';
import { ATLAS_HUBS } from '../../atlas/geo';
import { atlasPercent } from '../../atlas/layout';
import { kernelRecord, kernelTables } from '../../kernel/tables';
import { kernelCopy, type KernelSeat, type KernelSource, type KernelState, PERK_FREE_TRY } from '../../kernel/state';
import {
  kernelActionsLeft, kernelAttempt, kernelChance, kernelDebt, kernelExtraPrice, kernelFare, kernelGoalValue, kernelHas, kernelHolder, type KernelMove,
  type KernelOutcome, kernelRefusal, kernelWorth,
} from '../../kernel/play';
import { type KernelChronicle } from '../../kernel/chronicle';
import { kernelExpect, kernelExpectNight, type KernelSpread } from '../../kernel/expect';
import { MIND_STEADY, type MindStyle } from '../../mind/forage';
import { mindFinalChance, mindStamps, mindStampWay } from '../../mind/stamps';
import { mindBits, mindQuest, type MindQuest, mindRoundNow } from '../../mind/quest';
import { atlasCash, atlasList, atlasMany, atlasStakes } from './atlas-quotes';
import { atlasMoveRow, atlasOdds, atlasOpen, atlasRegionId, atlasRegionName, type AtlasScene, atlasTake } from './atlas-view';
import { atlasSkyRows } from './atlas-contest';
// </imports>
// ============================================================================
// WHAT A MATCH IS ABOUT WHEN THE SCORES DO NOT DECIDE IT
// ============================================================================
// A Grand Tour is a race for stamps and one final challenge; a scenario has goals of its own. Both are played on the same Atlas.
// This file reads from the match what is still missing, asks the planner that was made for it (mind/stamps.ts, mind/quest.ts) and
// finds the words: for the summary, the map, the region, the adviser and the plan. In every other match there is no AtlasAim.
// ============================================================================

/** One thing that has to be reached. */
export interface AtlasGoal {
  readonly key: string;
  readonly name: string;
  /** What the scenario says about it. */
  readonly about: string;
  /** The scenario's own word for the kind of goal, or 'stamps' and 'final' in a Grand Tour. */
  readonly type: string;
  readonly has: number;
  readonly needs: number;
  readonly done: boolean;
  /** It is not needed to win. */
  readonly extra: boolean;
  /** The region it names, or -1. */
  readonly region: number;
  /** How far it is: "$4,200 of $15,000". */
  readonly text: string;
}
/** The race of a Grand Tour. Sets of regions have one bit for each. */
export interface AtlasTour {
  /** Whose stamps are in: yours, the rival's. */
  readonly stamps: readonly [number, number];
  /** The regions that give one. */
  readonly all: number;
  /** Where the final waits. */
  readonly final: number;
  /** The final was lost a moment ago, and an ability gives one more try. */
  readonly again: boolean;
}
export interface AtlasAim {
  readonly kind: 'tour' | 'scenario';
  readonly title: string;
  readonly about: string;
  readonly goals: readonly AtlasGoal[];
  readonly tour: AtlasTour | null;
  /** How it ended, or null while it is played. */
  readonly over: { readonly won: boolean; readonly text: string } | null;
}

const atlasAimName = (s: KernelState): string => s.sides[1].who.name || 'The rival';
const atlasRegionsOf = (s: KernelState, set: number): number[] => s.rules.tables.regions.flatMap((_, r) => ((set >> r) & 1 ? [r] : []));
/** The stamps a side still needs. */
export const atlasMissing = (tour: AtlasTour, seat: KernelSeat = 0): number => tour.all & ~tour.stamps[seat];
/** "3rd" */
const atlasNth = (n: number): string => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

// ---- Read from the match ---------------------------------------------------------------------------------------------

/** What this match is about beside its score, or null when the score decides it. */
export function atlasAimOf(live: KernelSource, s: KernelState): AtlasAim | null {
  const state = kernelRecord(live.gameState), mode = state.selectedMode, ended = state.gameMode === 'end';
  if (mode === 'grand_tour') {
    const tour = normalizeGrandTourState(state.grandTourState), { regionOf } = s.rules.tables, set = (codes: readonly string[]): number => codes.reduce((bits, code) => (regionOf[code] === undefined ? bits : bits | (1 << regionOf[code])), 0);
    const mine = getGrandTourProgress(tour, 'player'), theirs = getGrandTourProgress(tour, 'ai'), race: AtlasTour = { stamps: [set(mine.stamps), set(theirs.stamps)], all: set(tour.requiredRegions), final: regionOf[GRAND_TOUR_FINAL_REGION], again: live.again === true };
    return { kind: 'tour', title: 'The Grand Tour', about: '', goals: atlasTourGoals(race, mine.finalCompleted), tour: race, over: ended ? atlasTourOver(s, race, readMatchEnd(state)) : null };
  }
  if (mode !== 'scenario') return null;
  const settings = kernelRecord(live.settings), scenario = findActiveScenario(String(settings.selectedScenarioId ?? ''), kernelRecord(state.customScenarioBuilder).savedScenarios as CustomScenarioConfig[] | undefined);
  const said = evaluateScenarioOutcome(scenario, { player: live.player, aiPlayer: live.ai, gameState: state as unknown as GameStateSnapshot, gameSettings: settings as unknown as GameSettingsState, teamsById: {} });
  const goals = scenario.objectives.map((goal): AtlasGoal => {
    const at = said.objectivesProgress[goal.id], region = goal.targetType === 'specific_region_controlled' ? s.rules.tables.regionOf[goal.targetRegionId ?? 'QLD'] ?? -1 : -1;
    return atlasGoalWith(s, { key: goal.id, name: goal.label, about: goal.description, type: goal.targetType, needs: goal.targetValue, extra: goal.isPrimary === false, region }, at.currentValue);
  });
  return { kind: 'scenario', title: scenario.title, about: scenario.description, goals, tour: null, over: ended ? atlasScenarioOver(s, goals, (state.scenarioOutcome ?? said) as ScenarioOutcome) : null };
}

const atlasTourGoals = (tour: AtlasTour, won: boolean): AtlasGoal[] => {
  const has = mindBits(tour.stamps[0]), needs = mindBits(tour.all);
  return [
    { key: 'stamps', name: 'A stamp from every region', about: 'The first win at any site of a region brings its stamp.', type: 'stamps', has, needs, done: has >= needs, extra: false, region: -1, text: `${has} of ${needs}` },
    { key: 'final', name: 'The final in Canberra', about: 'It opens with your last stamp. Whoever wins it first wins the tour.', type: 'final', has: won ? 1 : 0, needs: 1, done: won, extra: false, region: tour.final, text: won ? 'won' : has >= needs ? 'open now' : 'opens with the last stamp' }
  ];
};

/** A goal with its progress in words. */
function atlasGoalWith(s: KernelState, goal: Pick<AtlasGoal, 'key' | 'name' | 'about' | 'type' | 'needs' | 'extra' | 'region'>, has: number): AtlasGoal {
  const { needs } = goal, done = has >= needs, count = Math.floor(has);
  const text = ((): string => {
    switch (goal.type) {
      case 'money': case 'money_accumulated': case 'netWorth': return `${atlasCash(count)} of ${atlasCash(needs)}`;
      case 'daysPassed': case 'turns_survived': return done ? `day ${needs} is reached` : `day ${count} of ${needs}`;
      case 'regions': case 'regions_controlled': return `${count} of ${atlasMany(needs, 'region')}`;
      case 'challenges': case 'challenges_completed': return `${count} of ${atlasMany(needs, 'win')}`;
      case 'regionalStanding': case 'standing_reached': case 'standing_threshold': return `best ${count} of ${needs}`;
      case 'multi_actor_standing_avg': return `average ${count} of ${needs}`;
      case 'public_stability': return `${count}, at least ${needs} needed`;
      case 'investments_count': return `${count} of ${atlasMany(needs, 'business', 'businesses')}`;
      case 'debt_cleared': return done ? 'no debt' : `${atlasCash(kernelDebt(s.sides[0]))} owed`;
      case 'specific_region_controlled': return done ? 'you hold it' : 'you do not hold it yet';
      case 'ai_eliminated': return done ? 'out of the match' : `${atlasAimName(s)} still has money`;
      case 'zero_sabotage_taken': return done ? 'nothing so far' : 'it has happened';
      default: return `${count} of ${needs}`;
    }
  })();
  return { ...goal, has, done, text };
}

/** Who wins a tour that nobody finished: more stamps, then who stands where the final is, net worth, cash. A complete tie is yours. */
export function atlasTourCount(s: KernelState, { stamps, final }: Pick<AtlasTour, 'stamps' | 'final'>): { readonly won: boolean; readonly by: 'stamps' | 'place' | 'worth' | 'cash' | 'tie' } {
  const values = (seat: KernelSeat): number[] => [mindBits(stamps[seat]), Number(s.sides[seat].region === final), Math.floor(kernelWorth(s, seat)), Math.floor(s.sides[seat].cash)];
  const mine = values(0), theirs = values(1), at = mine.findIndex((value, i) => value !== theirs[i]);
  return { won: at < 0 || mine[at] > theirs[at], by: (['stamps', 'place', 'worth', 'cash'] as const)[at] ?? 'tie' };
}
function atlasTourOver(s: KernelState, tour: AtlasTour, end: MatchEndRecord | null): AtlasAim['over'] {
  const rival = atlasAimName(s), days = s.rules.totalDays - 1;
  if (end?.cause === 'grand_tour_finale') return end.winner === 'player' ? { won: true, text: `You won the final on day ${end.day}, and with it the Grand Tour.` } : { won: false, text: `${rival} won the final on day ${end.day}, and with it the Grand Tour.` };
  if (end?.cause === 'player_bankrupt') return { won: false, text: `You ran out of money. ${rival} wins the Grand Tour.` };
  if (end?.cause === 'rival_bankrupt') return { won: true, text: `${rival} ran out of money. You win the Grand Tour.` };
  const { won, by } = atlasTourCount(s, tour), [mine, theirs] = tour.stamps.map(mindBits);
  const why = by === 'stamps' ? `${atlasMany(mine, 'stamp')} against ${theirs}` : `both have ${atlasMany(mine, 'stamp')}, and ${{ place: `${won ? 'you stand' : `${rival} stands`} in Canberra`, worth: `${won ? 'you are' : `${rival} is`} worth more`, cash: `${won ? 'you have' : `${rival} has`} more cash`, tie: 'a complete tie is yours' }[by]}`;
  return { won, text: `The ${days} days are over without a final: ${why}. ${won ? 'You win' : `${rival} wins`} the Grand Tour.` };
}
function atlasScenarioOver(s: KernelState, goals: readonly AtlasGoal[], end: ScenarioOutcome): AtlasAim['over'] {
  const needed = goals.filter(goal => !goal.extra), met = needed.filter(goal => goal.done).length;
  if (end.isVictory) return { won: true, text: `You did it: ${needed.length === 1 ? 'the goal was' : `${needed.length === 2 ? 'both' : `all ${needed.length}`} goals were`} met on day ${Math.min(s.rules.totalDays, end.completedOnDay)}.` };
  return { won: false, text: /bankrupt/i.test(end.reason) ? 'You ran out of money before the goals were met.' : `The ${s.rules.totalDays - 1} days are over: ${met === 0 ? 'none' : met} of ${atlasMany(needed.length, 'goal')} met.` };
}

// ---- The same goals in another position ------------------------------------------------------------------------------

/** How far a goal is in this position, or null for a goal the rulebook knows nothing about. */
function atlasGoalHas(s: KernelState, goal: AtlasGoal): number | null {
  const side = s.sides[0];
  switch (goal.type) {
    case 'money': case 'money_accumulated': return side.cash;
    case 'netWorth': return kernelWorth(s, 0);
    case 'daysPassed': case 'turns_survived': return s.day;
    case 'regions': case 'regions_controlled': return kernelGoalValue(s, 0, 'regions');
    case 'specific_region_controlled': return kernelHolder(s, goal.region) === 0 ? 1 : 0;
    case 'challenges': case 'challenges_completed': return side.wins.filter(wins => wins >= 0.5).length;
    case 'debt_cleared': return kernelDebt(side) > 0 ? 0 : 1;
    case 'investments_count': return s.rules.assets ? mindBits(side.assets ?? 0) : null;
    default: return null;
  }
}
/** The goals of an earlier morning: the stamps by the wins until then, and of a scenario's goals those that the match record tells. */
export function atlasAimThen(aim: AtlasAim, s: KernelState, past: KernelChronicle): AtlasAim {
  if (!aim.tour) return { ...aim, over: null, goals: aim.goals.flatMap(goal => { const has = atlasGoalHas(s, goal); return has === null ? [] : [atlasGoalWith(s, goal, has)]; }) };
  const set = (seat: KernelSeat): number => [...atlasStampDays(past, seat).keys()].reduce((bits, r) => bits | (1 << r), 0) & aim.tour!.all, tour: AtlasTour = { ...aim.tour, stamps: [set(0), set(1)], again: false };
  return { ...aim, over: null, tour, goals: atlasTourGoals(tour, false) };
}
/** In which region a side won first on which day. That win brought the stamp. */
export function atlasStampDays(past: KernelChronicle, seat: KernelSeat): ReadonlyMap<number, number> {
  const days = new Map<number, number>(), { sites } = kernelTables(false);
  for (const { day, out } of past.moves) if (out.seat === seat && out.won && out.move.t === 'challenge' && sites[out.move.site]) { const { region } = sites[out.move.site]; if (!days.has(region)) days.set(region, day); }
  return days;
}

/** Whether this win was the first in its region. */
export function atlasBroughtStamp(past: KernelChronicle, tour: AtlasTour, out: KernelOutcome, after: KernelState): boolean {
  const { sites } = after.rules.tables;
  if (!out.won || out.move.t !== 'challenge') return false;
  const { region } = sites[out.move.site];
  return ((tour.all >> region) & 1) === 1 && past.moves.filter(({ out: one }) => one.seat === out.seat && one.won && one.move.t === 'challenge' && sites[one.move.site]?.region === region).length <= 1;
}
/** What the rival's stamps of a day come to, for the morning after: "Scientist has the stamp of Queensland now, 3 of 8". */
export function atlasNewStamps(past: KernelChronicle, tour: AtlasTour, day: number, rival: string, s: KernelState): string {
  const days = atlasStampDays(past, 1), fresh = [...days].filter(([, on]) => on === day).map(([r]) => atlasRegionName(s, r));
  return fresh.length === 0 ? '' : `${rival} has the ${fresh.length === 1 ? 'stamp' : 'stamps'} of ${atlasList(fresh)} now, ${days.size} of ${mindBits(tour.all)}`;
}

/** Nothing that is needed is missing any more when this day ends. The goals are counted at night, all of them together. */
export function atlasMet(aim: AtlasAim, s: KernelState): boolean {
  if (aim.tour || s.over) return false;
  const met = (at: KernelState): boolean => aim.goals.every(goal => { const has = atlasGoalHas(at, goal); return goal.extra || (has === null ? goal.done : has >= goal.needs); });
  const tonight = kernelCopy(s); tonight.day += 1;
  if (!met(tonight)) return false; // most evenings: the night itself need not be worked out
  tonight.day -= 1; kernelExpectNight(tonight);
  return met(tonight);
}

// ---- What to do next -------------------------------------------------------------------------------------------------

/** A scenario's goals as its planner reads them. Goals the rulebook knows nothing about are left out: money helps with all of them. */
export function atlasQuest(aim: AtlasAim): MindQuest {
  const most = (goals: readonly AtlasGoal[], ...types: string[]): number => goals.reduce((n, goal) => (types.includes(goal.type) ? Math.max(n, goal.needs) : n), 0), needed = aim.goals.filter(goal => !goal.extra);
  const named = (goals: readonly AtlasGoal[]): number => goals.reduce((bits, goal) => (goal.type === 'specific_region_controlled' && goal.region >= 0 ? bits | (1 << goal.region) : bits), 0);
  return {
    cash: most(needed, 'money', 'money_accumulated'), worth: most(needed, 'netWorth'), lands: most(needed, 'regions', 'regions_controlled'), named: named(needed), spare: named(aim.goals.filter(goal => goal.extra)),
    debt: needed.some(goal => goal.type === 'debt_cleared'), day: most(needed, 'daysPassed', 'turns_survived'), assets: most(needed, 'investments_count')
  };
}
/** The next move towards what the match is about; 'final' = the last challenge of the tour, which is no move of the rulebook. Null = end the day. */
export function atlasAimMove(s: KernelState, aim: AtlasAim, style: MindStyle): KernelMove | 'final' | null {
  if (aim.tour?.again && s.sides[0].abilityLeft >= 1 && s.sides[0].region === aim.tour.final) return 'final'; // one more try takes no action
  return aim.tour ? mindStamps(s, 0, { missing: atlasMissing(aim.tour), final: aim.tour.final }, style) : atlasMet(aim, s) ? null : mindQuest(s, 0, atlasQuest(aim), style);
}

type AtlasAimScene = Pick<AtlasScene, 's' | 'rival' | 'wait' | 'aim'>;
/** The final as it can be tried now: the smallest stake is enough, because a win ends the tour. Null = it is not open. */
function atlasFinalNow({ s, aim }: Pick<AtlasScene, 's' | 'aim'>): { readonly key: string; readonly chance: number; readonly stake: number; readonly free: string } | null {
  const tour = aim?.tour;
  if (!tour || atlasMissing(tour) !== 0 || s.over || aim.over) return null;
  const side = s.sides[0], again = tour.again && side.abilityLeft >= 1, chance = mindFinalChance(s, 0), stake = MINIMUM_WAGER;
  return { key: `final:${stake}${again ? ':again' : ''}`, chance: again ? kernelAttempt(side.who.talents, chance, 4, false, true) : chance, stake, free: again ? `${side.who.ability}: one more try, no action.` : '' };
}
/** The button for the final where the player stands in front of it, or null. */
export function atlasFinalMove(scene: AtlasAimScene): AtlasMove | null {
  const { s, aim, wait } = scene, now = atlasFinalNow(scene), side = s.sides[0];
  if (!now || side.region !== aim!.tour!.final) return null;
  const blocked = wait !== '' ? wait : side.cash < now.stake ? `You need ${atlasCash(now.stake)}` : now.free === '' && kernelActionsLeft(s, 0) < 1 && !(kernelHas(side, PERK_FREE_TRY) && !side.freeTryUsed) ? 'No actions left today' : undefined;
  return { key: now.key, title: 'The final: National Champion', detail: `${atlasPercent(now.chance)} to win the Grand Tour`, ...(blocked === undefined ? {} : { blocked }) };
}
/** The same button when it is what the adviser recommends: nothing else is left to do, and it can be pressed. */
export function atlasFinalAdvised(scene: AtlasAimScene, best: KernelMove | null): AtlasMove | null {
  const button = best === null && scene.aim?.tour ? atlasFinalMove(scene) : null;
  return button && button.blocked === undefined ? button : null;
}
/** The final in the list of sites of its region. */
export function atlasFinalSite(scene: AtlasAimScene & Pick<AtlasScene, 'that'>): AtlasSite | null {
  const { s, aim } = scene, tour = aim?.tour;
  if (!tour) return null;
  const base = { key: 'final', name: 'The final: National Champion', region: s.rules.tables.regions[tour.final] as AtlasRegionId, at: ATLAS_HUBS.ACT }, now = atlasFinalNow(scene), left = mindBits(atlasMissing(tour));
  if (!now) return { ...base, state: 'shut', chance: null, closed: aim.over || s.over ? 'The tour is over' : `Opens with your last stamp, ${left} to go` };
  const button = scene.that ? null : atlasFinalMove(scene);
  return { ...base, state: 'open', chance: now.chance, win: 'the Grand Tour', lose: atlasCash(now.stake), ...(now.free === '' ? {} : { note: now.free }), ...(button ? { move: { ...button, title: now.free === '' ? 'Try it' : 'Try again', spoken: `${now.free === '' ? 'Try' : 'Try again'}: the final, ${atlasPercent(now.chance)} to win the Grand Tour` } } : {}) };
}

/** Which goal a move is for: the round through the regions, the debt, else the money. */
export function atlasGoalOf(s: KernelState, aim: AtlasAim, move: KernelMove): AtlasGoal | null {
  const open = aim.goals.filter(goal => { const has = atlasGoalHas(s, goal); return has !== null && has < goal.needs; }), of = (...types: string[]): AtlasGoal | null => open.find(goal => types.includes(goal.type)) ?? null;
  const land = (region: number): AtlasGoal | null => open.find(goal => goal.region === region) ?? of('regions', 'regions_controlled');
  if (move.t === 'stake') return land(move.region);
  if (move.t === 'invest') { const shops = of('investments_count'); if (shops) return shops; }
  if (move.t === 'extra') { const round = mindRoundNow(s, 0, atlasQuest(aim)); if (round) return land(round.stops[0]); }
  if (move.t === 'travel' && mindRoundNow(s, 0, atlasQuest(aim))?.stops[0] === move.to) return land(move.to);
  return move.t === 'repay' ? of('debt_cleared') : of('money', 'money_accumulated', 'netWorth') ?? of('challenges', 'challenges_completed');
}
/** Goals that no move of the rulebook brings closer, and where they are reached. */
const ATLAS_ELSEWHERE: Readonly<Record<string, (goal: AtlasGoal, rival: string) => { readonly text: string; readonly menu?: string }>> = {
  regionalStanding: () => ({ text: 'Standing comes from decisions that a region asks for, in the Adviser tab, and from contracts. It fades by 2 a night.', menu: 'contracts' }),
  investments_count: () => ({ text: 'Every region has one to buy, from anywhere, and each pays every night.', menu: 'invest' }),
  governance_proposals_passed: (_, rival) => ({ text: `Make offers that ${rival || 'the other side'} accepts.`, menu: 'negotiate' }),
  public_stability: () => ({ text: 'It moves with the decisions of the country.' }),
  ai_eliminated: (_, rival) => ({ text: `${rival || 'The rival'} has to be out of money for three nights in a row, which hardly ever happens.` })
};
const atlasElsewhere = (goal: AtlasGoal, rival: string): { readonly text: string; readonly menu?: string } | null => ATLAS_ELSEWHERE[/standing/i.test(goal.type) ? 'regionalStanding' : goal.type]?.(goal, rival) ?? null;

/** Why this move, with what it is for. `plain` = the reason as it would stand in any other match. */
export function atlasAimReason(scene: Pick<AtlasScene, 's' | 'rival' | 'aim'>, move: KernelMove | null, plain: string): string {
  const { s, rival } = scene, aim = scene.aim!, t = s.rules.tables, name = (r: number): string => atlasRegionName(s, r), fare = (r: number): string => { const cost = kernelFare(s, 0, r); return cost > 0 ? `the trip costs ${atlasCash(cost)}` : 'the trip is free'; };
  if (aim.tour) {
    const { tour } = aim, missing = atlasMissing(tour), has = mindBits(tour.stamps[0]), total = mindBits(tour.all), final = move ? null : atlasFinalNow(scene);
    if (final && s.sides[0].region === tour.final && kernelActionsLeft(s, 0) >= 1) return `All ${total} stamps are in. ${atlasPercent(final.chance)} chance, and a win ends the race: the Grand Tour is yours. A loss costs ${atlasCash(final.stake)}, and you can try again.`;
    if (!move) return `${kernelActionsLeft(s, 0) < 1 ? 'No actions left today. ' : ''}End the day: ${missing === 0 ? 'the final waits for you' : `${atlasMany(mindBits(missing), 'stamp')} to go`}.`;
    if (move.t === 'challenge') { const { region } = t.sites[move.site]; return (missing >> region) & 1 ? `A win brings the stamp of ${name(region)}, your ${atlasNth(has + 1)} of ${total}. ${plain}` : `First some money for the way. ${plain}`; }
    const way = mindStampWay(s, 0, { missing, final: tour.final }), about = atlasCash(Math.round(way.fares / 50) * 50);
    if (move.t === 'extra') return `Days decide this race: one more action for ${atlasCash(kernelExtraPrice(s, 0))} gets you further today, and the fares still to come, about ${about}, stay covered.`;
    if (move.t !== 'travel') return plain;
    if (missing === 0) return `All ${total} stamps are in, and the final waits in Canberra; ${fare(move.to)}.`;
    const best = Math.max(0, ...atlasOpen(s, move.to).map(site => kernelChance(s, 0, site)));
    return `The next stamp: ${atlasMany(atlasOpen(s, move.to).length, 'open site')} there, the best at ${atlasPercent(best)}, and ${fare(move.to)}.${way.stops.length > 2 ? ` The cheapest way through all ${mindBits(missing)} regions still missing costs about ${about} and ends in Canberra, where the final waits.` : ''}`;
  }
  const say = (goal: AtlasGoal): string => { const has = atlasGoalHas(s, goal); return `“${goal.name}”: ${has === null ? goal.text : atlasGoalWith(s, goal, has).text}.`; };
  if (!move) {
    if (atlasMet(aim, s)) return `${aim.goals.filter(goal => !goal.extra).length === 1 ? 'The goal is' : 'All goals are'} met. Ending the day finishes the scenario.`;
    const open = aim.goals.filter(goal => !goal.extra && !goal.done), beside = open.filter(goal => atlasElsewhere(goal, rival) !== null);
    return beside.length > 0 && beside.length === open.length ? `${plain} Still open: ${beside.map(goal => `${say(goal)} ${atlasElsewhere(goal, rival)!.text}`).join(' ')}` : plain;
  }
  const goal = atlasGoalOf(s, aim, move);
  if (!goal) return plain;
  if (move.t === 'stake') { const holder = kernelHolder(s, move.region); return `${say(goal)} ${atlasCash(move.amount)} takes ${name(move.region)}${holder === 1 ? ` from ${rival || 'the rival'}` : ''}. The larger stake holds a region until somebody stakes more.`; }
  if (move.t === 'extra' && (goal.region >= 0 || /^regions/.test(goal.type))) return `${say(goal)} Everything it takes is in hand: ${atlasCash(kernelExtraPrice(s, 0))} for one more action brings it a day closer.`;
  if (move.t === 'travel' && (goal.region === move.to || /^regions/.test(goal.type))) return `${say(goal)} ${atlasCash(atlasTake(s, move.to))} takes ${name(move.to)}, and ${fare(move.to)}.`;
  return `${say(goal)} ${plain}`;
}

// ---- The summary, the map, a region ----------------------------------------------------------------------------------

export function atlasAimSummary(scene: AtlasScene, plain: AtlasSummary): AtlasSummary {
  const { s, that } = scene, aim = scene.aim!, result = s.over ? { label: 'Result', text: s.over.winner === 0 ? 'Won' : 'Lost', share: null } : null;
  if (aim.tour) {
    const { stamps, all } = aim.tour, total = mindBits(all), left = total - mindBits(stamps[0]);
    return { ...plain, scores: plain.scores.map((score, seat) => ({ ...score, name: `${seat === 0 ? 'You' : scene.rival}, ${atlasCash(Math.floor(s.sides[seat].cash))}`, text: atlasMany(mindBits(stamps[seat]), 'stamp') })), outlook: result ?? { label: that ? 'To go then' : 'Still to go', text: left > 0 ? atlasMany(left, 'stamp') : 'the final', share: (total - left) / total } };
  }
  const needed = aim.goals.filter(goal => !goal.extra), met = needed.filter(goal => goal.done).length;
  return { ...plain, outlook: result ?? { label: that ? 'Goals then' : 'Goals', text: `${met} of ${needed.length}`, share: needed.length === 0 ? null : needed.reduce((sum, goal) => sum + Math.max(0, Math.min(1, goal.needs > 0 ? goal.has / goal.needs : 1)), 0) / needed.length } };
}

/** What the map shows of a tour in place of regions held: whose stamps are in, and on the rival's own layer what it still needs. */
export function atlasStampsAt(scene: Pick<AtlasScene, 's' | 'rival' | 'aim'>, region: number): { readonly holder: AtlasTone | null; readonly both: boolean; readonly rival: number; readonly star: boolean; readonly spoken: string } | null {
  const tour = scene.aim?.tour;
  if (!tour) return null;
  const mine = ((tour.stamps[0] >> region) & 1) === 1, theirs = ((tour.stamps[1] >> region) & 1) === 1, open = ((tour.all >> region) & 1) === 1;
  return {
    holder: mine ? 'you' : theirs ? 'foe' : null, both: mine && theirs, rival: scene.rival !== '' && open && !theirs ? 1 : 0, star: region === tour.final,
    spoken: [open ? (mine ? 'you have its stamp' : 'you need its stamp') : '', scene.rival !== '' && theirs ? `${scene.rival} has its stamp` : '', region === tour.final ? 'the final is here' : ''].filter(text => text !== '').join(', ')
  };
}

/** What the match wants from this region, in one line, or ''. */
export function atlasAimLine({ s, rival, aim }: Pick<AtlasScene, 's' | 'rival' | 'aim'>, region: number): string {
  if (!aim) return '';
  if (aim.tour) {
    const at = atlasStampsAt({ s, rival, aim }, region)!, left = mindBits(atlasMissing(aim.tour)), theirs = rival === '' ? '' : at.both || at.holder === 'foe' ? `${rival} has it, too.` : `${rival} still needs it.`;
    return [at.holder === 'you' ? `You have this stamp. ${theirs}` : `A win at any site here brings the stamp.${at.holder === 'foe' ? ` ${rival} has it already.` : ''}`, at.star && left > 0 ? `The final is here, too: it opens when all stamps are in.` : ''].filter(text => text.trim() !== '').join(' ').trim();
  }
  const own = aim.goals.find(goal => goal.region === region), count = aim.goals.find(goal => /^regions/.test(goal.type)), holds = kernelHolder(s, region) === 0, price = holds ? '' : ` ${atlasCash(atlasTake(s, region))} takes it.`;
  return own ? `${own.extra ? 'Extra goal' : 'Goal'} “${own.name}”: ${own.text}.${price}` : count ? `“${count.name}”: ${count.text}.${holds ? ' This is one of them.' : price}` : '';
}
/** Regions held count for the goals of this match, or, with a region, this one does. */
export const atlasWantsLand = (aim: AtlasAim | null | undefined, region = -1): boolean => !!aim && !aim.tour && aim.goals.some(goal => /^regions/.test(goal.type) || (goal.region >= 0 && (region < 0 || goal.region === region)));

// ---- The plan --------------------------------------------------------------------------------------------------------

/** The way through the stamps that are missing, played on average: a stamp counts as won as soon as it is more likely than not. `won` = the day of the final, null when the days are not enough. */
export function atlasTourWay(scene: Pick<AtlasScene, 's' | 'stake' | 'aim'>, first: readonly (KernelMove | 'night')[] = []): { readonly steps: readonly AtlasStep[]; readonly last: number | null; readonly won: number | null; readonly fares: number; readonly time: number; /** Where its trips lead, beginning where the player stands. */ readonly way: readonly number[] } {
  const way = [scene.s.sides[0].region], { s } = scene, tour = scene.aim!.tour!, c = kernelCopy(s), spread: KernelSpread = { v: [0, 0], strict: true }, side = c.sides[0], own = [...first], each = c.rules.limited ? c.rules.actions[0] : 3, tried = new Map<number, number>(), steps: Array<{ key: string; when: string; title: string; detail: string }> = [], open = new Map<number, number>();
  let missing = atlasMissing(tour), left = 1, last: number | null = missing === 0 ? s.day : null, won: number | null = null, fares = 0, finals = 0, late = 0; // `late`: actions the odds take beyond the tries that are counted
  if (s.turn !== 0) { kernelExpectNight(c); c.turn = 0; }
  for (let n = 0; n < 160 && won === null; n++) {
    const named = own.shift(), move = named === undefined ? mindStamps(c, 0, { missing, final: tour.final }, { ...MIND_STEADY, cap: atlasStakes(c, scene.stake).bet }) : named === 'night' ? null : named;
    if (named !== undefined && move !== null && move !== 'final' && kernelRefusal(c, 0, move) !== null) continue;
    if (move === null) { if (c.day >= c.rules.totalDays - 1) break; kernelExpectNight(c); continue; }
    if (move === 'final') {
      const chance = mindFinalChance(c, 0), known = steps.find(step => step.key === 'final');
      if (known) { if (!known.detail.includes('retry')) known.detail += ', retry if it fails'; } else steps.push({ key: 'final', when: '', title: 'The final in Canberra', detail: atlasPercent(chance) });
      side.used += 1; side.tired = Math.min(Math.max(side.tired, V101_FATIGUE_MAX), side.tired + V101_FATIGUE_PER_CHALLENGE);
      left *= 1 - chance; finals++;
      if (left < 0.5) { won = c.day; late += 1 / Math.max(0.05, chance) - finals; }
      continue;
    }
    if (move.t === 'travel') { fares += kernelFare(c, 0, move.to); way.push(move.to); }
    if (move.t === 'challenge') {
      const { region, name } = c.rules.tables.sites[move.site], chance = atlasOdds(c, move)[0];
      if ((missing >> region) & 1) {
        const rest = (open.get(region) ?? 1) * (1 - chance), key = `stamp ${region}`, known = steps.find(step => step.key === key);
        if (known) { if (!known.detail.includes('retry')) known.detail += ', retry if it fails'; } else steps.push({ key, when: '', title: `${atlasRegionName(s, region)}: ${name}`, detail: atlasPercent(chance) });
        open.set(region, rest); tried.set(region, (tried.get(region) ?? 0) + 1);
        if (rest < 0.5) { late += 1 / Math.max(0.05, chance) - tried.get(region)!; missing &= ~(1 << region); steps.find(step => step.key === key)!.when = `Day ${c.day}`; if (missing === 0) last = c.day; }
      }
    }
    kernelExpect(c, 0, move, spread);
  }
  for (const step of steps) if (step.when === '') step.when = step.key === 'final' && won !== null ? `Day ${won}` : 'Later';
  return { steps, last, won, fares, way, time: won === null ? Infinity : (c.day - s.day) * each + side.used + late };
}
/** From how many actions on somebody's own way counts as slower or quicker. */
const ATLAS_LATER = 0.75;
/** What moves of somebody's own do to the way: `gain` in actions, below 0 = it takes longer, and the same as a sentence. */
export function atlasTourChange(scene: Pick<AtlasScene, 's' | 'stake' | 'aim'>, moves: readonly (KernelMove | 'night')[]): { readonly gain: number; readonly won: number | null; readonly text: string } {
  const was = atlasTourWay(scene), is = atlasTourWay(scene, moves);
  if (is.won === null) return was.won === null ? { gain: 0, won: null, text: 'It changes little: with average luck the days are not enough for the final either way.' } : { gain: -99, won: null, text: 'I would not: then the days would not be enough for the final.' };
  if (was.won === null) return { gain: 99, won: is.won, text: `That helps: the final comes into reach, on day ${is.won} with average luck.` };
  const raw = was.time - is.time, gain = Math.abs(raw) < ATLAS_LATER ? 0 : raw, same = is.won === was.won, by = atlasMany(Math.max(1, Math.round(Math.abs(gain))), 'action');
  return { gain, won: is.won, text: `${gain < 0 ? 'I would not' : gain > 0 ? 'That helps' : 'It changes little'}: with average luck the final would ${same ? `still be won on day ${is.won}` : `be won on day ${is.won} instead of day ${was.won}`}${same && gain !== 0 ? `, but about ${by} ${gain < 0 ? 'later' : 'sooner'}` : ''}.` };
}

/** The stamps of a side with their days: "Queensland (day 1), Victoria (day 3)". */
function atlasStampList(scene: Pick<AtlasScene, 's' | 'past' | 'aim'>, seat: KernelSeat): string {
  const days = atlasStampDays(scene.past, seat), set = scene.aim!.tour!.stamps[seat];
  return atlasList(atlasRegionsOf(scene.s, set).sort((a, b) => (days.get(a) ?? 0) - (days.get(b) ?? 0)).map(r => `${atlasRegionName(scene.s, r)}${days.has(r) ? ` (day ${days.get(r)})` : ''}`));
}
/** How long the rival needs for its last stamp at the pace it has kept so far, in days from now, or null while nothing can be said. */
function atlasRivalPace({ s, aim }: Pick<AtlasScene, 's' | 'aim'>): number | null {
  const tour = aim!.tour!, has = mindBits(tour.stamps[1]), left = mindBits(atlasMissing(tour, 1)), days = s.day - (s.turn === 1 || s.over ? 0 : 1);
  return has < 2 || days < 2 || left === 0 ? null : Math.ceil(left * days / has);
}
const atlasRivalStands = (scene: Pick<AtlasScene, 's' | 'aim' | 'rival'>): string => {
  const { s, aim, rival } = scene, left = mindBits(atlasMissing(aim!.tour!, 1)), pace = atlasRivalPace(scene);
  return left === 0 ? `${rival} has every stamp and can try the final.` : `${rival} still needs ${atlasMany(left, 'stamp')}${pace === null ? '' : `: at its pace so far that takes about ${atlasMany(pace, 'more day')}${s.day + pace > s.rules.totalDays - 1 ? ', longer than this match' : ''}`}.`;
};

/** The goals as lines, those that are met first. A goal that is reached elsewhere says where, with the button that leads there. */
export function atlasGoalRows(scene: Pick<AtlasScene, 's' | 'rival' | 'aim'>): readonly AtlasRow[] {
  const aim = scene.aim!, still = scene.s.over !== null || aim.over !== null;
  return aim.goals.map((goal): AtlasRow => {
    const away = goal.done || still ? null : atlasElsewhere(goal, scene.rival);
    return { key: goal.key, label: `${goal.extra ? 'Extra: ' : ''}${goal.name}`, text: `${goal.done ? `Done: ${goal.text}` : goal.text.replace(/^./, letter => letter.toUpperCase())}.${aim.tour ? '' : ` ${goal.about.replace(/\.?$/, '.')}`}${away ? ` ${away.text}` : ''}`, ...(away?.menu ? { move: { key: `menu:${away.menu}`, title: 'Open', spoken: `Open the window for ${goal.name}` } } : {}) };
  });
}

/** What a scenario is about, above its plan. */
export function atlasGoalBlocks(scene: Pick<AtlasScene, 's' | 'rival' | 'aim'>): NonNullable<AtlasPlan['goals']> {
  const aim = scene.aim!;
  return { title: aim.title, blocks: [...(aim.about === '' ? [] : [{ kind: 'text' as const, text: aim.about }]), { kind: 'facts', rows: atlasGoalRows(scene) }] };
}

/** The plan of a tour: the way to the final, both sides' stamps, and the lead in stamps by day. */
export function atlasTourPlan(scene: AtlasScene): AtlasPlan {
  const { s, past, rival, wait, that } = scene, aim = scene.aim!, tour = aim.tour!, still = s.over !== null || that !== null, played = past.values.length - 1, way = still ? null : atlasTourWay(scene);
  const blocks: AtlasBlock[] = [], stamps: AtlasBlock[] = [{ kind: 'facts', rows: ([[0, 'You'], [1, rival]] as const).filter(([, name]) => name !== '').map(([seat, name]) => { const has = mindBits(tour.stamps[seat]); return { key: `stamps ${seat}`, label: `${name}, ${has} of ${mindBits(tour.all)}`, text: has === 0 ? 'None yet.' : `${atlasStampList(scene, seat)}.` }; }) }];
  if (!still && rival !== '') stamps.push({ kind: 'text', text: atlasRivalStands(scene) });
  const next = way?.steps[0]?.key, others = still || wait !== '' ? [] : atlasRegionsOf(s, atlasMissing(tour) & ~(1 << s.sides[0].region)).filter(r => next !== `stamp ${r}`).map(r => ({ r, fare: kernelFare(s, 0, r), best: Math.max(0, ...atlasOpen(s, r).map(site => kernelChance(s, 0, site))) })).sort((a, b) => a.fare - b.fare || b.best - a.best).slice(0, 3);
  if (others.length > 0) blocks.push({ kind: 'title', text: 'Other stamps to go for' }, { kind: 'facts', rows: others.map(({ r, fare, best }) => ({ ...atlasMoveRow(s, wait, `travel:${r}`, atlasRegionName(s, r), `${fare > 0 ? `${atlasCash(fare)} fare` : 'Free trip'}, the best site at ${atlasPercent(best)}.`, [{ t: 'travel', to: r }], 'Travel') })) });
  const skies = still ? [] : atlasSkyRows(s);
  if (skies.length > 0) blocks.push({ kind: 'title', text: 'Weather and events ahead' }, { kind: 'facts', rows: skies });
  if (!that && played > 0) blocks.push({ kind: 'moves', rows: [{ key: `day:${s.over ? 1 : played}`, title: 'Look back, day by day', style: 'plain' }] });
  const counts = ([0, 1] as const).map(seat => { const days = [...atlasStampDays(past, seat).values()]; return Array.from({ length: Math.max(1, played + 1) }, (_, day) => days.filter(d => d <= day).length); });
  const lead = counts[0].map((n, day) => n - (rival === '' ? 0 : counts[1][day])), sum = lead[lead.length - 1];
  return {
    goals: { title: aim.title, blocks: stamps }, title: that ? `Until day ${that.day}` : still ? 'How it went' : 'The way to the final', ...(way && way.way.length > 1 ? { route: way.way.map(r => atlasRegionId(s, r)) } : {}), steps: way?.steps ?? [], empty: that ? 'Go from day to day with the buttons below.' : aim.over ? aim.over.text : 'End the day to go on.',
    ...(way ? { about: way.won === null ? `With average luck the days are not enough for the final: the most stamps win then.` : `With average luck the ${way.last === null || way.last === s.day && atlasMissing(tour) === 0 ? '' : `last stamp comes on day ${way.last} and the `}final is won on day ${way.won}.${way.fares > 0 ? ` The fares come to about ${atlasCash(Math.round(way.fares / 50) * 50)}.` : ''} The way is worked out again after every move.` } : {}),
    blocks, chartTitle: rival === '' ? 'Your stamps, day by day' : 'Your lead in stamps, day by day',
    chart: played < 2 ? null : {
      days: s.rules.totalDays - 1, past: lead, ahead: [], unit: 'count', ...(rival === '' ? { zero: '0' } : {}), label: `${rival === '' ? 'Your stamps' : `Your lead in stamps over ${rival}`} by day. Now ${sum}.`,
      notes: lead.map((_, day) => `${day === 0 ? 'At the start' : `End of day ${day}`}: you ${atlasMany(counts[0][day], 'stamp')}${rival === '' ? '' : `, ${rival} ${counts[1][day]}`}.`)
    }
  };
}

/** The first of the days ahead on which this much is likely to be there, or null. */
export function atlasLikelyDay({ s, ahead }: Pick<AtlasScene, 's' | 'ahead'>, needs: number): number | null { const at = ahead.sides.findIndex(([mine]) => mine >= needs); return at < 0 ? null : s.day + at; }
/** "“War Chest” is likely to be reached on day 9." for the goals that are counted in money. */
export function atlasMoneyDays(scene: Pick<AtlasScene, 's' | 'ahead' | 'aim'>): string {
  return scene.aim!.goals.filter(goal => !goal.done && !goal.extra && /^(money|netWorth)/.test(goal.type)).map(goal => { const day = atlasLikelyDay(scene, goal.needs); return day === null ? `“${goal.name}” is not likely to be reached at this pace.` : `“${goal.name}” is likely to be reached on day ${day}.`; }).join(' ');
}

// ---- The adviser's questions -----------------------------------------------------------------------------------------

export function atlasAimQuestions({ s, rival, aim }: AtlasScene): readonly { readonly key: string; readonly label: string }[] {
  const over = s.over !== null;
  if (aim!.tour) {
    const [mine, theirs] = aim!.tour.stamps.map(mindBits), stands = rival === '' ? 'How far am I?' : mine === theirs ? 'How does the race stand?' : `Why am I ${mine > theirs ? 'ahead' : 'behind'}?`;
    return [{ key: 'why', label: over ? `Why did you ${s.over!.winner === 0 ? 'win' : 'lose'}?` : stands }, ...(rival === '' ? [] : [{ key: 'foe', label: over ? `What did ${rival} have?` : `What does ${rival} still need?` }]), ...(over ? [] : [{ key: 'best', label: 'What is the best way round?' }])];
  }
  return [{ key: 'why', label: over ? `Why did you ${s.over!.winner === 0 ? 'win' : 'lose'}?` : 'How do I win this?' }];
}

/** The answers of a tour and of a scenario's first question. Null = the usual answer fits here, too. */
export function atlasAimAnswer(scene: AtlasScene, key: string): AtlasAnswer | null {
  const { s, past, rival, that } = scene, aim = scene.aim!, over = s.over !== null, gone = over || that !== null;
  if (aim.tour) {
    const { tour } = aim, [mine, theirs] = tour.stamps.map(mindBits), total = mindBits(tour.all), missing = atlasMissing(tour);
    const tries = (seat: KernelSeat): string => { const all = past.moves.filter(({ out }) => out.seat === seat && out.move.t === 'challenge'), won = all.filter(({ out }) => out.won).length; return `${won} of ${atlasMany(all.length, 'attempt')} worked`; };
    const row = (seat: KernelSeat, name: string): AtlasRow => ({ key: `stamps ${seat}`, label: `${name}, ${mindBits(tour.stamps[seat])} of ${total}`, text: `${tour.stamps[seat] === 0 ? 'No stamp yet' : atlasStampList(scene, seat)}. ${tries(seat)}.` });
    if (key === 'why') return {
      title: aim.over && !that ? aim.over.text : rival === '' ? `You ${gone ? 'had' : 'have'} ${atlasMany(mine, 'stamp')} of ${total}.` : mine === theirs ? `You ${gone ? 'were' : 'are'} level: ${atlasMany(mine, 'stamp')} each.` : `You ${gone ? 'had' : 'have'} ${atlasMany(mine, 'stamp')}, ${rival} ${theirs}.`,
      blocks: [{ kind: 'facts', rows: [row(0, 'You'), ...(rival === '' ? [] : [row(1, rival)])] }, ...(gone ? [] : [{ kind: 'text' as const, text: `The race is won in the final, which opens with the ${atlasNth(total)} stamp. Money only pays for the way.${rival === '' ? '' : ` ${atlasRivalStands(scene)}`}` }])]
    };
    if (key === 'foe') return { title: gone ? `${rival} had ${atlasMany(theirs, 'stamp')} of ${total}.` : atlasMissing(tour, 1) === 0 ? 'Only the final.' : `${atlasMany(mindBits(atlasMissing(tour, 1)), 'stamp')}, then the final.`, blocks: [{ kind: 'text', text: `${atlasMissing(tour, 1) === 0 ? 'Every stamp is in.' : `Still missing: ${atlasList(atlasRegionsOf(s, atlasMissing(tour, 1)).map(r => atlasRegionName(s, r)))}.`}${gone ? '' : ` ${rival} is in ${atlasRegionName(s, s.sides[1].region)} now, with ${atlasCash(Math.floor(s.sides[1].cash))}. ${atlasRivalStands(scene)}`}` }] };
    if (key === 'best') {
      if (missing === 0) return { title: 'To Canberra: only the final is left.', blocks: [{ kind: 'text', text: `${atlasPercent(mindFinalChance(s, 0))} chance at every try. A loss costs ${atlasCash(MINIMUM_WAGER)} and an action, a win ends the race.` }] };
      const way = mindStampWay(s, 0, { missing, final: tour.final }), here = (missing >> s.sides[0].region) & 1 ? [s.sides[0].region] : [], stops = [...here, ...way.stops], plan = atlasTourWay(scene);
      return { title: `${here.length > 0 ? 'First the stamp here, then ' : ''}${here.length > 0 ? atlasRegionName(s, way.stops[0] ?? tour.final) : `Next ${atlasRegionName(s, stops[0])}`}.`, blocks: [
        { kind: 'log', rows: stops.map(r => { const best = Math.max(0, ...atlasOpen(s, r).map(site => kernelChance(s, 0, site))), stamp = (missing >> r) & 1; return `${atlasRegionName(s, r)}: ${[stamp ? `the best site at ${atlasPercent(best)}` : '', r === tour.final ? 'the final' : ''].filter(text => text !== '').join(', then ')}`; }) },
        { kind: 'text', text: `This is the cheapest way through every region that is missing, about ${atlasCash(Math.round(way.fares / 50) * 50)} in fares at today’s prices, with Canberra last because the final is there.${plan.won === null ? '' : ` With average luck it is over on day ${plan.won}.`}` }
      ] };
    }
    return null;
  }
  if (key !== 'why') return null;
  const needed = aim.goals.filter(goal => !goal.extra), met = needed.filter(goal => goal.done).length;
  return {
    title: aim.over && !that ? aim.over.text : met === needed.length ? 'Every goal is met.' : `${met === 0 ? 'None' : met} of ${atlasMany(needed.length, 'goal')} ${gone ? (met === 1 ? 'was' : 'were') : met === 1 ? 'is' : 'are'} met.`,
    blocks: [{ kind: 'facts', rows: atlasGoalRows(scene) }, ...(gone ? [] : [{ kind: 'text' as const, text: `${needed.length > 1 ? 'All of them have to be met on the same evening' : 'It has to be met when a day ends'}, before the ${s.rules.totalDays - 1} days are over. ${atlasMoneyDays(scene)}`.trim() }])]
  };
}
