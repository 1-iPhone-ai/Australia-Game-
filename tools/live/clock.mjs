// A clock for tests that moves only when the game has nothing left to do. Pauses end in the order they fall due, however busy the
// computer is, and nobody has to wait for them, so the same match gives the same result on every run.
// `cost`: how much game time one step of work takes (0 = an endlessly fast computer); a larger figure plays the match on a slow one.
export function virtualClock({ epoch = Date.UTC(2026, 0, 1, 9), cost = 0 } = {}) {
  const G = globalThis, RealDate = G.Date, later = G.setImmediate;
  let now = 0, last = 0, working = 0;
  const due = new Map(); // id -> { at, run, every }
  const add = (f, ms, args, every) => { due.set(++last, { at: now + Math.max(every ? 1 : 0, Number(ms) || 0), run: () => f(...args), every }); return last; };
  G.setTimeout = (f, ms, ...args) => add(f, ms, args, 0);
  G.setInterval = (f, ms, ...args) => add(f, ms, args, Math.max(1, Number(ms) || 0));
  G.clearTimeout = G.clearInterval = id => { due.delete(Number(id)); };
  G.requestAnimationFrame = f => add(() => f(now), 16, [], 0); G.cancelAnimationFrame = G.clearTimeout;
  // React and the game's own "let the browser breathe" steps: work that is already under way, so the clock waits for it.
  G.setImmediate = (f, ...args) => { working++; return later(() => { working--; now += cost; f(...args); }); };
  G.MessageChannel = class { constructor() { const side = other => ({ onmessage: null, close() {}, start() {}, postMessage: data => G.setImmediate(() => this[other].onmessage?.({ data })) }); this.port1 = side('port2'); this.port2 = side('port1'); } };
  G.performance.now = () => now;
  G.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(epoch + now); } static now() { return epoch + now; } };
  let seed = 20260101; // cosmetic labels use Math.random; a fixed sequence keeps them the same too
  G.Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /** Resolves when all work already started is finished. */
  const quiet = () => new Promise(done => { const look = () => later(() => (working ? look() : done())); look(); });
  /** Lets the game run until `done()` is true or `limit` milliseconds of game time have passed; says whether `done()` became true. */
  async function run(done, limit) {
    const end = now + limit;
    for (;;) {
      await quiet();
      if (done()) return true;
      let id = 0, next = null;
      for (const [k, x] of due) if (!next || x.at < next.at) { id = k; next = x; } // equal times: the one set first (a Map keeps that order)
      if (!next || next.at > end) { now = Math.max(now, end); return false; }
      if (next.every) { due.delete(id); due.set(id, { ...next, at: next.at + next.every }); } else due.delete(id);
      now = Math.max(now, next.at) + cost;
      next.run();
    }
  }
  return { run, now: () => now, waiting: () => due.size };
}
