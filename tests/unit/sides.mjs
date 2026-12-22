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
  return { person, match, settings, bothSeats };
}
