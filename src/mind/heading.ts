// <imports> written by `npm run imports`: do not edit this block
import { AI_SAFETY_BUFFER, MINIMUM_WAGER } from '../game/data/regions-challenges-goods';
import { kernelCopy, type KernelSeat, type KernelState } from '../kernel/state';
import { kernelChance, kernelFare, kernelHolder, kernelPrize, kernelStakeToTake } from '../kernel/play';
import { kernelMix } from '../kernel/dice';
import { kernelExpect, kernelExpectNight, type KernelSpread } from '../kernel/expect';
import { mindFights } from './ground';
import { MIND_STEADY, type MindStyle } from './forage';
import { MIND_FAR, type MindSight } from './plan';
import { type MindAim, mindBent } from './campaign';
import { type MindLevel } from './forecast';
import { mindPlans, mindRivalMind, type MindRivalMind, mindThinks } from './rival';
// </imports>
// Where the other side goes next, read from what everybody can see: where it stands, its cash, what a trip costs, which
// sites are open for it there and what they are worth, where it has been, and what is found on the way. How much each of
// these counts was measured on matches already played (tools/lab/heading.mjs), so a "40%" comes true four times in ten.

export interface MindHeading { readonly region: number; readonly chance: number }
/** One region the side could go to, and what speaks for it: see MIND_TRIP. */
export interface MindTripFacts { readonly region: number; readonly values: readonly number[] }

/** How much counts at each level: the fare (per $100), open sites, having been there, the price of what is found (per $100), the best site (per $100), a region that can be taken in a match for regions. */
export const MIND_TRIP: Readonly<Record<MindLevel, readonly number[]>> = {
  easy: [-0.94, 0.61, -1.15, 0.75, 0, 0.11], medium: [-2.45, 0.58, -2.65, 1.75, 0.98, 0], hard: [-3.17, 0.41, -3.04, 2.2, 2.7, 0.93], expert: [-1.7, 0.28, 0.62, 0.42, 1.43, 0]
};
/** How many of its trips go anywhere, whatever speaks for it. */
const MIND_SLIP: Readonly<Record<MindLevel, number>> = { easy: 0.03, medium: 0.03, hard: 0.02, expert: 0.01 };
/** How often another trip follows at all with 1, 2 and 3 days left: in a match for money, and in one for points or regions. */
const MIND_TRIPS_LEFT = [[0, 0.62, 0.92], [0.58, 0.85, 0.95]];

/** `reopened`: as if every site were open again, as on the morning after the season turns. */
export function mindTripFacts(s: KernelState, seat: KernelSeat, reopened = false): MindTripFacts[] {
  const { tables: t, goal } = s.rules, side = s.sides[seat], cash = Math.floor(side.cash), list: MindTripFacts[] = [];
  for (let region = 0; region < t.regions.length; region++) {
    if (region === side.region) continue;
    const fare = kernelFare(s, seat, region); if (fare > cash) continue;
    let open = 0, best = 0;
    for (const site of t.sitesIn[region]) {
      if (side.closed[site] && !reopened) continue;
      open++; const chance = kernelChance(s, seat, site), stake = Math.max(MINIMUM_WAGER, Math.min(350, cash - fare));
      best = Math.max(best, chance * kernelPrize(s, seat, site, stake, chance) - (1 - chance) * stake);
    }
    const found = t.found[region], price = found.reduce((sum, good) => sum + (good < t.priced ? s.prices[good] : t.basePrice[good]), 0) / Math.max(1, found.length);
    const take = goal === 'regions' && kernelHolder(s, region) !== seat && cash - fare - kernelStakeToTake(s, seat, region) >= AI_SAFETY_BUFFER ? 1 : 0;
    list.push({ region, values: [fare / 100, open, (side.visited >> region) & 1, price / 100, best / 100, take] });
  }
  return list;
}

/** At most three regions, none below 8% and none above 90%. */
const mindShown = (list: readonly MindHeading[]): MindHeading[] => list.map(x => ({ ...x, chance: Math.min(0.9, x.chance) })).filter(x => x.chance >= 0.08).sort((a, b) => b.chance - a.chance || a.region - b.region).slice(0, 3);

/** How likely each region is: the better it looks the likelier, but a part of the trips goes anywhere. */
function mindShares(facts: readonly MindTripFacts[], level: MindLevel): number[] {
  const weigh = facts.map(({ values }) => values.reduce((sum, x, i) => sum + x * MIND_TRIP[level][i], 0)), top = Math.max(...weigh), heat = weigh.map(x => Math.exp(x - top)), all = heat.reduce((a, b) => a + b, 0);
  return heat.map(x => (1 - MIND_SLIP[level]) * x / all + MIND_SLIP[level] / facts.length);
}

/**
 * On a contested map a trip also goes after land, the star region and sites the other side may take, which no short list of
 * facts tells, and since V12.0 the rival thinks for itself in Classic matches, too. So a sensible player is put in the rival's
 * place, several times and each time with other small errors of judgement, and what counts is where it goes first. It looks as
 * far as everybody knows that level looks, or nearly: move by move instead of whole evenings, because that is quick. `blur`: how
 * large the errors are. `slip`: how many trips go anywhere. `hears`: how many of the guesses take the rival at its word, when it
 * has said what it is after; it may bluff on the upper levels. `look`: how much one whole look counts beside those guesses:
 * the level's own mind without errors, as far as it sees, taking the rival at its word. Measured with tools/lab/arrows.mjs.
 */
export interface MindGuess { readonly blur: number; readonly slip: number; readonly hears: number; readonly look?: number }
export const MIND_GUESS: Readonly<Record<'contested' | 'apart' | 'land' | 'meeting', Readonly<Record<MindLevel, MindGuess>>>> = {
  contested: { easy: { blur: 0.9, slip: 0.36, hears: 0 }, medium: { blur: 0.6, slip: 0.33, hears: 0 }, hard: { blur: 0.5, slip: 0.28, hears: 0 }, expert: { blur: 0.5, slip: 0.28, hears: 0 } },
  apart: { easy: { blur: 0.3, slip: 0.26, hears: 0 }, medium: { blur: 0, slip: 0.02, hears: 0 }, hard: { blur: 0, slip: 0.22, hears: 0 }, expert: { blur: 0, slip: 0.26, hears: 0 } },
  land: { easy: { blur: 0.3, slip: 0.26, hears: 0 }, medium: { blur: 0, slip: 0.02, hears: 0 }, hard: { blur: 0.15, slip: 0.56, hears: 0, look: 0.8 }, expert: { blur: 0.3, slip: 0.26, hears: 0, look: 0.5 } }, // a Classic match for regions
  meeting: { easy: { blur: 0.9, slip: 0.6, hears: 0 }, medium: { blur: 1.2, slip: 0.4, hears: 0.5, look: 0.5 }, hard: { blur: 0.3, slip: 0.6, hears: 0.5, look: 0.5 }, expert: { blur: 0.3, slip: 0.6, hears: 0, look: 0.5 } }
};
const MIND_GUESSES = 16;
/** Whose judgement is borrowed: the level's own since V12.0, a steady player's for V11.5's contested map. */
const mindInItsPlace = (s: KernelState, level: MindLevel): { readonly mind: Pick<MindRivalMind, 'sees' | 'sight' | 'shy'>; readonly style: MindStyle } => {
  const near: MindSight = { ...MIND_FAR, evenings: [] };
  if (mindPlans(s)) { const mind = mindRivalMind(s, level); return { mind: { ...mind, sight: near }, style: mind.style }; }
  return { mind: { sees: level === 'easy' || level === 'medium' ? 'one' : 'far', sight: near, shy: false }, style: MIND_STEADY };
};

/** Where somebody with this mind goes first when everything comes out as on average; -1 = nowhere until the end. `guess` numbers its small errors. */
function mindGoesTo(s: KernelState, seat: KernelSeat, mind: Pick<MindRivalMind, 'sees' | 'sight' | 'shy'>, style: MindStyle, guess: number): number {
  const c = kernelCopy(s), side = c.sides[seat], spread: KernelSpread = { v: [0, 0] }; let k = 0;
  const noise = (): number => kernelMix(s.day, guess, seat, k++) / 4294967296;
  if (s.turn !== seat) { side.used = side.granted = side.bought = side.trips = 0; side.freeTryUsed = false; side.abilityLeft = side.who.abilityUses; } // its turn begins anew
  for (let move = 0; move < 30; move++) {
    const next = mindThinks(c, seat, mind, style, noise);
    if (next === null) { if (c.day + 1 >= c.rules.totalDays) return -1; kernelExpectNight(c); continue; }
    if (next.t === 'travel') return next.to;
    kernelExpect(c, seat, next, spread);
    if (next.t === 'decide' && side.region !== s.sides[seat].region) return side.region; // a decision can take it somewhere, too
  }
  return -1;
}
/** Where one whole look leads: the level's own mind, as far as it sees. */
export function mindLooked(s: KernelState, seat: KernelSeat, level: MindLevel, claim: MindAim | null = null): number {
  const mind = mindRivalMind(s, level);
  return mindGoesTo(s, seat, mind, claim === null ? mind.style : mindBent(s, seat, claim, mind.style), 0);
}
/** Where it goes first in each guess, -1 where it stays until the end. `claim` = what the rival has said it is after, or null. */
export function mindGuessed(s: KernelState, seat: KernelSeat, level: MindLevel, { blur, hears }: Pick<MindGuess, 'blur' | 'hears'>, claim: MindAim | null = null): number[] {
  const { mind, style: own } = mindInItsPlace(s, level), plain = { ...own, blur }, told = claim === null ? plain : mindBent(s, seat, claim, plain), list: number[] = [];
  let last: MindStyle | null = null, going = -1;
  for (let guess = 0; guess < MIND_GUESSES; guess++) {
    const style = guess < hears * MIND_GUESSES ? told : plain;
    if (blur === 0 && style === last) { list.push(going); continue; } // without errors it comes to the same
    last = style; going = mindGoesTo(s, seat, mind, style, guess); list.push(going);
  }
  return list;
}
/** How likely each region is, by those guesses. */
export function mindGuesses(s: KernelState, seat: KernelSeat, level: MindLevel, guess: MindGuess, claim: MindAim | null = null): MindHeading[] {
  const list = mindGuessed(s, seat, level, guess, claim), { slip, look = 0 } = guess, sure = look > 0 ? mindLooked(s, seat, level, claim) : -1;
  const share = (fits: (to: number) => boolean): number => (1 - look) * list.filter(fits).length / list.length + (fits(sure) ? look : 0), any = share(to => to >= 0);
  return s.rules.tables.regions.map((_, region, { length: n }) => ({ region, chance: region === s.sides[seat].region ? 0 : (1 - slip) * share(to => to === region) + slip * any / (n - 1) }));
}

/** The likeliest next stops, best first. Never more than 90%: measured, the surest guesses come true about nine times in ten. `claim` = what it said it is after. */
export function mindHeading(s: KernelState, seat: KernelSeat, level: MindLevel = 'medium', claim: MindAim | null = null): MindHeading[] {
  if (s.over) return [];
  if (s.rules.contest || mindPlans(s)) return mindShown(mindGuesses(s, seat, level, MIND_GUESS[mindPlans(s) ? (s.rules.contest ? 'meeting' : mindFights(s) ? 'land' : 'apart') : 'contested'][level], claim));
  const left = s.rules.totalDays - s.day, any = MIND_TRIPS_LEFT[s.rules.goal === 'money' || s.rules.goal === 'netWorth' ? 0 : 1][left - 1] ?? 1;
  // On the last day of a season half of the trips only start the next morning, when every site is open again.
  const facts = mindTripFacts(s, seat), today = mindShares(facts, level), tomorrow = s.day % 7 === 0 && left > 1 ? mindShares(mindTripFacts(s, seat, true), level) : today;
  return mindShown(facts.map(({ region }, i) => ({ region, chance: any * (today[i] + tomorrow[i]) / 2 })));
}
