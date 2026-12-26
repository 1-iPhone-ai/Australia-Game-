// The rival of V12.0 by itself: which matches get it, what its move depends on and what it must not depend on, what it
// remembers, and that every word it says can be counted again by somebody who only watched the match.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { about, lab, PEOPLE } from '../../tools/lab/match.mjs';
import { position } from './scenes.mjs';
import { makers } from './sides.mjs';

const { g, play, player, rules } = await lab(), LEVELS = ['easy', 'medium', 'hard', 'expert'], GOALS = ['money', 'netWorth', 'challenges', 'regions'], SETS = ['australia', 'balanced'];
const never = () => { throw new Error('this level asked for a random number'); };

test('a new match against one rival gets the rival that plans; every other match keeps the rules it had', () => {
  const stamp = g.v120RulesVersionForNewMatch, trial = { contestedRules: true };
  assert.deepEqual([stamp({}, 'ai'), stamp(trial, 'ai'), stamp(trial, 'ai', true)], [1160, 1210, 1160], 'against the AI; contested; the guided first match');
  assert.deepEqual(['single', 'grand_tour', 'scenario'].map(mode => stamp(trial, mode)), [1150, 1150, 1150], 'matches that count something else');
  assert.deepEqual(['team_human_ai_vs_ai_ai', 'team_ai_vs_ai'].map(mode => stamp(trial, mode)), [1110, 1110], 'teams');
  assert.equal(stamp({ classicRulesV100: true }, 'ai'), 1000, 'the classic rules of V10.0');
  assert.deepEqual([1000, 1110, 1130, 1150, 1160, 1199, 1200, 1210, 1300].map(g.v120PlanningRival), [false, false, false, false, true, true, false, true, true]);
  for (const kind of ['balanced', 'contested']) { // matches that began on V11.5 are played to their end by its rival
    const { s } = position(g, { day: 9, n: 3, kind }); s.turn = 1;
    const now = g.kernelRivalDecision(s, 'hard', () => 0.5), then = kind === 'contested' ? g.mindRival(s, 1, 'hard', () => 0.5) : null;
    if (then) assert.deepEqual(now.data.move, then); else assert.equal(now, undefined, 'the chooser of V11.0 decides');
  }
});

test('its move depends on nothing but the table and its notes, it is worked out without dice, and thinking changes nothing', t => {
  const asked = { easy: 0, medium: 0, hard: 0, expert: 0 };
  LEVELS.forEach((level, i) => SETS.forEach((set, j) => {
    const rival = player(`rival:${level}`, { seed: i + 1 }), rule = rules({ set, goal: GOALS[(i + j) % 4] });
    const watched = Object.assign((s, seat) => {
      const before = g.kernelPrint(s), notes = JSON.stringify(rival.reader), copy = g.kernelUnpack(JSON.parse(JSON.stringify(g.kernelPack(s)))), move = rival(s, seat); asked[level]++;
      assert.equal(g.kernelPrint(s), before); assert.equal(JSON.stringify(rival.reader), notes);
      if (level !== 'easy') assert.deepEqual(g.mindRivalMove(copy, seat, level, rival.reader, never), move, `${level}, ${set}, day ${s.day}`);
      return move;
    }, { reader: rival.reader });
    play({ seed: 520000 + i, who: [PEOPLE[i], PEOPLE[(i + 1 + j) % 4]], players: [player('fast'), watched], rules: rule });
  }));
  t.diagnostic(`moves asked for twice: ${JSON.stringify(asked)}`); for (const level of LEVELS) assert.ok(asked[level] > 100, level);
});

test('where you stand and what you hold changes its next move', t => {
  const rule = rules({ set: 'australia' }), found = {};
  for (const level of LEVELS.slice(1)) {
    let places = 0, others = 0, any = 0, held = 0, spots = 0, k = 0;
    for (let n = 0; n < 6; n++) {
      const rival = player(`rival:${level}`, { seed: n + 1 }), a = n % 4, b = (a + 1 + (n >> 2)) % 4;
      const first = (s, seat) => { // at every tenth of its moves that takes an action: the same table with you in every other region, and with your influence two points higher in each
        const next = c => about(g.mindRivalMove(c, 1, level, rival.reader, never)), now = s.day < 28 ? next(g.kernelCopy(s)) : 'end';
        if (/^(challenge|travel|back|invest)/.test(now) && k++ % 10 === 3) {
          let here = false; spots++;
          for (let r = 0; r < 8; r++) {
            if (r !== s.sides[0].region) { const c = g.kernelCopy(s); c.sides[0].region = r; places++; if (next(c) !== now) { others++; here = true; } }
            const c = g.kernelCopy(s); c.sides[0].influence[r] += 2; if (next(c) !== now) held++;
          }
          if (here) any++;
        }
        return rival(s, seat);
      };
      play({ seed: 521000 + n, who: [PEOPLE[a], PEOPLE[b]], players: [player('fast'), Object.assign(first, { reader: rival.reader })], rules: rule });
    }
    found[level] = `${spots} positions: another move for ${Math.round(others / places * 100)}% of your other places, in ${Math.round(any / spots * 100)}% of the positions for one of them, and for ${Math.round(held / spots / 8 * 100)}% of the regions where you had more influence`;
    assert.ok(others / places >= 0.2, `${level}: ${found[level]}`); assert.ok(any / spots >= 0.4, `${level}: ${found[level]}`); // a small sample; tools/lab/sense.mjs measures it on many positions
  }
  for (const [level, text] of Object.entries(found)) t.diagnostic(`${level}: ${text}`);
});

/** A fast player who always travels to the next region along the coast that has something open. */
const COAST = [3, 1, 0, 6, 5, 4, 7, 2]; // QLD, NSW, ACT, VIC, TAS, SA, WA, NT
const alongTheCoast = (s, seat, step = 1) => { const at = COAST.indexOf(s.sides[seat].region); for (let i = 1; i < 8; i++) { const to = COAST[(at + step * i + 8 * i) % 8]; if (s.rules.tables.sitesIn[to].some(k => !s.sides[seat].closed[k]) && g.kernelFare(s, seat, to) <= s.sides[seat].cash) return to; } return -1; };
const coaster = (s, seat) => { const move = g.mindForage(s, seat, g.MIND_STEADY, undefined, g.MIND_SOLITARY), to = move?.t === 'travel' ? alongTheCoast(s, seat) : -1; return to >= 0 && g.kernelRefusal(s, seat, { t: 'travel', to }) === null ? { t: 'travel', to } : move; };

/** Plays a match and keeps a record of its own, as somebody would who only watches the map. */
function watchedMatch({ level, seed, who, me, goal = 'money' }) {
  const rival = player(`rival:${level}`, { seed }), notes = rival.reader, trips = [], moves = [], mornings = new Map(), told = [], where = new Map(), claims = [];
  const holders = s => s.rules.tables.regions.map((_, r) => g.kernelHolder(s, r)), look = s => { mornings.set(s.day, { held: holders(s), star: s.star }); if (notes.claim && claims.at(-1)?.day !== notes.claim.day) claims.push(notes.claim); };
  const mine = Object.assign((s, seat) => me(s, seat), { says: (s, seat) => { if (s.day === 1) look(s); const to = me.says?.(s, seat) ?? -1; if (to >= 0) told.push([s.day, to]); return to; } });
  const s = play({ seed, who, rules: rules({ set: 'australia', goal }), players: [mine, rival], watch: {
    before: (state, seat, move) => (seat === 0 && move.t === 'travel' ? { up: alongTheCoast(state, 0), down: alongTheCoast(state, 0, -1), foe: state.sides[1].region } : null),
    move: (state, seat, move, out, was) => { if (!out.ok) return; if (seat === 0) { if (move.t === 'travel') trips.push({ day: state.day, to: move.to, ...was }); where.set(state.day, [...(where.get(state.day) ?? []), state.sides[0].region]); } else if (out.actions > 0) moves.push({ day: state.day, move, at: state.sides[1].region, you: state.sides[0].region, theirs: state.sides[0].influence.slice(), own: state.sides[1].influence.slice() }); },
    end: (state, seat) => { if (seat === 0) where.set(state.day, [...(where.get(state.day) ?? []), state.sides[0].region]); },
    night: look
  } });
  return { s, notes, trips, moves, mornings, told, where, claims };
}

/** Counts everything the rival said again. Returns what kinds of remarks there were. */
function recount({ s, notes, trips, moves, mornings, told, where, claims }) {
  const kinds = {}, days = notes.said.map(x => x.day); assert.equal(new Set(days).size, days.length, 'one remark a day at most');
  for (const one of notes.said) {
    kinds[one.kind] = (kinds[one.kind] ?? 0) + 1; const text = g.atlasRemark(s, one), T = s.rules.tables;
    if (one.kind === 'habit') { // the last eight trips for which the habit had something to say, before that morning
      const road = one.road, fits = trips.filter(x => x.day < one.day).map(x => ({ said: road.by === 'coast' ? (road.step === 1 ? x.up : x.down) : road.by === 'home' ? road.region : x.foe, to: x.to, from: x })).slice(-20);
      if (road.by === 'coast') { const last = fits.filter(x => x.said >= 0).slice(-8); assert.deepEqual([one.trips, one.hits], [last.length, last.filter(x => x.said === x.to).length], `day ${one.day}: ${text}`); assert.match(text, new RegExp(`^You follow the coast: ${one.hits} of your last ${one.trips} trips`)); }
      assert.ok(one.hits <= one.trips && one.hits >= one.trips / 2 && one.trips >= 2, text);
    }
    if (one.kind === 'grudge') { assert.equal(mornings.get(one.day).held[one.region], 0, `day ${one.day}: ${text}`); assert.equal(mornings.get(one.day - 1).held[one.region], 1, text); assert.ok(text.includes(T.regions[one.region]) || text.startsWith('You took '), text); }
    if (one.kind === 'broken') { const said = told.filter(([day, to]) => to === one.region && day < one.day).at(-1); assert.ok(said, `nobody said ${T.regions[one.region]}`); for (const day of [said[0], said[0] + 1]) if (day < one.day) assert.ok(!where.get(day)?.includes(one.region) || told.some(([d]) => d === day && d !== said[0]), `day ${one.day}: you were in ${T.regions[one.region]} on day ${day}`); }
    if (one.kind === 'aim') { const at = mornings.get(one.day); assert.equal(one.star, at.star); const land = g.MIND_LANDS_OF[one.aim]; if (land) for (const r of land) assert.ok(text.includes(g.atlasRegionName(s, r)), text); }
  }
  for (const claim of claims.slice(0, -1).concat(notes.claim ?? [])) { // the last state of a claim is only known for the one still open
    if (claim !== notes.claim) continue;
    const since = moves.filter(x => x.day >= claim.day), land = g.MIND_LANDS_OF[claim.aim];
    const fits = since.filter(x => (land ? land.includes(x.at) : claim.aim === 'star' ? x.at === claim.star : claim.aim === 'shadow' ? x.at === x.you || x.theirs[x.at] > x.own[x.at] : claim.aim === 'income' ? ['back', 'invest'].includes(x.move.t) : ['challenge', 'travel'].includes(x.move.t)));
    assert.deepEqual([claim.moves, claim.fit], [since.length, fits.length], `since day ${claim.day}: ${claim.aim}`);
  }
  return kinds;
}

test('every remark can be counted again: habits, regions you took, words you broke, what it said it was after', t => {
  const all = {}, wordy = (s, seat) => coaster(s, seat); wordy.says = s => (s.day % 4 === 1 && s.day < 28 ? (s.sides[0].region + 3) % 8 : -1); // says something every fourth day and goes along the coast anyway
  let known = 0; const N = 8;
  for (let n = 0; n < N; n++) for (const level of ['hard', 'expert']) {
    const one = watchedMatch({ level, seed: 522000 + n, who: [PEOPLE[n % 4], PEOPLE[(n + 1 + (n >> 2)) % 4]], me: wordy, goal: GOALS[n % 4] });
    const kinds = recount(one); for (const [kind, k] of Object.entries(kinds)) all[kind] = (all[kind] ?? 0) + k;
    if (one.notes.said.some(x => x.kind === 'habit' && x.road.by === 'coast')) known++;
  }
  t.diagnostic(`${N * 2} matches: ${JSON.stringify(all)}; the coast noticed in ${known}`);
  for (const kind of ['aim', 'habit', 'grudge', 'broken']) assert.ok(all[kind] > 0, `${kind} was never said`);
  assert.ok(known >= N * 1.5, `only ${known} of ${N * 2} noticed somebody who always follows the coast`);
});

test('it does not see habits that are not there', () => {
  let seen = 0; const N = 8;
  for (let n = 0; n < N; n++) { const { notes } = watchedMatch({ level: 'expert', seed: 523000 + n, who: [PEOPLE[n % 4], PEOPLE[(n + 1) % 4]], me: player('fast') }); if (notes.said.some(x => x.kind === 'habit')) seen++; }
  assert.ok(seen <= 1, `a habit in ${seen} of ${N} matches of somebody who goes where most waits`);
});

test('what you tell it: the last word of a day counts, a new day breaks the old one, and it believes you as long as you mostly keep your word', () => {
  const { s } = position(g, { day: 4, n: 5, kind: 'meeting', spent: 0 }), notes = new g.MindNotes('expert'), at = s.sides[0].region, [a, b, c] = [0, 1, 2, 3, 4, 5, 6, 7].filter(r => r !== at);
  const say = region => notes.read({ state: s, entry: ['s', 0, region] }), night = () => { s.day++; notes.read({ state: s, night: {}, entry: ['n'] }); }, road = () => notes.expects(s).road;
  notes.start(s); say(at); assert.deepEqual(notes.told, [], 'where you stand is no announcement');
  say(a); assert.deepEqual(notes.told, [{ region: a, day: 4, kept: null }]); assert.deepEqual(road(), { by: 'home', region: a }, 'nobody has lied yet');
  say(b); assert.deepEqual(notes.told, [{ region: b, day: 4, kept: null }], 'the last word of the day');
  night(); assert.deepEqual(road(), { by: 'home', region: b }, 'it counts on it the next day, too');
  say(c); assert.deepEqual(notes.told.map(x => x.kept), [false, null], 'another region on another day');
  s.sides[0].region = c; notes.read({ state: s, outcome: { ok: true, seat: 0, move: { t: 'travel', to: c }, actions: 1 }, entry: ['m'] }); assert.deepEqual(notes.told.map(x => x.kept), [false, true]);
  assert.notDeepEqual(road(), { by: 'home', region: c }, 'a kept word is done');
  say(a); night(); assert.equal(notes.told.at(-1).kept, null); night(); assert.equal(notes.told.at(-1).kept, false, 'neither on that day nor on the next');
  assert.ok(notes.said.some(x => x.kind === 'broken' && x.region === a && x.day === s.day) || notes.said.at(-1).day === s.day, 'it says so, unless it has something else to say that morning');
  say(b); night(); night(); say(a); assert.ok(notes.trust() < 0.5); assert.notDeepEqual(road(), { by: 'home', region: a }, 'nobody believes somebody who lies');
  const deaf = new g.MindNotes('medium'); deaf.start(s); deaf.read({ state: s, entry: ['s', 0, a] }); assert.equal(deaf.expects(s), g.MIND_STEADY, 'Medium takes no notice');
});

test('a side that sabotage keeps where it is plans its day there', () => {
  let looked = 0, would = 0;
  for (const kind of ['apart', 'meeting']) for (const goal of GOALS) for (const [n, day] of [2, 5, 9, 13, 17, 22, 26].entries()) {
    const x = position(g, { kind, goal, day, n, who: n % 4, foe: (n + 1) % 4, spent: n % 3 }), { s, notes } = x; if (s.over) continue;
    const kept = g.kernelCopy(s); for (const side of kept.sides) side.mods = { ...side.mods, grounded: true };
    for (const seat of [0, 1]) { // whatever is asked for a move: the rival's mind at every level, the adviser, and the players the forecast imagines
      const minds = [['adviser', c => g.atlasBest(c, g.atlasStakes(c, null).bet)], ['forager', c => g.mindForage(c, seat)], ['tour', c => g.mindTour(c, seat)], ['one step', c => g.mindOneStep(c, seat)], ...LEVELS.map(level => [level, c => g.mindRivalMove(c, seat, level, notes, () => 0.9)])];
      for (const [name, mind] of minds) {
        if (name === 'adviser' && seat === 1) continue;
        const free = g.kernelCopy(s), c = g.kernelCopy(kept); free.turn = seat; c.turn = seat;
        if (mind(free)?.t === 'travel') would++;
        const move = mind(c); looked++; assert.ok(move === null || g.kernelRefusal(c, seat, move) === null, `${kind}, ${goal}, day ${s.day}, ${name}: ${JSON.stringify(move)}`);
      }
    }
  }
  assert.ok(looked > 500 && would > 100, `${looked} looked at, ${would} would have travelled`);
});

test('its notes are the same after the journal was read back, as they are after loading a save', () => {
  for (const [n, level] of [[1, 'medium'], [2, 'hard'], [3, 'expert'], [4, 'expert'], [5, 'easy']]) {
    const { notes, mind, past } = position(g, { day: 24, n, who: n % 4, level, kind: 'meeting', goal: GOALS[n % 4], told: { 2: 5, 6: 2, 7: 2, 11: 0, 15: 6 } }), plain = x => ({ aim: x.aim, since: x.since, taken: x.taken, said: x.said, claim: x.claim, told: x.told, trips: x.memory.trips, sure: x.memory.sure() });
    assert.deepEqual(plain(notes), plain(mind), level); if (level !== 'easy') assert.ok(notes.said.length > 0 && notes.memory.trips.length > 0); assert.equal(notes.told.length > 0, true); assert.ok(past.first);
  }
});

test('notes that were made before the first move go on with it, and another level or another match makes its own', () => {
  let level = 'expert'; const notes = new g.MindNotes(() => level), plain = x => ({ aim: x.aim, since: x.since, taken: x.taken, said: x.said, claim: x.claim, told: x.told, trips: x.memory.trips, sure: x.memory.sure() });
  for (const [i, own] of ['expert', 'hard', 'medium', 'easy', 'expert'].entries()) {
    level = own; const journal = position(g, { day: 9, n: 30 + i, who: i % 4, level, kind: 'meeting', goal: GOALS[i % 4] }).journal(), morning = g.kernelUnpack(journal.start), part = n => ({ ...journal, entries: journal.entries.slice(0, n) });
    notes.begins(morning); const words = [...notes.said]; assert.equal(words.length, own === 'easy' ? 0 : 1, own); notes.begins(morning); assert.equal(notes.said[0], words[0], 'asked twice, said once');
    const past = new g.KernelChronicle(notes), fresh = new g.MindNotes(own), read = new g.KernelChronicle(fresh);
    for (const n of [1, 2, 9, journal.entries.length]) { past.follow(part(n)); read.follow(part(n)); assert.equal(notes.said[0], words[0], 'the same thought, not a new one'); assert.deepEqual(plain(notes), plain(fresh), `${own}, ${n} entries`); }
  }
  // The same deal once more, against another rival: before anybody has moved, the position looks the same.
  const morning = g.kernelUnpack(position(g, { day: 2, n: 41, kind: 'meeting' }).journal().start); level = 'easy'; notes.begins(morning); assert.equal(notes.said.length, 0); level = 'medium'; notes.begins(morning); assert.equal(notes.said.length, 1, 'Medium says what it is after');
});

test('Easy keeps quiet, Medium means what it says, and above it a claim is a bluff now and then, on the first day too', t => {
  const bluffs = { easy: [0, 0, 0], medium: [0, 0, 0], hard: [0, 0, 0], expert: [0, 0, 0] }, first = new Map(), rule = rules({ set: 'australia' }), talents = Object.fromEntries(PEOPLE.map(name => [name, g.kernelNewTalents(name, true)]));
  for (const level of LEVELS) for (let n = 0; n < (level === 'easy' ? 8 : 80); n++) {
    const who = [PEOPLE[n % 4], PEOPLE[(n + 2) % 4]], day = n % 2 === 0 || level === 'expert' ? 1 : 8;
    const s = g.kernelNewMatch(who[0], who[1], rule, undefined, talents), dice = new g.KernelFutureDice(524000 + n); dice.at(0, 2, 0); g.kernelOpen(s, dice.roll); if (day > 1) { s.day = day; s.chapter = 1; s.sides[1].region = n % 8; s.sides[1].cash += 137 * n; }
    const notes = new g.MindNotes(level), count = bluffs[level]; notes.start(s); count[0] += notes.said.length; if (!notes.claim) continue;
    const bluff = notes.claim.aim !== notes.aim; count[1]++; if (bluff) count[2]++;
    if (level === 'expert') first.set(who.join(), (first.get(who.join()) ?? new Set()).add(bluff));
  }
  t.diagnostic(Object.entries(bluffs).map(([level, [, claims, false_]]) => `${level} ${false_} of ${claims}`).join(', '));
  assert.deepEqual(bluffs.easy, [0, 0, 0]); assert.equal(bluffs.medium[2], 0); assert.equal(bluffs.medium[1], 80);
  for (const level of ['hard', 'expert']) { const share = bluffs[level][2] / bluffs[level][1], meant = g.MIND_MINDS.money[level].bluffs; assert.ok(Math.abs(share - meant) < 0.15, `${level}: ${share} of ${meant}`); }
  for (const [pair, ways] of first) assert.equal(ways.size, 2, `${pair}: whether it bluffs on day one can be learned by heart`);
});

test('what the screens get never tells what it is really after', () => {
  const { table, person } = makers(g), terms = g.v115TermsForNewMatch(1210, 'Tourist', 'Scientist');
  const { play: live } = table({ rival: 'Scientist', state: { rulesVersion: 1210, aiDifficulty: 'expert', day: 1, matchTerms: terms, matchBoard: { skies: [{ weather: 'Sunny', event: null }, { weather: 'Rainy', event: null }, { weather: 'Cloudy', event: null }], star: 'WA', regions: {} } } });
  const shown = () => JSON.stringify([live.words(), live.outlook(), live.advice(), g.atlasHeading(live.look()), g.atlasSaysAndDoes(live.look(), live.words())]), before = shown(), secret = live.noted().aim;
  assert.ok(secret, 'it is after something'); assert.ok(!('aim' in live.words()));
  for (const aim of g.MIND_AIMS) { live.noted().aim = aim; live.told = null; assert.equal(shown(), before, `the screens can tell ${aim} from ${secret}`); }
});

test('the levels are what the setup says they are', () => {
  const minds = Object.values(g.MIND_MINDS), text = level => g.v120LevelText(1210, level), days = { two: 2, three: 3, four: 4 };
  for (const mind of minds) {
    assert.equal(mind.easy.sees, 'one'); assert.ok(mind.easy.shy && mind.easy.whims >= 0.5); assert.match(text('easy'), /only its next move, keeps out of your regions and often slips/);
    for (const level of ['medium', 'hard']) assert.equal(mind[level].sight.evenings.length, days[/Plans (\w+) days ahead/.exec(text(level))[1]], level);
    assert.ok(mind.expert.sight.evenings.length <= days[/up to (\w+) days ahead/.exec(text('expert'))[1]]); assert.ok(minds.some(one => one.expert.sight.evenings.length === 4));
    assert.ok(mind.medium.bluffs === 0 && mind.medium.recalls === 0 && mind.medium.holds > 0); assert.match(text('medium'), /tells you what it is after, and means it/);
    assert.ok(mind.hard.recalls > 0 && mind.hard.recalls < mind.expert.recalls && mind.hard.bluffs > 0 && mind.hard.bluffs < mind.expert.bluffs); assert.match(text('hard'), /learns your habits and bluffs now and then/); assert.match(text('expert'), /forgets little and bluffs more often/);
    for (const level of LEVELS.slice(1)) assert.ok(mind[level].whims === 0 && mind[level].style.blur === 0, `${level} never slips`);
  }
  for (const [goal, mind] of Object.entries(g.MIND_MINDS_APART)) { // where both sides reach for the same regions, Expert looks some evenings ahead instead of planning a tour
    assert.ok(mind.easy.whims > 0); assert.equal(mind.expert.sees, goal === 'regions' ? 'far' : 'tour'); assert.equal(mind.expert.sight.evenings.length, goal === 'regions' ? 3 : 0); assert.equal(mind.hard.sees, 'far'); for (const level of LEVELS) assert.ok(mind[level].bluffs === 0 && mind[level].holds === 0 && (level === 'easy' || mind[level].whims === 0));
  }
  assert.deepEqual([1150, 1200, 1130].map(stamp => g.v120LevelText(stamp, 'hard')), [null, null, null], 'older rivals keep their own description');
});

test('somebody who only sees the next move beats Easy and loses to Expert, contested and Classic', t => {
  const wins = {};
  for (const set of SETS) for (const level of ['easy', 'expert']) {
    let won = 0; const N = 12;
    for (let n = 0; n < N; n++) won += play({ seed: 525000 + n, who: [PEOPLE[n % 4], PEOPLE[(n + 1 + (n >> 2)) % 4]], rules: rules({ set }), players: [player('step'), player(`rival:${level}`, { seed: n + 1 })] }).over.winner === 0 ? 1 : 0;
    wins[`${set} ${level}`] = `${won} of ${N}`; if (level === 'easy') assert.ok(won >= 8, `${set}: ${won} of ${N} against Easy`); else assert.ok(won <= 5, `${set}: ${won} of ${N} against Expert`);
  }
  t.diagnostic(JSON.stringify(wins));
});
