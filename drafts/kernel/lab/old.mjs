// V11.0's rival brain (chooseAction with the live hooks) playing on kernel states, in either seat.
export function oldBrain(g, difficulty, seed = 1) {
  const T = g.kernelTables(false), base = g.createDefaultGameSettings(), fresh = JSON.parse(JSON.stringify(g.initialGameState)), rng = g.createSeededRng(seed * 31 + 7);
  const actor = (p, id) => {
    const ch = g.CHARACTERS.find(c => c.name === p.who.name), inventory = p.goods.flatMap((n, i) => Array(n).fill(T.goods[i]));
    return { ...g.createActorSnapshot({ id, name: id, teamId: id === 'player' ? 'team_player' : 'team_opponent', kind: id === 'player' ? 'human' : 'ai', role: 'leader', character: ch, currentRegion: T.regions[p.region] }),
      character: ch, money: p.cash, inventory, completedThisSeason: T.sites.filter((_, k) => p.closed[k]).map(x => x.name), visitedRegions: T.regions.filter((_, r) => p.visited & (1 << r)), challengesCompleted: [], consecutiveWins: p.streak,
      stats: { strength: p.stats[0], charisma: p.stats[1], luck: p.stats[2], intelligence: p.stats[3] }, level: p.level, xp: p.xp, challengeMastery: Object.fromEntries(p.wins.map((n, k) => [T.sites[k].name, n]).filter(([, n]) => n)), overrideFatigue: p.tired,
      loans: p.loans, investments: [], equipment: [], debuffs: [], masteryUnlocks: Object.keys(g.KERNEL_PERKS).filter(k => k !== 'Master of Challenges' && p.perks & g.KERNEL_PERKS[k]), specialAbilityUses: p.abilityLeft, actionsUsedThisTurn: p.used };
  };
  return (s, seat) => {
    const me = s.sides[seat]; if (g.kernelActionsLeft(s, seat) < 1) return null;
    const player = actor(s.sides[seat ? 0 : 1], 'player'), ai = actor(me, 'ai'), n = T.regions.length, rejected = me.__rejected?.day === s.day ? me.__rejected.set : (me.__rejected = { day: s.day, set: new Set() }).set;
    const settings = { ...base, winCondition: s.rules.goal, totalDays: s.rules.totalDays }, mine = seat ? n : 0, theirs = seat ? 0 : n;
    const gs = { ...fresh, gameMode: 'game', selectedMode: 'ai', turnOrder: ['player', 'ai'], aiDifficulty: difficulty, regionDeposits: Object.fromEntries(T.regions.map((c, r) => [c, { ...(s.stakes[theirs + r] ? { player: s.stakes[theirs + r] } : {}), ...(s.stakes[mine + r] ? { ai: s.stakes[mine + r] } : {}) }])), rulesVersion: 1110,
      day: s.day, turnCounter: s.day * 2, currentTurn: 'ai', weather: T.weathers[Math.min(3, s.weather)], season: T.seasons[s.season], resourcePrices: Object.fromEntries(s.prices.map((p, i) => [T.goods[i], p])), supplyDemand: Object.fromEntries(s.sold.map((x, i) => [T.goods[i], x]).filter(([, x]) => x)), activeEvents: s.events.map(e => ({ ...e.source, remainingDays: e.left })) };
    const key = c => `${c.type}:${c.data?.region ?? c.data?.resource ?? c.data?.challenge?.name ?? c.data?.recipeId ?? ''}`;
    const live = g.rivalLiveHooksFor({ options: { isRejected: c => c.type === 'special_ability' || rejected.has(key(c)), paidSlot: false }, aiState: ai, gameState: gs, playerState: player, settings, difficultyKey: difficulty });
    for (let tries = 0; tries < 8; tries++) {
      const pick = g.chooseAction(g.canonicalStateFromLiveRuntime({ gameState: gs, player, aiPlayer: ai, gameSettings: settings, actorsById: { player, ai } }), 'ai', g.gameSettingsToWeights(settings), rng, { difficultyKey: difficulty, settings, live });
      if (!pick) return null;
      const d = pick.data ?? {}, m = pick.type === 'challenge' ? { t: 'challenge', site: T.siteOf[d.challenge.name], stake: Math.floor(d.wager) } : pick.type === 'travel' ? { t: 'travel', to: T.regionOf[d.region] } : pick.type === 'sell' ? { t: 'sell', good: T.goodOf[d.resource], units: 1 }
        : pick.type === 'craft' ? { t: 'craft', recipe: T.recipeOf[d.recipeId] } : pick.type === 'region_deposit' ? { t: 'stake', region: T.regionOf[d.region], amount: Math.floor(d.amount) } : null;
      if (m && g.kernelRefusal(s, seat, m) === null) { if (m.t === 'challenge' && me.who.scientist && me.abilityLeft > 0 && T.sites[m.site].difficulty <= 2) m.ability = false; return m; }
      rejected.add(key(pick));
    }
    return null;
  };
}
