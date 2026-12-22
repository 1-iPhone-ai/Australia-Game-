// <imports> written by `npm run imports`: do not edit this block
import { kernelCopy, type KernelSeat, type KernelState } from '../kernel/state';
import { KernelFutureDice } from '../kernel/dice';
import { kernelExpect, type KernelSpread } from '../kernel/expect';
import { MIND_STEADY, mindForage, type MindStyle } from './forage';
import { MIND_SOLITARY } from './contend';
// </imports>
// Where the other side goes next, read from what everybody can see: where it stands, its cash, its record, the sites it
// has won. A sensible player with a little blur in its judgement plays its next two days a number of times; the regions
// it moves to first are counted. Dice and blur come from the position itself, never from the match's own streams.

export interface MindHeading { readonly region: number; readonly chance: number }

/** The likeliest places, best first. The region where the side stands means that it stays. */
export function mindHeading(s: KernelState, seat: KernelSeat, seed: number, tries = 40, blur = 0.35): MindHeading[] {
  const count = new Array<number>(s.rules.tables.regions.length).fill(0), dice = new KernelFutureDice(seed), style: MindStyle = { ...MIND_STEADY, blur };
  const from = s.sides[seat].region, spread: KernelSpread = { v: [0, 0] };
  const start = kernelCopy(s), fresh = start.sides[seat];
  if (s.turn !== seat) { fresh.used = 0; fresh.granted = 0; fresh.bought = 0; fresh.trips = 0; fresh.freeTryUsed = false; fresh.abilityLeft = fresh.who.abilityUses; }
  for (let i = 0; i < tries; i++) {
    const c = kernelCopy(start), side = c.sides[seat];
    dice.open(i);
    const noise = (): number => dice.roll('attempt', seat);
    for (let n = 0, days = 0; n < 24 && side.region === from; n++) {
      const move = mindForage(c, seat, style, noise, MIND_SOLITARY);
      if (move) { kernelExpect(c, seat, move, spread); continue; }
      if (++days >= 2) break;
      side.used = 0; side.granted = 0; side.bought = 0; side.trips = 0; side.freeTryUsed = false;
    }
    count[side.region]++;
  }
  return count.map((n, region) => ({ region, chance: n / tries })).filter(x => x.chance >= 0.08).sort((a, b) => b.chance - a.chance || a.region - b.region).slice(0, 3);
}
