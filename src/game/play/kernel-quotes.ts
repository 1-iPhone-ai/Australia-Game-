// <imports> written by `npm run imports`: do not edit this block
import { type V99BulkSaleQuote } from '../screens/play-screen-v99';
import { kernelRecord } from '../../kernel/tables';
import { kernelRead, type KernelSeat, type KernelSource, type KernelState } from '../../kernel/state';
import { kernelChance, kernelExtraPrice, kernelFare } from '../../kernel/play';
import { kernelSaleQuote } from './kernel-play';
// </imports>
// ============================================================================
// V11.3 THE RULEBOOK'S QUOTES, IN THE TERMS OF THE OLDER CODE
// ============================================================================
// Screens, advice and the rival's chooser ask for a fare, a chance or a price by the names of things. In a match on the
// shared rulebook they all get the number the move itself will use. Null = the rulebook has no such number (a finale
// challenge, a place that is not on its map): the older formula answers.
// ============================================================================

export class KernelQuotes {
  private known: { readonly boosts: string; readonly s: KernelState } | null = null;
  /** `source` is read once, when the first quote is asked for, and again only when a side's boost changed. */
  constructor(private readonly source: () => KernelSource) {}

  private look(): KernelState {
    const source = this.source(), boosts = JSON.stringify(source.boosts ?? null);
    if (this.known?.boosts !== boosts) this.known = { boosts, s: kernelRead(source) };
    return this.known.s;
  }

  /** What a trip costs a side. */
  fare(seat: KernelSeat, from: string, to: string): number | null {
    const s = this.look(), t = s.rules.tables, start = t.regionOf[from], goal = t.regionOf[to];
    if (start === undefined || goal === undefined) return null;
    if (start === goal) return 0;
    const side = s.sides[seat];
    if (side.region === start) return kernelFare(s, seat, goal);
    const there = { ...side, region: start };
    return kernelFare({ ...s, sides: seat === 0 ? [there, s.sides[1]] : [s.sides[0], there] }, seat, goal);
  }

  /** A side's chance at a challenge (an object with a name, or the name). */
  chance(seat: KernelSeat, challenge: unknown): number | null {
    const s = this.look(), site = s.rules.tables.siteOf[typeof challenge === 'string' ? challenge : String(kernelRecord(challenge).name ?? '')];
    return site === undefined ? null : kernelChance(s, seat, site);
  }

  /** What a side gets for some units of a good. */
  sale(seat: KernelSeat, good: string, units: number): V99BulkSaleQuote | null {
    const s = this.look(), number = s.rules.tables.goodOf[good];
    return number === undefined ? null : kernelSaleQuote(s, seat, number, units);
  }

  /** What one more action costs a side now. */
  extra(seat: KernelSeat): number { return kernelExtraPrice(this.look(), seat); }
}
