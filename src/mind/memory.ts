// <imports> written by `npm run imports`: do not edit this block
import { type KernelSeat, type KernelState } from '../kernel/state';
import { kernelFare } from '../kernel/play';
import { type KernelStep } from '../kernel/journal';
import { type KernelReader } from '../kernel/chronicle';
import { kernelMeanFind } from '../kernel/expect';
import { MIND_STEADY, mindSurvey, mindTrip } from './forage';
import { MIND_SOLITARY, mindSurveyMap } from './contend';
// </imports>
// What the rival remembers of you in this match. It only ever sees what everybody can see: where you went, what was open there,
// where you put money. It changes nothing but its guess about your next trips; odds, prices and cash stay as they are.

/** A way to choose the next region that is a habit and not a judgement of what waits there. */
export type MindRoad = { readonly by: 'coast'; readonly step: 1 | -1 } | { readonly by: 'home'; readonly region: number } | { readonly by: 'after' };

/** The regions along the coast, clockwise from the north-east: QLD, NSW, ACT, VIC, TAS, SA, WA, NT. */
export const MIND_COAST: readonly number[] = [3, 1, 0, 6, 5, 4, 7, 2];

const mindHasOpen = (s: KernelState, seat: KernelSeat, region: number): boolean => s.rules.tables.sitesIn[region].some(site => s.sides[seat].closed[site] < 0.5);

/** Where the habit leads next, or -1 when it has nothing to say: only regions that can be paid and still have something open. */
export function mindRoadTo(s: KernelState, seat: KernelSeat, road: MindRoad): number {
  const side = s.sides[seat], fits = (r: number): boolean => r !== side.region && r < s.rules.tables.regions.length && mindHasOpen(s, seat, r) && kernelFare(s, seat, r) <= side.cash;
  if (road.by === 'coast') {
    const n = MIND_COAST.length, at = MIND_COAST.indexOf(side.region);
    for (let i = 1; i < n; i++) { const r = MIND_COAST[(at + road.step * i + n * i) % n]; if (fits(r)) return r; }
    return -1;
  }
  const to = road.by === 'home' ? road.region : s.sides[seat === 0 ? 1 : 0].region;
  return fits(to) ? to : -1;
}

/** The habits it looks for. */
export const MIND_ROADS: readonly MindRoad[] = [{ by: 'coast', step: 1 }, { by: 'coast', step: -1 }, ...MIND_COAST.map((_, region): MindRoad => ({ by: 'home', region })), { by: 'after' }];

/**
 * How it learns: `fade` = what a day-old memory still counts (half of it after five days), `firm` = how often somebody with a
 * habit follows it, `own` = how often anybody goes where a sensible player would, `doubt` = how sure it is at first that you
 * have no habit at all (as odds against each one), `sure` = from which certainty on it acts on it.
 */
export interface MindRecall { readonly fade: number; readonly firm: number; readonly own: number; readonly doubt: number; readonly sure: number }
export const MIND_RECALL: MindRecall = { fade: 0.5 ** (1 / 5), firm: 0.8, own: 0.5, doubt: 40, sure: 0.6 };

/** One trip of yours, as it was seen: where a sensible player and where every habit would have gone. */
export interface MindTripSeen { readonly day: number; readonly from: number; readonly to: number; readonly fits: readonly boolean[]; readonly said: readonly boolean[] }

export class MindMemory implements KernelReader {
  /** Your trips, the oldest first. */
  readonly trips: MindTripSeen[] = [];
  /** How this rival learns: its character and its level decide. */
  recall: MindRecall = MIND_RECALL;
  /** How strongly the trips speak for each habit, against a player who goes where most waits; every day a little less. */
  private readonly speaks = new Float64Array(MIND_ROADS.length);
  private next: number[] = [];
  private usual = -1;
  private from = -1;
  /** `of` = the side whose trips it watches. */
  constructor(private readonly of: KernelSeat = 0) {}

  start(s: KernelState | null): void { this.trips.length = 0; this.speaks.fill(0); this.next = []; if (s) this.look(s); }

  read({ state, outcome: out, night, entry }: KernelStep): void {
    if (out?.ok && out.seat === this.of) { if (out.move.t === 'travel') this.went(state.day, out.move.to); this.look(state); }
    if (entry[0] === 'o') this.look(state); // something outside the rulebook changed the match
    if (night) { for (let i = 0; i < this.speaks.length; i++) this.speaks[i] *= this.recall.fade; this.look(state); }
  }

  /** Where would you go next: by judgement, and by every habit? */
  private look(s: KernelState): void {
    this.from = s.sides[this.of].region;
    this.next = MIND_ROADS.map(road => mindRoadTo(s, this.of, road));
    this.usual = mindNextTrip(s, this.of);
  }

  private went(day: number, to: number): void {
    const { firm, own } = this.recall, others = 1 / (MIND_COAST.length - 1), plain = own * (to === this.usual ? 1 : 0) + (1 - own) * others;
    this.next.forEach((region, i) => { if (region >= 0) this.speaks[i] += Math.log(((to === region ? firm : 0) + (1 - firm) * plain) / plain); });
    this.trips.push({ day, from: this.from, to, fits: this.next.map(region => region === to), said: this.next.map(region => region >= 0) });
  }

  /** How sure it is of every habit, 0 to 1; what is missing to 1 speaks for a player without one. */
  sure(): number[] {
    const odds = Array.from(this.speaks, x => Math.exp(Math.min(50, x)) / this.recall.doubt), all = odds.reduce((a, b) => a + b, 1);
    return odds.map(x => x / all);
  }

  /** The habit it counts on, how sure it is, and how many of your last trips fitted. Null while it sees none. */
  habit(): { readonly road: MindRoad; readonly sure: number; readonly hits: number; readonly trips: number } | null {
    const sure = this.sure(), best = sure.reduce((top, x, i) => (x > sure[top] ? i : top), 0);
    if (sure[best] < this.recall.sure) return null;
    const last = this.trips.filter(trip => trip.said[best]).slice(-8);
    return { road: MIND_ROADS[best], sure: sure[best], hits: last.filter(trip => trip.fits[best]).length, trips: last.length };
  }
}

/** Where a sensible player would go next from here, even if it would rather stay for now; -1 when nothing is worth a trip. */
export function mindNextTrip(s: KernelState, seat: KernelSeat): number {
  const side = s.sides[seat], t = s.rules.tables, style = MIND_STEADY, trip = side.who.talents.stride && side.trips < 1 ? 0 : 1;
  mindSurvey(s, seat, style, side.abilityLeft >= 1 ? side.who.talents.sure : 0);
  if (s.rules.contest) mindSurveyMap(s, seat, style, MIND_SOLITARY);
  let go = -1, rate = 0;
  for (let r = 0; r < t.regions.length; r++) {
    if (r === side.region) continue;
    const fare = kernelFare(s, seat, r);
    if (fare > side.cash) continue;
    const value = mindTrip(s, seat, r, kernelMeanFind(s, seat, r) - fare, trip, 6, s.rules.contest ? MIND_SOLITARY : null);
    if (value > rate) { rate = value; go = r; }
  }
  return go;
}
