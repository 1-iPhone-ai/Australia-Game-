// A browser page inside Node (jsdom) that is close enough to mount and play the real game component.
import { JSDOM, VirtualConsole } from 'jsdom';

export function installDom({ width = 1440, height = 900, storage = {} } = {}) {
  const dom = new JSDOM('<!doctype html><html lang="en"><body><div id="root"></div></body></html>', { url: 'http://localhost:5173/', pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
  const w = dom.window, G = globalThis;
  G.window = G;
  for (const k of Object.getOwnPropertyNames(w)) {
    if (k in G || /^(undefined|NaN|Infinity|eval|window|self|globalThis|global|parent|top|frames)$/.test(k)) continue;
    try { Object.defineProperty(G, k, { configurable: true, get: () => w[k], set: v => { Object.defineProperty(G, k, { configurable: true, writable: true, value: v }); } }); } catch { /* read-only name */ }
  }
  for (const k of ['document', 'location', 'history', 'Event', 'CustomEvent', 'KeyboardEvent', 'MouseEvent', 'HTMLElement', 'Element', 'Node', 'getComputedStyle', 'localStorage', 'sessionStorage']) {
    Object.defineProperty(G, k, { configurable: true, writable: true, value: k === 'getComputedStyle' ? w[k].bind(w) : w[k] });
  }
  Object.defineProperty(G, 'navigator', { configurable: true, value: w.navigator });
  G.innerWidth = width; G.innerHeight = height; G.devicePixelRatio = 1;
  G.addEventListener = w.addEventListener.bind(w); G.removeEventListener = w.removeEventListener.bind(w); G.dispatchEvent = w.dispatchEvent.bind(w);
  G.requestAnimationFrame = cb => setTimeout(() => cb(performance.now()), 0); G.cancelAnimationFrame = id => clearTimeout(id);
  G.matchMedia = q => ({ matches: /min-width:\s*(\d+)/.test(q) ? G.innerWidth >= Number(/min-width:\s*(\d+)/.exec(q)[1]) : /max-width:\s*(\d+)/.test(q) ? G.innerWidth <= Number(/max-width:\s*(\d+)/.exec(q)[1]) : false, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } });
  G.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  G.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };
  G.scrollTo = () => {}; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.Element.prototype.scrollTo = function () {};
  G.alert = () => {}; G.confirm = () => true; G.open = () => null;
  w.HTMLCanvasElement.prototype.getContext = () => null;
  G.AudioContext = undefined;
  for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
  return { dom, w };
}
