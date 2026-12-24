// Mounts the real game and gives a test the hands of a player: press buttons, end days, read the screen and the state.
import { pathToFileURL } from 'node:url';
import { liveBundle } from './bundle.mjs';
import { virtualClock } from './clock.mjs';
import { installDom } from './dom.mjs';

export const TIMER_SCALE = 0.03; // real clock: the rival's pauses, 33 times shorter. Both clocks take a test's waits in these short milliseconds

/** `atlas: false` (the default here) = the start and play pages of earlier versions, which most of these tests press; true = the game as a new player finds it. The game runs on a clock that waits for it (see clock.mjs), so a busy computer changes nothing; `cost` is the game time one step of work takes. `clock: 'real'` (or LIVE_CLOCK=real) uses the computer's own clock. */
export async function boot({ file, env = 'production', timerScale = TIMER_SCALE, width = 1440, height = 900, storage = {}, quiet = true, clock = process.env.LIVE_CLOCK || 'virtual', cost = Number(process.env.LIVE_COST) || 0, atlas = false } = {}) {
  const bundle = await liveBundle({ file, env });
  installDom({ width, height, storage });
  const realTimeout = globalThis.setTimeout, own = clock === 'virtual' ? virtualClock({ cost }) : null;
  if (!own) globalThis.setTimeout = (f, ms = 0, ...a) => realTimeout(f, Math.max(0, (Number(ms) || 0) * timerScale), ...a);
  const errors = [], out = console.log.bind(console);
  if (quiet) {
    console.error = (...a) => { errors.push(a.map(x => (x instanceof Error ? x.stack : String(x))).join(' ').slice(0, 600)); };
    console.warn = console.log = console.info = console.debug = () => {};
  }
  globalThis.__olderPages = !atlas; // read once, when the game is loaded (bundle.mjs)
  const m = await import(pathToFileURL(bundle).href);
  const messages = []; let listed = new Set(); // what the last render's list held: ids start again with every match, so an id alone does not name a message
  globalThis.__onLive = live => {
    const list = (live.notifications || []).filter(Boolean), key = n => `${n.id}|${n.message}`;
    for (const n of list) if (!listed.has(key(n))) messages.push({ id: n.id, text: String(n.message ?? n.text ?? ''), type: n.type, day: live.gameState?.day });
    listed = new Set(list.map(key));
  };
  const root = m.createRoot(document.getElementById('root'));
  m.flushSync(() => root.render(m.React.createElement(m.Game)));
  const L = () => globalThis.__live;
  const sleep = own ? ms => own.run(() => false, ms / timerScale) : ms => new Promise(r => realTimeout(r, ms));
  const waitFor = own ? (pred, limit = 20000) => own.run(pred, limit / timerScale) : async (pred, limit = 20000) => { const t = performance.now(); while (performance.now() - t < limit) { if (pred()) return true; await sleep(1); } return false; };
  /** Waits until nothing has been drawn for `ms`. */
  const settle = own ? async (ms = 12) => { for (let k = 0, last; k < 400; k++) { last = globalThis.__renders; if (!await own.run(() => globalThis.__renders !== last, ms / timerScale)) return; } }
    : async (ms = 12) => { let last = globalThis.__renders, calm = 0; while (calm < ms) { await sleep(3); if (globalThis.__renders === last) calm += 3; else { last = globalThis.__renders; calm = 0; } } };
  await settle(30);
  if (!atlas && L().gameSettings.atlasPlayScreen === true) { m.flushSync(() => L().setGameSettings(now => ({ ...now, atlasPlayScreen: false }))); await settle(30); }

  const t = {
    m, L, g: m.__all, errors, messages, log: out, sleep, waitFor, settle, clock: own,
    unmount: () => m.flushSync(() => root.unmount()),
    /** Runs one handler the way a click does, then waits for the screen to come to rest. Returns the messages it caused. */
    async act(fn, ms = 6) { const from = messages.length; let value; m.flushSync(() => { value = fn(L()); }); await settle(ms); t.last = value; return messages.slice(from).map(x => x.text); },
    draws: () => Object.fromEntries(Object.entries(m.__all.globalRngRegistry.streams).map(([k, s]) => [k, s.drawCount]).filter(([, n]) => n > 0)),
    totalDraws: () => Object.values(m.__all.globalRngRegistry.streams).reduce((a, s) => a + s.drawCount, 0),
    settings: (experience = 'explorer', extra = {}) => ({ ...L().gameSettings, ...extra, experienceMode: experience }),
    async start({ mode = 'ai', difficulty = 'medium', seed = 4242, experience = 'explorer', settings = {}, scenario, wp8 } = {}) {
      const all = t.settings(experience, settings);
      m.flushSync(() => L().setGameSettings(all)); await settle();
      if (scenario) {
        const pack = m.__all.PRESET_GAME_SCENARIOS.find(s => s.id === scenario);
        if (!pack) throw new Error(`no scenario ${scenario}`);
        m.flushSync(() => L().startScenario(pack));
      } else m.flushSync(() => L().initializeGameMode(mode, difficulty, wp8, { seed, settings: all }));
      await waitFor(() => L().gameState.gameMode === 'game'); await settle(20);
      return L();
    },
    myTurn: () => L().gameState.currentTurn === 'player' && !L().gameState.isAiThinking,
    /** Ends the day and waits for the next one (or the end of the match). False = the match is stuck. */
    async endDay(limit = 30000) {
      const day = L().gameState.day;
      m.flushSync(() => L().handleEndTurn({ skipConfirm: true }));
      const ok = await waitFor(() => (L().gameState.day > day && t.myTurn()) || L().gameState.gameMode !== 'game', limit);
      await settle(); return ok;
    },
    over: () => L().gameState.gameMode !== 'game',
    challenges: (region = L().player.currentRegion) => m.__all.v101PlayRegionData(L().gameState, region, L().gameSettings).challenges || [],
    text: (sel = 'body') => (document.querySelector(sel)?.textContent || '').replace(/\s+/g, ' '),
    /** Buttons whose visible text or label matches. */
    buttons: (match, scope = document) => [...scope.querySelectorAll('button,[role="button"],[role="tab"],a[href]')].filter(b => { const s = `${b.textContent || ''} ${b.getAttribute('aria-label') || ''}`.replace(/\s+/g, ' ').trim(); return match instanceof RegExp ? match.test(s) : s.includes(match); }),
    /** Presses a real button on the screen. */
    async press(match, { scope = document, nth = 0, ms = 8 } = {}) {
      const found = t.buttons(match, scope).filter(b => !b.disabled);
      if (!found[nth]) throw new Error(`no button ${match} on the screen (${t.buttons(/./, scope).map(b => (b.textContent || b.getAttribute('aria-label') || '').trim()).filter(Boolean).slice(0, 40).join(' | ')})`);
      const from = messages.length;
      m.flushSync(() => found[nth].dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })));
      await settle(ms);
      return messages.slice(from).map(x => x.text);
    },
  };
  return t;
}
