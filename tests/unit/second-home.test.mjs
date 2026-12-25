// What the browser keeps has a second home: what is stored is copied, what is deleted is deleted there too, and the newer of the two comes back when the page opens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';

const g = await game(), STAMP = 'aussie-adventure.v120.kept-at', SLOT = 'aussie-adventure.v99.recovery.a', JOURNAL = 'aussie-adventure.v99.match-journal';
/** A stand-in for localStorage. `full` = keys that find no room. */
const storage = (start = {}, full = () => false) => { const data = new Map(Object.entries(start)); return { data, get length() { return data.size; }, key: i => [...data.keys()][i] ?? null, getItem: k => data.get(k) ?? null, setItem: (k, v) => { if (full(k)) throw new Error('QuotaExceededError'); data.set(k, String(v)); }, removeItem: k => { data.delete(k); } }; };
/** A stand-in for the browser's database: requests are answered later, and a transaction counts as a whole or not at all. */
const database = () => {
  const kept = new Map(), base = { kept, breaks: false, opened: 0 }, answer = (ask, result) => { queueMicrotask(() => { ask.result = result; ask.onsuccess?.(); }); return ask; };
  base.open = () => { base.opened++; const ask = {}, db = { createObjectStore: () => undefined, close: () => undefined, transaction: () => {
    const next = new Map(kept), work = { error: new Error('no room') }, store = { get: k => answer({}, next.get(k)), getAllKeys: () => answer({}, [...next.keys()].sort()), getAll: () => answer({}, [...next.keys()].sort().map(k => next.get(k))), put: (v, k) => { next.set(k, v); }, delete: k => { next.delete(k); }, clear: () => next.clear() };
    work.objectStore = () => store; setTimeout(() => { if (base.breaks) work.onabort?.(); else { kept.clear(); for (const [k, v] of next) kept.set(k, v); work.oncomplete?.(); } }, 5); return work; } };
    queueMicrotask(() => { ask.result = db; ask.onupgradeneeded?.(); ask.onsuccess?.(); }); return ask; };
  return base;
};
const wait = ms => new Promise(done => { setTimeout(done, ms); }), base = database();
const open = real => { globalThis.window = { localStorage: real }; globalThis.indexedDB = base; return real; };
const same = real => { for (const [key, text] of real.data) if (/^aussie/.test(key) && key !== STAMP) assert.equal(base.kept.get(key), text, key); assert.equal(String(base.kept.get(STAMP)), real.data.get(STAMP)); };

test('without a database everything is as it was', () => {
  delete globalThis.indexedDB; assert.equal(g.gameStorage(), null, 'no window'); const real = storage(); globalThis.window = { localStorage: real }; assert.equal(g.gameStorage(), real); assert.equal(g.v99BrowserStorage(), real); assert.equal(g.secondHomeReady, null, 'and the game does not wait');
});

test('what is stored through the game is copied a moment later, and what is deleted is gone in both places', async () => {
  const real = open(storage({ 'somebody else': 'x', 'australia-game.persistent-ai-memory.v1': 'allowed for localStorage only' })), mine = g.gameStorage();
  mine.setItem(SLOT, 'day 1'); mine.setItem(JOURNAL, '[]'); assert.equal(real.data.get(SLOT), 'day 1', 'localStorage has it at once'); assert.equal(base.kept.size, 0); await wait(80);
  assert.deepEqual([...base.kept.keys()].sort(), [JOURNAL, SLOT, STAMP].sort(), 'only the game’s own entries, and not the memory that needs its own consent'); same(real);
  mine.setItem(SLOT, 'day 2'); mine.removeItem(JOURNAL); await wait(80); assert.equal(base.kept.get(SLOT), 'day 2'); assert.equal(base.kept.has(JOURNAL), false); same(real);
  const stamp = real.data.get(STAMP); mine.setItem(SLOT, 'day 2'); await wait(80); assert.equal(real.data.get(STAMP), stamp, 'nothing has changed: nothing is written'); assert.equal(base.opened, 1, 'one door for the whole visit');
});

test('the newer of the two comes back, the older one never', async () => {
  const lost = open(storage({ 'somebody else': 'y' })); assert.equal(await g.secondHomeRestore(), true, 'localStorage was forgotten'); assert.equal(lost.data.get(SLOT), 'day 2'); assert.equal(lost.data.get('somebody else'), 'y'); same(lost);
  assert.equal(await g.secondHomeRestore(), false, 'both are the same now');
  const older = open(storage({ [STAMP]: '5', [SLOT]: 'day 1', [JOURNAL]: 'deleted since' })); assert.equal(await g.secondHomeRestore(), true, 'the disk had an old state'); assert.equal(older.data.get(SLOT), 'day 2'); assert.equal(older.data.has(JOURNAL), false); same(older);
  const stamp = older.data.get(STAMP), other = open(storage({ [STAMP]: stamp, [SLOT]: 'played on with an earlier version' })); assert.equal(await g.secondHomeRestore(), false); assert.equal(other.data.get(SLOT), 'played on with an earlier version');
  const ahead = open(storage({ [STAMP]: String(Number(stamp) + 9), [SLOT]: 'day 3' })); assert.equal(await g.secondHomeRestore(), false, 'the tab was closed before the copy was made'); assert.equal(ahead.data.get(SLOT), 'day 3');
});

test('another tab, a full storage and a copy that fails: the next copy is a whole one, and nothing is thrown', async () => {
  const real = open(storage()), mine = g.gameStorage(); mine.setItem(SLOT, 'a'); await wait(80); same(real);
  real.data.set(STAMP, String(Number(real.data.get(STAMP)) + 1)); real.data.set(JOURNAL, 'written by another tab'); mine.setItem(SLOT, 'b'); await wait(80); same(real); assert.equal(base.kept.get(JOURNAL), 'written by another tab');
  base.breaks = true; mine.setItem(SLOT, 'c'); await wait(80); assert.equal(base.kept.get(SLOT), 'b', 'all or nothing'); base.breaks = false; mine.setItem(JOURNAL, '[2]'); await wait(80); same(real); assert.equal(base.kept.get(SLOT), 'c');
  const full = open(storage({ [SLOT]: 'd' }, key => key === STAMP)); await g.secondHomeCopy(); assert.equal(base.kept.get(SLOT), 'd'); full.data.delete(SLOT); assert.equal(await g.secondHomeRestore(), true, 'what finds room comes back'); assert.equal(full.data.get(SLOT), 'd'); assert.equal(full.data.has(STAMP), false);
});
