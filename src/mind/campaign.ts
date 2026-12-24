// <imports> written by `npm run imports`: do not edit this block
import { kernelCopy, type KernelSeat, type KernelState } from '../kernel/state';
import { kernelExpectNight, type KernelSpread } from '../kernel/expect';
import { MIND_STEADY, type MindStyle } from './forage';
import { MIND_SOLITARY } from './contend';
import { mindLastNight } from './outlook';
import { mindEvening, mindPlayDay } from './plan';
// </imports>
// What the rival sets out to do. At every season it plays the week ahead in its head, once for each of a few campaigns, and
// commits to one; its character says which kind it likes. A campaign bends its judgement, so that its days hang together and
// can be read on the map. It lets go when another campaign is clearly better.

export type MindAim = 'east' | 'southeast' | 'south' | 'west' | 'north' | 'income' | 'shadow' | 'star' | 'sprint';
/** The campaigns on the map and their regions (ACT 0, NSW 1, NT 2, QLD 3, SA 4, TAS 5, VIC 6, WA 7). */
export const MIND_LANDS_OF: Readonly<Partial<Record<MindAim, readonly number[]>>> = { east: [3, 1, 0], southeast: [0, 6, 5], south: [4, 6, 5], west: [7, 4, 2], north: [3, 2, 7] };
export const MIND_AIMS: readonly MindAim[] = ['east', 'southeast', 'south', 'west', 'north', 'income', 'shadow', 'star', 'sprint'];

/** How strongly a campaign bends the judgement: what regions inside and outside it count, and what the map counts. */
export const MIND_BEND = { inside: 1.6, outside: 0.6, after: 1.6, star: 2, income: 2.2, sprint: 0.2, days: 7 };

/** The steady player's style, bent towards the campaign. `shadow` looks at where the other side stands and leads now. */
export function mindBent(s: KernelState, seat: KernelSeat, aim: MindAim | null, style: MindStyle): MindStyle {
  const { inside, outside, after } = MIND_BEND, mine = s.sides[seat], theirs = s.sides[seat === 0 ? 1 : 0], all = mine.influence.map((_, r) => r), land = aim ? MIND_LANDS_OF[aim] : undefined;
  if (land) return { ...style, taste: all.map(r => (land.includes(r) ? inside : outside)) };
  if (aim === 'income') return { ...style, land: (style.land ?? 1) * MIND_BEND.income };
  if (aim === 'shadow') return { ...style, taste: all.map(r => (r === theirs.region || theirs.influence[r] > mine.influence[r] ? after : 1)) };
  if (aim === 'star' && s.star >= 0) return { ...style, taste: all.map(r => (r === s.star ? MIND_BEND.star : 1)) };
  if (aim === 'sprint') return { ...style, land: (style.land ?? 1) * MIND_BEND.sprint };
  return style;
}

/** What each campaign is worth to a side: the week played on averages, valued without any liking. */
export function mindAims(s: KernelState, seat: KernelSeat, style: MindStyle = MIND_STEADY, foe: MindStyle = MIND_STEADY): number[] {
  const other: KernelSeat = seat === 0 ? 1 : 0, spread: KernelSpread = { v: [0, 0] };
  return MIND_AIMS.map(aim => {
    const c = kernelCopy(s);
    for (let day = 0; day < MIND_BEND.days && c.day < c.rules.totalDays; day++) {
      if (day > 0) kernelExpectNight(c);
      for (const who of [0, 1] as const) if (who === seat || c.rules.duel) mindPlayDay(c, who, who === other ? foe : mindBent(c, seat, aim, style), MIND_SOLITARY, spread);
      mindLastNight(c);
      if (c.day + 1 >= c.rules.totalDays) break;
    }
    return mindEvening(c, seat);
  });
}
