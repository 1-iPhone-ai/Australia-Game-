// <imports> written by `npm run imports`: do not edit this block
import { GameplayRngRegistry } from '../core/helpers';
import { V120_CONTESTED_RULES_VERSION, V120_RULES_VERSION } from '../data/foundations-v120';
import { kernelNumber, kernelTables } from '../../kernel/tables';
import { kernelCopy, kernelReadRules } from '../../kernel/state';
import { kernelMatchDice } from '../../kernel/dice';
import { kernelNewBoard } from '../../kernel/live';
import { CONTEST_AUSTRALIA } from '../../kernel/contest';
import { kernelNewTerms } from '../../kernel/terms';
import { mindForage } from '../../mind/forage';
import { mindTour } from '../../mind/tour';
import { mindCourse, mindLater, mindToday } from '../../mind/outlook';
import { KernelPlay } from './kernel-play';
import { atlasAdviserView, atlasDockView, type AtlasForesight, atlasHeading, atlasMapView, atlasPlanView, atlasRegionView, type AtlasScene, atlasSummary } from './atlas-view';
import { atlasAdvice } from './atlas-contest';
import { guardMore } from './atlas-guard';
// </imports>

// ============================================================================
// SECTION 24M: THINKING ONCE BEFORE IT COUNTS (V12.0)
// ============================================================================
// The first thought of a visit is the slowest: the browser translates the planner and the screen's texts while they run, and the start of a match stood
// still for a fifth of a second. So the start page plays three days of a practice match that nobody sees, one small step whenever the browser has nothing
// else to do. The match goes the way of a real one, through KernelPlay: only then does the browser find the same shapes again and keep what it translated.
// It has a table and dice of its own: nothing of a real match, its seed or its draws is touched, and nothing is kept or written down.

const warmUpSide = (id: string, name: string, region: string, money: number): Record<string, unknown> => ({
  id, name, character: { name }, money, currentRegion: region, level: 1, xp: 0, stats: { strength: 3, charisma: 4, luck: 3, intelligence: 4 }, inventory: [], loans: [], masteryUnlocks: [], challengeMastery: {}, completedThisSeason: [],
  challengesCompleted: [], visitedRegions: [region], actionsUsedThisTurn: 0, overrideActionsGranted: 0, overridesUsedToday: 0, overrideFatigue: 0, consecutiveWins: 0, specialAbilityUses: 1, tripsToday: 0
});

/** Three days between the planner and the rival's own mind, with everything the play screen works out on the way. Every `yield` ends a step. */
export function* warmUpMatch(contested: boolean, settings: unknown): Generator<void, void, void> {
  const registry = new GameplayRngRegistry(1), contest = contested ? CONTEST_AUSTRALIA : null, stamp = { rulesVersion: contested ? V120_CONTESTED_RULES_VERSION : V120_RULES_VERSION, selectedMode: 'ai', matchTerms: kernelNewTerms('Tourist', 'Businessman', contest) }, t = kernelTables(false);
  let live: { gameState: Record<string, unknown>; player: Record<string, unknown>; ai: Record<string, unknown>; settings: unknown } = {
    gameState: { ...stamp, gameMode: 'game', aiDifficulty: 'medium', day: 1, season: 'Summer', weather: 'Sunny', marketTrend: 'stable', resourcePrices: Object.fromEntries(t.goods.slice(0, t.priced).map((good, i) => [good, t.basePrice[i]])), supplyDemand: {}, activeEvents: [], regionDeposits: {}, currentTurn: 'player', turnCounter: 0, matchBoard: kernelNewBoard(kernelReadRules(stamp, settings), kernelMatchDice(registry)) },
    player: warmUpSide('player', 'Tourist', 'QLD', 1000), ai: warmUpSide('ai', 'Businessman', 'NSW', 1500), settings
  };
  const nothing = (): undefined => undefined, game = new KernelPlay(() => ({
    live: () => live, dice: () => registry, say: nothing, ask: nothing, blocked: () => false, ledger: nothing, record: nothing, remember: nothing, spare: () => false, spared: nothing, attempted: nothing, refused: nothing, retry: nothing, done: nothing, checkpoint: nothing,
    write: ({ player, ai, cash, match }) => { live = { ...live, gameState: { ...live.gameState, ...match }, player: { ...live.player, ...player, money: kernelNumber(live.player.money) + cash[0] }, ai: { ...live.ai, ...ai, money: kernelNumber(live.ai.money) + cash[1] } }; }
  }));
  // From the small thoughts to the large ones, so that no step has much to translate.
  const first = game.look(); yield; mindForage(first, 0); yield; mindTour(first, 0); yield; const today = mindToday(kernelCopy(first)); yield; mindLater(today); yield; mindCourse(first); yield; game.past(); game.outlook(); yield;
  const foresee: AtlasForesight = (state, style, anew) => game.foresee(state, style, anew);
  for (let day = 0; day < 3; day++) {
    for (let k = 0; k < 6; k++) {
      const s = game.look(), past = game.past(), words = game.words(), ahead = game.outlook(); yield;
      const scene: AtlasScene = { s, past, ui: { region: 'QLD', tab: 'adviser', layer: 'hold', question: null }, stake: null, rival: 'Businessman', level: 'medium', wait: '', status: '', heading: atlasHeading(s, 'medium', words), that: null, ahead, foresee, words, guard: guardMore(s, null, []) }; yield;
      const best = atlasAdvice(scene); yield; const map = atlasMapView(scene); yield; atlasSummary(scene); atlasDockView(scene, best); atlasRegionView(scene, map.sites); yield; atlasAdviserView(scene, best); yield;
      if (k === 0) { atlasPlanView(scene, best); yield; }
      if (best === null || !game.press(best, true)) break; yield;
    }
    game.endTurn(0); live = { ...live, gameState: { ...live.gameState, currentTurn: 'ai' } }; yield;
    for (let k = 0; k < 8; k++) { const move = game.rivalThinks('medium', () => 0.5); yield; if (!move || move.type === 'end_turn' || !game.rival(move.type, (move.data ?? {}) as Record<string, unknown>, null)?.ok) break; yield; }
    game.night(); live = { ...live, gameState: { ...live.gameState, currentTurn: 'player' } }; yield;
  }
}

/** Both rule sets, Classic first. */
export function* warmUpMatches(settings: unknown): Generator<void, void, void> { yield* warmUpMatch(false, settings); yield* warmUpMatch(true, settings); }

const warmUpRuns = new Map<string, Generator<void, void, void>>();
/** Goes through practice steps while the browser is idle, each `name` once a visit. Returns the way to stop, for the moment the screen changes; what is left follows when it is back. */
export function warmUpInIdle(name: 'match' | 'country' | 'questions', begin: () => Generator<void, void, void>): () => void {
  if (typeof document === 'undefined' || document.documentElement.clientWidth === 0) return () => undefined; // a page without a size is looked at by nobody
  const steps = warmUpRuns.get(name) ?? begin(), idle = (window as { requestIdleCallback?: (go: (left: { timeRemaining(): number }) => void) => number }).requestIdleCallback;
  warmUpRuns.set(name, steps); let on = true; const go = (left: () => number): void => {
    if (!on) return;
    const until = performance.now() + 16; // a browser gives up to 50 ms: too long for somebody who presses something meanwhile
    try { do { if (steps.next().done) return; } while (left() > 8 && performance.now() < until); } catch { return; /* only a warm-up: a match works without it */ }
    next();
  };
  const next = (): void => { if (idle) idle(left => { go(() => left.timeRemaining()); }); else setTimeout(() => { go(() => 0); }, 24); }, first = setTimeout(next, 500);
  return () => { on = false; clearTimeout(first); };
}
