// The contested rules by themselves: what a decision may ask, when, and what its options really do; backing once a day;
// influence that fades; and world events that are announced on the last of the known days before they begin.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { CHARACTERS, generator, makers } from './sides.mjs';
import { newRules } from './scenes.mjs';

const g = await game(), T = g.kernelTables(false), SETS = { australia: g.CONTEST_AUSTRALIA, sites: g.CONTEST_SITES, races: g.CONTEST_RACES };
/** A new match under one of the three rule sets, opened with the dice of `seed`. */
function fresh(set, seed, who = [0, 1]) {
  const { rules, talents } = newRules(g, 'contested'), s = g.kernelNewMatch(CHARACTERS[who[0]], CHARACTERS[who[1]], { ...rules, contest: SETS[set] }, ['QLD', 'NSW'], talents);
  const dice = g.kernelMatchDice(new g.GameplayRngRegistry(seed)); g.kernelOpen(s, dice);
  return { s, dice };
}
/** What a match counts, without the bookkeeping of who has answered. */
const counted = s => { const { asked: _, ...rest } = g.kernelCopy(s); return JSON.stringify({ ...rest, rules: 0, sides: s.sides.map(({ answer: _a, who: _w, ...side }) => side) }); };
/** Every decision at every place it can happen: [kind, region, second region]. */
const places = [...g.KERNEL_DECISIONS].flatMap(kind => kind.regions.flatMap(a => (kind.pair ? kind.regions.filter(b => b !== a) : [null]).map(b => [kind, T.regionOf[a], b === null ? -1 : T.regionOf[b]])));

test('every option of every decision does what it says, and there is none that changes nothing', () => {
  let done = 0, refused = 0;
  for (const set of Object.keys(SETS)) for (const [k, [kind, region, other]] of places.entries()) for (const seat of [0, 1]) for (const [option, { label, deed }] of kind.options.entries()) {
    if (kind.star && SETS[set].star <= 1) continue; // only asked where there is a star region
    const { s, dice } = fresh(set, 100 + k), chapter = k % 4; s.chapter = chapter; s.day = 3 + 7 * chapter; s.asked = { kind: kind.id, region, other, day: s.day, seen: [] }; s.sides[seat].cash = 9000; if (s.star === region) s.star = (region + 1) % 8;
    const before = g.kernelCopy(s), was = counted(s), them = 1 - seat, why = g.kernelRefusal(s, seat, { t: 'decide', option });
    if (why !== null) { assert.match(why, /^[A-Z].*\.$/); assert.ok(deed.ride && s.sides[seat].region === region, `${kind.id}, ${label}: ${why}`); refused++; continue; }
    const words = g.kernelDeedWords(s, seat, deed, s.asked, r => T.regions[r]), out = g.kernelPlay(s, seat, { t: 'decide', option }, dice); done++;
    assert.ok(out.ok); assert.notEqual(counted(s), was, `${kind.id}, ${label}: nothing changed`); assert.ok(words.length > 0, label);
    const me = s.sides[seat], old = before.sides[seat], cash = g.kernelDeedCash(before, deed), held = (state, who, r) => (SETS[set].lead > 0 ? state.sides[who].influence[r] : state.stakes[who * 8 + r]), unit = SETS[set].lead > 0 ? 1 : g.kernelRise(before.rules, SETS[set].decide, chapter) / 2;
    assert.equal(me.cash - old.cash, cash, label); assert.equal(out.cash, cash);
    assert.deepEqual([held(s, seat, region) - held(before, seat, region), held(s, them, region) - held(before, them, region)], [Math.round(unit * (deed.here ?? 0)), Math.round(unit * (deed.theirsHere ?? 0))], label);
    if (other >= 0) assert.deepEqual([held(s, seat, other) - held(before, seat, other), held(s, them, other) - held(before, them, other)], [Math.round(unit * (deed.there ?? 0)), Math.round(unit * (deed.theirsThere ?? 0))], label);
    assert.equal(g.kernelActionsLeft(s, seat) - g.kernelActionsLeft(before, seat), deed.actions ?? 0, `${label}: actions`);
    assert.deepEqual(me.stats.map((n, i) => n - old.stats[i]), deed.stats ?? [0, 0, 0, 0]); assert.equal(s.star, deed.star ? region : before.star); assert.equal(me.region, deed.ride ? region : old.region); assert.equal(s.events.length - before.events.length, deed.event ? 1 : 0);
    assert.match(g.kernelRefusal(s, seat, { t: 'decide', option: (option + 1) % 3 }), /^(You have|Businessman has) decided already\.$/); // once is once
  }
  assert.ok(done > 600, `${done} options tried`); assert.ok(refused > 0 && refused < done / 20, `${refused} not offered`);
});

test('no option of a decision is a different price for the same thing', () => {
  for (const kind of g.KERNEL_DECISIONS) { // they differ in what they give: money, influence, actions, abilities, an event, the star region
    const gives = kind.options.map(({ deed }) => Object.entries(deed).filter(([key, n]) => !(key === 'cash' && n < 0) && !(key === 'actions' && n < 0)).map(([key]) => key).sort().join());
    const pays = kind.options.map(({ deed }) => `${(deed.cash ?? 0) < 0 ? 'cash' : ''}${(deed.actions ?? 0) < 0 ? 'action' : ''}`);
    assert.equal(new Set(gives.map((x, i) => `${x}/${pays[i]}`)).size, 3, kind.id); assert.equal(kind.options.length, 3); assert.ok(kind.title.length < 40 && kind.options.every(o => o.label.length < 34), kind.id);
  }
});

test('one decision a chapter, on a day both sides can see coming, and no kind twice', () => {
  const kinds = new Map(); let asked = 0;
  for (let n = 0; n < 120; n++) {
    const { s, dice } = fresh('australia', 5000 + n), seen = [];
    while (!s.over) {
      const first = [1, 8, 15, 22][s.chapter], a = s.asked;
      if (s.day === first) {
        assert.ok(a, `day ${s.day}: no decision ahead`); assert.ok(a.day >= first + 2 && a.day <= first + 4, `day ${a.day} of the chapter from day ${first}`); assert.ok(!seen.includes(a.kind), `${a.kind} twice`); assert.deepEqual(a.seen, seen); seen.push(a.kind);
        const kind = g.kernelDecision(a); assert.ok(kind.regions.includes(T.regions[a.region])); assert.equal(a.other >= 0, kind.pair === true); assert.notEqual(a.other, a.region); if (kind.star) assert.notEqual(a.region, s.star); kinds.set(a.kind, (kinds.get(a.kind) ?? 0) + 1); asked++;
      }
      assert.equal(g.kernelAsked(s) !== null, a?.day === s.day);
      if (g.kernelAsked(s) === null) assert.equal(g.kernelRefusal(s, 0, { t: 'decide', option: 0 }), 'There is nothing to decide today.');
      else {
        assert.equal(g.kernelRefusal(s, 0, { t: 'decide', option: 7 }), 'There is no such option.');
        if (n % 2 === 0) { s.sides[0].cash = 5000; const open = [0, 1, 2].find(option => g.kernelRefusal(s, 0, { t: 'decide', option }) === null); assert.ok(g.kernelPlay(s, 0, { t: 'decide', option: open }, dice).ok); assert.equal(s.sides[0].answer, open); }
      }
      for (const seat of [0, 1]) { s.turn = seat; g.kernelEndTurn(s, seat); }
      g.kernelNight(s, dice); assert.equal(s.sides[0].answer, undefined, 'a new day, a new answer'); s.sides.forEach(side => { side.cash = Math.max(side.cash, 3000); side.brokeNights = 0; });
    }
    assert.equal(seen.length, 4);
  }
  assert.equal(kinds.size, g.KERNEL_DECISIONS.length, 'every kind comes up'); assert.ok([...kinds.values()].every(count => count > asked / 28), JSON.stringify([...kinds]));
});

test('a damaged save brings no decision instead of a broken one', () => {
  const { s } = fresh('australia', 77), board = g.kernelBoardOf(s); assert.ok(board.asked, 'there is one to save');
  const good = g.kernelCleanBoard(JSON.parse(JSON.stringify(board))); assert.deepEqual(JSON.parse(JSON.stringify(good)), JSON.parse(JSON.stringify(board)));
  for (const change of [{ kind: 'parade' }, { kind: 7 }, { region: 4 }, { region: undefined }, { day: 'soon' }, { day: null }]) assert.equal(g.kernelCleanBoard({ ...board, asked: { ...board.asked, ...change } }).asked, undefined, JSON.stringify(change));
  for (const asked of [null, 'x', 5, [], true]) assert.equal(g.kernelCleanBoard({ ...board, asked }).asked, undefined);
  const odd = g.kernelCleanBoard({ ...board, asked: { ...board.asked, player: 'two', ai: -4, seen: 'none' } }).asked; assert.deepEqual([odd.player, odd.ai, odd.seen], [undefined, undefined, []]);
  for (const raw of [null, undefined, 3, 'board', []]) assert.equal(g.kernelCleanBoard(raw), undefined);
  const terms = g.kernelNewTerms('Tourist', 'Scientist', g.CONTEST_AUSTRALIA); assert.deepEqual(g.kernelCleanTerms(JSON.parse(JSON.stringify(terms))), terms);
  const mended = g.kernelCleanTerms({ ...terms, forecast: 99, talents: { player: { prize: 'x' }, ai: null }, contest: { ...terms.contest, income: 'much', cap: [], lead: NaN, once: 1, extra: null } });
  assert.equal(mended.forecast, 7); assert.equal(mended.talents.player.prize, 1); assert.deepEqual(mended.contest, { ...g.CONTEST_AUSTRALIA, extra: null });
});

test('a region is backed once a day by each side, and again the next morning', () => {
  const { s, dice } = fresh('australia', 9), here = s.sides[0].region, back = { t: 'back', region: here }, price = g.kernelBackingPrice(s, 0); s.sides[0].cash = 5000; s.sides[1].cash = 5000; s.sides[1].region = here;
  assert.equal(g.kernelPlay(s, 0, back, dice).cash, -price); assert.equal(s.sides[0].influence[here], 2); assert.match(g.kernelRefusal(s, 0, back), /^You have backed .+ today\. Once a day is the most\.$/);
  assert.ok(g.kernelBackedToday(s.sides[0], here) && !g.kernelBackedToday(s.sides[1], here)); assert.ok(g.kernelPlay(s, 1, back, dice).ok, 'the other side has one of its own'); assert.equal(g.kernelHolder(s, here), null);
  assert.match(g.kernelRefusal(s, 0, { t: 'back', region: (here + 1) % 8 }), /^This is done on the spot: travel to /);
  for (const seat of [0, 1]) { s.turn = seat; g.kernelEndTurn(s, seat); } g.kernelNight(s, dice); assert.equal(g.kernelRefusal(s, 0, back), null);
});

test('backing costs less than a region pays in a night, and the Businessman nothing', () => {
  const { contest } = newRules(g, 'contested').rules; assert.ok(contest.backing.every((price, i) => price < contest.income[i]));
  for (let who = 0; who < 4; who++) { const { s } = fresh('australia', 3, [who, (who + 1) % 4]), plain = (s.star + 1) % 8; assert.equal(g.kernelBackingPrice(s, 0), CHARACTERS[who] === 'Businessman' ? 0 : contest.backing[s.chapter]); assert.equal(g.kernelIncome(s, s.star), 2 * g.kernelIncome(s, plain)); }
});

test('a save from before V11.5 cannot smuggle in the new rules, and one of V11.5 keeps them', () => {
  const terms = g.v115TermsForNewMatch(g.CONTESTED_RULES_VERSION, 'Tourist', 'Explorer'), save = (version, more) => ({ gameState: { day: 4, rulesVersion: version, journal: { v: 1 }, ...more } });
  const plain = save(1130, {}), older = g.migrateSaveTo1150(plain); assert.equal(older.changed, false); assert.equal(older.data, plain, 'an ordinary older save is not touched');
  for (const version of [g.V115_RULES_VERSION, g.CONTESTED_RULES_VERSION]) {
    const stray = save(version, { matchTerms: terms, matchBoard: { skies: [] } }), was = JSON.stringify(stray), { data, changed } = g.migrateSaveTo1150(stray);
    assert.equal(changed, true); assert.deepEqual(data.gameState, { day: 4, rulesVersion: 1130 }); assert.equal(JSON.stringify(stray), was, 'the file that was read stays as it is'); assert.equal(g.isContestedMatch(data.gameState), false);
    assert.equal(g.runSaveMigrationLadder(stray, '11.5.0').data, stray, 'a file of V11.5 keeps its rules');
    assert.equal(g.runSaveMigrationLadder(stray, '11.4.0').data.gameState.rulesVersion, 1130, 'a file of V11.4 cannot have them');
  }
  const loose = g.migrateSaveTo1150(save(1110, { matchBoard: { star: 3 } })); assert.deepEqual(loose.data.gameState, { day: 4, rulesVersion: 1110, journal: { v: 1 } });
  assert.equal(g.isContestedMatch({ rulesVersion: g.CONTESTED_RULES_VERSION, matchTerms: terms, mode: 'ai' }), true);
});

test("What's New leads with this release, and no release is missing", () => {
  assert.equal(g.V120_RELEASES[0][0], g.VERSION_CONSTANTS.GAME_VERSION); assert.deepEqual(g.V120_RELEASES.slice(1), g.V115_RELEASES);
  for (const [version, lines] of g.V120_RELEASES) { assert.ok(lines[0].startsWith(`V${version.replace(/\.0$/, '')} - `), lines[0]); assert.equal(new Set(lines).size, lines.length); }
});

test('influence fades to whole points, and parts of points in a forecast lie between them', () => {
  for (let n = 0; n <= 60; n++) { assert.equal(g.kernelFaded(n, 2 / 3), Math.floor((2 * n) / 3)); assert.equal(g.kernelFaded(n, 0.5), Math.floor(n / 2)); assert.equal(g.kernelFaded(n, 1), n); const half = g.kernelFaded(n + 0.5, 2 / 3); assert.ok(Math.abs(half - (g.kernelFaded(n, 2 / 3) + g.kernelFaded(n + 1, 2 / 3)) / 2) < 1e-9); }
  assert.deepEqual([0.5, 2 / 3, 0.75, 0].map(g.kernelFadingShare), ['half', 'a third', '25%', '100%']);
});

test('a world event is announced for the last known day that is free, and begins that morning with its full length', () => {
  const { match, person, settings } = makers(g), sky = (event = null) => ({ weather: 'Sunny', event }), terms = g.kernelNewTerms('Tourist', 'Scientist', null), rnd = generator(4), days = settings.totalDays;
  const at = (skies, change = {}) => match({ rulesVersion: g.V115_RULES_VERSION, matchTerms: terms, matchBoard: { skies }, day: 6, ...change }), other = { id: 'mining_boom', name: 'Mining Boom', region: 'WA', duration: 3, effect: { resourcePrice: { Gold: 1.5 } }, description: '' };
  assert.equal(g.contentAnnounceDay(at([sky(), sky(), sky()]), days), 9); assert.equal(g.contentAnnounceDay(at([sky(), sky(), sky(other)]), days), 8); assert.equal(g.contentAnnounceDay(at([sky(), sky(other), sky(other)]), days), 7);
  assert.equal(g.contentAnnounceDay(at([sky(other), sky(other), sky(other)]), days), null, 'nothing new when every known day has an event');
  assert.equal(g.contentAnnounceDay(at([sky(), sky(), sky()], { rulesVersion: g.V113_RULES_VERSION }), days), undefined, 'an older match knows nothing ahead: events begin at once'); assert.equal(g.contentAnnounceDay(at([sky(), sky(), sky()], { day: 27 }), days), 29, 'none on a day that is not played');
  const templates = Object.values(g.WORLD_EVENT_BY_ID); assert.ok(templates.length > 20);
  for (const template of templates) {
    const before = at([sky(), sky(), sky(rnd() < 0.5 ? other : null)]), begins = g.contentAnnounceDay(before, days), event = g.eventFromTemplate(template, template.regions[0] ?? 'QLD', begins);
    const plan = { state: { flags: {} }, newContracts: [], expiredOfferIds: [], startCrisis: null, newEvents: [event], openedDilemma: null, announced: begins, notices: [], evaluation: {} };
    const after = { ...before, ...g.applyContentPlanToState(before, plan) }; assert.deepEqual(after.activeEvents, before.activeEvents, 'nothing begins today'); assert.deepEqual(after.matchBoard.skies[begins - 7].event, event); assert.equal(g.contentEventsInSight(after).filter(x => x.id === event.id).length, 1);
    assert.deepEqual(g.applyContentPlanToState(after, plan).matchBoard, undefined, 'a day that has an event keeps it');
    const s = g.kernelRead({ gameState: after, player: person('Tourist'), ai: { ...person('Scientist'), id: 'ai' }, settings }), dice = g.kernelMatchDice(new g.GameplayRngRegistry(1));
    while (s.day < begins) { assert.ok(!s.events.some(e => e.id === event.id), `${event.name} runs on day ${s.day}`); for (const seat of [0, 1]) { s.turn = seat; g.kernelEndTurn(s, seat); } g.kernelNight(s, dice); }
    const live = s.events.find(e => e.id === event.id); assert.ok(live, `${event.name} has not begun on day ${begins}`); assert.equal(live.left, event.duration, event.name); assert.equal(g.kernelLiveEvent(live).v93.templateId, template.id);
  }
});
