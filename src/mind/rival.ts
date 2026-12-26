// <imports> written by `npm run imports`: do not edit this block
import { AI_SAFETY_BUFFER, MINIMUM_WAGER } from '../game/data/regions-challenges-goods';
import { v120PlanningRival } from '../game/data/foundations-v120';
import { type KernelGoal, type KernelSeat, type KernelState } from '../kernel/state';
import { kernelActionsLeft, kernelChance, kernelFare, type KernelMove, kernelRefusal } from '../kernel/play';
import { mindRegionLimit } from './goal';
import { MIND_STEADY, mindAgain, mindBorrow, mindForage, mindRepay, type MindStyle } from './forage';
import { MIND_REACH, MIND_SOLITARY, mindOneStep, type MindReach } from './contend';
import { mindTour } from './tour';
import { MIND_FAR, mindLook, type MindSight, mindStaysIn } from './plan';
import { type MindLevel } from './forecast';
import { type MindNotes } from './notes';
// </imports>
// The rival. Its level says how far it looks ahead, how well it reads you and how much it remembers, never what it knows:
// every level sees the same public facts as the player and plays by the same rules, dice and cash. Only the easy one slips.

/** What a level can do. */
export interface MindRivalMind {
  /** one = weighs the next move alone; far = looks ahead (`sight`); tour = plans a round trip through the season (matches in which the sides do not meet). */
  readonly sees: 'one' | 'far' | 'tour';
  readonly sight: MindSight;
  readonly style: MindStyle;
  /** Commits to a campaign and lets it go when another is better by so many of its largest stakes. 0 = it takes every day as it comes. */
  readonly holds: number;
  /** Remembers your trips, expects your habits and listens to what you say. 1 = as long as its character does, 0.5 = half as long, 0 = not at all. */
  readonly recalls: number;
  /** Keeps out of the regions the other side holds or is about to hold. */
  readonly shy: boolean;
  /** The share of its moves it makes on a whim, as people do: anything sensible, not the best. */
  readonly whims: number;
  /** The share of the campaigns it announces that are a bluff. */
  readonly bluffs: number;
}
/** What a level dares: small stakes and no extra action, or good stakes and one more action when it brings `extra` times its price at once (0 = only when looking ahead shows that it pays). */
const MIND_TIMID: MindStyle = { ...MIND_STEADY, nerve: 0.5, low: 0.06, high: 0.25, extra: 0 };
const mindDares = (extra: number): MindStyle => ({ ...MIND_STEADY, nerve: 0.7, low: 0.08, high: 0.35, extra });
const MIND_NEAR: MindSight = { ...MIND_FAR, evenings: [] };
/** What of a level depends on what the match counts: what one more action has to bring (`extra`, as above) and how much every evening weighs that it looks at. */
interface MindTuned { readonly extra: number; readonly evenings?: readonly number[] }
/** The levels on a contested map. What is strong for money is not strong for points or regions (tools/lab/levels.mjs), so three numbers follow the goal. */
const mindMeeting = (medium: MindTuned, hard: MindTuned, expert: MindTuned): Readonly<Record<MindLevel, MindRivalMind>> => {
  const far = ({ extra, evenings = MIND_FAR.evenings }: MindTuned, recalls: number, bluffs: number): MindRivalMind => ({ sees: 'far', sight: { ...MIND_FAR, evenings }, style: mindDares(extra), holds: 8, recalls, shy: false, whims: 0, bluffs });
  return { easy: { sees: 'one', sight: MIND_NEAR, style: { ...MIND_TIMID, low: 0.08, high: 0.3, blur: 0.6 }, holds: 0, recalls: 0, shy: true, whims: 0.6, bluffs: 0 }, medium: far(medium, 0, 0), hard: far(hard, 0.5, 0.2), expert: far(expert, 1, 0.35) };
};
export const MIND_MINDS: Readonly<Record<KernelGoal, Readonly<Record<MindLevel, MindRivalMind>>>> = {
  money: mindMeeting({ extra: 0, evenings: [0.15, 0.85] }, { extra: 7, evenings: [0.3, 0.4, 0.3] }, { extra: 3, evenings: [0.3, 0.3, 0.2, 0.2] }),
  netWorth: mindMeeting({ extra: 0, evenings: [0.15, 0.85] }, { extra: 6, evenings: [0.3, 0.4, 0.3] }, { extra: 2.5, evenings: [0.3, 0.3, 0.2, 0.2] }),
  challenges: mindMeeting({ extra: 5.5, evenings: [0, 1] }, { extra: 3.1, evenings: [0.3, 0.4, 0.3] }, { extra: 0.6, evenings: [0.4, 0.35, 0.25] }), // between Easy and Expert lie 27 to 28 points of the adviser's wins: three steps of about nine
  regions: mindMeeting({ extra: 10, evenings: [0.3, 0.7] }, { extra: 8.5 }, { extra: 5.3 })
};
/** The levels where the sides do not meet (Classic rules): nothing to read, nothing to deny. What counts decides what makes a level strong. */
const mindApart = (sees: MindRivalMind['sees'], style: Partial<MindStyle> = {}, whims = 0): MindRivalMind => ({ sees, sight: MIND_NEAR, style: { ...MIND_STEADY, ...style }, holds: 0, recalls: 0, shy: false, whims, bluffs: 0 });
const MIND_APART_MONEY: Readonly<Record<MindLevel, MindRivalMind>> = { easy: mindApart('one', { nerve: 0.5, low: 0.08, high: 0.3, extra: 0, blur: 0.6 }, 0.05), medium: mindApart('one'), hard: mindApart('far'), expert: mindApart('tour', { nerve: 0.6, low: 0.08, high: 0.35 }) };
export const MIND_MINDS_APART: Readonly<Record<KernelGoal, Readonly<Record<MindLevel, MindRivalMind>>>> = {
  money: MIND_APART_MONEY,
  netWorth: MIND_APART_MONEY,
  challenges: { easy: mindApart('far', { extra: 0 }, 0.6), medium: mindApart('far', { extra: 4 }), hard: mindApart('far', { extra: 2.5 }), expert: mindApart('tour') }, // one more action is one more site
  regions: { easy: mindApart('far', { extra: 0, cap: 350, grabs: true }, 0.3), medium: mindApart('far', { grabs: true }), hard: mindApart('far'), expert: { ...mindApart('far'), sight: MIND_FAR } } // `grabs`: it takes a region as soon as it stands there and can pay for it. The other side answers every evening, so a look ahead beats the best tour
};
/** True when the rival of this match is the one below: it plans, remembers and speaks from its notes. */
export const mindPlans = (s: KernelState): boolean => v120PlanningRival(s.rules.version);
export const mindRivalMind = (s: KernelState, level: MindLevel): MindRivalMind => (s.rules.contest ? MIND_MINDS : MIND_MINDS_APART)[s.rules.goal][level];

/** A move on a whim: any site worth trying where it stands, with any sensible stake, or a trip because it feels like one. */
function mindWhim(s: KernelState, seat: KernelSeat, noise: () => number): KernelMove | null {
  const side = s.sides[seat], t = s.rules.tables; if (kernelActionsLeft(s, seat) < 1) return null;
  const pick = (list: readonly KernelMove[]): KernelMove => list[Math.min(list.length - 1, Math.floor(noise() * list.length))], stake = Math.max(MINIMUM_WAGER, Math.floor(Math.min(side.cash, 500) * (0.1 + 0.3 * noise()) / 10) * 10);
  const tries = t.sitesIn[side.region].map((site): KernelMove => ({ t: 'challenge', site, stake })).filter(move => move.t === 'challenge' && kernelChance(s, seat, move.site) >= 0.35 && kernelRefusal(s, seat, move) === null);
  if (tries.length > 0 && noise() < 0.8) return pick(tries);
  const trips = t.regions.map((_, to): KernelMove => ({ t: 'travel', to })).filter(move => move.t === 'travel' && move.to !== side.region && kernelRefusal(s, seat, move) === null && kernelFare(s, seat, move.to) < side.cash * 0.4);
  return trips.length > 0 ? pick(trips) : null;
}

/** The most the rival would stake on one region now. V11.0's keeps a small reserve and gives the rest; since V12.0 it depends on how its level plays. */
export const mindRivalGives = (s: KernelState, level: MindLevel): number => Math.max(0, Math.floor(mindPlans(s) ? mindRegionLimit(s, 1, mindRivalMind(s, level).style.grabs) : s.sides[1].cash - AI_SAFETY_BUFFER));

/** What somebody with this mind does next, as `style` judges it. `foe` = how the other side is expected to play. */
export function mindThinks(s: KernelState, seat: KernelSeat, mind: Pick<MindRivalMind, 'sees' | 'sight' | 'shy'>, style: MindStyle, noise: () => number, foe?: MindStyle): KernelMove | null {
  const side = s.sides[seat], other = s.sides[seat === 0 ? 1 : 0], slips = style.blur > 0 ? noise : undefined;
  if (mind.sees === 'tour') return mindTour(s, seat, style, MIND_SOLITARY);
  if (mind.sees === 'one') return mindRepay(s, seat) ?? mindBorrow(s, seat) ?? mindOneStep(s, seat, style, slips, style.land === 0 ? () => false : mind.shy ? r => other.influence[r] <= side.influence[r] : undefined);
  return mind.sight.evenings.length === 0 ? mindForage(s, seat, style, slips, MIND_SOLITARY) : mindLook(s, seat, mind.sight, style, foe);
}

/** The rival's next move, or null to end its turn. `noise` (0 to 1 random numbers) is only asked for by a level that slips. */
export function mindRivalMove(s: KernelState, seat: KernelSeat, level: MindLevel, notes: MindNotes | null, noise: () => number): KernelMove | null {
  return mindStaysIn(s, seat, mindRivalChoice(s, seat, level, notes, noise));
}
function mindRivalChoice(s: KernelState, seat: KernelSeat, level: MindLevel, notes: MindNotes | null, noise: () => number): KernelMove | null {
  const again = mindAgain(s, seat); if (again) return again;
  const mind = mindRivalMind(s, level), reads = notes !== null && mind.sees === 'far' && mind.sight.evenings.length > 0, usual = mindThinks(s, seat, mind, reads ? notes.bent(s, mind.style) : mind.style, noise, reads ? notes.expects(s) : undefined);
  const free = !usual || usual.t === 'sell' || usual.t === 'repay' || usual.t === 'borrow' || usual.t === 'decide';
  return !free && mind.whims > 0 && noise() < mind.whims ? mindWhim(s, seat, noise) ?? usual : usual;
}

// ---- The rival of V11.5 (rules stamp 1200): matches that began with it are played to their end by it ----------------------
interface MindRivalLevel {
  /** one = weighs the next move alone; far = counts what waits elsewhere, move by move, to the end of the match. */
  readonly sees: 'one' | 'far';
  readonly style: MindStyle;
  readonly reach: MindReach;
  readonly shy: boolean;
}
export const MIND_RIVALS: Readonly<Record<MindLevel, MindRivalLevel>> = {
  easy: { sees: 'one', style: { ...MIND_STEADY, nerve: 0.5, low: 0.08, high: 0.3, extra: 1e-9, blur: 0.6 }, reach: MIND_SOLITARY, shy: true }, // it buys every extra action it can pay for, which made it weaker than it was meant to be
  medium: { sees: 'one', style: MIND_STEADY, reach: MIND_SOLITARY, shy: false },
  hard: { sees: 'far', style: MIND_STEADY, reach: MIND_SOLITARY, shy: false },
  expert: { sees: 'far', style: MIND_STEADY, reach: MIND_REACH, shy: false }
};

export function mindRival(s: KernelState, seat: KernelSeat, level: MindLevel, noise: () => number): KernelMove | null {
  const { sees, style, reach, shy } = MIND_RIVALS[level], side = s.sides[seat], other = s.sides[seat === 0 ? 1 : 0], again = mindAgain(s, seat);
  if (again) return again;
  if (sees === 'far') return mindForage(s, seat, style, style.blur > 0 ? noise : undefined, reach);
  const owed = mindRepay(s, seat) ?? mindBorrow(s, seat);
  return owed ?? mindOneStep(s, seat, style, style.blur > 0 ? noise : undefined, shy ? r => other.influence[r] <= side.influence[r] : undefined);
}
