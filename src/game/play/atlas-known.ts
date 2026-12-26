// <imports> written by `npm run imports`: do not edit this block
import { gameStorage, type GameStorage } from '../core/second-home';
import { type AtlasRow } from '../../atlas/types';
import { kernelRecord } from '../../kernel/tables';
import { type KernelState } from '../../kernel/state';
import { type KernelMove } from '../../kernel/play';
import { type KernelStep } from '../../kernel/journal';
import { type KernelReader } from '../../kernel/chronicle';
import { atlasCash, atlasMany, atlasStakes, atlasTens, atlasWeighs } from './atlas-quotes';
import { PILOT_DRAFT, type PilotDraft } from './atlas-pilot';
// </imports>
// ============================================================================
// WHAT THE CO-PILOT KNOWS ABOUT YOU
// ============================================================================
// Five habits, worked out from the moves of finished matches: whether you stake less or more than usual, how low you let your
// cash go, what you use your actions for, how often you ask, and how many days you hand over. They set where things begin (the
// first stake, the cash that stays when the Co-Pilot plays, how long a reason is), nothing else, and everything
// can still be changed. A match gets its own copy when it starts, so the same match and the same choices always give the
// same advice. All of it stays on this device, can be read in the settings, and is gone after "Forget it".
// ============================================================================

export const KNOWN_STORAGE_KEY = 'aussie-adventure.v120.knows-you';
export type KnownKind = 'sites' | 'trips' | 'goods' | 'regions' | 'wages';
export const KNOWN_KINDS: readonly KnownKind[] = ['sites', 'trips', 'goods', 'regions', 'wages'];
const KNOWN_NAMES: Readonly<Record<KnownKind, string>> = { sites: 'sites', trips: 'trips', goods: 'goods and the workshop', regions: 'regions and businesses', wages: 'wages' };
/** Which moves use an action, and for what. Selling, loans and extra actions say nothing about what somebody likes. */
const KNOWN_OF: Readonly<Partial<Record<KernelMove['t'], KnownKind>>> = { challenge: 'sites', travel: 'trips', buy: 'goods', craft: 'goods', stake: 'regions', back: 'regions', invest: 'regions', work: 'wages' };

export interface Known {
  readonly version: 1;
  /** Finished matches it comes from. */
  readonly matches: number;
  /** How often an attempt is made with more than the usual stake, less how often with a smaller one, each where there was a choice: −1 to 1. null = they have hardly played themselves. */
  readonly stake: number | null;
  /** The least cash they let themselves go down to in a match, in dollars; null as above. */
  readonly reserve: number | null;
  /** How the actions are divided, as shares; null as above. */
  readonly likes: Readonly<Record<KnownKind, number>> | null;
  /** Questions asked in a match. */
  readonly asks: number;
  /** Days handed over in a match. */
  readonly handed: number;
}
/** What the device keeps: the habits, the limits of the last hand-over, the match that was learned from last, and the questions so far in the one that is being played. */
export interface KnownRecord { readonly known: Known | null; readonly limits: Partial<PilotDraft>; readonly last: string; readonly open: { readonly match: string; readonly asks: number } | null }
export const KNOWN_NOTHING: KnownRecord = { known: null, limits: {}, last: '', open: null };
/** Numbers: a match counts for at least one part in `span`; from `enough` matches on the habits are used; from `clear` on somebody stakes less or more than usual; at most `most` of the cash and `rich` dollars are kept as a reserve; `same` = options from this share of the better one on are worth about the same. */
export const KNOWN = { span: 5, enough: 2, clear: 0.4, quiet: 0.5, most: 0.5, rich: 2000, same: 0.85 };

const knownWithin = (value: unknown, least: number, most: number): number => (typeof value === 'number' && Number.isFinite(value) ? Math.max(least, Math.min(most, value)) : 0);
const knownShare = (value: unknown): number => knownWithin(value, 0, 1), knownCount = (value: unknown): number => knownWithin(value, 0, 1000);
export function knownClean(raw: unknown): Known | null {
  const k = kernelRecord(raw), likes = kernelRecord(k.likes);
  if (k.version !== 1 || !(knownCount(k.matches) >= 1)) return null;
  return { version: 1, matches: Math.floor(knownCount(k.matches)), stake: k.stake === null ? null : knownWithin(k.stake, -1, 1), reserve: k.reserve === null ? null : knownWithin(k.reserve, 0, KNOWN.rich), likes: k.likes === null ? null : Object.fromEntries(KNOWN_KINDS.map(kind => [kind, knownShare(likes[kind])])) as Record<KnownKind, number>, asks: knownCount(k.asks), handed: knownCount(k.handed) };
}
const knownStore = (): GameStorage | null => gameStorage();
/** What is kept on this device. Storage that is blocked or was edited never stops the game: then nothing is known. */
export function knownRead(storage: Pick<Storage, 'getItem'> | null = knownStore()): KnownRecord {
  try {
    const raw = kernelRecord(JSON.parse(storage?.getItem(KNOWN_STORAGE_KEY) ?? 'null')), limits = kernelRecord(raw.limits), open = kernelRecord(raw.open);
    const kept = Object.fromEntries((['days', 'extra', 'spare', 'chance', 'floor'] as const).filter(key => typeof limits[key] === 'number' && Number.isFinite(limits[key]) && Number(limits[key]) >= 0 && Number(limits[key]) <= 100).map(key => [key, Number(limits[key])]));
    return { known: knownClean(raw.known), limits: { ...kept, ...(typeof limits.borrow === 'boolean' ? { borrow: limits.borrow } : {}), ...(typeof limits.land === 'boolean' ? { land: limits.land } : {}), ...(limits.task === 'play' || limits.task === 'money' ? { task: limits.task } : {}) }, last: typeof raw.last === 'string' ? raw.last.slice(0, 80) : '', open: typeof open.match === 'string' ? { match: open.match.slice(0, 80), asks: knownCount(open.asks) } : null };
  } catch { return KNOWN_NOTHING; }
}
export function knownKeep(record: KnownRecord, storage: Pick<Storage, 'setItem' | 'removeItem'> | null = knownStore()): void {
  try { if (record.known === null && record.last === '' && record.open === null && Object.keys(record.limits).length === 0) storage?.removeItem(KNOWN_STORAGE_KEY); else storage?.setItem(KNOWN_STORAGE_KEY, JSON.stringify(record)); } catch { /* nothing is kept then */ }
}
/** Keeps the limits of a hand-over for the next one. The stake, the region and the sums belong to their moment. */
export function knownHanded({ task, days, extra, spare, borrow, chance, floor, land }: PilotDraft, storage: GameStorage | null = knownStore()): void { knownKeep({ ...knownRead(storage), limits: { ...(task === 'region' ? {} : { task }), days, extra, spare, borrow, chance, floor, land } }, storage); }
/** One more question in this match. */
export function knownAsked(match: string, storage: GameStorage | null = knownStore()): void { const was = knownRead(storage); knownKeep({ ...was, open: { match, asks: (was.open?.match === match ? was.open.asks : 0) + 1 } }, storage); }
/** A match is over: what it said goes into the habits, once. `end` = the same match with the same moves. */
export function knownLearn(match: string, end: string, own: KnownMatch, storage: GameStorage | null = knownStore()): void {
  const was = knownRead(storage);
  if (was.last !== end) knownKeep({ ...was, known: knownAfter(was.known, own, was.open?.match === match ? was.open.asks : 0), last: end, open: null }, storage);
}
export const knownForget = (storage: GameStorage | null = knownStore()): void => { knownKeep(KNOWN_NOTHING, storage); };

/** What one match says. Null = it said nothing about that. */
export interface KnownMatch { readonly stake: number | null; readonly reserve: number | null; readonly likes: Readonly<Record<KnownKind, number>> | null; readonly handed: number }
/** Reads a match along with the journal: only what the player did with their own hand. */
export class KnownReader implements KernelReader {
  private counts = new Map<KnownKind, number>();
  /** The usual stake and the two ends of the buttons, as they were before the move that comes next. */
  private bets: readonly [least: number, usual: number, most: number] = [0, 0, 0];
  /** How often there was a smaller stake than the usual one, and how often it was taken; the same for a larger one. */
  private less = [0, 0]; private more = [0, 0];
  private low = Infinity;
  private handed = 0; private lent = false;
  /** Where the adviser weighs the amount itself there is no usual button, and nothing is learned about stakes. */
  private see(s: KernelState): void { const { options, value } = atlasStakes(s, null); this.bets = atlasWeighs(s) ? [value, value, value] : [options[0], value, options[options.length - 1]]; }
  start(s: KernelState | null): void {
    this.counts = new Map(); this.less = [0, 0]; this.more = [0, 0]; this.low = Infinity; this.handed = 0; this.lent = false;
    if (s) this.see(s);
  }
  read({ state, entry, outcome: out, night }: KernelStep): void {
    const [least, usual, most] = this.bets;
    if (out?.ok && out.seat === 0 && entry[0] === 'm') {
      const { move } = out, kind = KNOWN_OF[move.t];
      if (entry[1] === 'copilot') this.lent ||= kind !== undefined && kind !== 'wages'; // the standing order only sells, repays and works
      else {
        if (kind) this.counts.set(kind, (this.counts.get(kind) ?? 0) + 1);
        const dares = move.t === 'challenge' && (out.chance ?? 0) < 1; // a certain win says nothing about daring
        if (dares && least < usual) { this.less[0]++; if (move.stake < usual) this.less[1]++; }
        if (dares && most > usual) { this.more[0]++; if (move.stake > usual) this.more[1]++; }
        this.low = Math.min(this.low, state.sides[0].cash);
      }
    }
    if (night) { if (this.lent) this.handed++; this.lent = false; }
    if (out?.seat !== 1) this.see(state);
  }
  get match(): KnownMatch {
    const all = [...this.counts.values()].reduce((a, b) => a + b, 0), share = ([could, did]: number[]): number => (could === 0 ? 0 : did / could);
    return { stake: this.less[0] + this.more[0] >= 5 ? share(this.more) - share(this.less) : null, reserve: this.low === Infinity ? null : Math.min(KNOWN.rich, this.low), handed: this.handed, likes: all >= 10 ? Object.fromEntries(KNOWN_KINDS.map(kind => [kind, (this.counts.get(kind) ?? 0) / all])) as Record<KnownKind, number> : null };
  }
}
/** The habits after one more match: about the last five count. */
export function knownAfter(was: Known | null, match: KnownMatch, asks: number): Known {
  const matches = (was?.matches ?? 0) + 1, weight = 1 / Math.min(matches, KNOWN.span), mix = (old: number, now: number): number => old + (now - old) * weight, some = (old: number | null | undefined, now: number | null): number | null => (now === null ? old ?? null : old === null || old === undefined ? now : mix(old, now)), had = was?.likes, likes = match.likes;
  return { version: 1, matches, stake: some(was?.stake, match.stake), reserve: some(was?.reserve, match.reserve), likes: likes && had ? Object.fromEntries(KNOWN_KINDS.map(kind => [kind, mix(had[kind], likes[kind])])) as Record<KnownKind, number> : likes ?? had ?? null, asks: mix(was?.asks ?? asks, asks), handed: mix(was?.handed ?? match.handed, match.handed) };
}

// ---- What it is used for ---------------------------------------------------------------------------------------------

const knownWell = (known: Known | null | undefined): Known | null => (known && known.matches >= KNOWN.enough ? known : null);
const knownLeans = (known: Known | null | undefined): -1 | 0 | 1 => { const k = knownWell(known); return !k || k.stake === null || Math.abs(k.stake) < KNOWN.clear ? 0 : k.stake < 0 ? -1 : 1; };
/** The stake a careful or a bold player begins with: one button below or above the usual one. Null = the usual one. */
export function knownStake(s: KernelState, known: Known | null | undefined): number | null {
  const leans = knownLeans(known);
  if (leans === 0) return null;
  const { options, value } = atlasStakes(s, null), other = options[options.indexOf(value) + leans];
  return other === undefined || other > s.sides[0].cash ? null : other;
}
/** The cash that stays in hand when somebody else plays: what the player never went below, at most half of what there is. */
export function knownReserve(s: KernelState, known: Known | null | undefined): number {
  const k = knownWell(known);
  return k && k.reserve !== null ? Math.floor(Math.min(s.sides[0].cash * KNOWN.most, k.reserve) / 50) * 50 : 0;
}
/** Options in the order of their worth; of those that are worth about the same, the kind the player likes comes first. */
export function knownOrder<T extends { readonly rate: number; readonly move: KernelMove }>(options: readonly T[], known: Known | null | undefined): readonly T[] {
  const likes = knownWell(known)?.likes, out: T[] = [];
  if (!likes) return options;
  const like = ({ move }: T): number => { const kind = KNOWN_OF[move.t]; return kind ? likes[kind] : 0; };
  for (let i = 0; i < options.length;) {
    let j = i + 1;
    while (j < options.length && options[j].rate >= options[i].rate * KNOWN.same) j++;
    out.push(...options.slice(i, j).map((one, n) => ({ one, n })).sort((a, b) => like(b.one) - like(a.one) || a.n - b.n).map(({ one }) => one));
    i = j;
  }
  return out;
}
/** What the form for handing over begins with. */
export const knownDraft = ({ limits }: KnownRecord, older: Partial<PilotDraft> = {}): PilotDraft => ({ ...PILOT_DRAFT, ...(Object.keys(limits).length > 0 ? limits : older) });
/** Who never asks gets the short reason. */
export const knownBrief = (known: Known | null | undefined): boolean => { const k = knownWell(known); return k !== null && k.matches > KNOWN.enough && k.asks < KNOWN.quiet; };
/** The first sentence of a reason. */
export const knownFirst = (text: string): string => /^.*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text;

const knownPart = (share: number): string => (share >= 0.95 ? 'nearly all' : share >= 0.7 ? 'about three quarters' : share >= 0.58 ? 'about two thirds' : share >= 0.42 ? 'about half' : share >= 0.29 ? 'about a third' : share >= 0.17 ? 'about a fifth' : share >= 0.07 ? 'about a tenth' : 'very little');
const knownTimes = (n: number, one: string): string => (n < 0.25 ? '' : atlasMany(Math.max(1, Math.round(n)), one));
/** The five habits, one row each: what it saw, and what it does with it. */
export function knownRows(known: Known): readonly AtlasRow[] {
  const { stake, reserve, likes } = known, [first, second] = [...KNOWN_KINDS].sort((a, b) => (likes?.[b] ?? 0) - (likes?.[a] ?? 0)), used = known.matches >= KNOWN.enough, asks = knownTimes(known.asks, 'question'), handed = knownTimes(known.handed, 'day');
  return [
    ...(stake === null ? [] : [{ key: 'risk', label: 'Risk', text: Math.abs(stake) < KNOWN.clear ? 'Your stakes are the usual ones.' : `You mostly stake ${stake < 0 ? 'less' : 'more'} than usual${used ? `, so the first stake is a ${stake < 0 ? 'smaller' : 'larger'} one` : ''}.` }]),
    ...(reserve === null ? [] : [{ key: 'reserve', label: 'Reserve', text: reserve < 100 ? 'Now and then you use the last of your cash.' : `You hardly ever go below ${atlasCash(atlasTens(reserve))}${used ? '. That much stays in hand when it plays for you, half of your cash at most' : ''}.` }]),
    ...(!likes ? [] : [{ key: 'likes', label: 'What you like', text: `Mostly ${KNOWN_NAMES[first]}, ${knownPart(likes[first])} of your actions${likes[second] >= 0.07 ? `, then ${KNOWN_NAMES[second]}` : ''}.${used ? ' Of options worth about the same, those come first.' : ''}` }]),
    { key: 'asks', label: 'Explanations', text: asks === '' ? `You hardly ever ask${knownBrief(known) ? ', so reasons are kept short' : ''}.` : `You ask ${asks} a match${knownBrief(known) ? ', so reasons are kept short' : ''}.` },
    { key: 'handed', label: 'Handing over', text: handed === '' ? 'You play your days yourself.' : `You hand over ${handed} a match.` }
  ];
}
/** The same as one text, for the settings. */
export const knownText = (known: Known | null): string => (known ? `From ${known.matches === 1 ? 'one finished match' : `${known.matches} finished matches`}: ${knownRows(known).map(row => row.text).join(' ')}` : 'Nothing yet. It learns from finished matches where to begin: with your stakes, your reserve and your limits.');
