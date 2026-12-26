// <imports> written by `npm run imports`: do not edit this block
import { type KernelSeat, type KernelState } from '../kernel/state';
import { kernelHolder, type KernelMove, kernelStakeLimit } from '../kernel/play';
import { kernelMix } from '../kernel/dice';
import { kernelPrint, type KernelStep } from '../kernel/journal';
import { type KernelReader } from '../kernel/chronicle';
import { MIND_STEADY, type MindStyle } from './forage';
import { MIND_RECALL, MindMemory, type MindRoad } from './memory';
import { MIND_AIMS, MIND_LANDS_OF, type MindAim, mindAims, mindBent } from './campaign';
import { type MindLevel } from './forecast';
import { mindPlans, mindRivalMind, type MindRivalMind } from './rival';
// </imports>
// What the rival carries through a match: what it remembers of you, what it is after, what it has said and what you have said.
// It reads the journal and nothing else, so the same match always leads to the same notes, also after a save was loaded. None
// of it changes odds, prices or cash. What it says is made of these notes; only a campaign it announces may be a bluff.

/** What a character is like. It has the same odds, prices and cash as you would have: only its goals and its memory are its own. */
export interface MindManner {
  /** What it likes to set out for, in its largest stakes: a campaign it likes may be worth so much less. */
  readonly likes: Readonly<Partial<Record<MindAim, number>>>;
  /** After so many days a memory of your trips counts half, and how sure it has to be before it counts on a habit. */
  readonly half: number;
  readonly sure: number;
  /** How much more a region counts after you took it from it; that fades within a week. 1 = it bears no grudge. */
  readonly grudge: number;
}
const MIND_PLAIN: MindManner = { likes: {}, half: 5, sure: MIND_RECALL.sure, grudge: 1 };
export const MIND_MANNERS: Readonly<Record<string, MindManner>> = {
  Tourist: { ...MIND_PLAIN, likes: { star: 8 }, grudge: 1.5 },
  Businessman: { ...MIND_PLAIN, likes: { income: 8 } },
  Explorer: { ...MIND_PLAIN, likes: { east: 8, southeast: 8, south: 8, west: 8, north: 8 } },
  Scientist: { ...MIND_PLAIN, likes: { shadow: 8 }, half: 12, sure: 0.75 }
};
export const mindManner = (s: KernelState, seat: KernelSeat): MindManner => MIND_MANNERS[s.sides[seat].who.name] ?? MIND_PLAIN;

/** Something the rival says, with the facts it is made of. */
export type MindRemark =
  /** It announces a campaign. `star` = the star region of that day. Whether it is true is not said, and no screen may hint at it. */
  | { readonly kind: 'aim'; readonly day: number; readonly aim: MindAim; readonly star: number }
  /** It has seen a habit of yours: `hits` of your last `trips` trips fit it. */
  | { readonly kind: 'habit'; readonly day: number; readonly road: MindRoad; readonly hits: number; readonly trips: number }
  /** You took this region from it, and it is coming back for it. */
  | { readonly kind: 'grudge'; readonly day: number; readonly region: number }
  /** You said you would go there and did not. */
  | { readonly kind: 'broken'; readonly day: number; readonly region: number };

/** What it last announced, and what everybody could see since: how many of its moves fit that. */
export interface MindClaim { readonly aim: MindAim; readonly day: number; readonly star: number; readonly moves: number; readonly fit: number }
/** Where you said you would go. `kept` = you went there on that day or the next. */
export interface MindTold { readonly region: number; readonly day: number; readonly kept: boolean | null }

/** How it takes your announcements: `kept` of `told` before it has heard any, and from which share on it believes the next one. */
const MIND_TRUST = { kept: 2, told: 3, believes: 0.5 };
/** A grudge fades by half in this many days and is gone after a week. */
const MIND_GRUDGE = { half: 3, days: 7 };

/** Does a move fit an announced campaign? Judged by what everybody sees at that moment. */
export function mindFits(s: KernelState, seat: KernelSeat, move: KernelMove, aim: MindAim, star: number): boolean {
  const here = s.sides[seat].region, land = MIND_LANDS_OF[aim], other = s.sides[seat === 0 ? 1 : 0];
  if (land) return land.includes(here);
  if (aim === 'star') return here === star;
  if (aim === 'shadow') return here === other.region || other.influence[here] > s.sides[seat].influence[here];
  return aim === 'income' ? move.t === 'back' || move.t === 'invest' : move.t === 'challenge' || move.t === 'travel';
}

export class MindNotes implements KernelReader {
  readonly memory: MindMemory;
  /** What it is after and since which day. Only the rival knows. */
  aim: MindAim | null = null;
  since = 0;
  /** The region you took from it last, and when. */
  taken: { readonly region: number; readonly day: number } | null = null;
  /** What it said, the oldest first, and what it last announced. */
  readonly said: MindRemark[] = [];
  claim: MindClaim | null = null;
  /** What you announced, the oldest first. */
  readonly told: MindTold[] = [];
  private season = -1;
  /** The region of a word you broke since last morning. */
  private broke = -1;
  private held: ReadonlyArray<0 | 1 | null> = [];
  private known: string | null = null;
  private on = false;
  private first = '';
  /** `level` may change between matches, never within one. */
  constructor(private readonly level: MindLevel | (() => MindLevel), private readonly seat: KernelSeat = 1) { this.memory = new MindMemory(seat === 0 ? 1 : 0); }
  private get plays(): MindLevel { return typeof this.level === 'function' ? this.level() : this.level; }
  private mind(s: KernelState): MindRivalMind { return mindRivalMind(s, this.plays); }

  start(s: KernelState | null): void {
    // The first move of a match begins its journal, and with it these notes. What was thought about that morning before the move still holds.
    if (s && this.first !== '' && this.first === this.name(s)) { this.first = ''; return; }
    this.aim = this.taken = this.claim = this.known = null; this.since = 0; this.season = this.broke = -1; this.held = []; this.said.length = this.told.length = 0;
    this.on = s !== null && s.rules.duel && mindPlans(s);
    if (s) { const { half, sure } = mindManner(s, this.seat), span = half * this.mind(s).recalls; this.memory.recall = { ...MIND_RECALL, fade: span > 0 ? 0.5 ** (1 / span) : 0, sure }; }
    this.memory.start(this.on ? s : null); this.first = '';
    if (this.on) this.dawn(s!);
  }
  /** Before the first move there is no journal: the match as it stands is its own beginning. */
  begins(s: KernelState): void { const name = this.name(s); if (this.first !== name) { this.start(s); this.first = name; } }
  private name(s: KernelState): string { return `${this.plays} ${kernelPrint(s)}`; }

  read(step: KernelStep): void {
    if (!this.on) return;
    const { state: s, outcome: out, entry } = step, you: KernelSeat = this.seat === 0 ? 1 : 0;
    this.memory.read(step);
    if (out?.ok && out.seat === this.seat && this.claim && out.actions > 0) this.claim = { ...this.claim, moves: this.claim.moves + 1, fit: this.claim.fit + (mindFits(s, this.seat, out.move, this.claim.aim, this.claim.star) ? 1 : 0) };
    if (entry[0] === 's' && entry[1] === you && s.sides[you].region !== entry[2]) { // said twice on one day, the last word counts; said anew on a later day, the old one is broken
      if (this.open()?.day === s.day) this.told.pop(); else this.settle(false);
      this.told.push({ region: entry[2], day: s.day, kept: null });
    }
    if (this.open()?.region === s.sides[you].region) this.settle(true);
    if (step.night) this.dawn(s);
  }

  /** Your announcement that is neither kept nor broken yet. */
  private open(): MindTold | null { const last = this.told[this.told.length - 1]; return last?.kept === null ? last : null; }
  private settle(kept: boolean): void { const last = this.open(); if (!last) return; this.told[this.told.length - 1] = { ...last, kept }; if (!kept) this.broke = last.region; }

  /** Every morning. A campaign is chosen, and announced, when the season turns, and thought over again when you have taken a region from it. One remark a day at most. */
  private dawn(s: KernelState): void {
    const mind = this.mind(s), manner = mindManner(s, this.seat), { day } = s, held = s.rules.tables.regions.map((_, r) => kernelHolder(s, r)), you = this.seat === 0 ? 1 : 0;
    const lost = held.findIndex((h, r) => h === you && this.held[r] === this.seat), turned = s.chapter !== this.season;
    this.held = held; this.season = s.chapter;
    if (day > (this.open()?.day ?? day) + 1) this.settle(false);
    const broken = this.broke; this.broke = -1;
    if (mind.holds <= 0 || s.over || day >= s.rules.totalDays) return;
    if (lost >= 0) this.taken = { region: lost, day };
    const before = this.aim; if (turned || lost >= 0) this.choose(s, mind, manner, turned);
    if (lost >= 0 && manner.grudge > 1) this.said.push({ kind: 'grudge', day, region: lost });
    else if (this.aim && (turned || this.aim !== before)) this.announce(s, mind);
    else if (mind.recalls > 0) {
      const habit = this.memory.habit(), road = habit ? JSON.stringify(habit.road) : null;
      if (habit && road !== this.known) { this.known = road; this.said.push({ kind: 'habit', day, road: habit.road, hits: habit.hits, trips: habit.trips }); }
      else if (broken >= 0) this.said.push({ kind: 'broken', day, region: broken });
    }
  }

  private choose(s: KernelState, mind: MindRivalMind, manner: MindManner, turned: boolean): void {
    const unit = kernelStakeLimit(s, this.seat, 0);
    const worth = mindAims(s, this.seat, mind.style, this.expects(s)).map((x, i) => x / unit + (manner.likes[MIND_AIMS[i]] ?? 0) + (!turned && MIND_AIMS[i] === this.aim ? mind.holds : 0));
    const best = MIND_AIMS[worth.indexOf(Math.max(...worth))];
    if (best !== this.aim) { this.aim = best; this.since = s.day; }
  }

  /** It says what it is after; on the upper levels that is sometimes a bluff. The number behind it comes from what lies on the table, not from the match's dice. */
  private announce(s: KernelState, mind: MindRivalMind): void {
    const [a, b] = s.sides, seen = s.skies.reduce((n, sky) => n * 5 + sky.weather, (s.star + 1) * 9 + (s.asked ? s.asked.region + 1 : 0)); // the outlook differs from match to match, so nobody learns by heart when it bluffs on day one
    const number = kernelMix(s.day * 64 + a.region * 8 + b.region, Math.round(a.cash), Math.round(b.cash), seen), own = this.aim!, lands = MIND_AIMS.filter(aim => aim !== own && MIND_LANDS_OF[aim]);
    const shared = (aim: MindAim): number => (MIND_LANDS_OF[aim] ?? []).filter(r => MIND_LANDS_OF[own]?.includes(r)).length, few = Math.min(...lands.map(shared)), false_ = lands.filter(aim => shared(aim) === few);
    const aim = number % 1000 < mind.bluffs * 1000 ? false_[Math.floor(number / 1000) % false_.length] : own;
    this.claim = { aim, day: s.day, star: s.star, moves: 0, fit: 0 };
    this.said.push({ kind: 'aim', day: s.day, aim, star: s.star });
  }

  /** The share of your announcements it has learned to count on. */
  trust(): number { const done = this.told.filter(x => x.kept !== null); return (done.filter(x => x.kept).length + MIND_TRUST.kept) / (done.length + MIND_TRUST.told); }

  /** How it expects you to play: like a steady player; where you said you would go, when it believes you; else on the road your habit takes, when it has seen one. */
  expects(s: KernelState): MindStyle {
    if (this.mind(s).recalls <= 0) return MIND_STEADY;
    const last = this.open();
    if (last && s.day <= last.day + 1 && this.trust() >= MIND_TRUST.believes) return { ...MIND_STEADY, road: { by: 'home', region: last.region } };
    const habit = this.memory.habit(); return habit ? { ...MIND_STEADY, road: habit.road } : MIND_STEADY;
  }

  /** Its own way to judge: bent towards its campaign, and towards a region you took from it. */
  bent(s: KernelState, style: MindStyle): MindStyle {
    const bent = mindBent(s, this.seat, this.aim, style), ago = this.taken ? s.day - this.taken.day : Infinity, more = mindManner(s, this.seat).grudge - 1;
    if (more <= 0 || ago > MIND_GRUDGE.days || kernelHolder(s, this.taken!.region) === this.seat) return bent;
    const taste = (bent.taste ?? s.rules.tables.regions.map(() => 1)).slice(); taste[this.taken!.region] *= 1 + more * 0.5 ** (ago / MIND_GRUDGE.half);
    return { ...bent, taste };
  }
}
