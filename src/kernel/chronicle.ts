// <imports> written by `npm run imports`: do not edit this block
import { type KernelAsked, kernelCopy, type KernelGoal, type KernelSeat, type KernelState } from './state';
import { kernelDecision } from './decisions';
import { kernelActionsLeft, kernelBusinessPrice, kernelGoalValue, kernelHolder, type KernelOutcome } from './play';
import { type KernelNight } from './night';
import { type KernelBy, type KernelJournal, KernelReplayer, type KernelStep } from './journal';
// </imports>
// What the journal of a match tells: the lead after every day, who won which site and when, and what both sides' results
// came from. It plays the journal again and only adds up, so it cannot disagree with the match. Every screen that looks
// back asks here: the lead chart, "Why am I behind?", the recap.

/**
 * One move as it went. `day` is the day it was made on, `by` who made it: the player's own hand, the Co-Pilot in the player's place, or the rival.
 * What changes later is kept with it: `asked` = the decision an answer belongs to, `step` = how far a purchase built its business.
 */
export interface KernelPast { readonly day: number; readonly out: KernelOutcome; readonly by: KernelBy; readonly asked?: KernelAsked; readonly step?: number }

/** A region that changed hands: on which day, who holds it since and who held it before (null = nobody), and by which move. `out` is null when it happened overnight, as influence faded; `asked` = the title of the region's decision when the move answered one. */
export interface KernelHold { readonly day: number; readonly region: number; readonly holder: KernelSeat | null; readonly had: KernelSeat | null; readonly out: KernelOutcome | null; readonly asked: string }

/** Somebody who reads along while a chronicle is written: the match's first morning (null = there is no match yet), then every step. */
export interface KernelReader { start(s: KernelState | null): void; read(step: KernelStep): void }

/** The same match with its values counted by another goal: a tour or a scenario is not decided by the score, and its screens speak of money. */
export const kernelCounted = (s: KernelState, goal: KernelGoal | null): KernelState => (goal === null || s.rules.goal === goal ? s : { ...s, rules: { ...s.rules, goal } });

export class KernelChronicle {
  private replayer: KernelReplayer | null = null;
  /** What values are counted in, or null for the goal of the match. */
  private counts: KernelGoal | null = null;
  /** Both sides' value on the match goal: at the start, then at the end of every day played. */
  readonly values: Array<readonly [number, number]> = [];
  readonly moves: KernelPast[] = [];
  /** What every night brought, in order. */
  readonly nights: KernelNight[] = [];
  /** Every change of a region's holder, in order. */
  readonly holds: KernelHold[] = [];
  private holding: Array<KernelSeat | null> = [];
  /** Days the human ended with actions left. */
  readonly unused: Array<{ readonly day: number; readonly actions: number }> = [];
  /** Both sides' cash on the first morning. */
  readonly cash: [number, number] = [0, 0];
  /** The match as it was then. */
  first: KernelState | null = null;
  /** The match as it stood last evening, before the night changed the weather and the prices. Null on the first day. */
  evening: KernelState | null = null;
  /** The match as it stood this morning, after the night and before the first move of the day. Null on the first day. */
  dawn: KernelState | null = null;
  private dusk: KernelState | null = null;
  /** Per side, on the match goal: what its attempts were worth when they were made, and what the dice added to that. */
  readonly tried: [number, number] = [0, 0];
  readonly luck: [number, number] = [0, 0];
  /** Per side, in a contested match for money: what regions and businesses paid so far, less what holding and buying them cost. */
  readonly land: [number, number] = [0, 0];
  /** Whether the last `follow` came to the end of the journal. */
  whole = true;
  /** True while every night of the replay landed where the match did. */
  agrees = true;
  private readonly readers: readonly KernelReader[];
  constructor(...readers: readonly KernelReader[]) { this.readers = readers; }

  /** Brings the chronicle up to the end of this journal. Another match starts it anew; the same match only adds what is new. `enough` ends this go early, for somebody who reads a long match a little at a time (`whole` = nothing is left). */
  follow(journal: KernelJournal | null, counts: KernelGoal | null = null, enough: () => boolean = () => false): this {
    this.whole = true;
    if (!journal) { if (this.replayer) this.clear(null); return this; }
    if (counts !== this.counts) { this.counts = counts; this.replayer = null; }
    if (!this.replayer?.follows(journal)) this.clear(new KernelReplayer(journal));
    try { this.replayer!.play(journal, step => { this.note(step); return enough(); }); this.whole = this.replayer!.left(journal) === 0; }
    catch { this.agrees = false; } // a journal somebody edited: what was read so far stays
    return this;
  }

  /** The last win at a site, by either side or by one. */
  winner(site: number, seat?: KernelSeat): { readonly seat: KernelSeat; readonly day: number } | null {
    for (let i = this.moves.length - 1; i >= 0; i--) {
      const { day, out } = this.moves[i];
      if (out.won === true && out.move.t === 'challenge' && out.move.site === site && (seat === undefined || out.seat === seat)) return { seat: out.seat, day };
    }
    return null;
  }

  private clear(replayer: KernelReplayer | null): void {
    this.replayer = replayer;
    this.values.length = 0; this.moves.length = 0; this.nights.length = 0; this.unused.length = 0; this.holds.length = 0;
    this.tried[0] = this.tried[1] = this.luck[0] = this.luck[1] = this.land[0] = this.land[1] = 0;
    this.agrees = true;
    const begun = replayer ? kernelCounted(replayer.state, this.counts) : null;
    this.first = begun ? kernelCopy(begun) : null;
    this.holding = begun ? begun.rules.tables.regions.map((_, region) => kernelHolder(begun, region)) : [];
    this.evening = this.dawn = this.dusk = null;
    if (replayer) { this.values.push(kernelStanding(begun!)); this.cash[0] = replayer.state.sides[0].cash; this.cash[1] = replayer.state.sides[1].cash; }
    for (const reader of this.readers) reader.start(begun);
  }

  private note(raw: KernelStep): void {
    const step = this.counts === null ? raw : { ...raw, state: kernelCounted(raw.state, this.counts) }, { state: s, outcome: out, night, entry } = step;
    if (entry[0] === 'e') this.dusk = kernelCopy(s);
    if (entry[0] === 'e' && entry[1] === 0 && s.rules.limited) { const left = kernelActionsLeft(s, 0); if (left >= 1) this.unused.push({ day: s.day, actions: Math.floor(left) }); }
    if (out?.ok) {
      this.moves.push({ day: s.day, out, by: entry[0] === 'm' ? entry[1] : 'hand', ...(out.move.t === 'decide' && s.asked ? { asked: s.asked } : {}), ...(out.move.t === 'invest' && s.rules.contest ? { step: s.levels[out.move.region] } : {}) });
      if (out.move.t === 'challenge') {
        const [worth, paid] = kernelAttemptOn(s, out);
        this.tried[out.seat] += worth;
        this.luck[out.seat] += paid - worth;
      }
      this.land[out.seat] += kernelLandCost(s, out);
    }
    if (night?.land && (s.rules.goal === 'money' || s.rules.goal === 'netWorth')) { this.land[0] += night.land[0]; this.land[1] += night.land[1]; }
    for (let region = 0; region < this.holding.length; region++) {
      const holder = kernelHolder(s, region), had = this.holding[region]!;
      if (holder === had) continue;
      this.holds.push({ day: s.day, region, holder, had, out: out?.ok ? out : null, asked: out?.move.t === 'decide' && s.asked ? kernelDecision(s.asked).title : '' }); this.holding[region] = holder;
    }
    if (night) { this.evening = this.dusk; this.dawn = kernelCopy(s); this.nights.push(night); this.values.push(kernelStanding(s)); if (step.agrees === false) this.agrees = false; }
    for (const reader of this.readers) reader.read(step);
  }
}

const kernelStanding = (s: KernelState): readonly [number, number] => [kernelGoalValue(s, 0, s.rules.goal), kernelGoalValue(s, 1, s.rules.goal)];

/** What an attempt was worth before the dice fell, and what it brought, in the unit the match is decided on. */
function kernelAttemptOn(s: KernelState, out: KernelOutcome): readonly [number, number] {
  if (s.rules.goal === 'regions' || out.move.t !== 'challenge') return [0, 0];
  if (s.rules.goal === 'challenges') { const points = s.rules.tables.sites[out.move.site].points; return [(out.chance ?? 0) * points, out.won ? points : 0]; }
  return [out.expected, out.cash];
}

/** What putting money into the map takes off the value a match for money is decided on. A business still counts for net worth. */
function kernelLandCost(s: KernelState, out: KernelOutcome): number {
  const { move } = out;
  if (!(s.rules.contest || (s.rules.assets && move.t === 'invest')) || (s.rules.goal !== 'money' && s.rules.goal !== 'netWorth')) return 0;
  return move.t === 'invest' ? out.cash + (s.rules.goal === 'netWorth' ? kernelBusinessPrice(s, move.region) : 0) : move.t === 'back' || move.t === 'stake' || move.t === 'decide' ? out.cash : 0;
}

export interface KernelReasons {
  readonly lead: number;
  readonly luck: number;
  readonly tried: number;
  /** Regions, businesses and decisions in a contested match, businesses under the older rule; 0 in every other. */
  readonly land: number;
  /** Everything else: trips, goods, wages, loans, and the cash the two began with. */
  readonly rest: number;
}

/** Why the human leads or trails. The parts add up to the lead exactly. */
export function kernelReasons(past: KernelChronicle, s: KernelState): KernelReasons {
  const [mine, theirs] = kernelStanding(s), lead = mine - theirs, luck = past.luck[0] - past.luck[1], tried = past.tried[0] - past.tried[1], land = past.land[0] - past.land[1];
  return { lead, luck, tried, land, rest: lead - luck - tried - land };
}
