// The Atlas as plain data: whole matches are played on the rulebook, and on the way every screen is built and read.
// A screen changes nothing, a button's key is the move it names, a button that can be pressed can be carried out,
// reasons add up to the lead, and every plan has steps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { CHARACTERS, generator } from './sides.mjs';

const g = await game(), T = g.kernelTables(false);
const LAYERS = ['holder', 'value', 'rival'], DESK = { tab: 'region', layer: 'holder', question: null };
const FREE_KEYS = /^(menu:market|day:\d+|now|end-day|skip|new-match|results|sell:all|shop:\d+|pilot:steps)$/;

/** Every button, text and bar of a view. */
function* parts(x, name = '') {
  if (x === null || typeof x !== 'object') { yield { name, value: x }; return; }
  if (typeof x.key === 'string' && typeof x.title === 'string' && !('when' in x) && !('rows' in x)) yield { name, move: x }; // steps of the plan and groups have keys of their own
  if (x.kind === 'bars') yield { name, bars: x.rows };
  for (const [k, v] of Object.entries(x)) yield* parts(v, `${name}.${k}`);
}

function readScreens(scene, seen) {
  const { s } = scene, before = g.kernelPrint(s), best = g.atlasBest(s, g.atlasStakes(s, scene.stake).bet), views = [g.atlasSummary(scene), g.atlasMapView(scene), g.atlasDockView(scene, best), g.atlasPlanView(scene, best)];
  for (const region of g.ATLAS_REGION_IDS) views.push(g.atlasRegionView({ ...scene, ui: { ...DESK, region } }));
  // Comparing plans plays the rest of the match several times over, so not every reading asks for it.
  for (const question of [null, 'why', 'foe', ...(seen.reads++ % 4 === 0 ? ['best', 'here'] : [])]) views.push(g.atlasAdviserView({ ...scene, ui: { ...scene.ui, question } }, best));
  assert.equal(g.kernelPrint(s), before, 'looking changes nothing');
  for (const view of views) for (const part of parts(view)) {
    if (typeof part.value === 'string') assert.doesNotMatch(part.value, /NaN|undefined|Infinity|\[object|null/, part.name);
    if (typeof part.value === 'number') assert.ok(Number.isFinite(part.value), part.name);
    if (part.bars) { seen.bars++; assert.equal(part.bars.reduce((sum, row) => sum + row.value, 0), Math.round(scene.rival === '' ? 0 : g.kernelReasons(scene.past, s).lead), 'the reasons add up to the lead'); }
    if (!part.move) continue;
    const { key, blocked } = part.move; seen.keys.add(key.split(':')[0]); seen.buttons++;
    const moves = g.atlasMoves(s, key);
    if (FREE_KEYS.test(key) && !/^(sell|shop)/.test(key)) continue;
    if (/^\d+$/.test(key)) continue; // a site's own key, not a button
    assert.ok(moves, `${key} names a move`);
    if (!FREE_KEYS.test(key)) assert.equal(g.atlasKey(moves[0]), key, 'the key is written from the move and read back into it');
    if (blocked !== undefined || scene.that || s.over) continue;
    // What can be pressed can be done, all of it, for the price that is shown.
    const copy = g.kernelCopy(s), dice = new g.KernelFutureDice(5); let paid = 0;
    for (const move of moves) { const cost = g.kernelMoveCost(copy, 0, move), out = g.kernelPlay(copy, 0, move, dice.roll); assert.ok(out.ok, `${key}: ${out.why}`); paid += cost; seen.played++; }
    if (/^(shop|extra|repay|travel)/.test(key)) assert.equal(copy.sides[0].cash, s.sides[0].cash - paid, `${key} takes what it costs`);
  }
  return best;
}

/** Plays a match on the rulebook, keeps its journal, and reads the screens several times a day. */
function watch(n, seen, { goal = 'money', alone = false } = {}) {
  const rnd = generator(n), rules = g.kernelRules({ version: g.V113_RULES_VERSION, goal, duel: !alone }), registry = new g.GameplayRngRegistry(4000 + n), dice = g.kernelMatchDice(registry);
  const s = g.kernelNewMatch(CHARACTERS[n % 4], CHARACTERS[(n + 1 + (n >> 2)) % 4], rules, ['QLD', 'NSW']), start = g.kernelJournal(s, registry), entries = [], habits = new g.MindHabits(), past = new g.KernelChronicle(habits), rival = alone ? '' : 'Rival', level = ['easy', 'medium', 'hard', 'expert'][n % 4];
  const foresee = (state, style, anew) => g.mindForecast(state, level, habits, style, anew);
  const scene = (extra = {}) => ({ s, past: past.follow({ ...start, entries: [...entries] }), ui: { ...DESK, region: 'QLD', layer: LAYERS[n % 3] }, stake: [null, 200, 500][n % 3], rival, wait: '', status: '', heading: alone ? [] : g.atlasHeading(s), that: null, ahead: foresee(s), foresee, ...extra });
  const steps = g.atlasPlanView(scene()).steps.length;
  while (!s.over) {
    for (const seat of alone ? [0] : [0, 1]) {
      s.turn = seat;
      for (let k = 0; k < 14; k++) {
        const look = seat === 0 && rnd() < 0.3 ? readScreens(scene(), seen) : null;
        const r = rnd(), me = s.sides[seat], move = look && r < 0.5 ? look : r < 0.08 ? { t: 'stake', region: me.region, amount: 300 } : r < 0.14 ? { t: 'borrow' } : r < 0.2 ? { t: 'repay', loan: 0 } : g.mindForage(s, seat);
        if (!move) break;
        if (g.kernelPlay(s, seat, move, dice).ok) entries.push(['m', seat ? 'rival' : 'hand', seat, move]); else if (r >= 0.2) break;
      }
      if (seat === 1 && rnd() < 0.2) readScreens(scene({ wait: 'Rival is playing' }), seen);
      g.kernelEndTurn(s, seat); entries.push(['e', seat]);
    }
    if (alone) { g.kernelEndTurn(s, 1); entries.push(['e', 1]); }
    g.kernelNight(s, dice); entries.push(g.kernelNightEntry(s)); seen.nights++;
  }
  readScreens(scene(), seen);
  // and any day of it afterwards
  const journal = { ...start, entries: [...entries] };
  for (const day of [1, 2, Math.floor(s.day / 2), s.day - 1]) {
    const that = g.atlasDayOf(journal, day, rival, level); assert.ok(that, `day ${day} can be looked at again`); assert.equal(that.s.day, day);
    readScreens({ ...scene(), s: that.s, past: that.past, that, heading: [], ahead: that.ahead, foresee: that.foresee }, seen);
  }
  return steps;
}

test('every site of the game has its place on the map, in its own region', () => {
  assert.equal(T.sites.length, 32);
  for (const site of T.sites) assert.ok(g.ATLAS_PLACES[site.name], `${site.name} has a place`);
  assert.equal(Object.keys(g.ATLAS_PLACES).length, 32, 'and there are no others');
});

test('screens of whole matches: nothing changes, keys are moves, prices hold, reasons add up', t => {
  const seen = { keys: new Set(), reads: 0, buttons: 0, played: 0, bars: 0, nights: 0 };
  for (let n = 0; n < 12; n++) { const steps = watch(n, seen); assert.ok(steps >= 3, `${CHARACTERS[n % 4]} has a plan on the first day: ${steps} steps`); }
  for (const goal of ['netWorth', 'regions', 'challenges']) for (let n = 0; n < 4; n++) watch(20 + n, seen, { goal });
  for (let n = 0; n < 4; n++) watch(40 + n, seen, { alone: true });
  t.diagnostic(`${seen.nights} days, ${seen.buttons} buttons read, ${seen.played} moves tried on a copy, ${seen.bars} explanations; kinds: ${[...seen.keys].filter(k => !/^\d+$/.test(k)).sort().join(', ')}`);
  for (const kind of ['try', 'travel', 'sell', 'shop', 'stake', 'work', 'extra', 'borrow', 'repay', 'day', 'now', 'new-match', 'end-day', 'skip']) assert.ok(seen.keys.has(kind), `${kind} was among them`);
});

test('a day in lines: tries that failed at one site are one line, and so are the sales', () => {
  const { s } = position(g, { day: 9, n: 77, kind: 'contested' }), site = 6, name = g.atlasSiteAs(s.rules.tables.sites[site].name), at = (move, cash, more = {}) => ({ after: s, out: { ok: true, seat: 1, move, cash, expected: 0, actions: 1, ...more } });
  const lost = at({ t: 'challenge', site, stake: 400 }, -400, { won: false }), won = at({ t: 'challenge', site, stake: 400 }, 860, { won: true }), sale = at({ t: 'sell', good: 3, units: 1 }, 150);
  assert.deepEqual(g.atlasDayLines([lost, sale, lost], 'Explorer'), [`Explorer lost twice at ${name}: ${g.atlasPlus(-800)}`, 'Explorer sold goods for $150']);
  assert.deepEqual(g.atlasDayLines([lost, lost, lost, won, sale, sale], 'You'), [`You lost 3 times at ${name}: ${g.atlasPlus(-1200)}`, `You won ${name}: +$860`, 'You sold goods for $300']);
  assert.deepEqual(g.atlasDayLines([lost, won], 'You'), [`You lost at ${name}: ${g.atlasPlus(-400)}`, `You won ${name}: +$860`]);
});

test("the answer to a move of one's own uses the words of the map's buttons", () => {
  const say = g.atlasOwnWords;
  assert.equal(say('You deposited $310 in Canberra (ACT). You now control Canberra (ACT)!'), 'You staked $310 on Canberra (ACT) and hold it now.');
  assert.equal(say('You deposited $20 in Victoria.'), 'You staked $20 on Victoria.');
  assert.equal(say('You deposited $20 in Victoria. Level 6! Every ability +1.'), 'You staked $20 on Victoria. Level 6! Every ability +1.');
  assert.equal(say('Traveled to Victoria for $221. Found Dairy!'), 'Travelled to Victoria for $221. Found Dairy!');
  assert.equal(say('Bought 3x Wine for $540.'), 'Bought 3 × Wine for $540.');
  // Every sentence the rulebook has about a stake, a trip and a purchase, for all regions.
  for (let region = 0; region < T.regions.length; region++) for (const took of [false, true]) {
    const name = g.kernelRegionName(T, region), told = say(`You deposited $20 in ${name}.${took ? ` You now control ${name}!` : ''}`);
    assert.equal(told, `You staked $20 on ${name}${took ? ' and hold it now' : ''}.`); assert.ok(!/deposit|control|Traveled/.test(told), told);
  }
});

test('inside a sentence every site has a noun, and a question with it means the same site', () => {
  const { s } = position(g, { kind: 'meeting', goal: 'money', day: 12, n: 3 }), T = s.rules.tables, names = g.askNamesIn(s, 'Scientist'), said = T.sites.map(site => g.atlasSiteAs(site.name));
  assert.deepEqual(Object.keys(g.ATLAS_SITE_WORDS).sort(), T.sites.map(site => site.name).sort(), 'one for each site and none too many'); assert.equal(new Set(said).size, T.sites.length, 'no two alike');
  for (const [k, name] of said.entries()) {
    assert.doesNotMatch(name, /^(visit|tour|explore|make|surf|swim|spot|dive|hike|feed|hot)\b/i, name);
    for (const ask of [n => `What are my odds at ${n}?`, n => `Can Scientist take ${n} from me?`, n => `Try ${n} now`, n => `What is ${n} in real life?`, n => `Why not ${n}?`]) { const [old, now] = [T.sites[k].name, name].map(n => g.askUnderstand(ask(n), names)); assert.equal(now.site, k, ask(name)); assert.deepEqual([now.kind, now.about], [old.kind, old.about], ask(name)); }
  }
});

test('the morning card tells the rival\'s turn in a few lines: attempts together, the way, what changed on the map', () => {
  const { s } = position(g, { day: 9, n: 77, kind: 'contested' }), at = (move, cash, more = {}) => ({ after: s, out: { ok: true, seat: 1, move, cash, expected: 0, actions: 1, ...more } }), T = s.rules.tables, region = T.sites[6].region, there = g.atlasRegionName(s, region);
  const win = (site, cash, more) => at({ t: 'challenge', site, stake: 400 }, cash, { won: true, ...more }), lost = site => at({ t: 'challenge', site, stake: 400 }, -400, { won: false }), sale = at({ t: 'sell', good: 3, units: 1 }, 150), more = at({ t: 'extra' }, -600), go = to => at({ t: 'travel', to }, -200), back = (r, holder = null) => at({ t: 'back', region: r }, -300, { holder });
  const near = T.sitesIn[region], other = T.sites.findIndex(one => one.region !== region), away = g.atlasRegionName(s, T.sites[other].region), say = moves => g.atlasTurnLines(moves, 'Explorer');
  assert.deepEqual(say([win(near[0], 860), sale, more]), [`Explorer won ${g.atlasSiteAs(T.sites[near[0]].name)}: +$860`], 'one attempt keeps its name; sales and extra actions stay in the log');
  assert.deepEqual(say([win(near[0], 860), win(near[1], 640)]), [`Explorer won both attempts in ${there}: +$1,500`]);
  assert.deepEqual(say([win(near[0], 860), lost(near[1]), win(near[2], 640, { took: true }), go(3)]), [`Explorer won 2 of 3 attempts in ${there}: +$1,100, and now holds ${there}`, `Explorer moved to ${g.atlasRegionName(s, 3)}`]);
  assert.deepEqual(say([lost(near[0]), lost(other), lost(near[1])]), [`Explorer lost all 3 attempts in ${there} and ${away}: ${g.atlasPlus(-1200)}`]);
  assert.deepEqual(say([lost(near[0]), lost(near[0])]), [`Explorer lost twice at ${g.atlasSiteAs(T.sites[near[0]].name)}: ${g.atlasPlus(-800)}`]);
  assert.deepEqual(say([go(region), win(near[0], 860), lost(near[1])]), [`Explorer moved to ${there}`, `Explorer won 1 of 2 attempts in ${there}: +$460`], 'in the order in which it happened');
  assert.deepEqual(say([go(3), go(4)]), [`Explorer moved to ${g.atlasRegionName(s, 3)}, then ${g.atlasRegionName(s, 4)}`]);
  assert.deepEqual(say([back(1)]), [`Explorer backed ${g.atlasRegionName(s, 1)}`]); assert.deepEqual(say([back(1, 1)]), [`Explorer backed ${g.atlasRegionName(s, 1)} and holds it`]);
  assert.deepEqual(say([back(1, 1), back(3)]), [`Explorer backed ${g.atlasRegionName(s, 1)} and ${g.atlasRegionName(s, 3)} and holds ${g.atlasRegionName(s, 1)}`]); assert.deepEqual(say([back(1, 1), back(3, 1)]), [`Explorer backed ${g.atlasRegionName(s, 1)} and ${g.atlasRegionName(s, 3)} and holds both`]);
  const put = (r, holder = null) => at({ t: 'stake', region: r, amount: 20 }, -20, { holder }); assert.deepEqual(say([put(1, 1), put(3, 1), put(4, 1)]), [`Explorer staked $60 on ${[1, 3, 4].map(r => g.atlasRegionName(s, r)).join(', ').replace(/, ([^,]*)$/, ' and $1')} and holds them all`]);
  assert.deepEqual(say([sale, sale, more]), ['Explorer paid $600 for one more action', 'Explorer sold goods for $300'], 'a day without anything else still says something'); assert.deepEqual(say([]), []);
  // Backing or staking is told with the way.
  const [a, b, c] = [1, 3, 4].map(r => g.atlasRegionName(s, r));
  assert.deepEqual(say([go(1), back(1)]), [`Explorer moved to ${a} and backed it`]); assert.deepEqual(say([go(1), back(1, 1)]), [`Explorer moved to ${a}, backed it and holds it`]);
  assert.deepEqual(say([go(1), back(1), go(3), back(3, 1)]), [`Explorer moved to ${a}, then ${b}, backed both and holds ${b}`]); assert.deepEqual(say([go(1), back(1, 1), go(3), back(3, 1)]), [`Explorer moved to ${a}, then ${b}, backed both and holds both`]);
  assert.deepEqual(say([go(1), back(1), go(3), back(3)]), [`Explorer moved to ${a}, then ${b}, and backed both`]);
  assert.deepEqual(say([back(1, 1), go(3), back(3)]), [`Explorer moved to ${b}, backed ${a} and ${b} and holds ${a}`]); assert.deepEqual(say([go(1), go(3), back(3)]), [`Explorer moved to ${a}, then ${b}, and backed ${b}`]);
  assert.deepEqual(say([back(1), go(3), back(3)]), [`Explorer moved to ${b} and backed ${a} and ${b}`]); assert.deepEqual(say([put(1, 1), go(3)]), [`Explorer moved to ${b}, staked $20 on ${a} and holds it`]);
  assert.deepEqual(say([go(1), put(1, 1), go(3), put(3), go(4), put(4, 1)]), [`Explorer moved to ${a}, then ${b}, then ${c}, staked $60 there and holds ${a} and ${c}`]);
  assert.deepEqual(say([lost(near[0]), go(3), back(3, 1)]), [`Explorer lost at ${g.atlasSiteAs(T.sites[near[0]].name)}: ${g.atlasPlus(-400)}`, `Explorer moved to ${b}, backed it and holds it`], 'and the order stays');
  assert.deepEqual(g.atlasTurnLines([go(1), back(1, 1)], 'You'), [`You moved to ${a}, backed it and hold it`]);
  // A business and its next step.
  const build = (r, step) => ({ after: { ...s, levels: s.levels.map((n, i) => (i === r ? step : n)) }, out: { ok: true, seat: 1, move: { t: 'invest', region: r }, cash: -900, expected: 0, actions: 1 } }), [x, y] = [1, 3].map(r => T.business[r].name);
  assert.deepEqual(say([build(1, 1)]), [`Explorer bought ${x}`]); assert.deepEqual(say([build(1, 1), build(1, 2)]), [`Explorer bought ${x} and expanded it`]); assert.deepEqual(say([build(1, 2), build(1, 3), build(3, 1)]), [`Explorer expanded ${x}, expanded it and bought ${y}`]);
  assert.deepEqual(say([build(1, 1), build(1, 2), build(1, 3)]), [`Explorer bought ${x} and expanded it twice`]);
  assert.deepEqual(g.atlasDayLines([go(1), back(1, 1), build(1, 1), build(1, 2)], 'Explorer'), [`Explorer moved to ${a}`, `Explorer backed ${a} and holds it`, `Explorer bought ${x}`, `Explorer expanded ${x}`], 'the log keeps every step');
});

test('the last morning says what counts tonight', () => {
  for (const [goal, words] of [['money', /only cash counts tonight/], ['netWorth', /what you own count tonight/], ['regions', /regions held tonight/], ['challenges', /points won today/]]) {
    const { s } = position(g, { day: 9, n: 77, kind: 'apart', goal }), last = g.kernelCopy(s), eve = g.kernelCopy(s); last.day = s.rules.totalDays - 1; eve.day = last.day - 1;
    assert.match(g.atlasMorningCard(eve, last, [{ text: 'Day' }], [], 'Explorer').lines[0], words); assert.ok(!g.atlasMorningCard(s, eve, [{ text: 'Day' }], [], 'Explorer').lines.some(line => /last day/.test(line)));
  }
});

test('the morning card says which regions the player lost, whatever took them', () => {
  const { s } = position(g, { day: 9, n: 77, kind: 'meeting' }), dusk = g.kernelCopy(s), names = s.rules.tables.regions.map((_, r) => g.atlasRegionName(s, r)), lead = s.rules.contest.lead;
  dusk.sides.forEach(side => side.influence.fill(0)); for (const r of [1, 3, 4, 6]) dusk.sides[0].influence[r] = lead;
  const morning = (after, before = after) => g.atlasMorningCard(before, after, [{ text: 'Day' }], [], 'Explorer', undefined, [], dusk).lines, lost = after => morning(after).filter(line => line.startsWith('You no longer hold'));
  const after = g.kernelCopy(dusk); assert.deepEqual(lost(after), [], 'nothing was lost');
  after.sides[1].influence[3] = 1; assert.deepEqual(lost(after), [`You no longer hold ${names[3]}`], 'the rival does not hold it, but the player does not either');
  after.sides[1].influence[1] = 2 * lead; assert.deepEqual(lost(after), [`You no longer hold ${names[1]} and ${names[3]}`]);
  after.sides[0].influence.fill(0); assert.deepEqual(lost(after), [`You no longer hold ${names[1]}, ${names[3]} and 2 more`]); assert.equal(morning(after)[0], lost(after)[0], 'it stands first');
  assert.deepEqual(g.atlasMorningCard(after, after, [{ text: 'Day' }], [], 'Explorer').lines.filter(line => /no longer/.test(line)), [], 'without a rival’s move the evening is the state before the night');
  after.sides[0].influence[5] = lead; assert.ok(!lost(after)[0].includes(names[5]));
  // Under the older rules the larger stake holds a region.
  const old = position(g, { day: 9, n: 77, kind: 'apart', goal: 'regions' }).s, eve = g.kernelCopy(old), dawn = g.kernelCopy(old), n = old.rules.tables.regions.length; eve.stakes[2] = 400; eve.stakes[n + 2] = 0; dawn.stakes[2] = 400; dawn.stakes[n + 2] = 420;
  assert.equal(g.kernelHolder(eve, 2), 0); assert.equal(g.kernelHolder(dawn, 2), 1); assert.equal(g.atlasMorningCard(eve, dawn, [{ text: 'Day' }], [], 'Explorer').lines[0], `You no longer hold ${names[2]}`);
});

test('a new season stands first on the morning card, before what the rival did', () => {
  const dice = () => 0.5; dice.at = () => 0.5; let decided = 0;
  for (const kind of ['contested', 'apart']) for (let n = 0; n < 6; n++) {
    const { s } = position(g, { day: 7 * (1 + n % 3), n: 90 + n, kind }), before = g.kernelCopy(s), after = g.kernelCopy(s); if (s.over) continue; const night = g.kernelNight(after, dice); if (after.over) continue;
    const move = { out: { ok: true, seat: 1, move: { t: 'travel', to: 3 }, cash: -200, expected: 0, actions: 1 }, after: before }, { lines } = g.atlasMorningCard(before, after, g.kernelNightStory(before, after, night, 'Explorer'), [move], 'Explorer', night), at = lines.findIndex(line => /^Explorer moved to/.test(line));
    assert.match(lines[0], /(Autumn|Winter|Spring) begins: every challenge is open again$/); if (kind === 'contested') assert.match(lines[1], /star region now and pays double.* faded$/); decided += lines.slice(0, at).some(line => /^Decision today/.test(line)) ? 1 : 0;
    assert.equal(lines.slice(at + 1).some(line => /every challenge is open|star region now|^Decision today|^Below/.test(line)), false, lines.join(' | '));
  }
});

test('the morning card counts the nights until an early end, in its own words', () => {
  const { s } = position(g, { day: 9, n: 77, kind: 'apart', alone: false }); s.rules = { ...s.rules, mercy: true }; const say = (mine, theirs, day = 9, goal = 'money') => { const c = g.kernelCopy(s); c.day = day; c.rules = { ...s.rules, goal }; c.sides[0].aheadNights = mine; c.sides[1].aheadNights = theirs; return g.atlasMercyLine(c, 'Explorer'); };
  assert.equal(say(0, 0), ''); assert.equal(say(0, 2), 'Explorer has five times your cash: 3 more nights like this and the match is over'); assert.equal(say(4, 0), 'You have five times Explorer’s cash: 1 more night like this and you win early');
  assert.equal(say(0, 1, 9, 'regions'), 'Explorer has far more regions than you: 4 more nights like this and the match is over'); assert.equal(say(1, 0, 9, 'challenges'), 'You have five times Explorer’s points: 4 more nights like this and you win early');
  assert.equal(say(0, 1, s.rules.totalDays - 4), '', 'a count that cannot be completed is not told'); const c = g.kernelCopy(s); c.rules = { ...s.rules, mercy: false }; c.sides[1].aheadNights = 3; assert.equal(g.atlasMercyLine(c, 'Explorer'), '');
});

test('the morning card tells the weather once: what it is, and what is coming', () => {
  for (let n = 0; n < 8; n++) {
    const { s } = position(g, { day: 5 + n, n: 80 + n, kind: n % 2 ? 'contested' : 'balanced' }), before = g.kernelCopy(s), after = g.kernelCopy(s); before.weather = (s.weather + n) % 4;
    const { lines } = g.atlasMorningCard(before, after, [{ text: 'Day' }], [], 'Explorer'), told = lines.filter(line => /sunny|rainy|cloudy|stormy/i.test(line));
    assert.equal(told.length, 1, lines.join(' | ')); assert.equal(/ today; /.test(told[0]), before.weather !== after.weather, told[0]); assert.ok(/omorrow|for the next/.test(told[0]), told[0]);
  }
});

test('keys that name nothing are refused', () => {
  const s = g.kernelNewMatch('Tourist', 'Scientist', g.kernelRules({}), ['QLD', 'NSW']);
  for (const key of ['', 'try', 'try:x:1', 'travel:-1', 'travel:1.5', 'buy:1', 'shop:99', 'fly:2', 'stake:1']) { assert.equal(g.atlasMoves(s, key), null, key); assert.equal(g.atlasDeal(s, key), 'none', key); }
});

test('the same key is another deal as soon as its price or its odds change', () => {
  const s = g.kernelNewMatch('Tourist', 'Scientist', g.kernelRules({}), ['QLD', 'NSW']), key = `travel:${T.regionOf.VIC}`, before = g.atlasDeal(s, key), later = g.kernelCopy(s);
  later.weather = T.weathers.indexOf('Stormy');
  assert.notEqual(g.atlasDeal(later, key), before);
  const poorer = g.kernelCopy(s); poorer.sides[0].cash = 40; assert.match(g.atlasDeal(poorer, key), /you have \$40/);
});

test('the stake: three amounts, a choice stays, and nobody bets more than is there', () => {
  const s = g.kernelNewMatch('Tourist', 'Scientist', g.kernelRules({}), ['QLD', 'NSW']);
  for (const cash of [60, 140, 400, 900, 2000, 50000]) {
    s.sides[0].cash = cash; const free = g.atlasStakes(s, null);
    assert.deepEqual(free.options, [200, 350, 500]); assert.ok(free.bet <= Math.max(50, cash * 0.45), `${free.bet} of ${cash}`);
    for (const chosen of free.options) { const { value, bet } = g.atlasStakes(s, chosen); assert.equal(value, chosen); assert.equal(bet, Math.max(50, Math.min(chosen, Math.floor(cash / 10) * 10))); }
  }
});
