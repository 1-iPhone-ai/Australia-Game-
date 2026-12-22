// What the unit tests share: people and matches as the game stores them, and a small generator of their own.
export const CHARACTERS = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];

/** Numbers between 0 and 1 from a seed; never the game's dice. */
export const generator = seed => { let v = seed * 7919 + 77; return () => { v = (v + 0x6D2B79F5) | 0; let x = Math.imul(v ^ (v >>> 15), 1 | v); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

/** Makers for one bundle of the game. */
export function makers(g) {
  const person = (name, over = {}) => {
    const character = g.CHARACTERS.find(x => x.name === name);
    return {
      id: 'player', name, character, money: 5000, currentRegion: 'QLD', level: 1, xp: 0, stats: { ...character.startingStats }, inventory: [], loans: [], masteryUnlocks: [], challengeMastery: {}, completedThisSeason: [], challengesCompleted: [],
      visitedRegions: ['QLD'], consecutiveWins: 0, overrideFatigue: 0, actionsUsedThisTurn: 0, overrideActionsGranted: 0, overridesUsedToday: 0, specialAbilityUses: character.specialAbility?.usesLeft ?? 1, ...over
    };
  };
  const match = (over = {}) => ({
    rulesVersion: g.V113_RULES_VERSION, selectedMode: 'ai', gameMode: 'game', currentTurn: 'player', day: 5, season: 'Summer', weather: 'Sunny', marketTrend: 'stable', resourcePrices: {}, supplyDemand: {}, activeEvents: [], regionDeposits: {},
    bankruptcyTracker: {}, dominanceTracker: {}, ...over
  });
  const settings = { ...g.DEFAULT_GAME_SETTINGS, totalDays: 30 };
  /** The same position with the person on either seat: [state, seat] twice. */
  const bothSeats = (gameState, someone, other = person('Businessman')) => [
    [g.kernelRead({ gameState, player: someone, ai: { ...other, id: 'ai' }, settings }), 0],
    [g.kernelRead({ gameState, player: other, ai: { ...someone, id: 'ai' }, settings }), 1]
  ];
  /** A match on a table of its own: the state as the game stores it, and everything the rulebook asked the screen to do. */
  function table({ you = {}, foe = {}, state = {}, who = 'Tourist', rival = 'Businessman', seed = 11, options = {}, wait = false } = {}) {
    const registry = new g.GameplayRngRegistry(seed), done = { said: [], asked: [], refused: [], ledger: [], writes: 0, records: [], news: [], closed: [], retry: [] };
    const live = { gameState: match({ resourcePrices: { ...g.BASE_RESOURCE_PRICES }, ...state }), player: person(who, you), ai: { ...person(rival, foe), id: 'ai' }, settings: { ...settings, ...options } };
    const hands = {
      live: () => ({ ...live }), dice: () => registry,
      write: change => { done.writes++; live.player = { ...live.player, ...change.player, money: live.player.money + change.cash[0] }; live.ai = { ...live.ai, ...change.ai, money: live.ai.money + change.cash[1] }; live.gameState = { ...live.gameState, ...change.match }; },
      say: note => { done.said.push(note); }, ask: (question, go) => { done.asked.push({ ...question, go }); }, blocked: () => done.wait, ledger: line => { done.ledger.push(line); }, record: (kind, value) => { done.records.push([kind, value]); },
      remember: () => {}, spare: () => false, spared: () => {}, attempted: () => {}, refused: (move, why) => { done.refused.push(why); }, retry: failed => { done.retry.push(failed); }, done: move => { done.closed.push(move.t); }, checkpoint: () => {}
    };
    done.wait = wait;
    const play = new g.KernelPlay(() => hands); play.watch(news => { done.news.push(news); });
    return { play, live, done, registry, draws: () => registry.streams && Object.values(registry.streams).reduce((sum, x) => sum + x.drawCount, 0) };
  }
  return { person, match, settings, bothSeats, table };
}
