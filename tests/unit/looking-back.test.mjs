// Looking back and looking ahead: the chronicle that explains a match, the older recording's checkpoints, and simulated
// moves, which must say what then happens without touching the match or its dice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { game } from '../../tools/lab/game.mjs';
import { position } from './scenes.mjs';
import { CHARACTERS, generator, makers } from './sides.mjs';

const g = await game(), T = g.kernelTables(false), { person, match, settings, table } = makers(g);

/** Plays some days on a table and hands every new journal to `each`. */
function playOn(x, rnd, days, each = () => {}) {
  for (let day = 0; day < days; day++) {
    for (const seat of [0, 1]) {
      for (let i = 0; i < 8; i++) {
        const s = x.play.look(), r = rnd(), move = r < 0.1 ? { t: 'stake', region: s.sides[seat].region, amount: 300 } : r < 0.15 ? { t: 'borrow' } : g.mindForage(s, seat);
        if (!move || (!x.play.play(seat, move, seat ? 'rival' : 'hand').ok && r >= 0.15)) break;
        each();
      }
      x.play.endTurn(seat);
    }
    if (x.play.night().night.ending) return;
    each();
  }
}

test('the chronicle: read bit by bit or at once, it tells the same match, and its reasons add up', t => {
  let steps = 0, wins = 0;
  for (let n = 0; n < 12; n++) {
    const goal = ['money', 'netWorth', 'regions', 'challenges'][n % 4], x = table({ who: CHARACTERS[n % 4], rival: CHARACTERS[(n + 2) % 4], seed: 50 + n, state: { day: 1 }, you: { money: 1200 }, foe: { money: 1200, currentRegion: 'VIC' }, options: { winCondition: goal } });
    const slow = new g.KernelChronicle(), won = new Map(), ends = [];
    x.play.watch(news => {
      if (news.kind === 'move' && news.out.won) { won.set(`${news.out.move.site}:${news.out.seat}`, news.before.day); wins++; }
      if (news.kind === 'night') ends.push([0, 1].map(seat => g.kernelGoalValue(news.after, seat, goal)));
    });
    playOn(x, generator(n), 9, () => { slow.follow(x.play.journal()); steps++; });
    const journal = x.play.journal(), quick = new g.KernelChronicle().follow(JSON.parse(JSON.stringify(journal))), s = x.play.look();
    slow.follow(journal);
    assert.deepEqual([slow.values, slow.tried, slow.luck, slow.moves.length, slow.agrees], [quick.values, quick.tried, quick.luck, quick.moves.length, true]);
    assert.deepEqual(slow.values.slice(1), ends, 'the value of every evening is the match’s own');
    for (const [key, day] of won) { const [site, seat] = key.split(':').map(Number); assert.equal(slow.winner(site, seat).day, day, 'the last win at a site'); }
    const why = g.kernelReasons(slow, s); assert.ok(Math.abs(why.luck + why.tried + why.rest - why.lead) < 1e-6);
    assert.equal(why.lead, g.kernelGoalValue(s, 0, goal) - g.kernelGoalValue(s, 1, goal));
    // another match on the same chronicle starts it anew
    const other = table({ seed: 5 }); playOn(other, generator(5), 2); slow.follow(other.play.journal()); assert.equal(slow.values.length, 3);
    slow.follow(null); assert.equal(slow.values.length, 0);
  }
  t.diagnostic(`${steps} readings, ${wins} wins found again`);
});

test('a journal somebody edited is noticed', () => {
  const x = table({ seed: 8 }); playOn(x, generator(8), 4);
  const journal = JSON.parse(JSON.stringify(x.play.journal())), night = journal.entries.find(entry => entry[0] === 'n'); night[2] += 1000;
  assert.equal(new g.KernelChronicle().follow(journal).agrees, false);
  const torn = JSON.parse(JSON.stringify(x.play.journal())); torn.entries[2] = ['?', 1]; torn.entries.splice(4, 1);
  assert.doesNotThrow(() => new g.KernelChronicle().follow(torn));
});

test('a recording keeps every day, and complete snapshots only where a match can be continued', () => {
  const snapshot = day => ({ gameState: { day, turnCounter: day * 2, weather: 'Sunny', filler: 'x'.repeat(2000) }, player: { money: day * 100 }, aiPlayer: { money: day * 90 }, teamsById: {} });
  let list = [];
  const add = (kind, day, label) => { list = g.retainReplayCheckpoints(list, { id: 'cp_same', sequence: list.length, day, turn: day, label, kind, fullStateSnapshot: snapshot(day) }); };
  add('match_start', 1, 'start');
  for (let day = 2; day <= 30; day++) add('day', day, `Day ${day}`);
  add('match_end', 30, 'end');
  assert.equal(new Set(list.map(cp => cp.id)).size, 31, 'no checkpoint replaces another');
  assert.deepEqual(list.map(cp => cp.day), [1, ...Array.from({ length: 29 }, (_, i) => i + 2), 30]);
  const whole = list.filter(cp => cp.fullStateSnapshot).map(cp => cp.day), slim = list.filter(cp => !cp.fullStateSnapshot);
  assert.deepEqual([...new Set(whole)], [1, 5, 10, 15, 20, 25, 28, 29, 30]);
  for (const cp of slim) { assert.equal(cp.view.player.money, cp.day * 100, `day ${cp.day} still shows its own cash`); assert.equal(cp.view.gameState.filler, undefined); }
  for (let i = 0; i < 400; i++) add('action', 30, `move ${i}`);
  assert.ok(list.length <= 200); assert.equal(list[0].kind, 'match_start'); assert.equal(list.at(-1).kind, 'match_end');
});

test('"what if" says what then happens, and neither the match nor its dice notice', t => {
  let tried = 0; const kinds = {};
  for (let n = 0; n < 40; n++) {
    const rnd = generator(700 + n), money = Math.floor(rnd() * 4000) + 100, who = CHARACTERS[n % 4], bag = Object.values(T.goods).slice(0, 5).flatMap(good => Array(Math.floor(rnd() * 3)).fill(good));
    const gameState = match({ day: 2 + Math.floor(rnd() * 26), weather: T.weathers[Math.floor(rnd() * T.weathers.length)], season: 'Winter', resourcePrices: { ...g.BASE_RESOURCE_PRICES } });
    const you = person(who, { money, currentRegion: T.regions[Math.floor(rnd() * 8)], inventory: bag, actionsUsedThisTurn: Math.floor(rnd() * 3) }), foe = { ...person('Businessman', { money: 2000 }), id: 'ai' };
    const live = { gameState, player: you, ai: foe, settings }, s = g.kernelRead(live);
    const actions = [
      { type: 'work' }, ...T.regions.map(region => ({ type: 'travel', targetRegion: region })), ...[...new Set(bag)].map(good => ({ type: 'sell', parameters: { resource: good, quantity: bag.filter(x => x === good).length } })),
      { type: 'region_deposit', targetRegion: you.currentRegion, investmentAmount: 300 }, { type: 'emergency_loan' }, ...T.sitesIn[s.sides[0].region].map(site => ({ type: 'challenge', parameters: { challengeName: T.sites[site].name, wager: 100, isWin: rnd() < 0.5 } }))
    ];
    for (const action of actions) {
      const state = g.canonicalStateFromLiveRuntime({ gameState, player: you, aiPlayer: foe, gameSettings: settings, actorsById: { player: you, ai: foe }, teamsById: {} }), before = JSON.stringify([gameState, you, foe, state.player]);
      const draws = Object.values(g.globalRngRegistry.streams).reduce((sum, x) => sum + x.drawCount, 0);
      const result = g.reduceGameAction(state, { actorId: 'player', ...action }, { active: true, operation: action.type, actorId: 'player' });
      assert.equal(JSON.stringify([gameState, you, foe, state.player]), before, `${action.type}: the state that was asked about stays as it is`);
      assert.equal(Object.values(g.globalRngRegistry.streams).reduce((sum, x) => sum + x.drawCount, 0), draws, `${action.type}: no die of the match is rolled`);
      const moves = g.kernelMovesFor(s, 0, action.type, { ...action.parameters, region: action.targetRegion, amount: action.investmentAmount, principal: undefined }), copy = g.kernelCopy(s);
      const refused = moves.map(move => g.kernelRefusal(copy, 0, move)).find(why => why !== null);
      assert.equal(result.success, refused === undefined, `${JSON.stringify(action)}: ${refused ?? 'legal'}`);
      if (refused !== undefined) continue;
      const out = moves.map(move => g.kernelPlay(copy, 0, move, roll => (roll === 'attempt' ? (action.parameters?.isWin ? 0 : 0.999999) : 0.999999)));
      tried++; kinds[action.type] = (kinds[action.type] ?? 0) + 1;
      assert.equal(result.nextState.player.money, copy.sides[0].cash, `${JSON.stringify(action)}: the simulated purse is the real one`);
      assert.equal(result.nextState.player.currentRegion, T.regions[copy.sides[0].region]); assert.equal(result.nextState.player.actionsUsedThisTurn, copy.sides[0].used); assert.ok(out.every(x => x.ok));
    }
  }
  t.diagnostic(`${tried} simulated moves: ${Object.entries(kinds).map(([kind, count]) => `${kind} ${count}`).join(', ')}`);
});

test('the quick answer to "what if" is the one the older engine gives', t => {
  const told = { same: 0, refused: 0, chains: 0 }, tally = list => { const count = {}; for (const name of list) count[name] = (count[name] ?? 0) + 1; return Object.fromEntries(Object.entries(count).filter(([name]) => name in T.goodOf).sort()); };
  for (let n = 0; n < 40; n++) {
    const rnd = generator(7000 + n), bag = Object.values(T.goods).slice(0, 5).flatMap(good => Array(Math.floor(rnd() * 3)).fill(good)), at = T.regions[Math.floor(rnd() * 8)];
    const gameState = match({ day: 2 + Math.floor(rnd() * 26), weather: T.weathers[Math.floor(rnd() * T.weathers.length)], season: 'Summer', resourcePrices: { ...g.BASE_RESOURCE_PRICES }, regionDeposits: { QLD: { player: 400 }, VIC: { ai: 300 } } });
    const you = person(CHARACTERS[n % 4], { money: Math.floor(rnd() * 4000) + 100, currentRegion: at, inventory: bag, actionsUsedThisTurn: Math.floor(rnd() * 3) }), foe = { ...person('Tourist', { money: 2000 }), id: 'ai' };
    const live = g.canonicalStateFromLiveRuntime({ gameState, player: you, aiPlayer: foe, gameSettings: settings, actorsById: { player: you, ai: foe }, teamsById: {} }), untouched = JSON.stringify([gameState, you, foe]);
    const site = T.sitesIn[T.regionOf[at]].map(i => T.sites[i].name)[Math.floor(rnd() * 3)];
    const intents = [
      { actionType: 'work' }, { actionType: 'travel', parameters: { destination: 'NSW' }, costEstimate: 200 }, { actionType: 'travel', targetId: 'WA' }, { actionType: 'region_deposit', parameters: { region: at, amount: 300 } }, { actionType: 'emergency_loan' },
      ...[...new Set(bag)].map(good => ({ actionType: 'sell', parameters: { resource: good, quantity: 1 } })), { actionType: 'challenge', parameters: { challengeName: site, wager: 100 }, randomOutcome: true }, { actionType: 'challenge', parameters: { challengeName: site, wager: 100 } },
      { actionType: 'work', chain: [{ actionType: 'work' }, { actionType: 'travel', targetId: 'SA' }] }
    ];
    for (const intent of intents) for (const decided of intent.randomOutcome ? [true, false] : [null]) {
      const steps = intent.chain ?? [intent], quick = g.kernelTry({ gameState, player: you, ai: foe, settings }, 'player', steps, decided).after; let slow = live;
      for (const step of steps) slow = g.executeCanonicalGameplayActionIntent(slow, { ...step, actorId: 'player', parameters: { ...step.parameters, ...(decided === null ? {} : { isWin: decided }) } });
      const purse = slow.actorsById.player, stakes = Object.fromEntries(Object.entries(slow.gameState.regionDeposits).map(([code, both]) => [code, both.player ?? 0]).filter(([, x]) => x).sort());
      assert.deepEqual([quick.cash, quick.region, quick.carried, quick.actions, quick.goods, Object.fromEntries(Object.entries(quick.stakes).sort())], [purse.money, purse.currentRegion, purse.inventory.length, g.getRemainingActionPoints(purse, settings), tally(purse.inventory), stakes], JSON.stringify(intent));
      const said = g.simulateGIActionOnClone(live, 'player', intent, settings), changed = JSON.stringify(quick) !== JSON.stringify(g.kernelTry({ gameState, player: you, ai: foe, settings }, 'player', [], null).before);
      assert.equal(said.ok, decided === false ? said.ok : changed, 'a move that is refused is told as refused'); if (decided !== false) assert.equal(said.after.cash, quick.cash);
      told[said.ok ? 'same' : 'refused']++; if (intent.chain) told.chains++;
    }
    assert.equal(JSON.stringify([gameState, you, foe]), untouched, 'nothing of the match is touched');
  }
  t.diagnostic(`${told.same} moves told alike, ${told.refused} refused alike, ${told.chains} of them two moves in a row`);
});

test('what extra actions cost has a row and a sentence of its own, and never hides among fares and wages', () => {
  let shown = 0, none = 0, reason = 0;
  for (let n = 0; n < 60; n++) {
    const goal = ['money', 'netWorth', 'challenges'][n % 3], x = position(g, { kind: n % 2 === 0 ? 'meeting' : 'apart', goal, day: 2 + (n % 27), n: 700 + n, who: n % 4, adviser: n % 5 !== 0 }), { s, past } = x, why = g.atlasWhy(x);
    const paid = seat => past.moves.reduce((sum, { out }) => sum - (out.seat === seat && out.move.t === 'extra' ? out.cash : 0), 0), both = paid(0) + paid(1), rows = why.blocks.find(block => block.kind === 'bars')?.rows, row = rows?.find(one => one.label === 'Extra actions'), words = why.blocks.filter(block => block.kind === 'text').map(block => block.text.replace(/\u2060/g, '')).join(' ');
    if (!rows) continue;
    assert.equal(rows.reduce((sum, one) => sum + one.value, 0), Math.round(g.kernelReasons(past, s).lead), 'the rows add up to the lead');
    if (goal === 'challenges' || both === 0) { none++; assert.equal(row, undefined); assert.doesNotMatch(words, /Extra actions/); continue; }
    shown++; assert.equal(row.value, Math.round(paid(1)) - Math.round(paid(0))); assert.ok(words.includes(`Extra actions cost you ${paid(0) > 0 ? g.atlasCash(paid(0)) : 'nothing'} and ${x.rival} ${paid(1) > 0 ? g.atlasCash(paid(1)) : 'nothing'}.`), words);
    if (/extra actions\.$/.test(why.title)) { reason++; assert.match(why.title, row.value > 0 ? new RegExp(`what ${x.rival} paid for extra actions`) : /what you paid for extra actions/); }
  }
  assert.ok(shown >= 20 && none >= 15 && reason >= 1, `${shown} with, ${none} without, ${reason} times the biggest reason`);
});
