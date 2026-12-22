// The journal of a match: how it started, every move and every night. With the match seed that is enough to play the
// whole match again, dice included, and to land on the same cash every day. Things the rulebook does not do itself (an
// optional system pays a reward, a setting changes) are written down as "outside" changes when the next move is read.

type KernelPlain = null | boolean | number | string | readonly KernelPlain[] | { readonly [key: string]: KernelPlain | undefined };

/** Who asked for a move: the player's hand, the Co-Pilot, or the rival. */
export type KernelBy = 'hand' | 'copilot' | 'rival';

export type KernelEntry =
  /** A move: who asked, which seat, the move. */
  | readonly ['m', KernelBy, KernelSeat, KernelMove]
  /** A side ended its turn. */
  | readonly ['e', KernelSeat]
  /** A night, and the state it must lead to: day, both sides' cash, and a fingerprint of everything else. */
  | readonly ['n', number, number, number, string]
  /** Something outside the rulebook changed these values. */
  | readonly ['o', ReadonlyArray<readonly [string, KernelPlain]>]
  /** Something else rolled dice of the match: how many of each stream. */
  | readonly ['d', Readonly<Record<string, number>>];

export interface KernelJournal {
  readonly v: 1;
  readonly seed: number;
  /** Dice already rolled when the journal began. */
  readonly rolled: Readonly<Record<string, number>>;
  readonly start: KernelPlain;
  readonly entries: readonly KernelEntry[];
}

/** The streams the rulebook rolls. */
const KERNEL_JOURNAL_STREAMS: readonly RngStreamName[] = [...new Set(KERNEL_STREAMS.flatMap(one => Object.values(one)))];

/** The state as plain data, independent of the state it came from. Tables, characters and events are named, not copied. */
export function kernelPack(s: KernelState): KernelPlain {
  const { tables, ...rules } = s.rules;
  const usual = new Map(tables.events.map(event => [event.id, event] as const));
  const event = (e: KernelEvent): KernelPlain => (usual.get(e.id)?.source === e.source || kernelSameEvent(usual.get(e.id), e) ? [e.id, e.left] : [e.source as KernelPlain, e.left]);
  const side = (a: KernelSide): KernelPlain => ({
    ...a, who: a.who.talents === KERNEL_TALENTS[a.who.name] ? a.who.name : [a.who.name, a.who.talents as unknown as KernelPlain], run: null, retry: a.retry as unknown as KernelPlain, loans: a.loans as unknown as KernelPlain,
    mods: a.mods === KERNEL_NO_MODS ? null : (a.mods as unknown as KernelPlain)
  });
  return JSON.parse(JSON.stringify({
    ...s, rules: { ...(rules as unknown as Record<string, KernelPlain>), territories: tables.regions.length > 8 }, events: s.events.map(event),
    skies: s.skies.map(sky => [sky.weather, sky.event ? event(sky.event) : null]), sides: [side(s.sides[0]), side(s.sides[1])], over: s.over
  })) as KernelPlain;
}
const kernelSameEvent = (a: KernelEvent | undefined, b: KernelEvent): boolean => a !== undefined && a.region === b.region && a.fare === b.fare && a.chance.every((x, i) => x === b.chance[i]) && a.price.every((x, i) => x === b.price[i]);

/** The state a packed one stands for. */
export function kernelUnpack(packed: KernelPlain): KernelState {
  const p = JSON.parse(JSON.stringify(packed)) as Record<string, never>;
  const { territories, ...rest } = p.rules as { territories: boolean };
  const rules = { ...(rest as unknown as KernelRules), tables: kernelTables(territories) }, t = rules.tables;
  const event = (raw: readonly [unknown, number]): KernelEvent => {
    const usual = typeof raw[0] === 'string' ? t.events.find(e => e.id === raw[0]) : undefined;
    return usual ? { ...usual, left: raw[1] } : kernelEvent(raw[0], t, raw[1]);
  };
  const side = (raw: Record<string, unknown>): KernelSide => ({
    ...(raw as unknown as KernelSide), who: Array.isArray(raw.who) ? kernelCharacter(raw.who[0], raw.who[1] as Partial<KernelTalents>) : kernelCharacter(raw.who), mods: (raw.mods as KernelMods | null) ?? KERNEL_NO_MODS
  });
  const sides = p.sides as unknown as Record<string, unknown>[];
  return {
    ...(p as unknown as KernelState), rules, events: (p.events as unknown as Array<[unknown, number]>).map(event),
    skies: (p.skies as unknown as Array<[number, [unknown, number] | null]>).map(([weather, begins]) => ({ weather, event: begins ? event(begins) : null })), sides: [side(sides[0]), side(sides[1])]
  };
}

/** Every place where two plain values differ: [path, new value]. Lists of the same length are compared place by place. */
export function kernelDiffer(a: KernelPlain | undefined, b: KernelPlain | undefined, path = '', out: Array<readonly [string, KernelPlain]> = []): Array<readonly [string, KernelPlain]> {
  if (Object.is(a, b)) return out;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) { b.forEach((value, i) => kernelDiffer(a[i] as KernelPlain, value as KernelPlain, path === '' ? String(i) : `${path}.${i}`, out)); return out; }
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const from = a as Record<string, KernelPlain | undefined>, to = b as Record<string, KernelPlain | undefined>;
    for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) kernelDiffer(from[key], to[key], path === '' ? key : `${path}.${key}`, out);
    return out;
  }
  out.push([path, b === undefined ? null : b]);
  return out;
}

/** Applies differences found by kernelDiffer. */
export function kernelPatch(plain: KernelPlain, changes: ReadonlyArray<readonly [string, KernelPlain]>): KernelPlain {
  const out = JSON.parse(JSON.stringify(plain)) as KernelPlain;
  for (const [path, value] of changes) {
    const steps = path.split('.'), last = steps.pop() as string;
    let at = out as Record<string, unknown>;
    for (const step of steps) at = at[step] as Record<string, unknown>;
    at[last] = value;
  }
  return out;
}

/** A short fingerprint of a state: two states that would play on differently have different ones. */
export function kernelPrint(s: KernelState): string {
  const text = JSON.stringify(kernelPack(s));
  let a = 0x811c9dc5, b = 0x1b873593;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ (c + i), 0x85ebca6b); }
  return ((a >>> 0).toString(36) + (b >>> 0).toString(36)).padStart(12, '0');
}

type KernelRegistry = Pick<GameplayRngRegistry, 'draw' | 'streams' | 'masterSeed'>;
const kernelRolled = (dice: KernelRegistry): Record<string, number> => Object.fromEntries(KERNEL_JOURNAL_STREAMS.map(name => [name, dice.streams[name]?.drawCount ?? 0]));

/** Begins the journal of a match. */
export const kernelJournal = (s: KernelState, dice: KernelRegistry): KernelJournal => ({ v: 1, seed: dice.masterSeed, rolled: kernelRolled(dice), start: kernelPack(s), entries: [] });

/** A journal with the state and the dice it leads to: what the live match keeps beside the journal to notice outside changes. */
export interface KernelMark { readonly plain: KernelPlain; readonly rolled: Readonly<Record<string, number>> }
export const kernelMark = (s: KernelState, dice: KernelRegistry): KernelMark => ({ plain: kernelPack(s), rolled: kernelRolled(dice) });

/** What changed from outside since the last mark, as journal entries (none in an ordinary match). */
export function kernelOutside(mark: KernelMark, s: KernelState, dice: KernelRegistry): KernelEntry[] {
  const out: KernelEntry[] = [], rolled = kernelRolled(dice), more: Record<string, number> = {};
  for (const name of KERNEL_JOURNAL_STREAMS) if (rolled[name] > mark.rolled[name]) more[name] = rolled[name] - mark.rolled[name];
  if (Object.keys(more).length > 0) out.push(['d', more]);
  const changes = kernelDiffer(mark.plain, kernelPack(s));
  if (changes.length > 0) out.push(['o', changes]);
  return out;
}

/** The journal entry of a night, with the state it led to. */
export const kernelNightEntry = (s: KernelState): KernelEntry => ['n', s.day, s.sides[0].cash, s.sides[1].cash, kernelPrint(s)];

/** One step of a replay: the state after it, what it did, and whether a night landed where the match did. */
export interface KernelStep { readonly entry: KernelEntry; readonly state: KernelState; readonly outcome?: KernelOutcome; readonly night?: KernelNight; readonly agrees?: boolean }

/**
 * Plays a journal again and hands every step to `visit` (return true to stop). The states are the replay's own: copy one
 * to keep it. Returns the state at the end.
 */
export function kernelReplay(journal: KernelJournal, visit: (step: KernelStep) => boolean | void = () => {}): KernelState {
  const registry = new GameplayRngRegistry(journal.seed);
  const skip = (counts: Readonly<Record<string, number>>): void => { for (const [name, n] of Object.entries(counts)) for (let i = 0; i < n; i++) registry.draw(name as RngStreamName); };
  skip(journal.rolled);
  const dice = kernelMatchDice(registry);
  let s = kernelUnpack(journal.start);
  for (const entry of journal.entries) {
    let step: KernelStep;
    switch (entry[0]) {
      case 'm': step = { entry, state: s, outcome: kernelPlay(s, entry[2], entry[3], dice) }; break;
      case 'e': kernelEndTurn(s, entry[1]); step = { entry, state: s }; break;
      case 'd': skip(entry[1]); step = { entry, state: s }; break;
      case 'o': s = kernelUnpack(kernelPatch(kernelPack(s), entry[1])); step = { entry, state: s }; break;
      default: { const night = kernelNight(s, dice); step = { entry, state: s, night, agrees: s.day === entry[1] && s.sides[0].cash === entry[2] && s.sides[1].cash === entry[3] && kernelPrint(s) === entry[4] }; }
    }
    if (visit(step) === true) break;
  }
  return s;
}
