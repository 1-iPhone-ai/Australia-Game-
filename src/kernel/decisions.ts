// <imports> written by `npm run imports`: do not edit this block
import { fmtMoney } from '../game/data/foundations-v99';
import { kernelEvent, type KernelEvent, type KernelTables } from './tables';
import { type KernelAsked, kernelChapterOn, kernelRise, type KernelSeat, type KernelState } from './state';
import { kernelRegionName } from './play';
// </imports>
// Decisions. Once in every chapter something happens on a contested map that asks both sides for an answer, on a day that
// both can see coming. An option changes something the rulebook counts, at once, or it is not offered. Answering takes no
// action of its own, and nobody has to: without an answer nothing changes.

/** What an option does. Money is counted in shares of what a decision of the chapter is about (`KernelContest.decide`). */
export interface KernelDeed {
  /** Money received, or paid when it is below 0. */
  readonly cash?: number;
  /** One more action today, or one that this takes. */
  readonly actions?: 1 | -1;
  /** Influence for this side in the region of the decision and in the second one, and influence the other side gains there. */
  readonly here?: number;
  readonly there?: number;
  readonly theirsHere?: number;
  readonly theirsThere?: number;
  /** Points of strength, charisma, luck and intelligence. */
  readonly stats?: readonly [number, number, number, number];
  /** Something that begins in the region today, for both sides (KERNEL_DECISION_EVENTS). */
  readonly event?: string;
  /** The region becomes the star region until the chapter turns. */
  readonly star?: true;
  /** This side is in the region at once, without a fare and without an action. */
  readonly ride?: true;
}

/** A kind of decision. {R} is its region, {Q} the second one. An entry never changes once a version with it is out, because running matches look it up here. */
export interface KernelDecision {
  readonly id: string;
  readonly title: string;
  readonly story: string;
  readonly regions: readonly string[];
  /** It is about two regions of the list. */
  readonly pair?: true;
  /** It is only asked under rules that have a star region. */
  readonly star?: true;
  readonly options: readonly { readonly label: string; readonly deed: KernelDeed }[];
}

export const KERNEL_DECISIONS: readonly KernelDecision[] = [
  {
    id: 'harbour', title: 'Storm damage at the harbour', story: 'A storm has torn up the harbour of {R}. It has to be repaired today.', regions: ['NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'],
    options: [{ label: 'Pay for the repairs', deed: { cash: -1.8, here: 2 } }, { label: 'Send your crew', deed: { actions: -1, here: 2 } }, { label: 'Sell them the material', deed: { cash: 2.4, theirsHere: 1 } }]
  },
  {
    id: 'river', title: 'Water for two regions', story: 'It has hardly rained, and the river cannot give both {R} and {Q} enough water.', regions: ['NSW', 'SA', 'VIC'], pair: true,
    options: [{ label: 'Speak up for {R}', deed: { here: 2, theirsThere: 1 } }, { label: 'Speak up for {Q}', deed: { there: 2, theirsHere: 1 } }, { label: 'Sell your own water', deed: { cash: 1.8 } }]
  },
  {
    id: 'film', title: 'A film crew in town', story: 'A film crew works in {R} for three days and looks for help.', regions: ['NT', 'QLD', 'SA', 'TAS', 'WA'],
    options: [{ label: 'Be their guide', deed: { actions: -1, cash: 3.4 } }, { label: 'Let them film for free', deed: { here: 1 } }, { label: 'Pay for a street party', deed: { cash: -0.5, here: 1, event: 'party' } }]
  },
  {
    id: 'airline', title: 'A new airline', story: 'A new airline flies to {R} and wants to be talked about.', regions: ['NT', 'QLD', 'SA', 'TAS', 'WA'],
    options: [{ label: 'Take the first flight', deed: { here: 1, ride: true } }, { label: 'Advertise for them', deed: { cash: 1.2 } }, { label: 'Pay for cheap seats', deed: { cash: -0.2, here: 1, event: 'flights' } }]
  },
  {
    id: 'games', title: 'A host for the national games', story: 'The national games need a host, and {R} would like to be it. The region that hosts them is the star region.', regions: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'], star: true,
    options: [{ label: 'Support the bid', deed: { here: 1, star: true } }, { label: 'Send a team', deed: { actions: -1, here: 2 } }, { label: 'Sell tickets', deed: { cash: 1.3 } }]
  },
  {
    id: 'friend', title: 'An old friend owes you a favour', story: 'An old friend from {R} is in town and asks what you need.', regions: ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'],
    options: [{ label: 'Ask for money', deed: { cash: 3 } }, { label: 'Ask for a helping hand', deed: { actions: 1 } }, { label: 'Ask for a good word in {R}', deed: { here: 2 } }]
  },
  {
    id: 'course', title: 'A free place on a course', story: 'The sports institute in {R} has a free place for each of you.', regions: ['ACT'],
    options: [{ label: 'Train with the athletes', deed: { cash: -0.8, stats: [2, 0, 1, 0] } }, { label: 'Listen to the lectures', deed: { stats: [0, 2, 0, 2] } }, { label: 'Give a talk yourself', deed: { cash: 0.6, here: 1 } }]
  }
];

/** What an option can begin in its region, as the live match keeps an event. */
export const KERNEL_DECISION_EVENTS: Readonly<Record<string, { readonly name: string; readonly duration: number; readonly effect: Readonly<Record<string, unknown>>; readonly description: string }>> = {
  party: { name: 'Street Party', duration: 3, effect: { challengeBonus: { social: 0.15, wildlife: 0.15 } }, description: 'The whole town is on its feet' },
  flights: { name: 'Cheap Seats', duration: 3, effect: { travelCost: 0.5 }, description: 'A new airline fills its first planes' }
};

/** Today's decision, or null. */
export const kernelAsked = (s: KernelState): KernelAsked | null => (s.asked && s.asked.day === s.day ? s.asked : null);
/** A text of a decision with the names of its regions. */
export const kernelDecisionText = (text: string, asked: KernelAsked, name: (region: number) => string): string => text.replace('{R}', name(asked.region)).replace('{Q}', asked.other >= 0 ? name(asked.other) : '');
export const kernelDecision = (asked: KernelAsked): KernelDecision => KERNEL_DECISIONS.find(one => one.id === asked.kind)!;
/** What an option brings or takes in dollars. */
export const kernelDeedCash = (s: KernelState, deed: KernelDeed): number => (deed.cash === undefined ? 0 : Math.round((kernelRise(s.rules, s.rules.contest!.decide, s.chapter) * deed.cash) / 10) * 10);

/** Rolls the decision of the chapter that begins today: which one, where, and on its third, fourth or fifth day. No kind comes twice in a match. */
export function kernelAskLater(s: KernelState, roll: () => number): void {
  const c = s.rules.contest, t = s.rules.tables, seen = s.asked ? [...s.asked.seen, s.asked.kind] : [];
  s.asked = undefined;
  if (!c || kernelRise(s.rules, c.decide, s.chapter) <= 0) return;
  const open = KERNEL_DECISIONS.filter(one => !seen.includes(one.id) && (!one.star || c.star > 1)), pick = (n: number): number => Math.min(n - 1, Math.floor(roll() * n));
  if (open.length === 0) return;
  const kind = open[pick(open.length)], places = kind.regions.map(code => t.regionOf[code]).filter(r => !kind.star || r !== s.star), at = pick(places.length);
  const others = kind.pair ? places.filter((_, i) => i !== at) : [], other = others.length > 0 ? others[pick(others.length)] : -1;
  const day = s.day + 2 + pick(3);
  if (day < s.rules.totalDays && kernelChapterOn(s.rules, day) === s.chapter) s.asked = { kind: kind.id, region: places[at], other, day, seen };
}

/** An event an option begins. */
export function kernelDecisionEvent(t: KernelTables, id: string, region: number): KernelEvent {
  const event = KERNEL_DECISION_EVENTS[id];
  return kernelEvent({ id: `decision_${id}`, ...event, region: t.regions[region] }, t, event.duration);
}

/** Why an option changes nothing at the moment, or null. Such an option is not offered. */
export function kernelDeedIdle(s: KernelState, seat: KernelSeat, deed: KernelDeed, asked: KernelAsked): string | null {
  const side = s.sides[seat], name = (): string => kernelRegionName(s.rules.tables, asked.region);
  if (deed.ride && side.region === asked.region) return `${seat === 0 ? 'You are' : `${side.who.name} is`} in ${name()} already.`;
  if (deed.star && s.star === asked.region) return `${name()} is the star region already.`;
  if (deed.event !== undefined && s.events.some(e => e.id === `decision_${deed.event}` && e.region === asked.region)) return 'That is going on already.';
  return deed.actions === 1 && !s.rules.limited ? 'Actions are not limited in this match.' : null;
}

/** Does what an option says, except for the action it may take. Nothing about it is left to the dice. */
export function kernelDoDeed(s: KernelState, seat: KernelSeat, deed: KernelDeed, asked: KernelAsked): void {
  const t = s.rules.tables, side = s.sides[seat], other: KernelSeat = seat === 0 ? 1 : 0, byStake = s.rules.contest!.lead <= 0;
  const gain = (who: KernelSeat, region: number, points = 0): void => { // where money decides who holds a region, influence is money staked there in a side's name
    if (points === 0 || region < 0) return;
    if (byStake) s.stakes[who * t.regions.length + region] += Math.round((kernelRise(s.rules, s.rules.contest!.decide, s.chapter) * points) / 2);
    else s.sides[who].influence[region] += points;
  };
  side.cash += kernelDeedCash(s, deed);
  if (deed.actions === 1) side.granted += 1;
  gain(seat, asked.region, deed.here); gain(seat, asked.other, deed.there); gain(other, asked.region, deed.theirsHere); gain(other, asked.other, deed.theirsThere);
  if (deed.stats) side.stats = side.stats.map((value, i) => value + deed.stats![i]);
  if (deed.event !== undefined) s.events = [...s.events, kernelDecisionEvent(t, deed.event, asked.region)];
  if (deed.star) s.star = asked.region;
  if (deed.ride) { side.region = asked.region; side.visited |= 1 << asked.region; }
}

/** What an option does, in short phrases: "−$400", "2 influence in Queensland". `name` says how the regions are called on the screen that asks. */
export function kernelDeedWords(s: KernelState, seat: KernelSeat, deed: KernelDeed, asked: KernelAsked, name: (region: number) => string): string[] {
  const out: string[] = [], cash = kernelDeedCash(s, deed), byStake = s.rules.contest!.lead <= 0, them = seat === 0 ? s.sides[1].who.name : 'you', stats = ['strength', 'charisma', 'luck', 'intelligence'];
  const held = (points: number, region: number): string => (byStake ? `${fmtMoney(Math.round((kernelRise(s.rules, s.rules.contest!.decide, s.chapter) * points) / 2))} staked in ${name(region)}` : `${points} influence in ${name(region)}`);
  if (cash < 0) out.push(`pay ${fmtMoney(-cash)}`); else if (cash > 0) out.push(`receive ${fmtMoney(cash)}`);
  if (deed.actions === -1) out.push('it takes 1 action'); else if (deed.actions === 1) out.push('one more action today');
  if (deed.here) out.push(`+${held(deed.here, asked.region)}`);
  if (deed.there) out.push(`+${held(deed.there, asked.other)}`);
  if (deed.theirsHere) out.push(`${them} ${them === 'you' ? 'gain' : 'gains'} ${held(deed.theirsHere, asked.region)}`);
  if (deed.theirsThere) out.push(`${them} ${them === 'you' ? 'gain' : 'gains'} ${held(deed.theirsThere, asked.other)}`);
  if (deed.stats) out.push(...deed.stats.flatMap((points, i) => (points > 0 ? [`+${points} ${stats[i]}`] : [])));
  if (deed.event === 'party') out.push(`social and wildlife sites in ${name(asked.region)} 15 points easier for three days, for both`);
  if (deed.event === 'flights') out.push(`trips to ${name(asked.region)} at half price for three days, for both`);
  if (deed.star) out.push(`${name(asked.region)} becomes the star region and pays double`);
  if (deed.ride) out.push(`you are in ${name(asked.region)} at once, free and without an action`);
  return out;
}
