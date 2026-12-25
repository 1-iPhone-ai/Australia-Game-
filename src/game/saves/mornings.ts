// <imports> written by `npm run imports`: do not edit this block
import { gameDatabase, gameDatabaseAsk } from '../core/second-home';
import { type KernelState } from '../../kernel/state';
import { type KernelJournal, kernelUnpack } from '../../kernel/journal';
// </imports>
// ============================================================================
// SECTION 20BZ: V12.0, THE MORNINGS OF A MATCH
// ----------------------------------------------------------------------------
// "Play on from day 25": a finished match can be taken up again on any morning this browser has kept. What is kept is the autosave's own text of that
// morning, packed (27 to 60 KB), in a database of its own, so neither the autosave nor its second home grows. Only the match that was played last is kept.
// Which mornings belong to a match says its journal: every night there holds the fingerprint of the morning it led to. So the mornings of another match, or
// of a line that was given up, are never offered, and they go as soon as a new one is kept. Without a database the mornings stay in memory until the page
// is closed.
// ============================================================================

const MORNINGS = { name: 'aussie-adventure-mornings', store: 'mornings' } as const;

/** The mornings of this match by day, each with its mark: the fingerprint its night wrote down, and for the first one what the match began with. */
export function morningMarks(journal: KernelJournal | null, now: KernelState, seed: number): ReadonlyMap<number, string> {
  const first = journal ? kernelUnpack(journal.start) : now, marks = new Map<number, string>();
  if (first.day === 1) marks.set(1, ['start', journal?.seed ?? seed, first.rules.version, first.rules.goal, first.rules.totalDays, ...first.sides.flatMap(side => [side.who.name, side.region])].join(' '));
  for (const entry of journal?.entries ?? []) if (entry[0] === 'n') marks.set(entry[1], entry[4]);
  return marks;
}

/** True while nothing has been done yet since the turn came back: the last thing that happened was the night, or the match has just begun. */
export function morningStill(journal: KernelJournal | null, now: KernelState): boolean {
  const last = journal?.entries[journal.entries.length - 1];
  return !now.over && now.turn === 0 && now.sides[0].used === 0 && (last ? last[0] === 'n' && last[1] === now.day : now.day === 1);
}

type MorningPacked = Uint8Array | string;
async function morningPack(text: string): Promise<MorningPacked> {
  if (typeof CompressionStream === 'undefined') return text;
  try { return new Uint8Array(await new Response(new Response(text).body!.pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); } catch { return text; }
}
const morningUnpack = async (packed: MorningPacked): Promise<string> => (typeof packed === 'string' ? packed : new Response(new Response(new Uint8Array(packed)).body!.pipeThrough(new DecompressionStream('gzip'))).text());

/** Where the mornings lie, each under its day and its mark. */
interface MorningShelf {
  keys(): Promise<readonly string[]>;
  get(key: string): Promise<MorningPacked | undefined>;
  /** Takes away what `goes` names and puts one in, all of it or nothing. */
  change(goes: (key: string) => boolean, one?: readonly [string, MorningPacked]): Promise<void>;
}
const morningKey = (day: number, mark: string): string => `${day} ${mark}`;
const morningDatabase = gameDatabase(MORNINGS.name, MORNINGS.store);
const morningWork = async (mode: 'readonly' | 'readwrite'): Promise<IDBTransaction> => (await morningDatabase()).transaction(MORNINGS.store, mode);
const MORNING_BASE: MorningShelf = {
  keys: async () => (await gameDatabaseAsk((await morningWork('readonly')).objectStore(MORNINGS.store).getAllKeys())).map(String),
  get: async key => gameDatabaseAsk<MorningPacked | undefined>((await morningWork('readonly')).objectStore(MORNINGS.store).get(key)),
  change: async (goes, one) => {
    const work = await morningWork('readwrite'), store = work.objectStore(MORNINGS.store);
    for (const key of await gameDatabaseAsk(store.getAllKeys())) if (goes(String(key))) store.delete(key);
    if (one) store.put(one[1], one[0]);
    await new Promise<void>((done, fail) => { work.oncomplete = () => done(); work.onabort = () => fail(work.error); });
  }
};
function morningMemory(): MorningShelf {
  const kept = new Map<string, MorningPacked>();
  return {
    keys: async () => [...kept.keys()], get: async key => kept.get(key),
    change: async (goes, one) => { for (const key of [...kept.keys()]) if (goes(key)) kept.delete(key); if (one) kept.set(...one); }
  };
}

/** The match on the table, as far as its mornings are concerned. Null = there is none, or one by older rules, which has no journal. */
export interface MorningMatch { readonly journal: KernelJournal | null; readonly seed: number; look(): KernelState }

export class Mornings {
  private shelf: MorningShelf | null = null;
  /** The pieces of work follow one another. */
  private line: Promise<unknown> = Promise.resolve();
  /** The morning that was kept last. */
  private last = '';
  constructor(private readonly match: () => MorningMatch | null) {}

  private next<T>(work: (shelf: MorningShelf) => Promise<T>, otherwise: T): Promise<T> {
    const turn = this.line.then(async () => {
      if (!this.shelf) { this.shelf = MORNING_BASE; try { await this.shelf.keys(); } catch { this.shelf = morningMemory(); } } // no database here
      return work(this.shelf);
    }).catch(() => otherwise);
    this.line = turn;
    return turn;
  }
  private marks(match: MorningMatch): ReadonlyMap<number, string> { return morningMarks(match.journal, match.look(), match.seed); }
  /** This morning's place on the shelf, or null at any other moment. */
  private today(match: MorningMatch): { readonly key: string; readonly marks: ReadonlyMap<number, string> } | null {
    const entries = match.journal?.entries, last = entries?.[entries.length - 1];
    if (last && last[0] !== 'n') return null; // this happens at every move, so the match is only read when it may be morning
    const now = match.look(); if (!morningStill(match.journal, now)) return null;
    const marks = morningMarks(match.journal, now, match.seed), mark = marks.get(now.day);
    return mark === undefined ? null : { key: morningKey(now.day, mark), marks };
  }

  /** The autosave has just written this text. On a morning it is kept, and what is no morning of this match any more goes. */
  note(text: string): Promise<void> {
    const match = this.match(), today = match && this.today(match); if (!today) return Promise.resolve();
    const ours = new Set([...today.marks].map(([day, mark]) => morningKey(day, mark)));
    this.last = today.key;
    return this.next(async shelf => { await shelf.change(key => !ours.has(key), [today.key, await morningPack(text)]); }, undefined);
  }
  /** The player is about to do something: true while this morning has not been kept yet. */
  due(): boolean { const match = this.match(), today = match && this.today(match); return !!today && today.key !== this.last; }

  /** The days on whose mornings the match on the table can be taken up again. */
  days(): Promise<readonly number[]> {
    const match = this.match(); if (!match) return Promise.resolve([]);
    const marks = this.marks(match);
    return this.next(async shelf => { const kept = new Set(await shelf.keys()); return [...marks].filter(([day, mark]) => kept.has(morningKey(day, mark))).map(([day]) => day).sort((a, b) => a - b); }, []);
  }
  /** The autosave's text of that morning, or null when it was not kept. */
  text(day: number): Promise<string | null> {
    const match = this.match(), mark = match ? this.marks(match).get(day) : undefined; if (mark === undefined) return Promise.resolve(null);
    return this.next(async shelf => { const packed = await shelf.get(morningKey(day, mark)); return packed === undefined ? null : morningUnpack(packed); }, null);
  }
  /** The autosave was switched off, or the match it kept was discarded. */
  clear(): Promise<void> { this.last = ''; return this.next(shelf => shelf.change(() => true), undefined); }
}
