// <imports> written by `npm run imports`: do not edit this block
// </imports>

// ============================================================================
// SECTION 1C: A SECOND HOME FOR WHAT THIS BROWSER KEEPS (V12.0)
// ============================================================================
// The match in progress, the settings and the past matches stand in the browser's localStorage. That has two weak points. A browser writes it to the disk
// late, the later the more a page stores; and when a page that was opened from the disk is loaded again, Chromium now and then finds it empty (about one
// reload in five on the computer this was built on, for any page). So a moment after something was stored, the game's own entries are copied into a small
// database of the same browser, which had neither fault. When the game opens and the copy is newer than what localStorage holds, it goes back there before
// anything reads it. Nothing leaves the computer, what is deleted is deleted in both places, and without a database everything is as it was.

export interface GameStorage { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }

const SECOND_HOME = {
  name: 'aussie-adventure', store: 'kept',
  /** When the copy was made. It stands in both places: the higher number is the newer state. */
  stamp: 'aussie-adventure.v120.kept-at',
  /** The entries that are copied. The rival's memory across matches is not one of them: the player allowed it for localStorage only. */
  ours: /^(aussie[.-]|antigravity_custom)/,
  /** Milliseconds: between a change and its copy, and how long the game waits for the database when it opens. */
  pause: 40, patience: 400
} as const;

const secondHomeReal = (): Storage | null => { try { return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null; } catch { return null; } };
const secondHomeOpens = (): boolean => { try { return typeof indexedDB !== 'undefined' && indexedDB !== null && secondHomeReal() !== null; } catch { return false; } };
const secondHomeOwn = (real: Storage): string[] => Array.from({ length: real.length }, (_, i) => real.key(i)).filter((key): key is string => key !== null && key !== SECOND_HOME.stamp && SECOND_HOME.ours.test(key));

/** The way into one of the game's databases in this browser. The door is opened with the first use and stays open. */
export function gameDatabase(name: string, store: string): () => Promise<IDBDatabase> {
  let door: Promise<IDBDatabase> | null = null;
  return () => door ??= new Promise<IDBDatabase>((done, fail) => {
    const ask = indexedDB.open(name, 1);
    ask.onupgradeneeded = () => { ask.result.createObjectStore(store); };
    ask.onsuccess = () => { const shut = (): void => { ask.result.close(); door = null; }; ask.result.onversionchange = shut; ask.result.onclose = shut; done(ask.result); };
    ask.onerror = () => { door = null; fail(ask.error); };
  });
}
export const gameDatabaseAsk = <T,>(ask: IDBRequest<T>): Promise<T> => new Promise((done, fail) => { ask.onsuccess = () => done(ask.result); ask.onerror = () => fail(ask.error); });
const secondHomeDatabase = gameDatabase(SECOND_HOME.name, SECOND_HOME.store);

let secondHomeKept: ReadonlyMap<string, string> | null = null, secondHomeMark = 0, secondHomeDue: ReturnType<typeof setTimeout> | null = null, secondHomeLate = false;

/** Copies what has changed since the last copy, all of it or nothing. */
export async function secondHomeCopy(): Promise<void> {
  const real = secondHomeReal(); if (real === null) return;
  const now = new Map(secondHomeOwn(real).map(key => [key, real.getItem(key) ?? ''] as const)), stamped = Number(real.getItem(SECOND_HOME.stamp) ?? 0);
  const known = secondHomeKept !== null && stamped === secondHomeMark ? secondHomeKept : null; // null = the first copy of this visit, or another tab was here
  const changed = [...now].filter(([key, text]) => known?.get(key) !== text), gone = [...(known?.keys() ?? [])].filter(key => !now.has(key));
  if (known !== null && changed.length === 0 && gone.length === 0) return;
  secondHomeMark = Math.max(Date.now(), stamped + 1, secondHomeMark + 1); secondHomeKept = now;
  try { real.setItem(SECOND_HOME.stamp, String(secondHomeMark)); } catch { /* full: then the copy is the newer one, and it holds the same */ }
  try {
    const work = (await secondHomeDatabase()).transaction(SECOND_HOME.store, 'readwrite'), store = work.objectStore(SECOND_HOME.store);
    if (known === null) store.clear();
    for (const [key, text] of changed) store.put(text, key);
    for (const key of gone) store.delete(key);
    store.put(secondHomeMark, SECOND_HOME.stamp);
    await new Promise<void>((done, fail) => { work.oncomplete = () => done(); work.onabort = () => fail(work.error); });
  } catch { secondHomeKept = null; /* the next copy is a whole one */ }
}

/** Something was stored or deleted: it is copied in a moment, together with whatever follows at once. */
const secondHomeKeep = (): void => { secondHomeDue ??= setTimeout(() => { secondHomeDue = null; void secondHomeCopy(); }, SECOND_HOME.pause); };

let secondHomeFace: { real: Storage; face: GameStorage } | null = null;
/** This browser's localStorage, or null when storage is blocked or absent (private mode, sandboxed frame, no window). What is written through it reaches the second home, too. */
export function gameStorage(): GameStorage | null {
  const real = secondHomeReal(); if (real === null || !secondHomeOpens()) return real;
  if (secondHomeFace?.real !== real) secondHomeFace = { real, face: {
    getItem: key => real.getItem(key),
    setItem: (key, value) => { real.setItem(key, value); secondHomeKeep(); },
    removeItem: key => { real.removeItem(key); secondHomeKeep(); }
  } };
  return secondHomeFace.face;
}

/** Puts the copy back where it is newer than what localStorage holds. */
export async function secondHomeRestore(): Promise<boolean> {
  const real = secondHomeReal(); if (real === null) return false;
  const store = (await secondHomeDatabase()).transaction(SECOND_HOME.store).objectStore(SECOND_HOME.store), mark = Number(await gameDatabaseAsk(store.get(SECOND_HOME.stamp)) ?? 0);
  if (!(mark > Number(real.getItem(SECOND_HOME.stamp) ?? 0))) return false;
  const keys = store.getAllKeys(), texts = store.getAll(); await gameDatabaseAsk(texts); const copy = new Map(keys.result.map((key, i) => [String(key), String(texts.result[i])]));
  if (secondHomeLate) return false; // the game has begun without it
  for (const key of secondHomeOwn(real)) if (!copy.has(key)) real.removeItem(key);
  for (const [key, text] of copy) try { real.setItem(key, text); } catch { /* no room for this one: the others may fit */ }
  return true;
}

/** Settles as soon as the game may read what this browser keeps; null = at once. A database that does not answer is not waited for. */
export const secondHomeReady: Promise<void> | null = secondHomeOpens() ? new Promise<void>(done => {
  const late = setTimeout(() => { secondHomeLate = true; done(); }, SECOND_HOME.patience);
  secondHomeRestore().catch(() => false).then(() => { clearTimeout(late); done(); });
}) : null;
