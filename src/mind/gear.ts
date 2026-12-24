// <imports> written by `npm run imports`: do not edit this block
import { kernelSeasonOn } from '../kernel/tables';
import { kernelCopy, type KernelMods, type KernelSeat, type KernelState } from '../kernel/state';
import { kernelExpect, kernelExpectNight } from '../kernel/expect';
import { MIND_GOAL } from './goal';
import { MIND_STEADY, type MindStyle } from './forage';
import { mindSeason } from './tour';
import { type MindLater, mindSteadily, mindValue } from './outlook';
// </imports>
// What other terms than this morning's do to the days after today: equipment that was bought meanwhile, and sabotage that still
// works tomorrow. This morning's plan knows nothing of either. Playing the whole match again with them would take other roads and
// jump by thousands of dollars from one position to the next; the best tours of the seasons to come, with and without, do not.

/** How a match goes on, measured in whole matches of the adviser: levels gained a day, and actions used a day for each one it is given (it buys more). */
const MIND_COMES = { grows: 0.35, uses: 1.25 };

/** The terms a side is left with when all sabotage has worn off. */
export function mindLasting(mods: KernelMods): KernelMods { let last = mods; while (last.later) last = last.later; return last; }
const mindGearOf = ({ gearFare, gearXp, gearChance }: KernelMods): string => JSON.stringify([gearFare, gearXp, gearChance]);

/**
 * What equipment brings a side after today, in dollars, or in points where points decide. Abilities keep growing meanwhile, so
 * better odds help less and less, and in a match for money a surer site also pays less.
 */
export function mindGearWorth(s: KernelState, seat: KernelSeat, mods: KernelMods, style: MindStyle = MIND_STEADY): number {
  const last = s.rules.totalDays - 1, was = mindLasting(s.sides[seat].mods), is = mindLasting(mods), sums = [0, 0], c = kernelCopy(s);
  for (let from = s.day + 1; from <= last;) {
    let to = from; while (to < last && kernelSeasonOn(to + 1) === kernelSeasonOn(from)) to++;
    const actions = (to - from + 1) * s.rules.actions[seat] * MIND_COMES.uses, grown = MIND_COMES.grows * ((from + to) / 2 - s.day);
    [was, is].forEach((terms, i) => { c.sides[seat].mods = terms; sums[i] += mindSeason(c, seat, style, from, actions, grown * (1 + terms.gearXp / 2)); }); // a level costs more the higher it is: half of the experience arrives as levels
    from = to + 1;
  }
  return (sums[1] - sums[0]) / (s.rules.goal === 'challenges' ? MIND_GOAL.point : 1);
}

/** What a side adds to its value on the goal tomorrow under these terms. */
function mindTomorrow(tonight: KernelState, seat: KernelSeat, mods: KernelMods): number {
  const c = kernelCopy(tonight); kernelExpectNight(c); c.sides[seat].mods = mods;
  const before = mindValue(c, seat, 1);
  for (let n = 0; n < 60; n++) { const move = mindSteadily(c, seat); if (move === null) break; kernelExpect(c, seat, move, { v: [0, 0] }); }
  return mindValue(c, seat, 1) - before;
}

/** The days after today as they were planned, with what has changed in both sides' terms since. `then` and `tonight` = this evening, as planned and as it looks now. */
export function mindOnTheseTerms(later: MindLater, then: KernelState, tonight: KernelState): MindLater {
  const last = later.gains.length - 1;
  if (last < 1) return later;
  const brings = ([0, 1] as const).map((seat): readonly [number, number] => {
    const was = then.sides[seat].mods, is = tonight.sides[seat].mods;
    if (was === is || JSON.stringify(was) === JSON.stringify(is)) return [0, 0];
    const hurts = (terms: KernelMods): number => { const next = terms.later; return next?.later ? mindTomorrow(tonight, seat, next) - mindTomorrow(tonight, seat, mindLasting(terms)) : 0; }; // terms that have a `later` of their own are sabotage at work
    return [mindGearOf(mindLasting(was)) === mindGearOf(mindLasting(is)) ? 0 : mindGearWorth(then, seat, is), hurts(is) - hurts(was)];
  });
  return brings.every(([gear, hurt]) => gear === 0 && hurt === 0) ? later : { dice: later.dice, gains: later.gains.map((gain, i) => [0, 1].map(k => gain[k] + (brings[k][0] * i) / last + (i > 0 ? brings[k][1] : 0)) as [number, number]) };
}
