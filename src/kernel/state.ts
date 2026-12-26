// <imports> written by `npm run imports`: do not edit this block
import { CHARACTERS, OVERRIDE_BASE_COST, OVERRIDE_DAILY_CAP } from '../game/data/regions-challenges-goods';
import {
  allowsAdaptiveHandicap, getActionPointCost, getEquipmentEffects, getSabotageChallengePenalty, getSabotageSellMultiplier, isEquipmentJammed,
  isTravelBlocked,
} from '../game/data/types';
import { computeActorChallengeScore } from '../game/core/helpers';
import { sanitizeWinMetricTieBreakers } from '../game/rules/actions-and-reducer';
import { calculateActorOutstandingDebt, calculateNetWorth } from '../game/rules/economy-and-teams';
import { calculateRegionalTariffRate, getActorRegionalStanding, getRegionalStandingMultipliers, sanitizeRegionDeposits } from '../game/assistants/command-center';
import { worldMarketPressure, type WorldReactionState } from '../game/world/world-reactions';
import { getActorRegionalReputation } from '../game/rules/challenge-decisions';
import { type V99AdviceActorView, v99MarketBuyActionCost } from '../game/advice/trustworthy-advice';
import { mercyRuleSuspension } from '../game/rival/match-flow';
import { isV101Match } from '../game/data/foundations-v101';
import { readPurchasePressure, V101_ODDS_CEILING, v101OddsCeilingFor } from '../game/rules/pay-and-challenge-balance';
import { V113_RULES_VERSION } from '../game/data/foundations-v113';
import { kernelEvent, type KernelEvent, kernelNumber, kernelRecord, kernelTables, type KernelTables } from './tables';
import { KERNEL_DECISIONS } from './decisions';
// </imports>
// The state of a one-player match as the rulebook sees it: two sides, one market, one calendar. Plain data, so a match
// can be copied, compared, replayed and played ahead without the screen.

/** 0 = the human's seat, 1 = the rival's. */
export type KernelSeat = 0 | 1;
export type KernelGoal = 'money' | 'netWorth' | 'regions' | 'challenges';

export interface KernelLoan { readonly id: string; readonly amount: number; readonly accrued: number; readonly principal?: number }

/** The masteries, one bit each (a side's `perks` is their sum). */
export const KERNEL_PERKS: Readonly<Record<string, number>> = {
  'Lucky Streak': 1, 'Globe Trotter': 2, 'Challenge Master': 4, 'Master of Challenges': 4, 'Investment Genius': 8, Negotiator: 16, Mogul: 32,
  'Treasure Hunter': 64, 'Fast Travel': 128, Pathfinder: 256, 'Quick Study': 512, 'Efficiency Expert': 1024, Mastermind: 2048
};
export const PERK_LUCKY = 1, PERK_GLOBE = 2, PERK_FREE_TRY = 4, PERK_GENIUS = 8, PERK_NEGOTIATOR = 16, PERK_MOGUL = 32;
export const PERK_TREASURE = 64, PERK_FAST = 128, PERK_PATHFINDER = 256, PERK_QUICK = 512, PERK_EXPERT = 1024, PERK_MASTERMIND = 2048;

/** What a character is good at, in numbers. */
export interface KernelTalents {
  /** Factor on winnings, on fares, on sale prices and on experience. */
  readonly prize: number;
  readonly fare: number;
  readonly sale: number;
  readonly xp: number;
  /** Added to every chance. */
  readonly chance: number;
  /** A second attempt a day after a loss, with this much better odds (-1 = none). */
  readonly second: number;
  /** An attempt a day at a site up to this difficulty is certain (0 = none). */
  readonly sure: number;
  /** The chance of a second find on a trip. */
  readonly find: number;
  /** The first trip of a day takes no action. */
  readonly stride: boolean;
  /** How often the Efficiency Expert's action is free. */
  readonly expert: number;
  /** Contested matches: factor on the price and on the income of a business, and on the price of backing a region. */
  readonly trade: number;
  readonly yield: number;
  readonly claim: number;
  /** Starting cash, when it differs from the table. */
  readonly cash?: number;
}
export const KERNEL_NO_TALENTS: KernelTalents = { prize: 1, fare: 1, sale: 1, xp: 1, chance: 0, second: -1, sure: 0, find: 0, stride: false, expert: 0.3, trade: 1, yield: 1, claim: 1 };
/** The characters as they were until V11.4. */
export const KERNEL_TALENTS: Readonly<Record<string, KernelTalents>> = {
  Tourist: { ...KERNEL_NO_TALENTS, prize: 1.2, chance: 0.1, second: 0.2 },
  Businessman: { ...KERNEL_NO_TALENTS, prize: 1.1, sale: 1.1 },
  Explorer: { ...KERNEL_NO_TALENTS, fare: 0.75, find: 0.5 },
  Scientist: { ...KERNEL_NO_TALENTS, xp: 1.15, sure: 2 }
};

export interface KernelCharacter {
  readonly name: string;
  readonly talents: KernelTalents;
  /** Uses of the character's own ability per day, and its name. */
  readonly abilityUses: number;
  readonly ability: string;
  readonly craftChance: number;
  readonly craftBack: number;
  readonly craftSale: readonly number[];
  readonly freeTourismCraft: boolean;
  readonly cash: number;
  readonly stats: readonly number[];
  /** [level, bit, name] of each mastery. */
  readonly masteries: readonly (readonly [number, number, string])[];
}

export const KERNEL_CHARACTERS: readonly KernelCharacter[] = CHARACTERS.map(c => {
  const effect = kernelRecord(c.craftingBonus?.effect);
  const s = c.startingStats;
  return {
    name: c.name, talents: KERNEL_TALENTS[c.name] ?? KERNEL_NO_TALENTS,
    abilityUses: c.specialAbility.usesLeft, ability: c.specialAbility.name,
    craftChance: 0.9 + kernelNumber(effect.successBonus), craftBack: kernelNumber(effect.bonusMaterialChance),
    craftSale: [kernelNumber(effect.sellBonus), kernelNumber(effect.qualityBonus)].filter(x => x > 0).map(x => 1 + x),
    freeTourismCraft: kernelRecord(effect.categorySpeedBonus).tourism === 1, cash: c.startingMoney,
    stats: [s.strength, s.charisma, s.luck, s.intelligence],
    masteries: Object.entries(c.masteryTree as unknown as Record<string, { unlockLevel: number }>).map(([name, m]) => [m.unlockLevel, KERNEL_PERKS[name] ?? 0, name] as const)
  };
});
const KERNEL_NOBODY: KernelCharacter = { name: '', talents: KERNEL_NO_TALENTS, abilityUses: 0, ability: '', craftChance: 0.9, craftBack: 0, craftSale: [], freeTourismCraft: false, cash: 1000, stats: [3, 3, 3, 3], masteries: [] };
const kernelEditions = new Map<string, KernelCharacter>();
/** A character of the game. Matches started since the characters were balanced carry their talents with them; older ones have none and keep the old numbers. */
export function kernelCharacter(name: unknown, talents?: Partial<KernelTalents> | null): KernelCharacter {
  const who = KERNEL_CHARACTERS.find(c => c.name === name) ?? KERNEL_NOBODY;
  if (!talents) return who;
  const key = `${who.name} ${JSON.stringify(talents)}`;
  const known = kernelEditions.get(key) ?? { ...who, talents: { ...who.talents, ...talents }, ...(typeof talents.cash === 'number' ? { cash: talents.cash } : {}) };
  kernelEditions.set(key, known);
  return known;
}

/** The strengths behind a character of the live game: the match's own (`talents`, since V11.5), else the ones its name has always stood for. For the older pages and helpers; the rulebook reads the match's terms. */
export function kernelTalentsOf(character: unknown): KernelTalents {
  const c = kernelRecord(character);
  return (c.talents as KernelTalents | undefined) ?? kernelCharacter(c.name).talents;
}

/** What the optional systems add to a side's numbers. An ordinary match leaves every value neutral. */
export interface KernelMods {
  /** Factor on fares and on loan interest (the match shape's underdog boost). */
  readonly fare: number;
  readonly interest: number;
  /** Equipment: share off fares, added experience, added chance by kind of challenge. */
  readonly gearFare: number;
  readonly gearXp: number;
  readonly gearChance: Readonly<Record<string, number>> | null;
  /** Sabotage: lower chance, lower sale prices, no trips. */
  readonly jitters: number;
  readonly rumours: number;
  readonly grounded: boolean;
  /** Regional standing by region: factor on fares, and the tariff on purchases. */
  readonly standingFare: readonly number[] | null;
  readonly tariff: readonly number[] | null;
  /** Reputation by region (challenge approaches). */
  readonly reputation: readonly number[] | null;
  /** The same after the next night, when sabotage changes it then (V12.0). */
  readonly later?: KernelMods;
}
export const KERNEL_NO_MODS: KernelMods = { fare: 1, interest: 1, gearFare: 0, gearXp: 0, gearChance: null, jitters: 0, rumours: 1, grounded: false, standingFare: null, tariff: null, reputation: null };

/** Wins in a row when nobody knows the dice: the chance of each number from 0 to 10, and the average bonuses it brings. */
export interface KernelRun { readonly chance: readonly number[]; readonly pay: number; readonly lucky: number; readonly xp: number }

/** What makes the map worth fighting over. A match without it plays by the classic rules: each side has sites of its own, and holding a region brings nothing. Lists give one value per chapter. */
export interface KernelContest {
  readonly name: string;
  /** A site that one side wins is closed to both until the chapter turns. */
  readonly shared: boolean;
  /** A win in a region adds one influence, a backing `push`; a lead of this many holds the region. 0 = the money staked there decides. */
  readonly lead: number;
  /** The share of all influence that stays when a chapter turns (rounded down). */
  readonly keep: number;
  /** What a region pays its holder each night, what a backing costs, and the largest stake on a challenge. */
  readonly income: readonly number[];
  readonly backing: readonly number[];
  readonly cap: readonly number[];
  /** One region per chapter pays its holder this many times as much. */
  readonly star: number;
  /** Added to the chance where you hold the region, taken off where the other side does. */
  readonly ground: number;
  /** Influence one backing adds. */
  readonly push: number;
  /** A side may back the same region only once a day, so that influence is fought for on the map and not in one long auction. */
  readonly once: boolean;
  /** What one more action costs (null = the match setting). */
  readonly extra: readonly number[] | null;
  /** Every region has one business, for whoever buys it first; its owner may expand it up to this many steps (0 = no businesses). Price and pay of a step, as shares of the investment table. */
  readonly owners: number;
  readonly ownerPrice: number;
  readonly ownerPay: number;
  /** Taking a region by stake costs at least this many times the holder's stake. */
  readonly retake: number;
  /** What the chapter's decision is about, in dollars (decisions.ts); [0] = nothing is asked. */
  readonly decide: readonly number[];
}

/** The decision of this chapter: which kind, its region, the second one (-1 = none), the day it is asked, and the kinds this match has had before. */
export interface KernelAsked { readonly kind: string; readonly region: number; readonly other: number; readonly day: number; readonly seen: readonly string[] }

/** What the next days bring: the weather, and the event that will begin (null = none). */
export interface KernelSky { readonly weather: number; readonly event: KernelEvent | null }

/** What a match was started with and keeps until it ends (`gameState.matchTerms`, since V11.5): a later version may change these numbers for new matches only. */
export interface KernelTerms {
  /** Both sides' characters as this match plays them. Without it a character plays as it did until V11.4. */
  readonly talents?: { readonly player?: Partial<KernelTalents>; readonly ai?: Partial<KernelTalents> };
  /** Days of weather and events that both sides can see coming. */
  readonly forecast?: number;
  readonly contest?: KernelContest;
}
/** What lies on the map beside the older fields (`gameState.matchBoard`): the days in sight and, in a contested match, the star region, the businesses and both sides' influence. */
export interface KernelBoard {
  readonly skies: readonly { readonly weather: string; readonly event: Readonly<Record<string, unknown>> | null }[];
  readonly star?: string;
  readonly regions?: Readonly<Record<string, KernelPlot>>;
  /** The decision of the chapter, and today's answers (the number of an option). */
  readonly asked?: { readonly kind: string; readonly region: string; readonly other?: string; readonly day: number; readonly seen: readonly string[]; readonly player?: number; readonly ai?: number };
}
/** One region of a contested match: who owns its business and how far it is built, and the influence of both sides there. Zeros are left out. */
export interface KernelPlot { readonly owner?: 'player' | 'ai'; readonly steps?: number; readonly player?: number; readonly ai?: number; /** Who has backed it today. */ readonly backed?: 'player' | 'ai' | 'both' }

export interface KernelSide {
  readonly who: KernelCharacter;
  cash: number;
  region: number;
  level: number;
  xp: number;
  /** Strength, charisma, luck, intelligence, without the Mastermind bonus. */
  stats: number[];
  perks: number;
  /** Actions used this turn, extra actions granted this turn, and how many times extra actions were bought today. */
  used: number;
  granted: number;
  bought: number;
  tired: number;
  streak: number;
  /** Only in a projection (expect.ts): how likely each number of wins in a row is, and what that is worth. */
  run: KernelRun | null;
  goods: number[];
  /** Everything carried, including things the rulebook has no number for. */
  held: number;
  /** Per site: how often it was won in this match, and whether it was won this season. */
  wins: number[];
  closed: number[];
  points: number;
  visited: number;
  abilityLeft: number;
  freeTryUsed: boolean;
  /** Trips made today. */
  trips: number;
  /** Contested matches: the regions this side has backed today, one bit each (left out while there is none). */
  backed?: number;
  /** The option this side chose in today's decision (left out while it has not answered). */
  answer?: number;
  /** The Tourist's second chance at the challenge that just failed. */
  retry: { readonly site: number; readonly stake: number } | null;
  loans: readonly KernelLoan[];
  /** Worth of investments and equipment minus advanced loans: the rulebook only adds it to the net worth. */
  otherWorth: number;
  otherDebt: number;
  /** Nights in a row below $50, and nights in a row five times ahead. */
  brokeNights: number;
  aheadNights: number;
  /** Nights until the rival may borrow from its emergency fund again. */
  fundWait: number;
  mods: KernelMods;
  /** Contested matches: influence per region. */
  influence: number[];
  /** The regions whose business this side owns under the older rule, one bit each (left out while there is none). */
  assets?: number;
}

export interface KernelCosts { readonly challenge: number; readonly travel: number; readonly sell: number; readonly buy: number; readonly work: number; readonly craft: number; readonly stake: number }

/** What does not change during a match. */
export interface KernelRules {
  readonly version: number;
  readonly tables: KernelTables;
  /** The match ends when this day would begin (30 = 29 days are played). */
  readonly totalDays: number;
  readonly goal: KernelGoal;
  readonly ties: readonly KernelGoal[];
  /** A rival who can win or go broke sits in the second seat. */
  readonly duel: boolean;
  readonly mercy: boolean;
  readonly limited: boolean;
  readonly actions: readonly [number, number];
  readonly costs: readonly [KernelCosts, KernelCosts];
  readonly extraAllowed: boolean;
  readonly extraPrice: number;
  readonly extraMax: number;
  /** The largest stake on one challenge; null = it grows with the level and the difficulty. */
  readonly stakeCap: number | null;
  /** Negotiation mode: regions change hands by agreement, so nobody stakes on them or cashes them out. Only written when it is on. */
  readonly talks?: true;
  /** The older rule of businesses: each side may own one in every region, from anywhere, for good. How many actions buying one takes, per side. Only written when it is on; contested matches have businesses of their own. */
  readonly assets?: readonly [number, number];
  /** Nobody borrows: only in the view of a player whose orders forbid it (mandate.ts), never in a match itself. */
  readonly noLoans?: true;
  readonly ceiling: number;
  readonly payCurve: boolean;
  readonly handicap: boolean;
  readonly cashOut: boolean;
  readonly contest: KernelContest | null;
  /** Days of weather and events that both sides can see coming. */
  readonly forecast: number;
}

export interface KernelEnding { readonly reason: 'days' | 'broke' | 'mercy'; readonly winner: KernelSeat; readonly decidedBy: KernelGoal | null }

export interface KernelState {
  readonly rules: KernelRules;
  day: number;
  season: number;
  weather: number;
  trend: string;
  /** Today's price of the 21 market goods. */
  prices: number[];
  /** Units sold into and bought from the market that it has not forgotten yet. */
  sold: number[];
  bought: number[];
  /** What the world's reactions add to tonight's price of a good, as a share of its usual price (a big sale presses it down for a few days). */
  push: number[];
  events: readonly KernelEvent[];
  /** stakes[seat × regions + region]. */
  stakes: number[];
  /** The part of the match we are in: sites reopen when it turns. Seven days each; a short rest belongs to the last one. */
  chapter: number;
  /** Contested matches: the region that pays most in this chapter (-1 = none), and who owns each region's business (-1 = nobody). */
  star: number;
  owners: number[];
  /** How far each business is built up. */
  levels: number[];
  /** Tomorrow first. */
  skies: readonly KernelSky[];
  /** Contested matches: the decision of this chapter (left out while there is none). */
  asked?: KernelAsked;
  sides: [KernelSide, KernelSide];
  turn: KernelSeat;
  over: KernelEnding | null;
}

const kernelCopySide = (a: KernelSide): KernelSide => ({
  who: a.who, cash: a.cash, region: a.region, level: a.level, xp: a.xp, stats: a.stats, perks: a.perks, used: a.used, granted: a.granted, bought: a.bought,
  tired: a.tired, streak: a.streak, run: a.run, goods: a.goods.slice(), held: a.held, wins: a.wins.slice(), closed: a.closed.slice(), points: a.points, visited: a.visited,
  abilityLeft: a.abilityLeft, freeTryUsed: a.freeTryUsed, trips: a.trips, retry: a.retry, loans: a.loans, otherWorth: a.otherWorth, otherDebt: a.otherDebt,
  brokeNights: a.brokeNights, aheadNights: a.aheadNights, fundWait: a.fundWait, mods: a.mods, influence: a.influence.length === 0 ? a.influence : a.influence.slice(), backed: a.backed, answer: a.answer, assets: a.assets
});

/** An independent copy: playing the copy ahead never touches the original. */
export function kernelCopy(s: KernelState): KernelState {
  return {
    rules: s.rules, day: s.day, season: s.season, weather: s.weather, trend: s.trend, prices: s.prices.slice(), sold: s.sold.slice(), bought: s.bought.slice(), push: s.push.slice(),
    events: s.events, stakes: s.stakes.slice(), chapter: s.chapter, star: s.star, owners: s.owners.length === 0 ? s.owners : s.owners.slice(), levels: s.levels.length === 0 ? s.levels : s.levels.slice(), skies: s.skies, asked: s.asked, sides: [kernelCopySide(s.sides[0]), kernelCopySide(s.sides[1])], turn: s.turn, over: s.over
  };
}

const kernelZeros = (n: number): number[] => { const out = new Array<number>(n); for (let i = 0; i < n; i++) out[i] = 0; return out; };

/** The chapter a day belongs to: the seasons of the calendar, or, in a contested match, blocks of seven days whose last one runs to the end of the match. */
export function kernelChapterOn(rules: Pick<KernelRules, 'contest' | 'totalDays'>, day: number): number {
  const block = Math.floor((day - 1) / 7);
  return rules.contest ? Math.min(Math.max(1, Math.round((rules.totalDays - 1) / 7)) - 1, block) : block;
}
/** How many nights a chapter still has, tonight included. */
export function kernelNightsLeft(rules: Pick<KernelRules, 'contest' | 'totalDays'>, day: number): number {
  let n = 1;
  while (day + n < rules.totalDays && kernelChapterOn(rules, day + n) === kernelChapterOn(rules, day)) n++;
  return n;
}
/** A contested rule's value in a chapter. The lists are written for four chapters; a longer or shorter match stretches them. */
export function kernelRise(rules: Pick<KernelRules, 'contest' | 'totalDays'>, list: readonly number[], chapter: number): number {
  const last = Math.max(1, Math.round((rules.totalDays - 1) / 7)) - 1;
  return list[last <= 0 ? list.length - 1 : Math.min(list.length - 1, Math.round((Math.min(chapter, last) * (list.length - 1)) / last))];
}

/** A side as it starts a match. */
export function kernelNewSide(tables: KernelTables, character: string, region: string, talents?: Partial<KernelTalents> | null): KernelSide {
  const who = kernelCharacter(character, talents);
  const at = tables.regionOf[region] ?? 0;
  return {
    who, cash: who.cash, region: at, level: 1, xp: 0, stats: [...who.stats], perks: 0, used: 0, granted: 0, bought: 0, tired: 0, streak: 0, run: null,
    goods: kernelZeros(tables.goods.length), held: 0, wins: kernelZeros(tables.sites.length), closed: kernelZeros(tables.sites.length), points: 0, visited: 1 << at,
    abilityLeft: who.abilityUses, freeTryUsed: false, trips: 0, retry: null, loans: [], otherWorth: 0, otherDebt: 0, brokeNights: 0, aheadNights: 0, fundWait: 0, mods: KERNEL_NO_MODS, influence: kernelZeros(tables.regions.length), backed: undefined, answer: undefined
  };
}

export const KERNEL_COSTS: KernelCosts = { challenge: 1, travel: 1, sell: 0, buy: 1, work: 1, craft: 1, stake: 1 };

/** The rules of an ordinary match; `change` overrides single entries. */
export function kernelRules(change: Partial<KernelRules> = {}): KernelRules {
  const ties = [...new Set<KernelGoal>([change.goal ?? 'money', 'money', 'netWorth', 'regions', 'challenges'])]; // the goal itself comes first
  return {
    version: V113_RULES_VERSION, tables: kernelTables(false), totalDays: 30, goal: 'money', ties, duel: true, mercy: true,
    limited: true, actions: [3, 3], costs: [KERNEL_COSTS, KERNEL_COSTS], extraAllowed: true, extraPrice: OVERRIDE_BASE_COST, extraMax: OVERRIDE_DAILY_CAP, stakeCap: 500,
    ceiling: V101_ODDS_CEILING, payCurve: true, handicap: false, cashOut: false, contest: null, forecast: 0, ...change
  };
}

/** A fresh match between two characters (tests, tuning and the benchmark; the live match is read with kernelRead). */
export function kernelNewMatch(player: string, rival: string, rules: KernelRules = kernelRules(), start: readonly [string, string] = ['QLD', 'NSW'], talents: Readonly<Record<string, Partial<KernelTalents>>> = {}): KernelState {
  const t = rules.tables;
  const side = (name: string, region: string): KernelSide => { const fresh = kernelNewSide(t, name, region, talents[name]); return rules.contest ? fresh : { ...fresh, influence: [] }; };
  return {
    rules, day: 1, season: 0, weather: 0, trend: 'stable', prices: t.basePrice.slice(0, t.priced), sold: kernelZeros(t.goods.length), bought: kernelZeros(t.goods.length), push: kernelZeros(t.priced),
    events: [], stakes: kernelZeros(2 * t.regions.length), chapter: 0, star: -1, owners: rules.contest ? t.regions.map(() => -1) : [], levels: rules.contest ? kernelZeros(t.regions.length) : [], skies: [], asked: undefined, sides: [side(player, start[0]), side(rival, start[1])], turn: 0, over: null
  };
}

export const kernelList = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/** The values of a live match the rulebook reads. */
export interface KernelSource {
  readonly gameState: unknown;
  readonly player: unknown;
  readonly ai: unknown;
  readonly settings: unknown;
  /** The Tourist's failed attempt that may be retried. */
  readonly retry?: { readonly name: string; readonly stake: number } | null;
  readonly boosts?: readonly [{ readonly fare: number; readonly interest: number }, { readonly fare: number; readonly interest: number }];
  /** The final of a Grand Tour was lost a moment ago and may be tried once more. It is no site of the rulebook. */
  readonly again?: boolean;
}

/** What the optional systems do to this side now and on the days that sabotage still lasts. */
export function kernelReadMods(actor: Record<string, unknown>, seat: KernelSeat, live: Record<string, unknown>, settings: Record<string, unknown>, tables: KernelTables, boost?: { readonly fare: number; readonly interest: number }): KernelMods {
  const sabotage = Boolean(settings.sabotageEnabled), active = sabotage ? (kernelList(actor.debuffs) as Array<{ type: string; remainingDays: number }>).filter(one => kernelNumber(one?.remainingDays) > 0) : [];
  const equipped = settings.equipmentShopEnabled ? getEquipmentEffects(kernelList(actor.equipment) as string[]) : null;
  const standing = settings.regionalStandingEnabled ? tables.regions.map(code => getRegionalStandingMultipliers(getActorRegionalStanding(live, String(actor.id ?? 'player'), code))) : null;
  const approaches = settings.challengeApproachesEnabled === true;
  if (!equipped && !standing && !approaches && !sabotage && (!boost || (boost.fare === 1 && boost.interest === 1))) return KERNEL_NO_MODS;
  const under = (debuffs: typeof active): KernelMods => { const gear = isEquipmentJammed(debuffs) ? null : equipped; return {
    fare: boost?.fare ?? 1, interest: boost?.interest ?? 1,
    gearFare: gear?.travelDiscount ?? 0, gearXp: gear?.xpBonus ?? 0, gearChance: gear?.challengeBonus ?? null,
    jitters: getSabotageChallengePenalty(debuffs), rumours: getSabotageSellMultiplier(debuffs), grounded: isTravelBlocked(debuffs),
    standingFare: standing ? standing.map(s => s.travelCost) : null,
    tariff: standing ? tables.regions.map(code => calculateRegionalTariffRate(String(actor.id ?? 'player'), code, live)) : null,
    reputation: approaches ? tables.regions.map(code => getActorRegionalReputation(actor as { regionalReputation?: unknown }, code)) : null
  }; };
  // The player's days are counted when the player ends a turn, the rival's at night: while the rival plays, the next night takes none off the player's.
  const counted = seat === 0 && live.currentTurn === 'ai' ? 1 : 0;
  let mods = under([]);
  for (let night = Math.max(0, ...active.map(one => one.remainingDays)) - 1 + (active.length > 0 ? counted : 0); night >= 0; night--) mods = { ...under(active.filter(one => one.remainingDays > Math.max(0, night - counted))), later: mods };
  return mods;
}

/** What a side owns beside cash and goods, and owes beside its emergency loans (businesses, equipment, the bank's loans …). */
export function kernelBeside(actor: unknown): { worth: number; debt: number } {
  const a = kernelRecord(actor);
  const simple = kernelList(a.loans).reduce<number>((sum, loan) => sum + (typeof loan === 'number' ? loan : kernelNumber(kernelRecord(loan).amount)), 0);
  return { worth: calculateNetWorth({ ...a, inventory: [], loans: [] }, null) - kernelNumber(a.money), debt: calculateActorOutstandingDebt(a) - simple };
}

function kernelReadSide(raw: unknown, seat: KernelSeat, live: Record<string, unknown>, settings: Record<string, unknown>, tables: KernelTables, source: KernelSource): KernelSide {
  const a = kernelRecord(raw), key = seat === 0 ? 'player' : 'ai';
  const who = kernelCharacter(kernelRecord(a.character).name, kernelTermsOf(live).talents?.[key]);
  const goods = kernelZeros(tables.goods.length);
  const inventory = kernelList(a.inventory);
  for (const item of inventory) { const good = tables.goodOf[String(item)]; if (good !== undefined) goods[good]++; }
  const wins = kernelZeros(tables.sites.length);
  for (const [name, count] of Object.entries(kernelRecord(a.challengeMastery))) { const site = tables.siteOf[name]; if (site !== undefined) wins[site] = kernelNumber(count); }
  const closed = kernelZeros(tables.sites.length);
  for (const name of kernelList(a.completedThisSeason)) { const site = tables.siteOf[String(name)]; if (site !== undefined) closed[site] = 1; }
  const stats = kernelRecord(a.stats);
  const loans = kernelList(a.loans).map(loan => {
    const l = kernelRecord(loan);
    return { id: String(l.id ?? ''), amount: typeof loan === 'number' ? loan : kernelNumber(l.amount), accrued: kernelNumber(l.accrued), ...(typeof l.principal === 'number' ? { principal: l.principal } : {}) };
  });
  const tracker = kernelRecord(live.bankruptcyTracker), lead = kernelRecord(live.dominanceTracker);
  const beside = kernelBeside(a);
  const retrySite = seat === 0 && source.retry ? tables.siteOf[source.retry.name] : undefined;
  return {
    who, cash: kernelNumber(a.money), region: tables.regionOf[String(a.currentRegion ?? '')] ?? -1, level: kernelNumber(a.level, 1), xp: kernelNumber(a.xp),
    stats: [kernelNumber(stats.strength, 3), kernelNumber(stats.charisma, 3), kernelNumber(stats.luck, 3), kernelNumber(stats.intelligence, 3)],
    perks: kernelList(a.masteryUnlocks).reduce<number>((bits, name) => bits | (KERNEL_PERKS[String(name)] ?? 0), 0),
    used: kernelNumber(a.actionsUsedThisTurn), granted: kernelNumber(a.overrideActionsGranted), bought: kernelNumber(a.overridesUsedToday),
    tired: Math.max(0, kernelNumber(a.overrideFatigue)), streak: kernelNumber(a.consecutiveWins), run: null, goods, held: inventory.length, wins, closed,
    points: computeActorChallengeScore(a, true), visited: kernelList(a.visitedRegions).reduce<number>((bits, code) => { const r = tables.regionOf[String(code)]; return r === undefined ? bits : bits | (1 << r); }, 0),
    abilityLeft: kernelNumber(a.specialAbilityUses), freeTryUsed: a.usedFreeChallengeThisTurn === true, trips: kernelNumber(a.tripsToday),
    retry: retrySite !== undefined && source.retry ? { site: retrySite, stake: source.retry.stake } : null,
    loans, otherWorth: beside.worth, otherDebt: beside.debt,
    brokeNights: kernelNumber(tracker[key]), aheadNights: kernelNumber(lead[key]), fundWait: kernelNumber(a.stipendCooldown),
    mods: kernelReadMods(a, seat, live, settings, tables, source.boosts?.[seat]), influence: []
  };
}

/** What a live match was started with (nothing in a match from before V11.5). */
export function kernelTermsOf(gameState: unknown): KernelTerms {
  const live = kernelRecord(gameState);
  return kernelNumber(live.rulesVersion) > V113_RULES_VERSION ? (kernelRecord(live.matchTerms) as KernelTerms) : {};
}

/** The rules of a live match. */
export function kernelReadRules(gameState: unknown, settings: unknown): KernelRules {
  const live = kernelRecord(gameState), set = kernelRecord(settings), terms = kernelTermsOf(live), contest = terms.contest ?? null;
  const goals: KernelGoal[] = ['money', 'netWorth', 'regions', 'challenges'];
  const goal = goals.includes(set.winCondition as KernelGoal) ? (set.winCondition as KernelGoal) : 'money';
  const ties = [...new Set([goal, ...sanitizeWinMetricTieBreakers(set.winConditionTieBreakers), ...goals])].slice(0, 4) as KernelGoal[];
  const mode = String(live.selectedMode ?? '');
  const costs = (ai: boolean): KernelCosts => ({
    challenge: getActionPointCost('challenges', set, ai), travel: getActionPointCost('travel', set, ai), sell: getActionPointCost('sell_resources', set, ai),
    buy: v99MarketBuyActionCost(ai ? { isAi: true, kind: 'ai' } as V99AdviceActorView : null, set), work: getActionPointCost('gather', set, ai),
    craft: getActionPointCost('craft', set, ai), stake: getActionPointCost('regional_deposit', set, ai)
  });
  return {
    // A contested match is played on the eight regions, and to its last day: the finale may turn it.
    version: kernelNumber(live.rulesVersion), tables: kernelTables(Boolean(set.externalTerritoriesEnabled) && contest === null), totalDays: Math.max(2, Math.floor(kernelNumber(set.totalDays, 30))),
    goal, ties, duel: mode === 'ai',
    mercy: mercyRuleSuspension({ selectedMode: mode, scenarioActive: mode === 'scenario' || Boolean(set.scenarioModeEnabled), matchShapeEnabled: set.matchShapeEnabled === true, contested: contest !== null }) === null,
    limited: set.actionLimitsEnabled !== false, actions: [kernelNumber(set.playerActionsPerDay, 3) || 3, kernelNumber(set.aiActionsPerDay, 3) || 3], costs: [costs(false), costs(true)],
    extraAllowed: set.allowActionOverride !== false, extraPrice: kernelNumber(set.overrideCost ?? set.actionOverrideCost, 250), extraMax: kernelNumber(set.maxDailyOverrides, 3) || 3, stakeCap: set.dynamicWagerEnabled ? null : 500,
    ceiling: v101OddsCeilingFor(live) ?? 0.95, payCurve: isV101Match(live), handicap: mode === 'ai' && allowsAdaptiveHandicap(set), cashOut: set.allowCashOut === true,
    contest, forecast: kernelNumber(terms.forecast), ...(set.negotiationMode === true && contest === null ? { talks: true as const } : {}),
    ...(set.investmentsEnabled && contest === null ? { assets: [getActionPointCost('investments', set, false), getActionPointCost('investments', set, true)] as const } : {})
  };
}

/** Sites won by either side are closed to both. */
function kernelShareClosed(a: KernelSide, b: KernelSide): void { for (let k = 0; k < a.closed.length; k++) if (a.closed[k] !== b.closed[k]) { a.closed[k] = 1; b.closed[k] = 1; } }

/** The live match in the rulebook's form. `rules` may be passed in when it was read before. */
export function kernelRead(source: KernelSource, rules: KernelRules = kernelReadRules(source.gameState, source.settings)): KernelState {
  const live = kernelRecord(source.gameState), set = kernelRecord(source.settings), t = rules.tables, n = t.regions.length;
  const prices = kernelRecord(live.resourcePrices), sold = kernelRecord(live.supplyDemand), bought = readPurchasePressure(live);
  const deposits = sanitizeRegionDeposits(live.regionDeposits), push = worldMarketPressure(live.worldReaction as WorldReactionState | undefined);
  const stakes = kernelZeros(2 * n);
  t.regions.forEach((code, r) => { stakes[r] = Math.floor(deposits[code]?.player || 0); stakes[n + r] = Math.floor(deposits[code]?.ai || 0); });
  const sides: [KernelSide, KernelSide] = [kernelReadSide(source.player, 0, live, set, t, source), kernelReadSide(source.ai, 1, live, set, t, source)];
  if (rules.assets) for (const [side, raw] of [[sides[0], source.player], [sides[1], source.ai]] as const) {
    const owned = kernelList(kernelRecord(raw).investments).reduce<number>((bits, code) => { const r = t.regionOf[String(code)]; return r === undefined ? bits : bits | (1 << r); }, 0);
    if (owned > 0) side.assets = owned;
  }
  const board = kernelRecord(live.matchBoard), plots = kernelRecord(board.regions), plot = t.regions.map(code => kernelRecord(plots[code]) as KernelPlot);
  if (rules.contest) {
    if (rules.contest.shared) kernelShareClosed(sides[0], sides[1]);
    sides[0].influence = plot.map(one => kernelNumber(one.player));
    sides[1].influence = plot.map(one => kernelNumber(one.ai));
    const today = (seat: 'player' | 'ai'): number | undefined => plot.reduce((bits, one, r) => (one.backed === seat || one.backed === 'both' ? bits | (1 << r) : bits), 0) || undefined;
    sides[0].backed = today('player');
    sides[1].backed = today('ai');
  }
  const question = kernelRecord(board.asked), place = t.regionOf[String(question.region ?? '')], asked = rules.contest && place !== undefined && KERNEL_DECISIONS.some(one => one.id === question.kind)
    ? { kind: String(question.kind), region: place, other: t.regionOf[String(question.other ?? '')] ?? -1, day: kernelNumber(question.day), seen: kernelList(question.seen).map(String) } : undefined;
  if (asked) { sides[0].answer = typeof question.player === 'number' ? question.player : undefined; sides[1].answer = typeof question.ai === 'number' ? question.ai : undefined; }
  return {
    rules, day: kernelNumber(live.day, 1), season: Math.max(0, t.seasons.indexOf(String(live.season))), weather: Math.max(0, t.weathers.indexOf(String(live.weather))), trend: String(live.marketTrend ?? ''),
    prices: t.goods.slice(0, t.priced).map((good, i) => kernelNumber(prices[good], t.basePrice[i])),
    sold: t.goods.map(good => kernelNumber(sold[good])), bought: t.goods.map(good => bought[good] || 0), push: t.goods.slice(0, t.priced).map(good => push[good] || 0),
    events: kernelList(live.activeEvents).map(event => kernelEvent(event, t)), stakes, chapter: kernelChapterOn(rules, kernelNumber(live.day, 1)),
    star: rules.contest ? t.regionOf[String(board.star ?? '')] ?? -1 : -1,
    owners: rules.contest ? plot.map(one => (one.owner === 'player' ? 0 : one.owner === 'ai' ? 1 : -1)) : [], levels: rules.contest ? plot.map(one => kernelNumber(one.steps)) : [],
    skies: rules.forecast > 0 ? kernelList(board.skies).map(kernelRecord).map(sky => ({ weather: Math.max(0, t.weathers.indexOf(String(sky.weather))), event: sky.event ? kernelEvent(sky.event, t) : null })) : [], asked,
    sides,
    turn: live.currentTurn === 'ai' ? 1 : 0, over: null
  };
}
