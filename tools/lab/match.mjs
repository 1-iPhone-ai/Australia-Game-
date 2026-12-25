// Whole matches on the shared rulebook, without a screen: two players, one set of rules, dice from a seed. The same seed and the
// same players always give the same match, and both seats meet the same dice for the same day, move and side.
//   import { lab } from './match.mjs'; const { g, play, player, rules } = await lab();
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { game } from './game.mjs';

export const PEOPLE = ['Tourist', 'Businessman', 'Explorer', 'Scientist'];

/** What is in the command line: `--name value`, or the given value. */
export const option = (name, otherwise) => { const at = process.argv.indexOf(`--${name}`); return at < 0 ? otherwise : process.argv[at + 1]; };
export const flag = name => process.argv.includes(`--${name}`);
export const mean = list => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);
export const median = list => [...list].sort((a, b) => a - b)[list.length >> 1];
/** "58.8% ±2.7": a share with its standard error. */
export const share = list => { const p = mean(list); return `${(p * 100).toFixed(1)}% ±${(Math.sqrt(p * (1 - p) / Math.max(1, list.length)) * 100).toFixed(1)}`; };
export const money = n => `${n < 0 ? '-' : ''}$${(Math.abs(n) / 1000).toFixed(1)}k`;
/** Numbers between 0 and 1 from a seed; never the game's dice. */
export const generator = seed => { let v = seed * 7919 + 77; return () => { v = (v + 0x6D2B79F5) | 0; let x = Math.imul(v ^ (v >>> 15), 1 | v); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

/**
 * Spreads a measurement over several processes. The script calls itself once per part; `work(index, count)` does one part and returns
 * plain data, `total(list)` gets all parts in order and prints.
 */
export async function inParts(url, jobs, work, total) {
  const own = option('part');
  if (own !== undefined) { const [i, n] = own.split('/').map(Number); process.stdout.write(`\n@@${JSON.stringify(await work(i, n))}\n`); return; }
  if (jobs <= 1) { total([await work(0, 1)]); return; }
  const file = fileURLToPath(url), args = process.argv.slice(2);
  await game(); // the bundle is made once; the parts find it ready
  const parts = await Promise.all(Array.from({ length: jobs }, (_, i) => new Promise((done, fail) => {
    const child = spawn(process.execPath, [file, ...args, '--part', `${i}/${jobs}`], { stdio: ['ignore', 'pipe', 'inherit'] }); let out = '';
    child.stdout.on('data', x => { out += x; }); child.on('error', fail);
    child.on('close', code => { const line = out.split('\n').find(x => x.startsWith('@@')); if (code !== 0 || !line) fail(new Error(`part ${i} ended with ${code}`)); else done(JSON.parse(line.slice(2))); });
  })));
  total(parts);
}

/** The position as it would be without the other side: its wins (`theirs`, sites) reopened, its influence, stakes and businesses gone. */
export function without(g, s, seat, theirs) {
  const c = Object.assign(g.kernelCopy(s), { rules: { ...s.rules, duel: false } }), other = 1 - seat, n = c.rules.tables.regions.length;
  if (c.rules.contest?.shared) for (const site of theirs) c.sides[seat].closed[site] = 0;
  for (let r = 0; r < n; r++) { c.sides[other].influence[r] = 0; c.stakes[other * n + r] = 0; if (c.owners[r] === other) { c.owners[r] = -1; c.levels[r] = 0; } }
  return c;
}
/** What a move is about, without the amount. */
export const about = m => (m ? `${m.t}:${m.site ?? m.to ?? m.region ?? m.recipe ?? m.option ?? ''}` : 'end');
/** Moves that are no use of an action: selling, buying one more action, and the answer to a decision. */
export const aside = m => m.t === 'sell' || m.t === 'extra' || m.t === 'decide';

export async function lab(options) {
  const g = await game(options);
  // classic = one-player matches of V11.3 and V11.4; balanced = those started since V11.5; the others are the three candidates for contested rules.
  const sets = { classic: null, balanced: null, races: g.CONTEST_RACES, sites: g.CONTEST_SITES, australia: g.CONTEST_AUSTRALIA }, people = new WeakMap();
  /** Rules for a match: a rule set by name, a goal, and any other change. Today's Classic matches (`balanced`) can end early when one side is far ahead for five nights, as in the game; contested ones never do, and for the older set it has to be asked for. The characters are the ones a new match under these rules has. */
  const rules = ({ set = 'classic', goal = 'money', contest = {}, ...change } = {}) => {
    const contested = sets[set] !== null, version = contested ? g.V120_CONTESTED_RULES_VERSION : set === 'balanced' ? g.V120_RULES_VERSION : g.V113_RULES_VERSION;
    const made = g.kernelRules({ version, mercy: set === 'balanced', goal, ties: [...new Set([goal, 'money', 'netWorth', 'regions', 'challenges'])], contest: contested ? { ...sets[set], ...contest } : null, forecast: set === 'classic' ? 0 : g.KERNEL_DAYS_AHEAD, ...change });
    if (set !== 'classic') people.set(made, Object.fromEntries(PEOPLE.map(name => [name, g.kernelNewTalents(name, contested)])));
    return made;
  };

  const player = (name, how) => chooser(g, name, how);

  const refused = new Map();
  /** One match. `players[seat](state, seat)` names the next move or null to end the turn. A failed site is tried again when the second chance is there and pays; a player with `plain` set leaves it in matches of V11.4 and before, and one with `whole` set decides about it itself. `talents` = other characters than the rules' own. */
  const play = ({ seed, who, players, rules: r, talents = people.get(r), watch }) => {
    const s = g.kernelNewMatch(who[0], who[1], r, ['QLD', g.v120RivalStart(r.version, 'QLD')], talents), dice = new g.KernelFutureDice(seed), roll = dice.roll;
    dice.at(0, 2, 0); g.kernelOpen(s, roll); for (const p of players) p.reader?.start(s); // a player with a reader follows the match like the rival's notes do in the game
    while (!s.over) {
      for (const seat of [0, 1]) {
        const says = players[seat].says?.(s, seat) ?? -1; // the region it announces for its next trip, true or not
        if (says >= 0) for (const p of players) p.reader?.read({ state: s, entry: ['s', seat, says] });
        for (let n = 0; n < 60 && !s.over; n++) {
          dice.at(s.day, seat, n);
          const move = (players[seat].whole || (players[seat].plain && r.version < g.V115_RULES_VERSION) ? null : g.mindAgain(s, seat)) ?? players[seat](s, seat);
          if (!move) break;
          const before = watch?.before?.(s, seat, move), out = g.kernelPlay(s, seat, move, roll);
          watch?.move?.(s, seat, move, out, before);
          if (!out.ok) { const why = `${move.t}: ${out.why}`; refused.set(why, (refused.get(why) ?? 0) + 1); break; }
          for (const p of players) p.reader?.read({ state: s, outcome: out, entry: ['m'] });
        }
        g.kernelEndTurn(s, seat); watch?.end?.(s, seat);
      }
      dice.at(s.day, 2, 0); const night = g.kernelNight(s, roll);
      for (const p of players) p.reader?.read({ state: s, night, entry: ['n'] });
      watch?.night?.(s, night);
    }
    return s;
  };
  return { g, sets, rules, player, play, refused, /** The characters as matches with these rules begin. */ talents: r => people.get(r) };
}

/**
 * Ways to play by name. adviser (or adviser:<difficulty of the rival>) = the Atlas's own advice, fast, tour, step (sees one move), casual (picks among sensible moves at
 * random), rival:<difficulty>, rival115:<difficulty> (that of V11.5 under contested rules), old:<difficulty> (that of V11.0), and fast players with a habit of
 * their own (HABITS). Each returns `(state, seat) => the next move, or null to end the turn`.
 * In a match for regions, step and casual take the region where they stand when it costs less than 30% of their cash (casual: half the time).
 */
const HABITS = {
  hazy: { blur: 0.5 }, foggy: { blur: 1.2 }, // misjudges what a move is worth, by about half of it and by more than all of it
  careful: { nerve: 0.4, low: 0.04, high: 0.2, extra: 0 }, bold: { nerve: 1.6, low: 0.3, high: 1 }, // stakes little, stakes much
  settled: { leave: 0.35 }, thrifty: { extra: 0, land: 0 } // stays where it is as long as anything pays, puts no money into the map or into extra actions
};
export function chooser(g, name, { style = {}, reach = {}, sight = {}, seed = 1, habits = null, side = 1 } = {}) {
  const how = { ...g.MIND_STEADY, ...style }, far = { ...g.MIND_REACH, ...reach }, [kind, level] = name.split(':');
  const own = kind === 'adviser' ? new g.MindHabits() : null; let day = 0; // without `habits` the adviser knows this morning's plan, but not how the player has done so far
  if (kind === 'adviser') return (s, seat) => { if (seat !== 0) throw new Error('The adviser speaks to the player: use "tour" for the other seat.'); if (!habits && s.day !== day) { day = s.day; own.start(s); } if (!g.atlasAsked(s)) return g.atlasBest(s, g.atlasStakes(s, null).bet); const foresee = state => g.mindForecast(state, level ?? 'expert', habits ?? own); return g.atlasAdvice({ s, stake: null, ahead: foresee(s), foresee }); };
  if (kind === 'fast') return (s, seat) => g.mindForage(s, seat, how, undefined, far);
  if (HABITS[kind]) { const habit = { ...how, ...HABITS[kind] }, noise = generator(seed); return (s, seat) => claim(g, s, seat) ?? g.mindForage(s, seat, habit, habit.blur ? noise : undefined, g.MIND_SOLITARY); }
  if (kind === 'look') return (s, seat) => g.mindLook(s, seat, { ...g.MIND_FAR, ...sight }, how); // looks some evenings ahead
  if (kind === 'tour') return (s, seat) => g.mindTour(s, seat, how, far);
  if (kind === 'step') return (s, seat) => claim(g, s, seat) ?? g.mindOneStep(s, seat, how);
  if (kind === 'casual') return casual(g, generator(seed));
  if (kind === 'rival') { const noise = generator(seed), notes = new g.MindNotes(level ?? 'expert', side); return Object.assign((s, seat) => g.mindRivalMove(s, seat, level ?? 'expert', notes, noise), { reader: notes }); } // it sits on `side`
  if (kind === 'rival115') { const noise = generator(seed); return (s, seat) => g.mindRival(s, seat, level ?? 'expert', noise); } // the rival of V11.5
  if (kind === 'old') return oldRival(g, level ?? 'expert', seed);
  throw new Error(`Who plays like "${name}"?`);
}

/** The stake of somebody who knows that the match counts regions, but does not plan for it. */
function claim(g, s, seat) {
  const region = s.sides[seat].region; if (s.rules.goal !== 'regions' || s.rules.contest || g.kernelHolder(s, region) === seat) return null;
  const move = { t: 'stake', region, amount: Math.ceil(g.kernelStakeToTake(s, seat, region) / 10) * 10 };
  return move.amount < s.sides[seat].cash * 0.3 && g.kernelRefusal(s, seat, move) === null ? move : null;
}

/** Somebody who picks among the sensible moves at random: a site worth trying where they stand, or a trip now and then. */
function casual(g, rnd) {
  return (s, seat) => {
    const side = s.sides[seat], t = s.rules.tables;
    for (let good = 0; good < side.goods.length; good++) if (side.goods[good] >= 1) return { t: 'sell', good, units: Math.floor(side.goods[good]) };
    const answers = side.answer === undefined && g.kernelAsked(s) ? g.kernelDecision(s.asked).options.map((_, option) => ({ t: 'decide', option })).filter(m => g.kernelRefusal(s, seat, m) === null && g.kernelMoveCost(s, seat, m) < side.cash * 0.4) : [];
    if (answers.length > 0) return answers[Math.floor(rnd() * answers.length)];
    if (g.kernelActionsLeft(s, seat) < 1) return null;
    const mine = s.rules.goal === 'regions' && rnd() < 0.5 ? claim(g, s, seat) : null; if (mine) return mine;
    const open = t.sitesIn[side.region].filter(k => !side.closed[k]), stake = Math.max(50, Math.floor(Math.min(side.cash, 500, side.cash * (0.1 + 0.4 * rnd())) / 10) * 10);
    const tries = open.map(site => ({ t: 'challenge', site, stake })).filter(m => g.kernelRefusal(s, seat, m) === null && g.kernelChance(s, seat, m.site) >= 0.35);
    if (tries.length > 0 && rnd() < 0.8) return tries[Math.floor(rnd() * tries.length)];
    const trips = t.regions.map((_, to) => ({ t: 'travel', to })).filter(m => m.to !== side.region && g.kernelRefusal(s, seat, m) === null && g.kernelFare(s, seat, m.to) < side.cash * 0.4);
    return trips.length > 0 ? trips[Math.floor(rnd() * trips.length)] : { t: 'work' };
  };
}

/** V11.0's rival (its candidate list, its scores, its live rules, its bought actions) on states of the rulebook, in either seat. `seen` collects every ranked list it picks from. */
export function oldRival(g, difficulty, seed = 1, seen = null) {
  const t = g.kernelTables(false), base = g.createDefaultGameSettings(), fresh = JSON.parse(JSON.stringify(g.initialGameState)), rng = g.createSeededRng(seed * 31 + 7), tried = new WeakMap();
  const actor = (side, id) => {
    const character = { ...g.CHARACTERS.find(c => c.name === side.who.name), talents: side.who.talents }, kind = id === 'player' ? 'human' : 'ai';
    return {
      ...g.createActorSnapshot({ id, name: id, teamId: id === 'player' ? 'team_player' : 'team_opponent', kind, role: 'leader', character, currentRegion: t.regions[side.region] }),
      character, money: side.cash, inventory: side.goods.flatMap((n, i) => Array(n).fill(t.goods[i])), completedThisSeason: t.sites.filter((_, k) => side.closed[k]).map(x => x.name),
      visitedRegions: t.regions.filter((_, r) => side.visited & (1 << r)), challengesCompleted: [], consecutiveWins: side.streak,
      stats: { strength: side.stats[0], charisma: side.stats[1], luck: side.stats[2], intelligence: side.stats[3] }, level: side.level, xp: side.xp,
      challengeMastery: Object.fromEntries(side.wins.map((n, k) => [t.sites[k].name, n]).filter(([, n]) => n)), overrideFatigue: side.tired, loans: side.loans, investments: [], equipment: [], debuffs: [],
      masteryUnlocks: Object.keys(g.KERNEL_PERKS).filter(k => k !== 'Master of Challenges' && side.perks & g.KERNEL_PERKS[k]), specialAbilityUses: side.abilityLeft, actionsUsedThisTurn: side.used
    };
  };
  const key = c => `${c.type}:${c.data?.region ?? c.data?.resource ?? c.data?.challenge?.name ?? c.data?.recipeId ?? ''}`;
  const next = (s, seat) => {
    const me = s.sides[seat], spent = g.kernelActionsLeft(s, seat) < 1;
    // Out of actions: it buys one more only when it is behind, on a roll of 60%, and when the best move is worth the price.
    if (spent && (g.kernelRefusal(s, seat, { t: 'extra' }) !== null || g.kernelGoalValue(s, seat, 'netWorth') >= g.kernelGoalValue(s, 1 - seat, 'netWorth') || rng.next() >= 0.6)) return null;
    const today = tried.get(me)?.day === s.day ? tried.get(me).set : new Set(); tried.set(me, { day: s.day, set: today });
    const player = actor(s.sides[1 - seat], 'player'), ai = actor(me, 'ai'), n = t.regions.length, mine = seat * n, theirs = (1 - seat) * n, settings = { ...base, winCondition: s.rules.goal, totalDays: s.rules.totalDays };
    const gameState = { // without a match seed it would play as in V9.8; without the rulebook's stamp its odds would leave out weather and season
      ...fresh, gameMode: 'game', selectedMode: 'ai', turnOrder: ['player', 'ai'], aiDifficulty: difficulty, rulesVersion: s.rules.version, matchSeed: seed, matchTerms: { talents: { player: s.sides[1 - seat].who.talents, ai: me.who.talents }, forecast: s.rules.forecast }, matchBoard: g.kernelBoardOf(s) ?? undefined, day: s.day, turnCounter: s.day * 2, currentTurn: 'ai',
      regionDeposits: Object.fromEntries(t.regions.map((code, r) => [code, { ...(s.stakes[theirs + r] ? { player: s.stakes[theirs + r] } : {}), ...(s.stakes[mine + r] ? { ai: s.stakes[mine + r] } : {}) }])),
      weather: t.weathers[Math.min(3, s.weather)], season: t.seasons[s.season], resourcePrices: Object.fromEntries(s.prices.map((p, i) => [t.goods[i], p])),
      supplyDemand: Object.fromEntries(s.sold.map((x, i) => [t.goods[i], x]).filter(([, x]) => x)), activeEvents: s.events.map(e => ({ ...e.source, remainingDays: e.left }))
    };
    const isRejected = c => c.type === 'special_ability' || today.has(key(c));
    if (spent) return g.rivalOverrideWorthBuying({ gameState, player, aiPlayer: ai, settings, weights: g.gameSettingsToWeights(settings), specialAbilityActive: false, isRejected, fareBoost: 1, cost: g.kernelExtraPrice(s, seat) }) ? { t: 'extra' } : null;
    const live = g.rivalLiveHooksFor({ options: { isRejected, paidSlot: me.bought > 0, ...(seen ? { onRanked: list => seen.push(list) } : {}) }, aiState: ai, gameState, playerState: player, settings, difficultyKey: difficulty });
    for (let tries = 0; tries < 8; tries++) {
      const state = g.canonicalStateFromLiveRuntime({ gameState, player, aiPlayer: ai, gameSettings: settings, actorsById: { player, ai } });
      const pick = g.chooseAction(state, 'ai', g.gameSettingsToWeights(settings), rng, { difficultyKey: difficulty, settings, live });
      if (!pick) return null;
      const d = pick.data ?? {}, move = pick.type === 'challenge' ? { t: 'challenge', site: t.siteOf[d.challenge.name], stake: Math.floor(d.wager) } : pick.type === 'travel' ? { t: 'travel', to: t.regionOf[d.region] }
        : pick.type === 'sell' ? { t: 'sell', good: t.goodOf[d.resource], units: 1 } : pick.type === 'craft' ? { t: 'craft', recipe: t.recipeOf[d.recipeId] } : pick.type === 'region_deposit' ? { t: 'stake', region: t.regionOf[d.region], amount: Math.floor(d.amount) } : null;
      if (move && move.t === 'stake') move.amount = Math.max(move.amount, Math.min(Math.floor(me.cash), g.kernelStakeToTake(s, seat, move.region))); // the live game asks for the stake that takes the region
      if (move?.t === 'challenge' && s.rules.version >= g.V115_RULES_VERSION && me.abilityLeft >= 1 && t.sites[move.site].difficulty <= me.who.talents.sure) move.ability = true; // since V11.5 a rival has its character's ability
      if (move && g.kernelRefusal(s, seat, move) === null) return move;
      today.add(key(pick));
    }
    return null;
  };
  next.plain = true; // until V11.4 the live rival used no special ability unless the setting for it was switched on, so it had no second try
  return next;
}
